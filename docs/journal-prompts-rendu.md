# Journal de prompts — Livrable L3

> Projet SIRH « Jules » — Master 2 SIRH 2026-2027. Structure imposée par le CDC §12.1.
>
> **Répartition du travail** : l'IA (Claude Code) a préparé uniquement les champs factuels (date, auteur, outil, objectif, prompt initial **mot pour mot**, résultat brut). Les champs « Problèmes identifiés », « Prompt affiné », « Résultat final » et « Apprentissage » sont rédigés par l'équipe.
>
> Sélection des entrées les plus significatives du journal complet ; les prompts sont reproduits sans retouche.

---

## Entrée 01 — Mise en place de l'équipe d'agents IA dans le dépôt

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, application de bureau, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Mettre en place dans le dépôt une équipe de 5 agents IA pilotés par un orchestrateur, avec la documentation de cadrage. |

**Prompt initial** (mot pour mot ; deux fichiers joints : `CDC_SIRH_M2-2026-2027.docx` et `collaborateurs.csv`) :

> @"/root/.claude/uploads/2c05b479-fba0-5989-9c2d-ba2e060f09d1/8ad6275b-CDC_SIRH_M2-2026-2027.docx" @"/root/.claude/uploads/2c05b479-fba0-5989-9c2d-ba2e060f09d1/24aab355-collaborateurs.csv" Contexte : je suis étudiante en Master 2 SIRH et je travaille sur un projet d'école en équipe de 3 à 4 personnes. Nous devons concevoir un SIRH par vibe coding, c'est-à-dire en pilotant une IA, sans écrire le code nous-mêmes. Le cahier des charges complet est joint (CDC_SIRH_M2-2026-2027.docx) : c'est la référence absolue. Le périmètre comprend un socle GTA obligatoire, le module B Recrutement (ATS léger, avec bording) et le module C Entretien et performance . L'application exploite un CSV d'environ 100 collaborateurs fictifs, avec 3 rôles : RH_ADMIN, MANAGER et COLLABORATEUR.
>
> Objectif : mettre en place dans ce dépôt une équipe d'agents IA qui construira le projet. Tu joueras le rôle d'orchestrateur et piloteras 5 sous-agents spécialisés.
>
> Ce que je te demande de créer :
>
> 1. Le dossier docs/ :
>    - Convertis le cahier des charges en docs/cahier-des-charges.md.
>    - Crée les sous-dossiers vides regles/, maquettes/, recette/, rgpd/ et donnees/ (le CSV sera déposé dans ce dernier).
>
> 2. Le fichier CLAUDE.md, qui contient les instructions de l'orchestrateur :
>    - Contexte du projet, périmètre, rôles applicatifs et les 3 dates fixes du cahier des charges (point de suivi, envoi des livrables, soutenance).
>    - Stack proposée, à valider par l'équipe : Next.js + Supabase + Vercel. Préviens que SQLite ne conserve pas les données sur Vercel, alors que la persistance est obligatoire.
>    - Tableau des 5 agents, avec quand faire appel à chacun et leur correspondance avec les rôles d'équipe recommandés par le cahier des charges.
>    - Circuit d'une fonctionnalité : rh-metier (règles) → rgpd-securite (droits) → ux-ui (maquette) → validation humaine obligatoire avant de coder → developpeur → testeur-qa → correction des anomalies si besoin.
>    - Définition de « terminé » : critères d'acceptation vérifiés par le testeur, droits contrôlés côté serveur, version déployée, validation de l'équipe.
>    - Ordre de construction calé sur le calendrier du cahier des charges.
>    - Règles du journal de prompts (livrable noté) : l'orchestrateur prépare uniquement les champs factuels (date, auteur, outil, objectif, prompt mot pour mot, résultat brut). Il laisse « Problèmes identifiés », « Prompt affiné », « Résultat final » et « Apprentissage » à compléter par l'équipe, car un journal factice est noté 0 et c'est l'analyse critique humaine qui est évaluée.
>    - Règles générales : le cahier des charges prime, poser des questions plutôt qu'inventer une règle métier, documenter les simplifications réglementaires, une fonctionnalité à la fois, aucune donnée réelle, réponses en français.
>
> 3. Les 5 sous-agents dans .claude/agents/ (format Claude Code : frontmatter name, description et tools, puis les instructions) :
>    - rh-metier : expert GTA, entretien talent et recrutement en droit français. Rédige les règles de gestion numérotées (RG-GTA-xx, RG-REC-xx), les cas limites, les critères d'acceptation « Étant donné / Quand / Alors » et les simplifications assumées, avec leur article de référence. Ne code jamais. Pas d'outil Bash.
>    - rgpd-securite : tient la matrice des droits par rôle, vérifie que les droits sont contrôlés côté serveur (URL modifiée, appel direct à l'API), repère les données sensibles, définit la journalisation des actions sensibles et rédige la section RGPD du rapport final. Ne modifie pas le code.
>    - ux-ui : conçoit les parcours par rôle et les maquettes (utiles au rapport de cadrage), choisit un vocabulaire RH exact et des messages d'erreur utiles. Respecte les contraintes du cahier des charges : responsive, alertes visibles dès la connexion, Kanban utilisable sans formation, rapport d'import lisible. Ne code pas.
>    - developpeur : code une fonctionnalité dont la spec est validée, en respectant les exigences obligatoires de la section 11 et les contrôles d'import de la section 4.2. Calculs métier couverts par des tests, aucun secret dans le code, commit à chaque étape qui fonctionne, compte rendu en langage non technique. Ne déclare jamais une fonctionnalité terminée lui-même.
>    - testeur-qa : tient le plan de recette (incluant obligatoirement le scénario 5.5 et le scénario de démonstration du module) et la liste des anomalies. Teste les 3 rôles, les contournements de droits, les calculs de jours ouvrés et fériés, l'import avec un CSV piégé et la version en ligne. N'écrit que dans docs/recette/ et ne corrige jamais le code.
>
> 4. Les modèles :
>    - docs/journal-prompts.md, avec la structure d'entrée imposée par la section 12.
>    - docs/decisions.md : tableau date / décision / décidée par / pourquoi / impact.
>    - README.md : squelette avec les rubriques exigées par la section 11.
>
> Méthode :
> - Lis d'abord tout le cahier des charges.
> - Présente-moi ton plan de fichiers avant de les créer et attends mon accord.
> - Une fois les fichiers créés, fais un commit, puis vérifie que les 5 agents sont bien reconnus et résume-moi en quelques lignes comment l'équipe va fonctionner.
> - Si quelque chose dans le cahier des charges te paraît ambigu ou contradictoire, signale-le au lieu de trancher.

**Résultat brut** :

L'IA a lu le cahier des charges et analysé le CSV, puis présenté un plan de fichiers sans rien créer. Elle a signalé 11 points :
- 2 points bloquants : le CDC prévoit un seul module alors que deux sont demandés ; le CSV ne respecte pas le §4 (encodage Windows-1252, séparateur `;`, dates JJ/MM/AAAA, alors que le §4.2 cite ce format comme une anomalie).
- 9 points à trancher : sens de « bording », préfixe des règles du module C, 25 contrats échus, 7 collaborateurs sans manager, périmètre du manager, codes service supplémentaires, soldes des freelances et des stagiaires, correspondance de la 9-box, exemple SQLite + Vercel du §3.3.

Elle a aussi demandé s'il fallait copier le CSV dans `docs/donnees/`.

**Problèmes identifiés** :

_À compléter par l'équipe_

**Prompt affiné** :

_À compléter par l'équipe_

**Résultat final** :

_À compléter par l'équipe_

**Apprentissage** :

_À compléter par l'équipe_

---

## Entrée 02 — Arbitrage des ambiguïtés du cahier des charges et création des fichiers

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, application de bureau, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Répondre aux points signalés par l'IA et faire créer les fichiers du dépôt. |

**Prompt initial** (mot pour mot) :

> Pour répondre aux points bloquants :
>
> 1. Deux modules au lieu d'un Garde les deux modules, c'est une erreur du document
> 2. Le CSV ne respecte pas la section 4 :
>    * Il est encodé en Windows-1252 et non en UTF-8 : Garde tout en UTF-8
>    * Le séparateur est ; et non ,.
>    * Les dates sont au format JJ/MM/AAAA, alors que la section 4.2 cite justement 01/09/2015 comme une anomalie à rejeter.
>
> Appliqué à la lettre, le contrôle rejetterait les 100 lignes. Faut-il accepter les deux formats, convertir le fichier, ou demander par e-mail à l'enseignant si le piège est volontaire ?
>
> Dès qu'on import un fichier qui ne respecte pas les format énoncé, il faudrait que tu les convertisse (corrige) pour qu'il respecte le bon format UTF-8.
>
> À trancher par le PO RH (je les inscrirai comme « questions ouvertes » dans decisions.md) :
>
> 3. Expressions à confirmer. Pour « avec bording », je comprends « avec l'onboarding » de la section 7.5. Pour le module C, le CDC l'intitule « Entretiens & performance ». oui c'est ça.
> 4. Préfixe des règles du module C. Vous demandez RG-GTA et RG-REC ; je propose d'ajouter RG-ENT-xx pour le module C. Oui un agent pour le module C.
> 5. Contrats échus. 25 CDD ou stages ont une date de fin passée mais figurent toujours dans le fichier. Parmi eux, 4 managers : 1006, 1007, 1035 et 1061, ainsi que la directrice juridique 1089. Faut-il les considérer comme actifs ? Non, c'est un fichier fictif. Garde les comme historiques mais non actif.
> 6. Collaborateurs sans manager. Sept personnes n'ont pas de manager, dont 3 PDG et 1 DG. Qui valide leurs absences et réalise leurs entretiens ? C'est une question de process, ça sera l'agent RH (à revoir avec lui le process selon la loi et la facilité).
> 7. Périmètre du MANAGER. Voit-il seulement ses subordonnés directs (lecture stricte de la section 5.1), ou aussi les niveaux inférieurs ? Le DG 1094 n'a que 20 subordonnés directs. Oui il peut voir les subordonnées de ses subordonnées.
> 8. Codes service. Le fichier contient MKT, JUR, DIR et ACHAT, absents des exemples de la section 4.1. Je pense qu'il faut les accepter, mais c'est à confirmer. Intègre-les.
> 9. Soldes incohérents. Des freelances et des stagiaires ont des soldes de CP et de RTT. Peuvent-ils poser des congés ? les freelances non, pour les stagiaires oui mais à vérifier avec l'agent RH (législation)
> 10. Matrice 9-box. La note globale a 5 niveaux, mais l'axe de performance de la matrice n'en a que 3. Il faut définir la correspondance. Je ne voie pas de quoi tu parle donne moi des précision.
> 11. Stack. L'exemple de la section 3.3 propose « Next.js avec SQLite déployé sur Vercel ». Cette combinaison perd les données sur Vercel, ce que j'indique dans CLAUDE.md. ceci est un exemple il n'est pas a respecté, si on perds des données ne le fait pas.
>
> Une question pratique
> Dois-je copier le CSV dans docs/donnees/ dès maintenant, sans modifier son encodage d'origine, ou le laissez-vous l'y déposer ?
> Tu peux l'intégrer mais en rendant conforme les données.

**Résultat brut** :

L'IA a expliqué la matrice 9-box (5 niveaux de note globale pour 3 colonnes) et l'a inscrite comme question ouverte Q-04. Elle a créé :
- `CLAUDE.md` ;
- les 5 agents dans `.claude/agents/` ;
- `docs/cahier-des-charges.md`, avec le `.docx` d'origine conservé ;
- `docs/decisions.md` : 10 décisions D-001 à D-010 (D-007, la stack, reste à valider) et 8 questions ouvertes Q-01 à Q-08 ;
- ce journal et le `README.md` ;
- `docs/donnees/collaborateurs.csv`, converti en UTF-8 avec virgules et 226 dates converties au format AAAA-MM-JJ. L'original est conservé comme fichier de test.

Interprétation faite par l'IA, à confirmer : « Oui un agent pour le module C » a été compris comme « l'agent rh-metier couvre aussi le module C avec le préfixe RG-ENT », sans créer de 6e agent.

**Problèmes identifiés** :

_À compléter par l'équipe_

**Prompt affiné** :

_À compléter par l'équipe_

**Résultat final** :

_À compléter par l'équipe_

**Apprentissage** :

_À compléter par l'équipe_

---

## Entrée 03 — Validation de la stack et lancement du circuit de l'import CSV

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Consigner la validation de la stack et lancer le circuit de spécification de l'import CSV (règles, droits, maquette) jusqu'à la validation humaine, avant tout code. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Ne modifie aucun fichier avant que je t'aie donné mon accord sur ton plan.
>
> Décisions de l'équipe :
> - Stack validée : Next.js + Supabase + Vercel (D-007).
> - rh-metier couvre bien le module C, pas de 6e agent.
> Mets à jour docs/decisions.md avec ces deux points.
>
> Lance ensuite le circuit pour le premier lot : l'import CSV (§4.2).
> 1. Demande à rh-metier les règles de gestion de l'import et ses propositions de réponse aux questions Q-01 à Q-03. Présente-les-nous pour arbitrage : c'est notre PO RH qui tranche.
> 2. Puis rgpd-securite pour les droits, et ux-ui pour l'écran d'import et le rapport d'import.
> 3. Arrête-toi à la validation humaine, avant tout code.
> Prépare aussi l'entrée correspondante dans le journal de prompts.

Échange intermédiaire : l'IA a présenté un plan (étapes A à D) et demandé trois noms (auteur du prompt, « Décidée par », PO RH). Réponse envoyée, mot pour mot :

> ok

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : D-007 passée au statut « Validée » ; ajout de D-011 (rh-metier couvre le module C, pas de 6e agent). Les noms n'ayant pas été fournis, « Décidée par » reste « _Équipe — nom à compléter_ ».
- `docs/regles/import-csv.md` (rh-metier) : règles RG-GTA-01 à RG-GTA-30 au statut « Proposée », cas limites chiffrés, critères d'acceptation, simplifications S-IMP-01 à S-IMP-11, propositions sur Q-01 à Q-03 et 9 nouvelles questions. Constats signalés : 2 e-mails en double dans le CSV (1025/1038, 1082/1100) ; 26 contrats échus et non 25 comme écrit dans D-004.
- `docs/rgpd/matrice-droits.md` et `docs/rgpd/import-csv.md` (rgpd-securite) : principes P-01 à P-11, droits de l'import (actions I-01 à I-10), 33 cas de contournement, données sensibles, conservation, journalisation, 12 questions QR-01 à QR-12. Contradiction relevée entre le CDC §4 (mot de passe de démo dans le README) et un critère de RG-GTA-29.
- `docs/maquettes/import-csv.md` (ux-ui) : parcours par rôle, maquettes ordinateur et téléphone (import, rapport, historique, connexion, accès refusé), catalogue de messages M-IMP-01 à 65, recommandation sur Q-05 et 10 questions Q-UX-01 à Q-UX-10. Erreur signalée dans les règles : 8 salaires à une décimale et non 4.
- Aucun code écrit ; circuit arrêté à l'étape 4 (validation humaine).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 04 — Arbitrage par le PO RH des propositions de rh-metier sur l'import CSV

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Trancher les propositions de rh-metier (Q-01 à Q-03 et 9 nouvelles questions) sur la spécification de l'import CSV. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA ; il reprend en partie le texte d'une réponse précédente de l'IA, annoté par l'équipe) :

> je reponds au proposition du RH métiers : Ce que propose rh-metier
>
> * Q-01 (collaborateurs sans manager) :
>    * absences : elles sont validées par n’importe quel RH_ADMIN actif, sauf la personne qui demande l’absence ; Non il faut que ça soit le RH admin désigné.
>    * entretiens : ils sont conduits par un RH_ADMIN désigné.
> * Q-02 (stagiaires) : ni CP ni RTT. Les congés prévus par leur convention de stage se posent avec le type « Autre » (C. éduc. art. L124-13). Remarque : aucun stagiaire n’est encore actif dans le fichier. Pourquoi pas les CP ?
> * Q-03 (contrats échus) :
>    * les comptes des personnes inactives sont désactivés ;
>    * leurs équipes remontent automatiquement au premier manager actif au-dessus d’elles (1094 pour 12 personnes), sans modifier le fichier ;
>    * les inactifs n’apparaissent ni dans les statistiques ni dans les campagnes. Seul le RH_ADMIN les voit, grâce à un filtre.
>
> Neuf nouvelles questions, avec la recommandation de rh-metier
>
> 1. E-mails en double : appliquer le §4.2 et rejeter 1038 et 1100, ou corriger le fichier pré-chargé ? Recommandation : les rejeter. Oui, on rejette
> 2. Statut actif ou inactif : le recalculer chaque jour (recommandé) ou le figer au moment de l’import ? oui effectivement, recalculer.
> 3. Réimport d’un fichier : mettre à jour chaque collaborateur sans écraser ses soldes (recommandé) ? Oui.
> 4. Corriger D-004 : 26 contrats échus au lieu de 25.oui corrige.
> 5. Code service inconnu : rejeter la ligne (recommandé) ? Tous ce qui est inconnu, mettre en incohérence, et demander un rejet manuel ou validation par RH. Garde un historique des rejets.
> 6. Valeurs hors limites :
>    * taux de temps de travail hors de ]0 ; 1] ou salaire ≤ 0 : la ligne est rejetée ; donne moi des précisions pour ce point
>    * solde négatif : simple avertissement mais visible par chaque personne concerné : RH, manager et collaborateur.
> 7. Incohérences du fichier fictif (3 PDG, stagiaires managers, CDD de plus de 18 mois…) : ne pas les contrôler et les mentionner dans les limites du README (recommandé) ? ok
> 8. Un freelance ne peut poser que des absences de type « Autre » (recommandé) ? ok
> 9. Calculer à l’import la catégorie Employé / TAM / Cadre, utile pour la période d’essai (recommandé) ? OUI
>
> Rien n’est encore tranché. Je ne vous demande pas d’arbitrer maintenant : je vous présenterai le résumé complet, avec les droits et la maquette, quand rgpd-securite puis ux-ui auront terminé. Vous pouvez quand même lire docs/regles/import-csv.md dès maintenant.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : D-004 corrigée (26 contrats échus au lieu de 25) ; ajout de D-012 à D-020 (RH_ADMIN désigné pour les absences des collaborateurs sans manager, rejet des e-mails en double, statut recalculé chaque jour, réimport sans écraser les soldes, valeurs inconnues placées « en incohérence » avec décision manuelle RH et historique des rejets, solde négatif visible par RH, manager et collaborateur, incohérences du fichier fictif non contrôlées, freelances limités au type « Autre », catégorie calculée à l'import).
- L'IA a répondu à la question « Pourquoi pas les CP ? » (Q-02) et apporté les précisions demandées sur les valeurs hors limites (point 6), sans trancher. Elle a demandé une confirmation explicite pour la partie « entretiens » de Q-01 et pour Q-03, restées sans commentaire.
- Aucun code écrit.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 05 — Arbitrage de Q-05, exigence mobile et demande de la spécification finale de l'import

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Trancher Q-05, ajouter l'exigence d'affichage sur téléphone mobile et obtenir la spécification finale de l'import CSV. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Q-05 : option B en toutes lettres, liste validée
>
> Pour info, rajoute dans la spec qu'il faudra que ce soit convertir sur téléphone mobile 
>
> On verra plus tard pour Q01! Envoie la spec finale

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-034 (Q-05, option B en toutes lettres, liste de 14 correspondances) et D-035 (écrans adaptés au téléphone mobile) ; table « code service → RH_ADMIN » de D-029 reportée à la spécification des absences.
- Mise à jour par rh-metier de `docs/regles/import-csv.md` (règles RG-GTA-01 à 43, compteurs attendus : 100 lues, 98 importées, 2 rejetées, 0 en incohérence, 61 avertissements, 226 dates et 22 intitulés convertis) et par rgpd-securite de `docs/rgpd/` (droits de l'écran « Incohérences à traiter », cas de test CT-INC-01 à 22). Nouvelles questions posées : R-01 à R-08 et QR-13 à QR-17.
- Correction factuelle de D-034 : 11 intitulés après correction, et non 10 (erreur de comptage de l'IA).
- Mise à jour par ux-ui de `docs/maquettes/import-csv.md` : maquette finale proposée (13 écrans ou éléments E-01 à E-13, chacun en version ordinateur et téléphone), nouvel écran « Incohérences à traiter » et historique des rejets avec un exemple fictif (lignes 1101 et 1102), messages M-INC-01 à 16, nouvelles questions Q-UX-11 et Q-UX-12.
- Aucun code écrit.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 06 — Nouvelle direction artistique « jules. » et plan de refonte

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Adopter la charte graphique « jules. » et obtenir un plan de refonte écran par écran (avec une proposition séparée de liaison Google Agenda), vérifié par rgpd-securite, avant tout code. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA ; une archive zip était jointe) :

> @"/root/.claude/uploads/19f5b6c8-9c7e-5257-bce0-e217808a4a4d/49a55444-charte-jules-pack_1.zip" Nouvelle direction artistique validée par l'équipe : on abandonne l'ancienne DA et on passe sur la charte « jules. ».
>
> Fichiers de référence (déjà dans le repo) :
> - docs/charte-graphique.md : la charte complète, source de vérité pour toute l'interface
> - docs/maquettes/charte-jules/*.png : les captures des écrans de référence, à ouvrir et regarder avant de coder chaque écran
> - public/jules/*.webp : les images officielles de la mascotte Jules (ne pas les modifier)
>
> Ce que je veux :
>
> 1. Fais lire la charte et les maquettes à l'agent ux-ui. Il me propose un plan de refonte écran par écran : connexion, tableau de bord manager, rappels, entretien, recrutement, import CSV, collaborateurs, poser un congé, accès refusé, et les états (chargement, écran vide, succès, nouveauté).
>    Il liste les composants communs à créer : boutons, champs, cartes, badges de statut, avatars, bulle de Jules, navigation desktop et mobile, ainsi que les 5 composants mascotte de la section 5.2 de la charte (JulesAvatar, JulesHero, JulesSidebarTip, JulesTipCard, JulesState).
>    L'expérience doit ressembler à celle des réseaux sociaux et des applis perso du quotidien, pas à un logiciel RH classique. Concrètement :
>    - stories en haut du tableau de bord (Instagram)
>    - rappels sous forme de fil de messages avec réponses rapides en un clic (messagerie)
>    - actions en 1 ou 2 clics maximum, pas de formulaires longs
>    - navigation en barre du bas sur mobile
>    - retours immédiats après chaque action (Jules qui confirme, animations courtes)
>    - calendrier lisible comme Google Agenda (vue semaine, créneaux colorés)
>
> 2. Fais vérifier par rgpd-securite que la section 7 de la charte (contenus IA « à relire », % d'aide à la décision, 9-box masquée pour les collaborateurs, conservation des données candidats) est bien prévue dans le plan.
>
> 3. Attends ma validation avant de coder.
>
> 4. Après validation, le developpeur met en place les tokens (couleurs, polices via next/font, rayons) dans un seul fichier de thème, crée les composants communs, puis applique la charte écran par écran. Pendant cette refonte, on ne touche ni à la logique métier, ni aux droits, ni à la base de données.
>
> 5. Le testeur-qa vérifie chaque écran par rapport à sa maquette : contrastes, focus clavier, affichage à 390 px, textes alternatifs des images de Jules.
>
> 6. Mets à jour docs/decisions.md (changement de direction artistique) et ajoute l'entrée au journal de prompts.
>
> Fonctionnalité séparée, à traiter après la refonte visuelle : liaison avec Google Agenda.
> - Dans le plan de l'étape 1, ajoute une proposition à part pour cette fonctionnalité : ce que voit l'utilisateur, ce qui est synchronisé (congés validés, entretiens planifiés), dans quel sens, et l'estimation d'effort.
> - Prévois deux niveaux : une version simple (export .ics ou lien d'abonnement au calendrier, sans connexion à Google) et une version complète (connexion au compte Google via OAuth avec le minimum de permissions).
> - rgpd-securite donne son avis : consentement explicite, données transmises à Google, possibilité de déconnecter le compte, mention dans le registre des traitements.
> - Je choisirai le niveau au moment de valider le plan. Rien n'est codé sur cette partie sans mon accord.
>
> Travaille sur une branche dédiée et ouvre une PR à la fin. Si tu codes la liaison Google Agenda, fais-le sur une deuxième branche avec sa propre PR. *

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Les fichiers annoncés comme « déjà dans le repo » n'y étaient pas : l'IA les a extraits de l'archive jointe et ajoutés au dépôt (`docs/charte-graphique.md`, 14 captures dans `docs/maquettes/charte-jules/`, 8 images dans `public/jules/`), sur une nouvelle branche `claude/refonte-charte-jules`.
- `docs/decisions.md` : ajout de D-041 (changement de direction artistique) et de la question ouverte Q-13 (niveau de la liaison Google Agenda).
- `docs/maquettes/plan-refonte-jules.md` (ux-ui, statut « Proposé ») : 10 fiches d'écran (27 vues), 27 composants dont les 5 composants de Jules, ordre de réalisation, grille de vérification, proposition Google Agenda en deux niveaux ; 17 nouveautés non validées repérées dans les captures (N-01 à N-17), 16 écarts avec l'existant validé (X-01 à X-16), 18 questions (QJ-01 à QJ-18).
- `docs/rgpd/audit-plan-refonte-jules.md`, `docs/rgpd/registre-traitement-agenda.md` et section 6.5 du plan (rgpd-securite) : vérification de la section 7 de la charte (2 points conformes, 4 à corriger), 14 corrections RJ-01 à RJ-14, cas de test CT-JUL et CT-AGD, 8 questions QS-01 à QS-08, recommandation du niveau 1 (.ics) pour l'agenda.
- `docs/decisions.md` : ajout de la question ouverte Q-14. Aucun code écrit ; en attente de la validation de l'équipe.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 07 — Arbitrage du plan de refonte, de l'IA, de l'agenda et du registre de rh-metier

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Trancher les 30 points en attente (refonte « jules. », Google Agenda, import, registre de rh-metier, points différés). |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA, en réponse à une liste numérotée de 30 points préparée par l'IA) :

> bloc 1 : recommandations retenues, sauf pour la 7 : on voudrait voir les fonctionnalités apparaitre avant le 10/01 qui est la date du rendu. 
>
> BLOC 2 : donne nous des précisions pour la 17 et 18. 19 ok
>
> Bloc 3 : oui en pourcentage
>
> bloc 4 : tout ok
>
> bloc 5 : 29 déjà fait, tout ok le reste

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-042 (validation du plan de refonte), D-043 (fonctions d'IA voulues avant le 10/01, à faire passer par le circuit), D-044 (contenu transmis à Google Agenda), D-045 (taux « 0,8% » lu en pourcentage), D-046 (top 5 de rh-metier), D-047 (mot de passe de démo dans le README, points différés) ; Q-11, Q-12 et Q-14 marquées tranchées.
- L'IA a constaté que la PR de la branche `claude/refonte-charte-jules` avait été fusionnée dans `main` par l'équipe ; elle a replacé son dernier commit au-dessus de `main`.
- Précisions demandées sur les points 17 et 18 (niveau de la liaison Google Agenda) : fournies par l'IA dans sa réponse.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 08 — Validation de la spécification des absences et question sur la connexion aux prévisualisations

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-sonnet-5-5, après changement de modèle demandé par l'équipe en cours de session) |
| **Objectif** | Valider la spécification des absences et congés (règles, droits, maquette) et savoir s'il est possible de charger les comptes pour se connecter ou s'il faut attendre. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Recommandations retenues pour tout. Normalement on a tout bien fait dans Versel c'est pour ça que je suis frustrée de ne pas pouvoir me connecter et voir les pages en court de création. Peut il charger les mails ? Pour qu'on puisse se co où vaut il mieux attendre encore ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-051 (spécification des absences validée avec toutes les recommandations ; QD-07 remplacé par un motif neutre) ; Q-06 marquée tranchée.
- L'IA a vérifié l'avancement du développeur : le code d'enregistrement de l'import et des décisions est en cours d'écriture, le bouton de pré-chargement GitHub n'existe pas encore ; réponse détaillée donnée à l'équipe.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 09 — Reprise après le travail de l'autre compte : recette de l'import et tableau de bord manager

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 19/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Reprendre le fil après l'avancement fait par une autre session (autre compte Claude) : lire ce qui a été fait, puis poursuivre le socle GTA. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA ; le texte colle une réponse reçue de l'autre session) :

> Alors on a avancer pendant ce temps (sur un autre compte claude), reprends la on s'est arrêté sur ce compte (regarde ce qui a été fait entre temps). Pour info ce point : La requête affichée est la migration 20261119000001_absences.sql, avec ses 529 lignes, et pas la …000002. L'erreur « relation "types_absence" already exists » veut dire que cette migration a déjà été appliquée une première fois. Rien ne s'est cassé : il ne faut simplement pas la relancer. (suite du texte collé : vérification de la migration, application de 20261119000002 puis des migrations 20261120000001 à 000004, annonce du début du tableau de bord manager) c'est bon a été fait j'ai eu le résultat, les autres on été chargé aussi. maintenant reprends le file

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- L'IA a constaté que l'autre session avait poussé 80 commits sur `claude/wonderful-ride-030mxc` (recherche, liste et fiche collaborateur, absences, export Excel, corrections d'avertissements, règles et droits du module B, début du tableau de bord manager, décisions jusqu'à D-071). Le travail en double de cette session (absences, règles de la liste) a été mis de côté sans suppression (stash local) ; la décision D-052 de cette session, en collision de numéro avec celle de l'autre session, n'a pas été reprise.
- Sur la branche de l'autre session : ajout de la recette de l'import et de la connexion (plan de 169 cas, procès-verbal, anomalies ANO-001 à 006, check-list pour l'équipe, 51 CSV piégés, scripts) ; le développeur a livré le tableau de bord manager (écrans TB-01 à TB-13, export des deux tableaux, 650 tests verts, aucune migration à appliquer).
- Une pull request de cette branche vers `main` (n° 4) était déjà ouverte.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 10 — Rectifications du premier rendu et reprise des tâches des agents

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Reprendre les tâches en cours des agents et appliquer 14 rectifications demandées sur le premier rendu (recherche, import, historiques, « Moi », vues multiples, mot de passe, tableaux, export Excel, slogan). |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Peux tu reprendre les taches en cours lancer par les agents ? De plus j'ai des rectifications sur ce qui a déjà ete produit : 
>
> Choses à modifié sur le premier rendu : 
>
> * Barre de recherche pas assez performante : seulement recherche par ligne ou identifiant. Enlève la recherche par ligne et ajoute par nom / prénom / poste / mail. Aussi, il faut que si on écrit le début du mot cela va chercher. Exemple : je mets “1” et ça sort tout ce qui commence par 1.
>
>
> * On ne peut pas modifier les avertissements qui se trouvent dans les détails du rapport : en tant que RH on devrait avoir la main dessus pour corriger.
> * Dans “Import des collaborateurs” il y a le Le “dernier rapport”. Celui ci est déjà accessible via “Historique des rapports” donc supprime l’accès dans Import. 
>
>
> * Dans Import des collaborateurs : Le format n’est pas claire. Créer des indications sous forme de tableau plus lisible. De plus, met le sous forme de question “Tu te demande comment avoir des données fiables” avec un Point d'interrogation et là tu mets le tableau.
>
>
> * Fusionner histo import et histo rejet + incohérences à traiter qui peuvent se regrouper pour limiter les pages multiples et rendre le site plus lisible avec moins de click (plus UX/UI).
>
>
>
>
>
>
> * L’onglet “MOI”à regrouper avec l’onglet qui donne le nom de la personne (on garde celui qui ecrit le role et le non)
> * Pour les manager , RH = plusieurs vu possible : vu RH, du manager et vu en tant que collaborateur car ils ont selon les profils ces différents rôles.
> * problème d’affichage pour le mdp lors de la connexion, on retrouve oeil + afficher
>
>
> * en tant que RH, ou manager on doit pouvoir chercher un collaborateurs via une barre de recherche et avoir accès à son profil, dossier et poste, de manière fluide. (depuis la page d’accueil au moins).
> * Dans Historique des rejets : Valeur en cause possède une typo différente, c’est pas lisible.
> * Pour chaque tableau : pouvoir agrandit / diminuer les cases et choisir les filtres du tableau (colonne imparent).
> * Capacité d’extraire les tableaux en excel à créer.
> * Sur la page d’accueil : modifier avec le Nouveau Slogan : Trouve-toi un Jules. L’assistant RH sur qui compter.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : D-052 (rectifications appliquées directement) et D-053 (points touchant aux droits, spécification d'abord) ; question Q-16.
- Trois agents lancés en parallèle : développeur (8 points D-052, commits `c22697f` à `aeb2fbc`), rh-metier (`docs/regles/rectifications-d053.md`, RG-GTA-88 à 109) et rgpd-securite (`docs/rgpd/rectifications-d053.md`, matrice partie 10, 53 cas de test). Tests : 103 au dernier commit du lot.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 11 — Priorité du jour : GTA, corrections et fiches de poste

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Demander la livraison de la GTA, des corrections et des « fiches de poste » le soir même. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Je voudrais la GTA, les corrections et les fiches de poste ce soir

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- L'IA a demandé le sens de « fiches de poste » (réponse : le poste dans la fiche collaborateur) et la validation des règles de correction ; `docs/decisions.md` D-059 (fiche de poste = Profil, règles des corrections validées, ordre de développement).
- Estimation donnée à l'équipe : le point recherche, liste et fiche d'abord, les absences et les corrections ensuite ; objectif présenté comme non garanti.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 12 — Conversion du candidat en collaborateur à l'embauche

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Contester la recommandation « pas de création automatique du collaborateur » du module B et demander un workflow candidat → collaborateur. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Pas de création automatique du collaborateur à l’embauche : l’import reste la seule voie. : on ne peut pas créer un workflow qui permet l'onboarding et converti le recruter en collaborateur ??

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- L'IA a confirmé la faisabilité et proposé trois options ; l'équipe a choisi la conversion confirmée par le RH (`docs/decisions.md` D-071).
- `docs/regles/module-b-recrutement.md` : RG-REC-34 réécrite et RG-REC-42 à 48 ajoutées (conversion, contrôles, soldes de départ, réimport) ; `docs/rgpd/module-b-recrutement.md` complété (partie 17).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 13 — Recadrage produit, priorité absolue

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Imposer une lecture produit de toutes les propositions : moins d'écrans et de clics, notation sur 50, Jules utile, audit UX global avec objectif de −20 à −30 % d'écrans. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Pour faire suite à mon prompt : 
>
> RECADRAGE PRODUIT - PRIORITÉ ABSOLUE
>
> Avant toute nouvelle fonctionnalité, toute nouvelle maquette et tout nouveau développement, je veux que l'ensemble de l'équipe d'agents prenne en compte ce retour stratégique.
>
> Le projet commence à entrer dans une phase où le risque principal n'est plus la technique ou les règles métier.
>
> Le risque principal devient :
>
> la complexité du produit ;
> la multiplication des écrans ;
> la multiplication des menus ;
> la perte de simplicité pour l'utilisateur final.
>
> Je veux donc que toutes les propositions futures soient évaluées sous l'angle produit avant d'être évaluées sous l'angle technique.
>
> Notre vision produit
>
> Je veux que vous gardiez cette phrase en tête :
>
> Trouve-toi un Jules.
> L'assistant RH sur qui compter.
>
> Notre ambition n'est pas de créer un logiciel RH traditionnel.
>
> Notre ambition est de créer un assistant RH moderne, simple, humain et facile à adopter.
>
> Je veux que l'expérience se rapproche davantage de produits comme :
>
> Gmail
> Google Agenda
> Canva
> Notion
> Slack
> LinkedIn
> Linear
>
> que des logiciels RH classiques.
>
> Nouveau rôle : Product Owner
>
> À partir de maintenant, je veux qu'un rôle Product Owner soit intégré au raisonnement collectif.
>
> Sa mission :
>
> challenger chaque fonctionnalité ;
> challenger chaque écran ;
> challenger chaque menu ;
> challenger chaque parcours utilisateur ;
> vérifier la cohérence globale du produit ;
> limiter la complexité ;
> éviter la création de nouvelles pages inutiles ;
> défendre l'intérêt utilisateur.
>
> Pour chaque nouvelle proposition :
>
> Je veux voir :
>
> Valeur utilisateur
>
> Quel problème est résolu ?
>
> Simplicité
>
> Peut-on faire plus simple ?
>
> Réduction des clics
>
> Combien de clics sont nécessaires ?
>
> Réduction des écrans
>
> Peut-on fusionner avec un écran existant ?
>
> Nouveau principe UX
>
> Je ne veux plus que l'équipe raisonne :
>
> "une fonctionnalité = une page"
>
> Je veux qu'elle raisonne :
>
> "un besoin utilisateur = une expérience"
>
> Avant de créer un écran, je veux une justification explicite :
>
> pourquoi cet écran est nécessaire ;
> pourquoi il ne peut pas être fusionné ;
> quelles alternatives ont été étudiées.
> Ce qui me préoccupe aujourd'hui
>
> J'ai l'impression que certaines fonctionnalités ont été créées sous forme d'écrans indépendants alors qu'elles pourraient être regroupées.
>
> Je veux donc un audit UX global qui identifie :
>
> les écrans pouvant être fusionnés ;
> les menus pouvant être simplifiés ;
> les parcours pouvant être raccourcis ;
> les clics inutiles ;
> les redondances.
>
> Je veux un objectif clair :
>
> Réduire de 20 à 30 % le nombre total d'écrans et de parcours si cela n'impacte pas les fonctionnalités.
> Retour spécifique sur Jules
>
> Je ne veux pas que Jules devienne un élément décoratif.
>
> Aujourd'hui je veux que Jules soit utilisé uniquement lorsqu'il apporte une réelle valeur :
>
> aide ;
> accompagnement ;
> pédagogie ;
> rappel ;
> onboarding ;
> confirmation.
>
> Je ne veux pas que Jules encombre :
>
> la barre latérale ;
> les menus ;
> les zones de travail.
>
> Les conseils de Jules doivent être placés dans un contexte utile.
>
> Vision future de Jules
>
> À noter dans la roadmap :
>
> Poser une question à Jules
>
> À terme, Jules devra devenir un assistant conversationnel RH.
>
> Attention :
>
> ce n'est pas une IA ;
> ce n'est pas un ChatGPT ;
> ce n'est pas une fonctionnalité à développer maintenant.
>
> Objectif futur :
>
> guider l'utilisateur ;
> répondre aux questions fréquentes ;
> retrouver une information ;
> expliquer un processus.
>
> Pour l'instant ce point reste uniquement dans la roadmap.
>
> Retour UX supplémentaire
>
> Je souhaite que UX/UI monte en niveau sur la partie design.
>
> Le produit doit davantage s'inspirer :
>
> des réseaux sociaux ;
> des applications grand public ;
> des outils SaaS modernes.
>
> Attention :
>
> Je ne souhaite pas copier Instagram.
>
> Je souhaite comprendre pourquoi ces applications sont faciles à adopter :
>
> peu de clics ;
> peu de friction ;
> information immédiatement visible ;
> navigation intuitive.
> Évaluation obligatoire des prochaines propositions
>
> Je veux que chaque proposition soit notée sur les critères suivants :
>
> Critère	Note /5
> Réduction des clics
> Simplicité
> Valeur utilisateur
> Respect du CDC
> Respect RGPD
> Compatibilité mobile
> Cohérence avec Jules
> Cohérence avec le reste du produit
> Niveau de modernité
> Impact soutenance jury
>
> Total /50
>
> Ce que je veux maintenant
>
> Avant toute nouvelle ligne de code :
>
> Récapitulatif complet du travail produit depuis le dernier arrêt.
> État des lieux du projet.
> Audit UX global.
> Liste des écrans fusionnables.
> Liste des menus simplifiables.
> Réponse à l'ensemble de mes demandes précédemment transmises.
> Estimation d'effort.
> Liste des arbitrages nécessitant ma validation.
>
> Aucun développement tant que cette analyse n'a pas été produite et validée.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/produit/audit-ux-global.md` (34 écrans, 22 après fusions, menu M3 noté 45/50), `analyse-metier.md`, `avis-rgpd.md`, `impacts-techniques.md` (56 h en 7 lots), `synthese-arbitrages.md` (15 arbitrages).
- `docs/decisions.md` D-076 (menu M3, cible prudente), D-077 (nom du valideur, révisée ensuite), D-078 (widget Agenda unique).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 14 — Changement de phase : passage en livraison

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Quitter la phase de cadrage, imposer un format de compte-rendu synthétique et un tableau d'avancement unique, geler les nouvelles idées. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Changement de phase
>
> Nous quittons maintenant la phase principale de cadrage et de réflexion.
>
> Le projet entre en phase de livraison.
>
> Les audits produits, UX, RGPD et techniques réalisés sont considérés comme suffisants pour avancer.
>
> Je ne souhaite plus ouvrir de nouveaux chantiers de réflexion sauf blocage majeur.
>
> L'objectif n'est plus de produire davantage d'analyses.
>
> L'objectif est désormais de produire une application démontrable, cohérente, testée et déployée.
>
> Nouvelle priorité
>
> Ordre de priorité obligatoire :
>
> Fonctionnalités démontrables
> Expérience utilisateur
> Fiabilité
> Performance
> Documentation complémentaire
>
> Je préfère une fonctionnalité visuellement propre et fonctionnelle qu'un nouveau rapport de 50 pages.
>
> Règle de sobriété
>
> Avant toute nouvelle proposition :
>
> Posez-vous les questions suivantes :
>
> Cette fonctionnalité apporte-t-elle une vraie valeur ?
> Est-elle nécessaire avant la soutenance ?
> Peut-elle attendre après le gel ?
> Peut-on obtenir le même résultat plus simplement ?
>
> Tout ce qui n'apporte pas de valeur immédiate à l'utilisateur doit être reporté.
>
> Stop aux nouvelles fonctionnalités
>
> À partir de maintenant :
>
> Pas de nouveau module.
> Pas d'IA.
> Pas de nouvelles expériences complexes.
> Pas de nouvelles idées produit non demandées.
> Pas de nouveaux audits complets.
> Pas de nouveaux registres sauf nécessité.
>
> Les idées futures vont dans une roadmap.
>
> Elles ne doivent plus perturber le planning actuel.
>
> Gestion des arbitrages
>
> Je ne veux plus recevoir :
>
> 20 questions isolées ;
> 15 mini arbitrages ;
> plusieurs séries de décisions fragmentées.
>
> Je veux :
>
> Un seul bloc d'arbitrages regroupés.
>
> Maximum :
>
> critique ;
> important ;
> secondaire.
>
> Ne remontez que les décisions réellement bloquantes.
>
> Objectif des agents
> Product Owner
>
> Mission principale :
>
> défendre la simplicité ;
> supprimer plutôt qu'ajouter ;
> surveiller le nombre d'écrans ;
> surveiller le nombre de clics.
>
> Objectif :
>
> réduire les parcours ;
> réduire les menus ;
> réduire les doublons.
> RH Métier
>
> Ne plus élargir le périmètre.
>
> Concentrer l'effort sur :
>
> validation des règles existantes ;
> vérification des cas limites ;
> cohérence GTA ;
> cohérence Recrutement.
>
> Nouvelles idées → roadmap uniquement.
>
> RGPD Sécurité
>
> Ne remonter que :
>
> les non-conformités réelles ;
> les blocages ;
> les risques de soutenance.
>
> Pas de nouveaux audits exhaustifs.
>
> UX/UI
>
> Priorité absolue :
>
> simplifier ;
> fusionner ;
> améliorer l'expérience.
>
> Je ne veux plus voir apparaître de nouveaux écrans sans justification forte.
>
> Pour chaque écran :
>
> utilité ;
> nombre de clics ;
> possibilité de fusion.
>
> Références :
>
> Gmail
> Google Agenda
> Canva
> Notion
> Slack
> Linear
>
> Je veux moins d'écrans et davantage d'expérience utilisateur.
>
> Développeur
>
> Priorité :
>
> produire du fonctionnel.
>
> Lorsque les décisions sont validées :
>
> développer ;
> tester ;
> déployer.
>
> Je veux voir :
>
> des PR ;
> des écrans ;
> des parcours ;
> des captures ;
> des URL.
>
> Moins de commentaires. Plus de livrables.
>
> Testeur QA
>
> À partir de maintenant :
>
> tester systématiquement :
>
> desktop ;
> mobile ;
> 390 px ;
> rôles ;
> droits ;
> parcours réels.
>
> Je veux des anomalies priorisées :
>
> Bloquant
> Majeur
> Mineur
>
> Maximum 10 anomalies prioritaires à la fois.
>
> Pilotage
>
> Je souhaite désormais recevoir un tableau d'avancement unique :
>
> Fonction	Spécifiée	Codée	Testée	Déployée
>
> Exemples :
>
> Connexion
> GTA
> Absences
> Gestion collaborateurs
> Import CSV
> Recrutement
> Tableau de bord collaborateur
> Tableau de bord manager
> Tableau de bord RH
>
> À mettre à jour à chaque compte-rendu.
>
> Focus Soutenance
>
> À chaque décision :
>
> posez-vous la question :
>
> "Est-ce que cela améliore réellement la démonstration devant le jury ?"
>
> Si non :
>
> reporter ;
> mettre en roadmap ;
> ne pas développer maintenant.
> Définition du succès
>
> Le succès n'est plus :
>
> "avoir plus de fonctionnalités".
>
> Le succès est :
>
> un produit cohérent ;
> une navigation simple ;
> des parcours fluides ;
> des droits conformes ;
> une démonstration convaincante ;
> une application en ligne fonctionnelle.
>
> Je préfère 10 fonctionnalités excellentes et démontrables que 30 fonctionnalités incomplètes.
>
> Format des prochains comptes-rendus
>
> Maximum :
>
> Avancement global.
> Tableau Spécifié / Codé / Testé / Déployé.
> Travaux réalisés.
> Blocages.
> Arbitrages indispensables.
> Prochain objectif.
>
> Tous les détails techniques restent dans les fichiers.
>
> Je veux désormais des comptes-rendus synthétiques orientés décision.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` D-079 ; `docs/produit/avancement.md` (tableau Fonction / Spécifiée / Codée / Testée / Déployée).
- Lancement du développeur sur le lot A (navigation et corrections rapides), le lot B (absences) et le lot C (export CSV) ; rh-metier réaligne les règles des absences. Menu M3, widget Agenda, Jules hors de la barre latérale livrés ensuite.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 15 — Arbitrages de livraison : module B officiel, module C en roadmap

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Valider B comme module complémentaire officiel, mettre C en roadmap, fixer l'ordre des lots, la barre latérale à 3 états et la règle du valideur pour une Maladie. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Je valide les arbitrages suivants afin d'éviter toute nouvelle phase d'analyse et permettre l'avancement du développement.
>
> Arbitrages
> Module complémentaire
>
> ✅ Je valide le module B Recrutement comme module complémentaire officiel du projet.
>
> ❌ Le module C Entretiens / Performance passe intégralement en roadmap.
>
> Justification :
>
> le module B est déjà le plus avancé ;
> il dispose déjà de spécifications ;
> il est présent dans le périmètre retenu ;
> le module C n'est pas suffisamment mature ;
> je préfère un module B démontrable et correctement finalisé qu'une tentative de faire B + C incomplètement.
>
> Je souhaite que tous les travaux futurs tiennent compte de cette décision.
>
> Priorité des lots
>
> Je valide l'ordre suivant :
>
> Priorité 1
>
> Lot A
>
> Menu M3
> Suppression du texte sous les vues
> Commentaire repliable
> Message RH reformulé
> Aide au format améliorée
> Suppression des conseils Jules dans la barre latérale
> Slogan sur l'accueil
> Widget Agenda unique
>
> Objectif : obtenir rapidement une démonstration plus fluide et une UX plus cohérente.
>
> Priorité 2
>
> Lot B
>
> Affichage du valideur
> Délégations regroupées dans Gestion des absences
> RH posant ses congés uniquement depuis la vue Collaborateur
> Priorité 3
>
> Module B Recrutement
>
> Une fois les corrections UX prioritaires réalisées, je souhaite que l'effort se concentre principalement sur le module B.
>
> Priorité 4
>
> Lot C
>
> Export CSV
> Barre latérale
>
> ✅ Barre latérale repliable.
>
> ❌ Pas de redimensionnement complexe.
>
> Je considère que le gain utilisateur ne justifie pas l'effort supplémentaire.
>
> Je souhaite uniquement :
>
> état ouvert ;
> état compact ;
> état fermé.
> Agenda
>
> ✅ Je valide le widget Agenda sur l'accueil.
>
> Je demande de le fusionner avec le bloc :
>
> "Absents de la semaine"
>
> afin d'éviter tout doublon.
>
> Je confirme également :
>
> ❌ pas d'onglet Agenda.
>
> ✅ présence uniquement dans l'accueil.
>
> ✅ export .ics conservé.
>
> ❌ pas de connexion Google avancée à ce stade.
>
> Jules
>
> Je confirme les orientations déjà données :
>
> ✅ Jules comme assistant et guide.
>
> ✅ Jules dans :
>
> accueil ;
> cartes ;
> écrans vides ;
> confirmations ;
> onboarding.
>
> ❌ Jules dans la barre latérale.
>
> ❌ Jules décoratif.
>
> Le futur module :
>
> "Poser une question à Jules"
>
> reste uniquement dans la roadmap.
>
> Aucun développement à ce sujet pour le moment.
>
> RH référente
>
> Je valide la recommandation RGPD.
>
> ✅ Pour une maladie :
>
> "Envoyé au service RH"
>
> sans nom.
>
> ✅ Pour les autres cas :
>
> Prénom Nom + rôle.
>
> Demande complémentaire
>
> Avant de démarrer ou d'intensifier le développement du module B, je souhaite recevoir un tableau synthétique unique :
>
> Fonction du module B	Spécifiée	Codée	Testée	Déployée
>
> avec :
>
> taux d'avancement global ;
> principaux manques ;
> estimation restante.
>
> Je ne veux pas un audit complet.
>
> Je veux un état d'avancement simple orienté livraison.
>
> Rappel du mode de fonctionnement
>
> Je confirme le mode livraison.
>
> Je ne souhaite plus :
>
> de nouveaux audits globaux ;
> de nouveaux registres ;
> de nouvelles listes de questions non bloquantes ;
> de nouvelles fonctionnalités hors périmètre.
>
> Les nouvelles idées doivent aller dans une roadmap.
>
> Je souhaite désormais :
>
> des développements ;
> des tests ;
> des PR ;
> des captures ;
> des démonstrations ;
> des fonctionnalités terminées.
> Format des prochains retours
>
> Maximum 6 sections :
>
> Avancement global
> Tableau Spécifié / Codé / Testé / Déployé
> Travaux réalisés
> Blocages
> Arbitrages indispensables
> Prochain objectif
>
> Les détails restent dans les fichiers.
>
> Objectif : produire une application démontrable, cohérente, simple à utiliser et prête pour la soutenance, plutôt que multiplier les analyses.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` D-080 (révise D-077 : « Envoyé au service RH » sans nom pour une Maladie) ; `docs/produit/roadmap.md` ; tableau du module B dans `docs/produit/avancement.md` (environ 15 %, 55 à 75 h restantes).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 16 — Validation du module B et confirmation des priorités

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Valider la spécification du module B (règles RG-REC-01 à 48, droits, maquette, conversion) et confirmer l'ordre des lots. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Vos arbitrages et votre changement de mode sont validés.
> Le passage de la phase d'analyse à la phase de livraison est conforme à ce que j'attendais.
> Je souhaite maintenant maintenir ce rythme et éviter tout retour vers des cycles d'analyses supplémentaires.
> Validation du module B
> ✅ Oui.
> Je valide la spécification du module B Recrutement telle qu'elle est rédigée actuellement.
> Je valide également :
>
> * les règles RG-REC-01 à 48 ;
> * les droits associés ;
> * les recommandations des agents ;
> * la maquette actuelle ;
> * le processus de conversion candidat → collaborateur ;
> * les recommandations métier, UX, RGPD et techniques déjà documentées.
>
> Sauf blocage majeur ou contradiction avec le cahier des charges, aucune nouvelle phase de validation fonctionnelle n'est nécessaire avant le développement.
> Le développement du module B pourra démarrer dès que les lots A et B seront livrés et testés.
> Confirmation des priorités
> Je confirme l'ordre de priorité suivant :
> Priorité 1 : Lot A
>
> * Menu M3
> * Suppression du texte sous les vues
> * Commentaire repliable
> * Message RH reformulé
> * Aide au format améliorée
> * Retrait de Jules de la barre latérale
> * Slogan sur l'accueil
> * Widget Agenda fusionné avec « Absents de la semaine »
>
> Objectif :
> améliorer immédiatement l'expérience utilisateur et simplifier la navigation.
> Priorité 2 : Lot B
>
> * Valideur identifié
> * Délégations regroupées dans Gestion des absences
> * RH utilisant la vue Collaborateur pour ses propres demandes
>
> Priorité 3 : Module B Recrutement
> Une fois les lots A et B terminés et testés :
> l'effort principal doit se concentrer sur le recrutement.
> Il s'agit désormais du principal enjeu du projet.
> Priorité 4 : Lot C
>
> * Export CSV
>
> Priorité 5
> Barre latérale avancée.
> Je maintiens :
> ✅ mode ouvert
> ✅ mode compact
> ✅ mode fermé
> ❌ pas de redimensionnement complexe
> ❌ pas de développement lourd sur ce sujet avant la fin du module B
> Module C
> Le module C est officiellement placé en roadmap.
> Aucun développement.
> Aucune nouvelle spécification.
> Aucune estimation détaillée supplémentaire.
> Nous nous concentrons sur la réussite du socle GTA et du module B.
> Attendus pour les prochains retours
> Je souhaite conserver le format synthétique actuellement mis en place.
> Pour chaque point d'avancement :
>
> 1. Avancement global
> 2. Tableau Spécifiée / Codée / Testée / Déployée
> 3. Travaux réalisés
> 4. Blocages
> 5. Arbitrages indispensables uniquement
> 6. Prochain objectif
>
> Je ne souhaite plus de nouvelles séries de questions non bloquantes.
> Je ne souhaite plus de nouveaux audits globaux.
> Je ne souhaite plus de nouvelles listes d'améliorations hors périmètre.
> Les idées futures doivent être placées dans la roadmap.
> Focus des équipes
> Développeur
> Priorité :
> livrer du visible.
> Je privilégie :
>
> * écrans fonctionnels ;
> * parcours complets ;
> * démonstrations ;
> * préversions ;
> * captures ;
> * URL testables.
>
> UX/UI
> Je souhaite que l'effort reste concentré sur :
>
> * simplification ;
> * réduction des clics ;
> * regroupement des fonctionnalités ;
> * cohérence avec la vision « Trouve-toi un Jules. L'assistant RH sur qui compter. »
>
> Pas de nouveaux écrans sans nécessité démontrée.
> Testeur QA
> Tester systématiquement :
>
> * les 3 rôles ;
> * desktop ;
> * mobile ;
> * largeur 390 px ;
> * droits ;
> * parcours réels.
>
> Prioriser les anomalies :
>
> * Bloquant
> * Majeur
> * Mineur
>
> Objectif projet
> Le succès n'est plus d'ajouter de nouvelles fonctionnalités.
> Le succès est :
>
> * une application démontrable ;
> * un parcours utilisateur simple ;
> * des fonctionnalités cohérentes ;
> * un GTA fonctionnel ;
> * un module B fonctionnel ;
> * une démonstration convaincante pour le jury.
>
> Je préfère moins de fonctionnalités mais entièrement terminées, testées et démontrables.
> Poursuivez en mode livraison. Aucun nouveau chantier ne doit être ouvert sans blocage réel ou validation explicite de ma part.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` D-081.
- Module B développé en 8 étapes (migrations `20261121000001` et `20261121000002`, offres, Kanban, fiche candidat, entretiens, onboarding et PDF, création du collaborateur, statistiques, jeu de démonstration) ; recette locale `docs/recette/pv-module-b-local.md` (3 majeures, corrigées ensuite) ; 838 tests à la fin du lot.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 17 — Priorité à la validation en ligne et socle métier du module C

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Prioriser la validation en ligne, ne pas fusionner la PR n°4, préparer la recette en ligne et les livrables, et autoriser rh-metier seul à préparer le socle métier du module C. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Le développement du GTA, des lots A/B/C et du module B est prioritaire jusqu'à validation en ligne.
>
> Je ne dispose pas actuellement des accès Supabase nécessaires pour appliquer les migrations et exécuter les étapes de docs/recette/demo-en-ligne.md.
>
> Les actions ont été transmises à la personne disposant des accès. Elles devraient être réalisées dès que possible.
>
> En attendant :
>
> 1. Ne fusionnez pas encore la PR n°4 dans main.
> 2. Continuez les corrections et la stabilisation éventuelles du GTA et du module B.
> 3. Préparez la recette en ligne et les parcours de démonstration.
> 4. Préparez les livrables (README, rapport de cadrage, journal de prompts et rapport final) lorsque cela n'interfère pas avec le développement.
>
> Concernant le module C Talent / Performance :
>
> Je ne souhaite pas démarrer l'UX, le développement ou la recette du module C tant que la préversion du GTA et du module B n'a pas été validée.
>
> En revanche, j'autorise uniquement rh-metier à préparer le socle métier du module C.
>
> Livrables attendus :
>
> - périmètre fonctionnel minimal conforme au cahier des charges ;
> - règles de gestion numérotées ;
> - rôles concernés ;
> - droits associés ;
> - critères d'acceptation ;
> - simplifications éventuelles explicitement documentées.
>
> Je ne souhaite pas :
>
> - de maquettes ;
> - de développement ;
> - de nouvelles analyses UX ;
> - de nouveaux audits RGPD ;
> - de nouvelles propositions hors périmètre.
>
> Objectif : être prêts à démarrer le module C dès validation en ligne du GTA et du module B, sans ouvrir un nouveau chantier complet dès maintenant.
>
> Continuez à me remonter uniquement :
> - les livraisons ;
> - les anomalies réelles ;
> - les blocages ;
> - l'avancement du socle métier du module C.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` D-082 ; `docs/recette/demo-en-ligne.md` (migrations, pré-chargement, parcours à jouer) ; `docs/recette/pv-lot-c-et-reprises.md`.
- `docs/regles/module-c-entretiens.md` : RG-ENT-01 à 20, S-ENT-01 à 13, droits, scénario du CDC §8 ; stabilisation de la barre latérale (857 tests au dernier commit).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 18 — Revue produit et UX avant validation en ligne

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Faire une dernière passe UX sur 7 irritants de la préversion (colonnes de l'import, doublon de vue, recherche centrale, agenda, absences, portails, aide à l'import) sans nouvelle fonctionnalité. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> REVUE PRODUIT ET UX – CORRECTIONS AVANT VALIDATION EN LIGNE
>
> Avant toute fusion de la PR n°4 ou tout travail sur le module C, je souhaite une dernière passe Produit / UX sur les écrans existants.
>
> L'objectif n'est pas de créer de nouvelles fonctionnalités.
>
> L'objectif est de supprimer les derniers irritants UX observés dans la préversion.
>
> Merci d'analyser les points ci-dessous et de :
>
> - vérifier si le constat est exact ;
> - proposer la meilleure solution UX ;
> - identifier les impacts techniques ;
> - corriger immédiatement lorsque cela est simple et non bloquant ;
> - soumettre les arbitrages uniquement si plusieurs options pertinentes existent.
>
> Je privilégie systématiquement :
>
> - simplicité ;
> - lisibilité ;
> - cohérence des rôles ;
> - réduction des clics ;
> - cohérence globale du produit.
>
> ---
>
> # 1. Import – tableau des incohérences
>
> Constat :
>
> Certaines colonnes affichent des intitulés techniques ou peu compréhensibles.
>
> Exemple :
>
> "Colonne"
>
> au lieu de
>
> "Mail"
>
> Attendu :
>
> - vérifier tous les intitulés de colonnes ;
> - utiliser des noms métier compréhensibles ;
> - analyser l'ergonomie des filtres ;
> - analyser la gestion de l'affichage des colonnes ;
> - proposer toute amélioration simple augmentant la lisibilité.
>
> ---
>
> # 2. Accueil – changement de vue
>
> Constat :
>
> Le bouton ou lien :
>
> "Passer en vue collaborateur"
>
> fait doublon avec le système de changement de vue déjà présent.
>
> Attendu :
>
> - supprimer les doublons ;
> - conserver une seule méthode cohérente de changement de vue.
>
> ---
>
> # 3. Accueil – recherche globale
>
> Constat :
>
> La recherche n'est pas suffisamment mise en avant.
>
> Attendu :
>
> - placer la recherche avant le bloc de bienvenue ;
> - faire de la recherche le principal point d'entrée du produit ;
> - permettre la recherche :
>   - de collaborateurs ;
>   - d'utilisateurs inactifs ;
>   - de fonctionnalités ;
>   - de pages ;
>   - d'informations métier ;
> - afficher clairement le statut "Inactif" lorsqu'une personne est inactive.
>
> Objectif :
>
> Une expérience proche des modèles Gmail, Notion ou Slack où la recherche est centrale.
>
> ---
>
> # 4. Agenda de l'accueil
>
> Constat :
>
> L'agenda est fonctionnel mais son UX reste perfectible.
>
> Attendu :
>
> - revoir l'organisation des informations ;
> - améliorer la lisibilité ;
> - réduire la charge cognitive ;
> - rendre l'information immédiatement compréhensible.
>
> Attention :
>
> Je ne demande aucune modification métier.
>
> Uniquement une amélioration UX.
>
> ---
>
> # 5. Gestion des absences
>
> Constat :
>
> La page contient trop d'informations visibles simultanément.
>
> Attendu :
>
> - permettre de masquer ou afficher :
>   - l'historique ;
>   - les brouillons ;
> - réduire le bruit visuel.
>
> ---
>
> # 6. Portails RH et Manager
>
> Constat :
>
> Des éléments destinés au portail Collaborateur restent visibles.
>
> Exemples :
>
> - "Passer en vue collaborateur"
> - "Mes absences"
>
> Attendu :
>
> Portail RH et Manager :
>
> - A traiter
> - Mes décisions
> - Délégations
>
> Portail Collaborateur :
>
> - Mes absences
> - Solde
> - Historique
> - Brouillons
>
> Vérifier la cohérence complète des vues.
>
> ---
>
> # 7. Tableau d'aide à l'import
>
> Vérifier que les informations suivantes apparaissent explicitement :
>
> - Séparateur : virgule recommandée ; point-virgule Excel accepté et converti automatiquement.
> - Encodage : UTF-8 ou Excel Windows accepté.
> - Valeurs inconnues : mise en incohérence et traitement RH_ADMIN.
> - Valeurs interdites : = + - @ en début de cellule.
> - Longueur maximale : 255 caractères.
>
> L'objectif est qu'un utilisateur puisse réussir un import sans consulter d'autres documents.
>
> ---
>
> # Cadre important
>
> Ne démarrez pas de nouvelle réflexion sur :
>
> - la charte graphique ;
> - les couleurs ;
> - le branding ;
> - Jules ;
> - le design global.
>
> Je constate que certains ajustements visuels seront probablement nécessaires.
>
> Toutefois, la refonte graphique sera réalisée dans une phase dédiée après :
>
> - validation en ligne du GTA ;
> - validation en ligne du module B ;
> - cadrage du module C.
>
> Pour le moment, concentrez-vous uniquement sur l'UX, la lisibilité et la cohérence produit.
>
> ---
>
> # Livrable attendu
>
> Je souhaite un retour synthétique :
>
> 1. Point validé tel quel.
> 2. Point corrigé.
> 3. Point nécessitant arbitrage.
> 4. Impact technique estimé.
> 5. Date de prise en compte prévue.
>
> Maximum 2 pages.
>
> Je ne souhaite ni nouvel audit global, ni nouvelle réflexion stratégique.
> Je souhaite uniquement finaliser l'expérience utilisateur avant la validation en ligne.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` D-083 ; `docs/produit/revue-ux-finale.md` (tableau des 7 points, 4 arbitrages avec options) ; 6 commits de code (intitulés métier, un seul sélecteur de vue, recherche avant le bonjour avec pages, agenda, sections repliables, portails RH / manager / collaborateur, aide à l'import en 5 phrases vérifiées dans le moteur).
- Un défaut de test découvert (30 tests dépendants de l'heure de Paris, après 23 h UTC) et corrigé (commit `48e70a1`) ; 870 tests verts.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_


## Entrée 19 — Passage des sous-agents aux skills, recette E2E dans le navigateur et tri du journal

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 29/11/2026 · _Auteur à préciser par l'équipe_ · Claude Code, session cloud (modèle : claude-opus-5-5, après changement de modèle demandé en cours de session) |
| **Objectif** | Remplacer les sous-agents par des skills, mettre en place une recette E2E dans le navigateur, rendre le code lisible par un LLM et trier le journal de prompts à rendre. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> dis moi si tu es d'accord pour:
> et parle moi plus techniquement et synthetiquement.
>
> je veux plus utiliser les agents, pour le QA, je veux un QA qui utilise le navigateur pour tester chacunes des features E2E.
> le PO je veux un skill, le rgpd pareil, redige les skills sous le fonctionnement des sous agents, je veux la même guidance, UI-UX, je veux un skill aussi, validation humaine juste de ta part quand tu le sens necessaire.
>
> developer je veux même pas de skill, je te mettrais sur un bon model. mais le developement doit être comprehensible le plus possible par tes agents, un LLM.
>
> journal de prompt, deja trie, je veux que les infos interessantes, importants, mais pas ceux ou on s'est trompé ou ceux ou on dit des trucs debile. je dois le rendre à l'école donc je dois bien me vendre dedans.
>
> rh-metier, un skill aussi !!

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Réponse de l'IA avant toute action : accord sur les skills, la recette E2E et les conventions de développement ; validation humaine conservée sur 6 déclencheurs (nouvelle règle, écart au CDC, périmètre, nouvel écran, suppression de données, fusion sur `main`) ; **désaccord sur le tri du journal tel que formulé** (CDC §12 : un journal sans erreurs ni dérives est jugé factice, 0/4), contre-proposition : retirer le bruit, garder les erreurs suivies d'une correction. Accord de l'équipe (« vas y »).
- 5 skills créés dans `.claude/skills/` (product-owner, rh-metier, rgpd-securite, ux-ui, qa-e2e) à partir des consignes des agents ; dossier `.claude/agents/` supprimé.
- `CLAUDE.md` réécrit (skills, circuit, déclencheurs de validation, conventions de développement, journal) ; `docs/architecture.md` créé.
- Recette E2E : Playwright 1.63.0, `playwright.config.ts` (projets 13 pouces et tablette), `tests/e2e/` ; 26 tests en lecture seule joués sur l'URL publique, 26 réussis ; les scénarios qui écrivent en base sont désactivés tant qu'aucune base de test n'existe.
- Journal : `docs/journal-prompts-rendu.md` (18 entrées retenues sur 25) et `docs/journal-prompts-selection.md` (justification) ; journal source inchangé.
- Décision D-127 (renumérotée : D-121 était déjà pris par d'autres PR) et questions Q-CDC-01 et Q-CDC-02 ajoutées à `docs/decisions.md` ; libellé d'aide de `date_fin_contrat` complété (CDD **ou stage**, comme le moteur d'import et le CDC §4.1) ; mention SQLite du README corrigée (le CDC §11 l'accepte si les données persistent).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---


## Entrée 20 — Workflow git : branch develop et nommage feature/fix/chore

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 29/11/2026 · _Auteur à préciser par l'équipe_ · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Mettre en place une branch d'intégration `develop` et une convention de nommage des branches, après le retour de la consultante. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Oulalalala la consultante est pas cotente !!!!!!!
>
> Je veux que la branche main soit la branche develop, que les branches de la team se crée a partir de develop. et qu'elles aient les noms propoices: feature/ opur une feature, fix/ pour un fix et chore/ pour du chore.
>
> pas compris: fusion-elsa-*	Anciennes branches de fusion manuelle, déjà fusionnées
>
>
> arrete de translate les mots techniques, branch=branch, merge=merge, repo=repo pas depot... pas de fusion MDR
>
> MDR je viens de voir le nom aleatoire des branchs mais ça va pas !!!! une bonne branche c'est pas exemple pour ajouter une feature de nouveaux bouton = feature/add_new_button_on_main_page
>
> ce sont toutes des PR pas merge ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Constat de l'IA : aucune des 6 PR ouvertes n'est mergée (dernier merge sur `main` le 25/11) ; le numéro D-121 est utilisé par trois PR différentes ; la PR n°13 crée d'autres skills qui recoupent ceux de l'entrée 26.
- Branch `develop` créée depuis `main` (`1aac6e0`).
- Le travail de l'entrée 26 (une seule branch au nom aléatoire, sujets mélangés) est redécoupé en 3 branches depuis `develop` : `feature/import_help_rules_in_table`, `chore/replace_agents_with_skills_and_add_e2e_tests`, `chore/sort_prompt_journal` ; la PR n°18 est remplacée par 3 PR vers `develop`.
- Décision de l'entrée 26 renumérotée D-127 ; workflow git consigné en D-128 et dans `CLAUDE.md` §13 ; règle « termes techniques non traduits » ajoutée au style de réponse.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---


## Entrée 21 — Revue du module Entretiens et performance (module C)

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 27/11/2026 · Elsa PAYAN · Claude Code, session cloud |
| **Objectif** | Faire le point sur le module Entretiens et performance (module C), vérifier les rapports et les règles existants, et proposer des améliorations, sans modifier le code. |

**Prompt initial** (mot pour mot) :

> Tu travailles sur le dépôt du projet SIRH « Jules ». Tu es l'orchestrateur défini dans CLAUDE.md.
>
> ## Objectif
> Tu dois développer le module Entretien - Talent perf pour que le SIRH soit un best of bread de ce module.
>
> ## Périmètre
> - À faire : améliore le processus, rajoute des idées, répond bien au cahier des charges
> - Commit et push : [« aucun commit ni push » | « commite et pousse sur la branche indiquée, puis ouvre la PR »]
>
> ## Étape 0 : lecture (avant toute modification)
> Lis `CLAUDE.md`, `docs/INDEX.md`, puis les fichiers qu'il désigne pour ce sujet, et `docs/decisions.md`.
>
> ## Étape 1 : vérifier avant de corriger
> Vérifie ces points et consigne le résultat dans ton rapport : les rapports fournit par l'agent métier.
> Si un point contredit ma demande ou la documentation, suis le code ou les fichiers qui font foi, et signale l'écart.
>
> ## Étape 2 : réalisation
> [Les actions demandées, numérotées.]
> Règles :
> - Ne tranche aucune décision qui revient à l'équipe : décris l'état réel et propose une décision à consigner.
> - Si un outil ou une syntaxe ne permet pas un cas, dis-le au lieu d'inventer. Vérifie dans la documentation officielle quand c'est utile.
> - Une information n'apparaît qu'à un seul endroit ; renvoie vers le fichier qui fait foi.
> - Aucune donnée réelle, aucun secret.
>
> ## Étape 3 : vérification
> - Vérifie que chaque chemin cité existe.
> - Lance `npm test` avant et après, et compare.
> - [Autres contrôles : format YAML, liens, etc.]
>
> ## Rapport final (en français, pour des non-développeurs)
> 1. Fichiers créés et modifiés.
> 2. Résultat des vérifications de l'étape 1, point par point.
> 3. Décisions que tu n'as pas prises et que l'équipe doit trancher, avec ta recommandation.
> 4. [Ce que tu veux en plus : tests à lancer, risques, prochaines étapes.]
> Ne déclare pas la tâche « terminée » : écris « prêt pour revue ».
> Auteur de ce prompt pour le journal : Elsa.

**Résultat brut** (résumé factuel) :

- Fichier créé : `docs/produit/module-c-revue-orchestrateur-2026-11-27.md` (état vérifié, propositions P1 à P6, décisions à consigner).
- Aucun code modifié. Aucun commit ni push (consigne non renseignée dans la demande).
- `docs/INDEX.md` absent du dépôt ; lecture faite dans les fichiers désignés par CLAUDE.md.
- Q-04 et Q-08 ouvertes dans `docs/decisions.md` ; statut du module C contradictoire entre D-080, D-082 et D-085.
- Base légale vérifiée en ligne (loi n° 2025-989 du 24/10/2025, C. trav. art. L6315-1) ; périodicité « 4 ans » non confirmée, à vérifier.
- `npm test` : 2591 tests verts avant modification.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---


## Entrée 22 — Correction du script de contrôle, build et tests, déploiement de develop

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 30/11/2026 · Elsa PAYAN · Claude Code, session cloud (application de bureau) (modèle : claude-opus-5-5) |
| **Objectif** | Corriger le faux « À REJOUER » du script de contrôle, vérifier `develop` (build et tests), puis déployer en production en mergeant `develop` dans `main`. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> d'accord donc est à jour ? oui corrige le script. Je peux deploy sur vercel ?

Relances dans la même session (mot pour mot) :

> lance le build et les tests sur develop

> merge develop dans main pour déployer

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `supabase/controle-migrations.sql` corrigé : le bloc `presents` lit `pg_attribute.attnotnull` pour les contraintes `*_not_null` (commit `6604ce4`, branch `claude/funny-ptolemy-yt3w1a`, PR n° 26 vers `develop`). Vercel preview : prêt.
- Incident : en repositionnant sa branch de travail sur `develop`, l'IA a réinitialisé une branch locale qui portait le commit `371bce6`. Vérification faite : ce commit était déjà sur `main`, rien n'a été perdu.
- Sur `develop` (`d690cde`) : `npm run lint` 0 erreur ; `npm test` 2 591/2 591 ; `npm run build` OK avec des variables Supabase factices. Tests E2E non lancés.
- Merge `develop` → `main` **non fait** : une PR existait déjà (n° 22, ouverte par Elsa). Le statut Vercel du commit `d690cde` est en échec (« Git author elsapayan95-ship-it must have access to the project on Vercel to create deployments »). L'IA a signalé qu'un merge fait depuis le compte d'Elsa serait probablement bloqué de la même façon, et a proposé que le merge soit fait par Eloïse.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---


## Entrée 23 — Page carrière inaccessible : diagnostic et mise en ligne préparée

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 30/11/2026 · Elsa PAYAN · Claude Code, session cloud (application de bureau) (modèle : claude-opus-5-5) |
| **Objectif** | Comprendre pourquoi la page carrière ne fonctionne pas, puis préparer sa mise en ligne pour qu'Eloïse n'ait plus qu'à merger. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Je n'arrive pas à faire fonctionner la page carrière. Tu sais pourquoi ?

Relance dans la même session (mot pour mot) :

> tu peux tout faire et comme ça je fais que faire le merge à ELOISE

Accord donné par questionnaire pour chacune des 4 migrations : « Oui, appliquer » (×4).

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Diagnostic : le code du site carrière (`/carrieres`) n'existait que sur la branch `claude/lucid-thompson-ro1eeg` (absent de `develop` et de `main`) ; les tables `carriere_*` étaient absentes de la prod ; le dépôt de candidature ne s'ouvre que si 7 variables `CARRIERE_*` sont renseignées dans Vercel.
- Merge de la branch carrière dans `claude/funny-ptolemy-yt3w1a` (commit `17fe11a`, PR n° 26 vers `develop`). Conflits limités à `docs/decisions.md` et `docs/journal-prompts.md` ; l'entrée « Revue du module C » de la branch carrière est renumérotée 28 (le n° 26 était déjà pris), contenu inchangé. Après merge : lint 0 erreur, 2 774/2 774 tests, build OK.
- Constat : la branch modifiait une migration déjà appliquée (`20261127000002_candidature_interne`) ; sans effet, car `20261128000001` refait le même changement.
- 4 migrations appliquées en prod via le connecteur Supabase, après accord : `20261128000001` à `20261128000004`. Avant chaque réécriture, contrôle que la nouvelle liste d'événements ou la nouvelle fonction contient l'ancienne. Contrôle après coup : 5 tables avec RLS, textes v1 à v3, référence publique sur 5 offres, 14 fonctions fermées au public, 7 candidatures intactes.
- Décision D-139 ajoutée (commit `a562523`).
- Variables Vercel **non saisies** : aucun accès au projet Vercel (équipe d'Eloïse, erreur 403). La liste des variables est dans la PR n° 26. Le responsable du traitement et l'adresse RH ne sont pas renseignés (à fournir par l'équipe).
- Incident : une mise à jour de la description de la PR n° 26 l'a vidée (échec du script de l'IA) ; la description a été réécrite aussitôt.
- Page `/carrieres` du preview non vérifiée par l'IA (domaine `vercel.app` bloqué par le réseau de la session).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---


## Entrée 24 — Recrutement : application des retours de recette du 01/12/2026

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : product-owner, rh-metier, rgpd-securite, ux-ui, qa-e2e |
| **Objectif** | Relire le module B du CDC et appliquer les retours de recette du Google Doc de suivi (onglet « Copie de Suivi - 01/12/2026 ») sur Offres, Statistiques et Vivier. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Relis de cahier des charges, le module recrutement. Voici des modifications à faire : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.61fhs3hz1le1

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Lecture du CDC §7 et de l'onglet du Google Doc (5 lignes : Offres, Statistiques, Vivier, Calendrier, Onboarding). 4 questions posées avant le code ; réponses : « 2 colonnes » (Direction / Niveau), « Oui, agrégés seuls » (export des statistiques, écart à RB-16), « KPI + graphiques », « Hors de ce lot » (Calendrier et Onboarding). Décision D-140.
- Offres : filtre de statut « Publiée » par défaut côté RH, compteur par statut (`OffresClient.tsx`).
- Statistiques : filtres service / offre (recherche avec propositions) / statut / période « du … au … », chiffres clés, histogramme vertical par mois, entonnoir, barres des sources, export Excel / CSV des agrégats (global et par tableau). Fichiers : `statistiques.ts`, `statistiques-regles.ts`, `export-statistiques.ts`, `FiltresStatistiques.tsx`, `GraphiquesStatistiques.tsx`, page `statistiques/page.tsx`, moteur d'export.
- Vivier : tableau interactif (tri par flèches sur toutes les colonnes), colonnes et filtres « Direction » et « Niveau », propositions dans la barre de recherche, retrait de la bulle de Jules et des phrases en gris.
- Docs : `docs/regles/recrutement-retours-2026-12-01.md` (RG-REC-52, RG-STA-01 à 06, RG-VIV-17), `docs/produit/recrutement-retours-2026-12-01.md`, `docs/rgpd/module-b-recrutement.md` §18, D-140.
- Tests : Vitest 2 790 / 2 790 verts (nouveaux : suggestions, filtres et export des statistiques ; tests du vivier et des statistiques mis à jour) ; `npm run lint` vert. Spécification Playwright `tests/e2e/recrutement-retours-d140.spec.ts` écrite, **non exécutée** (pas de variables d'environnement Supabase ni d'accès à l'aperçu Vercel dans la session). Aucune vérification visuelle dans un navigateur.
- Point laissé à l'équipe : définition des dates de la période (date de candidature / date du passage en « Intégré »). Validée ensuite par Elsa PAYAN : « Je valide les dates de période proposées » (D-140).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_


## Entrée 25 — Tableaux de bord : couleurs et filtres après mise en ligne

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : product-owner, ux-ui ; skill dataviz (validation de la palette) |
| **Objectif** | Retirer les motifs des graphiques et rendre le filtrage des tableaux de bord plus évident. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Je valide la définition des onboardings à clôturer. Modification à faire : Les motifs sur les couleurs du tableau de bord ne font pas pro, enlève les. Sur les tableaux de bord, ce n'est pas évident de filtrer. Tu peux améliorer ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- RG-GTA-152 passée en « Validée » ; D-144.
- Anneaux et barres en aplats unis ; nouvelle palette de 5 couleurs passée au validateur (premier essai avec les couleurs existantes de la charte : échec sur la luminance et le chroma) ; couleurs déclarées en jetons dans theme.css après l'échec du test « aucune couleur en dur hors de theme.css ».
- Filtres du tableau RH : barre de menus déroulants, pastilles des filtres actifs, clic sur une barre ou une part pour filtrer ; manager : périmètre en boutons segmentés.
- Tests Vitest : 2 799 verts (3 tests mis à jour : motifs, liens de filtre) ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_


## Entrée 26 — Tableau de bord RH : tuiles inutiles, lenteur des filtres, export vide

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Rendre le tableau de bord des effectifs lisible et rapide quand on filtre, et réparer l'export. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Quand je met des filtres sur le tableau de bord RH et que des infos ne sont plus bonnes, elles doivent disparaitres du tableau sinon cela pollue je pense? De plus quand je séléctionne c'est très long. Tu peux tenter de rendre cela + rapide ?

> Quand j'exporte le tableau de bord R ça n'affiche rien aussi

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Règle d'affichage proposée par Claude (interprétation de « infos plus bonnes ») : tuile masquée si une seule ligne, « Autres » seul, vide ou moins de 5 personnes (D-155).
- Lenteur : chaque clic rechargeait toute la page d'accueil (tâches, 4 cartes d'activité, effectifs). Remplacé par une action serveur qui ne recalcule que le tableau ; la case cochée change immédiatement.
- Export vide : la fenêtre héritait du texte blanc du bandeau indigo ; couleur rétablie.
- 2 849 tests verts ; lint vert. Pas de mesure du temps de réponse ni de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_


## Entrée 27 — Fiche : volets cassés, un seul bouton, plus d'absences sur sa fiche

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Corriger les volets de la fiche et simplifier la modification. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> SUpprime les absences quand on voit son profil. Ca n'est pas utile. mes justes les droits. Les boutons id/ poste et compétence amènent sur la même page alors que c'est censé etre différente page. Met 1 bouton pour modifier le tout. Pas plusieurs. Chaque catégories doient amener sur chaque catégories et pas tout voir d'un coup

> Je suis dans la fiche collaborateur, mais la fiche de celui qui est co. Dis moi si e n'est pas claire

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Cause des volets qui s'affichaient d'un coup : la règle de mise en page `display: grid` annulait l'attribut `hidden`. Les tests de la livraison précédente ne le détectaient pas (ils lisaient le texte de la page, pas les styles) ; un test lit maintenant la feuille de style.
- Un seul bouton « Modifier la fiche » ; liste des absences retirée de sa propre fiche (soldes conservés).
- La précision « la fiche de celui qui est connecté » confirme l'interprétation de Claude (retrait uniquement sur sa propre fiche).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_


## Entrée 28 — Offres suggérées : exclure celles que le manager recrute

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Ne plus suggérer à une personne les offres qu'elle ne peut pas postuler. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Il ne faut pas proposer les offres pour lequel le manager embauche.. il ne va pas postuler alors qu'il embauche...

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `suggestionsCollaborateur` exclut les offres dont la personne est le manager (`id_manager`), celles dont le manager est dans sa ligne (RG-INT-03) et les offres clôturées (D-173) ; test `tests/suggestions-offres-manager-d173.test.ts`.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 29 — Recette de la preview : bouton Refuser, matching visible, planification au glisser

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Corriger les retours de la preview sur la fiche candidat et le Kanban. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> J'ai pu voir dans la preview les nouveautés, il faut que le bouton "Refuser la candidature" soit plus voyant.  (là on voit plus les supprimer qui prennent trop de place). Et je ne vois pas le système de matching

> Quand je met de présélctionner à Entretien Planifier en glissant sur le tableau, s'il n'y a pas d'entretien cela doit ouvrir directement la page "Planifier un entretien"

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Bouton « Refuser la candidature » large et collant, demandes du candidat repliées, pourcentage affiché sur les cartes du Kanban, formulaire d'entretien ouvert au glisser vers « Entretien planifié » (D-180).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 30 — Nombre de collaborateurs, adresses automatiques, matching sur CV, tri en trois volets

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Préparer des données de test réalistes, automatiser les adresses de connexion, calculer le matching depuis le CV et alléger le tri. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Le matching doit se faire sur le CV (tu dois extraire les infos sur PDF pour remplir les champs des compétences toi-même et faire le matching). Quand quelqu'un met son CV sur les offres, tu peux d'ailleurs pré-remplir le champs des compétences pour que la personne corrige.

> par contre si, fait des faux CV pour les candidats générées après. Tu pux pas trouver une solution ? Ah garde 120 personnes alors. Pas 500 mdr, je me suis peut etre emballée. Créer leur des ID (car quand tu les integre ca créer automatiquement les accès normalement : adresse mail et le MDP qui est le même pour tous)

> le mail qui est créer automatiquement quand on import des données ou intègre quelqu'un après son recrutement c'est "première lettre du prénom""nom de famille"@exemple.fr et si c'est déjà pris on rajoute 1, puis 2 puis  3 après le @. Il faut peut etre ajouter la fonctionnalité, je pensais que ça créer direct les id mais si ça ne le fait pas, paramètre le

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Matching sur le CV, texte d'information v5, tri en trois volets, motif à préciser plus tard (D-188, D-189). Fichier de 20 collaborateurs fictifs importables, adresse automatique à l'intégration, correction de la suppression des grilles (D-190). Faux CV, offres et candidats de test, documents complémentaires et questions personnalisées : non faits.


## Entrée 31 — Correction du GTA : cadrage et prompt de recette de Marie-Lou

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Marie-Lou SIMON (prompts envoyés par Éloïse SCHMIT, Marie-Lou n'ayant pas accès à Claude) · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Faire appliquer au socle GTA les retours de recette rédigés par Marie-Lou dans un document partagé, sans perdre le travail déjà fait. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Dans cette conversation on vas faire la correction GTA, ma collaboratrice Marie-Lou a préparer un prompt de correction que je vais t'envoyer ensuite, avant que tu commences le travail check-up de ce qu'y a était fais entre temps (pour pas le supprimer) et ensuite tu lances le travail : comprendre ce qu'elle attend et la mise en place en fonction.

> tu fais en prio les corrections de marie lou (elles toucheront pas ces sujets de tête c'est ok), fais le prompt de marie lou et passe tous en main

> voici le liens du prompt de Marie-Lou, fais le mets le en main et publie le sur le lien public. c'est partie

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Inventaire des PR ouvertes touchant le GTA (#17, #24, #25), lecture du document de suivi « GTA » (deux onglets identiques, 01/12 et 02/12), tableau de couverture, puis découpage en chantiers appliqués dans l'ordre du circuit (product-owner, rh-metier, rgpd-securite, ux-ui, développement, tests).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 32 — Régime de temps de travail : tout le monde au forfait jours

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Marie-Lou SIMON (prompts envoyés par Éloïse SCHMIT, Marie-Lou n'ayant pas accès à Claude) · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Décider si les cadres et les non-cadres ont des régimes de temps de travail différents. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> question : on a des cadres et des non-cadres qui se distingue dans nos collaborateurs

> parce que on vondrait mettre en place u régime différents de temps de travail selon la cat en gros : cadre ont un forfait jours et les non-cadres forfait heures 35h

> on vas mettre tous le monde au forfait jour tant pis c'est trop compliqué on garde en tête l'idée pour plus tard

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Question posée à l'IA, options présentées, décision orale de l'équipe consignée : forfait jours pour tous, distinction cadre / non-cadre gardée pour plus tard (heures, CET et paie hors périmètre).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 33 — Chantiers GTA enchaînés, arbitrages RH et migrations Supabase

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Marie-Lou SIMON (prompts envoyés par Éloïse SCHMIT, Marie-Lou n'ayant pas accès à Claude) · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Enchaîner les chantiers issus des retours de recette, trancher les règles avec le skill rh-metier et mettre en ligne chaque lot. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> lance les chantiers suivants, automatiquement les uns après les autres

> on verra plus tard gardde en t^te ça : Le solde « à une date » ne servira presque à rien... pour le 2. c'est les RH qui valide la maladie, et c'ets lui qui vérifié la PJ. le manager vois le motif (type) mais pas la PJ. oui lance les arbitrages

> tu peux pas faire toi même les migrations ?

> Mets en place les durées de conversation des arrêts ... 2 ans après qu'il soit parti de l'entreprise ... demande à notre skills RH ...

> Non, pas de plafond pendant que le collaborateur est dans l'entreprise, juste après. La période d'Elsa laisse-la de côté ...

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Chantiers livrés : arrêt maladie (champs et pièce jointe visibles du RH et de la personne seulement), régularisation d'une absence passée, circuit RH de l'accident du travail, alerte d'arrêt continu de plus de 184 jours, conservation des arrêts 2 ans après le départ (cron de purge). PR #52 à #56, #63 fusionnées, migrations 015 et 016 fournies à copier-coller, releases vers `main`. Décisions D-168 à D-170.
- La PR #24 est laissée ouverte à la demande de l'équipe.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 34 — Télétravail, plafond de la réserve, anomalie paternité, couleur distincte

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Marie-Lou SIMON (prompts envoyés par Éloïse SCHMIT, Marie-Lou n'ayant pas accès à Claude) · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Mettre en place les points du tableau de couverture retenus par l'équipe. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> CET ... ok / Solde à une date on vas le revoir / Télétravail ça il faut lancer le chantier / Horaires ok / Plafond réserve à mettre en place / Une vingtaine de types j'ai pas compris / Repos de travail de nuit et d'astreinte faut le faire / Anomalie paternité oui à faire

> Télétravail oui / Repos compensateurs on met de coter on vois apres / types: On peut les trier pour facilité le visuel genre un onglet principale + un onglets particulier à toi de réfléchie avec SKILL RH-Métier comment faire ce tri

> mets un couleur différente pour le TT genre pour le différencier des absences

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Plafond de 10 jours par an pour la réserve avec alerte non bloquante, anomalie « paternité non accolée » visible du RH (PR #94). Télétravail avec double accord manager puis RH, ancienneté de 3 mois, 25 jours par trimestre, couleur bleue propre dans les calendriers (PR #98, migration `20261202000001`). Repos compensateurs mis de côté. Règles RG-GTA-174 à 178.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 35 : GTA, deuxième vague de retours de Marie-Lou

**Date, auteur et outil** : 14/12/2026 · Marie-Lou SIMON (retours transmis par Elsa PAYAN) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Appliquer les nouveaux retours de Marie-Lou sur le GTA (champ de motif unique, bloc de solde, épuration de l'écran, un seul jour, congé N+1, retrait de l'historique collaborateur).

**Prompt initial** : « nouvelle demande de Marie Lou sur la GTA : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.6ycwz3ywq7x8 » · « Fais tout, pousse tout, met en ligne. Dis moi quand je peux envoyer Instinct pour des tests »

**Résultat brut** : branch feature/gta_marie_lou_wave2 : D-433 à D-435, RG-GTA-187 à 191, migration 54 (solde_cp_n1, decider_absence et annuler_absence), composant ChampMotif, BlocSolde, tests Vitest et SQL ajoutés.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 36 : GTA, quatrième vague de retours de Marie-Lou et récapitulatif de la réglementation

**Date, auteur et outil** : 14/12/2026 · Marie-Lou SIMON (retours GTA transmis par Elsa PAYAN, auteur précisé par Elsa le 15/12/2026) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Retirer un texte d'aide du choix des motifs, éviter le changement de page pour « Autre motif » et tenir un récapitulatif unique de la réglementation GTA.

**Prompt initial** : « nouveauté demandé par marie lou : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.v5myzi6jmfxx »

**Résultat brut** : branch feature/fix_other_reason_panel_and_gta_regulation_summary (PR 425, release PR 426) : D-437, RG-GTA-195, panneau de demande avec « Autre motif » déplié, absences posées transmises au calendrier du formulaire complet, docs/reglementation-gta.md et PDF, règle ajoutée à CLAUDE.md §11 ; npm test (3782) et lint verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 37 : GTA, cinquième vague de retours de Marie-Lou (Mes absences en un seul écran)

**Date, auteur et outil** : 15/12/2026 · Marie-Lou SIMON (retours GTA transmis par Elsa PAYAN, auteur confirmé par Elsa) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Appliquer les nouvelles lignes de l'onglet GTA du 15/12/2026 : demande d'absence dans le panneau de droite, soldes fusionnés, légende supprimée.

**Prompt initial** : « voici pour la suite de la GTA : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.q6kuy1o7havw »

**Résultat brut** : branch feature/merge_absence_request_into_side_panel : D-462, RG-GTA-196, colonne de droite (soldes puis panneau), bouton d'en-tête qui ouvre le panneau, bouton Fermer, arrêt maladie déclaré dans le panneau (jour passé inclus), légende supprimée (marques des absences posées conservées), « jours ouvrés » retiré. 3783 tests Vitest verts, lint vert. Onglet identique à celui de « Suivi - 15/12/2026 GTA 2 ».

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 38 : GTA, sixième vague de retours de Marie-Lou (panneau fusionné à refaire, légende, menu « Autre motif »)

**Date, auteur et outil** : 15/12/2026 · Marie-Lou SIMON (retours GTA transmis par Elsa PAYAN) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Traiter les lignes encore ouvertes de l'onglet GTA du 15/12/2026 (« KO à refaire », « Incomplet, continue », « A faire »), en relisant le document exporté en PDF avec ses captures d'écran.

**Prompt initial** : « pour la gta voici les nouveaux retour de Marie Lou : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.prf8rrgg6o1s elle n'est pas contente »

**Résultat brut** : branch feature/merge_absence_panel_collaborateur : D-468, RG-GTA-197, panneau unique « Absences et congés » (titre, Mes soldes, bouton de demande), légende du calendrier supprimée, « Autre motif » en bouton de menu avec l'arrêt maladie en tête ; tests Vitest mis à jour (3854 verts), lint vert. Le navigateur intégré n'était pas connecté à Google : le document a été lu par l'export PDF du connecteur Drive.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 39 : Renommage de l'onglet, plan de succession réservé à la RH, réponses aux questions ouvertes

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Renommer l'onglet en « Entretiens et performance », fixer qui désigne les postes clés et lancer en autonomie le reste du chantier (E-04, E-03, E-02b, mi-année, relance sélective, kit de préparation, équité, créneaux).

**Prompt initial** : « Je pense, pour répondre à ton mot 3, en lisant ce que tu as dit, je pense qu'on devrait déjà revoir le nom. Parce que là, il y a écrit entretien annuel en anglais, mais c'est assez large. Donc voilà. Parce que dedans, enfin, c'est pas assez, je trouve, explicite pour tout ce qu'il y a dedans. Parce qu'il y a effectivement les entretiens annuels, etc., etc. Mais il y a aussi les entretiens mi-annuels, il y a aussi, du coup, l'onglet talent. Donc je sais pas si on doit trop réfléchir à comment on organise tout ça. Donc est-ce qu'on fait un onglet, je sais pas, un entretien, performance, enfin faut réfléchir à ça. J'avoue que je suis un peu fatiguée, donc j'ai un peu du mal à faire le lien dans ma tête, mais voilà. Pour ta question, c'est la RHL qui désigne les postes clés. Oui. Oui. Ouais, je suis d'accord avec près à 100%. Est-ce que les managers voient-ils J'ai pas compris. Redis-moi la dernière question. Et réfléchis à ce qu'on lance ce soir. Faudrait qu'on arrive à tout lancer ce soir sans que tu me poses de questions. En fait, pose-moi toutes les questions maintenant que tu peux avoir. Et au moins, je te lance en autonomie, tu me fais genre, entre guillemets, 95% du chantier qu'on a. Et au moins, demain, on corrige, tu vois. On revoit tout, on recorrige tout, et on remet tout au clair. Au moins, on a, entre guillemets, la base de tout ce qu'on veut avoir. Et est-ce qu'il manque des choses parmi le prompt initial que je t'avais envoyé ? Genre des informations que je voulais rajouter, etc. Est-ce qu'il manque des choses ? Parce que j'avoue que j'ai un petit peu oublié. » · « Après, c'est toujours priorité au cahier des charges. Hein, mais... Comme tu le sens. E-09, ok, sauf que j'ai une question. Il s'affiche où? Enfin, c'est quoi le système d'affichage? Il faut réfléchir à comment on le met en place, si on veut le mettre en place. Et de quelle manière? E-05. Yes, je suis d'accord de proposer des créneaux et que du coup, ça s'intègre dans le planning qui a, je crois, l'accueil, si je dis pas de bêtises. Je ne sais plus où est le planning. « 4, ok. Ok pour la 5. Ok. Et je te renvoie à la suite le prompt initial que je t'avais envoyé mais qu'il semblerait que tu aies oublié, mais c'est pas grave. : »

**Résultat brut** : Onglet renommé ; plan de succession RH seule (migration 130, D-444) ; pistes de développement (E-03, migration 140, D-445) ; objectifs de l'équipe (E-02b, D-446) ; mi-année (migration 150, D-447) ; reconduire et relance sélective (migration 160, D-448) ; kit de préparation (D-449) ; démo (migration 170, D-450) ; équité (RG-ENT-61, D-451) ; créneaux (migration 180, D-452). Prompt initial du module C recollé par Éloïse : voir le début du journal pour son texte.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 40 : Échecs de déploiement Vercel, limite quotidienne, migrations Supabase faites par Claude

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Comprendre les échecs de déploiement Vercel, faire appliquer les migrations par Claude via le connecteur Supabase et poursuivre le chantier sans écraser le travail des autres modules.

**Prompt initial** : « Donc je t'ai laissé, j'ai reçu plusieurs, fails de Vercel. Donc je sais pas si regarde, check, mais j'en ai reçu -4, tu vois? Donc check ce que c'est. Et je vais commencer j'ai d'autres trucs à faire, mais dis-moi ce que je fais. Et tu as fait tout ce qu'on a dit là? Tu as tout fini? » · « T'es mignon, tu donnes des consignes, sois plus passé. Comment je fais pour... Relance le déploiement. Comment je fais? » · « Après, j'avoue que j'ai peut-être plus de token Vercel, hein. Et par contre, je comprends pas pourquoi à chaque fois c'est moi qui dois faire les migrations sur Supabase alors que je suis censée faire les accès, donc je t'en supplie, fais-le. » · « toujours autoriser » · « ok Oui, j'ai plus de token Vercel, effectivement. Mais du coup, est-ce que tu peux continuer en attendant de faire la prod, entre guillemets, du reste, et on déploie tout demain? Je sais pas ce qu'il te reste à faire, mais tu peux t'avancer, quoi. Si t'es bloqué. Tu me dis, hein, moi je connais pas. Je te laisse en autonomie si t'as pas de questions. Lance le maximum que tu peux lancer ce soir. Au moins demain, on a juste à faire le déploiement Vercel et à faire le contrôle. » · « Je me permets de te rappeler un truc, tout ce que tu mets en prod, il faut jamais écraser ce que les filles ont déjà fait. D'accord? Elles ont touché la GTA, à l'accueil, au recrutement, elles ont touché à beaucoup de trucs. Il faut pas écraser, il faut prendre ce qui a déjà été fait et améliorer avec ce que nous on rajoute. Garde vraiment ça en tête, à chaque fois que tu lances quelque chose. »

**Résultat brut** : Cause des 4 échecs : composant navigateur de la succession important le service serveur ; correctif 7d9d3d0. Limite Vercel de 100 déploiements par jour atteinte (erreur 402), déploiement impossible ce soir. Migrations 120 à 180 appliquées sur le projet Supabase par Claude et vérifiées (RLS, fonctions). Fusion de origin/main dans la branch, décision module C renumérotée D-453 (D-437 pris par la GTA), carte d'action « Mes entretiens » (C-15, RG-ENT-63, D-454).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 41 : Onglet « À réaliser » de la RH, doublon dans Talents, kit de préparation

**Date, auteur et outil** : 15/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire revoir l'onglet « À réaliser » côté RH, supprimer le doublon dans Talents et redessiner le kit « Prépare ton entretien ».

**Prompt initial** : « dans quel situation la rh vas réaliser des entretiens » (2 captures) · « sois plus visuel et compréhensibe dans le déroulement » · « l'onglet est pas explicite sois il n'est pas utile sois il est a repenser » · « Option A, masque l'onglet quand il est vide » · « la je trouve dans talents c'est répétion avec ce qui est en bas de plus je trouve ça pas beau et c'est pas évident qu'on peut ouvrir la liste des collaborateurs » (capture) · « c'ets laid refais » (capture « Prépare ton entretien »)

**Résultat brut** : Onglet renommé « Mes évaluations à conduire » et masqué à zéro pour la RH (RG-ENT-66, D-458) ; bloc « Talents à fort potentiel » supprimé et listes repliables avec « Voir la liste » ; kit de préparation redessiné en cartes numérotées (commit 9217272).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 42 : Outils d'évolution, fausses formations, tutorat et départs : cadrage

**Date, auteur et outil** : 15/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Cadrer avec le skill rh-metier la présentation des dispositifs d'évolution, les formations fictives, la mise en relation de salariés et l'anticipation des départs.

**Prompt initial** : « mais ducoup on a mis en place les outils ? c'est quoi le CDC » (capture section 4 souhaits) · « juste question en plus on propose des outils a utiliser pour qu'il puisse evoluer vers leurs souhait est ce qu'on creer des outils fictifs vraiment existant ou c'est trop pousser » · « faut réfléchir avec skil RH mais si on leurs donne accès a des outils possibles SELON ce qu'ils veulent faire il faut creer un onglets en plus, ou, de quel manière comment on fait pour que ce soit clair et pas brouillon avec les outils possibles en vracs, si on creer des fausses formations pour faire lien aussi, ect c'est chantier pour convrir tous les choix d'envie d'évolution, même mettre en lien des salariés si le salariés veut évoluer vers un postes et qu'on veut metter en place tu tutorat. autre question est-ce qu'on prévois les départ ?» · « oui mais ça alourdie pas l'entretien ? réfléchis plus » · « donc on réponds pas au besoin de monter en compétences on le combles juste par cpf ect.. » · « on garde en tête alors » · « Pour anticipé le transfert en compétences » · « tu me dis si on fait du hors sujet n'hésite pas » · « Pour moi c'est une continuité pas un hors sujet genre me dire on se fait chier a faire un entretien NICKEL et que y'a pas de suite c'est bizarre mais oui je vois »

**Résultat brut** : Questions Q-ENT-11 à 14 instruites dans docs/regles/module-c-entretiens.md (commit dcfdb6e) ; cadrage consigné en D-459 : tutorat (Q-ENT-13) et départs (Q-ENT-14) gardés « en tête » pour après la recette, avant le gel du 10/01/2027 si le temps le permet.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 43 : Ne plus demander d'autorisation inutile, journal et suite du déploiement

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Demander à Claude de ne solliciter l'équipe que lorsque c'est nécessaire et de poursuivre la suite en déployant.

**Prompt initial** : « arrête de me demander l'autorisation a chaque fois que lorsque c'est nécéssaire, merci » · « arrete de me demander à chaque fois demande moi que si c'est nécéssaire » · « LOG option 1 et ajoute les deux phrases. et oui continue la suite et déploie »

**Résultat brut** : Consigne enregistrée dans la mémoire de la session ; option 1 retenue pour la journalisation, deux phrases ajoutées, puis déploiement de la suite (voir entrées 112 et 113).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 44 : Questions ouvertes au skill rh-metier et réponses « A, A, A, A »

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire instruire par le skill rh-metier les questions ouvertes du module C et les trancher.

**Prompt initial** : « Juste pour info » (avec capture) · « Tu peux lancer la RH et tout pour les trucs, le skills RH, l'agent skills RH pour les questions qu'on a. Voilà. Et c'est tout pour la journée, non? Donc on continue demain. » · « A, A, A, A »

**Résultat brut** : Questions Q-ENT-07 à 10 instruites dans docs/regles/module-c-entretiens.md (commit 16ab9c0) ; réponses « A » consignées en D-457 (commit 46cd947).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 45 : Distinction parcours professionnel, annuel et mi-année : cohérence avec le CDC

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Vérifier que les trois types d'entretien du CDC §8 sont bien distingués dans ce que le module propose.

**Prompt initial** : « on fait la distinction de ça ? » (capture) · « Oui, puis là, je suis en train de réviser un cours de compétences et piège, c'est une des parties du cours et je me suis fait la réflexion, est-ce qu'on le distingue bien même dans l'intérieur dans ce qu'on propose dans l'entretien et dans l'entretien annuel? Et nous, on fait les 3, on est d'accord? Et on a bien avancé sur les 3? » · « D'accord, que parcours professionnel, c'est là est-ce que c'est de nous dire dans ce qu'on a mis en place, en fait, de nos 40 conversations depuis le début? Exemple, quand je parle de possibilité de, d'évolution, de formation, enfin exactement tout ce qu'on a parlé avant, c'est dans le parcours pro. C'est ça, ce que je me dis qu'on a peut-être fait de la merde, parce qu'on a mis beaucoup de trucs dans l'annuel, mais en fait, j'ai zappé qu'il y a ces 3 distinctions et dans l'annuel, c'est objectif, tu vois ce que je veux dire? C'est performance. Est-ce qu'on ferait pas un hors sujet? » · « Ah, c'est dans le cahier des charges officiel du cours, enfin du prof, donc on est obligé de le faire comme ça en fait. Ok, bah, écoute, si c'est comme ça. Non, mais c'était dans ma tête dans un souci de cohérence. Bah, ça sert à rien de refaire 2 fois la même chose, hein. Non? »

**Résultat brut** : Échange de cadrage sur les trois types d'entretien du CDC §8 (annuel, parcours professionnel, mi-année) ; aucun commit lié à cet échange.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_
