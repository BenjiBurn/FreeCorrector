# Notes de version de l'app Windows (Microsoft Store)

`node windows/publish-store.js` envoie la section de la version de `windows/app/FreeCorrector.csproj`
dans le champ « Nouveautés de cette version » de la fiche, en français et en anglais
(1500 caractères au maximum chacune).

## 0.8.3 (prochaine version, pas encore publiée)

0.8.3 : la pastille de l'extension dans les applications Windows (ticket GitHub #5 de Cyril012), avec un interrupteur « Afficher la pastille » dans les réglages. Plus les moteurs de la prochaine version de l'extension (signalements #86 à #89).

**Français** :

```text
- Nouveau : une pastille en bas à droite du champ où vous écrivez (Word, Outlook, Teams…), comme dans le navigateur : le nombre de fautes, ou une coche verte. Vous voyez d’un coup d’œil que FreeCorrector surveille le champ. Elle se masque dans les réglages (« Afficher la pastille »).
- Moins de fausses alertes, grâce à vos signalements.
Merci pour vos signalements !
```

**English** :

```text
- New: a badge at the bottom right of the field you are typing in (Word, Outlook, Teams…), as in the browser: the number of mistakes, or a green tick. You can see at a glance that FreeCorrector is watching the field. It can be hidden in the settings (“Show the badge”).
- Fewer false alarms, thanks to your reports.
Thank you for your reports!
```

## 0.8.2

0.8.2 : les moteurs de l'extension 1.6.1 (signalements #80 à #85). Microsoft Store et installateur du site (qui passe directement de 0.8.0 à 0.8.2). Premier passage par la mise à jour automatique du Store de la 0.8.1 : vérifier qu'elle s'installe sans « Erreur ».

**Français** :

```text
- Moins de fausses alertes, grâce à vos signalements : « nous sommes arrivés l’année dernière », « les allèges de fenêtres »…
- Meilleures suggestions : « à tous » pour « àtous », « Noël » pour « joyeux Noel », et une seule correction pour « a » suivi d’un infinitif : « le premier à marquer », mais « Paul a marqué un but ».
Merci pour vos signalements !
```

**English** :

```text
- Fewer false alarms in French, thanks to your reports: « nous sommes arrivés l’année dernière », « les allèges de fenêtres »…
- Better French suggestions: « à tous » for « àtous », « Noël » for « joyeux Noel », and a single fix for « a » followed by an infinitive.
Thank you for your reports!
```

## 0.8.1

0.8.1 : la version du Store se met à jour toute seule (Microsoft Store seulement ; l'installateur du site reste en 0.8.0, rien ne change pour lui).

**Détail** (pour nous) : signalé le 2026-12-22, le Store affichait « Erreur » au lieu d'installer la 0.8.0 ; il a fallu cliquer sur « Mettre à jour ». Windows ne remplace pas les fichiers d'un paquet en cours d'exécution (0x80073D02) et l'app tourne en permanence. `StoreUpdates.cs` : une fois par jour, après 3 minutes sans clavier ni souris, `StoreContext.GetAppAndOptionalStorePackageUpdatesAsync` puis `TrySilentDownloadAndInstallStorePackageUpdatesAsync` ; Windows ferme l'app et la relance (`RegisterApplicationRestart`). Si le Store ne peut pas le faire en silence : une notification et « Mettre à jour FreeCorrector » en haut du menu (dialogue du Store, sinon sa page Téléchargements). Testé avec l'identité du paquet installé (Invoke-CommandInDesktopPackage) : « store update: none » ; l'installation silencieuse ne se vérifiera qu'au passage 0.8.1 → suivante.

**Français** :

```text
- FreeCorrector se met maintenant à jour tout seul. Jusqu'ici, le Microsoft Store pouvait afficher « Erreur » au lieu d'installer la nouvelle version, parce que FreeCorrector est toujours ouvert. Désormais, l'app installe elle-même ses mises à jour, une fois par jour quand vous n'êtes pas devant le clavier, et redémarre aussitôt.
Merci à la personne qui nous l'a signalé !
```

**English** :

```text
- FreeCorrector now updates itself. Until now, the Microsoft Store could show "Error" instead of installing the new version, because FreeCorrector is always running. From now on, the app installs its own updates, once a day while you are away from the keyboard, and restarts right away.
Thank you to the person who reported it!
```

## 0.8.0

0.8.0 : l'« Apparence du soulignement » de l'extension 1.6.0, Outlook plus rapide sur les longs fils, et les moteurs de l'extension 1.6.0 (signalements #75 à #79).

**Apparence du soulignement** (pour nous) : la section des Réglages (la page d'options de l'extension) agit maintenant sur l'app. `engine/bridge.js` ajoute `underlineLook` (`fcUnderlineLook`) aux réglages, `Theme.Underline` (Common.cs) en tire les couleurs, le trait et l'épaisseur, et l'overlay redessine les marques à chaque changement ; la pastille de la bulle suit les couleurs. Trait continu, ondulé (la vague d'avant, plus large en « Épais »), pointillé (points ronds) ou tirets, de 1 à 3 px. **Par défaut, un trait continu de 2 px comme dans l'extension**, au lieu de la vague fine des versions précédentes. Testé : réglage changé dans la fenêtre Réglages (pilotée par CDP) → journal « underline dotted 3 » ; rendu des 12 combinaisons hors écran (RenderTargetBitmap).

**Outlook** : signalé de vive voix (2026-12-18), l'app faisait ramer Outlook de bureau en répondant à de gros mails (réponses de réponses).

**Détail** (pour nous) : `Watcher.cs` lisait jusqu'à 20 000 caractères toutes les 150 ms, historique cité compris, et à chaque frappe recherchait depuis le début du document chacune des 80 marques au plus situées après le curseur (celles de l'historique). Maintenant :
- le texte s'arrête à l'en-tête du message cité (« De : … / Envoyé : … », « From: … / Sent: … », « -----Original Message----- », « Le … a écrit : », « On … wrote: ») : seule la réponse est vérifiée et soulignée ;
- après une frappe, une marque dont la plage suit encore son mot (Word) la garde au lieu d'être recherchée ;
- une lecture lente (plus de 20 ms) espace la suivante (5 fois sa durée, 1,5 s au plus) ;
- `Fields.cs` : une plage hors de vue dont la position échoue (E_UNEXPECTED dans WordPad) n'a pas de boîte, au lieu de tout recommencer (lecture, vérification, placement) à chaque tour.
Testé avec `--probe` dans WordPad sur un fil de 40 messages cités : 100 caractères lus au lieu de 20 000, 5 fautes au lieu de toutes celles de l'historique. Pas d'Outlook classique sur ce PC : à confirmer chez la personne qui l'a signalé.

**Français** :

```text
- Nouveau : choisissez l'apparence du soulignement dans les Réglages : couleurs (dont une palette adaptée au daltonisme), trait continu, ondulé, pointillé ou en tirets, épaisseur. Le trait est maintenant continu par défaut ; pour retrouver la vague, choisissez « Ondulé ».
- Plus rapide dans Outlook en répondant à un long fil de messages : seule votre réponse est vérifiée, plus l'historique cité en dessous.
- Moins de fausses alertes, grâce à vos signalements : « captchas », « avenue » dans une adresse, « regift »… Et « Même » est proposé pour « Meme ».
Merci pour vos signalements !
```

**English** :

```text
- New: choose how mistakes are underlined in the Settings: colours (including a palette suited to colour blindness), solid, wavy, dotted or dashed line, thickness. The line is now solid by default; to get the wave back, choose "Wavy".
- Faster in Outlook when replying to a long thread: only your reply is checked, not the quoted messages below it.
- Fewer false alarms, thanks to your reports: "regift", "captchas", a first name at the start of a sentence ("Fernanda shared")…
Thank you for your reports!
```

## 0.7.2

0.7.2 : corrections suite aux signalements, avec les moteurs de l'extension 1.5.6 (signalements #63, #65, #67, #68, #70 à #74).

**Français** :

```text
- Moins de fausses alertes, grâce à vos signalements : « andragogie », « les méthodes expositives », « comment le mettre en marche », « sans savoir toute la portée »…
- Mieux détecté : « a » pour « à » (« quelqu'un a qui parler »), et « jeux » proposé en premier pour « ejux ».
- Une ligne courte en français au milieu d'un texte en anglais (ou l'inverse) n'est plus vérifiée dans la mauvaise langue.
Merci pour vos signalements !
```

**English** :

```text
- Fewer false alarms in French, thanks to your reports.
- Better detection of "a" written for "à" in French, and better suggestions for two swapped letters ("ejux" → "jeux").
- A short line in French inside an English text (or the other way round) is no longer checked in the wrong language.
Thank you for your reports!
```

## 0.7.1

0.7.1 : corrections suite aux signalements, avec les moteurs de l'extension 1.5.3 ; la demande d'avis arrive après 30 corrections (au lieu de 100) et s'ouvre dans la fenêtre de notation de Windows.

**Français** :

```text
- Moins de fausses alertes, grâce à vos signalements : « faire cela » (plus de « celer »), « faut » familier pour « il faut », « je suis plutôt tisane »…
- Mieux détecté : un E majuscule sans accent au milieu de la phrase (« l'Education nationale » → « l'Éducation nationale »).
- Donner votre avis sur FreeCorrector se fait maintenant sans quitter l'app.
Merci pour vos signalements !
```

**English** :

```text
- Fewer false alarms in French, thanks to your reports.
- Better detection of a missing accent on a capital E in French ("l'Education nationale" → "l'Éducation nationale").
- Rating FreeCorrector now happens without leaving the app.
Thank you for your reports!
```

## 0.7.0

0.7.0 : WhatsApp, bouton « Signaler », moitiés de mots dans Word, avec les moteurs de l'extension 1.5.2.

**Français** :

```text
- Nouveau : FreeCorrector corrige dans l'app WhatsApp pour Windows (et les autres apps faites de la même façon).
- Nouveau : un bouton « Signaler » dans la bulle, comme dans l'extension. Une correction vous semble fausse ? Signalez-la : vous voyez ce qui est envoyé avant de valider.
- Corrigé : dans Word, un mot pouvait rester souligné à moitié (« touj » dans « toujours ») après une pause au milieu de la frappe. Le mot en cours de frappe n'est plus souligné avant d'être fini.
- Plus rapide dans les textes qui contiennent des noms ou des mots rares, et de nombreuses corrections suite à vos signalements. Merci à vous !
```

**English** :

```text
- New: FreeCorrector now checks in the WhatsApp app for Windows (and other apps built the same way).
- New: a "Report" button in the bubble, as in the extension. A correction looks wrong? Report it: you see what is sent before sending.
- Fixed: in Word, half a word could stay underlined ("touj" in "toujours") after a pause while typing. The word being typed is no longer underlined before it is finished.
- Faster in texts with names or rare words, and many fixes thanks to your reports. Thank you!
```

## 0.6.0

0.6.0 : nouveautés visibles (le thème, le conjugueur anglais), avec les moteurs de l'extension 1.5.0.

**Français** :

```text
- Nouveau : un réglage « Thème » (Automatique, Clair, Sombre) dans les réglages. En automatique, FreeCorrector suit le mode des applications de Windows ; « Sombre » passe la bulle, les fenêtres et leur barre de titre en sombre.
- Nouveau : le conjugueur conjugue aussi les verbes anglais (go, went, gone).
- Nouveau : « Vos statistiques » dans les réglages, le nombre de fautes corrigées (compté sur votre ordinateur, rien n'est envoyé).
- Meilleures corrections en français et en anglais, et de nombreuses corrections suite à vos signalements. Merci à vous !
```

**English** :

```text
- New: a "Theme" setting (Automatic, Light, Dark). In automatic mode, FreeCorrector follows Windows' app mode; "Dark" turns the bubble, the windows and their title bar dark.
- New: the conjugator now conjugates English verbs too (go, went, gone).
- New: "Your statistics" in the settings, the number of mistakes fixed (counted on your computer, nothing is sent).
- Better corrections in English and French, and many fixes thanks to your reports. Thank you!
```

## 0.5.0

0.5.0 : nouveauté visible (le conjugueur). Le paquet du Microsoft Store porte le nom réservé le 2026-11-12,
« FreeCorrector – Correcteur d’orthographe et de grammaire » (même produit, 9P3GM2HR6BZB) ; la tuile du
menu Démarrer et l'installateur du site gardent « FreeCorrector ». Moteurs de l'extension 1.4.0.

**Français** :

```text
- Nouveau : « Conjuguer un verbe… » dans le menu de l'icône ouvre le conjugueur : tous les temps de n'importe quel verbe français. La bulle d'une faute de conjugaison propose aussi « Voir la conjugaison ».
- Beaucoup moins de fausses alertes dans les textes soignés, en français comme en anglais, et la bonne correction proposée plus souvent en premier.
- « parait », « boite », « entrainer » (orthographe de 1990, correcte) ne sont plus soulignés, sauf en mode exigeant.
```

**English** :

```text
- New: "Conjugate a verb…" in the icon's menu opens the conjugator: every tense of any French verb. The bubble of a conjugation mistake also offers "See how to conjugate".
- Far fewer false alarms on carefully written text, in English and in French, and the right fix shown first more often.
```

## 0.4.0

Envoyée au Microsoft Store (la dernière version du Store était la 0.2.0) et au site. Nouveau aussi, non
annoncé : la version du Store propose une fois de laisser un avis, après 100 corrections (`Review.cs`).

**Français** :

```text
- De nombreuses corrections suite à vos signalements : « une idée à la con », « Il faudrait que vous nous confirmer », « le reste des photos que j'ai pris », « un excel » → Excel, « lé gens » → les, « la 1ere » → 1ʳᵉ, « Peux tu m'en dire plus ? » → Peux-tu ; en anglais « I think it's time » n'est plus souligné, « profils » → profiles… Merci à vous !
- L'application a maintenant sa propre icône partout dans Windows (Gestionnaire des tâches, etc.).
```

**English** :

```text
- Many fixes thanks to your reports, in French and in English: "I think it's time" is no longer flagged, "profils" suggests "profiles", "excel" suggests "Excel", "la 1ere" becomes "1ʳᵉ"… Thank you!
- The app now has its own icon everywhere in Windows (Task Manager, etc.).
```

## 0.3.1

Version du site seulement (pas envoyée au Store : rien n'y change pour lui).

**Français** :

```text
- Mises à jour en un clic : quand une nouvelle version sort, cliquez sur la notification (ou sur « Installer » dans le menu de l'icône) et FreeCorrector s'installe et redémarre tout seul, sans avertissement de Windows. Le fichier est téléchargé depuis GitHub et son empreinte vérifiée avant d'être lancé.
```

**English** :

```text
- One-click updates: when a new version is out, click the notification (or "Install" in the icon's menu) and FreeCorrector installs and restarts by itself, with no Windows warning. The file is downloaded from GitHub and its fingerprint checked before it runs.
```

## 0.3.0

Aussi la première version téléchargeable sur le site, sans le Store (`windows/setup.ps1`, page
lapigeonnerie.fr/freecorrector/windows). Celle-là seule recherche les mises à jour (`Updates.cs`) ;
celle du Store n'envoie toujours rien.

**Français** :

```text
- FreeCorrector pour Windows peut maintenant aussi s'installer sans le Microsoft Store, pour les PC où il est bloqué (souvent en entreprise) : lapigeonnerie.fr/freecorrector/windows
- L'application a maintenant sa propre icône partout dans Windows (Gestionnaire des tâches, etc.).
```

**English** :

```text
- FreeCorrector for Windows can now also be installed without the Microsoft Store, on PCs where it is blocked (often at work): lapigeonnerie.fr/freecorrector/en/windows
- The app now has its own icon everywhere in Windows (Task Manager, etc.).
```

## 0.2.0

**Français** :

```text
- Notepad++ : la correction marche maintenant dans Notepad++ (texte et Markdown ; le code n'est pas corrigé), ainsi que dans les autres éditeurs du même type (SciTE, Notepad2, Notepad3).
- Beaucoup moins de mémoire : seul le moteur de votre langue est chargé au démarrage, l'autre arrive à la première phrase écrite dans sa langue. Après quelques minutes sans écrire, FreeCorrector libère presque toute sa mémoire et repart dès que vous écrivez à nouveau.
```

**English** :

```text
- Notepad++: checking now works in Notepad++ (plain text and Markdown; code is left alone), and in the other editors of the same kind (SciTE, Notepad2, Notepad3).
- Much less memory: only the engine for your language is loaded at startup, the other one starts with the first sentence written in its language. After a few minutes without typing, FreeCorrector gives back almost all its memory and starts again as soon as you type.
```

## 0.1.0

**Français** :

```text
Première version de FreeCorrector pour Windows : la correction française et anglaise dans toutes vos applications (Outlook, Word, WordPad, Bloc-notes et bien d'autres), avec les mêmes moteurs que l'extension. Tout est analysé sur votre ordinateur : rien n'est envoyé sur Internet.
```

**English** :

```text
First release of FreeCorrector for Windows: French and English checking in all your applications (Outlook, Word, WordPad, Notepad and many more), with the same engines as the extension. Everything is analyzed on your computer: nothing is sent to the Internet.
```
