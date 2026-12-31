# Notes de version à coller dans les stores

## 1.6.2 (prochaine version, pas encore publiée)

**Détail des changements** (pour nous) :

- Anglais : « Roof vents exhaust sewer gases out of your home » ne propose plus « you're ». « Your » n'est plus souligné devant « home » (sauf « when your home », « I hope your home »…), ni après une préposition (« a pain in your back », « to your right »). « Let me know when your home » et « so glad your back » restent corrigés. Signalement #89 (Windows 0.8.1).
- « lags », le pluriel de « lag » (jeux vidéo, informatique), n'est plus pris pour une faute (on proposait « l'ag »). Signalement #87 (Firefox 1.6.0).
- « Le seul problème bloquant ma progression que j'ai rencontré » ne propose plus « rencontrée » : le participe peut s'accorder avec le nom placé avant un participe présent (« problème »), pas seulement avec le dernier (« progression »). « La personne que j'ai rencontré » reste corrigé. Signalement #86 (Firefox 1.6.0).
- « le compte Twilio compromit » est maintenant corrigé en « compromis » (« la clé compromit » → « compromise ») quand aucun complément ne suit. « Le scandale compromit sa carrière » n'est pas souligné. Signalement #88 (Firefox 1.6.0).

## 1.6.1

1.6.1 : Firefox, Chrome et Thunderbird (même numéro partout). Signalements #80 à #85, Instagram (ticket GitHub #4). App Windows 0.8.2 avec les mêmes moteurs.

**Français, Firefox et Thunderbird** (« Notes de version » ; Thunderbird : à coller à la main, sans la ligne Instagram ; Chrome : rien à saisir) :

```text
• Instagram : la correction fonctionne maintenant dans les messages privés.
• Moins de fausses alertes, grâce à vos signalements : « nous sommes arrivés l’année dernière », « les allèges de fenêtres », « Elle répond » après une phrase qui contient « la plupart des »…
• Meilleures suggestions : « à tous » pour « àtous », « Noël » pour « joyeux Noel », et une seule correction pour « a » suivi d’un infinitif : « le premier à marquer », mais « Paul a marqué un but ».
Merci pour vos signalements !
```

**English** (Firefox and Thunderbird if an English field is offered):

```text
• Instagram: checking now works in direct messages.
• Fewer false alarms in French, thanks to your reports: « nous sommes arrivés l’année dernière », « les allèges de fenêtres »…
• Better French suggestions: « à tous » for « àtous », « Noël » for « joyeux Noel », and a single fix for « a » followed by an infinitive.
Thank you for your reports!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.6.1 adds no permission and no setting.
- content/main.js: Lexical editors ([data-lexical-editor], the message box of Instagram) are checked even though they carry spellcheck="false", like TinyMCE and CKEditor already are.
- Checking rules: engine/rules.js and engine/grammalecte-worker.js (French).

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.6.1.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.6.1-firefox.zip (or -thunderbird.zip).

To test: type "Paul a marquer un but." in any text field (in Thunderbird: in the body of a new message): only "marquer" is underlined, with "marqué" as the suggestion.
```

**Détail des changements** (pour nous) :

- « nous sommes arrivés l'année dernière » proposait « arrivé » (et « arrivé » proposait « arrivés ») : « nous / vous » sujet n'est plus pris pour un pronom réfléchi (« nous sommes devenus des amis »), et une date après le participe n'est plus prise pour un complément d'objet (« elle s'est mariée l'année dernière »). « Nous nous sommes lavés les mains » reste corrigé, et aussi avec un sujet du type « Marie et moi nous sommes lavés les mains » (→ « lavé ») ; « Ma sœur et moi nous sommes lavé les mains » n’est plus souligné à tort par Grammalecte. Signalement #80 (Firefox 1.6.0).
- « allèges », le nom d'architecture (« au niveau des allèges de fenêtres »), n'est plus pris pour le verbe « alléger » (on proposait « allégés ») ; « il les allèges » reste corrigé en « allège ». Signalement #81 (Firefox 1.6.0).
- Espace oubliée après « à » : « ainsi qu'àtous ceux » propose « à tous » (et plus « atout »), « àla » propose « à la ». « àvoir » et « àprès » donnent toujours « avoir » et « après ». Signalement #83 (Chrome 1.6.0).
- « Noel » est maintenant corrigé en « Noël » aussi au milieu d'une phrase quand le contexte est clair (« joyeux Noel », « le père Noel », « le sapin de Noel ») ; il passait pour un nom propre. Le prénom (« Noel Gallagher », « le frère de Noel ») n'est pas souligné. Signalement #82 (Firefox 1.6.0).
- « Il connaît la plupart des enfants. Elle répond à sa mère » ne propose plus « répondent » : la règle de « la plupart des » s'arrête à la ponctuation et à un autre sujet. « La plupart des enfants répond » reste corrigé. Signalement #84 (Firefox 1.6.0).
- « le 1er a marquer des points » ne propose plus que « à » ; on proposait aussi « marqué » pour le verbe, ce qui donnait « à marqué ». Même chose après « premier », « dernier », « seul », « deuxième »… Plus largement, « a » suivi d'un infinitif ne propose plus jamais les deux corrections à la fois : le participe quand « a » est le verbe d'un sujet (« Paul a marquer un but » → « marqué », « le chat a manger la souris » → « mangé »), « à » quand l'infinitif complète un nom (« une question a poser », « une maison a vendre », « la lettre a envoyer est là »). Signalement #85 (Firefox 1.6.0).
- Instagram (messages) et les autres sites qui utilisent l'éditeur Lexical de Meta : FreeCorrector ne s'y activait pas, car la zone de saisie coupe le correcteur du navigateur (`spellcheck="false"`), ce qu'on prenait pour « pas du texte ». Ticket GitHub #4 (Brave).

## 1.6.0

1.6.0 : Firefox, Chrome et Thunderbird (même numéro partout). Nouveau réglage « Apparence du soulignement » (d'où 1.6 et pas 1.5.7), signalements #75 à #79, TinyMCE 3. App Windows 0.8.0 avec les mêmes moteurs et le même réglage.

**Français, Firefox et Thunderbird** (« Notes de version » ; Thunderbird : à coller à la main, sans la ligne TinyMCE ; Chrome : rien à saisir) :

```text
• Nouveau : choisissez l’apparence du soulignement dans les options : couleurs (dont une palette adaptée au daltonisme), trait continu, ondulé, pointillé ou en tirets, épaisseur.
• Moins de fausses alertes, grâce à vos signalements : « captchas », « avenue » dans une adresse, « regift », un prénom en début de phrase (« Fernanda shared »)…
• Meilleures suggestions : « Même » pour « Meme », « captchas » pour « capthas ».
• Les éditeurs TinyMCE 3, encore présents sur certains sites, sont maintenant vérifiés.
Merci pour vos signalements !
```

**English** (Firefox and Thunderbird if an English field is offered):

```text
• New: choose how mistakes are underlined in the options: colours (including a palette suited to colour blindness), solid, wavy, dotted or dashed line, thickness.
• Fewer false alarms, thanks to your reports: "regift", a first name at the start of a sentence ("Fernanda shared"), "captchas", "avenue" in a French address…
• Better suggestions: "captchas" for "capthas", and "Même" for "Meme" in French.
• TinyMCE 3 editors, still found on some websites, are now checked.
Thank you for your reports!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.6.0 adds no permission.
- New "Underline style" section in the options page (options/options.html, options/options.js): colours, line and width, stored with the other settings in storage.local (underlineColors, underlineCustom, underlineLine, underlineWidth; lib/settings.js, fcUnderlineLook). content/ui.js and content/styles.js apply them through CSS custom properties; in rich fields the wavy line is drawn with CSS gradients (no data: URL, so no page CSP issue). In Thunderbird, the compose window's CSS Custom Highlight stylesheet is regenerated with them.
- content/main.js: TinyMCE 3's editor body (class mceContentBody) is checked even though it carries spellcheck="false", like TinyMCE 4+ (.mce-content-body) since 1.5.1.
- Checking rules: engine/english-rules.js, engine/english.js, engine/informal.js, engine/grammalecte-worker.js.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.6.0.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.6.0-firefox.zip (or -thunderbird.zip).

To test: in the options, under "Underline style", choose "Dotted" and "Thick", then type "Ils peut venir demain." in any text field (in Thunderbird: in the body of a new message): "peut" is underlined with thick dots.
```

**Détail des changements** (pour nous) :

- Nouveau, discret : « Apparence du soulignement » dans les options (section sous le thème, ouverte par défaut et repliable). Couleurs par défaut, adaptées au daltonisme (Okabe-Ito : vermillon, bleu, pourpre) ou personnalisées ; trait continu, ondulé, pointillé ou tirets ; épaisseur fine, normale ou épaisse. Suivi partout : champs simples, champs riches (vague dessinée en dégradés CSS), Google Docs, Thunderbird (surlignages CSS), pastille du compteur, liste de la page Correcteur, et l'app Windows 0.8.0 (son overlay). Rien à choisir à l'installation.
- « to avoid capthas » proposait « capt has » : « captha(s) », « capcha(s) », « catpcha(s) » proposent maintenant « captcha(s) », accepté en minuscules (« captchas » était souligné pour la majuscule). Signalement #75 (app Windows 0.7.2).
- « Fernanda shared » : un prénom inconnu en début de phrase suivi de « shared », « sent », « asked », « added », « posted »… n'est plus souligné (« Fernando »). Signalement #76 (Chrome 1.5.6).
- « Accès portail avenue Leclerc » : « avenue » n'est plus accordé avec le nom d'avant (« avenu ») quand il commence une adresse (avenue, allée, place, rue… suivie d'un nom). Signalement #77 (Firefox 1.5.6).
- « if you regift something » proposait « regret » : « regift » (offrir à quelqu'un un cadeau qu'on a reçu) et ses formes (regifts, regifted, regifting, regifter) ne sont plus soulignés. Signalement #78 (Chrome 1.5.6).
- « Meme sur le brancard » proposait l'ordinal romain « Mᵉ » : « Meme(s) » sans accent est laissé au correcteur d'orthographe (« Même » en premier), et « Mème(s) » (le mot) n'est plus souligné. Signalement #79 (Chrome 1.5.6).
- TinyMCE 3 (2009, encore sur de vieux sites, souvent avec jQuery) : rien n'était corrigé. Son corps d'éditeur s'appelle `.mceContentBody` (`.mce-content-body` depuis TinyMCE 4, seule classe ajoutée en 1.5.1) et il coupe aussi le correcteur du navigateur (`spellcheck="false"`). Ajouté à `PROSE_EDITORS` (content/main.js). Testé dans Edge avec le TinyMCE 3.2.7 + jQuery 1.8.3 d'un ami de l'utilisateur : fautes soulignées, « pome » → « pomme » repris par `getContent()`.

## 1.5.6

1.5.6 : Firefox, Chrome et Thunderbird (même numéro partout). Firefox et Chrome passent de 1.5.3 à 1.5.6 : ils reçoivent aussi les corrections du moteur de la 1.5.5 (#63, #65, #67). App Windows 0.7.2 avec les mêmes moteurs.

**Français, Firefox et Thunderbird** (« Notes de version » ; Thunderbird : à coller à la main ; Chrome : rien à saisir) :

```text
• Moins de fausses alertes, grâce à vos signalements : « andragogie », « les méthodes expositives », « comment le mettre en marche », « sans savoir toute la portée »…
• Mieux détecté : « a » pour « à » (« quelqu’un a qui parler », « qui aident FreeCorrector a s’améliorer »), et « jeux » proposé en premier pour « ejux ».
• Une ligne courte en français au milieu d’un texte en anglais (ou l’inverse) n’est plus vérifiée dans la mauvaise langue (« Outils », « A titre informatif : »).
• Thunderbird : le correcteur intégré de Thunderbird ne souligne plus les mêmes mots en double, et le bouton de la fenêtre de rédaction affiche simplement « FreeCorrector », le nombre de fautes restant sur son badge.
Merci pour vos signalements !
```

**English** (Firefox and Thunderbird if an English field is offered):

```text
• Fewer false alarms in French, thanks to your reports.
• Better detection of "a" written for "à" in French, and better suggestions for two swapped letters ("ejux" → "jeux").
• A short line in French inside an English text (or the other way round) is no longer checked in the wrong language.
• Thunderbird: Thunderbird’s own spell checker no longer underlines the same words a second time, and the compose window’s button simply reads "FreeCorrector", with the number of mistakes on its badge.
Thank you for your reports!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.5.6 adds no permission.
- Checking rules: engine/rules.js, engine/grammalecte-worker.js, engine/confusions.js, engine/informal.js, engine/suggestions.js. engine/host.js: a short paragraph whose language is only guessed from its neighbours (engine/language.js, fcInheritsLanguage) is checked by the other language's engine when that one finds no spelling mistake in it.
- Thunderbird only (since 1.5.3: 1.5.4 and 1.5.5 went to Thunderbird alone): in the compose window, the underlines of an HTML message use the CSS Custom Highlight API and the number of mistakes is on the composeAction badge (content/ui.js, content/rich-field.js, thunderbird/compose.js), compose.onBeforeSend closes our card before sending. New in 1.5.6: the body no longer gets spellcheck="false" (Thunderbird ignores it there and sent it with the message); instead the background calls compose.setActiveDictionaries(tabId, []) once per compose window when our checker attaches, and compose_action has default_label "FreeCorrector". On web pages (Firefox), content scripts behave as in 1.5.3.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.5.6.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.5.6-firefox.zip (or -thunderbird.zip).

To test: type "Ils peut venir demain." in any text field (in Thunderbird: in the body of a new message) and click "peut". In Thunderbird, a misspelt word typed in the message ("fautte") is underlined by FreeCorrector only, not also by Thunderbird's own spell checker.
```

**Détail des changements** (pour nous) :

- « des ejux » proposait « eux » sans même proposer « jeux » : les mots dont les deux premières lettres sont inversées sont maintenant cherchés, et deux lettres voisines inversées coûtent moins cher dans le classement (« pirs » → « pris » avant « pire »). Signalement #68.
- « andragogie » (la pédagogie pour adultes) et « andragogique » ne sont plus des mots inconnus. Signalement #71.
- « les méthodes expositives » proposait « ex positives » : « expositif / expositive » (méthode où l'enseignant expose) n'est plus un mot inconnu. Signalement #72.
- « quelqu'un a qui la refourguer » proposait « l'a refourgué » : c'est « a » qui est souligné, corrigé en « à » (« à qui » + infinitif), même après un pronom ou un mot inconnu. Signalement #70.
- Un paragraphe trop court pour trancher (titre, entrée de menu, « A titre informatif : ») prend la langue de ses voisins : « Outils » dans une page en anglais proposait « Out's », « A titre informatif : » proposait « information ». Quand le moteur y trouve des fautes d'orthographe mais que l'autre langue n'en trouve aucune, le paragraphe (8 mots au plus) est vérifié dans cette langue (« Outils : » garde son espace avant les deux-points, « A » → « À » est proposé). Un mot inconnu des deux langues reste souligné. Signalements #73 et #74 ; test `tests/short-paragraphs.js`.
- Thunderbird : le correcteur intégré de Thunderbird soulignait les mêmes mots que nous (il ignore `spellcheck="false"` dans la fenêtre de rédaction, et cet attribut partait avec le message HTML : `<body spellcheck="false">`). L'attribut n'est plus posé ; à la place, ses dictionnaires sont désactivés une fois par fenêtre (`compose.setActiveDictionaries([])`) quand FreeCorrector s'attache au message. Les mots déjà là à l'ouverture (brouillon rouvert) gardent son soulignement jusqu'à ce qu'on les retouche ; choisir une langue dans la barre d'état le remet. GitHub #3 (Stéphane).
- Thunderbird : le bouton de la fenêtre de rédaction garde le libellé « FreeCorrector » ; « X problèmes détectés : cliquer pour voir » n'est plus que l'infobulle (le nombre est sur le badge). GitHub #3.

## 1.5.5

1.5.5 : Thunderbird seulement. Firefox et Chrome restent en 1.5.3 ; les trois corrections du moteur ci-dessous partiront chez eux avec leur prochaine version.

**Français, Thunderbird** (« Notes de version », à coller à la main) :

```text
• Corrigé : dans un message HTML, Couper (Ctrl+X) et Supprimer ne faisaient rien sur une sélection de plusieurs paragraphes quand FreeCorrector était actif. Merci pour le signalement !
• Le nombre de fautes s'affiche maintenant sur le bouton FreeCorrector de la fenêtre de rédaction ; son menu ouvre la liste des fautes.
• Quelques fausses alertes en moins en français, et une faute de plus détectée (« qui aident FreeCorrector a s'améliorer »).
```

**English** (Thunderbird):

```text
• Fixed: in an HTML message, Cut (Ctrl+X) and Delete did nothing on a selection spanning several paragraphs while FreeCorrector was on. Thanks for the report!
• The number of mistakes is now shown on the FreeCorrector button of the compose window; its menu opens the list of mistakes.
• A few fewer false alarms in French, and one more mistake caught.
```

**Notes aux testeurs** (Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.5.5 adds no permission. In an HTML message, the layer is no longer put in a shadow root of <body>, which kept Thunderbird's editor from cutting or deleting a selection across paragraphs. Nothing of ours stays in the message document now: the underlines use the CSS Custom Highlight API (content/ui.js, content/rich-field.js), the number of mistakes is shown with composeAction.setBadgeText (thunderbird/compose.js), the suggestion card is in the document only while it is open, and compose.onBeforeSend closes it before sending. Plain text messages are unchanged. Also three fixes to the French rules (engine/grammalecte-worker.js, engine/confusions.js).

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.5.5.zip, run "node scripts/build.js thunderbird" (Node.js 18+, no dependencies), output in dist/freecorrector-1.5.5-thunderbird.zip.

To test: write a new HTML message with two paragraphs, the first being "Ils peut venir demain.": "peut" is underlined and the FreeCorrector button of the compose window shows a count; select from the first paragraph into the second and press Ctrl+X or Delete: the text is removed.
```

**Détail des changements** (pour nous) :

- « qui aident FreeCorrector a s'améliorer » : « a » → « à » n'était pas souligné après un nom en CamelCase (« FreeCorrector », « LibreOffice »), masqué comme du code. Signalement #63.
- « comment le mettre en marche » : « mettre » n'est plus souligné en « maître » quand « le » ou « leur » est le pronom devant l'infinitif (« il faut le mettre », « leur mettre la pression »). Signalement #65.
- « sans savoir toute la portée politique » : « portée » n'est plus souligné en « porter » après « savoir » quand c'est un nom qui s'accorde avec son déterminant (« il ne sait pas la durée », « l'entrée ») ; « elle sait la mangée » reste souligné. Signalement #67.
- Thunderbird, message HTML : Couper et Supprimer ne faisaient rien sur une sélection de plusieurs paragraphes (GitHub #3, suite). Le calque n'est plus dans un shadow root du `<body>` : les soulignements passent par l'API CSS Custom Highlight (rien dans le document), le compteur est sur le bouton FreeCorrector de la fenêtre de rédaction (la liste des fautes s'ouvre depuis son popup), et la carte de suggestions n'est dans le document que tant qu'elle est ouverte (fermée avant l'envoi, `compose.onBeforeSend`). Texte brut inchangé. Testé dans Thunderbird 153.9 : une ligne, Maj+Entrée, deux paragraphes, Ctrl+X et Suppr ; rien de FreeCorrector dans le HTML envoyé.

## 1.5.4

1.5.4 : Thunderbird seulement (Firefox et Chrome restent en 1.5.3 : le changement ne s'exécute que dans la fenêtre de rédaction de Thunderbird).

**Français, Thunderbird** (« Notes de version », à coller à la main) :

```text
• Corrigé : dans un message en texte brut, Couper (Ctrl+X ou Édition > Couper) ne faisait plus rien quand FreeCorrector était actif. Merci pour le signalement !
```

**English** (Thunderbird):

```text
• Fixed: in a plain text message, Cut (Ctrl+X or Edit > Cut) did nothing while FreeCorrector was on. Thanks for the report!
```

**Notes aux testeurs** (Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.5.4 adds no permission. One change, in content/ui.js (ensureMounted): in a plain text message (the compose window's <body> has white-space: pre/pre-wrap), the underline layer is no longer put in a shadow root of <body>, which kept Thunderbird's Cut command from working; it goes after <body> instead, outside the text that is sent. HTML messages are unchanged.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.5.4.zip, run "node scripts/build.js thunderbird" (Node.js 18+, no dependencies), output in dist/freecorrector-1.5.4-thunderbird.zip.

To test: set the account to compose in plain text (Account Settings > Composition & Addressing, uncheck "Compose messages in HTML format"), write a new message with "Ils peut venir demain." in its body: "peut" is underlined; select a word and press Ctrl+X: it is cut.
```

**Détail des changements** (pour nous) :

- Thunderbird, message en texte brut : Couper (Ctrl+X, Édition > Couper, menu contextuel) ne faisait plus rien dès que FreeCorrector s'était activé dans la fenêtre, et ça restait après la désactivation. Le calque des soulignements n'est plus mis dans un shadow root du `<body>` en texte brut, mais après le `<body>` (seul le texte du corps est envoyé). Signalé sur GitHub (#3).

## 1.5.3

1.5.3 : corrections suite aux signalements. Firefox, Chrome et Thunderbird.

**Français, Firefox et Thunderbird** (« Notes de version » ; Thunderbird : à coller à la main ; Chrome : rien à saisir) :

```text
• Moins de fausses alertes, grâce à vos signalements : « faire cela » (plus de « celer »), « faut » familier pour « il faut », « je suis plutôt tisane »…
• Mieux détecté : un E majuscule sans accent au milieu de la phrase (« l’Education nationale » → « l’Éducation nationale »).
Merci pour vos signalements !
```

**English** (Firefox and Thunderbird if an English field is offered):

```text
• Fewer false alarms in French, thanks to your reports.
• Better detection of a missing accent on a capital E in French ("l’Education nationale" → "l’Éducation nationale").
Thank you for your reports!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.5.3 adds no permission and changes no interface code: only French rules, in engine/rules.js and engine/grammalecte-worker.js.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.5.3.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.5.3-firefox.zip (or -thunderbird.zip).

To test: type "Ils peut venir demain." in any text field (in Thunderbird: in the body of a new message) and click "peut".
```

**Détail des changements** (pour nous) :

- « Les baguettes de porte faut se les installer soi-même » : le « faut » familier (pour « il faut » ; aussi « fallait », « faudra », « faudrait ») n’est plus accordé avec le nom d’avant (« faillent ») ; « ils faut » reste corrigé en « il faut » ; signalé par un utilisateur.
- « Faire cela en présentiel » : « cela » (le pronom) n’est plus pris pour le verbe « celer » après « faire », « voir », « falloir »… ; signalé par un utilisateur.
- « Moi je suis tisane » (familier : « je suis plutôt tisane ») : un nom après « être » n’est plus corrigé en participe passé quand ce participe n’existe presque pas (« tisané ») ; « je suis fatigue » reste corrigé en « fatigué » ; signalé par un utilisateur.
- « L’Education nationale », « le Ministère de l’Equipement » : un E majuscule sans accent au milieu de la phrase est maintenant souligné (« Éducation ») quand le mot est un nom courant ; avant, il passait pour un nom propre. Les noms de marque (« Pearson Education ») et les prénoms (« Elise ») ne sont pas touchés ; signalé par un utilisateur.

## 1.5.2

1.5.2 : correctifs (Teams web, signalements) et vitesse. Firefox, Chrome et Thunderbird.

**Français, Firefox** (« Notes de version ») :

```text
• Corrigé : FreeCorrector corrige de nouveau dans Microsoft Teams (version web). Merci pour le signalement !
• Plus rapide : la vérification pendant la frappe est nettement plus rapide dans les textes qui contiennent des noms ou des mots rares.
• De nombreuses corrections suite à vos signalements (« çà et là », « je serais ravi de… », « j’imagine bien que… », « prix plancher », « format découverte »…). Merci à vous !
```

**Français, Thunderbird** (« Notes de version », à coller à la main ; Chrome : rien à saisir) : les mêmes sans la première ligne.

**English** (Firefox and Thunderbird if an English field is offered; Thunderbird without the first line):

```text
• Fixed: FreeCorrector checks again in Microsoft Teams (web version). Thanks for the report!
• Faster: checking while you type is much faster in texts with names or rare words.
• Many fixes thanks to your reports, in French and in English ("prefilled" is no longer flagged…). Thank you!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.5.2 adds no permission. content/main.js: CKEditor 5 (.ck-editor__editable) joins TinyMCE and CKEditor 4 among the rich text editors checked even with spellcheck="false" (Microsoft Teams sets it). engine/suggestions.js keeps the dictionary's nearest words per word in memory; engine/english.js runs one more warm-up lint a second after start. The other changes are rules in engine/rules.js, engine/grammalecte-worker.js and engine/english.js.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.5.2.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.5.2-firefox.zip (or -thunderbird.zip).

To test: type "Ils peut venir demain." in any text field (in Thunderbird: in the body of a new message) and click "peut".
```

**Détail des changements** (pour nous) :

- « On trouvera ça et là des notes » : la correction proposée est maintenant « çà et là » (au lieu de « est » pour « et ») ; signalé par un utilisateur.
- « Pour 7 €, tarif plancher (hors promo), … » : « plancher » (prix plancher, taux plancher) n’est plus souligné (« planché ») ; signalé par un utilisateur.
- « Si vous cherchez une praticienne, je serais ravie d’en faire partie » : le conditionnel de politesse (« je serais ravi / heureux de… », « je vous serais reconnaissant de… ») n’est plus corrigé en futur « serai » ; signalé par un utilisateur.
- « J’imagine bien que vous ne vous engagez plus… » : « bien » qui va avec le verbe d’avant (j’imagine bien, je sais bien, on voit bien que…) n’est plus pris pour « bien que » + subjonctif (« engagiez ») ; signalé par un utilisateur.
- « Oui, tout ça et c’est uniquement jusqu’au 30 novembre » : « et » suivi de « c’est » n’est plus corrigé en « est » ; signalé par un utilisateur.
- « -30 % sur toutes nos routines en format découverte » : « découverte » et « surprise » en apposition après une offre (format, offre, coffret, pack, prix découverte ; pack surprise…) ne sont plus corrigés en « découvert » / « surpris » ; signalé par un utilisateur.
- « Si on ajoute une option, il pourrait tout résilier » : un verbe modal au conditionnel après « si » + présent (pourrait, devrait, faudrait, voudrait, aimerait) n’est plus corrigé en futur (« pourra ») ; « si tu viens, on mangerait » reste corrigé ; signalé par un utilisateur.
- Anglais : « prefilled », « prefill », « prerendered » (un mot connu derrière « pre ») ne sont plus soulignés (« pre filled ») ; « presense » reste corrigé en « presence » ; signalé par un utilisateur.
- Microsoft Teams (version web) : FreeCorrector corrige de nouveau dans la zone de message (éditeur CKEditor 5 où Teams coupe le correcteur du navigateur avec spellcheck="false") ; une ligne de `content/main.js` (`.ck-editor__editable` ajouté aux éditeurs de texte). Signalé sur GitHub (#2).
- Plus rapide : les suggestions d'un mot inconnu sont gardées en mémoire (une phrase avec « kougelhopf » revérifiée pendant la frappe : 340 → 55 ms) ; en anglais, le premier mot long inconnu ne coûte plus 2,5 s (amorçage de Harper fait juste après le démarrage).

## 1.5.1

1.5.1 : correctif, Firefox et Chrome seulement (Thunderbird reste en 1.5.0 : sa fenêtre de rédaction n’est pas concernée).

**Français, Firefox** (« Notes de version » ; Chrome : rien à saisir) :

```text
• Corrigé : FreeCorrector corrige de nouveau dans les éditeurs TinyMCE et CKEditor 4 (sites, forums, outils en ligne), qui coupent le correcteur du navigateur par défaut. Merci pour le signalement !
```

**English** (Firefox if an English field is offered):

```text
• Fixed: FreeCorrector checks again in TinyMCE and CKEditor 4 editors (websites, forums, online tools), which turn the browser's spelling checker off by default. Thanks for the report!
```

**Notes aux testeurs** (Firefox, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.5.1 changes one line of content/main.js and adds no permission: rich text fields with spellcheck="false" are still skipped (code editors), except TinyMCE (.mce-content-body) and CKEditor 4 (.cke_editable), which set it by default on prose.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.5.1.zip, run "node scripts/build.js firefox" (Node.js 18+, no dependencies), output in dist/freecorrector-1.5.1-firefox.zip.

To test: open https://www.tiny.cloud/docs/tinymce/latest/basic-example/ (or any page with TinyMCE), type "Ils peut venir demain." in the editor and click "peut".
```

**Détail des changements** (pour nous) :

- TinyMCE (5, 6 et 7, en iframe ou « inline ») et CKEditor 4 posent `spellcheck="false"` sur leur zone d’écriture par défaut (leur propre correcteur est payant) ; FreeCorrector y voyait un champ qui n’est pas de la prose (comme un éditeur de code) et ne corrigeait rien, depuis la 1.0. Ils sont maintenant corrigés quand même ; les autres champs `spellcheck="false"` restent ignorés. Vérifié dans Edge : soulignements, pastille et correction appliquée (TinyMCE garde le texte corrigé) ; CKEditor 5 marchait déjà. Signalé par un utilisateur (« ça ne marche plus sur TinyMCE » : son site a dû passer aux réglages par défaut).

## 1.5.0

1.5.0 : nouveautés visibles (thème, conjugueur anglais, clic droit « Conjuguer », statistiques). Firefox seulement : « Tout corriger » passe à Ctrl+Maj+Espace.

**Français, Firefox** (« Notes de version ») :

```text
• Changé : dans Firefox, « Tout corriger » passe de Ctrl+Maj+F à Ctrl+Maj+Espace, car Firefox utilise désormais Ctrl+Maj+F pour ouvrir ses extensions. Si vous aviez choisi votre propre raccourci, il est conservé.
• Nouveau : un réglage « Thème » (Automatique, Clair, Sombre) pour la bulle et les pages de FreeCorrector.
• Nouveau : le conjugueur conjugue aussi les verbes anglais (go, went, gone).
• Nouveau : clic droit sur un mot sélectionné → « Conjuguer », même sur une forme conjuguée (« résolvons » → résoudre, « went » → go).
• Nouveau : des statistiques du texte dans la page Correcteur : temps de lecture, phrases trop longues, mots les plus répétés.
• Nouveau : « Vos statistiques » dans les options, le nombre de fautes corrigées (compté sur votre ordinateur, rien n’est envoyé).
• Meilleures corrections en français et en anglais, et de nombreuses corrections suite à vos signalements. Merci à vous !
```

**Français, Thunderbird** (« Notes de version », à coller à la main ; Chrome : rien à saisir) : les mêmes sans la première ligne.

**English** (Firefox and Thunderbird if an English field is offered; Thunderbird without the first line):

```text
• Changed: in Firefox, "Fix all" moves from Ctrl+Shift+F to Ctrl+Shift+Space, because Firefox now uses Ctrl+Shift+F to open its add-ons. A shortcut you chose yourself is kept.
• New: a "Theme" setting (Automatic, Light, Dark) for the bubble and FreeCorrector's pages.
• New: the conjugator now conjugates English verbs too (go, went, gone).
• New: right-click a selected word → "Conjugate", even an inflected form ("went" → go).
• New: text statistics on the Proofreader page: reading time, overlong sentences, most repeated words.
• New: "Your statistics" in the options, the number of mistakes fixed (counted on your computer, nothing is sent).
• Better corrections in English and French, and many fixes thanks to your reports. Thank you!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.5.0 adds no permission. New: English verbs in the conjugator page (conjugator/en-conj.js, our code, and en-verbs.js, a data file made by scripts/en-verbs.js from Harper's dictionary); a third right-click entry, "Conjugate …", that opens the conjugator page on the selection (tabs.create); text statistics computed in the editor page; a theme setting; the number of fixes, kept in storage.local, shown in the options. In Firefox the suggested shortcut of "fix-all" is Ctrl+Shift+Space (scripts/build.js), as Firefox 159 uses Ctrl+Shift+F.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.5.0.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.5.0-firefox.zip (or -thunderbird.zip).

To test: type "Ils peut venir demain." in any text field (in Thunderbird: in the body of a new message) and click "peut". Select "went" in a page and right-click → "Conjugate “went”" opens the conjugator on "go".
```

**Détail des changements** (pour nous) :

- Nouveau : un réglage « Thème » (Automatique, Clair, Sombre) pour la bulle et les pages de FreeCorrector. En automatique, comme avant, il suit le thème du navigateur ; « Sombre » le force même quand le navigateur est en clair. Demandé par l’auteur (Windows en mode sombre, applications en mode clair).
- « « La Suède stupéfaite » Peux tu m’en dire plus ? » : le trait d’union manquant est signalé même après un titre entre guillemets français (il ne l’était qu’avec des guillemets droits), et la suggestion n’est plus en majuscules (« PEUX-TU ») après une citation ; repéré par la tâche des signalements (#34).
- « infractionniste », « infractionnistes » (conducteur qui commet des infractions, vocabulaire de la sécurité routière) ne sont plus soulignés ; signalé par un utilisateur (#35).
- Mode exigeant : dans « une alternative à "Language Tool" », le guillemet fermant n’était pas souligné quand les guillemets entourent de l’anglais, et corriger l’ouvrant donnait « « Language Tool" » ; les deux sont maintenant signalés, et « » est proposé en premier pour les deux guillemets d’une paire (il proposait parfois « puis ”) ; signalé dans un avis Firefox.
- Changé, Firefox seulement : « Tout corriger » passe de Ctrl+Maj+F à **Ctrl+Maj+Espace**, car Firefox 159 a pris Ctrl+Maj+F pour ouvrir le gestionnaire d’extensions (L est pris par les gestionnaires de mots de passe, Y, U et L par Edge). Chrome, Edge, Opera, Brave et Thunderbird gardent Ctrl+Maj+F ; Mac inchangé. La page d’accueil affiche désormais le vrai raccourci. À dire dans les notes Firefox. À la publication : freecorrector.php (« Ctrl+Maj+F » → ajouter « Ctrl+Maj+Espace dans Firefox », en français et en anglais).
- Anglais : « I look forward to not having to… » ne souligne plus « not » (il proposait « notting ») ; de même « look forward to never seeing », « to summer », « to more updates ». « look forward to receive » → receiving reste signalé ; signalé par un utilisateur (#38).
- « steelbook », « steelbooks » (boîtiers métal de DVD et Blu-ray) ne sont plus soulignés ; signalé par un utilisateur (#36).
- « bugné », « bugnée »… (verbe « bugner », cabosser, en Suisse romande, en Savoie et dans la région lyonnaise) ne sont plus soulignés ; signalé par un utilisateur (#37).
- « Ces craintes sont à plusieurs égards tout à fait infondées » : « infondées » n’est plus souligné (il était accordé avec « égards ») ; de même après « à certains égards », « à bien des égards » ; signalé par un utilisateur (#45).
- « Les années passées, différents projets se sont esquissés » : « esquissés » n’est plus corrigé en « esquissées » (le sujet est « projets », après la virgule, pas « années ») ; « Les fleurs, cette année, sont arrivés » → arrivées reste signalé ; signalé par un utilisateur (#44).
- « la garantie constructeur », « la relation client », « les pièces constructeur » : le nom en apposition n’est plus corrigé en « constructrice », « cliente » ; signalé par un utilisateur (#41).
- Suggestions : un mot long où deux lettres d’affilée manquent propose le bon mot en premier (« Certaiment » → Certainement, et non « Vertement ») ; signalé par un utilisateur (#42).
- Suggestions : un mot sans accents qu’il faut aussi accorder propose la forme accentuée et accordée en premier (« elles sont plus chere » → chères, et non « cherré ») ; signalé par un utilisateur (#43).
- Anglais : « colour, where all references come back… » ne souligne plus « where » (il proposait « we're ») quand un nom suit « all » ; « Hurry up, where all late! » → we're reste signalé ; signalé par un utilisateur (#40).
- Anglais : « themes and intended meaning », « the planned opening » ne soulignent plus le nom en -ing (il proposait « to mean », « to open ») ; « We decided going » → to go reste signalé ; signalé par un utilisateur (#39).
- Nouveau : le conjugueur conjugue aussi les verbes anglais (go, went, gone), à côté des verbes français.
- Nouveau : clic droit sur un mot sélectionné → « Conjuguer « … » » ouvre le conjugueur sur ce verbe, même conjugué et dans l’une ou l’autre langue (« went » → go, « résolvons » → résoudre, « je suis allé » → aller, « s’asseoir » en forme pronominale).
- Nouveau : statistiques du texte dans la page Correcteur (section repliable sous le texte) : temps de lecture, nombre de phrases et longueur moyenne, phrases de plus de 30 mots et mots les plus répétés, un clic les montre dans le texte. Aussi sur le correcteur en ligne (bloc déjà ajouté, caché, dans freecorrector-corrector.php ; visible après deploy-web).
- Nouveau : section « Vos statistiques » dans les options : le nombre de fautes corrigées avec FreeCorrector (compté sur l’ordinateur, rien n’est envoyé).
- Douzième tour à l’aveugle (2026-11-14, commentaires Facebook, fils Twitter, annonces immobilières, messages médicaux, discours, condoléances, applis de rencontre, service client, forums jardinage/bricolage/voitures anciennes, fanfictions) :
  - Français : 79 % → 99 % de bonnes corrections en premier sur le nouveau corpus. Accord du participe des verbes pronominaux avec le sujet (« ils se sont plaint » → plaints, « l’équipe s’est battu » → battue), « Toutes nos pensées t’accompagne », « quatre-vingts mille » → quatre-vingt, « deux voir trois ans » → voire, « réouvert » → rouvert, « Bonne fêtes », « ce que vous chercher » → cherchez… Fausses alertes en moins : « C’est avec tristesse que nous avons appris le décès », « Nous sommes désolés pour le retard de votre commande », « développeur full stack », « le dossier dist ».
  - Anglais : 68 % → 99 % sur le nouveau corpus. « was laying on the bed » → lying, « She lay the letter » → laid, « peaked her curiosity » → piqued, « the police where on » → were, « Nothing seemed to phase him » → faze, « my skills compliment » → complement, « the Miller's house » → Millers', « a honour » → an… Fausses alertes en moins : « snuck », « cul-de-sac », « every one of », « it's every bit as good », « the team are » (anglais britannique), « an honour ».
  - Aucun autre corpus en recul ; Wikipédia fr 455 → 453 alertes, en 75 → 75.

## 1.4.0

1.4.0 et non 1.3.1 : deux nouveautés visibles, Google Docs et le conjugueur. Nouveau nom dans les stores : « FreeCorrector – Correcteur orthographique gratuit » / « FreeCorrector – French & English Grammar Checker » (mêmes modules, mêmes identifiants).

**Français** (Firefox : « Notes de version » ; Thunderbird : « Notes de version », sans la ligne Google Docs ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Nouveau : FreeCorrector corrige aussi dans Google Docs : fautes soulignées dans le document, correction en un clic, « Tout corriger » (Ctrl+Maj+F), et Ctrl+Z pour annuler.
• Nouveau : un conjugueur. Tous les temps de n’importe quel verbe français, avec négation, forme pronominale, temps composés, question et féminin. On l’ouvre depuis le menu de l’icône (« Conjuguer un verbe ») ou depuis la bulle d’une faute de conjugaison (« Voir la conjugaison de… »).
• Beaucoup moins de fausses alertes dans les textes soignés, en français comme en anglais, et la bonne correction proposée plus souvent en premier.
• « parait », « boite », « entrainer » (orthographe rectifiée de 1990, correcte) ne sont plus soulignés, sauf en mode exigeant.
• De nombreuses corrections suite à vos signalements : « la 1ere » → 1ʳᵉ, « Peux tu » → Peux-tu, « hier soir avec ses ami » → amis… Merci à vous !
```

**English** (Opera "Changelog", Firefox and Thunderbird if an English field is offered):

```text
• New: FreeCorrector now checks Google Docs too: mistakes underlined in the document, one-click fixes, "Fix all" (Ctrl+Shift+F), and Ctrl+Z to undo.
• New: a French verb conjugator: every tense of any French verb, with negative, pronominal, compound tenses, questions and feminine forms. Open it from the toolbar menu ("Conjugate a verb") or from the bubble of a conjugation mistake.
• Far fewer false alarms on carefully written text, in English and in French, and the right fix shown first more often.
• Many fixes thanks to your reports. Thank you!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.4.0 adds two things, with no new permission. Google Docs: content/docs-annotate.js is a one-line script in the page's world (world "MAIN", document_start, https://docs.google.com/document/* only) that sets window._docs_annotate_canvas_by_ext, so that Docs adds its invisible, accessible copy of the text; content/docs-field.js (isolated world, like the other content scripts) reads it, draws the underlines and applies fixes as simulated clicks and key events. A conjugator page (src/conjugator/) that runs Grammalecte's unmodified conj.js in a Web Worker of its own. The extension's name and summary now say what it does.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.4.0.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.4.0-firefox.zip (or -thunderbird.zip).

To test: type "Ils peut venir demain." in any text field (in Thunderbird: in the body of a new message). Click "peut": the bubble offers "peuvent" and "Voir la conjugaison de « pouvoir »", which opens the conjugator. The same works in any Google Docs document you can edit.
```

**Détail des changements** (pour nous) :

- Nouveau : FreeCorrector corrige aussi dans Google Docs (Chrome, Edge, Brave, Firefox) : fautes soulignées dans le document, suggestions au clic, liste des fautes et « Tout corriger » (Ctrl+Maj+F). Docs dessine son texte dans un canvas : l’extension le lit dans la copie invisible que Docs ajoute pour les correcteurs, et tape les corrections comme au clavier (Ctrl+Z les annule).
- Nouveau : un conjugueur. Tous les temps de n’importe quel verbe français, avec négation, forme pronominale, temps composés, question et féminin. On l’ouvre depuis le menu (« Conjuguer un verbe »), l’onglet de la page Correcteur, ou le lien « Voir la conjugaison de… » dans la bulle d’une faute de conjugaison.
- « hier soir avec ses ami », « dimanche avec ses ami » : l’accord est de nouveau souligné (un de nos filtres prenait « ses » pour un nom) ; et « Je vois ses amis » n’est plus pris pour « ces ».
- Firefox et Thunderbird : le bouton « Page de test », réservé au développement, n’apparaît plus dans la fenêtre de l’icône.
- Thunderbird : le lien « Voir la conjugaison » réutilise la fenêtre du conjugueur déjà ouverte au lieu d’en ouvrir une nouvelle à chaque fois.
- « la 1ere », « mes 1eres », « la 2eme » : le nombre ordinal est souligné en entier et corrigé en « 1ʳᵉ », « 1ʳᵉˢ », « 2ᵉ » (au lieu de proposer « erre » pour « ere ») ; signalé par un utilisateur.
- « … » Peux tu m’en dire plus ? », « ou puis je l’acheter ? » : au milieu d’une phrase, l’inversion sans trait d’union est soulignée (→ « Peux-tu », « puis-je ») au lieu de conjuguer l’infinitif (« dis », « achète ») ; signalé deux fois.
- Mode exigeant : un mot répété dans une citation entre guillemets n’est plus signalé, et l’alerte de répétition ne propose plus de mot sans rapport (« produit » → « produis ») ; signalé par un utilisateur.
- « (alcool, vitesse, contrôle technique, ...) » : la virgule avant les points de suspension n’est plus signalée qu’en mode exigeant, avec la bonne correction ; signalé par un utilisateur.
- « parait », « entrainer », « boite » (orthographe rectifiée de 1990, correcte) : la suggestion de l’orthographe traditionnelle (« paraît »…) n’apparaît plus qu’en mode exigeant ; décision de l’auteur.
- Français : beaucoup moins de fausses alertes dans les textes soignés (803 → 455 sur notre corpus Wikipédia) : expressions et titres en anglais (« deep learning », « Hall of Fame »), bibliographies (« J.-P. Amat », « (dir.) », « éd. », « et al. »), noms entre parenthèses, noms d’organisations (« la FA Cup »), titres d’œuvres à majuscule, nationalités partagées (« les fédérations anglaise et française »).
- Meilleures suggestions : la bonne correction sort plus souvent en premier : mots écrits comme ils se prononcent (« magnifik » → magnifique, « otel » → hôtel, « resonnable » → raisonnable), noms de pays en minuscule (« en espagne » → Espagne), participe accordé avec son sujet (« la literie mériterait d’être changer » → changée), forme demandée par la règle (« Les pneus que tu m’as conseillés tient » → tiennent), impératif (« Rappele toi » → Rappelle) ; en anglais « studys » → studies, « delayd » → delayed.
- Anglais : beaucoup moins de fausses alertes sur les textes rédigés (216 → 75 sur notre corpus Wikipédia : initiales, sigles, « von Neumann », citations en langue étrangère, mots savants, variantes britanniques), et plus de fautes courantes détectées : « I’m not agree », « three year », « one of my colleague is », « I am interesting in », « send me you’re address », « a very good news », faux amis (« assisted to a conference », « can you precise »).

## 1.3.0

1.3.0 et non 1.2.10 : l’icône grise est une nouveauté visible.

**Français** (Firefox : « Notes de version » ; Thunderbird : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Nouveau : l’icône de FreeCorrector devient grise sur une page où la correction est coupée (site désactivé, correction coupée partout ou raccourci Ctrl+Maj+1). Une idée d’un utilisateur.
• Encore plus léger : le moteur français et le moteur anglais libèrent chacun leur mémoire dès qu’ils ne servent plus, même si l’autre continue de travailler.
• De nombreuses corrections suite à vos signalements : « vas-y fais rouler », « une idée à la con », « Il faudrait que vous nous confirmer », « le reste des photos que j’ai pris », « etre » → être, « un excel » → Excel, « lé gens » → les ; en anglais « I think it's time », « profils » → profiles… Merci à vous !
```

**English** (Opera "Changelog", Firefox and Thunderbird if an English field is offered):

```text
• New: the FreeCorrector icon turns grey on a page where checking is off (site turned off, checking turned off everywhere, or the Ctrl+Shift+1 shortcut). An idea from a user.
• Even lighter: the French and English engines each give their memory back as soon as they are not needed, even while the other one keeps working.
• Many fixes thanks to your reports, in French and in English ("I think it's time" is no longer flagged, "profils" suggests "profiles", "excel" suggests "Excel"…). Thank you!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.3.0 turns the toolbar icon grey, per tab, when checking is off on the page (src/lib/action-icon.js: the top frame's content script reports its state, the background calls action.setIcon with the tab id; grey icons in src/icons/icon-off*). src/engine/host.js now also stops each engine's Web Worker on its own after 3 minutes without use. Otherwise checking rules (src/engine/). No new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.3.0.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.3.0-firefox.zip (or -thunderbird.zip).

To test: type "je suis aller au marché" or "The ending was to sad." in any text field (in Thunderbird: in the body of a new message). Then press Ctrl+Shift+1: the toolbar icon turns grey and the underlines go away.
```

**Détail des changements** (pour nous) :

- L’icône de FreeCorrector devient grise sur une page où la correction est coupée (site désactivé, correction coupée partout ou raccourci Ctrl+Maj+1) ; idée d’un utilisateur.
- Chaque moteur (français, anglais) s’arrête après 3 minutes sans servir, même si l’autre travaille encore : un paragraphe anglais ne garde plus Harper (~200 Mo) chargé toute la journée.
- « le reste des photos que j’ai pris », « le genre de filles que j’ai vu », « une part de la tarte que j’ai fait » : l’accord du participe avec « que » est de nouveau souligné (suite du signalement #22).

- « mais vas-y fais rouler » : l’impératif après « vas-y », « allez-y », « viens »… n’est plus souligné (« fait ») ; signalé par un utilisateur.
- « une idée à la con », « à la papa » : le « la » de ces locutions n’est plus souligné (« le ») ; signalé par un utilisateur.
- « un ordre du jour pour la réunion de demain que j’ai rédigé » : le participe n’est plus accordé d’office avec le dernier nom (« rédigée ») quand un nom plus haut s’accorde déjà avec lui ; signalé par un utilisateur.
- « Il faudrait que vous nous confirmer » : l’infinitif après « il faut que vous » est souligné (→ « confirmiez ») ; signalé par un utilisateur.
- Anglais : « profils » propose « profiles » avant « profits » (orthographe française de « -ile ») ; signalé par un utilisateur.
- Anglais : « I think it's time », « Now it's time for lunch », « Maybe it's fate » : « it's » n’est plus souligné (→ « its ») ; signalé par un utilisateur.
- « etre » propose « être » en premier, même quand une autre faute suit (« pour etre accepter ») ; signalé par un utilisateur.
- Les logiciels écrits en minuscules (« un excel », « le powerpoint », « youtube », « iphone »…) proposent leur nom (« Excel », « PowerPoint »…) au lieu de mots sans rapport ; signalé par un utilisateur.
- « Coucou lé gens », « mé amis », « cé gens » : le déterminant écrit comme il se prononce est souligné (→ « les », « mes », « ces ») ; signalé par un utilisateur.

## 1.2.9

**Français** (Firefox : « Notes de version » ; Thunderbird : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Plus léger : après 3 minutes sans écrire, FreeCorrector libère sa mémoire (environ 45 Mo au repos au lieu de 300) et ne charge plus que le moteur de la langue de la page.
• Bien plus de fautes trouvées dans les textes soignés (devoirs, lettres de motivation, courriers, critiques, recettes) : « ma permis », « il serait dont », « ils ont demandés que », « laisser mijotez »…, et en anglais (« to sad », « was build », « assist to the meeting »…).
• La pastille ne cache plus le texte et ne se pose plus sur le bouton des barres de recherche ; les zones qui défilent (ChatGPT) et les messages privés de X sont mieux gérés.
• Nouveau raccourci Ctrl+Maj+1 : activer ou couper FreeCorrector sur la page ouverte.
• De nombreuses corrections suite à vos signalements, merci à vous !
```

**English** (Opera "Changelog", Firefox and Thunderbird if an English field is offered):

```text
• Lighter: after 3 minutes without typing, FreeCorrector frees its memory (about 45 MB at rest instead of 300) and only loads the engine for the page's language.
• Many more mistakes found in careful writing (essays, cover letters, letters, reviews, recipes) in English ("to sad", "was build", "assist to the meeting"…) and in French.
• The badge no longer covers the text or a search bar's button; scrolling boxes (ChatGPT) and X direct messages work better.
• New shortcut Ctrl+Shift+1: turn FreeCorrector on or off for the open page.
• Many fixes thanks to your reports. Thank you!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.2.9 stops the checking Web Workers after 3 minutes without a check to give their memory back (src/engine/host.js), adds a "toggle-page" keyboard command (Ctrl+Shift+1, manifest "commands"), and otherwise changes checking rules (src/engine/) and the content script's badge placement; no new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.9.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.2.9-firefox.zip (or -thunderbird.zip).

To test: type "je suis aller au marché" or "The ending was to sad." in any text field (in Thunderbird: in the body of a new message).
```

**Détail des changements** (pour nous) :

- « ça n’a pas fonctionné » : le « a » après « n’ » n’est plus souligné (« à ») ; signalé par un utilisateur.
- « les notes individuels » : seul « individuels » est souligné (→ « individuelles »), plus « notes » → « notés » ; signalé par un utilisateur.
- Impératif sans « s » (« Ne vend pas ta voiture ») : « vends » est proposé, plus « vendent » en premier ; vu grâce à un signalement.
- « on comprend pour ça n’a pas marché » → « pourquoi » (question indirecte après comprendre, savoir, se demander…) ; signalé par un utilisateur.
- La pastille ne cache plus le texte : quand on écrit jusqu’au bord (X, petits champs), elle se pousse à droite du champ, sur son coin ou en dessous, là où la page n’a rien à cliquer ; signalé par un utilisateur.
- Zones de saisie qui défilent (ChatGPT…) : les soulignements des lignes cachées ne débordent plus hors de la zone, la pastille reste dans la partie visible, et une zone défilée n’est plus prise pour cachée ; signalé par un utilisateur.
- Champs qui ne deviennent modifiables qu’après avoir reçu le focus (messages privés de X) : la vérification démarre dès la première frappe ; signalé par un utilisateur.
- Nouveau raccourci Ctrl+Maj+1 : active ou coupe la vérification sur la page ouverte, jusqu’à ce qu’on la quitte, même sur un site exclu (affiché dans les options, modifiable dans le navigateur) ; demandé par un utilisateur.
- Barres de recherche (leboncoin…) : la pastille ne se pose plus sur le bouton du site, elle se place juste avant ; les barres de recherche sont mieux reconnues et n’y demandent plus de majuscule (« ford capri ») ; signalé par un utilisateur.
- « coeur », « soeur », « oeuf » : « œ » est proposé en suggestion de style (bleu), « oe » reste accepté ; en mode exigeant, la ligature est la seule suggestion (plus « sueur » pour « soeur ») ; signalé par un utilisateur.
- « Combien t’en veux ? », « T’en peux plus ? » (« t’ » familier pour « tu ») ne proposent plus « veut », « peut » ; « Pierre t’en veux » reste souligné ; signalé par un utilisateur.
- « spotter », « spotté », « spottées » (repérer, dans les jeux ou la photo d’avions) ne sont plus soulignés ; signalé par un utilisateur.
- « J’ai deux extensions d’activées », « il y en a trois de cassés » (tournure familière) ne proposent plus l’infinitif (« d’activer ») ; « elle vient de terminée » reste souligné ; signalé par un utilisateur.
- Anglais : un prénom seul sur sa ligne à côté d’un @pseudo (« Yann @Helpdesk ») n’est plus souligné comme une faute ; signalé par un utilisateur.
- Dixième ronde à l’aveugle (devoirs, lettres de motivation, comptes rendus, courriers administratifs, critiques, recettes, cartes de vœux, questions à un chatbot) : français 80 → 96 % de fautes trouvées (« ma permis » → « m’a permis », « il serait dont » → « donc », « ont demandés que », « laisser mijotez », « un moule à manqué », « les entraînements son », « plus meilleurs »…), anglais 73 → 99 % (« there need », « looses its », « to sad », « along with … travel », « was build », « healing good », « assist to the meeting », « remember me to »…) ; moins de fausses alertes sur les noms de fichiers (rapport_v2.docx), les formules de tableur, les numéros de dossier et « un thé à la menthe délicieux ».
- Mémoire : après 3 minutes sans vérification, les moteurs s’arrêtent et rendent leur mémoire (dans Edge, l’extension passe d’environ 290 Mo à 45 Mo au repos) ; ils redémarrent au clic suivant dans un champ. En mode automatique, seul le moteur de la langue de la page est préchargé (environ 140 Mo au lieu de 350 pour un texte en français) ; signalé par un utilisateur.

## 1.2.8

**Français** (Firefox : « Notes de version » ; Thunderbird : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Nouveau : FreeCorrector n’a rien souligné alors qu’il y avait une faute ? Sélectionnez la phrase, clic droit, « Signaler une faute non détectée ».
• Bien mieux adapté aux messages du quotidien (SMS, Discord, forums, annonces, avis) : beaucoup moins de fausses alertes sur le langage familier (rdv, y’a, stream…) et plus de fautes trouvées.
• L’orthographe traditionnelle est proposée en suggestion de style pour les formes rectifiées de 1990 (« parait » → « paraît », « boite » → « boîte ») ; désactivable d’un clic.
• Anglais : bien plus de fautes typiques des francophones trouvées (« he can goes », « I did a mistake », « too much bugs »…), et les noms écrits sans majuscule (« greek » → « Greek »).
• Plusieurs corrections suite à vos signalements, merci à vous !
```

**English** (Opera "Changelog", Firefox and Thunderbird if an English field is offered):

```text
• New: FreeCorrector underlined nothing, yet there was a mistake? Select the sentence, right-click, "Report a missed mistake".
• Much better with everyday messages (texts, Discord, forums, ads, reviews): far fewer false alarms on informal language and more mistakes found.
• French: the traditional spelling is offered as a style hint for the 1990 reformed forms ("parait" → "paraît"); one click turns it off.
• English: many more mistakes typical of non-native writers found ("he can goes", "I did a mistake", "too much bugs"…), and names typed in lowercase ("greek" → "Greek").
• Several fixes thanks to your reports. Thank you!
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.2.8 adds a second right-click entry on selected text, "Report a missed mistake" (lib/menus.js): it opens the same report page of the author's website as the bubble's "Report" button, with the selection in the URL fragment (sent only if the user clicks Send there; see NOTE_FOR_REVIEWERS.md). The rest is checking rules (src/engine/); no new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.8.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.2.8-firefox.zip (or -thunderbird.zip).

To test: type "je suis aller au marché" or "He can goes to the meeting." in any text field (in Thunderbird: in the body of a new message). Select some text and right-click to see both entries.
```

**Détail des changements** (pour nous) :

- « en soit » → « en soi » (premier signalement reçu par le bouton « Signaler ») ; « ou en soit victime » n’est plus souligné.
- Anglais : un nom écrit sans majuscule (« greek », « paris », « tokyo ») propose la majuscule (« Greek ») au lieu d’un autre mot (« geek ») ; signalé par un utilisateur.
- Anglais : un passé avec un -s en trop (« it tooks », « they wents ») propose « took », « went » au lieu d’un autre mot (« tools ») ; signalé par un utilisateur.
- Un impératif sans accent suivi de « toi », « moi »… (« achete toi ») propose « achète » au lieu de « acheté » ; signalé par un utilisateur. En début de phrase, « Leve » propose « Lève » et plus « L’Eve ».
- Messages familiers (SMS, Discord, forums, annonces, avis) : beaucoup moins de fausses alertes (rdv, ptn, stream, game, y’a…, et plus de point final réclamé dans un message de deux phrases) et plus de fautes trouvées (« je suis grave fatiguer », « il est ou ? », « ma posé », « c’est fait vacciner »…).
- Nouveau : clic droit sur une sélection → « Signaler une faute non détectée », quand FreeCorrector n’a rien souligné alors qu’il y avait une faute.
- Orthographe traditionnelle proposée en bleu pour les formes rectifiées de 1990 (« parait » → « paraît », « boite » → « boîte », « connait », « maitre »…) : les deux sont correctes, la suggestion se désactive d’un clic ; demandé par un utilisateur.
- « faire quoique ce soit » propose « quoi que ce soit » au lieu de « soir » et « se » ; « quoique ce soit difficile » n’est plus souligné ; signalé par un utilisateur.
- « rebadgé », « rebadgée » (voiture vendue sous une autre marque) ne sont plus soulignés ; signalé par un utilisateur.
- Anglais écrit par des non-natifs : « he can goes », « does anyone knows », « I did a mistake », « too much bugs », « its still crashing », « can’t loose »…

## 1.2.7

**Français** (Firefox : « Notes de version » ; Thunderbird : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Nouveau : un bouton « Signaler » dans la bulle, pour nous dire quand une correction est fausse. Vous voyez et pouvez modifier ce qui est envoyé, rien ne part sans votre clic.
• Une page d’accueil à l’installation, avec un champ pour essayer et les réglages utiles (désactiver sur un site, dictionnaire, raccourci).
• Beaucoup plus de fautes trouvées en français et en anglais, et moins de fausses alertes : le point final n’est plus réclamé dans les messages de chat, les titres et les listes.
• La version de l’extension est affichée en bas des options ; boutons plus lisibles en mode sombre.
```

**English** (Opera "Changelog", Firefox and Thunderbird if an English field is offered):

```text
• New: a "Report" button in the bubble, to tell us when a correction is wrong. You see and can edit what is sent; nothing leaves without your click.
• A welcome page at install, with a field to try it and the useful settings (turn off on a site, dictionary, shortcut).
• Many more mistakes found in English and French, and fewer false alarms: no final period asked for in chat messages, titles and lists.
• The extension's version is shown at the bottom of the options; easier-to-read buttons in dark mode.
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.2.7 adds a welcome page opened once at install (welcome/, lib/welcome.js), a "Report" button in the bubble that opens the author's website with the data in the URL fragment (sent only if the user clicks Send there; see NOTE_FOR_REVIEWERS.md), a review link in the popup after 100 fixes, and checking rules (src/engine/); no new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.7.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.2.7-firefox.zip (or -thunderbird.zip).

To test: type "je suis aller au marché" or "Your going to love it, it's lid is great." in any text field (in Thunderbird: in the body of a new message).
```

## 1.2.6

Sur Thunderbird, la 1.2.5 publiée contient déjà le module Thunderbird (construit au commit
`83082b6`) : la 1.2.6 y est une simple mise à jour (« Upload New Version »).

**Français** (Firefox : « Notes de version » ; Thunderbird : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• FreeCorrector existe aussi pour Thunderbird : vos e-mails sont corrigés pendant que vous les écrivez.
• Dans la réponse à un e-mail (Gmail, Thunderbird), le message cité et la signature ne sont plus corrigés : seul votre texte l’est.
• Plus de pastille dans les formulaires de connexion : identifiant, e-mail, mot de passe et codes ne sont jamais corrigés.
• « Désactiver sur ce site » s’applique aussi aux cadres intégrés venus d’un autre site (fenêtres de connexion, widgets).
• Les textes anglais courts sont mieux reconnus (« Bodies list incoherent display » n’est plus corrigé comme du français).
• Moins de fausses alertes : « email » est accepté, plus de majuscule demandée après un nom comme « FreeCorrector » en début de phrase, « Les documents que tu m’as envoyés sont parfaits » ne propose plus « son ».
```

**English** (Opera "Changelog", Firefox and Thunderbird if an English field is offered):

```text
• FreeCorrector is also available for Thunderbird: your emails are checked as you write them.
• When you reply to an email (Gmail, Thunderbird), the quoted message and the signature are no longer checked: only your own text is.
• No more badge on sign-in forms: user names, email addresses, passwords and codes are never checked.
• "Turn off on this site" now also covers embedded frames from other sites (sign-in boxes, widgets).
• Short English texts are recognized better ("Bodies list incoherent display" is no longer checked as French).
• Fewer false alarms: no capital letter asked for after a name like "JavaScript" at the start of a sentence, and in French.
```

**Notes aux testeurs** (Firefox et Thunderbird, en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.2.6 changes the in-page UI (src/content/: the quoted message of a reply and sign-in fields are not checked; the per-site switch asks the background for the tab's host name with a { type: "siteHost" } message) and some checking rules and the language detection (src/engine/; language.js reads the bundled data/*-freq.txt lists); no new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.6.zip, run "node scripts/build.js firefox" (or "thunderbird"; Node.js 18+, no dependencies), output in dist/freecorrector-1.2.6-firefox.zip (or -thunderbird.zip).

To test: type "je suis aller au marché" or "Your going to love it, it's lid is great." in any text field (in Thunderbird: in the body of a new message).
```

## 1.2.5

**Français** (Firefox : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Disponible sur Firefox pour Android.
• Nouveau : dans un message qui vouvoie (« Bonjour Madame… »), un « tu » échappé est signalé avec sa forme en « vous ».
• « Ignorer » ne masque plus que la faute choisie ; « Ignorer partout » masque toutes les fautes identiques du texte.
• L’espace manquante avant « ! ? : ; » est signalée (« quand même! »).
• Beaucoup plus de fautes trouvées en français (subjonctif après « bien que », accord du participe, homophones) et en anglais américain (your/you’re, its/it’s, except, fewer/less, pronoms).
• Moins de fausses alertes : SMS et messages de chat sans point final, orthographe britannique, « au fur et à mesure », « il y a la carte », jargon (placo, npm install).
• Corrigé : sur X (Twitter), les soulignements restaient affichés quand la barre de recherche se cachait au défilement.
```

**English** (Opera "Changelog", Firefox if an English field is offered):

```text
• Now available on Firefox for Android.
• New: in a French message that says "vous" ("Bonjour Madame…"), a stray "tu" is flagged with its "vous" form.
• "Ignore" now hides only the chosen mistake; "Ignore all" hides every identical one in the text.
• Many more mistakes found in American English (your/you're, its/it's, except/accept, fewer/less, pronouns, plurals written with an apostrophe) and in French.
• Fewer false alarms: text messages and chats without a final period, British spellings (colour, practise, cheque).
• Fixed: on X (Twitter), underlines stayed on screen when the search bar hid on scroll.
```

**Notes aux testeurs Firefox** (en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.2.5 changes the checking rules (src/engine/) and the in-page UI (src/content/), and declares Firefox for Android (gecko_android); no new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.5.zip, run "node scripts/build.js firefox" (Node.js 18+, no dependencies), output in dist/freecorrector-1.2.5-firefox.zip.

To test: type "Bonjour Madame, merci pour votre retour. Est-ce que tu peux me rappeler ?" or "Your going to love it, it's lid is great." in any text field, then press Ctrl+Shift+F.
```

## 1.2.4

**Français** (Firefox : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Les adresses web ne sont plus jamais corrigées, quelle que soit leur extension (liens courts comme goo.gl, youtu.be, t.co…).
• Moins de fausses alertes, en français comme en anglais, sur des textes soignés (vérifiés sur des articles Wikipédia) : titres d’œuvres, noms de lieux, sujets inversés, citations, tournures passives.
• Meilleures suggestions : « une cocote » → « cocotte », « cocotte-minute ».
```

**English** (Opera "Changelog", Firefox if an English field is offered):

```text
• Web addresses are never checked anymore, whatever their ending (short links such as goo.gl, youtu.be, t.co…).
• Fewer false alarms in English and French on carefully written text (checked against Wikipedia articles): passive voice, "so many", titles, place names, quotations.
• Better suggestions for misspelled French nouns.
```

**Notes aux testeurs Firefox** (en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.2.4 changes only the checking rules (src/engine/); no new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.4.zip, run "node scripts/build.js firefox" (Node.js 18+, no dependencies), output in dist/freecorrector-1.2.4-firefox.zip.

To test: type "je suis aller au marché et il faut que tu vien" or "Their expecting us tomorow" in any text field, then press Ctrl+Shift+F.
```

## 1.2.3

**Français** (Firefox : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Beaucoup plus de fautes trouvées, en français comme en anglais, grâce à deux nouvelles séries de tests : homophones (« on/ont », « près/prêt », « voire/voir », « plutôt/plus tôt »), participes passés, mots composés (« grille-pain »), accords des adjectifs, apostrophes oubliées (« J ai »).
• En anglais : faux amis des francophones (assist/attend, sensible/sensitive, « I have 25 years »), comparatifs (« more easy »), questions (« Where you are going? »), they're/their/there, verbes irréguliers.
• Meilleures suggestions : la forme la plus probable passe en premier.
• Moins de fausses alertes : citations en anglais dans un texte français, hashtags en fin de message, « Manges-en », « T’es en forme toi ».
• Corrigé : le logo ne s’affichait pas sur Chrome, Edge, Brave et Opera.
```

**English** (Opera "Changelog", Firefox if an English field is offered):

```text
• Many more mistakes caught in English and French, thanks to two new rounds of tests: confused words (they're/their, accept/except, brake/break, then/than), irregular verbs, comparatives ("more easy"), questions ("Where you are going?"), the false friends French speakers use (assist/attend, sensible/sensitive, "I have 25 years").
• Better suggestions: the most likely fix comes first.
• Fewer false alarms: English quotes inside French text, hashtags at the end of a post, contractions such as "I'll".
• Fixed: the logo did not show on Chrome, Edge, Brave and Opera.
```

**Notes aux testeurs Firefox** (en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

1.2.3 changes only the checking rules (src/engine/) and the build script; no new permission.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.3.zip, run "node scripts/build.js firefox" (Node.js 18+, no dependencies), output in dist/freecorrector-1.2.3-firefox.zip.

To test: type "je suis aller au marché et il faut que tu vien" or "Their expecting us tomorow" in any text field, then press Ctrl+Shift+F.
```

## 1.2.2

**Français** (Firefox : « Notes de version » ; Chrome : rien à saisir ; Opera : « Changelog ») :

```text
• Nouveau : Ctrl+Maj+F corrige d’un coup toutes les fautes du champ où vous écrivez (raccourci modifiable dans les réglages du navigateur). Marche aussi dans la page Correcteur.
• Nouveau : dans un récit au passé, FreeCorrector suggère le « eu » oublié (« il roulait vite et j’ai juste le temps de… » → « j’ai juste eu le temps »).
• Meilleures suggestions : « t’aurai pas été invitée » → « t’aurais » ; un accent oublié ne propose plus de mots sans rapport (« treve » → « trêve », plus « crève »).
• Moins de fausses alertes sur l’accord du participe (« ça passe plus à la télé, on l’a oublié »).
• Un lien pour soutenir le projet par un don, en bas des options.
```

**English** (Opera "Changelog", Firefox if an English field is offered):

```text
• New: Ctrl+Shift+F fixes every mistake in the field you are typing in at once (shortcut can be changed in the browser's settings). Also works in the proofreader page.
• New: in a French story told in the past, FreeCorrector suggests the missing "eu".
• Better suggestions: familiar "t’" understood as "tu"; a missing accent no longer suggests unrelated words.
• Fewer false alarms on French past participle agreement.
• A link to support the project with a donation, at the bottom of the options.
```

**Notes aux testeurs Firefox** (en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

New in 1.2.2: a "commands" manifest entry (no new permission): one keyboard shortcut, Ctrl+Shift+F by default, that fixes every mistake in the focused field (lib/commands.js sends a message to the active tab's content script and to the extension's own proofreader page). The options page has a plain link to a PayPal donation page; the extension itself makes no request.

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.2.zip, run "node scripts/build.js firefox" (Node.js 18+, no dependencies), output in dist/freecorrector-1.2.2-firefox.zip.

To test: type "je suis aller au marché et il faut que tu vien" in any text field, then press Ctrl+Shift+F.
```

## 1.2.1

**Français** (Firefox : « Notes de version » ; Opera : « Changelog ») :

```text
• L’interface est maintenant en français ou en anglais, selon la langue du navigateur.
• Nouveau : « Désactiver cette règle » dans la bulle, pour ne plus voir un type de faute. Les règles désactivées se réactivent dans les options.
• Nouveau : clic droit sur un texte sélectionné → « Corriger avec FreeCorrector » ouvre le correcteur avec ce texte.
• Nouveau : import et export du dictionnaire personnel dans un fichier texte.
• Nouveau : le mode exigeant s’active directement depuis le menu de l’extension. Il signale aussi le « ne » oublié (« je sais pas », « de pas le faire »).
• Plus de fautes détectées en français (accords avec deux sujets, verbes pronominaux, homophones, prépositions, noms propres écrits en minuscules) et en anglais (accord sujet-verbe, voix passive, prépositions, mots confondus).
• Moins de fausses alertes : listes numérotées, poèmes, plats étrangers, codes et abréviations.
• Corrigé : dans certains éditeurs de messageries et de réseaux sociaux, une correction pouvait s’ajouter devant le mot au lieu de le remplacer (« ÇaCa »).
```

**English** (Opera "Changelog", Firefox if an English field is offered):

```text
• The interface is now in French or English, depending on the browser's language.
• New: "Turn off this rule" in the bubble, to stop seeing a kind of mistake. Turned-off rules can be turned back on in the options.
• New: right-click on selected text → "Check with FreeCorrector" opens the proofreader with that text.
• New: import and export of the personal dictionary as a text file.
• New: picky mode can be switched on straight from the extension menu. It also flags the missing French “ne” (« je sais pas »).
• More mistakes caught in French and English (subject-verb agreement, passive voice, prepositions, confused words, names typed in lowercase).
• Fewer false alarms: numbered lists, poems, foreign dishes, codes and abbreviations.
• Fixed: in some chat and social media editors, a fix could be added in front of the word instead of replacing it.
```

**Notes aux testeurs Firefox** (en anglais) :

```text
No account or login is needed. Everything runs locally (CSP connect-src 'self'): no network requests, no data collected, no remote code. Our own code is neither minified nor bundled; the engines in vendor/ are unmodified copies of Grammalecte 2.3.0 and harper.js 2.10.0 (see NOTE_FOR_REVIEWERS.md).

New in 1.2.1: the "contextMenus" permission, for a single right-click entry on selected text ("Check with FreeCorrector") that opens the extension's own editor page with that text (passed through storage.local). The interface is translated with _locales/ (default_locale "en").

Build: download https://github.com/BenjiBurn/FreeCorrector/archive/refs/tags/v1.2.1.zip, run "node scripts/build.js firefox" (Node.js 18+, no dependencies), output in dist/freecorrector-1.2.1-firefox.zip.

To test: type "je suis aller au marché" or "My brother work at a bank" in any text field; select some text and right-click "Check with FreeCorrector".
```
