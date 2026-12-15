// Builds one package per browser family from src/:
//
//   node scripts/build.js            -> dist/firefox, dist/thunderbird, dist/chromium + zips
//   node scripts/build.js firefox    -> only Firefox
//   node scripts/build.js web        -> dist/web, the proofreader as a web page
//                                       (scripts/deploy-web.js puts it on a website)
//
// firefox:  Firefox (desktop and Android), uses the background page (background.js).
// thunderbird: Thunderbird, the same background page; checks the compose window.
// chromium: Chrome, Edge, Opera, Brave, Vivaldi; service worker + offscreen
//           document (src/chromium/), PNG icons.
//
// No dependencies: the zip files are written with Node's zlib.

"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");

const PNG_ICONS = {
  16: "icons/icon-16.png",
  32: "icons/icon-32.png",
  48: "icons/icon-48.png",
  128: "icons/icon-128.png",
};

const TARGETS = {
  firefox: {
    // The test page (demo/) is for development only: never published.
    exclude: ["chromium", "demo", "thunderbird", "web"],
    // Firefox 159 took Ctrl+Shift+F for its add-ons manager: "fix all" is
    // Ctrl+Shift+Space there (Mac unchanged: Firefox uses Cmd+Shift+E). The other
    // browsers keep Ctrl+Shift+F, which their users know.
    manifest: (m) => {
      const out = structuredClone(m);
      out.commands["fix-all"].suggested_key.default = "Ctrl+Shift+Space";
      return out;
    },
  },
  // Thunderbird: no web pages, the checker runs in the message compose window.
  // The content scripts become compose scripts, registered by
  // thunderbird/compose.js; thunderbird/scripts.js (written below) lists them.
  thunderbird: {
    exclude: ["chromium", "demo", "web"],
    manifest: (m) => {
      const out = { ...m };
      delete out.content_scripts;
      out.permissions = [
        ...m.permissions.filter((p) => p !== "activeTab" && p !== "contextMenus"),
        "menus", "compose", "scripting",
      ];
      const scripts = m.background.scripts;
      out.background = {
        scripts: [...scripts.slice(0, -1), "thunderbird/scripts.js", "thunderbird/compose.js", scripts.at(-1)],
      };
      // The button's label stays "FreeCorrector": without default_label, Thunderbird
      // shows the title, which content/ui.js sets to "3 problèmes détectés…" (the
      // tooltip); the number is already on the badge.
      out.compose_action = { ...m.action, default_label: "FreeCorrector" };
      out.browser_specific_settings = { gecko: m.browser_specific_settings.gecko };
      return out;
    },
    files: (m) => ({
      "thunderbird/scripts.js":
        "// Written by scripts/build.js: the content scripts of src/manifest.json.\n" +
        `self.FC_COMPOSE_SCRIPTS = ${JSON.stringify(m.content_scripts[0].js.map((f) => `/${f}`))};\n`,
    }),
  },
  chromium: {
    exclude: ["background.js", "demo", "thunderbird", "web"],
    manifest: (m) => {
      const out = { ...m };
      delete out.browser_specific_settings;
      delete out.author; // Chrome expects { email }, not a name
      out.minimum_chrome_version = "116";
      out.background = { service_worker: "chromium/service-worker.js" };
      out.permissions = [...new Set([...(m.permissions ?? []), "offscreen"])];
      out.icons = PNG_ICONS;
      out.action = { ...m.action, default_icon: PNG_ICONS };
      return out;
    },
  },
};

function copyTree(from, to, exclude, rel = "") {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    if (exclude.includes(relPath)) continue;
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dst, exclude, relPath);
    else fs.copyFileSync(src, dst);
  }
}

function listFiles(dir, rel = "") {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) out.push(...listFiles(path.join(dir, entry.name), relPath));
    else out.push(relPath);
  }
  return out.sort();
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// Minimal zip writer (deflate, no zip64): enough for an extension package.
function writeZip(dir, zipPath) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const rel of listFiles(dir)) {
    const data = fs.readFileSync(path.join(dir, rel));
    const packed = zlib.deflateRawSync(data, { level: 9 });
    const name = Buffer.from(rel, "utf8");
    const crc = crc32(data);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4); // version needed
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(8, 8); // deflate
    local.writeUInt32LE(0, 10); // time/date
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    parts.push(local, name, packed);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    entry.writeUInt16LE(20, 6);
    entry.writeUInt16LE(0x0800, 8);
    entry.writeUInt16LE(8, 10);
    entry.writeUInt32LE(0, 12);
    entry.writeUInt32LE(crc, 16);
    entry.writeUInt32LE(packed.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    central.push(entry, name);
    offset += local.length + name.length + packed.length;
  }
  const centralSize = central.reduce((n, b) => n + b.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(central.length / 2, 8);
  end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  fs.writeFileSync(zipPath, Buffer.concat([...parts, ...central, end]));
}

function build(name) {
  const target = TARGETS[name];
  const out = path.join(DIST, name);
  fs.rmSync(out, { recursive: true, force: true });
  copyTree(SRC, out, target.exclude);
  const manifest = JSON.parse(fs.readFileSync(path.join(SRC, "manifest.json"), "utf8"));
  const final = target.manifest(manifest);
  fs.writeFileSync(path.join(out, "manifest.json"), JSON.stringify(final, null, 2) + "\n");
  for (const [rel, content] of Object.entries(target.files?.(manifest) ?? {})) {
    fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
    fs.writeFileSync(path.join(out, rel), content);
  }
  const zip = path.join(DIST, `freecorrector-${final.version}-${name}.zip`);
  writeZip(out, zip);
  const size = (fs.statSync(zip).size / 1024 / 1024).toFixed(1);
  console.log(`${name.padEnd(9)} dist/${name}/  ->  ${path.relative(ROOT, zip)} (${size} Mo)`);
}

// The proofreader as a web page (lapigeonnerie.fr/freecorrector/correcteur):
// the editor page, its engines, and web/fc-web.js standing in for the extension
// APIs. dist/web/index.html is a standalone copy to try it locally; the site
// serves the same files with its own page around them. The conjugator's
// files are for the Windows app's conjugator window (windows/app/tools/settings-page.js).
const WEB_FILES = [
  "lib/settings.js", "lib/i18n.js", "lib/common.css",
  "content/styles.js", "content/field.js", "content/ui.js",
  "editor/editor.css", "editor/editor.js",
  "conjugator/conjugator.css", "conjugator/conjugator.js", "conjugator/conj-worker.js",
  "conjugator/en-conj.js", "conjugator/en-verbs.js",
  "icons/icon.svg", "web/fc-web.js",
];
const WEB_DIRS = ["engine", "vendor", "data"];

function buildWeb() {
  const out = path.join(DIST, "web");
  fs.rmSync(out, { recursive: true, force: true });
  for (const rel of WEB_FILES) {
    fs.mkdirSync(path.dirname(path.join(out, rel)), { recursive: true });
    fs.copyFileSync(path.join(SRC, rel), path.join(out, rel));
  }
  for (const dir of WEB_DIRS) copyTree(path.join(SRC, dir), path.join(out, dir), []);
  // READMEs stay in the repository.
  for (const rel of listFiles(out)) if (/(^|\/)README\.(md|txt)$/.test(rel)) fs.rmSync(path.join(out, rel));
  const messages = {};
  for (const lang of ["fr", "en"]) messages[lang] = JSON.parse(fs.readFileSync(path.join(SRC, "_locales", lang, "messages.json"), "utf8"));
  fs.writeFileSync(path.join(out, "web/messages.js"), `self.FC_MESSAGES = ${JSON.stringify(messages)};\n`);
  // The standalone page: editor.html with paths from the root and the web scripts.
  const html = fs.readFileSync(path.join(SRC, "editor/editor.html"), "utf8")
    .replace(/(href|src)="\.\.\//g, '$1="')
    .replace('href="editor.css"', 'href="editor/editor.css"')
    .replace('src="editor.js"', 'src="editor/editor.js"')
    .replace('<script src="lib/settings.js"></script>', '<script src="web/messages.js"></script>\n  <script src="web/fc-web.js"></script>\n  <script src="lib/settings.js"></script>')
    .replace('<script src="engine/language.js"></script>', '<script src="engine/language.js"></script>\n  <script src="engine/host.js"></script>');
  fs.writeFileSync(path.join(out, "index.html"), html);
  console.log(`web       dist/web/  (${listFiles(out).length} fichiers)`);
}

const wanted = process.argv.slice(2);
for (const name of wanted.length ? wanted : Object.keys(TARGETS)) {
  if (name === "web") {
    buildWeb();
    continue;
  }
  if (!TARGETS[name]) {
    console.error(`Cible inconnue : ${name} (choix : ${Object.keys(TARGETS).join(", ")})`);
    process.exit(1);
  }
  build(name);
}
