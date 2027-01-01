// The extension's options page in the Windows app's settings window, after
// web/fc-web.js: the few things a web page lacks, and the parts that only
// make sense in a browser hidden (keyboard shortcuts, sites).

browser.runtime.getManifest = () => ({ version: new URLSearchParams(location.search).get("v") ?? "" });

// « Vos statistiques »: the app counts its fixes in the registry (Review.cs), not in the
// page's storage; PageWindow.cs passes the count as ?fixes=.
const fcLocalGet = browser.storage.local.get.bind(browser.storage.local);
browser.storage.local.get = async (keys) => {
  const out = await fcLocalGet(keys);
  if (keys === "fixCount") out.fixCount = Number(new URLSearchParams(location.search).get("fixes")) || 0;
  return out;
};

document.head.append(Object.assign(document.createElement("style"), {
  textContent: "#shortcut, #shortcut-toggle, section:has(#sites) { display: none; }",
}));

// The app's badge (Overlay.cs), under the theme: the extension has one in every
// field and no switch for it; here it is drawn over other applications.
{
  const fr = browser.i18n.getMessage("@@ui_locale") === "fr";
  const row = document.createElement("label");
  row.className = "row";
  const text = document.createElement("span");
  text.append(
    Object.assign(document.createElement("strong"), { textContent: fr ? "Afficher la pastille" : "Show the badge" }),
    " ",
    Object.assign(document.createElement("span"), {
      className: "muted",
      textContent: fr
        ? "En bas à droite du champ où vous écrivez (Word, Outlook, Teams…) : le nombre de fautes, ou une coche verte. Elle montre que FreeCorrector surveille ce champ."
        : "At the bottom right of the field you are typing in (Word, Outlook, Teams…): the number of mistakes, or a green tick. It shows that FreeCorrector is watching that field.",
    }),
  );
  const input = Object.assign(document.createElement("input"), { type: "checkbox", id: "app-badge", className: "switch" });
  row.append(text, input);
  document.getElementById("theme")?.closest("label")?.after(row);
  browser.storage.local.get("appBadge").then(({ appBadge }) => { input.checked = appBadge !== false; });
  input.addEventListener("change", () => browser.storage.local.set({ appBadge: input.checked }));
}
