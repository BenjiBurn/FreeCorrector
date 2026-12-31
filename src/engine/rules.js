// FreeCorrector's own grammar rules, for frequent mistakes Grammalecte misses.
// Each rule looks at a word and its neighbours, using the dictionary's
// morphology (verb, participle, adjective…), and stays conservative: a missed
// error is better than a false alarm on correct text.

/* global conj, suggPlur, suggVerbPpas, suggVerbTense */
/* exported fcCustomRules, fcIsTypographicOnly, fcLooksLikeProperNoun, fcUrlRanges */

// Printer's typography: superscript ordinals, narrow spaces, true ellipsis,
// en dash, curly quotes. Fixes that only change these are hidden unless the
// user turns on the picky mode ("1er" -> "1ᵉʳ", "..." -> "…", "6 414").
const FC_TYPO_CHARS = new Map([
  ["ᵉ", "e"], ["ʳ", "r"], ["ᵈ", "d"], ["ˢ", "s"], ["ᵐ", "m"], ["ⁿ", "n"], ["ᵒ", "o"], ["ᵍ", "g"],
  ["…", "..."], ["–", "-"], ["—", "-"], ["−", "-"], ["‐", "-"], ["‑", "-"],
  [" ", " "], [" ", " "], [" ", " "], [" ", " "], [" ", " "],
  ["’", "'"], ["‘", "'"], ["‹", "'"], ["›", "'"], ["«", "\""], ["»", "\""], ["“", "\""], ["”", "\""],
]);

function fcPlainTypography(s) {
  let out = "";
  for (const ch of s) out += FC_TYPO_CHARS.get(ch) ?? ch;
  // Normal spaces count: " ," -> "," is a real fix, not printer's typography.
  return out;
}

function fcIsTypographicOnly(word, replacements) {
  const plain = fcPlainTypography(word);
  // Grammalecte lists variants ("“", "‘", "‹"): one plain match is enough.
  return replacements.some((r) => fcPlainTypography(r) === plain);
}

// Web addresses, e-mails and domain names ("victor-hugo.lu", "Last.fm") are
// not prose: no error inside them.
const FC_URL_LIKE =
  /(https?:\/\/|www\.)\S+|[\w.+-]+@[\w-]+(\.[\w-]+)+|([\p{L}\p{N}-]+\.)+\p{L}{2,6}\/\S*|[\p{L}\p{N}-]+(\.[\p{L}\p{N}-]+)*\.(com|fr|org|net|io|lu|fm|be|ch|ca|eu|de|uk|info|dev|app|ai|co|me|tv|gl|gouv|edu|html?|php|js|pdf|png|jpe?g)(?![\p{L}\p{N}]|\.[\p{L}\p{N}])(\/\S*)?/giu;

function fcUrlRanges(paragraph) {
  const out = [];
  for (const m of paragraph.matchAll(FC_URL_LIKE)) out.push([m.index, m.index + m[0].length]);
  return out;
}

// Unknown capitalized words in the middle of a sentence are names (people,
// places, brands): flagging them is noise. Same for acronyms and codes.
// Letters French never uses: a word with one is a foreign name ("Łukasz").
const FC_FOREIGN_LETTERS = /[łøåßğşıčćžšőűăţșțđħŋþðæ]/i;
// Any accented letter outside the French alphabet: "Siobhán", "Björk", "Nguyễn".
const FC_NON_FRENCH_LETTER = /(?![éèêëàâîïôûùüÿçœæ])[^\p{ASCII}\p{N}\p{P}\p{S}\p{Z}]/iu;
const FC_HONORIFIC = /(^|[\s(])(M|Mme|Mlle|MM|Mmes|Dr|Pr|Me|Mr|Mrs|Ms|St|Ste|Sr)\.?\s*$/;
// The period of an initial or of an abbreviation ends no sentence: "Nils J. Nilsson",
// "J.-P. Amat", "éd. Masson", "cf. Pauca meae". (Not "etc.", which often ends one.)
const FC_INITIAL_BEFORE = /(^|[\s(.’'-])\p{Lu}\.$/u;
const FC_ABBREVIATION_BEFORE = /(^|[\s(])(éd|Éd|éds|cf|coll|dir|trad|préf|rééd|ill|vol|chap|al)\.$/;

// "l'Education nationale", "le Ministère de l'Equipement": a capital E without its
// accent, on a word that is a common noun with it (éducation), is a typo, not a name.
// Not "Eden Hazard": a name follows; not "Pearson Education": a name comes before, the
// word is part of it (often English). (All capitals, "EDUCATION", stay accepted.)
function fcMissingCapitalAccent(paragraph, start, word) {
  if (word[0] !== "E" || word.length < 3 || typeof spellChecker === "undefined") return false;
  if (/\p{Lu}[\p{L}.’'-]*\s+$/u.test(paragraph.slice(Math.max(0, start - 40), start))) return false;
  try {
    if (spellChecker.isValidToken(word)) return false;
    const rest = word.slice(1).toLowerCase();
    // A noun or an adjective: not only a verb form ("Elise", "que j'élise").
    const common = ["é", "è", "ê"].some((a) => spellChecker.isValidToken(a + rest) &&
      spellChecker.getMorph(a + rest).some((m) => /:[NA]/.test(m) && !/:M/.test(m)));
    if (!common) return false;
    const next = /^\s+(\p{Lu}[\p{L}’'-]*)/u.exec(paragraph.slice(start + word.length));
    return !next || spellChecker.isValidToken(next[1].toLowerCase());
  } catch {
    return false;
  }
}

// "Joyeux Noel", "le père Noel", "un sapin de Noel": the holiday without its diaeresis, not
// a name. Only after words that announce it: "le frère de Noel", "les chansons de Noel",
// "mon père Noel" may be people, and so is a name that goes on ("le père Noel Dupont").
const FC_BEFORE_CHRISTMAS = /(^|[^\p{L}])((?<!(^|[^\p{L}])[mts]on\s+)père|mère|(sapins?|marchés?|réveillons?|vacances|fêtes|veille|période|magie|bûches?|boules?|décorations?|guirlandes?|trêve)\s+de)\s+$/iu;

function fcMissingChristmasAccent(paragraph, start, word) {
  if (word !== "Noel") return false;
  const before = paragraph.slice(Math.max(0, start - 40), start);
  return /(^|[^\p{L}])joyeux\s+$/iu.test(before) ||
    FC_BEFORE_CHRISTMAS.test(before) && !/^\s+\p{Lu}/u.test(paragraph.slice(start + word.length));
}

function fcLooksLikeProperNoun(paragraph, start, word) {
  if (fcMissingChristmasAccent(paragraph, start, word)) return false;
  if (/\d/.test(word)) return true;
  if (word.length > 1 && word === word.toUpperCase()) return true;
  // Not a French word at all ("phở", "smörgåsbord"): typos keep French letters.
  if (FC_NON_FRENCH_LETTER.test(word.normalize("NFC"))) return true;
  // @mentions and #hashtags
  if (/[@#][\w.-]*$/.test(paragraph.slice(Math.max(0, start - 30), start))) return true;
  if (word[0] === word[0].toLowerCase()) return false;
  if (fcMissingCapitalAccent(paragraph, start, word)) return false;
  const before = paragraph.slice(0, start).trimEnd();
  // (An opening parenthesis starts a sentence only after the end of one: "(Ruy Blas en
  // 1872)", "(Agaricus bisporus)" are names in the middle of a sentence.)
  const sentenceStart = before === "" || /[.!?…:«"“\n]$/.test(before) ||
    /\($/.test(before) && /(^|[.!?…:«"“\n])$/.test(before.slice(0, -1).trimEnd());
  if (!sentenceStart) return true;
  if (FC_INITIAL_BEFORE.test(before) || FC_ABBREVIATION_BEFORE.test(before)) return true;
  // At the start of a sentence: "M. Benali", "Łukasz et Zoë", "Kenji m’a dit".
  if (FC_HONORIFIC.test(before)) return true;
  if (FC_FOREIGN_LETTERS.test(word) || FC_NON_FRENCH_LETTER.test(word.normalize("NFC"))) return true;
  // A run of capitalized words: "Sigur Rós", "Internal Server Error".
  if (/^\s+\p{Lu}[\p{L}’'-]*\s+\p{Lu}/u.test(paragraph.slice(start + word.length))) return true;
  // A first name the frequency list knows (it comes from film subtitles, full
  // of names), while typos are absent from it.
  // But not a word missing an accent or an apostrophe ("Ca", "Jai", "Etes"):
  // people write those too, so they are in the list as well.
  if (typeof fcFrequency === "function" && fcFrequency(word) >= 2) {
    const key = (w) => fcPlain(w).replace(/\s/g, "");
    let near = [];
    try {
      near = fcSpellSuggestions(spellChecker, word, 6);
    } catch {
      // No dictionary at hand.
    }
    // (Another name only an accent away is no hint: "Kévin" and "Kevin".)
    const common = (s) => /['’\s]/.test(s) || spellChecker.isValidToken(s.toLowerCase());
    return !near.some((s) => key(s) === key(word) && common(s));
  }
  // Followed by "et" + another capitalized word: "Ahmed et Leïla".
  return /^\s+(et|ou|&)\s+\p{Lu}/u.test(paragraph.slice(start + word.length));
}

const FC_SUBJECTS = new Set(["je", "j’", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles", "ça", "cela", "qui"]);
const FC_CLAUSE_START = new Set(["", ".", ",", ";", ":", "!", "?", "et", "mais", "si", "quand", "que", "qu’", "comme", "car", "donc", "alors", "puis", "lorsque", "parce"]);
const FC_KNOW_VERBS = /^(sai[st]|savez|savons|savent|savoir|su|demande[sz]?|demandent|demander|dis|dit|dites|disent|dire|comprends?|comprenez|comprendre|ignore[sz]?|voi[st]|voyez|voir|regarde[sz]?|montre[sz]?|explique[sz]?|cherche[sz]?|devine[sz]?|oublié|rappelle[sz]?|imagine[sz]?)$/;
const FC_TIME_PLACE_NOUNS = /^(jour|moment|endroit|ville|pays|année|époque|instant|soir|matin|nuit|semaine|mois|heure|lieu|pièce|maison|rue|quartier|période|temps|là)$/;
const FC_DAYS = /^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|aujourd’hui|hier|matin|soir|midi|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)$/;

// Two words that make a hyphenated compound. `needDet`: only after these words
// ("ma belle mère" is the mother-in-law, "une belle mère" may not be).
const FC_HYPHEN_COMPOUNDS = {
  "belle mère": { fix: "belle-mère", needDet: /^(ma|ta|sa|la|notre|votre|leur|ma|future)$/ },
  "beau père": { fix: "beau-père", needDet: /^(mon|ton|son|le|notre|votre|leur|futur)$/ },
  "belle sœur": { fix: "belle-sœur", needDet: /^(ma|ta|sa|la|notre|votre|leur)$/ },
  "beau frère": { fix: "beau-frère", needDet: /^(mon|ton|son|le|notre|votre|leur)$/ },
  "belle fille": { fix: "belle-fille", needDet: /^(ma|ta|sa|la|notre|votre|leur)$/ },
  "beau fils": { fix: "beau-fils", needDet: /^(mon|ton|son|le|notre|votre|leur)$/ },
  "grand mère": { fix: "grand-mère" }, "grand père": { fix: "grand-père" }, "grands parents": { fix: "grands-parents" },
  "grand mères": { fix: "grands-mères" }, "arrière grand": { fix: "arrière-grand" }, "petit fils": { fix: "petit-fils", needDet: /^(mon|ton|son|le|notre|votre|leur)$/ },
  "petits enfants": { fix: "petits-enfants", needDet: /^(mes|tes|ses|nos|vos|leurs)$/ },
  "week end": { fix: "week-end" }, "week ends": { fix: "week-ends" }, "là bas": { fix: "là-bas" }, "là haut": { fix: "là-haut" },
  "au dessus": { fix: "au-dessus" }, "au dessous": { fix: "au-dessous" }, "au delà": { fix: "au-delà" },
  "c’est à": { fix: "c’est-à", needDet: /^$/ }, "vis à": { fix: "vis-à" }, "après midi": { fix: "après-midi" },
  "rendez vous": { fix: "rendez-vous" }, "porte monnaie": { fix: "porte-monnaie" }, "arc en": { fix: "arc-en" },
  "celui ci": { fix: "celui-ci" }, "celle ci": { fix: "celle-ci" }, "ceux ci": { fix: "ceux-ci" }, "celui là": { fix: "celui-là" },
  "celle là": { fix: "celle-là" }, "ceux là": { fix: "ceux-là" }, "peut être": { fix: "peut-être", needDet: /^(,|\.|$|oui|non|mais|et|ou|alors|donc|bien|est|sont|était|a|ont|avait)$/ },
  "t il": { fix: "t-il" }, "quatre vingt": { fix: "quatre-vingt" }, "quatre vingts": { fix: "quatre-vingts" }, "dix huit": { fix: "dix-huit" },
  "dix sept": { fix: "dix-sept" }, "dix neuf": { fix: "dix-neuf" }, "vingt deux": { fix: "vingt-deux" }, "trente trois": { fix: "trente-trois" },
  // Verb + noun objects ("ces grilles pain" -> grille-pain).
  "grille pain": { fix: "grille-pain" }, "grilles pain": { fix: "grille-pain" }, "sèche cheveux": { fix: "sèche-cheveux" },
  "lave vaisselle": { fix: "lave-vaisselle" }, "lave linge": { fix: "lave-linge" }, "tire bouchon": { fix: "tire-bouchon" },
  "tire bouchons": { fix: "tire-bouchons" }, "ouvre boîte": { fix: "ouvre-boîte" }, "ouvre boîtes": { fix: "ouvre-boîtes" },
  "porte clés": { fix: "porte-clés" }, "porte clé": { fix: "porte-clé" }, "chauffe eau": { fix: "chauffe-eau" },
  "garde robe": { fix: "garde-robe" }, "pare brise": { fix: "pare-brise" }, "pare chocs": { fix: "pare-chocs" },
  "essuie glace": { fix: "essuie-glace" }, "essuie glaces": { fix: "essuie-glaces" }, "casse croûte": { fix: "casse-croûte" },
  "gratte ciel": { fix: "gratte-ciel" }, "porte parole": { fix: "porte-parole" }, "presse agrumes": { fix: "presse-agrumes" },
  "avant hier": { fix: "avant-hier" }, "après demain": { fix: "après-demain" }, "porte bagages": { fix: "porte-bagages" },
  "cocotte minute": { fix: "cocotte-minute" }, "cocote minute": { fix: "cocotte-minute" }, "cocottes minute": { fix: "cocottes-minute" },
  "sous sol": { fix: "sous-sol", needDet: /^(le|un|au|du|mon|ton|son|notre|votre|leur|ce)$/ },
};

// Texting abbreviations: offered as a style suggestion (blue), not an error.
const FC_ABBREVIATIONS = {
  pk: "pourquoi", pq: "pourquoi", bcp: "beaucoup", dsl: "désolé", slt: "salut", bjr: "bonjour", bsr: "bonsoir",
  mtn: "maintenant", qqn: "quelqu’un", qqch: "quelque chose", pcq: "parce que", tjs: "toujours",
  jsp: "je ne sais pas", cad: "c’est-à-dire", pr: "pour", mrc: "merci", tt: "tout", ns: "nous",
};

// Words written as they sound (texting), with their standard spelling.
// Deliberate abbreviations ("stp", "mdr", "bcp") are not here: they are
// accepted as they are (informal.js).
const FC_SMS_WORDS = {
  jsuis: "je suis", chui: "je suis", chuis: "je suis", jvais: "je vais", jsais: "je sais", jpeux: "je peux",
  jveux: "je veux", jpense: "je pense", jcrois: "je crois", jarrive: "j’arrive", jtaime: "je t’aime",
  jte: "je te", jme: "je me", jle: "je le", ya: "il y a", koi: "quoi", kwa: "quoi", kan: "quand", ke: "que",
  kel: "quel", kelle: "quelle", ki: "qui", sava: "ça va", cava: "ça va", quesque: "qu’est-ce que",
  keske: "qu’est-ce que", kesk: "qu’est-ce que", kesse: "qu’est-ce", biensur: "bien sûr", bisur: "bien sûr",
  dacc: "d’accord", dac: "d’accord", dak: "d’accord", daccord: "d’accord", tjr: "toujours", tjrs: "toujours",
  jamai: "jamais", aujourdhui: "aujourd’hui", parceque: "parce que", jé: "j’ai", tro: "trop", oci: "aussi",
  ossi: "aussi", mé: "mais", tt: "tout", ct: "c’était", cétait: "c’était", cété: "c’était", jétais: "j’étais",
  jetais: "j’étais", jaurais: "j’aurais", javais: "j’avais", jarrête: "j’arrête", tinquiète: "t’inquiète",
  tinquietes: "t’inquiète", bi1: "bien", "2main": "demain", "2m1": "demain", koi29: "quoi de neuf", jen: "j’en", jy: "j’y", koman: "comment", komen: "comment", kom: "comme", kelle: "quelle",
};

const FC_CA_VERBS = /^(va|vas|ira|irait|allait|suffit|suffira|dépend|arrive|change|commence|existe|sert|coûte|vaut|devient|reste|semble|ressemble|peut|pourrait|doit|devrait|fait|faisait|fera|ferait|marche|marchait|roule|craint|compte|presse|passe|tombe|tourne|plaît|plait|m’|t’|s’|n’|ne|me|te|nous|vous|lui|leur|y|en)$/;

// Words with their position: letters (with apostrophes and hyphens) or a single
// punctuation mark. Elided words keep their apostrophe: "j’", "qu’".
function fcTokens(text) {
  const out = [];
  const re = /[\p{L}\p{N}]+(?:[-][\p{L}\p{N}]+)*['’]?|[^\s\p{L}\p{N}]/gu;
  let m;
  while ((m = re.exec(text))) {
    out.push({ text: m[0], lower: m[0].toLowerCase().replace(/'/g, "’"), start: m.index, end: m.index + m[0].length });
  }
  return out;
}

function fcMorph(spellChecker, word) {
  try {
    return spellChecker.getMorph(word.toLowerCase().replace(/’$/, ""));
  } catch {
    return [];
  }
}

const fcHas = (morphs, re) => morphs.some((m) => re.test(m));

// The same verb, same tense, at another person: ("sont", "3s") -> "est".
// Null when the word is not a conjugated verb or already has that person.
function fcConjugateAs(spellChecker, word, person) {
  const morphs = fcMorph(spellChecker, word);
  if (morphs.some((m) => new RegExp(`:(Ip|Iq|If|K|Sp|Is)[^/]*:${person}`).test(m))) return null;
  for (const m of morphs) {
    const found = m.match(/^>([^/]+)\/:V[^/]*?:(Ip|Iq|If|K|Sp|Is)/);
    if (!found) continue;
    try {
      const form = conj.getConj(found[1], `:${found[2]}`, `:${person}`);
      if (form) return form;
    } catch {
      // Unknown conjugation.
    }
  }
  return null;
}

const FC_LANGUAGE_NAMES = /^(français|anglais|allemand|espagnol|italien|portugais|chinois|japonais|arabe|russe|néerlandais|coréen|grec|polonais|turc|hindi|latin|hébreu|suédois|norvégien|danois|breton|basque|catalan|corse|occitan|alsacien|créole|wolof|berbère|vietnamien|thaï|persan|roumain|hongrois|tchèque|ukrainien)$/;
const FC_PROFESSIONS = /^(coiffeur|coiffeuse|médecin|dentiste|docteur|boulanger|boulangère|garagiste|kiné|kinésithérapeute|pharmacien|pharmacienne|notaire|vétérinaire|véto|psy|opticien|boucher|bouchère|plombier|avocat|avocate|ophtalmo|gynéco|dermato|osteo|ostéo|ostéopathe|épicier|fleuriste|banquier|comptable|mécanicien)$/;

function fcCustomRules(paragraph, spellChecker, existing) {
  const tokens = fcTokens(paragraph);
  const out = [];
  const free = (t) => !existing.some((m) => m.offset < t.end && t.start < m.offset + m.length) &&
    !out.some((m) => m.offset < t.end && t.start < m.offset + m.length);
  const morph = (t) => (t ? fcMorph(spellChecker, t.text) : []);
  // Fixes use the apostrophe the user types.
  const straight = paragraph.includes("'") && !paragraph.includes("’");
  const apo = (s) => (straight ? s.replace(/’/g, "'") : s);
  // `override`: this rule knows better than Grammalecte's overlapping report,
  // which checkParagraph then drops ("je c’est" is "sais", not "s’est").
  // `replacement`: one fix, or several, best first.
  // `keepCase`: the fix is about the case itself ("Français" -> "français").
  const add = (t, replacement, message, override = false, keepCase = false, category = "grammar") => {
    if (override ? out.some((m) => m.offset < t.end && t.start < m.offset + m.length) : !free(t)) return;
    const upper = !keepCase && t.text[0] === t.text[0].toUpperCase() && t.text[0] !== t.text[0].toLowerCase();
    const fixes = (Array.isArray(replacement) ? replacement : [replacement])
      .map((r) => (upper ? r[0].toUpperCase() + r.slice(1) : r));
    out.push({
      override,
      offset: t.start,
      length: t.end - t.start,
      word: t.text,
      message,
      replacements: fixes,
      ruleId: `FC_${fixes[0].toUpperCase().replace(/[^A-Z]/g, "_")}`,
      category,
      label: category === "style" ? "Style" : "Grammaire",
    });
  };

  // "nous les mecs ont aime", "ce soir ont va" -> on: "ont" before a conjugated
  // verb (not a participle), with no plural subject of its own before it
  // ("les enfants ont mange" is "ont mangé").
  const ontIsOn = (k) => {
    if (tokens[k]?.lower !== "ont") return false;
    let j = k + 1;
    while (tokens[j] && /^(se|s’|ne|n’|y|en|me|m’|te|t’|le|la|les|l’|lui|leur)$/.test(tokens[j].lower) && j < k + 3) j++;
    const verb = tokens[j];
    const ms = morph(verb);
    // (Tenses and persons come grouped: "aime" is ":Ip:Sp:1s:3s".)
    if (!verb || !fcHas(ms, /:V[^/]*:(Ip|Iq|If|K)(:\w+)*:3s/) || fcHas(ms, /:Q/) || (j > k + 1 && fcHas(ms, /:N/))) return false;
    const before = tokens[k - 1];
    if (!before || /^[.!?;:,«"]$/.test(before.text)) return true;
    const afterNous = /^(les|des|mes|nos)$/.test(tokens[k - 2]?.lower ?? "") && tokens[k - 3]?.lower === "nous";
    // "Les deux ont mange", "plusieurs ont" are plural subjects too.
    if (/^(ils|elles|qui|eux|ceux|celles|tous|toutes|plusieurs|certains|certaines|beaucoup|nombreux|nombreuses|autres|plupart|\d+)$/.test(before.lower) ||
        fcHas(morph(before), /:B/)) return false;
    // A name ("Paul et Marie ont"), but not the capital of a first word ("Ici ont mange").
    const sentenceStart = !tokens[k - 2] || /^[.!?]$/.test(tokens[k - 2].text);
    if (!afterNous && (fcHas(morph(before), /:N[^/]*:[pi]|:M/) || /^\p{Lu}/u.test(before.text) && !sentenceStart)) return false;
    return true;
  };
  // First, so that no agreement rule fixes this "ont" another way ("ce soir ont va" -> a).
  for (let k = 0; k < tokens.length; k++) {
    if (ontIsOn(k)) add(tokens[k], "on", "« Ont » est le verbe « avoir » : ici, c’est le pronom « on » (on aime, on va).", true);
  }

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const prev = tokens[i - 1];
    const prev2 = tokens[i - 2];
    const next = tokens[i + 1];
    const next2 = tokens[i + 2];
    const prevLower = prev?.lower ?? "";

    // "je ne sais pas ou il habite", "le jour ou il est venu" -> où
    if (t.lower === "ou" && next) {
      const verbBefore =
        FC_KNOW_VERBS.test(prevLower) ||
        (/^(pas|plus|bien|jamais|vraiment)$/.test(prevLower) && FC_KNOW_VERBS.test(prev2?.lower ?? ""));
      const nounBefore = FC_TIME_PLACE_NOUNS.test(prevLower);
      const subjectAfter = FC_SUBJECTS.has(next.lower) || /^(c’|j’|s’|n’|est|sont|se|en|y)$/.test(next.lower);
      // "Quelqu’un sait ou acheter des joints ?": an infinitive after a verb of knowing.
      const infinitiveAfter = verbBefore && fcHas(morph(next), /:Y/) && !fcHas(morph(next), /:[NA]/);
      if ((verbBefore || nounBefore) && subjectAfter || infinitiveAfter) {
        add(t, "où", "Confusion probable : « où » (lieu, moment) plutôt que « ou » (choix).");
      }
    }

    // "pose-le la, sur la table" -> là (an article is never followed by punctuation)
    if (t.lower === "la" && (!next || /^[,.;:!?)]$/.test(next.text))) {
      if (!/^(do|ré|mi|fa|sol|si)$/.test(prevLower)) {
        add(t, "là", "Confusion probable : « là » (adverbe de lieu) plutôt que « la ».");
      }
    }

    // "elle sait trompée" -> s’est
    if (/^(sait|sais|ses|ces|cest|c’est)$/.test(t.lower) && next && FC_SUBJECTS.has(prevLower)) {
      // "fait", "passé" are nouns too: what counts is that they are participles.
      if (prevLower !== "je" && prevLower !== "tu" && fcHas(morph(next), /:V[^/]*:Q/) && !fcHas(morph(next), /:Y/)) {
        add(t, apo("s’est"), "Verbe pronominal au passé composé : « s’est » + participe passé.", true);
      }
    }

    // "Je cest pas" -> sais
    if (t.lower === "cest" && (/^(je|tu)$/.test(prevLower) || (/^(ne|n’)$/.test(prevLower) && /^(je|tu)$/.test(prev2?.lower ?? "")))) {
      add(t, "sais", "Confusion probable : « sais » (verbe savoir) après « je » ou « tu ».", true);
    }

    // "sa va", "si tu veux, sa marche." -> ça
    if (t.lower === "sa" && next) {
      const clauseStart = FC_CLAUSE_START.has(prevLower);
      // ("Sa marche pas", "sa marche bien": the clause ends after an adverb.)
      const clauseEnd = !next2 || /^[,.;:!?]$/.test(next2.text) ||
        (/^(pas|plus|bien|mal|jamais|trop|super|grave|nickel|toujours|encore|vraiment)$/.test(next2.lower) &&
         (!tokens[i + 3] || /^[,.;:!?]$/.test(tokens[i + 3].text)));
      const isNoun = fcHas(morph(next), /:N/);
      // Words that can only follow "ça": "sa va", "sa suffit", "sa me plaît".
      const onlyAfterCa = FC_CA_VERBS.test(next.lower) && !isNoun;
      // "sa marche" is also "his walk": only as a whole short clause, right
      // after punctuation ("Si tu veux, sa marche."), never after "et".
      const afterPunct = !prev || /^[,.;:!?]$/.test(prev.text);
      const verbClause = clauseStart && afterPunct && clauseEnd && fcHas(morph(next), /:V.*:3s/);
      if (onlyAfterCa || verbClause) {
        add(t, "ça", "Confusion probable : « ça » (cela) plutôt que « sa » (possessif).");
      }
    }

    // "il est grand est fort" -> et. Strict pattern: être (+ adverb) ADJ est ADJ.
    if (t.lower === "est" && prev && next) {
      const adverb = /^(très|si|trop|assez|plutôt|vraiment|tellement|aussi|plus|moins|bien)$/;
      const k = adverb.test(prev2?.lower ?? "") ? i - 3 : i - 2;
      const verb = tokens[k];
      if (verb && /^(est|sont|était|étaient|sera|semble|reste|devient|es|suis)$/.test(verb.lower) &&
          fcHas(morph(prev), /:A/) && !fcHas(morph(prev), /:V/) &&
          fcHas(morph(next), /:A/) && !fcHas(morph(next), /:(Q|V)/)) {
        add(t, "et", "Confusion probable : « et » (conjonction) plutôt que « est » (verbe être).");
      }
    }

    // "Vous parler trop vite" -> parlez ; "Nous manger" -> mangeons
    if ((t.lower === "vous" || t.lower === "nous") && (!prev || /^[.!?;:]$/.test(prev.text)) && next && /er$/.test(next.lower)) {
      const inf = morph(next).find((m) => /:Y/.test(m));
      if (inf) {
        const lemma = inf.slice(1, inf.indexOf("/"));
        const who = t.lower === "vous" ? ":2p" : ":1p";
        try {
          const form = conj.getConj(lemma, ":Ip", who);
          if (form && form !== next.lower) {
            add(next, form, `Après « ${t.lower} » sujet, le verbe se conjugue : « ${form} ».`);
          }
        } catch {
          // Unknown conjugation: leave it.
        }
      }
    }

    // "Elle à toujours raison" -> a ; "Merci a tous" -> à
    if (t.lower === "à" && /^(il|elle|on|y)$/.test(prevLower) && next &&
        !/^(qui|quoi|laquelle|lequel|lesquels|lesquelles|peine|part|cause|propos|moins|partir|travers|côté)$/.test(next.lower)) {
      add(t, "a", "Confusion probable : « a » (verbe avoir) plutôt que « à ».");
    }
    if (t.lower === "a" && next) {
      // After a greeting or a fixed phrase: "merci a tous", "grâce a toi".
      const afterPhrase = /^(merci|bienvenue|bravo|félicitations|grâce|face|quant|jusqu’|jusque|bonjour|bonsoir|salut)$/.test(prevLower);
      // "a bientôt", "a demain" with no subject before: "il a bientôt fini" is fine.
      const timeAfter = /^(bientôt|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|midi|minuit)$/.test(next.lower) &&
        !FC_SUBJECTS.has(prevLower) && !fcHas(morph(prev), /:(N|M)/);
      if (afterPhrase || timeAfter) {
        add(t, "à", "Confusion probable : « à » (préposition) plutôt que « a » (verbe avoir).");
      }
    }

    // "Elle leurs a parlé" -> leur (before a verb, "leur" is a pronoun: no "s")
    const auxiliary = next && /^(ai|as|a|avons|avez|ont|avait|avaient|aura|auront|suis|es|est|sont|était)$/.test(next.lower);
    if (t.lower === "leurs" && next && (auxiliary || (fcHas(morph(next), /:V[0-3].*:(Ip|Iq|Is|If|K|Sp|Sq|E)/) && !fcHas(morph(next), /:N/)))) {
      add(t, "leur", "Devant un verbe, « leur » est un pronom et ne prend jamais de « s ».");
    }

    // "C’est sur, il viendra" -> sûr (a preposition never ends a clause)
    // (Not before masked code or a link: "sur fr.fifa.com".)
    const maskedAfter = /^\s{2,}/.test(paragraph.slice(t.end, t.end + 3)) || (!next && /\s{2,}$/.test(paragraph.slice(t.end)));
    if (t.text === "sur" && !maskedAfter && (!next || /^[,.;:!?]$/.test(next.text) || (next.lower === "que" && /^(c’est|suis|es|est|sommes|êtes|sont|pas)$/.test(prevLower)))) {
      add(t, "sûr", "« Sûr » (certain) prend un accent circonflexe.");
    }

    // "Plusieurs personne" -> personnes. "Nombreux" only as a determiner ("de
    // nombreux jour"), not as an attribute: "venus si nombreux samedi".
    const nombreuxAttribute = /^nombreu(x|ses)$/.test(prevLower) && !!prev2 &&
      !/^(de|d’|les|des|ces|ses|mes|tes|nos|vos|leurs|et|ou|aux|à|en|par|pour|avec|sur|dans)$/.test(prev2.lower);
    if (/^(plusieurs|quelques|divers|diverses|différents|différentes|maints|maintes|nombreux|nombreuses)$/.test(prevLower) &&
        !nombreuxAttribute && fcHas(morph(t), /:N:.:s/) && !fcHas(morph(t), /:N:.:[pi]/) && !fcHas(morph(t), /:V/)) {
      const plural = String(suggPlur(t.lower) || "").split("|").filter(Boolean)[0];
      if (plural) add(t, plural, `Après « ${prevLower} », le nom se met au pluriel.`);
    }

    // "Ma sœur et moi sommes allé" -> allés (not "êtes": polite "vous" is singular)
    if (/^(sommes|sont)$/.test(prevLower) && !/^(se|s’|nous|vous)$/.test(prev2?.lower ?? "") && fcHas(morph(t), /:Q:.:s/) && !fcHas(morph(t), /:Q:.:[pi]/)) {
      const fem = fcHas(morph(t), /:Q:f:s/) && !fcHas(morph(t), /:Q:m:s/);
      const plural = String(suggVerbPpas(t.lower, fem ? ":f:p" : ":m:p") || "").split("|").filter(Boolean)[0];
      if (plural && plural !== t.lower) add(t, plural, "Le participe passé s’accorde avec le sujet pluriel.");
    }

    // "Si j’aurai le temps" -> si j’ai (after "si", no future)
    // ("Je ne sais pas si je pourrai venir": an indirect question takes the future.)
    const indirect = tokens.slice(Math.max(0, i - 9), i - 2).some((x) => FC_KNOW_VERBS.test(x.lower) || /^(demande|demandes|demandais|demandait|demandez|savoir|voir|dis|dit|dire|dites|décider|vérifier|vérifiez|regarder|indiquer|indiquez|indique|préciser|précisez|confirmer|confirmez|signaler|signalez|ignore|ignorons|deviner|savez|sait|savoir|faites|demandons)$/.test(x.lower));
    if (!indirect && prev && FC_SUBJECTS.has(prevLower) && /^(si|s’)$/.test(prev2?.lower ?? "")) {
      const fut = morph(t).find((m) => /:If:/.test(m) || /:If$/.test(m) || /:If:\d/.test(m));
      const person = fut?.match(/:([123][sp])/)?.[1];
      if (fut && person) {
        const present = String(suggVerbTense(t.lower, ":Ip", `:${person}`) || "").split("|").filter(Boolean)[0];
        if (present) add(t, present, "Après « si », on n’emploie pas le futur : présent de l’indicatif.");
      }
    }

    // "Je suis fatigue" -> fatigué (être + conjugated 1st-group verb)
    if (/^(suis|es|est|sommes|êtes|sont)$/.test(prevLower) && prev2 && FC_SUBJECTS.has(prev2.lower) &&
        /e$|es$|ent$/.test(t.lower) && fcHas(morph(t), /:V1.*:Ip/) && !fcHas(morph(t), /:(A|Q|W|G)/)) {
      const ppas = String(suggVerbPpas(t.lower, ":m:s") || "").split("|").filter(Boolean)[0];
      // ("Moi je suis tisane": a noun, when its participle is almost never used, "tisané".)
      const rarePpas = fcHas(morph(t), /:N/) && typeof fcFrequency === "function" && fcFrequency(ppas || "") < 1;
      if (ppas && ppas !== t.lower && !rarePpas) add(t, ppas, "Après « être », il faut le participe passé.");
    }

    // "Voila ce que je voulais dire" -> Voilà (the verb "voiler" needs a subject)
    if (t.lower === "voila" && !FC_SUBJECTS.has(prevLower)) {
      add(t, "voilà", "« Voilà » s’écrit avec un accent grave.");
    }

    // "je ne sais pas sil viendra" -> s’il
    if ((t.lower === "sil" || t.lower === "sils") && !/^(le|du|un|ce|les|des)$/.test(prevLower)) {
      add(t, t.lower === "sil" ? "s’il" : "s’ils", "Apostrophe oubliée : « s’il » (si il).");
    }

    // "Tu veux manger a la maison" -> à (an infinitive is never followed by
    // the auxiliary "a" + determiner; "le manger a été" has a determiner before)
    if (t.lower === "a" && prev && next &&
        /^(la|le|l’|les|un|une|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|ce|cet|cette|ces|demain|midi|minuit|bientôt|quelle|quel|côté|cause|pied|vélo|moto|nouveau|partir|toi|moi|lui|eux|elle|elles|tous|toutes|chaque|plusieurs|deux|trois|nous|vous)$/.test(next.lower) &&
        /(er|ir|re)$/.test(prevLower) && fcHas(morph(prev), /:Y/) && !fcHas(morph(prev), /:(A|Q)/) &&
        !/^(le|la|l’|du|un|ce|son|mon|ton|leur|au)$/.test(prev2?.lower ?? "")) {
      add(t, "à", "Confusion probable : « à » (préposition) plutôt que « a » (verbe avoir).");
    }

    // "Je trouverai bien quelqu’un a qui la refourguer" -> à (« avoir » is never followed by « qui » + infinitive)
    if (t.lower === "a" && next?.lower === "qui" && prev && !FC_SUBJECTS.has(prevLower) && !/^(y|n’|ne)$/.test(prevLower)) {
      let j = i + 2;
      while (tokens[j] && /^(le|la|les|l’|lui|leur|me|m’|te|t’|se|s’|nous|vous|en|y)$/.test(tokens[j].lower) && j < i + 4) j++;
      if (tokens[j] && fcHas(morph(tokens[j]), /:Y/)) add(t, "à", "Confusion probable : « à qui » + infinitif (« quelqu’un à qui parler »), pas le verbe « a ».");
    }

    // "plein de monde a la fête" -> à (places and moments that follow "à la")
    // ("il y a la carte", "Paul a la carte": the verb, after "y" or a name.)
    if (t.lower === "a" && next && /^(la|l’)$/.test(next.lower) && next2 && !FC_SUBJECTS.has(prevLower) &&
        !/^(y|n’|ne)$/.test(prevLower) && !(prev && /^\p{Lu}/u.test(prev.text) && tokens[i - 2] && !/^[.!?:;]$/.test(tokens[i - 2].text)) &&
        /^(fête|réunion|soirée|journée|conférence|séance|maison|plage|gare|mer|campagne|montagne|piscine|poste|banque|boulangerie|pharmacie|mairie|fac|cantine|messe|radio|télé|télévision|fin|place|main|mode|carte|rentrée|retraite|recherche|base|limite|suite|une|école|heure|hôpital|église|université|entrée|occasion|avance|ancienne|étranger|époque|aube)$/.test(next2.lower)) {
      add(t, "à", "Confusion probable : « à » (préposition) plutôt que « a » (verbe avoir).");
    }

    // "Elle travail dans une banque" -> travaille (a noun where the verb goes)
    if (prev && /^(je|tu|il|elle|on)$/.test(prevLower) && next && !/^[,.;:!?)]$/.test(next.text) &&
        fcHas(morph(t), /:N/) && !fcHas(morph(t), /:V/) && !(prev2 && /^(le|la|les|un|une|du|des|de|mon|ton|son)$/.test(prev2.lower))) {
      const person = { je: "1s", tu: "2s", il: "3s", elle: "3s", on: "3s" }[prevLower];
      const forms = person === "2s" ? [`${t.lower}les`, `${t.lower}es`, `${t.lower}s`] : [`${t.lower}le`, `${t.lower}e`, `${t.lower}t`];
      const verb = forms.find((f) => fcHas(fcMorph(spellChecker, f), new RegExp(`:V.*:Ip.*:${person}`)));
      if (verb) add(t, verb, `« ${t.text} » est un nom ; après « ${prevLower} », il faut le verbe : « ${verb} ».`);
    }

    // "Ces vraiment gentil", "Ses dommage" -> C’est (no noun follows)
    if (/^(ces|ses|cest|sait)$/.test(t.lower) && (!prev || /^[.!?:;,]$/.test(prev.text) || /^(mais|et|donc|alors|car)$/.test(prevLower)) && next) {
      const end = (tok) => !tok || /^[,.;:!?)]$/.test(tok.text) || /^(de|d’|que|qu’|pour|à|quand|si|comme)$/.test(tok.lower);
      const adj = (tok) => fcHas(morph(tok), /:A/);
      const adverb = /^(vraiment|très|trop|tellement|super|hyper|assez|plutôt|pas|bien|si|vachement|carrément|toujours|jamais|déjà|encore|plus|moins|aussi)$/.test(next.lower);
      const word = /^(dommage|normal|vrai|faux|possible|impossible|génial|nul|bon|bien|grave|incroyable|parti|fini|clair|sûr|ok|cool|top|parfait|pareil|mieux|pire|ça|moi|toi|lui|elle|nous|vous|eux|elles|promis|réglé|noté|compris|prévu|décidé|certain|sûr|juré|fait|tout|parti|gagné|perdu|mort|foutu|cuit|bon|pas)$/.test(next.lower);
      if ((word && end(next2)) || (adverb && next2 && (adj(next2) || /^(dommage|grave|normal|génial|nul|bon|bien|top|clair|sûr|pareil|mieux|pire|possible)$/.test(next2.lower)) && end(tokens[i + 3]))) {
        add(t, "c’est", "Confusion probable : « c’est » (cela est) ; aucun nom ne suit.", true);
      }
    }

    // "Je ne c’est pas", "tu c’est quoi ?" -> sais (after je/tu, "c’est" is the verb savoir)
    if (t.lower === "c’" && next?.lower === "est" &&
        (/^(je|j’|tu)$/.test(prevLower) || (/^(ne|n’)$/.test(prevLower) && /^(je|tu)$/.test(prev2?.lower ?? "")))) {
      add({ start: t.start, end: next.end, text: t.text + next.text }, "sais", "Confusion probable : « sais » (verbe savoir) après « je » ou « tu ».", true);
    }

    // "Il faut que tu fait attention" -> fasses (subjunctive after these "que")
    // Object pronouns may sit between the subject and the verb: "qu’on se voit".
    let subj = i - 1;
    while (subj > 0 && /^(se|s’|me|m’|te|t’|le|la|l’|les|lui|leur|en|y|ne|n’|nous|vous)$/.test(tokens[subj].lower) && subj > i - 4) subj--;
    if (subj !== i - 1 && /^(nous|vous)$/.test(tokens[subj + 1]?.lower) && !FC_SUBJECTS.has(tokens[subj].lower)) subj++;
    let subject = tokens[subj];
    // A noun subject: "Bien que le vendeur est sympa" -> soit
    let nounPerson = "";
    if (subj === i - 1 && tokens[i - 2] && /^(le|la|l’|les|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|nos|vos|leur|leurs|ce|cet|cette|ces)$/.test(tokens[i - 2].lower) &&
        fcHas(morph(subject), /:N/) && !fcHas(morph(subject), /:V/) && /^(que|qu’)$/.test(tokens[i - 3]?.lower ?? "")) {
      nounPerson = fcHas(morph(subject), /:N:.:p/) && !fcHas(morph(subject), /:N:.:s/) ? "3p" : "3s";
      subject = tokens[i - 2];
      subj = i - 2;
    }
    if (subject && (nounPerson || FC_SUBJECTS.has(subject.lower)) && subject.lower !== "qui" && /^(que|qu’)$/.test(tokens[subj - 1]?.lower ?? "")) {
      const prevLower = subject.lower;
      const trigger = tokens[subj - 2]?.lower ?? "";
      // "J’imagine bien que vous ne vous engagez plus": "bien" goes with the verb before it
      // (je sais bien, on voit bien que…), not the conjunction "bien que".
      const knowBien = trigger === "bien" && morph(tokens[subj - 3]).some((m) =>
        /^>(imaginer|savoir|voir|comprendre|penser|croire|sentir|douter|dire|remarquer|constater|noter|entendre|sembler|paraître|reconnaître|admettre|avouer|espérer|deviner|rappeler|souvenir|apercevoir|figurer|supposer)\/:V[^/]*:(I|K)/.test(m));
      if (!knowBien && /^(faut|faudrait|faudra|fallait|veux|veut|voulez|voudrais|voudrait|souhaite|souhaites|aimerais|aimerait|pour|avant|afin|sans|bien|attends|attend|préfère|préfères|préférerais|exige|demande|important|nécessaire|essentiel|normal|dommage|possible|peur)$/.test(trigger)) {
        // "Il faudrait que vous nous confirmer" -> confirmiez: an infinitive in place of the verb
        // (not "Je ne veux que vous aider", where "ne… que" means "only").
        const ind = morph(t).find((m) => /:V.*:Ip/.test(m) && !/:Sp/.test(m)) ??
          (!/^(ne|n’)$/.test(tokens[subj - 3]?.lower ?? "") ? morph(t).find((m) => /:V[^/]*:Y/.test(m)) : undefined);
        const person = nounPerson || { je: "1s", "j’": "1s", tu: "2s", il: "3s", elle: "3s", on: "3s", nous: "1p", vous: "2p", ils: "3p", elles: "3p", ça: "3s", cela: "3s" }[prevLower];
        if (ind && person && !fcHas(morph(t), new RegExp(`:Sp.*:${person}|:${person}.*:Sp`))) {
          const lemma = ind.slice(1, ind.indexOf("/"));
          let form = "";
          try {
            form = conj.getConj(lemma, ":Sp", `:${person}`) || "";
          } catch {
            // Unknown conjugation.
          }
          if (form && form !== t.lower) add(t, form, `Après « ${trigger} que », le verbe se met au subjonctif : « ${form} ».`, true);
        }
      }
    }

    // "Je les ai vu" -> vus (direct object "les" before avoir: the participle agrees)
    if (prevLower.match(/^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurais|aurait)$/) && prev2?.lower === "les" &&
        fcHas(morph(t), /:Q(:A)?:m:s/) && !fcHas(morph(t), /:Q(:A)?:.:[pi]/) && !(next && /^(les|la|le|l’|un|une|des|du|de|ces|mes|tes|ses)$/.test(next.lower)) &&
        // "je les ai fait changer": before an infinitive, no agreement.
        !(next && fcHas(morph(next), /:Y/) && !fcHas(morph(next), /:[NA]/))) {
      // "Les clés, je les ai laissé" -> laissées: the plural noun named earlier gives the gender.
      let feminine = false;
      for (let k = i - 3; k >= Math.max(0, i - 12); k--) {
        if (/^[.!?;]$/.test(tokens[k].text)) break;
        const noun = morph(tokens[k]).find((m) => /:N:[mfe]:[pi]/.test(m));
        if (noun && /^(les|des|ces|mes|tes|ses|nos|vos|leurs)$/.test(tokens[k - 1]?.lower ?? "")) {
          feminine = /:N:f/.test(noun);
          break;
        }
      }
      const plural = String(suggVerbPpas(t.lower, feminine ? ":f:p" : ":m:p") || "").split("|").filter(Boolean)[0];
      const masculine = String(suggVerbPpas(t.lower, ":m:p") || "").split("|").filter(Boolean)[0];
      if (plural && plural !== t.lower) {
        if (feminine && masculine) add(t, [plural, masculine], "Le participe passé s’accorde avec « les », placé avant l’auxiliaire avoir.", true);
        else add(t, plural, "Le participe passé s’accorde avec « les », placé avant l’auxiliaire avoir.");
      }
    }

    // "Je pense quel est partie" -> qu’elle
    // ("Je sais quel est le problème" has a determiner after "est": left alone.)
    if (t.lower === "quel" && /^(pense|penses|pensait|crois|croit|croyais|croyait|sais|sait|savais|savait|dit|dis|disait|espère|trouve|trouvais|sens|vois|pensais|ai|as|a|dirais|vu|entendu)$/.test(prevLower) &&
        next && /^(est|était|sera|serait|a|avait|aura|va|allait|vient|veut|peut|doit)$/.test(next.lower) &&
        next2 && !fcHas(morph(next2), /:D/) && /^\p{Ll}/u.test(next2.text)) {
      add(t, "qu’elle", "Confusion probable : « qu’elle » (que + elle) plutôt que « quel ».");
    }

    // "Je vous en pris" -> prie
    if (t.lower === "pris" && prevLower === "en" && prev2?.lower === "vous" && (!next || /^[.!,]$/.test(next.text))) {
      add(t, "prie", "Formule de politesse : « je vous en prie » (verbe prier).");
    }

    // "Elle a oublié c’est clés" -> ses (or ces): "c’est" before a plural noun
    // ("c’est dans…": "dans" is also a rare plural noun; grammatical words are left out.)
    if (t.lower === "c’" && next?.lower === "est" && next2 && fcHas(morph(next2), /:N:.:p/) &&
        !fcHas(morph(next2), /:(N:.:[si]|V|A|R|G|W|D|O)/)) {
      const clause = tokens.slice(Math.max(0, i - 6), i).map((x) => x.lower);
      const owner = clause.some((w) => /^(il|elle|on|ils|elles)$/.test(w));
      add({ start: t.start, end: next.end, text: t.text + next.text }, owner ? ["ses", "ces"] : ["ces", "ses"],
        "Devant un nom pluriel : « ses » (à lui, à elle) ou « ces » (ceux-là).", true);
    }

    // "Je vous pris d’agréer" -> prie (closing formula)
    if (t.lower === "pris" && prevLower === "vous" && /^(je|j’|nous)$/.test(prev2?.lower ?? "") && next &&
        /^(d’|de)$/.test(next.lower)) {
      add(t, prev2.lower === "nous" ? "prions" : "prie", "Formule de politesse : « je vous prie de… » (verbe prier).");
    }

    // "Ça c’est passé très vite", "ça c’est bien passé" -> s’est (pronominal verb after a subject)
    const adverbFirst = next2 && /^(bien|très|mal|vite|vraiment|super|trop|tellement|plutôt|assez)$/.test(next2.lower);
    const participle = adverbFirst ? tokens[i + 3] : next2;
    if (t.lower === "c’" && next?.lower === "est" && participle && /^(ça|cela|il|elle|on|tout|qui)$/.test(prevLower) &&
        !(prev2 && prev2.text === ",") && fcHas(morph(participle), /:V.*:Q/) &&
        (adverbFirst || (tokens[i + 3] && !/^[,.;:!?)]$/.test(tokens[i + 3].text)))) {
      add({ start: t.start, end: next.end, text: t.text + next.text }, "s’est", "Verbe pronominal : « s’est » (se + être), pas « c’est ».", true);
    }
    // "Ma fille c’est fait mal" -> s’est, after a noun subject, with verbs that are mostly
    // pronominal ("Le ménage c’est fait" is "done": left alone).
    if (t.lower === "c’" && next?.lower === "est" && next2 && prev && fcHas(morph(prev), /:N/) && !fcHas(morph(prev), /:V/) &&
        /^(mon|ma|ton|ta|son|sa|notre|votre|leur|le|la|l’)$/.test(prev2?.lower ?? "") && (!tokens[i - 3] || /^[.!?;:]$/.test(tokens[i - 3].text)) &&
        (next2.lower === "fait" && tokens[i + 3]?.lower === "mal" ||
         /^(blessée?|cassée?|endormie?|réveillée?|levée?|couchée?|trompée?|perdue?|mariée?|inscrite?|plainte?|disputée?|enfuie?|évanouie?|noyée?|cognée?|brûlée?|coupée?|tordue?|foulée?|énervée?|fâchée?|excusée?|souvenue?|rendu compte)$/.test(next2.lower))) {
      add({ start: t.start, end: next.end, text: t.text + next.text }, "s’est", "Verbe pronominal : « s’est » (se + être), pas « c’est ».", true);
    }

    // "Il a eu sont permis" -> son (after a past participle of avoir). Not after a
    // relative clause, where "sont" is the main verb ("Les documents que tu m’as
    // envoyés sont parfaits"), nor before a plural word.
    const relative = () => {
      for (let k = i - 3; k >= 0 && !/^[.!?;:,]$/.test(tokens[k].text); k--) if (/^(que|qu’)$/.test(tokens[k].lower)) return true;
      return false;
    };
    if (t.lower === "sont" && prev && fcHas(morph(prev), /:Q/) && prev2 && /^(ai|as|a|avons|avez|ont|avait|avais|avaient|aura)$/.test(prev2.lower) &&
        next && fcHas(morph(next), /:N:[me]:[si]/) && !relative()) {
      add(t, "son", "Confusion probable : « son » (possessif) plutôt que « sont » (verbe être).");
    }

    // "Les photos que j’ai pris" -> prises ; "les fleurs que tu m’as offert" -> offertes
    // (the object "que" comes before avoir; an indirect pronoun may sit in between)
    let s = i - 2; // the subject, before avoir and any "m’", "lui"…
    const subjectAfterQue = (k) => tokens[k] && FC_SUBJECTS.has(tokens[k].lower) && /^(que|qu’)$/.test(tokens[k - 1]?.lower ?? "");
    if (!subjectAfterQue(s) && /^(m’|t’|me|te|lui|leur|nous|vous)$/.test(tokens[s]?.lower ?? "") &&
        // ("Quelle belle soirée nous avons passé": there "nous" is the subject.)
        (!/^(nous|vous)$/.test(tokens[s].lower) || FC_SUBJECTS.has(tokens[s - 1]?.lower ?? "") || /^(que|qu’)$/.test(tokens[s - 3]?.lower ?? ""))) s--;
    // A noun subject: "les factures que la mutuelle m’a remboursé"
    if (tokens[s] && !FC_SUBJECTS.has(tokens[s].lower) && fcHas(morph(tokens[s]), /:N/) && !fcHas(morph(tokens[s]), /:V/) &&
        /^(le|la|l’|les|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|nos|vos|leur|leurs|ce|cet|cette|ces)$/.test(tokens[s - 1]?.lower ?? "") &&
        /^(que|qu’)$/.test(tokens[s - 2]?.lower ?? "")) s--;
    // "Quelle belle soirée nous avons passé !": the noun after "quel" is the object.
    const exclamative = tokens[s] && FC_SUBJECTS.has(tokens[s].lower) && tokens[s - 1] && fcHas(morph(tokens[s - 1]), /:N/) &&
      [tokens[s - 2], tokens[s - 3]].some((x) => /^(quel|quelle|quels|quelles)$/.test(x?.lower ?? ""));
    if (prev && /^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient)$/.test(prevLower) && tokens[s] &&
        (FC_SUBJECTS.has(tokens[s].lower) || /^(que|qu’)$/.test(tokens[s - 1]?.lower ?? "") && s < i - 2) &&
        (exclamative || /^(que|qu’)$/.test(tokens[s - 1]?.lower ?? "") && tokens[s - 2]) && fcHas(morph(t), /:Q(:A)?:m:[si]/) &&
        (!next || /^[,.;:!?)]$/.test(next.text) || /^(sont|est|était|étaient|sera|seront|hier|ce|cette|la|le|l’|à|en|sur|pour|avant|ne|n’|ensemble|depuis|dans|chez)$/.test(next.lower) ||
         // "Les factures que tu m’as remboursé datent de janvier": a conjugated verb follows.
         (fcHas(morph(next), /:V[^/]*:(Ip|Iq|If|K)/) && !fcHas(morph(next), /:(Y|N|A|D|R|W)/)))) {
      const antecedent = exclamative ? tokens[s - 1] : tokens[s - 2];
      const noun = morph(antecedent).find((m) => /:N:[mfe]:[spi]/.test(m));
      const gender = noun?.match(/:N:([mfe]):([spi])/);
      // ("la première fois que le prof a parlé": "fois" is never the object.)
      // ("C’est avec une profonde tristesse que nous avons appris le décès": "c’est" +
      // preposition … "que" sets a phrase apart; that "que" is no object.)
      const cleft = tokens.slice(Math.max(0, s - 12), s - 1).map((x) => x.lower).join(" ");
      if (gender && (gender[1] === "f" || gender[2] === "p") && !/^fois$/i.test(antecedent.text) &&
          !/(^|\s)(c’|ce) (est|était|sera|fut) (avec|par|pour|dans|à|en|sans|sur|sous|grâce à|de|depuis|chez|contre|malgré|selon|vers)( |$)(?!.*[,;:.!?])/.test(cleft) &&
          (exclamative || !fcEarlierNounAgrees(spellChecker, paragraph.slice(0, tokens[s - 1].start), t.text))) {
        const want = `:${gender[1] === "f" ? "f" : "m"}:${gender[2] === "p" ? "p" : "s"}`;
        const form = String(suggVerbPpas(t.lower, want) || "").split("|").filter(Boolean)[0];
        if (form && form !== t.lower) add(t, form, `Le participe passé s’accorde avec « ${antecedent.text} », complément placé avant avoir.`);
      }
    }

    // "Nous allons vous envoyez" -> envoyer (infinitive after aller, pouvoir, devoir…)
    if (/ez$/.test(t.lower) && prev) {
      let k = i - 1;
      while (k > i - 3 && tokens[k] && /^(me|m’|te|t’|se|s’|nous|vous|le|la|l’|les|lui|leur|en|y)$/.test(tokens[k].lower)) k--;
      if (k < i - 1 && tokens[k] && /^(vais|vas|va|allons|vont|peux|peut|pouvons|peuvent|dois|doit|devons|doivent|veux|veut|voulons|veulent|faut|faudrait|aller|pouvoir|devoir)$/.test(tokens[k].lower)) {
        const inf = morph(t).find((m) => /:V.*:2p/.test(m));
        const lemma = inf?.slice(1, inf.indexOf("/"));
        if (lemma && lemma !== t.lower) add(t, lemma, "Après ce verbe, il faut l’infinitif.");
      }
    }

    // ---------- Subject-verb agreement Grammalecte misses ----------

    const agree = (verb, person, message) => {
      const form = verb && fcConjugateAs(spellChecker, verb.text.toLowerCase(), person);
      if (form) add(verb, form, message, true);
    };

    // "Tout le monde sont là" -> est
    if (t.lower === "monde" && prevLower === "le" && prev2?.lower === "tout" && next && fcHas(morph(next), /:V[^/]*:3p/)) {
      agree(next, "3s", "« Tout le monde » est singulier.");
    }

    // "Chacun de nous doivent" -> doit
    if (/^(chacun|chacune)$/.test(t.lower)) {
      let k = i + 1;
      if (/^(de|d’)$/.test(tokens[k]?.lower)) k += /^(entre)$/.test(tokens[k + 1]?.lower) ? 3 : 2;
      const verb = tokens[k];
      if (verb && fcHas(morph(verb), /:V[^/]*:(1p|2p|3p)/) && !fcHas(morph(verb), /:V[^/]*:3s/)) {
        agree(verb, "3s", `« ${t.text} » est singulier.`);
      }
    }

    // "Cette personne sont gentilles" -> est (singular determiner + singular noun + plural verb)
    // (Not after "et", "ou", "ni": "la vie et l’œuvre font" has a plural subject.)
    if ((!prev || /^[.!?;:,]$/.test(prev.text) || /^(mais|donc|car|alors|quand|si|que|qu’|comme|lorsque|puis)$/.test(prevLower)) &&
        /^(le|la|l’|ce|cet|cette|mon|ma|ton|ta|son|sa|un|une|notre|votre|leur)$/.test(t.lower) &&
        next && fcHas(morph(next), /:N:.:s/) && !fcHas(morph(next), /:N:.:[pi]/) && !/^(plupart|majorité|moitié|totalité|reste|tiers|quart)$/.test(next.lower) &&
        next2 && /^(sont|ont|font|vont|étaient|avaient|seront|auront|peuvent|doivent|veulent|savent)$/.test(next2.lower)) {
      agree(next2, "3s", `« ${t.text} ${next.text} » est singulier.`);
    }

    // "Mes amis et moi sont partis" -> sommes ; "Paul et toi sont" -> êtes
    if (/^(moi|toi)$/.test(t.lower) && prevLower === "et" && next && fcHas(morph(next), /:V[^/]*:3p/)) {
      agree(next, t.lower === "moi" ? "1p" : "2p", `Avec « et ${t.lower} », le verbe se met à la ${t.lower === "moi" ? "1re" : "2e"} personne du pluriel.`);
    }

    // "Ce sont eux qui a gagné" -> ont ; "c’est moi qui a" -> ai
    if (t.lower === "qui" && /^(moi|toi|nous|vous|eux|elles|lui)$/.test(prevLower) && next) {
      const person = { moi: "1s", toi: "2s", nous: "1p", vous: "2p", eux: "3p", elles: "3p", lui: "3s" }[prevLower];
      if (fcHas(morph(next), /:V[^/]*:(Ip|Iq|If|K|Sp|Is)/)) agree(next, person, `Après « ${prevLower} qui », le verbe s’accorde avec « ${prevLower} ».`);
    }

    // "Les gens qui son venus" -> sont
    if (t.lower === "son" && prevLower === "qui" && next && fcHas(morph(next), /:V[^/]*:Q/)) {
      add(t, "sont", "Confusion probable : « sont » (verbe être) plutôt que « son ».", true);
    }

    // ---------- Typos that make another real word ----------

    // "Elle et partie", "il et là" -> est ("il", "on", "ça" are never coordinated)
    // ("je corrige ça et je te renvoie": a subject follows, "ça" was an object.)
    // ("On trouvera ça et là des notes": the locution "çà et là", which Grammalecte corrects.)
    // ("Oui, tout ça et c’est jusqu’au 30 novembre": "c’est" opens a new clause.)
    if (t.lower === "et" && prev && next && !(prevLower === "ça" && next.lower === "là") && ((/^(il|on|ça|cela|c’)$/.test(prevLower) &&
        !/^(moi|toi|lui|elle|nous|vous|eux|elles|je|j’|tu|t’|il|on|ils|c’)$/.test(next.lower)) ||
        (prevLower === "elle" && fcHas(morph(next), /:(V[^/]*:Q|A|W)/) && !/^(moi|toi|lui|elle|nous|vous|eux|elles|son|sa|ses|mon|ma|mes|ton|ta|tes|un|une|le|la|les|des|leur|leurs)$/.test(next.lower) && /^\p{Ll}/u.test(next.text)))) {
      add(t, "est", "Confusion probable : « est » (verbe être) plutôt que « et ».", true);
    }

    // "C’est du la bombe" -> de ("du" is already "de le")
    if (t.lower === "du" && next && /^(la|le|les|l’|un|une)$/.test(next.lower)) {
      add(t, "de", "« Du » contient déjà l’article : « de la », « de l’ ».", true);
    }

    // "Je suis ne en 1990" -> né
    if (t.lower === "ne" && /^(suis|es|est|sommes|êtes|sont|étais|était|étaient|être|été)$/.test(prevLower) &&
        next && /^(en|à|au|aux|le|la|dans|un|une|à|pendant|avant|après|il|chez|sous)$/.test(next.lower)) {
      add(t, "né", "Participe du verbe naître : « né ».", true);
    }

    // "Il fait chaux" -> chaud
    if (t.lower === "chaux" && /^(fait|faisait|fera|ferait|trop|très|si|plus|aussi|assez|super|tellement|vraiment)$/.test(prevLower)) {
      add(t, "chaud", "Confusion probable : « chaud » (température) plutôt que « chaux ».", true);
    }

    // "Tu viens avec mois ?" -> moi
    if (t.lower === "mois" && /^(avec|pour|sans|chez|contre|vers|derrière|devant|sauf|selon|comme|et|toi|que)$/.test(prevLower) &&
        (!next || /^[.!?,;:)]$/.test(next.text) || /^(et|aussi|non|même|seul)$/.test(next.lower))) {
      add(t, "moi", "Confusion probable : « moi » (pronom) plutôt que « mois ».", true);
    }

    // "De tout mont cœur" -> mon
    if (t.lower === "mont" && next && fcHas(morph(next), /:N/) && /^\p{Ll}/u.test(next.text) &&
        !/^(le|du|au|un|ce|des|les|aux|du)$/.test(prevLower)) {
      add(t, "mon", "Faute de frappe probable : « mon » (possessif) plutôt que « mont ».", true);
    }

    // "Il parle trop for" -> fort ("en mon for intérieur" is fine)
    if (t.lower === "for" && prev && /^(trop|très|si|plus|aussi|moins|assez|parle|parles|parlez|crie|cries|frappe|tape|joue|vraiment|super|tellement)$/.test(prevLower) &&
        !(next && next.lower === "intérieur")) {
      add(t, "fort", "Faute de frappe probable : « fort » plutôt que « for ».", true);
    }

    // "aujourd hui" -> aujourd’hui
    if (t.lower === "aujourd" && next?.lower === "hui") {
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, apo("aujourd’hui"),
        "« Aujourd’hui » s’écrit avec une apostrophe.", true);
    }

    // ---------- Real-word confusions (confusions.js) ----------

    const confusion = typeof fcRealWordConfusion === "function" ? fcRealWordConfusion(tokens, i, spellChecker, paragraph) : null;
    if (confusion && confusion !== t.lower) {
      add(t, confusion, `Confusion probable : « ${confusion} » plutôt que « ${t.text} ».`, true);
    }

    // "Cette robe-si", "celui-si" -> -ci
    if (/-si$/.test(t.lower) && t.lower.length > 3) {
      add({ start: t.end - 2, end: t.end, text: t.text.slice(-2) }, "ci", "Démonstratif : « -ci » (celui-ci, cette robe-ci).", true);
    }

    // "du pain est du fromage" -> et ; "du thé où du café" -> ou
    // Two parallel noun phrases: the same kind of article on both sides
    // ("du pain … du fromage"), not "Le chat est un mâle".
    // ("le football est le sport": only partitives, "du … est du …", for "est".)
    const sameArticle = prev2 && next && (/^(du|des)$/.test(prev2.lower) && /^(du|des)$/.test(next.lower) ||
      (t.lower === "où" && prev2.lower === next.lower && (!tokens[i + 3] || /^[.!?,;:)]$/.test(tokens[i + 3].text) || /^(et|ou)$/.test(tokens[i + 3].lower))));
    if (/^(est|où)$/.test(t.lower) && prev && next && fcHas(morph(prev), /:N/) && !fcHas(morph(prev), /:V/) && sameArticle &&
        next2 && fcHas(morph(next2), /:N/) &&
        (t.lower === "où" || !tokens.slice(Math.max(0, i - 4), i).some((x) => FC_SUBJECTS.has(x.lower) && x.lower !== "qui"))) {
      const fix = t.lower === "est" ? "et" : "ou";
      add(t, fix, `Confusion probable : « ${fix} » plutôt que « ${t.text} ».`, true);
    }

    // ---------- Homophones in more contexts ----------

    const isFinite = (x) => x && fcHas(morph(x), /:V[^/]*:(Ip|Iq|Is|If|K|Sp)/);
    const isPpas = (x) => x && fcHas(morph(x), /:V[^/]*:Q/);
    const isAdjOnly = (x) => x && fcHas(morph(x), /:A/) && !fcHas(morph(x), /:(N|V[^/]*:(Ip|Iq|Is|If|K|Sp|Y))/);
    // Nouns may be tagged ":N:A:m:p" (also adjectives); prepositions ("dans") are left out.
    const isPluralNoun = (x) => x && fcHas(morph(x), /:N(:A)?:[mfe]:p/) && !fcHas(morph(x), /:N(:A)?:[mfe]:[si]/) && !fcHas(morph(x), /:(R|G)/);
    const isAdj = (x) => x && fcHas(morph(x), /:A/) && !isFinite(x) && !fcHas(morph(x), /:(R|G|D)/);

    // "Mon frère et malade" -> est (a noun cannot be coordinated with an adjective)
    if (t.lower === "et" && prev && next && fcHas(morph(prev), /:N/) && !fcHas(morph(prev), /:A/) && !isPluralNoun(prev) &&
        (isAdjOnly(next) || (isPpas(next) && !fcHas(morph(next), /:N/)) ||
         (isAdj(next) && (!next2 || /^[.!?,;:]$/.test(next2.text) || /^(depuis|aujourd’hui|hier|ce|cette|maintenant|en|très|trop|comme)$/.test(next2.lower))) ||
         // "l’embrayage et un peu dur", "le moteur et très bruyant"
         (/^(très|trop|vraiment|assez|plutôt|toujours|encore|déjà|hyper|tellement|super)$/.test(next.lower) && isAdj(next2) && !fcHas(morph(next2), /:V/)) ||
         (next.lower === "un" && next2?.lower === "peu" && isAdj(tokens[i + 3]) && !fcHas(morph(tokens[i + 3]), /:V/))) &&
        prev2 && fcHas(morph(prev2), /:D/) && (!fcHas(morph(next), /:(R|G)/) || next.lower === "un") &&
        // The noun phrase is the subject: it opens the sentence or a clause ("Mon frère et malade").
        (!tokens[i - 3] || /^[.!?;:]$/.test(tokens[i - 3].text) || /^(mais|car|donc|puis|alors)$/.test(tokens[i - 3].lower))) {
      add(t, "est", "Confusion probable : « est » (verbe être) plutôt que « et ».", true);
    }

    // "Il fait froid est il pleut" -> et (a new clause with its subject starts)
    if (t.lower === "est" && prev && next && /^(il|elle|on|je|j’|tu|nous|vous|ils|elles)$/.test(next.lower) && isFinite(next2) &&
        !/^(où|quand|comment|pourquoi|que|qu’|qui|quel|quelle|ce|c’|n’|ne|s’|m’|t’|[,.;:!?])$/.test(prevLower) && !FC_SUBJECTS.has(prevLower)) {
      add(t, "et", "Confusion probable : « et » (conjonction) plutôt que « est ».", true);
    }

    // "Tu viens samedi où dimanche ?" -> ou (a choice between two of a kind)
    if (t.lower === "où" && prev && next && (!next2 || /^[.!?,]$/.test(next2.text)) &&
        ((FC_DAYS.test(prevLower) && FC_DAYS.test(next.lower)) || (/^\d+$/.test(prev.text) && /^\d+$/.test(next.text)) ||
         (fcHas(morph(prev), /:N/) && fcHas(morph(next), /:N/) && !fcHas(morph(next), /:V/) && !fcHas(morph(prev), /:V/)))) {
      add(t, "ou", "Confusion probable : « ou » (choix) plutôt que « où » (lieu).", true);
    }

    // "Ou est-ce que tu as mis mes clés ?" -> Où (a question about a place)
    if (t.lower === "ou" && (!prev || /^[.!?]$/.test(prev.text)) && next &&
        /^(est|est-ce|est-il|est-elle|sont|sont-ils|sont-elles|vas|vas-tu|va|allez|allez-vous|es|es-tu|êtes|êtes-vous|habites|habites-tu|habitez|travailles|étais|était|as|avez|avais|se|ce|peut-on|on)$/.test(next.lower)) {
      add(t, "où", "Question sur un lieu : « où » (avec accent).", true);
    }

    // "Ses parents son très gentils", "Ce son mes amis" -> sont
    if (t.lower === "son" && prev && next &&
        (isPluralNoun(prev) || /^(ce|ces|qui|ils|elles|eux)$/.test(prevLower)) &&
        (/^(très|trop|bien|vraiment|pas|tous|toutes|toujours|jamais|déjà|encore|si|tellement|mes|tes|ses|nos|vos|leurs|des|les|ces|là|ici|partis|venus|allés|arrivés)$/.test(next.lower) || isAdjOnly(next) || (isPpas(next) && !fcHas(morph(next), /:N/)) ||
         // "Mes tomates son couvertes": a plural participle never follows the possessive "son".
         (isPpas(next) && fcHas(morph(next), /:Q[^/]*:p/) && isPluralNoun(prev)))) {
      add(t, "sont", "Confusion probable : « sont » (verbe être) plutôt que « son ».", true);
    }

    // "S’est vraiment dommage" -> C’est (no subject: this is "cela est")
    if (t.lower === "s’" && next?.lower === "est" && (!prev || /^[.!?]$/.test(prev.text) || /^(mais|ouais|oui|non)$/.test(prevLower)) &&
        next2 && !isPpas(next2)) {
      add({ start: t.start, end: next.end, text: t.text + next.text }, apo("c’est"), "Confusion probable : « c’est » (cela est).", true);
    }

    // "Il a perdu ça montre" -> sa (a feminine noun after a verb)
    if (t.lower === "ça" && prev && isFinite(prev) || (t.lower === "ça" && prev && isPpas(prev))) {
      // ("ça montre que…" is a verb: only when the noun ends the clause.)
      if (next && fcHas(morph(next), /:N:[fe]:[si]/) && (!fcHas(morph(next), /:V/) || !next2 || /^[.!?,;:]$/.test(next2.text)) && (!next2 || !isFinite(next2))) {
        add(t, "sa", "Confusion probable : « sa » (possessif) plutôt que « ça ».", true);
      }
    }

    // "Il là vu hier soir" -> l’a
    if (/^(là|la)$/.test(t.lower) && prev && /^(il|elle|on|qui|je|tu|j’)$/.test(prevLower) && next && isPpas(next) &&
        !fcHas(morph(next), /:V[^/]*:(Ip|Iq)/)) {
      const fix = { je: "l’ai", "j’": "l’ai", tu: "l’as" }[prevLower] ?? "l’a";
      add(t, apo(fix), `Pronom + avoir : « ${apo(fix)} ».`, true);
    }

    // "Mais amis sont venus" -> Mes
    if (t.lower === "mais" && (!prev || /^[.!?]$/.test(prev.text)) && next && isPluralNoun(next) && isFinite(next2)) {
      add(t, "mes", "Confusion probable : « mes » (possessif) plutôt que « mais ».", true);
    }

    // "Je n’ai ni faim n’y soif" -> ni
    if (t.lower === "n’" && next?.lower === "y" && next2 && fcHas(morph(next2), /:N/) && !isFinite(next2) &&
        tokens.slice(Math.max(0, i - 6), i).some((x) => x.lower === "ni")) {
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, "ni", "Dans « ni… ni… », pas d’apostrophe : « ni ».", true);
    }

    // "Il est parti s’en dire au revoir" -> sans
    if (t.lower === "s’" && next?.lower === "en" && next2 && fcHas(morph(next2), /:Y/) && prev && (isPpas(prev) || isAdjOnly(prev)) &&
        !/^(aller|souvenir|occuper|servir|rendre|sortir|passer|prendre|moquer|foutre|douter|apercevoir|excuser|aller|charger|méfier|tirer|remettre|sentir|vouloir|plaindre|remettre|débarrasser)$/.test(next2.lower)) {
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, "sans", "Confusion probable : « sans » (préposition).", true);
    }

    // "Je les ai tout vus" -> tous ; "Elle est tout contente" -> toute
    if (t.lower === "tout" && next) {
      if (/^(ai|as|a|avons|avez|ont|avais|avait|sont|sommes|êtes)$/.test(prevLower) && fcHas(morph(next), /:Q(:A)?:.:p/) && !fcHas(morph(next), /:Q(:A)?:.:[si]/)) {
        add(t, fcHas(morph(next), /:Q(:A)?:f:p/) ? "toutes" : "tous", "« Tous » / « toutes » : ils sont tous concernés.");
      } else if (/^[^aeiouyhéèêàâîïôûAEIOUYHÉ]/.test(next.lower) && fcHas(morph(next), /:A:f:[sp]/) && !fcHas(morph(next), /:A:(m|e)/) &&
          /^(est|était|suis|es|sera|semble|reste|devient|sont|étaient|sommes)$/.test(prevLower)) {
        add(t, fcHas(morph(next), /:A:f:p/) ? "toutes" : "toute", "Devant un adjectif féminin commençant par une consonne, « tout » s’accorde.");
      }
    }

    // "Il est plus tôt sympa" -> plutôt (rather)
    if (t.lower === "plus" && next?.lower === "tôt" && next2 && !FC_SUBJECTS.has(next2.lower) && !fcHas(morph(next2), /:V[^/]*:Q/) &&
        (isAdjOnly(next2) || /^(sympa|bien|bon|bonne|mal|cool|content|contente|beau|belle|fatigué|fatiguée|facile|difficile|grand|petit|calme)$/.test(next2.lower))) {
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, "plutôt", "« Plutôt » (assez, de préférence) s’écrit en un mot.", true);
    }

    // "Je suis presque près" -> prêt ; "Il habite prêt de la gare" -> près
    if (t.lower === "près" && /^(presque|enfin|fin|déjà|bientôt|pas)$/.test(prevLower) && (!next || /^[.!?,]$/.test(next.text))) {
      add(t, "prêt", "« Prêt » (préparé) plutôt que « près » (proche).", true);
    }
    if (t.lower === "prêt" && prev && !fcHas(morph(prev), /:D/) && next && /^(de|du|des|d’)$/.test(next.lower) && next2 &&
        (fcHas(morph(next2), /:D/) || /^(chez|moi|toi|lui|nous|vous|eux|ici|là)$/.test(next2.lower) || next.lower !== "de") && !fcHas(morph(next2), /:Y/)) {
      add(t, "près", "« Près de » (proche de) plutôt que « prêt ».", true);
    }

    // "Je vous ai envoyés le dossier" -> envoyé (the object comes after: no agreement)
    if (/^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurai|aura)$/.test(prevLower) && isPpas(t) &&
        fcHas(morph(t), /:Q(:A)?:(m:p|f:[sp])/) && !fcHas(morph(t), /:Q(:A)?:m:[si]/) && next &&
        /^(le|la|l’|les|un|une|des|du|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|ce|cet|cette|ces)$/.test(next.lower) &&
        !tokens.slice(Math.max(0, i - 4), i - 1).some((x) => /^(les|la|l’|que|qu’|nous|vous|me|te|m’|t’)$/.test(x.lower) && x.lower !== "vous" && x.lower !== "nous")) {
      const form = String(suggVerbPpas(t.lower, ":m:s") || "").split("|").filter(Boolean)[0];
      if (form && form !== t.lower) add(t, form, "Le complément vient après le verbe : le participe reste invariable.");
    }

    // "Quand il était petit, il alla souvent…" -> allait (a habit: imperfect)
    if (/^(il|elle|on|ils|elles)$/.test(prevLower) && fcHas(morph(t), /:V[^/]*:Is:3[sp]/) && !fcHas(morph(t), /:(Ip|Iq|N|A|Q)/) && next && /^(souvent|toujours|régulièrement|parfois|habituellement)$/.test(next.lower)) {
      const person = morph(t).find((m) => /:Is:3[sp]/.test(m)).match(/:Is:(3[sp])/)[1];
      const form = String(suggVerbTense(t.lower, ":Iq", `:${person}`) || "").split("|").filter(Boolean)[0];
      if (form) add(t, form, "Une habitude passée se dit à l’imparfait.");
    }

    // "Je te promets que je serais à l’heure demain" -> serai (a promise about the future)
    if (fcHas(morph(t), /:V[^/]*:K:1s/) && prevLower === "je" &&
        tokens.slice(Math.max(0, i - 5), i).some((x) => /^(promets|promis|jure|juré|assure|garantis|parie)$/.test(x.lower)) &&
        !tokens.slice(0, i).some((x) => /^(si|s’)$/.test(x.lower))) {
      const form = String(suggVerbTense(t.lower, ":If", ":1s") || "").split("|").filter(Boolean)[0];
      if (form) add(t, form, "Une promesse pour l’avenir : le futur.");
    }

    // "Je voudrai un café" -> voudrais (a polite request: conditional)
    if (/^(voudrai|aimerai|souhaiterai|pourrai)$/.test(t.lower) && /^(je|j’)$/.test(prevLower) && next &&
        /^(un|une|des|du|de|d’|savoir|vous|te|lui|leur|bien|que|qu’|parler|réserver|commander|avoir|connaître|demander|juste|beaucoup)$/.test(next.lower) &&
        !tokens.slice(i).some((x) => /^(demain|bientôt|plus|quand|lorsque)$/.test(x.lower))) {
      add(t, `${t.lower}s`, "Pour une demande polie, le conditionnel : « je voudrais ».");
    }

    // "S’il serait là" -> était (no conditional after "si")
    if (fcHas(morph(t), /:V[^/]*:K:/) && prev && (/^(s’il|s’ils)$/.test(prevLower) ||
        ((/^(il|ils)$/.test(prevLower) && prev2?.lower === "s’") || (FC_SUBJECTS.has(prevLower) && /^(si)$/.test(prev2?.lower ?? ""))))) {
      const person = morph(t).find((m) => /:K:/.test(m)).match(/:K:([123][sp])/)?.[1];
      const form = person && String(suggVerbTense(t.lower, ":Iq", `:${person}`) || "").split("|").filter(Boolean)[0];
      // An indirect question: "Nous nous sommes demandé s’il viendrait".
      const indirect = tokens.slice(Math.max(0, i - 7), i - 1).some((x) => FC_KNOW_VERBS.test(x.lower) || /^(demand|interrog|ignor|vérifi|regard)/.test(x.lower));
      if (form && !indirect) add(t, form, "Après « si » (condition), pas de conditionnel : l’imparfait.");
    }

    // "Il répons toujours vite" -> répond
    if (t.lower === "répons" && /^(je|tu|il|elle|on)$/.test(prevLower)) {
      add(t, /^(il|elle|on)$/.test(prevLower) ? "répond" : "réponds", "Verbe répondre : « il répond », « je réponds ».", true);
    }

    // "Dans la boîte se trouve deux clés" -> trouvent (the subject comes after the verb)
    if (/^(trouve|reste|manque|existe|traîne|figure|apparaît|arrive|vient|suit|dort|attend)$/.test(t.lower) && next &&
        /^(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|des|les|plusieurs|quelques|nos|mes|tes|ses|vos|leurs|ces|certains|certaines|beaucoup|différents|différentes)$/.test(next.lower) &&
        // ("y reste huit mois": a duration, not the subject)
        !(next2 && /^(mois|jours|ans|années|heures|minutes|semaines|fois|nuits|siècles|secondes)$/.test(next2.lower)) &&
        // Only the inverted constructions: "se trouve", "y reste", "où dort", "que suit".
        prev && /^(se|s’|y|où|que|qu’)$/.test(prevLower) &&
        !tokens.slice(Math.max(0, i - 4), i - 1).some((x) => (FC_SUBJECTS.has(x.lower) && x.lower !== "qui") || isPluralNoun(x))) {
      agree(t, "3p", "Le sujet, placé après le verbe, est pluriel.");
    }

    // "La plupart des élèves a réussi" -> ont
    if (t.lower === "plupart" && prevLower === "la" && next && /^(des|de|d’)$/.test(next.lower)) {
      let k = i + 2;
      // (Not past a punctuation mark or another subject: "Il connaît la plupart des enfants. Elle répond…".)
      const stop = (x) => /^[,;:.!?…]+$/.test(x.text) || /^(je|j’|tu|il|elle|on|ça|cela)$/.test(x.lower);
      // (Skip the nouns that are also verb forms, "élèves"; but "a" is the verb.)
      while (tokens[k] && !stop(tokens[k]) && (!isFinite(tokens[k]) || (fcHas(morph(tokens[k]), /:N/) && tokens[k].lower.length > 2)) && k < i + 5) k++;
      if (tokens[k] && fcHas(morph(tokens[k]), /:V[^/]*:3s/) && !fcHas(morph(tokens[k]), /:V[^/]*:3p/)) agree(tokens[k], "3p", "Après « la plupart des », le verbe est au pluriel.");
    }

    // "les personnes qui travaille ici" -> travaillent
    // (The article right before the noun: not "l’usage des mains qui donnera".)
    if (t.lower === "qui" && prev && isPluralNoun(prev) && /^\p{Ll}/u.test(prev.text) &&
        /^(les|mes|tes|ses|nos|vos|leurs|ces|plusieurs|certains|certaines|ces|deux|trois|quatre|cinq|quelques)$/.test(prev2?.lower ?? "") &&
        next && isFinite(next) && fcHas(morph(next), /:V[^/]*:3s/) && !fcHas(morph(next), /:V[^/]*:3p/)) {
      agree(next, "3p", `« Qui » reprend « ${prev.text} » : le verbe est au pluriel.`);
    }

    // "des questions important" -> importantes (the adjective agrees with the noun)
    if (prev && /^(des|les|mes|tes|ses|nos|vos|leurs|ces|plusieurs|quelques|deux|trois)$/.test(prev2?.lower ?? "") &&
        isPluralNoun(prev) && /^\p{Ll}/u.test(prev.text) && isAdj(t) && fcHas(morph(t), /:A:[me]:s|:A:m:[si]/) && !fcHas(morph(t), /:A:.:[pi]/) &&
        (!next || /^[.!?,;:]$/.test(next.text) || /^(mais|pour|dans|à|qui|que)$/.test(next.lower)) &&
        // "les gens marchant dans la rue": a present participle with its complement, invariable.
        // ("des questions important à régler": "à" + infinitive goes with the adjective.)
        !(fcHas(morph(t), /:V[^/]*:P/) && next && (/^(pour|dans)$/.test(next.lower) || next.lower === "à" && !fcHas(morph(next2), /:Y/)))) {
      const form = String(suggAgree(t.lower, prev.lower) || "").split("|").filter(Boolean)[0];
      if (form && form !== t.lower) add(t, form, `L’adjectif s’accorde avec « ${prev.text} ».`);
    }

    // "Où sont passé les clés ?" -> passées (the subject comes after)
    if (/^(sont|étaient|seront)$/.test(prevLower) && !/^(se|s’|nous|vous)$/.test(prev2?.lower ?? "") && isPpas(t) && fcHas(morph(t), /:Q(:A)?:m:s/) && !fcHas(morph(t), /:Q(:A)?:.:[pi]/) &&
        next && /^(les|des|mes|tes|ses|nos|vos|leurs|ces)$/.test(next.lower) && next2 && fcHas(morph(next2), /:N:[fme]:p/)) {
      const fem = fcHas(morph(next2), /:N:f:p/) && !fcHas(morph(next2), /:N:m/);
      const form = String(suggVerbPpas(t.lower, fem ? ":f:p" : ":m:p") || "").split("|").filter(Boolean)[0];
      if (form && form !== t.lower) add(t, form, `Le participe s’accorde avec « ${next.text} ${next2.text} », le sujet placé après.`);
    }

    // "Elles se sont parlées", "elle s’est lavée les mains" -> invariable participle
    // ("nous sommes arrivés l’année dernière": a lone "nous" / "vous" is the subject, not a reflexive;
    // but after a subject made of "et" + a pronoun, it is the reflexive: "Marie et moi nous sommes
    // lavé les mains", "toi et Paul vous êtes parlé". With a comma, the subject again: "Marie et moi, nous sommes…")
    if (/^(sont|est|suis|es|sommes|êtes|étaient|était|étions)$/.test(prevLower) && prev2 && /^(se|s’|me|m’|te|t’|nous|vous)$/.test(prev2.lower) &&
        !(/^(sommes|êtes|étions)$/.test(prevLower) && tokens[i - 3]?.lower !== prev2.lower &&
          !(/^(et|ni)$/.test(tokens[i - 4]?.lower ?? "") &&
            (/^(moi|toi|lui|elle|eux|elles)$/.test(tokens[i - 3]?.lower ?? "") ||
             /^(moi|toi)$/.test(tokens[i - 5]?.lower ?? "") && /^\p{L}/u.test(tokens[i - 3]?.text ?? "")))) &&
        isPpas(t) && !fcHas(morph(t), /:Q(:A)?:m:[si]/)) {
      const lemma = morph(t).find((m) => /:Q/.test(m))?.match(/^>([^/]+)\//)?.[1] ?? "";
      const indirect = /^(parler|téléphoner|sourire|succéder|plaire|déplaire|complaire|ressembler|mentir|nuire|suffire|écrire|dire|demander|répondre|parler|rire|convenir|survivre)$/.test(lemma);
      const objectAfter = next && /^(les|la|le|l’|un|une|des|ses|sa|son|leurs|leur)$/.test(next.lower) && next2 && fcHas(morph(next2), /:N/) &&
        // "Elle s’est mariée l’année dernière": a time phrase, not an object.
        !(/^(les|la|le|l’)$/.test(next.lower) && /^(an|année|années|mois|semaine|semaines|week-end|jour|jours|lendemain|surlendemain|veille|avant-veille|matin|soir|nuit|après-midi|été|hiver|automne|printemps|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)$/.test(next2.lower)) &&
        !/^(que|qu’|où|dont|ainsi|alors)$/.test(tokens[i - 3]?.lower ?? "");
      if (indirect || objectAfter) {
        const form = String(suggVerbPpas(t.lower, ":m:s") || "").split("|").filter(Boolean)[0];
        if (form && form !== t.lower) add(t, form, indirect ? `« Se ${lemma} » : on parle à quelqu’un, le participe reste invariable.` : "Le complément d’objet vient après : le participe reste invariable.", true);
      }
    }

    // ---------- Round 2 ----------

    // "Le train et en retard" -> est (the subject opens the sentence)
    if (t.lower === "et" && prev && next && fcHas(morph(prev), /:N/) && !fcHas(morph(prev), /:A/) && prev2 && fcHas(morph(prev2), /:D/) &&
        (!tokens[i - 3] || /^[.!?;:]$/.test(tokens[i - 3].text)) &&
        /^(en|là|ici|déjà|toujours|encore|très|trop|pas|bien|mal|souvent|parfois|vraiment|tellement|si|plus|moins|fermé|fermée|ouvert|ouverte|parti|partie|terminé|terminée|fini|finie|prêt|prête|cassé|cassée|vide|plein|pleine)$/.test(next.lower) &&
        !(next.lower === "en" && next2 && fcHas(morph(next2), /:N/) && !/^(retard|avance|panne|vacances|grève|forme|colère|train|cours|ligne|route|marche|vente|danger|feu|pleine)$/.test(next2.lower))) {
      add(t, "est", "Confusion probable : « est » (verbe être) plutôt que « et ».", true);
    }

    // "Je pense quel viendra demain" -> qu’elle
    if (t.lower === "quel" && /^(pense|penses|pensait|crois|croit|crois|sais|sait|dit|dis|espère|trouve|sens|vois|savais|disait|croyais|pensais|dirais|suis|es|est)$/.test(prevLower) &&
        next && isFinite(next) && fcHas(morph(next), /:V[^/]*:3s/) && !fcHas(morph(next), /:N/) && /^\p{Ll}/u.test(next.text)) {
      add(t, apo("qu’elle"), "Confusion probable : « qu’elle » (que + elle) plutôt que « quel ».", true);
    }

    // "Elle s’est lavé avant de partir" -> lavée (reflexive, no object after)
    if (/^(est|sont|était|étaient)$/.test(prevLower) && /^(s’|se)$/.test(prev2?.lower ?? "") && /^(elle|elles|ils)$/.test(tokens[i - 3]?.lower ?? "") &&
        isPpas(t) && fcHas(morph(t), /:Q(:A)?:m:s/) && !fcHas(morph(t), /:Q(:A)?:.:[pi]/) &&
        (!next || /^[.!?,;:]$/.test(next.text) || /^(avant|après|ce|hier|tôt|tard|vite|à|au|en|dans|pour|et|puis|ensuite|tout|toute|seule|seul|ce|cette|chaque)$/.test(next.lower))) {
      const lemma = morph(t).find((m) => /:Q/.test(m))?.match(/^>([^/]+)\//)?.[1] ?? "";
      if (/^(laver|habiller|coiffer|maquiller|préparer|réveiller|lever|coucher|asseoir|endormir|blesser|tromper|perdre|perdu|cacher|arrêter|installer|inscrire|amuser|ennuyer|reposer|promener|baigner|doucher|changer|sauver|enfuir|évanouir|méfier|souvenir|rendre)$/.test(lemma)) {
        const who = tokens[i - 3].lower;
        const form = String(suggVerbPpas(t.lower, who === "elle" ? ":f:s" : who === "elles" ? ":f:p" : ":m:p") || "").split("|").filter(Boolean)[0];
        if (form && form !== t.lower) add(t, form, `Le participe s’accorde avec « ${who} ».`);
      }
    }

    // Imperative: "Achètes du pain", "vas te coucher" -> Achète, va
    // (At the start of a sentence, or after "et" following another order:
    // "…, chutes de pierres" in a list is a noun.)
    // (A title has no final punctuation: "Caricatures de Victor Hugo".)
    if ((!prev || /^[.!?]$/.test(prev.text) || (/^(et|puis)$/.test(prevLower) && t.lower === "vas")) && /[.!?]\s*$/.test(paragraph) &&
        next && !/^(tu|-tu)$/.test(next.lower) && !/-/.test(t.text) && !(next2 && /^\p{Lu}/u.test(next2.text)) &&
        !tokens.slice(Math.max(0, i - 4), i).some((x) => /^(tu|t’)$/.test(x.lower))) {
      if (t.lower === "vas" && !/^(y|-y)$/.test(next.lower)) {
        add(t, "va", "À l’impératif : « va » (sans s, sauf dans « vas-y »).", true);
      } else if (/es$/.test(t.lower) && fcHas(morph(t), /:V1[^/]*:Ip[^/]*:2s/) && !fcHas(morph(t), /:A/) &&
          /^(du|de|des|la|le|les|l’|un|une|ton|ta|tes|moi|lui|nous|leur|ça|bien|vite|attention|ce|cette|ces)$/.test(next.lower) &&
          // An ad's plural noun: "Visites le samedi matin", "Livraisons le lundi".
          !(fcHas(morph(t), /:N/) && next2 && /^(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|matin|soir|midi|week-end|weekend|lendemain|mois|jour)$/.test(next2.lower))) {
        add(t, t.text.slice(0, -1), "À l’impératif, les verbes en -er ne prennent pas de s : « achète ».", true);
      }
    }

    // "Les résultats de l’enquête montre" -> montrent (the head noun is plural)
    if (!prev || /^[.!?]$/.test(prev.text)) {
      if (/^(les|des|mes|tes|ses|nos|vos|leurs|ces|plusieurs)$/.test(t.lower) && next && isPluralNoun(next) && next2 && /^(de|du|des|d’)$/.test(next2.lower)) {
        let k = i + 3;
        // A word that is both noun and verb is a noun after an article ("l’enquête"),
        // the verb otherwise ("l’enquête montre").
        const article = (x) => x && /^(la|le|les|l’|un|une|du|des|de|d’|au|aux|cette|ce|ces|son|sa|ses)$/.test(x.lower);
        while (tokens[k] && (!isFinite(tokens[k]) || (fcHas(morph(tokens[k]), /:N/) && article(tokens[k - 1])) || fcHas(morph(tokens[k]), /:A/)) &&
          !/^[,;:.!?]$/.test(tokens[k].text) && k < i + 8) k++;
        const verb = tokens[k];
        // (A word right after an article is a noun, even when the dictionary
        // only knows it as a verb: "de la soule".)
        if (verb && isFinite(verb) && !/^(qui|que|qu’|dont|où|la|le|les|l’|un|une|du|des|de|d’|au|aux)$/.test(tokens[k - 1]?.lower ?? "") && fcHas(morph(verb), /:V[^/]*:3s/) && !fcHas(morph(verb), /:V[^/]*:3p/) &&
            !tokens.slice(i + 3, k).some((x) => /^(qui|que|qu’|dont|où|,)$/.test(x.lower))) {
          agree(verb, "3p", `Le sujet est « ${t.text} ${next.text} » (pluriel).`);
        }
      }
    }

    // "Je vous serez reconnaissant" -> serais (polite formula)
    if (/^(serez|serai|seras|sera)$/.test(t.lower) && prevLower === "vous" && prev2?.lower === "je" && next && /^(reconnaissant|reconnaissante|gré|obligé|obligée)$/.test(next.lower)) {
      add(t, "serais", "Formule de politesse : « je vous serais reconnaissant ».", true);
    }

    // "Demain, je serais au bureau" -> serai (a plain future fact)
    if (/^(serais|aurais)$/.test(t.lower) && prevLower === "je" && next &&
        /^(au|à|là|en|chez|dispo|disponible|absent|absente|présent|présente|de retour|joignable|libre|rentré|rentrée|parti|partie)$/.test(next.lower) &&
        tokens.slice(0, i).some((x) => /^(demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|ce|bientôt|prochain|prochaine)$/.test(x.lower)) &&
        !tokens.some((x) => /^(si|s’|sans|aimerais|voudrais)$/.test(x.lower))) {
      add(t, t.lower === "serais" ? "serai" : "aurai", "Un fait à venir, sans condition : le futur.", true);
    }

    // "belle mère", "week end", "là bas" -> hyphenated compounds
    const compound = next && FC_HYPHEN_COMPOUNDS[`${t.lower} ${next.lower}`];
    if (compound && paragraph.slice(t.end, next.start) === " " && (compound.needDet === undefined || compound.needDet.test(prevLower))) {
      const text = paragraph.slice(t.start, next.end);
      const fix = /^\p{Lu}/u.test(text) ? compound.fix[0].toUpperCase() + compound.fix.slice(1) : compound.fix;
      add({ start: t.start, end: next.end, text }, fix, "Mot composé : avec un trait d’union.", true, true);
    }

    // "Elle parle couramment l’Espagnol" -> espagnol
    if (prevLower === "l’" && FC_LANGUAGE_NAMES.test(t.lower) && /^\p{Lu}/u.test(t.text) &&
        /^(parle|parles|parlons|parlez|parlent|parler|couramment|apprends|apprend|apprendre|étudie|étudier|comprends|comprend|comprendre|enseigne|maîtrise|maîtriser|pratique|aime)$/.test(prev2?.lower ?? "")) {
      add(t, t.lower, "Les noms de langues s’écrivent en minuscule.", true, true);
    }

    // "quoi que la baguette soit bonne" -> quoique (although)
    // ("Quoi qu’il en soit", "quoi que ce soit": set phrases, left alone.)
    if (t.lower === "quoi" && next && /^(que|qu’)$/.test(next.lower) && !(next2?.lower === "il" && tokens[i + 3]?.lower === "en") &&
        tokens.slice(i + 2, i + 6).some((x) => /^(soit|soient|ait|aient|fût|fussent)$/.test(x.lower)) &&
        !tokens.slice(i + 2, i + 6).some((x) => /^(arrive|arrivent|fasses|fasse|fassiez|dises|dise|disiez|pense|penses|décides|décide)$/.test(x.lower)) &&
        next2 && !/^(ce|ça|cela)$/.test(next2.lower)) {
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, next.lower === "que" ? "quoique" : apo("quoiqu’"),
        "« Quoique » (bien que) s’écrit en un mot.", true);
    }

    // ---------- Usage ----------

    // "Quelques fois, je vais au cinéma" -> Quelquefois (sometimes)
    if (t.lower === "quelques" && next?.lower === "fois" && FC_CLAUSE_START.has(prevLower) && next2 &&
        (next2.text === "," || FC_SUBJECTS.has(next2.lower))) {
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, "quelquefois",
        "« Quelquefois » (parfois) s’écrit en un mot.", true);
    }

    // "Je me rappelle de cette soirée" -> je me rappelle cette soirée
    if (/^rappel/.test(t.lower) && fcHas(morph(t), /^>rappeler\//) && /^(me|te|se|nous|vous|m’|t’|s’)$/.test(prevLower) &&
        next && /^(de|du|des|d’)$/.test(next.lower) && next2 && (fcHas(morph(next2), /:D/) || next.lower !== "de") && !fcHas(morph(next2), /:Y/)) {
      const article = { de: "", "d’": "", du: " le", des: " les" }[next.lower];
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, `${t.text}${article}`,
        "« Se rappeler » se construit sans « de » : on se rappelle quelque chose.");
    }

    // "Il a pallié à ce problème" -> pallié ce problème
    if (/^pall/.test(t.lower) && fcHas(morph(t), /^>pallier\//) && next && /^(à|au|aux)$/.test(next.lower)) {
      const article = { à: "", au: " le", aux: " les" }[next.lower];
      add({ start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) }, `${t.text}${article}`,
        "« Pallier » se construit sans « à » : on pallie un problème.");
    }

    // "Voir même plus" -> Voire (even)
    if (t.lower === "voir" && next?.lower === "même" && (!prev || /^[,;(]$/.test(prev.text) || FC_CLAUSE_START.has(prevLower))) {
      add(t, "voire", "« Voire » (et même) s’écrit avec un « e ».");
    }

    // "Je vais au coiffeur" -> chez le coiffeur
    if (/^(au|à)$/.test(t.lower) && prev && /^(vais|vas|va|allons|allez|vont|aller|allé|allée|allés|allées|suis|es|est|passe|passer|passé|retourne|rends|rend)$/.test(prevLower) &&
        (t.lower === "au" ? next && FC_PROFESSIONS.test(next.lower) : next?.lower === "la" && next2 && FC_PROFESSIONS.test(next2.lower))) {
      const span = t.lower === "au" ? t : { start: t.start, end: next.end, text: paragraph.slice(t.start, next.end) };
      add(span, t.lower === "au" ? "chez le" : "chez la", "On va chez une personne, à un lieu : « chez le coiffeur ».");
    }

    // "Ci-joins le fichier" -> Ci-joint (invariable at the start)
    if (/^ci-joint?s?$|^ci-jointes?$|^ci-joins$/.test(t.lower) && t.lower !== "ci-joint" && FC_CLAUSE_START.has(prevLower)) {
      add(t, "ci-joint", "En tête de phrase, « ci-joint » est invariable.", true);
    }

    // "Vous dîtes vrai" -> dites (the passé simple is almost never meant)
    if (/^(dîtes|fîtes)$/.test(t.lower) && prevLower === "vous") {
      add(t, t.lower === "dîtes" ? "dites" : "faites", "Au présent : « vous dites », « vous faites » (sans accent).", true);
    }

    // "Il parle Français" -> français (languages take no capital)
    // ("En Corse": the island, not the language.)
    if (FC_LANGUAGE_NAMES.test(t.lower) && /^\p{Lu}/u.test(t.text) && prev && !(t.lower === "corse" && prevLower === "en") &&
        /^(parle|parles|parlons|parlez|parlent|parler|apprends|apprend|apprenons|apprenez|apprennent|apprendre|étudie|étudies|étudier|comprends|comprend|comprendre|en|traduit|traduire|enseigne|cours)$/.test(prevLower)) {
      add(t, t.lower, "Les noms de langues s’écrivent en minuscule.", true, true);
    }

    // ---------- SMS and phonetic spellings ----------

    // "Coucou lé gens", "mé amis", "cé gens" -> les, mes, ces: a determiner written as it sounds,
    // before a plural noun ("un lé de papier peint", "le dé" keep theirs: a determiner before).
    const soundDet = { lé: "les", mé: "mes", té: "tes", sé: "ses", cé: "ces", dé: "des" }[t.lower];
    if (soundDet && next && (!prev || /^[.!?…]$/.test(prev.text) || /^\p{Ll}/u.test(t.text)) &&
        !(prev && fcHas(morph(prev), /:D/)) && fcHas(morph(next), /:[NA]:[mfe]:[pi]/) && !fcHas(morph(next), /:[NA]:[mfe]:s/)) {
      add(t, soundDet, `Déterminant : « ${soundDet} ».`, true);
    }

    // "Jsuis", "Ya", "Koi", "Sava", "Quesque": whole words written as they sound.
    // "Kel heure" -> Quelle (agrees with the noun)
    const smsBase = FC_SMS_WORDS[t.lower];
    const sms = /^(kel|kelle)$/.test(t.lower) && next ? (fcHas(morph(next), /:N:f/) && !fcHas(morph(next), /:N:m/) ? "quelle" : "quel") : smsBase;
    // A capitalized one inside a sentence is a name ("Michael Chui").
    const sentenceStart = !prev || /^[.!?…]$/.test(prev.text);

    // "pk", "bcp", "dsl": deliberate abbreviations, offered in full as a style hint.
    const abbreviation = FC_ABBREVIATIONS[t.lower];
    if (abbreviation && (sentenceStart || /^\p{Ll}/u.test(t.text))) {
      add(t, apo(abbreviation), `Abréviation : « ${apo(abbreviation)} » en toutes lettres.`, true);
      const m = out[out.length - 1];
      if (m.word === t.text) {
        m.category = "style";
        m.label = "Style";
      }
    }
    if (sms && (sentenceStart || /^[\p{Ll}\d]/u.test(t.text)) &&
        !(t.lower === "ya" && prev && !/^[.!?,;:]$/.test(prev.text) && !FC_CLAUSE_START.has(prevLower))) {
      add(t, apo(sms), `Écriture phonétique : « ${apo(sms)} ».`, true);
    }

    // "G faim", "g vu le film" -> J’ai
    if (t.text.length === 1 && t.lower === "g" && (!prev || FC_CLAUSE_START.has(prevLower)) && next && /^\p{Ll}/u.test(next.text)) {
      add(t, apo("j’ai"), "Écriture phonétique : « j’ai ».", true);
    }

    // "Je c pas", "c pas grave" -> sais, c’est
    if (t.text.length === 1 && t.lower === "c" && next && !/^[’'.]/.test(paragraph[t.end] ?? "")) {
      if (/^(je|tu|j’)$/.test(prevLower) || (/^(ne|n’)$/.test(prevLower) && /^(je|tu)$/.test(prev2?.lower ?? ""))) {
        add(t, "sais", "Écriture phonétique : « sais » (verbe savoir).", true);
      } else if (!prev || FC_CLAUSE_START.has(prevLower) || /^(mais|et|donc|ouais|oui|non)$/.test(prevLower)) {
        add(t, apo("c’est"), "Écriture phonétique : « c’est ».", true);
      }
    }

    // "Ta vu le match ?", "Ta raison." -> T’as (tu as)
    if (t.lower === "ta" && (!prev || FC_CLAUSE_START.has(prevLower) || /^[.!?,;:]$/.test(prev.text)) && next &&
        ((fcHas(morph(next), /:V[^/]*:Q/) && !fcHas(morph(next), /:N:f/)) ||
         (/^(raison|tort)$/.test(next.lower) && (!next2 || /^[.!?,;:]$/.test(next2.text))))) {
      add(t, apo("t’as"), "Familier pour « tu as » : « t’as ».", true);
    }

    // "J’ais faim", "j’ait" -> j’ai
    if (t.lower === "j’" && next && /^(ais|ait|é|es)$/.test(next.lower)) {
      add({ start: t.start, end: next.end, text: t.text + next.text }, `${t.text}ai`, "Verbe avoir : « j’ai ».", true);
    }

    // ---------- Homophones ----------

    // "Sa fait longtemps": "sa" never introduces a masculine-only noun.
    if (t.lower === "sa" && next && FC_CLAUSE_START.has(prevLower) && fcHas(morph(next), /:V[^/]*:3s/) &&
        !fcHas(morph(next), /:[NA]:[fe]/)) {
      add(t, "ça", "Confusion probable : « ça » (cela) plutôt que « sa » (possessif).", true);
    }

    // "Les enfants on faim" -> ont (after a plural noun, before a noun or a participle)
    // ("mais on oublie vite": "mais" is also the plural of the month "mai".)
    if (t.lower === "on" && prev && fcHas(morph(prev), /:N:.:p/) && !fcHas(morph(prev), /:N:.:s/) && next &&
        !/^(mais|et|ou|donc|or|ni|car|puis|alors|si|que|comme|quand)$/.test(prevLower) &&
        (fcHas(morph(next), /:V[^/]*:Q/) || (fcHas(morph(next), /:N/) && !fcHas(morph(next), /:V[^/]*:(Ip|Iq|If|K|Is):3s/)))) {
      add(t, "ont", "Confusion probable : « ont » (verbe avoir) plutôt que « on ».");
    }

    // "Tu vas ou ce soir ?" -> où
    if (t.lower === "ou" && prev && /^(vas|va|allez|vont|allons|aller|es|est|êtes|sont|habites|habite|habitez|travailles|travaille|pars|part|partez|étais|était|vis|vit|vivez)$/.test(prevLower) &&
        (!next || /^[.!?]$/.test(next.text) || /^(ce|demain|maintenant|exactement|alors|aujourd’hui|cet|cette|en)$/.test(next.lower))) {
      add(t, "où", "Confusion probable : « où » (lieu) plutôt que « ou » (choix).");
    }

    // "Tu viens quant ?" -> quand ("quant" only comes before "à", "au", "aux")
    if (t.lower === "quant" && !(next && /^(à|au|aux|a)$/.test(next.lower))) {
      add(t, "quand", "« Quant » s’emploie seulement dans « quant à » : ici, « quand ».", true);
    }

    // "Je ni suis pas allé" -> n’y
    if (t.lower === "ni" && prev && /^(je|j’|tu|il|elle|on|nous|vous|ils|elles|ça)$/.test(prevLower) && next && fcHas(morph(next), /:V/)) {
      add(t, apo("n’y"), "Confusion probable : « n’y » (ne + y) plutôt que « ni ».", true);
    }

    // "Il sans va", "il sans fout" -> s’en
    if (t.lower === "sans" && prev && next && fcHas(morph(next), /:V[^/]*:(Ip|Iq|If|K|Sp)/) && !fcHas(morph(next), /:N/)) {
      const fix = { je: "m’en", tu: "t’en", il: "s’en", elle: "s’en", on: "s’en", ils: "s’en", elles: "s’en" }[prevLower];
      if (fix) add(t, apo(fix), `Confusion probable : « ${apo(fix)} » plutôt que « sans ».`, true);
    }

    // "Il faut dans parler" -> d’en
    if (t.lower === "dans" && next && fcHas(morph(next), /:Y/) && /(er|ir|re)$/.test(next.lower)) {
      add(t, apo("d’en"), "Confusion probable : « d’en » (de + en) plutôt que « dans ».", true);
    }

    // "arrivé plutôt que prévu" -> plus tôt
    if (t.lower === "plutôt" && next?.lower === "que" && next2 && /^(prévu|prévue|prévus|prévues|d’habitude|d’|habituellement|d’ordinaire|hier|la|ce|cette|moi|toi|lui|nous|vous|eux)$/.test(next2.lower) &&
        prev && fcHas(morph(prev), /:V/)) {
      add(t, "plus tôt", "« Plus tôt » (avant) plutôt que « plutôt » (de préférence).");
    }

    // "Ma mer est malade" -> mère
    if (t.lower === "mer" && /^(ma|ta|sa)$/.test(prevLower) &&
        !(next && /^(préférée|favorite|natale|bleue|calme)$/.test(next.lower))) {
      add(t, "mère", "Confusion probable : « mère » (maman) plutôt que « mer ».");
    }

    // "Quoique tu fasses" -> Quoi que (whatever), not "quoique" (although)
    if (/^(quoique|quoiqu’)$/.test(t.lower) && next && FC_SUBJECTS.has(next.lower) && next2 &&
        /^(fasses|fasse|fassiez|fassions|fassent|dises|dise|disiez|disent|penses|pense|pensiez|arrive|arrivent|décides|décide|choisisses|choisisse|veuilles|veuille)$/.test(next2.lower)) {
      add(t, t.lower === "quoique" ? "quoi que" : apo("quoi qu’"), "« Quoi que » (quelle que soit la chose que) s’écrit en deux mots.", true);
    }
    // "pas besoin de faire quoique ce soit" -> quoi que ce soit (anything)
    // ("Quoique ce soit difficile", "quoique ce soit de sa faute": although, an attribute follows.)
    const next3 = tokens[i + 3];
    if (t.lower === "quoique" && next?.lower === "ce" && next2?.lower === "soit" &&
        (!next3 || /^[.,;:!?)…]$/.test(next3.text) ||
         prev && (fcHas(morph(prev), /:V/) || /^(pas|sans|rien|jamais|plus)$/.test(prevLower)) && /^(de|d’|sur|pour|contre|avec|qui|dans)$/.test(next3.lower))) {
      add(t, "quoi que", "« Quoi que ce soit » (n’importe quoi) s’écrit en deux mots.", true);
    }

    // "Au faite, tu viens ?" -> au fait
    if (t.lower === "faite" && prevLower === "au" && (!next || /^[,.!?]$/.test(next.text))) {
      add(t, "fait", "« Au fait » (à propos) s’écrit sans « e ».", true);
    }

    // "Entrain de bosser" -> En train de
    if (t.lower === "entrain" && next && /^(de|d’)$/.test(next.lower)) {
      add(t, "en train", "« En train de » s’écrit en deux mots.", true);
    }

    // "Je l’ai vu partit", "il va sortit" -> infinitive
    // ("faire cela", "voir cela": the pronoun, not the verb "celer".)
    if (prev && /^(vu|vue|vus|vues|entendu|entendue|laissé|laissée|fait|regardé|senti|voir|entendre|laisser|faire|vais|vas|va|allons|allez|vont|peux|peut|pouvons|pouvez|peuvent|dois|doit|devons|devez|doivent|veux|veut|voulons|voulez|veulent|faut)$/.test(prevLower) &&
        fcHas(morph(t), /:V[^/]*:Is:3s/) && !fcHas(morph(t), /:(N|A|Q|Y|Ip|O)/)) {
      const lemma = morph(t).find((m) => /:Is:3s/.test(m))?.match(/^>([^/]+)\//)?.[1];
      if (lemma && lemma !== t.lower) add(t, lemma, "Après ce verbe, il faut l’infinitif.");
    }

    // "J’ai tous compris" -> tout (a singular subject: "ils ont tous compris" is fine)
    if (t.lower === "tous" && /^(ai|as|a|avais|avait)$/.test(prevLower) && /^(j’|tu|il|elle|on)$/.test(prev2?.lower ?? "") &&
        next && fcHas(morph(next), /:V[^/]*:Q/)) {
      add(t, "tout", "« Tout » (toute chose) : invariable ici.");
    }

    // "Si tu viens, je serais content" -> serai (conditional after "si" + present)
    if (fcHas(morph(t), /:V[^/]*:K/) && !fcHas(morph(t), /:If/)) {
      let k = i - 1;
      while (k >= 0 && !/^[.!?]$/.test(tokens[k].text)) k--;
      const clause = tokens.slice(k + 1, i);
      // Strictly "si + subject + present, … conditional": "si tu viens, je serais".
      const si = clause.findIndex((x, j) => /^(si|s’)$/.test(x.lower) &&
        (FC_SUBJECTS.has(clause[j + 1]?.lower) || /^(il|ils)$/.test(clause[j + 1]?.lower)) &&
        fcHas(morph(clause[j + 2]), /:V[^/]*:Ip/) && !fcHas(morph(clause[j + 2]), /:V[^/]*:(Iq|K)/));
      const comma = clause.findIndex((x) => x.text === ",");
      const present = si >= 0 && comma > si + 2 && !clause.slice(si + 1, comma).some((x) => fcHas(morph(x), /:V[^/]*:(Iq|K)/));
      const person = morph(t).find((m) => /:K/.test(m))?.match(/:K:([123][sp])/)?.[1];
      // "Si vous cherchez une praticienne, je serais ravie d’en faire partie": a polite
      // conditional ("ravi de", "heureux de", "je vous serais reconnaissant de"), not a condition.
      const adj = /^(très|vraiment|tellement|particulièrement|absolument)$/.test(next?.lower ?? "") ? next2 : next;
      const polite = /^ser(ais|ait|ions|iez|aient)$/.test(t.lower) &&
        /^(ravie?s?|heureux|heureuses?|enchantée?s?|honorée?s?|reconnaissante?s?)$/.test(adj?.lower ?? "") &&
        /^(de|d’)$/.test(tokens[tokens.indexOf(adj) + 1]?.lower ?? "");
      // "Si on ajoute une option, il pourrait tout résilier", "si tu as mal, tu devrais consulter":
      // a modal in the conditional (possibility, advice, wish) is fine after "si" + present.
      const lemma = morph(t).find((m) => /:K/.test(m))?.match(/^>([^/]+)\//)?.[1];
      const modal = /^(pouvoir|devoir|falloir|vouloir|aimer)$/.test(lemma ?? "");
      if (present && person && !polite && !modal) {
        let form = "";
        try {
          form = conj.getConj(lemma, ":If", `:${person}`) || "";
        } catch {
          // Unknown conjugation.
        }
        if (form && form !== t.lower) add(t, form, "Après « si » + présent, le futur : « " + form + " ».");
      }
    }

    // "Si j’avais su, je serai venu" -> serais (future after a "si" + imperfect clause)
    if (fcHas(morph(t), /:V[^/]*:If/) && !fcHas(morph(t), /:K/)) {
      let k = i - 1;
      while (k >= 0 && !/^[.!?]$/.test(tokens[k].text)) k--;
      const clause = tokens.slice(k + 1, i);
      const si = clause.findIndex((x) => /^(si|s’)$/.test(x.lower));
      // (« il ne sera plus demain »: a quotation starts a new clause after the "si".)
      const imperfect = si >= 0 && clause.slice(si + 1, si + 4).some((x) => fcHas(morph(x), /:V[^/]*:Iq/)) &&
        !clause.slice(si).some((x) => /^[«"“:]$/.test(x.text));
      const person = morph(t).find((m) => /:If/.test(m))?.match(/:If:([123][sp])/)?.[1];
      if (imperfect && person) {
        const lemma = morph(t).find((m) => /:If/.test(m)).match(/^>([^/]+)\//)[1];
        let form = "";
        try {
          form = conj.getConj(lemma, ":K", `:${person}`) || "";
        } catch {
          // Unknown conjugation.
        }
        if (form && form !== t.lower) add(t, form, "Après « si » + imparfait, le conditionnel : « " + form + " ».");
      }
    }

    // "C’ait la bombe", "il s’ait trompé" -> c’est, s’est: forms that sound
    // like "est" are never elided after "c’" or "s’".
    if (/^(c’|s’)$/.test(t.lower) && next && /^(ait|ai|aie|aies|ais|es|et|é|e|haie|hait)$/.test(next.lower)) {
      const apostrophe = t.text.slice(-1);
      const fix = `${t.lower[0]}${apostrophe}est`;
      add({ start: t.start, end: next.end, text: t.text + next.text }, fix,
        `Confusion probable : « ${t.lower[0]}’est » (verbe être).`, true);
    }

    // "deux las bombe" -> la: "las" (tired) never comes before a noun, and
    // not after "être" ("je suis las de tout" is right).
    if (t.lower === "las" && next && !/^(de|d’|du|des|et|ou|,)$/.test(next.lower) && fcHas(morph(next), /:N/) &&
        /^\p{Ll}/u.test(next.text) && !/^(si|très|trop|bien|tout|un|le|plus|moins|assez|aussi)$/.test(prevLower) &&
        // ("un homme las marche lentement": "las" describes the noun before it.)
        !(prev && fcHas(morph(prev), /:N:[me]/) && !fcHas(morph(prev), /:(V|D|B)/))) {
      const nounMorph = morph(next).find((m) => /:N:[mfe]:[spi]/.test(m)) ?? "";
      const fix = /:N:.:p/.test(nounMorph) ? "les" : /:N:m:s/.test(nounMorph) ? "le" : "la";
      add(t, fix, `Faute de frappe probable : « ${fix} » (article) plutôt que « las » (fatigué).`);
    }

    // "C’est deux la bombe" -> de: a number is never followed by a singular
    // determiner ("nous étions deux la semaine dernière" excepted). "las" is a
    // typo for "la" here ("deux las bombe").
    if (t.lower === "deux" && next && (/^(la|le|l’|un|une|mon|ma|ton|ta|son|sa|ce|cet|cette|notre|votre|leur)$/.test(next.lower) ||
          (next.lower === "las" && next2 && fcHas(morph(next2), /:N:[fe]:s/))) &&
        !/^(étions|sommes|était|étaient|sont|serons|seront|êtes|étiez|étais|à|les|tous|toutes|nous|vous|eux|elles|ils|mes|tes|ses|ces|nos|vos|leurs|[,;:])$/.test(prevLower) &&
        // "il en a pris deux la semaine dernière": a time phrase follows.
        !(next2 && /^(semaine|veille|nuit|matinée|journée|soirée|année|mois|matin|soir|jour|week-end|fois|dernière|dernier|prochaine|prochain|même|suivante|suivant|précédente|précédent)$/.test(next2.lower))) {
      add(t, "de", "Confusion probable : « de » (préposition) plutôt que « deux » (nombre).");
    }

    // "Jaime ce film" -> J’aime (at the start, followed by a determiner)
    if (t.lower === "jaime" && (!prev || FC_CLAUSE_START.has(prevLower)) && next &&
        /^(le|la|les|l’|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|son|sa|ses|bien|beaucoup|trop|pas|vraiment|tellement|ça|te|vous|un|une|quand|que|qu’)$/.test(next.lower)) {
      add(t, "j’aime", "Apostrophe oubliée : « j’aime ».");
    }

    fcRoundThreeRules(tokens, i, { add, morph, apo, paragraph, spellChecker });
    fcRoundFourRules(tokens, i, { add, morph, apo, paragraph, spellChecker });
  }
  return out;
}

// ---------- Round 3: agreement, tenses, countries, small words ----------

const FC_PRONOMINAL_INVARIABLE = /^(parlé|plu|déplu|complu|succédé|souri|téléphoné|menti|nui|ressemblé|demandé|dit|écrit|rendu|permis|fait|laissé|donné|suffi|survécu|voulu|répondu|envoyé|offert|acheté|promis|juré|posé|imaginé|figuré|attiré|accordé|partagé)$/;
const FC_TIME_FUTURE = /^(demain|bientôt|promis|prochaine|prochain|tard|faute|ce soir|tout à l’heure)$/;
const FC_COUNTRIES_FEM = /^(France|Italie|Espagne|Allemagne|Belgique|Suisse|Chine|Inde|Russie|Angleterre|Irlande|Grèce|Pologne|Suède|Norvège|Turquie|Australie|Algérie|Tunisie|Égypte|Argentine|Colombie|Corée|Hongrie|Autriche|Roumanie|Croatie|Thaïlande|Finlande|Écosse|Afrique|Amérique|Europe|Asie|Bretagne|Normandie|Provence|Bulgarie|Ukraine|Indonésie|Malaisie|Jordanie|Syrie|Libye|Mauritanie|Côte d’Ivoire|Guinée|Islande|Lituanie|Lettonie|Estonie|Slovaquie|Slovénie|Serbie|Bolivie|Nouvelle-Zélande|Arabie|Géorgie|Arménie|Tanzanie|Éthiopie|Somalie|Zambie|Namibie)$/;
const FC_COUNTRIES_MASC = /^(Japon|Canada|Brésil|Maroc|Portugal|Mexique|Danemark|Pérou|Chili|Vietnam|Sénégal|Cameroun|Royaume-Uni|Liban|Pakistan|Nigeria|Kenya|Venezuela|Mali|Niger|Tchad|Gabon|Congo|Bénin|Togo|Burkina|Ghana|Laos|Cambodge|Népal|Bangladesh|Qatar|Yémen|Soudan|Zimbabwe|Mozambique|Paraguay|Honduras|Nicaragua|Costa Rica)$/;
const FC_COUNTRIES_MASC_VOWEL = /^(Iran|Irak|Afghanistan|Ouzbékistan|Équateur|Uruguay|Oman|Azerbaïdjan|Ouganda)$/;
const FC_COUNTRIES_PLURAL = /^(États-Unis|Pays-Bas|Philippines|Émirats|Comores|Seychelles|Maldives)$/;
const FC_MOVE_VERBS = /^(parti|partie|partis|parties|allé|allée|allés|allées|habite|habites|habitent|habitons|habitez|vis|vit|vivent|vivons|vivez|suis|est|sont|sommes|êtes|es|arrivé|arrivée|arrivés|retourné|retournée|rentré|rentrée|né|née|nés|travaille|travailles|travaillent|travaillons|va|vais|vas|vont|allons|allez|aller|partir|pars|part|partons|partez|reste|restes|restent|restons|déménagé|déménage|voyage|voyagé|étudie|étudié|étais|était|habitais|habitait)$/;
const FC_COMMON_NOUNS_CAPPED = /^(matin|soir|nuit|midi|semaine|fromage|pain|beurre|lait|café|thé|eau|vin|bière|maison|école|travail|bureau|voiture|train|plage|mer|montagne|ville|village|parc|jardin|cuisine|chambre|salon|frère|sœur|ami|amie|copain|copine|chien|chat|médecin|prof|patron|collègue|cinéma|restaurant|magasin|supermarché|marché|gare|aéroport|hôpital|anniversaire|vacances|dîner|déjeuner|repas|gâteau|fruits|légumes|viande|poisson|poulet|soupe|devoirs|cours|réunion|fête|week-end|été|hiver|printemps|automne|piscine|boulangerie|pharmacie)$/;

// The participle agreed with a gender ("f"/"m") and number ("s"/"p"), or null.
function fcAgreeParticiple(spellChecker, pp, gender, number) {
  const base = pp.toLowerCase();
  if (!/[éiust]$/.test(base)) return null;
  const want = base + (gender === "f" ? "e" : "") + (number === "p" && !/s$/.test(base) ? "s" : "");
  if (want === base) return null;
  try {
    return spellChecker.isValid(want) ? want : null;
  } catch {
    return null;
  }
}

// Gender and number of the nearest noun before index `k` in the sentence ("Les clés, je les ai…").
function fcNearestNoun(tokens, k, morph, wantNumber) {
  for (let j = k - 1; j >= Math.max(0, k - 12); j--) {
    if (/^[.!?]$/.test(tokens[j].text)) break;
    const ms = morph(tokens[j]).filter((m) => /:N/.test(m));
    if (!ms.length || /^(je|tu|il|elle|on|nous|vous|ils|elles)$/.test(tokens[j].lower)) continue;
    const number = ms.every((m) => /:p/.test(m)) ? "p" : ms.every((m) => /:s/.test(m)) ? "s" : null;
    if (wantNumber && number && number !== wantNumber) continue;
    const gender = ms.every((m) => /:f/.test(m)) ? "f" : ms.every((m) => /:m/.test(m)) ? "m" : null;
    return gender && number ? { gender, number } : null;
  }
  return null;
}

// "un ordre du jour pour la réunion de demain que j’ai rédigé": "que" may stand for an
// earlier noun of the chain ("ordre"), not only the last one. True when a noun linked
// to it by "de", "pour", "sur"… agrees with the participle as written.
const FC_QUANTITY_HEAD = /^(reste|restes|genre|genres|type|types|sorte|sortes|espèce|espèces|style|tas|nombre|part|parts|partie|parties|moitié|plupart|majorité|minorité|totalité|ensemble|série|dizaine|douzaine|vingtaine|trentaine|quinzaine|centaine|millier|milliers|million|millions|quantité|foule|poignée|tiers|quart|peu)$/;

function fcEarlierNounAgrees(spellChecker, before, participle) {
  const pairs = (word, kind) => fcMorph(spellChecker, word).flatMap((x) => {
    const g = new RegExp(`:${kind}[^/]*?:([mfe]):([spi])`).exec(x);
    return g ? [[g[1], g[2]]] : [];
  });
  const pp = pairs(participle, "Q");
  const tokens = fcTokens(before);
  let first = false, linked = false;
  for (let k = tokens.length - 1; k >= 0 && k >= tokens.length - 14; k--) {
    const tok = tokens[k];
    if (!/\p{L}/u.test(tok.text) || /^(je|j’|tu|il|elle|on|nous|vous|ils|elles|qui|que|qu’|dont|où|et|ou|mais)$/.test(tok.lower)) break;
    const ms = fcMorph(spellChecker, tok.text);
    // A noun has its determiner ("un ordre", "le compte rendu"): "a" in "il a", "est" in "c’est" are verbs.
    const det = k > 0 && tokens[k - 1].lower !== "c’" && (/^(l’|d’)$/.test(tokens[k - 1].lower) || fcHas(fcMorph(spellChecker, tokens[k - 1].text), /:D/)) ||
      (k > 0 && fcHas(fcMorph(spellChecker, tokens[k - 1].text), /:N/) && fcHas(ms, /:N/) && !fcHas(ms, /:V[^/]*:(Ip|Iq|Is|If|K|Sp)/));
    // "Le seul problème bloquant ma progression que j’ai rencontré": the participle links "progression"
    // to "problème". (Not "en lisant la lettre que j’ai reçue": the gerund goes with the verb.)
    if (first && !det && /ant$/.test(tok.lower) && fcHas(ms, /:P/)) {
      if (k > 0 && tokens[k - 1].lower === "en") break;
      linked = true;
      continue;
    }
    if (fcHas(ms, /:V/) && !det && !fcHas(ms, /:A/)) break;
    // ("de demain", "de samedi": a time, not a noun the participle could agree with.)
    if (det && fcHas(ms, /:N/) && !fcHas(ms, /:[GW]/)) {
      const nouns = pairs(tok.text, "N");
      if (!first) first = true;
      // "le reste des photos que j’ai pris", "le genre de filles": a quantity or a kind before
      // "de" leaves the agreement to the noun after it. Every reading must agree ("une part", "un part").
      else if (linked && !FC_QUANTITY_HEAD.test(tok.lower) && nouns.length &&
          nouns.every(([g, n]) => pp.some(([h, p]) => (g === h || g === "e" || h === "e") && (n === p || n === "i" || p === "i")))) return true;
    }
    if (first && /^(de|d’|du|des|pour|sur|avec|contre|sans)$/.test(tok.lower)) linked = true;
  }
  return false;
}

function fcRoundThreeRules(tokens, i, { add, morph, apo, paragraph, spellChecker }) {
  const t = tokens[i];
  const prev = tokens[i - 1], prev2 = tokens[i - 2], prev3 = tokens[i - 3], prev4 = tokens[i - 4];
  const next = tokens[i + 1], next2 = tokens[i + 2];
  const L1 = prev?.lower ?? "", L2 = prev2?.lower ?? "", L3 = prev3?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const span = (a, b) => ({ start: a.start, end: b.end, text: paragraph.slice(a.start, b.end) });
  const endOfClause = !next || /^[.,;:!?)»]$/.test(next.text);
  let s = i;
  while (s > 0 && s > i - 40 && !/^[.!?]$/.test(tokens[s - 1].text)) s--;
  let e = i;
  while (e < tokens.length - 1 && e < i + 40 && !/^[.!?]$/.test(tokens[e + 1].text)) e++;
  const sentence = tokens.slice(s, e + 1);
  const isPp = (x) => fcHas(morph(x), /:Q/);
  const msPp = (x) => morph(x).filter((m) => /:Q/.test(m));

  // "Elle s’est endormi" -> endormie ; "Les filles se sont amusé" -> amusées
  if (/^(est|sont|était|étaient|sera|seront)$/.test(L1) && /^(s’|se)$/.test(L2) && isPp(t) && !FC_PRONOMINAL_INVARIABLE.test(t.lower) &&
      msPp(t).every((m) => /:m:s|:e:s/.test(m)) && !(next && (/^(le|la|les|l’|un|une|des|du|mes|ses|leurs|compte|\p{L}+er|\p{L}+ir|\p{L}+re)$/u.test(R1) && !/^(hier|tard|tôt)$/.test(R1)))) {
    let agree = null;
    if (/^(elle|elles|ils)$/.test(L3)) agree = { gender: L3 === "ils" ? "m" : "f", number: L3 === "elle" ? "s" : "p" };
    // ("Le chat de ma voisine s’est sauvé": "voisine" is a complement, not the subject.)
    else if (prev3 && prev4 && /^(la|les|une|des|ma|mes|ta|tes|sa|ses|nos|vos|leurs|ces|cette|mon|ton|son|notre|votre|leur|le|un|ce)$/.test(prev4.lower) &&
        !/^(de|d’|du|des|à|au|aux|pour|avec|sans|chez|sur)$/.test(tokens[i - 5]?.lower ?? "")) {
      agree = fcNearestNoun(tokens, i - 2, morph, null);
    }
    // ("Le comité des fêtes s’est réuni": the noun found must have the number of the verb.)
    if (agree && (agree.gender === "f" || agree.number === "p") && agree.number === (/^(sont|étaient|seront)$/.test(L1) ? "p" : "s")) {
      const fixed = fcAgreeParticiple(spellChecker, t.text, agree.gender, agree.number);
      if (fixed) add(t, fixed, `Accord du participe avec le sujet : « ${fixed} ».`, true);
    }
  }
  // "Les clés, je les ai posé" -> posées ; "Les tartes que ma grand-mère a préparé" -> préparées
  if (/^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aurai|aura)$/.test(L1) && isPp(t) && msPp(t).every((m) => /:m:s|:e:s/.test(m)) &&
      !(next && fcHas(morph(next), /:Y/)) && !/^(été|eu|fait|dû|pu|voulu|su|laissé)$/.test(t.lower)) {
    let agree = null;
    if (/^(les|la|l’)$/.test(L2)) {
      // Only a noun set apart before ("Les clés, je les ai…"): the pronoun surely stands for it.
      // The sentence must open on it ("Ça passe plus à la télé, on l’a oublié": not "la télé").
      const comma = tokens.slice(Math.max(s, i - 8), i - 2).findIndex((x) => x.text === ",");
      const head = tokens[s]?.lower ?? "";
      if (comma >= 0 && Math.max(s, i - 8) + comma - s <= 5 &&
          /^(les|la|le|l’|ces|cette|cet|ce|mes|tes|ses|nos|vos|leurs|ma|ta|sa|mon|ton|son|notre|votre|leur)$/.test(head)) {
        agree = fcNearestNoun(tokens, Math.max(s, i - 8) + comma, morph, L2 === "les" ? "p" : "s");
      }
    } else {
      const q = tokens.slice(Math.max(s, i - 6), i).map((x) => (x.lower === "qu’" ? "que" : x.lower)).lastIndexOf("que");
      const qi = q >= 0 ? Math.max(s, i - 6) + q : -1;
      const before = tokens[qi - 1];
      // "Les tartes que ma grand-mère a…": a determiner + noun right before "que", only a subject between.
      if (qi > 1 && before && fcHas(morph(before), /:N/) && !fcHas(morph(before), /:V/) && /^(les|la|le|l’|des|ces|mes|tes|ses|nos|vos|leurs|cette|ma|ta|sa|une|un|mon|ton|son)$/.test(tokens[qi - 2].lower) &&
          !tokens.slice(qi + 1, i - 1).some((x) => /^[,;:]$/.test(x.text) || fcHas(morph(x), /:V/) && !/^(nous|vous)$/.test(x.lower)) &&
          // ("que le roi a accepté les changements": the object follows, "que" is a conjunction.)
          !/^(les|le|la|l’|un|une|des|du|ses|son|sa|leur|leurs|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|notre|votre|nos|vos)$/.test(R1)) {
        agree = fcNearestNoun(tokens, qi, morph, null);
        if (fcEarlierNounAgrees(spellChecker, paragraph.slice(0, tokens[qi].start), t.text)) agree = null;
      }
    }
    if (agree && (agree.gender === "f" || agree.number === "p")) {
      const fixed = fcAgreeParticiple(spellChecker, t.text, agree.gender, agree.number);
      if (fixed) add(t, fixed, `Le complément est placé avant « avoir » : le participe s’accorde, « ${fixed} ».`, true);
    }
  }
  // "Demain, je te le dirais" -> dirai ; "Quand tu seras grand, tu comprendrais" -> comprendras
  if (/rais$/.test(t.lower) && fcHas(morph(t), /:K:[12]s/) && !/^(aimerais|voudrais|pourrais|devrais|souhaiterais|préférerais|saurais|serais|aurais)$/.test(t.lower) ||
      /^(serais|aurais)$/.test(t.lower) && fcHas(morph(t), /:K:1s/)) {
    const words = sentence.map((x) => x.lower).join(" ");
    const subj = tokens.slice(Math.max(s, i - 4), i).find((x) => /^(je|j’|tu)$/.test(x.lower));
    const future = /\b(demain|bientôt|promis|sans faute|la semaine prochaine|le mois prochain|tout à l’heure|ce soir|dans une heure|dans deux jours)\b/.test(words) ||
      /\b(quand|lorsque|dès que|une fois que)\b/.test(words) && sentence.some((x) => x !== t && fcHas(morph(x), /:If/));
    if (subj && future && !/\b(si|s’il|s’ils|sinon|à ta place|à votre place|j’aimerais|volontiers)\b/.test(words) &&
        !/^(heureux|heureuse|ravi|ravie|content|contente|curieux|curieuse|prêt|prête)$/.test(R1)) {
      add(t, t.text.replace(/s$/, ""), "Une action certaine dans le futur : le futur, pas le conditionnel.", true);
    }
  }
  // "Appeles-moi" -> Appelle-moi ("Manges-en", "penses-y" keep their -s before "en" and "y")
  const imp = t.text.match(/^(\p{L}+)es-(moi|toi|nous|le|la|les|lui|leur)$/u);
  if (imp && fcHas(fcMorph(spellChecker, imp[1] + "es"), /:V1.*:Ip.*:2s/)) {
    const lemma = fcMorph(spellChecker, imp[1] + "es").map((m) => m.match(/^>([^/]+)/)?.[1]).find(Boolean);
    let form = null;
    try {
      form = lemma && conj.getConj(lemma, ":E", ":2s");
    } catch {
      form = null;
    }
    if (form) add(t, `${form}-${imp[2]}`, "Impératif des verbes en -er : pas de « s » (« appelle-moi »).", true);
  }
  // "Je vais lui demandé" -> demander
  if (/é$/.test(t.lower) && /^(lui|leur|le|la|les|me|te|nous|vous|y|en|l’|m’|t’|s’|se)$/.test(L1) &&
      /^(vais|vas|va|allons|allez|vont|aller|allait|allais|veux|veut|voulons|voulez|veulent|peux|peut|pouvons|pouvez|peuvent|dois|doit|devons|devez|doivent|faut|faudrait|pourrais|voudrais|devrais|pourrait|devrait)$/.test(L2) &&
      fcHas(morph(t), /:V1/)) {
    add(t, `${t.text.slice(0, -1)}er`, "Après « aller », « pouvoir », « devoir »… : l’infinitif.", true);
  }
  // "Regarde ses nuages" -> ces ; "Chacun range ces affaires" -> ses
  // (An imperative only: "Je vois ses amis" are his friends.)
  if (t.lower === "ses" && /^(regarde|regardez|regardons|vois|voyez|écoute|écoutez|sens|sentez|admire|admirez|vise|visez)$/.test(L1) &&
      !/^(je|j’|tu|il|elle|on|nous|vous|ils|elles|qui|ne|n’|me|m’|te|t’|le|la|les|lui|leur|y|en)$/.test(L2)) add(t, "ces", "Pour montrer : « ces » (ces nuages-là).", true);
  if (t.lower === "ces" && L2 === "chacun" && fcHas(morph(prev), /:V/)) add(t, "ses", "Ce qui lui appartient : « ses ».", true);
  // "Il s’est que tu as raison" -> sait
  if (t.lower === "s’" && R1 === "est" && /^(que|qu’|comment|pourquoi|où|si)$/.test(R2) && /^(il|elle|on|chacun|personne|qui)$/.test(L1)) {
    add(span(t, next), "sait", "Le verbe « savoir » : « il sait ».", true);
  }
  // "aucun davantage" -> avantage
  if (t.lower === "davantage" && /^(aucun|un|cet|l’|des|les|ses|gros|grand|petit|seul|véritable|énorme|net|léger|dernier|premier|cet|quel|son|leur|mon|ton|notre|votre)$/.test(L1)) {
    add(t, "avantage", "Le nom est « avantage » ; « davantage » veut dire « plus ».", true);
  }
  // "Cette été" -> Cet ; "cet voiture" -> cette
  if (/^(cette|cet)$/.test(t.lower) && next && /^\p{Ll}/u.test(next.text)) {
    const nouns = morph(next).filter((m) => /:N/.test(m));
    const masc = nouns.length && nouns.every((m) => /:m/.test(m)) && !fcHas(morph(next), /:A.*:[fe]/);
    const fem = nouns.length && nouns.every((m) => /:f/.test(m));
    if (t.lower === "cette" && masc && /^[aeiouyéèêâîôûœh]/.test(R1)) add(t, "cet", "Devant un nom masculin : « cet » (cet été).", true);
    if (t.lower === "cet" && fem) add(t, "cette", "Devant un nom féminin : « cette ».", true);
  }
  // "La musée" -> Le ; "le voiture" -> la ("une idée à la con", "à la papa": set phrases, "à la manière")
  if (/^(le|la|un|une)$/.test(t.lower) && next && /^\p{Ll}+$/u.test(next.text) && !(prev && /^(je|tu|il|elle|on|nous|vous|ils|elles|ne|n’)$/.test(L1)) &&
      !(t.lower === "la" && L1 === "à" && /^(con|papa)$/.test(R1))) {
    const all = morph(next);
    const nouns = all.filter((m) => /:N/.test(m));
    // A singular noun only: "le maisons" is a number mistake ("les"), not a gender one.
    if (nouns.length && nouns.length === all.length && !nouns.some((m) => /:p/.test(m))) {
      const masc = nouns.every((m) => /:m/.test(m)) && !nouns.some((m) => /:[fe]/.test(m));
      const fem = nouns.every((m) => /:f/.test(m)) && !nouns.some((m) => /:[me]/.test(m));
      const fix = { la: masc ? "le" : null, une: masc ? "un" : null, le: fem ? "la" : null, un: fem ? "une" : null }[t.lower];
      if (fix && !(fix === "le" && /^[aeiouyéèêâîôûœh]/.test(R1)) && !(fix === "la" && /^[aeiouyéèêâîôûœ]/.test(R1)) && !(next2 && fcHas(morph(next2), /:N/) && /^(de|d’)$/.test(R2) === false && false)) {
        add(t, fix, `« ${next.text} » est ${masc ? "masculin" : "féminin"} : « ${fix} ».`, true);
      }
    }
  }
  // Countries: "à France" -> en ; "à Japon" -> au ; "au Italie" -> en
  if (next && /^(à|a|au|aux|en)$/.test(t.lower) && (FC_COUNTRIES_FEM.test(next.text) || FC_COUNTRIES_MASC.test(next.text) || FC_COUNTRIES_MASC_VOWEL.test(next.text) || FC_COUNTRIES_PLURAL.test(next.text)) &&
      (t.lower !== "a" || FC_MOVE_VERBS.test(L1)) && !/^(la|le|les|l’)$/.test(L1)) {
    const want = FC_COUNTRIES_PLURAL.test(next.text) ? "aux" : FC_COUNTRIES_MASC.test(next.text) ? "au" : "en";
    const afterDe = /^(de|du|des|d’)$/.test(L1);
    if (want !== t.lower && !afterDe && !(t.lower === "en" && want === "au" && false)) add(t, want, `Devant « ${next.text} » : « ${want} ${next.text} ».`, true);
  }
  // "parti a Lyon" -> à
  if (t.lower === "a" && next && /^\p{Lu}\p{Ll}/u.test(next.text) && FC_MOVE_VERBS.test(L1) && !/^(il|elle|on)$/.test(L1)) add(t, "à", "Un lieu : « à » (avec accent).", true);
  // "la où" -> là où
  if (t.lower === "la" && R1 === "où") add(t, "là", "« Là où » prend un accent.", true);
  // "sens doute" -> sans ; "pas de sans" -> sens
  if (t.lower === "sens" && /^(doute|cesse|problème|faute|souci|hésiter|hésitation|arrêt|attendre|compter|parler|rien|aucun|aucune|moi|toi|lui|elle|eux|nous|vous)$/.test(R1) && !/^(le|les|un|du|de|bon|ce|son|mon|ton|en|tous)$/.test(L1)) {
    add(t, "sans", "La préposition : « sans ».", true);
  }
  if (t.lower === "sans" && /^(de|du|le|bon|ce|aucun)$/.test(L1) && endOfClause) add(t, "sens", "Le nom : « sens » (signification).", true);
  // "nuit, est je suis" -> et
  if (t.lower === "est" && /^(je|j’|tu|nous|vous)$/.test(R1) && !/^(c’|qu’|n’|ce|où|comment|que|il|elle|on|quel|quelle|qui|s’|m’|t’)$/.test(L1) && !/-/.test(t.text)) {
    add(t, "et", "Pour relier : « et ».", true);
  }
  // "prés de mon travail" -> près
  if (t.lower === "prés" && /^(de|du|des|d’)$/.test(R1) && !/^(les|des|ces|nos|vos|aux|beaux|verts|grands|petits|mes|ses|leurs)$/.test(L1)) add(t, "près", "« Près de » (proche) prend un accent grave.", true);
  // "pieds nu" -> pieds nus ; "nus-pieds" -> nu-pieds
  if (t.lower === "nu" && L1 === "pieds") add(t, "nus", "Après le nom, « nu » s’accorde : « pieds nus ».", true);
  if (t.lower === "nus-pieds" || t.lower === "nues-pieds") add(t, "nu-pieds", "Avant le nom, « nu » reste invariable : « nu-pieds ».", true);
  // "Elle ma dit" -> m’a
  if (t.lower === "ma" && next && (/^(dit|fait|donné|appelé|envoyé|demandé|écrit|répondu|parlé|montré|offert|prêté|expliqué|raconté|promis|proposé|conseillé|appris|laissé|aidé|invité|attendu|vu|eu|pris|mis|rendu|dit)$/.test(R1)) &&
      /^(il|elle|on|qui|ça|cela|tu|personne)$/.test(L1)) {
    add(t, apo("m’a"), "« M’a » (me + a) : « elle m’a dit ».", true);
  }
  // "Je suis 20 ans" -> J’ai
  if (t.lower === "je" && R1 === "suis" && next2 && /^(\d+|un|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante)$/.test(R2) && tokens[i + 3]?.lower === "ans") {
    add(span(t, next), apo(/^J/.test(t.text) ? "J’ai" : "j’ai"), "L’âge se dit avec « avoir » : « j’ai 20 ans ».", true, true);
  }
  // "de les enfants" -> des ; "à le marché" -> au ; "de un pull" -> d’un
  if (/^(de|à)$/.test(t.lower) && /^(le|les|un|une)$/.test(R1) && next2 && fcHas(morph(next2), /:N/) && !fcHas(morph(next2), /:V/) && !/^[aeiouyéèêâîôûœh]/.test(R2) || /^(de|à)$/.test(t.lower) && /^(un|une)$/.test(R1) && next2 && fcHas(morph(next2), /:N/)) {
    const fix = { "de le": "du", "de les": "des", "à le": "au", "à les": "aux", "de un": apo("d’un"), "de une": apo("d’une") }[`${t.lower} ${R1}`];
    // ("sous le nom de Le Confiturier": a title, not an article to contract;
    // "qui à le numéro": the verb « a », handled below.)
    if (fix && !(fix.startsWith("d’") && /^(\d|à)/.test(R2)) && !(t.lower === "à" && /^(qui|il|elle|on|ça|personne|quelqu’un)$/.test(L1)) && !(/^\p{Lu}/u.test(next.text) && /^\p{Lu}/u.test(next2.text) && t.text === t.lower)) add(span(t, next), fix, `« ${t.lower} ${R1} » se contracte : « ${fix} ».`, true);
  }
  // "avec tu" -> toi
  if (t.lower === "tu" && /^(avec|pour|chez|sans|comme|que|et|de|contre|derrière|devant|après|avant)$/.test(L1) && endOfClause && L1 !== "que") add(t, "toi", "Après une préposition : « toi ».", true);
  // "Ma sœur à deux enfants" -> a
  if (t.lower === "à" && prev && prev2 && /^(ma|mon|ta|ton|sa|son|notre|votre|leur)$/.test(L2) && fcHas(morph(prev), /:N/) && (!prev3 || /^[.!?,;:]$/.test(prev3.text)) &&
      // ("Ma fille à de la fièvre", "mon fils à du mal" -> a: a partitive, after a person; "ma
      // réponse à de la critique" is a noun and its complement.)
      (/^(deux|trois|quatre|cinq|six|un|une|des|beaucoup|\d+|plusieurs|besoin|faim|soif|peur|raison|tort|mal|toujours|déjà|jamais|encore|perdu|fini|mangé|dit|fait|eu|été)$/.test(R1) ||
       /^(du|de)$/.test(R1) && (R1 === "du" || /^(la|l’)$/.test(R2)) && (FC_FAMILY.test(L1) || /^(chat|chien|bébé|enfant|petit|petite)$/.test(L1)))) {
    add(t, "a", "Le verbe « avoir » : « a » sans accent.", true);
  }
  // ", mes un peu loin" -> mais
  if (t.lower === "mes" && /^[,]$/.test(prev?.text ?? "") && /^(un|il|je|on|ce|c’|pas|elle|nous|vous|ça|j’|tu|ils|elles|le|la|les|trop|plutôt|bon|bien|non|si|quand|comme)$/.test(R1)) {
    add(t, "mais", "Pour opposer : « mais ».", true);
  }
  // "Je je", "la la piscine" -> one word
  if (prev && t.lower === L1 && !(/^\p{Lu}/u.test(t.text) && /^\p{Ll}/u.test(prev.text)) && /^(je|tu|il|elle|on|le|la|les|un|une|des|de|du|à|et|en|pour|dans|sur|avec|mon|ma|mes|ton|ta|ce|cette|qui|que|pas|ne|au|aux|est|a)$/.test(t.lower) &&
      paragraph.slice(prev.end, t.start) === " " && !(tokens[i + 1]?.lower === t.lower)) {
    add(span(prev, t), prev.text, "Mot répété.", true, true);
  }
  // "ce Matin", "du Fromage" -> lowercase
  if (/^\p{Lu}\p{Ll}+$/u.test(t.text) && FC_COMMON_NOUNS_CAPPED.test(t.lower) && prev && /^\p{Ll}/u.test(prev.text) &&
      /^(ce|du|de|le|la|les|au|aux|un|une|des|mon|ma|mes|ton|ta|son|sa|ses|à|en|cette|chez|notre|votre)$/.test(L1) && !(next && /^\p{Lu}/u.test(next.text)) &&
      // "la Maison de Victor Hugo", "le Parc des Princes": a name.
      !/^(de|du|des|d’)$/.test(R1) && !/^(de|du|des|d’)$/.test(R2) &&
      !(prev2 && /^\p{Lu}/u.test(prev2.text) && !/^[.!?]$/.test(tokens[i - 3]?.text ?? ".")) && !/[«"“]\s*$/.test(paragraph.slice(0, t.start))) {
    add(t, t.lower, "Nom commun : pas de majuscule.", true, true);
  }
}

// ---------- Round 4: homophones in new contexts, compound subjects, spoken French ----------

const FC_NATIONALITIES = /^(français|française|françaises|anglais|anglaise|anglaises|italien|italienne|italiens|italiennes|espagnol|espagnole|espagnols|espagnoles|allemand|allemande|allemands|allemandes|belge|belges|suisse|suisses|américain|américaine|américains|américaines|canadien|canadienne|canadiens|canadiennes|japonais|japonaise|chinois|chinoise|portugais|portugaise|marocain|marocaine|algérien|algérienne|tunisien|tunisienne|grec|grecque|russe|russes|polonais|polonaise|turc|turque|brésilien|brésilienne|mexicain|mexicaine|irlandais|irlandaise|écossais|écossaise|néerlandais|néerlandaise|suédois|suédoise|norvégien|norvégienne|danois|danoise|vietnamien|vietnamienne|coréen|coréenne|indien|indienne|libanais|libanaise|sénégalais|sénégalaise|ivoirien|ivoirienne|camerounais|camerounaise|québécois|québécoise)$/;
const FC_FAMILY = /^(frère|sœur|soeur|père|mère|cousin|cousine|copain|copine|ami|amie|voisin|voisine|oncle|tante|fils|fille|mari|femme|grand-mère|grand-père|patron|patronne|collègue|chef|parents|grands-parents|enfants)$/;
const FC_SHOPS_FEM = /^(boulangerie|pharmacie|poste|banque|gare|mairie|piscine|plage|bibliothèque|boucherie|librairie|laverie|pâtisserie|fromagerie|poissonnerie|épicerie|station|salle|médiathèque|crèche|cantine|préfecture)$/;
const FC_SHOPS_MASC = /^(supermarché|marché|cinéma|garage|restaurant|bureau|stade|parc|musée|théâtre|lycée|collège|travail|centre|magasin|kiosque|pressing|tabac|bar|café)$/;
const FC_ADVERBS_BETWEEN = /^(très|bien|mal|vite|déjà|beaucoup|tous|toutes|toujours|encore|vraiment|rapidement|enfin|finalement|aussi|plutôt|assez|trop|si|peu|souvent|longtemps)$/;

function fcRoundFourRules(tokens, i, { add, morph, apo, paragraph, spellChecker }) {
  const t = tokens[i];
  const prev = tokens[i - 1], prev2 = tokens[i - 2], prev3 = tokens[i - 3], prev4 = tokens[i - 4];
  const next = tokens[i + 1], next2 = tokens[i + 2];
  const L1 = prev?.lower ?? "", L2 = prev2?.lower ?? "", L3 = prev3?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const span = (a, b) => ({ start: a.start, end: b.end, text: paragraph.slice(a.start, b.end) });
  const isBoundary = (x) => !x || /^[.!?;:,()«»"“”—–-]$/.test(x.text);
  const isPpOnly = (x) => !!x && fcHas(morph(x), /:Q/) && !fcHas(morph(x), /:N/);
  const nounOnly = (x) => !!x && morph(x).length > 0 && morph(x).every((m) => /:N/.test(m));
  let s = i;
  while (s > 0 && s > i - 40 && !/^[.!?]$/.test(tokens[s - 1].text)) s--;
  // The sentence around the word, bounded: a huge unpunctuated text must not cost n² per word.
  let e = i;
  while (e < tokens.length - 1 && e < i + 30 && !/^[.!?]$/.test(tokens[e + 1].text)) e++;
  const sentence = tokens.slice(s, e + 1);
  const words = sentence.map((x) => x.lower).join(" ");

  // "Mon voisin ce plaint" -> se (a conjugated verb, not a noun, after "ce")
  // ("Le chat de ma voisine ce cache toujours": a noun-verb, then an adverb, after a noun.)
  if (t.lower === "ce" && next && (fcHas(morph(next), /:V[^/]*:(Ip|Iq|If|K|Sp):3[sp]/) && !fcHas(morph(next), /:N|:A|:D/) ||
       prev && fcHas(morph(prev), /:N/) && prev2 && fcHas(morph(prev2), /:D/) && fcHas(morph(next), /:V\d_[^:/]*q[^/]*:Ip[^/]*:3s/) && !fcHas(morph(next), /:A|:D/) &&
       /^(toujours|souvent|jamais|parfois|encore|régulièrement|sous|derrière|chez|dès|tout|vite|bien|mal)$/.test(R2)) &&
      !/^(sont|est|fut|furent|sera|seront|serait|seraient|était|étaient|doit|doivent|devait|devrait|peut|peuvent|pouvait|pourrait|semble|semblait|sembla)$/.test(R1) &&
      !/^(de|à|par|pour|sur|dans|avec|sans|que|qu’|quoique)$/.test(L1)) {
    add(t, "se", "Devant un verbe pronominal : « se » (il se plaint).", true);
  }
  // "Le rendez-vous ces bien passé" -> s’est
  if (t.lower === "ces" && next && (isPpOnly(next) || FC_ADVERBS_BETWEEN.test(R1) && isPpOnly(next2))) {
    add(t, apo("s’est"), "« S’est » (se + est) : « il s’est bien passé ».", true);
  }
  // "Les voisins on refait" -> ont (a plural noun is the subject)
  // ("Les voisins du dessus on refait": a complement may follow the noun.)
  const pluralHead = (k) => tokens[k] && /^(les|des|mes|tes|ses|nos|vos|leurs|ces|plusieurs)$/.test(tokens[k - 1]?.lower ?? "") && fcHas(morph(tokens[k]), /:N[^/]*:[pi]/);
  if (t.lower === "on" && prev && prev2 && (pluralHead(i - 1) || /^(du|de|d’|des)$/.test(L2) && fcHas(morph(prev), /:N/) && pluralHead(i - 3)) &&
      next &&(isPpOnly(next) || fcHas(morph(next), /:Q/) && fcHas(morph(next), /:V/))) {
    add(t, "ont", "Le verbe « avoir » au pluriel : « ils ont ».", true);
  }
  // "elle sans est bien sortie" -> s’en
  if (t.lower === "sans" && /^(est|sont|était|étaient|sera|va|vont|allait|fiche|fichent|fout|foutent|souvient|souviennent|sort|sortent|occupe|occupent|charge|chargent|aperçoit|rend|rendent|moque|moquent|sert|servent|veut|veulent)$/.test(R1) &&
      /^(il|elle|on|ils|elles|qui|ça|cela|je|tu|nous|vous|ne)$/.test(L1)) {
    add(t, apo("s’en"), "« S’en » (se + en) : « elle s’en est sortie ».", true);
  }
  // "J’ai rangé mais affaires" -> mes
  if (t.lower === "mais" && prev && next && fcHas(morph(prev), /:V|:Q/) && !fcHas(morph(prev), /:N/) && nounOnly(next) && fcHas(morph(next), /:p/)) {
    add(t, "mes", "Le possessif : « mes » (mes affaires).", true);
  }
  // "Mon chef ma demandé" -> m’a ("ma posé un lapin": any masculine participle that is not a noun)
  if (t.lower === "ma" && (/^(dit|fait|donné|appelé|envoyé|demandé|écrit|répondu|parlé|montré|offert|prêté|expliqué|raconté|promis|proposé|conseillé|appris|laissé|aidé|invité|attendu|vu|eu|pris|mis|rendu|confié|annoncé|prévenu|félicité|remercié|rappelé|averti|oublié|reconnu|déçu|surpris)$/.test(R1) ||
      next && /^\p{Ll}+é$/u.test(next.text) && fcHas(morph(next), /:Q:A:m:s/) && !fcHas(morph(next), /:N/)) &&
      !/^(de|à|par|pour|sur|dans|avec|sans|en)$/.test(L1)) {
    // "Tu ma manqué" -> m’as
    if (L1 === "tu") add(t, apo("m’as"), "« M’as » (me + as) : « tu m’as manqué ».", true);
    else add(t, apo("m’a"), "« M’a » (me + a) : « il m’a demandé ».", true);
  }
  // "je ne sais pas quand penser" -> qu’en
  if (t.lower === "quand" && /^(penser|dire|faire|conclure)$/.test(R1)) add(t, apo("qu’en"), "« Qu’en » (que + en) : « qu’en penser ».", true);
  // "Je crois que Paul la pris" -> l’a
  if (t.lower === "la" && next && isPpOnly(next) && !fcHas(morph(next), /:A/) && prev &&
      (/^(il|elle|on|qui|ça|cela)$/.test(L1) || /^\p{Lu}/u.test(prev.text) && !isBoundary(prev2) && !/^(la|le|les|l’)$/.test(L2))) {
    add(t, apo("l’a"), "« L’a » (le + a) : « il l’a pris ».", true);
  }
  // "Le directeur et son adjoint viendra" -> viendront (two subjects)
  if (fcHas(morph(t), /:V[^/]*:(Ip|If|Iq|K):3s/) && !fcHas(morph(t), /:N/) && prev && prev2 && prev3 && prev4 && tokens[i - 5] &&
      fcHas(morph(prev), /:N[^/]*:s/) && /^(le|la|l’|son|sa|mon|ma|ton|ta|notre|votre|leur|un|une)$/.test(L2) && L3 === "et" &&
      fcHas(morph(prev4), /:N[^/]*:s/) && /^(le|la|l’|son|sa|mon|ma|ton|ta|notre|votre|leur|un|une)$/.test(tokens[i - 5].lower) && isBoundary(tokens[i - 6])) {
    const plural = fcConjugateAs(spellChecker, t.text, "3p");
    if (plural) add(t, plural.split("|")[0], "Deux sujets reliés par « et » : le verbe au pluriel.", true);
  }
  // "Chacun des participants recevront" -> recevra
  if (fcHas(morph(t), /:V[^/]*:(Ip|If|Iq|K):3p/) && !fcHas(morph(t), /:N/)) {
    const c = tokens.slice(Math.max(s, i - 6), i).findIndex((x) => /^(chacun|chacune)$/.test(x.lower));
    const between = c >= 0 ? tokens.slice(Math.max(s, i - 6) + c + 1, i) : [];
    if (c >= 0 && /^(des|de|d’entre)$/.test(between[0]?.lower ?? "") && !between.some((x) => fcHas(morph(x), /:V[^/]*:(Ip|If|Iq|K)/) && !fcHas(morph(x), /:N/))) {
      const single = fcConjugateAs(spellChecker, t.text, "3s");
      if (single) add(t, single.split("|")[0], "« Chacun » est singulier : le verbe aussi.", true);
    }
  }
  // "Ma grand-mère et ma tante sont venu" -> venues (two feminine subjects)
  if (/^(sont|étaient|seront|furent)$/.test(L1) && isPpOnly(t) && morph(t).filter((m) => /:Q/.test(m)).every((m) => /:m:s|:e:s/.test(m))) {
    const subject = tokens.slice(s, i - 1);
    const et = subject.findIndex((x) => x.lower === "et");
    const nouns = subject.filter((x) => nounOnly(x) || fcHas(morph(x), /:N/) && /-/.test(x.text));
    if (et > 0 && nouns.length === 2 && subject.length <= 7) {
      const fem = nouns.every((x) => morph(x).filter((m) => /:N/.test(m)).every((m) => /:f/.test(m)));
      const fixed = fcAgreeParticiple(spellChecker, t.text, fem ? "f" : "m", "p");
      if (fixed) add(t, fixed, `Deux sujets reliés par « et » : « ${fixed} ».`, true);
    }
  }
  // "Les vacances se sont très bien passé", "Les deux équipes se sont neutralisé"
  if (isPpOnly(t) && morph(t).filter((m) => /:Q/.test(m)).every((m) => /:m:s|:e:s/.test(m)) && !FC_PRONOMINAL_INVARIABLE.test(t.lower) &&
      !(next && /^(le|la|les|l’|un|une|des|du|compte)$/.test(R1))) {
    let k = i - 1;
    while (k > s && FC_ADVERBS_BETWEEN.test(tokens[k].lower)) k--;
    if (k < i - 1 && /^(est|sont|était|étaient)$/.test(tokens[k].lower) && /^(s’|se)$/.test(tokens[k - 1]?.lower ?? "")) {
      const subj = tokens[k - 2];
      let agree = null;
      if (/^(elle|elles|ils)$/.test(subj?.lower ?? "")) agree = { gender: subj.lower === "ils" ? "m" : "f", number: subj.lower === "elle" ? "s" : "p" };
      else if (subj && fcHas(morph(subj), /:N/)) agree = fcNearestNoun(tokens, k - 1, morph, null);
      if (agree && (agree.gender === "f" || agree.number === "p")) {
        const fixed = fcAgreeParticiple(spellChecker, t.text, agree.gender, agree.number);
        if (fixed) add(t, fixed, `Accord du participe avec le sujet : « ${fixed} ».`, true);
      }
    }
  }
  // "Quand j’étais petit, je courrais partout" -> courais (a past habit, not a condition)
  if (/^(courrais|courrait|courraient|mourrais|mourrait)$/.test(t.lower) &&
      /\b(quand j’étais|quand il était|quand elle était|quand on était|autrefois|avant|tous les|chaque|d’habitude|à l’époque)\b/.test(words) && !/\b(si|s’il)\b/.test(words)) {
    add(t, t.text.replace("rr", "r"), "Une habitude passée : l’imparfait (« je courais »).", true);
  }
  // "dès que j’ai finis la vidéo" -> fini (the object comes after: no agreement)
  if (/^(ai|as|a|avons|avez|ont|avais|avait)$/.test(L1) && /[is]s$/.test(t.lower) && fcHas(morph(t), /:Q[^/]*:m:p/) &&
      next && /^(la|le|les|l’|un|une|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|leur|leurs|ce|cette|ces|du|des)$/.test(R1)) {
    add(t, t.text.slice(0, -1), "Le complément vient après « avoir » : le participe ne s’accorde pas.", true);
  }
  // "Il a résout le problème" -> résolu (a conjugated verb after "avoir")
  if (/^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aura|aurait)$/.test(L1) && prev2 && /^(j’|je|tu|il|elle|on|nous|vous|ils|elles|qui)$/.test(L2) &&
      fcHas(morph(t), /:V[^/]*:Ip/) && !fcHas(morph(t), /:Q|:N|:A|:Y/) && typeof suggVerbPpas === "function") {
    const pp = String(suggVerbPpas(t.lower) || "").split("|")[0];
    if (pp && pp !== t.lower) add(t, pp, "Après « avoir », le participe passé.", true);
  }
  // "Prend ton parapluie" -> Prends (the imperative of these verbs ends in -s)
  // (At the very start of a sentence only: "Charles Hugo, apprend la technique" has a subject.)
  if ((!prev || /^[.!?]$/.test(prev.text)) && /^\p{Lu}/u.test(t.text) && /[dt]$/.test(t.lower) && fcHas(morph(t), /:V3[^/]*:Ip[^/]*:3s/) && !fcHas(morph(t), /:N|:A/) &&
      /^(ton|ta|tes|le|la|les|un|une|ça|ce|cette|ces|du|de|des|soin|garde|vite|moi|tout)$/.test(R1) && /[.!]\s*$/.test(paragraph)) {
    add(t, `${t.text}s`, "Impératif : « prends », « mets », « attends » prennent un -s.", true);
  }
  // "Mon voisin est Italien" -> italien (an adjective after "être")
  if (/^\p{Lu}\p{Ll}+$/u.test(t.text) && FC_NATIONALITIES.test(t.lower) && /^(est|suis|es|sont|sommes|êtes|était|étais|devenu|devenue|né|née)$/.test(L1)) {
    add(t, t.lower, "Adjectif de nationalité : pas de majuscule (« il est italien »).", true, true);
  }
  // "Je lai croisé" -> l’ai
  if (t.lower === "lai" && /^(je|j’|tu|il|elle|on)$/.test(L1)) add(t, apo("l’ai"), "« L’ai » (le + ai) : « je l’ai vu ».", true);
  // "la voiture à mon frère" -> de (possession)
  if (t.lower === "à" && prev && prev2 && /^(le|la|les|l’|un|une)$/.test(L2) && nounOnly(prev) && /^(mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|leur|nos|vos|leurs)$/.test(R1) && FC_FAMILY.test(R2)) {
    add(t, "de", "La possession : « la voiture de mon frère ».", true);
  }
  // "à cause qu’il pleuvait" -> parce qu’il
  if (t.lower === "à" && R1 === "cause" && /^(que|qu’)$/.test(R2)) add(span(t, next2), apo(R2 === "que" ? "parce que" : "parce qu’"), "« À cause de » + nom, mais « parce que » + verbe.", true);
  // "Je préfère le thé que le café" -> au café
  if (/^(que|qu’)$/.test(t.lower) && /^(le|la|les|l’)$/.test(R1) && tokens.slice(Math.max(s, i - 5), i).some((x) => /^préf[eéè]r/.test(x.lower)) && !tokens.slice(Math.max(s, i - 5), i).some((x) => /^(plutôt|mieux|plus)$/.test(x.lower))) {
    const fix = { le: "au", la: "à la", les: "aux", "l’": apo("à l’") }[R1];
    add(span(t, next), fix, "On préfère une chose « à » une autre.", true);
  }
  // "en face la mairie" -> en face de la mairie
  if (t.lower === "face" && L1 === "en" && /^(la|le|les|l’|mon|ma|mes|ton|ta|son|sa|chez)$/.test(R1)) add(span(prev, t), "en face de", "« En face de ».", true);
  // "Je suis été au cinéma" -> J’ai été
  if (t.lower === "je" && R1 === "suis" && R2 === "été" && !(tokens[i + 3] && fcHas(morph(tokens[i + 3]), /:Q/))) {
    add(span(t, next), apo(/^J/.test(t.text) ? "J’ai" : "j’ai"), "Avec « été », l’auxiliaire « avoir » : « j’ai été ».", true, true);
  }
  // "mal dans la tête" -> mal à la tête
  if (t.lower === "dans" && L1 === "mal" && /^(la|le)$/.test(R1) && /^(tête|gorge|dos|ventre|cou|bras|jambe|pied|pieds|genou|dent|dents|oreille|oreilles|cœur|coeur|poignet|épaule|cheville)$/.test(R2)) {
    add(span(t, next), R1 === "la" ? "à la" : "au", "On a mal « à » une partie du corps.", true);
  }
  // "le document que j’ai besoin" -> dont
  // (A noun, or a word right after a determiner: "le livre" even if "livre" is also a verb.)
  if (/^(que|qu’)$/.test(t.lower) && prev && (nounOnly(prev) || fcHas(morph(prev), /:N/) && /^(le|la|l’|un|une|ce|cet|cette|mon|ma|ton|ta|son|sa|les|des|ces|mes|tes|ses|nos|vos|leurs)$/.test(L2)) && (() => {
    let k = i + 1;
    if (/^(j’|je|tu|il|elle|on|nous|vous|ils|elles)$/.test(tokens[k]?.lower ?? "")) k++;
    // ("le livre que je t’ai parlé": an object pronoun may come before the verb.)
    if (/^(t’|m’|te|me|lui|leur|vous|nous)$/.test(tokens[k]?.lower ?? "")) k++;
    if (!/^(ai|as|a|avons|avez|ont|avais|avait)$/.test(tokens[k]?.lower ?? "")) return false;
    const what = tokens[k + 1];
    return !!what && (/^(besoin|envie|peur|honte)$/.test(what.lower) || /^(parlé|discuté|rêvé)$/.test(what.lower) && (isBoundary(tokens[k + 2]) || /^(hier|avant|ce|tout|la|l’autre)$/.test(tokens[k + 2]?.lower ?? "")));
  })()) {
    add(t, "dont", "« Avoir besoin de », « parler de » : « dont ».", true);
  }
  // "le contrat de suite" -> tout de suite
  if (t.lower === "de" && R1 === "suite" && L1 !== "tout" && !/^(ainsi|fois|jours|heures|nuits|semaines|ans|années|mois|victoires|matchs|reprises|soirs|matins)$/.test(L1) && (isBoundary(next2) || !next2)) {
    add(span(t, next), "tout de suite", "« De suite » veut dire « à la suite » ; « immédiatement », c’est « tout de suite ».", true);
  }
  // "plus pire" -> pire ; "dedans le" -> dans le
  if (t.lower === "plus" && R1 === "pire") add(span(t, next), "pire", "« Pire » est déjà un comparatif.", true);
  if (t.lower === "dedans" && /^(le|la|les|l’|mon|ma|mes|ton|ta|son|sa|ses|un|une|ce|cette|notre|votre|leur)$/.test(R1)) add(t, "dans", "Devant un nom : « dans » (« dedans » s’emploie seul).", true);
  // "Je me demande qu’est-ce qu’il veut" -> ce qu’il
  if (/^(qu’est-ce|qu'est-ce)$/.test(t.lower) && /^(que|qu’|qui)$/.test(R1) &&
      tokens.slice(Math.max(s, i - 4), i).some((x) => /^(demande|demandes|demandais|demandait|sais|sait|savais|comprends|comprend|explique|expliquer|ignore|dis-moi|dites-moi|savoir|dire)$/.test(x.lower))) {
    add(span(t, next), apo(R1 === "qui" ? "ce qui" : R1 === "que" ? "ce que" : "ce qu’"), "Dans une question indirecte : « je me demande ce qu’il veut ».", true);
  }
  // "beaucoup des candidatures" -> beaucoup de
  if (t.lower === "des" && /^(beaucoup|peu|assez|trop|plein|énormément)$/.test(L1) && next && nounOnly(next) &&
      !tokens.slice(i + 2, i + 5).some((x) => /^(que|qu’|qui|de|d’|du|dont|des)$/.test(x.lower))) {
    add(t, "de", `Après « ${L1} » : « de » (${L1} de candidatures).`, true);
  }
  // "Je ne mange plus du gluten" -> de (a negation)
  if (/^(du|des)$/.test(t.lower) && /^(plus|pas|jamais)$/.test(L1) && prev2 && fcHas(morph(prev2), /:V/) && !fcHas(morph(prev2), /:V0e/) &&
      tokens.slice(Math.max(s, i - 4), i - 1).some((x) => /^(ne|n’)$/.test(x.lower)) && next && nounOnly(next) && !/^(tout)$/.test(R1)) {
    add(t, /^[aeiouyéèêâîôûœh]/.test(R1) ? apo("d’") : "de", "Après une négation : « de » (je ne mange plus de gluten).", true);
  }
  // ---------- Fifth blind round (2026-10-12) ----------
  // "J’habite tout prêt de la gare" -> près (near), not "prêt" (ready)
  if (/^prêts?$/.test(t.lower) && R1 === "de" && /^(tout|très|juste|assez|trop|si|plus|habite|habites|habitent|habitons|habitez|vit|vis|vivent|situé|située|situés|situées)$/.test(L1)) {
    add(t, "près", "« Près de » (à côté de) ; « prêt » veut dire « préparé ».", true);
  }
  // "long, voir carrément ennuyeux" -> voire (and even)
  if (t.lower === "voir" && L1 === "," && next && (fcHas(morph(next), /:A|:W/) && !fcHas(morph(next), /:[DNVR]|:Y/) ||
      /^(même|carrément|plus|moins|pire|jamais|impossible)$/.test(R1))) {
    add(t, "voire", "« Voire » (et même), pas le verbe « voir ».", true);
  }
  // "Il ne c’est pas quoi faire" -> sait (savoir), after il/elle/on + ne
  if (t.lower === "c’" && R1 === "est" && /^(ne|n’)$/.test(L1) && /^(il|elle|on)$/.test(L2) && next2 &&
      /^(pas|plus|jamais|rien)$/.test(R2) && /^(quoi|si|comment|où|pourquoi|quand|combien|lire|nager|conduire|cuisiner|écrire|compter|parler|faire)$/.test(tokens[i + 3]?.lower ?? "")) {
    add(span(t, next), "sait", "« Il ne sait pas » : le verbe savoir.", true);
  }
  // "Ça n’a rien avoir avec toi" -> rien à voir
  if (t.lower === "avoir" && L1 === "rien" && R1 === "avec") add(t, "à voir", "« Rien à voir avec » (rien de commun).", true);
  // "on boit un vert" -> verre
  if (t.lower === "vert" && L1 === "un" && /^(boit|bois|boire|buvons|buvez|boivent|bu|prendre|prend|prends|prenons|prenez|offre|offrir|paie|paye|payer|petit|dernier|bon)$/.test(L2)) {
    add(t, "verre", "« Un verre » (une boisson), pas la couleur « vert ».", true);
  }
  // "le dossier envoyer hier" -> envoyé (a participle after its noun, then when or by whom)
  if (/er$/.test(t.lower) && fcHas(morph(t), /:Y/) && prev && nounOnly(prev) && /^(le|la|l’|les|un|une|des|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|vos|nos|leur|leurs)$/.test(L2) &&
      /^(hier|avant-hier|ce|cette|par|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|récemment|la|le)$/.test(R1) &&
      !(/^(la|le)$/.test(R1) && !/^(veille|semaine|mois|matin|soir)$/.test(R2)) && !(R1 === "ce" && !/^(matin|soir|midi|week-end)$/.test(R2))) {
    const nouns = morph(prev).filter((m) => /:N/.test(m));
    const fem = nouns.length && nouns.every((m) => /:f/.test(m));
    const plural = nouns.length && nouns.every((m) => /:p/.test(m));
    const base = t.lower.replace(/er$/, "é");
    const pp = fem || plural ? fcAgreeParticiple(spellChecker, base, fem ? "f" : "m", plural ? "p" : "s") : base;
    if (pp && fcHas(morph({ text: pp }), /:Q/)) add(t, pp, `Un participe passé, qui s’accorde avec « ${prev.text} » : « ${pp} ».`, true);
  }
  // "Elle s’est permise de critiquer" -> permis (se permettre de : "se" is not the object)
  if (/^(permise|permises|permis)$/.test(t.lower) && t.lower !== "permis" && /^(est|sont|était|étaient|suis|es|sommes|êtes)$/.test(L1) &&
      /^(s’|se|me|m’|te|t’|nous|vous)$/.test(L2) && /^(de|d’)$/.test(R1)) {
    add(t, "permis", "« Se permettre de » : le participe reste invariable (« elle s’est permis de »).", true);
  }
  // "toute l’assemblé" -> assemblée: after a determiner, a word that is only a participle
  // when its feminine form is a noun.
  if (/é$/.test(t.lower) && prev && /^(la|l’|une|cette|ma|ta|sa|toute|notre|votre|leur)$/.test(L1) && isPpOnly(t) &&
      // (After "l’", only with "toute" before it: "l’employé" is a noun anyway.)
      (L1 !== "l’" || /^(toute|de|à|dans|par|pour|sur)$/.test(L2))) {
    const fem = `${t.lower}e`;
    if (fcHas(morph({ text: fem }), /:N:f/)) add(t, fem, `Le nom féminin s’écrit « ${fem} ».`, true);
  }
  // "Tu aurais dû partir plutôt" -> plus tôt (earlier), at the end of a clause
  if (t.lower === "plutôt" && (isBoundary(next) || /^(demain|ou|et|mais)$/.test(R1)) &&
      /^(partir|parti|partie|partis|arriver|arrivé|arrivée|arrivés|venir|venu|venue|rentrer|rentré|rentrée|commencer|commencé|finir|fini|terminer|terminé|lever|levé|levée|réveiller|réveillé|réveillée|coucher|couché|couchée|prévenir|prévenu|appeler|appelé)$/.test(L1)) {
    add(t, "plus tôt", "« Plus tôt » (avant l’heure), pas « plutôt » (de préférence).", true);
  }
  // "Aussi tôt arrivé" -> Aussitôt (as soon as)
  if (t.lower === "aussi" && R1 === "tôt" && next2 && fcHas(morph(next2), /:Q/) && R2 !== "que") {
    add(span(t, next), "aussitôt", "« Aussitôt » (dès que), en un seul mot.", true);
  }
  // "J ai", "c est", "qu il" -> the apostrophe is missing
  if (/^(j|c|n|qu|d|l|m|t|s)$/i.test(t.text) && next && paragraph.slice(t.end, next.start) === " " &&
      /^[aeiouyéèêàâîôûœh]/i.test(next.text) &&
      (/^(j)$/i.test(t.text) && fcHas(morph(next), /:V/) ||
       /^c$/i.test(t.text) && /^(est|était|étais|en)$/.test(R1) ||
       /^n$/i.test(t.text) && /^(est|ai|a|as|avons|avez|ont|était|y|en|importe)$/.test(R1) ||
       /^qu$/i.test(t.text) && /^(il|ils|elle|elles|on|un|une|en|à)$/.test(R1) ||
       /^d$/i.test(t.text) && /^(accord|abord|ailleurs|habitude|autres|un|une)$/.test(R1) ||
       /^l$/i.test(t.text) && /^(ai|as|a|avons|avez|ont|avais|avait|on|autre|un|une|instant|heure|air|année|école|eau)$/.test(R1))) {
    add(span(t, next), apo(`${t.text}’${next.text}`), "Il manque l’apostrophe.", true, true);
  }
  // "ta proposition fait du sens" -> a du sens (calque of "makes sense")
  if (/^(fait|font|faisait|ferait)$/.test(t.lower) && R1 === "du" && R2 === "sens") {
    const avoir = { fait: "a", font: "ont", faisait: "avait", ferait: "aurait" }[t.lower];
    add(span(t, next2), `${avoir} du sens`, "Calque de l’anglais « make sense » : « avoir du sens » ou « être logique ».", true);
  }
  // "Votre colis sera délivré" -> livré (deliver a parcel = livrer)
  if (/^délivré(e|s|es)?$/.test(t.lower) && tokens.slice(Math.max(s, i - 5), i).some((x) => /^(colis|commande|commandes|paquet|paquets|livraison|marchandise|marchandises|meuble|meubles|courrier)$/.test(x.lower))) {
    add(t, t.lower.replace(/^dé/, ""), "Un colis est « livré » ; « délivrer », c’est libérer ou remettre un document.", true);
  }

  // "ces grille-pain déprimant" -> déprimants: an adjective in -ant after a plural noun
  // ("ces films déprimant leurs fans" is the invariable participle: a complement follows).
  if (/ant$/.test(t.lower) && prev && prev2 && fcHas(morph(t), /:A/) &&
      /^(ces|les|des|mes|tes|ses|nos|vos|leurs|plusieurs|quelques|certains|certaines|nombreux|nombreuses)$/.test(L2) &&
      fcHas(morph(prev), /:N[^/]*:[pi]/)) {
    const after = next;
    const ends = !after || /^[.!?;:,)»"…]$/.test(after.text) || /^(et|ou|mais|qui|que|qu’|comme|donc|car|aussi|non|pas)$/.test(R1) ||
      fcHas(morph(after), /:V[^/]*:(Ip|Iq|If|K)/) && !fcHas(morph(after), /:N|:D|:A/);
    if (ends) {
      const nouns = morph(prev).filter((m) => /:N/.test(m));
      const fem = nouns.length && nouns.every((m) => /:f/.test(m));
      const fix = t.lower + (fem ? "es" : "s");
      if (fcHas(morph({ text: fix }), /:A/)) add(t, fix, `L’adjectif s’accorde avec « ${prev.text} » : « ${fix} ».`, true);
    }
  }
  // "je suis trop contant" -> content ("contant" is "conter", to tell a story)
  if (/^contant(e|s|es)?$/.test(t.lower)) {
    let k = i - 1;
    while (k > s && /^(trop|tro|très|trés|si|tellement|vraiment|super|hyper|assez|bien|pas|plus|tout|toute|aussi|vachement|grave|tous|toutes)$/.test(tokens[k].lower)) k--;
    if (k >= s && k < i && /^(suis|sui|chui|es|est|sommes|êtes|sont|étais|était|étions|étiez|étaient|serai|seras|sera|serons|serez|seront|serais|serait|serions|seriez|seraient|sois|soit|soyons|soyez|soient|être|été|reste|restes|restent|resté|semble|sembles|semblent|semblait|paraît|parais|air)$/.test(tokens[k].lower)) {
      const fix = t.lower.replace(/^contant/, "content");
      add(t, fix, `« Contant » vient de « conter » (raconter) ; heureux, c’est « ${fix} ».`, true);
    }
  }
  // A private joke of the author's: it is LA Renault Wind, LA Wind ("le Wind" -> la).
  const FC_WIND_FEM = { le: "la", un: "une", du: "de la", au: "à la", ce: "cette", cet: "cette", mon: "ma", ton: "ta", son: "sa" };
  if (FC_WIND_FEM[t.lower] && (R1 === "wind" || R1 === "renault" && R2 === "wind")) {
    const wind = R1 === "wind" ? next : next2;
    const after = tokens[tokens.indexOf(wind) + 1];
    // "le Wind Festival": another name, not the car.
    if (!(R1 === "wind" && after && /^\p{Lu}/u.test(after.text))) {
      add(t, FC_WIND_FEM[t.lower], "C’est LA Renault Wind, LA Wind : « la Wind ».", true);
    }
  }
  // "Il roulait vite, mais j’ai juste le temps de voir" -> j’ai juste eu le temps (a past story)
  if (/^(ai|as|a|avons|avez|ont)$/.test(t.lower) &&
      (/^(j’|tu|il|elle|on|nous|vous|ils|elles)$/.test(L1) || L1 === "n’" && /^(je|tu|il|elle|on|nous|vous|ils|elles)$/.test(L2))) {
    let k = i + 1;
    if (/^(juste|seulement|pas)$/.test(R1)) k = i + 2;
    else if (R1 === "tout" && R2 === "juste" || R1 === "à" && R2 === "peine") k = i + 3;
    const w = (j) => tokens[j]?.lower ?? "";
    const objectEnd = /^(le|la)$/.test(w(k)) && /^(temps|réflexe|force|courage|chance)$/.test(w(k + 1)) ? k + 2
      : w(k) === "l’" && /^(impression|occasion)$/.test(w(k + 1)) ? k + 2
      : /^(peur|envie)$/.test(w(k)) ? k + 1 : -1;
    // "Je travaillais avant, maintenant j’ai juste le temps": back to the present.
    const now = /(^| )(maintenant|aujourd’ ?hui|désormais|actuellement|dorénavant|demain|depuis|toujours|souvent|parfois|jamais|ce soir|ce matin|cette semaine|cette année|ce mois-ci|ce week-end|en ce moment|à présent|de nos jours|mais là|chaque|tous les|toutes les|quand|lorsque|s’il|s’ils|si je|si tu|si on|si nous|si vous|si elle|si elles)( |$)/;
    // An action told in the past ("roulait", "arriva"), in the same clause: "il était menuisier ;
    // moi, je n’ai pas la force" contrasts a past with the present. Nothing after a "que".
    let from = i;
    while (from > s && !/^[;:]$/.test(tokens[from - 1].text)) from--;
    const before = tokens.slice(from, i);
    if (k > i + 1 && objectEnd > 0 && /^(de|d’|que|qu’)$/.test(w(objectEnd)) && !now.test(words) &&
        // ("disait qu’elle n’a pas": reported speech; "plus vite que moi" is only a comparison.)
        !before.some((x, j) => /^(que|qu’)$/.test(x.lower) && j > 0 && fcHas(morph(before[j - 1]), /:V/) && !fcHas(morph(before[j - 1]), /:N|:A|:W/)) &&
        before.some((x) => fcHas(morph(x), /:V[^/]*:(Iq|Is)/) && !fcHas(morph(x), /:N/) && !fcHas(morph(x), /^>(être|avoir)\//))) {
      const fix = `${paragraph.slice(t.start, tokens[k - 1].end)} eu`;
      add(span(t, tokens[k - 1]), fix, `Le récit est au passé : vouliez-vous écrire « ${fix} » ?`, true, true, "style");
    }
  }
  // "dommage de pas l’avoir fait", "pour jamais oublier" -> de ne pas (a negated infinitive)
  if (/^(pas|jamais)$/.test(t.lower) && /^(de|pour)$/.test(L1)) {
    let k = i + 1;
    while (tokens[k] && /^(l’|le|la|les|me|m’|te|t’|se|s’|y|en|lui|leur|nous|vous)$/.test(tokens[k].lower)) k++;
    if (tokens[k] && fcHas(morph(tokens[k]), /:Y/)) {
      add(t, `ne ${t.lower}`, "Il manque l’adverbe de négation « ne » (« de ne pas le faire »).", true);
    }
  }
  // "lu sur le journal" -> dans le journal
  if (t.lower === "sur" && /^(le|un|ce)$/.test(R1) && /^(journal|magazine|livre|roman|dictionnaire)$/.test(R2) && /^(lu|lire|lis|lit|vu|écrit|trouvé)$/.test(L1)) {
    add(t, "dans", "On lit quelque chose « dans » le journal.", true);
  }
  // "un grave faute", "un période" -> une (an adjective may come between)
  if (/^(un|une)$/.test(t.lower) && next && next2 && fcHas(morph(next), /:A/) && !fcHas(morph(next), /:N/) && nounOnly(next2) && !fcHas(morph(next2), /:p/)) {
    const nouns = morph(next2);
    // "une longue fil d’attente" is "file": a word of the other gender one letter away.
    const twin = (w) => fcMorph(spellChecker, w).some((m) => /:N/.test(m));
    const otherGender = twin(`${next2.lower}e`) || (/e$/.test(next2.lower) && twin(next2.lower.slice(0, -1)));
    const fem = !otherGender && nouns.every((m) => /:f/.test(m)) && !nouns.some((m) => /:[me]/.test(m));
    const masc = !otherGender && nouns.every((m) => /:m/.test(m)) && !nouns.some((m) => /:[fe]/.test(m));
    if (t.lower === "un" && fem) add(t, "une", `« ${next2.text} » est féminin : « une ».`, true);
    if (t.lower === "une" && masc) add(t, "un", `« ${next2.text} » est masculin : « un ».`, true);
  }
  // "toutes leurs pétales" -> tous
  if (t.lower === "toutes" && /^(les|leurs|mes|tes|ses|nos|vos|ces)$/.test(R1) && next2 && nounOnly(next2) && morph(next2).every((m) => /:m/.test(m)) && !morph(next2).some((m) => /:[fe]/.test(m))) {
    add(t, "tous", `« ${next2.text} » est masculin : « tous ».`, true);
  }
  // "chez la boulangerie" -> à la boulangerie (chez + a person, à + a place)
  if (t.lower === "chez" && /^(la|le)$/.test(R1) && (R1 === "la" ? FC_SHOPS_FEM : FC_SHOPS_MASC).test(R2)) {
    add(span(t, next), R1 === "la" ? "à la" : "au", "« Chez » s’emploie avec une personne ; pour un lieu : « à la boulangerie ».", true);
  }
  // ---------- Sixth blind round (2026-10-16) ----------
  // "il faut si prendre tôt" -> s’y ("si" never comes before an infinitive)
  if (t.lower === "si" && next && fcHas(morph(next), /:Y/) && !fcHas(morph(next), /:[NA]/) &&
      /^(faut|faudra|faudrait|fallait|va|vont|peut|peuvent|doit|doivent|pourra|pourrait|devra|devrait)$/.test(L1)) {
    add(t, apo("s’y"), "Devant un infinitif : « s’y » (il faut s’y prendre tôt).", true);
  }
  // "tenir les rennes" -> rênes (the reins; "les rennes" are reindeer)
  const reinVerb = /^(tenir|tiens|tient|tienne|tiennes|tiennent|tenait|tenu|tenez|prendre|prend|prends|prenne|prenez|pris|reprendre|reprend|repris|lâcher|lâche|lâché|confier|confie|confié|passer|passe|passé|serrer|tirer|tire)$/;
  if (/^rennes$/.test(t.lower) && /^(les|ses|des|mes|tes|leurs)$/.test(L1) &&
      (reinVerb.test(L2) || /^(mieux|bien|fermement|toujours|encore|déjà|enfin|vite|solidement)$/.test(L2) && reinVerb.test(L3))) {
    add(t, "rênes", "Les « rênes » (lanières pour diriger un cheval) ; les « rennes » sont des animaux.", true);
  }
  // "un repère de brigands" -> repaire (a den)
  if (t.lower === "repère" && /^(de|d’)$/.test(R1) &&
      /^(brigands|voleurs|bandits|pirates|malfrats|dealers|trafiquants|supporters|fans|geeks|ivrognes|hipsters|motards|gamers|loups|rats|fauves|truands|escrocs|pickpockets|touristes|étudiants|artistes|bobos)$/.test(R2)) {
    add(t, "repaire", "Un « repaire » (lieu où se retrouvent des gens, un abri) ; un « repère » sert à s’orienter.", true);
  }
  // "La faîte des voisins" -> fête ("le faîte" is the top of a roof)
  if (t.lower === "faîte" && /^(la|une|cette|ma|ta|sa|notre|votre|leur|belle|grande|petite|bonne)$/.test(L1)) {
    add(t, "fête", "« Le faîte » est le sommet d’un toit ; ici : « la fête ».", true);
  }
  // "mon conte épargne" -> compte (a bank account)
  if (/^contes?$/.test(t.lower) && (/^(épargne|bancaire|bancaires|courant|courants|joint|pro|professionnel|client|perso|personnel|utilisateur|rendu|rendus|titres|chèque|chèques|à|en)$/.test(R1) && !(R1 === "à" && R2 !== "rebours") && !(R1 === "en" && R2 !== "banque") ||
      /^(rendre|rend|rends|rendu|rendue|rendez|rendait|tenir|tient|tiens|tenu|tenez|bon|fin)$/.test(L1) && !/^(de|un|une|le|la|les|des)$/.test(L2) && L1 !== "fin" || L1 === "fin" && L2 === "de")) {
    add(t, t.lower.replace("conte", "compte"), "« Compte » (en banque, rendre compte) ; un « conte » est une histoire.", true);
  }
  // "Les voisins fond du bruit" -> font (faire, after a plural subject)
  if (t.lower === "fond" && prev && (/^(ils|elles)$/.test(L1) || prev2 && fcHas(morph(prev), /:N(:A)?:[mfe]:p/) && !fcHas(morph(prev), /:N(:A)?:[mfe]:[si]|:V/) && fcHas(morph(prev2), /:D/)) &&
      /^(du|de|des|la|le|les|un|une|pas|rien|tout|ça|ce|leur|leurs|attention|confiance|exprès|semblant|partie|peur|mal|plaisir|toujours|souvent|encore|n’importe)$/.test(R1)) {
    add(t, "font", "Le verbe « faire » : « ils font » ; « le fond » est un nom.", true);
  }
  // "prendre contacte avec" -> contact (the noun)
  if (/^contactes?$/.test(t.lower) && /^(prendre|prends|prend|prenez|prenons|prennent|pris|prise|repris|reprendre|garder|gardé|garde|en|le|du|bon|premier)$/.test(L1)) {
    add(t, "contact", "Le nom « contact » (prendre contact) ; « contacte » est le verbe.", true);
  }
  // ---------- Eighth blind round (2026-10-25) ----------
  // "votre demande à bien été validée", "Emma à oublié son gilet" -> a (avoir, before a participle)
  if (t.lower === "à" && next && !/^(tout|au|aux)$/.test(L1)) {
    const p = /^(bien|déjà|enfin|toujours|jamais|pas|aussi|même|encore|vraiment|finalement)$/.test(R1) ? next2 : next;
    // A participle that can also be a noun ("oublié") only after a name ("Emma à oublié").
    // Not a pronoun: "quant à lui", "à lui seul" ("lui" is also the participle of "luire").
    if (p && !fcHas(morph(p), /:O|:R/) && !/^(lui|elle|eux|nous|vous|soi|moi|toi)$/.test(p.lower) &&
        (p.lower === "été" || /(é|ée|és|ées|i|ie|is|ies|u|ue|us|ues)$/.test(p.lower) && !fcHas(morph(p), /:Y/) &&
        (isPpOnly(p) || fcHas(morph(p), /:Q/) && /^\p{Lu}/u.test(prev?.text ?? "") && !isBoundary(prev)))) {
      add(t, "a", "Devant un participe passé : « a » (verbe avoir), pas la préposition « à ».", true);
    }
  }
  // "me préciser ou en est la livraison", "sans savoir ou cette aventure allait" -> où
  const knowVerb = /^(savoir|sais|sait|savez|savons|savent|savait|préciser|précisez|précise|indiquer|indiquez|indique|dire|dites|dis|demander|demande|demandez|expliquer|expliquez|explique|voir|vois|voit|voyez|regarder|regardez|comprendre|comprends|comprend|ignore|ignorez|deviner|devine|imaginer|imagine|confirmer|confirmez)$/;
  if (t.lower === "ou" && (knowVerb.test(L1) || /^(me|nous|lui|leur|m’)$/.test(L1) && knowVerb.test(L2)) &&
      /^(en|se|s’|il|ils|elle|elles|on|je|j’|tu|nous|vous|ça|cela|ce|cette|cet|ces|le|la|les|l’|mon|ma|mes|ton|ta|tes|son|sa|ses|leur|leurs|notre|votre|nos|vos|est|sont|sera|va|vont|trouver|acheter|mettre|aller)$/.test(R1)) {
    add(t, "où", "« Où » (le lieu, la situation) ; « ou » marque un choix.", true);
  }
  // "je vous enverrais la facture dès réception" -> enverrai (a promise with a time: the future)
  if (/rais$/.test(t.lower) && fcHas(morph(t), /:K[^/]*:1s/) && !fcHas(morph(t), /:(Ip|Iq|If)/)) {
    let k = i - 1;
    while (k >= 0 && /^(ne|n’|vous|te|t’|lui|leur|le|la|les|l’|en|y|me|m’)$/.test(tokens[k].lower)) k--;
    const lemma = fcMorph(spellChecker, t.text).map((m) => m.match(/^>(\S+?)\//)?.[1]).find(Boolean) ?? "";
    const after = words.slice(words.indexOf(t.lower) + t.lower.length);
    if (k >= 0 && /^(je|j’)$/.test(tokens[k].lower) && !/(^|\s)si\s/.test(words.slice(0, words.indexOf(t.lower))) &&
        !/^(pouvoir|vouloir|devoir|aimer|adorer|préférer|savoir|souhaiter|être|avoir|falloir|valoir|dire|penser|croire)$/.test(lemma) &&
        /(^|\s)(dès|demain|bientôt|rapidement|prochainement|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|ce soir|cet après-midi|ce week-end|d’ici|dans la journée|dans la semaine|la semaine prochaine|tout à l’heure|sous \d+)(\s|$)/.test(after)) {
      const future = t.lower.slice(0, -1);
      if (spellChecker.isValidToken(future)) add(t, future, "Une action à venir, promise : le futur « -rai » (je vous enverrai), pas le conditionnel « -rais ».", true);
    }
  }
  // "un cache mal configurer" -> configuré (a participle describing the noun)
  if (/er$/.test(t.lower) && fcHas(morph(t), /:Y/) && /^(mal|bien)$/.test(L1) && prev2 && fcHas(morph(prev2), /:N/) && prev3 && fcHas(morph(prev3), /:D/) &&
      (isBoundary(next) || /^(sur|dans|par|en|à|au|aux|pour|avec|depuis|et|ou|qui|que|car)$/.test(R1))) {
    const nm = morph(prev2).join(" ");
    const want = /:f:p/.test(nm) ? ":f:p" : /:m:p/.test(nm) ? ":m:p" : /:f:s/.test(nm) ? ":f:s" : ":m:s";
    const form = String(suggVerbPpas(t.lower, want) || "").split("|").filter(Boolean)[0];
    if (form && form !== t.lower) add(t, form, `« ${L1} » + participe passé, accordé avec « ${prev2.text} ».`, true);
  }
  // "des deux cotés", "à coté" -> côtés, côté ("coté" comes from "coter")
  if (/^cotés?$/.test(t.lower) && /^(deux|chaque|un|ce|cet|l’autre|autre|bon|bons|mauvais|du|de|à|aux|les|des|mes|tes|ses|nos|vos|leurs|mon|ton|son|notre|votre|leur|tous|quatre|trois)$/.test(L1)) {
    add(t, t.lower.replace("coté", "côté"), "« Côté » (le flanc, la partie) prend un accent circonflexe ; « coté » vient de « coter ».", true);
  }
  // "ma voix et complètement cassée" -> est (an adverb and an adjective after a noun)
  if (t.lower === "et" && prev && nounOnly(prev) && prev2 && fcHas(morph(prev2), /:D/) &&
      /^(complètement|totalement|vraiment|très|trop|super|tellement|plutôt|assez|hyper|carrément|entièrement|toujours|encore|déjà)$/.test(R1) &&
      next2 && fcHas(morph(next2), /:[AQ]/) && !fcHas(morph(next2), /:N/) && !(tokens[i + 3] && nounOnly(tokens[i + 3]))) {
    add(t, "est", "Le verbe « être » : « ma voix est cassée » ; « et » relie deux éléments.", true);
  }
  // "qui fête ces 30 ans" -> ses
  if (t.lower === "ces" && next && /^\d+$/.test(next.text) && R2 === "ans" &&
      /^(fête|fêtes|fêtait|fêtera|fêter|fêté|a|as|avait|aura|aurait|souffle|soufflera|soufflé)$/.test(L1)) {
    add(t, "ses", "« Ses » (les siens) : « elle fête ses 30 ans ».", true);
  }
  // "le flan a la vanille" -> à la (a dish and its flavor)
  if (t.lower === "a" && R1 === "la" && /^(vanille|fraise|framboise|crème|pistache|noisette|menthe|tomate|provençale|bolognaise|normande|broche|vapeur|poêle|plancha|fois|carbonara|grecque|japonaise|italienne|mexicaine|marocaine|libanaise)$/.test(R2) &&
      prev && nounOnly(prev) && !/^\p{Lu}/u.test(prev.text)) {
    add(span(t, next), "à la", "« À la » (une recette, une manière) ; « a » est le verbe avoir.", true);
  }
  // "les frais de port son à la charge" -> sont ("son" before a preposition is the verb)
  if (t.lower === "son" && prev && (nounOnly(prev) || /^(ils|elles|qui)$/.test(L1)) && !fcHas(morph(prev), /:D/) &&
      /^(à|au|aux|en|dans|sur|chez|pour|par|très|trop|déjà|toujours|encore|tellement|vraiment)$/.test(R1)) {
    add(t, "sont", "Le verbe « être » au pluriel : « ils sont » ; « son » est un possessif.", true);
  }
  // "la réunion peu avoir lieu" -> peut (pouvoir before an infinitive)
  if (t.lower === "peu" && next && fcHas(morph(next), /:Y/) && (!fcHas(morph(next), /:[NAQ]/) || /^(avoir|être|faire|dire|devoir|savoir)$/.test(R1)) &&
      !/^(un|très|trop|si|assez|bien|à|pour|de|d’|aussi|fort|quelque|tant|sous|depuis|avant|dans)$/.test(L1)) {
    add(t, /^(je|j’|tu)$/.test(L1) || /^(je|tu)$/.test(L2) && /^(ne|n’)$/.test(L1) ? "peux" : "peut", "Le verbe « pouvoir » devant un infinitif : « il peut avoir lieu » ; « peu » veut dire « pas beaucoup ».", true);
  }
  // "donc en soit j'aime bien" -> soi (reported by a user; "sois" came first)
  // ("quoi qu’il en soit", "qu’il en soit ainsi", "il n’en soit rien", "ou en soit victime": the verb, left alone;
  // "en soi" ends the phrase or comes before a new clause.)
  if (t.lower === "soit" && L1 === "en" &&
      (isBoundary(next) || /^(je|j’|tu|il|elle|on|nous|vous|ils|elles|c’|ce|ça|cela|ceci|est|n’|ne|pas|mais|et|un|une)$/.test(R1)) &&
      !/^(il|elle|ils|elles|on|ce|cela|ça|qui|que|qu’|n’|ne|y|ainsi|rien|tout|nous|vous|je|j’|tu)$/.test(L2)) {
    add(t, "soi", "« En soi » (en lui-même, par nature) s’écrit sans « t ».", true);
  }
  // "pouvez-vous leurs en envoyer" -> leur (the pronoun never takes an s)
  if (t.lower === "leurs" && /^(en|y)$/.test(R1)) {
    add(t, "leur", "Le pronom « leur » (à eux) ne prend jamais de « s ».", true);
  }
  // "est-ce quel peut garder" -> qu’elle (a verb follows: the pronoun "elle")
  if (t.lower === "quel" && next && fcHas(morph(next), /:V[^/]*:(Ip|Iq|If|K|Sp):3s/) && !fcHas(morph(next), /:[NAD]/) &&
      !/^(est|était|sera|serait|fut|soit|semble|semblait|paraît|reste)$/.test(R1) &&
      !(/^(peut|pourrait|doit|devrait|va|allait|vient)$/.test(R1) && R2 === "être")) {
    add(t, apo("qu’elle"), "Devant un verbe : « qu’elle » (que + elle) ; « quel » accompagne un nom.", true);
  }
  // "je passe le sujet en résolut" -> résolu (the participle; "résolut" is a past historic)
  if (t.lower === "résolut" && /^(en|été|est|a|ai|as|avons|avez|ont|sont|être|marqué|marque|passé|passe|considéré|sujet|problème|ticket|bug)$/.test(L1)) {
    add(t, "résolu", "Le participe passé « résolu » ; « résolut » est un passé simple.", true);
  }
  // "concernant le compte Twilio compromit." -> compromis (the verb always has an object: none follows here)
  // (Not after a pronoun or a relative: "il la compromit", "l’affaire que le ministre compromit".)
  if (t.lower === "compromit" && prev && !isBoundary(prev) && (isBoundary(next) || R1 === "par") &&
      !/^(il|elle|on|qui|se|s’|me|m’|te|t’|le|la|l’|les|nous|vous|ne|n’|y|en|est|était|été|a)$/.test(L1) &&
      !tokens.slice(Math.max(0, i - 8), i).some((x) => /^(que|qu’|dont|où)$/.test(x.lower))) {
    const agree = fcNearestNoun(tokens, i, morph, null);
    const form = agree?.gender === "f" ? (agree.number === "p" ? "compromises" : "compromise") : "compromis";
    add(t, form, `Le participe passé « ${form} » ; « compromit » est un passé simple.`, true);
  }
  // "Maxime la déjà fait" -> l’a (an adverb, then a participle)
  if (t.lower === "la" && /^(déjà|jamais|toujours|bien|enfin|pas|vraiment|souvent|presque|même|encore)$/.test(R1) &&
      next2 && fcHas(morph(next2), /:Q/) && !fcHas(morph(next2), /:Y/) && prev && !fcHas(morph(prev), /:R|:D/)) {
    add(t, apo("l’a"), "« L’a » (le + a, verbe avoir) devant un participe passé.", true);
  }
  // "à peine sortit du four" -> sorti (the participle, not the past historic)
  if (L1 === "peine" && L2 === "à" && /[it]$/.test(t.lower) && fcHas(morph(t), /:Is/) && !fcHas(morph(t), /:Q/)) {
    const form = String(suggVerbPpas(t.lower, ":m:s") || "").split("|").filter(Boolean)[0];
    if (form) add(t, form, "Après « à peine », le participe passé : « à peine sorti ».", true);
  }
  // "sa marche très bien" -> ça (a verb follows: "ça" stands for "cela")
  if (t.lower === "sa" && /^(marche|marchait|va|fait|sert|suffit|dépend|arrive|change|commence|craint|roule|tourne|coûte|fonctionne|plante|bug|bugue|rame|prend|tient|passe)$/.test(R1) &&
      (isBoundary(next2) || /^(très|bien|pas|plus|mal|super|trop|vraiment|parfaitement|nickel|toujours|jamais|encore|aussi|comme|si|pareil)$/.test(R2))) {
    add(t, "ça", "« Ça » (cela) devant un verbe ; « sa » accompagne un nom (sa voiture).", true);
  }
  // "mon espace adhérant" -> adhérent (the member; "adhérant" is the participle)
  if (/^adhérants?$/.test(t.lower) && /^(espace|carte|numéro|statut|compte|liste|nombre|nouvel|nouveaux|un|une|les|des|nos|vos|mes|ses|cher|chers|chère|chères|aux|l’|d’)$/.test(L1)) {
    add(t, t.lower.replace("adhérant", "adhérent"), "Le nom « adhérent » (le membre) ; « adhérant » est le participe présent.", true);
  }
  // "pour la récupéré" -> récupérer (an infinitive after a preposition or a modal)
  if (/é$/.test(t.lower) && isPpOnly(t) && fcHas(morph(t), /:V1/) && /^(la|le|les|l’|me|m’|te|t’|se|s’|nous|vous|lui|leur|y|en)$/.test(L1) &&
      /^(pour|sans|de|d’|à|faut|veux|veut|voulez|peux|peut|pouvez|dois|doit|devez|vais|va|allez|vont|aller|faire)$/.test(L2)) {
    const inf = t.lower.replace(/é$/, "er");
    if (spellChecker.isValidToken(inf)) add(t, inf, "Après une préposition ou un verbe comme « pouvoir », l’infinitif : « pour la récupérer ».", true);
  }
  // "Les photos de notre mariage sont enfin arrivés" -> arrivées (a feminine plural subject)
  if (fcHas(morph(t), /:Q[^/]*:m:p/) && !fcHas(morph(t), /:Q[^/]*:[fe]:p/) && i > s + 2) {
    let k = i - 1;
    while (k > s && /^(ne|n’|pas|plus|jamais|enfin|bien|déjà|toujours|encore|tous|toutes|vraiment|finalement)$/.test(tokens[k].lower)) k--;
    const head = tokens[s + 1];
    // "Les années passées, différents projets se sont esquissés": a new masculine subject after the comma
    const comma = tokens.slice(s, k).findIndex((x) => x.text === ",");
    const newSubject = comma >= 0 && tokens.slice(s + comma + 1, k).some((x) => fcHas(morph(x), /:N:[me]:[pi]/));
    if (!newSubject && /^(sont|étaient|seront|seraient|furent)$/.test(tokens[k].lower) && /^(les|mes|nos|ces|vos|tes|ses|leurs|des)$/.test(tokens[s].lower) &&
        head && fcHas(morph(head), /:N:f:p/) && !fcHas(morph(head), /:N:[me]/) && !fcHas(morph(head), /:V/) && k - s <= 9 &&
        !tokens.slice(s, k).some((x) => /^(et|ou|qui|que|qu’)$/.test(x.lower) || fcHas(morph(x), /:V[^/]*:(Ip|Iq|If|K)/) && x !== tokens[k])) {
      const form = String(suggVerbPpas(t.lower, ":f:p") || "").split("|").filter(Boolean)[0];
      if (form && form !== t.lower) add(t, form, `Le participe passé s’accorde avec le sujet féminin pluriel « ${head.text} ».`, true);
    }
  }

  // ---------- Ninth blind round (2026-10-30): informal writing ----------
  const ETRE = /^(suis|es|est|sommes|êtes|sont|étais|était|étions|étiez|étaient|serai|seras|sera|serons|serez|seront)$/;
  const SUBJECT = /^(je|j’|tu|t’|il|elle|on|nous|vous|ils|elles)$/;
  // "je suis grave fatiguer" -> fatigué (an adverb between "être" and the participle)
  if (/^\p{Ll}+er$/u.test(t.text) && fcHas(morph(t), /:V1[^/]*:Y/) && !fcHas(morph(t), /:[NA]/) && ETRE.test(L2) &&
      /^(grave|trop|super|hyper|vraiment|tellement|carrément|complètement|vachement|assez|déjà|encore|toujours|bien)$/.test(L1)) {
    // ("Ceux qui pensaient… se sont bien tromper" -> trompés: after "sont", the plural.)
    const pp = t.lower.replace(/er$/, "é");
    const plural = /^(sont|étaient|seront)$/.test(L2) && fcAgreeParticiple(spellChecker, pp, /^(elles|celles)$/.test(tokens[s].lower) ? "f" : "m", "p");
    add(t, plural || pp, "Après « être », le participe passé : « je suis fatigué ».", true);
  }
  // "Y'a quelqu’un qui à le numéro ?" -> a ("à le" does not exist; a subject comes before)
  if (t.lower === "à" && /^(le|les)$/.test(R1) && /^(qui|il|elle|on|ça|personne|quelqu’un)$/.test(L1)) {
    add(t, "a", "Le verbe « avoir » : « qui a le numéro ».", true);
  }
  // ", ont l’invite plus" -> on (a pronoun and a verb follow, no plural subject before)
  if (t.lower === "ont" && (isBoundary(prev) || /^(mais|et|donc|puis|alors|quand|si)$/.test(L1)) &&
      /^(l’|le|la|les|me|m’|te|t’|se|s’|lui|leur|y|en)$/.test(R1) && next2 && fcHas(morph(next2), /:V[^/]*:Ip[^/]*:3s/) && !fcHas(morph(next2), /:Q/)) {
    add(t, "on", "Le pronom « on » : « on l’invite » ; « ont » est le verbe avoir.", true);
  }
  // "Ma fille c’est fait vacciner", "le chat c’est mis à spammer", "Ma moto c’est arrêtée" -> s’est
  if (t.lower === "c’" && R1 === "est" && next2 && i > s && !isBoundary(prev)) {
    const R3 = tokens[i + 3], R4 = tokens[i + 4];
    if (/^(fait|faite)$/.test(R2) && R3 && fcHas(morph(R3), /:Y/) ||
        /^(mis|mise)$/.test(R2) && R3?.lower === "à" && R4 && fcHas(morph(R4), /:Y/) ||
        fcHas(morph(next2), /:Q:A:f/) && !fcHas(morph(next2), /:[NA]:[me]|:Q:A:m/) && nounOnly(prev) && fcHas(morph(prev), /:N:f/)) {
      add(span(t, next), apo("s’est"), "Verbe pronominal : « elle s’est arrêtée » ; « c’est » veut dire « cela est ».", true);
    }
  }
  // "Léa a dormi chez ces grands-parents", "il a laissé ces clés dessus" -> ses
  if (t.lower === "ces" && next && !/^(-là|qui|que|qu’|dont|là)$/.test(R2) &&
      !tokens.slice(s, i).some((x) => /^(je|j’|tu|t’|nous|vous|on)$/.test(x.lower)) &&
      (L1 === "chez" && /^(parents|grands-parents|beaux-parents|cousins|cousines|potes|amis|copains|copines|frères|sœurs|oncles|tantes)$/.test(R1) ||
       /^(oublié|oubliée|laissé|laissée|retrouvé|retrouvée|perdu|perdue|rangé|rangée|récupéré|récupérée|repris|reprise|cherché|cherchée)$/.test(L1) &&
       /^(clés|clefs|lunettes|affaires|papiers|sensations|marques|esprits|habitudes|devoirs|chaussures|valises|bagages|gants)$/.test(R1))) {
    add(t, "ses", "Le possessif : « ses » (les siens) ; « ces » montre quelque chose.", true);
  }
  // "Il est ou le lien ?", "au prix ou je les ai payés" -> où
  if (t.lower === "ou") {
    let q = i + 1;
    while (q < tokens.length && q <= i + 6 && !/^[.!?;]$/.test(tokens[q].text)) q++;
    if (/^(est|sont|es|êtes|était|étaient)$/.test(L1) && tokens[q]?.text === "?" && !tokens.slice(i + 1, q).some((x) => x.lower === "ou") ||
        /^(prix|moment|jour|endroit|fois|heure|cas|époque|année|soir|matin|lieu|pays|ville|instant|période|semaine|mois|là)$/.test(L1) && SUBJECT.test(R1)) {
      add(t, "où", "« Où » (le lieu, le moment) prend un accent grave.", true);
    }
  }
  // "les petits a 17h", "donné a fond" -> à
  if (t.lower === "a" && next && (R1 === "fond" ||
      /^\d{1,2}h(\d\d)?$/.test(R1) && !/^(de|d’)$/.test(R2) && !/^(il|elle|on|qui|ça|cela|y|n’)$/.test(L1))) {
    add(t, "à", "La préposition « à » : « à 17 h », « à fond ».", true);
  }
  // "La livraison était rapide est le produit correspond" -> et (two clauses joined)
  if (t.lower === "est" && prev && fcHas(morph(prev), /:A/) && !fcHas(morph(prev), /:V/) &&
      /^(était|est|étaient|sont|semblait|reste|restait|paraît|parait)$/.test(L2) &&
      /^(le|la|l’|les|un|une|mon|ma|mes|son|sa|ses|ton|ta|tes|notre|nos|votre|vos|leur|leurs)$/.test(R1)) {
    add(t, "et", "Pour relier deux propositions : « et ».", true);
  }
  // "font de leurs mieux" -> leur (« leur mieux » never takes an s)
  if (t.lower === "leurs" && R1 === "mieux") add(t, "leur", "« Faire de leur mieux » : « leur » sans s.", true);
  // "deux heures, voir une demi-journée" -> voire (or even)
  if (t.lower === "voir" && prev?.text === "," && (/^(même|plus|moins|pire|carrément|jamais)$/.test(R1) ||
      (/^(un|une|deux|trois|quatre|cinq|six|dix|quinze|vingt|\d+)$/.test(R1) &&
       /^(heure|heures|journée|journées|demi-journée|jour|jours|semaine|semaines|mois|an|ans|année|années|minute|minutes|fois)$/.test(R2)))) {
    add(t, "voire", "« Voire » (et même) ; « voir » est le verbe.", true);
  }
  // "Les viewers on hâte" -> ont (a plural subject, then a noun of « avoir faim »)
  if (t.lower === "on" && prev && /^\p{L}+[sx]$/u.test(prev.text) &&
      !/^(mais|puis|alors|dans|sans|sous|vers|chez|depuis|dès|lors|plus|moins|très|trop|jamais|toujours|tous|toutes|nous|vous|les|des|mes|tes|ses|nos|vos|ces|aux|leurs|deux|trois|pas|fois|ans|jours|mois|heures|parfois|ailleurs|dehors|après|avant)$/.test(L1) &&
      /^(hâte|faim|soif|peur|envie|besoin|raison|tort|honte|sommeil|froid|chaud|mal)$/.test(R1)) {
    add(t, "ont", "Le verbe « avoir » au pluriel : « ils ont hâte ».", true);
  }
  // "Le colis est près, venez le chercher" -> prêt (ready, not near: no « de » follows)
  if (t.lower === "près" && /^(est|sont)$/.test(L1) && prev2 && nounOnly(prev2) && prev3 && fcHas(morph(prev3), /:D/) &&
      (isBoundary(next) || R1 === "pour" || R1 === "à" && next2 && fcHas(morph(next2), /:Y/))) {
    const fem = fcHas(morph(prev2), /:N:f/) && !fcHas(morph(prev2), /:N:[me]/);
    add(t, (fem ? "prête" : "prêt") + (L1 === "sont" ? "s" : ""), "« Prêt » (préparé) ; « près » veut dire proche.", true);
  }
  // "je suis la tout l’après-midi" -> là (a place: no noun follows)
  if (t.lower === "la" && ETRE.test(L1) && L2 !== "c’" && SUBJECT.test(L2) &&
      (isBoundary(next) || /^(tout|toute|demain|ce|cet|cette|dans|vers|jusqu’|jusqu|avant|après|à|pour|depuis|aussi|ce|ici|bientôt)$/.test(R1))) {
    add(t, "là", "« Là » (l’endroit) prend un accent grave.", true);
  }
  // "on comprend pour ça n’a pas fonctionné" -> pourquoi: a verb of knowing, then "pour",
  // a subject and its conjugated verb. ("Je comprends pour ça", "je me demande pour elle si…",
  // "c’est pour ça que": no conjugated verb of that person right after the subject.)
  if (t.lower === "pour" && next && next2) {
    const PERSON = { "ça": "3s", ca: "3s", il: "3s", elle: "3s", on: "3s", ils: "3p", elles: "3p", tu: "2s", je: "1s", "j’": "1s", nous: "1p", vous: "2p" };
    const person = PERSON[R1];
    let k = i - 1;
    while (k > i - 4 && tokens[k] && /^(pas|plus|mieux|bien|enfin|maintenant|toujours|vraiment|jamais|vite|tout|de|suite)$/.test(tokens[k].lower)) k--;
    const knowing = tokens[k] && /^(compren\p{L}*|compris|sais|sait|savons|savez|savent|savais|savait|savoir|su|demande|demandes|demandait|demandais|demander|demandé|explique|expliques|expliquer|expliqué|capte|captes|pige|piges|devine|devines|deviner|ignore|ignores|vois|voit|voyez|voir|vu)$/u.test(tokens[k].lower);
    let v = i + 2;
    while (tokens[v] && v < i + 5 && /^(ne|n’|me|m’|te|t’|se|s’|y|en|lui|nous|vous)$/.test(tokens[v].lower) && tokens[v].lower !== R1) v++;
    if (person && knowing && tokens[v] && fcHas(morph(tokens[v]), new RegExp(`:V[^/]*:(Ip|Iq|Is|If|K)(:\\w+)*:${person}`)) &&
        !fcHas(morph(tokens[v]), /:D/) && !(v === i + 2 && /^(nous|vous)$/.test(R1) && fcHas(morph(next2), /:A/))) {
      add(t, "pourquoi", "Pour une question indirecte : « pourquoi » (on comprend pourquoi ça n’a pas marché).", true);
    }
  }
  // ---------- Tenth blind round (2026-11-04): essays, letters, reviews, recipes, cards ----------
  const AVOIR = /^(ai|as|a|avons|avez|ont|avais|avait|avions|aviez|avaient|aura|auront|aurait|auraient|eu)$/;
  const DET = /^(le|la|l’|les|un|une|des|du|au|aux|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|nos|vos|leur|leurs)$/;
  // "il a perdu tous ce qu’il aimait" -> tout ce
  // ("raconter à tous ce qu’elle avait vu": after a preposition, « tous » is everyone.)
  if (t.lower === "tous" && R1 === "ce" && /^(qu’|que|qui|dont)$/.test(R2) && !/^(à|pour|avec|de|chez|par|entre|parmi|sur|devant|envers)$/.test(L1)) {
    add(t, "tout", "« Tout ce que » : « tout » au singulier.", true);
  }
  // "Ce texte et court, mais…", "l’intrigue et bien construite" -> est (a subject, then its adjective)
  if (t.lower === "et" && prev && fcHas(morph(prev), /:N/) && !fcHas(morph(prev), /:A/) && prev2 && fcHas(morph(prev2), /:D/) && (i - 2 === s || isBoundary(prev3) ||
      /^(que|qu’|tellement|car|mais|quand|si|parce|comme|puisque)$/.test(L3))) {
    const adj = /^(très|bien|trop|plutôt|assez|vraiment|si|peu|tellement|vite|mal)$/.test(R1) ? next2 : next;
    const after = tokens[tokens.indexOf(adj) + 1];
    if (adj && fcHas(morph(adj), /:A|:Q/) && !fcHas(morph(adj), /:[DR]/) && (isBoundary(after) || /^(mais|pour|et|à)$/.test(after.lower))) {
      add(t, "est", "Le verbe « être » : « ce texte est court » ; « et » relie deux mots.", true);
    }
  }
  // "il serait dont intéressant" -> donc (« dont » follows a noun or a pronoun, never a verb)
  if (t.lower === "dont" && prev && fcHas(morph(prev), /:V[^/]*:(Ip|Iq|If|K)/) && !fcHas(morph(prev), /:[NAD]|:O/) && next && !fcHas(morph(next), /:V[^/]*:(Ip|Iq|If|K)/)) {
    add(t, "donc", "« Donc » (par conséquent) ; « dont » remplace « de qui, de quoi ».", true);
  }
  // "je saurais m’adapter … si vous retenez ma candidature" -> saurai (si + present: the future)
  if (/rais$/.test(t.lower) && fcHas(morph(t), /:K[^/]*:1s/) && /^(je|j’)$/.test(tokens.slice(s, i).reverse().find((x) => !/^(ne|n’|me|m’|vous|te|t’|lui|leur|le|la|les|l’|en|y)$/.test(x.lower))?.lower ?? "")) {
    // (Not a polite conditional, "j’aimerais", "je voudrais"; not "savoir si", an indirect question.)
    const lemma = morph(t).map((m) => m.match(/^>(\S+?)\//)?.[1]).find(Boolean) ?? "";
    const si = tokens.slice(i + 1, e + 1).findIndex((x, k, a) => /^(si|s’)$/.test(x.lower) && /^(vous|tu|nous|on|il|elle|ils|elles)$/.test(a[k + 1]?.lower ?? "") &&
      !/^(savoir|sais|sait|demander|demande|dire|voir|vérifier|indiquer|préciser|confirmer|me|nous|lui|leur)$/.test((a[k - 1] ?? t).lower));
    const verb = si >= 0 ? tokens[i + 1 + si + 2] : null;
    if (verb && !/^(aimer|adorer|vouloir|souhaiter|pouvoir|devoir|préférer|être|avoir|falloir|valoir|dire|penser|croire|apprécier)$/.test(lemma) &&
        fcHas(morph(verb), /:V[^/]*:Ip/) && !fcHas(morph(verb), /:V[^/]*:Iq/)) {
      const fut = t.lower.replace(/rais$/, "rai");
      if (fcHas(morph({ text: fut }), /:If/)) add(t, fut, "Avec « si » + présent, le futur : « je saurai » (le conditionnel va avec « si » + imparfait).", true);
    }
  }
  // "Les parents ont demandés que…" -> demandé (nothing placed before « avoir » to agree with)
  if (AVOIR.test(L1) && /(és|ées|ée)$/.test(t.lower) && isPpOnly(t) && next && /^(que|qu’|de|d’|à|si|le|la|les|un|une|des|du|au|aux|leur|son|sa|ses|mon|ma|mes|ce|cette|ces|notre|votre|nos|vos)$/.test(R1) &&
      !/^(l’|les|la|nous|vous|me|m’|te|t’|que|qu’|en)$/.test(L2) && !tokens.slice(s, i - 1).some((x) => /^(que|qu’|combien|quel|quels|quelle|quelles)$/.test(x.lower))) {
    const masc = t.lower.replace(/(ées|és|ée)$/, "é");
    if (masc !== t.lower && fcHas(fcMorph(spellChecker, masc), /:Q/)) add(t, masc, "Avec « avoir », le participe ne s’accorde pas quand rien ne le précède : « ils ont demandé que ».", true);
  }
  // "Ce stage ma permis de confirmer", "Il ma dit que" -> m’a
  if (t.lower === "ma" && next && (isPpOnly(next) || R1 === "permis") && /^(de|d’|à|que|qu’|le|la|les|un|une|des|du|beaucoup|énormément|bien|tout|rien)$/.test(R2) &&
      !(R1 === "permis" && /^(de|d’)$/.test(R2) && /^(conduire|construire|séjour|chasse|pêche|travail)$/.test(tokens[i + 3]?.lower ?? ""))) {
    add(t, apo("m’a"), "« M’a » (me + avoir) devant un participe : « ce stage m’a permis ».", true);
  }
  // "des réunions ou les responsables discutaient", "un quartier ou les ruelles sont" -> où
  // (a noun of place or time, then a clause: a subject and its verb)
  if (t.lower === "ou" && nounOnly(prev) && /^(réunion|réunions|quartier|quartiers|endroit|endroits|ville|villes|pays|lieu|lieux|maison|pièce|salle|région|village|restaurant|hôtel|rue|plage|moment|jour|époque|période|année|soirée|pays|monde|entreprise|école|bureau|chambre|cuisine|jardin|parc|club|famille|situation|cas|site|page|magasin|boutique)$/.test(L1) &&
      next && /^(les|le|la|l’|des|un|une|nous|vous|on|il|elle|ils|elles|je|j’|tu)$/.test(R1)) {
    const verbAt = /^(nous|vous|on|il|elle|ils|elles|je|j’|tu)$/.test(R1) ? next2 : tokens[i + 3];
    // A main clause before ("j’ai participé à des réunions ou…"), not two subjects ("Un hôtel ou un gîte sont…").
    const mainVerb = tokens.slice(s, i - 1).some((x) => fcHas(morph(x), /:V[^/]*:(Ip|Iq|If|K)/) && !fcHas(morph(x), /:[NDA]/));
    if (mainVerb && verbAt && fcHas(morph(verbAt), /:V[^/]*:(Ip|Iq|If|K)/) && !fcHas(morph(verbAt), /:[NA]/)) {
      add(t, "où", "« Où » (le lieu, le moment) prend un accent grave ; « ou » marque un choix.", true);
    }
  }
  // "Quelqu’un sait-il ou je peux…" -> où
  if (t.lower === "ou" && /^(sai[st]|savez|savent|savons|savais|savait)-(il|elle|on|vous|tu|ils|elles)$/.test(L1)) {
    add(t, "où", "« Où » (le lieu) prend un accent grave.", true);
  }
  // "on ne voit pas le temps passé" -> passer
  if (t.lower === "passé" && L1 === "temps" && L2 === "le" &&
      tokens.slice(Math.max(0, i - 5), i - 2).some((x) => /^(voit|vois|voyons|voyez|voient|vu|voir|sens|sent|sentir|senti)$/.test(x.lower))) {
    add(t, "passer", "« Voir le temps passer » : l’infinitif.", true);
  }
  // "plus meilleurs", "plus pire" -> meilleurs, pire (already comparatives)
  if (t.lower === "plus" && /^(meilleur|meilleure|meilleurs|meilleures|pire|pires)$/.test(R1) && L1 !== "le" && L1 !== "la" && L1 !== "les") {
    add(span(t, next), next.text, "« Meilleur » est déjà un comparatif : pas de « plus ».", true);
  }
  // "laisser mijotez", "faites cuirez" -> mijoter, cuire (an infinitive after laisser, faire)
  if (/ez$/.test(t.lower) && /^(laisser|laissez|laisse|faire|faites|fais|laissons)$/.test(L1) && fcHas(morph(t), /:V[^/]*:(Ip|E)[^/]*:2p/)) {
    const lemma = morph(t).map((m) => m.match(/^>(\S+?)\//)?.[1]).find(Boolean);
    if (lemma && /(er|ir|re)$/.test(lemma)) add(t, lemma, `Après « ${prev.text} », l’infinitif : « ${lemma} ».`, true);
  }
  // "les pommes de terre cuitent", "recouvertent d’un film" -> cuites, recouvertes (a participle, not a verb)
  if (/ent$/.test(t.lower) && prev && (L1 === "," || fcHas(morph(prev), /:N[^/]*:[fe]/)) &&
      (isBoundary(next) || /^(de|d’|à|dans|avec|par|au|aux|sur|sous|en)$/.test(R1))) {
    const pp = t.lower.replace(/ent$/, "es");
    // (Frequencies are on a log scale: the participle must be far more common than the verb form.)
    const freq = (w) => (typeof fcFrequency === "function" ? fcFrequency(w) : 0);
    if (fcHas(fcMorph(spellChecker, pp), /:Q[^/]*:f:p/) && (!morph(t).length || freq(pp) >= freq(t.lower) + 1.5)) {
      add(t, pp, `Un participe passé au féminin pluriel : « ${pp} ».`, true);
    }
  }
  // "un moule à manqué", "facile à utilisé" -> manquer, utiliser (« à » + infinitive)
  if (L1 === "à" && /é$/.test(t.lower) && isPpOnly(t) && prev2 && (fcHas(morph(prev2), /:N/) && !fcHas(morph(prev2), /:V[^/]*:Q/) || /^(facile|difficile|simple|prêt|prête|prêts|prêtes|agréable|lourd|long|dur)$/.test(L2))) {
    const inf = t.lower.replace(/é$/, "er");
    if (fcHas(fcMorph(spellChecker, inf), /:Y/)) add(t, inf, `Après « à », l’infinitif : « ${inf} ».`, true);
  }
  // "Notre chien nous a quitté" -> quittés (« nous », placed before « avoir », is the object)
  if (L1 === "a" || L1 === "ont" || L1 === "avait" || L1 === "avaient") {
    // (Not when a direct object follows: "nous ont laissé un souvenir", « nous » is then indirect.)
    if (L2 === "nous" && prev3 && !/^(nous|on)$/.test(L3) && !(next && (DET.test(R1) || /^(de|d’|que|qu’)$/.test(R1))) &&
        /^(quitté|invité|aidé|accueilli|appelé|laissé|vu|rejoint|oublié|prévenu|remercié|contacté|reçu|attendu|emmené|ramené|déposé|réveillé|surpris|accompagné|soutenu|encouragé|félicité|choisi|convaincu|rassuré|informé)$/.test(t.lower)) {
      const pl = fcAgreeParticiple(spellChecker, t.lower, "m", "p");
      if (pl && pl !== t.lower) add(t, pl, `« Nous », placé avant « avoir », est le complément : « nous a ${pl} ».`, true);
    }
  }
  // "Venez nombreux a notre loto", "Pensez a vous inscrire" -> à
  if (t.lower === "a" && next && (/^(nombreux|nombreuses)$/.test(L1) || /ez$/.test(L1) && fcHas(morph(prev), /:E[^/]*:2p/) && !fcHas(morph(prev), /:Ip/)) &&
      (DET.test(R1) || fcHas(morph(next), /:Y/) || /^(vous|nous)$/.test(R1))) {
    add(t, "à", "La préposition « à » : « venez nombreux à notre loto ».", true);
  }
  // "les entraînements son le mercredi" -> sont (after a plural subject, before a determiner)
  if (t.lower === "son" && prev && (/^\p{L}+[sx]$/u.test(prev.text) && nounOnly(prev) || /^(ils|elles)$/.test(L1)) &&
      /^(le|la|les|l’|un|une|des|du|au|aux|à|en|très|trop|tous|toutes|déjà|toujours|encore|pas|plus|bien|mal|là|ici|prêts|prêtes|partis|parties|arrivés|arrivées)$/.test(R1)) {
    add(t, "sont", "Le verbe « être » au pluriel : « sont » ; « son » est un possessif.", true);
  }
  // "Il faut monter en haut", "descendre en bas", "a d’abord commencé" (pleonasms, a style hint)
  if (/^(monter|monte|montes|montent|montez|montons|monté|montée|montés|montées|descendre|descends|descend|descendent|descendez|descendu|descendue)$/.test(t.lower) &&
      R1 === "en" && (R2 === "haut" && /^mont/.test(t.lower) || R2 === "bas" && /^desc/.test(t.lower))) {
    add(span(t, next2), t.text, `Pléonasme : « ${t.lower} » dit déjà où l’on va.`, false, false, "style");
  }
  if (t.lower === "d’" && R1 === "abord" && next2 && /^(commencé|commence|commencer|commencez|commençons|commencent|débuté|débute|débuter)$/.test(R2)) {
    add(span(t, next2), next2.text, "Pléonasme : « commencer » dit déjà « d’abord ».", false, false, "style");
  }

  // ---------- Twelfth blind round (2026-11-14): local news, ads, letters, speeches, cards ----------
  const CLAUSE_LINK = /^(mais|car|donc|puis|quand|lorsque|si|que|qu’|parce|comme|puisque|et|ou|alors)$/;
  // Gender and number of the subject opening the clause that ends before tokens[k]: "ils",
  // "elles", or a determiner and its noun ("Les nouveaux horaires de la déchetterie", "l’équipe",
  // "Toutes nos pensées"), with only its complement in between (no verb, no "qui", no "et").
  const clauseSubject = (k) => {
    let c = k - 1;
    while (c > s && !/^[.!?;:,«»"“”()]$/.test(tokens[c - 1].text) && !CLAUSE_LINK.test(tokens[c - 1].lower)) c--;
    if (c < s || c >= k) return null;
    if (/^(ils|elles)$/.test(tokens[c].lower)) return c + 1 === k ? { gender: tokens[c].lower === "ils" ? "m" : "f", number: "p" } : null;
    if (/^(tous|toutes)$/.test(tokens[c].lower)) c++;
    const det = tokens[c];
    if (!det || !DET.test(det.lower) || /^(au|aux|du)$/.test(det.lower)) return null;
    let n = c + 1;
    // ("Les nouveaux horaires", "Les deux équipes": an adjective or a number before the noun.)
    while (n < k - 1 && fcHas(morph(tokens[n]), /:[AB]/) && !fcHas(morph(tokens[n]), /:N/)) n++;
    const noun = tokens[n];
    const ms = noun && n < k ? morph(noun).filter((m) => /:N/.test(m)) : [];
    if (!ms.length || tokens.slice(n + 1, k).some((x) => /^(qui|que|qu’|dont|où|et|ou)$/.test(x.lower) ||
        fcHas(morph(x), /:V[^/]*:(Ip|Iq|If|K|Is)/) && !fcHas(morph(x), /:[NAD]/))) return null;
    const number = /^(les|des|ces|mes|tes|ses|nos|vos|leurs)$/.test(det.lower) ? "p" : "s";
    if (!ms.some((m) => new RegExp(`:[${number}i]`).test(m))) return null;
    const gender = ms.every((m) => /:f/.test(m)) ? "f" : ms.every((m) => /:m/.test(m)) ? "m"
      : /^(la|une|cette|ma|ta|sa)$/.test(det.lower) ? "f" : /^(le|un|ce|cet)$/.test(det.lower) || number === "p" ? "m" : null;
    return gender ? { gender, number } : null;
  };
  // "Les commerçants du centre-ville se sont plaint plusieurs fois", "Ils se sont regardé un long
  // moment", "l’équipe s’est battu jusqu’au bout" -> plaints, regardés, battue: the participle of
  // a pronominal verb agrees with the subject. Not before an object ("se sont lavé les mains"),
  // only before an end, a preposition, an adverb or a length of time.
  if ((/^(sont|étaient|seront|furent)$/.test(L1) && L2 === "se" || /^(est|était|sera|fut)$/.test(L1) && L2 === "s’") &&
      isPpOnly(t) && morph(t).filter((m) => /:Q/.test(m)).every((m) => /:m:s|:e:s/.test(m)) && !FC_PRONOMINAL_INVARIABLE.test(t.lower) &&
      (isBoundary(next) || FC_DAYS.test(R1) || /^(à|au|aux|de|du|dans|sur|sous|pendant|depuis|sans|avec|pour|par|en|chez|jusqu’|jusque|vers|contre|devant|derrière|après|avant|longtemps|souvent|encore|enfin|ensemble|aussitôt|hier|plusieurs|mais|et|quand)$/.test(R1) ||
       /^(un|une)$/.test(R1) && /^(long|longue|bon|bonne|petit|petite|court|instant|moment|temps|heure|minute|seconde)$/.test(R2))) {
    const agree = clauseSubject(i - 2);
    if (agree && agree.number === (L1 === "sont" || L1 === "étaient" || L1 === "seront" || L1 === "furent" ? "p" : "s") && (agree.gender === "f" || agree.number === "p")) {
      const fixed = fcAgreeParticiple(spellChecker, t.text, agree.gender, agree.number);
      if (fixed) add(t, fixed, `Accord du participe avec le sujet : « ${fixed} ».`, true);
    }
  }
  // "Toutes nos pensées t’accompagne" -> accompagnent (a plural subject, then an object pronoun)
  if (/^(t’|m’|te|me)$/.test(L1) && fcHas(morph(t), /:V[^/]*:Ip[^/]*:3s/) && !fcHas(morph(t), /:[NAQ]/)) {
    const agree = clauseSubject(i - 1);
    const plural = agree?.number === "p" && fcConjugateAs(spellChecker, t.text, "3p");
    if (plural) add(t, plural.split("|")[0], "Le sujet est au pluriel : le verbe aussi.", true);
  }
  // "Les pièces sont de plus en plus dur à trouver" -> dures ("dur", "cher" after « être »
  // are adjectives: "ils travaillent dur" is the adverb)
  if (/^(dur|cher)$/.test(t.lower) && (isBoundary(next) || /^(à|pour|mais|et|en)$/.test(R1))) {
    let k = i - 1;
    while (k > s && /^(de|plus|en|moins|très|trop|si|assez|vraiment|tellement|bien|plutôt|aussi|toujours|encore|vachement|super|hyper|un|peu)$/.test(tokens[k].lower)) k--;
    if (/^(sont|étaient|seront|seraient|furent)$/.test(tokens[k].lower)) {
      const agree = clauseSubject(k);
      const fem = agree?.gender === "f" && agree.number === "p";
      const fixes = fem ? [`${t.lower}es`.replace("cheres", "chères"), `${t.lower}s`] : [`${t.lower}s`, `${t.lower}es`.replace("cheres", "chères")];
      add(t, fixes, `L’adjectif s’accorde avec le sujet : « ${fixes[0]} ».`, true);
    }
  }
  // "Les nouveaux horaires son affichés" -> sont ("son" never comes before a plural participle)
  if (t.lower === "son" && next && fcHas(morph(next), /:Q[^/]*:[mfe]:p/) && morph(next).every((m) => /:Q/.test(m))) {
    add(t, "sont", "Le verbe « être » au pluriel : « sont » ; « son » est un possessif.", true);
  }
  // "quatre-vingts mille kilomètres", "deux cents mille euros" -> quatre-vingt, cent ("mille" is a
  // number: no "s"; "quatre-vingts millions" keeps it, "millions" being a noun)
  if (R1 === "mille" && (t.lower === "quatre-vingts" || t.lower === "cents" && /^(deux|trois|quatre|cinq|six|sept|huit|neuf)$/.test(L1))) {
    add(t, t.text.slice(0, -1), `Devant « mille », « ${t.lower.slice(0, -1)} » ne prend pas de « s ».`, true);
  }
  // "deux voir trois ans" -> voire (« et même », between two numbers)
  const NUMBER = /^(\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|quinze|vingt|trente|quarante|cinquante|soixante|cent|mille|quelques|plusieurs)$/;
  // ("Ils sont venus à deux voir trois appartements": "à deux", "tous les deux" is who goes.)
  if (t.lower === "voir" && NUMBER.test(L1) && NUMBER.test(R1) && !/^(un|une)$/.test(L1) && !/^(un|une)$/.test(R1) &&
      !/^(à|les|tous|toutes|nous|vous|eux|elles|ils)$/.test(L2)) {
    add(t, "voire", "« Voire » (et même) : « deux voire trois ans ».", true);
  }
  // "au rez-de-chaussé" -> rez-de-chaussée (the noun is "chaussée", the road)
  if (/^rez-de-chauss(é|és|e|es)$/.test(t.lower)) add(t, "rez-de-chaussée", "« Rez-de-chaussée » : le niveau de la chaussée.", true);
  // "Charges comprises : eau froide, entretient des parties communes" -> entretien (the noun,
  // in a list with no verb: the verb would need a subject)
  if (/^(entretient|maintient|soutient)$/.test(t.lower) && (isBoundary(prev) || i === s) && /^(des|du|de|d’)$/.test(R1)) {
    let a = i - 1;
    while (a > s && tokens[a - 1].text !== ":") a--;
    const verbBefore = tokens.slice(a, i).some((x) => fcHas(morph(x), /:V[^/]*:(Ip|Iq|If|K|Sp|Is|E)/) && !fcHas(morph(x), /:[NAD]/) ||
      /^(je|j’|tu|il|elle|on|nous|vous|ils|elles|qui)$/.test(x.lower));
    if (!verbBefore) add(t, t.lower.replace(/t$/, ""), `Le nom « ${t.lower.replace(/t$/, "")} » (sans « t ») : « ${t.lower} » est le verbe.`, true);
  }
  // "Comme indiqué dans mon préavis, je quitterais le logement le 31 janvier", "je vous informe
  // que je quitterais…" -> quitterai: a date already announced is the future. Only after such a
  // word ("comme convenu", "je vous confirme que"), and with no condition anywhere ("si",
  // "sans"…): "je viendrais le 3 mai avec plaisir" is a polite conditional.
  if (/rais$/.test(t.lower) && fcHas(morph(t), /:K[^/]*:1s/) && /^(je|j’)$/.test(L1) &&
      (/(^| )comme (indiqué|convenu|prévu|annoncé|mentionné|précisé|expliqué|signalé)( |$)/.test(words) && (i - 1 === s || isBoundary(prev2)) ||
       /^(que|qu’)$/.test(L2) && /^(informe|confirme|signale|préviens|annonce|rappelle|informons|confirmons)$/.test(L3) && /^(vous|te|t’)$/.test(tokens[i - 4]?.lower ?? ""))) {
    const lemma = morph(t).map((m) => m.match(/^>(\S+?)\//)?.[1]).find(Boolean) ?? "";
    const date = tokens.slice(i + 1, i + 8).findIndex((x, k, a) => x.lower === "le" && /^(\d{1,2}|1er|premier)$/.test(a[k + 1]?.lower ?? "") &&
      /^(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)$/.test(a[k + 2]?.lower ?? ""));
    if (date >= 0 && !/^(aimer|adorer|vouloir|souhaiter|pouvoir|devoir|préférer|être|avoir|falloir|valoir|dire|penser|croire|apprécier)$/.test(lemma) &&
        !sentence.some((x) => /^(si|s’|sans|sinon|bien|volontiers|plaisir|peut-être|idéalement|normalement|cas|place|aurais|serais)$/.test(x.lower))) {
      const fut = t.lower.replace(/rais$/, "rai");
      if (fcHas(morph({ text: fut }), /:If/)) add(t, fut, `Une date annoncée : le futur (« je ${fut} ») ; le conditionnel (« -rais ») suppose une condition.`, true);
    }
  }
  // "480 euros charge comprises" -> charges
  if (t.lower === "charge" && R1 === "comprises") add(t, "charges", "« Charges comprises » : les deux mots au pluriel.", true);
  // "Le syndic sans fiche complètement" -> s’en (an adverb after "sans" + noun is the verb "s’en ficher")
  if (t.lower === "sans" && /^(fiche|fichent|fout|foutent|moque|moquent)$/.test(R1) &&
      /^(complètement|totalement|royalement|carrément|éperdument|pas|bien|vraiment)$/.test(R2) && !/^(de|à|par|pour|avec|en)$/.test(L1)) {
    add(t, apo("s’en"), "« S’en » (se + en) : « il s’en fiche ».", true);
  }
  // "Mon conseillé France Travail" -> conseiller (the person, after a possessive)
  if (/^(conseillé|conseillée|conseillés|conseillées)$/.test(t.lower) && /^(mon|ton|son|notre|votre|leur|ma|ta|sa|mes|tes|ses|nos|vos|leurs)$/.test(L1)) {
    const fem = /^(ma|ta|sa)$/.test(L1) || /ées?$/.test(t.lower);
    const plural = /^(mes|tes|ses|nos|vos|leurs)$/.test(L1);
    const fix = (fem ? "conseillère" : "conseiller") + (plural ? "s" : "");
    add(t, fix, `Le nom : « ${fix} » ; « conseillé » est le participe du verbe.`, true);
  }
  // "et nous somme tous très heureux" -> sommes (« nous » subject: "il nous somme de partir" is
  // the verb « sommer »)
  if (t.lower === "somme" && L1 === "nous" && (i - 1 === s || isBoundary(prev2) || CLAUSE_LINK.test(L2)) && !/^(de|d’)$/.test(R1)) {
    add(t, "sommes", "Le verbe « être » : « nous sommes ».", true);
  }
  // "Merci à tous d’être venu aussi nombreux" -> venus ("nombreux" says the subject is plural)
  if (isPpOnly(t) && morph(t).filter((m) => /:Q/.test(m)).every((m) => /:[mfe]:s/.test(m)) &&
      /^(être|été|sommes|êtes|sont|étaient|seront|soyez|soyons)$/.test(L1) &&
      (/^(nombreux|nombreuses)$/.test(R1) || /^(aussi|si|très|plus|bien)$/.test(R1) && /^(nombreux|nombreuses)$/.test(R2))) {
    const fixed = fcAgreeParticiple(spellChecker, t.lower.replace(/e$/, ""), [R1, R2].includes("nombreuses") ? "f" : "m", "p");
    if (fixed && fixed !== t.lower) add(t, fixed, `« Nombreux » : le participe au pluriel, « ${fixed} ».`, true);
  }
  // "elle qui nous a tant donnés" -> donné: « nous » stands for « à nous », an indirect object;
  // the participle does not agree with it. (Not after "que", nor with "les", "l’" before « avoir ».)
  {
    let k = i - 1;
    while (k > s && /^(tant|beaucoup|tellement|déjà|toujours|souvent|si|bien|énormément|tout|jamais|pas|rien)$/.test(tokens[k].lower)) k--;
    const pp = /^(donn|parl|répond|téléphon|sour|pl|menti|ressembl|écri|offer|prom|expliqu|racont|prêt|confi|souhait|propos)/.test(t.lower) &&
      /(és|ées|ée|es|ts|tes|te|is|ises|ise|us|ues|ue)$/.test(t.lower) && isPpOnly(t) && !fcHas(morph(t), /:Q[^/]*:m:s/);
    let c = k - 2;
    while (c > s && !isBoundary(tokens[c - 1])) c--;
    if (pp && AVOIR.test(tokens[k].lower) && /^(nous|vous|me|m’|te|t’|lui|leur)$/.test(tokens[k - 1]?.lower ?? "") &&
        /^(qui|il|elle|on|ils|elles|tu|je|j’)$/.test(tokens[k - 2]?.lower ?? "") &&
        // ("Les tâches que l’on m’a confiées": "que" is the object, placed before; "ils nous ont
        // livrés à l’ennemi": then « nous » is the object.)
        !tokens.slice(c, k - 1).some((x) => /^(que|qu’|lesquels|lesquelles|laquelle|combien|quel|quels|quelle|quelles)$/.test(x.lower)) &&
        !(/^(à|au|aux|en|pour|comme)$/.test(R1) && !fcHas(morph(next2), /:Y/))) {
      const base = morph(t).map((m) => m.match(/^>(\S+?)\//)?.[1]).find(Boolean);
      const masc = base && String(suggVerbPpas(base, ":m:s") || "").split("|").filter(Boolean)[0];
      if (masc && masc !== t.lower) add(t, masc, `« ${tokens[k - 1].text} » est un complément indirect (à ${tokens[k - 1].lower.replace(/’$/, "e")}) : le participe ne s’accorde pas.`, true);
    }
  }
  // "si c’est ce que vous chercher", "si vous le voyer" -> cherchez, voyez (« vous » subject, then
  // the present, not the infinitive)
  if (/er$/.test(t.lower) && (L1 === "vous" || /^(le|la|les|l’|en|y|me|m’|nous|lui|leur)$/.test(L1) && L2 === "vous")) {
    const v = L1 === "vous" ? i - 1 : i - 2;
    const ez = t.lower.replace(/er$/, "ez");
    // ("Je ne veux que vous aider", "je ne sais pas quand vous appeler", "ce que vous offrir":
    // an infinitive after "ne… que" or a verb of knowing.)
    const link = tokens[v - 1]?.lower ?? "";
    const lead = tokens.slice(Math.max(s, v - 5), v - 1);
    if ((/^(si|quand|lorsque|puisque)$/.test(link) || /^(que|qu’)$/.test(link) && tokens[v - 2]?.lower === "ce") &&
        !lead.some((x) => FC_KNOW_VERBS.test(x.lower) || /^(ne|n’|hésite|hésites|hésitez|hésité|hésiter|sais|savoir)$/.test(x.lower)) &&
        (isBoundary(next) || DET.test(R1) || /^(pas|bien|vraiment|encore|déjà)$/.test(R1)) &&
        fcHas(morph({ text: ez }), /:V[^/]*:Ip[^/]*:2p/) && !fcHas(morph(t), /:V[^/]*:(Ip|Iq|K|Sp|E)/)) {
      add(t, ez, `Avec le sujet « vous » : « vous ${ez} ».`, true);
    }
  }
  // "Ont dit que c’est la crise" -> On (no subject for « ont » at the start of a sentence)
  if (t.lower === "ont" && i === s && next && fcHas(morph(next), /:V[^/]*:Ip[^/]*:3s/) && fcHas(morph(next), /:Q/) && /^(que|qu’)$/.test(R2)) {
    add(t, "on", "« On » (le pronom) : « on dit que » ; « ont » est le verbe « avoir ».", true);
  }
  // "Bonne fêtes", "Bon baisers" -> Bonnes, Bons (« bon » agrees with the plural noun after it)
  if (/^(bonne|bon)$/.test(t.lower) && next && fcHas(morph(next), /:N[^/]*:[mf]:p/) && !fcHas(morph(next), /:N[^/]*:[mfe]:[si]/) &&
      !(prev && fcHas(morph(prev), /:D/))) {
    const fem = fcHas(morph(next), /:N[^/]*:f:p/);
    add(t, fem ? "bonnes" : "bons", `Accord avec « ${next.text} » : « ${fem ? "bonnes" : "bons"} ».`, true);
  }

  // "Ça me parait normal" -> paraît, as a style hint: the 1990 spelling is correct too,
  // the traditional one is offered (asked by a user). One message for every word, so
  // that turning the hint off turns it off everywhere (fcRuleKey).
  const readings = morph(t);
  const rectified = readings.filter((m) => /\/R$/.test(m));
  // ("ce fut": « être » is never touched; "la soule", "la ruta": after a determiner, only a
  // noun; the traditional form must be a word people use.)
  const afterDet = prev && fcHas(morph(prev), /:D/);
  if (rectified.length && /[iu]/.test(t.lower) && !readings.some((m) => /^>(être|avoir)\//.test(m)) &&
      !(afterDet && !rectified.some((m) => /:N/.test(m)))) {
    const others = readings.filter((m) => !/\/R$/.test(m));
    // "il boite" (boiter) stays; "une boite" is the noun. "parait" is rarely "parer".
    const nounAfterDet = afterDet && others.every((m) => /:V/.test(m));
    if (!others.length || nounAfterDet || /^(parait|apparait|disparait|reparait)$/.test(t.lower)) {
      const forms = [...t.lower].flatMap((ch, k) => (/[iu]/.test(ch) ? [t.lower.slice(0, k) + (ch === "i" ? "î" : "û") + t.lower.slice(k + 1)] : []));
      const traditional = forms.find((f) => fcMorph(spellChecker, f).some((m) => !/\/R$/.test(m)) &&
        (typeof fcFrequency !== "function" || fcFrequency(f) > 0));
      if (traditional) add(t, traditional, `Orthographe traditionnelle : « ${traditional} » (« ${t.lower} » est l’orthographe rectifiée de 1990, correcte aussi).`, false, false, "style");
    }
  }
}

// ---------- "tu" in a message that says "vous" ----------
// "Bonjour Madame, … tu peux me rappeler ?": the writer addresses someone formally
// ("Madame", "Veuillez agréer", "vous") and slips into "tu". Reported speech in
// quotes is left alone. The whole text is needed: the greeting is often in
// another paragraph than the slip.

const FC_FORMAL_GREETING = /(^|\n)\s*((bonjour|bonsoir|cher|chère|chers|chères)\s+)?(madame|monsieur|mesdames|messieurs|maître|docteur|professeur)\b/iu;
const FC_FORMAL_CLOSING = /je vous prie d|veuillez (agréer|recevoir|accepter|trouver)|salutations distinguées|sentiments (les )?(meilleurs|distingués|respectueux)|bien à vous|je reste à votre (entière )?disposition/iu;
const FC_TU_FORM = /(?<![\p{L}'’-])(t['’](?=\p{L})|(?:tu|te|toi|ton|ta|tes)(?![\p{L}'’-]))/giu;
const FC_OBJECT_PRONOUN = /^(ne|n['’]|me|m['’]|le|la|l['’]|les|lui|leur|en|y|nous)$/iu;

/* exported fcTuVousMatches */
function fcTuVousMatches(text, spellChecker, existing) {
  // Quoted speech: « … », "…", “…”.
  const quoted = [];
  for (const m of text.matchAll(/«[^»]*»|"[^"\n]*"|“[^”]*”/g)) quoted.push([m.index, m.index + m[0].length]);
  const outside = (i) => !quoted.some(([a, b]) => a <= i && i < b);
  const plain = text.replace(/«[^»]*»|"[^"\n]*"|“[^”]*”/g, (s) => " ".repeat(s.length));
  if (!(FC_FORMAL_GREETING.test(plain) || FC_FORMAL_CLOSING.test(plain))) return [];
  if (!/(?<![\p{L}])(vous|votre|vos)(?![\p{L}])/iu.test(plain)) return [];

  const out = [];
  const message = "Ce message vouvoie son destinataire : « vous » plutôt que « tu » ?";
  const words = [...text.matchAll(/[\p{L}\p{M}]+(?:['’](?=\p{L}))?|['’]/gu)];
  for (const m of text.matchAll(FC_TU_FORM)) {
    const start = m.index;
    if (!outside(start)) continue;
    const form = m[1].toLowerCase().replace("’", "'");
    const before = text.slice(Math.max(0, start - 12), start);
    // "le ton", "sur un ton sec": the noun; "il s'est tu": the verb "taire".
    if (form === "ton" && /(^|[^\p{L}])(le|un|du|au|ce|même|quel|de|d['’])\s+$/iu.test(before)) continue;
    if (form === "tu" && /(est|s['’]est|a|avait|s['’]était)\s+$/iu.test(before)) continue;
    let end = start + m[0].length;
    let fix = { ton: "votre", ta: "votre", tes: "vos", toi: "vous", te: "vous" }[form];
    if (form === "t'" || form === "tu") {
      // The verb after "tu" (or the subject "t'" of "t'as"), past "ne" and object pronouns.
      const k = words.findIndex((w) => w.index >= end);
      let j = k;
      while (j >= 0 && words[j] && FC_OBJECT_PRONOUN.test(words[j][0]) && j < k + 3) j++;
      const verb = j >= 0 ? words[j] : null;
      const asSubject = form === "tu" || verb && j === k && /^(as|es|étais|avais|auras|seras|aurais|serais)$/i.test(verb[0]);
      if (asSubject && verb) {
        const vous = fcConjugateAs(spellChecker, verb[0].toLowerCase(), "2p");
        if (!vous) continue;
        end = verb.index + verb[0].length;
        const middle = text.slice(start + m[0].length, verb.index);
        fix = `${form === "t'" ? "vous " : "vous"}${middle}${vous}`;
      } else if (form === "t'") {
        fix = "vous ";
      } else {
        continue;
      }
    }
    if (!fix || existing.some((e) => e.offset < end && start < e.offset + e.length) || out.some((e) => e.offset < end && start < e.offset + e.length)) continue;
    const word = text.slice(start, end);
    if (/^\p{Lu}/u.test(word)) fix = fix[0].toUpperCase() + fix.slice(1);
    out.push({
      offset: start,
      length: end - start,
      word,
      message,
      replacements: [fix],
      ruleId: "FC_TU_VOUS",
      category: "style",
      label: "Style",
    });
  }
  return out;
}
