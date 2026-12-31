// FreeCorrector's own English rules, for frequent mistakes Harper misses.
// Conservative on purpose: a missed error is better than a false alarm.

// Contractions typed without their apostrophe. "cant" and "wont" exist as
// words but are rare enough; "ill", "id", "were", "well", "shell" are not
// listed: they are common words.
const CONTRACTIONS = new Map(Object.entries({
  dont: "don't", doesnt: "doesn't", didnt: "didn't", isnt: "isn't", arent: "aren't",
  wasnt: "wasn't", werent: "weren't", havent: "haven't", hasnt: "hasn't", hadnt: "hadn't",
  couldnt: "couldn't", wouldnt: "wouldn't", shouldnt: "shouldn't", mustnt: "mustn't",
  wont: "won't", cant: "can't", im: "I'm", ive: "I've", youre: "you're", youve: "you've",
  youll: "you'll", theyre: "they're", theyve: "they've", theyll: "they'll", weve: "we've",
  thats: "that's", whats: "what's", theres: "there's", hes: "he's", shes: "she's",
  lets: null, // "lets" is a verb too: left alone
}));

const SUBJECT_FOR = { me: "I", him: "he", her: "she", them: "they", us: "we", you: "you" };
// Words that can follow "you're" (adjectives, adverbs…): not nouns.
const YOURE_FOLLOWERS = /^(right|wrong|welcome|sure|late|early|kidding|joking|here|there|done|ready|fine|ok|okay|good|great|crazy|beautiful|amazing|awesome|funny|smart|nice|lucky|safe|free|busy|tired|sick|alone|home|back|away|next|up|out|in|on|off|so|too|not|very|really|always|never|just|still|already|all|both|the|a|an|my|our|his|her|their|going|gonna|being|getting|asking|correct|cute|sweet|brilliant|perfect|special|best|worst|first|last|only|right|mad|angry|sad|happy|cool|hot|cold|young|old|new|late|right|amazing|incredible|wonderful|terrible|stupid|silly|clever|kind|rude|mean|weird|strange|different|important|responsible|invited|allowed|supposed|able|unable|right|gone|over|through|about|almost|probably|definitely|absolutely|totally|literally|actually|also|still|such|like|worth|wise|welcome)$/;
const LETS_VERBS = /^(go|do|see|try|start|make|get|talk|meet|eat|have|take|be|move|play|watch|find|keep|call|check|discuss|hope|work|think|look|wait|plan|celebrate|grab|head|catch|leave|stay|begin|focus|keep)$/;
const IRREGULAR_PLURALS = /^(children|people|men|women|feet|teeth|mice|geese|police)$/;
const YOUR_NOUNS = /^(help|time|message|email|e-mail|support|patience|answer|reply|feedback|response|understanding|attention|kindness|advice|work|effort|efforts|order|question|questions|interest|call|letter|gift|hospitality|cooperation|consideration|trust|comments|input|invitation|offer|application)$/;
// Nouns typed where the verb was meant, after "to" or a modal.
const VERB_FOR_NOUN = { discus: "discuss", breath: "breathe", advice: "advise", loose: "lose", belief: "believe", proof: "prove", choise: "choose", chose: "choose" };
// Misspellings with a known fix, and irregular verbs or plurals given a
// regular ending ("teached", "womans"): Harper's nearest words miss them.
const EN_MISSPELLINGS = {
  febuary: "february", wensday: "wednesday", wendsday: "wednesday", wednsday: "wednesday", tuesay: "tuesday", thrusday: "thursday",
  neice: "niece", yatch: "yacht", colleage: "colleague", colleages: "colleagues", sence: "sense", consequenses: "consequences", wich: "which", whitch: "which", collegue: "colleague", collegues: "colleagues",
  worstest: "worst", bestest: "best", comfortabler: "more comfortable", beautifuller: "more beautiful", expensiver: "more expensive",
  dosent: "doesn't", dosen: "doesn't", doesent: "doesn't", gude: "guide", guidlines: "guidelines",
  nobodys: "nobody's", everybodys: "everybody's", somebodys: "somebody's", anybodys: "anybody's", everyones: "everyone's", someones: "someone's", anyones: "anyone's",
  mispell: "misspell", mispelled: "misspelled", supercede: "supersede", tounge: "tongue", definately: "definitely",
  definatly: "definitely", definitly: "definitely", seperate: "separate", seperately: "separately", occured: "occurred",
  occurence: "occurrence", accomodate: "accommodate", accomodation: "accommodation", untill: "until", beleive: "believe",
  recieve: "receive", recieved: "received", acheive: "achieve", acheived: "achieved", begining: "beginning", calender: "calendar",
  concious: "conscious", foriegn: "foreign", grammer: "grammar", harrass: "harass", millenium: "millennium",
  noticable: "noticeable", persue: "pursue", posession: "possession", prefered: "preferred", reccomend: "recommend",
  recomend: "recommend", refered: "referred", sieze: "seize", succesful: "successful", successfull: "successful",
  threshhold: "threshold", vaccuum: "vacuum", wierd: "weird", truely: "truly", tommorow: "tomorrow", tommorrow: "tomorrow",
  tomorow: "tomorrow", neccessary: "necessary", necesary: "necessary", goverment: "government", enviroment: "environment",
  embarass: "embarrass", embarassed: "embarrassed", existance: "existence", independant: "independent", publically: "publicly",
  arguement: "argument", basicly: "basically", buisness: "business", carribean: "caribbean", cemetary: "cemetery",
  completly: "completely", curiousity: "curiosity", dilemna: "dilemma", embarassing: "embarrassing", experiance: "experience",
  familar: "familiar", finaly: "finally", florescent: "fluorescent", freind: "friend", gaurd: "guard", happend: "happened",
  immediatly: "immediately", knowlege: "knowledge", liason: "liaison", libary: "library", lisence: "license",
  maintainance: "maintenance", mischevious: "mischievous", neighbour: "neighbour", occassion: "occasion", oppurtunity: "opportunity",
  peice: "piece", posible: "possible", priviledge: "privilege", probaly: "probably", realy: "really", rember: "remember",
  restaraunt: "restaurant", rythm: "rhythm", sargent: "sergeant", similiar: "similar", sincerly: "sincerely", speach: "speech",
  stregth: "strength", suprise: "surprise", suprised: "surprised", temperture: "temperature", thier: "their", tought: "taught",
  truley: "truly", unfortunatly: "unfortunately", usualy: "usually", wonderfull: "wonderful", writting: "writing",
  wether: "whether", adress: "address", alot: "a lot", alright: "alright", datas: "data",
  // "to avoid capthas" -> "captchas", not "capt has" ("captcha" is accepted in lowercase, english.js).
  captha: "captcha", capthas: "captchas", capcha: "captcha", capchas: "captchas", catpcha: "captcha", catpchas: "captchas",
  // regularized irregular verbs and plurals
  teached: "taught", buyed: "bought", thinked: "thought", goed: "went", runned: "ran", catched: "caught", bringed: "brought",
  eated: "ate", drinked: "drank", writed: "wrote", speaked: "spoke", falled: "fell", feeled: "felt", keeped: "kept",
  sleeped: "slept", swimmed: "swam", telled: "told", winned: "won", knowed: "knew", growed: "grew", throwed: "threw",
  drawed: "drew", freezed: "froze", hided: "hid", maked: "made", sayed: "said", standed: "stood", understanded: "understood",
  gived: "gave", taked: "took", comed: "came", becomed: "became", beginned: "began", breaked: "broke", choosed: "chose",
  drived: "drove", fighted: "fought", finded: "found", forgetted: "forgot", getted: "got", holded: "held", losed: "lost",
  meaned: "meant", meeted: "met", readed: "read", rided: "rode", sended: "sent", shaked: "shook", shooted: "shot",
  sitted: "sat", spended: "spent", stealed: "stole", sticked: "stuck", striked: "struck", sweared: "swore", weared: "wore",
  leaved: "left", selled: "sold", seeked: "sought", flied: "flew", hurted: "hurt", hitted: "hit", costed: "cost",
  shrinked: "shrank", blowed: "blew", bited: "bit", leaded: "led", seeked: "sought", digged: "dug",
  deers: "deer", sheeps: "sheep", photoes: "photos", pianoes: "pianos", loafs: "loaves", boxs: "boxes", busses: "buses",
  traffics: "traffic", rusts: "rust", luggages: "luggage", furnitures: "furniture", researches: "research",
  wendesday: "wednesday", pronounciation: "pronunciation", exeptional: "exceptional", exeptionally: "exceptionally",
  womans: "women", mans: "men", childs: "children", mouses: "mice", foots: "feet", tooths: "teeth", gooses: "geese",
  persons: "persons", sheeps: "sheep", fishs: "fish", knifes: "knives", wifes: "wives", lifes: "lives", leafs: "leaves",
  wolfs: "wolves", thiefs: "thieves", halfs: "halves", shelfs: "shelves", potatos: "potatoes", tomatos: "tomatoes",
};
delete EN_MISSPELLINGS.persons;
delete EN_MISSPELLINGS.neighbour;
delete EN_MISSPELLINGS.alright;

// Simple past typed where the participle goes ("I have ate").
const EN_PAST_TO_PARTICIPLE = {
  ate: "eaten", went: "gone", saw: "seen", did: "done", wrote: "written", took: "taken", gave: "given", spoke: "spoken",
  drank: "drunk", ran: "run", came: "come", began: "begun", broke: "broken", chose: "chosen", drove: "driven", forgot: "forgotten",
  knew: "known", rode: "ridden", rang: "rung", sang: "sung", swam: "swum", threw: "thrown", wore: "worn", grew: "grown",
  flew: "flown", drew: "drawn", fell: "fallen", stole: "stolen", hid: "hidden", shook: "shaken", tore: "torn", woke: "woken",
  bit: "bitten", froze: "frozen", sank: "sunk", shrank: "shrunk", stank: "stunk", mistook: "mistaken", forgave: "forgiven",
};

// Real words that are usually a misspelled -ing form after "be".
const ING_TYPOS = { planing: "planning", stoping: "stopping", shoping: "shopping", geting: "getting", runing: "running", siting: "sitting", writting: "writing", comming: "coming" };
// Always capitalized; "may", "march", "august", "polish", "turkey" are left out.
const PROPER_WORDS = new Set([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "mondays", "tuesdays", "wednesdays", "thursdays", "fridays", "saturdays", "sundays",
  "january", "february", "april", "june", "july", "september", "october", "november", "december",
  "english", "french", "spanish", "german", "italian", "portuguese", "chinese", "japanese", "korean", "russian", "arabic", "dutch",
  "american", "british", "european", "african", "asian", "canadian", "australian", "mexican", "indian", "brazilian", "irish", "scottish",
  "christmas", "easter", "halloween", "thanksgiving",
]);
const UNCOUNTABLE = { informations: "information", advices: "advice", furnitures: "furniture", equipments: "equipment", knowledges: "knowledge", homeworks: "homework", luggages: "luggage", baggages: "baggage", feedbacks: "feedback", evidences: "evidence", softwares: "software", staffs: "staff" };
const NOT_PLURAL = /^(always|perhaps|sometimes|towards|afterwards|whereas|thus|yes|series|species|means|news|physics|mathematics|economics|politics|headquarters|lens|gas|bus|plus|chaos|minus|bonus|virus|campus|status|its|this|was|has|is|his|hers|ours|yours|theirs)$/;
const NUMBER_FOLLOWERS = /^(of|more|other|different|hundred|thousand|million|billion|dozen|times|new|good|great|best|big|small|main|major|last|next|first|extra|little|old|young|long|short|such|and|or|to|are|were|have|had|will|can|would|could|should|must|may|might|do|did|people|children|men|women|sheep|fish|deer|data|weeks|days|years|per|each|all|the|a|an|i|we|you|they|he|she|it|us|them)$/;

// Base verbs typed after "have" instead of the participle. Verbs that are
// also frequent nouns ("work", "call", "help", "change") are left out.
const PARTICIPLE_OF = {
  finish: "finished", decide: "decided", receive: "received", complete: "completed", arrive: "arrived",
  forget: "forgotten", eat: "eaten", see: "seen", go: "gone", write: "written", take: "taken", give: "given",
  speak: "spoken", ask: "asked", wait: "waited", try: "tried", buy: "bought", send: "sent",
  meet: "met", choose: "chosen", lose: "lost", forgive: "forgiven", begin: "begun",
  understand: "understood", become: "become", hear: "heard", tell: "told",
};

function ingForm(verb) {
  if (/ie$/.test(verb)) return `${verb.slice(0, -2)}ying`;
  if (/(ee|ye|oe)$/.test(verb)) return `${verb}ing`;
  if (/[^aeiou]e$/.test(verb)) return `${verb.slice(0, -1)}ing`;
  if (verb.length <= 4 && /^[^aeiou]*[aeiou][bdgmnprt]$/.test(verb)) return `${verb}${verb.slice(-1)}ing`;
  return `${verb}ing`;
}

const TOO_WORDS = /^(much|many|late|early|soon|bad|big|small|hard|far|long|often|fast|slow|expensive|cheap|hot|cold|tired|busy|young|old|good|difficult|easy|high|low|loud|quiet|close)$/;

function tokens(text) {
  const out = [];
  const re = /[\p{L}\p{N}]+(?:['’][\p{L}]+)?|[^\s\p{L}\p{N}]/gu;
  let m;
  while ((m = re.exec(text))) {
    out.push({ text: m[0], lower: m[0].toLowerCase().replace(/’/g, "'"), start: m.index, end: m.index + m[0].length });
  }
  return out;
}

const isPunct = (t) => !!t && /^[.,;:!?)]$/.test(t.text);

// `frequency(word)`: log frequency, 0 for unknown words.
// A match with `override` replaces Harper's overlapping reports.
export function englishRules(paragraph, existing, frequency = () => 0) {
  const toks = tokens(paragraph);
  const out = [];
  const overlaps = (a, b, list) => list.some((m) => m.offset < b && a < m.offset + m.length);
  const add = (start, end, replacement, message, { override = false, category = "grammar", keepCase = false } = {}) => {
    if ((!override && overlaps(start, end, existing)) || overlaps(start, end, out)) return;
    const word = paragraph.slice(start, end);
    const fixed = !keepCase && /^\p{Lu}/u.test(word) && replacement !== "I" ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
    out.push({
      override,
      offset: start,
      length: end - start,
      word,
      message,
      replacements: [fixed],
      ruleId: `FC_EN_${replacement.toUpperCase().replace(/[^A-Z]/g, "_")}`,
      category,
      label: category === "spelling" ? "Orthographe" : "Grammaire",
    });
  };

  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const prev = toks[i - 1];
    const next = toks[i + 1];
    const next2 = toks[i + 2];
    const clauseStart = !prev || isPunct(prev) || /^(and|but|so|because|if|when|then)$/.test(prev.lower);

    // "dont", "isnt", "im" -> "don't", "isn't", "I'm"
    const contraction = CONTRACTIONS.get(t.lower);
    if (contraction) add(t.start, t.end, contraction, "Apostrophe missing in this contraction.");

    // "Lets go" -> "Let's go" (only before a verb, at the start of a clause)
    if (clauseStart && t.lower === "lets" && next && LETS_VERBS.test(next.lower)) {
      add(t.start, t.end, "let's", "Did you mean “let's” (let us)?");
    }

    // "the children is" -> "are" (irregular plurals)
    if (IRREGULAR_PLURALS.test(t.lower) && next && /^(is|was|has)$/.test(next.lower) &&
        !(prev && /^(a|an|one|this|that)$/.test(prev.lower))) {
      const fix = { is: "are", was: "were", has: "have" }[next.lower];
      add(next.start, next.end, fix, `“${t.lower}” is plural: use “${fix}”.`);
    }

    // "thanks for you help" -> "your"
    if (t.lower === "you" && prev && /^(for|of|with|in|on|about|to)$/.test(prev.lower) && next && YOUR_NOUNS.test(next.lower)) {
      add(t.start, t.end, "your", "Did you mean the possessive “your”?");
    }

    // "really exited about" -> "excited"
    if (t.lower === "exited" && next && /^(about|for|to|that)$/.test(next.lower)) {
      add(t.start, t.end, "excited", "Did you mean “excited” (eager)? “Exited” means “went out”.");
    }

    // "need to discus", "to breath" -> the verb
    if (prev && /^(to|will|can|could|would|should|must|might|may|please|let's|lets)$/.test(prev.lower) && VERB_FOR_NOUN[t.lower]) {
      add(t.start, t.end, VERB_FOR_NOUN[t.lower], `After “${prev.lower}”, use the verb “${VERB_FOR_NOUN[t.lower]}”.`);
    }

    // "Your welcome", "your right" -> "you're"
    if (t.lower === "your" && next && /^(welcome|right|wrong|going|not|so|very|too|always|never|being|doing|getting|making|coming|the|a|an|kidding|joking|amazing|awesome|beautiful|crazy|lucky|sure|done|late|early)$/.test(next.lower) &&
        !(next.lower === "right" && next2 && /^(hand|side|arm|leg|eye|ear|foot|now)$/.test(next2.lower)) &&
        // ("Turn to your right": the side)
        !(next.lower === "right" && prev && /^(to|on|at|from|within)$/.test(prev.lower))) {
      add(t.start, t.end, "you're", "Did you mean “you're” (you are)?", { override: /^(the|a|an)$/.test(next.lower) });
    }

    // "will loose", "to loose" -> "lose"
    // ("I loose my keys", "they loose weight": a subject before it, or an object after it.)
    if (t.lower === "loose" && prev && (/^(will|to|not|don't|can|could|would|might|may|should|never|gonna|cannot|won't|didn't|must|i|you|we|they|always|often|sometimes|usually)$/.test(prev.lower) ||
        (next && /^(my|your|his|her|our|their|it|them|weight|control|money|time|track|interest|hope|sleep|everything|anything|focus)$/.test(next.lower) && !/^(a|the|too|so|very|come|comes|came|break|broke|let|cut|hang|set)$/.test(prev.lower)))) {
      add(t.start, t.end, next?.lower === "track" && /^(had|has|have|'ve|'d)$/.test(prev?.lower ?? "") ? "lost" : "lose", "Did you mean the verb “lose” (to misplace, to be defeated)?");
    }

    // "to many people", "I'm coming to." -> "too"
    if (t.lower === "to" && prev) {
      const atEnd = !next || isPunct(next);
      const beforeAdverb = next && TOO_WORDS.test(next.lower) &&
        (!next2 || isPunct(next2) || /^(people|things|times|of|to|for|and|now|today|tonight|outside|inside|here|there|lately|right|yet|but|so|in|at|on)$/.test(next2.lower));
      // "I want to come to." -> the verb already had its "to": this one is "too".
      // Same for "I'm going to the store to." ; but "I don't want to have to." is fine.
      // (Only after a place or "come"/"go": "time to adjust to" is a stranded preposition.)
      const secondTo = atEnd && toks.slice(Math.max(0, i - 5), i - 1).some((x) => x.lower === "to") &&
        /^(come|go|store|shop|park|beach|party|house|office|school|there|it|this|that|one|place|movies|cinema|gym|meeting|concert|show|game|class|work|home|mall|restaurant|bar|club|wedding|event)$/.test(prev.lower) &&
        !/^(have|has|had|want|wants|need|needs|going|got|ought|used|like|love|try|able|plan|hope|mean|meant|supposed|allowed)$/.test(prev.lower);
      // ("she's sensitive to cold": these adjectives take "to".)
      const takesTo = /^(sensitive|allergic|close|similar|used|kind|nice|open|due|next|equal|immune|prone|vulnerable|exposed|subject|related|addicted|attached|accustomed|according|opposed|married|engaged|polite|rude|mean|loyal|grateful|new|available|important|useful|harmful|essential|central|crucial|thanks)$/.test(prev?.lower ?? "") ||
        // ("reduce the heat to low": a setting.)
        toks.slice(Math.max(0, i - 4), i).some((x) => /^(reduce|reduced|turn|turned|set|lower|lowered|raise|raised|increase|increased|bring|adjust|change|changed|switch|drop|dropped|cut|go|goes|went|move|moved|slide)$/.test(x.lower));
      if (!takesTo && ((atEnd && /^(me|you|him|her|us|them|it|this|that|one|i|we|they|he|she)$/.test(prev.lower)) || beforeAdverb || secondTo)) {
        add(t.start, t.end, "too", "Did you mean “too” (also, excessively)?");
      }
      // "I have to cats" -> two (a plural noun, not a verb, follows)
      if (next && /^(have|has|had|got|need|needs|bought|buy|want|wants|with|only|about|for|ate|saw)$/.test(prev.lower) &&
          /^\p{Ll}+s$/u.test(next.text) && !/(ss|us|is)$/.test(next.lower) && (!next2 || isPunct(next2) || /^(and|or|at|in|on|but)$/.test(next2.lower)) &&
          frequency(next.lower.slice(0, -1)) >= 3.5) {
        add(t.start, t.end, "two", "Did you mean the number “two”?");
      }
    }

    // "I'd rather walk then drive", "more then ten" -> than
    // (The comparison word must be in the same phrase: not "rather, and then".)
    let comparison = false;
    for (let k = i - 1; k >= Math.max(0, i - 4); k--) {
      if (isPunct(toks[k]) || /^(and|or|but|so|team's)$/.test(toks[k].lower)) break;
      if (/^(rather|more|less|better|worse|different|fewer|bigger|smaller|older|younger|faster|slower|higher|lower|longer|shorter|easier|harder|cheaper|larger)$/.test(toks[k].lower)) comparison = true;
    }
    if (t.lower === "then" && comparison) {
      add(t.start, t.end, "than", "Comparisons take “than”, not “then”.");
    }

    // "I except your apology" -> accept
    if (t.lower === "except" && prev && /^(i|you|we|they|will|to|can|could|would|should|please|must|not|don't|didn't|can't|cannot|won't|couldn't|wouldn't|shouldn't|gladly|happily)$/.test(prev.lower)) {
      add(t.start, t.end, "accept", "Did you mean the verb “accept” (to agree to take)?");
    }

    // "I don't know weather he's coming" -> whether
    if (t.lower === "weather" && prev && !/^(the|this|that|bad|good|nice|cold|hot|warm|some|any|of|in|great|lovely|terrible|our|your|my|their|what)$/.test(prev.lower) &&
        next && /^(or|he|she|it|they|we|you|i|he's|she's|it's|they're|we're|you're|i'm|to|not|there|this|that)$/.test(next.lower)) {
      add(t.start, t.end, "whether", "Did you mean “whether” (if)?");
    }

    // "Were are you going?" -> Where ; "Where going to the beach" -> We're
    if (clauseStart && t.lower === "were" && next && /^(are|is|do|does|did|was|were|can|will|should|have|has)$/.test(next.lower)) {
      add(t.start, t.end, "where", "Did you mean “where” (which place)?");
    }
    // "colour, where all references come back to purple": relative "where", not "we're"
    const whereAllNoun = next?.lower === "all" && next2 && !isPunct(next2) && !/(ing|ed)$|^(set|done|ready|here|there|good|fine|sorry|together|in|out|back|over|gone|alone|okay|ok|right|wrong|safe|late|home)$/.test(next2.lower);
    if (clauseStart && t.lower === "where" && next && !whereAllNoun && /^(going|coming|leaving|having|trying|planning|getting|doing|staying|waiting|looking|moving|working|late|here|done|ready|sorry|fine|not|so|all|happy|back|almost|still|always|never|on|off|out|lost|good|okay|ok)$/.test(next.lower)) {
      add(t.start, t.end, "we're", "Did you mean “we're” (we are)?");
    }

    // "There coming tomorrow" -> They're
    if (clauseStart && t.lower === "there" && next && /^(coming|going|leaving|doing|trying|getting|having|making|saying|looking|waiting|playing|working|planning|not|so|always|never|really)$/.test(next.lower) &&
        !(next2 && /^(to|be|is)$/.test(next2.lower) && /^(not|so|always|never|really)$/.test(next.lower))) {
      add(t.start, t.end, "they're", "Did you mean “they're” (they are)?");
    }

    // "Whose coming tonight?" -> Who's
    if (t.lower === "whose" && next && /^(\p{Ll}+ing|been|got|there|that|this|not|gonna)$/u.test(next.lower) && !/^(thing|king|ring|wing|building|wedding|meeting|feeling|morning|evening|painting|clothing|ceiling|darling|sibling|everything|something|nothing|anything)$/.test(next.lower)) {
      add(t.start, t.end, "who's", "Did you mean “who's” (who is)?");
    }

    // "Is this you're bag?" -> your (a noun follows, then the sentence ends)
    if (t.lower === "you're" && next && /^\p{Ll}+$/u.test(next.text) && !/(ing|ed|ly)$/.test(next.lower) &&
        // A question ("Is this you're bag?") or a verb after the noun ("you're car is red").
        !YOURE_FOLLOWERS.test(next.lower) && next2 && (next2.text === "?" || /^(is|was|are|were|has|looks)$/.test(next2.lower)) &&
        frequency(next.lower) >= 3) {
      add(t.start, t.end, "your", "Did you mean the possessive “your”?", { override: true });
    }

    // "Don't brake it" -> break (a car brakes; you break things)
    if (/^(brake|brakes|braking)$/.test(t.lower) && next && /^(it|this|that|them|my|your|his|her|our|their|anything|something|everything|up|down|apart|free|out|into|the|a|an|me|him|us|news|records?)$/.test(next.lower) &&
        !(next2 && /^(pedal|pedals|pads?|lights?|fluid|system|discs?|line)$/.test(next2.lower))) {
      const fix = { brake: "break", brakes: "breaks", braking: "breaking" }[t.lower];
      add(t.start, t.end, fix, `Did you mean “${fix}” (to smash, to split)? “${t.lower}” is about slowing a vehicle.`);
    }

    // "some advise" -> advice (the noun)
    if (t.lower === "advise" && prev && /^(some|any|your|my|good|great|the|of|for|piece|his|her|their|our|bad|no|expert|legal|medical)$/.test(prev.lower)) {
      add(t.start, t.end, "advice", "The noun is “advice”; “advise” is the verb.");
    }

    // "This are" -> "These are" ; "These is" -> "This is"
    if (clauseStart && t.lower === "this" && next && /^(are|were)$/.test(next.lower)) {
      add(t.start, t.end, "these", "“This” is singular: use “these” with “are”.");
    }
    if (clauseStart && t.lower === "these" && next && /^(is|was)$/.test(next.lower)) {
      add(t.start, t.end, "this", "“These” is plural: use “this” with “is”.");
    }

    // "Me and him went" -> "He and I went"
    if (clauseStart && t.lower === "me" && next?.lower === "and" && next2 && SUBJECT_FOR[next2.lower] && toks[i + 3] && !isPunct(toks[i + 3])) {
      const other = SUBJECT_FOR[next2.lower];
      add(t.start, next2.end, `${other} and I`, "Use subject pronouns before a verb: “he and I”, “she and I”.");
    }
    // "Me and my friend went" -> "My friend and I went"
    const toks3 = toks[i + 3];
    if (clauseStart && t.lower === "me" && next?.lower === "and" && next2 && /^(my|his|her|our|their|the)$/.test(next2.lower) &&
        toks3 && /^\p{Ll}+$/u.test(toks3.text) && toks[i + 4] && /^(went|are|were|have|had|will|would|can|could|did|do|got|came|saw|made|took|left|met|played|decided|love|like)$/.test(toks[i + 4].lower)) {
      add(t.start, toks3.end, `${next2.lower} ${toks3.text} and I`, "Before a verb, put yourself last and use “I”: “my friend and I”.");
    }

    // "She can sings" -> sing (base form after a modal)
    if (prev && /^(can|could|will|would|should|must|might|may|shall|cannot|can't|won't|wouldn't|shouldn't|couldn't|mustn't|don't|doesn't|didn't)$/.test(prev.lower) &&
        /^\p{Ll}+s$/u.test(t.text) && !/(ss|us|is|ous)$/.test(t.lower) && !NOT_PLURAL.test(t.lower) &&
        !/^(always|sometimes|perhaps|towards|as|has|was|does|goes|less|unless|thus|plus|yes|news|this|its|his|hers|ours|yours|theirs|us)$/.test(t.lower)) {
      const bases = /ies$/.test(t.lower) ? [`${t.lower.slice(0, -3)}y`] :
        /(ch|sh|ss|x|o)es$/.test(t.lower) ? [t.lower.slice(0, -2)] : [t.lower.slice(0, -1)];
      const base = bases.find((b) => frequency(b) >= 3.5 && frequency(b) > frequency(t.lower));
      if (base) {
        add(t.start, t.end, base, `After “${prev.lower}”, use the base form of the verb: “${base}”.`);
      }
    }

    // "Where is you going?" -> are
    if (/^(is|was)$/.test(t.lower) && next?.lower === "you" && prev && /^(where|what|how|why|when|who)$/.test(prev.lower)) {
      add(t.start, t.end, t.lower === "is" ? "are" : "were", "With “you”, use “are” / “were”.");
    }

    // "three peoples" -> people
    if (t.lower === "peoples" && prev && /^(two|three|four|five|six|seven|eight|nine|ten|many|few|several|some|these|those|most|more|other|young|old|\d+)$/.test(prev.lower)) {
      add(t.start, t.end, "people", "“People” is already plural.", { override: true });
    }

    // "Every students" -> student
    if (prev && /^(every|each)$/.test(prev.lower) && /^\p{Ll}+s$/u.test(t.text) && !/(ss|us|is)$/.test(t.lower) && !NOT_PLURAL.test(t.lower)) {
      const single = /ies$/.test(t.lower) ? `${t.lower.slice(0, -3)}y` : t.lower.slice(0, -1);
      if (frequency(single) >= 3.5) add(t.start, t.end, single, `After “${prev.lower}”, the noun is singular.`);
    }

    // "I have finish my work" -> finished
    if (prev && /^(have|has|had|'ve|i've|we've|you've|they've)$/.test(prev.lower) && PARTICIPLE_OF[t.lower] &&
        (!toks[i - 2] || /^(i|you|we|they|he|she|it|already|just|never)$/.test(toks[i - 2].lower) || /'ve$/.test(prev.lower))) {
      add(t.start, t.end, PARTICIPLE_OF[t.lower], `After “${prev.lower}”, use the past participle: “${PARTICIPLE_OF[t.lower]}”.`);
    }

    // "I think its going to rain" -> it's (never a possessive before these)
    if (t.lower === "its" && next) {
      const afterAdj = !next2 || isPunct(next2) || /^(to|that|for|when|if|because|outside|inside|today|tonight|here|now|again|in|out|and|but|so|at|right)$/.test(next2.lower);
      if (/^(going|getting|raining|snowing|been|not|ok|okay|a|an|the|my|your|our|just|already|about|too)$/.test(next.lower) ||
          (afterAdj && /^(fine|important|possible|impossible|nice|great|cold|hot|late|early|true|hard|easy|good|bad|done|ready|free|normal|weird|funny|sad|amazing|awesome|ok|okay)$/.test(next.lower))) {
        add(t.start, t.end, "it's", "Did you mean “it's” (it is, it has)? “Its” is the possessive.");
      }
    }

    // "Who's book is this?" -> Whose (who's + noun + be)
    if ((t.lower === "who's") && next && next2 && /^(is|are|was|were)$/.test(next2.lower) &&
        /^\p{Ll}+$/u.test(next.text) && !/ing$/.test(next.lower) &&
        !/^(been|that|the|a|an|this|there|here|it|not|still|ready|in|on|at|now|really|also|always|never|next|first|last|online|available|responsible|right|wrong|going)$/.test(next.lower)) {
      add(t.start, t.end, "whose", "Did you mean the possessive “whose”? “Who's” means “who is”.");
    }

    // "monday", "english" -> capitalized (days, months, languages, holidays)
    if (/^\p{Ll}/u.test(t.text) && PROPER_WORDS.has(t.lower) && !(prev?.text === "-" || next?.text === "-")) {
      add(t.start, t.end, t.text[0].toUpperCase() + t.text.slice(1), "Days, months, languages and nationalities take a capital letter.", { override: true, category: "spelling", keepCase: true });
    }

    // "informations", "advices" -> uncountable nouns
    if (UNCOUNTABLE[t.lower]) {
      add(t.start, t.end, UNCOUNTABLE[t.lower], `“${UNCOUNTABLE[t.lower]}” is uncountable: it has no plural.`, { override: true });
    }

    // "I am agree" -> "I agree"
    if (/^(am|is|are|'m|'re)$/.test(t.lower) && next && /^(agree|disagree)$/.test(next.lower) && prev) {
      const subjectThird = /^(he|she|it|everyone|everybody|nobody|someone|this|that)$/.test(prev.lower);
      add(t.start, next.end, subjectThird ? `${next.lower}s` : next.lower, "“Agree” is a verb: no “be” before it.");
    }

    // "Everyone are welcome" -> is
    if (prev && /^(everyone|everybody|someone|somebody|nobody|anyone|anybody|everything|nothing|something|each)$/.test(prev.lower) &&
        /^(are|were|have)$/.test(t.lower) && !(toks[i - 2] && /^(of|for|to|with)$/.test(toks[i - 2].lower))) {
      const fix = { are: "is", were: "was", have: "has" }[t.lower];
      add(t.start, t.end, fix, `“${prev.lower}” is singular: use “${fix}”.`);
    }

    // "The documents was sent" -> were (determiner + regular plural noun + singular verb)
    if (prev && toks[i - 2] && /^(the|these|those|my|our|your|his|her|their|all|some|many|both|several)$/.test(toks[i - 2].lower) && (!toks[i - 3] || isPunct(toks[i - 3]) || /^(and|but|so|because|if|when|that)$/.test(toks[i - 3].lower)) &&
        /^(was|is|has)$/.test(t.lower) && /^\p{Ll}+s$/u.test(prev.text) && !/(ss|us|is|ics|ews|ies|ws)$/.test(prev.lower) &&
        !NOT_PLURAL.test(prev.lower) && frequency(prev.lower.slice(0, -1)) >= 3 && frequency(prev.lower) >= 2 &&
        // ("in so many applications was": "so many", not the conjunction "so".)
        !(/^(many|few)$/.test(toks[i - 2].lower) && /^(so|too|how|as)$/.test(toks[i - 3]?.lower ?? ""))) {
      const fix = { was: "were", is: "are", has: "have" }[t.lower];
      add(t.start, t.end, fix, `“${prev.lower}” is plural: use “${fix}”.`);
    }

    // "I have three sister" -> sisters
    if (prev && /^(two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|several|many|few)$/.test(prev.lower) &&
        /^\p{Ll}+$/u.test(t.text) && !/s$/.test(t.lower) && !NUMBER_FOLLOWERS.test(t.lower) &&
        (!next || isPunct(next) || /^(in|at|on|from|who|that|to|of|is|are|was|were|with|for|ago|left|later)$/.test(next.lower))) {
      const plural = /[^aeiou]y$/.test(t.lower) ? `${t.lower.slice(0, -1)}ies` : /(ch|sh|x|s)$/.test(t.lower) ? `${t.lower}es` : `${t.lower}s`;
      if (frequency(plural) >= 3 && frequency(plural) > frequency(t.lower) - 2) {
        add(t.start, t.end, plural, `After “${prev.lower}”, the noun is plural.`);
      }
    }

    // "I look forward to hear from you" -> hearing
    // ("look forward to not having to", "to summer", "to more updates": no
    // verb there, "notting", "summering", "moring" are not words.)
    if (prev?.lower === "to" && toks[i - 2]?.lower === "forward" && toks[i - 3] && /^(look|looking|looks|looked)$/.test(toks[i - 3].lower) &&
        /^\p{Ll}+$/u.test(t.text) && !/ing$/.test(t.lower) && !/^(the|a|an|my|your|our|his|her|their|this|that|it|you|seeing|meeting|working|it|not|never)$/.test(t.lower) &&
        frequency(ingForm(t.lower)) >= 3) {
      add(t.start, t.end, ingForm(t.lower), "After “look forward to”, use the -ing form.");
    }

    // "We are planing a trip" -> planning ("planing" is gliding over water)
    if (prev && /^(am|is|are|was|were|be|been|being|i'm|we're|you're|they're|he's|she's|it's|not)$/.test(prev.lower) && ING_TYPOS[t.lower]) {
      add(t.start, t.end, ING_TYPOS[t.lower], `Did you mean “${ING_TYPOS[t.lower]}”?`);
    }

    // ---------- Known misspellings and regularized irregular forms ----------

    // "Febuary", "wich", "teached", "womans": the fix is known. Also catches
    // capitalized ones Harper skips as names ("Wensday").
    const known = EN_MISSPELLINGS[t.lower];
    if (known && /^[\p{L}]+$/u.test(t.text)) {
      // ("TOMOROW" -> "TOMORROW": a word in capitals keeps them.)
      const fix = t.text.length > 1 && t.text === t.text.toUpperCase() ? known.toUpperCase() : /^\p{Lu}/u.test(t.text) ? known[0].toUpperCase() + known.slice(1) : known;
      add(t.start, t.end, fix, `Did you mean “${fix}”?`, { override: true, category: "spelling", keepCase: true });
    }

    // ---------- Real-word confusions ----------

    const L1 = prev?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
    const atEnd = !next || isPunct(next);
    const confuse = (fix, message) => add(t.start, t.end, fix, message ?? `Did you mean “${fix}”?`, { override: true });

    // "I left my keys over their." -> there ; "They're car" -> Their ; "They're is" -> There
    if (t.lower === "their" && atEnd) confuse("there", "“Their” needs a noun after it: did you mean “there”?");
    if (t.lower === "they're" && next && /^(is|are|was|were|isn't|aren't|wasn't|weren't)$/.test(R1)) confuse("there");
    if (t.lower === "they're" && next && /^\p{Ll}+$/u.test(next.text) && !/(ing|ed|ly)$/.test(R1) && !YOURE_FOLLOWERS.test(R1) &&
        next2 && /^(is|was|are|were|has|have|looks|seems|broke|needs)$/.test(R2) && frequency(R1) >= 3) {
      confuse("their", "Did you mean the possessive “their”?");
    }
    // "I think there going to be late" -> they're
    if (t.lower === "there" && next && /^(going|coming|leaving|doing|trying|getting|having|making|saying|looking|waiting|playing|working|planning|not|so|always|never|really|late|right|wrong|here|done|ready|busy|sure)$/.test(R1) &&
        prev && /^(think|thought|hope|guess|know|knew|sure|say|said|that|because|if|when|but|and|so|maybe|probably)$/.test(L1) &&
        !(next2 && /^(to|be|is)$/.test(R2) && /^(not|so|always|never|really)$/.test(R1))) {
      confuse("they're", "Did you mean “they're” (they are)?");
    }
    // "We have too cats" -> two
    if (t.lower === "too" && prev && /^(have|has|had|got|need|bought|buy|want|with|only|about|for|ate|saw|the|these|those|my|our)$/.test(L1) &&
        next && /^\p{Ll}+s$/u.test(next.text) && !/(ss|us|is)$/.test(R1) && (!next2 || isPunct(next2) || /^(and|or|at|in|on|but|of)$/.test(R2)) &&
        frequency(R1.slice(0, -1)) >= 3.5) {
      confuse("two", "Did you mean the number “two”?");
    }
    // "Everyone came accept Tom" -> except
    if (t.lower === "accept" && prev && (/^(came|went|arrived|left|everyone|everybody|all|everything|nobody|anyone|anything|everywhere|always|nothing|ate|finished|liked|loved|attended)$/.test(L1) ||
        (/ed$/.test(L1) && next && /^\p{Lu}/u.test(next.text)))) {
      confuse("except", "Did you mean “except” (but, apart from)?");
    }
    // "These trousers are too lose" -> loose
    if (t.lower === "lose" && prev && /^(too|so|very|quite|bit|come|came|comes|break|broke|let|cut|hang|set|is|are|was|were|feel|feels|felt|run|ran|got|get|getting)$/.test(L1) && atEnd) {
      confuse("loose", "Did you mean “loose” (not tight)? “Lose” means to misplace.");
    }
    // quiet / quite
    if (t.lower === "quite" && prev && /^(be|is|was|keep|stay|very|so|too|stayed|remain|completely|been|being|totally|kept)$/.test(L1) &&
        (atEnd || /^(during|please|in|at|and|for|now|while|until|here|there)$/.test(R1))) {
      confuse("quiet", "Did you mean “quiet” (silent)?");
    }
    if (t.lower === "quiet" && next && /^(good|nice|well|sure|right|a|an|interesting|big|small|hard|easy|fast|often|late|early|bad|long|far|close|simple|different|old|new|expensive|cheap|funny|tired|busy|happy|sad|lot|clear|possible|likely|cold|hot|strong|true)$/.test(R1) &&
        !(prev && /^(a|the|very|so|too|be|keep|stay|it|this|that|and)$/.test(L1))) {
      confuse("quite", "Did you mean “quite” (fairly, very)?");
    }
    // principal / principle
    if (t.lower === "principle" && prev && /^(school|vice|assistant|head|deputy|the school)$/.test(L1)) confuse("principal", "The head of a school is the “principal”.");
    if (t.lower === "principal" && prev && /^(of|in|on)$/.test(L1) && atEnd) confuse("principle", "A rule or belief is a “principle”.");
    // stationary / stationery
    if (t.lower === "stationary" && ((prev && /^(office|writing|school|some|new|buy|bought|of)$/.test(L1)) || /^(for|supplies|shop|store|items)$/.test(R1)) &&
        !/^(bike|bicycle|car|vehicle|object|position|front|wave|point|state|engine)$/.test(R1)) {
      confuse("stationery", "Paper and pens are “stationery”; “stationary” means not moving.");
    }
    // complement / compliment
    if (/^complement(s)?$/.test(t.lower) && (toks.slice(Math.max(0, i - 3), i).some((x) => /^(nice|kind|lovely|sweet|thanks|thank|nicest|best|great|big|many|huge)$/.test(x.lower)) ||
        (/^on$/.test(R1) && /^(my|your|his|her|their|the|our)$/.test(R2))) && !/^(to|of|for)$/.test(R1)) {
      confuse(t.lower.endsWith("s") ? "compliments" : "compliment", "Praise is a “compliment”.");
    }
    // desert / dessert
    if (t.lower === "desert" && ((prev && /^(for|eat|ate|had|order|ordered|some|delicious|favorite|favourite|chocolate|the)$/.test(L1) && (atEnd || /^(menu|spoon|wine|fork|plate|was|is|and)$/.test(R1)) &&
        !/^(the|a)$/.test(L1)) || /^(menu|spoon|wine|fork|plate)$/.test(R1))) {
      confuse("dessert", "The sweet course is “dessert”.");
    }
    // "She lead the team last year" -> led
    if (t.lower === "lead" && prev && /^(he|she|it)$/.test(L1) && next && !/^(to)$/.test(R1)) confuse("led", "Past tense of “lead”: “led”.");
    // "We past the museum" -> passed
    if (t.lower === "past" && prev && /^(i|we|they|you|he|she|it|just|already|finally)$/.test(L1) && next && /^(the|a|an|my|by|it|him|her|them|away|out|our|your|his|their|me|us)$/.test(R1)) {
      confuse("passed", "The verb is “passed”.");
    }
    // piece / peace
    if (t.lower === "piece" && next?.lower === "and" && /^(quiet|love)$/.test(R2)) confuse("peace");
    if (t.lower === "peace" && R1 === "of" && /^(cake|pie|pizza|paper|bread|wood|furniture|art|music|cheese|chocolate|land|evidence|information|advice|equipment|jewelry|the|my|your|it|that|this|toast|meat|fruit|work|news|software)$/.test(R2)) {
      confuse("piece", "A part of something is a “piece”.");
    }
    // "take a brake" -> break
    if (t.lower === "brake" && ((prev && /^(lunch|coffee|summer|spring|winter|christmas|tea|easter)$/.test(L1)) ||
        (L1 === "a" && toks[i - 2] && /^(take|took|taking|takes|need|needs|have|having|had|deserve|short|quick|little)$/.test(toks[i - 2].lower)))) {
      confuse("break", "A pause is a “break”.");
    }
    // hear / here
    if (t.lower === "hear" && prev && /^(over|come|right|in|out|from|near)$/.test(L1) && (atEnd || /^(and|now|to|please|quickly|for|with|then)$/.test(R1))) confuse("here", "Did you mean “here” (this place)?");
    if (t.lower === "here" && prev && /^(didn't|can't|can|couldn't|could|to|will|won't|cannot|i|you|we|they|did|don't|doesn't)$/.test(L1) &&
        next && /^(you|me|him|her|them|it|that|the|anything|what|about|from|a|an|this|those|these|everything|nothing|something)$/.test(R1) &&
        // ("Were you here the whole time?": the place, a question with "be".)
        !(/^(i|you|we|they)$/.test(L1) && /^(were|was|are|is|am|be|been|weren't|aren't|wasn't|isn't)$/.test(toks[i - 2]?.lower ?? "")) &&
        !(R1 === "the" && /^(whole|entire|same|other|first|last|next|day|night|morning|week)$/.test(next2?.lower ?? ""))) {
      confuse("hear", "Did you mean “hear” (with your ears)?");
    }
    // "I no the answer" -> know
    if (t.lower === "no" && prev && /^(i|you|we|they|don't|didn't|doesn't|to|not)$/.test(L1) &&
        next && /^(the|that|what|how|why|where|when|who|it|him|her|them|you|about|if|whether|anything|everything|this)$/.test(R1)) {
      confuse("know", "Did you mean “know” (be aware)?");
    }
    // "What should I where to the wedding?" -> wear
    if (t.lower === "where" && prev && toks[i - 2] && /^(should|could|would|will|can|shall|might|must|to|i'll|gonna)$/.test(toks[i - 2].lower) && /^(i|you|we|they|he|she)$/.test(L1) &&
        next && /^(a|my|your|his|her|the|it|that|this|to|something|anything|on|tonight|today|tomorrow|for)$/.test(R1)) {
      confuse("wear", "Clothes: “wear”.");
    }
    // "Please right your name" -> write
    if (t.lower === "right" && prev && /^(please|to|will|can|should|must|i'll|could|would|don't|didn't|i|you|we|they|and)$/.test(L1) &&
        next && /^(your|my|a|the|down|it|me|him|her|them|back|an|this|that|something|an|letters|emails)$/.test(R1) &&
        !(next2 && /^(wrong|wrongs|ship|thing|answer|way|side|place|time|now|away|choice|person|one)$/.test(R2)) && !/^(is|are|was|be)$/.test(L1)) {
      confuse("write", "Did you mean “write” (with a pen)?");
    }
    // "I need to by some milk" -> buy
    if (t.lower === "by" && prev && /^(to|will|can|could|should|must|i'll|didn't|don't|gonna|wanna|let's)$/.test(L1) &&
        next && /^(some|a|an|the|me|it|them|new|more|one|two|tickets|food|milk|groceries|something|anything|her|him|us|you|my|your|his|our|their|this|that|these|those)$/.test(R1) &&
        toks[i - 2] && /^(need|needs|want|wants|going|have|has|had|forgot|went|go|plan|planning|like|wanted|needed|i|we|you|they|he|she|let's|time)$/.test(toks[i - 2].lower)) {
      confuse("buy", "Did you mean “buy” (purchase)?");
    }
    // "construction cite" -> site
    if (/^cites?$/.test(t.lower) && prev && /^(construction|web|building|camp|work|job|camping|archaeological|heritage|the|a|this|our|their|test)$/.test(L1) && !/^(the|a)$/.test(L1) || (/^cites?$/.test(t.lower) && /^(web)$/.test(L1))) {
      confuse(t.lower.endsWith("s") ? "sites" : "site", "A place is a “site”.");
    }
    // "Dogs are not aloud" -> allowed
    if (t.lower === "aloud" && prev && /^(not|are|is|be|been|were|was|isn't|aren't|wasn't|weren't|never|n't)$/.test(L1)) confuse("allowed", "Did you mean “allowed” (permitted)?");
    // through / threw
    // ("kicked it through the posts": "it" is an object there, not the subject.)
    if (t.lower === "through" && prev && /^(he|she|i|we|they|you)$/.test(L1) && (!toks[i - 2] || isPunct(toks[i - 2]) || /^(and|but|then|so|when|because)$/.test(toks[i - 2].lower)) && next && /^(the|a|it|his|her|my|away|up|out|them|him|me|our|their|your|stones|rocks)$/.test(R1)) {
      confuse("threw", "Past of “throw”: “threw”.");
    }
    if (t.lower === "threw" && prev && !/^(he|she|i|we|they|you|it|who|and|that)$/.test(L1) &&
        (/(ed|ing)$/.test(L1) || /^(went|ran|go|walk|run|drive|drove|fly|flew|get|got|come|came|pass|look|read|sailed|all|halfway|straight|right)$/.test(L1)) &&
        next && /^(the|a|an|it|my|your|our|their|this|that|town|traffic|security)$/.test(R1)) {
      confuse("through", "Did you mean “through” (from one side to the other)?");
    }
    // "can't bare the noise" -> bear
    if (t.lower === "bare" && prev && /^(can't|cannot|couldn't|to|can|could|won't|i|not)$/.test(L1) && next && /^(the|it|this|that|to|with|him|her|them|any|you|me|being|seeing|hearing)$/.test(R1)) {
      confuse("bear", "To tolerate is to “bear”.");
    }
    // "bus fair" -> fare
    if (t.lower === "fair" && prev && /^(bus|taxi|train|cab|subway|metro|airline|plane|return|single|tram|ferry|air)$/.test(L1)) confuse("fare", "The price of a ticket is the “fare”.");
    // "Our plain landed" -> plane
    if (t.lower === "plain" && next && /^(landed|took|takes|crashed|tickets|ticket|ride|flight|leaves|left|departs|lands|was|is|seat|journey)$/.test(R1) &&
        prev && /^(the|our|my|a|their|his|her|your)$/.test(L1) && !/^(text|english|white|yogurt|truth|sight)$/.test(R1)) {
      if (/^(landed|took|takes|crashed|tickets|ticket|ride|flight|leaves|left|departs|lands|seat|journey)$/.test(R1) || /(airport|flight|landed|pilot|takeoff|delayed)/.test(paragraph.toLowerCase())) confuse("plane", "An aircraft is a “plane”.");
    }
    // "lead roll" -> role
    if (t.lower === "roll" && ((prev && /^(lead|leading|main|key|important|major|starring|supporting|title)$/.test(L1)) || R1 === "model")) confuse("role", "A part in a play is a “role”.");
    // "heart and sole" -> soul
    if (t.lower === "sole" && ((L1 === "and" && toks[i - 2]?.lower === "heart") || /^(mate|mates|music|food|searching)$/.test(R1))) confuse("soul");
    // "Don't waist your money" -> waste
    if (t.lower === "waist" && ((next && /^(your|my|our|their|his|her|time|money|of|it|food|energy|away|any|no)$/.test(R1)) || (prev && /^(don't|to|a|such|will|won't|never|total|complete)$/.test(L1) && !/^(a|her|his|my|your)$/.test(L1)))) {
      confuse("waste", "Did you mean “waste” (use badly)?");
    }
    // "next weak" -> week
    if (t.lower === "weak" && prev && /^(next|last|this|per|every|each|a|one|two|three|that)$/.test(L1) && (atEnd || /^(ago|and|or|for|at|on|in|to|i|we|you)$/.test(R1)) && !/^(a)$/.test(L1)) {
      confuse("week", "Seven days make a “week”.");
    }
    if (t.lower === "weak" && L1 === "a" && /^(ago|later|from)$/.test(R1)) confuse("week", "Seven days make a “week”.");

    // ---------- Agreement ----------

    // "The list of items are" -> is ; "Neither of them are" -> is ; "Each of the students have" -> has
    if (/^(are|have|were|do)$/.test(t.lower)) {
      const fix = { are: "is", have: "has", were: "was", do: "does" }[t.lower];
      // "neither/either/each/one of (the) X are"
      let k = i - 1;
      while (k > i - 5 && k >= 0 && toks[k].lower !== "of") k--;
      const head = toks[k - 1];
      if (k >= 1 && toks[k].lower === "of" && head && /^(neither|either|each|one|list|set|box|bag|collection|pile|stack|group|series)$/.test(head.lower) &&
          (head.lower !== "group" && head.lower !== "series" || toks[k - 2]?.lower === "the") &&
          // ("a set of rules – were those of Eton": a dash or comma breaks the phrase.)
          !toks.slice(k + 1, i).some((x) => /^(who|that|which)$/.test(x.lower) || !/[\p{L}\p{N}]/u.test(x.text))) {
        add(t.start, t.end, fix, `The subject is “${head.lower}”: singular verb.`, { override: true });
      }
    }
    // "There is many reasons" -> are
    if (/^(is|was)$/.test(t.lower) && L1 === "there" && next && /^(many|several|few|two|three|four|five|numerous|various|lots|plenty|loads|dozens|hundreds|thousands)$/.test(R1)) {
      add(t.start, t.end, t.lower === "is" ? "are" : "were", "The noun is plural: “there are”.", { override: true });
    }
    // "I have never ate sushi" -> eaten
    if (EN_PAST_TO_PARTICIPLE[t.lower] && prev && (/^(have|has|had|'ve|i've|we've|you've|they've|he's|she's|haven't|hasn't|hadn't)$/.test(L1) ||
        (/^(never|already|just|ever|not|always|recently|finally)$/.test(L1) && toks[i - 2] && /^(have|has|had|'ve|i've|we've|you've|they've|haven't|hasn't|hadn't)$/.test(toks[i - 2].lower)))) {
      add(t.start, t.end, EN_PAST_TO_PARTICIPLE[t.lower], `After “have”, use the past participle: “${EN_PAST_TO_PARTICIPLE[t.lower]}”.`, { override: true });
    }
    // "between you and I" -> you and me
    if (t.lower === "you" && next?.lower === "and" && toks[i + 2]?.text === "I" && prev && /^(between|for|with|to|from|like|than|about|of|at|behind|against|without)$/.test(L1)) {
      add(t.start, toks[i + 2].end, "you and me", "After a preposition, use “me”: “between you and me”.", { override: true, keepCase: true });
    }
    // "Myself and Sarah will" -> "Sarah and I"
    if (clauseStart && t.lower === "myself" && next?.lower === "and" && next2 && toks[i + 3] && !isPunct(toks[i + 3])) {
      add(t.start, next2.end, `${next2.text} and I`, "As a subject, use “I”, and put yourself last: “Sarah and I”.", { override: true, keepCase: true });
    }
    // "less people" -> fewer
    if (t.lower === "less" && next && (R1 === "people" || (/^\p{Ll}+s$/u.test(next.text) && !/(ss|us|is|ics|news)$/.test(R1) && frequency(R1.slice(0, -1)) >= 3.5 && !/^(than|and|of)$/.test(R1))) &&
        !NOT_PLURAL.test(R1)) {
      add(t.start, t.end, /^\p{Lu}/u.test(t.text) ? "Fewer" : "fewer", "With countable plurals, use “fewer”.", { override: true, keepCase: true });
    }
    // "I don't know nothing" -> anything
    if (/^(nothing|nobody|nowhere|no one)$/.test(t.lower) && toks.slice(Math.max(0, i - 3), i).some((x) => /^(don't|didn't|doesn't|can't|won't|isn't|aren't|wasn't|weren't|haven't|hasn't|couldn't|wouldn't|shouldn't|never|not)$/.test(x.lower))) {
      const fix = { nothing: "anything", nobody: "anybody", nowhere: "anywhere", "no one": "anyone" }[t.lower];
      add(t.start, t.end, fix, "Double negative: use “anything” after a negative verb.", { override: true });
    }
    // "I can't hardly hear you" -> can hardly
    if (/^(can't|couldn't|don't|didn't|won't|wouldn't|cannot)$/.test(t.lower) && next?.lower === "hardly") {
      const fix = { "can't": "can", cannot: "can", "couldn't": "could", "don't": "do", "didn't": "did", "won't": "will", "wouldn't": "would" }[t.lower];
      add(t.start, next.end, `${fix} hardly`, "“Hardly” is already negative.", { override: true });
    }

    // "I seen", "they done" -> "saw", "did"
    // ("Seldom have I seen", "Had they done": an inverted auxiliary before the subject.)
    if (prev && /^(i|you|we|they|he|she)$/.test(prev.lower) && (t.lower === "seen" || t.lower === "done") &&
        !/^(have|has|had|haven't|hasn't|hadn't)$/.test(toks[i - 2]?.lower ?? "")) {
      add(t.start, t.end, t.lower === "seen" ? "saw" : "did", `“${t.lower}” needs an auxiliary (“have ${t.lower}”); the simple past is “${t.lower === "seen" ? "saw" : "did"}”.`);
    }

    // ---------- More real-word confusions ----------

    const R3 = toks[i + 3]?.lower ?? "";
    const swap = (fix, message) => add(t.start, t.end, fix, message ?? `Did you mean “${fix}”?`, { override: true });
    if (t.lower === "sight" && /^(construction|building|camp|camping|web|work|job|archaeological|heritage|test)$/.test(L1)) swap("site", "A place is a “site”.");
    if (t.lower === "soul" && /^(owner|purpose|survivor|reason|responsibility|heir|provider|aim|source|exception|author|occupant)$/.test(R1)) swap("sole", "“Sole” means only, single.");
    if (t.lower === "weak" && /^(all|whole|entire|this|last|next)$/.test(L1) && (atEnd || /^(long|and|but|so|at|in|i|we)$/.test(R1))) swap("week", "Seven days make a “week”.");
    if (t.lower === "see" && /^(the|a|open)$/.test(L1) && (atEnd || /^(this|next|in|on|at|and|for|is|was|level|shore|breeze|water|view|side)$/.test(R1))) {
      swap("sea", "The ocean is the “sea”.");
    }
    if (t.lower === "meat" && ((L1 === "to" && /^(you|him|her|them|us|me|up|everyone|the|my|your)$/.test(R1)) || (/^(nice|pleased|glad|happy|great)$/.test(toks[i - 2]?.lower ?? "") && L1 === "to") || (R1 === "up"))) {
      swap("meet", "To see someone is to “meet”.");
    }
    if (/^flowers?$/.test(t.lower) && (/^(of|plain|wheat|corn|rice|almond|self-raising|all-purpose)$/.test(L1) && /(cups?|grams?|tablespoons?|g|kg|pound|ounces?|bag|plain|wheat|corn|rice|almond|self-raising|all-purpose)\s+(of\s+)?$/.test(paragraph.slice(0, t.start).toLowerCase()) ||
        /\b(bake|baking|dough|cake|bread|sugar|butter|eggs?|whisk|oven|bowl|recipe)\b/.test(paragraph.toLowerCase()) && /^(of|the|some|and|with)$/.test(L1) && !/\b(garden|bouquet|vase|pot|bloom|petals?)\b/.test(paragraph.toLowerCase()))) {
      swap(t.lower.endsWith("s") ? "flours" : "flour", "For baking, it is “flour”.");
    }
    if (t.lower === "male" && ((/^(the|my|your|e|e-|junk|voice|check|checked|by|in|post)$/.test(L1) && /^(arrive|arrived|came|come|is|was|yet|today|box|man|carrier|delivery)$/.test(R1)) || /^(box|carrier|man|delivery)$/.test(R1) && L1 !== "a")) {
      swap("mail", "Letters and parcels are “mail”.");
    }
    if (t.lower === "sweet" && /^(a|the|our|their|honeymoon|presidential|hotel|junior|executive|bridal)$/.test(L1) && (/hotel|room|booked|book|reserved|stay/.test(paragraph.toLowerCase())) && (atEnd || /^(at|in|for|with|on|was|is)$/.test(R1))) {
      swap("suite", "A set of hotel rooms is a “suite”.");
    }
    if (t.lower === "hole" && /^(the|a)$/.test(L1) && next && /^(pizza|cake|day|week|thing|time|world|family|team|class|night|weekend|book|bottle|story|year|month|life|place|house|city|country|point|morning|afternoon|evening|town|bag|box|meal)$/.test(R1)) {
      swap("whole", "Entire: “whole”.");
    }
    if (t.lower === "our" && ((/^(an|half|per|every|each|one)$/.test(L1) && (atEnd || /^(ago|later|or|and|of|to|before|after|in|from|long|away)$/.test(R1))) || (/^(\d+|two|three|four|five|24)$/.test(L1) && R1 === "ago"))) {
      swap("hour", "Sixty minutes make an “hour”.");
    }
    if (t.lower === "wood" && ((/^(i|you|we|they|he|she|it)$/.test(L1) && /^(like|love|be|have|go|not|never|rather|you|it|really|prefer|say|think|help)$/.test(R1)) || (clauseStart && /^(you|it|that|he|she|they)$/.test(R1) && /^(like|be|mind|have|help)$/.test(R2)))) {
      swap("would", "Did you mean “would”?");
    }
    if (t.lower === "worse" && /^(the)$/.test(L1) && next && toks.slice(i + 1, i + 5).some((x) => /^(ever|i've|i|we've|you've|of|in|possible)$/.test(x.lower))) {
      swap("worst", "The superlative is “the worst”.");
    }
    if (t.lower === "everyday" && (atEnd || /^(at|in|for|and|but|after|before|so|of|i|we|to)$/.test(R1)) && prev && !/^(an|the|my|your|our|their|his|her|its|this|that)$/.test(L1)) {
      swap("every day", "As an adverb (each day), write “every day”.");
    }
    if (t.lower === "were" && /^(sure|know|knew|wonder|wondering|ask|asked|remember|forgot|see|tell|idea|decide|is|that's)$/.test(L1) && next && /^(the|my|your|his|her|our|their|it|he|she|they|you|we|i|this|that|to)$/.test(R1) &&
        toks[i + 2] && /^(is|are|was|were|meeting|party|keys?|station|car|went|go|live|lives|stay)$/.test(R2)) {
      swap("where", "A place: “where”.");
    }
    if (t.lower === "steel" && ((L1 === "to" && /^(a|the|my|your|his|her|money|cars?|bikes?|it|them)$/.test(R1)) || /^(didn't|don't|won't|will|would|can)$/.test(L1))) swap("steal", "To take what is not yours: “steal”.");
    if (t.lower === "tail" && L1 === "fairy") swap("tale", "A story is a “tale”.");
    if (t.lower === "tails" && L1 === "fairy") swap("tales", "Stories are “tales”.");
    if (t.lower === "son" && /^(the)$/.test(L1) && /^(is|was)$/.test(R1) && /^(shining|out|hot|setting|rising|bright|up|down)$/.test(R2)) swap("sun", "The star is the “sun”.");
    if (t.lower === "son" && /^(the)$/.test(L1) && /^(shines|shone|rises|rose|sets|set|came|comes)$/.test(R1)) swap("sun", "The star is the “sun”.");

    // ---------- More agreement ----------

    // "The number of complaints have increased" -> has
    if (/^(have|are|were)$/.test(t.lower) && toks.slice(Math.max(0, i - 5), i).some((x, k, arr) => x.lower === "number" && arr[k - 1]?.lower === "the" && arr[k + 1]?.lower === "of")) {
      add(t.start, t.end, { have: "has", are: "is", were: "was" }[t.lower], "“The number of …” is singular.", { override: true });
    }
    // "Neither Tom nor Anna know" -> knows (the verb agrees with the nearest subject)
    if (prev && toks[i - 2]?.lower === "nor" && toks.slice(Math.max(0, i - 5), i - 2).some((x) => x.lower === "neither") &&
        /^\p{Lu}/u.test(prev.text) && /^[a-z]+$/.test(t.text) && !/s$/.test(t.lower) && frequency(`${t.lower}s`) >= 3 && !/^(will|can|could|should|would|must|might|may|did)$/.test(t.lower)) {
      add(t.start, t.end, /(ch|sh|x|o)$/.test(t.lower) ? `${t.lower}es` : `${t.lower}s`, "With “neither … nor”, the verb agrees with the nearest subject.", { override: true });
    }
    // "Her and I went" -> She and I
    if (clauseStart && /^(her|him)$/.test(t.lower) && next?.lower === "and" && /^(i|me)$/.test(R2) && toks[i + 3] && !isPunct(toks[i + 3])) {
      add(t.start, toks[i + 2].end, `${t.lower === "her" ? "She" : "He"} and I`, "Subject pronouns before a verb: “She and I”.", { override: true, keepCase: true });
    }
    // "badder" -> worse
    if (t.lower === "badder") swap("worse", "The comparative of “bad” is “worse”.");
    if (t.lower === "baddest") swap("worst", "The superlative of “bad” is “worst”.");
    if (t.lower === "gooder") swap("better", "The comparative of “good” is “better”.");
    // "Have you ate yet?" -> eaten
    if (EN_PAST_TO_PARTICIPLE[t.lower] && toks[i - 2] && /^(have|has|had|haven't|hasn't)$/.test(toks[i - 2].lower) && /^(you|we|they|i|he|she|it)$/.test(L1)) {
      add(t.start, t.end, EN_PAST_TO_PARTICIPLE[t.lower], `After “have”, use the past participle: “${EN_PAST_TO_PARTICIPLE[t.lower]}”.`, { override: true });
    }
    // "My brother and sister lives in Paris" -> live
    if (/^(my|our|your|his|her|their|the)$/.test(toks[i - 4]?.lower ?? "") && toks[i - 2]?.lower === "and" && fcIsNounLike(toks[i - 3], frequency) && fcIsNounLike(prev, frequency) &&
        (!toks[i - 5] || isPunct(toks[i - 5])) && /^(lives|works|is|was|has|likes|loves|wants|needs|plays|goes|does|comes|says|knows|thinks|lives)$/.test(t.lower)) {
      const plural = { is: "are", was: "were", has: "have", goes: "go", does: "do" }[t.lower] ?? t.lower.replace(/s$/, "");
      add(t.start, t.end, plural, "Two subjects joined by “and”: plural verb.", { override: true });
    }
    // "The news are bad" -> is
    if (/^(are|were|have)$/.test(t.lower) && L1 === "news" && /^(the|this|that|bad|good|latest|great)$/.test(toks[i - 2]?.lower ?? "")) {
      add(t.start, t.end, { are: "is", were: "was", have: "has" }[t.lower], "“News” is singular.", { override: true });
    }
    // "Yesterday we go to the zoo" -> went
    // ("I ordered it last Monday and I have not received it": a new clause, a present perfect.)
    if (/^(yesterday|last)$/.test(toks.find((x, k) => k < i - 1 && k >= Math.max(0, i - 4))?.lower ?? "") && /^(i|we|they|you|he|she)$/.test(L1) &&
        !/^(and|but|so|because|since|now|still)$/.test(toks[i - 2]?.lower ?? "") &&
        EN_PRESENT_TO_PAST[t.lower]) {
      add(t.start, t.end, EN_PRESENT_TO_PAST[t.lower], "A past event (“yesterday”): the simple past.", { override: true });
    }
    // "I'm agree" -> I agree
    if (t.lower === "i'm" && /^(agree|disagree)$/.test(R1)) add(t.start, next.end, `I ${R1}`, "“Agree” is a verb: no “am” before it.", { override: true, keepCase: true });

    roundThreeRules(toks, i, paragraph, add, frequency);
    roundFourRules(toks, i, paragraph, add, frequency);
    roundSevenRules(toks, i, paragraph, add, frequency);
    roundEightRules(toks, i, paragraph, add, frequency);
    roundNineRules(toks, i, paragraph, add, frequency);
    roundTenRules(toks, i, paragraph, add, frequency);
    roundElevenRules(toks, i, paragraph, add, frequency);
    roundTwelveRules(toks, i, paragraph, add, frequency);
  }

  // ---------- Phrases borrowed from other languages ----------
  for (const [re, fix, message] of EN_PHRASES) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(paragraph))) {
      const start = m.index + (m[1]?.length ?? 0);
      const text = m[0].slice(m[1]?.length ?? 0);
      const replacement = typeof fix === "function" ? fix(text) : fix;
      add(start, start + text.length, replacement, message, { override: true, keepCase: !/^\p{Lu}/u.test(text) });
    }
  }
  return out;
}

function fcIsNounLike(tok, frequency) {
  return !!tok && /^\p{Ll}+$/u.test(tok.text) && !/(ly|ing)$/.test(tok.lower) && frequency(tok.lower) >= 2.5;
}

const EN_PRESENT_TO_PAST = {
  go: "went", come: "came", see: "saw", eat: "ate", buy: "bought", have: "had", get: "got", take: "took", make: "made",
  meet: "met", visit: "visited", play: "played", watch: "watched", walk: "walked", stay: "stayed", find: "found", leave: "left",
};

// [regex (group 1 = text kept before the error), fix, message]
const EN_PHRASES = [
  [/(^|[^\p{L}])(explain|explains|explained|explaining) (me|him|her|us|them)\b/giu, (w) => w.replace(/ (\p{L}+)$/u, " to $1"), "One explains something to someone: “explain to me”."],
  [/(^|[^\p{L}])(?=(make|makes|made|making) (a|some) (photo|photos|picture|pictures)\b)(make|makes|made|making)/giu, (w) => ({ make: "take", makes: "takes", made: "took", making: "taking" })[w.toLowerCase()], "In English, you “take” a photo."],
  [/(^|[^\p{L}])married with\b/giu, "married to", "One is “married to” someone."],
  [/(^|[^\p{L}])(depends|depend|depending|depended) of\b/giu, (w) => w.replace(/ of$/i, " on"), "“Depend on”, not “depend of”."],
  [/(^|[^\p{L}])(borrow|borrows|borrowed)(?= (me|him|her|us|them|you)\b)/giu, (w) => ({ borrow: "lend", borrows: "lends", borrowed: "lent" })[w.toLowerCase()], "To give for a while is to “lend”; to “borrow” is to take."],
  [/(^|[^\p{L}])afraid from\b/giu, "afraid of", "One is “afraid of” something."],
  [/(^|[^\p{L}])responsible of\b/giu, "responsible for", "One is “responsible for” something."],
  [/(^|[^\p{L}])(waiting|wait|waited|waits)(?= (you|me|him|her|us|them)\b)/giu, (w) => `${w} for`, "One waits “for” someone."],
  [/(^|[^\p{L}])return back\b/giu, "return", "“Return” already means go back."],
  [/(^|[^\p{L}])insisted to (\p{L}+)/giu, (w) => { const verb = w.split(" ")[2]; return `insisted on ${verb.replace(/e$/, "")}ing`; }, "“Insist on doing”, not “insist to do”."],
  [/(^|[^\p{L}])(reached|reach|reaches) to (?=the|a|our|their|his|her|my)/giu, (w) => w.replace(/ to $/i, ""), "“Reach” takes no “to”."],
  [/(^|[^\p{L}])(discuss|discussed|discussing) about\b/giu, (w) => w.replace(/ about$/i, ""), "“Discuss” takes no “about”."],
  [/(^|[^\p{L}])(assist|assists|assisted|assisting) to(?= (a|an|the|this|that|my|our|your|his|her|their|several|many|every|all)( \p{L}+){0,2} (conference|conferences|meeting|meetings|class|classes|course|courses|concert|show|presentation|lecture|wedding|event|seminar|workshop|ceremony|match|game|mass|funeral|training|session|party|performance|webinar|talk|exhibition|festival|play|opera)\b)/giu, (w) => ({ assist: "attend", assists: "attends", assisted: "attended", assisting: "attending" })[w.split(" ")[0].toLowerCase()], "To be present at an event is to “attend” it; to “assist” is to help."],
  [/(^|[^\p{L}])(this|that) (kinds|types|sorts)(?= of\b)/giu, (w) => w.replace(/^(this|that)/i, (d) => ({ this: "these", that: "those" })[d.toLowerCase()]), "A plural noun takes “these” or “those”."],
  [/(^|[^\p{L}])(make|makes|made|making)(?= (my|your|his|her|our|their|the|his) homework\b)/giu, (w) => ({ make: "do", makes: "does", made: "did", making: "doing" })[w.toLowerCase()], "In English, you “do” your homework."],
  [/(^|[^\p{L}])(make|makes|made|making)(?= a (birthday )?party( for| at| on| this| next| tonight| tomorrow| to| with|[.,!?]|$))/giu, (w) => ({ make: "have", makes: "has", made: "had", making: "having" })[w.toLowerCase()], "In English, you “have” (or “throw”) a party."],
  [/(^|[^\p{L}])(suggested|suggest|suggests) (him|her|them|me|us) to\b/giu, (w) => w.replace(/ (him|her|them|me|us) to$/i, (_, p) => ` ${p === "me" ? "I" : p === "us" ? "we" : p === "him" ? "he" : p === "her" ? "she" : "they"}`), "“Suggest that he…”, not “suggest him to”."],
];

// ---------- Subject–verb agreement ----------

// Verbs whose base form is not also a past form ("cut", "put", "read" are left out).
const EN_VERBS = new Set(("say know seem explain forget make need want think believe understand go come take give eat drink " +
  "arrive leave teach speak bark love hate prefer enjoy agree remember live become bring buy sell send write tell ask try " +
  "sing swim wait appear belong contain depend deserve exist include involve mean own require suppose wish wonder feel " +
  "sound taste smell help keep hold lose win pay meet grow happen decide cause allow expect remain suggest consider " +
  "provide create build continue learn follow drive ride wash wear carry fix miss reach sleep start begin finish work " +
  "play cook look see get do have watch call talk walk run stop open close use find sit stand fly cry study worry hurry " +
  "apply reply deny annoy destroy stay pray travel visit listen answer notice realize recognize manage change move smile " +
  "laugh complain argue apologize promise refuse accept imagine admire attend avoid borrow lend check choose collect " +
  "compare count cover cross dance deliver describe design develop discover dream drop earn enter fail fill guess hope " +
  "improve invite join jump kiss knock like mention mind mix offer order organize paint pass plan plant point practice " +
  "prepare press prevent print produce protect pull push raise receive relax remove repeat rent repair rest return ring " +
  "rush save search serve share shout show sign smoke solve spell spend steal suffer support survive tend test thank " +
  "touch train translate trust turn type vote wake warn waste weigh whisper yell snore bite shine rain snow " +
  "fit cancel sign submit postpone rewrite reply review approve confirm update upload download install delete edit print " +
  "schedule book order deliver ship pack unpack charge pay invite attend join host email text call message share post " +
  "publish launch release test fix solve handle manage lead own run speak sell buy rent lend borrow owe earn spend save " +
  "invest hire fire promote train coach mentor support assist serve cook bake fry boil grill clean wash dry iron fold " +
  "sweep mop vacuum tidy repair paint build design plan organize arrange prepare decide choose agree refuse accept " +
  "reject deny admit confess explain describe discuss mention suggest recommend propose require request demand ask " +
  "answer respond complain argue apologize thank greet hug kiss smile laugh cry shout scream whisper sing dance play " +
  "watch listen read write draw paint study learn teach remember forget know understand believe doubt hope wish want " +
  "need prefer love like hate enjoy miss lose win beat finish start begin continue stop quit stay leave arrive return " +
  "travel drive ride walk run swim fly climb jump fall sit stand lie sleep wake rest relax worry care matter belong " +
  "seem appear look sound smell taste feel cost weigh measure contain include involve depend rely trust affect").split(" "));
// Also frequent nouns: the verb reading needs a verb-like word after it.
const EN_NOUN_VERBS = /^(work|play|cook|look|call|talk|walk|run|stop|open|close|use|change|smile|laugh|plan|hope|rest|return|report|order|offer|dream|dance|drink|help|sleep|start|finish|wish|need|love|watch|visit|show|sign|point|press|print|ring|rush|save|search|share|shout|smoke|spell|support|test|touch|train|trust|turn|type|vote|warn|waste|cover|cross|drop|fill|fix|guess|jump|kiss|knock|mix|paint|pass|plant|practice|repair|rent|study|travel|answer|notice|change|promise|design|dream|fly|cry|ride|drive|walk|swim|sing|wait|stand|rain|snow|bite|shine|taste|smell|sound|feel)$/;
const EN_AFTER_VERB = /^(a|an|the|my|your|his|her|our|their|its|this|that|these|those|some|any|all|every|me|you|him|us|them|it|to|at|in|on|for|with|about|from|into|like|so|very|really|too|well|hard|a|lot|much|more|here|there|home|back|out|up|down|off|over|away|late|early|fast|slowly|quickly|clearly|everything|something|anything|nothing|everyone|what|how|when|where|why|if|whether|money|time|people|good|bad|great|strange|weird|nice|tired|happy|sad|all|night|day|long|loudly|properly|perfectly|twice|once|again|together|alone|by|around|through|during|until|after|before|every)$/;
const EN_ADV = /^(always|never|often|usually|sometimes|really|still|just|also|only|rarely|seldom|generally|normally|actually|even|already|hardly|barely|truly|clearly|certainly|probably|definitely|typically|mostly|constantly|frequently|occasionally)$/;
const EN_INDEF = /^(everyone|everybody|nobody|someone|somebody|anyone|anybody|everything|nothing|something|anything)$/;
const EN_DET_SG = /^(a|an|this|that|every|each|one|another)$/;
const EN_DET_PL = /^(these|those|many|several|both|few|two|three|four|five|six|seven|eight|nine|ten)$/;
const EN_DET_ANY = /^(the|my|your|his|her|our|their|its)$/;
const EN_IRREG_PL = /^(people|children|men|women|police|feet|teeth|mice|geese|cattle|scissors|glasses|pants|jeans|trousers|shorts|clothes|goods|belongings|earnings|savings|stairs|headphones|earphones|pajamas|pyjamas|tongs|binoculars)$/;
// Collective or Latin nouns: both agreements are in use.
const EN_EITHER_NUMBER = /^(data|media|criteria|phenomena|bacteria|staff|crew|team|family|audience|committee|government|jury|couple|faculty|class|band|group|public|army|majority|minority|pair|series|species|means|headquarters|politics|statistics|percent|percentage|total|half|rest|none|all|most|some|any|kind|type|sort|variety|range|lot|lots|number|part|portion|third|quarter|handful|dozen|bit|amount|plenty|bunch|set)$/;
const EN_SUBJ_STOP = /^(to|i|you|he|she|it|we|they|who|which|whose|and|or|but|is|are|was|were|be|been|being|am|has|have|had|do|does|did|will|would|can|could|should|shall|may|might|must|not|there|here|than|as|if|when|because|so|then|me|him|us|them|what|where|how|why)$/;
const EN_PREP = /^(of|in|on|at|from|for|with|near|behind|inside|outside|under|about|between|among|without|across|around|into|over|after|before|during|through|throughout|within|against|towards|toward|via|per|like|including|than|beyond|below|above|along|beside|to)$/;
// Verbs whose past is the same word: "she read", "it cost", "he put" are past, not missing an -s.
const EN_SAME_PAST = /^(read|cut|put|set|hit|let|cost|hurt|quit|shut|spread|beat|bet|cast|burst|fit|split|upset|bid|broadcast|forecast|rid|shed|spit|thrust|wed)$/;
const EN_CLAUSE_OPENER = /^(because|if|when|while|although|though|since|so|but|that|think|thinks|thought|know|knew|said|says|hope|guess|believe|maybe|then|unless|until|once|whether|after|before|and)$/;
const EN_SUBJUNCTIVE = /^(suggest|suggests|suggested|recommend|recommends|recommended|insist|insists|insisted|demand|demands|demanded|require|requires|required|request|requests|requested|essential|important|necessary|vital|crucial|imperative|propose|proposed|proposes|urge|urged|ask|asked|lest)$/;

const isBoundary = (t) => !t || !/[\p{L}\p{N}]/u.test(t.text);

function enThirdPerson(v) {
  if (v === "have") return "has";
  if (/(s|sh|ch|x|z|o)$/.test(v)) return `${v}es`;
  if (/[^aeiou]y$/.test(v)) return `${v.slice(0, -1)}ies`;
  return `${v}s`;
}
function enBaseOfThird(w) {
  if (w === "has") return "have";
  const tries = [w.replace(/ies$/, "y"), w.replace(/es$/, ""), w.replace(/s$/, "")];
  return tries.find((b) => b !== w && EN_VERBS.has(b) && enThirdPerson(b) === w) ?? null;
}

// "sg", "pl" or null for a noun token.
function enNounNumber(tok, frequency) {
  const w = tok.lower;
  if (EN_EITHER_NUMBER.test(w)) return null;
  if (EN_IRREG_PL.test(w)) return "pl";
  if (NOT_PLURAL.test(w) || /(ss|us|is|ics|news)$/.test(w)) return "sg";
  if (/s$/.test(w)) {
    const sing = /ies$/.test(w) ? `${w.slice(0, -3)}y` : /(sh|ch|x|z|ss)es$/.test(w) ? w.slice(0, -2) : w.slice(0, -1);
    return frequency(sing) >= 3 ? "pl" : null;
  }
  return frequency(w) >= 2.5 && !/(ing|ed|ly)$/.test(w) ? "sg" : null;
}

// The subject before the verb at `vi`: { num: "sg" | "pl" | "i" } or null.
// Pronouns, "everyone", or a determiner + noun at the start of a clause, with
// prepositional phrases after the noun ("the price of these shoes").
function enSubject(toks, vi, frequency) {
  let e = vi - 1;
  while (e >= 0 && EN_ADV.test(toks[e].lower)) e--;
  if (e < 0) return null;
  const opens = (s, allowAnd) => {
    const p = toks[s - 1];
    if (toks.slice(Math.max(0, s - 4), s).some((x) => EN_SUBJUNCTIVE.test(x.lower))) return false;
    // "in so many applications": "so many", not the conjunction "so".
    if (/^(so|too|how|as)$/.test(p?.lower ?? "") && /^(many|few|much)$/.test(toks[s].lower)) return false;
    return isBoundary(p) || (EN_CLAUSE_OPENER.test(p.lower) && (allowAnd || !/^(and|that)$/.test(p.lower)));
  };
  const p = toks[e];
  if (/^(he|she|it)$/.test(p.lower)) return opens(e, p.lower !== "it") ? { num: "sg" } : null;
  if (/^(they|we)$/.test(p.lower)) return opens(e, true) ? { num: "pl" } : null;
  if (p.text === "I") return opens(e, true) ? { num: "i" } : null;
  for (let s = e; s >= Math.max(0, e - 9); s--) {
    const w = toks[s];
    if (!/^[\p{L}-]+$/u.test(w.text)) return null;
    const isDet = EN_DET_SG.test(w.lower) || EN_DET_PL.test(w.lower) || EN_DET_ANY.test(w.lower) || EN_INDEF.test(w.lower);
    if (isDet && opens(s, false)) {
      const words = toks.slice(s + 1, e + 1);
      // Lowercase words only: no names or titles ("The New York office").
      // (After a preposition, names are fine: "the price of the new GPUs".)
      const prepAt = words.findIndex((x) => EN_PREP.test(x.lower));
      if (words.some((x, k) => (prepAt < 0 || k < prepAt) && !/^[\p{Ll}-]+$/u.test(x.text) || EN_SUBJ_STOP.test(x.lower))) return null;
      if (EN_INDEF.test(w.lower)) return !words.length || EN_PREP.test(words[0].lower) ? { num: "sg" } : null;
      const firstPrep = words.findIndex((x) => EN_PREP.test(x.lower));
      const nounPart = firstPrep < 0 ? words : words.slice(0, firstPrep);
      const head = nounPart[nounPart.length - 1];
      // "One of my coworkers", "Each of the students": the pronoun is the subject.
      if (!head && /^(one|each|either|neither|every)$/.test(w.lower) && words[0]?.lower === "of") return { num: "sg" };
      if (!head || /(ing|ed|ly)$/.test(head.lower)) return null;
      // A noun phrase: no second determiner, no verb ("the method returns a").
      if (nounPart.some((x, k) => EN_DET_SG.test(x.lower) || EN_DET_ANY.test(x.lower) || EN_DET_PL.test(x.lower) || /(ed|ing|ly)$/.test(x.lower) ||
          /^(below|above|alone|together|again|too|also|first|last|next|here|there|now|today|yesterday|tomorrow|then|ago|later|earlier|before|after)$/.test(x.lower) ||
          (k < nounPart.length - 1 && enBaseOfThird(x.lower)))) return null;
      // The verb follows a noun, not a preposition or a determiner ("a drift in the point").
      if (EN_PREP.test(words.at(-1).lower) || EN_DET_ANY.test(words.at(-1).lower) || EN_DET_SG.test(words.at(-1).lower)) return null;
      // "Ten dollars is too much": an amount is singular.
      if (/^(dollars|euros|pounds|cents|years|hours|minutes|seconds|miles|kilometers|kilometres|percent|days|weeks|months|meters|metres|feet|inches|grams|kilos|liters|litres|gallons)$/.test(head.lower)) return null;
      let num = enNounNumber(head, frequency) ?? (enLooksPlural(head, frequency) ? "pl" : null);
      // "A lot of people", "the majority of students": the noun after "of" decides.
      if (/^(lot|lots|majority|bunch|plenty|half|rest|none|most|some|all|any)$/.test(head.lower) && words[firstPrep]?.lower === "of") {
        const after = words.slice(firstPrep + 1);
        const nextPrep = after.findIndex((x) => EN_PREP.test(x.lower));
        const inner = (nextPrep < 0 ? after : after.slice(0, nextPrep)).at(-1);
        num = inner ? enNounNumber(inner, frequency) : null;
      }
      if (!num) return null;
      // "The team are travelling", "the neighbourhood watch are meeting": a collective noun
      // takes either number (British English): neither is flagged.
      if (num === "sg" && /^(team|family|staff|committee|government|council|board|band|crew|club|watch|group|class|audience|jury|police|company|firm|management|couple|public|crowd|squad|army|choir|orchestra|panel|union|party|society|department|school|cabinet|community|faculty|gang|herd|majority|minority|navy|parliament|press|youth)$/.test(head.lower)) return null;
      if (EN_DET_SG.test(w.lower) && num === "pl" && /^(this|that)$/.test(w.lower)) return null;
      if (EN_DET_PL.test(w.lower) && num === "sg") return null;
      return { num };
    }
    if (EN_SUBJ_STOP.test(w.lower)) return null;
  }
  return null;
}

const EN_PROFESSIONS = /^(engineer|doctor|teacher|nurse|lawyer|architect|student|developer|designer|accountant|artist|actor|actress|writer|journalist|programmer|dentist|pharmacist|scientist|chef|waiter|waitress|consultant|translator|photographer|musician|pilot|mechanic|electrician|plumber|farmer|firefighter|secretary|receptionist|cashier|analyst|researcher|professor|surgeon|veterinarian|psychologist|therapist|economist|entrepreneur|freelancer|intern|banker|baker|butcher|carpenter|lecturer|manager|director|officer|soldier|policeman|salesman|editor|programmer|tutor|volunteer)$/;
const EN_UNCOUNT_STRICT = /^(news|advice|weather|information|furniture|homework|luggage|baggage|equipment|feedback|traffic|knowledge|evidence|machinery|garbage|rubbish|scenery|vocabulary|fun|progress|research|software|jewelry|jewellery|mail|rice|money)$/;
const EN_GERUND_VERBS = /^(enjoy|enjoys|enjoyed|enjoying|avoid|avoids|avoided|avoiding|finish|finished|finishes|consider|considered|considering|considers|mind|minds|minded|keep|keeps|kept|suggest|suggested|suggests|recommend|recommended|recommends|practice|practiced|practise|quit|quits|deny|denied|denies|risk|risked|miss|missed|misses|imagine|imagined|admit|admitted|admits|postpone|postponed|delay|delayed|dislike|disliked|resent|appreciate|appreciated)$/;
const EN_INFINITIVE_VERBS = /^(decide|decided|decides|refuse|refused|refuses|afford|agree|agreed|agrees|promise|promised|promises|expect|expected|manage|managed|manages|fail|failed|fails|offer|offered|offers|threaten|threatened|choose|chose|chosen|intend|intended|pretend|pretended|deserve|deserved|hope|hoped|hopes|plan|planned|plans|want|wanted|wants|wish|wished|learn|learned|learnt|seem|seemed|seems|tend|tended|tends|attempt|attempted|arrange|arranged|demand|demanded|prepare|prepared|struggle|struggled|hesitate|hesitated)$/;
const EN_PAST_TO_BASE = { led: "lead", sent: "send", went: "go", came: "come", saw: "see", gave: "give", took: "take", made: "make", bought: "buy", told: "tell", ate: "eat", wrote: "write", met: "meet", chose: "choose", brought: "bring", thought: "think", found: "find", left: "leave", spoke: "speak", drove: "drive", knew: "know", forgot: "forget", sat: "sit", stood: "stand", paid: "pay", sold: "sell", taught: "teach", caught: "catch", began: "begin", ran: "run", won: "win", lost: "lose", spent: "spend", heard: "hear", felt: "feel", kept: "keep", slept: "sleep", fell: "fall", flew: "fly", grew: "grow", drew: "draw", broke: "break", woke: "wake", wore: "wear", sang: "sing", swam: "swim", did: "do" };
const EN_BASE_TO_PAST = Object.fromEntries(Object.entries(EN_PAST_TO_BASE).map(([p, b]) => [b, p]));
const EN_PAST_MARK = /^(yesterday|ago)$/;
const EN_PROPER_NO_THE = /^(United|Netherlands|Philippines|Bahamas|Maldives|Czech|Dominican|UK|USA|US|EU|UAE)$/;

function enPastOf(v, frequency) {
  if (EN_BASE_TO_PAST[v]) return EN_BASE_TO_PAST[v];
  const regular = /e$/.test(v) ? `${v}d` : /[^aeiou]y$/.test(v) ? `${v.slice(0, -1)}ied` : /^[^aeiou]*[aeiou][bdgmnprt]$/.test(v) && v.length <= 4 ? `${v}${v.slice(-1)}ed` : `${v}ed`;
  return EN_VERBS.has(v) && frequency(regular) >= 2.5 ? regular : null;
}

function roundThreeRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const atEnd = !next || isPunct(next);
  const fix = (replacement, message, start = t.start, end = t.end, keepCase = false) => add(start, end, replacement, message, { override: true, keepCase });
  const sentence = (() => {
    let s = i, e = i;
    while (s > 0 && s > i - 40 && !/^[.!?]$/.test(toks[s - 1].text)) s--;
    while (e < toks.length - 1 && e < i + 40 && !/^[.!?]$/.test(toks[e + 1].text)) e++;
    return toks.slice(s, e + 1);
  })();
  const inSentence = (re) => sentence.some((x) => re.test(x.lower));
  const clauseStart = isBoundary(prev) || /^(and|but|so|because|if|when|then)$/.test(L1);

  // ---------- Agreement ----------
  if (/^[\p{Ll}'’]+$/u.test(t.text)) {
    const subject = (/^(is|was|are|were|has|have|do|does|don't|doesn't|isn't|aren't|wasn't|weren't|hasn't|haven't)$/.test(t.lower) ||
      EN_VERBS.has(t.lower) || enBaseOfThird(t.lower)) ? enSubject(toks, i, frequency) : null;
    if (subject) {
      const toSg = { are: "is", were: "was", have: "has", do: "does", "don't": "doesn't", "aren't": "isn't", "weren't": "wasn't", "haven't": "hasn't" };
      const toPl = Object.fromEntries(Object.entries(toSg).map(([a, b]) => [b, a]));
      const verbLike = (atEnd && !EN_NOUN_VERBS.test(t.lower)) || EN_AFTER_VERB.test(R1) || /^\d/.test(R1) || /^\p{Ll}+ing$/u.test(next?.text ?? "");
      // "if he were to win", "I wish she were here": the subjunctive.
      const subjunctive = t.lower === "were" && toks.slice(Math.max(0, i - 4), i).some((x) => /^(if|wish|wished|though|whether|suppose|imagine)$/.test(x.lower));
      if (subject.num === "sg" && toSg[t.lower] && !(t.lower === "do" && !verbLike) && !subjunctive) {
        fix(toSg[t.lower], "The subject is singular: use a singular verb.");
      } else if (subject.num === "pl" && toPl[t.lower]) {
        fix(toPl[t.lower], "The subject is plural: use a plural verb.");
      } else if (subject.num === "i" && /^(is|are)$/.test(t.lower) && !(t.lower === "are" && toks[i - 2]?.lower === "and")) {
        fix("am", "With “I”, use “am”.");
      } else if (subject.num === "sg" && EN_VERBS.has(t.lower) && !/^(got|get|gets|getting|let|lets)$/.test(L1) && !/^(be|do|have)$/.test(t.lower) && !EN_SAME_PAST.test(t.lower) && verbLike && (R1 !== "to" || /^(need|want|forget|try|plan|hope|love|hate|decide|agree|refuse|seem|tend|expect|remember|start|begin|prefer|learn|manage|promise|wish|deserve|choose|offer|intend|pretend|threaten)$/.test(t.lower)) &&
          !(t.lower === "like" && !/^(it|this|that|him|her|them|me|you|us|to|my|your|his|our|their)$/.test(R1)) || subject.num === "sg" && t.lower === "use" && R1 !== "to" && verbLike) {
        const third = enThirdPerson(t.lower);
        // "Our captain lead the team to its first title": a win won, the past "led" (round twelve).
        if (t.lower === "lead" && enLedToVictory(toks, i)) fix("led", "The past of “lead” is “led”.");
        else if (frequency(third) >= 2.5) fix(third, `The subject is singular: “${third}”.`);
      } else if (subject.num === "pl") {
        const base = enBaseOfThird(t.lower);
        if (base && base !== "have" && (atEnd || EN_AFTER_VERB.test(R1))) fix(base, `The subject is plural: “${base}”.`);
      }
    }
  }
  // "Mathematics are", "Your advice were", "The news were" -> singular
  if (/^(are|were|have)$/.test(t.lower) && /^(mathematics|physics|economics|advice|information|furniture|equipment|homework|luggage|knowledge|feedback|research|traffic|weather)$/.test(L1) &&
      (isBoundary(toks[i - 2]) || /^(the|your|my|his|her|our|their|this|that|some|any|no)$/.test(L2))) {
    fix({ are: "is", were: "was", have: "has" }[t.lower], `“${L1}” is singular.`);
  }
  // "The manager, along with his assistants, are" -> is
  if (/^(are|were|have)$/.test(t.lower) && L1 === ",") {
    const open = toks.slice(Math.max(0, i - 10), i).findIndex((x, k, arr) => x.lower === "," && /^(along|together|as|including|accompanied|in)$/.test(arr[k + 1]?.lower ?? ""));
    const base = Math.max(0, i - 10);
    if (open >= 0) {
      const head = toks[base + open - 1];
      const det = toks[base + open - 2];
      if (head && det && EN_DET_ANY.test(det.lower) && isBoundary(toks[base + open - 3]) && enNounNumber(head, frequency) === "sg") {
        fix({ are: "is", were: "was", have: "has" }[t.lower], `The subject is “${head.lower}”: singular verb.`);
      }
    }
  }
  // "Every student and teacher were" -> was
  if (/^(are|were|have)$/.test(t.lower) && toks[i - 4] && /^(every|each)$/.test(toks[i - 4].lower) && L2 === "and" && isBoundary(toks[i - 5])) {
    fix({ are: "is", were: "was", have: "has" }[t.lower], "“Every … and …” takes a singular verb.");
  }
  // "Where is my glasses?", "Has the guests arrived?", "Does your parents know?"
  if (/^(is|was|has|does|doesn't|isn't|wasn't|hasn't)$/.test(t.lower) && (isBoundary(prev) || /^(where|what|how|why|when|who)$/.test(L1)) &&
      next && /^(the|my|your|his|her|our|their|these|those)$/.test(R1) && next2 && enNounNumber(next2, frequency) === "pl" &&
      !(toks[i + 3] && /^(of|in|on|at)$/.test(toks[i + 3].lower))) {
    fix({ is: "are", was: "were", has: "have", does: "do", "doesn't": "don't", "isn't": "aren't", "wasn't": "weren't", "hasn't": "haven't" }[t.lower], "The noun is plural: plural verb.");
  }
  // "Do she want?" -> Does ; "Why does they" -> do
  if (/^(do|don't)$/.test(t.lower) && /^(he|she)$/.test(R1) && (isBoundary(prev) || /^(where|what|how|why|when|who)$/.test(L1)) && next2 && /^\p{Ll}+$/u.test(next2.text)) {
    fix(t.lower === "do" ? "does" : "doesn't", "With “he” or “she”: “does”.");
  }
  if (/^(does|doesn't)$/.test(t.lower) && /^(they|we|you|i)$/.test(R1) && (isBoundary(prev) || /^(where|what|how|why|when|who)$/.test(L1))) {
    fix(t.lower === "does" ? "do" : "don't", `With “${R1}”: “do”.`);
  }
  // "There's many reasons" -> There are ; "Here's the documents" -> Here are
  if (t.lower === "there's" && /^(many|several|few|lots|plenty|two|three|four|five|numerous|various|some)$/.test(R1) && (R1 !== "some" || enNounNumber(next2 ?? { lower: "" }, frequency) === "pl")) {
    fix("there are", "The noun is plural: “there are”.");
  }
  if (t.lower === "here's" && next && /^(the|my|your|some|these|those|all|our|his|her|their)$/.test(R1) && next2 && enNounNumber(next2, frequency) === "pl" &&
      !(toks[i + 3] && /^(of|for)$/.test(toks[i + 3].lower))) {
    fix("here are", "The noun is plural: “here are”.");
  }
  // "I is" -> am
  if (t.lower === "is" && prev?.text === "I") fix("am", "With “I”, use “am”.");

  // ---------- Articles ----------
  // "I am engineer" -> an engineer
  if (EN_PROFESSIONS.test(t.lower) && /^(am|'m|i'm|is|was|be|become|became|becomes|as)$/.test(L1) && (atEnd || /^(at|in|for|and|with|from|who|of|by|working|since)$/.test(R1)) &&
      !(L1 === "as" && /^(such|well|same)$/.test(L2))) {
    fix(`${/^[aeio]/.test(t.lower) ? "an" : "a"} ${t.text}`, "A job takes an article: “a doctor”, “an engineer”.", t.start, t.end, true);
  }
  // "The life is beautiful" -> Life
  if (isBoundary(prev) && t.lower === "the" && /^(life|love|happiness|nature|humanity|society|friendship|honesty|patience|courage|freedom)$/.test(R1) && /^(is|was|can|isn't|will|makes|gives)$/.test(R2)) {
    fix(next.text[0].toUpperCase() + next.text.slice(1), "In general statements, no “the”: “Life is beautiful”.", t.start, next.end, true);
  }
  // "a good news", "a great advice" -> good news
  if (/^(a|an)$/.test(t.lower) && next) {
    const adj = next && !EN_UNCOUNT_STRICT.test(R1) && /^\p{Ll}+$/u.test(next.text) && frequency(R1) >= 3 && !/^(lot|bit|piece|little|few|great deal)$/.test(R1);
    const noun = EN_UNCOUNT_STRICT.test(R1) ? next : adj && EN_UNCOUNT_STRICT.test(R2) && !/^(piece|bit|lot|word|slice)$/.test(R1) ? next2 : null;
    const after = noun && toks[toks.indexOf(noun) + 1];
    if (noun && (isBoundary(after) || /^(for|from|about|on|in|at|to|during|today|yesterday|tonight|this|and|but|or|so|that|which|i|we|you|he|she|they|it|my|your|is|was|were|are|will|can|could|should|would|has|have|had|with|by)$/.test(after.lower))) {
      fix(paragraph.slice(next.start, noun.end), `“${noun.lower}” is uncountable: no “a”.`, t.start, noun.end, true);
    }
  }
  // "plays the tennis" -> plays tennis
  if (t.lower === "the" && /^(play|plays|played|playing|like|likes|love|loves|watch|watches|watched)$/.test(L1) &&
      /^(tennis|football|soccer|basketball|golf|chess|volleyball|baseball|hockey|rugby|cricket|badminton|poker|handball)$/.test(R1)) {
    fix(next.text, "Sports and games take no article: “play tennis”.", t.start, next.end, true);
  }
  // "been to United States" -> the United States
  if (EN_PROPER_NO_THE.test(t.text) && (t.text !== "United" || /^(States|Kingdom|Nations|Arab)$/.test(next?.text ?? "")) && t.text.length > 3 &&
      /^(to|in|from|visit|visited|visiting|across|of|about|for|left|leave|around|throughout)$/.test(L1)) {
    const end = t.text === "United" ? next.end : t.end;
    fix(`the ${paragraph.slice(t.start, end)}`, "This country name takes “the”.", t.start, end, true);
  }
  // "Moon was very bright" -> The moon
  if (isBoundary(prev) && /^(Moon|Sun|Sky|Internet)$/.test(t.text) && /^(is|was|rises|rose|sets|set|shines|shone|came|comes|looks|looked|will|has|had)$/.test(R1)) {
    fix(`The ${t.lower}`, "“The moon”, “the sun”: they take “the”.", t.start, t.end, true);
  }
  // "He is best player" -> the best
  if (/^(best|worst|biggest|smallest|tallest|oldest|youngest|fastest|strongest|greatest|highest|lowest|richest|smartest|nicest|largest|longest|shortest)$/.test(t.lower) &&
      /^(is|was|are|were|'s|be|become|became|it's|he's|she's|that's)$/.test(L1) && next && /^\p{Ll}+$/u.test(next.text) && frequency(R1) >= 3 &&
      !/(ed|ly)$/.test(R1) && !/^(for|when|to|if|in|at|on|of|and|but|or|with|by|as|than|so|because|left|known|kept|done|used|served|avoided|described|seen|eaten|enjoyed|friends|buds)$/.test(R1) &&
      next2 && /^(on|in|at|of|i|we|you|ever|that|for|this|team|class|school|ever)$/.test(R2)) {
    fix(`the ${t.lower}`, "A superlative takes “the”: “the best player”.", t.start, t.end, true);
  }

  // ---------- Verb forms ----------
  // "I enjoy to swim" -> swimming
  // (Not the passive: "is widely considered to have been".)
  if (t.lower === "to" && EN_GERUND_VERBS.test(L1) && !/^(the|a|an|my|your|his|her|its|our|their|of|this|that)$/.test(L2) && next && /^\p{Ll}+$/u.test(next.text) && EN_VERBS.has(R1) && !/^(the|a|my|your|it|him|her|them|me|us)$/.test(R1) &&
      !toks.slice(Math.max(0, i - 4), i - 1).some((x) => /^(is|are|was|were|be|been|being|'s|'re)$/.test(x.lower))) {
    fix(ingForm(R1), `After “${L1}”, use the -ing form: “${ingForm(R1)}”.`, t.start, next.end);
  }
  // "We decided going" -> to go
  // "themes and intended meaning", "the planned opening": participle + noun, not a verb
  if (EN_INFINITIVE_VERBS.test(L1) && /^\p{Ll}+ing$/u.test(t.text) && !/^(something|nothing|anything|everything|thing|morning|evening|meeting|building|wedding|ceiling|king|ring|spring|string|thing|meaning|ending|opening|setting|offering|feeling|reading|spending|funding|earnings|outing|housing|training|seating|timing|pricing|landing|parking|pairing|clothing|lighting|recording|filing|listing|ruling|warning)$/.test(t.lower) &&
      !/^(the|a|an|my|your|his|her|its|our|their|this|that|these|those)$/.test(L2)) {
    const base = [t.lower.replace(/ing$/, ""), t.lower.replace(/ing$/, "e"), t.lower.replace(/(.)\1ing$/, "$1"), t.lower.replace(/ying$/, "ie")].find((b) => EN_VERBS.has(b) && ingForm(b) === t.lower);
    if (base) fix(`to ${base}`, `After “${L1}”, use “to” + verb: “to ${base}”.`);
  }
  // "made me to clean", "let me to explain" -> made me clean
  if (t.lower === "to" && /^(me|him|her|us|them|you)$/.test(L1) && /^(make|makes|made|making|let|lets|letting|have|had|help|helps|helped|watch|watched|saw|see|heard|hear)$/.test(L2) &&
      next && EN_VERBS.has(R1) && L2 !== "help") {
    fix(next.text, `After “${L2} ${L1}”, no “to”: “${L2} ${L1} ${R1}”.`, t.start, next.end, true);
  }
  // "You must to submit" -> must submit
  if (t.lower === "to" && /^(must|can|could|should|will|would|might|may|shall|cannot|can't|mustn't|shouldn't|won't|wouldn't|couldn't)$/.test(L1) && next && /^\p{Ll}+$/u.test(next.text) && (EN_VERBS.has(R1) || R1 === "be")) {
    fix(next.text, `After “${L1}”, no “to”.`, t.start, next.end, true);
  }
  // "When I was a child, I use to play" -> used to
  if (t.lower === "use" && R1 === "to" && /^(i|we|they|you|he|she)$/.test(L1) && next2 && EN_VERBS.has(R2) && !/^(did|didn't|does|do)$/.test(L2)) {
    fix("used", "The habit in the past is “used to”.");
  }
  // "I'm used to wake up" -> waking
  if (prev?.lower === "to" && L2 === "used" && /^(i'm|we're|you're|they're|he's|she's|am|get|got|getting)$/.test(toks[i - 3]?.lower ?? "") &&
      !/^(is)$/.test(toks[i - 3]?.lower ?? "") && EN_VERBS.has(t.lower) && !/^(be)$/.test(t.lower)) {
    fix(ingForm(t.lower), "“Be used to” is followed by the -ing form.");
  }
  // "I am here since 2019" -> have been ; "I know him since" -> have known
  const sinceAt = toks.slice(i + 1, i + 6).findIndex((x) => x.lower === "since");
  const since = sinceAt >= 0 && toks[i + 1 + sinceAt + 1] && /^(\d{4}|last|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|childhood|then|we|i|he|she|they|high|school|college|the|my|our|this|early|birth)$/.test(toks[i + 1 + sinceAt + 1].lower) &&
    !toks.slice(i + 1, i + 1 + sinceAt).some((x) => isBoundary(x) || /^(been|ever)$/.test(x.lower));
  if (since && /^(am|is|are|'m|'re|i'm|we're|they're|you're|he's|she's)$/.test(t.lower) && (/^(am|is|are)$/.test(t.lower) ? /^(i|we|they|you|he|she)$/.test(L1) : true)) {
    const third = /^(is|he's|she's)$/.test(t.lower);
    const contracted = /^(i'm|we're|they're|you're|he's|she's)$/.test(t.lower);
    const ing = next && /ing$/.test(R1) ? next : null;
    const aux = contracted ? `${t.text.replace(/'.*$/, "")}'${third ? "s" : "ve"}` : third ? "has" : "have";
    fix(`${aux} been${ing ? ` ${ing.text}` : ""}`, "With “since”, use the present perfect: “have been”.", t.start, ing ? ing.end : t.end);
  }
  if (since && /^(i|we|they|you)$/.test(L1) && /^(know|live|work|have|love|study|teach|play|own)$/.test(t.lower) && isBoundary(toks[i - 2]) !== false) {
    const pp = { know: "known", live: "lived", work: "worked", have: "had", love: "loved", study: "studied", teach: "taught", play: "played", own: "owned" }[t.lower];
    fix(`have ${pp}`, "With “since”, use the present perfect.");
  }
  // "I am working here for five years" -> have been working
  if (/^(am|are|'m|'re|i'm|we're|they're)$/.test(t.lower) && next && /^(working|living|studying|learning|teaching|waiting|playing)$/.test(R1)) {
    const k = toks.slice(i + 2, i + 6).findIndex((x) => x.lower === "for");
    const after = k >= 0 ? toks.slice(i + 3 + k, i + 6 + k).map((x) => x.lower) : [];
    if (k >= 0 && /^(\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|a|over|almost|nearly)$/.test(after[0] ?? "") && after.some((x) => /^(years|months|year|month|decades)$/.test(x)) &&
        !inSentence(/^(next|will|going|until|tomorrow)$/)) {
      const subj = /^(i'm|we're|they're)$/.test(t.lower) ? `${t.text.replace(/'.*$/, "")} ` : "";
      fix(`${subj}have been ${next.text}`, "For a duration up to now, use “have been …ing”.", t.start, next.end);
    }
  }
  // "If I would have known" -> had known
  if (t.lower === "would" && R1 === "have" && next2 && /(ed|en|wn|ne|ght|ung|ade|aid|ept|ent|ost|old|ound|ood|eard|ew)$/.test(R2) &&
      toks.slice(Math.max(0, i - 3), i).some((x, k, arr) => x.lower === "if" && /^(i|you|we|they|he|she|it)$/.test(arr[k + 1]?.lower ?? ""))) {
    fix(`had ${next2.text}`, "After “if”, use the past perfect: “if I had known”.", t.start, next2.end, true);
  }
  // "If it will rain tomorrow" -> rains
  if (t.lower === "will" && /^(it|he|she|they|we|you|i)$/.test(L1) && L2 === "if" && next && EN_VERBS.has(R1) && R1 !== "be") {
    const verb = /^(it|he|she)$/.test(L1) ? enThirdPerson(R1) : R1;
    fix(verb, "After “if”, use the present, not “will”.", t.start, next.end, true);
  }
  // "Last summer we travel to Portugal", "I send you the file yesterday" -> past
  if (/^(i|we|they|you|he|she)$/.test(L1) && (isBoundary(toks[i - 2]) || /^(summer|year|week|month|night|weekend|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|morning|time|ago|then)$/.test(L2)) &&
      /^\p{Ll}+$/u.test(t.text) && (EN_VERBS.has(t.lower)) && (inSentence(EN_PAST_MARK) || sentence.some((x, k) => x.lower === "last" && /^(summer|year|week|month|night|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday|time|winter|spring|autumn|fall)$/.test(sentence[k + 1]?.lower ?? ""))) &&
      !inSentence(/^(will|would|can|could|usually|always|often|every|tomorrow|next|since|ago,|should|must)$/)) {
    const past = enPastOf(t.lower, frequency);
    if (past) fix(past, `A past event: the simple past “${past}”.`);
  }
  // "Can you sent me", "Let's met", "to chose" -> base form
  if (EN_PAST_TO_BASE[t.lower] && t.lower !== "did" && ((/^(you|i|we|they|he|she)$/.test(L1) && /^(can|could|will|would|should|shall|may|might|must|did|didn't|do|does|don't|doesn't)$/.test(L2) && isBoundary(toks[i - 3])) ||
      /^(let's|to|can't|cannot|couldn't|won't|wouldn't|shouldn't|didn't|don't|doesn't)$/.test(L1)) &&
      !(L1 === "to" && /^(used|go|went|back|come|came|close|next|due|according)$/.test(L2)) && !/^(left|found|felt|lost|spent|kept)$/.test(t.lower)) {
    fix(EN_PAST_TO_BASE[t.lower], `After “${L1}”, the base form: “${EN_PAST_TO_BASE[t.lower]}”.`);
  }
  // "I have 25 years old" -> am
  if (/^(have|has|'ve)$/.test(t.lower) && next && /^(\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)$/.test(R1) &&
      R2 === "years" && toks[i + 3]?.lower === "old") {
    fix({ i: "am", he: "is", she: "is", it: "is" }[L1] ?? "are", "Age uses “be”: “I am 25 years old”.");
  }
  // "He said me" -> told me
  if (/^(said|say|says|saying)$/.test(t.lower) && /^(me|him|her|us|them)$/.test(R1) && next2 && (/^(that|he|she|i|we|they|it|you|the|to|about|this|what|how)$/.test(R2) || isBoundary(next2))) {
    const tell = { said: "told", say: "tell", says: "tells", saying: "telling" }[t.lower];
    fix(`${tell} ${next.text}`, `One “says” something, but “tells” someone: “${tell} ${R1}”.`, t.start, next.end, true);
  }
  // "enough good" -> good enough
  if (t.lower === "enough" && next && /^(good|big|old|fast|strong|tall|smart|warm|cold|high|long|clear|close|safe|clean|cheap|large|small|serious|quick|loud|ready|rich|wide|deep|hot|early|late|mature|experienced|qualified)$/.test(R1) &&
      (atEnd || isBoundary(next2) || /^(to|for)$/.test(R2))) {
    fix(`${next.text} enough`, "“Enough” comes after the adjective: “good enough”.", t.start, next.end, true);
  }
  // "It's the more beautiful city I've seen" -> most
  if (t.lower === "more" && L1 === "the" && next && /^\p{Ll}+$/u.test(next.text) && next2 && /^\p{Ll}+$/u.test(next2.text) &&
      toks[i + 3] && (/^(i|i've|we've|you've|ever|we|you)$/.test(toks[i + 3].lower) || toks[i + 3].lower === "in" && toks[i + 4]?.lower === "the" && /^(world|country|city|town|class|team|family|school|universe)$/.test(toks[i + 5]?.lower ?? "")) && !/^(the|than|you|i|we|he|she|they)$/.test(R1) && R2 !== "the") {
    fix("most", "Among all: the superlative “the most”.");
  }
  // "How long time" -> How long
  if (t.lower === "how" && R1 === "long" && R2 === "time" && !/^(ago)$/.test(toks[i + 3]?.lower ?? "")) {
    fix(paragraph.slice(t.start, next.end), "“How long” already means “how much time”.", t.start, next2.end, true);
  }
  // "a lot of works to do" -> work
  if (t.lower === "works" && /^(of|much)$/.test(L1) && R1 === "to" && R2 === "do") fix("work", "“Work” (tasks) is uncountable.");
  // "going to the home" -> going home
  if (t.lower === "the" && R1 === "home" && /^(to)$/.test(L1) && /^(go|going|went|goes|come|coming|came|get|got|getting|drive|walk|run|head|heading|back|return|returned)$/.test(L2) && (!next2 || isPunct(next2) || /^(now|tonight|soon|early|late|after|before|and)$/.test(R2))) {
    fix("home", "“Go home”: no “to the”.", toks[i - 1].start, next.end);
  }
  // "First we eat, than we watch", "and than watched" -> then
  if (t.lower === "than" && (L1 === "," || L1 === "and" || isBoundary(prev)) &&
      !toks.slice(Math.max(0, i - 6), i).some((x) => /^(more|less|rather|other|better|worse|fewer|different)$/.test(x.lower) || /er$/.test(x.lower) && frequency(x.lower) >= 3 && /^(bigger|smaller|older|younger|faster|slower|higher|lower|longer|shorter|easier|harder|cheaper|larger|greater|later|earlier|sooner)$/.test(x.lower)) &&
      next && /^(we|i|you|they|he|she|it|the|go|went|watched|ate|left|came|come|start|started|after|later)$/.test(R1)) {
    fix("then", "In a sequence of events: “then”.");
  }
  // "new close for work" -> clothes
  if (t.lower === "close" && /^(new|buy|bought|wash|washing|washed|clean|dirty|wear|wearing|winter|summer|baby|warm|old|my|your|his|her|their|our)$/.test(L1) &&
      (atEnd || /^(for|to|and|on|in|at|from|are|were|off)$/.test(R1)) && !(L1 === "my" && /^(to)$/.test(R1)) && !/^(my|your|his|her|their|our)$/.test(L1)) {
    fix("clothes", "Things you wear are “clothes”.");
  }
  // "I'll except your offer", "I didn't except him to call"
  if (t.lower === "except" && /^(i'll|we'll|you'll|they'll|he'll|she'll|i'd|we'd|happy|glad|pleased)$/.test(L1) && next && /^(your|the|this|that|his|her|their|our|it|my)$/.test(R1)) {
    fix("accept", "Did you mean the verb “accept” (to agree to take)?");
  }
  if (t.lower === "except" && /^(i|you|we|they|didn't|don't|doesn't|never|not|wouldn't)$/.test(L1) && /^(him|her|them|you|me|it|us|that|this|the)$/.test(R1) && next2 && (R2 === "to" || /^(that|this)$/.test(R1))) {
    fix("expect", "Did you mean “expect” (think it will happen)?");
  }
  // ", expect in August" -> except
  if (t.lower === "expect" && L1 === "," && /^(in|on|at|during|for|when|maybe|perhaps|weekends|sundays|mondays|holidays)$/.test(R1)) fix("except", "Did you mean “except” (apart from)?");
  // "He's knew to the team" -> new
  if (t.lower === "knew" && /^(he's|she's|it's|i'm|you're|we're|they're|is|am|are|was|were|be|brand|something|completely|totally|relatively|fairly|very|so)$/.test(L1)) fix("new", "Did you mean “new” (not old)?");
  // "I'd rather stay hear." -> here
  if (t.lower === "hear" && /^(stay|live|wait|sit|stand|work|stop|stays|lives|waiting|here|be|been|come|came|right|over)$/.test(L1) && (atEnd || /^(and|for|with|until|tonight|today|now|alone|forever)$/.test(R1))) {
    fix("here", "Did you mean “here” (this place)?");
  }
  // "a long weak at work" -> week
  if (t.lower === "weak" && (/^(long|busy|whole|entire|hard|crazy|great|good|bad|tough|rough|short)$/.test(L1) && /^(at|of|and|for|in|but|so|i|we)$/.test(R1) || atEnd && /^(long|busy|crazy|tough|rough)$/.test(L1))) {
    fix("week", "Seven days make a “week”.");
  }
  // "I'm going to sea a movie" -> see
  if (t.lower === "sea" && /^(to|will|can|could|i|we|you|they|let's|go|come|gonna|wanna|would|should|must|didn't|don't|can't)$/.test(L1) &&
      next && /^(a|the|you|him|her|it|them|what|if|how|me|us|your|my|that|this|why|who|where)$/.test(R1) && !(L1 === "to" && /^(go|went|going|sail|sailed|swim|out|back|fall|fell|head|headed)$/.test(L2))) {
    fix("see", "Did you mean the verb “see”?");
  }
  // "a grate party", "That's grate!" -> great
  if (t.lower === "grate" && ((/^(a|so|very|really|such|pretty|quite|was|is|it's|that's|sounds|looks|feel|feels|felt|had|have)$/.test(L1) && (atEnd || /^(party|idea|time|job|day|place|movie|team|game|news|show|book|trip|night|weekend|food|friend|deal|opportunity|choice|view|question|work|way|and|to|for|!)$/.test(R1))) &&
      !/^(cheese|it|the|carrots|onions)$/.test(R1) && !/^(fire|iron|metal)$/.test(L1))) {
    fix("great", "Did you mean “great”?");
  }
  // "text you latter" -> later
  if (t.lower === "latter" && !/^(the|this|these|in|of|a)$/.test(L1) && (atEnd || /^(today|tonight|on|this|in|than|when|and|then|after)$/.test(R1))) {
    fix("later", "Did you mean “later” (afterwards)? “The latter” means the second one.");
  }
  // "witch is annoying", "witch one" -> which
  if (t.lower === "witch" && !/^(a|the|wicked|good|bad|old|evil|her|his|my|your|white|sea|green|little|young)$/.test(L1) &&
      (L1 === "," || /^(one|is|was|of|i|we|you|they|he|she|means|makes|made|has|have|would|will|can|could|should|it|way|ones|to|car|book|color|colour)$/.test(R1))) {
    fix("which", "Did you mean “which”?");
  }
  // "barley awake" -> barely
  if (t.lower === "barley" && (/^(was|is|were|are|am|be|i|could|can|he|she|they|we|you|had|have|'m|still|just|i'm|it's|it|we're|they're)$/.test(L1) ||
      /^(awake|alive|know|knew|slept|sleep|eat|ate|enough|there|able|any|touched|made|hear|heard|see|saw|noticed|passed|managed|recognized|visible|audible|speak|spoke|moved|move|breathing|standing|walk|remember|remembered|survived|finished|started|begun|legal|recognizable|keep|kept)$/.test(R1))) {
    fix("barely", "Did you mean “barely” (hardly)?");
  }
  // "a loyal costumer" -> customer
  if (/^costumers?$/.test(t.lower) && (/^(loyal|regular|new|happy|satisfied|valued|potential|repeat|unhappy|angry|existing|our|every|each|dear)$/.test(L1) || /^(service|support|satisfaction|care|feedback|reviews?|base|experience)$/.test(R1))) {
    fix(t.lower.endsWith("s") ? "customers" : "customer", "A buyer is a “customer”.");
  }
  // "as a manger" -> manager
  if (/^mangers?$/.test(t.lower) && !inSentence(/^(jesus|baby|christmas|nativity|hay|stable|ox|donkey|cattle|lying|lay)$/) &&
      (/^(as|store|project|general|sales|account|office|hiring|marketing|product|team|new|regional|branch|assistant|operations|our|my|your|his|her|their)$/.test(L1) || inSentence(/^(department|team|office|company|work|job|meeting|boss|project|staff|employees|hired|promoted)$/))) {
    fix(t.lower.endsWith("s") ? "managers" : "manager", "Did you mean “manager”?");
  }
  // "the bets pizza in town" -> best
  if (t.lower === "bets" && /^(the|my|your|our|their|his|her)$/.test(L1) && next && /^\p{Ll}+$/u.test(next.text) && frequency(R1) >= 3 &&
      !/^(on|are|were|is|was|placed|and|of|for|have|had|off|were|will|made|from|i|we|you)$/.test(R1) && !/(ed|ing)$/.test(R1)) {
    fix("best", "Did you mean “best”?");
  }
  // "Can you sent me", handled above; "I send you the file yesterday" by the past rule.
  // "The were very happy" -> They
  if (t.lower === "the" && isBoundary(prev) && /^(were|are|have|had|will|would|can|could|should|did|do|don't|didn't|weren't|aren't|haven't|said|told)$/.test(R1)) {
    fix("they", "Did you mean “they”?");
  }
  // "I think hat we should" -> that
  if (t.lower === "hat" && /^(think|thought|say|said|know|knew|hope|believe|sure|so|mean|feel|felt|realize|realized|guess|assume|is|was|seems|glad|sad|happy|sorry|remember|forgot|told|tell|me|you|him|her|us|them|now|fact)$/.test(L1) &&
      /^(we|i|you|he|she|they|it|the|this|there|my|your|our|his|her|their|everyone|nobody|someone)$/.test(R1)) {
    fix("that", "Did you mean “that”?");
  }
  // "Where were you went I called" -> when
  if (t.lower === "went" && /^(i|you|he|she|we|they)$/.test(R1) && next2 && (/ed$/.test(R2) || EN_PAST_TO_BASE[R2] || /^(was|were|got|came|left|arrived)$/.test(R2)) &&
      (!/^(i|you|he|she|we|they|it)$/.test(L1) || /^(were|was|are|is)$/.test(L2))) {
    fix("when", "Did you mean “when”?");
  }
  // "a nice women" -> woman ; "Three woman" -> women
  if (t.lower === "women" && /^(a|an|one|this|that|every|each|another)$/.test(L1) || t.lower === "women" && /^(a|an|one|this|that|every|each|another)$/.test(L2) && /^\p{Ll}+$/u.test(prev?.text ?? "") && frequency(L1) >= 3 && !/^(of|men|young)$/.test(L1) &&
      // ("the ban that prohibited women": a verb between, not an adjective.)
      !/ed$/.test(L1) && !EN_VERBS.has(L1)) {
    if (!/^'?s$/.test(R1)) fix("woman", "One person: “woman”.");
  }
  if (t.lower === "woman" && /^(two|three|four|five|six|seven|eight|nine|ten|many|several|few|these|those|some|other|both|\d+)$/.test(L1) && !/^('s|s)$/.test(R1)) {
    fix("women", "More than one: “women”.");
  }
  if (t.lower === "men" && /^(a|an|one|this|every|each|another)$/.test(L1) && !/^('s|s)$/.test(R1)) fix("man", "One person: “man”.");
  // "upset abut it" -> about
  if (t.lower === "abut" && (/^(upset|worried|happy|sad|sorry|excited|nervous|talk|talking|talked|think|thinking|thought|know|knew|care|cares|cared|forget|forgot|asked|ask|told|tell|said|heard|hear|read|learn|learned|nothing|something|all|more|anything|everything|curious|serious|wrong|right|sure|complain|complained|mad|angry|crazy|concerned|thinking|dream|dreamed|feel|felt|joke|joking|story|questions|question|is|was|it's|what's)$/.test(L1) ||
      /^(it|this|that|the|my|your|his|her|them|me|you|what|how|us|our|their|an|a)$/.test(R1) && /^(talk|think|care|know|worry|forget|ask|tell|hear|read|learn|is|was)/.test(L1))) {
    fix("about", "Did you mean “about”?");
  }
  // "Please let me now", "I don't now what" -> know ; "I know have three kids" -> now
  if (t.lower === "now" && ((/^(me|us)$/.test(L1) && /^(let|lets)$/.test(L2)) || /^(don't|didn't|doesn't|do|to|you|i|we|they|dont|didnt)$/.test(L1) && !/^(by|on|until|for|and|is|was|that's|it's|right)$/.test(R1)) &&
      next && /^(what|how|if|why|where|who|that|the|anything|about|whether|when|which|you|him|her|them|it|this|everything|something)$/.test(R1)) {
    fix("know", "Did you mean “know” (be aware)?");
  }
  if (t.lower === "know" && /^(i|we|they|you|he|she)$/.test(L1) && /^(have|has|am|is|are|live|lives|work|works|own|owns|go|need)$/.test(R1) && isBoundary(toks[i - 2])) {
    fix("now", "Did you mean “now” (at this time)?");
  }
  // "I'm doing find" -> fine ; "Did you fine your keys?" -> find
  if (t.lower === "find" && /^(doing|feel|feeling|feels|felt|look|looks|looked|be|is|am|'m|it's|that's|i'm|everything's|all|perfectly|totally|just|seems|sounds)$/.test(L1) && (atEnd || /^(thanks|thank|now|today|and|but|with)$/.test(R1))) {
    fix("fine", "Did you mean “fine”?");
  }
  if (t.lower === "fine" && /^(did|didn't|can't|cannot|couldn't|can|could|you|we|i|to)$/.test(L1) && next && /^(your|my|his|her|out|it|them|anything|something|our|their|any|a|the)$/.test(R1) &&
      !(L1 === "to" && !/^(your|my|out|it|anything|something)$/.test(R1)) && !/^(they)$/.test(L1) && (L1 !== "you" || /^(did|can|could|didn't|can't|will|would|to)$/.test(L2))) {
    fix("find", "Did you mean “find”?");
  }
  // "Where you at the party last night?" -> Were
  if (t.lower === "where" && isBoundary(prev) && /^(you|they|we)$/.test(R1) && /^(at|in|there|here|home|ready|sure|able|happy|late|asleep|awake|busy|ok|okay|alone|really|still|also|both|all|going|coming|planning|trying|thinking|talking|aware|serious|out|the)$/.test(R2) &&
      !(R2 === "at" && (isPunct(toks[i + 3]) || !toks[i + 3]))) {
    fix("were", "Did you mean “were”?");
  }
  // "wash my cloths" -> clothes
  if (t.lower === "cloths" && /^(my|your|his|her|our|their|new|dirty|wear|wearing|fold|iron|wash|washed|winter|summer|baby|warm|clean)$/.test(L1) && !/^(and)$/.test(R1)) fix("clothes", "Things you wear are “clothes”.");
  // "We had diner at" -> dinner
  if (/^diner$/.test(t.lower) && /^(had|have|having|for|after|before|during|eat|ate|make|cook|cooking|skip|skipped|over|serve|served|made|tonight's|our|until|at)$/.test(L1) && !(L1 === "at" && R1 === "on")) {
    fix("dinner", "The evening meal is “dinner”.");
  }
  // "an even batter dancer" -> better
  if (t.lower === "batter" && (R1 === "than" || /^(even|much|far|way|no|any|lot|getting|get|feel|feeling|feels|felt|sound|sounds|looks|look|is|was|it's|that's|much|so)$/.test(L1) && !/^(for|of|is|mix|mixture)$/.test(R1) && L1 !== "the")) {
    fix("better", "Did you mean “better”?");
  }
  // "on the tale" -> table
  if (t.lower === "tale" && L1 === "the" && /^(on|under|at|off|from|around|across|onto)$/.test(L2)) fix("table", "Did you mean “table”?");
  // "He quite his job" -> quit
  if (t.lower === "quite" && /^(i|he|she|we|they|you|to|will|just|finally|eventually|never)$/.test(L1) && /^(his|her|my|their|our|your|smoking|drinking|school|work|job|it|college)$/.test(R1)) {
    fix("quit", "Did you mean “quit” (stop, leave)?");
  }
  // "I hope you a feeling better" -> are
  if (t.lower === "a" && /^(you|we|they)$/.test(L1) && next && /^\p{Ll}+ing$/u.test(next.text) && !/^(thing|king|ring|wing|building|wedding|meeting|feeling|morning|evening|painting|clothing|ceiling|darling|sibling|string|spring|swing|sting|thing)$/.test(R1) || t.lower === "a" && /^(you|we|they)$/.test(L1) && R1 === "feeling" && /^(better|good|ok|okay|well|great|fine|sick|tired)$/.test(R2)) {
    fix("are", "Did you mean “are”?");
  }
  // "I'd love", "Ill call you back" -> I'd, I'll
  if (t.text === "Id" && /^(love|like|rather|be|say|have|go|prefer|better|recommend|appreciate|suggest|never|probably|been|really|also|just|do|need)$/.test(R1)) fix("I'd", "Apostrophe missing: “I'd”.", t.start, t.end, true);
  if ((t.text === "Ill" || t.text === "ill" && clauseStart && isBoundary(prev)) && /^(call|be|see|send|get|do|let|text|try|have|take|go|check|bring|make|come|tell|talk|help|pick|meet|need|ask|look|wait|never|probably|just|definitely|email|write|buy|pay|give|keep|think)$/.test(R1)) {
    fix("I'll", "Apostrophe missing: “I'll”.", t.start, t.end, true);
  }
  // "Let's meetup" -> meet up ; "any thing" -> anything
  if (t.lower === "meetup" && /^(let's|lets|to|can|could|we|should|will|i|you|they|must)$/.test(L1)) fix("meet up", "The verb is two words: “meet up”.");
  if (t.lower === "any" && R1 === "thing" && (isBoundary(next2) || /^(else|you|i|we|for|to|about|that|from)$/.test(R2))) fix("anything", "One word: “anything”.", t.start, next.end);
  // "on Monday Morning", "to the Beach", "My Sister" -> lowercase
  if (/^\p{Lu}\p{Ll}+$/u.test(t.text) && /^(morning|afternoon|evening|night|beach|park|sister|brother|friend|school|university|college|office|hospital|church|city|country|summer|winter|spring|autumn|weekend|birthday|dinner|lunch|breakfast|movie|family|house|home|car|dog|cat|teacher|boss|team|company|store|restaurant|gym|pool|lake|river|mountain|ocean|airport|station|hotel|street|town|village|garden|kitchen|cousin|uncle|aunt|neighbor|neighbour|wife|husband|son|daughter|baby|kids|children|weather|homework|exam|test|class|meeting|party|vacation|holiday|trip|money|job|work|food|coffee|tea|beer|wine)$/.test(t.lower) &&
      prev && !isBoundary(prev) && !/^\p{Lu}/u.test(next?.text ?? "") && !/^(of|de)$/.test(R1) &&
      !toks.slice(Math.max(0, i - 3), i - 1).some((x, k, arr) => /^\p{Lu}/u.test(x.text) && !isBoundary(toks[Math.max(0, i - 3) + k - 1]) && !/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.test(x.lower)) && !/["“'‘]\s*$/.test(paragraph.slice(Math.max(0, t.start - 2), t.start))) {
    // Lowercase word before it ("to the Beach"), or a day ("Monday Morning"),
    // or the sentence's first word ("My Sister"): not part of a name.
    const dayBefore = /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/.test(L1);
    const firstWord = isBoundary(toks[i - 2]) && /^(my|your|our|his|her|their|the|a|this|next|last|every)$/.test(L1);
    if (/^\p{Ll}/u.test(prev.text) && /^(to|at|in|on|from|my|your|our|his|her|their|this|next|last|every|a|the|and|with|for)$/.test(L1) || dayBefore || firstWord) {
      fix(t.lower, "A common noun takes no capital letter here.", t.start, t.end, true);
    }
  }
  // "layed on the beach" -> lay ; "She payed" -> paid ; "He brang" -> brought
  if (t.lower === "layed") fix(/^(on|in|down|there|back|around|awake|still|low|flat)$/.test(R1) ? "lay" : "laid", "The past of “lie” is “lay”; of “lay”, “laid”.");
  if (t.lower === "payed" && R1 !== "out") fix("paid", "The past of “pay” is “paid”.");
  if (t.lower === "brang" || t.lower === "brung") fix("brought", "The past of “bring” is “brought”.");
  if (/^(wendesday|wenesday|wedensday|wedsday)$/.test(t.lower)) fix("Wednesday", "Did you mean “Wednesday”?", t.start, t.end, true);

  // ---------- Words confused with a neighbour ----------
  if (t.lower === "principle" && R1 === "of" && /^(the|our|my|your|this|a)$/.test(R2) && /^(school|college|academy|high|university)$/.test(toks[i + 3]?.lower ?? "")) fix("principal", "The head of a school is the “principal”.");
  if (t.lower === "principal" && (L1 === "in" && isBoundary(toks[i - 2]) || L1 === "of" && /^(matter|question)$/.test(toks[i - 2]?.lower ?? ""))) fix("principle", "A rule or belief is a “principle”.");
  if (t.lower === "stationery" && /^(remain|remained|remains|stay|stayed|stays|completely|perfectly|is|was|be|kept|keep|remaining|staying)$/.test(L1) && !/^(store|shop|supplies|set|items|section|cupboard)$/.test(R1)) {
    fix("stationary", "Not moving: “stationary”. Paper and pens are “stationery”.");
  }
  if (/^compliments?$/.test(t.lower) && /^(perfect|ideal|natural|nice|great|good|excellent|wonderful|lovely)$/.test(L1) && R1 === "to" && /^(the|a|any|your|each|this|our|my|its)$/.test(R2) &&
      !/^(chef|cook|you|your|my|her|his|staff|team|host)$/.test(toks[i + 3]?.lower ?? "") && L1 !== "nice") {
    fix(t.lower.endsWith("s") ? "complements" : "complement", "Something that goes well with another is a “complement”.");
  }
  if (t.lower === "passed" && /^(rode|ran|walked|drove|go|walk|run|drive|ride|flew|biked|sped|raced|hurried|rushed|went|cycled|jogged|strolled|sailed|swam)$/.test(L1) && /^(the|it|him|her|me|us|them|my|your|our|a|an|this|that)$/.test(R1)) {
    fix("past", "Moving beyond: “past”.");
  }
  if (t.lower === "all" && R1 === "ready" && (/^(have|has|had|'ve|i've|we've|you've|they've|he's|she's)$/.test(L1) || next2 && /^\p{Ll}+(ed|en)$/u.test(next2.text))) {
    fix("already", "Before this moment: “already”.", t.start, next.end);
  }
  if (t.lower === "sight" && /^(to|will|can|must|should|please|always|properly|correctly)$/.test(L1) &&
      (/^(sources|source|references|reference|examples|studies|evidence|papers|articles|quotes|authors|three|two|four|five|several|your|all)$/.test(R1) || /^(the|a)$/.test(R1) && /^(source|sources|study|article|paper|author|reference)$/.test(R2))) {
    fix("cite", "To quote a source is to “cite” it.");
  }
  if (t.lower === "complementary" && /^(breakfast|drinks|drink|coffee|tickets|ticket|wifi|wi-fi|parking|shuttle|access|meal|meals|upgrade|snacks|copy|samples|champagne|dessert|room|bottle|beverages|water|tea)$/.test(R1)) {
    fix("complimentary", "Free of charge: “complimentary”.");
  }
  if (t.lower === "board" && /^(so|was|were|am|'m|get|got|getting|feel|feeling|bit|really|very|too|i'm|being|totally|completely|extremely|super|kinda|already|become|became)$/.test(L1) &&
      (atEnd || /^(during|with|in|at|by|and|that|because|so|out|stiff)$/.test(R1))) {
    fix("bored", "Did you mean “bored” (not interested)?");
  }
  if (t.lower === "break" && /^(pedal|pedals|pads|pad|fluid|lights|light|system|line|lever|discs|disc|cable|cables|caliper)$/.test(R1) && !/^(lunch|coffee|a)$/.test(L1)) {
    fix("brake", "The pedal that slows a car is the “brake”.");
  }
  if (t.lower === "dessert" && (/^(crossed|crossing|cross|across|through|sahara|sandy|vast|arid|scorching|gobi|mojave|hot)$/.test(L1) || L1 === "the" && /^(crossed|crossing|cross|across|through|into|in)$/.test(L2) && /^(by|on|in|for|at)$/.test(R1))) {
    fix("desert", "Sand and dunes: a “desert”.");
  }
  if (t.lower === "patients" && (/^(lose|lost|losing|test|testing|tried|try|trying|of|no|little|more|much|enough|great|infinite|endless|requires|require|needs|need|takes|take|have|has|had|show|shows|showed)$/.test(L1) && /^(with|for|and|to)$/.test(R1) && /^(her|his|my|your|their|our|me|him|them|us|you|kids|children|the|it|this)$/.test(R2) || L1 === "of" && L2 === "lot" && /^(with|for)$/.test(R1) && /^(her|his|my|your|their|our|me|him|them|us|you|kids|children)$/.test(R2))) {
    fix("patience", "Calm waiting is “patience”.");
  }
  if (t.lower === "waste" && /^(her|his|my|your|their|the)$/.test(L1) && /^(around|round|at|on|to|her|his)$/.test(L2) && inSentence(/^(belt|dress|pants|trousers|apron|tied|wrapped|skirt|jeans|hips|tight)$/)) fix("waist", "The middle of the body is the “waist”.");
  if (t.lower === "thrown" && L1 === "the" && (atEnd || /^(of|and|in|room|for)$/.test(R1)) && toks.slice(Math.max(0, i - 4), i).some((x) => /^(heir|ascend|ascended|claim|claimed|to|on|sat|king|queen|throne)$/.test(x.lower))) {
    fix("throne", "A king's seat is a “throne”.");
  }
  if (t.lower === "capitol" && t.text === "capitol" && R1 === "of" && /^\p{Lu}/u.test(next2?.text ?? "")) fix("capital", "The main city of a country is its “capital”.");
  if (t.lower === "angle" && /^(guardian|little|fallen|snow|like)$/.test(L1)) fix("angel", "A heavenly being is an “angel”.");
  if (t.lower === "angle" && L1 === "an" && L2 === "like") fix("angel", "A heavenly being is an “angel”.");
  if (t.lower === "angel" && (/^(right|acute|obtuse|wide|different|steep|sharp|camera|measure|measured|the)$/.test(L1) && R1 === "of" && /^(the|a|this|that|each|incidence|elevation)$/.test(R2) || /^(right|acute|obtuse|wide|camera)$/.test(L1))) {
    fix("angle", "Geometry: an “angle”.");
  }
  if (t.lower === "costume" && /^(loyal|regular|valued|satisfied)$/.test(L1)) fix("customer", "A buyer is a “customer”.");
}

// ---------- Round 4 ----------

// Adjectives that a "be" + base-verb check must not take for verbs ("was open").
const EN_ADJ_VERBS = /^(open|close|clean|free|clear|complete|correct|perfect|separate|live|right|wrong|dry|empty|slow|fast|warm|cool|calm|quiet|ready|smooth|light|dark|busy|like|worth|due|present|fit|content|sound|still|well|level|own|even|lower|double|mean|secure|direct|equal|total|round|fine|last|close|cut|set|put|hit|let|shut|cost|hurt|quit|read|spread|bet|cast|burst|split|upset|broadcast|forecast|lead|run|come|become|overcome)$/;
const EN_TIME_CLAUSE = /^(when|before|after|until|once|as soon as|while|if)$/;

function enParticipleOf(v, frequency) {
  if (EN_PAST_TO_PARTICIPLE[EN_BASE_TO_PAST[v]]) return EN_PAST_TO_PARTICIPLE[EN_BASE_TO_PAST[v]];
  const past = enPastOf(v, frequency);
  return past && /ed$/.test(past) ? past : null;
}

function roundFourRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const atEnd = !next || isPunct(next);
  const fix = (replacement, message, start = t.start, end = t.end, keepCase = false) => add(start, end, replacement, message, { override: true, keepCase });
  const lowerWord = (x) => !!x && /^\p{Ll}+$/u.test(x.text);

  // "Their expecting us", "their probably late" -> they're. Only with a verb in -ing that
  // takes an object or a place right after it ("their meeting was long" is a noun),
  // or an adverb that cannot follow a possessive.
  if (t.lower === "their" && next && (
    /^(expecting|going|coming|leaving|trying|getting|looking|waiting|planning|staying|moving|heading|bringing|sending|asking|telling)$/.test(R1) &&
      next2 && /^(to|at|for|on|in|a|an|the|us|me|him|her|them|you|it|back|home|out|up|down|over|here|there|now|soon|tomorrow|tonight|today|this|next)$/.test(R2) ||
    /^(probably|already|definitely|totally|actually|still|always|never|gonna|not)$/.test(R1) && next2 && !/^(own|being|having|knowing|wanting|doing)$/.test(R2))) {
    fix("they're", "Did you mean “they're” (they are)?");
  }

  // ---------- Sixth blind round: native American writers (2026-10-16) ----------
  const atStart = i === 0 || isBoundary(prev);
  const R1word = lowerWord(next) && !/^(not|so|very|really|the|a|an|and|or|but|to|of|in|on|at|for|with|is|are|was|were|be|been)$/.test(R1);
  // "Honestly your gonna love it" -> you're
  if (t.lower === "your" && /^(gonna|gunna|gona)$/.test(R1)) fix("you're", "Did you mean “you're” (you are)?");
  // "Thanks for sending you're notes", "Did you get you're package" -> your (a noun follows)
  if (t.lower === "you're" && R1word && !YOURE_FOLLOWERS.test(R1) && !/(ing|ed|ly|ful|ous|ive|able|ible)$/.test(R1) && frequency(R1) >= 2.5 &&
      /^(sending|send|sent|get|got|grab|bring|take|took|did|for|with|of|from|about|love|loved|like|liked|check|checked|lost|forgot|read|saw|see|need|use|using|fix|update|share|found|is|was|in|on|at)$/.test(L1) &&
      (!next2 || isPunct(next2) || /^(yet|from|and|or|to|for|with|is|was|are|were|today|yesterday|again|back|already|now|soon)$/.test(R2) || lowerWord(next2))) {
    fix("your", "Did you mean “your” (belonging to you)?");
  }
  // "Is their any coffee left?" -> there
  if (t.lower === "their" && /^(is|are|was|were|isn't|aren't|wasn't|weren't)$/.test(L1) && /^(any|a|an|some|no|nothing|anything|something|enough|still|more|much|many|lots|only|always|never)$/.test(R1)) {
    fix("there", "Did you mean “there” (there is)?");
  }
  // "said there moving to Arizona" -> they're ; "if their available to help" -> they're
  if (t.lower === "there" && /^(moving|going|coming|leaving|getting|trying|planning|having|doing|making|taking|looking|working|playing|staying|selling|buying|hiring|closing|opening)$/.test(R1) &&
      !/^(is|was|are|were|be|been|isn't|wasn't|aren't|weren't|out|over|in|up|down|back|from|get|go|went|gone|live|lives|lived|been)$/.test(L1) && !(next2 && /^(on|to)$/.test(R2) && R1 === "going" && false)) {
    fix("they're", "Did you mean “they're” (they are)?");
  }
  if (t.lower === "their" && /^(available|ready|busy|free|done|sure|late|gone|right|wrong|aware|coming|leaving|interested|able|allowed|supposed|welcome|home|back|here|okay|ok|fine)$/.test(R1) &&
      (!next2 || isPunct(next2) || /^(to|for|at|and|now|today|tonight|tomorrow|yet|on|in|with|enough)$/.test(R2))) {
    fix("they're", "Did you mean “they're” (they are)?");
  }
  // "Every department has it's own channel" -> its
  if (t.lower === "it's" && (R1 === "own" || /^(has|have|had|with|of|in|on|by|for|lost|changed)$/.test(L1) && R1word && !/^(been|got|gotten|a|an|the)$/.test(R1) && frequency(R1) >= 2.5 && !/(ing|ed|ly)$/.test(R1))) {
    fix("its", "Possessive: “its” (no apostrophe); “it's” means it is.");
  }
  // "pushed back too 3pm" -> to
  if (t.lower === "too" && next && (/^\d/.test(next.text) || /^(the|a|an|my|your|his|her|our|their|this|that|these|those)$/.test(R1)) && !/^[,;:]$/.test(prev?.text ?? "") && !atStart && !/^(me|you|him|her|us|them|it|this|that|one|mine|yours)$/.test(L1)) {
    fix("to", "Did you mean “to”? “Too” means also or excessively.");
  }
  // "The guy who's dog bit me" -> whose
  if (t.lower === "who's" && R1word && frequency(R1) >= 2.5 && !/(ing|ed|ly)$/.test(R1) && !YOURE_FOLLOWERS.test(R1) &&
      (/^(guy|person|man|woman|kid|one|girl|boy|friend|neighbor|neighbour|someone|people|family|company|student|teacher|lady|dude|couple|client|customer|owner|author|artist)$/.test(L1) || atStart && next2 && /^(is|was|are|were)$/.test(R2)) &&
      next2 && !/^(the|a|an)$/.test(R2) && (/^(is|was|are|were|bit|ate|ran|got|has|had|won|lost|left|broke|stole|took|made|died|keeps|kept|just|always|never)$/.test(R2) || /(ed|es)$/.test(R2) || EN_VERBS.has(R2))) {
    fix("whose", "Possessive: “whose”; “who's” means who is.");
  }
  // "Were going to be late" -> We're
  if (t.lower === "were" && /ing$/.test(R1) && R1 !== "being" && (atStart || /^(and|so|but|because|now|cause|then|,)$/.test(L1) || prev?.text === ",") &&
      !/^(you|we|they|there|these|those)$/.test(L1)) {
    fix(t.text[0] === "W" ? "We're" : "we're", "Did you mean “we're” (we are)?", t.start, t.end, true);
  }
  // "The dog got lose again" -> loose
  if (t.lower === "lose" && /^(got|get|gets|getting|came|come|comes|broke|break|breaks|cut|let|run|running|ran|is|was|are|were|too|so|hang|hangs|set|turn|turned)$/.test(L1) &&
      (!next || isPunct(next) || /^(again|from|and|in|on|at|for|today|yesterday|last|every|now)$/.test(R1))) {
    fix("loose", "Not tight, not tied up: “loose”.");
  }
  // "How will this effect our timeline?" -> affect
  if (t.lower === "effect" && /^(will|would|can|could|might|may|to|does|did|doesn't|didn't|not|won't|should|this|that|it)$/.test(L1) &&
      next && /^(our|your|my|the|his|her|their|us|you|him|them|it|me|everyone|anyone|people|how|whether)$/.test(R1) && !/^(the|an|a|no|any|side)$/.test(L1)) {
    fix("affect", "The verb is “affect”; “effect” is the noun (the result).");
  }
  // "Everyone showed up accept Mike" -> except
  if (t.lower === "accept" && next && /^\p{Lu}\p{Ll}+$/u.test(next.text) && /^(up|everyone|everybody|all|invited|came|showed|there|here|left|went|everything|done)$/.test(L1)) {
    fix("except", "Did you mean “except” (apart from)?");
  }
  // "nip this in the butt" -> in the bud
  if (t.lower === "butt" && L1 === "the" && L2 === "in" && toks.slice(Math.max(0, i - 6), i - 2).some((x) => /^(nip|nipped|nipping|nips)$/.test(x.lower))) {
    fix("bud", "The phrase is “nip it in the bud”.");
  }
  // "deep-seeded" -> deep-seated ; "visa versa" -> vice versa
  if (t.lower === "seeded" && prev?.text === "-" && L2 === "deep") fix("deep-seated", "The phrase is “deep-seated” (firmly rooted).", toks[i - 2].start, t.end, true);
  if (t.lower === "visa" && R1 === "versa") fix("vice versa", "The phrase is “vice versa”.", t.start, next.end);
  // "two kid's", "three new hire's", "the Smith's!" -> plurals, no apostrophe
  if (/^\p{L}+'s$/u.test(t.text) && !/^(that|it|what|there|here|he|she|who|let|one|where|how|when|why|everyone|someone|nobody|everything|nothing|something|today|now)'s$/.test(t.lower) &&
      (toks.slice(Math.max(0, i - 3), i).some((x) => /^(\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|few|both|multiple|dozens)$/.test(x.lower)) && t.text[0] === t.text[0].toLowerCase() &&
        // (A possessive is followed by its noun: "1921 women's football".)
        (!next || isPunct(next) || /^(and|or|are|were|have|had|starting|start|at|for|in|on|every|from|who|that|this|next|last|to|with|will|would|can|could|still|all)$/.test(R1)) ||
      /^\p{Lu}\p{Ll}+'s$/u.test(t.text) && L1 === "the" && (!next || isPunct(next) || /^(and|are|were|have)$/.test(R1)) && /^(from|to|with|at|meet|visit|love|and)$/.test(L2))) {
    fix(t.text.slice(0, -2) + "s", "A plural takes no apostrophe.");
  }
  // "My moms birthday", "Jakes truck", "The companys new policy" -> possessive
  const POSSESSED = /^(birthday|bday|house|car|truck|place|room|phone|dog|cat|wedding|party|name|number|job|kids|family|garden|office|apartment|funeral|graduation|new|old|policy|website|team|boss|friends|cooking|recipe|advice|idea|fault|turn|stuff|bike|laptop|account|store|shop|restaurant|book|show)$/;
  if (/^(mom|mum|dad|mother|father|sister|brother|friend|wife|husband|boss|son|daughter|cousin|aunt|uncle|grandma|grandpa|neighbor|roommate|girlfriend|boyfriend)s$/.test(t.lower) &&
      /^(my|your|his|her|our|their)$/.test(L1) && POSSESSED.test(R1)) {
    fix(`${t.text.slice(0, -1)}'s`, `Possessive: “${L1} ${t.lower.slice(0, -1)}'s ${R1}”.`);
  }
  if (/^\p{Lu}\p{Ll}+s$/u.test(t.text) && !atStart && POSSESSED.test(R1) && frequency(t.lower.slice(0, -1)) >= 2 &&
      /^(borrowed|borrow|took|take|in|at|to|from|drove|driving|use|used|using|love|loved|like|liked|fixed|is|was|saw|see|visited|visit)$/.test(L1)) {
    fix(`${t.text.slice(0, -1)}'s`, `Possessive: “${t.text.slice(0, -1)}'s ${R1}”.`);
  }
  if (/^\p{Ll}+ys$/u.test(t.text) && /^(the|a|our|my|your|their|his|her|this|that)$/.test(L1) && frequency(t.lower.slice(0, -1)) >= 3 && frequency(t.lower) < 2 &&
      next && lowerWord(next) && !/^(are|were|is|was|have|has|and|or|that|which|who|of|in|on)$/.test(R1)) {
    fix(`${t.text.slice(0, -1)}'s`, `Possessive: “${t.text.slice(0, -1)}'s”.`);
  }
  // "The dog drug his bed into the kitchen" -> dragged
  if (t.lower === "drug" && /^(he|she|they|we|i|you|dog|cat|kid|kids|it)$/.test(L1) && /^(his|her|the|my|their|our|its|him|me|them|it|us|himself|herself|myself|out|in|over|back)$/.test(R1)) {
    fix("dragged", "The past of “drag” is “dragged”.");
  }
  // "She's already ate dinner" -> eaten (an adverb between the auxiliary and the participle)
  const EN_PAST_TO_PP = { ate: "eaten", went: "gone", saw: "seen", did: "done", took: "taken", gave: "given", wrote: "written", drove: "driven",
    rode: "ridden", ran: "run", swam: "swum", began: "begun", broke: "broken", spoke: "spoken", chose: "chosen", froze: "frozen", stole: "stolen",
    threw: "thrown", knew: "known", grew: "grown", flew: "flown", drew: "drawn", sang: "sung", drank: "drunk", rang: "rung", shook: "shaken",
    forgot: "forgotten", fell: "fallen", hid: "hidden", bit: "bitten", woke: "woken", wore: "worn", tore: "torn", came: "come", became: "become" };
  if (EN_PAST_TO_PP[t.lower] && /^(already|just|never|ever|not|finally|recently|probably|also|still|always|totally)$/.test(L1) &&
      /^(has|have|had|she's|he's|it's|i've|we've|they've|you've|i'd|we'd|they'd|she'd|he'd|you'd|hasn't|haven't|hadn't)$/.test(L2)) {
    fix(EN_PAST_TO_PP[t.lower], `After “${L2}”, the past participle: “${EN_PAST_TO_PP[t.lower]}”.`);
  }
  // "Lay down for a bit" -> Lie ; "likes to lay in the sun" -> lie
  if (t.lower === "lay" && (atStart && R1 === "down" && (!next2 || isPunct(next2) || /^(for|if|and|on|a|now|until)$/.test(R2)) ||
      /^(to|will|can|should|'ll|gonna|wanna|just|would|could|might|must)$/.test(L1) && /^(in|on|around|there|out|back)$/.test(R1) && next2 && /^(the|bed|a|my|his|her|their|our|bed|sun|grass|couch|floor|there)$/.test(R2) && !(R1 === "out" && /^(the|a|my)$/.test(R2)))) {
    fix(t.text[0] === "L" ? "Lie" : "lie", "To rest is “lie”; “lay” needs an object (“lay the book down”).");
  }
  // "Come in and set down" -> sit down
  if (t.lower === "set" && R1 === "down" && (!next2 || isPunct(next2) || /^(and|for|please|here|there|now)$/.test(R2)) && (atStart || /^(and|please|just|go|come|to|'ll|will|can)$/.test(L1))) {
    fix("sit", "To take a seat is “sit down”.");
  }
  // "reign in your spending" -> rein in
  if (/^(reign|reigned|reigning|reigns)$/.test(t.lower) && R1 === "in" && next2 && /^(your|his|her|their|our|my|the|it|them|this|that|spending|costs)$/.test(R2)) {
    fix(t.lower.replace("reign", "rein"), "To control is “rein in” (like a horse's reins).");
  }
  // "pouring over my notes" -> poring
  if (/^(pour|pours|poured|pouring)$/.test(t.lower) && R1 === "over" && next2 && /^(my|the|his|her|their|our|your|these|those|old|every|all|it|them)$/.test(R2) &&
      toks.slice(i + 2, i + 5).some((x) => /^(notes|books|book|documents|data|details|files|papers|maps|records|reports|photos|pages|emails|results|numbers|plans|it|them|contract|manual|menu|spreadsheet|textbook|letters)$/.test(x.lower))) {
    fix(t.lower.replace("pour", "por"), "To study closely is “pore over”.");
  }
  // "It's the principal of the thing" -> principle
  if (/^principals?$/.test(t.lower) && (R1 === "of" && /^(the|it)$/.test(R2) && /^(thing|matter|it)$/.test(toks[i + 3]?.lower ?? "") || L1 === "on" || L1 === "in" && /^(agreed|agree|agrees)$/.test(L2))) {
    fix(t.lower.replace("principal", "principle"), "A rule or belief is a “principle”.");
  }
  // "He played a huge roll in" -> role
  if (/^rolls?$/.test(t.lower) && /^(a|the|huge|big|key|major|important|leading|small|minor|crucial|vital|lead|starring|supporting|active|central|title)$/.test(L1) &&
      /^(in|as|model|models|for)$/.test(R1) && !/^(egg|spring|cinnamon|sushi|bread|toilet|paper|honor|drum|bank)$/.test(L1)) {
    fix(t.lower.replace("roll", "role"), "A part someone plays is a “role”.");
  }
  // "We skipped desert" -> dessert
  if (/^deserts?$/.test(t.lower) && /^(skip|skipped|skipping|have|had|eat|ate|order|ordered|share|split|dinner)$/.test(L1) &&
      (!next || isPunct(next) || /^(because|and|but|so|menu|was|is|tonight|after|before|too)$/.test(R1)) && !(L1 === "the" && next && /^\p{Lu}/u.test(next.text))) {
    fix(t.lower.replace("desert", "dessert"), "The sweet course is “dessert”; a “desert” is sand.");
  }
  // "I'll defiantly be there" -> definitely
  if (t.lower === "defiantly" && next && /^(be|go|come|recommend|try|need|want|get|do|buy|use|coming|going|will|worth|not|the)$/.test(R1)) {
    fix("definitely", "Did you mean “definitely” (for sure)? “Defiantly” means rebelliously.");
  }
  // "I'd advice you to read" -> advise
  if (t.lower === "advice" && /^(to|'d|i'd|would|will|'ll|i|we|they|can|could|should|strongly|please)$/.test(L1) && /^(you|him|her|them|us|me|against|that|everyone|anyone)$/.test(R1)) {
    fix("advise", "The verb is “advise”; “advice” is the noun.");
  }
  // "Are team won the tournament!" -> Our
  if (t.lower === "are" && atStart && /^(team|house|car|dog|kids|family|friends|teacher|boss|company|school|plan|flight|office|class|neighbors|daughter|son|baby|cat|new)$/.test(R1) &&
      next2 && /^(won|lost|is|was|has|got|made|left|just|finally|are)$/.test(R2)) {
    fix("Our", "Did you mean “Our” (belonging to us)?", t.start, t.end, true);
  }

  // ---------- Fifth blind round (2026-10-12) ----------
  const R3 = toks[i + 3]?.lower ?? "";
  const objPron = /^(me|you|him|her|us|them|it)$/;
  // "lost there best player" -> their (a possessive before an adjective and its noun)
  if (t.lower === "there" && /^(best|worst|own|first|last|new|old|favorite|favourite|biggest|only|whole|entire|main|top|latest)$/.test(R1) && next2 && lowerWord(next2) &&
      !/^(is|are|was|were|be|been|will|would|can|could|has|have|had|and|or|but|to|of|in|on|at|for)$/.test(R2) &&
      // ("I have been there last year": a time, not a possessive.)
      !/^(year|week|month|night|time|summer|winter|spring|fall|autumn|weekend|day|morning|evening|friday|saturday|sunday|monday|tuesday|wednesday|thursday)$/.test(R2) &&
      !/^(is|are|was|were|be|been|over|out|in|here|up|down|back|from|went|go|gone|got|get|lived|live|stayed|stay|moved|it|him|her|them|me|you|us)$/.test(L1)) {
    fix("their", "Did you mean “their” (belonging to them)?");
  }
  // "I laid on the couch" -> lay ("lie, lay, lain": to rest; "lay, laid": to put something down)
  if (t.lower === "laid" && /^(i|you|he|she|we|they)$/.test(L1) && /^(on|in|there|around|awake|still|back|on|beside|next|under)$/.test(R1)) {
    fix("lay", "To rest on something is “lie” (past “lay”); “laid” means “put something down”.");
  }
  // "Please lay down if you feel dizzy" -> lie down
  if (t.lower === "lay" && R1 === "down" && (!next2 || isPunct(next2) || /^(if|for|and|on|in|a|now|until|before|after|when)$/.test(R2)) &&
      /^(please|go|to|should|must|can|could|will|just|'ll|need|i'll|you'll|we'll)$/.test(L1)) {
    fix("lie", "To rest is “lie down”; “lay” needs an object (“lay the baby down”).");
  }
  // "arrived to Montreal" -> in (a city)
  if (t.lower === "to" && /^(arrived|arrive|arrives|arriving)$/.test(L1) && next && /^\p{Lu}/u.test(next.text)) {
    fix("in", "We arrive “in” a city or country (“at” a smaller place), not “to”.");
  }
  // "I couldn't assist the conference" -> attend (French "assister à")
  if (/^(assist|assisted|assisting)$/.test(t.lower) && /^(the|a|an|my|our|this|that|your|his|her|their)$/.test(R1) &&
      /^(conference|meeting|class|wedding|course|concert|lecture|event|show|ceremony|seminar|workshop|session|funeral|party|webinar|game|match)$/.test(R2)) {
    fix(t.lower.replace("assist", "attend"), "“Assist” means help; to be present at an event is “attend”.");
  }
  // "She's very sensible to criticism" -> sensitive (French "sensible")
  if (t.lower === "sensible" && R1 === "to" && /^(criticism|light|cold|heat|noise|pain|sun|touch|stress|smells|sound|change|changes|gluten|lactose)$/.test(R2)) {
    fix("sensitive", "“Sensible” means reasonable; easily affected is “sensitive”.");
  }
  // "more easy" -> easier, "the most good" -> best
  const EN_COMPARATIVE = { easy: ["easier", "easiest"], big: ["bigger", "biggest"], small: ["smaller", "smallest"], fast: ["faster", "fastest"],
    cheap: ["cheaper", "cheapest"], happy: ["happier", "happiest"], nice: ["nicer", "nicest"], old: ["older", "oldest"], young: ["younger", "youngest"],
    long: ["longer", "longest"], short: ["shorter", "shortest"], hard: ["harder", "hardest"], large: ["larger", "largest"], busy: ["busier", "busiest"],
    funny: ["funnier", "funniest"], pretty: ["prettier", "prettiest"], early: ["earlier", "earliest"], late: ["later", "latest"], tall: ["taller", "tallest"],
    strong: ["stronger", "strongest"], quick: ["quicker", "quickest"], hot: ["hotter", "hottest"], cold: ["colder", "coldest"], warm: ["warmer", "warmest"],
    good: ["better", "best"], bad: ["worse", "worst"], high: ["higher", "highest"], low: ["lower", "lowest"], close: ["closer", "closest"],
    safe: ["safer", "safest"], great: ["greater", "greatest"], fun: ["more fun", "most fun"], heavy: ["heavier", "heaviest"], lucky: ["luckier", "luckiest"] };
  if (/^(more|most)$/.test(t.lower) && EN_COMPARATIVE[R1] && R1 !== "fun" && !/^(of|than)$/.test(L1) &&
      !(next2 && /^(and|or)$/.test(R2) && toks[i + 3] && /(ive|ous|ful|ing|ed|ic|al)$/.test(R3))) {
    const [comparative, superlative] = EN_COMPARATIVE[R1];
    fix(t.lower === "more" ? comparative : superlative, `Short adjectives take -er / -est: “${t.lower === "more" ? comparative : superlative}”.`, t.start, next.end);
  }
  // "Where you are going?" -> "Where are you going?" (a direct question keeps the inversion)
  if (/^(where|what|when|why|how|who)$/.test(t.lower) && (i === 0 || isBoundary(prev)) && /^(you|we|they|he|she|it|i)$/.test(R1) &&
      /^(are|is|am|were|was|have|has|had|can|could|will|would|should|did|didn't|don't|doesn't|do|does|can't|won't|aren't|isn't|wasn't|weren't)$/.test(R2)) {
    let k = i + 3;
    while (toks[k] && !/^[.!?]$/.test(toks[k].text)) k++;
    if (toks[k]?.text === "?") fix(`${next2.text} ${next.text}`, "In a direct question, the verb comes before the subject.", next.start, next2.end, true);
  }
  // "apple's for sale" -> apples ; "My friend's are" -> friends (a plural, not a possessive)
  if (/^\p{Ll}+'s$/u.test(t.text) && (R1 === "for" && R2 === "sale" || /^(are|were)$/.test(R1) && /^(my|your|his|her|our|their|the|all|some)$/.test(L1))) {
    fix(t.text.slice(0, -2) + "s", "A plural takes no apostrophe: “apples”, not “apple's”.");
  }
  // "My parents house" -> parents' (whose house)
  if (t.lower === "parents" && /^(my|your|his|her|our|their)$/.test(L1) && /^(house|home|place|car|garden|room|basement|anniversary|wedding|dog|cat|farm|kitchen|apartment|flat)$/.test(R1)) {
    fix("parents'", "Possessive plural: “my parents' house”.");
  }
  // "back form your work email" -> from
  if (t.lower === "form" && /^(back|away|far|apart|across|out|emails?|messages?|letters?|calls?)$/.test(L1) && next && /^(your|my|his|her|our|their|the|a|an|this|that)$/.test(R1)) {
    fix("from", "Did you mean “from”?");
  }
  // "too lose" -> too loose (after "too", the adjective)
  if (t.lower === "lose" && L1 === "too") fix("loose", "After “too”, the adjective “loose” (not tight).");
  // "had loose track" -> lost
  if (t.lower === "loose" && R1 === "track") fix(/^(had|has|have|'ve|'d)$/.test(L1) ? "lost" : "lose", "“Lose track of”: the verb “lose” (past “lost”).");
  // "Everyone was invited accept me" -> except ; "accept for" -> except for
  if (t.lower === "accept" && (R1 === "for" && next2 && /^(the|a|an|me|him|her|us|them|that|this|one|my|your|his|our|their)$/.test(R2) ||
      /^(invited|was|were|came|went|there|left|here|everyone|everybody|all)$/.test(L1) && objPron.test(R1))) {
    fix("except", "Did you mean “except” (apart from)? “Accept” means agree to.");
  }
  // "against my principals" -> principles (rules you live by)
  if (t.lower === "principals" && /^(my|your|his|her|our|their)$/.test(L1) && /^(against|of|on|by|with|to|from)$/.test(L2)) {
    fix("principles", "Rules or beliefs are “principles”; a “principal” is a school head.");
  }
  // "take a quick brake" -> break
  if (t.lower === "brake" && (/^(take|took|taking|takes|need|needs|needed|have|had|having)$/.test(L2) && /^(a|the)$/.test(L1) ||
      /^(quick|short|little|coffee|lunch|well-deserved|long)$/.test(L1) && /^(a|the|my|our)$/.test(L2))) {
    fix("break", "A pause is a “break”; a “brake” stops a car.");
  }
  // "I'll need too more days" -> two
  if (t.lower === "too" && (R1 === "more" && next2 && /^(days|weeks|months|years|hours|minutes|times|people|tickets|weeks|nights)$/.test(R2) ||
      /^(days|weeks|months|years|hours|minutes|nights|tickets|kids|children)$/.test(R1) && /^(in|for|need|needs|next|last|the|about|only|just|or|and)$/.test(L1))) {
    fix("two", "The number is “two”.");
  }
  // "The meeting begun late" -> began (no "have" before the participle)
  const EN_PAST_FOR_PP = { begun: "began", sung: "sang", swum: "swam", rung: "rang", sunk: "sank", shrunk: "shrank", sprung: "sprang" };
  if (EN_PAST_FOR_PP[t.lower] && prev && (/^(i|you|he|she|we|they|it)$/.test(L1) || lowerWord(prev) && /^(the|my|our|your|his|her|their|a)$/.test(L2)) &&
      !toks.slice(Math.max(0, i - 4), i).some((x) => /^(have|has|had|'ve|'s|'d|be|been|being|was|were|is|are|get|got)$/.test(x.lower))) {
    fix(EN_PAST_FOR_PP[t.lower], `Without “have”, the simple past: “${EN_PAST_FOR_PP[t.lower]}”.`);
  }
  // "wants to become engineer" -> an engineer
  const EN_JOBS = /^(engineer|doctor|teacher|nurse|lawyer|developer|designer|architect|accountant|actor|actress|artist|writer|journalist|pilot|chef|cook|dentist|vet|veterinarian|scientist|programmer|student|firefighter|police officer|photographer|musician|manager|consultant|electrician|plumber|mechanic|pharmacist|translator|surgeon|astronaut|baker|farmer|waiter|waitress|lawyer|entrepreneur|athlete|economist|psychologist|therapist|teacher|professor|researcher|analyst)$/;
  if (/^(become|became|becoming|becomes|as)$/.test(t.lower) && EN_JOBS.test(R1) && (t.lower !== "as" || /^(work|works|worked|working|job)$/.test(L1))) {
    fix(`${/^[aeiou]/.test(R1) ? "an" : "a"} ${next.text}`, `A job takes an article: “${/^[aeiou]/.test(R1) ? "an" : "a"} ${next.text}”.`, next.start, next.end);
  }
  // "I have 25 years" -> I am 25 years old
  if (/^(have|has)$/.test(t.lower) && /^(i|he|she|we|they|you)$/.test(L1) && /^\d{1,3}$/.test(R1) && R2 === "years" &&
      !/^(of|old|ago|in|experience|left|to)$/.test(R3)) {
    const be = L1 === "i" ? "am" : t.lower === "has" ? "is" : "are";
    fix(`${be} ${next.text} years old`, "Age uses “be”: “I am 25 years old”.", t.start, next2.end);
  }
  // "Can't wait to here all about it" -> hear
  if (t.lower === "here" && L1 === "to" && /^(about|from|all|that|what|how|more|back|you|it|the|your|my|his|her|their|our|them|him|this|some|any|everything|it)$/.test(R1)) {
    fix("hear", "Did you mean “hear” (listen)?");
  }
  // "I'm loosing my mind" -> losing
  if (t.lower === "loosing") fix("losing", "Did you mean “losing” (lose)? “Loosing” is from “loose” (untie).");
  // "It was a really nice diner" -> dinner (a "diner" is a restaurant)
  if (t.lower === "diner" && /^(nice|lovely|great|delicious|romantic|family|good|wonderful|amazing|big|late|early|for|after|before|during|over|our|your|tonight's|christmas|thanksgiving)$/.test(L1)) {
    fix("dinner", "The evening meal is “dinner”; a “diner” is a restaurant.");
  }
  // "I'll by bread" -> buy
  if (t.lower === "by" && /^(will|'ll|to|can|could|should|must|gonna|wanna|let's|didn't|don't|i'll|we'll|you'll|he'll|she'll|they'll)$/.test(L1) && next && lowerWord(next) &&
      !/^(the|then|now|myself|yourself|himself|herself|ourselves|themselves|car|bus|train|plane|email|phone|mail|hand|far|default|accident|mistake|chance)$/.test(R1)) {
    fix("buy", "Did you mean “buy” (purchase)?");
  }
  // "he through his phone" -> threw
  // (The subject starts the clause: "walk you through the pricing" is fine.)
  if (t.lower === "through" && /^(i|you|he|she|we|they)$/.test(L1) && /^(his|her|my|their|our|your|the|a|an|it|them|up|away|out|me|him|us)$/.test(R1) &&
      (i === 1 || isBoundary(toks[i - 2]) || /^(and|so|then|but|when|because|that)$/.test(L2))) {
    fix("threw", "Did you mean “threw” (past of “throw”)?");
  }
  // "near of the beach" -> near
  if (t.lower === "near" && R1 === "of") fix("near", "“Near” takes no “of”: “near the beach”.", t.start, next.end);
  // "the person which helped me" -> who
  if (t.lower === "which" && /^(person|people|man|woman|guy|girl|boy|friend|someone|somebody|anyone|everyone|teacher|doctor|neighbor|neighbour|colleague|coworker|kid|child|children|men|women|guys|friends|student|students|customer|customers|client|clients)$/.test(L1) &&
      next && lowerWord(next) && !/^(is|was)$/.test(R1) || false) {
    fix("who", "For people, use “who”, not “which”.");
  }
  // "a lot of persons" -> people
  if (t.lower === "persons" && (/^(many|few|several|most|other)$/.test(L1) || L1 === "of" && /^(lot|lots)$/.test(L2))) {
    fix("people", "The everyday plural of “person” is “people”.");
  }
  // "She works hardly" -> hard ("hardly" means barely)
  if (t.lower === "hardly" && /^(work|works|worked|working|try|tries|tried|trying|study|studies|studied|studying|train|trained|training|push|pushed)$/.test(L1) &&
      (atEnd || /^(to|for|on|and|but|so|every|all|at|in)$/.test(R1))) {
    fix("hard", "“Hardly” means barely; with effort is “hard”.");
  }
  // "My manager learned me how to" -> taught (French "apprendre à quelqu'un")
  if (/^(learned|learnt|learn|learns|learning)$/.test(t.lower) && objPron.test(R1) && R1 !== "it" &&
      /^(how|to|about|english|french|the|a|everything|that|this|so)$/.test(R2)) {
    const teach = { learned: "taught", learnt: "taught", learn: "teach", learns: "teaches", learning: "teaching" }[t.lower];
    fix(teach, `To give knowledge is “teach” (“${teach} me”); “learn” is what the student does.`);
  }
  // "I'm so boring in this meeting" -> bored
  if (t.lower === "boring" && /^(i'm|im|i|we're|was|am)$/.test(toks.slice(Math.max(0, i - 3), i).map((x) => x.lower).find((w) => /^(i'm|im|we're|am|was)$/.test(w)) ?? "") &&
      toks.slice(Math.max(0, i - 3), i).some((x) => /^(i'm|im|we're|am)$/.test(x.lower) || x.lower === "was" && /^(i|we)$/.test(toks[toks.indexOf(x) - 1]?.lower ?? "")) &&
      (/^(in|at|with|right|today|here|to)$/.test(R1) || atEnd) && !/^(so|very|really|too|kinda|super|getting|always)$/.test(R1)) {
    fix("bored", "How you feel is “bored”; “boring” is what bores you.");
  }
  // "He explained the problem very clear" -> clearly (an adverb for the verb)
  if (/^(clear|quick|slow|careful|quiet|loud|easy|perfect|fluent|honest|proper|correct|nice)$/.test(t.lower) && (atEnd || /^(and|but|so|to)$/.test(R1)) &&
      /^(very|so|really|too|pretty|quite)$/.test(L1) && toks.slice(Math.max(0, i - 6), i - 1).some((x) => /^(explained|explain|explains|speak|speaks|spoke|talk|talks|talked|write|writes|wrote|drive|drives|drove|work|works|worked|answered|said|read|sing|sings|sang|did|done|played|plays)$/.test(x.lower))) {
    const adverb = { easy: "easily", quiet: "quietly" }[t.lower] ?? (/le$/.test(t.lower) ? t.lower.replace(/le$/, "ly") : `${t.lower}ly`);
    fix(adverb, `The verb takes an adverb: “${adverb}”.`);
  }
  // "I'll call you when I will arrive" -> arrive (no "will" in a time clause)
  if (t.lower === "will" && /^(i|you|we|they|he|she|it)$/.test(L1) && /^(when|once|until|till|before|after|as soon as|soon)$/.test(L2) &&
      next && EN_VERBS.has(R1) && (L2 !== "soon" || toks[i - 3]?.lower === "as")) {
    const verb = /^(he|she|it)$/.test(L1) ? (R1 === "be" ? "is" : R1 === "have" ? "has" : /(s|sh|ch|x|o)$/.test(R1) ? `${R1}es` : /[^aeiou]y$/.test(R1) ? `${R1.slice(0, -1)}ies` : `${R1}s`) : R1 === "be" ? (L1 === "i" ? "am" : "are") : R1;
    fix(verb, `After “${L2}”, the present, not “will”: “${L2} ${L1} ${verb}”.`, t.start, next.end);
  }
  // "suggest you to try" -> suggest you try
  if (t.lower === "to" && /^(you|him|her|them|us|me)$/.test(L1) && /^(suggest|suggested|suggests|recommend|recommended|recommends)$/.test(L2) && next && EN_VERBS.has(R1)) {
    fix(prev.text, `“${L2} ${L1}” takes the bare verb, without “to”.`, prev.start, t.end, true);
  }

  // "My laptop and my phone needs charging", "My sister and her husband owns" -> plural
  if (prev && toks[i - 2] && toks[i - 3] && toks[i - 4] && toks[i - 5] && /^(my|your|his|her|our|their|the)$/.test(toks[i - 5].lower) &&
      lowerWord(toks[i - 4]) && toks[i - 3].lower === "and" && /^(my|your|his|her|our|their|the)$/.test(L2) && lowerWord(prev) &&
      (!toks[i - 6] || isBoundary(toks[i - 6])) && /^\p{Ll}+s$/u.test(t.text)) {
    const base = t.lower === "has" ? "have" : t.lower === "is" ? "are" : t.lower === "was" ? "were" : t.lower === "does" ? "do" : enBaseOfThird(t.lower);
    if (base && enNounNumber(prev, frequency) === "sg" && enNounNumber(toks[i - 4], frequency) === "sg") fix(base, "Two subjects joined by “and”: plural verb.");
  }
  // "Neither the printer nor the scanner work" -> works ; "Either the manager or her assistants is" -> are
  if (prev && toks[i - 2] && /^(nor|or)$/.test(toks[i - 3]?.lower ?? "") && /^(the|my|your|his|her|our|their|a|an)$/.test(L2) && lowerWord(prev) &&
      toks.slice(Math.max(0, i - 8), i - 3).some((x) => /^(neither|either)$/.test(x.lower))) {
    const num = enNounNumber(prev, frequency);
    if (num === "sg" && EN_VERBS.has(t.lower) && !/^(be|do|have)$/.test(t.lower)) fix(enThirdPerson(t.lower), "With “neither … nor”, the verb agrees with the nearest subject.");
    if (num === "pl" && /^(is|was|has|does)$/.test(t.lower)) fix({ is: "are", was: "were", has: "have", does: "do" }[t.lower], "With “either … or”, the verb agrees with the nearest subject.");
  }
  // "What time do the store open?" -> does
  if (t.lower === "do" && /^(what|when|where|why|how|time)$/.test(L1) && /^(the|my|your|his|her|our|this|that)$/.test(R1) && next2 && enNounNumber(next2, frequency) === "sg" &&
      toks[i + 3] && EN_VERBS.has(toks[i + 3].lower)) {
    fix("does", "The subject is singular: “does”.");
  }
  // "Here are the report" -> Here is
  if (/^(here|there)$/.test(L1) && t.lower === "are" && /^(the|my|your|this|that|a|an|our|his|her)$/.test(R1) && next2 && enNounNumber(next2, frequency) === "sg" &&
      !(toks[i + 3] && /^(and|of)$/.test(toks[i + 3].lower))) {
    fix("is", "The noun is singular: “is”.");
  }
  // "The package was deliver yesterday", "The meeting was cancel" -> participle
  // ("The camera is fire": slang, at the end of the clause.)
  if (/^(was|were|is|are|been|be|being|get|got)$/.test(L1) && EN_VERBS.has(t.lower) && !EN_ADJ_VERBS.test(t.lower) && !/^(able|going|about|supposed)$/.test(t.lower) &&
      !(t.lower === "fire" && (atEnd || isPunct(next))) &&
      (atEnd || /^(by|yesterday|today|last|because|on|at|in|for|and|before|after|twice|again|this|early|late)$/.test(R1)) && !/^(to)$/.test(R1)) {
    // ("never been warn" in a listing for clothes: "worn", round twelve.)
    const pp = t.lower === "warn" && enClothesWorn(toks, i) ? "worn" : enParticipleOf(t.lower, frequency);
    if (pp && frequency(pp) >= 2.5) fix(pp, `Passive voice: the past participle “${pp}”.`);
  }
  // "We should finished the draft" -> finish
  if (/^(should|could|would|will|can|must|might|may|shall|cannot|can't|won't|wouldn't|shouldn't|couldn't|mustn't|didn't|don't|doesn't|to)$/.test(L1) &&
      /^\p{Ll}+ed$/u.test(t.text) && !(L1 === "to" && /^(used|look|looking|forward|according|due|related|compared|exposed|devoted|committed|opposed|attached|addicted|dedicated)$/.test(L2))) {
    const base = [t.lower.slice(0, -2), t.lower.slice(0, -1), t.lower.replace(/ied$/, "y"), t.lower.replace(/(.)\1ed$/, "$1")].find((b) => EN_VERBS.has(b) && enPastOf(b, frequency) === t.lower);
    if (base && !(L1 === "to" && R1 === "by")) fix(base, `After “${L1}”, the base form: “${base}”.`);
  }
  // "when I will arrive" -> arrive
  if (t.lower === "will" && /^(i|you|we|they|he|she|it)$/.test(L1) && EN_TIME_CLAUSE.test(L2) && next && EN_VERBS.has(R1) && R1 !== "be" &&
      toks.slice(0, i - 2).some((x) => /^(will|'ll|i'll|we'll|you'll|they'll|he'll|she'll|going)$/.test(x.lower))) {
    fix(/^(he|she|it)$/.test(L1) ? enThirdPerson(R1) : R1, "In a time clause (“when …”), use the present, not “will”.", t.start, next.end, true);
  }
  // "He has been work here" -> working
  if (L1 === "been" && /^(has|have|had|'ve|i've|we've|you've|they've|he's|she's)$/.test(L2) && EN_VERBS.has(t.lower) && !EN_ADJ_VERBS.test(t.lower) &&
      /^(here|there|for|since|on|at|in|all|hard|from|with|together|really|so|very)$/.test(R1)) {
    fix(ingForm(t.lower), "Present perfect continuous: “has been working”.");
  }
  // "She would rather to work" -> would rather work
  if (t.lower === "to" && L1 === "rather" && /^(would|'d|i'd|you'd|we'd|they'd|he'd|she'd)$/.test(L2) && lowerWord(next)) fix(next.text, "After “would rather”, no “to”.", t.start, next.end, true);
  // "made us to rewrite" (any verb), "must to submit"
  if (t.lower === "to" && /^(me|him|her|us|them|you)$/.test(L1) && /^(make|makes|made|making|let|lets|letting|had|watch|watched|saw|heard)$/.test(L2) &&
      lowerWord(next) && frequency(R1) >= 3 && !/^(the|a|an|my|your|his|her|our|their|this|that|it|be)$/.test(R1)) {
    fix(next.text, `After “${L2} ${L1}”, no “to”.`, t.start, next.end, true);
  }
  if (t.lower === "to" && /^(must|can|could|should|will|would|might|may|shall|cannot|can't|mustn't|shouldn't|won't|wouldn't|couldn't)$/.test(L1) && lowerWord(next) && frequency(R1) >= 3 &&
      !/^(the|a|an|my|your|his|her|our|their|this|that|it)$/.test(R1)) {
    fix(next.text, `After “${L1}”, no “to”.`, t.start, next.end, true);
  }
  // "He suggested to postpone" (any verb)
  // (Not the passive: "is widely considered to have been".)
  if (t.lower === "to" && EN_GERUND_VERBS.test(L1) && !/^(the|a|an|my|your|his|her|its|our|their|of|this|that)$/.test(L2) && lowerWord(next) &&
      !toks.slice(Math.max(0, i - 4), i - 1).some((x) => /^(is|are|was|were|be|been|being|'s|'re)$/.test(x.lower)) &&
      frequency(ingForm(R1)) >= 2.5 && !/^(the|a|an|my|your|it|him|her|them|me|us|be)$/.test(R1)) {
    fix(ingForm(R1), `After “${L1}”, use the -ing form: “${ingForm(R1)}”.`, t.start, next.end);
  }
  // "its making a noise" -> it's
  // (Only before a word that follows a verb: "its supporting columns" is an adjective.)
  if (t.lower === "its" && next && /^\p{Ll}+ing$/u.test(next.text) && (EN_VERBS.has(R1.replace(/ing$/, "")) || EN_VERBS.has(R1.replace(/ing$/, "e"))) &&
      (!next2 || isPunct(next2) || /^(a|an|the|my|your|his|her|our|their|me|you|him|us|them|it|to|up|down|out|on|in|at|for|so|really|very|too|again|now|well|badly|fine|fun|hard|everything|something|nothing)$/.test(R2))) {
    if (!/^(building|meeting|ending|opening|beginning|feeling|setting|ceiling|painting|clothing|wedding|morning|evening|training|marketing|funding|housing|lighting|parking|pricing|rating|ranking|recording|reading|rating|spending|timing|warning|landing|filling|lining|being)$/.test(R1)) {
      fix("it's", "Did you mean “it's” (it is)? “Its” is the possessive.");
    }
  }
  // "Let me know when your back" -> you're
  if (t.lower === "your" && /^(back|home|here|there|ready|free|available|finished|done|right|welcome|sure|late|online|outside|inside|awake|asleep|away|busy|almost)$/.test(R1) &&
      (atEnd || isPunct(next2) || !next2 || /^(from|and|so|with|to|at|in|on|now|yet|or|then|already|because)$/.test(R2)) &&
      !(R1 === "back" && next2 && /^(pain|door|yard|seat|pocket|garden|teeth)$/.test(R2)) &&
      // ("out of your home", "a pain in your back", "on your right": a noun after a preposition)
      !/^(of|in|on|at|to|from|into|onto|for|with|around|inside|outside|near|behind|under|over|through|across|against|by|about|without)$/.test(L1) &&
      // ("Clean your home", "Your home and garden": "home" is mostly a noun, "you're" needs a clause that calls for it)
      (R1 !== "home" || (/^(when|whenever|if|once|until|till|while|because|since|unless|that|hope|think|guess|glad)$/.test(L1) ? !/^(and|at|in|on|to)$/.test(R2) :
        (!prev || isPunct(prev)) && (/^(already|now)$/.test(R2) || R2 === "from" && /^(work|school|vacation|holiday)$/.test(toks[i + 3]?.lower ?? ""))))) {
    fix("you're", "Did you mean “you're” (you are)?", t.start, t.end);
  }
  // "The soup was to salty" -> too
  if (t.lower === "to" && /^(is|was|are|were|be|been|it's|that's|feel|feels|felt|seem|seems|seemed|looks|looked|sounds|sounded|getting|got|became)$/.test(L1) &&
      lowerWord(next) && !EN_VERBS.has(R1) && frequency(R1) >= 3 && (/(y|ful|ous|ive|ic|al|ble|ent|ant|ish|less|ed|ing|big|hot|cold|late|early|fast|slow|long|short|much|many|old|young|small|tight|loose|loud|soft|hard|high|low)$/.test(R1) ||
       /^(nice|good|bad|tired|busy|expensive|cheap|far|close|full|sick|scared|afraid|sure|fun|cute|weird|risky|dark|bright|heavy|light|strong|weak|tight|dry|wet|rich|poor|safe|dangerous|complicated|late|soon|big|large|huge|tiny|cool|warm|hot|cold)$/.test(R1)) &&
      (atEnd || !next2 || isPunct(next2) || /^(for|to|and|but|so|now|today|in|on|at)$/.test(R2)) && !/^(the|a|an|my|your|his|her|our|their|this|that|be|me|him|us|them)$/.test(R1)) {
    fix("too", "Did you mean “too” (excessively)?");
  }
  // "I'm not sure weather the train will run" -> whether
  if (t.lower === "weather" && /^(sure|know|knew|wonder|wondering|wondered|decide|decided|ask|asked|check|see|doubt|unsure|idea|tell|whether)$/.test(L1) && next && !/^(is|was|forecast|report|conditions|today|outside)$/.test(R1)) {
    fix("whether", "Did you mean “whether” (if)?");
  }
  // complement / compliment
  if (/^complement(ed|s|ing)?$/.test(t.lower) && /^(the|him|her|them|me|us|you|my|his|our)$/.test(R1) && toks.slice(i + 1, i + 6).some((x) => /^(on|for)$/.test(x.lower))) {
    fix(t.lower.replace("complement", "compliment"), "To praise someone is to “compliment” them.");
  }
  if (/^compliment(s|ed|ing)?$/.test(t.lower) && L1 === "to" && /^(the|a|its|their|your)$/.test(R1) &&
      toks.slice(i + 1, i + 5).some((x) => /^(dish|wine|meal|lamb|beef|fish|cheese|flavor|flavors|flavour|food|color|colors|colour|decor|outfit|design|style|dessert|sauce|taste|room)$/.test(x.lower))) {
    fix(t.lower.replace("compliment", "complement"), "What goes well with something “complements” it.");
  }
  // "will site several reasons" -> cite
  if (/^(site|sites|sited|siting)$/.test(t.lower) && /^(to|will|would|can|could|should|must|may|might|please|always|often|did|didn't|i|we|they|you)$/.test(L1) &&
      /^(several|many|the|a|an|this|that|these|those|reasons|sources|examples|studies|statistics|evidence|figures|cases|his|her|their|our|your|my|two|three|some)$/.test(R1) &&
      toks.slice(i + 1, i + 5).some((x) => /^(reasons|sources|examples|studies|statistics|evidence|figures|cases|reason|source|study|article|articles|paper|papers|authors|report|data)$/.test(x.lower))) {
    fix(t.lower.replace("site", "cite").replace("citing", "citing"), "To quote a source is to “cite” it.");
  }
  // strait / straight
  if (t.lower === "strait" && /^(to|home|ahead|away|back|into|up|down|over|for|in|out|on|through|line|face|answer)$/.test(R1)) fix("straight", "Did you mean “straight” (directly)?");
  // peek / peak
  if (t.lower === "peek" && L1 === "the" && toks.slice(Math.max(0, i - 4), i).some((x) => /^(reached|reach|climbed|climb|summit|top|at|hit|reaching)$/.test(x.lower))) fix("peak", "The top of a mountain is the “peak”.");
  // moral / morale
  if (t.lower === "moral" && (/^(low|high|boost|boosted|team|staff|employee|employees|troop|troops|good|poor)$/.test(L1) && (atEnd || /^(among|is|was|has|and|in|of|on)$/.test(R1)))) fix("morale", "Team spirit is “morale”.");
  // mouse / mousse
  if (t.lower === "mouse" && /^(chocolate|salmon|lemon|strawberry|raspberry|mango|hair)$/.test(L1)) fix("mousse", "The dessert is a “mousse”.");
  // bred / bread
  if (t.lower === "bred" && (/^(fresh|of|some|the|white|brown|whole|sliced|garlic|homemade|no)$/.test(L1) && (atEnd || /^(and|every|for|with|from|in|is|was|on)$/.test(R1)) && !/^(well|true|pure|selectively)$/.test(L1))) {
    fix("bread", "Did you mean “bread”?");
  }
  // herd / heard
  if (t.lower === "herd" && /^(i|you|we|they|he|she|have|has|had|never|just|already|not)$/.test(L1) && next && /^(the|a|that|it|about|from|you|him|her|them|this|of|what|nothing|something|anything)$/.test(R1)) {
    fix("heard", "Past of “hear”: “heard”.");
  }
  // discrete / discreet
  if (t.lower === "discrete" && /^(be|very|so|stay|remain|more|is|was|being|quite)$/.test(L1) && (atEnd || /^(about|with|and|when|please|regarding)$/.test(R1))) {
    fix("discreet", "Careful not to tell: “discreet”.");
  }
  // "The Mount Everest", "the Lake Tahoe" -> no "the"
  if (t.lower === "the" && /^(Mount|Lake|Mt)$/.test(next?.text ?? "") && /^\p{Lu}/u.test(next2?.text ?? "")) {
    fix(paragraph.slice(next.start, next2.end), "Names of mountains and lakes take no “the”.", t.start, next2.end, true);
  }
  // "The sun rises in east" -> in the east
  if (/^(in|from|to)$/.test(t.lower) && /^(east|west|north|south)$/.test(next?.text ?? "") && (!next2 || isPunct(next2) || /^(and|of)$/.test(R2)) &&
      !/^(far|back|out|up|down|further)$/.test(L1)) {
    fix(`${t.lower} the ${R1}`, "Directions take “the”: “in the east”.", t.start, next.end);
  }
  // "out of the office form Monday" -> from
  if (t.lower === "form" && next && !/^(the|a|an|this|that|application|order|tax|consent|registration|contact|online|paper|claim|entry|booking|web|feedback|sign-up|signup)$/.test(L1) &&
      (/^(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|today|tomorrow|now|\d+)$/i.test(R1) ||
       /^(email|message|letter|call|text|note|gift|package|parcel|reply|answer|news|update|invoice)$/.test(L1))) {
    fix("from", "Did you mean “from”?");
  }
  // "Please sing the attached form" -> sign
  if (/^(sing|sings|singing|sang)$/.test(t.lower) && /^(the|this|your|my|our|here|both|it)$/.test(R1) &&
      toks.slice(i + 1, i + 5).some((x) => /^(form|contract|document|documents|papers|agreement|lease|petition|forms|here|nda|waiver|copy|attached|below)$/.test(x.lower))) {
    fix({ sing: "sign", sings: "signs", singing: "signing", sang: "signed" }[t.lower], "Did you mean “sign” (write your name)?");
  }
  // "Please let me known" -> know
  if (t.lower === "known" && /^(me|us)$/.test(L1) && /^(let|lets)$/.test(L2)) fix("know", "“Let me know”.");
  // "She works at a hospital ad a nurse" -> as
  if (t.lower === "ad" && /^(a|an)$/.test(R1) && toks.slice(Math.max(0, i - 6), i).some((x) => /^(work|works|worked|working|job|employed|serve|serves|served|hired|started)$/.test(x.lower))) fix("as", "Did you mean “as”?");
  // "I herd", "who cam to" -> came
  if (t.lower === "cam" && /^(who|i|he|she|we|they|you|it|that|then|finally|everyone)$/.test(L1) && /^(to|back|home|in|over|out|up|down|with|from|here|by)$/.test(R1)) fix("came", "Did you mean “came”?");
  // Learner prepositions ("interested for", "at Monday", "listen music")
  if (t.lower === "for" && L1 === "interested") fix("in", "One is “interested in” something.");
  if (t.lower === "at" && /^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i.test(R1) && !/^(arrive|arrived|look|looked)$/.test(L1)) fix("on", "Days take “on”: “on Monday”.");
  if (t.lower === "in" && /^(january|february|march|april|may|june|july|august|september|october|november|december)$/i.test(R1) && /^([1-9]|[12]\d|3[01])(st|nd|rd|th)?$/.test(R2)) fix("on", "A date takes “on”: “on May 5”.");
  if (t.lower === "on" && R1 === "the" && /^(morning|afternoon|evening)$/.test(R2) && (!toks[i + 3] || isPunct(toks[i + 3])) && !/^(of)$/.test(toks[i + 3]?.lower ?? "")) fix("in", "“In the morning”.");
  if (t.lower === "in" && R1 === "the" && R2 === "weekend") fix("on", "“On the weekend” (or “at the weekend” in British English).");
  if (t.lower === "for" && /^congratulations$/.test(L1)) fix("on", "“Congratulations on …”.");
  if (t.lower === "in" && /^(consists|consist|consisted|consisting)$/.test(L1)) fix("of", "“Consist of”.");
  if (/^(listen|listens|listened|listening)$/.test(t.lower) && /^(music|the|a|my|your|his|her|this|that|podcasts|songs|radio)$/.test(R1) && R1 !== "to") {
    fix(`${t.text} to`, "One listens “to” something.", t.start, t.end, true);
  }
  if (t.lower === "on" && /^(proud)$/.test(L1)) fix("of", "“Proud of”.");
  if (t.lower === "of" && /^(surprised|amazed|shocked)$/.test(L1) && /^(the|a|an|his|her|their|my|your|our|this|that|how)$/.test(R1)) fix("by", `“${L1} by”.`);
  if (t.lower === "at" && /^(go|went|going|goes|come|came|coming)$/.test(L1) && R1 === "the" && /^(beach|park|cinema|movies|gym|store|mall|office|station|airport|hospital|museum|zoo|library|bank|market|supermarket)$/.test(R2)) fix("to", "Movement: “go to the beach”.");
  if (/^(apologized|apologised|apologize|apologise|apologizes)$/.test(t.lower) && /^(me|him|her|us|them|you)$/.test(R1)) fix(`${t.text} to`, "One apologizes “to” someone.", t.start, t.end, true);
  if (t.lower === "with" && L1 === "used" && /^(the|a|it|this|that|my|cold|hot|working|living|being|people|them|him|her)$/.test(R1) && /^(not|i'm|am|are|is|get|got|getting|be|been)$/.test(L2)) fix("to", "“Be used to”.");
  if (t.lower === "with" && /^(similar|identical|equivalent)$/.test(L1)) fix("to", `“${L1} to”.`);
  if (t.lower === "in" && /^(arrived|arrive|arrives|arriving)$/.test(L1) && R1 === "the" && /^(hotel|airport|station|office|restaurant|party|meeting|venue|stadium)$/.test(R2)) fix("at", "Arrive “at” a building.");
  if (t.lower === "in" && L1 === "full" && /^(people|the|water|tourists|of)$/.test(R1) === true && R1 !== "of") fix("of", "“Full of”.");
  if (t.lower === "to" && /^(remind|reminds|reminded|reminding)$/.test(L2) && /^(me|him|her|us|them|you)$/.test(L1) && /^(my|your|his|her|our|their|the|a)$/.test(R1)) fix("of", "“Remind someone of …”.");
  if (/^(discuss|discussed|discussing|discusses)$/.test(t.lower) && R1 === "on") fix(t.text, "“Discuss” takes no preposition.", t.start, next.end, true);
  if (t.lower === "on" && L1 === "angry" && /^(me|him|her|us|them|you|my|his)$/.test(R1)) fix("with", "“Angry with” someone.");
  if (t.lower === "of" && L1 === "regard" && L2 === "in") fix("to", "“In regard to”.");
  if (t.lower === "home" && L1 === "in" && /^(stay|stayed|staying|stays|be|was|were|am|is|are|work|worked|working)$/.test(L2)) fix("at home", "“At home”.", prev.start, t.end);
  if (/^(entered|enter|enters|entering)$/.test(t.lower) && R1 === "into" && /^(the|a|my|his|her|their|our)$/.test(R2) && /^(room|house|building|office|kitchen|classroom|car|shop|store)$/.test(toks[i + 3]?.lower ?? "")) {
    fix(t.text, "“Enter” takes no “into”: “entered the room”.", t.start, next.end, true);
  }
  if (t.lower === "to" && /^(capable)$/.test(L1) && lowerWord(next) && frequency(ingForm(R1)) >= 2.5) fix(`of ${ingForm(R1)}`, "“Capable of doing”.", t.start, next.end);
  if (t.lower === "to" && /^(thank|thanks)$/.test(L2) && L1 === "you" && lowerWord(next) && EN_VERBS.has(R1)) fix(`for ${ingForm(R1)}`, "“Thank you for doing”.", t.start, next.end);
}

// ---------- Seventh blind round: reviews, forums, school and work (2026-10-16) ----------
const EN_PAST_VERB = (w, frequency) => /^\p{Ll}+ed$/u.test(w) && frequency(w) >= 2.5 || !!EN_PAST_TO_BASE[w] ||
  /^(is|was|has|had|keeps|kept|needs|looks|seems|broke|ate|ran|got|left|fell|bit|hit|cut|split|stopped|died|won|lost)$/.test(w);
const EN_ED_ADJECTIVES = /^(tired|scared|excited|bored|worried|interested|done|married|invited|allowed|supposed|needed|wanted|loved|missed|welcomed|qualified|located|based|prepared|dressed|stressed|blessed|obsessed|surprised|annoyed|confused|exhausted|organized|engaged|related|used|covered|stuck)$/;
const EN_OBJECT_VERBS = /^(told|tell|tells|gave|give|gives|sent|send|sends|asked|ask|asks|invited|invite|helped|help|thanked|thank|called|call|showed|show|let|made|make|took|take|drove|drive|joined|join|emailed|email|texted|text|paid|pay|warned|warn|taught|teach|met|meet|saw|see|hired|hire|picked|pick|contacted|contact|reminded|remind|congratulated|blamed|treated|kept|left|brought|bring|offered|offer)$/;
const EN_UNCOUNT_FOOD = /^(sugar|salt|water|milk|butter|flour|oil|time|money|traffic|noise|space|stress|sleep|caffeine|fat|meat|cheese|food|work|effort|energy|light|heat|rice|bread|pasta|coffee|tea|juice|sauce|garlic|pepper|cream|soup|gas|fuel|power|data|storage|memory|ram|homework|stuff)$/;

function enPluralOf(word) {
  return /[^aeiou]y$/i.test(word) ? `${word.slice(0, -1)}ies` : /(s|sh|ch|x|z)$/i.test(word) ? `${word}es` : `${word}s`;
}

function enLooksPlural(tok, frequency) {
  if (!tok || !/^\p{Ll}+s$/u.test(tok.text) || NOT_PLURAL.test(tok.lower) || /(ss|us|is|ics|news)$/.test(tok.lower) || EN_EITHER_NUMBER.test(tok.lower)) return false;
  const w = tok.lower;
  return [w.slice(0, -1), /ies$/.test(w) ? `${w.slice(0, -3)}y` : "", /es$/.test(w) ? w.slice(0, -2) : ""].some((x) => x && frequency(x) >= 2.5);
}

function roundSevenRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "", R3 = toks[i + 3]?.lower ?? "";
  const atStart = i === 0 || isBoundary(prev);
  const fix = (replacement, message, start = t.start, end = t.end, keepCase = false) => add(start, end, replacement, message, { override: true, keepCase });
  const lowerNoun = (x) => !!x && /^\p{Ll}+$/u.test(x.text) && frequency(x.lower) >= 3 && !/(ing|ly|ful|ous|ive|able|ible)$/.test(x.lower) && !YOURE_FOLLOWERS.test(x.lower) && !EN_DET_ANY.test(x.lower) && !EN_PREP.test(x.lower);
  let s = i;
  while (s > 0 && !/^[.!?;]$/.test(toks[s - 1].text)) s--;
  const before = toks.slice(s, i);
  const sentenceHas = (re) => toks.slice(s, Math.min(toks.length, i + 15)).some((x) => re.test(x.lower));

  // "I think you’re cat knocked over our planter" -> your ; "it’s lid cracked" -> its
  // (a noun, then its verb: "you're dog tired" is an adjective)
  if (/^(you're|it's)$/.test(t.lower) && lowerNoun(next) && next2 && /^\p{Ll}+$/u.test(next2.text) &&
      EN_PAST_VERB(R2, frequency) && !EN_ED_ADJECTIVES.test(R2) && !/^(been|got|gotten|getting|time|okay|ok)$/.test(R1) && !enBaseOfThird(R1) && !EN_PAST_TO_BASE[R1] && !/ed$/.test(R1) &&
      // "it's every bit as good", "it's all set": a quantifier, not a noun.
      !/^(every|each|all|some|any|no|both|such|so|not|just|only|still|also|really|very|quite|pretty|too|much|more|most|half)$/.test(R1)) {
    if (t.lower === "you're") fix("your", "Did you mean “your” (belonging to you)?");
    else fix("its", "Possessive: “its” (no apostrophe); “it's” means it is.");
  }
  // "Everyone made the trip accept our goalie" -> except (a verb already came after "everyone")
  if (t.lower === "accept" && next && /^(our|my|his|her|their|the|for|one|two|me|him|them|us)$/.test(R1) && !/^(to|will|would|can|could|should|must|might|may|did|didn't|not|never|always|i|you|we|they|he|she|please)$/.test(L1)) {
    const k = before.findIndex((x) => /^(everyone|everybody|all|every|nobody|everything)$/.test(x.lower));
    if (k >= 0 && before.slice(k + 1).some((x) => /^\p{Ll}+ed$/u.test(x.text) && frequency(x.lower) >= 2.5 || EN_PAST_TO_BASE[x.lower])) {
      fix("except", "Did you mean “except” (apart from)?");
    }
  }
  // "The dishwasher is quiet loud" -> quite (before an adjective)
  if (t.lower === "quiet" && /^(is|was|are|were|be|been|seems|seemed|looks|looked|sounds|sounded|it's|that's|feels|felt|got|gets)$/.test(L1) &&
      /^(loud|noisy|large|tasty|impressive|popular|common|rare|bright|heavy|sweet|spicy|salty|pricey|pricy|slow|quick|useful|helpful|annoying|sure|right|good|nice|bad|big|small|cheap|expensive|hard|easy|fast|different|similar|interesting|boring|funny|tired|busy|happy|sad|strong|weak|long|short|old|new|clear|good-looking|comfortable|uncomfortable|tight|loose|hot|cold|warm|dark|light|simple|complicated|confusing|difficult|frankly|honestly|possibly|literally|a)$/.test(R1)) {
    fix("quite", "Did you mean “quite” (fairly, very)?");
  }
  // "I could barely breath" -> breathe (an adverb between the modal and the verb)
  if (VERB_FOR_NOUN[t.lower] && /^(barely|hardly|just|even|not|never|still|really|finally|actually|only|always|also)$/.test(L1) &&
      /^(to|will|can|could|would|should|must|might|may|can't|couldn't|won't|wouldn't|didn't|don't|doesn't|cannot)$/.test(L2)) {
    fix(VERB_FOR_NOUN[t.lower], `Use the verb “${VERB_FOR_NOUN[t.lower]}”.`);
  }
  // "Our principle sent home a letter" -> principal (a person who acts)
  if (t.lower === "principle" && /^(our|my|your|his|her|their|the|school|new|vice|assistant)$/.test(L1) &&
      /^(sent|said|says|called|calls|told|tells|announced|emailed|wrote|asked|wants|wanted|is|was|has|had|gave|met|came|decided|approved|suspended)$/.test(R1) && !/^(of|behind)$/.test(R2)) {
    fix("principal", "The head of a school is the “principal”.");
  }
  // "slam on the break" -> brake
  if (/^(break|breaks)$/.test(t.lower) && L1 === "the" &&
      toks.slice(Math.max(0, i - 4), i - 1).some((x) => /^(slam|slammed|slamming|slams|hit|hitting|hits|press|pressed|pressing|pump|pumped|tap|tapped|apply|applied|stomp|stomped|step|stepped|jam|jammed|squeeze|squeezed)$/.test(x.lower))) {
    fix(t.lower === "breaks" ? "brakes" : "brake", "The pedal that stops a car is the “brake”.");
  }
  // "Last Saturday the coach lead the team" -> led (a past marker in the sentence)
  if (t.lower === "lead" && prev && lowerNoun(prev) && /^(the|us|them|a|an|our|his|her|their|me|him|everyone|everybody|my|your)$/.test(R1) &&
      before.some((x, k) => /^(yesterday|ago)$/.test(x.lower) || x.lower === "last" && /^(night|week|year|month|time|season|saturday|sunday|monday|tuesday|wednesday|thursday|friday|summer|winter|spring|fall)$/.test(before[k + 1]?.lower ?? ""))) {
    fix("led", "Past tense of “lead”: “led”.");
  }
  // "I have no idea wear I put the key" -> where
  if (t.lower === "wear" && /^(i|you|he|she|we|they|it|the|my|your|our|his|her|their)$/.test(R1) &&
      /^(idea|know|knows|knew|sure|remember|remembered|wonder|wondering|ask|asked|tell|forgot|forget|figure|out|see|guess|clue)$/.test(L1)) {
    fix("where", "Did you mean “where” (which place)?");
  }
  // "Our team had less injuries" -> fewer (plurals in -ies)
  if (t.lower === "less" && /^\p{Ll}+ies$/u.test(next?.text ?? "") && frequency(`${R1.slice(0, -3)}y`) >= 3) {
    fix("fewer", "With countable plurals, use “fewer”.");
  }
  // "Use fewer sugar" -> less (an uncountable noun)
  if (t.lower === "fewer" && (EN_UNCOUNT_STRICT.test(R1) || EN_UNCOUNT_FOOD.test(R1))) fix("less", "With uncountable nouns, use “less”.");
  // "The amount of people" -> number (countable)
  if (t.lower === "amount" && R1 === "of" && next2 && (EN_IRREG_PL.test(R2) || /^\p{Ll}+s$/u.test(next2.text) && enNounNumber(next2, frequency) === "pl" && !EN_EITHER_NUMBER.test(R2))) {
    fix("number", "With countable plurals, use “number of”.");
  }
  // "I don't have much friends", "How much calories" -> many
  if (t.lower === "much" && next && (EN_IRREG_PL.test(R1) || enLooksPlural(next, frequency)) &&
      !/^(too|so|very|as|thank|thanks|that|this)$/.test(R1) && !/^(very|thank|thanks|so|too|how)$/.test(L1 === "how" ? "" : L1)) {
    fix("many", "With countable plurals, use “many”.");
  }
  // "Jake and me went" -> I (the subject)
  if (t.lower === "me" && L1 === "and" && toks[i - 2] && (/^\p{Lu}\p{Ll}+$/u.test(toks[i - 2].text) && (i - 2 === s) || /^(my|his|her|our|their)$/.test(toks[i - 3]?.lower ?? "") && i - 3 === s) &&
      next && (EN_PAST_VERB(R1, frequency) || /^(are|were|have|will|would|can|could|should|went|go|love|like|want|need|both|always|never|just|used)$/.test(R1))) {
    fix("I", "As a subject, use “I”.");
  }
  // "contact Maria or myself" -> me ; "My wife and myself have lived" -> I
  if (t.lower === "myself" && /^(and|or)$/.test(L1)) {
    if (next && /^(have|had|are|were|will|would|can|could|went|go|live|lived|love|loved|both|always|never|just|decided|agreed|plan|planned)$/.test(R1) && !before.some((x) => x.text === "I" || x.lower === "me")) {
      fix("I", "As a subject, use “I”.");
    } else if ((!next || isPunct(next) || /^(if|with|for|about|by|at|on|before|after|anytime)$/.test(R1)) && !before.some((x) => x.text === "I" || /^(me|my)$/.test(x.lower)) &&
        before.some((x) => /^(contact|email|call|ask|tell|text|reach|to|with|for|from|between|cc|message|ping|see|join)$/.test(x.lower))) {
      fix("me", "“Myself” only refers back to “I”: “contact Maria or me”.");
    }
  }
  // "send them shoes back", "Them shoes are" -> those
  if (t.lower === "them" && next && /^\p{Ll}+s$/u.test(next.text) && enNounNumber(next, frequency) === "pl" &&
      (/^(back|are|were|is|over|here|there|look|looks|fit|fits|cost|costs)$/.test(R2) && !EN_OBJECT_VERBS.test(L1) || atStart && /^(are|were|look|cost|fit|is)$/.test(R2) || /^(send|sent|return|returned|take|took)$/.test(L1) && R2 === "back")) {
    fix("those", "Did you mean “those”?");
  }
  // "gave the jerseys to Tyler and I", "told my roommate and I that" -> me (an object)
  if (t.text === "I" && L1 === "and" && (!next || isPunct(next) || /^(that|after|before|about|for|a|an|the|some|how|what|if|when|back|up|out|at|on|in|with|yesterday|today|tomorrow|last|this|and|over|together)$/.test(R1))) {
    const k = i - 2;
    const opener = toks.slice(Math.max(s, k - 3), k).reverse().find((x) => EN_PREP.test(x.lower) || EN_OBJECT_VERBS.test(x.lower));
    const name = toks[k] && (/^\p{Lu}\p{Ll}+$/u.test(toks[k].text) || lowerNoun(toks[k]) || /^(you|him|her|them|us)$/.test(toks[k].lower));
    if (opener && name && opener.lower !== "between" && !/^(like|than|as)$/.test(opener.lower)) fix("me", "As an object, use “me”: “to Tyler and me”.", t.start, t.end, true);
  }
  // "Her and her sister run a bakery", "Him and his brother fixed it" -> She, He
  // (Not a short answer: "Him and me? No way.")
  if (/^(her|him)$/.test(t.lower) && atStart && R1 === "and" && next2 && toks[i + 3] && !isPunct(toks[i + 3]) && !/^[?!]$/.test(toks[i + 3].text)) {
    fix(t.lower === "her" ? "She" : "He", "As a subject, use “she” or “he”.", t.start, t.end, true);
  }
  // "Us gamers just want" -> We
  if (t.lower === "us" && atStart && enLooksPlural(next, frequency) &&
      (EN_ADV.test(R2) || /^(are|were|have|had|want|need|know|love|can|will|should|deserve|always|never)$/.test(R2))) {
    fix("We", "As a subject, use “we”.", t.start, t.end, true);
  }
  // "Whom is bringing the snacks?" -> Who (the subject)
  if (t.lower === "whom" && atStart && /^(is|was|has|will|wants|needs|knows|keeps|did|does|can|could|would|should)$/.test(R1) &&
      next2 && (/^\p{Ll}+ing$/u.test(next2.text) || /^(the|a|an|this|that|it|my|your|our|their|his|her)$/.test(R2) && !/^(did|does|can|could|would|should|will|is|was|has)$/.test(R1))) {
    fix("Who", "As a subject, use “who”.", t.start, t.end, true);
  }
  // "tow the line" -> toe ; "a doggy-dog world" -> dog-eat-dog
  if (/^(tow|towed|towing|tows)$/.test(t.lower) && R1 === "the" && R2 === "line") fix(t.lower.replace("tow", "toe"), "The phrase is “toe the line”.");
  if (t.lower === "doggy" && next?.text === "-" && R2 === "dog") fix("dog-eat-dog", "The phrase is “dog-eat-dog”.", t.start, next2.end);
  // "its'" -> its
  if (t.lower === "its" && next && /^['’]$/.test(next.text) && next.start === t.end) fix("its", "Possessive: “its”, no apostrophe.", t.start, next.end);
  // Plurals written with an apostrophe: "The Johnson's are hosting", "banana's are",
  // "three plumber's out", "All the player's need to", "two puppy’s are" -> puppies
  const plain = t.text.replace(/’/g, "'");
  if (/^\p{L}+'s$/u.test(plain) && !/^(that|it|what|there|here|he|she|who|let|one|where|how|when|why|everyone|someone|nobody|everybody|somebody|anyone|anybody|everything|nothing|something|else|today|now|today|other|another)'s$/.test(t.lower)) {
    const stem = plain.slice(0, -2);
    const plural = enPluralOf(stem);
    const lowerStem = /^\p{Ll}/u.test(stem);
    const counted = toks.slice(Math.max(s, i - 3), i).some((x) => /^(\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|few|both|multiple|dozens|all)$/.test(x.lower));
    if (lowerStem && /^(are|were)$/.test(R1) && L1 !== "else" ||
        // "two broken bone’s in my wrist", "the three proposal’s we discussed"
        lowerStem && counted && (/^(out|over|here|there|left|ago|are|were|have|in|on|at|we|i|you|they|that|which|for|from|and|or|with|by|to)$/.test(R1) || isBoundary(next) || R1 === "need" && R2 === "to") ||
        !lowerStem && L1 === "the" && i - 1 === s && /^(are|were|have|had)$/.test(R1)) {
      fix(plural, "A plural takes no apostrophe.", t.start, t.end, true);
    }
  }
}

// ---------- Eighth blind round (2026-10-25): work e-mails, tickets, reviews, school, health ----------

function roundEightRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const fix = (replacement, message, start = t.start, end = t.end, keepCase = false) => add(start, end, replacement, message, { override: true, keepCase });
  const lowerNoun = (x) => !!x && /^\p{Ll}+$/u.test(x.text) && frequency(x.lower) >= 3 && !/(ing|ly|ful|ous|ive|able|ible)$/.test(x.lower) && !YOURE_FOLLOWERS.test(x.lower) && !EN_DET_ANY.test(x.lower) && !EN_PREP.test(x.lower);
  let s = i;
  while (s > 0 && !/^[.!?;]$/.test(toks[s - 1].text)) s--;
  const before = toks.slice(s, i);
  const sentence = toks.slice(s, Math.min(toks.length, i + 20)).map((x) => x.lower).join(" ");

  // "submit you’re expense reports", "missed you’re call!", "overlaps it’s parent container" -> your, its
  // (after a verb or a preposition, a noun follows, then a noun, a preposition or the end)
  if (/^(you're|it's)$/.test(t.lower) && prev && !isBoundary(prev) &&
      !/^(that|what|if|because|and|but|or|so|when|since|where|while|until|till|before|after|once|unless|as|than|whether|why|how|who|which|though|although|think|know|hope|guess|sure|said|says|until)$/.test(L1) &&
      // "Now it's time for lunch", "Maybe it's fate": after an adverb, "it's" is "it is".
      !(t.lower === "it's" && (/ly$/.test(L1) || /^(now|maybe|perhaps|well|yes|yeah|then|here|there|today|tonight|still|again|also|too|just|anyway|anyways|sometimes|often|always|never|guess|bet|reckon|believe|feel|mean|suppose|figure|say)$/.test(L1))) &&
      // "it's time to go", "it's time we left": the idiom, not a possessive.
      !(t.lower === "it's" && R1 === "time" && (isBoundary(next2) || /^(to|for|we|i|you|he|she|they|now|again|already|yet)$/.test(R2))) &&
      lowerNoun(next) && !EN_PAST_VERB(R1, frequency) && !enBaseOfThird(R1) &&
      (isBoundary(next2) || EN_PREP.test(R2) || lowerNoun(next2) && !EN_PAST_VERB(R2, frequency))) {
    if (t.lower === "you're") fix("your", "Did you mean “your” (belonging to you)?");
    else fix("its", "Possessive: “its” (no apostrophe); “it's” means it is.");
  }
  // "Their deploying the hotfix now" -> They're (a verb in -ing with its object)
  // (Not a noun in -ing: "their wedding on Saturday", "their meeting at noon"; a determiner
  // after it makes it a verb again: "Their camping the spawn".)
  if (t.lower === "their" && /^\p{Ll}+ing$/u.test(next?.text ?? "") && frequency(R1) >= 2.5 &&
      !(!/^(the|a|an|it|this|that|our|your|my|his|her|their|us|me|them)$/.test(R2) && /^(wedding|meeting|building|morning|evening|ceiling|clothing|painting|feeling|feelings|thing|king|ring|spring|string|wing|bedding|pudding|stuffing|frosting|icing|savings|offering|setting|ending|beginning|opening|training|housing|parking|shopping|cooking|camping|funding|marketing|planning|hearing|landing|listing|recording|drawing|warning|gathering|reading|writing|singing|swimming|engagement|christening|lightning|upbringing|belongings|surroundings|siblings|darling|sibling|earring|earrings)$/.test(R1)) &&
      /^(the|a|an|to|it|this|that|our|your|my|his|her|their|us|me|them|now|right|so|again|back|out|up|home|together|for|all|some|everything|on|in|over)$/.test(R2)) {
    fix(/^\p{Lu}/u.test(t.text) ? "They're" : "they're", "Did you mean “they're” (they are)?", t.start, t.end, true);
  }
  // "The budget numbers for Q3 was sent", "Unit tests for the parser was skipped" -> were
  if (t.lower === "was") {
    const p = before.findIndex((x) => /^(for|of|from|on|in|with|about|behind|under|across)$/.test(x.lower));
    // A short subject: a few words before the noun, then only its complement.
    const simple = (x) => /^(the|a|an|this|that|these|those|our|your|my|his|her|their|its|all|some|new|old|latest|final|recent|several|many|most|both)$/.test(x.lower) ||
      /^\p{Lu}/u.test(x.text) || /\d/.test(x.text) || EN_PREP.test(x.lower) || lowerNoun(x);
    if (p >= 1 && p <= 4 && i - s - p <= 6 && enLooksPlural(before[p - 1], frequency) &&
        before.every(simple) && !before.some((x) => /^(one|each|every|none|neither|either|any|is|are|were|has|have|had)$/.test(x.lower))) {
      fix("were", `The subject “${before[p - 1].text}” is plural: “were”.`);
    }
  }
  // "The design team excepted all the copy changes" -> accepted
  if (t.lower === "excepted" && /^(all|the|our|your|my|his|her|their|this|that|these|those|an|a|it|them|him|every|both|most|some|any)$/.test(R1) &&
      !/^(be|is|are|was|were|been|being)$/.test(L1)) {
    fix("accepted", "Did you mean “accepted” (agreed to)?");
  }
  // "Which channel should I post the incident summary too?" -> to (the preposition at the end)
  if (t.lower === "too" && next?.text === "?" && /^(which|what|who|whom|where)$/.test(toks[s]?.lower ?? "") &&
      before.some((x) => /^(post|send|sent|talk|speak|reply|respond|refer|go|listen|write|forward|move|add|attach|link|submit|deliver|ship|mail|email|point|assign|direct|report|upload|switch|migrate|redirect|return|give|explain|apply|belong|compare|connect|subscribe|invite)$/.test(x.lower))) {
    fix("to", "At the end of the question, the preposition “to”.");
  }
  // "when the users email address contains" -> user's (one user, then what is theirs)
  if (/^(the|a|each|every|this|that)$/.test(L1) && /^\p{Ll}+s$/u.test(t.text) && enLooksPlural(t, frequency) && !/ss$/.test(t.lower) &&
      /^(email|account|password|profile|name|data|settings|address|id|role|session|permissions|avatar|request|phone|preferences|history|cart|order|browser|device|location|language|timezone|username)$/.test(R1)) {
    fix(`${t.lower.slice(0, -1)}'s`, "Possessive: an apostrophe before the “s”.");
  }
  // "click Export, than select CSV" -> then (the next step)
  if (t.lower === "than" && /^(,|and)$/.test(L1) &&
      /^(select|click|open|press|go|add|run|type|choose|enter|restart|refresh|save|close|tap|scroll|wait|try|check|reload|log|sign|copy|paste|drag|drop|submit|confirm|delete|remove|install|update|navigate)$/.test(R1)) {
    fix("then", "Did you mean “then” (next)? “Than” compares.");
  }
  // "my mentors, who's advice got me through" -> whose (a noun follows)
  if (t.lower === "who's" && lowerNoun(next) && !/ing$/.test(R1) && !EN_PAST_VERB(R1, frequency) &&
      !/^(next|there|here|online|available|ready|home|out|up|down|that|this|it|been|got|not|still|also|always|never|really|right|wrong|ahead|responsible|first|last|left|done|who|in|on|at|on)$/.test(R1)) {
    fix("whose", "Possessive: “whose”; “who's” means who is.");
  }
  // "The principle lesson I learned" -> principal (main), "Our principle will be out" (the head of a school)
  if (t.lower === "principle" && (/^(the|a|our|my|his|her|their|its)$/.test(L1) &&
      /^(lesson|reason|cause|goal|aim|concern|investigator|dancer|engineer|architect|source|author|component|amount|balance|role|character|office|purpose|objective|problem|issue|focus|benefit|risk|factor|player|owner|sponsor|takeaway|challenge|difference)$/.test(R1) ||
      /^(our|my|your|his|her|their|the|school's)$/.test(L1) && /^(will|would|is|was|has|had|can|could|should|retired|left|resigned)$/.test(R1) && !/^(of|behind|that)$/.test(R2) &&
      /(school|teacher|class|student|kids?|district|parents?|pta|picture day|principal)/.test(sentence + " " + toks.slice(Math.max(0, s - 30), s).map((x) => x.lower).join(" ")))) {
    fix("principal", "“Principal”: the main one, or the head of a school; a “principle” is a rule.");
  }
  // "send your child in there best outfit" -> their (an adjective and a noun follow)
  if (t.lower === "there" && /^(in|on|at|for|with|into|from|to|of)$/.test(L1) &&
      /^(best|favorite|favourite|own|new|old|nicest|finest|brand|whole|entire|usual)$/.test(R1) && lowerNoun(next2)) {
    fix("their", "Possessive: “their” (belonging to them).");
  }
  // "The repairman come by yesterday" -> came (a past marker, a noun subject)
  if (EN_PRESENT_TO_PAST[t.lower] && prev && lowerNoun(prev) && /^(the|my|our|your|his|her|their|a|an)$/.test(L2) && i - 2 === s &&
      /(yesterday|\bago\b|last (night|week|month|year|time|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|this morning)/.test(sentence)) {
    fix(EN_PRESENT_TO_PAST[t.lower], "A past event: the simple past.");
  }
  // "it's worst when I walk downhill" -> worse (a comparison, not "the worst")
  if (t.lower === "worst" && /^(it's|is|was|gets|got|getting|feels|felt|even|much|way|are|were|seems|seemed|far)$/.test(L1) &&
      (isBoundary(next) || /^(when|than|if|after|in|at|now|today|because|since|during|than|every|each|at)$/.test(R1))) {
    fix("worse", "A comparison: “worse”; “the worst” needs “the”.");
  }
  // "The nurse told my wife and I to bring" -> me (the object of a verb)
  if (t.lower === "i" && L1 === "and" && /^(to|for|a|an|the|that|about|some|our|at|on|in|over|up|back|home|when|if|and)$/.test(R1) || t.lower === "i" && L1 === "and" && isBoundary(next)) {
    let k = i - 2;
    while (k > s && /^(my|your|his|her|our|their|the|a|\p{Ll}+)$/u.test(toks[k].lower) && !/^(told|asked|invited|thanked|helped|let|gave|sent|showed|called|emailed|texted|for|with|to|between|from|about|against|like|joined|brought|took|drove|picked|met|paid|charged|tell|ask|invite|thank|help|give|send|show|call|email|text)$/.test(toks[k].lower) && i - k < 5) k--;
    if (k >= s && k < i - 2 && /^(told|asked|invited|thanked|helped|let|gave|sent|showed|called|emailed|texted|for|with|to|between|from|about|against|like|joined|brought|took|drove|picked|met|paid|charged|tell|ask|invite|thank|help|give|send|show|call|email|text)$/.test(toks[k].lower)) {
      fix("me", "After a verb or a preposition: “me” (the object), as in “told me”.", t.start, t.end, true);
    }
  }
  // "the specialist has a opening" -> an opening (a vowel sound follows)
  if (t.lower === "a" && next && /^[aeio]\p{Ll}+$/u.test(next.text) && !/^(one|once|eu|ewe)/.test(R1) && frequency(R1) >= 2.5) {
    fix(`${t.text === "A" ? "An" : "an"} ${next.text}`, "Before a vowel sound: “an”.", t.start, next.end, true);
  }
  // "Our team will be on sight Wednesday" -> on site (the place)
  if (t.lower === "sight" && L1 === "on" && /^(be|been|being|is|are|was|were|team|staff|crew|work|working|stay|stayed|remain|remained|we'll|they'll|i'll|you'll|he'll|she'll)$/.test(L2)) {
    fix("site", "At the place: “on site”; “sight” is what you see.");
  }
  // "confirm weather the invoice should" -> whether (if)
  if (t.lower === "weather" && /^(know|knows|knew|confirm|decide|decided|ask|asked|wonder|wondering|check|see|sure|unsure|determine|tell|clarify|out|matter|regardless|consider|discuss)$/.test(L1) &&
      /^(the|it|or|we|you|they|to|this|that|there|he|she|i|our|your|my|their|his|her|a|an|anyone|someone|not)$/.test(R1)) {
    fix("whether", "Did you mean “whether” (if)? “Weather” is rain and sun.");
  }
  // "hit its peek around 9 p.m." -> peak (the highest point)
  if (t.lower === "peek" && /^(its|the|their|our|a|an|record|all-time)$/.test(L1) &&
      /^(hit|hits|hitting|reached|reach|reaches|reaching|at|past|during|near|after|before)$/.test(L2) && !/^(sneak)$/.test(L1)) {
    fix("peak", "The highest point: “peak”; to “peek” is to glance.");
  }
}

// Ninth blind round (2026-10-30): English written by non-native speakers.
function roundNineRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const fix = (replacement, message, start = t.start, end = t.end) => add(start, end, replacement, message, { override: true });
  const DET = /^(the|a|an|this|that|these|those|my|your|his|her|its|our|their|free|last)$/;

  // "He can goes to the meeting", "it doesn't works" -> go, work (a modal or "do" takes the base form)
  if (/^(can|could|will|would|should|must|might|may|shall|cannot|can't|won't|wouldn't|couldn't|shouldn't|mustn't|doesn't|don't|didn't)$/.test(t.lower) &&
      !(t.text === "May" && i > 0 && !isBoundary(prev)) && !DET.test(L1) && next && /^\p{Ll}+$/u.test(next.text)) {
    const base = R1 !== "has" && enBaseOfThird(R1);
    if (base) fix(base, `After “${t.text}”, the base form: “${base}”.`, next.start, next.end);
  }
  // "Does anyone knows a good tool?" -> know
  if (/^(do|does|did)$/.test(t.lower) && /^(anyone|anybody|someone|somebody|everyone|everybody|he|she|it|this|that|nobody|you|they|we|i)$/.test(R1) &&
      next2 && /^\p{Ll}+$/u.test(next2.text) && R2 !== "has") {
    const base = enBaseOfThird(R2);
    if (base) fix(base, `After “${t.text.toLowerCase()} … ”, the base form: “${base}”.`, next2.start, next2.end);
  }
  // "It took me some times to reproduce" -> some time (a length of time)
  if (t.lower === "some" && R1 === "times" && R2 === "to" &&
      toks.slice(Math.max(0, i - 3), i).some((x) => /^(take|takes|took|taking|taken|need|needs|needed|spend|spent|give|gave|given)$/.test(x.lower))) {
    fix("some time", "A length of time: “some time”.", t.start, next.end);
  }
  // "its still crashing", "its a known issue" -> it's (no noun can follow the possessive here)
  // (Not before a word that can be an adjective: "its broken screen", "its working directory".)
  if (t.lower === "its" && /^(still|not|been|going|gonna|getting|just|really|already|always|never|probably|actually|a|an|the|okay|ok)$/.test(R1)) {
    fix(/^\p{Lu}/u.test(t.text) ? "It's" : "it's", "“It's” (it is, it has); “its” is the possessive.");
  }
  // "I can't loose this match" -> lose (the verb; "loose" is not tight)
  if (t.lower === "loose" && /^(can|can't|cannot|could|couldn't|will|won't|would|don't|didn't|doesn't|to|might|may|must|should|gonna|not|never)$/.test(L1) &&
      /^(the|this|that|my|your|our|their|his|her|a|an|it|them|me|us|him|weight|money|time|track|hope|interest|control|everything|anything|sleep|data)$/.test(R1)) {
    fix("lose", "To “lose” (not win, not keep); “loose” means not tight.");
  }
  // "I did a mistake" -> made (one makes a mistake)
  const doToMake = { do: "make", does: "makes", did: "made", doing: "making", done: "made" }[t.lower];
  if (doToMake && (/^(mistake|mistakes|error|errors)$/.test(R1) ||
      /^(a|an|the|some|this|that|my|no|many|few|several|two|three|any|another|big|huge|small|stupid|silly|terrible)$/.test(R1) && /^(mistake|mistakes|error|errors)$/.test(R2) ||
      /^(a|an|the|some|my|no|any|another)$/.test(R1) && /^(big|huge|small|stupid|silly|terrible|little|serious)$/.test(R2) && /^(mistake|mistakes|error|errors)$/.test(toks[i + 3]?.lower ?? ""))) {
    fix(doToMake, "One “makes” a mistake.");
  }
  // "There are too much bugs" -> many (a plural noun is counted)
  if (t.lower === "much" && /^(too|so|how|as)$/.test(L1) && enLooksPlural(next, frequency) && !enBaseOfThird(R1) &&
      !EN_UNCOUNT_FOOD.test(R1.replace(/s$/, ""))) {
    fix("many", `“${next.text}” is plural and counted: “many”.`);
  }
  // "the payment page is down since 8 a.m." -> has been (still true since then)
  if (/^(is|are|am)$/.test(t.lower) &&
      /^(down|broken|offline|closed|unavailable|stuck|blocked|sick|ill|missing|empty|unreachable|open|here|out)$/.test(R1) && R2 === "since") {
    fix(t.lower === "is" ? "has been" : "have been", "Still true since then: the present perfect.");
  }
  // "The tests passes locally" -> pass (a plural subject)
  if (/^(passes|fails|works|runs|looks|seems|needs|takes|makes|gets|goes|crashes|breaks|shows|returns|contains|uses|lives|costs|comes|stays|wants|loads|starts|stops)$/.test(t.lower) &&
      enLooksPlural(prev, frequency) && /^(the|these|those|our|my|your|their|all|some|many|both|his|her|its)$/.test(L2) && (i < 3 || isBoundary(toks[i - 3]))) {
    fix(enBaseOfThird(t.lower), `The subject “${prev.text}” is plural.`);
  }
}

// Tenth blind round (2026-11-04): essays, reviews, letters, cards, chatbot questions,
// English written by French speakers.
const EN_LINKING = /^(feel|look|seem|sound|taste|smell|appear)$/;
const EN_TOO_ADJ = /^(sad|salty|sweet|spicy|bitter|sour|strong|weak|loud|dark|bright|short|tight|heavy|thin|thick|dry|wet|noisy|crowded|boring|scary|dangerous|risky|complicated|confusing|simple|soft|small|big|long|late|early|hot|cold|expensive|cheap|hard|difficult|easy|slow|fast|old|young|tired|busy|good|bad|much|many|far|high|low|quiet|close|full|crowded|messy|serious|violent|predictable|rushed|slowly|quickly)$/;
const EN_POSSESSIVE_PLURAL_VERB = /^(wish|wishes|want|hope|invite|thank|send|love|miss|are|were|would|will|have|live|showed|taught|helped|gave|sent|came|went|visited|called|told|asked|took|brought|bought|wrote|drove|flew|grew|knew|threw|saw|did)$/;
// Participles for the passive ("was build" -> built), on top of PARTICIPLE_OF.
const EN_PASSIVE_OF = {
  ...PARTICIPLE_OF, build: "built", make: "made", sell: "sold", teach: "taught", bring: "brought", catch: "caught", find: "found",
  hold: "held", keep: "kept", leave: "left", pay: "paid", spend: "spent", win: "won", steal: "stolen", break: "broken", wear: "worn",
  hide: "hidden", drive: "driven", grow: "grown", throw: "thrown", draw: "drawn", know: "known", show: "shown", sing: "sung",
  bite: "bitten", freeze: "frozen", ride: "ridden", shake: "shaken", fly: "flown", sew: "sewn", invent: "invented", paint: "painted",
  destroy: "destroyed", design: "designed", discover: "discovered", publish: "published", rebuild: "rebuilt",
};
const EN_PERSON = /^(i|he|she|daughter|son|brother|sister|child|kid|boy|girl|mother|father|mom|mum|dad|wife|husband|grandson|granddaughter|niece|nephew|cousin|friend|baby|grandmother|grandfather|grandma|grandpa)$/;

function roundTenRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const fix = (replacement, message, start = t.start, end = t.end) => add(start, end, replacement, message, { override: true });
  const lower = (x) => !!x && /^\p{Ll}+$/u.test(x.text);

  // "balance freedom with there need for order" -> their (a noun, then a preposition or the end)
  if (t.lower === "there" && /^(with|of|for|about|by)$/.test(L1) && !/^(out|from)$/.test(L2) && fcIsNounLike(next, frequency) &&
      !EN_ADV.test(R1) && !/^(is|are|was|were|be|been|now|then|too|again|yet|anymore)$/.test(R1) && (isBoundary(next2) || /^(for|of|to|and|in|on)$/.test(R2))) {
    fix("their", "Possessive: “their” (belonging to them).");
  }
  // "the town slowly looses its innocence" -> loses
  if (/^(looses|loosing)$/.test(t.lower) && /^(its|his|her|their|my|your|our|the|a|an|all|everything|weight|money|time|interest|control|track|hope)$/.test(R1)) {
    fix(t.lower === "looses" ? "loses" : "losing", "To “lose” (not keep, not win); “loose” means not tight.");
  }
  // "the ending was to sad", "a little to salty for my taste" -> too
  if (t.lower === "to" && EN_TOO_ADJ.test(R1) &&
      /^(is|was|were|are|be|been|being|am|seems|seemed|seem|looks|looked|look|felt|feels|feel|tasted|tastes|sounded|sounds|little|bit|way|far|much|just|got|get|gets|getting|become|became|becomes|it's|that's|i'm|you're|we're|they're|he's|she's)$/.test(L1) &&
      (isBoundary(next2) || /^(for|to|and|but|so|in|at|on|now|today)$/.test(R2))) {
    fix("too", "Did you mean “too” (excessively)?");
  }
  // "The narrator, along with his two brothers, travel across the country" -> travels
  if (L1 === "," && (EN_VERBS.has(t.lower) || /^(are|were|have)$/.test(t.lower)) && !EN_SAME_PAST.test(t.lower) && next && !isBoundary(next)) {
    let k = i - 2;
    while (k > 0 && toks[k].text !== "," && !/^[.!?;]$/.test(toks[k].text)) k--;
    const opener = toks.slice(k + 1, k + 4).map((x) => x.lower).join(" ");
    if (toks[k]?.text === "," && /^(along with|together with|as well as|accompanied by|in addition to)\b/.test(opener)) {
      const subject = enSubject(toks, k, frequency);
      const sing = { are: "is", were: "was", have: "has" }[t.lower] ?? enThirdPerson(t.lower);
      if (subject?.num === "sg") fix(sing, "The subject is singular: what comes after “along with” does not count.");
    }
  }
  // "my skills and experience makes me a strong candidate" -> make (a plural noun joined by "and")
  if (/^\p{Ll}+s$/u.test(t.text) && toks[i - 4] && /^(my|your|his|her|our|their|the)$/.test(toks[i - 4].lower) && L2 === "and" &&
      lower(prev) && enNounNumber(toks[i - 3], frequency) === "pl" && (isBoundary(toks[i - 5]) || EN_CLAUSE_OPENER.test(toks[i - 5].lower))) {
    const base = t.lower === "has" ? "have" : t.lower === "is" ? "are" : t.lower === "was" ? "were" : enBaseOfThird(t.lower);
    if (base && EN_AFTER_VERB.test(R1)) fix(base, "Two subjects joined by “and”: plural verb.");
  }
  // "housing for family's in need", "My grandson's showed me", "The Wilson's wish you" -> plurals
  if (/^[\p{L}]+['’]s$/u.test(t.text) && !contractionFor(t.text) &&
      !/^(it|that|he|she|there|here|what|who|where|how|let|one|everyone|everybody|someone|somebody|anyone|anybody|nobody|no one|today|tomorrow|yesterday|year|week|month)['’]s$/i.test(t.text)) {
    const stem = t.text.slice(0, -2);
    const plural = /[^aeiou]y$/.test(stem) && /^\p{Ll}/u.test(stem) ? `${stem.slice(0, -1)}ies` : /(s|sh|ch|x|z)$/.test(stem) ? `${stem}es` : `${stem}s`;
    const asVerbSubject = EN_POSSESSIVE_PLURAL_VERB.test(R1) && (/^(the|my|our|your|his|her|their)$/.test(L1) || isBoundary(prev)) && isBoundary(toks[i - 2]) && i <= 2;
    const afterPrep = /^(for|with|to|many|several|some|all|both|two|three|four|five)$/.test(L1) && /^\p{Ll}+$/u.test(stem) && frequency(stem) >= 3 &&
      (isBoundary(next) || /^(in|who|that|and|or|of|from|with|at)$/.test(R1));
    if (asVerbSubject || afterPrep) fix(plural, "A plural, not a possessive: no apostrophe.");
  }
  // "presented my findings to the hole department" -> whole
  if (t.lower === "hole" && /^(the|a|this|my|our|your|their)$/.test(L1) &&
      /^(department|day|team|family|class|time|thing|world|week|year|school|house|story|point|process|project|office|company|city|country|staff|group|night|weekend|book|movie|series|season|trip|summer|month|life|town|church|neighborhood)$/.test(R1)) {
    fix("whole", "Did you mean “whole” (all of it)? A “hole” is an opening.");
  }
  // "the damage to my car's bumper were minor", "The pacing of the last three episodes feel uneven"
  // (a singular head noun before its complement)
  // (Not an infinitive or after a modal: "A pleasure to have in class".)
  if ((/^(were|are|have)$/.test(t.lower) || EN_LINKING.test(t.lower)) && !/^(to|will|would|can|could|should|must|might|may|not|never|did|do|does)$/.test(L1)) {
    let s = i;
    while (s > 0 && !/^[.!?;,]$/.test(toks[s - 1].text)) s--;
    // "The adjuster said the damage …": the clause after "said", "that"…
    for (let k = i - 1; k > s; k--) if (/^(said|says|that|thinks|thought|believes|because|since|although|while)$/.test(toks[k].lower)) { s = k + 1; break; }
    const before = toks.slice(s, i);
    const p = before.findIndex((x) => /^(of|to|on|in|for|from|with|about)$/.test(x.lower));
    const head = before[p - 1];
    if (p === 2 && /^(the|a|an|this|that|my|our|your|his|her|their|its)$/.test(before[0].lower) && lower(head) &&
        !EN_EITHER_NUMBER.test(head.lower) && (enNounNumber(head, frequency) === "sg" || /^\p{Ll}+ing$/u.test(head.text) && frequency(head.lower) >= 2 && before[p].lower === "of") &&
        before.length - p <= 7 && !before.some((x) => /^(and|or|who|which|that|is|was|has|had)$/.test(x.lower)) &&
        !toks.slice(Math.max(0, s - 4), s).some((x) => EN_SUBJUNCTIVE.test(x.lower) || /^(if|wish)$/.test(x.lower))) {
      const sing = { were: "was", are: "is", have: "has" }[t.lower] ?? enThirdPerson(t.lower);
      if (!EN_LINKING.test(t.lower) || lower(next) && !EN_PREP.test(R1)) fix(sing, `The subject “${head.text}” is singular.`);
    }
  }
  // "If your ever in New Orleans" -> you're
  if (t.lower === "your" && /^(ever|never|always|not|still|already|probably|definitely|absolutely|totally|really|so|very|kidding|joking|gonna|supposed|allowed)$/.test(R1)) {
    fix(/^\p{Lu}/u.test(t.text) ? "You're" : "you're", "Did you mean “you're” (you are)?");
  }
  // "the castle was build in the 14th century" -> built (the passive takes the participle)
  const passive = EN_PASSIVE_OF[t.lower];
  // ("the theory was complete": also an adjective.)
  if (/^(was|were|been|being|be|is|are)$/.test(L1) && passive && passive !== t.lower && /^\p{Ll}+$/u.test(t.text) && !/^(complete|open|free|clean|clear|close)$/.test(t.lower) &&
      (isBoundary(next) || /^(in|by|on|at|from|for|with|during|last|over|after|before|yesterday|years|centuries|recently)$/.test(R1))) {
    fix(passive, `The passive takes the participle: “${passive}”.`);
  }
  // "my knee is healing good" -> well (how it is done)
  if (t.lower === "good" && /^(healing|heals|healed|recovering|works|working|worked|runs|running|ran|plays|playing|played|performs|performing|performed|progressing|sleeping|slept|behaving|behaved|cooks|cooking|sings|singing|drives|driving|writes|writing|reads|reading|went|going)$/.test(L1) &&
      (isBoundary(next) || /^(so|and|but|now|today|lately|again|too|for|with)$/.test(R1)) && !(L1 === "going" && R1 === "for")) {
    fix("well", "How something is done: “well”; “good” describes a thing.");
  }
  // "some pictures of are garden" -> our
  // ("The qualities we look for are honesty", "the things I care about are": a relative clause ending
  // on its preposition, then the verb "are".)
  if (t.lower === "are" && /^(of|in|at|for|from|with|about|on|into|to)$/.test(L1) && fcIsNounLike(next, frequency) && !EN_PREP.test(R1) &&
      !(/^(i|we|you|they|he|she|i'm|we're|you're|they're|he's|she's|i've|we've|you've|they've)$/.test(toks[i - 3]?.lower ?? "") && !enLooksPlural(toks[i - 2], frequency))) {
    fix(`our ${next.text}`, "Did you mean “our” (belonging to us)?", t.start, next.end);
  }
  // "be with you threw the new year" -> through
  if (t.lower === "threw" && /^(you|us|them|me|him|her)$/.test(L1) && /^(with|to|for|from)$/.test(L2) &&
      /^(the|a|an|this|that|all|it|my|your|our|their|his|her)$/.test(R1)) {
    fix("through", "Did you mean “through” (across, during)? “Threw” is the past of throw.");
  }
  // "selling bake goods" -> baked goods
  if (t.lower === "bake" && R1 === "goods") fix("baked goods", "“Baked goods” (things that were baked).", t.start, next.end);
  // "how many calories there is" -> there are
  if (t.lower === "is" && L1 === "there" && toks.slice(Math.max(0, i - 5), i - 1).some((x, k, a) => x.lower === "many" && a[k - 1]?.lower === "how")) {
    fix("are", "“How many …”: a plural, “there are”.");
  }
  // "we made a lot of photos of the skyline" -> took
  const take = { make: "take", makes: "takes", made: "took", making: "taking" }[t.lower];
  if (take) {
    const k = toks.slice(i + 1, i + 6).findIndex((x) => /^(photos?|pictures?|selfies?|snapshots?)$/.test(x.lower));
    if (k >= 0 && toks.slice(i + 1, i + 1 + k).every((x) => /^(a|an|the|some|many|lots|lot|of|few|great|nice|beautiful|good|amazing|funny|family|group|several|two|three|more|tons)$/.test(x.lower))) {
      fix(take, "In English, you “take” a photo.");
    }
  }
  // "My daughter has 12 years" -> is 12 years old
  if (/^(has|have)$/.test(t.lower) && EN_PERSON.test(L1) && /^\d{1,3}$/.test(R1) && +R1 < 120 && R2 === "years" &&
      (isBoundary(toks[i + 3]) || /^(and|but|so|now)$/.test(toks[i + 3]?.lower ?? ""))) {
    const be = L1 === "i" ? "am" : t.lower === "has" ? "is" : "are";
    fix(`${be} ${next.text} years old`, "Age in English: “to be … years old”.", t.start, next2.end);
  }
  // "I will not be able to assist to the meeting" -> attend
  if (/^(assist|assisted|assisting)$/.test(t.lower) && R1 === "to" && /^(the|a|an|this|our|my|your|his|her|their|that)$/.test(R2) &&
      /^(meeting|conference|event|class|course|lecture|wedding|ceremony|concert|session|show|party|training|presentation|seminar|workshop|funeral|celebration|match|game|interview)$/.test(toks[i + 3]?.lower ?? "")) {
    fix({ assist: "attend", assisted: "attended", assisting: "attending" }[t.lower], "To be present is to “attend”; to “assist” is to help.", t.start, next.end);
  }
  // "Can you remember me to send the invoice" -> remind
  if (/^(remember|remembered)$/.test(t.lower) && /^(me|him|her|us|them)$/.test(R1) && R2 === "to" && EN_VERBS.has(toks[i + 3]?.lower ?? "")) {
    fix(t.lower === "remember" ? "remind" : "reminded", "To make someone remember is to “remind” them.");
  }
  // "My brother is graduated from" -> graduated
  if (/^(is|was|am|are|were)$/.test(t.lower) && R1 === "graduated" && /^(from|in|last)$/.test(R2)) {
    fix("graduated", "“Graduate” is a verb here: “he graduated from”.", t.start, next.end);
  }
  // "take care of the kids in the same time." -> at the same time
  if (t.lower === "in" && R1 === "the" && R2 === "same" && toks[i + 3]?.lower === "time" && (isBoundary(toks[i + 4]) || toks[i + 4]?.text === ",")) {
    fix("at", "“At the same time” (simultaneously).");
  }
  // "The report lacks of concrete examples" -> lacks (the verb takes no "of")
  if (/^(lacks|lacked)$/.test(t.lower) && R1 === "of" && prev && !/^(the|a|an|his|her|its|their|our|my|your|no|any|some|total|complete|general)$/.test(L1)) {
    fix(t.text, "The verb “lack” takes no “of”.", t.start, next.end);
  }
  // "Please answer to this email" -> answer (no "to")
  if (/^(answer|answered|answering)$/.test(t.lower) && R1 === "to" && prev && !/^(the|an|a|my|your|his|her|its|their|our|no|any|this|that|quick|short|best|right|only|real|simple|clear)$/.test(L1) &&
      /^(this|the|my|your|his|her|their|our|that|these|those|all|me|him|them|us|it|emails?|messages?|questions?)$/.test(R2)) {
    fix(t.text, "“Answer” takes no “to”: “answer this email”.", t.start, next.end);
  }
  // "I spent the most of my vacation" -> most of ("make the most of" is fine)
  if (t.lower === "the" && R1 === "most" && R2 === "of" && /^(my|the|his|her|our|their|your|it|them|this|that|these|those|its)$/.test(toks[i + 3]?.lower ?? "") &&
      !/^(make|makes|made|making|get|gets|got|getting)$/.test(L1)) {
    fix("most of", "“Most of …”, without “the”.", t.start, next2.end);
  }
}

// ---------- Eleventh round: e-mails and messages, French writers of English (2026-11-11) ----------
const EN_COLLECTIVE = /^(family|team|staff|crew|group|class|band|public|people|police|children|men|women|data|kind|type|sort|best|worst|most|least|first|last|rest|same|other|others|few|many|lot|majority|minority|audience|committee|company|government|jury|faculty|army)$/;
const EN_PLURAL_OF = (w) => (/[^aeiou]y$/.test(w) ? `${w.slice(0, -1)}ies` : /(ch|sh|x|s|z)$/.test(w) ? `${w}es` : `${w}s`);

function roundElevenRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "";
  const fix = (replacement, message, start = t.start, end = t.end) => add(start, end, replacement, message, { override: true });
  const lowerWord = (x) => !!x && /^\p{Ll}+$/u.test(x.text);

  // "I have been working here for three year now", "five hundred dollar per person" -> plural
  // ("a three year plan", "a five dollar bill": a noun after it, the number describes it;
  // "1/2 cup of sugar", "the 8:15 train to Boston", "W-2 form": figures before a preposition
  // are measures, times and names.)
  const spelledNumber = /^(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|thousand)$/.test(L1);
  const figure = /^([2-9]|[1-9]\d)$/.test(L1) && !/[-/:.,]$/.test(paragraph.slice(0, prev?.start ?? 0));
  if ((spelledNumber || figure) &&
      !/^(at|by|from|until|till|before|after|around|since|page|chapter|room|gate|line|step|level|number|no|version|season|episode|part|phase|round|act|scene|the|a|an)$/.test(L2) &&
      lowerWord(t) && !/s$/.test(t.lower) && !NUMBER_FOLLOWERS.test(t.lower) && !/^(am|pm|percent|o|dozen|hundred|thousand|million|billion|times|more|less|euro|yen|ago)$/.test(t.lower) &&
      (/^(now|tomorrow|today|tonight|yesterday|per|each|ahead|already|later|ago)$/.test(R1) || spelledNumber && /^(and|or|in|at|on|from|to|with|for|left|before|after)$/.test(R1) &&
       // ("five pound and ten pound notes": both describe the noun at the end.)
       !/^(one|two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred|\d+)$/.test(R2))) {
    const plural = EN_PLURAL_OF(t.lower);
    if (frequency(plural) >= 3 && frequency(plural) > frequency(t.lower) - 2) fix(plural, `After “${L1}”, the noun is plural.`);
  }
  // "One of my colleague is moving" -> colleagues
  if (L1 && /^(my|your|his|her|our|their|these|those)$/.test(L1) && L2 === "of" && toks[i - 3]?.lower === "one" &&
      lowerWord(t) && !/s$/.test(t.lower) && !EN_COLLECTIVE.test(t.lower) && !/(ing|ly|est|er)$/.test(t.lower) &&
      (isBoundary(next) || /^(is|was|has|who|that|lives|works|told|said|asked|called|sent)$/.test(R1))) {
    const plural = EN_PLURAL_OF(t.lower);
    if (frequency(plural) >= 3 && frequency(plural) > frequency(t.lower) - 2) fix(plural, "“One of …” is followed by a plural noun.");
  }
  // "I am interesting in this position", "We are interesting by your offer", "I'm very exciting to start"
  if (/^(interesting|exciting)$/.test(t.lower) && /^(in|by|about|to|for)$/.test(R1)) {
    let k = i - 1;
    if (/^(very|really|so|quite|extremely|truly|super|really)$/.test(toks[k]?.lower ?? "")) k--;
    const be = toks[k]?.lower ?? "";
    const subject = toks[k - 1]?.lower ?? "";
    if (/^(i'm|we're|i’m|we’re)$/.test(be) || /^(am|was)$/.test(be) && subject === "i" || /^(are|were)$/.test(be) && subject === "we") {
      fix(t.lower === "interesting" ? "interested" : "excited", `How you feel: “${t.lower === "interesting" ? "interested" : "excited"}”; “${t.lower}” describes what causes it.`);
    }
  }
  // "Sorry, I'm not agree" -> I don't agree
  if (/^(i'm|we're|they're|you're|he's|she's|am|are|is)$/.test(t.lower) && R1 === "not" && /^(agree|disagree)$/.test(R2)) {
    const third = /^(he's|she's|is)$/.test(t.lower);
    const subject = { "i'm": "I ", "we're": "we ", "they're": "they ", "you're": "you ", "he's": "he ", "she's": "she " }[t.lower] ?? "";
    add(t.start, next2.end, `${subject}${third ? "doesn't" : "don't"} ${R2}`, "“Agree” is a verb: “I don't agree”, not “I'm not agree”.", { override: true, keepCase: subject === "I " });
  }
  // "We're you at the meeting yesterday?" -> Were
  if (t.lower === "we're" && (!prev || isBoundary(prev)) && /^(you|they|he|she)$/.test(R1)) {
    let k = i + 2;
    while (k < toks.length && !/^[.!?]$/.test(toks[k].text)) k++;
    if (toks[k]?.text === "?") fix("were", "A question in the past: “Were you…?”.");
  }
  // "Please send me you're address", "The kids left they're shoes in the hallway" -> your, their
  if (/^(you're|they're)$/.test(t.lower) && lowerWord(next) && !YOURE_FOLLOWERS.test(R1) && !/(ing|ed|ly|ful|ous|ive|able|ible|al)$/.test(R1) && frequency(R1) >= 3 &&
      (/^(left|leave|leaves|forgot|forget|lost|lose|brought|bring|took|take|sold|sell|washed|wash|cleaned|clean|packed|pack|parked|park|fixed|changed|updated)$/.test(L1) && L2 !== "to" ||
       /^(me|us|him|her|them)$/.test(L1) && /^(send|sent|give|gave|forward|email|text|mail|tell|told)$/.test(L2) && /^(address|number|name|email|details|phone|account|password|address|location|schedule|availability|résumé|resume|cv|opinion|feedback|answer|decision)$/.test(R1))) {
    fix(t.lower === "you're" ? "your" : "their", `Did you mean the possessive “${t.lower === "you're" ? "your" : "their"}”?`);
  }
  // "Hope your feeling better" -> you're
  if (t.lower === "your" && /^(feeling|doing|getting)$/.test(R1) && /^(better|well|ok|okay|good|great|fine|alright|worse)$/.test(R2)) {
    fix("you're", "Did you mean “you're” (you are)?");
  }
  // "It's a very good news" -> very good news
  if (/^(a|an)$/.test(t.lower) && /^(very|really|truly|such|extremely|quite)$/.test(R1) && lowerWord(next2) && frequency(R2) >= 3 &&
      EN_UNCOUNT_STRICT.test(toks[i + 3]?.lower ?? "")) {
    const noun = toks[i + 3];
    fix(paragraph.slice(next.start, noun.end), `“${noun.lower}” is uncountable: no “a”.`, t.start, noun.end);
  }
  // "Several person called" -> people ("a two person team" describes the team)
  if (t.lower === "person" && (/^(several|many|these|those|both)$/.test(L1) ||
      /^(few|two|three|four|five|six|seven|eight|nine|ten)$/.test(L1) && !/^(a|an)$/.test(L2) &&
      (isBoundary(next) || !lowerWord(next) || /^(called|came|said|were|are|have|had|who|that|in|at|from|with|asked|told|died|work|working|live|living|think|say|want|like|use|need)$/.test(R1)))) {
    fix("people", "The plural of “person” is “people”.");
  }
  // "We made good progresses" -> progress
  if (t.lower === "progresses" && /^(made|make|makes|making|good|great|much|some|significant|real|huge|little|no|any|steady|slow|rapid|of|enough)$/.test(L1)) {
    fix("progress", "“Progress” is uncountable: it has no plural.");
  }
  // "Can you precise the date?" -> specify (French "préciser"; "precise" is an adjective)
  if (t.lower === "precise" && /^(to|can|could|would|will|please|you|must|should)$/.test(L1) && (L1 !== "you" || /^(can|could|would|will)$/.test(L2)) &&
      /^(the|me|us|it|if|what|which|when|whether|how|who|where|your|this|that|a|an|my|our|his|her|their)$/.test(R1)) {
    fix("specify", "To make clear is to “specify” (or “clarify”); “precise” is an adjective.");
  }
  // "I have many works to do" -> a lot of work
  if (t.lower === "many" && R1 === "works" && /^(to|today|this|at|tonight|tomorrow|these)$/.test(R2)) {
    fix("a lot of work", "Work to do is uncountable: “a lot of work”.", t.start, next.end);
  }
}

const EN_TITLES = /^(queen|king|president|pope|bishop|governor|captain|mayor|duke|duchess|earl|prince|princess|lord|lady|doctor|dean|chief|general|colonel|sheriff|judge|emperor|empress|count|countess|baron|abbot|master|vicar|rector|minister|chancellor|admiral|major|commander|director|warden|keeper|speaker|devil|god|father|mother|sister|brother|saint|nurse|teacher|professor|coach|chef|squire|marquis|viscount|knight|pastor|reverend|priest|rabbi|imam|sultan|shah|tsar|czar|khan|pharaoh|chairman|principal|headmaster|headmistress)$/;
const EN_PARTICLES = /^(out|into|across|through|up|down|off|back|along|over|behind|onto|inside|outside|home|away|around|upstairs|downstairs)$/;

// "Brand new with tags, never been warn", "only warn once" -> worn (clothes for sale)
function enClothesWorn(toks, i) {
  // ("I only warn once": the verb "warn".)
  const L1 = toks[i - 1]?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = toks[i + 1]?.lower ?? "";
  if (toks[i].lower !== "warn" || !(/^(been|was|were|is|are|be|lightly|gently|barely|hardly|rarely)$/.test(L1) ||
      /^(never|only)$/.test(L1) && /^(been|was|were|is|are|be)$/.test(L2))) return false;
  if (toks[i + 1] && !isPunct(toks[i + 1]) && !/^(once|twice)$/.test(R1)) return false;
  let a = i, b = i;
  while (a > 0 && !/^[.!?]$/.test(toks[a - 1].text)) a--;
  while (b < toks.length - 1 && !/^[.!?]$/.test(toks[b + 1].text)) b++;
  return toks.slice(a, b + 1).some((x) => /^(tags|tag|condition|size|dress|shoes|boots|jacket|coat|shirt|jeans|trousers|pants|sweater|jumper|hoodie|skirt|heels|trainers|sneakers|outfit|bnwt|nwt|gown|suit|blouse|top)$/.test(x.lower));
}
// "lead the team to its first championship", "lead us to victory": a win, told in the past.
function enLedToVictory(toks, i) {
  if (!/^(the|us|them|his|her|their|our|its|my)$/.test(toks[i + 1]?.lower ?? "")) return false;
  const to = toks.slice(i + 2, i + 6).findIndex((x) => x.lower === "to");
  return to >= 0 && toks.slice(i + 3 + to, i + 7 + to).some((x) => /^(victory|win|title|championship|playoffs|final|finals|promotion|trophy|cup|pennant|glory|triumph)$/.test(x.lower));
}

function roundTwelveRules(toks, i, paragraph, add, frequency) {
  const t = toks[i];
  const prev = toks[i - 1], next = toks[i + 1], next2 = toks[i + 2], next3 = toks[i + 3];
  const L1 = prev?.lower ?? "", L2 = toks[i - 2]?.lower ?? "", R1 = next?.lower ?? "", R2 = next2?.lower ?? "", R3 = next3?.lower ?? "";
  const fix = (replacement, message, start = t.start, end = t.end) => add(start, end, replacement, message, { override: true });
  const lowerWord = (x) => !!x && /^\p{Ll}+$/u.test(x.text);
  const atEnd = !next || isPunct(next);
  const opener = (x) => isBoundary(x) || /^(and|but|so|because|since|if|when|now|then|cause|think|guess|hope|reckon|say|said|know)$/.test(x.lower);
  let sentenceToks;
  const sentence = () => {
    if (!sentenceToks) {
      let a = i, b = i;
      while (a > 0 && !/^[.!?]$/.test(toks[a - 1].text)) a--;
      while (b < toks.length - 1 && !/^[.!?]$/.test(toks[b + 1].text)) b++;
      sentenceToks = { before: toks.slice(a, i), all: toks.slice(a, b + 1) };
    }
    return sentenceToks;
  };
  const inSentence = (re) => sentence().all.some((x) => re.test(x.lower));

  // "The cops drug the car out of the lake", "my dad drug me out of bed" -> dragged
  // ("the cancer drug the trial tested", "a drug the body breaks down": a noun, no subject before it.)
  if (t.lower === "drug" && prev && (/^(he|she|they|we|i|you|someone|somebody|everyone)$/.test(L1) ||
      lowerWord(prev) && /^(the|my|his|her|our|their|your)$/.test(L2) &&
      (enNounNumber(prev, frequency) === "pl" && /s$/.test(L1) || /^(dad|mom|mum|father|mother|brother|sister|husband|wife|son|daughter|uncle|aunt|neighbor|neighbour|dog|cat|boss|friend|cop|officer|guy|kid)$/.test(L1)))) {
    const object = /^(me|him|her|them|us|it|himself|herself|themselves|myself)$/.test(R1) ? 1 :
      /^(the|a|an|his|her|my|their|our|your|its|that|this)$/.test(R1) ? [2, 3, 4].find((k) => toks[i + k] && EN_PARTICLES.test(toks[i + k].lower)) : 0;
    if (object && (object > 1 || EN_PARTICLES.test(R2)) && toks.slice(i + 2, i + (object > 1 ? object : 2)).every(lowerWord)) {
      fix("dragged", "The past of “drag” is “dragged”.");
    }
  }
  // "Noone from the city came" -> No one ("Noone" in the middle of a sentence is a surname)
  if (t.lower === "noone" && (t.text === "noone" || isBoundary(prev))) fix("no one", "“No one” is two words.");
  // "the landlord keeps ignoring are calls", "they parked in front of are house" -> our
  // ("What we look for are …", "The ones they ignore are …": the verb "are", left alone.)
  if (t.lower === "are" && /^(calls|emails|messages|texts|letters|complaints|requests|house|home|flat|apartment|garden|yard|street|road|driveway|drive|car|bins|fence|door|windows|roof|rent|deposit|wedding|neighbourhood|neighborhood|bills)$/.test(R1) &&
      (!next2 || isPunct(next2) || /^(and|or|but|for|on|in|at|from|this|every|again|anymore|yet)$/.test(R2)) &&
      /^(ignoring|ignore|ignores|ignored|answering|answered|answer|returning|returned|return|reading|fixing|fixed|fix|cleaning|cleaned|blocking|blocked|block|painting|painted|visiting|visited|checking|checked|ruining|ruined|damaging|damaged|renting|rented|entering|entered|of|to|at|into|from|outside|behind|near|past)$/.test(L1) &&
      !sentence().before.some((x) => /^(what|all|which|that|who|ones|things|those|only)$/.test(x.lower))) {
    fix("our", "Did you mean “our” (belonging to us)?");
  }
  // "The potluck is at the Miller's house" -> the Millers' house (the family: a plural, then the apostrophe)
  // ("the Queen's house", "the Lord's house": one person, a title.)
  const nameBase = /^\p{Lu}\p{Ll}+'s$/u.test(t.text) ? t.text.slice(0, -2) : "";
  if (nameBase && L1 === "the" && !/(s|sh|ch|x|z)$/.test(nameBase) && !EN_TITLES.test(nameBase.toLowerCase()) &&
      // ("at the McDonald's on Main Street": a shop's name.)
      !/^(mcdonald|wendy|denny|applebee|macy|kohl|lowe|sainsbury|domino|hardee|arby|chili|nando|claire|levi|kellogg|dillard|harrod|moe|carl|friendly|morrison|boot|zabar|ollie|cracker|bojangle|culver|wetherspoon|frankie|benny|jimmy|joe|sam|sally|lucy|rosie|bob|tony|mario|luigi|papa)$/.test(nameBase.toLowerCase())) {
    if (/^(house|home|place|party|cabin|cottage|farm|barbecue|bbq|pool|garden|yard|driveway|porch)$/.test(R1)) {
      fix(`${nameBase}s'`, `The family's house: “the ${nameBase}s'”.`);
    }
    // "Our thoughts are with the Garcia's at this difficult time" -> Garcias
    if (/^(with|visit|visiting|visited|meet|met)$/.test(L2) && /^(at|during|for|in|on|this|tonight|today|last|next|over|since|after|before|again)$/.test(R1)) {
      fix(`${nameBase}s`, "A plural takes no apostrophe.");
    }
  }
  // "The house sits on a quite cul-de-sac" -> quiet (a noun after it: the adjective)
  if (t.lower === "quite" && L1 === "a" && /^(street|road|lane|neighbourhood|neighborhood|area|village|town|spot|place|corner|cul|night|evening|morning|afternoon|weekend|life|room|house|cafe|café|beach|location|retreat|moment|dinner|drink|chat|garden|park|suburb|cove|bay|week|word|corner|walk|stroll|drive|holiday|getaway)$/.test(R1)) {
    fix("quiet", "Did you mean “quiet” (calm, silent)?");
  }
  // "its freezing in the flat", "its pouring outside" -> it's
  // ("its freezing point", "its working capital": a noun after it, the possessive.)
  if (t.lower === "its" && /^(freezing|boiling|roasting|baking|sweltering|scorching|pouring|raining|snowing|drizzling|sleeting|hailing|happening|leaking|dripping|working|loading|ringing|beeping|flashing|starting|coming)$/.test(R1) &&
      (!next2 || isPunct(next2) || /^(in|outside|out|here|there|today|tonight|now|again|and|so|at|like|over|all|everywhere|up|down|cold|hot|me|us|right|on|off|properly|fine|soon|just|still)$/.test(R2))) {
    fix("it's", "Did you mean “it's” (it is)? “Its” is the possessive.");
  }
  // "Its addressed to 412 Cedar Court", "its based on" -> It's (a participle, then a preposition)
  if (t.lower === "its" && opener(prev ?? null) && next && /^\p{Ll}{3,}ed$/u.test(next.text) &&
      (frequency(R1.slice(0, -2)) >= 3.5 || frequency(R1.slice(0, -1)) >= 3.5) &&
      /^(to|by|on|in|at|for|from|with|off|out|up|down|into|onto|now|already)$/.test(R2)) {
    fix("it's", "Did you mean “it's” (it is, it has)? “Its” is the possessive.");
  }
  // "Its best to plant garlic in the fall" -> It's ("did its best to", "at its best": the possessive)
  if (t.lower === "its" && opener(prev ?? null) && /^(best|better|safer|easier|harder|cheaper|wiser|smarter)$/.test(R1) && R2 === "to") {
    fix("it's", "Did you mean “it's” (it is)? “Its” is the possessive.");
  }
  // "perfect for entertaining guest's." -> guests ; "weddings, anniversary's and housewarmings" -> anniversaries
  // ("I'm staying at my brother's.", "dinner at grandma's": a possessive with its place left out.)
  if (/^\p{Ll}{3,}'s$/u.test(t.text)) {
    const base = t.lower.slice(0, -2);
    const plural = EN_PLURAL_OF(base);
    const shop = /^(mum|mom|dad|grandma|grandpa|nan|nana|gran|granny|grandad|auntie|aunt|uncle|doctor|dentist|vet|butcher|baker|chemist|grocer|hairdresser|barber|newsagent|optician|jeweller|jeweler|florist|cousin|sister|brother|mother|father|neighbour|neighbor|parent|one|today|yesterday|tomorrow|tonight|year|week|month|day|night|everyone|anyone|someone|nobody|other|another)$/.test(base);
    if (!shop && frequency(plural) >= 2 && frequency(base) >= 3 &&
        (/^(entertaining|hosting|feeding|welcoming|inviting|selling|buying|making|collecting|baking|growing|training|teaching|helping|serving|greeting|meeting|attracting|housing|seating|sleeping|accommodating|fitting|holding|storing|displaying|organising|organizing|planning)$/.test(L1) && atEnd && next?.text !== "," ||
         prev?.text === "," && toks[i - 2] && /^\p{Ll}+s$/u.test(toks[i - 2].text) && enLooksPlural(toks[i - 2], frequency) && R1 === "and" && next2 && (enLooksPlural(next2, frequency) || /^\p{Ll}{4,}s$/u.test(next2.text) && !/(ss|us|is)$/.test(R2)))) {
      fix(plural, "A plural takes no apostrophe.");
    }
  }
  // "Pets are welcome, accept for dogs over 50 pounds" -> except for
  if (t.lower === "accept" && prev?.text === "," && R1 === "for" && lowerWord(next2)) {
    fix("except", "Did you mean “except” (apart from)? “Accept” means agree to.");
  }
  // "It's been a honour" -> an honour (a silent "h")
  if (t.lower === "a" && /^(honour|honours|honourable|honourably|honourary)$/.test(R1)) {
    fix("an", "Before a silent “h” (“honour”), use “an”.");
  }
  // "Nothing ever seemed to phase him" -> faze ; "I wasn't phased by it" -> fazed
  // ("phase them out", "phased in over two years": to introduce in stages.)
  if (/^(phase|phases|phased)$/.test(t.lower) && /^(me|him|her|us|you|them)$/.test(R1) &&
      /^(to|didn't|doesn't|don't|won't|wouldn't|can't|couldn't|never|not|nothing|it|really|even|ever|seemed|seems|seem|barely|hardly)$/.test(L1) &&
      (!next2 || isPunct(next2) || /^(at|one|in|much|a|either|anymore|now|and|but|even|though|because|so)$/.test(R2) && !(R2 === "in" && !/^(the|a|least|any)$/.test(R3)))) {
    fix(t.lower.replace("phase", "faze"), "To unsettle is “faze”; “phase” is a stage.");
  }
  // ("The rollout was not phased": done in stages; a person is the one fazed.)
  if (t.lower === "phased" && /^(wasn't|weren't|isn't|aren't|not|never|remotely|barely|hardly)$/.test(L1) &&
      toks.slice(Math.max(0, i - 3), i - 1).some((x) => /^(i|he|she|we|they|you|i'm|he's|she's|we're|they're|you're)$/.test(x.lower)) &&
      (atEnd || /^(by|at)$/.test(R1))) {
    fix("fazed", "Unsettled is “fazed”; “phased” means done in stages.");
  }
  // "Our condolences to you and you're family", "sorry for you're loss" -> your
  if (t.lower === "you're" && /^(family|families|kids|children|wife|husband|partner|parents|mum|mom|dad|mother|father|son|daughter|brother|sister|loved|friends|baby|grandma|grandpa|grandmother|grandfather|aunt|uncle|cousin|boyfriend|girlfriend|fiancé|fiance|fiancée|loss)$/.test(R1) &&
      (L1 === "and" && L2 === "you" || /^(to|with|for|of|from|about)$/.test(L1))) {
    fix("your", "Did you mean the possessive “your”? “You're” means “you are”.");
  }
  // "at Miller Funeral Home, were friends may share memories" -> where
  if (t.lower === "were" && (prev?.text === "," || /^(home|house|park|church|hall|room|centre|center|restaurant|hotel|school|place|venue|chapel|cemetery|garden|area|spot|office|club|pub|bar|cafe|café|library|museum|beach)$/.test(L1)) &&
      /^(you|we|they|people|friends|family|guests|visitors|kids|children|students|members|fans|customers|residents|families|everyone|anyone)$/.test(R1) &&
      /^(may|can|will|could|might|can't|cannot)$/.test(R2)) {
    fix("where", "Did you mean “where” (the place)?");
  }
  // "I'm looking for someone discrete" -> discreet ("discrete steps", "discrete values": separate)
  if (t.lower === "discrete" && (/^(someone|somebody|anyone|anybody)$/.test(L1) ||
      L1 === "a" && /^(person|guy|man|woman|lover|friend|partner|affair|enquiry|inquiry|word|chat)$/.test(R1))) {
    fix("discreet", "Careful not to tell: “discreet”.");
  }
  // "my skills compliment the needs of your department" -> complement ("compliment the chef": praise)
  if (/^(compliment|compliments|complimented|complimenting)$/.test(t.lower) &&
      (/^(skills|skillset|experience|background|colors|colours|flavors|flavours|wine|wines|sauce|design|style|pieces|furniture|tones|shades|perfectly|nicely|beautifully|well)$/.test(L1) && !/^(me|him|her|us|them|you|myself|himself|herself|each)$/.test(R1) ||
       /^(the|your|our|their|its|each)$/.test(R1) && /^(needs|requirements|décor|decor|existing|strengths|skillset|mission|goals|vision|curriculum|range|palette|other)$/.test(R2) && !(R1 === "each" && R2 === "other" && !/^(colors|colours|flavors|flavours|shades|tones|pieces)$/.test(L1)))) {
    fix(t.lower.replace("compli", "comple"), "To complete or go well with is “complement”; “compliment” is praise.");
  }
  // "applied a £10 credit to you account" -> your
  if (t.lower === "you" && /^(to|in|on|from|into|onto|with|for)$/.test(L1) &&
      /^(account|order|inbox|basket|cart|profile|booking|reservation|application|subscription|package|parcel|delivery|address|balance|bill|invoice|refund|claim|complaint|query|enquiry|inquiry|ticket|password|statement|records)$/.test(R1) &&
      (!next2 || isPunct(next2) || /^(and|or|as|by|within|today|now|on|in|at|for|from|with|this|soon|shortly)$/.test(R2))) {
    fix("your", "Did you mean the possessive “your”?");
  }
  // "parking in front of our drive everyday this week" -> every day
  if (t.lower === "everyday" && /^(this|last|next|all)$/.test(R1) && /^(week|month|year|summer|winter|spring|autumn|fall|term|semester|season|weekend)$/.test(R2) &&
      !/^(an|the|my|your|our|their|his|her|its|this|that|so|very|too|quite|more|most)$/.test(L1)) {
    fix("every day", "As an adverb (each day), write “every day”.");
  }
  // "Did anyone else here those loud bangs?", "Did you here the news?" -> hear
  // ("Were you here the whole time?", "Is anyone else here a nurse?": the place.)
  if (t.lower === "here" && /^(you|i|we|they|he|she|else|anyone|anybody|everyone|someone|somebody|nobody|ya)$/.test(L1) &&
      toks.slice(Math.max(0, i - 3), i - 1).some((x) => /^(did|didn't|do|don't|does|doesn't|can|can't|could|couldn't|will|won't|would|wouldn't)$/.test(x.lower)) &&
      (/^(those|these|the|about|what|anything|something|from|them|him|her|any|all)$/.test(R1) || /^(that|it)$/.test(R1) && (!next2 || isPunct(next2) || /^(too|last|earlier|again|yesterday|on)$/.test(R2)))) {
    fix("hear", "Did you mean “hear” (listen)?");
  }
  // "why the police where on Main Street", "they where all at the party" -> were
  // ("I'll show you where in the house": the place; "people where I live": a clause.)
  // ("ask the police where on the map": "where" after the verb; the subject must open its clause.)
  const clauseOpener = (x) => opener(x ?? null) || /^(why|that|whether|while|until|how|who)$/.test(x?.lower ?? "");
  if (t.lower === "where" && (/^(they|we)$/.test(L1) && opener(toks[i - 2] ?? null) ||
      /^(police|cops|kids|children|people|guys|neighbours|neighbors|firefighters|paramedics|parents|students|players)$/.test(L1) &&
      /^(the|my|our|your|his|her|their|these|those|some|both|all)$/.test(L2) && clauseOpener(toks[i - 3])) &&
      /^(on|at|in|out|outside|inside|here|there|all|so|very|really|just|still|already|not|never|always|too|being|doing|going|coming|trying|parked|called|told|sent|everywhere|back|late|right|wrong|busy|supposed|asked|able|playing|waiting|standing|sitting|talking|looking|shouting|screaming|blocking|knocking)$/.test(R1)) {
    fix("were", "Did you mean “were” (past of “be”)?");
  }
  // "The lightening knocked out power", "struck by lightening" -> lightning ("lightening the load": making lighter)
  if (/^lightenings?$/.test(t.lower) && (/^(strike|strikes|struck|storm|storms|bolt|bolts|rod|rods|fast|knocked|hit|flashed|flash|flashes|bug|bugs|cracked|lit|killed|damaged)$/.test(R1) ||
      L1 === "and" && L2 === "thunder" || L1 === "by" && /^(struck|hit|killed|damaged)$/.test(L2))) {
    fix("lightning", "The flash in a storm is “lightning”; “lightening” means making lighter.");
  }
  // "a site for sore eyes" -> sight
  if (t.lower === "site" && R1 === "for" && R2 === "sore" && /^eyes?$/.test(R3)) fix("sight", "The phrase is “a sight for sore eyes”.");
  // "The under-12s won they're first match" -> their (a verb, then a possessive and its noun)
  if (t.lower === "they're" && /^(won|win|wins|lost|played|play|finished|scored|opened|started|made|sold|bought|did)$/.test(L1) &&
      /^(first|last|next|own|opening|final|second|third|home|away|biggest|best|new)$/.test(R1) && lowerWord(next2) &&
      !/^(in|at|place|time|to|on|and|of|for|by|ever|choice|here|there|again)$/.test(R2)) {
    fix("their", "Did you mean the possessive “their”?");
  }
  // "Our captain lead the team to its first championship" -> led (a win: a past event)
  if (t.lower === "lead" && enSubject(toks, i, frequency)?.num === "sg" && enLedToVictory(toks, i)) fix("led", "The past of “lead” is “led”.");
  // "We need too more players" -> two ("too" never comes before "more" and a plural noun)
  if (t.lower === "too" && R1 === "more" && next2 && enLooksPlural(next2, frequency)) fix("two", "The number is “two”.");
  // "there's always dozens of them" -> there are (an adverb, then a plural)
  if (t.lower === "there's" && /^(always|usually|often|still|now|sometimes|also|just|probably|literally|easily|currently|already|actually|really|normally|typically)$/.test(R1) &&
      /^(many|several|dozens|hundreds|thousands|millions|loads|tons|two|three|four|five|six|seven|eight|nine|ten|numerous|various)$/.test(R2)) {
    fix("there are", "The noun is plural: “there are”.");
  }
  // "the paint will start to peal" -> peel ("the bells peal": ring)
  if (/^(peal|peals|pealed|pealing)$/.test(t.lower) && !inSentence(/^(bells?|thunder|laughter|chimes?|organ|church|tower|ring|rang|rung)$/) &&
      (/^(off|away|back)$/.test(R1) || inSentence(/^(paint|paintwork|wallpaper|varnish|veneer|skin|sticker|stickers|label|labels|potato|potatoes|banana|orange|sunburn|plaster|lacquer|laminate|finish|coat)$/))) {
    fix(t.lower.replace("peal", "peel"), "To come off in strips is “peel”; a “peal” is the sound of bells.");
  }
  // "The breaks on my old Beetle feel spongy" -> brakes (a car's)
  if (/^breaks?$/.test(t.lower) && /^(the|my|your|his|her|their|our|front|rear|new|bad|worn|emergency|hand|disc|drum|parking)$/.test(L1) &&
      inSentence(/^(pads|pad|fluid|pedal|caliper|calipers|rotor|rotors|spongy|squeal|squeals|squealing|squeaking|squeaky|grinding|bled|bleed|bleeding|discs|abs|handbrake|mot|tyres|tires)$/)) {
    fix(t.lower.replace("break", "brake"), "What stops a car is the “brakes”.");
  }
  // "I've been pouring over the wiring diagram" -> poring (reading closely)
  if (/^(pour|pours|poured|pouring)$/.test(t.lower) && R1 === "over" && /^(the|my|his|her|their|our|your|these|those|every|all|old)$/.test(R2) &&
      toks.slice(i + 3, i + 6).some((x) => /^(diagram|diagrams|schematic|schematics|instructions|manual|manuals|forums|forum|reviews|listings|code|logs|receipts|statements|charts|chart|blueprints|text|transcripts|map|evidence|footage|paperwork|contracts|recipes|catalog|catalogue|accounts|figures|spreadsheets|applications|résumés|resumes|cvs|clues|guidebook|guide|letters)$/.test(x.lower))) {
    fix(t.lower.replace("pour", "por"), "To study closely is “pore over”.");
  }
  // "She lay the letter on the table" -> laid ("lay" with an object is "put down": past "laid";
  // "she lay down", "she lay awake the whole night": the past of "lie")
  if (t.lower === "lay" && /^(she|he|it)$/.test(L1) && opener(toks[i - 2] ?? null)) {
    const pron = /^(it|him|her|them|me|us)$/.test(R1) && /^(on|onto|in|into|down|across|beside|against|aside|out|back|under|over|next|gently|carefully)$/.test(R2);
    const det = /^(the|a|an|his|her|my|their|our|its|this|that)$/.test(R1) && lowerWord(next2) &&
      !/^(whole|entire|rest|night|day|morning|evening|afternoon|week|hours|while|moment|minute|second|time|same)$/.test(R2) &&
      [3, 4].some((k) => toks[i + k] && /^(on|onto|in|into|down|across|beside|against|aside|out|back|under|next)$/.test(toks[i + k].lower));
    if (pron || det) fix("laid", "To put something down is “lay”, past “laid”.");
  }
  // "Draco was laying on the bed" -> lying ("the hens are laying", "laying tiles on the floor")
  if (t.lower === "laying" && /^(was|were|is|are|am|been|be|i'm|he's|she's|they're|we're|you're|still|just)$/.test(L1) &&
      (/^(on|in)$/.test(R1) && (/^(bed)$/.test(R2) || /^(the|my|his|her|their|our|a)$/.test(R2) && /^(bed|couch|sofa|floor|ground|grass|beach|sand|back|side|stomach|front|carpet|rug|lawn|mattress|bench|hammock|pavement|sidewalk|road|sun|dark|bath|bathtub)$/.test(R3)) ||
       /^(there|around|awake|still)$/.test(R1) && (!next2 || isPunct(next2) || /^(in|on|for|and|with|all)$/.test(R2)))) {
    fix("lying", "To rest flat is “lie” (“lying”); “lay” needs an object.");
  }
  // "The strange noise peaked her curiosity" -> piqued
  if (/^(peak|peaks|peaked|peaking|peek|peeks|peeked|peeking)$/.test(t.lower) && /^(my|her|his|their|our|your|the|its|everyone's|public)$/.test(R1) && /^(curiosity|interest)$/.test(R2)) {
    fix({ peak: "pique", peaks: "piques", peaked: "piqued", peaking: "piquing", peek: "pique", peeks: "piques", peeked: "piqued", peeking: "piquing" }[t.lower], "To arouse curiosity is “pique” (“piqued my interest”).");
  }
  // "He was barely conscience" -> conscious ("a guilty conscience": the moral sense)
  if (t.lower === "conscience" && /^(barely|fully|hardly|half|semi|still|partly|partially|semiconscious)$/.test(L1) &&
      (!next2 || atEnd || /^(of|when|and|but|after|before|for|at|during|throughout|enough|until|by)$/.test(R1))) {
    fix("conscious", "Awake and aware is “conscious”; “conscience” is the sense of right and wrong.");
  }
  // "Brand new with tags, never been warn" -> worn (clothes)
  if (t.lower === "warn" && enClothesWorn(toks, i)) fix("worn", "Past participle of “wear”: “worn”.");
  // "Beautiful stationary set with matching envelopes" -> stationery (paper, pens; "stationary": not moving)
  if (t.lower === "stationary" && /^(set|sets|shop|shops|store|stores|supplies|cupboard|drawer|kit|bundle|haul|collection|brand|business|items|order|addict|lover|lovers|box)$/.test(R1) &&
      !inSentence(/^(bike|bikes|cycle|cycling|car|vehicle|vehicles|object|objects|front|target|point|points|wave|waves|phase|engine|position|orbit|traffic|exercise|state|distribution|process)$/)) {
    fix("stationery", "Paper, pens and envelopes are “stationery”; “stationary” means not moving.");
  }
  // "jeans, waste measures 28 inches" -> waist ; "an elasticated waste band" -> waist
  if (t.lower === "waste" && (/^(measures|measurement|measurements|measuring|is|size)$/.test(R1) && next2 && /^\d/.test(next2.text) && /^(inches|inch|in|cm|"|”|″)$/.test(R3) ||
      /^(band|coat|cincher|trainer)$/.test(R1) && inSentence(/^(jeans|trousers|pants|skirt|dress|shorts|leggings|elastic|elasticated|fit|size|waistcoat|suit)$/))) {
    fix("waist", "The middle of the body (and of trousers) is the “waist”.");
  }
  // "charger, manual, original box, ect." -> etc.
  if (t.lower === "ect" && t.text === "ect" && (prev?.text === "," || L1 === "and")) {
    if (next?.text === ".") fix("etc.", "The abbreviation is “etc.” (et cetera).", t.start, next.end);
    else fix("etc", "The abbreviation is “etc.” (et cetera).");
  }
}

// The apostrophe form of a contraction typed without it, or null.
// `prevWord` picks the right agreement: "she dont" -> "doesn't".
export function contractionFor(word, prevWord = "") {
  const lower = word.toLowerCase();
  if (lower === "dont" && /^(he|she|it|this|that|everyone|nobody|somebody|someone)$/i.test(prevWord)) return "doesn't";
  return CONTRACTIONS.get(lower) ?? null;
}
