/* exported FcUi, FC_COMPOSE_WINDOW */
/* global FC_CSS, FC_DEFAULTS, fcApi, fcGetSettings, fcSetSettings, fcRuleKey, fcT, fcPlural, fcUiLang, fcWarmup, fcIsExtension, fcErrorText, fcUnderlineLook, fcUnderlineSettingsChanged */

// Owns FreeCorrector's single shadow root on the page: the per-field layers,
// the suggestion card and the error-list panel.

const FC_MAX_CARD_SUGGESTIONS = 5;
const FC_CATEGORY_KEY = { spelling: "catSpelling", grammar: "catGrammar", style: "catStyle", typo: "catTypo" };
const FC_COMPOSE_WINDOW = location.href.startsWith("about:blank?compose");

// Underlines drawn with the CSS Custom Highlight API (see FcUi.detached), in the
// colours, line and width of the options (fcUnderlineLook, lib/settings.js).
const FC_HIGHLIGHT_NAMES = ["spelling", "grammar", "style"];
function fcHighlightCss({ colors, line, width }) {
  return FC_HIGHLIGHT_NAMES.map((name) => {
    const rgb = [1, 3, 5].map((i) => parseInt(colors[name].slice(i, i + 2), 16)).join(", ");
    return `::highlight(fc-${name}) { text-decoration: underline ${line} ${width}px rgb(${rgb}); text-underline-offset: 3px; text-decoration-skip-ink: none; }\n` +
      `::highlight(fc-active-${name}) { background-color: rgba(${rgb}, ${name === "grammar" ? 0.22 : 0.18}); }`;
  }).join("\n");
}

// "Orthographe", or "Grammaire · anglais" when the text is not in the interface language.
function fcMatchLabel(match) {
  const label = fcT(match.labelKey ?? FC_CATEGORY_KEY[match.category] ?? "catGrammar");
  if (!match.lang || match.lang === fcUiLang) return label;
  return `${label} · ${fcT(match.lang === "en" ? "langTagEn" : "langTagFr")}`;
}

class FcUi {
  constructor() {
    this.fields = new Set();
    this.ignored = new Set(); // ruleId|word, everywhere
    this.ignoredOnce = new Set(); // one occurrence, by its surroundings
    this.card = null; // { field, index, el }
    this.panel = null; // { field, el }
    this.frame = 0;
    this.sentenceRules = true;
    this.look = fcUnderlineLook(FC_DEFAULTS); // until the settings arrive (applyLook)

    this.host = document.createElement("freecorrector-root");
    this.host.style.cssText =
      "all: initial !important; position: absolute !important; top: 0 !important;" +
      "left: 0 !important; width: 0 !important; height: 0 !important;" +
      "z-index: 2147483647 !important; display: block !important;";
    const shadow = this.host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = FC_CSS;
    this.layer = document.createElement("div");
    this.layer.className = "fc-layer";
    shadow.append(style, this.layer);

    // Thunderbird's compose window, an HTML message: the whole document is the
    // message, and all of it is sent (Thunderbird serializes the document, even
    // what follows <body>). Nothing of ours may stay in it, and a shadow root on
    // <body> (the layer's place up to 1.5.4) breaks the editor: Cut and Delete
    // across two paragraphs do nothing (GitHub #3). So the underlines are drawn
    // with the CSS Custom Highlight API (nothing in the document), the counter is
    // on the compose window's FreeCorrector button, and the layer is in the
    // document only while the card or the list is open (closed before sending:
    // thunderbird/compose.js).
    // A plain text message (Thunderbird puts white-space: pre-wrap, or pre, on its
    // <body>) sends only the text of <body>: the layer goes after <body>, as on a web page.
    this.detached = FC_COMPOSE_WINDOW && !!document.body && !/^pre/.test(document.body.style.whiteSpace || "") &&
      typeof CSS !== "undefined" && !!CSS.highlights && typeof Highlight === "function";
    if (this.detached) {
      // A draft saved while the card was open (then reopened).
      for (const el of document.querySelectorAll("freecorrector-root")) el.remove();
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(fcHighlightCss(fcUnderlineLook(FC_DEFAULTS)));
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
        this.highlightSheet = sheet;
      } catch (err) {
        console.error("[FreeCorrector]", err);
      }
      this.count = "";
    }

    // The theme chosen in the options ("auto": the system's, see styles.js).
    const theme = (value) => {
      if (value === "light" || value === "dark") this.layer.dataset.theme = value;
      else delete this.layer.dataset.theme;
    };
    // The underlines' colours, line and width ("Apparence du soulignement").
    const look = (settings) => this.applyLook(fcUnderlineLook(settings));
    fcGetSettings().then((settings) => {
      theme(settings.theme);
      look(settings);
    }, () => {});
    fcApi.storage.onChanged?.addListener((changes, area) => {
      if (area !== "local") return;
      if ("theme" in changes) theme(changes.theme.newValue);
      if (fcUnderlineSettingsChanged(changes)) fcGetSettings().then(look, () => {});
    });

    this.schedule = this.schedule.bind(this);
    // Fields keep what they measured while their text stays in place inside
    // them (field.stale): a page that scrolls moves the fields, not their text.
    const moved = (inside) => {
      for (const field of this.fields) if (!inside || inside === field.el || field.el.contains(inside)) field.stale = true;
      this.schedule();
    };
    // A field, or a box inside it, scrolling its own text.
    window.addEventListener("scroll", (e) => moved(e.target), { capture: true, passive: true });
    window.addEventListener("resize", () => moved(), { passive: true });
    // A web font arriving moves the words without any change in the page.
    document.fonts?.addEventListener?.("loadingdone", () => moved());
    document.addEventListener("mousedown", (e) => this.onDocumentMouseDown(e), true);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && (this.card || this.panel)) {
        this.closeCard();
        this.closePanel();
      }
    }, true);
    this.pollTimer = setInterval(() => this.tick(), 500);

    // The first field of the page just got focus: start the engines now,
    // while the user is still typing.
    fcWarmup();
  }

  // On the layer, which holds the underlines, the counter and the card (styles.js).
  applyLook({ colors, line, width }) {
    this.look = { colors, line, width };
    // The compose window's button takes the new colour at the next check (showCount).
    if (this.detached) this.count = "";
    const style = this.layer.style;
    for (const name of FC_HIGHLIGHT_NAMES) style.setProperty(`--fc-${name}`, colors[name]);
    style.setProperty("--fc-line", line);
    style.setProperty("--fc-width", `${width}px`);
    this.layer.dataset.line = line;
    try {
      this.highlightSheet?.replaceSync(fcHighlightCss({ colors, line, width }));
    } catch (err) {
      console.error("[FreeCorrector]", err);
    }
  }

  get panelField() {
    return this.panel?.field ?? null;
  }

  ensureMounted() {
    // (An HTML message in Thunderbird: only while the card or the list is open.)
    const wanted = !this.detached || !!(this.card || this.panel);
    if (wanted && !this.host.isConnected) document.documentElement.append(this.host);
    else if (!wanted && this.host.isConnected) this.host.remove();
  }

  // ---------- Thunderbird, HTML message (detached) ----------

  // The underlines of every field, as CSS highlights.
  paintHighlights() {
    const groups = {};
    for (const name of FC_HIGHLIGHT_NAMES) {
      groups[name] = [];
      groups[`active-${name}`] = [];
    }
    for (const field of this.fields) {
      for (const mark of field.marks ?? []) {
        if (!mark.range) continue;
        const name = mark.match.category === "spelling" ? "spelling" : mark.match.category === "grammar" ? "grammar" : "style";
        groups[name].push(mark.range);
        if (mark.active) groups[`active-${name}`].push(mark.range);
      }
    }
    try {
      for (const [name, ranges] of Object.entries(groups)) CSS.highlights.set(`fc-${name}`, new Highlight(...ranges));
    } catch (err) {
      console.error("[FreeCorrector]", err);
    }
  }

  // The counter of `field`, on the compose window's button (thunderbird/compose.js).
  showCount(field) {
    let text = "", color = "", title = "FreeCorrector";
    const n = field.matches.length;
    if (field.state === "checking") return;
    if (field.state === "error") {
      text = "!";
      color = "#6b7280";
      title = `FreeCorrector : ${fcErrorText(field.error)}`;
    } else if (n > 0) {
      text = n > 99 ? "99+" : String(n);
      const minor = !field.matches.some((m) => m.category === "spelling" || m.category === "grammar");
      color = minor ? this.look.colors.grammar : this.look.colors.spelling;
      title = `FreeCorrector : ${fcPlural("badgeProblems", n)}`;
    }
    const key = `${text}|${color}|${title}`;
    if (key === this.count) return;
    this.count = key;
    Promise.resolve(fcApi.runtime.sendMessage({ type: "composeBadge", text, color, title })).catch(() => {});
  }

  // ---------- Fields ----------

  addField(field) {
    this.ensureMounted();
    this.fields.add(field);
    this.schedule();
  }

  removeField(field) {
    if (this.card?.field === field) this.closeCard();
    if (this.panel?.field === field) this.closePanel();
    field.destroy();
    this.fields.delete(field);
    this.onFieldRemoved?.(field);
    if (this.detached) {
      this.paintHighlights();
      if (!this.fields.size) this.showCount({ matches: [], state: "done" });
    }
  }

  removeAll() {
    for (const field of [...this.fields]) this.removeField(field);
  }

  refreshAll() {
    for (const field of this.fields) field.refreshVisible();
  }

  recheckAll() {
    for (const field of this.fields) field.scheduleCheck(0);
  }

  // Called by a field whenever its matches change.
  fieldChanged(field) {
    if (this.card?.field === field) this.closeCard();
    if (this.panel?.field === field) this.renderPanel();
  }

  tick() {
    this.ensureMounted();
    for (const field of [...this.fields]) {
      if (!field.el.isConnected) this.removeField(field);
      else field.poll();
    }
    this.schedule();
  }

  schedule() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.layoutAll();
    });
  }

  layoutAll() {
    if (!this.fields.size) return;
    const hostRect = this.host.getBoundingClientRect();
    // (Fields the user has left without mistakes show nothing: not looked at.)
    for (const field of this.fields) if (!field.isIdle()) field.layout(hostRect);
    // The field went out of sight (a header hidden on scroll): its card goes too.
    if (this.card?.field.root.hidden) this.closeCard();
    if (this.panel?.field.root.hidden) this.closePanel();
    if (this.card) this.positionCard(hostRect);
    if (this.panel) this.positionPanel(hostRect);
  }

  // ---------- Ignore / dictionary ----------

  ignoreKey(m) {
    return `${m.ruleId}|${m.word}`;
  }

  // One occurrence: the same error with the same words around it, which edits
  // elsewhere in the text do not change.
  onceKey(m, text) {
    return `${this.ignoreKey(m)}|${text.slice(Math.max(0, m.offset - 20), m.offset)}|${text.slice(m.offset + m.length, m.offset + m.length + 20)}`;
  }

  isIgnored(m, text) {
    return this.ignored.has(this.ignoreKey(m)) || this.ignoredOnce.has(this.onceKey(m, text));
  }

  // "Ignore": this occurrence only.
  ignore(match, field) {
    this.ignoredOnce.add(this.onceKey(match, field.text));
    field.removeMatches((m) => m === match);
  }

  // "Ignore all": the same word with the same error, in every field of the page.
  ignoreAll(match) {
    const key = this.ignoreKey(match);
    this.ignored.add(key);
    for (const field of this.fields) field.removeMatches((m) => this.ignoreKey(m) === key);
  }

  // How many times this error shows in the field.
  sameCount(field, match) {
    const key = this.ignoreKey(match);
    return field.allMatches.filter((m) => this.ignoreKey(m) === key).length;
  }

  // "Turn off this rule": never flagged again, until turned back on in the options.
  async disableRule(match) {
    const key = fcRuleKey(match);
    for (const field of this.fields) field.removeMatches((m) => fcRuleKey(m) === key);
    const { disabledRules } = await fcGetSettings();
    if (!disabledRules.some((r) => r.key === key)) {
      await fcSetSettings({ disabledRules: [...disabledRules, { key, message: match.message, word: match.word }] });
    }
  }

  async addToDictionary(match) {
    const word = match.word;
    const lower = word.toLowerCase();
    for (const field of this.fields) {
      field.removeMatches((m) => m.category === "spelling" && m.word.toLowerCase() === lower);
    }
    const { dictionary } = await fcGetSettings();
    if (!dictionary.some((w) => w.toLowerCase() === lower)) {
      await fcSetSettings({ dictionary: [...dictionary, word].sort((a, b) => a.localeCompare(b, "fr")) });
    }
  }

  // ---------- Suggestion card ----------

  openCard(field, index) {
    this.closeCard();
    this.closePanel();
    const match = field.matches[index];
    if (!match || !field.anchorRect(index)) return;
    field.setActive(index, true);

    const el = fcEl("div", "fc-card");
    el.addEventListener("mousedown", (e) => e.preventDefault());
    el.append(this.buildMatchBody(field, match, () => this.closeCard()));
    this.layer.append(el);
    this.card = { field, index, el };
    this.ensureMounted();
    this.positionCard(this.host.getBoundingClientRect());
  }

  closeCard() {
    if (!this.card) return;
    this.card.field.setActive(this.card.index, false);
    this.card.el.remove();
    this.card = null;
    this.ensureMounted();
  }

  positionCard(hostRect) {
    const rect = this.card.field.anchorRect(this.card.index);
    if (!rect) return this.closeCard();
    fcPlace(this.card.el, rect, hostRect);
  }

  // ---------- Error list panel ----------

  togglePanel(field) {
    if (this.panel?.field === field) return this.closePanel();
    this.closeCard();
    this.closePanel();
    const el = fcEl("div", "fc-panel");
    el.addEventListener("mousedown", (e) => e.preventDefault());
    this.layer.append(el);
    this.panel = { field, el };
    this.ensureMounted();
    this.renderPanel();
    field.renderBadge();
  }

  closePanel() {
    if (!this.panel) return;
    const { field, el } = this.panel;
    el.remove();
    this.panel = null;
    this.ensureMounted();
    field.renderBadge();
  }

  renderPanel() {
    const { field, el } = this.panel;
    const n = field.matches.length;

    const head = fcEl("div", "fc-panel-head");
    head.append(fcEl("span", "", n ? fcPlural("problems", n) : fcT("noErrors")));
    const close = fcEl("button", "fc-close", "×");
    close.title = fcT("close");
    close.addEventListener("click", () => this.closePanel());
    head.append(close);

    const list = fcEl("div", "fc-list");
    if (!n) {
      list.append(fcEl("div", "fc-empty-state", fcT("nothingToFix")));
    }
    for (const match of field.matches) {
      const item = fcEl("div", "fc-item");
      item.append(this.buildMatchBody(field, match, null, true));
      list.append(item);
    }

    const foot = fcEl("div", "fc-foot", fcT("localFoot"));
    el.replaceChildren(head, list, foot);
    this.positionPanel(this.host.getBoundingClientRect());
  }

  positionPanel(hostRect) {
    const { field, el } = this.panel;
    // Thunderbird, the list opened from the window's button: at the top right of
    // the message (an HTML message has no badge, a plain text one may hide it).
    const x = window.innerWidth - 8;
    let rect = field.badge.getBoundingClientRect();
    if (this.detached || (FC_COMPOSE_WINDOW && !rect.width)) rect = { left: x, right: x, top: 0, bottom: 2, width: 1 };
    if (!rect.width) return this.closePanel();
    fcPlace(el, rect, hostRect, { alignRight: true });
  }

  // ---------- Shared match rendering ----------

  buildMatchBody(field, match, onDone, withContext = false) {
    const frag = document.createDocumentFragment();

    const head = fcEl("div", "fc-head");
    head.append(fcEl("span", `fc-dot fc-${match.category}`), fcEl("span", "", fcMatchLabel(match)));
    frag.append(head);

    if (withContext) {
      const ctx = fcEl("div", "fc-context");
      const before = field.text.slice(Math.max(0, match.offset - 30), match.offset);
      const after = field.text.slice(match.offset + match.length, match.offset + match.length + 30);
      ctx.append(
        (match.offset > 30 ? "…" : "") + before,
        fcEl("mark", `fc-${match.category}`, match.word),
        after + (match.offset + match.length + 30 < field.text.length ? "…" : "")
      );
      ctx.title = fcT("selectInField");
      ctx.addEventListener("click", () => field.select(match));
      frag.append(ctx);
    }

    frag.append(fcEl("div", "fc-msg", match.message));

    // The best correction stands alone and big; the other
    // candidates stay reachable in a quieter section below it.
    const [best, ...others] = match.replacements.slice(0, FC_MAX_CARD_SUGGESTIONS);
    const replButton = (s, className) => {
      const btn = fcEl("button", className, s === "" ? fcT("deleteSuggestion") : s);
      if (s === "") btn.classList.add("fc-empty");
      btn.addEventListener("click", () => {
        onDone?.();
        field.apply(match, s);
      });
      return btn;
    };
    if (best === undefined) {
      frag.append(fcEl("div", "fc-none", fcT("noSuggestion")));
    } else {
      const main = fcEl("div", "fc-best");
      main.append(replButton(best, "fc-repl"));
      frag.append(main);
    }
    if (others.length) {
      const section = fcEl("div", "fc-others");
      section.append(fcEl("div", "fc-others-title", fcT("otherSuggestions")));
      const list = fcEl("div", "fc-repls");
      for (const s of others) list.append(replButton(s, "fc-alt"));
      section.append(list);
      frag.append(section);
    }

    // A conjugation mistake: that verb in the conjugator, a page of the
    // extension (none next to the online proofreader). The background opens it.
    if (match.verb && fcIsExtension()) {
      const conj = fcEl("button", "fc-conj", fcT("seeConjugation", match.verb));
      conj.addEventListener("click", () => {
        onDone?.();
        Promise.resolve(fcApi.runtime.sendMessage({ type: "openConjugator", verb: match.verb })).catch(() => {});
      });
      frag.append(conj);
    }

    const actions = fcEl("div", "fc-actions");
    const ignore = fcEl("button", "fc-action", fcT("ignore"));
    ignore.addEventListener("click", () => {
      onDone?.();
      this.ignore(match, field);
    });
    actions.append(ignore);
    const same = this.sameCount(field, match);
    if (same > 1) {
      const all = fcEl("button", "fc-action", fcT("ignoreAll", same));
      all.addEventListener("click", () => {
        onDone?.();
        this.ignoreAll(match);
      });
      actions.append(all);
    }
    if (match.category === "spelling") {
      const add = fcEl("button", "fc-action", fcT("addToDictionary"));
      add.addEventListener("click", () => {
        onDone?.();
        this.addToDictionary(match);
      });
      actions.append(add);
    } else {
      const off = fcEl("button", "fc-action", fcT("turnOffRule"));
      off.title = fcT("turnOffRuleTitle");
      off.addEventListener("click", () => {
        onDone?.();
        this.disableRule(match);
      });
      actions.append(off);
    }
    if (match.url) {
      const more = fcEl("a", "fc-action", fcT("learnMore"));
      more.href = match.url;
      more.target = "_blank";
      more.rel = "noopener noreferrer";
      actions.append(more);
    }
    const report = fcEl("button", "fc-action", fcT("reportMistake"));
    report.title = fcT("reportMistakeTitle");
    report.addEventListener("click", () => {
      onDone?.();
      Promise.resolve(fcApi.runtime.sendMessage({ type: "openReport", url: fcReportUrl(field.text, match) })).catch(() => {});
    });
    actions.append(report);
    frag.append(actions);
    return frag;
  }

  onDocumentMouseDown(event) {
    if (event.composedPath().includes(this.host)) return;
    this.closeCard();
    this.closePanel();
  }
}

// The report page of the website, with the sentence, the underlined word and
// the fix in the fragment (#r=…): the browser never sends a fragment to the
// server, so nothing leaves until the person clicks "Send" on that page.
const FC_REPORT_PAGE = { fr: "https://lapigeonnerie.fr/freecorrector/report", en: "https://lapigeonnerie.fr/freecorrector/en/report" };

function fcReportUrl(text, match) {
  // The sentence around the match, at most a few hundred characters.
  let start = match.offset;
  while (start > 0 && !/[.!?\n]/.test(text[start - 1]) && match.offset - start < 300) start--;
  let end = match.offset + match.length;
  while (end < text.length && text[end] !== "\n" && end - match.offset < 300) {
    end++;
    if (/[.!?]/.test(text[end - 1]) && end > match.offset + match.length) break;
  }
  const base = fcApi.runtime.getURL("");
  const app = FC_COMPOSE_WINDOW || typeof globalThis.messenger !== "undefined" ? "thunderbird"
    : base.startsWith("moz-extension:") ? "firefox" : base.startsWith("chrome-extension:") ? "chrome" : "web";
  const data = {
    s: text.slice(start, end).trim(),
    w: match.word,
    f: match.replacements?.[0] ?? "",
    m: String(match.message ?? "").slice(0, 300),
    id: match.ruleId ?? "",
    l: match.lang ?? "",
    a: app,
    v: fcApi.runtime.getManifest?.().version ?? "",
  };
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${FC_REPORT_PAGE[fcUiLang] ?? FC_REPORT_PAGE.en}#r=${b64}`;
}

function fcEl(tag, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

// Position a floating box next to an anchor rect (viewport coordinates),
// below it when there is room, otherwise above, and clamped to the viewport.
function fcPlace(el, anchor, hostRect, { alignRight = false } = {}) {
  const margin = 8;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  let x = alignRight ? anchor.right - w : anchor.left;
  x = Math.max(margin, Math.min(x, window.innerWidth - w - margin));
  let y = anchor.bottom + 6;
  if (y + h > window.innerHeight - margin && anchor.top - h - 6 >= margin) {
    y = anchor.top - h - 6;
  }
  el.style.left = `${x - hostRect.left}px`;
  el.style.top = `${y - hostRect.top}px`;
}
