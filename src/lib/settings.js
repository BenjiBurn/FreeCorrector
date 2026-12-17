// Shared by the background script, content scripts, popup and options page.
// Each context loads this file as a classic script, so everything here is global.

/* exported fcApi, FC_DEFAULTS, FC_UNDERLINE_PALETTES, fcGetSettings, fcSetSettings, fcHostOf, fcRuleKey, fcCountFixes, fcIsExtension, fcUnderlineLook, fcUnderlineSettingsChanged */

const fcApi = globalThis.browser ?? globalThis.chrome;

const FC_DEFAULTS = Object.freeze({
  enabled: true,
  disabledSites: [],
  language: "auto",
  englishDialect: "us",
  picky: false,
  sentenceRules: true,
  dictionary: [],
  // Rules turned off by the user: [{ key, message, word }] (see fcRuleKey).
  disabledRules: [],
  // "auto" (the browser's or Windows' light or dark mode), "light" or "dark":
  // the extension's pages and the bubble.
  theme: "auto",
  // "Apparence du soulignement" (options): the colours
  // ("default", "colorblind" or "custom", then underlineCustom), the line
  // ("solid", "wavy", "dotted", "dashed") and its width in pixels (1 to 3).
  underlineColors: "default",
  underlineCustom: null,
  underlineLine: "solid",
  underlineWidth: 2,
});

const FC_UNDERLINE_PALETTES = Object.freeze({
  default: { spelling: "#e5484d", grammar: "#f5a524", style: "#3b82f6" },
  // Okabe and Ito's colours, told apart with the common colour blindnesses
  // (red-green above all): vermilion, blue, reddish purple.
  colorblind: { spelling: "#d55e00", grammar: "#0072b2", style: "#cc79a7" },
});

// What the underlines look like: { colors: { spelling, grammar, style }, line, width }.
function fcUnderlineLook(settings) {
  const base = FC_UNDERLINE_PALETTES.default;
  let colors = FC_UNDERLINE_PALETTES[settings.underlineColors] ?? base;
  if (settings.underlineColors === "custom") {
    const custom = settings.underlineCustom ?? {};
    const valid = (c) => /^#[0-9a-f]{6}$/i.test(c ?? "");
    colors = Object.fromEntries(Object.keys(base).map((k) => [k, valid(custom[k]) ? custom[k] : base[k]]));
  }
  const line = ["solid", "wavy", "dotted", "dashed"].includes(settings.underlineLine) ? settings.underlineLine : "solid";
  const width = [1, 2, 3].includes(+settings.underlineWidth) ? +settings.underlineWidth : 2;
  return { colors, line, width };
}

function fcUnderlineSettingsChanged(changes) {
  return ["underlineColors", "underlineCustom", "underlineLine", "underlineWidth"].some((k) => k in changes);
}

// A stable name for the rule behind a match, to turn it off for good.
// Grammalecte rule ids are stable; our own rules and Harper's are named by
// their message with the quoted words taken out ("… : « endormie »").
function fcRuleKey(match) {
  if (!/^(FC_|EN_|SPELLING)/.test(match.ruleId)) return match.ruleId;
  const template = String(match.message ?? "")
    .replace(/«[^»]*»|“[^”]*”|"[^"]*"|‘[^’]*’/g, "…")
    .replace(/\s+/g, " ")
    .trim();
  return `${match.ruleId.startsWith("EN_") ? match.ruleId : "FC"}|${template}`;
}

async function fcGetSettings() {
  const stored = await fcApi.storage.local.get(Object.keys(FC_DEFAULTS));
  return { ...FC_DEFAULTS, ...stored };
}

function fcSetSettings(patch) {
  return fcApi.storage.local.set(patch);
}

// How many fixes the user applied, kept in this browser only: the popup asks
// for a review on the store after a while (popup/popup.js).
function fcCountFixes(n) {
  if (!n) return;
  Promise.resolve(fcApi.storage.local.get("fixCount"))
    .then(({ fixCount = 0 }) => fcApi.storage.local.set({ fixCount: fixCount + n }))
    .catch(() => {});
}

// The extension itself (moz-extension:, chrome-extension:), not one of the web
// page builds (the online proofreader, the Windows app), which lack some of its
// pages: the conjugator is only next to the proofreader in the extension.
function fcIsExtension() {
  return !/^(https?|file):/i.test(fcApi.runtime.getURL(""));
}

function fcHostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

// The extension's own pages (popup, options, proofreader, conjugator; the
// Windows app's windows): the chosen theme on <html data-theme>, which the
// stylesheets read (lib/common.css). Not the web pages content scripts run in,
// nor the website's pages, which have their own colours.
(function fcFollowTheme() {
  if (typeof document === "undefined" || !location.href.startsWith(fcApi.runtime.getURL(""))) return;
  const apply = (theme) => {
    if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  };
  fcGetSettings().then((s) => apply(s.theme), () => {});
  fcApi.storage.onChanged?.addListener((changes, area) => {
    if (area === "local" && "theme" in changes) apply(changes.theme.newValue);
  });
})();
