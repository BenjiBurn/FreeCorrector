# Note for reviewers — FreeCorrector 1.6.0

FreeCorrector is a free, open-source (GPL-3.0) spelling and grammar checker for French and
English. All checking happens locally in the browser: the extension makes **no network
requests at all** (the CSP sets `connect-src 'self'`), collects no data and has no account,
no analytics and no remote code.

Source repository: https://github.com/BenjiBurn/FreeCorrector

## How the package is built

There is no transpiling, minifying or bundling of our own code. `scripts/build.js` only copies
`src/` into `dist/firefox/` (leaving out the Chromium-only folder `src/chromium/`, the
Thunderbird-only folder `src/thunderbird/` and the development test page `src/demo/`) and zips it.
For Thunderbird, see the "Thunderbird" section below.

To rebuild from the source archive (Node.js 18 or later, no dependencies to install):

```sh
node scripts/build.js firefox
# -> dist/firefox/ and dist/freecorrector-1.6.0-firefox.zip
node scripts/build.js thunderbird
# -> dist/thunderbird/ and dist/freecorrector-1.6.0-thunderbird.zip
```

## Third-party code (unmodified copies)

| Folder | Library | Version | Origin | License |
|---|---|---|---|---|
| `vendor/grammalecte/` | Grammalecte (French grammar checker) | 2.3.0 | the `grammalecte/` folder of the official Grammalecte add-on, `French-GC@grammalecte.net`, published on addons.mozilla.org | GPL-3.0 |
| `vendor/harper/` | harper.js (English grammar checker) | 2.10.0 | `dist/` of the npm package `harper.js@2.10.0` | Apache-2.0 |

All of these files are byte-for-byte identical to their origin, so they can be checked against
it:

- **Grammalecte:** compare `vendor/grammalecte/` with the `grammalecte/` folder of the
  Grammalecte 2.3.0 add-on. Upstream source: https://grammalecte.net
- **Harper:** run `npm pack harper.js@2.10.0` and compare `index.js`,
  `BinaryModule-BmeyZWwZ.js`, `slimBinary.js` and `harper_wasm_slim_bg.wasm` with
  `package/dist/`.
  - `harper_wasm_slim_bg.wasm` is Harper's WebAssembly build, compiled from the Rust sources at
    https://github.com/Automattic/harper (tag `v2.10.0`).
  - `index.js` contains Harper's own worker code as a string. Harper can start that worker for
    itself, but FreeCorrector only uses `LocalLinter`, which runs in our own module worker
    (`engine/english-worker.js`).

`'wasm-unsafe-eval'` in the CSP is only there to instantiate that WebAssembly module. There is no
`eval` and no remote script anywhere.

## Our own code

- `content/`: content scripts that draw underlines over text fields. The UI lives in a closed
  shadow root, and text is edited through `execCommand("insertText")` so that undo works.
- `engine/`: the checking engines, run in Web Workers started by the background page.
  - `host.js`: routes each paragraph to the French or English engine. Since 1.2.9 it terminates
    the workers after 3 minutes without a check, to give their memory back (on Chromium the
    offscreen document is closed too); the next focused text field starts them again. Since
    1.3.0 each engine's worker is also stopped on its own after 3 minutes without use, even while
    the other one keeps working.
  - `rules.js`, `english-rules.js`, `suggestions.js`, `sentence-rules.js`: our own rules and the
    ranking of suggestions.
- `data/fr-freq.txt`, `data/en-freq.txt`: word frequency lists from the FrequencyWords project
  (CC BY-SA 4.0, https://github.com/hermitdave/FrequencyWords). They are used to rank
  suggestions and, since 1.2.6, to tell French from English (`engine/language.js` reads them
  from the extension with `fetch(runtime.getURL(...))`, allowed by `connect-src 'self'`).
- `editor/`: an extension page where users can paste and check a longer text.
- `conjugator/` (new in 1.4.0): an extension page showing every tense of a French verb. It runs
  Grammalecte's own conjugation module (`vendor/grammalecte/fr/conj.js`, unmodified, with its
  `conj_data.json`) in a Web Worker of its own (`conj-worker.js`). Opened from the popup, from a
  tab of the editor page, or from the bubble of a conjugation mistake (the content script asks the
  background to open it with `tabs.create`; in Thunderbird, `windows.create`). No network request.
  Since 1.5.0 it also conjugates English verbs: `en-conj.js` (our code) with `en-verbs.js`, a data
  file made by `scripts/en-verbs.js` from Harper's dictionary (harper-core, Apache-2.0, fixed commit) and `data/en-freq.txt`.
- Google Docs (new in 1.4.0): Docs draws its text in a `<canvas>`, so there is no text field to read.
  Docs offers an "annotated canvas" for this: when a page variable names an extension, it adds
  an invisible copy of each line (SVG `rect` elements with an `aria-label` holding the text).
  - `content/docs-annotate.js` is the only script that runs in the page's world (`"world": "MAIN"`,
    `document_start`, matching `https://docs.google.com/document/*` only). It is one line: it sets
    `window._docs_annotate_canvas_by_ext` to our Chrome Web Store id. It reads nothing and sends nothing.
  - `content/docs-field.js` (isolated world, like the other content scripts) reads those labels,
    draws the underlines over the page, and applies a fix by selecting the word with simulated
    clicks and typing the replacement as key events into Docs' own input iframe, so that Ctrl+Z
    undoes it. The text goes to our background page only, like any other field.
- `lib/menus.js`: three right-click entries on selected text.
  - "Check with FreeCorrector" stores the selection in `storage.local` and opens the editor page with it.
  - "Report a missed mistake" (new in 1.2.8) opens the same report page as the bubble's "Report" button
    (see below) with the selection in the URL fragment: no request, nothing sent until the user clicks "Send".
  - "Conjugate …" (new in 1.5.0) opens the conjugator page on the selected word (`tabs.create`).
- `lib/action-icon.js` (new in 1.3.0): the toolbar icon turns grey, per tab, when checking is off
  on the page. Without the "tabs" permission, the top frame's content script reports its state
  (`{ type: "pageState" }`) and the background sets the icon with `action.setIcon({ tabId })`;
  the grey icons are `icons/icon-off*`. No new permission.
- `welcome/`: a page opened once, on `runtime.onInstalled` with reason `install` (`lib/welcome.js`).
- "Report" in the bubble (`content/ui.js`, `fcReportUrl`): opens a tab on the author's website,
  `https://lapigeonnerie.fr/freecorrector/report#r=…`, with the sentence, the underlined word and
  the suggestion in the URL fragment. The extension makes no request: the background only opens
  the tab, a fragment is never sent to the server, and the page sends nothing until the user has
  reviewed (and can edit) the content and clicked "Send". Privacy policy:
  https://lapigeonnerie.fr/freecorrector-confidentialite
- The popup may show a "leave a review" link after 100 applied fixes; the counter (`fixCount`)
  stays in `storage.local`.
- `_locales/`: the interface in French and English (`default_locale` is `en`).

## Permissions

- `storage`: settings (since 1.6.0 also the underline style: colours, line, width), personal dictionary and the editor page's draft (`storage.local` only).
- `activeTab`: the popup reads the current tab's host name to let the user turn checking off for
  that site.
- `contextMenus`: one entry on selected text, "Check with FreeCorrector", which opens the
  extension's editor page with that text (new in 1.2.1).
- `commands` (manifest key, no permission): one keyboard shortcut, Ctrl+Shift+Space by default in Firefox (Ctrl+Shift+F, now taken by Firefox 159, until 1.4.0), "Fix
  every mistake in the field". `lib/commands.js` sends `{ type: "fixAll" }` to the active tab's
  content script, which applies the first suggestion of each problem in the focused field.
- The content script matches `<all_urls>` because checking must work in any text field. It reads
  text only from the field the user is typing in, and sends it to the extension's own background
  page through `runtime.sendMessage`. Sign-in fields (user name, e-mail, password forms,
  one-time codes) are left alone (new in 1.2.6).
- New in 1.2.6, no new permission: the content script asks the background for the host name of
  its tab (`{ type: "siteHost" }`, answered from `sender.tab.url`), so that the popup's "turn off
  on this site" switch also covers frames the page shows from other hosts.

## Firefox for Android

New in 1.2.5: the manifest declares `gecko_android`. Context menus and keyboard shortcuts do not
exist there; `lib/menus.js` and `lib/commands.js` check for those APIs and do nothing without
them. Everything else (underlines, popup, options, editor page) works the same.

## Thunderbird

The Thunderbird package (`node scripts/build.js thunderbird`) is the Firefox one with a
different manifest, written by `scripts/build.js`:

- No `content_scripts` and no host permissions: Thunderbird has no web pages to check. The same
  content scripts run only in the message compose window, as compose scripts:
  `thunderbird/compose.js` registers them with `messenger.scripting.compose.registerScripts`.
  When the add-on is installed or updated, it also injects them into the compose windows that are
  already open. `thunderbird/scripts.js` (written by the build from `src/manifest.json`) lists the
  files.
- Permissions: `compose` and `scripting` for the compose scripts, `menus` instead of
  `contextMenus`, no `activeTab`. `compose_action` repeats the toolbar button in the compose
  window (its `default_label` stays "FreeCorrector"; the title, shown as the tooltip, gives
  the number of mistakes).
- Thunderbird's own spell checker would underline the same words as ours, and it ignores
  `spellcheck="false"` in the compose window. When our checker attaches to a message, the
  background calls `compose.setActiveDictionaries(tabId, [])` once for that window. The user
  can choose a language again from the status bar; we do not turn it off a second time.
- In the compose window, the whole document is the message: Thunderbird sends everything in it,
  even what comes after `<body>`. In an HTML message, nothing of ours stays in the document: the
  underlines are drawn with the CSS Custom Highlight API (`CSS.highlights`, with a constructed
  stylesheet in `document.adoptedStyleSheets`), which adds no node; the number of mistakes is
  shown on the compose window's button (`composeAction.setBadgeText`), whose popup opens the list
  of mistakes; the suggestion card and the list are in the document only while they are open, and
  `compose.onBeforeSend` closes them before the message is sent. In a plain text message, only the
  text of `<body>` is sent: the layer goes after `<body>`, as on a web page. The quoted message of
  a reply, its "X wrote:" line and the signature are not checked.

## Testing

Open any page with a text field, or the extension's own editor page (toolbar button → "Ouvrir le
correcteur"), and type for example `je suis aller au marché` or `Their going tomorow`: the mistakes get underlined
and a counter shows at the bottom right of the field. Clicking an underlined word opens the
suggestions.

In Thunderbird, write a new message (or reply to one) and type the same sentences in its body.
