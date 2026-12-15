// Short paragraphs that take their neighbours' language (engine/host.js,
// fcShortParagraphs), through fcEngineCheck with the real engines (no workers).
//   node tests/short-paragraphs.js
// Each case: [text, expected underlined words "lang:word", in order].

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { pathToFileURL } = require("url");
const { loadWorker, patchFsForWindowsUrls } = require("./run.js");

const SRC = path.join(__dirname, "../src");
const EN = "This is a short note written in English for the team.";
const EN2 = "Please check the settings page before Friday.";
const FR = "Voici une note en français pour toute l'équipe ce matin.";
const FR2 = "Merci de vérifier la page avant vendredi.";

const CASES = [
  // Report #73: a French word alone in an English text.
  [`${EN}\nOutils\n${EN2}`, []],
  [`${EN}\nOutils :\n${EN2}`, []],
  // Report #74: a short French phrase in an English text.
  [`${EN}\nA titre informatif :\n${EN2}`, ["fr:A"]],
  // Unknown to both languages: still underlined, in the neighbours' language.
  [`${EN}\nTeh\n${EN2}`, ["en:Teh"]],
  [`${FR}\nOutlis\n${FR2}`, ["fr:Outlis"]],
  // English in a French text.
  [`${FR}\nSettings\n${FR2}`, []],
  [`${FR}\nGood morning team\n${FR2}`, []],
  [`${FR}\nThanks for teh update\n${FR2}`, ["en:teh"]],
  // Known to both languages: nothing to change.
  [`${FR}\nTable\n${FR2}`, []],
  [`${EN}\nRéunion\n${EN2}`, []],
];

(async () => {
  const fr = loadWorker("engine/grammalecte-worker.js");
  fr("init", { options: {} });
  patchFsForWindowsUrls();
  globalThis.self = globalThis;
  const english = await import(pathToFileURL(path.join(SRC, "engine/english.js")).href);
  await english.init({ dialect: "us" });

  const ctx = { console, Worker: class {}, setTimeout, clearTimeout };
  vm.createContext(ctx);
  for (const f of ["engine/language.js", "engine/host.js"]) {
    vm.runInContext(fs.readFileSync(path.join(SRC, f), "utf8"), ctx, { filename: f });
  }
  vm.runInContext("fcSetLanguageLexicon", ctx)(
    fs.readFileSync(path.join(SRC, "data/fr-freq.txt"), "utf8"),
    fs.readFileSync(path.join(SRC, "data/en-freq.txt"), "utf8"));
  ctx.frCheck = (t) => fr("check", { text: t });
  ctx.enCheck = (t) => english.check(t);
  vm.runInContext(`
    fcKeepEnginesAwake = () => {};
    for (const k of Object.keys(fcEngines)) delete fcEngines[k];
    fcEngines.fr = { check: async (t) => frCheck(t), ensure: async () => {} };
    fcEngines.en = { check: async (t) => enCheck(t), ensure: async () => {} };
  `, ctx);
  const check = vm.runInContext("fcEngineCheck", ctx);

  let ok = 0;
  for (const [text, expected] of CASES) {
    const { matches, error } = await check(text, { language: "auto", dictionary: [], disabledRules: [] });
    const got = error ? [`error:${error}`] : matches.filter((m) => m.word.trim()).map((m) => `${m.lang}:${m.word}`);
    if (JSON.stringify(got) === JSON.stringify(expected)) ok++;
    else console.log(`ÉCHEC ${JSON.stringify(text.split("\n")[1])}: ${JSON.stringify(got)} au lieu de ${JSON.stringify(expected)}`);
  }
  console.log(`${ok}/${CASES.length} paragraphes courts bien traités`);
  process.exit(ok === CASES.length ? 0 : 1);
})();
