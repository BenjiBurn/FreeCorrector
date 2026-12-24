// Held-out French corpus: written separately from fr-corpus.js and NOT used
// to tune the engine, so its score is an honest estimate of real-world quality.
// Same format: [sentence, wrong text, expected first suggestion] (null = clean).

module.exports = [
  // ---- Homophones
  ["Elle à toujours raison.", "à", "a"],
  ["On se retrouve a la gare.", "a", "à"],
  ["Le café et chaud.", "et", "est"],
  ["Ils sont parti et ils son revenus.", "son", "sont"],
  ["Les enfants on fini leurs devoirs.", "on", "ont"],
  ["Il ce demande pourquoi.", "ce", "se"],
  ["Je t’ai donner mon numéro.", "donner", "donné"],
  ["Elle leurs a parlé hier.", "leurs", "leur"],
  ["Je ne sais pas ou aller.", "ou", "où"],
  ["Sa me fait plaisir de te voir.", "Sa", "Ça"],
  ["Il ne peu pas venir.", "peu", "peut"],
  ["Je pense quel est partie.", "quel", "qu’elle"],
  ["Ces la vie.", "Ces", "C’est"],
  ["Il c’est trompé de route.", "c’est", "s’est"],
  ["Merci a tous pour votre aide.", "a", "à"],
  ["Tu ma manqué.", "ma", "m’as"],
  ["Je n’ai pas pus venir.", "pus", "pu"],
  ["Il a du partir tôt.", "du", "dû"],
  ["C’est sur, il viendra.", "sur", "sûr"],
  ["Il faut que je le fasse moi même.", "moi même", "moi-même"],

  // ---- é / er / ez / ai
  ["Il faut mangé plus de légumes.", "mangé", "manger"],
  ["J’ai oublier mes clés.", "oublier", "oublié"],
  ["Nous avons décider de rester.", "décider", "décidé"],
  ["Tu dois arrêté de fumer.", "arrêté", "arrêter"],
  ["Je voudrais vous remercié.", "remercié", "remercier"],
  ["Elle a commencer hier.", "commencer", "commencé"],
  ["Vous pouvez m’appelé demain.", "appelé", "appeler"],
  ["Ils sont aller à la plage.", "aller", "allés"],
  ["Il est venu me chercher.", null, null],
  ["Je vous est envoyé le document.", "est", "ai"],

  // ---- Accords
  ["Les voitures rouge sont belles.", "rouge", "rouges"],
  ["Elle est tombé dans l’escalier.", "tombé", "tombée"],
  ["Nous sommes très content.", "content", "contents"],
  ["Plusieurs personne sont venues.", "personne", "personnes"],
  ["Les fleurs sont fané.", "fané", "fanées"],
  ["Ma sœur et moi sommes allé au cinéma.", "allé", "allés"],
  ["Les filles sont parties tôt.", null, null],
  ["Tout les élèves sont présents.", "Tout", "Tous"],
  ["Quel belle journée !", "Quel", "Quelle"],
  ["Ces deux maison sont à vendre.", "maison", "maisons"],

  // ---- Conjugaison
  ["Je peut t’aider.", "peut", "peux"],
  ["Tu veut un café ?", "veut", "veux"],
  ["Ils parle trop fort.", "parle", "parlent"],
  ["Nous avont faim.", "avont", "avons"],
  ["Je suis aller le voir.", "aller", "allé"],
  ["Vous êtes sur de vous ?", "sur", "sûr"],
  ["Si j’aurai le temps, je viendrai.", "aurai", "ai"],
  ["Il faut que vous venez.", "venez", "veniez"],
  ["Je croyais qu’il était là.", null, null],
  ["Tu sais ce qu’il veux ?", "veux", "veut"],

  // ---- Orthographe
  ["C’est un excelent travail.", "excelent", "excellent"],
  ["Je suis vraiment désolée du dérangement.", null, null],
  ["Je n’ai pas reçu ton méssage.", "méssage", "message"],
  ["Il y a beaucoup de monde aujourdui.", "aujourdui", "aujourd’hui"],
  ["C’est un rendez-vous important.", null, null],
  ["Il a un rendez vous demain.", "rendez vous", "rendez-vous"],
  ["Je te souhaite un joyeux aniversaire.", "aniversaire", "anniversaire"],
  ["Nous avons une réunion cette aprés-midi.", "aprés-midi", "après-midi"],
  ["C’est une question de principe.", null, null],
  ["Il est très intélligent.", "intélligent", "intelligent"],
  ["J’ai besoin d’un renseignement.", null, null],
  ["Il faut payer l’adition.", "adition", "addition"],
  ["Elle travaille dans une entreprize.", "entreprize", "entreprise"],
  ["Je vous envois le dossier.", "envois", "envoie"],
  ["Cordialement, à bientôt.", null, null],

  // ---- Accents et apostrophes oubliés
  ["Il est deja parti.", "deja", "déjà"],
  ["Je suis fatigue.", "fatigue", "fatigué"],
  ["Ca va bien merci.", "Ca", "Ça"],
  ["On se voit a quelle heure ?", "a", "à"],
  ["C’est tres important.", "tres", "très"],
  ["Lete dernier, il faisait chaud.", "Lete", "L’été"],
  ["Jarrive dans cinq minutes.", "Jarrive", "J’arrive"],
  ["Je nen sais rien.", "nen", "n’en"],
  ["Il ma appelé ce matin.", "ma", "m’a"],
  ["Quand est-ce quil arrive ?", "quil", "qu’il"],

  // ---- Ponctuation
  ["Bonjour Marie , comment vas-tu ?", " ,", ","],
  ["Il est parti.Je suis resté.", "Je", " Je"],
  ["Je viens je viens.", null, null],

  // ---- Phrases correctes
  ["Les résultats seront publiés la semaine prochaine.", null, null],
  ["Je me suis rendu compte de mon erreur.", null, null],
  ["Elles se sont parlé pendant des heures.", null, null],
  ["Il aurait fallu que tu me le dises plus tôt.", null, null],
  ["Ce sont des choses qui arrivent.", null, null],
  ["Quels que soient tes choix, je te soutiendrai.", null, null],
  ["Où que tu ailles, je serai là.", null, null],
  ["Ça fait longtemps qu’on ne s’est pas vus.", null, null],
  ["Nous nous sommes promenés au bord de la mer.", null, null],
  ["Voici les documents que tu m’as demandés.", null, null],
  // Reported by the user (2026-10-07): no "que", so no subjunctive.
  ["Tu nous as gavé avec les SUV depuis 3 ans, et finalement tu prend une grosse berline.", "prend", "prends"],
  ["Je veux que demain tu prend le train.", "prend", "prennes"],
  // "t’" opening a clause is the familiar "tu".
  ["T’aurai pas été invitée de toute façon.", "aurai", "aurais"],
  ["Franchement, t’aurai adoré.", "aurai", "aurais"],
  ["Il t’aurai dit la vérité.", "aurai", "aurait"],
  ["T’as vu ça ?", null, null],
  // "l’" stands for a noun set apart at the start, not for any noun before a comma.
  ["Ça passe même plus à la télé, on l’a oublié !", null, null],
  ["Il pleuvait sur la ville, je l’ai quitté.", null, null],
  ["Ma voiture, je l’ai vendu hier.", "vendu", "vendue"],
  // URLs are never checked, whatever their ending (reported by a user, 2026-10-15).
  ["Le lieu est ici : maps.app.goo.gl/ZB1DBLmEhkhE8vqM6 à bientôt.", null, null],
  ["Va sur https://maps.app.goo.gl/ZB1DBLmEhkhE8vqM6 vite.", null, null],
  ["Regarde youtu.be/dQw4w9WgXcQ et t.co/abc123 aussi.", null, null],
  ["J’ai vu le film.Il était nul.", "Il", " Il"],
  // Reported by users (2026-10-12).
  ["Devant tous ces grilles pain déprimants.", "grilles pain", "grille-pain"],
  ["Devant tous ces grille-pain déprimant.", "déprimant", "déprimants"],
  ["T’es en forme toi !", null, null],
  ["Les petits bolides miniatures sortent de leur carcan !", null, null],
  ["Les filles chantes bien.", "chantes", "chantent"],
  ["Les gens marchant dans la rue.", null, null],
  ["Ces films déprimant leurs spectateurs sont nuls.", null, null],
  // "ont" for "on" before a conjugated verb (reported by the user).
  ["Nous les mecs ont aime bien balancer la purée.", "ont", "on"],
  ["Ce soir ont va au cinéma.", "ont", "on"],
  ["Les enfants ont mangé.", null, null],
  // "contant" is "conter" (to tell): after "être", it is "content" (reported by the user).
  ["Je suis trop contant.", "contant", "content"],
  ["Elle est vraiment contante de son travail.", "contante", "contente"],
  ["Il passait la soirée en contant des histoires.", null, null],
  // A missing accent: "trêve", not "crève" (reported by a user).
  ["La treve de Noël a commencé.", "treve", "trêve"],
  ["C’est la trève hivernale.", "trève", "trêve"],
  // The author's private joke: LA Renault Wind, LA Wind.
  ["J’ai garé le Wind devant chez moi.", "le", "la"],
  ["Je monte dans mon Renault Wind.", "mon", "ma"],
  ["J’adore la Wind.", null, null],
  ["Le Wind Festival commence demain.", null, null],
  // A past story: "eu" is missing (reported by the user).
  ["Il roulait sacrément plus vite que moi, mais j’ai juste le temps de voir une énorme masse.", "ai juste", "ai juste eu"],
  // No space before "!" (reported by the user); a normal space is fine outside picky mode.
  ["C'est triste quand même!", "!", " !"],
  ["C'est triste quand même !", null, null],
  ["Elle chantait « Wow! » en boucle.", null, null],
  // "toute" as an adverb after "ta" (reported by the user).
  ["Ta première mission : programmer ta toute première semaine. Ça se fait en quelques minutes, et ça lance tout le reste.", null, null],
  // Reported by the user: "au fur et à mesure" is not "au four", "il y a la carte" is the verb.
  ["Et puis au fur et à mesure on s'y fait.", null, null],
  ["Heureusement, il y a la carte en surimpression à la demande.", null, null],
  // "tu" in a message that says "vous".
  ["Bonjour Madame,\nMerci pour votre réponse. Est-ce que tu peux me rappeler demain ?\nCordialement", "tu peux", "vous pouvez"],
  ["Bonjour Monsieur, je te remercie pour votre aide.", "te", "vous"],
  ["Madame, je vous transmets ton dossier complet. Veuillez agréer mes salutations distinguées.", "ton", "votre"],
  ["Bonjour Monsieur, mon fils m’a dit « tu es nul » et je vous écris pour cela.", null, null],
  ["Madame, je vous prie de ne pas élever le ton. Il s’est tu ensuite.", null, null],
  ["Salut Paul, tu viens ce soir ? Vous êtes combien ?", null, null],
  // "sont" is the main verb after a relative clause.
  ["Les documents que tu m’as envoyés sont parfaits, merci !", null, null],
  ["Elle a pris sont sac.", "sont", "son"],
  // Reported by the user: a sentence that starts with a name in CamelCase, blanked as code.
  ["FreeCorrector est maintenant disponible en extension Thunderbird !", null, null],
  ["est-ce que tu viens demain ?", "est-ce", "Est-ce"],
  // "email" is common French, as written by the user.
  ["Vous pouvez corriger vos fautes directement dans vos emails.", null, null],
  // Reported by the user: "à" brings out another mistake further on ("commandable"), "as" hides it.
  ["Les derniers exemplaires sont a nouveau commandable sur le site.", "a", "à"],
  // Reported from the extension (1.2.7): "en soi", not "sois".
  ["Après je roule en Mondeo, donc en soit j'aime bien hein !", "soit", "soi"],
  ["En soit, ce n’est pas une mauvaise idée.", "soit", "soi"],
  ["Quoi qu’il en soit, nous partirons demain.", null, null],
  ["Qu’il en soit ainsi.", null, null],
  ["Je doute qu’il en soit capable.", null, null],
  ["Il arrive qu’une personne commette un crime ou en soit elle-même victime.", null, null],
  ["Le projet en soit est intéressant.", "soit", "soi"],
  // Signalé depuis l'extension (1.2.7) : impératif sans accent devant « toi », « achète », pas « acheté ».
  ["Ptn mais achete toi une boite auto si t'es pas cap de passer les vitesses.", "achete", "achète"],
  ["Il a achete du pain.", "achete", "acheté"],
  ["Achète-toi une voiture neuve.", null, null],
  ["Il s’est acheté une voiture neuve.", null, null],
  ["Tu l’as acheté toi-même ?", null, null],
  // Vu par la tâche quotidienne : « Leve » en début de phrase proposait « L’Eve » avant « Lève ».
  ["Leve toi vite, on part.", "Leve", "Lève"],
  ["Eve est arrivée hier soir.", null, null],
  // Demandé par un utilisateur : l'orthographe traditionnelle proposée (en bleu) pour les formes de 1990,
  // en mode exigeant seulement (décision du 2026-11-11 : l'orthographe de 1990 est correcte aussi).
  ["Ça me parait normal.", null, null],
  ["J'ai acheté une boite de chocolats.", null, null],
  ["Il boite depuis sa chute.", null, null],
  ["Ce fut un plaisir de vous rencontrer.", null, null],
  ["La soule est un jeu de balle médiéval.", null, null],
  // Signalé depuis l'extension (1.2.7) : « quoique ce soit » proposait « soir » et « se », la faute est « quoi que ».
  ["Un C15 tant que ça roule t'as pas besoin de faire quoique ce soit", "quoique", "quoi que"],
  ["Sans dire quoique ce soit, il partit.", "quoique", "quoi que"],
  ["Quoique ce soit difficile, il viendra.", null, null],
  ["Il est parti, quoique ce soit tard.", null, null],
  ["Il a refusé, quoique ce soit de sa faute.", null, null],
  // Signalé depuis l'extension (1.2.7) : « rebadgée » (voiture vendue sous une autre marque) n'est pas une faute.
  ["Ça va finir avec une 208 rebadgée.", null, null],
  ["Ce modèle n’est qu’un utilitaire rebadgé.", null, null],
  ["Les constructeurs aiment rebadger leurs modèles.", null, null],
  ["Il a rebandé son arc.", null, null],
  // Signalé depuis l'extension (1.2.8) : « a » souligné (« à ») après « ça n’ », où c'est le verbe
  // et la vraie faute, « pour » -> « pourquoi ».
  ["Quand tu vois la gueule de la bande annonce, on comprend pour ça n’a pas fonctionné.", "pour", "pourquoi"],
  ["Je comprends pas pour il est parti si vite.", "pour", "pourquoi"],
  ["Je me demande pour elle a dit ça.", "pour", "pourquoi"],
  ["Je comprends pour ça, pas de souci.", null, null],
  ["Je me demande pour elle si c’est une bonne idée.", null, null],
  ["Il explique pour nous les règles du jeu.", null, null],
  ["Je vois pour ça demain avec lui.", null, null],
  ["Je sais pour ta mère, je suis désolé.", null, null],
  ["On comprend pourquoi ça n’a pas fonctionné.", null, null],
  ["Ça n’a aucun sens, on ne m’a rien dit.", null, null],
  ["Il pense a son avenir.", "a", "à"],
  // Signalé depuis l'extension (1.2.7) : « les notes individuels » soulignait aussi « notes » (-> « notés »).
  ["Valide que je puisse bien supprimer les notes individuels.", "individuels", "individuelles"],
  ["Les sorties prévus sont annulées.", "prévus", "prévues"],
  ["Je garde les notes individuelles.", null, null],
  ["Les notes prises hier sont claires.", null, null],
  // Signalé depuis l'extension (1.2.7) : « Ne prend pas… » proposait « prennent » avant l'impératif « prends »
  // (la phrase du signalement, sans sujet façon note de version, reste à trancher).
  ["Ne vend pas ta voiture.", "vend", "vends"],
  ["Ne répond pas au téléphone.", "répond", "réponds"],
  ["Il ne prend pas en compte les thèmes.", null, null],
  ["Prends ton manteau.", null, null],
  // Signalé depuis l'extension (1.2.8) : « coeur » non souligné ; « œ » proposé en suggestion de style.
  ["Ça fait mal au coeur.", "coeur", "cœur"],
  ["Un oeuf et deux boeufs.", "oeuf", "œuf"],
  ["Ils sont arrivés ex aequo.", null, null],
  ["Ça fait mal au cœur.", null, null],
  // Signalé depuis l'extension (1.2.8) : « Combien t'en veux ? » (t' = tu, familier) proposait « veut ».
  ["Combien t'en veux ?", null, null],
  ["T'en peux plus ?", null, null],
  ["Dis-moi si t’en veux.", null, null],
  ["Pierre t'en veux pas.", "veux", "veut"],
  // Signalé depuis l'extension (1.2.8) : « spottées » (repérées, jeux et photo d'avions) soulignait et proposait « spittées ».
  ["Félicitations à @filouty qui gagne avec 5 Wind spottées !", null, null],
  ["Il a spotté un A380 hier à Roissy.", null, null],
  ["On va spotter des trains ce week-end.", null, null],
  ["Les spotteurs étaient nombreux.", null, null],
  // Signalé depuis l'extension (1.2.8) : « j'ai Wanteeed et Adblock Plus d'activés » proposait « d'activer ».
  ["En extensions, j'ai Wanteeed et Adblock Plus d'activés.", null, null],
  ["J'ai deux extensions d'activées.", null, null],
  ["Il y en a trois de cassés.", null, null],
  ["Elle vient de terminée.", "terminée", "terminer"],
  ["Ils ont fini de mangés.", "mangés", "manger"],
  ["J'ai envie de mangée.", "mangée", "manger"],
  // Signalé depuis l'extension (1.2.8) : « mais vas-y fais rouler » proposait « fait » (« vas-y » sert d'interjection).
  ["Peut-être mais vas-y fais rouler la maison de @Nicorvette !", null, null],
  ["Bon vas-y fais voir.", null, null],
  ["Et allez-y prenez votre temps.", null, null],
  ["Allez, viens mange avec nous.", null, null],
  // Signalé depuis l'extension (1.2.8) : « à la con » (locution, « à la manière ») proposait « le ».
  ["Pas tous vos grille-pain à la con 🤢", null, null],
  ["C'est vraiment une idée à la con.", null, null],
  ["Il conduit à la papa sur l'autoroute.", null, null],
  // Signalé depuis l'extension (1.2.8) : « un ordre du jour pour la réunion de demain que j'ai rédigé » proposait « rédigée » (le COD est « ordre du jour »).
  ["Je me permets de vous transmettre un ordre du jour  pour la réunion de demain que j'ai rédigé.", null, null],
  ["Voici un ordre du jour pour la réunion que j'ai rédigé.", null, null],
  ["Voici le compte rendu de la réunion que j'ai rédigé.", null, null],
  ["Je vous envoie le plan de la maison que j'ai dessiné.", null, null],
  ["Voici les fiches de la séance que j'ai préparé.", "préparé", "préparée"],
  // Une quantité ou un genre avant « de » laisse l'accord au nom qui suit.
  ["Voici le reste des photos que j'ai pris.", "pris", "prises"],
  ["C'est le genre de filles que j'ai rencontré hier.", "rencontré", "rencontrées"],
  ["Voici un tas de lettres que j'ai reçu.", "reçu", "reçues"],
  ["C'est le type de questions que j'ai posé.", "posé", "posées"],
  ["Il a mangé une part de la tarte que j'ai fait.", "fait", "faite"],
  ["Voici le morceau de musique que j'ai composé.", null, null],
  ["C'est le compte rendu de la réunion que j'ai rédigé.", null, null],
  ["J'ai retrouvé le carnet de notes que j'ai rempli.", null, null],
  // Signalé depuis l'extension (1.2.9) : « Il faudrait que vous nous confirmer » n'était pas souligné (→ « confirmiez »).
  ["Il faudrait que vous nous confirmer la date exacte de la prochaine intervention.", "confirmer", "confirmiez"],
  ["Il faut que tu manger avant de partir.", "manger", "manges"],
  ["Il faudrait que vous nous confirmiez la date.", null, null],
  ["Je ne veux que vous aider.", null, null],
  ["Je ne demande que vous voir heureux.", null, null],
  // Signalé depuis l'extension (1.2.9) : « etre » proposait « êtres » avant « être » (la vraie faute « accepter » à côté).
  ["La Wind c'est trop spécial pour etre accepter ?", "etre", "être"],
  ["Il faut etre patient.", "etre", "être"],
  ["Il appele sa mère tous les jours.", "appele", "appelle"],
  // Signalé depuis l'extension (1.2.9) : « un excel » proposait « excès » (nom de logiciel en minuscule).
  ["On a un excel avec le temps estimé.", "excel", "Excel"],
  ["Envoie-moi le powerpoint.", "powerpoint", "PowerPoint"],
  ["Je l'ai vu sur youtube.", "youtube", "YouTube"],
  ["Excel plante encore.", null, null],
  ["Il excelle en maths.", null, null],
  // Signalé depuis l'extension (1.2.9) : « Coucou lé gens » n'était pas souligné (→ « les »).
  ["Coucou lé gens", "lé", "les"],
  ["J'ai vu mé amis hier.", "mé", "mes"],
  ["Cé gens sont gentils.", "Cé", "Ces"],
  ["On pose le lé de papier peint.", null, null],
  ["Il lance un dé.", null, null],
  ["Mé bon, on verra.", "Mé", "Mais"],
  // Signalé depuis l'extension (1.3.0) : « la 1ere » proposait « erre » pour « ere » (→ « 1ʳᵉ »).
  ["@leblogauto C'est quoi la 1ere qui ressemble à une 300SL ?", "1ere", "1ʳᵉ"],
  ["Ce sont mes 1eres vacances.", "1eres", "1ʳᵉˢ"],
  ["C'est la 2eme fois.", "2eme", "2ᵉ"],
  ["C'est la 1re fois.", null, null],
  ["Ce sont mes 1res vacances.", null, null],
  ["Une ère nouvelle commence.", null, null],
  // Signalé depuis l'extension (1.3.0) : inversion sans trait d'union au milieu d'une phrase, l'infinitif était conjugué (« dire » → « dis », « acheter » → « achète »).
  ["« la désintégration extrêmement rare d’une particule suscite l’espoir » Peux tu m’en dire plus ?", "Peux tu", "Peux-tu"],
  ["Olimpia Splendid Air Pro 14 HP ou puis je l’acheter ?", "puis je", "puis-je"],
  ["Et va il nous aider ?", "va il", "va-t-il"],
  ["Bonjour, peux-tu me dire où il est ?", null, null],
  ["Il faut que tu manger avant de partir.", "manger", "manges"],
  // Signalé depuis l'extension (1.3.0) : « contrôle technique, ... » signalé hors mode exigeant (virgule avant les points de suspension).
  ["(alcool, vitesse, contrôle technique, ...)", null, null],
  ["Pommes, poires, …", null, null],
  // Signalé depuis l'extension (1.3.0) : « infractionniste » (qui commet des infractions, sécurité routière) soulignait et proposait « in fractionniste ».
  ["Conducteur infractionniste.", null, null],
  ["Les conducteurs infractionnistes ont été verbalisés.", null, null],
  ["Ces infractionnistes récidivent souvent.", null, null],
  ["Une politique inflationniste.", null, null],
  // Signalé depuis l'extension (1.4.0) : « steelbooks » (boîtiers métal de DVD et Blu-ray) soulignait et proposait « steenboks ».
  ["Je suis même pas étonné quand tu vois l'état des steelbooks commandés chez eux .", null, null],
  ["J'ai acheté le steelbook collector.", null, null],
  ["Ce Steelbook est magnifique.", null, null],
  // Signalé depuis l'extension (1.4.0) : « bugné de partout » (« bugner », cabosser, en Suisse romande, Savoie, région lyonnaise) soulignait et proposait « bugne ».
  ["Le capot est bugné de partout.", null, null],
  ["J'ai bugné la voiture en reculant.", null, null],
  ["Ma portière est toute bugnée.", null, null],
  ["Le jeu a bugué hier soir.", null, null],
  // Signalé depuis l'extension (1.4.0) : « à plusieurs égards tout à fait infondées » soulignait « infondées » (accordé avec « égards »).
  ["Ces craintes sont peut-être à plusieurs égards tout à fait infondées, et il ne me reste qu'à me jeter à l'eau.", null, null],
  ["Cette décision est à certains égards tout à fait justifiée.", null, null],
  ["Ces mesures, à bien des égards, restent insuffisantes.", null, null],
  // Signalé depuis l'extension (1.4.0) : « Les années passées, différents projets se sont esquissés » proposait « esquissées » (accord avec « années »).
  ["Les années passées, différents projets se sont esquissés au gré de mes lectures et de mes lubies, mais depuis deux ans, un sujet commence à se dessiner de façon plus claire.", null, null],
  ["Les années passées, plusieurs projets se sont succédé.", null, null],
  ["Les fleurs, cette année, sont arrivés en avance.", "arrivés", "arrivées"],
  // Signalé depuis l'extension (1.4.0) : « la garantie constructeur » proposait « constructrice ».
  ["Pourriez-vous m'indiquer les démarches pour bénéficier de la garantie constructeur de cinq ans que vous avez évoquée ?", null, null],
  ["Les pièces constructeur sont garanties deux ans.", null, null],
  ["La relation client est essentielle.", null, null],
  // Signalé depuis l'extension (1.4.0) : « Certaiment » proposait « Vertement », sans « Certainement ».
  ["Certaiment pas moi en tout cas.", "Certaiment", "Certainement"],
  ["Il a certaiment raison.", "certaiment", "certainement"],
  ["C'est probablment vrai.", "probablment", "probablement"],
  // Signalé depuis l'extension (1.4.0) : « elles sont juste plus chere » proposait « cherré » avant « chère » (et pas « chères »).
  ["Si t'en trouve une nickel ça va, mais elles sont juste plus chere pour rien", "chere", "chères"],
  ["Elle est chere.", "chere", "chère"],
  ["Elles sont trop chere.", "chere", "chères"],
  // Signalé depuis l'extension (1.5.0) : « ça et là des notes » proposait « est » pour « et » au lieu de « çà et là ».
  ["On trouvera d’ailleurs ça et là des notes laissées par des survivants, plus ou moins désabusés, parfois avec un code ou un indice.", "ça et là", "çà et là"],
  ["On trouvera çà et là des notes laissées par des survivants.", null, null],
  ["Des maisons étaient dispersées çà et là dans la vallée.", null, null],
  ["Il et là depuis hier.", "et", "est"],
  // Signalé depuis l'extension (1.5.0) : « tarif plancher (hors promo) » proposait « planché ».
  ["Pour la modique somme de 7€, tarif plancher (hors promo), pour lequel il est généralement impossible de trouver des FPS de qualité, on nous lance une proposition intéressante.", null, null],
  ["Pour 2 €, prix plancher, on signe tout de suite.", null, null],
  ["Le gouvernement a relevé le taux plancher.", null, null],
  // Signalé depuis l'extension (1.5.1) : « Si vous cherchez une praticienne…, je serais ravie d'en faire partie » proposait « serai » (conditionnel de politesse).
  ["Si vous cherchez une praticienne de confiance, ou une seconde adresse quand la vôtre est complète en haute saison, je serais ravie d'en faire partie.", null, null],
  ["Si vous avez des questions, je serais heureux d'y répondre.", null, null],
  ["Si vous acceptez, je vous serais très reconnaissant de me répondre rapidement.", null, null],
  ["Si tu viens demain, je serais ravi.", "serais", "serai"],
  // Signalé depuis l'extension (1.5.0) : « J'imagine bien que vous ne vous engagez plus » proposait « engagiez » (« bien » va avec « imagine », ce n'est pas « bien que »).
  ["J'imagine bien que vous ne vous engagez plus dans l'encadrement de thèses et que j'ai loupé le coche sur ce plan-là.", null, null],
  ["Je sais bien que tu es fatigué.", null, null],
  ["On voit bien qu'il a raison.", null, null],
  ["Il est venu bien qu'il est malade.", "est", "soit"],
  // Signalé depuis l'extension (1.5.1) : « tout ça et c'est uniquement jusqu'au 30 novembre » proposait « est » pour « et ».
  ["Oui, oui, tout ça et c'est uniquement jusqu'au 30 novembre.", null, null],
  ["Il y a le pain, le vin, tout ça et c'est tout.", null, null],
  ["On fait ça et c’était réglé.", null, null],
  ["Ça et vraiment nul.", "et", "est"],
  // Signalé depuis l'extension (1.5.1) : « en format découverte » proposait « découvert » (offre découverte, nom en apposition).
  ["-30% sur toutes nos routines en format découverte !", null, null],
  ["Profitez de nos offres découverte.", null, null],
  ["Le pack surprise est arrivé.", null, null],
  ["Le trésor découverte hier était caché.", "découverte", "découvert"],
  // Signalé depuis l'extension (1.5.1) : « si on ajoute une option, il pourrait profiter… » proposait « pourra » (verbe modal au conditionnel : éventualité, conseil).
  ["Si on ajoute une option, il pourrait profiter de cette proposition de devis pour finalement tout résilier.", null, null],
  ["Si tu as mal, tu devrais consulter un médecin.", null, null],
  ["S'il pleut demain, il faudrait rentrer les chaises.", null, null],
  ["Si tu as le temps, je voudrais te parler.", null, null],
  ["Si tu viens ce soir, on mangerait ensemble.", "mangerait", "mangera"],
  // Signalé depuis l'extension (1.5.1) : « les baguettes de porte faut se les installer soi-même » proposait « faillent » (« (il) faut » familier, impersonnel).
  ["Ahhhh et comme les Tesla, les baguettes de porte faut se les installer soi-même après la livraison !", null, null],
  ["Les enfants faut les surveiller.", null, null],
  ["Les papiers fallait les remplir avant.", null, null],
  ["Ils faut partir maintenant.", "Ils", "Il"],
  // Signalé depuis l'extension (1.5.2) : « faire cela en présentiel » proposait « celer » (« cela » est le pronom, pas le verbe « celer »).
  ["Concernant le tuto, ça peut être sympa de faire cela en présentiel de se prendre un café par la même occasion.", null, null],
  ["Je voudrais voir cela de plus près.", null, null],
  ["Il faut cela pour réussir.", null, null],
  ["Je l'ai vu partit hier.", "partit", "partir"],
  // Signalé depuis l'app Windows (0.7.0) : « moi je suis tisane » proposait « tisané » (« être » + nom : « je suis plutôt thé », familier).
  ["D’autres résignés auraient vidé une deux canettes de cervoise, moi je suis tisane alors va pour le liquide jaunâtre.", null, null],
  ["Le soir, moi je suis tisane.", null, null],
  ["Toi tu es bière, lui il est tisane.", null, null],
  ["Je suis fatigue ce soir.", "fatigue", "fatigué"],
  // Signalé depuis l'extension (1.5.2) : « l'Education nationale » n'était pas souligné (un mot en majuscule au milieu de la phrase passait pour un nom propre).
  ["Il travaille au ministère de l’Education nationale.", "Education", "Éducation"],
  ["Le Ministère de l’Equipement a répondu.", "Equipement", "Équipement"],
  ["Le joueur Eden Hazard est blessé.", null, null],
  ["Il dîne avec Elise et Etienne.", null, null],
  ["Le livre est paru chez Pearson Education en 2003.", null, null],
  // Signalé depuis l'extension (1.5.2) : « qui aident FreeCorrector a s'améliorer » n'était pas souligné (un nom en CamelCase est masqué comme du code, et la règle « a » + infinitif était écartée à côté d'un masque).
  ["Merci pour votre soutien et vos précieux signalements qui aident FreeCorrector a s'améliorer constamment", "a", "à"],
  ["Ce tutoriel aide LibreOffice a progresser.", "a", "à"],
  ["FreeCorrector a corrigé la faute.", null, null],
  ["Il a présenté le projet à VivaTech sur scène.", null, null],
  // Signalé depuis l'extension (1.5.3) : « comment le mettre en marche » proposait « maître » (« le » est le pronom devant l'infinitif).
  ["Je ne savais réellement pas comment le mettre en marche, le bouton étant particulièrement difficile à repérer puisqu'il se trouve dissimulé derrière le radiateur.", null, null],
  ["Il faut le mettre au frigo.", null, null],
  ["Je vais leur mettre la pression.", null, null],
  ["Tu peux le mettre sur la table ?", null, null],
  ["Avec le mettre, on a bien travaillé.", "mettre", "maître"],
  // Signalé depuis l'extension (1.5.3) : « sans savoir toute la portée » proposait « porter » (« la portée » est le nom, pas un participe).
  ["J'ai vraiment été attiré par le côté enquête sans savoir toute la portée politique, critique et historique.", null, null],
  ["Il ne sait pas la durée du voyage.", null, null],
  ["Il sait l'entrée du parc par cœur.", null, null],
  ["Elle sait la mangée sans problème.", "mangée", "manger"],
  // Signalé depuis l'extension (1.5.3) : « des ejux » proposait « eux » sans « jeux » (deux premières lettres inversées).
  ["Claude est une IA très puissante, elle peut créer des ejux (ex : Minecraft).", "ejux", "jeux"],
  ["Les ejunes sont partis tôt.", "ejunes", "jeunes"],
  ["Il a pirs le train de nuit.", "pirs", "pris"],
  ["Il aime les jeux vidéo.", null, null],
  ["Ce sont eux qui ont gagné.", null, null],
  ["Les jeunes jouent aux jeux de société.", null, null],
  // Signalé depuis l'extension (1.5.3) : « andragogie » (la pédagogie pour adultes) était un mot inconnu.
  ["andragogie = pour adulte, concret/abstrait.", "andragogie", "Andragogie"],
  ["Andragogie = pour adulte, concret/abstrait.", null, null],
  ["L'andragogie s'appuie sur l'expérience des apprenants.", null, null],
  ["Une approche andragogique de la formation.", null, null],
  ["Les principes andragogiques de Knowles.", null, null],
  // Signalé depuis l'extension (1.5.3) : « les méthodes expositives » proposait « ex positives » (méthode où l'enseignant expose).
  ["Les méthodes expositives", null, null],
  ["La méthode expositive convient aux grands groupes.", null, null],
  ["Un cours expositif suivi d'exercices.", null, null],
  ["Des exposés expositifs et des ateliers.", null, null],
  // Signalé depuis l'extension (1.5.3) : « un @NHoonited a qui la refourguer » proposait « l'a refourgué » (la faute est « a » → « à »).
  ["Je trouverais bien un @NHoonited a qui la refourguer !", "a", "à"],
  ["Je trouverai bien quelqu'un a qui la donner.", "a", "à"],
  ["Je trouverai bien quelqu'un à qui la refourguer.", null, null],
  ["Ce qu'il a qui manque, c'est du temps.", null, null],
  ["Elle a qui elle veut à ses côtés.", null, null],
  // Signalé depuis Firefox 1.5.6 : « avenue » d'une adresse, accordé avec le nom d'avant (« avenu »).
  ["Accès portail avenue Leclerc LV1", null, null],
  ["Accès portail avenue de la République", null, null],
  ["Parking allée des Tilleuls", null, null],
  ["Le chemin avenue est fermé.", "avenue", "avenu"],
  // Signalé depuis l'extension (1.5.6) : « Meme » sans accent proposait l'ordinal romain « Mᵉ » au lieu de « Même ».
  ["Meme sur le brancard il a gardé sa casquette", "Meme", "Même"],
  ["Memes causes, mêmes effets.", "Memes", "Mêmes"],
  ["Ce Mème est drôle.", null, null],
  ["Les Mèmes du jour circulent vite.", null, null],
  ["Le Veme siècle.", "Veme", "Vᵉ"],
  // Signalé depuis l'extension (1.6.0) : « nous sommes arrivés l'année dernière » proposait « arrivé » (et « arrivé » proposait « arrivés »).
  ["Effectivement, nous sommes arrivé l'année dernière.", "arrivé", "arrivés"],
  ["Effectivement, nous sommes arrivés l'année dernière.", null, null],
  ["Vous êtes partis la semaine dernière.", null, null],
  ["Nous sommes devenus des amis.", null, null],
  ["Elle s'est mariée l'année dernière.", null, null],
  ["Nous nous sommes mariés l'été dernier.", null, null],
  ["Elles se sont vues la veille.", null, null],
  ["Nous nous sommes lavés les mains.", "lavés", "lavé"],
  ["Elle s'est lavée les mains.", "lavée", "lavé"],
];
