# Quick wins, Assistant RH et innovation : prise de position avant la soutenance

> product-owner, 19/11/2026. **Aucun code.** Reprend et durcit `revue-recette-utilisateur.md` (la « revue »), `assistant-copilote-v2.md` (le « copilote V2 »), D-079 à D-089. Ce n'est pas une extension de périmètre : on améliore l'existant (D-089 : aucun nouveau module majeur).
> **Contraintes tenues** : aucune migration Supabase, aucun nouvel écran, aucun droit modifié côté serveur, 1056 tests à garder verts.
> **Limites honnêtes** : je n'ai pas vu l'application tourner (code et documents seulement). Les heures sont des estimations. **Hypothèse de capacité : environ 15 h de développement par semaine plus 5 h de recette**, soit une centaine d'heures jusqu'au 03/01 ; l'équipe corrige si c'est faux et le plan se décale d'autant. Complexité : S = 1 à 2 h, M = 3 à 6 h, L = 7 h et plus.
> **Ma conviction en une phrase** : pour la soutenance, on gagne plus à rendre l'existant **visiblement soigné et guidé** (bulle, accueil par rôle, fiche Talent, navigation expliquée par Jules) qu'à montrer cinq idées d'innovation à moitié vraies.

---

## 1. Décisions fermes sur les sujets de la recette

Détail, cas limites et droits : voir la revue (numéros de section entre parenthèses). Ici, seulement ma décision.

| # | Sujet | Diagnostic | Classe | Bénéfice | Impact métier | Cplx | Risque | **Décision** |
|---|---|---|---|---|---|---|---|---|
| 4 | Bulle tronquée au changement de vue | Conteneur avec `transform` qui piège le `fixed` (confirmé dans le code) | **Bug V1** | Fort : visible à chaque démo | Aucun | S 1 h | Nul | **Je développerais aujourd'hui**, avant tout le reste, avec cas de recette à 1280 et 390 px |
| 1 | « Recrutement » côté collaborateur | Page = offres publiées seulement ; « Postuler » n'existe pas (RG-REC-22) | Amélioration V1 | Moyen, visible | Aucun | S 1,5 h | Faible (deux noms selon le rôle) | **Je développerais** « Offres ouvertes ». **J'abandonnerais** « Mobilité », « Carrières », « Opportunités » avant V4 : promesse non tenue |
| 7 | Infos Talent sur la fiche vue par le RH | Statut, campagne en cours, dernier entretien absents | Amélioration V1 | **Le plus fort de la recette** : « où en est cette personne » sans quitter la fiche | Faible | M 5 h | Moyen (statut lu comme un reproche) | **Je développerais** la version allégée, libellés neutres, sans potentiel ni 9-box. **Je repousserais** « prochain attendu » et « professionnel » (règle non posée par rh-metier : on n'invente pas) |
| 2 | Le RH voit son propre entretien en vue RH | Incohérence de principe, **pas une fuite** (le serveur masque déjà le potentiel) | Amélioration V1 | Faible à moyen (explication au jury) | Faible | S/M 3 h | **Moyen : touche menus, liens, notifications, tests, à 6 semaines du gel** | **Je repousserais** (durcissement par rapport à la revue, qui disait P2). Le bénéfice est pour le discours, pas pour l'utilisateur. À assumer en L4 comme limite connue ; à reprendre seulement si tout le reste est livré le 27/12 |
| 3 | Campagnes manuelles | 5 saisies, mais le vrai manque est « quoi lancer » | V1.1 | Moyen | Conformité (rappel des 3 types) | M 4 h (version légère) | Faible si dates présentées comme suggestions | **Je développerais en fin de lot** : 4 choix de départ qui préremplissent le formulaire existant. **J'abandonnerais** la bibliothèque de modèles (écran de plus), la campagne « période d'essai » et le cycle automatique |
| 5.1 | Refus en masse | **Existe déjà** à la clôture d'offre (RG-REC-15) | V1.1 | Moyen (rassure) | Aucun | S 2 h | Faible | **Je développerais** seulement la liste nominative dans la confirmation. **J'abandonnerais** le refus par sélection multiple (volume de démonstration nul, risque d'erreur de masse) |
| 5.2 | E-mails de refus | Aucun service d'envoi ; candidats fictifs | V3+ | Moyen | Fort risque RGPD | Envoi : L 12-20 h | **Élevé** (fournisseur, domaine, vraies adresses) | **J'abandonnerais l'envoi.** **Je développerais** le modèle de message à copier (M 4 h), sans jamais reprendre le commentaire interne |
| 5.3 | Vivier | Décidé « pas de vivier » (S-REC-09) | V3+ | Faible à 100 salariés | Nouvelle finalité RGPD, profilage | L+ 20 h | **Très élevé** | **J'abandonnerais** pour la V1. Rien à montrer, risque de se faire attaquer |
| 6 | Recherche dans Talent / Entretiens | Aucune recherche dans les listes ; filtre « Service » seul | V1.1 | Moyen (listes de 40 lignes) | Aucun | S/M 3 h | Faible (filtre navigateur sur lignes déjà autorisées) | **Je développerais** sur les listes (nom, prénom, service). **J'abandonnerais** la recherche dans la 9-box |
| 8 | UX et identité | Icônes détournées, barre du bas à 6 entrées, bulle, pas de raccourci clavier | V1 | Fort en démonstration (mobile) | Aucun | 3 h + 2 h + 2 h | Faible | **Je développerais** : icônes, barre du bas à 5 entrées, raccourci de recherche. **J'abandonnerais** toute refonte (couleur, nom, police, mascotte, mode sombre) |

**Arbitrage de fond** : je classe la bulle, « Offres ouvertes » et la fiche Talent comme « anomalies de recette » pour passer le gel D-089. Le reste (icônes, 5 entrées, recherche, modèles de refus, campagnes) est de **l'amélioration UX sans règle ni droit modifié** : à faire valider en une ligne par l'équipe dans `decisions.md`, sinon on triche avec le gel.

---

## 2. Quick wins priorisés

Légende : **Vis.** = parmi les plus **visibles** en démonstration ; **Util.** = parmi les plus **utiles** à l'utilisateur ; **Rap.** = parmi les plus **rapides** pour l'effet obtenu. Un point (●) = oui. Aucun ne demande de migration.

### Palier 1 : Quick wins (moins de 2 h)

| Réf. | Amélioration | Vis. | Util. | Rap. | Heures | Droits | Risque |
|---|---|---|---|---|---|---|---|
| Q1 | Corriger la bulle du changement de vue (retirer le conteneur, rendre le message directement) | ● | ● | ● | 1 | Aucun | Nul. **Ne jamais couper** |
| Q2 | « Offres ouvertes » pour le collaborateur (menu, barre du bas, titre, textes de l'assistant, tests de navigation) | ● | | ● | 1,5 | Inchangés | Faible |
| Q3 | **Raccourci « / » ou Ctrl+K** : met le curseur dans la recherche de l'accueil, et depuis une autre page renvoie à l'accueil avec le curseur dans la recherche. Réutilise la recherche existante (D-083, pages déjà filtrées par vue côté serveur) | ● | | ● | 2 | Aucun nouveau : la recherche garde ses contrôles | Faible. Impression « Linear / Notion » pour presque rien |
| Q4 | Barre du bas du RH à 5 entrées (Imports reste sur ordinateur, accessible depuis Collaborateurs) | ● | | ● | 2 | Aucun | Faible. **Touche D-076 : une ligne d'accord de l'équipe** |
| Q5 | **État positif sur l'accueil RH** : quand aucune bannière d'import n'est à traiter, Jules dit « Tout est à jour » plutôt qu'un accueil vide (`BannieresRh` ne rend rien aujourd'hui) | ● | | ● | 1,5 | Vue RH seulement, comme aujourd'hui | Nul |
| Q6 | Vocabulaire unifié : « Entretiens » partout (« Talent & Performance » reste le nom de l'écran de documents), pluriels et messages relus | | ● | ● | 1 | Aucun | Nul ; tests de libellés à mettre à jour |
| Q7 | Passe visuelle de **toutes les pages à 390 px sur l'URL publique** et rejeu de la recette graphique (D-088) | ● | ● | | 2 | Trois rôles | Nul. **Ne jamais couper** |

Total palier 1 : **11 h**.

### Palier 2 : Valeur élevée (moins d'une journée)

| Réf. | Amélioration | Vis. | Util. | Rap. | Heures | Droits | Risque |
|---|---|---|---|---|---|---|---|
| V1 | **Fiche Talent allégée** sur la fiche collaborateur (statut, campagne en cours, dernier entretien ; calcul côté serveur après le contrôle de périmètre existant) | ● | ● | | 5 | Mêmes périmètres que `blocEntretiensFiche` ; jamais de potentiel ni 9-box | Moyen : statut neutre, test avec 3 rôles et appel direct |
| V2 | **Icônes du menu** dédiées (personnes, absences, offres, entretiens, import) | ● | | ● | 3 | Aucun | Faible : le libellé texte reste, accessibilité inchangée |
| V3 | **« À faire maintenant »** sur l'accueil par rôle (voir section 4, Next Best Action minimal) | ● | ● | | 7 | Services existants uniquement | Moyen : ne pas ajouter un bloc de plus, **remplacer** des bannières |
| V4 | États vides homogènes (Jules, une phrase, une action) : 51 usages repérés dans 20 fichiers, harmoniser les 6 écrans les plus vus (absences, offres, candidats, entretiens, calendrier, statistiques) | ● | | | 4 | Aucun | Faible |
| V5 | Recherche de personne dans les listes d'entretiens (filtre navigateur) | | ● | | 3 | Lignes déjà autorisées | Faible. Nom, prénom, service, **jamais le contenu d'un entretien** |
| V6 | Modèle de message de refus à copier (deux modèles, bouton Copier, « Relis avant d'envoyer ») | ● | ● | | 4 | RH et manager rattaché, comme le refus | Faible. Jamais de motif interne dans le texte |
| V7 | Liste nominative dans la confirmation de clôture d'offre | | ● | ● | 2 | Inchangés | Faible |
| V8 | Campagnes : 4 choix de départ qui préremplissent le formulaire | | ● | | 4 | RH seul, comme aujourd'hui | Faible : dates = suggestions, pas obligations légales |

Total palier 2 : **32 h**.

### Palier 3 : Gros chantiers (plus d'une journée)

| Réf. | Amélioration | Vis. | Util. | Rap. | Heures | Droits | Risque | Décision |
|---|---|---|---|---|---|---|---|---|
| G1 | **Jules Copilot, lot court** (section 3) | ● | ● | | 25 | Rôle et vue relus avant toute lecture | Moyen | **Je développerais** |
| G2 | Aide contextuelle sur chaque écran (copilote V2 §6.6) | | | | 28 | Idem | Moyen | **J'abandonnerais** avant soutenance : 23 écrans de fiches, aucun test de recette possible en ligne dans le temps |
| G3 | Diagnostics (« pourquoi ma demande est refusée ? », nom du valideur) | ● | ● | | 17 | Lit des données personnelles | **Élevé** : le plus risqué de la V2 (40/50 seulement, RGPD 3/5) | **Je repousserais** à V2.1 |
| G4 | Actions guidées (`?type=RTT`, formulaire prérempli) | ● | | | 19 | Paramètre d'adresse à revalider | Moyen | **J'abandonnerais** : touche les formulaires d'absence, noyau du socle obligatoire |
| G5 | Envoi d'e-mails, vivier, palette de commandes complète | | | | 12 à 20 h chacun | | Élevé | **J'abandonnerais** |

---

## 3. Assistant RH : ce qui est faisable avant la soutenance

**Principe de livraison** : on étend le registre existant (`src/lib/assistant/intentions.ts`) avec des **fiches fixes**. Même ordre de contrôles que `poserQuestion` (texte valide, limite de débit, sujets interdits, intention, **rôle et vue avant toute lecture**, réponse, journal sans texte). Une fiche = texte de 3 phrases au plus **par rôle**, un lien pris dans la liste du menu (`navigation.ts`), une source citée. Aucune donnée personnelle, aucun service appelé : les fiches n'accèdent à rien. Le journal reçoit un code de fiche (le champ est du texte libre) ; il ne bloque jamais la réponse (`noter` avale l'erreur), donc **aucune migration** : si la table du journal n'existe pas en ligne, l'assistant marche quand même, mais la journalisation n'est pas démontrable (à dire à l'équipe).

**Trois pièges que j'ai trouvés dans le code actuel, à traiter avant d'écrire une seule fiche** :

| Piège | Pourquoi c'est grave | Parade |
|---|---|---|
| « Comment est calculée la **9-box** ? » contient le radical `box`, qui déclenche déjà `TALENTS_FORT_POTENTIEL` : Jules **listerait des personnes** au lieu d'expliquer | Fuite de donnée de potentiel dans une question de processus | Groupes plus précis (`box` + `calcul`) ; test « chaque question exemple retrouve **sa** fiche » (le plus précis l'emporte déjà : `meilleure.score`) |
| « Où créer une **offre** ? » tombe sur `RECRUTEMENTS_EN_COURS` (groupe `offre` seul) ; « candidat », « objectif », « campagne » idem | Mauvaise réponse, ou liste de données à la place d'un lien | Même parade ; groupes à 2 radicaux au moins pour les fiches |
| La liste `INTERDITS` contient « arret », « motif », « maladie » : « pourquoi ma demande est refusée, quel motif ? » reçoit la réponse neutre | Utile : c'est le comportement voulu pour le diagnostic. Mais **« Comment déclarer un arrêt ? » reste neutre** aussi | Je ne touche pas à `INTERDITS` avant la soutenance : l'exception « arrêt » est un arbitrage à l'équipe, pas un quick win |

### Navigation : « où trouver, comment y accéder »

| Point | Contenu |
|---|---|
| **Livrable en un lot court** | 8 fiches : créer une offre ; retrouver un entretien ; voir mes objectifs ; où est mon solde ; valider les demandes de mon équipe ; où voir mon équipe ; où importer le fichier ; où voir les statistiques de recrutement. Texte et lien **différents par rôle**, lien toujours pris dans la liste du menu de la personne |
| **Contrôles** | Un lien vers une rubrique que la personne ne voit pas n'est **jamais** proposé ; hors rôle ou hors vue = « Je n'ai pas cette information pour toi. » (identique à une donnée absente) |
| **Trop risqué** | « Où modifier les informations d'un collaborateur ? » (réponse honnête mais sensible : la fiche est en lecture seule) ; liens avec paramètres (`?type=RTT`, onglet par nom) ; tout lien dépendant d'un identifiant |
| **Heures** | Socle 7 h (type de fiche, extension du registre, filtre de liens par menu, affichage dans `/assistant`) + 8 fiches 5 h = **12 h** |
| **Tests** | Les 3 rôles posent chaque question : réponse attendue ou neutre ; chaque lien existe dans le menu du rôle ; pas de collision avec les 8 intentions actuelles ; vue Collaborateur d'un RH = réponses d'un collaborateur |

### Processus : « comment faire, que signifie »

| Point | Contenu |
|---|---|
| **Livrable en un lot court** | **8 fiches** : GTA (poser un congé ; types d'absence ; comment sont comptés les jours ; annuler une absence), Recrutement (avancer un candidat ; qui peut consulter une candidature), Talent (que signifie « Vu et pris connaissance » ; statuts d'un entretien). Textes repris mot pour mot des règles appliquées par le code |
| **Contrôles** | Aucune écriture, aucune lecture ; une fiche cite sa règle (RG-xx) et un test vérifie que la source existe dans `docs/` |
| **Trop risqué** | Règles encore marquées « Proposée » (principe 11 du copilote V2 : on n'enseigne pas une règle non appliquée) ; « 9-box : comment est-elle calculée » (collaborateur : neutre obligatoire) ; tout diagnostic (« pourquoi ma demande est refusée ») ; dates écrites en langage libre |
| **Heures** | 8 fiches 6 h (relecture rh-metier comprise) |
| **Tests** | Texte de la fiche = règle citée ; un collaborateur reçoit la réponse neutre pour les fiches Recrutement candidatures et Talent ; aucun nom, aucun mot interdit (test automatique) |

### Permissions : « pourquoi visible ou caché »

| Point | Contenu |
|---|---|
| **Livrable en un lot court** | **4 fiches générales seulement** : « À quoi sert la vue Collaborateur ? » ; « Que peut faire un manager ? » ; « Qui voit mes absences ? » (« Absent(e) » sans type) ; « Qui voit ma fiche ? » (à confronter à la matrice des droits avant publication) |
| **Contrôles** | Réponses écrites pour le profil qui demande, sans lister ce qu'il ne voit jamais. Question sur une information précise = réponse neutre |
| **Trop risqué (je l'écarte)** | « **Pourquoi n'ai-je pas accès à cette information ?** » (confirmerait l'existence de la donnée, principe 8 du copilote V2) ; « Quelles informations sont réservées au RH ? » (cartographie des droits offerte à tout le monde) ; toute explication portant sur une personne ou un élément précis |
| **Heures** | **3 h** de fiches + 4 h de recette CT-AST élargie (même question, 3 rôles, réponses comparées) = **7 h** |
| **Tests** | Pour chaque fiche, comparaison des réponses des 3 rôles ; une rubrique invisible pour un rôle produit la réponse neutre, **identique octet pour octet** à une question inconnue |

**Total du lot Jules Copilot court : 12 + 6 + 7 = 25 h**, 20 fiches. C'est 14 % des 184 h du copilote V2 (et les 2 familles les plus rentables : navigation et processus, 44/50). **Ordre de coupe** : permissions d'abord, puis processus Talent, puis processus Recrutement. La navigation seule (12 h) est déjà démontrable.

**Je ne développerais pas** avant la soutenance : « Pose ta question sur cet écran » dans l'en-tête (28 h), diagnostics, actions guidées, nom du valideur, mémoire de conversation.

---

## 4. Innovation

Notes /5 (complexité : 5 = très simple ; faisabilité : 5 = tient sans risque avant le 10/01). Total /20.

| Idée | Valeur produit | Innovation | Complexité | Faisabilité avant soutenance | **Total /20** | Verdict |
|---|---|---|---|---|---|---|
| **Next Best Action** (« À faire maintenant » par rôle) | 5 | 4 | 4 | 4 | **17** | **À tenter** (n° 1) |
| **Jules Copilot** (navigation et compréhension) | 4 | 3 | 3 | 4 | **14** | **À tenter** (n° 2) |
| **Palette / raccourci de recherche** (extension de Jules Copilot, Q3) | 3 | 3 | 5 | 5 | **16** | **À tenter** (n° 3, 2 h) |
| **People Insights** (alertes et analyses RH) | 4 | 4 | 2 | 2 | **12** | Repousser (V3) |
| **Skills & Mobility** | 3 | 4 | 1 | 1 | **9** | Repousser (V4) |
| **Career Copilot** | 3 | 4 | 1 | 1 | **9** | Repousser (V5) |

### Fiche par idée

| Idée | Version « démonstrable » avant soutenance | Meilleur ratio impact / temps | Pourquoi pas plus |
|---|---|---|---|
| **Next Best Action** | Une carte « À faire maintenant » en haut de l'accueil : **3 lignes au plus**, chacune un lien. Collaborateur : brouillon non envoyé, entretien à signer, congé à venir. Manager : demandes à valider, entretiens à réaliser, offre à traiter. RH : lignes d'import à corriger, campagne incomplète, candidat présélectionné sans entretien. **Règles fixes écrites dans le code** (ordre de priorité figé), alimentées par les services déjà utilisés par les bannières actuelles (`resumeAccueil`, `AccueilEntretiens`, `RappelEntretiens`, `rappelsCollaborateur`) | **Le meilleur de toute la liste** : donne enfin un vrai accueil au RH (QTB-04 absent, accueil RH = bannières seulement) et réduit les clics du manager (un lien au lieu de trois blocs). Les données existent, le serveur contrôle déjà tout | **Le piège** : empiler un bloc de plus. Il doit **remplacer** les bannières qu'il regroupe, sinon on va à l'encontre de l'objectif −20 à −30 % ; et « suggestion » ne veut pas dire « décision » : aucun score, aucun classement de personnes. 7 h |
| **Jules Copilot** | Le lot court de la section 3 (20 fiches) plus 3 questions suggérées par rôle sur la carte de Jules de l'accueil | Navigation d'abord (12 h) | « Poser une question à Jules » est déjà **la même chose** : ce n'est pas une innovation de plus, c'est le même chantier ; ne pas la compter deux fois. Sans IA : il faut le dire au jury avant qu'il le demande |
| **Palette / raccourci** | Q3 : « / » ou Ctrl+K sur l'accueil | 2 h pour l'image « moderne » | Rien de plus : pas de commandes, pas d'actions |
| **People Insights** | **Aucune version sûre.** La seule trace défendable est déjà dans V1 : la fiche Talent allégée (statut d'entretien) | Aucun | Alertes sur des personnes = **profilage** (RGPD, esprit RG-REC-27), règles de seuil non posées (2 ans, 6 ans), pas de données de tendance sans migration. Un faux « insight » sur des données fictives se voit en soutenance |
| **Skills & Mobility** | Aucune | Aucun | **Aucune donnée de compétences par collaborateur** n'existe (seules les offres ont des compétences) ; « Postuler » n'existe pas (RG-REC-22) ; il faudrait des tables, donc des migrations |
| **Career Copilot** | Aucune | Aucun | Idem : pas de parcours, pas de données de souhaits exploitables hors entretien. Un copilote carrière sans données = texte générique, risque « gadget » |

### Ma recommandation d'ensemble : 3 innovations maximum

| Rang | Innovation | Heures | Plan de repli |
|---|---|---|---|
| 1 | **À faire maintenant** (NBA minimal, V3) | 7 h | Si le 04/12 elle n'est pas stable : **version collaborateur seulement** (3 h, données déjà prêtes), sinon abandon et on garde les bannières actuelles inchangées |
| 2 | **Jules Copilot lot court** (G1, navigation puis processus) | 25 h (12 h pour la navigation seule) | Coupe dans l'ordre : permissions, Talent, Recrutement, puis GTA ; **garder au minimum 8 fiches de navigation** (12 h). Si les 12 h ne sont pas en ligne le 27/12 : on ne publie rien, `/assistant` reste à ses 8 intentions |
| 3 | **Raccourci de recherche** (Q3) | 2 h | Retiré sans conséquence (aucune autre fonction n'en dépend) |

**Total : 34 h**, soit un tiers de la capacité. Je n'en mets pas une quatrième : People Insights, Skills & Mobility et Career Copilot se **présentent en roadmap** (V3, V4, V5), avec la raison honnête (données absentes, RGPD), ce qui est plus crédible qu'une démo creuse.

### Idées de l'équipe qui me semblent mauvaises ou peu rentables

| Idée | Mon verdict | Pourquoi |
|---|---|---|
| **Pourquoi je ne vois pas telle information ?** (assistant, permissions) | **Mauvaise.** J'abandonnerais | Expliquer un refus, c'est confirmer qu'il y a quelque chose derrière. Notre force est la réponse neutre identique |
| **Aide contextuelle sur 23 écrans** | Peu rentable : 28 h pour des textes que personne ne lira en soutenance | Le jury ouvrira 5 écrans, pas 23 |
| **Diagnostics de l'assistant** (« pourquoi mon congé est refusé ») | Dangereux avant soutenance | Seule fonction de l'assistant qui **lit des données personnelles** ; elle est la plus exposée à une fuite et la moins démontrable sans les migrations |
| **Skills & Mobility, Career Copilot** | Séduisants, vides | Pas de données ; les montrer maintenant crée des promesses que la recette ne pourra pas vérifier |
| **People Insights** | Idée juste, mauvais moment | Premier risque RGPD du produit (profilage de personnes) ; le jury C3 évalue l'esprit critique, pas le nombre d'alertes |
| **Renommer en « Opportunités / Mobilité / Carrières »** | Mauvaise tant que « Postuler » n'existe pas | Promesse non tenue, la soutenance le verrait |
| **Cycle annuel automatique** | Mauvaise | 100 notifications sans décision humaine |
| **Mon entretien en vue Collaborateur** (ma propre revue, P2) | **Je me corrige : à repousser** | Zéro gain utilisateur, risque de régression, aucun jury ne le demandera |
| **Icônes : je suis tenté d'en faire trop** | À borner | 3 h, pas une charte d'icônes |

---

## 5. Plan d'exécution recommandé (19/11 au 10/01)

Chaque semaine : développement d'abord, **recette en ligne à chaque fin de lot** (testeur-qa, 3 rôles, 390 px). Heures de développement, recette comprise dans la marge de 20 %.

| Semaine | Dates | Contenu | Heures | Jalon |
|---|---|---|---|---|
| S0 | 19 → 22/11 | Q1 bulle, Q2 Offres ouvertes, Q6 vocabulaire, Q5 état positif RH | 5 | Bug de démo corrigé, **un commit sain tagué** |
| S1 | 23 → 29/11 | Q4 barre à 5 entrées, Q3 raccourci, V2 icônes, V1 fiche Talent | 13 | Fiche Talent testée avec les 3 rôles |
| S2 | 30/11 → 06/12 | V3 « À faire maintenant », V4 états vides | 11 | NBA validée en ligne le 04/12 (sinon repli) |
| S3 | 07 → 13/12 | G1 : socle et 8 fiches de navigation ; Q7 passe 390 px | 14 | **Version stable tagguée pour le 15/12** |
| **15/12** | **Point de suivi** | On montre l'existant stable ; **aucune fonction nouvelle livrée dans la semaine précédente** sans recette | 0 | Questions à l'enseignant ; brouillon L1 prêt |
| S4 | 14 → 20/12 | G1 : 8 fiches processus ; 4 fiches permissions | 10 | Recette CT-AST élargie |
| S5 | 21 → 27/12 | V5 recherche listes, V6 modèles de refus, V7 liste nominative, V8 campagnes préremplies | 13 | **Dernière fonction fusionnée le 27/12** |
| S6 | 28/12 → 03/01 | Recette complète en ligne, correctifs seulement, README, journal L3 | 8 | **03/01 : butoir absolu, plus aucune fonction** |
| S7 | 04 → 10/01 | Anomalies bloquantes ou majeures seulement, L1 à L4, vidéo plan B, **envoi avant 23 h 59 le 10/01** | 6 | **Gel** |

Total : environ **80 h** pour 68 h de contenu, soit 18 % de marge.

**Ordre de coupe** (de la première coupe à la dernière) : V8 campagnes, V7 liste nominative, V6 modèles de refus, V5 recherche listes, 4 fiches permissions, fiches processus Talent, V4 états vides, fiches processus Recrutement, V3 NBA (repli collaborateur), fiches processus GTA, V2 icônes, Q4. **Jamais coupés** : Q1, Q2, V1, Q7, et 8 fiches de navigation si G1 est lancé.

**Quand cesser d'ajouter** : je recommande le **27/12** (dernière fusion), au plus tard le **03/01** si l'équipe veut une semaine de recette en ligne. Après le 03/01, correctifs d'anomalies de recette uniquement. Le 10/01 à 23 h 59, gel total (D-089, CLAUDE.md §4).

---

## 6. Ce qu'il faut ABSOLUMENT ne pas faire avant la soutenance

| # | À ne pas faire | Pourquoi |
|---|---|---|
| 1 | **Ajouter du contenu en ligne sans que les migrations soient appliquées** et sans le dire | Tout ce qui touche entretiens, recrutement ou journal de l'assistant ne peut pas être recetté en ligne ; **le risque n°1 de la soutenance est là, pas dans mes idées**. À remonter à la personne qui a les accès **cette semaine** |
| 2 | Toucher au socle GTA (absences, soldes, workflow), à l'import, à l'authentification ou aux droits serveur | C'est le prérequis de toute démo (6 pts) ; aucune amélioration ne vaut une régression |
| 3 | Écrire un seul droit « côté bouton » : tout nouveau lien ou fiche doit être relu par le serveur avec rôle et vue | CDC §5.1 |
| 4 | Faire lire une donnée personnelle à l'assistant, ou le laisser répondre sur une personne nommée | Fuite, jury C3 |
| 5 | Une écriture depuis l'assistant ou depuis « À faire maintenant » (poser, valider, refuser, lancer) | Contourne la confirmation et les contrôles métier |
| 6 | Envoi réel d'e-mails, vivier, recherche plein texte de CV, refus par sélection multiple | Sous-traitant, finalité RGPD, volume nul |
| 7 | Nouvel écran, nouveau menu, nouvelle rubrique | Va contre −20 à −30 % ; l'accueil et la page Jules suffisent |
| 8 | Refonte graphique (couleur, nom, police, mascotte) ou animations | Aucun gain démontrable, risque d'accessibilité |
| 9 | Fusionner une fonction **après le 03/01**, ou toucher à l'application après le 10/01 à 23 h 59 | Gel §14 ; −1 pt par jour de retard sur les livrables |
| 10 | Présenter l'assistant comme une IA, ou annoncer People Insights / Skills / Career comme livrés | Faux ; la crédibilité est notre meilleur actif devant le jury |
| 11 | Écrire à notre place l'analyse des dérives de l'IA dans le journal L3 | Noté 0 si factice (CDC §12) |

**Arbitrages demandés à l'équipe (4)** : (1) classer bulle, Offres ouvertes, fiche Talent allégée comme anomalies de recette ; (2) accepter le reste comme « améliorations UX sans règle ni droit modifié » ; (3) valider la barre du bas à 5 entrées (touche D-076) ; (4) valider que « À faire maintenant » **remplace** des bannières, sans nouveau bloc. À consigner dans `decisions.md` par l'orchestrateur.
