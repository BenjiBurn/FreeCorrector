/* global fcApi, FC_DEFAULTS, FC_UNDERLINE_PALETTES, fcGetSettings, fcSetSettings, fcLocalizePage, fcT, fcPlural, fcUiLang, fcUnderlineLook */

fcLocalizePage();

(async () => {
  const $ = (id) => document.getElementById(id);
  $("version").textContent = fcT("optVersion", fcApi.runtime.getManifest().version);
  // "Vos statistiques": the fixes applied (lib/settings.js, this browser only).
  Promise.resolve(fcApi.storage.local.get("fixCount")).then(({ fixCount = 0 }) => {
    if (fixCount > 0) {
      $("fixed-n").textContent = fixCount.toLocaleString(fcUiLang);
      $("fixed-label").textContent = fcT(fixCount > 1 ? "optFixedMany" : "optFixedOne");
    } else {
      $("fixed").textContent = fcT("optFixedNone");
      $("fixed").classList.add("muted");
    }
  }, () => {});
  let settings = await fcGetSettings();
  const sortWords = (words) => words.sort((a, b) => a.localeCompare(b, fcUiLang));

  function chip(label, onRemove) {
    const li = document.createElement("li");
    li.append(label);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "×";
    btn.title = fcT("optRemove");
    btn.addEventListener("click", onRemove);
    li.append(btn);
    return li;
  }

  // A turned-off rule: its message, and the word it was turned off on.
  function ruleItem(rule) {
    const text = document.createElement("span");
    text.append(rule.message || rule.key);
    if (rule.word) {
      const word = document.createElement("span");
      word.className = "muted";
      word.textContent = fcUiLang === "fr" ? ` (« ${rule.word} »)` : ` (“${rule.word}”)`;
      text.append(word);
    }
    return chip(text, () => fcSetSettings({ disabledRules: settings.disabledRules.filter((r) => r.key !== rule.key) }));
  }

  function render() {
    $("enabled").checked = settings.enabled;
    $("picky").checked = settings.picky;
    $("sentence-rules").checked = settings.sentenceRules;
    $("language").value = settings.language;
    $("english-dialect").value = settings.englishDialect;
    $("theme").value = settings.theme;
    renderLook();

    $("words").replaceChildren(
      ...settings.dictionary.map((word) =>
        chip(word, () =>
          fcSetSettings({ dictionary: settings.dictionary.filter((w) => w !== word) })
        )
      )
    );
    $("no-words").hidden = settings.dictionary.length > 0;
    $("export-words").hidden = settings.dictionary.length === 0;

    $("rules").replaceChildren(...settings.disabledRules.map(ruleItem));
    $("no-rules").hidden = settings.disabledRules.length > 0;

    $("sites").replaceChildren(
      ...settings.disabledSites.map((site) =>
        chip(site, () =>
          fcSetSettings({ disabledSites: settings.disabledSites.filter((s) => s !== site) })
        )
      )
    );
    $("no-sites").hidden = settings.disabledSites.length > 0;
  }

  // ---------- "Apparence du soulignement" ----------

  const LOOK_NAMES = ["spelling", "grammar", "style"];
  const LOOK_LABELS = { spelling: "catSpelling", grammar: "catGrammar", style: "catStyle" };

  function renderLook() {
    const look = fcUnderlineLook(settings);
    $("underline-colors").value = settings.underlineColors in FC_UNDERLINE_PALETTES || settings.underlineColors === "custom"
      ? settings.underlineColors : "default";
    $("underline-line").value = look.line;
    $("underline-width").value = String(look.width);
    $("custom-colors").hidden = settings.underlineColors !== "custom";
    for (const name of LOOK_NAMES) $(`color-${name}`).value = look.colors[name];
    // The three kinds of mistakes, underlined the way the fields will show them.
    $("look-preview").replaceChildren(...LOOK_NAMES.flatMap((name, i) => {
      const word = document.createElement("span");
      word.textContent = fcT(LOOK_LABELS[name]);
      word.style.textDecoration = `underline ${look.line} ${look.width}px ${look.colors[name]}`;
      word.style.textUnderlineOffset = "3px";
      word.style.textDecorationSkipInk = "none";
      return i ? [document.createTextNode("   "), word] : [word];
    }));
    const changed = settings.underlineColors !== "default" || look.line !== "solid" || look.width !== 2;
    $("look-reset").hidden = !changed;
  }

  $("underline-colors").addEventListener("change", (e) => {
    const patch = { underlineColors: e.target.value };
    // Custom colours start from the ones on screen.
    if (e.target.value === "custom" && !settings.underlineCustom) patch.underlineCustom = fcUnderlineLook(settings).colors;
    fcSetSettings(patch);
  });
  for (const name of LOOK_NAMES) {
    $(`color-${name}`).addEventListener("change", (e) =>
      fcSetSettings({ underlineCustom: { ...fcUnderlineLook(settings).colors, [name]: e.target.value } }));
  }
  $("underline-line").addEventListener("change", (e) => fcSetSettings({ underlineLine: e.target.value }));
  $("underline-width").addEventListener("change", (e) => fcSetSettings({ underlineWidth: +e.target.value }));
  $("look-reset").addEventListener("click", () => fcSetSettings({
    underlineColors: FC_DEFAULTS.underlineColors, underlineLine: FC_DEFAULTS.underlineLine, underlineWidth: FC_DEFAULTS.underlineWidth,
  }));

  // The shortcuts as the user set them in the browser.
  Promise.resolve(fcApi.commands?.getAll?.()).then((commands) => {
    const keys = commands?.find((c) => c.name === "fix-all")?.shortcut || fcT("optShortcutNone");
    const firefox = fcApi.runtime.getURL("").startsWith("moz-extension:");
    $("shortcut").textContent = fcT("optShortcut", [keys, fcT(firefox ? "optShortcutWhereFirefox" : "optShortcutWhereChrome")]);
    const toggle = commands?.find((c) => c.name === "toggle-page")?.shortcut || fcT("optShortcutNone");
    $("shortcut-toggle").textContent = fcT("optShortcutToggle", [toggle]);
  }, () => {});

  $("enabled").addEventListener("change", (e) => fcSetSettings({ enabled: e.target.checked }));
  $("picky").addEventListener("change", (e) => fcSetSettings({ picky: e.target.checked }));
  $("language").addEventListener("change", (e) => fcSetSettings({ language: e.target.value }));
  $("english-dialect").addEventListener("change", (e) => fcSetSettings({ englishDialect: e.target.value }));
  $("theme").addEventListener("change", (e) => fcSetSettings({ theme: e.target.value }));
  $("sentence-rules").addEventListener("change", (e) =>
    fcSetSettings({ sentenceRules: e.target.checked })
  );

  $("add-word").addEventListener("submit", (e) => {
    e.preventDefault();
    const word = $("new-word").value.trim();
    if (!word) return;
    $("new-word").value = "";
    if (settings.dictionary.some((w) => w.toLowerCase() === word.toLowerCase())) return;
    fcSetSettings({ dictionary: sortWords([...settings.dictionary, word]) });
  });

  // ---------- Dictionary file: one word per line ----------

  $("export-words").addEventListener("click", () => {
    const blob = new Blob([`${settings.dictionary.join("\n")}\n`], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = fcT("optExportFile");
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  $("import-words").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const known = new Set(settings.dictionary.map((w) => w.toLowerCase()));
    const added = [];
    for (const line of (await file.text()).split(/\r?\n/)) {
      const word = line.trim();
      // A word or a short expression, not a stray line of some other file.
      if (!word || word.length > 60 || known.has(word.toLowerCase())) continue;
      known.add(word.toLowerCase());
      added.push(word);
    }
    if (added.length) await fcSetSettings({ dictionary: sortWords([...settings.dictionary, ...added]) });
    $("import-result").textContent = fcPlural("optImported", added.length);
  });

  fcApi.storage.onChanged.addListener(async (_changes, area) => {
    if (area !== "local") return;
    settings = await fcGetSettings();
    render();
  });

  render();
})();
