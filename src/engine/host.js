// Hosts the checking engines (Web Workers) and answers check requests.
// Runs in the Firefox background page, and in an offscreen document on
// Chromium, where the background is a service worker that cannot start
// workers. It receives the settings with each request: offscreen documents
// have no access to extension storage.
//
// Engines: French = Grammalecte (grammalecte-worker.js, classic worker),
// English = Harper (english-worker.js, module worker with WebAssembly).
// With the "auto" language, each paragraph goes to the engine of its own
// language (language.js).

/* global fcApi, fcParagraphLanguages, fcInheritsLanguage, fcSplitQuotes, fcRuleKey, fcLexiconReady, FC_LANGUAGES */
/* exported fcEngineCheck, fcEngineWarmup, fcOnEnginesIdle */

const FC_MAX_TEXT_LENGTH = 50000;
const FC_RESULT_CACHE_SIZE = 50;
// Engines left without work this long are stopped to give their memory back
// (Harper alone holds about 200 MB, Grammalecte about 35 MB); the next field
// focus starts them again. Each engine on its own: one English paragraph in a
// day of French does not keep Harper loaded.
const FC_IDLE_MS = 3 * 60 * 1000;

// Extra Grammalecte rules turned on by the "picky" setting.
const FC_PICKY_OPTIONS = ["apos", "num", "esp", "unit", "poncfin", "neg", "redon1", "redon2"];

// A worker answering { id, type, ... } requests with { id, result | error }.
class FcWorkerClient {
  constructor(path, workerOptions) {
    this.path = path;
    this.workerOptions = workerOptions;
    this.worker = null;
    this.ready = null;
    this.options = null; // JSON of the options the worker was initialised with
    this.pending = new Map();
    this.nextId = 1;
    this.idleTimer = null;
  }

  call(type, payload) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ id, type, ...payload });
    });
  }

  start() {
    this.worker = new Worker(fcApi.runtime.getURL(this.path), this.workerOptions);
    this.worker.onmessage = ({ data }) => {
      const p = this.pending.get(data.id);
      if (!p) return;
      this.pending.delete(data.id);
      if (data.error) p.reject(new Error(data.error));
      else p.resolve(data.result);
    };
    this.worker.onerror = (event) => {
      console.error(`[FreeCorrector] ${this.path}:`, event.message);
      for (const p of this.pending.values()) p.reject(new Error(event.message || "worker error"));
      this.pending.clear();
      this.worker = null;
      this.ready = null;
    };
  }

  // Starts the worker if needed and (re)initialises it when options change.
  async ensure(options) {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.stop(), FC_IDLE_MS);
    const json = JSON.stringify(options);
    if (!this.worker) {
      this.start();
      this.options = null;
    }
    if (this.options !== json) {
      this.options = json;
      this.ready = this.call("init", { options }).catch((err) => {
        // Start from scratch on the next check instead of failing forever.
        this.worker?.terminate();
        this.worker = null;
        this.ready = null;
        throw err;
      });
    }
    await this.ready;
  }

  async check(text, options) {
    await this.ensure(options);
    return this.call("check", { text });
  }

  stop() {
    clearTimeout(this.idleTimer);
    if (!this.worker) return;
    this.worker.terminate();
    for (const p of this.pending.values()) p.reject(new Error("engine stopped"));
    this.pending.clear();
    this.worker = null;
    this.ready = null;
    this.options = null;
  }
}

const fcEngines = {
  fr: new FcWorkerClient("engine/grammalecte-worker.js"),
  en: new FcWorkerClient("engine/english-worker.js", { type: "module" }),
};

const fcResultCache = new Map();

// Called once the engines have been stopped for being idle (the Chromium
// offscreen document then asks to be closed as well).
let fcOnEnginesIdle = null;
let fcIdleTimer = null;

function fcKeepEnginesAwake() {
  clearTimeout(fcIdleTimer);
  fcIdleTimer = setTimeout(() => {
    for (const engine of Object.values(fcEngines)) engine.stop();
    fcResultCache.clear();
    fcOnEnginesIdle?.();
  }, FC_IDLE_MS);
}

function fcEngineOptions(lang, settings) {
  if (lang === "en") return { dialect: settings.englishDialect ?? "us", picky: !!settings.picky };
  const picky = !!settings.picky;
  // The missing space before "!", "?", ":", ";" is always reported; the non-breaking
  // one in its place only in picky mode (the worker hides that difference).
  const options = { fcPicky: picky, nbsp: true };
  for (const name of FC_PICKY_OPTIONS) options[name] = picky;
  return options;
}

async function fcCheckWith(lang, text, settings) {
  const options = fcEngineOptions(lang, settings);
  const key = `${lang}|${JSON.stringify(options)}|${text}`;
  let matches = fcResultCache.get(key);
  if (matches) {
    fcResultCache.delete(key);
  } else {
    matches = await fcEngines[lang].check(text, options);
  }
  fcResultCache.set(key, matches);
  if (fcResultCache.size > FC_RESULT_CACHE_SIZE) fcResultCache.delete(fcResultCache.keys().next().value);
  return matches.map((m) => ({ ...m, lang }));
}

function fcFilterDictionary(matches, dictionary) {
  if (!dictionary?.length) return matches;
  const words = new Set(dictionary.map((w) => w.toLowerCase()));
  return matches.filter((m) => m.category !== "spelling" || !words.has(m.word.toLowerCase()));
}

// Rules the user turned off from the correction bubble.
function fcFilterDisabledRules(matches, disabledRules) {
  if (!disabledRules?.length) return matches;
  const keys = new Set(disabledRules.map((r) => r.key ?? r));
  return matches.filter((m) => !keys.has(fcRuleKey(m)));
}

// Starts and initialises the engines a check will need, so the first
// underlines do not wait for them (loading Harper takes about a second).
// Called when a text field gets focus, before anything is typed. With the
// "auto" language, `pageLang` (the page's lang attribute) picks the one engine
// to start; the other starts with the first paragraph written in its language.
function fcEngineWarmup(settings, pageLang) {
  fcKeepEnginesAwake();
  const wanted = settings.language ?? "auto";
  const langs = wanted !== "auto" ? [wanted] : FC_LANGUAGES.includes(pageLang) ? [pageLang] : FC_LANGUAGES;
  for (const lang of langs) {
    fcEngines[lang]?.ensure(fcEngineOptions(lang, settings)).catch(() => {});
  }
}

// A short paragraph (a menu entry, a heading, "A titre informatif :") is often too
// short to tell its language and takes its neighbours' one. When that engine finds
// misspelt words in it but the other engine finds none, the paragraph is the other
// language's: its matches are replaced by those of the other engine. Reports #73
// ("Outils" in an English text proposed "Out's") and #74 ("A titre informatif :"
// proposed "information"). A word unknown to both languages stays underlined.
const FC_SHORT_PARAGRAPH_WORDS = 8;
async function fcShortParagraphs(paragraphs, split, matches, settings) {
  let start = 0;
  for (const [i, p] of paragraphs.entries()) {
    const at = start;
    start += p.length + 1;
    const { lang, quotes } = split[i];
    if (quotes.length || !fcInheritsLanguage(p) || (p.match(/[\p{L}\p{M}]+/gu) ?? []).length > FC_SHORT_PARAGRAPH_WORDS) continue;
    if (!matches.some((m) => m.offset >= at && m.offset < at + p.length && m.category === "spelling" && m.lang === lang)) continue;
    const other = FC_LANGUAGES.find((l) => l !== lang);
    if (!fcEngines[other]) continue;
    let found;
    try {
      found = await fcCheckWith(other, p, settings);
    } catch {
      continue; // The other engine failed: keep the underlines.
    }
    if (found.some((f) => f.category === "spelling")) continue;
    matches = matches.filter((m) => m.offset < at || m.offset >= at + p.length)
      .concat(found.map((f) => ({ ...f, offset: f.offset + at })))
      .sort((a, b) => a.offset - b.offset);
  }
  return matches;
}

// `settings`: { language: "auto" | "fr" | "en", picky, dictionary, englishDialect }.
// Returns { matches } or { error }.
async function fcEngineCheck(text, settings) {
  fcKeepEnginesAwake();
  if (text.length > FC_MAX_TEXT_LENGTH) return { error: "too-long" };
  const paragraphs = text.split("\n");
  const wanted = settings.language ?? "auto";
  // The word lists that help tell the languages apart (engine/language.js).
  if (wanted === "auto") await fcLexiconReady;
  const langs = wanted === "auto" ? fcParagraphLanguages(paragraphs) : paragraphs.map(() => wanted);
  // Quotations in the other language get their own engine.
  const split = paragraphs.map((p, i) =>
    (wanted === "auto" ? fcSplitQuotes(p, langs[i]) : { lang: langs[i], quotes: [] }));

  // Each engine gets the whole text with the other language's paragraphs
  // and quotes blanked out: offsets stay the same, results just add up.
  // Quote marks are blanked for both, they belong to neither sentence.
  const blank = (s) => " ".repeat(s.length);
  const textFor = (lang) => paragraphs.map((p, i) => {
    const { lang: own, quotes } = split[i];
    if (!quotes.length) return own === lang ? p : blank(p);
    let out = own === lang ? p : blank(p);
    for (const [a, b, quoteLang, marks] of quotes) {
      const kept = marks ? ` ${p.slice(a + 1, b - 1)} ` : p.slice(a, b);
      const inner = quoteLang === lang ? kept : blank(p.slice(a, b));
      out = out.slice(0, a) + inner + out.slice(b);
    }
    return out;
  }).join("\n");

  const used = new Set(split.flatMap(({ lang, quotes }) => [lang, ...quotes.map((q) => q[2])]));
  const jobs = [];
  for (const lang of used) {
    if (!fcEngines[lang]) continue;
    const own = textFor(lang);
    if (own.trim()) jobs.push(fcCheckWith(lang, own, settings));
  }
  let matches = (await Promise.all(jobs)).flat()
    // An engine may report on the blanks standing for the other language
    // ("multiple spaces"): such a match does not quote the real text.
    .filter((m) => text.slice(m.offset, m.offset + m.length) === m.word)
    .sort((a, b) => a.offset - b.offset);
  if (wanted === "auto") matches = await fcShortParagraphs(paragraphs, split, matches, settings);
  return { matches: fcFilterDisabledRules(fcFilterDictionary(matches, settings.dictionary), settings.disabledRules) };
}
