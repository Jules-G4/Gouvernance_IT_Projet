# Journal de prompts — Livrable L3

> **Livrable noté 4/20** (CDC §12). Structure imposée par le §12.1.
>
> **Exigences** : au moins **20 entrées** réparties sur toute la durée du projet (**au moins 2 par semaine de développement**) ; **au moins 4 entrées par membre** (champ « Auteur »). Conservez les **liens ou captures** des conversations : ils peuvent être demandés.
>
> **Répartition du travail** :
> - L'orchestrateur (IA) prépare **uniquement les champs factuels** : date, auteur, outil, objectif, prompt initial **mot pour mot**, résultat brut.
> - **L'équipe rédige elle-même** les champs « Problèmes identifiés », « Prompt affiné », « Résultat final » et « Apprentissage ». Un journal factice est noté **0** sur ce critère : c'est **votre analyse critique** qui est évaluée.

## Suivi du volume

| Membre | Nombre d'entrées (≥ 4) |
|---|---|
| Elsa PAYAN | 10 (entrées 16 à 25) ; les entrées 1 à 15 sont signées « Équipe 4 » : auteur à préciser par l équipe |
| _Membre 2_ | 0 |
| _Membre 3_ | 0 |

| Semaine | S1 | S2 | S3 | S4 | S5 | S6 | S7 | S8 |
|---|---|---|---|---|---|---|---|---|
| Entrées (≥ 2 par semaine de développement) | 14 | | | | | | | |

---

## Modèle d'entrée (à copier)

```markdown
## Entrée NN — <titre court>

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | JJ/MM/AAAA · Prénom · Outil (modèle utilisé) |
| **Objectif** | Ce que nous voulions obtenir, en une phrase. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> …

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

…

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_
```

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

## Entrée 05 — Fin de l'arbitrage Q-01 à Q-03 et demande de la liste des décisions restantes

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Terminer l'arbitrage des questions Q-01 à Q-03 et des valeurs hors limites, puis obtenir la liste de tout ce qui reste à décider avant le développement de l'import et la première maquette. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Q-02 : option A 
> Point 6 : je valide la proposition avec la mise en incoherence
> Q-01 : oui, c'est normal pour la DRH Inactif : suppleant = la personne peut choisir de délégué à qui elle veut pendant ses temps de repos
> Q_03 : oui on accepte
> Q04 : ok
>
> Renvoie nous tout ce qui necessite encore une décision pour pouvoir lancer le dev et avoir notre premiere maquette

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-021 (stagiaires, option A), D-022 (valeurs impossibles en incohérence), D-023 (entretiens par le RH_ADMIN désigné, délégation pendant ses absences), D-024 (contrats échus), D-025 (périmètre de la mise en incohérence). Q-01, Q-02 et Q-03 marquées « tranchées ». La réponse « Q04 : ok » a été interprétée par l'IA comme l'accord sur le point 4 de sa liste (périmètre de D-016), et non sur la question Q-04 (9-box) : interprétation signalée à l'équipe pour confirmation.
- L'IA a listé les décisions restantes : celles qui bloquent le développement de l'import, et celles qui peuvent attendre.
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

## Entrée 06 — Validation des recommandations restantes et demande de précisions sur Q-05

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Valider les recommandations restantes des agents sur l'import CSV, préciser Q-01 et D-023, et obtenir des précisions sur Q-05. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> apporte des précision sur Q05. On valide tout le reste sauf Q-05 dont on veut des précisions.
>
> Pour Q-01 : chacun gère le périmetre par Code service. 
> D-023 : RH OBLIGATOIRE

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-026 à D-033 (sécurité et RGPD de l'import, ergonomie de l'import, taux saisi en pourcentage, RH_ADMIN désigné par code service, délégation obligatoirement à un RH_ADMIN actif, auto-validation interdite, ce que le manager voit des inactifs, freelance RH_ADMIN et durées de conservation) ; interprétation de D-025 confirmée ; Q-09 marquée tranchée sauf Q-05.
- L'IA a présenté la liste des 14 intitulés mal formés, des propositions de correction et les options de Q-05, et a demandé la table « code service → RH_ADMIN désigné ».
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

## Entrée 07 — Arbitrage de Q-05, exigence mobile et demande de la spécification finale de l'import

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

## Entrée 08 — Validation des 14 nouveaux points sur l'import CSV

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Trancher les 14 points soulevés par rh-metier et rgpd-securite en intégrant les décisions précédentes. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA ; précédé de la question « ok on attend la spec finale ; on a des trucs à valider de nouveaux ? ») :

> recommandations retenues pour les 14 points

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-036 (circuit « en incohérence »), D-037 (contrôles de l'import, table des catégories), D-038 (masquage, conservation, déconnexion automatique) et de la question ouverte Q-10 (plus aucun RH_ADMIN actif sans import).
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

## Entrée 09 — Validation de la spécification de l'import CSV et demande de la maquette visuelle

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 17/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Valider la spécification complète de l'import CSV (étape 4 du circuit) et obtenir une maquette visuelle cliquable, réutilisable dans le rapport de cadrage L1. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> ok pour tout. Produit la maquette visuelle oui !!

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-039 (validation humaine de la spécification de l'import, étape 4) et D-040 (Q-UX-11 et Q-UX-12, recommandations d'ux-ui retenues par « ok pour tout »).
- Maquette visuelle cliquable publiée par l'IA (artefact privé « Maquette import CSV SIRH », lien à conserver par l'équipe) : 11 planches, dont 8 écrans ordinateur (connexion, accueil RH_ADMIN, import, rapport, incohérences, détail et décision, historiques, accès refusé) et 3 écrans téléphone. Sources copiées dans `docs/maquettes/visuel-import/`. Style visuel neutre, sans charte graphique.
- En parallèle : alignement des statuts des documents de spécification par rh-metier, rgpd-securite et ux-ui (création de `docs/regles/simplifications.md`) ; lancement du développeur sur le socle technique et le moteur d'import.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 10 — Nouvelle direction artistique « jules. » et plan de refonte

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

## Entrée 11 — Arbitrage du plan de refonte, de l'IA, de l'agenda et du registre de rh-metier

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

## Entrée 12 — Choix du niveau Google Agenda et demande de la maquette dans la nouvelle charte

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Choisir le niveau de la liaison Google Agenda, reporter les choix sur l'IA et voir la maquette avec la charte « jules. ». |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> pour le point 17-18 : niveau 1 avec la version simple
> Pour l'ia : on choisira plus tard, j'aimerais voir la maquette avec la nouvelle charte graphique

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-048 (Google Agenda niveau 1, export .ics sans lien d'abonnement) ; Q-13 marquée tranchée.
- Maquette visuelle cliquable refaite par l'IA dans la charte « jules. », sur le même lien que la précédente : 12 planches (connexion, accueil RH_ADMIN avec JulesHero, stories et fil de rappels, import, rapport, incohérences, détail et décision, historiques, accès refusé, 3 écrans téléphone avec barre de navigation en bas, planche des états de Jules). Textes au tutoiement provisoires. Images officielles de Jules utilisées sans modification. Sources copiées dans `docs/maquettes/visuel-import/`.
- En parallèle (lancés à l'entrée 11) : ux-ui a mis à jour le plan (statut « Validé (D-042) ») et proposé le lot de messages au tutoiement (`docs/maquettes/messages-tutoiement.md`, 5 questions Q-TU-01 à 05) ; le développeur a corrigé la lecture du taux « 0,8% » (D-045) et commencé le thème et les composants.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 13 — Clé serveur, pré-chargement et accès aux prévisualisations

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Éloïse SCHMIT · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Autoriser l'usage de la clé serveur, choisir la méthode de pré-chargement et comprendre pourquoi la connexion ne fonctionne pas sur les prévisualisations. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> 1 oui, 2 A Par contre, je n'arrive pas à me connecter sur les pages previews ? Je ne vois que la page d'accueil le reste ne fonctionne pas

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- `docs/decisions.md` : ajout de D-049 (usage serveur de la clé `service_role` après vérification du rôle) et D-050 (pré-chargement par workflow GitHub Actions).
- L'IA a expliqué que la connexion échoue parce qu'aucun compte n'existe encore dans la base, et a signalé une autre cause possible (variables Vercel non cochées pour l'environnement « Preview ») ; le développeur a été relancé pour coder l'écriture côté serveur et le workflow de pré-chargement.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 14 — Validation de la spécification des absences et question sur la connexion aux prévisualisations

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

## Entrée 15 — Reprise après le travail de l'autre compte : recette de l'import et tableau de bord manager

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

## Entrée 16 — Rectifications du premier rendu et reprise des tâches des agents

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

## Entrée 17 — Priorité du jour : GTA, corrections et fiches de poste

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

## Entrée 18 — Conversion du candidat en collaborateur à l'embauche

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

## Entrée 19 — Reprise après limite d'usage : récapitulatif des agents et état des lieux

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 18/11/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Obtenir un récapitulatif de ce que les agents ont fait depuis l'arrêt (une autre session ayant travaillé en parallèle), créer le rôle Product Owner et qualifier 22 demandes sans développement. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Quand tu repars fais d'abord un recap de ce que les agents ont fait depuis l'arret car une autre IA a continuer le projet en attendant le reset.
>
> Quand tu repars fais d'abord un recap de ce que les agents ont fait depuis l'arret car une autre IA a travaillé dessus.
>
> Voici le derniers prompt envoyé à cette IA que tu peux reprendre : 
>
> Avant toute nouvelle production, je veux un état des lieux complet du travail réalisé depuis votre dernier arrêt.
>
> 1. Compte-rendu obligatoire des agents
>
> Je veux d'abord un récapitulatif structuré :
>
> Pour chaque agent :
> rh-metier
> rgpd-securite
> ux-ui
> developpeur
> testeur-qa
>
> Indiquer :
>
> ce qui a été produit depuis le dernier arrêt ;
> quels fichiers ont été modifiés ;
> quelles décisions ont été prises ;
> quels points restent ouverts ;
> quelles nouvelles questions nécessitent mon arbitrage.
>
> Je veux également un tableau :
>
> Sujet	Terminé	En cours	Bloqué	Validation requise
> 2. Nouvelle règle d'organisation des agents
>
> Je constate que le projet devient complexe et que certaines fonctionnalités génèrent trop d'écrans, trop de sous-pages et des parcours parfois peu intuitifs.
>
> À partir de maintenant, je veux qu'un rôle de Product Owner soit ajouté au fonctionnement de l'équipe.
>
> Mission :
>
> challenger systématiquement chaque fonctionnalité avant sa conception ;
> réduire le nombre d'écrans ;
> réduire le nombre de clics ;
> éviter les fonctionnalités inutiles ;
> vérifier la cohérence globale du produit ;
> s'assurer que l'expérience ressemble davantage à un produit SaaS moderne qu'à un logiciel RH traditionnel.
>
> Le processus devient :
>
> Product Owner ↓ rh-metier ↓ rgpd-securite ↓ ux-ui ↓ Validation humaine ↓ developpeur ↓ testeur-qa
>
> 3. Nouvelle mission pour l'agent UX/UI
>
> Je ne suis pas satisfaite du niveau actuel du design.
>
> L'objectif n'est pas de produire un logiciel RH classique.
>
> Je veux une expérience inspirée des outils utilisés dans la vie personnelle :
>
> Instagram
> Gmail
> Google Agenda
> Canva
> Notion
> Slack
> LinkedIn
>
> Objectifs UX :
>
> le moins de clics possible ;
> limiter les changements de page ;
> regrouper les fonctionnalités ;
> privilégier les panneaux latéraux, tiroirs, cartes interactives et modales ;
> n'ajouter un écran que lorsqu'il est réellement nécessaire ;
> navigation intuitive même sans formation ;
> expérience moderne et agréable.
>
> Je veux que UX/UI justifie désormais chaque nouvel écran créé :
>
> pourquoi cet écran est nécessaire ;
> pourquoi il ne peut pas être fusionné avec un écran existant.
> 4. Corrections fonctionnelles et UX à intégrer
>
> Je souhaite que ces points soient analysés par Product Owner, UX/UI, RH Métier et Développeur.
>
> Pour chaque point :
>
> indiquer si c'est déjà corrigé ;
> sinon proposer une correction ;
> estimer l'effort ;
> attendre mon arbitrage avant développement.
> Navigation et structure
> Supprimer ce texte
>
> Supprimer :
>
> Une vue ne te donne jamais plus de droits : elle limite ce que tu vois et ce que tu peux faire.
>
> Barre latérale
>
> Je veux pouvoir :
>
> réduire la largeur ;
> agrandir la largeur ;
> la replier si nécessaire.
> Réorganisation du menu
>
> L'objectif est d'avoir une navigation beaucoup plus claire.
>
> Je souhaite plusieurs propositions UX pour :
>
> Collaborateurs
> Import des collaborateurs
> Suivi des collaborateurs
>
> Je suspecte qu'ils peuvent être regroupés.
>
> Je veux au moins 3 propositions de menu avec avantages et inconvénients.
>
> Agenda
>
> Je ne souhaite pas d'onglet Agenda.
>
> Je souhaite :
>
> un widget Agenda directement sur l'accueil ;
> une future synchronisation Google Agenda ;
> aucun élément "Agenda" dans le menu principal.
> 5. Jules
> Conseils de Jules
>
> Les bulles de conseils de Jules ne doivent plus encombrer la barre latérale.
>
> Je préfère les retrouver :
>
> dans les cartes ;
> dans les écrans vides ;
> dans les pages d'accueil ;
> dans les confirmations d'actions.
> Évolution future
>
> À noter dans la roadmap :
>
> Ajouter plus tard :
>
> "Poser une question à Jules"
>
> Jules deviendra un chatbot RH sans IA.
>
> Objectif :
>
> répondre aux questions fréquentes ;
> guider les utilisateurs ;
> aider à trouver une action ou une information.
>
> Ce point est seulement à noter pour plus tard.
>
> Aucun développement pour le moment.
>
> 6. Module Absences
> Commentaire facultatif
>
> Quand on clique sur :
>
> "Commentaire (facultatif)"
>
> On peut l'ouvrir mais pas le refermer.
>
> À corriger.
>
> Message RH
>
> Je refuse les formulations du type :
>
> La RH risque de refuser.
>
> C'est politiquement maladroit et cela véhicule un mauvais message.
>
> Je veux une reformulation plus neutre.
>
> Personne qui valide
>
> Quand une validation est nécessaire :
>
> Ne pas afficher uniquement :
>
> RH
> Manager
>
> Je veux afficher :
>
> Prénom Nom + Rôle
>
> Exemple :
>
> Marie Dupont Responsable RH
>
> ou
>
> Thomas Martin Manager Commercial
>
> RH référente
>
> Quand le système indique :
>
> envoyé à la RH
>
> Je veux afficher :
>
> envoyé à Marie Dupont (RH référente)
>
> ou le nom de la personne réellement affectée.
>
> Délégations
>
> Déplacer les délégations dans :
>
> Gestion des absences
>
> Contenu :
>
> Poser un congé
> Mes demandes
> Solde
> Délégations
> Vue RH
>
> Une personne RH qui pose un congé doit le faire depuis sa vue Collaborateur.
>
> Elle ne doit pas déposer ses propres congés depuis la vue RH.
>
> 7. Import collaborateurs
> Barre de recherche
>
> La recherche actuelle est insuffisante.
>
> Je souhaite :
>
> Recherche par :
>
> identifiant
> nom
> prénom
> poste
> email
>
> Je ne souhaite plus la recherche par numéro de ligne.
>
> La recherche doit être partielle.
>
> Exemples :
>
> "mar"
>
> → Martin → Martinez
>
> "1"
>
> → tous les identifiants commençant par 1
>
> Avertissements
>
> Dans le rapport d'import :
>
> les avertissements doivent pouvoir être corrigés par les RH.
>
> Aujourd'hui ils semblent en lecture seule.
>
> Je souhaite une analyse de cette évolution.
>
> Dernier rapport
>
> Le bloc :
>
> "dernier rapport"
>
> semble redondant avec :
>
> "historique des rapports"
>
> Je propose sa suppression.
>
> Aide au format
>
> L'explication actuelle du format attendu n'est pas assez lisible.
>
> Je souhaite remplacer cela par :
>
> Tu te demandes comment avoir des données fiables ?
>
> Puis afficher un tableau clair :
>
> | Donnée | Format attendu | Exemple |
>
> Fusion des écrans
>
> Étudier la fusion :
>
> Historique des imports
> Historique des rejets
> Incohérences à traiter
>
> Objectif :
>
> réduire le nombre de pages et le nombre de clics.
>
> 8. Navigation générale
> Onglet Moi
>
> Fusionner :
>
> Moi
>
> avec
>
> le profil utilisateur affichant déjà le nom et le rôle.
>
> Ne conserver qu'un seul accès.
>
> Recherche globale
>
> Depuis la page d'accueil :
>
> un RH ou un manager doit pouvoir rechercher directement un collaborateur.
>
> Objectif :
>
> accéder rapidement :
>
> à son profil ;
> à son dossier ;
> à son poste.
> Tableaux
>
> Je souhaite :
>
> masquer des colonnes ;
> afficher des colonnes ;
> redimensionner les colonnes ;
> personnaliser l'affichage.
>
> Comme Excel, Airtable ou Notion.
>
> Export
>
> Tous les grands tableaux doivent permettre :
>
> export Excel ;
> export CSV.
> Typographie
>
> Dans l'historique des rejets :
>
> la colonne :
>
> "Valeur en cause"
>
> a une typographie incohérente.
>
> À corriger.
>
> 9. Identité produit
>
> Je souhaite remplacer le slogan actuel.
>
> Nouveau slogan :
>
> Trouve-toi un Jules.
> L'assistant RH sur qui compter.
>
> Je veux plusieurs propositions d'intégration dans la page d'accueil.
>
> 10. Livrables attendus
>
> Je ne veux pas de développement immédiat.
>
> Je veux d'abord :
>
> Le récapitulatif des travaux des agents.
> L'analyse de chacune de mes demandes.
> Les propositions UX/UI.
> Les impacts techniques.
> Les arbitrages qui nécessitent ma décision.
>
> Aucun code avant ma validation.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Fusion de la branche de l'autre session (tableau de bord manager, recette de l'import) ; `docs/produit/etat-des-lieux.md`, `docs/produit/demandes-equipe.md` (22 demandes).
- `.claude/agents/product-owner.md` ; `CLAUDE.md` §6 et §7 (étape 0 du circuit) ; `docs/decisions.md` D-075 (gel du développement). Quatre analyses lancées : audit UX, analyse métier, avis RGPD, impacts techniques.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 20 — Recadrage produit, priorité absolue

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

## Entrée 21 — Changement de phase : passage en livraison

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

## Entrée 22 — Arbitrages de livraison : module B officiel, module C en roadmap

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

## Entrée 23 — Validation du module B et confirmation des priorités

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

## Entrée 24 — Priorité à la validation en ligne et socle métier du module C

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

## Entrée 25 — Revue produit et UX avant validation en ligne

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

---

## Entrée 26 — Passage des sous-agents aux skills, recette E2E dans le navigateur et tri du journal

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

## Entrée 27 — Workflow git : branch develop et nommage feature/fix/chore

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

## Entrée 28 — Revue du module Entretiens et performance (module C)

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

## Entrée 29 — Contrôle en lecture seule des migrations sur la base de prod

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 30/11/2026 · Elsa PAYAN · Claude Code, session cloud (application de bureau) (modèle : claude-opus-5-5) |
| **Objectif** | Tester l'accès à l'API Management Supabase, puis lister les migrations « À REJOUER » sur la base de prod sans rien modifier. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Teste l'accès à l'API Management Supabase (GET https://api.supabase.com/v1/projects), puis exécute en lecture seule supabase/controle-migrations.sql (version de develop) sur le projet de prod et donne-moi la liste des migrations « À REJOUER ». N'applique aucune migration sans mon accord explicite, migration par migration.

Relances dans la même session (mot pour mot) :

> retente ? je pense que j'ai ajouyer le connecteur

> tu arrives à faire les migrations ?

> je ne comprendre pas, tu n'as pas pu faire les migrations ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Premier essai : `GET /v1/projects` → HTTP 401 (« Format is Authorization: Bearer [token] ») ; aucun token injecté pour `api.supabase.com`. L'IA s'est arrêtée et a proposé 3 options : reconnecter le connecteur, enregistrer un token, ou lancer le script à la main.
- Après la relance, l'appel HTTP direct répondait toujours 401, mais le connecteur Supabase était disponible : un seul projet visible (`mpkrkpguxwxifbjvhuxv`, Postgres 17.12), retenu comme projet de prod.
- Le script (74 Ko) est trop gros pour être envoyé en une seule requête ; il a été exécuté en 3 requêtes en lecture seule (blocs `presents` et `speciaux` copiés tels quels, puis comparaison des colonnes et contraintes attendues). Une requête a échoué une fois sur une erreur de syntaxe de l'IA (alias SQL), puis a été relancée corrigée.
- Résultat : le script brut aurait affiché « À REJOUER » pour `20261121000001_recrutement` et `20261123000001_entretiens` (92 contraintes `*_not_null` absentes). En fait, Postgres 17 n'enregistre pas les NOT NULL dans `pg_constraint` ; les 92 colonnes sont bien NOT NULL. Les 21 migrations sont appliquées ; aucune n'est à rejouer. Aucune migration appliquée.
- Aux relances « tu arrives à faire les migrations ? » et « tu n'as pas pu faire les migrations ? », l'IA a précisé qu'il n'y avait rien à appliquer.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

---

## Entrée 30 — Correction du script de contrôle, build et tests, déploiement de develop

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

## Entrée 31 — Page carrière inaccessible : diagnostic et mise en ligne préparée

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

## Entrée 32 — Préparation de la recette en ligne du site carrière

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 30/11/2026 · Elsa PAYAN · Claude Code, session cloud (application de bureau) (modèle : claude-opus-5-5), skill `qa-e2e` |
| **Objectif** | Préparer la recette en ligne de `/carrieres`, à lancer après le déploiement par Eloïse. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> prépare la recette en ligne de /carrieres

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- 3 fichiers de tests Playwright (30 tests par format, 60 au total) : `tests/e2e/carriere-public.spec.ts` (visiteur, lecture seule), `carriere-droits.spec.ts` (1091, 1002, 1094, 1004, lecture seule), `carriere-depot.spec.ts` (dépôt réel, désactivé sur la prod par la garde d'écriture). Compte 1094 ajouté à `tests/e2e/outils.ts`.
- Premier jet : l'attendu « code 404 » pour une offre introuvable a été corrigé en « même code pour tous les cas » (CT-CAR-02), après lecture du code (la page répond avec un rendu, pas forcément 404).
- Essai à blanc sur une instance locale branchée sur la base factice (cas indépendants des données) : 9 réussis, 1 ignoré, 1 échec (CT-CAR-37 : POST sur `/carrieres` → 200), qui correspond à l'anomalie déjà ouverte ANO-CAR-11 (Mineure).
- Pas d'exécution sur la prod : le réseau de la session bloque `*.vercel.app`, et le code n'est pas encore déployé.
- `docs/recette/plan-site-carriere.md` : nouvelle section 9 (pré-requis, commandes, cas manuels) ; `docs/recette/anomalies.md` : ANO-CAR-05 mise à jour (migrations appliquées avant le déploiement, D-139). Commit `9c61752`.
- Question laissée à l'équipe : jouer ou non sur la prod (base de démonstration) les pas du scénario qui créent une candidature fictive.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 33 — Recrutement : application des retours de recette du 01/12/2026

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

## Entrée 34 — Accueil : retours de recette du 01/12/2026, lot 1 (tâches)

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : product-owner, rh-metier, rgpd-securite, ux-ui |
| **Objectif** | Appliquer les retours de recette de l'accueil (Google Doc de suivi, onglet « Suivi - 01/12/2026 Accueil ») ; lot 1 : le bloc « Mes tâches ». |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Super nouvelle tache pour toi : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.xbht13w2ba6

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Lecture de l'onglet (6 lignes : accueil RH, manager, collaborateur, « Mes offres » du manager). Les 6 captures d'écran du document n'ont pas pu être ouvertes (proxy de la session).
- 4 questions posées ; réponses : « KPI compacts », « Jusqu'à du nouveau », « Avec l'entretien », « 3 lots, 3 PR ». Image du modèle de tableau de bord envoyée ensuite dans la conversation (« voici l'image mais c'est une inspiration pas une image à copier », puis « adapte bien à un tableau RH. C'est juste le format que j'aime »). Décision D-141.
- Lot 1 livré : tâches du rôle (RH et manager), case « C'est fait » (table `taches_masquees`, migration `20261201000010`, action serveur), « Par tâche » / « Par onglet », suppression de « Où tu en es », de « Revoir la visite », de la ligne des rejets d'import et de la carte séparée « Entretiens de recrutement » (devenue une ligne de tâche).
- Docs : `docs/regles/accueil-retours-2026-12-01.md` (RG-GTA-150 à 153), `docs/rgpd/matrice-droits.md`, D-141.
- Tests Vitest verts (tests de l'accueil mis à jour ; 2 fichiers de tests supprimés avec les composants retirés : progression et rappel de recrutement ; nouveau test des actions) ; lint vert. Pas de test E2E ni de contrôle visuel dans la session. La migration est à appliquer sur Supabase avant le déploiement.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 35 — Accueil : lots 2 et 3, puis mise en ligne directe

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : product-owner, rh-metier, rgpd-securite, ux-ui |
| **Objectif** | Livrer les lots 2 (tableaux de bord) et 3 (accueil collaborateur, « Mes offres »), appliquer les migrations et mettre l'ensemble sur `main`. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Fais tous les lots, ensuite fais les migrations puis eloise déploira en 1 fois. passe tout sur main directement car je veux voir le resultat sur l'URL public

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Lot 1 (PR #30) et lot 2 (PR #31) mergés dans `develop` par Claude ; lot 3 en PR suivante. Autorisation consignée en D-142.
- Lot 2 : tableau de bord RH compact et filtrable (6 tuiles, filtres en boutons, export, seuil de 5), stories des absences et tableau toujours visible pour le manager (D-142).
- Lot 3 : bloc « Mes droits et mes opportunités » du collaborateur, offres suggérées avec raisons et consentement pour les souhaits d'entretien (migration `20261201000011`), filtre « Mes offres » du manager (D-143). Le bouton « Poser un congé » prévu dans le bloc a été retiré après l'échec d'un test existant (règle « aucun bouton d'action directe » sur l'accueil).
- Signalé à Elsa PAYAN : merger sur `main` déploie automatiquement l'URL publique (Eloïse n'a plus d'action de déploiement à faire) ; E2E et contrôle visuel non faits avant la mise en ligne.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 36 — Tableaux de bord : couleurs et filtres après mise en ligne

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

## Entrée 37 — Accueil manager : stories, demandes, période, solde moyen

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : rh-metier, ux-ui |
| **Objectif** | Alléger l'accueil du manager et vérifier ce que le CDC impose. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Pour le manager : ne pas faire apparaite la section :  Absents de ton équipe si tout le monde est présent, par contre l'absence qui arrive 2 semaines avant sous forme de story toujours. Ne pas faire apparaitre : Demandes à valider (0) s'il n'y a rien à valider. Pour les jours d'absence en décembre : enlève que c'est que décembre et met des dates DD/MM/YYYY à DD/MM/YYY.

> retire le truc : "ton equipe" en rouge aussi. Redign. Le solde moyen ne sert à rien ? Peux tu regarder ce qui doit apparaitre dans l'accueil des managers d'après le CDC ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Relecture du CDC §5.4 : 4 éléments obligatoires (vue hebdomadaire des absences, jours d'absence par collaborateur sur le mois en cours, demandes avec Valider / Refuser, solde moyen CP et RTT). Le solde moyen est conservé (exigence du CDC), en tuile compacte ; le mois en cours reste la période par défaut des jours d'absence.
- Stories sur 2 semaines et masquées sans absent ; « Demandes à valider » masquée à 0 ; période « du … au … » (service, export, adresse) ; bandeau « Ton équipe » remplacé par des tuiles (effectif, solde moyen CP, solde moyen RTT).
- Tests Vitest : 2 800 verts (tests du tableau de bord mis à jour, nouveau test de la période) ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 38 — Tableau de bord manager : retouches, stories « En cours / À venir », vérification de l'accueil collaborateur

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : rh-metier, ux-ui |
| **Objectif** | Vérifier l'accueil du collaborateur au regard du CDC ; alléger le tableau de bord manager ; distinguer les absences en cours et à venir. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Super, ensuite vérifie regarde les prérequis obligatoire de l'accueil pour le collaborateur d'après le CDC et dis moi si on est ok

> sur le tableau de bord manager retire : (3 salariés ; freelances et stagiaires non comptés) et Mes équipes · Absences validées, jours à venir compris. Dans les jours d'absence met tout dans un meme bloc pour + de lisibilité et les filtres doivent etre tout sur la même lignes (et exporté aussi). Dans le titre garde seulement "Jours d'absence" Je regarde ce que tu m'as dit pour le collaborateur

> Pour les absences sur le tableau de bord manager rajoute un truc sur les storys pour quand l'absence est "En cours" et quand c'est "A venir"

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Vérification de l'accueil collaborateur : le CDC n'a pas de section dédiée ; exigences relevées (§5.1 soldes, saisie, fiche ; §5.3 historique 12 mois ; §5.5 étapes 2 et 5 ; §7.1 offres ; §8.2, 8.3 notification et commentaires ; §8.5 9-box interdite) toutes couvertes ; risque signalé : la fiche n'est atteignable que par le nom en haut de l'écran.
- Tableau de bord manager : mentions retirées, « Jours d'absence » en un bloc avec filtres et export sur une ligne, badges « En cours » / « À venir » sur les stories (D-145).
- Un test de la charte a échoué (arrondi « pilule » réservé à la barre de Jules) : badge passé en arrondi « petit ».
- Tests Vitest : 2 800 verts ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 39 — Demandes à valider, bouton du collaborateur, stories, tâches par onglet

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skill appliqué dans la conversation : ux-ui |
| **Objectif** | Rendre lisible la carte « Demandes à valider » et appliquer une série de retours d'écran (collaborateur, manager, « Mes tâches »). |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Quand quelqu'un fait une demande, cela apparait comme ça pour le manager. Je ne trouve pas cela très lisible. Nottament les deux phrases : du mer. 09/12/2026 (journée entière) au mar. 15/12/2026 (journée entière) · 5 jours ouvrés
> Solde RTT actuel 6,1 j → après validation 1,1 j. Tu peux regarder ?

> Je veux pour le collaborateur un bouton "Demander une absence" en dessous de son solde sur la page d'accueil.

> dans les tables, ne précise pas la date de l'envoie de la demande. Cela pollue

> Quand je clique sur la story de la personne, pour les absences, je dois arriver sur sa fiche collaborateur

> Supprime les taches par taches. Garde seulement par onglet

> les dates doivent être aligner avec les "du" et "au"

> le titre : Absences de ton équipe dans les 2 prochaines semaines n'a pas le même design que les autres titre, met le comme les autres. N'écrit sur "Absence de ton équipe" dans un encart spécifique ?

> ensuite passe tout pour que je vois sur l'URL public

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Carte de demande : type en étiquette, cases Période / Durée / Solde, sans date d'envoi ; bouton « Demander une absence » du collaborateur ; story → fiche ; « Mes tâches » par onglet ; encart « Absences de ton équipe » ; Du / Au alignés (D-146, RG-GTA-158).
- Tests mis à jour : 3 tests de la règle « aucun bouton d'action directe sur l'accueil », 9 tests de la bascule « Par tâche / Par onglet » et des groupes « À faire / En cours », 1 test du titre des stories. Suite : 2 799 tests verts ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 40 — Carte de demande : collègues déjà absents ; barre de titre des stories

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : rh-metier, ux-ui |
| **Objectif** | Remplacer le lien vers l'agenda par la réponse directe (qui est déjà absent sur les dates de la demande). |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> au lieu de "voir qui est absent ces jours là" ecrit soit "aucun absent sur ces dates" soit "nom de la personne absente sur cette date". Dev le et met le sur l'url public directement

> sur Absence de ton équipe il manque la petite bar qui signale que c'est un titre. Ajoute ça avant de publier sur l'URL public et publie les 2 truc en 1 fois

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Service « Demandes à valider » : collègues du même manager, absences validées qui chevauchent la demande, prénom et nom seulement (D-147, RG-GTA-159) ; carte : « Aucun absent dans l'équipe sur ces dates » ou « Déjà absent(s) sur ces dates : … » ; lien vers l'agenda si la lecture échoue.
- Choix fait par Claude sans question : « équipe » = même manager que le demandeur.
- Barre de titre ajoutée à « Absences de ton équipe ».
- Nouveau test (aucun absent, absent sur un jour commun, absence hors dates) ; 2 800 tests verts ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 41 — Accueil : dernières retouches manager, collaborateur et RH ; filtres RH bloqués

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5), skills appliqués dans la conversation : rh-metier, ux-ui |
| **Objectif** | Finaliser l'accueil manager et collaborateur, corriger le filtre du tableau de bord RH. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Je n'ai pas assez de token mais à reprendre quand j'en récupère. Dans ce que dis Jules, supprime : Elle a été envoyée le 01/12/2026.. Cela ne doit pas apparaitre. Sur les absences, finalement ne te restreint pas à mettre ceux des 2 dernières semaines. met toutes celle à venir, même dans 6 mois. Ensuite, je pense qu'on aura terminé avec l'accueil du Manager.

> sur les storys il faut mettre le nom de famille des personnes aussi. pas que les prénom.

> à rajouter à ta todo : pour l'écran d'accueil des collaborateurs. Supprime cette phrase : Tu es en Vue collaborateur : tu vois seulement ta fiche. Ensuite il faut mettre le titre "Mes droits et opportunités dans un bloc comme on a fait tout à l'heure. Le bouton "demander une absence" est coller au reste alors qu'il y a plein de place. Réarrange cela. Pareil "offre qui pourraient t'interesser" tout est collé c'est illislbe. Supprime cette phrase : Toi seul vois ces suggestions : ni le service RH ni ton manager. Rien n'est envoyé à personne tant que tu ne postules pas. Ton entretien ne contient pas encore de souhait de mobilité ou d'évolution. Rearrange la proposition des offres pour que ce soit plus sexy (chacun un encart, ca respire). Ne précise pas pourquoi on lui recommande. Met jules qui dit "Tu as le profil pour" et "Je pense que cela peut t'interesser" pour celle qui matche avec les entretiens. Enlève l'autorisation des entretiens. par du principe que c'est oui. Toujours pour collaborateur, Jules dit que c'est à jour alors qu'il y a l'entretien à faire ? Ce n'est pas logique ? 
>
> Pour les vues RH et Manager : dans la bar de recherche ecrit "Recherche une personne, une fonction..." au lieu de ce qui est marqué dedans car ce n'est pas intuitif. 
>
> Vue manager : le bouton "reafficher" ne fonctionne pas il renvoie vers une erreur

> Pour les droits, fait en sorte que les numéros soient plus identifiable aussi. Quand je veux filtrer le tableau de bord en vue RH sur l'accueil j'ai ce message d'erreur. Ainsi, il ne fonctionne pas...

> le bouton reafficher fonctionnent en faite. Il est juste un peu long. oublie cette demande

> super met tout direct sur l'URL Public

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Cause de l'erreur « Trop de lectures » trouvée : le tableau « Effectifs » partageait le compteur (30/min) avec les 4 cartes d'activité, soit 5 lectures par affichage, donc bloqué dès le 6e filtre. Compteur propre (60/min).
- Manager : phrase des demandes sans date ; stories sur 366 jours ; prénom + nom.
- Collaborateur : phrase de vue retirée ; encart titré ; soldes en tuiles ; une carte par offre avec bulle de Jules ; case d'accord et phrases de confidentialité supprimées (souhaits utilisés par défaut, écart RGPD signalé par Claude et consigné en D-153) ; nouvel état « Rien d'urgent : n suivi(s) en cours » à la place de « Tout est à jour ».
- Barre de recherche RH / manager : « Recherche une personne, une fonction… ».
- Numéro de décision : D-149 à D-152 déjà pris par d'autres PR, D-153 retenu.
- 8 tests mis à jour (anciens textes), 4 tests ajoutés ; 2 847 tests verts ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_


## Entrée 42 — Offres suggérées : retrait des bulles de Jules

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Rendre les offres suggérées plus visibles que la mascotte. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> C'est cata ça. On voit trop jules et pas assez les offres. Met les offres dans des cases avec un bouton "Voir" et retire les bulles de Jules.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Bulles de Jules retirées ; une case par offre, intitulé à gauche, bouton « Voir » (libellé accessible « Voir l'offre … ») à droite. Libellés « Tu as le profil pour » / « Je pense que cela peut t'intéresser » supprimés (D-154).
- 2 847 tests verts ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 43 — Tableau de bord RH : tuiles inutiles, lenteur des filtres, export vide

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

## Entrée 44 — Effectifs RH : garder l'information « un seul âge », retirer deux phrases

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-opus-5-5) |
| **Objectif** | Ne plus cacher les répartitions à valeur unique et alléger le tableau. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> j'ai rien avec que RH, mai je devrais voir si j'ai que des gens d'un seul et même age ? il faut laisser ces infos en faite. Ne les met meme pas en gros.

> supprime la phrase : Astuce : clique sur une barre ou une part d'un graphique pour filtrer dessus.

> supprime ausi

> supprime aussi Les chiffres d'activité (absences, recrutement, entretiens, onboarding) portent sur toute l'entreprise ; les filtres s'appliquent aux effectifs.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Les répartitions sans graphique utile sont dites en une ligne discrète (« tous : … » / « non détaillé… ») au lieu d'être masquées (D-156, qui amende D-155 de la session précédente).
- Les deux phrases supprimées. Le message « supprime ausi », sans objet précisé, a été rapproché de la phrase « Aucune répartition à détailler avec ces filtres » : Claude l'a supprimée avec le changement, interprétation à confirmer par l'équipe.
- 2 850 tests verts ; lint vert. Pas de contrôle visuel dans un navigateur.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 45 — Création d'offre : bandeau retiré, compétences par référentiel

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5), skills appliqués dans la conversation : rh-metier |
| **Objectif** | Alléger le formulaire d'offre et harmoniser les compétences saisies. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> dans Vue RH > creer une offre : supprime ceci "Ces textes seront publics sur le site carrière. N'y écris aucun nom de personne, aucun numéro, aucune information interne.
> Public : service, type de contrat, dates, description, profil, compétences. Interne : niveau, manager, poste de référence."
>
> Pour les compétences voulues, mets une liste déroulante avec des compétences (donc un référentiel de compétence), met aussi on peut ajouter des compétences à volet, mais ça permettra déjà d'avoir les mêmes.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Bandeau retiré du formulaire (celui de la fenêtre de confirmation de publication est conservé, la demande visait le formulaire de création).
- Référentiel de 63 compétences construit par Claude à partir des compétences clés du CSV (aucune ajoutée), liste déroulante avec recherche, pastilles retirables, ajout libre (« à volet » compris comme « à la volée »).
- Contrôles serveur inchangés. 5 tests ajoutés ; lint vert.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 46 — Recrutement : Kanban (plusieurs étapes, planifier), export, calendrier, filtres des statistiques

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5), skills appliqués dans la conversation : rh-metier, ux-ui |
| **Objectif** | Rendre le Kanban plus souple, l'export et le calendrier lisibles, harmoniser les filtres. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> dans la modification d'une offre Jules ne doit pas dire "Je ne trie jamais à ta place." donc retire le. Je ne vois toujours pas les matching ?
>
> Dans le tableau Kanban > préselectionner > rajoute un bouton "Planifier un entretien".

> Ensuite fait en sorte que je puisse avancer d'autant d'étape que je veux sur le tableau Kanban, et pas une à une

> quand j'exporte les données du recrutement c'est trop chargée les infos, fait en sorte que ce soit claire et que ça respire

> Le calendrier est affreux, redsgn pour qu'il est un look un peuplus google calendar. On doit pouvoir choisir sa vue (journée, semaine ou mois) et voir les heures pour les formats jours et semaines

> les filtres dans les statistiques de recrutement ne sont pas sexy. Modifie les pour rendres conformes aux restes

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Phrase retirée de la bulle sous le Kanban (la demande disait « modification d'une offre » : c'est la page Kanban d'une offre qui portait la phrase).
- Bouton « Planifier un entretien » sur « Présélectionné » ; déplacement multi-étapes (migration `20261201000017`, fonction `rec_deplacer`) avec garde-fous conservés, dont un entretien exigé pour sauter vers « Offre envoyée » ou « Intégré » (choix de Claude).
- Fenêtre d'export : mêmes textes, encadré aéré. Calendrier : vues Jour / Semaine / Mois en grille horaire. Filtres des statistiques : menus déroulants et pastilles.
- Question « matching » : non traitée, une précision a été demandée à l'équipe (le comparatif existant dépend du poste de référence).
- Tests ajoutés (SQL, règles, calendrier) ; migration non appliquée en production à ce stade.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 47 — Site carrière : phrase retirée, compétences en cases, conditions générales

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5), skills appliqués dans la conversation : ux-ui |
| **Objectif** | Alléger et embellir le site carrière. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Sur le site carrière supprime la phrase : Vous êtes salarié ? Postulez depuis votre espace, onglet Offres ouvertes.
>
> Les offres sont mieux mais manque un peu de sexy, on peut mettre les compétences dans des petites cases un peu en mode Notion ?
>
> Quand on postule sur le site carrière, on a : Avant d'envoyer votre candidature. Met tout cela dans des conditions générales et comme ça les gens ont juste à coché. Ca améliore la visibilité car la c'est cata

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Phrase supprimée ; compétences en petites cases ; texte d'information intégré dans des conditions générales repliables avec une seule case à cocher (écart à RG-CAR-08, signalé et consigné en D-160).
- Test ajouté ; lint vert.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 48 — Candidature interne : CV obligatoire ; « Refuser » rouge au survol

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Rendre le CV obligatoire en interne, aérer la fenêtre « Postuler », colorer les boutons de refus au survol. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Voici comment on postule aux offres en interne... redisgn aussi car c'est tout collé ce n'est pas UX. Pour postuler, il faut mettre le CV en PDF obligatoire. Il n'apparait pas ? C'est bizarre. Modifie cela. Pour

> Oui pour l 1. Laisse tomber pour la 2. Fais toi les migrations, et met tout sur l'url en ligne

> Quand je survole "Refuser" la demande je veux que a devienne rouge. Je veux ça à chaque fois que je refuse un truc

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Migration `20261201000017_kanban_multi_etapes` appliquée en production par Claude (fonction `rec_deplacer`), puis release sur `main` ([PR #71](https://github.com/Jules-G4/Gouvernance_IT_Projet/pull/71)).
- CV obligatoire en interne (champ fichier, contrôle serveur, rattachement à la carte) ; fenêtre « Postuler » en sections ; style `refus` (rouge au survol) sur les boutons « Refuser ».
- Le message de la première demande est resté tronqué (« Pour ») ; Claude a posé la question et l'équipe a répondu « Oui pour l 1 ».
- 2 873 tests verts.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 49 — Fiche collaborateur en volets, page « Moi », corrections d'affichage

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Fiches plus aérées avec volets, page « Moi » complète, doublons et défilement de Jules corrigés. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Améliore les fiches collaborateurs pour qu'elles soient plus aérer et sexy. Quand je clique sur mon profil je dois voir ma fiche manager hors je ne vois que peu d'info. Rajoute des volets avec toutes les infos de la fiche collab, modifiable si besoin etc...

> Pour la fiche : C'est eux-mêmes qui se voient donc je veux Id/coordonnées, Poste/contrat et compétence/talents dessus

> dans les tableaux de bord, sous les taches il y a ecrit "absence" et "entretiens" alors qu'elles sont déjà dans la catégoris. Cela fait doublon. supprime ces indications

> La conversation avec Jules s'arete qund on decend. Rectifie cela aussi

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Fiche en trois volets (identité et coordonnées, poste et contrat, compétences et talent), plus aérée ; page « Moi » = sa propre fiche + déconnexion ; en vue manager, sa propre fiche est complète sauf salaire et naissance (écart à RG-GTA-48 point 2, consigné D-163).
- La modification de la fiche n'est pas réalisée : question de droits posée à l'équipe (Q-FICHE-01), la question à choix n'a pas reçu de réponse.
- Rappel de catégorie sous les tâches supprimé ; panneau de Jules : `inset: auto` écrasait `top: 0`, ce qui empêchait le panneau de rester collé en haut (D-162).
- Tests ajoutés (volets, fiche propre en vue manager, révélation refusée) ; 2 876 tests verts.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 50 — Fiche collaborateur : modification validée, mise en ligne

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5), skills appliqués dans la conversation : rh-metier, rgpd-securite |
| **Objectif** | Rendre la fiche modifiable selon les droits proposés, puis mettre en ligne. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Oui je valide pour la fiche. ensuite met en ligne

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Fonction SQL `modifier_fiche_collaborateur` (modification et trace en une opération), contrôles de saisie, droits relus côté serveur, bouton de modification par volet (D-164, RG-FIC-01 à 08). La liste exacte des champs (hors salaire, soldes, profil d'accès, identifiant) est un choix de Claude à confirmer.
- Migration appliquée en production par Claude, puis release sur `main`.
- Tests ajoutés (saisie, droits, SQL).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 51 — Offres internes : page d'une offre redessinée

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Terminer le redesign des offres internes demandé plus tôt. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Il y a des choses que tu n'as pas faite non ? l'amélioration des offres internes par exemple ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Oubli reconnu : la demande « Voici comment on postule aux offres en interne… redesign » portait sur la fenêtre « Postuler » (faite) et sur la page de l'offre (non faite). Page redessinée (D-165) : en-tête avec « Postuler », cases d'information, une carte par rubrique.
- Pas de contrôle visuel dans un navigateur ; 2 889 tests verts.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 52 — Paramètres du site, boutons flottants, retouches du site carrière et des statistiques

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5), skills appliqués dans la conversation : ux-ui |
| **Objectif** | Ajouter des paramètres, remplacer la barre du bas par des boutons flottants, nettoyer deux écrans, harmoniser le sélecteur de vue. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Ensuite, peux tu ajouter les paramètres du site ? à côté de déconnection je pense. Ici, les personnes pourront modifier la langue, etc... des paramètres classiques. Pour l'applicatoin en ligne, ne met pas la bar en bas. Met des boutons flottants, c'est la nouvelle mode.
>
> Sur le site carrière dans les offres : conditions d'utilisation générale. Supprime : Environnement de démonstration : aucune vraie candidature n'est examinée. Le texte ci-dessous montre ce que verrait un vrai candidat et lire le texte complet (vos données, leur durée, vos droits).
>
> Vue RH : dans les statistiques de recrutement, remet bien les boutons exporter, ils sont collées aux choses donc c'est pas top.
>
> Dans la barre latérale, quand on est sur une vue, cela écrit en tout collé moche, rend cela harmonieux.
>
> Ensuite met en ligne le tout.

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Page « Paramètres » : langue (français seul, anglais « bientôt » désactivé, car aucune traduction n'existe), taille du texte, animations réduites, cookie sans donnée personnelle (D-166). La liste des réglages est un choix de Claude.
- Barre du bas remplacée par un bouton flottant « menu » qui déploie des boutons flottants (sous 1024 px).
- Site carrière : encart de démonstration et fin d'intitulé supprimés ; statistiques : espace sous l'en-tête des cartes ; sélecteur de vue : pastille « Vue actuelle », titre sur une ligne.
- Mise en ligne demandée dans le même message.

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_

## Entrée 53 — Fiche : volets cassés, un seul bouton, plus d'absences sur sa fiche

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

## Entrée 54 — Fiche (e-mail, coordonnées), paramètres, états vides, planning d'équipe

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5), skills appliqués dans la conversation : rh-metier, rgpd-securite, ux-ui |
| **Objectif** | Corriger la fiche et son menu, nettoyer l'accueil, créer le planning d'équipe avec focus. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Supprime ce truc avec le mot "Compris". J'aime pas les réglages, supprime les mais garde les dans la fiche collb, c'est une bonne idée ça

> Quand il n'y a pas d'info, tu mets des trucs comme ça. Je n'aime pas, tu peux faire autres choses ? de plus sexy ?

> Je ne peux modifier que ça dans la fiche ? Attention : je ne dois pas pouvoir modifier le mail !! Il faut rajouter les adresses, l'age etc... ?

> Vue actuelle est encore coupé. On peut bouger pour le voir en entier mais c'est pas top

> Dans la fiche de mes collaborateurs, refait l'onglet absence car c'est pas lisible. Quand je clique sur les storys avec les absences, il faudrait un focus sur un planning de mon équipe avec un focus sur la personne et les dates où elle s'absente. C'est possible ? Garde la D.A du calendrier du recrutement

> Enlève la mention "calculé" à coté d'AGE

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- E-mail retiré de toutes les modifications ; coordonnées (adresse, code postal, ville, téléphone) ajoutées : la question « Il faut rajouter les adresses, l'âge etc... ? » a été comprise comme une demande d'ajout, d'où une nouvelle donnée personnelle (D-171), à valider côté RGPD. L'âge existait déjà.
- Paramètres : retirés de la navigation, conservés dans la fiche ; carte « Compris » supprimée ; états vides redessinés ; pastille « Vue actuelle » sous le titre ; « (calculé) » retiré de l'âge.
- Planning d'équipe (`/absences/planning`) ouvert depuis les stories, focus sur la personne ; bloc Absences de la fiche redessiné (D-172).

**Problèmes identifiés** (fonctionnel, métier, ergonomique, sécurité) :

_À compléter par l'équipe_

**Prompt affiné** (le prompt corrigé avec les précisions métier ajoutées) :

_À compléter par l'équipe_

**Résultat final** (solution retenue ; modifications manuelles éventuelles) :

_À compléter par l'équipe_

**Apprentissage** (ce que cette session nous a appris sur le prompting) :

_À compléter par l'équipe_


## Entrée 55 — Offres suggérées : exclure celles que le manager recrute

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


## Entrée 56 — Fiche candidat lisible, CV en sur-couche, bouton « Refuser »

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Rendre la fiche candidat lisible, ouvrir les CV sans téléchargement, permettre de refuser depuis la fiche. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Quand on ouvre les CV dans les offres, il se télécharge. il faudrait plutot qu'il s'ouvre dans l'outil comme une nouvelle page en sur-couche sans se télécharger sauf si on clique sur télécharger. On est d'accord que quand j'embauche quelqu'un, les autres sont tous déjà réjétée ?

> Quand il y a un entretien d'ailleurs, ce n'est pas lisible non plus. De plus il faudrait une grille d'entretien à remplir pour aider les RH à préprarer les entretiens et prendre des notes. Je valide cette levée de regle. Commence comme tu veux

> Je n'ai pas de bouton pour rejeté le candidat ? Il faut l'ajouter !

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Réponse à la question : l'embauche refuse déjà automatiquement les autres candidatures (RG-REC-15). Le téléchargement forcé des CV du site carrière venait de l'avis RGPD §5 ; la levée a été soumise puis validée.
- Aperçu du CV en sur-couche (route inline avec contrôle `%PDF-`, en-têtes), fiche en blocs, entretiens en cartes, bouton « Refuser la candidature » (D-174). Refus en masse et grille d'entretien : non faits, en attente de validation.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 57 — Kanban en deux vues, offres dupliquées/rouvertes, grille d'entretien, calendrier cliquable

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Faciliter le tri des candidatures, la réouverture des offres, la préparation des entretiens et leur lecture dans le calendrier. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Quand je fais le glissant sur le tableau, je n'arrive pas à les apporters jusqu'à rejeter car c'est trop loin et le tableau ne défile pas avec moi quand je "porte" une candidature. On devrait faire 2 vue Kanban : 1. faire le tri "candidat/ pré-séléctionner / rejeté" on peut planifier l'entretien dedans aussi. Puis une  qui suit les pré-séléctionner / entretien / offre envoyé / rejeté et quand la personne accepté alors intégré. Pas besoin de colonne intégré ? Je ne sais pas si c'est une bonne idée. Dans les 2 cas il faut enlever la colonne intgré. Quand on a le go on clique sur "intégré" et là le collaboateur est créer tu sais le bouton qui lance l'onboarding. D'ailleurs rajoute que si la RH complète la grille d'entretien alors ca doit cocher seul que l'entretien est passé

> Oui. fais tout à la suite, sans me demander. Ne met ps "Integré" met "Créer le profil collaborateur" et ça génère la fiche collab etc.. mais normalement ca excite déjà. D'ailleurs cliquer sur ce bouton clôture l'offre car on a embauché quelqu'un. Il faudrait rajouter qu'on puisse copier-coller des offres meme déjà pourvue si on doit refaire les memes, et les réouvrir si besoin.

> dans le calendrier des recrutements, on voit mal les rdv. quand je survole le rdv je devrais voir les détails, et quand je clique dessus il faudra que j'arrive sur le profil candidat de la personne (avec la grille d'examen et le lien de connexion a

> à la visio*

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Kanban : vues « Tri » et « Suivi », plus de colonne « Intégré », bouton « Créer le profil collaborateur », défilement au glisser (D-175).
- Offres : « Dupliquer » et « Rouvrir » (migration 020, D-176). Grille d'entretien et lien de visio (migration 021, D-177, D-178). Calendrier : infobulle au survol, clic vers la fiche et la grille.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 58 — Pourcentage de correspondance et mode tri des nouveaux

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 01/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Aider à trier les nouvelles candidatures avec un pourcentage de correspondance, en ouvrant les fiches une à une. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Il faudrait un focus sur les nouveaux avec un système de match : dans le tableau Kanban je clique sur nouveau pour voir les candidats > la j'ai un profil (une fiche candidat) avec le noueau format > j'ai un scoring de est ce que le profil match avec l'offre > ensuite je dis présélectionner" ou "rejeté" et je fais àa sur tout. comme ça, ça les ouvre tout seul et m'aide à décider et moi juste je clique. Tu vois ?

> Non je veux revenir sur la regle de l'equipe et faire cette nouvelle fonctionnalité. Garde tes idées, elles sont bonnes, mais rajoute un % de matching à l'offre.  Quel problème avec le tri autm-omatisé ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- L'IA a signalé le conflit avec RG-REC-27 et les risques (RGPD art. 22, biais), puis, sur décision explicite, a ajouté un pourcentage limité aux compétences (D-179) et le mode « Trier les nouveaux » (Présélectionner, Refuser, Passer), sans tri ni décision automatique.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 59 — Recette de la preview : bouton Refuser, matching visible, planification au glisser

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


## Entrée 60 — Rond de correspondance et tri par glisser

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Elsa PAYAN · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Rendre le matching visible sur les cartes et le tri des nouveaux plus fluide. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> Je veux que le matching apparaissent sur les petites carte avec un rond et le pourcentage dedans. Et comment j'ouvre le système de tri du matching ? avec le truc de swipe ?

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Rond de correspondance sur les cartes, bouton « Trier les nouveaux » dans la barre des vues, poignée à glisser et flèches clavier en mode tri (D-181).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 61 — Nombre de collaborateurs, adresses automatiques, matching sur CV, tri en trois volets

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

## Entrée 62 — Correction du GTA : cadrage et prompt de recette de Marie-Lou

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


## Entrée 63 — Régime de temps de travail : tout le monde au forfait jours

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


## Entrée 64 — Chantiers GTA enchaînés, arbitrages RH et migrations Supabase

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


## Entrée 65 — Télétravail, plafond de la réserve, anomalie paternité, couleur distincte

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


## Entrée 66 — Menu des motifs d'absence en deux onglets, release et branchement Supabase / Vercel

| Champ | Contenu |
|---|---|
| **Date, auteur & outil** | 02/12/2026 · Marie-Lou SIMON (prompts envoyés par Éloïse SCHMIT, Marie-Lou n'ayant pas accès à Claude) · Claude Code, session cloud (modèle : claude-sonnet-5-5) |
| **Objectif** | Coder le tri des types d'absence, appliquer les migrations et mettre en production. |

**Prompt initial** (mot pour mot, tel qu'envoyé à l'IA) :

> OK pour tout, code le tri

> donne les codes à copier coller dans supabase je le fais

> c'est fait, fusionne tout et fais la release

> je viens de te connecter à supabase maintenant tu peux le faire tous seule

> tu as même accès à vercel maintenant ma star

**Résultat brut** (résumé ou extrait de ce qui a été produit) :

- Onglets « Courants » et « Situations particulières » (5 familles), six types ajoutés, congé pathologique en circuit RH (PR #99, migration `20261202000002`, D-187, RG-GTA-179 et 180). Fusion de #94, #95, #98 et #99 dans `develop` avec résolution de conflits et renumérotation des décisions (télétravail D-186, tri D-187) après collision avec celles d'Elsa. Migration `20261201000023` (d'Elsa) appliquée via la connexion Supabase, objets vérifiés par requêtes. Release #102 vers `main`, déploiement Vercel `READY`, aucune erreur d'exécution sur 2 h. Contrôle navigateur en lecture seule des deux onglets en 13 pouces et en tablette.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 62 : Tri fluide, tableau Kanban unique, recherche des offres

**Date, auteur et outil** : 02/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Corriger le mode tri (présélectionner ferme la page, refus muet), revenir à un seul tableau Kanban, ajouter la recherche et le filtre « mes offres » côté RH.

**Prompt initial** : « Quand je fais "présélectionner" cela ferme la page alors que j'ai d'autre candidat à trier » · « Finalement remet tout sur un meme tableau Kanban. cela mutiplie les clics pour rien » · « Rajoute un filtre pour la RH pour qu'elle puisse filtrer sur ces offres à elle […] » · « Rajoute une barre de recherche pour qu'on puisse chercher le nom de l'offre »

**Résultat brut** : file de tri qui se vide, motif inline, pastille de correspondance, tableau à 5 colonnes sans bascule de vue, recherche par intitulé, case « Mes offres à gérer », bouton « Annuler » rouge dans le formulaire d'offre ; décision D-197 ; 2 985 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 63 : Modèles de grille d'entretien, tri des présélectionnés, grille à côté de la fiche

**Date, auteur et outil** : 02/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Offrir des grilles d'entretien modèles (par contrat, avec favori), trier aussi les présélectionnés, afficher la grille à côté de la fiche, colorer les exports Excel.

**Prompt initial** : « Créer un truc avec plusieurs template de grille d'entretien avec des questions pré-faite et pré-enregistrer donc 1 question / 1 champs réponse pour plusieurs. Comme ça la RH peu choisir la grille qui lui plait et en créer des nouvelles. Ensuite elle choisit sa favorite qui est par défaut même si elle peut modifier sur le moment si c'est pas bon. […] » · « ajoute aussi des trucs logique genre si on fait un entretien pour un poste d'Alternance alors ça met la grille alternance par défaut meme si c'est pas la fav » · « je dois pouvoir faire le truc du tri sur les pré-séléctionner aussi. Avec "rejeté" ou "Planifier l'entretien" » · « les boutons rejeter et préselec doivent etre en haut et pas en bas. Enlève la bar latérale avec le nom des personnes […] » · « Par contre quand j'ouvre la grille d'entretien via le calendrier, cela cache le recap du profil. […] Cela devrait etre cote à cote » · « On peut designer ques les exports excel et CSV soit en tableau et en mode les en-tête c'est avec les couleurs du site ? »

**Résultat brut** : migration 20261202000010 (table modeles_grille, 2 fonctions, grille questions/compétences), écran « Modèles de grille », choix automatique du modèle, tri des présélectionnés, boutons de décision en haut sans liste latérale, grille en colonne de droite de la fiche, classeur Excel à en-tête indigo ; décisions D-200 et D-201 ; 2 998 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 64 : Retirer un refus, événements du calendrier, questions personnalisées par offre

**Date, auteur et outil** : 02/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Pouvoir retirer un refus en « commande spéciale », créer des événements dans le calendrier avec l'agenda sous les yeux en planifiant un entretien, ajouter des questions personnalisées aux offres.

**Prompt initial** : « d'ailleurs je dois pouvoir retirer un refus si besoin. En mode "commande spéciale" mais on ne sait jamais » · « Je dois pouvoir créer des evenements dans le Calendrier. Quand je créer un entretien dans les offres, le calendrier doit s'ouvrir pour m'aider à voir mes dispo » · « je valide tout l'ami » · (rappel de la demande initiale) « Quand on créer une offre d'embauche, rajoute qu'on peut rajouter des questions (soit avec un choix de réponse, soit avec rédaction) »

**Résultat brut** : fonction SQL de retrait du refus (RH, motif obligatoire, tracé) et bouton replié dans la fiche ; table d'événements personnels, bouton « Nouvel événement », agenda du jour dans le formulaire d'entretien avec avertissement de chevauchement ; tables de questions et de réponses, éditeur dans le formulaire d'offre, questions posées sur le site carrière et le formulaire interne, réponses dans la fiche ; décisions D-202, D-203, D-204 ; 3 014 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 65 : Vue RH des offres, « Mes offres » et « Toutes les offres »

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Séparer, dans la vue RH, les offres gérées par la personne (modifiables) de celles des autres (consultables), avec recherche et filtres au format habituel.

**Prompt initial** : « dans la vue des offres par les RH, il faudrait un titre : Mes offres : la en dessous les offres gerer par la RH qu'elle peut modifier. Puis en dessous Toutes les offres : et en dessous toutes les offres de l'entreprise qu'elle ne peut que consulter du coup. N'oublie pas d'ajouter sur cet écran la barre de recherche pour chercher le nom d'une offre, le manager, qui gère l'offre, les statues etc... met le format des filtres que j'aime bien »

**Résultat brut** : deux sections, droits d'écriture limités au créateur de l'offre côté serveur, barre de filtres commune (Statut, Service, Manager, Contrat) avec recherche libre ; décision D-205 ; 3 021 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 66 : Lecture seule sur les offres des autres RH, étape atteinte au vivier

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Rendre les offres des autres RH consultables sans écriture (fiches candidats ouvertes), garder un vivier commun, montrer l'offre et l'étape atteinte au vivier.

**Prompt initial** : « oui en lecture seule aussi. Par contre ils peuvent ouvrir les pages candidats de tous et les RH partagent le même viver. D'ailleurs, dans le vivier on doit voir à quelle offre la personne avait postuler et l'étape à laquelle elle est allée. Après cela lance les documents complémentaires. N'hésite pas à me dire si une chose n'est pas claire »

**Résultat brut** : droit d'écriture limité aux offres créées par la personne (serveur), bandeau et tableau en lecture, grille en lecture, colonne « Étape atteinte » au vivier ; décision D-206 ; 3 024 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 67 : Retour visuel sur les boutons, documents complémentaires

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Éviter les clics multiples (roue d'attente sur les boutons qui chargent) et permettre de joindre une lettre de motivation et une lettre de recommandation (site carrière et formulaire interne).

**Prompt initial** : « d'ailleurs quand on clique sur un bouton et que cela charge, il faudrait que le bouton soit plus claire, où qu'un truc tourne car là sur tous les boutons, on ne se rend pas compte et on clique plusieurs fois. C'est pas UX » · « Après cela lance les documents complémentaires. N'hésite pas à me dire si une chose n'est pas claire »

**Résultat brut** : composant Bouton à roue d'attente automatique (promesse) ou explicite, même roue sur les fenêtres de confirmation et les liens-boutons ; deux documents facultatifs en PDF sur les deux formulaires, dépôt tout ou rien, affichage dans la fiche, suppression avec la candidature ; décisions D-207 et D-208 ; question ouverte Q-DOC-01 (texte d'information) ; 3 035 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 68 : Retours de recette (filtres, grilles, boutons, fiche lente, calendrier, vivier)

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Corriger les points relevés à la recette : vides dans les filtres des offres, attribution libre des grilles aux contrats, fenêtre des modèles trop petite, boutons sans retour visuel, fiche et grille lentes depuis le calendrier, débordement des compétences, période d'un événement, vivier incomplet, nom de la RH sur les offres, recherche sans accents.

**Prompt initial** : « Plusieurs problème : dans le carré des filtres recrutements (au niveau des offres) il y a bcp de vide. Ensuite, dans les grilles d'examination, je ne peux pas mettre des condition […] Pour gerer les grilles, c'est trop petit […] Le problème des boutons qui ne chargent pas n'est pas résolu. Depuis le calendrier > ouvrir la fiche candidat et la grille. C'est très long à charger […] les compétences en + sortent du carré compétence […] Sur le calendrier de recrutement, je dois pouvoir selectionner la periode de l'evenement […] Dans le vivier il devrait y avoir toutes les candidatures que tu as ajouter […] » · « Sur les offres, je ne vois pas quel RH les gère. Le nom de la personne est censé apparaitre » · « les barres de recherche doivent faire abstractions des accents et majuscule »

**Résultat brut** : voir décision D-209 ; 3 039 tests verts ; migration 20261202000015 appliquée ; 61 fiches ajoutées au vivier en base.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 69 : Interlocuteurs d'entretien et motifs de refus en masse

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Ajouter d'office la RH aux interlocuteurs et ne suggérer que le manager de l'offre ; construire la précision des motifs de refus en masse.

**Prompt initial** : « Quand je planifie un entretien sur mon offre via un candidat, je peux ajouter des interlocuteurs. Le RH doit être dedans automatiquement, et cela ne doit proposer que le manager en charge de l'offre. S'il y a quelqu'un d'autre à mettre, il faut taper son prénom ou nom et le trouver. Mais dans la barre de suggestion, seulement le manager à qui apparatint l'offre » · « Ok pour tes suggestions, on garde les boutons comme ça et on construit les refus en masse comme ça »

**Résultat brut** : interlocuteurs avec RH d'office et recherche par saisie ; écran « Motifs à préciser » avec sélection multiple et application d'un motif commun ; décision D-210 ; 3 049 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 70 : Poste de référence en tête du formulaire d'offre

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Mettre le poste de référence en premier et pré-remplir l'offre ; raccourcir la mention des questions supplémentaires.

**Prompt initial** : « dans la creationd es offres et la modification, pour les questions supplémentaires à poser aux candidats il y a cette mention : […] Supprime la. Garde juste : Pose jusqu'à 5 questions supplémentaire » · « de plus, le poste de référence devrait être au début de l'offre car quand on choisit l'offre de référence, cela devrait tout pré-remplir, et on aurait juste à modifier quelque élèment »

**Résultat brut** : poste de référence en tête avec pré-remplissage des champs vides ; mention des questions raccourcie ; décision D-211 ; 3 052 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 71 : Exports détaillés, filtres par défaut, rapidité

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Détailler la feuille « Information » des exports, nommer les fichiers d'après leur contenu, enregistrer des filtres par défaut et accélérer le chargement des pages.

**Prompt initial** : « fait les 3 derniers trucs + mon équipe valide ton point. Fait les 3 trucs avant de mettre en ligne »

**Résultat brut** : feuille « Information » (exporté par, périmètre, filtres), noms de fichiers par rapport, bouton de filtres par défaut (navigateur) sur offres, statistiques, Kanban et vivier, lectures en parallèle (coquille, page Recrutement), texte d'information version 6 ; décision D-212 ; 3 062 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 72 : Reprise des offres d'un RH inactif

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Permettre à une personne RH de reprendre les offres d'un RH devenu inactif, et corriger les compteurs hors périmètre.

**Prompt initial** : « Ok pour les reco. Fait les reco et ensuite met en ligne »

**Résultat brut** : fonction SQL `rec_reprendre_offres` (migration 017 appliquée en production), bouton « Reprendre cette offre », bannière et reprise en masse, trace `offre_reprise` ; décision D-217 ; 10 offres de démonstration redistribuées entre RH actifs.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 73 : Questions de l'offre façon formulaire, gestion des refus, retouches

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Passer les questions à choix de l'offre en mode formulaire en ligne, déplacer la précision des motifs dans l'offre et retirer des textes d'aide.

**Prompt initial** : « Pour les réponses par choix dans les questions de l'offre, il faut que ce soit mis en mode google form. Donc Un champ = une réponse possible. Ensuite je dois décider si c'est reponse unique ou multiple... ect. Est ce que je suis claire ? » · « Motif a préciser ne doit pas être ici (les onglets) donc supprime cette vue. Il faut dans l'offre un bouton "Gerer les refus" : la je peux selectionner plusieurs refus et donner un motif puis le peux faire "action en masse : tout cela c'est ça. Est ce que je suis claire ? Il faut pouvoir filtrer dessus pour filtrer ceux qui n'ont pas de raison et ceux qui ont une raison » · « Quand je vais sur les croix je veux que ça se mettent en rouge comme pour les boutons annuler » · « dans le tableau vivier, quand je bouge les tailles des colonnes ça ne fonctionne pas »

**Résultat brut** : éditeur à un champ par réponse avec choix unique ou multiples (migration 018), page « Gérer les refus » avec filtre sans/avec motif, onglet supprimé, textes d'aide retirés, croix rouges au survol, correction du redimensionnement du vivier ; décisions D-218 à D-220 ; 3 079 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 74 : Propositions du vivier, filtres triés et cherchables, candidature interne RH

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Proposer des profils du vivier dans une offre, trier et rendre cherchables les choix des filtres, corriger l'éligibilité des personnes RH aux candidatures internes.

**Prompt initial** : « j'aimerai que quand je suis dans une offre, Jules me fasse des propositions du Vivier s'il y a des correspondance entre 80% et 100% pour le poste concernée dans le vivier. Attention : cela ne doit pas proposer des profils qui ont déjà "été vu dans l'offre (en nouveau, rejete etc.. pour toutes les etapes) » · « Quand on filtre, il faudrait que les champs des filtres soient systématiquement rangé par ordre alphabétique (dans toutes les vues, sur tous les ecran) » · « Il faudrait que je puisse chercher qui je cherche en particulier dans les filtres aussi » · « Vue collab en tant que RH, je vois des offres auxquels je ne peux pas postuler car je les gère. je ne suis pas censé pouvoir y postuler donc elle ne devrait pas m'etre recommander.. par contre je dois pouvoir postuler aux offres que je ne gère pas, et donc elles devraient m'etre reco »

**Résultat brut** : encart « Propositions du vivier » dans le tableau de l'offre, choix des filtres triés avec champ de recherche, mention « (RH) » retirée, éligibilité RH par offre ; décisions D-221 à D-223 ; 3 085 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

---

## Entrée 75 : Boutons de tri, recherche des filtres, tâche d'arrêt à vérifier

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Corriger l'ordre des boutons du tri, placer les boutons de tri au-dessus de leurs colonnes, ajouter la recherche aux filtres de tableau et faire ouvrir la bonne demande par la tâche d'accueil.

**Prompt initial** : « La disposition des boutons n'est pas logique. Il faut préséléctionner / programmer un entretien / voir plus tard / refuser / je donnerai le motif plus tard » · « Met les boutons de tri au dessus des colonnes concernéés » · « quand je clique sur "voir les demandes" ça m'emmène sur une demande vlidée donc ce n'est pas bon.. les taches doivent se cocher automatiquement quand c'est bon !! »

**Résultat brut** : ordre des boutons du tri, boutons de tri au-dessus des colonnes Nouveau et Présélectionné, champ de recherche dans les listes déroulantes de filtres, tâche « arrêt à vérifier » qui ouvre directement la demande ; décisions D-224 et D-225 ; 3 087 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 76 : Calendrier de recrutement : entretien depuis le calendrier, infobulle, annulation, changer de grille, recherche collaborateurs

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Pouvoir ajouter un entretien avec un candidat depuis le calendrier, fiabiliser l'infobulle, annuler un événement, changer de grille et chercher un collaborateur dans la liste.

**Prompt initial** : « dans collaborateur, il faut rajouter une barre de recherche pour chercher quelqu'un (comme celle de l'accueil) » · « dans le calendrier de recrutement je peux pas ajouter la personne avec qui je fais l'entretien ? Ni le candidat ni le manager ? Il faut que je puisse ajouter le candidat pour que cela me trouve la fiche candidat et la grille » · « La petite vue quand on survole l'info ne fonctionne pas toujours » · « (a c'est parce qu'elle est refusé en faite) » · « rajoute un bouton "annuler l'evenement" alors » · « il faut un bouton "changer de grille" aussi »

**Résultat brut** : barre de recherche sur la liste des collaborateurs ; type « Entretien avec un candidat » dans « Nouvel événement » (recherche du candidat puis formulaire de planification) ; infobulle en position fixe ; bouton « Annuler l'événement » sur entretien planifié, y compris candidature refusée (migration 20261203000019) ; bouton « Changer de grille » ; décision D-226 ; 3 087 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 77 : Bouton « Gérer les refus » au-dessus de la colonne Refusé

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Déplacer le bouton « Gérer les refus » de l'en-tête de l'offre vers le haut de la colonne des refus.

**Prompt initial** : « met "gerer les refus" au dessus de la colonne "rejeté" plutot »

**Résultat brut** : bouton déplacé au-dessus de la colonne « Refusé » du Kanban ; décision D-227 ; 3 087 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 78 : Gérer les refus sans motif, boutons Retour uniformes

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Limiter « Gérer les refus » aux refus sans motif et uniformiser les boutons « Retour » de toutes les pages.

**Prompt initial** : « je n'ai pas à gérer les refus avec motif... l'objectif c'est de gerer les motifs sans motif. ça n'a pas de sens » · « les boutons "retour" au niveau des pages doivent être tous pariel (sous forme de bouton) et au même endroit » · « sur toutes lespages/ tous les ecrans »

**Résultat brut** : bouton affiché seulement s'il existe des refus sans motif, page filtrée sur « Sans motif » par défaut ; composant `LienRetour` (bouton secondaire compact, en haut de page) utilisé par les en-têtes de page et les écrans qui avaient un lien « Retour » ; décision D-228 ; 3 087 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 79 : Bouton Retour trop large

**Date, auteur et outil** : 03/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Donner au bouton « Retour » la taille et l'alignement de celui des modèles de grille.

**Prompt initial** : « non mais le bouton retour est enorme..... il doit pas etre comme ça » · « cela doit etre comme celui la de bouton retour. lui c'est parfait »

**Résultat brut** : `LienRetour` en bouton secondaire de taille normale, largeur du texte, aligné à gauche ; `LienBouton` applique le `className` reçu (le style n'était pas pris en compte) ; décision D-229 ; 3 087 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 80 : Fiche candidat : boutons Refuser et Planifier côte à côte, fixes

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Aligner « Refuser » et « Planifier un entretien » (même taille) et les garder visibles quand on fait défiler la fiche.

**Prompt initial** : « Dans la fiche collab => le bouton refuser est trop gros comparé à celui de planifier un entretien. De plus quand je déroule la fiche je devrais toujours pouvoir les voir. Tu peux les mettre côté à côté qui ne bouge pas ? »

**Résultat brut** : « Refuser la candidature » déplacé dans l'en-tête de la fiche à côté de « Planifier un entretien », même taille ; en-tête des fenêtres fixe au défilement ; test D-174 adapté ; décision D-230 ; 3 087 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 81 : Tri : récapitulatif du poste et motif de refus par défaut

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Afficher le récapitulatif du poste pendant le tri et pouvoir enregistrer un motif de refus par défaut.

**Prompt initial** : « et quand je tri pour le poste, sur le coté droit, j'aimerai bien un petit récap du poste pour que j'ai bien les attentes du poste en tête. » · « aussi, je dois pouvoir enregistrer un motif par défaut si besoin pout être plus rapide »

**Résultat brut** : bloc « Le poste » en haut du volet de droite du tri ; bouton « Enregistrer comme motif par défaut » (tri, dialogue de refus, Gérer les refus sans motif), motif mémorisé dans le navigateur ; décision D-231 ; 3 087 tests verts (un test aléatoire de la carrière a échoué une fois puis est repassé).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 82 : Tri sans boucle infinie, motif plus tard dans la fiche

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Éviter la boucle infinie du « Voir plus tard » dans le tri et permettre « Je donnerai un motif plus tard » au refus depuis la fiche.

**Prompt initial** : « Quand je fais le tri des CV, si je mets "plus tard" quand j'ai fini la boucle, je me retrouve à les revoir, ainsi je fais des boucle infini. je devrai avoir une page "vous avez terminé le trié ou "vous n'avez plus rien a trier" avec un bouton "voir les "a plus tard" ? tu peux reformuler pour un language plus adapté » · « Quand je suis sur la fiche collab et que je veux rejeter je suis obligée de choisir le motif de refus, pareil met un "voir plus tard" qu'on peut cocher etc... »

**Résultat brut** : candidatures « Voir plus tard » mises de côté (hors boucle), écran « Tri terminé » avec « Revoir les n candidatures mises de côté » ; case « Je donnerai un motif plus tard » dans le refus depuis la fiche ; décision D-232 ; test D-232 ; 3 089 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 83 : Recette E2E du module recrutement (RH) et corrections 1 à 4

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Tester en RH les fonctionnalités du module recrutement sur l'URL publique, puis corriger les incohérences relevées.

**Prompt initial** : « Testes toutes les fonctionnalités du module recrutement en tant que RH hein » · « En priorité, donc le calendrier, planifier un entretien, rejeter quelqu'un bouton de masse, ext... » · « vérifie bien les accès et tout » · « sans rien enregistrer, => tu peux enregistrer, c'est vraiment des faux comptes donc fait toi plaisir » · « corrige d'abord toutes les incohérences (1,2,3 et 4) puis test les choses non testé. Que penses tu du temps de chargement des pages ? C'est un peu lent non ? Que penses tu de la complexité du SIRH ? C'est assez difficile de s'y retrouver ? » · « Je veux que tu sois très exigeant et pointilleux »

**Résultat brut** : recette Playwright (scripts hors dépôt) en RH, collaborateur et manager sur l'URL publique ; 8 points relevés ; écritures de test en production (un entretien, un refus, un événement créé puis supprimé) ; correctifs D-233 (bouton « Modifier l'offre », agenda et alerte de chevauchement, hauteur du champ interlocuteurs, avance à « Entretien planifié ») ; test D-233.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 84 : Harmonisation du vocabulaire du module recrutement et correctifs de recette

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer le glossaire validé, corriger les défauts concrets relevés en recette et interdire au manager d'ajouter un candidat.

**Prompt initial** : « Je valide tout ce que tu as dis. Je veux que tu appliques tout : les recommandations, correction des défaut concrets, ajout de ce qui manque. Fais dans la priorité que tu veux, lance tout un après l'autre sans que j'ai besoin de relancer et enfin met en ligne. Le manager ne doit pas pouvoir ajouter un candidat »

**Résultat brut** : lot 1 : libellés unifiés (Planifier un entretien, Reporter, Refus à préciser, Créer le collaborateur, Entretiens annuels), bouton et action « Ajouter un candidat » réservés au RH (serveur et interface), consigne de recherche retirée de l'affichage permanent, colonne « Étape atteinte » masquée par défaut dans le vivier, slogan limité à l'accueil ; décision D-235 ; tests adaptés ; 3 093 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 85 : Kanban : sélection multiple et propositions du vivier repliées

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer le lot 2 de la mission validée (Kanban compact, sélection multiple).

**Prompt initial** : « Je valide tout ce que tu as dis. Je veux que tu appliques tout : les recommandations, correction des défaut concrets, ajout de ce qui manque. Fais dans la priorité que tu veux, lance tout un après l'autre sans que j'ai besoin de relancer et enfin met en ligne. Le manager ne doit pas pouvoir ajouter un candidat »

**Résultat brut** : case de sélection par carte, barre d'actions avec refus groupé (motif commun, action serveur par candidature), propositions du vivier repliées par défaut ; décision D-236 ; test D-236 ; 3 095 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 86 : Recherche transversale de candidats et libellés de recherche unifiés

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer le lot 3 de la mission validée (recherche de candidats toutes offres confondues, libellés de recherche unifiés).

**Prompt initial** : « Je valide tout ce que tu as dis. Je veux que tu appliques tout : les recommandations, correction des défaut concrets, ajout de ce qui manque. Fais dans la priorité que tu veux, lance tout un après l'autre sans que j'ai besoin de relancer et enfin met en ligne. Le manager ne doit pas pouvoir ajouter un candidat »

**Résultat brut** : page et onglet « Candidats » (RH), recherche par action serveur sans mots dans l'adresse, placeholders « Rechercher … » harmonisés ; décision D-237 ; test D-237 ; 3 099 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 87 : « À faire » du recrutement et compteurs par étape

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer le lot 4 de la mission validée (accueil « À faire », compteurs par étape sur les offres).

**Prompt initial** : « Je valide tout ce que tu as dis. Je veux que tu appliques tout : les recommandations, correction des défaut concrets, ajout de ce qui manque. Fais dans la priorité que tu veux, lance tout un après l'autre sans que j'ai besoin de relancer et enfin met en ligne. Le manager ne doit pas pouvoir ajouter un candidat »

**Résultat brut** : carte « À faire » (tri, refus à préciser, clôtures) et résumé des étapes sur chaque offre du RH ; décision D-238 ; test D-238 ; 3 103 tests verts. Alertes de stagnation et indicateurs de qualité non faits à ce stade.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 88 : Statistiques guidées (échantillon faible, offres actives à ce jour)

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer la première partie du lot 5 de la mission validée (statistiques guidées).

**Prompt initial** : « Je valide tout ce que tu as dis. Je veux que tu appliques tout : les recommandations, correction des défaut concrets, ajout de ce qui manque. Fais dans la priorité que tu veux, lance tout un après l'autre sans que j'ai besoin de relancer et enfin met en ligne. Le manager ne doit pas pouvoir ajouter un candidat »

**Résultat brut** : bandeau « Peu de données » sous 5 candidatures, mention « À ce jour » sur « Offres actives » ; décision D-239 ; test D-239. R24 à R26 non faits à ce stade.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 89 : Onglet « Candidats » ouvert au manager

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Ouvrir la recherche de candidats au manager (périmètre de ses offres) et poursuivre les lots restants.

**Prompt initial** : « pour ta question : oui pourquoi pas. Le mot de passe est toujours : [mot de passe de démo, non reproduit] Fait tous les lots »

**Résultat brut** : recette en ligne sur la release (RH : « À faire », onglet Candidats, 124 résultats pour « Excel », cases de sélection ; manager : pas de bouton « Ajouter un candidat », pas de cases ; collaborateur : refus sur « Candidats »), puis onglet ouvert au manager ; décision D-240 ; ligne ajoutée à la matrice des droits.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 90 : Calendrier : défilement, export .ics, bouton « Nouvel événement perso »

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer la partie réalisable du lot 6 (calendrier, export .ics).

**Prompt initial** : « pour ta question : oui pourquoi pas. Le mot de passe est toujours : [mot de passe de démo, non reproduit] Fait tous les lots »

**Résultat brut** : défilement vers « maintenant », route de téléchargement .ics (droits du calendrier), bouton renommé ; décision D-241 ; test D-241. Fenêtre de planification unique (R15) et invitation par e-mail non faites.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 91 : Onboarding : barre de progression et alerte d'arrivée proche

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer la partie réalisable du lot 7 (onboarding).

**Prompt initial** : « pour ta question : oui pourquoi pas. Le mot de passe est toujours : [mot de passe de démo, non reproduit] Fait tous les lots »

**Résultat brut** : barre de progression par checklist, bandeau des arrivées sous 7 jours à checklist incomplète ; décision D-242 ; test D-242. Rappel de fin d'essai, cooptations, actions du vivier non faits.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 92 : Comparateur de candidatures (version légère)

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Ajouter le comparateur de candidatures du lot 8, sans migration de base.

**Prompt initial** : « pour ta question : oui pourquoi pas. Le mot de passe est toujours : [mot de passe de démo, non reproduit] Fait tous les lots »

**Résultat brut** : bouton « Comparer » (2 à 3 sélections) et tableau côte à côte dans le Kanban ; décision D-243 ; test D-243. M5, M7, M8 et M11 non faits.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 93 : Demande de recrutement du manager (M5, écart au CDC validé)

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Réaliser M5 (demande de recrutement par le manager, validation par le RH) avec migration de base.

**Prompt initial** : « si fait tout, fais les migrations ect.. je veux qu'on finisse tout ça today. Quel ecart du CDC ? pour le M5 ? » · « Ah oui je veux ça !! très bonne idée. Je valide le M5 malgré l'ecart »

**Résultat brut** : explication de l'écart (CDC §7.1 : offres créées par le RH) ; migration 20261204000020 (table `demandes_recrutement`, RLS fermée, 3 fonctions SQL) appliquée en production ; service, actions, page et onglet « Demandes », tâche « À faire » du RH ; décision D-244 ; matrice des droits ; tests SQL (PGlite) et de droits ; 3 127 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 94 : Journal des échanges et suivi de l'offre envoyée (M7, M8)

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Terminer le lot 8 du module Recrutement (échanges avec le candidat, suivi de l'offre envoyée) avec migration.

**Prompt initial** : « je veux qu'on finisse tout ça today »

**Résultat brut** : migration 20261204000021 (colonnes `nature/canal/sens` sur les notes, délai et réponse d'offre sur les candidatures, 2 fonctions SQL) appliquée en production ; services `ajouterEchange` et `suivreOffre` ; composants `EchangesCandidat` et `SuiviOffre` dans la fiche ; décision D-245 ; tests SQL (PGlite) et de droits.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 95 : Retours de recette : tâches, étoile favori, grille d'un entretien passé, fermeture des menus

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Traiter les retours de recette (tâches du recrutement à l'accueil, favori en étoile, grille d'un entretien déjà passé, menus de filtres qui ne se ferment pas).

**Prompt initial** : « Pour les grilles, le bouton "Choisir comme favori" et gros et pas utile. met plutot une etoile en haut à droite de chaque case pour qu'on la selectionne en "favori" grâce à l'étoile » · « Je ne peux pas remplir la grille d'entretien d'un entretien déjà passé. Je dois pouvoir... sinon je suis bloquée !! » · « Quand je veux remplir les grilles d'entretien, cela lance "planifier un entretien" c'est embettant. La fonction est donc inutilisable. repare le » · « Quand j'ouvre un filtre, pour enlever la liste déroulante je dois recliquer dessus. Je veux qu'elle parte quand je clique n'importe où sur la page »

**Résultat brut** : migration 20261204000022 (planification d'un entretien passé) appliquée en production ; bouton « Remplir une grille » ; étoile favori ; fermeture des menus au clic extérieur ; tâches de recrutement déplacées dans « À faire maintenant » ; 3 138 tests verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 96 : Barre de recherche du module et onboarding réservé au RH

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Remplacer l'onglet « Candidats » par une recherche présente sur tout le module ; retirer l'onboarding au manager.

**Prompt initial** : « Oui pour la recherche et l'onboarding, vas-y. » · « pas contre le manager ne doit pas voir l'onboarding »

**Résultat brut** : onglet « Candidats » supprimé ; barre `RechercheCandidatsBarre` dans un layout du module ; onboarding (liste, fiche, tâches, PDF) refusé au manager côté serveur, onglet et ligne « À faire » retirés ; tests mis à jour (3 140 verts) ; `next build` vérifié.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 97 : Demande de recrutement acceptée = offre créée, détails et notifications

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Voir les détails d'une demande de recrutement, créer l'offre à l'acceptation et notifier les personnes des décisions.

**Prompt initial** : « Quand le manager fait une demande de recrutement, je ne peux pas voir les détails » · « en tant que RH » · « Quand j'accepte la demande de recrutement, cela doit créer l'offre avec les infos que le manager à rentrée. Et la RH doit juste venir completer » · « Si j'accepte la demande de recrutement, des congés etc... les personnes doivent recevior une notification "Felicitation a demande de recrutement a été accepté" "Votre demande d'absence a été accepté" pareil pour les refus »

**Résultat brut** : migration 20261204000023 (offre brouillon créée par `rec_demande_decider`, colonne `offre_id`) ; fiche détaillée par demande et redirection vers la complétion de l'offre ; lignes de notification pour le manager et messages d'absence reformulés ; tests mis à jour.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 98 : Onboarding dans la barre latérale

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Réorganiser la navigation du module recrutement en sortant l'onboarding des onglets.

**Prompt initial** : « Ils font qu'on réfléchisse à l'optimisation du module recrutement car il commence à y avoir bcp d'onglet... en plus j'aime pas trop cette disposition d'onglet 'Offre, calendrier, onboarding etc... j'aime ni l'ordre ni la disposition. J'hésite même à faire un onblet Onboarding dans la barre latéral, et calendrier aussi » · « sort seulement l'onboarding pour l'instant. »

**Résultat brut** : proposition A/B de réorganisation présentée ; entrée « Onboarding » ajoutée au menu latéral du RH, onglet retiré, recherche globale et guide de Jules alignés ; tests mis à jour (3 146 verts).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 99 : Lien entre l'offre et la demande du manager

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Relier l'offre créée à la demande de recrutement d'origine, dans les deux sens.

**Prompt initial** : « Il faut qu'on puisse relier l'offre créer à la demande des managers. Tu sais dans la demande je devrais pouvoir avoir un bouton "voir l'offre" et dans l'offre "voir la demande" »

**Résultat brut** : bouton « Voir l'offre » sur les demandes acceptées ; lien « Voir la demande » sur le tableau de l'offre, sa fiche et le formulaire de modification ; contrôle serveur du périmètre (`demandeDeOffre`) ; tests.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 100 : Relier une demande à une offre

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Permettre de relier une demande de recrutement acceptée à une offre quand l'offre n'est pas créée ou pas reliée ; confirmer l'orientation de navigation.

**Prompt initial** : « Donc le collab est censé avoir un accès sur son site même s'il n'est pas encore arrivé pour voir son onboarding et le remplir, on est dacc ? Pour les demandes, si l'offre n'est pas encore créer il faut un bouton "Relier à une offre" qui stipule qu'elle n'est soit pas créer soit pas relier et alros on peut la lier à l'offre » · « Du coup j'ai choisi orientation B »

**Résultat brut** : migration 20261204000024 (`rec_demande_relier`, index unique) appliquée en production ; badge et bouton « Relier à une offre » avec choix de l'offre ; tests SQL ; orientation B consignée (déjà en place via D-250).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 101 : Clarifier le module Recrutement (maquettes)

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Obtenir des maquettes qui améliorent la lisibilité du module Recrutement.

**Prompt initial** : « Ok, plein de petite chose me perturbe sur le module Recrutement que je ne trouve pas du tout claire... Tu peux faire des tests et me proposer des maquettes qui améliore les visibilités ? J'ai l'impression qu'il y a trop de bouton, que les choses ne sont pas de claire dans les fonctionnalités jsp »

**Résultat brut** : audit du code des écrans (nombre de boutons par écran, sans test en navigateur : mot de passe de recette indisponible) ; note produit 43/50 ; maquettes CLA-01 à CLA-06 ; 5 questions ouvertes ; aucun code modifié.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 102 : Mise en œuvre de la clarté du module Recrutement et onglets en classeur

**Date, auteur et outil** : 04/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5)

**Objectif** : Appliquer les propositions de clarté du module Recrutement et rendre les onglets plus identifiables.

**Prompt initial** : « Oui pour les 5 propositions, vas-y. Tu es sur que cela suffira ? » · « Tu peux mettre les onglets pour qu'ils soient plus identifiable aussi ? je trouve qu'ils font pas très onglet »

**Résultat brut** : menu « ⋯ » commun ; liste des offres, fiche candidat et tableau allégés ; onglets réordonnés avec compteur sur Demandes ; filtre de statut sur les demandes ; style d'onglet en classeur ; tests ajoutés et mis à jour.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 103 : Jules phase 2, « Qu'est-ce qui reste à faire en recrutement ? »

**Date, auteur et outil** : 05/12/2026 · Elsa PAYAN · Claude Code (Opus 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Ajouter à Jules la réponse de données « Qu'est-ce qui reste à faire en recrutement ? » (RH en vue RH, manager en vue Manager), l'auditer côté droits et RGPD et écrire les tests de contournement.

**Prompt initial** : « Reprise du projet SIRH Jules (repo Jules-G4/Gouvernance_IT_Projet). Applique CLAUDE.md. Je suis Elsa PAYAN. Le dernier jour travaillé est le 05/12/2026. […] A FAIRE 1. Jules phase 2. Elle n'est pas poussée : repartir de la branch feature/improve_jules_recruitment_onboarding_answers (PR 215) si le code local a disparu. - Ajouter l'intention de données RECRUTEMENT_A_FAIRE, « Qu'est-ce qui reste à faire en recrutement ? », réservée au RH en vue RH et au manager en vue manager. Le RH en vue Manager reçoit la réponse neutre, comme les autres intentions (ANO-CF-04). - La réponse est calculée côté serveur, plafonnée à 5 lignes, sans nom, jamais conservée, avec un « Y aller » vers /recrutement. - Fichiers : src/lib/assistant/{types,intentions,sources,service}.ts. RH : tachesRecrutement + nbDemandesEnAttente. Manager : kanbanDe, comptes « Nouveau » et « Présélectionné ». - Attention : les groupes de radicaux de l'intention ne doivent pas capter « Comment faire une demande de recrutement ? » (J-REC-25), ni « Quelles sont les candidatures ? » (CT-AST-05, neutre pour le collaborateur). - Ajouter les tests, puis npm run lint et npm test. 2. Audit rgpd-securite des réponses de données, tests E2E de contournement (manager non rattaché, collaborateur), puis PR. […] Règles : une branch = un sujet, PR vers develop, merge fait par un membre de l'équipe, release vers main seulement si je dis « release ». Style : technique et synthétique, en français, termes techniques en anglais. Il faut toujours avoir en tête le CDC » (extrait mot pour mot ; les passages […] portent sur le contexte Vercel, les PR ouvertes et les tâches 3 à 9, hors de cette entrée)

**Résultat brut** : un commit WIP de la phase 2 existait déjà sur le remote (`feature/add_jules_recruitment_next_steps_answer`, « tests non validés »), alors que le prompt dit la phase 2 « non poussée » ; repris et corrigé : lien « Y aller » du RH pointait vers l'accueil (/) au lieu de /recrutement, commentaire de la source qui donnait au RH en vue Manager la réponse du manager, garde-fou ajouté dans la source. Écart constaté entre le texte de D-270 du 04/12 (« le RH en vue Manager reçoit la réponse du manager ») et la consigne du jour (réponse neutre) : précision ajoutée à D-270. 15 tests Vitest (un test sur le chemin « recrutement » échouait au premier passage : le collaborateur y a droit via J-REC-17, assertion corrigée) ; npm test 3 235 verts, lint vert. Audit rgpd-securite conforme (3 points mineurs), matrice JUL-06, spec E2E lecture seule CT-AST-30 et 31 (non jouée : production non déployée), PV. PR #216 vers develop, à merger après #215.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 106 : Audit best of breed des pages Recrutement, Onboarding, People analytics et Accueil, puis mise en œuvre

**Date, auteur et outil** : 05/12/2026 · Elsa PAYAN · Claude Code (Opus 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Auditer les pages Recrutement, Onboarding, People analytics et Accueil (cohérence, UX, fonctionnalités, clarté et esthétique) par rapport aux meilleurs outils du marché, puis réaliser les propositions.

**Prompt initial** : « Une fois que c'est en ligne : je veux qu'on analyse toutes les pages que je t'ai dis : Recrutement / Onboarding / People Analytics / Accueil et qu'on améliore la cohérence / l'utilisation des pages pour qu'elle soit facile (UX) / les fonctionnalités / Si tout est claire et jolie » · « Pour info, je veux des modules sur-performant sur ces fonctionnalités. Mon SIRH doit pere un best of bread. Ca doit être un super ATS ! » · « super, il doit donc être spécialisé en recrutement, onboarding et people analytics hein ! sur les 3 sujets ! » · « j'aimerai une mise en ligne rapide pour lancer l'audit des pages » · « Tu peux lancer tes propositions, dans l'ordre qui te semble le plus efficace » · « Pour info, je veux une solution vraiment parfaite, donc n'hésite pas à continuer de te renseigner sur le marché pour sans cesse proposé des améliorations sur les fonctionnalités »

**Résultat brut** : audit en lecture seule du code de develop (la preview Vercel est protégée par la connexion Vercel : aucune passe visuelle) et benchmark (Greenhouse, Lever, Workable, Leapsome, Factorial, Workhuman, Visier) ; Claude Doc de 16 branches priorisées. Branch 1 `chore/unify_page_headers_on_core_modules` (D-273) : en-têtes communs, retour de la fiche d'onboarding, vocabulaire de People analytics, People Insights ouvert dans son onglet ; un test ajouté échouait au premier passage (assertion « aucun aria-expanded » fausse : les boutons de définition en ont un), corrigée. Numéro D-272 déjà pris par la PR #129 : renuméroté D-273. Branches suivantes : voir D-274 et au-delà.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 107 : Passe visuelle en ligne de l'audit (compte RH, lecture seule)

**Date, auteur et outil** : 05/12/2026 · Elsa PAYAN · Claude Code (Opus 5.5), projet Claude, navigateur intégré de l'app Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Parcourir le site en ligne pour compléter l'audit avec ce qui se voit à l'écran.

**Prompt initial** : « J'aimerai vraiment que tu puisses te balader sur le site pour pouvoir voir ce qui est créer car c'est difficile d'auditer sans cela. Voici le lien du site : https://gouvernance-it-projet.vercel.app » _(suite du message retirée du journal : mot de passe de démo, adresses e-mail et identifiants des comptes ; règle « aucun secret dans le dépôt »)_ · « C'est bon non ? Je me sus co »

**Résultat brut** : Claude a refusé de saisir le mot de passe sur le site de production (règle de sécurité) ; Elsa s'est connectée elle-même avec le compte RH dans le navigateur intégré. Parcours en lecture seule (aucune donnée créée ni modifiée) des pages Accueil, Recrutement, Kanban, fiche candidat, Onboarding et People analytics en 1366 × 768. Constats ajoutés à l'audit (partie 9, V1 à V10) : Kanban commençant à ~700 px avec la colonne Refusé coupée, deux barres de recherche, onglets au-dessus du titre, fiche candidat lente sans précédent / suivant, onboarding sans échéances, trois styles différents dans People analytics, accueil RH avec l'exemple « Comment poser un congé ? ». Erreur de Claude : le candidat « Samir TEST » et les dates 2027 ont d'abord été signalés comme des données à supprimer, puis reconnus comme le jeu de démo voulu (D-111) ; l'audit a été corrigé, rien n'a été supprimé.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 108 : Recentrer les améliorations sur la RH et approfondir l'UX

**Date, auteur et outil** : 05/12/2026 · Elsa PAYAN · Claude Code (Opus 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Prioriser les fonctionnalités RH plutôt que les vues Manager et Collaborateur, et obtenir de nouvelles propositions UX et fonctionnelles.

**Prompt initial** : « Je suis connectée avec le manager, mais d'abord fait en sorte d'améliorer les fonctionnalités de la RH ! C'est le + important. J'ai peur qu'on se disperse là. Tu as vu des choses supplémentaire qui empecher le module d'être best of bread ? » · « Super, fait aussi des propositions sur l'UX et si le site est facile d'usage. Propose encore des améliroation pour qu'on soit spéciste et très forte dans ces domaines. Je suis certaine qu'on peut encore mieux faire »

**Résultat brut** : passes Manager et Collaborateur abandonnées ; 5 freins « best of breed » côté RH listés (pas de vue transverse, Kanban non immédiat, fiche bloquante, pas de contact candidat, onboarding sans échéances) et ordre des branches revu. Audit complété : partie 9 (UX, V1 à V10) et partie 10 (13 propositions avancées N1 à N13 avec sources de veille 2026).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 109 : Accord général et réalisation des branches RH (PR #221 à #232)

**Date, auteur et outil** : 05/12/2026 · Elsa PAYAN · Claude Code (Opus 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Laisser Claude enchaîner les améliorations RH proposées par l'audit.

**Prompt initial** : « je donne mon accord pour ce que tu veux faire »

**Résultat brut** : 12 PR vers develop, une branch par sujet, lint et tests Vitest verts avant chaque PR, E2E non joués (aperçu Vercel protégé) : #221 navigation (D-274), #222 jours dans l'étape (RG-REC-116, D-275), #223 recherche (D-276), #224 Kanban visible (D-277), #225 Mon pipeline (RG-REC-117, D-278), #226 fiche précédent / suivant (D-279), #227 synthèse des grilles (RG-REC-118, D-280), #228 offre de contrat PDF (RG-REC-119, D-281), #229 messages au candidat (RG-REC-120, D-282), #230 onboarding par phases et échéances (RG-REC-121, D-283), #231 goulots du tunnel (RG-REC-122, D-284), #232 questions RH de l'accueil (D-285). Erreurs relevées en cours de route et corrigées : tests mal écrits (expression régulière qui attrapait les dates, liste de clés d'un test RG-REC-09 à compléter), variable inexistante dans fiche.ts détectée par le typage, mise à jour CSS sur une branch qui n'avait pas la classe. Les décisions sont prises sur l'accord général d'Elsa, sans validation écran par écran : à relire par l'équipe dans chaque PR.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 110 : Cadrage de Jules agentique puis lancement du jalon J1

**Date, auteur et outil** : 06/12/2026 · Elsa PAYAN · Claude Code (Opus 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Cadrer Jules comme assistant agentique, puis développer le premier jalon sans LLM.

**Prompt initial** : « Je veux bien qu'on lance une tread de cadrage! » · « Oublie pas, on avait dit que Jules devait aider à resoudre les problèmes dans l'outil comme Shortways fait » · « Insctinct c'est une IA que j'ai découverte, qui se met dans tes messages, elle est très bonne en scrapping, et peut communiquer avec d'autres interlocuteur pour envoyer des messages. Exemple applicatif à Jules. Le collaborateur parle avec Jules, il a des questions nananan, puis il veut demander à la RH. Jules demande lui même à la RH directement ! Ainsi, c'est dans les taches de la RH et elle peut aller vers le collab. JSP si c'est vraiment utile et si on risque pas de perdre le cote humain. D'ailleurs il faudrait aussi que grâce à Jules on puisse voir où sont les grosses demandes des collab pour créer + de doc pour eux / des formations etc. Genre Jules ferait des récap : "Beaucoup de demande sur ...." » · « Jules peut agir parès un confirmer, j'aimerai faire au mieu sans LLM mais j'ai l'impression que cela sera compliqué ? » · « Je valide tout, tu peux lancer le chantier. »

**Résultat brut** : Claude Doc de cadrage (https://claude.ai/artifact/F7QiTHupFJfnBsqEgT4xCq) : cas d'usage par profil, niveaux d'autonomie, actions autorisées et interdites, droits et RGPD, benchmark (Oracle, Workday, SAP Joule, Cegid, Factorial), architecture, jalons, risques ; complété avec le cas Shortways (section 0 bis), le compromis « Jules prépare, le collaborateur confirme, la RH répond » et les récaps (0 ter), et l'analyse « sans LLM » (section 12). Puis branch `feature/add_jules_problem_detection` : intention PROBLEMES (`src/lib/assistant/problemes.ts`, `intentions.ts`, `service.ts`, `adaptateurs.ts`, `AFaireMaintenant.tsx`), tests `tests/assistant-problemes.test.ts` ; 3 tests existants de la liste d'aide mis à jour (nouvelle question) ; D-340.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 111 : Combler les écarts restants avec le best of breed

**Date, auteur et outil** : 06/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Développer ce qui peut l'être sans compte externe parmi les écarts restants (diffusion, agenda, signature, rapports, matériel IT, offboarding), puis mettre en ligne.

**Prompt initial** : « Il faut absolument qu'on comble les écarts restants » · « release »

**Résultat brut** : PR #294 vers develop (D-328 à D-334, RG-CAR-34 à 36, RG-REC-140 à 145, RG-PA-RAP-01 à 05, RG-ONB-MAT-01 à 03, RG-OFF-01 à 05, migration 36), 3554 tests Vitest verts, lint vert, E2E non joués. Intégrations externes (LinkedIn/Indeed, OAuth Google/Microsoft, prestataire de signature, valeurs de marché, provisioning IT) listées comme dépendances à fournir. Migrations 35, 36, 40 et 41 vérifiées en base avant la release vers main.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 112 : Module C « Entretiens et performance » : corrections et évolutions (lot 0)

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Dresser l'état des lieux du module C, planifier les corrections C-01 à C-16 et les évolutions E-01 à E-09 en lots, puis développer le lot 0.

**Prompt initial** :

> # Prompt Claude Code — Module C « Entretiens et performance » : corrections + évolutions
>
> > Auteur (journal de prompts) : Éloïse SCHMIT · Date : 14/12/2026 · Outil : Claude Code
> > ⚠️ Ce prompt sera recopié mot pour mot dans `docs/journal-prompts.md` (repo public) : il ne contient volontairement aucun mot de passe. Utilise les comptes de démo du README et les secrets déjà configurés pour les tests.
>
> ---
>
> ## 0. Contexte, vision et cadre
>
> On attaque le **module C — Entretiens et performance** (CDC §8).
>
> **Vision de l'équipe** : le module C n'est pas seulement un formulaire d'entretien. C'est un **module à part entière** qui, à partir des **objectifs** fixés et des **souhaits d'évolution** exprimés, **propose des outils, des solutions et des mécanismes** : formation, dispositifs (CPF, VAE, bilan de compétences…), mobilité interne, **plan de succession**. Le point de départ de tout ça, ce sont les **formulaires d'entretien** : c'est la priorité n°1.
>
> Avant toute chose, lis : `CLAUDE.md`, `docs/architecture.md`, `docs/cahier-des-charges.md` §8, `docs/regles/module-c-entretiens.md` (RG-ENT-01 à 26, S-ENT), `docs/rgpd/module-c-et-assistant.md`, `docs/decisions.md` (toutes les lignes « entretien », « campagne », « talent », « 9-box »), et le code `src/lib/entretiens/*`, `src/components/entretiens/*`, `src/app/(app)/entretiens/**`, `src/lib/recrutement/referentiel-competences.ts`.
>
> Cadre non négociable :
> - **Circuit complet de CLAUDE.md §7** pour chaque lot : product-owner → rh-metier → rgpd-securite → ux-ui → ✋ validation → dev → qa-e2e. Une branch par lot, PR vers `develop`.
> - **Point de suivi demain (mardi 15/12 après-midi)** : rien ne doit casser la prod. **Aucune fusion sur `main` avant ce point** sans mon accord explicite.
> - **Gel le 10/01/2027 à 23 h 59**. Le **scénario de démo du CDC §8** (étapes 1 à 4 : 1091 lance « Entretien annuel 2027 » pour VENTES, 13 entretiens ; contrôle 100 % des poids ; signature ; 9-box refusée au collaborateur) doit marcher à l'identique à chaque livraison.
> - **Écarts au CDC et changements de périmètre** : une bonne partie de la partie B va **au-delà** du CDC §8 et modifie des règles existantes (RG-ENT-16 « mi-année = même formulaire », S-ENT-01, « aucun lien avec le module A », D-043). Pour chacun : tu t'arrêtes, tu me présentes un résumé court avec options et recommandation, et tu attends un « oui » explicite. Le silence ne vaut pas accord.
> - **Aucune IA générative** (D-043) : toute proposition est faite par des **règles explicites et vérifiables**, affiche **pourquoi** elle est proposée, et ne remplace jamais la décision du manager ou de la RH. Jamais de note proposée automatiquement.
> - Droits **contrôlés côté serveur** pour les 3 rôles et les 3 vues (RG-GTA-98 : la vue plafonne les droits), testés aussi par URL modifiée et appel direct.
>
> ---
>
> ## 1. Étape 1 — État des lieux et plan (avant de coder quoi que ce soit)
>
> J'ai déjà parcouru la prod le 14/12 dans les 3 vues (RH i.lefevre, manager a.francois, collaborateur s.meyer) : constats intégrés ci-dessous. **Vérifie-les** (la prod a pu bouger) et complète avec ce que j'aurais raté.
>
> **Données de démo** : chaque lot qui ajoute une fonctionnalité visible ajoute aussi les **données fictives** qui la rendent démontrable (ex. objectifs avec % et mises à jour en attente pour E-02, souhaits structurés et pistes retenues pour E-03, postes clés pour E-04, entretiens professionnels dus pour E-06), sans toucher aux données du scénario CDC §8.
>
> Livre-moi un tableau : **ID · Vue · Écran · État constaté (Fait / Partiel / À faire / Bug) · Preuve** pour chaque point des sections 2 et 3. Ne refais pas ce qui marche.
>
> Puis propose le **plan en lots** en respectant l'ordre de priorité de la section 4 (ajuste si tu vois une dépendance technique, en me le disant), avec pour chaque lot : contenu, règles touchées ou créées, déclencheurs de validation, risque pour la démo, estimation. **Attends ma validation du plan avant le lot 1.**
>
> ---
>
> ## 2. Partie A — Corrections
>
> ### Vue RH
> | ID | Écran | Constat | Attendu |
> |---|---|---|---|
> | C-01 | Entretiens > onglet « Mes entretiens » | **Bug constaté le 14/12** : en vue RH, l'onglet « Mes entretiens » existe et affiche l'entretien annuel 2027 d'Isabelle LEFEVRE. | **Son propre entretien ne se voit et ne se remplit qu'en vue Collaborateur.** En vue RH : onglet retiré, entretien absent des listes, refus côté serveur avec un message `AccesRefuse` qui invite à passer en vue Collaborateur. Même règle pour le manager en vue Manager. |
> | C-02 | Entretiens (onglets RH) | Aucune barre de recherche en vue RH, alors qu'elle **existe déjà en vue Manager** (« Chercher une personne »). Réutiliser ce composant. | **Barre de recherche** (nom, prénom, matricule, service, évaluateur), recherche dès le début du mot, comme la recherche collaborateurs ; inactifs inclus avec la mention « inactif ». |
> | C-03 | Campagnes > « Voir le suivi » | **Partiel** : page dédiée, « Lecture seule », barre de progression, tableau filtrable et exportable. Mais seulement 3 colonnes ; compteurs en lignes grises ; « Brouillon » en orange comme une alerte. | Compteurs en **cartes colorées cliquables** (filtrent le tableau). Colonnes ajoutées : service, date de dernière action, et **« Prochaine étape »** = qui doit agir maintenant, calculé à partir du statut : Brouillon → « Le manager doit commencer » ; En cours → « Le manager remplit » ; Soumis → « Le collaborateur doit prendre connaissance » ; Vu par le collaborateur → « Le manager doit finaliser » ; Signé → « Terminé ». Filtrer sur cette colonne permet de savoir **qui relancer**. **Suivi des avancées** : dans chaque ligne (ou au clic), une **frise des étapes** Brouillon → En cours → Soumis → Vu → Signé avec la **date de chaque passage**, et un indicateur **« sans action depuis N jours »** (même logique que « Depuis N j » du Kanban, RG-REC-116) pour repérer les entretiens bloqués. **Pastilles de statut** identiques dans toute l'application : Brouillon gris, En cours orange, Soumis bleu, Signé vert. |
> | C-04 | Suivi de campagne | « Évaluateurs en retard » en liste brute. | Cartes ou tableau par évaluateur avec **barre de progression** et action en masse **« Relancer les évaluateurs sélectionnés »** (RG-ENT-24). |
> | C-05 | Talents / 9-box | **Constaté** : 3 personnes positionnées sur 85, grille presque vide, tableau de 83 lignes ouvert par défaut : le module paraît inutile. | (1) **Données de démo** : entretiens annuels 2026 Signés + potentiel pour 25 à 30 personnes dans plusieurs services, répartis dans toutes les cases (sans toucher au scénario CDC §8 : VENTES 2027 reste à lancer en direct) ; (2) non positionnés **repliés par défaut**, filtre par raison ; (3) potentiel en lot puis **« Valider tout »** ; (4) clic sur une case → les personnes de la case, avec lien vers leur fiche. |
> | C-06 | Campagnes | Les campagnes sont les mêmes chaque année. | **« Reconduire la campagne de l'an dernier »** qui préremplit tout (nom, type, dates décalées d'un an, population, modèles de formulaire). |
> | C-07 | Campagnes | Modifier / supprimer une campagne. | Vérifier RG-ENT-21/22 en prod ; « Annuler la campagne » en **rouge** avec confirmation. |
> | C-08 | Page Entretiens | Un lien de suivi ne fonctionne pas (retour de recette). | Test E2E qui clique **chaque lien** du module ; corriger les liens morts. |
> | C-09 | Fiche collaborateur > « Compétences et talent » | **Fait** : campagne en cours, dernier entretien, objectifs avec historique, 3 derniers annuels avec PDF. | Ne pas casser. Ajouter la pastille de statut (C-03). |
> | C-10 | Accueil RH | Tâche « entretiens 0 / 66 » : ce n'est pas à la RH de les faire. | Dans « Mes tâches » de la RH : seulement ses vraies actions (campagne à lancer ou clôturer, potentiels à saisir, retardataires à relancer). |
>
> ### Vue Manager (parcourue le 14/12 avec a.francois)
> Constats : onglets À réaliser · Mon équipe · Talents · Mes entretiens ; **la recherche existe déjà côté manager** (à reprendre pour la RH, C-02) ; « Mon équipe » liste la ligne hiérarchique en lecture avec export ; **9-box du manager : 0 positionné sur 5** (même problème de données que C-05 : inclure son équipe RH dans les données de démo) ; « Objectifs de l'équipe : aucun objectif fixé ».
>
> | ID | Écran | Constat | Attendu |
> |---|---|---|---|
> | C-11 | À réaliser / Mon équipe | Liste correcte mais statut seul. | Ajouter la **prochaine étape** par ligne (même calcul que C-03) et les pastilles de couleur. Le manager complète un entretien **sans quitter l'interface** (critère qualité CDC §8). |
> | C-12 | Formulaire (panneau latéral) | **Constaté** : un seul long panneau sans repère ; compétences notées 1 à 5 **sans définition des niveaux** ; ligne d'objectif = intitulé + indicateur en texte libre + date + **une case de poids sans libellé ni « % »** ; « Total actuel : 0 % » affiché, mais pas la liste de ce qui manque. | (1) **Sommaire des 5 sections** en haut du panneau avec une coche par section complète, et navigation entre sections ; (2) **libellé des niveaux** de note au survol ou sous la note (1 = Insuffisant … 5 = Exceptionnel, avec une phrase) ; (3) champ poids libellé « Poids (%) » ; (4) compteur 100 % en couleur (rouge tant que ≠ 100) et **liste de ce qui manque avant de soumettre** (comme la grille de recrutement, D-354) ; (5) la ligne d'objectif accueille ensuite le mode de mesure et la bibliothèque d'objectifs types de E-01/E-02. |
> | C-14 | Mes entretiens | Le manager voit aussi son propre entretien en vue Manager. | Même règle que C-01 : son entretien uniquement en vue Collaborateur (si cette vue existe pour lui ; sinon, dis-moi comment on gère). |
>
> ### Vue Collaborateur (parcourue le 14/12 avec s.meyer)
> Constats : la 9-box est bien **refusée par URL directe** (« Oups, cette page n'est pas pour toi ») ✅ ; l'évaluateur de remplacement s'affiche correctement (« Manager : Camille MEYER — inactif », évaluateur Francois PERRIN) ✅ ; l'accueil propose déjà des « Offres qui pourraient t'intéresser » (base réutilisable pour E-03), mais avec un **quasi-doublon** (« Chargé(e) de formation » et « Chargée de Formation »).
>
> | ID | Écran | Constat | Attendu |
> |---|---|---|---|
> | C-13 | Accueil > À faire | « Ton entretien : étape 2 sur 4 (En cours) » : on ne sait pas ce que sont les 4 étapes ni ce qu'on attend de moi. | Phrase d'action : « Ton entretien annuel 2027 : complète ton bilan et tes souhaits avant le JJ/MM » ; les 4 étapes nommées au survol ou en frise. |
> | C-15 | Mes entretiens | Page très vide : un tableau d'une ligne, puis « Aucun objectif fixé », « Aucun entretien signé ». Le formulaire n'a que 4 champs texte. Aucune aide pour préparer l'entretien. | Carte de l'entretien en cours avec **ce que j'ai à faire, la date limite et ce qui se passe ensuite** ; encart « Prépare ton entretien » (3 questions pour préparer son bilan + rappel de ses objectifs et de son dernier entretien) ; une fois E-01 livré, souhaits structurés. Bouton « Vu et pris connaissance » évident après soumission ; objectifs et leur % visibles depuis l'accueil. |
> | C-16 | Accueil > Offres | Quasi-doublon d'offres. | Vérifier si ce sont deux offres distinctes ; sinon dédoublonner (même logique que D-373 pour les postes de référence). |
>
> ### Transverse
> - Charte moins terne, couleurs de statut cohérentes, boutons alignés, pas de titres en vert (sauge ou terracotta), rouge pour les actions destructrices.
> - Moins de pages, moins de clics (onglets classeur D-253).
> - Jules (sans IA) : questions fréquentes du module (« Comment remplir l'entretien de mon équipe ? », « Comment est calculé le % de mon objectif ? », « C'est quoi la 9-box ? », « Pourquoi je ne peux plus modifier ? ») avec des réponses humaines et courtes, cohérentes avec les RG.
>
> ---
>
> ## 3. Partie B — Évolutions
>
> Pour chaque évolution : product-owner (note /50, verdict, faisable avant le gel ?), puis rh-metier. **Signale chaque écart au CDC.**
>
> ### E-01 — Formulaires d'entretien par famille de postes (PRIORITÉ 1, socle de tout le reste)
>
> **Principe** : un formulaire = **socle commun obligatoire** (les 5 sections du CDC §8.2, jamais supprimables, contrôle 100 % conservé) + **bloc métier** propre à la famille de postes.
>
> - **Familles** : une par service du CSV (RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT) + un modèle « Générique » pour les cas non couverts. Le modèle est choisi automatiquement d'après le service de l'évalué ; la RH peut forcer un autre modèle.
> - **Bloc métier** = une **bibliothèque d'objectifs types avec indicateurs** propres à la famille, que le manager choisit et ajuste au lieu de partir d'une page blanche. Exemples à faire valider par rh-metier :
>   - VENTES : chiffre d'affaires réalisé vs objectif par vendeur, nombre de nouveaux clients, taux de transformation.
>   - RH : taux de postes pourvus, délai moyen de recrutement, taux de période d'essai validée.
>   - COMPTA : délai de clôture mensuelle, taux d'erreurs de saisie, délai de paiement fournisseurs.
>   - LOG : taux de livraisons à l'heure, taux d'erreurs de préparation, nombre d'accidents du travail.
>   - IT : tickets résolus dans les délais, disponibilité des applications, projets livrés à la date prévue.
>   - MKT, JUR, ACHAT, DIR : à proposer par rh-metier sur le même modèle.
>   Chaque famille a aussi ses **compétences métier** à noter (section 2), en plus de `competences_cles` du CSV.
> - **Création et personnalisation par la RH (RH_ADMIN seul)** : créer un nouveau modèle, dupliquer, ajouter/retirer/renommer des questions et des objectifs types du **bloc métier**, activer/désactiver un modèle. Le manager **utilise** les modèles, il ne les crée pas (comparabilité pour la 9-box). Un modèle utilisé par une campagne lancée n'est plus modifiable (on le duplique).
> - **Mi-année ≠ fin d'année** :
>   - **Fin d'année (annuel)** = formulaire complet ci-dessus.
>   - **Mi-année** = **point d'étape** : reprend les objectifs de l'annuel Signé, fait le point sur leur avancement (E-02), permet des ajustements commentés et un échange sur les souhaits ; **pas d'évaluation globale**, aucun effet sur la 9-box. ⚠️ Modifie RG-ENT-16 : à valider.
> - **Souhaits d'évolution structurés** (section 4) : aujourd'hui 3 champs texte libres, inexploitables. Remplacer par des **choix structurés + commentaire** : type de souhait (rester et monter en compétences / évoluer dans mon métier / changer de métier / mobilité géographique / prendre des responsabilités managériales / me former sur un sujet), **horizon** (moins d'1 an, 1-2 ans, 3 ans et plus), **poste ou famille visés** (liste issue des postes de l'entreprise), compétences à développer. C'est ce qui alimentera E-03 et E-04.
> - **Campagnes récurrentes** : calendrier annuel imposé (mi-année, annuel, professionnel), même process chaque année : la RH valide et lance, elle ne recrée pas (C-06).
>
> **Où et quoi (E-01)** :
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | RH | Entretiens > **nouvel onglet « Formulaires »** (entre Campagnes et À réaliser) | Tableau des modèles : nom, famille, type (annuel / mi-année / professionnel), nb de questions, nb d'objectifs types, utilisé par N campagnes, statut actif/inactif. Boutons : « Nouveau modèle », et par ligne « Ouvrir », « Dupliquer », « Désactiver » (dans « ⋯ »). Filtre par famille et par type. |
> | RH | Formulaires > ouverture d'un modèle (page dédiée) | Les 5 sections du socle affichées **grisées avec un cadenas** (« Section obligatoire du CDC ») ; en dessous, le **bloc métier** modifiable : liste des compétences métier, liste des objectifs types (intitulé, indicateur, mode de mesure, cible par défaut), questions complémentaires. Ajouter / retirer / renommer / réordonner. Aperçu « Voir comme le manager ». Si le modèle est utilisé par une campagne lancée : bannière « Modèle utilisé, duplique-le pour le modifier ». |
> | RH | Campagnes > « Nouvelle campagne » / « Reconduire » | Nouvelle étape « Formulaires » : le modèle est attribué **automatiquement par famille** (tableau famille → modèle), la RH peut en changer un ; résumé avant lancement « 13 entretiens : 13 avec le modèle VENTES ». |
> | Manager | Panneau de l'entretien, section 2 « Compétences » | Compétences du CSV + **compétences métier du modèle**, chaque note avec son libellé de niveau. |
> | Manager | Panneau de l'entretien, section 3 « Objectifs » | Bouton **« Choisir dans les objectifs types »** : liste des objectifs du modèle de la famille, cochables, qui remplissent la ligne (intitulé, indicateur, mode de mesure, cible) ; le manager ajuste ; « Objectif libre » reste possible. |
> | Collaborateur | Panneau de l'entretien, section 4 « Souhaits » | Choix structurés (type de souhait, horizon, poste ou famille visés en liste avec recherche, compétences à développer) + un commentaire libre. |
> | Manager et collaborateur | Entretien de **mi-année** | Panneau différent intitulé « Point d'étape » : objectifs de l'annuel avec leur avancement (E-02), commentaire par objectif, souhaits relus, **pas** de section 5. |
>
> ### E-02 — Objectifs avec % d'avancement et suivi du manager (PRIORITÉ 2)
>
> Le % doit reposer sur **quelque chose de mesurable**. Chaque objectif est défini avec un **mode de mesure**, choisi à la création :
> 1. **Quantitatif** : valeur cible + valeur réalisée → **% calculé automatiquement** (réalisé / cible). Ex. : CA 80 000 € réalisé sur 100 000 € visés = 80 %. **Pas de plafond** : 120 % s'affiche 120 % avec une mention « Objectif dépassé ». Un dépassement fait apparaître, pour le manager et la RH seulement, un signal **« Performance à reconnaître (prime, augmentation…) : à étudier »**. C'est un repère pour la décision RH, **jamais un calcul de prime** (module E Paie et bonus hors périmètre : ⚠️ dis-moi si ce signal est un écart).
> 2. **Par jalons** : 3 à 5 étapes à cocher → % = étapes faites / étapes prévues. Ex. : « Déployer le nouvel outil » : cahier des charges, paramétrage, formation de l'équipe, mise en service.
> 3. **Qualitatif** : le manager positionne l'avancement sur une échelle 0 / 25 / 50 / 75 / 100 % avec un commentaire obligatoire.
>
> Règles attendues (à formaliser par rh-metier) :
> - Le **collaborateur met à jour** (valeur réalisée, jalons, commentaire) ; le **manager valide** la mise à jour (suivi du manager). Tant qu'elle n'est pas validée, la valeur s'affiche « en attente de validation ».
> - **100 % ne passe pas automatiquement à « Atteint »** : le manager confirme le statut final.
> - Tout est historisé (date, auteur, ancienne et nouvelle valeur) ; intitulé, poids et cible restent figés après signature (RG-ENT-15).
> - Le **point de mi-année** (E-01) affiche l'avancement de chaque objectif à date.
> - Tableau de bord manager : objectifs de l'équipe par statut + avancement moyen pondéré, en graphique lisible ; alerte sur les objectifs en retard (échéance proche et % faible).
>
> **Où et quoi (E-02)** :
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | Manager | Formulaire, ligne d'objectif | Champ **« Mode de mesure »** (Chiffré / Par étapes / Qualitatif) ; si Chiffré : cible + unité (€, %, nb, jours) ; si Par étapes : 3 à 5 étapes à saisir. |
> | Collaborateur | Entretiens > Mes objectifs **et** accueil (bloc « Mes objectifs ») | Une carte par objectif : intitulé, **barre de progression avec le %**, échéance, statut en pastille. Bouton **« Mettre à jour »** : saisir le réalisé / cocher une étape / commenter. Mention « En attente de validation par ton manager » tant que ce n'est pas validé. |
> | Manager | Entretiens > Mon équipe > **bloc « Objectifs de l'équipe »** | En haut : graphique des objectifs par statut + avancement moyen ; en dessous, tableau (personne, objectif, %, échéance, statut, mise à jour en attente). Action en masse **« Valider les mises à jour sélectionnées »**. Les objectifs en retard en tête, en orange. |
> | Manager | Accueil > À faire | Tâche « N mises à jour d'objectifs à valider » avec lien direct. |
> | RH et manager | Fiche collaborateur > Compétences et talent | Le % s'ajoute à l'affichage actuel des objectifs (qui est déjà bien) ; mention « Objectif dépassé » et signal « Performance à reconnaître : à étudier » si > 100 %. |
>
> ### E-03 — Boîte à outils : solutions proposées selon les objectifs et les souhaits (PRIORITÉ 3)
>
> À partir des **souhaits structurés** (E-01) et des **objectifs en retard** (E-02), le module **propose des pistes**, par règles explicites :
> - **Formation et dispositifs** : formation interne, CPF, VAE, bilan de compétences, CEP (conseil en évolution professionnelle), Pro-A, tutorat/mentorat. Catalogue de dispositifs **en dur** (description courte, à qui ça s'adresse, lien d'information officiel), sans plan de formation ni budget (le module A reste hors périmètre : ⚠️ écart à valider).
> - **Mobilité interne** : offres ouvertes du module B qui correspondent au poste ou à la famille visés (réutiliser le matching de compétences du recrutement).
> - Chaque piste affiche **« Pourquoi cette piste ? »** (ex. « Tu as indiqué vouloir changer de métier d'ici 1-2 ans → bilan de compétences ») ; le manager et le collaborateur choisissent, le choix est enregistré dans l'entretien.
>
> **Où et quoi (E-03)** :
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | Collaborateur et manager | Panneau de l'entretien, **juste sous la section 4** | Bloc **« Pistes pour tes souhaits »** : 2 à 4 cartes (nom du dispositif ou de l'offre, une phrase, « Pourquoi cette piste ? », lien d'info). Bouton « Retenir cette piste » ; les pistes retenues apparaissent dans le PDF signé. |
> | Collaborateur | Entretiens > Mes entretiens, sous Mes objectifs | Bloc **« Mes pistes retenues »** avec leur suivi (à lancer / en cours / fait). |
> | Manager | Entretiens > Mon équipe | Colonne « Pistes retenues » dans le tableau de l'équipe ; filtre. |
> | RH | Entretiens > nouvel onglet **« Dispositifs »** (ou dans Formulaires) | Catalogue modifiable des dispositifs (nom, description, public, lien officiel, mots-clés déclencheurs) ; tableau de synthèse « pistes retenues par dispositif et par service » pour piloter. |
> | Manager | Objectif en retard (E-02) | Lien « Voir des pistes » qui propose formation interne / tutorat. |
>
> ### E-04 — Plan de succession (PRIORITÉ 4, idée de l'équipe à challenger)
>
> Objectif : anticiper le remplacement des **postes clés** à partir des souhaits d'évolution, du potentiel et des compétences.
> - La RH marque des **postes clés** (critiques pour l'entreprise).
> - Pour chaque poste clé, le module **propose des successeurs potentiels** par règles : souhait d'évolution vers ce poste ou cette famille + potentiel moyen ou fort (9-box) + recouvrement de compétences avec le poste. Affiche le pourquoi.
> - La RH **valide** et classe chaque successeur : **prêt maintenant / prêt dans 1-2 ans / prêt dans 3 ans et plus**, et peut relier un plan de développement (pistes E-03).
> - Vue synthèse : postes clés **sans successeur** = risque, mis en évidence.
> - **Confidentialité** : jamais visible du collaborateur, ni du manager direct concerné ; personne ne doit savoir qu'il est cité comme successeur, ou qu'il ne l'est pas. Par défaut RH_ADMIN seul. **Question ouverte** : le N+2 peut-il voir les successeurs proposés pour les postes clés de son périmètre ? Fais trancher par **rgpd-securite** (minimisation, finalité, risque) et **rh-metier** (pratique RH), présente-moi les options avec ta recommandation. Audit rgpd-securite obligatoire.
> - product-owner : dis-moi si c'est faisable avant le gel en version légère, ou s'il faut le garder pour une V2 présentée en soutenance comme perspective.
>
> **Où et quoi (E-04)** :
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | RH (seule, sauf décision N+2) | Entretiens > nouvel onglet **« Succession »** (à côté de Talents) | En haut, 3 cartes : postes clés, postes **sans successeur** (rouge), successeurs « prêts maintenant ». Tableau des postes clés : poste, titulaire, nb de successeurs par horizon, niveau de risque. Bouton « Marquer un poste clé ». |
> | RH | Clic sur un poste clé (panneau latéral) | Successeurs **validés** classés par horizon ; en dessous, **successeurs proposés** par les règles avec « Pourquoi » (souhait, potentiel, compétences communes en %) ; boutons « Retenir » (avec horizon) / « Écarter ». |
> | RH | Fiche collaborateur > Compétences et talent | Mention discrète « Successeur identifié pour : … » visible **uniquement** en vue RH. |
> | Collaborateur et manager | — | **Rien** : aucune trace, aucun indice, refus serveur sur toute URL de la page. |
>
> ### E-05 — Planifier l'entretien avec son manager (créneaux, façon Booking) (PRIORITÉ 5)
> - Le manager propose des **créneaux** ; le collaborateur en **choisit un** ; l'entretien passe « planifié » tout seul et apparaît dans « Mes tâches » des deux ; invitation **.ics** (réutiliser `src/app/creneaux/[jeton]`, `PlanificationEntretien`, `AbonnementAgenda`, D-293, D-303).
> - Participants : collaborateur + manager (+ RH en option), pas plus.
> - API Google Calendar : prévois l'architecture, mais pour l'instant l'invitation .ics suffit ; dis-moi ce qu'il faudrait pour l'API.
>
> **Où et quoi (E-05)** :
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | Manager | Entretiens > À réaliser, colonne Actions | Bouton **« Proposer des créneaux »** (en masse possible pour toute l'équipe) : choix de 3 à 6 créneaux dans un mini-calendrier, durée, lieu ou lien visio. |
> | Collaborateur | Accueil > À faire + Mes entretiens | « Choisis le créneau de ton entretien » → liste des créneaux, un clic pour confirmer → invitation .ics téléchargeable / envoyée. |
> | Manager et RH | Suivi de campagne et Mon équipe | Colonne **« Date de l'entretien »** (planifié le…, ou « créneaux proposés, pas encore choisi »). |
>
> ### Idées complémentaires (E-06 à E-09) — validées sur le principe par l'équipe, **chacune à faire challenger par rh-metier** (et rgpd-securite pour E-07 et E-09)
>
> ### E-06 — Signalement des entretiens professionnels dus (bonus CDC §8.1)
> - Aujourd'hui **non traité** (QC-05 option C, S-ENT-01) : on le fait. Règle du CDC : entretien dû pour une personne en **1re année d'ancienneté** ou dont le **dernier entretien professionnel date de plus de 4 ans**. rh-metier vérifie la réglementation en vigueur (C. trav., art. L6315-1) et les cas limites (retour d'absence longue, arrivée en cours d'année, alternants).
> - Calcul fait par le serveur à partir de `date_embauche` et de l'historique des entretiens de type « parcours professionnel ».
>
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | RH | Entretiens > Campagnes, en tête | Encart **« N entretiens professionnels dus »** avec bouton « Voir la liste ». |
> | RH | Liste des entretiens dus | Tableau : personne, service, motif (« 1re année » / « dernier entretien le JJ/MM/AAAA, il y a N ans »), date limite ; action **« Créer une campagne professionnelle avec ces personnes »** qui préremplit la population. |
> | RH | Accueil > Mes tâches | Tâche « N entretiens professionnels à organiser ». |
>
> ### E-07 — Auto-évaluation du collaborateur
> - Le collaborateur note **lui-même** ses compétences (même échelle 1 à 5, mêmes libellés) **avant** que le manager soumette. ⚠️ **Écart au CDC** (§8.2 : section 2 rédigée par le manager) : à valider ; la note du manager reste **la seule officielle** (PDF, 9-box, historique).
> - Les notes du collaborateur ne sont **pas visibles du manager avant** qu'il ait saisi les siennes (pas d'influence), puis les deux s'affichent côte à côte.
>
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | Collaborateur | Panneau de l'entretien, section 2 | Ses compétences avec « Ma note » (1 à 5) et un commentaire facultatif. |
> | Manager | Panneau de l'entretien, section 2, **après** sa propre saisie | Deux colonnes « Ma note » / « Auto-évaluation » ; **écart ≥ 2 points mis en évidence** comme sujet à aborder. |
> | Collaborateur | Après soumission | Les deux notes côte à côte. |
> | PDF signé | Section 2 | Note du manager + auto-évaluation, clairement distinguées. |
>
> ### E-08 — Kit de préparation de l'entretien
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | Collaborateur | Mes entretiens, carte de l'entretien en cours + accueil | Encart **« Prépare ton entretien »** : ses objectifs de l'an dernier avec leur %, son dernier entretien (évaluation globale, souhaits exprimés), 3 à 5 questions pour préparer son bilan (rédigées par rh-metier). |
> | Manager | Panneau de l'entretien, en tête (repliable) | **Fiche de préparation** de la personne : objectifs et %, dernier entretien, souhaits exprimés et pistes retenues (E-03), compétences du poste ; rien de confidentiel (pas de potentiel ni de 9-box). |
> | Manager | Entretiens > À réaliser | Bouton « Préparer mes entretiens » : récapitulatif de toute l'équipe sur une page, **exportable en PDF**. |
>
> ### E-09 — Équité des évaluations (calibration)
> - Objectif : repérer un évaluateur trop sévère ou trop généreux **avant** la 9-box. Même esprit que l'équité par source du recrutement (D-318, RG-STA-09) : **agrégats seulement, aucun verdict**.
>
> | Vue | Emplacement | Ce qu'on attend à l'écran |
> |---|---|---|
> | RH | Entretiens > Talents (sous la 9-box) ou People analytics | Graphique de la **répartition des évaluations globales** (5 niveaux) par évaluateur et par service, pour une campagne donnée ; affichage seulement à partir de 5 entretiens Signés par évaluateur (seuil à valider par rgpd-securite) ; note de lecture si un évaluateur s'écarte nettement de la moyenne (seuil à proposer par rh-metier). |
> | Manager et collaborateur | — | Rien. |
>
> ---
>
> ## 4. Ordre de priorité
>
> 1. **Lot 0 — corrections rapides sans risque** : C-01, C-03 (prochaine étape + pastilles), C-05 (données de démo 9-box), C-02, C-08.
> 2. **Lot 1 — Formulaires (E-01)**, souhaits structurés, mi-année, correction du formulaire (C-12), **auto-évaluation (E-07)** si validée (elle touche la même section 2).
> 3. **Lot 2 — Objectifs mesurables et % (E-02)** + **kit de préparation (E-08)**.
> 4. **Lot 3 — Boîte à outils (E-03)** + **entretiens professionnels dus (E-06)**.
> 5. **Lot 4 — Plan de succession (E-04)** + **équité des évaluations (E-09)**, selon l'avis product-owner.
> 6. **Lot 5 — Créneaux (E-05)** et le reste des corrections (C-04, C-06, C-07, C-10, C-11, C-13 à C-16).
>
> Si le temps manque avant le gel, dis-moi **ce qu'on coupe** en priorité, en protégeant : le scénario de démo CDC §8, puis E-01, puis E-02, puis E-06 (bonus CDC).
>
> ---
>
> ## 5. Définition de « terminé » pour chaque lot
>
> 1. Critères « Étant donné / Quand / Alors » écrits et couverts (Vitest pour les calculs, notamment le % d'avancement ; Playwright pour les parcours) ; PV dans `docs/recette/`.
> 2. Testé avec **les 3 rôles et les 3 vues**, y compris URL modifiée et appel direct au service.
> 3. Déployé, E2E vert **sur l'URL en ligne**, en 13 pouces et tablette.
> 4. Décisions consignées dans `docs/decisions.md` le jour même ; `npm test` et `npm run lint` verts ; commits en français qui citent les RG.
> 5. Scénario de démo CDC §8 toujours fonctionnel de bout en bout.
>
> ---
>
> ## 6. Ce que j'attends en retour à chaque étape
>
> - **Compte rendu technique et synthétique** : fait / pas fait et pourquoi, liens vers les PR et les PV, choix faits sans validation.
> - **Questions à trancher** dans un seul tableau (question, options, recommandation), 5 au maximum à la fois.
> - **Suivi** : pour chaque ID (C-xx, E-xx), statut À faire / En cours / En test / Terminé, pour que je le reporte dans notre tableau de suivi.
> - Champs factuels du journal de prompts (auteur : Éloïse SCHMIT).
>
> Commence par l'étape 1 (vérification de l'état des lieux + plan en lots) et attends ma validation.

**Résultat brut** : État des lieux et plan en lots (docs/produit/module-c-etat-des-lieux-2026-12-14.md), challenge produit du lot 0 (42/50, aucun écran ajouté), règles RG-ENT-28 à 31, droits CT-ENT-28 à 35, maquette. Code du lot 0 (commits ed3624d et e40dca9, branch locale, non poussés au moment de l'entrée) : « Mes entretiens » réservé à la vue Collaborateur, suivi de campagne (prochaine étape, frise, sans action depuis 7 jours, recherche, cartes de statut), 9-box à cases cliquables, migration de démo 20261214000060, spec E2E tests/e2e/entretiens-lot0.spec.ts écrit mais non exécuté. Erreurs rencontrées : 12 tests à adapter après le changement de droits, un test de suppression bloqué par le journal immuable, un critère de démo irréalisable corrigé, fiche de l'assistant devenue fausse (corrigée après accord). Contrainte donnée en cours de route : ne pas modifier les autres modules.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 113 : Formulaires d'entretien par famille de postes (E-01a)

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Spécifier puis développer les modèles de formulaire par famille de postes, présentés comme la priorité pour la suite du module C.

**Prompt initial** : « je te rappel que en prio c'est la création des formulaires pour la suite » · « oui aux 4, lance E-01a »

**Résultat brut** : spécifications E-01 (challenge 41/50, RG-ENT-33 à 39, droits, maquette) puis E-01a codé : migration 20261214000070 (5 tables, 5 fonctions SQL, 10 modèles de départ, reprise de ent_supprimer_campagne), onglet « Formulaires », page d'un modèle, attribution à la campagne annuelle, copie figée, « Choisir dans les objectifs types », résumé avant lancement. Erreurs rencontrées : suppression de campagne bloquée par les nouvelles clés étrangères (corrigée dans la migration), tests du scénario CDC adaptés (6 compétences au lieu de 3), rejeu de l'ancienne migration qui écrasait la fonction et la contrainte du journal (test adapté), variables CSS inexistantes dans un premier jet du lot 1. Spec E2E écrit, non exécuté.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 114 : Objectifs mesurables (E-02a) et retours d'affichage sur les formulaires

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Livrer les objectifs avec mode de mesure et % d'avancement (E-02a) après la spécification, et corriger l'affichage des écrans « Formulaires » et « Talents » selon les retours de l'équipe.

**Prompt initial** : « les formulaires de mi-années sont fais par rapports à l'entretien annuel précédents ? » · « ok on l'a pas encore fais ? mi année je finis ce qui est déjà fais et on avance* » · « c'est laid ça revoie le pas de cadenats + des trucs du style des points » · « la les coompétences c'est laide ya un vide au dessus et il faut trouvé une mise en forme pour monter, descendre et retirer un bouton a part plus visuel d'une autre couleur sur le coter » · « dupliquer et désactiver à a part deux boutons trop de vides et d'espaces entre » · « la c'est laid on comprends pas trop de blabla a revoie » · « laid encore fais pas une colonne actions mais un truc a part OU un bouton actions a coter (visuellement différent ou tu cliques et les actions apparaisse) jolie » · « le nom du modèle plus visuels que ça centrer couleurs différentes »

**Résultat brut** : spécification E-02 et E-08 (challenge 40/50, RG-ENT-40 à 44, droits, maquette) ; E-02a codé : migration 20261214000100 (colonnes de mesure, 3 tables, 5 fonctions SQL), calcul du % et contrôles dans `regles.ts`, services `majAvancement` et `deciderAvancement`, mode de mesure dans le formulaire de l'évaluateur, carte d'objectif avec barre de %, mise à jour, validation et refus ; tests Vitest (règles, SQL, services, écrans). Affichage : socle du CDC en pastilles, boutons Monter, Descendre et Retirer groupés, menu d'actions du tableau des modèles, bandeau du nom de modèle, page Talents réduite à une ligne d'avancement. Décision D-437.
## Entrée 112 : GTA, deuxième vague de retours de Marie-Lou

**Date, auteur et outil** : 14/12/2026 · Marie-Lou SIMON (retours transmis par Elsa PAYAN) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Appliquer les nouveaux retours de Marie-Lou sur le GTA (champ de motif unique, bloc de solde, épuration de l'écran, un seul jour, congé N+1, retrait de l'historique collaborateur).

**Prompt initial** : « nouvelle demande de Marie Lou sur la GTA : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.6ycwz3ywq7x8 » · « Fais tout, pousse tout, met en ligne. Dis moi quand je peux envoyer Instinct pour des tests »

**Résultat brut** : branch feature/gta_marie_lou_wave2 : D-433 à D-435, RG-GTA-187 à 191, migration 54 (solde_cp_n1, decider_absence et annuler_absence), composant ChampMotif, BlocSolde, tests Vitest et SQL ajoutés.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 115 : Objectifs à réduire et objectifs types préremplis (E-02a suite)

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5)

**Objectif** : Permettre de saisir un montant cible pour un objectif chiffré, gérer les objectifs à réduire et préremplir la mesure des objectifs types, puis rendre la saisie d'un objectif plus lisible.

**Prompt initial** : « faudrais réfléchir si dans les objectifs selon le type on puisse mettre un montant genre 90k de vente sur l'année c'est quantitatif donc je peux taper un montant (en manager), ect tu vois ? a réfléchir pour d'autre chose et pour le quantitatif » · « oui vas-y pour le 1 et le 2 » · « c'est pas clair a revoie le visuel pour une utilisation plus fluide » · « indicateurs exemples je sais pas quoi mettre »

**Résultat brut** : migration 20261214000110 (colonnes sens et départ, ent_pct avec sens, mesure proposée des objectifs types, ent_modele_mesures_enregistrer, dupliquer), RG-ENT-45 et 46, D-440 ; saisie d'un objectif refaite (carte, étiquettes visibles, trois boutons de suivi, exemples d'indicateurs cliquables) ; 8 tests ajoutés.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 116 : Souhaits d'évolution → opportunités, matching et plan de succession (cadrage)

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire dérouler le formulaire de souhaits selon les réponses, rapprocher les souhaits des offres internes et des dispositifs de développement, et cadrer un plan de succession par compétences.

**Prompt initial** : « En gros, si je dois t'expliquer ma pensée, on part du principe que le gars remplit ce qu'il veut faire plus tard. Moi, je veux faire une mobilité interne. À ce moment-là, on va essayer de lui proposer des offres, qu'il peut faire, qui correspondent aux compétences qu'il a. Je trouve que c'est le plus pertinent, en fait. Après, faut pas rester bloqué là quand je te dis que ça doit te dérouler, c'est que je sais pas qu'est-ce qu'il y a comme autre option, mais merde, putain. En gros, j'aimerais qu'on adapte un petit peu, selon ce qui répond, la suite du qu'est-ce que je fais plus tard, quoi. Enfin, qu'est-ce que je veux faire plus tard. Je sais pas comment on le fait, mais en gros, l'objectif pour moi, c'est que si le gars, il décide de partir, rester et monter en compétences, à ce moment-là, ça va lui proposer qu'est-ce que tu veux évoluer comme compétence. Si il choisit, je dis une connerie, évoluer dans mon métier, c'est un peu tendancieux les deux, hein, ça se ressemble. Mais tu vois ce que je veux dire? Il faut que, selon ce qu'ils choisissent, ça ouvre d'autres choix. À ce moment-là, c'est à toi de réfléchir avec la RH, qu'est-ce qu'on pourrait leur proposer, tu vois ce que je veux dire? Après, j'aimerais que tout ne se fasse pas dans cet outil. Je sais pas comment expliquer, mais en gros, j'aimerais que l'outil, automatiquement, il sait qu'il veut évoluer en compétences, il vise ce genre de poste, on va lui proposer, et là ça rejoint un peu recrutement, mais dans offre ouverte, ou dans l'accueil, ça va lui proposer, postulez à cette offre et tout, ça correspond à votre GEPP, donc l'évolution de votre plan. De votre évolution professionnelle. Et que si il veut évoluer sur telle compétence, ça va lui proposer des formations. Tu veux évoluer en management, ça va te proposer une évaluation, le management pour les nuls, une connerie comme ça, tu vois. J'aimerais qu'il y ait ce truc de dynamisme après et de corrélation. Après, je conçois que c'est un chantier et qu'il faut réfléchir sur chaque point. Mais tu vois l'idée. » · « Et le matching, moi, je trouve que c'est une bonne idée parce que ça peut faire que ce soit que sur des formations ou des outils de compétences. Les outils de compétences, ce que j'entends par outils, c'est... Enfin, je regarde mes cours de GEPP, mais y a plein d'autres outils qu'une formation simple pour monter en compétences. Je les ai plus en tête, mais voilà, je sais qu'il y en a d'autres, puisqu'on est une entreprise apprenante, voilà. C'est beau ce que je raconte. Mais voilà, quoi. Du transfert de compétences, enfin, il y a plein d'idées qu'on peut avoir. Et je veux qu'il y ait ce truc de matching, j'avoue. Peut-être que j'en demande beaucoup, mais voilà, je veux que ce truc... Et j'aimerais qu'on lance un maximum de choses ce soir en autonomie, et genre tu me demandes rien. Juste tu roules. Et au moins demain on reprend. Parce qu'on a mes tokens, ils se réinitialisent demain à 10h et j'aimerais bien qu'on ait beaucoup utilisé ce soir. Donc réfléchir à une stratégie de comment on aborde ce sujet, comment on le découpe pour aborder bien sûr un lot par un lot. Ça, je suis OK avec ton découpage. Et ouais, j'aimerais bien qu'il y ait un truc de putain, les mots-clés, matching et tout. Un peu comme on a fait sur le... Je regarderai ce que m'a fait mon amie Elsa sur l'onglet recrutement, mais elle a fait des genres de trucs comme ça, tu vois. Oui, je suis d'accord, mais il faut qu'on n'oublie pas un autre point pour le matching proposé des 2 questions fermées. Je suis d'accord. Mais il faut qu'on n'oublie pas que moi, j'aimerais bien mettre un plan de succession en place. Le plan de succession... pour moi, c'est pas forcément... Enfin, il doit se faire pendant l'entretien. Mais il doit se faire aussi par rapport aux compétences. C'est-à-dire qu'on va pas proposer à un gars « Putain, est-ce que tu veux ce poste ?» alors que... il n'y a rien à voir, tu vois. Oui, il n'a aucune compétence en commun. Donc, il faudrait réfléchir aussi à ce chantier-là, mettre en place un plan de succession par rapport aux compétences du candidat et où est-ce qu'il pourrait évoluer comme poste. Et à ce moment-là, peut-être limite rajouter en anglais, enfin je réfléchis comme ça, mais évolution possible, est-ce que tu serais intéressé ou non par tel ou tel poste? Si oui, bah alors on te met dans le plan de succession, tu vois ce que je veux dire? Je sais pas comment aborder le chantier du plan de succession, mais c'est abordé avec le skills RH pour savoir quelle est la stratégie qu'on aborde et comment on identifie les viviers pour tel poste, les viviers internes de succession pour les postes. Ok? Et du coup, ça serait une idée, ça serait de rajouter du coup Et par contre, ma question est où est-ce qu'on le met ce plan de succession? Est-ce qu'on le met en onglet à part entière ou est-ce qu'on l'intègre dans les postes? Ou est-ce qu'on le met avec entretien annuel? Déjà, faut réfléchir où on l'intègre aussi. À voir avec la skills RH. »

**Résultat brut** : Souhaits progressifs (RG-ENT-48, D-442), matching des offres sur poste visé et compétences souhaitées (RG-SUG-06) et leviers de développement (RG-ENT-49, D-443), calcul du vivier de succession par compétences communes (RG-ENT-50 à 54) ; commits e1916ca, 9c1d5a4, a95576a.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 117 : Renommage de l'onglet, plan de succession réservé à la RH, réponses aux questions ouvertes

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Renommer l'onglet en « Entretiens et performance », fixer qui désigne les postes clés et lancer en autonomie le reste du chantier (E-04, E-03, E-02b, mi-année, relance sélective, kit de préparation, équité, créneaux).

**Prompt initial** : « Je pense, pour répondre à ton mot 3, en lisant ce que tu as dit, je pense qu'on devrait déjà revoir le nom. Parce que là, il y a écrit entretien annuel en anglais, mais c'est assez large. Donc voilà. Parce que dedans, enfin, c'est pas assez, je trouve, explicite pour tout ce qu'il y a dedans. Parce qu'il y a effectivement les entretiens annuels, etc., etc. Mais il y a aussi les entretiens mi-annuels, il y a aussi, du coup, l'onglet talent. Donc je sais pas si on doit trop réfléchir à comment on organise tout ça. Donc est-ce qu'on fait un onglet, je sais pas, un entretien, performance, enfin faut réfléchir à ça. J'avoue que je suis un peu fatiguée, donc j'ai un peu du mal à faire le lien dans ma tête, mais voilà. Pour ta question, c'est la RHL qui désigne les postes clés. Oui. Oui. Ouais, je suis d'accord avec près à 100%. Est-ce que les managers voient-ils J'ai pas compris. Redis-moi la dernière question. Et réfléchis à ce qu'on lance ce soir. Faudrait qu'on arrive à tout lancer ce soir sans que tu me poses de questions. En fait, pose-moi toutes les questions maintenant que tu peux avoir. Et au moins, je te lance en autonomie, tu me fais genre, entre guillemets, 95% du chantier qu'on a. Et au moins, demain, on corrige, tu vois. On revoit tout, on recorrige tout, et on remet tout au clair. Au moins, on a, entre guillemets, la base de tout ce qu'on veut avoir. Et est-ce qu'il manque des choses parmi le prompt initial que je t'avais envoyé ? Genre des informations que je voulais rajouter, etc. Est-ce qu'il manque des choses ? Parce que j'avoue que j'ai un petit peu oublié. » · « Après, c'est toujours priorité au cahier des charges. Hein, mais... Comme tu le sens. E-09, ok, sauf que j'ai une question. Il s'affiche où? Enfin, c'est quoi le système d'affichage? Il faut réfléchir à comment on le met en place, si on veut le mettre en place. Et de quelle manière? E-05. Yes, je suis d'accord de proposer des créneaux et que du coup, ça s'intègre dans le planning qui a, je crois, l'accueil, si je dis pas de bêtises. Je ne sais plus où est le planning. « 4, ok. Ok pour la 5. Ok. Et je te renvoie à la suite le prompt initial que je t'avais envoyé mais qu'il semblerait que tu aies oublié, mais c'est pas grave. : »

**Résultat brut** : Onglet renommé ; plan de succession RH seule (migration 130, D-444) ; pistes de développement (E-03, migration 140, D-445) ; objectifs de l'équipe (E-02b, D-446) ; mi-année (migration 150, D-447) ; reconduire et relance sélective (migration 160, D-448) ; kit de préparation (D-449) ; démo (migration 170, D-450) ; équité (RG-ENT-61, D-451) ; créneaux (migration 180, D-452). Prompt initial du module C recollé par Éloïse : voir le début du journal pour son texte.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 118 : Échecs de déploiement Vercel, limite quotidienne, migrations Supabase faites par Claude

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Comprendre les échecs de déploiement Vercel, faire appliquer les migrations par Claude via le connecteur Supabase et poursuivre le chantier sans écraser le travail des autres modules.

**Prompt initial** : « Donc je t'ai laissé, j'ai reçu plusieurs, fails de Vercel. Donc je sais pas si regarde, check, mais j'en ai reçu -4, tu vois? Donc check ce que c'est. Et je vais commencer j'ai d'autres trucs à faire, mais dis-moi ce que je fais. Et tu as fait tout ce qu'on a dit là? Tu as tout fini? » · « T'es mignon, tu donnes des consignes, sois plus passé. Comment je fais pour... Relance le déploiement. Comment je fais? » · « Après, j'avoue que j'ai peut-être plus de token Vercel, hein. Et par contre, je comprends pas pourquoi à chaque fois c'est moi qui dois faire les migrations sur Supabase alors que je suis censée faire les accès, donc je t'en supplie, fais-le. » · « toujours autoriser » · « ok Oui, j'ai plus de token Vercel, effectivement. Mais du coup, est-ce que tu peux continuer en attendant de faire la prod, entre guillemets, du reste, et on déploie tout demain? Je sais pas ce qu'il te reste à faire, mais tu peux t'avancer, quoi. Si t'es bloqué. Tu me dis, hein, moi je connais pas. Je te laisse en autonomie si t'as pas de questions. Lance le maximum que tu peux lancer ce soir. Au moins demain, on a juste à faire le déploiement Vercel et à faire le contrôle. » · « Je me permets de te rappeler un truc, tout ce que tu mets en prod, il faut jamais écraser ce que les filles ont déjà fait. D'accord? Elles ont touché la GTA, à l'accueil, au recrutement, elles ont touché à beaucoup de trucs. Il faut pas écraser, il faut prendre ce qui a déjà été fait et améliorer avec ce que nous on rajoute. Garde vraiment ça en tête, à chaque fois que tu lances quelque chose. »

**Résultat brut** : Cause des 4 échecs : composant navigateur de la succession important le service serveur ; correctif 7d9d3d0. Limite Vercel de 100 déploiements par jour atteinte (erreur 402), déploiement impossible ce soir. Migrations 120 à 180 appliquées sur le projet Supabase par Claude et vérifiées (RLS, fonctions). Fusion de origin/main dans la branch, décision module C renumérotée D-453 (D-437 pris par la GTA), carte d'action « Mes entretiens » (C-15, RG-ENT-63, D-454).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 119 : Relance du lendemain, vérification du déploiement, aperçus Vercel

**Date, auteur et outil** : 15/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Relancer le chantier après la coupure, vérifier le déploiement et comprendre pourquoi le dernier déploiement Vercel affiché ne montre pas les modifications du module C.

**Prompt initial** : « on est le lendemain tu peux relancer » · « vérifie si le déploiement est passé » · « pourquoi quand je clique sur le dernier déploiement je ne vois pas mes modications, c'est elui d'elsa mais nos modif doivent se croiser ? » (avec capture Vercel)

**Résultat brut** : Déploiement manuel du commit 46cd947 (décision D-457 : questions Q-ENT-07 à 10 tranchées A) passé READY. Explication : chaque déploiement correspond à une branch, et la branch d'Elsa (ux/navigation-globale) ne contient pas le module C. Essai de fusion des deux branches dans un worktree temporaire (supprimé) : fusion automatique sans conflit.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 120 : Retours visuels : boutons de campagne, titre, saisie du potentiel, plan de succession

**Date, auteur et outil** : 15/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Corriger l'affichage des cartes de campagne, du titre de section, de la saisie du potentiel et du plan de succession d'après des captures.

**Prompt initial** : « modifier reconduire et l'autre bouton je l'ai veux vraiment sur le coter visuel courleur différente » (capture) · « le titre campagne et entretien plus marquant centrer visuel en tête » (capture) · « ça on doit pouvoir le dérouleer » (capture Saisie du potentiel) · « enlève le commentaire en petit » (capture plan de succession) · « c'ets des postes présent dans la boite ? » (capture liste des postes)

**Résultat brut** : Boutons Modifier (ambre), Reconduire (vert) et Voir le suivi (indigo) ; titre « Campagnes d'entretiens » dans un bandeau centré (commit 7efc5a3) ; saisie du potentiel repliable et légende de la succession retirée (875c6c1) ; postes clés suggérés à titulaire unique, listés en tête de la liste des postes (c6973f2, RG-ENT-65, D-456).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 121 : Onglet « À réaliser » de la RH, doublon dans Talents, kit de préparation

**Date, auteur et outil** : 15/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire revoir l'onglet « À réaliser » côté RH, supprimer le doublon dans Talents et redessiner le kit « Prépare ton entretien ».

**Prompt initial** : « dans quel situation la rh vas réaliser des entretiens » (2 captures) · « sois plus visuel et compréhensibe dans le déroulement » · « l'onglet est pas explicite sois il n'est pas utile sois il est a repenser » · « Option A, masque l'onglet quand il est vide » · « la je trouve dans talents c'est répétion avec ce qui est en bas de plus je trouve ça pas beau et c'est pas évident qu'on peut ouvrir la liste des collaborateurs » (capture) · « c'ets laid refais » (capture « Prépare ton entretien »)

**Résultat brut** : Onglet renommé « Mes évaluations à conduire » et masqué à zéro pour la RH (RG-ENT-66, D-458) ; bloc « Talents à fort potentiel » supprimé et listes repliables avec « Voir la liste » ; kit de préparation redessiné en cartes numérotées (commit 9217272).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 122 : Outils d'évolution, fausses formations, tutorat et départs : cadrage

**Date, auteur et outil** : 15/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Cadrer avec le skill rh-metier la présentation des dispositifs d'évolution, les formations fictives, la mise en relation de salariés et l'anticipation des départs.

**Prompt initial** : « mais ducoup on a mis en place les outils ? c'est quoi le CDC » (capture section 4 souhaits) · « juste question en plus on propose des outils a utiliser pour qu'il puisse evoluer vers leurs souhait est ce qu'on creer des outils fictifs vraiment existant ou c'est trop pousser » · « faut réfléchir avec skil RH mais si on leurs donne accès a des outils possibles SELON ce qu'ils veulent faire il faut creer un onglets en plus, ou, de quel manière comment on fait pour que ce soit clair et pas brouillon avec les outils possibles en vracs, si on creer des fausses formations pour faire lien aussi, ect c'est chantier pour convrir tous les choix d'envie d'évolution, même mettre en lien des salariés si le salariés veut évoluer vers un postes et qu'on veut metter en place tu tutorat. autre question est-ce qu'on prévois les départ ?» · « oui mais ça alourdie pas l'entretien ? réfléchis plus » · « donc on réponds pas au besoin de monter en compétences on le combles juste par cpf ect.. » · « on garde en tête alors » · « Pour anticipé le transfert en compétences » · « tu me dis si on fait du hors sujet n'hésite pas » · « Pour moi c'est une continuité pas un hors sujet genre me dire on se fait chier a faire un entretien NICKEL et que y'a pas de suite c'est bizarre mais oui je vois »

**Résultat brut** : Questions Q-ENT-11 à 14 instruites dans docs/regles/module-c-entretiens.md (commit dcfdb6e) ; cadrage consigné en D-459 : tutorat (Q-ENT-13) et départs (Q-ENT-14) gardés « en tête » pour après la recette, avant le gel du 10/01/2027 si le temps le permet.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 123 : Pistes repliées, auto-évaluation, phrase d'aide, pistes par écart de compétences

**Date, auteur et outil** : 15/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire réaliser la suite légère de l'entretien (pistes repliées, auto-évaluation, aide sur le type de campagne, pistes liées à l'écart de compétences) et faire corriger les tests de menu.

**Prompt initial** : « oui vas-y commence par les pistes repliées » · « vas-y avec l'auto-évaluation » · « vas-y avec la phrase d'aide du type de campagne » · « ceux la [parcours / mi-année] … tu a creer les formulaires pour » · « on attaque ça » · « ok très bien » · « oui le libéllé a changer prends le en compte et relance » · « arrete de me demander les questions au prof je te le demanderai moi on essaye de boucler un max de choses aujourd'hui » · « n'écrase jamais ce qu'on font les filles »

**Résultat brut** : Pistes repliées (cba3ad4, D-459) ; auto-évaluation par compétence (cd37717, RG-ENT-67, D-460, migration 190 appliquée en prod) ; phrase d'aide du type de campagne (2b1b935) ; pistes selon l'écart de compétences (cb06a7f, RG-ENT-68, D-470) ; 2 tests de menu alignés sur le nouveau libellé (2b9c551). Vérification du diff avec main : aucun fichier des autres modules modifié hors exceptions minimales signalées. 8 tests d'accueil en échec déjà présents sur main, non corrigés.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 124 : Module C : validation du lot 1 et des règles, lancement du lot 0

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Valider le lot 1 et les règles, lancer le lot 0 puis faire corriger la fiche de l'assistant et pousser la doc.

**Prompt initial** : « lot 1 et règles OK,  Jules je suis ok mais après garde le en tête, lance le lot 0 » · « OK lot 0, V1 à V5 comme tu proposes » · « oui, corrige la fiche de l'assistant » · « continue avec la doc et le push »

**Résultat brut** : Lot 0 réalisé (corrections V1 à V5), fiche de l'assistant corrigée, documentation et push : détail dans l'entrée 112. Skills rh-metier, rgpd-securite et ux-ui appliqués avant le lot.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 125 : Ne plus demander d'autorisation inutile, journal et suite du déploiement

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Demander à Claude de ne solliciter l'équipe que lorsque c'est nécessaire et de poursuivre la suite en déployant.

**Prompt initial** : « arrête de me demander l'autorisation a chaque fois que lorsque c'est nécéssaire, merci » · « arrete de me demander à chaque fois demande moi que si c'est nécéssaire » · « LOG option 1 et ajoute les deux phrases. et oui continue la suite et déploie »

**Résultat brut** : Consigne enregistrée dans la mémoire de la session ; option 1 retenue pour la journalisation, deux phrases ajoutées, puis déploiement de la suite (voir entrées 112 et 113).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 126 : Retours visuels : formulaires, menu Actions, 9-box, onglet entretiens de la RH

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire corriger l'affichage des formulaires, du bouton Actions, de la 9-box et de l'onglet des entretiens côté RH d'après des captures.

**Prompt initial** : « faut charger infos pour ça on peut pas avoir autat de de vide mais on vas attendre d'avoir tout de nickel » (capture) · « enlève la phrase et sois fais sur une ligne sois tu centre » (capture) · « on devrais pouvoir ouvrir le formulaires en grands de plus saisies jour et laid enlève » (capture) · « rend ça plus visuel » (capture) · « ya un soucis sur le visuel rh des formulaires le bouton actions affiche les actions en dessous des autres formulaires c'est laid revois le » (capture) · « pour la 9box c'est laid quand tu cliques sur voir la case y'a un pauves truc qui apparait faut revoir le visuel » (capture) · « faut revoir le visuel de l'onglet entretiens RH propose des trucs, déjà entretiens à prévoir TRES LAID aucune couleurs on capte pas à revoir + l'affichage des entretiens et entretiens de mis annés il faut revoir aussi » (capture)

**Résultat brut** : Mises en forme revues dans les composants du module C (formulaires, menu Actions en portail, panneau de la 9-box, cartes d'entretiens) ; détail dans les entrées 113 et 114.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 127 : Questions ouvertes au skill rh-metier et réponses « A, A, A, A »

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire instruire par le skill rh-metier les questions ouvertes du module C et les trancher.

**Prompt initial** : « Juste pour info » (avec capture) · « Tu peux lancer la RH et tout pour les trucs, le skills RH, l'agent skills RH pour les questions qu'on a. Voilà. Et c'est tout pour la journée, non? Donc on continue demain. » · « A, A, A, A »

**Résultat brut** : Questions Q-ENT-07 à 10 instruites dans docs/regles/module-c-entretiens.md (commit 16ab9c0) ; réponses « A » consignées en D-457 (commit 46cd947).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 128 : Distinction parcours professionnel, annuel et mi-année : cohérence avec le CDC

**Date, auteur et outil** : 14/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Vérifier que les trois types d'entretien du CDC §8 sont bien distingués dans ce que le module propose.

**Prompt initial** : « on fait la distinction de ça ? » (capture) · « Oui, puis là, je suis en train de réviser un cours de compétences et piège, c'est une des parties du cours et je me suis fait la réflexion, est-ce qu'on le distingue bien même dans l'intérieur dans ce qu'on propose dans l'entretien et dans l'entretien annuel? Et nous, on fait les 3, on est d'accord? Et on a bien avancé sur les 3? » · « D'accord, que parcours professionnel, c'est là est-ce que c'est de nous dire dans ce qu'on a mis en place, en fait, de nos 40 conversations depuis le début? Exemple, quand je parle de possibilité de, d'évolution, de formation, enfin exactement tout ce qu'on a parlé avant, c'est dans le parcours pro. C'est ça, ce que je me dis qu'on a peut-être fait de la merde, parce qu'on a mis beaucoup de trucs dans l'annuel, mais en fait, j'ai zappé qu'il y a ces 3 distinctions et dans l'annuel, c'est objectif, tu vois ce que je veux dire? C'est performance. Est-ce qu'on ferait pas un hors sujet? » · « Ah, c'est dans le cahier des charges officiel du cours, enfin du prof, donc on est obligé de le faire comme ça en fait. Ok, bah, écoute, si c'est comme ça. Non, mais c'était dans ma tête dans un souci de cohérence. Bah, ça sert à rien de refaire 2 fois la même chose, hein. Non? »

**Résultat brut** : Échange de cadrage sur les trois types d'entretien du CDC §8 (annuel, parcours professionnel, mi-année) ; aucun commit lié à cet échange.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 113 : GTA, quatrième vague de retours de Marie-Lou et récapitulatif de la réglementation

**Date, auteur et outil** : 14/12/2026 · Marie-Lou SIMON (retours GTA transmis par Elsa PAYAN, auteur précisé par Elsa le 15/12/2026) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Retirer un texte d'aide du choix des motifs, éviter le changement de page pour « Autre motif » et tenir un récapitulatif unique de la réglementation GTA.

**Prompt initial** : « nouveauté demandé par marie lou : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.v5myzi6jmfxx »

**Résultat brut** : branch feature/fix_other_reason_panel_and_gta_regulation_summary (PR 425, release PR 426) : D-437, RG-GTA-195, panneau de demande avec « Autre motif » déplié, absences posées transmises au calendrier du formulaire complet, docs/reglementation-gta.md et PDF, règle ajoutée à CLAUDE.md §11 ; npm test (3782) et lint verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 114 : Déployer avec la release la branche de navigation ajoutée par ChatGPT

**Date, auteur et outil** : 14/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Merger et mettre en ligne la branche ux/navigation-globale, produite avec ChatGPT, en même temps que le lot GTA.

**Prompt initial** : « ChatGPT à rajouter des modifs (branche) tu pouras les deploy en même temps que ce que tu fais pour marie Lou ? » · « merge dans tous les cas »

**Résultat brut** : PR 424 (navigation par groupes pour le RH, menu mobile aligné, gestion du focus clavier) sortie de draft et mergée vers develop sans conflit, tests et lint verts après merge avec le lot GTA, puis release PR 426. Point signalé : le menu mobile du RH dépasse 5 entrées (D-090).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 115 : GTA, cinquième vague de retours de Marie-Lou (Mes absences en un seul écran)

**Date, auteur et outil** : 15/12/2026 · Marie-Lou SIMON (retours GTA transmis par Elsa PAYAN, auteur confirmé par Elsa) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Appliquer les nouvelles lignes de l'onglet GTA du 15/12/2026 : demande d'absence dans le panneau de droite, soldes fusionnés, légende supprimée.

**Prompt initial** : « voici pour la suite de la GTA : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.q6kuy1o7havw »

**Résultat brut** : branch feature/merge_absence_request_into_side_panel : D-462, RG-GTA-196, colonne de droite (soldes puis panneau), bouton d'en-tête qui ouvre le panneau, bouton Fermer, arrêt maladie déclaré dans le panneau (jour passé inclus), légende supprimée (marques des absences posées conservées), « jours ouvrés » retiré. 3783 tests Vitest verts, lint vert. Onglet identique à celui de « Suivi - 15/12/2026 GTA 2 ».

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 116 : GTA, sixième vague de retours de Marie-Lou (panneau fusionné à refaire, légende, menu « Autre motif »)

**Date, auteur et outil** : 15/12/2026 · Marie-Lou SIMON (retours GTA transmis par Elsa PAYAN) · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Traiter les lignes encore ouvertes de l'onglet GTA du 15/12/2026 (« KO à refaire », « Incomplet, continue », « A faire »), en relisant le document exporté en PDF avec ses captures d'écran.

**Prompt initial** : « pour la gta voici les nouveaux retour de Marie Lou : https://docs.google.com/document/d/1xy4xHeDZhQSdLPoMwWsIvzVmoqAwStpemJne4WMQDXU/edit?tab=t.prf8rrgg6o1s elle n'est pas contente »

**Résultat brut** : branch feature/merge_absence_panel_collaborateur : D-468, RG-GTA-197, panneau unique « Absences et congés » (titre, Mes soldes, bouton de demande), légende du calendrier supprimée, « Autre motif » en bouton de menu avec l'arrêt maladie en tête ; tests Vitest mis à jour (3854 verts), lint vert. Le navigateur intégré n'était pas connecté à Google : le document a été lu par l'export PDF du connecteur Drive.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 117 : mails automatiques et en masse aux candidats

**Date, auteur et outil** : 15/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Remplacer la catégorie « Message » par un bouton « Envoyer le mail » (mail personnalisé, état « mail déjà envoyé ») avec envoi en masse.

**Prompt initial** : « Mail : j’ai créér une boite mail Jules, il faudrait que les mails soient directement envoyés seul, personnalisé (prenom nom, motif/convocation etc) pour chaque etape. Comme ça on supprime la catégories “Message” et on met juste un bouton “Envoyer le mail” puis “mail déjà envoyé” et forcement action en masse pour envoyer les mails d’un coup sur plusieurs offres/ plusieurzs candidature dans une offre. »

**Résultat brut** : branch feature/send_candidate_emails_in_bulk : D-475, RG-REC-153, migration 20261215000057 (table mails_candidat_envoyes, non appliquée), envoi en un clic avec verrou anti double envoi, onglet « Mails » pour l'envoi en masse, tests Vitest (mails-masse-d437). develop ne compile pas (merge de la PR 451 dans src/lib/assistant) : 59 tests Jules en échec, hors périmètre.
## Entrée 118 : Refonte People analytics (valeurs sur les graphiques, Général / Talent / Gestion, rapports Excel)

**Date, auteur et outil** : 15/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Refondre People analytics en trois tableaux de bord et une section Rapports, avec valeurs sur les points des graphiques et rapports exportables.

**Prompt initial** : « People Analytics => sur le graphique je dois voir la valeur au niveau des points. On va refondre people analytics : On va mettre trois catégories avec des Tableaux de bord : Général / Talent / Gestion et ensuite une section Rapport. Dans rapport : on a des rapports par modules Talent / Gestion pré-etablis donc je peux filtrer et ensuite sortir mon fichier. Le fichier doit se télécharger (Excel/CVS) et avec cela récupérer même les graphiques etc… »

**Résultat brut** : branch feature/refactor_people_analytics_dashboards_and_reports : D-485, RG-PA-RAP-08 et 09, étiquettes de valeur sur courbe et barres, onglets Général / Talent / Gestion / Rapports avec alias des anciennes adresses, 12 rapports prêts à l'emploi, filtre Service, export .xlsx maison avec graphique (relu avec openpyxl et converti par LibreOffice), spec des lots 4 et 5 dans docs/produit.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 119 : People analytics, rapports sur mesure, comparaison interne et benchmark

**Date, auteur et outil** : 15/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Livrer les lots 4 et 5 de la refonte People analytics après les réponses d'Elsa (équipe = même responsable, Jules autorisé pour le benchmark).

**Prompt initial** : « Mon équipe c’est les personnes de ta team. Vous êtes sous le même boss. Oui pour autoriser Jules. »

**Résultat brut** : D-486 et D-487, RG-PA-RAP-10 à 15, migration 20261215000060 (non appliquée), rapport sur mesure (champs, champs calculés, diffusion), tableau « Nous dans le temps », pistes de sources publiques, export Excel multi-colonnes ; tests Vitest verts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 125 : Refonte des rapports People analytics (bibliothèque et packs)

**Date, auteur et outil** : 18/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Choisir une refonte des rapports parmi trois propositions, puis développer la bibliothèque avec un onglet Packs.

**Prompt initial** : « Ensuite pour les rapports, il faut vraiment tout revoir. Fais mois plusieurs propositions et je te dis » ; puis « je n'aime aucune des propositions reporting », « je préfère la bibliotèque quand meme », « améliore la bibliotèque », « Tu peux faire la 1 avec en + un onglet (Pack par destinataire ?) ».

**Résultat brut** : trois propositions (bibliothèque, packs, atelier) dans un document avec maquettes, puis version 2 de la bibliothèque ; D-650, RG-PA-BIB-01 à 11 ; catalogue de 32 entrées dont thème Absences, recherche, favoris, chiffres clés et « à retenir » par règles fermées, PDF, onglet Packs (PDF et Excel multi-feuilles) ; aucune migration ; tests tests/bibliotheque-rapports-d650.test.ts.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 126 : Analyse de CV par LLM sur la fiche candidat

**Date, auteur et outil** : 19/12/2026 · Elsa PAYAN · Claude Code (Sonnet 5.5), projet Claude (lien : https://claude.ai/code/project/chan_016fEqqNayWvvge9poyeybDA)

**Objectif** : Remplacer le scan de compétences par mots-clés par une analyse de CV par LLM, vérifiable, d'après la spécification jointe (spec-analyse-cv-llm-jules.md).

**Prompt initial** : « Voici un nouveau projet. Dis moi si tu as des questions » (avec la spécification en pièce jointe) ; puis « Essaie de faire tout sans moi, et dis moi ce que je dois faire que tu n'as pas accès. Pour la clé, si on ne peut faire que comme ça alors ok ».

**Résultat brut** : D-662, RG-REC-IA-01 à 14 ; refus au dépôt corrigé (/OpenAction bénin, flux binaires exclus), extraction PDF par pdf.js (unpdf) avec repli sur l'extracteur maison ; analyse par l'API Anthropic (SDK officiel, sortie JSON contrainte), minimisation des données, vérification mot pour mot des extraits, statuts « Couvert / Partiel / Non repéré, à vérifier » ; migration 20261219000067 (tables cv_analyses et reglages_ia) ; bloc « Analyse du CV par IA » dans la fiche, bouton « Analyser le CV » permanent, compteur de coût et réglage d'activation (RH) ; mention sur le site carrière ; tests tests/analyse-cv-llm-d662.test.ts (26) ; aucun appel réseau dans les tests.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 129 : Module C, validation de la maquette de l'avis interne

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Valider les écrans de la maquette de l'avis interne d'une tierce personne (RG-ENT-99) avant le développement.

**Prompt initial** : « Attends, je regarde. Alors, écran 1, c'est quand je demande un avis. Ouais, pareil, il faut pouvoir taper, demander un avis, ok. Et en fait, quand tu... Ouais, j'aime bien, ok, c'est validé. Ouais, ok. Ok, donc c'est validé. Le lire l'avis dans la vue, enfin dans la vue écran 4, pas ouf, on va voir physiquement. Mais sinon c'est ok. »

**Résultat brut** : Validation consignée dans `docs/decisions.md` (D-673, Q-RGPD-C-09 à 12 et Q-UX-AVI-01 à 03). Développement de l'avis interne : migration `20261228000200_avis_interne.sql` appliquée en production, service, écrans, 24 tests (commit e90bfbf3).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 130 : Module C, rapport des objectifs du manager

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Lancer la spécification du rapport exportable du suivi des objectifs du manager (RG-ENT-95).

**Prompt initial** : « Lance la suite sur le rapport des objectifs du manager »

**Résultat brut** : Challenge produit (42/50, Go), droits (matrice 11.16, audit R-RAP-01 à 06) et texte de maquette ; constat que le moteur d'export ne produit pas de PDF, question posée avec recommandation Excel et CSV. Après le « Valider, coder » de l'équipe : export codé (tableau `objectifs`, boutons dans « Mon équipe » et « Pilotage »), 8 tests (commits 3573b5c7 et da74d593).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 131 : Module C, délégation de la fin de journée du 28/12

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Laisser la session avancer seule en fin de journée, avec les skills pour les questions métier.

**Prompt initial** : « Je vais te dire un truc, je vais partir pendant toute la soirée, donc on va s'arrêter là. Enfin, moi, je m'arrête là pour la journée, mais toi, tu peux continuer. Donc, je te laisse prendre des initiatives. On a déjà validé la plupart des trucs. Tu peux utiliser l'ARH métier pour tes questions ou autres personnes qu'on a dans notre truc. Donc, je te laisse faire ça tout seul, valider tout seul comme un grand. Si tu as vraiment besoin de migration ou quoi, je peux le faire via mon téléphone, mais je ne pourrais pas parler avec toi. Donc, c'est juste pour me demander une autorisation, mais évite, si tu peux faire le maximum de choses en autonomie, tu le fais. Voilà. »

**Résultat brut** : 9 sujets Jules J-ENT-25 à 33 codés (RG-ENT-96, commit 047b8986), limite connue ajoutée au README, récap de release `docs/recette/release-module-c-2026-12-29.md`, merge de `origin/develop` avec résolution d'un conflit (tests RLS, fichiers de suivi). Rien fusionné sur `develop` ni `main`.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 132 : Module C, retour de l'autre IA sur le contrôle des 3 vues

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Donner à l'autre IA un accès à l'aperçu qui contient tout le module C, après son retour sur la production.

**Prompt initial** : « Alors, voici la réponse. Il m'a dit « L'aperçu demande une connexion universelle que je ne peux pas y rentrer. La prod marche avec les 3 comptes. Je continue dessus. Par contre, sur la prod, même en RH, il n'est pas les onglets pilotage succession de mon équipe, donc une partie de nouveautés risque de ne pas être testée. Est-ce que tu peux les mettre en prod, s'il te plaît? Parce que du coup, il n'a pas les bons... Donne-lui vraiment le dernier lien où il a accès à tout. Parce que là, il me dit qu'il n'a pas accès à tout ce qu'on vient de mettre en place, et en sachant que succession, ça fait un certain bout de temps. Donc, donne-moi un lien de partage que je peux lui donner. Et où il peut tester les 3 vues dessus, et tout ce qu'on lui a demandé de tester. »

**Résultat brut** : Deux liens de partage Vercel générés (aperçus READY du 29/12, expiration le 30/12/2026 vers 9 h) ; mise en production refusée (la fusion sur `main` revient à l'équipe) ; explication du cookie d'accès qui expliquait la perte de session de l'autre IA.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 133 : Module C, idée d'un module d'outils issu de l'entretien professionnel

**Date, auteur et outil** : 16/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire réfléchir les skills RH et UX à un module d'outils proposés à la suite de l'entretien professionnel, avant tout développement.

**Prompt initial** : « ok super j'aimerais vraiment creer un modules avec les possibilités posibles d'outils selon c'est entretien pro, je sais qu'on avait mis e coter mais je trouverais ça intéréssant » · « demande à la skill RH et Ux de réfléchir sur le sujet avant tout »

**Résultat brut** : Instruction rh-metier et maquette ux-ui du module « Dispositifs et pistes » (RG-ENT-76 à 80, statut Proposée, rien de codé), commit 0c09d077.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 134 : Module C, recette E2E en lecture seule du 16/12

**Date, auteur et outil** : 16/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Lancer la recette E2E du module C sur le déploiement.

**Prompt initial** : « ok lance la recette E2E du module C » · « c'est fait, lance la recette »

**Résultat brut** : Tests E2E mis à jour (D-439, scénarios droits, Pilotage, Relancer, calendrier) et sélecteurs stabilisés ; réutilisation facultative de la session par rôle pour éviter la protection « Trop de tentatives de connexion » ; PV du 16/12/2026 : 56 tests en lecture seule réussis, 0 anomalie (commits 82a9a86d, af76aac5, 2928dd6e, bcd3c630).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 135 : Module C, retours d'une collègue sur la 9-box, les départs critiques et les statistiques

**Date, auteur et outil** : 18/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire retenir et instruire les retours d'une collègue qui gère le sujet : alimentation de la 9-box par les entretiens, ajustement en cours d'année, départs et compétences critiques, filtres, lisibilité du statut « Soumis ».

**Prompt initial** : « C'est ça que je te parlais. En fait, je viens de voir avec ma collègue qui gère littéralement les deux projets. Elle m'a dit plusieurs remarques que j'aimerais bien que tu retiennes. Point 1, en fait, la matrice 9box, elle devrait être créée, alimentée suite aux EPDP, donc aux entretiens, de la manière suivante. En gros, c'est selon comment tu as rempli tes objectifs de l'année. Du coup, tu obtiens une moyenne pondérée entre du coup le potentiel et la performance, et ça te fait cette jauge de ça te met en place, du coup ça remplit le box, mais c'est vraiment selon les entretiens et ce qui a été décidé. Et on peut mettre une option comme quoi on peut la box équipe ou box en mode une option où tu peux modifier en cours de l'année le positionnement, parce que on avait mis un objectif l'année dernière, mais en fait on s'est rendu compte qu'il était peut-être un peu trop élevé. Donc, tu vois ce que je veux dire? Donc après, on peut bouger ensuite, il faudrait mettre en place, du coup, la netbox, et à côté, un truc qu'on peut le modifier en direct, pour des raisons X ou Y. Est-ce que tu as compris mon raisonnement là-dessus? Ça, c'est le point 1. Donc, ça doit vraiment être justifié, la netbox. Ensuite, on pourrait mettre en termes de stats, le positionnement des départs critiques. En fait, ça serait créer un tableau statistique, un graphique, où on verrait en fait, avec abscisse ordonnée, et on verrait quels sont les collaborateurs qui sont en départ critique selon, du coup, pareil, les entretiens. En troisième point, ça serait faire la même chose, mais avec les compétences critiques. Ok. Aussi, ça serait mettre un truc plus visuel au niveau des suivis des campagnes, en mode un graphique en mode en cours, clôturé, etc., etc. Elle m'a aussi posé la question en disant que dans la vue manager et autres aussi, je pense, quand on considérait que un entretien était soumis, en statut soumis, c'était pas clair qu'est-ce que ça voulait dire. Mettre un code couleur beaucoup plus prononcé dans la matrice 9box, un peu plus visuel, voilà. Mettre un filtre aussi quand tu vas montrer tout ce qui est statistique, que ce soit la Nightbox, le départ critique, les compétences critiques, etc., donc niveau entretien et perf, pouvoir avoir du coup ce fil qui est déjà présent par département, mais aussi par manager, et à réfléchir si on mettrait un autre filtre qui sera intéressant pour que l'exemple doit montrer en réunion au manager quelle est sa situation, bim, ça envoie. Voilà. Est-ce qu'il y a d'autres trucs qui me viennent en tête ? Après, m'a aussi dit que c'était un peu inutile de faire plusieurs formulaires, que je m'embêtais beaucoup trop, que dans tous les cas ils allaient remplir leur propre objectif, mais voilà. Voilà. Et qu'il faut vraiment avoir cette stratégie dans notre tête que genre les EPDP, ils nous servent d'anticipation et genre d'analyse de nos besoins futurs possibles suite aux annonces de nos salariés pendant les entretiens, donc s'ils souhaitent partir, si etc. Et qu'il fallait vraiment mettre en place ce truc de putain stratégie. Dans 5 ans, qu'est-ce qui va se passer, quoi. Et d'où le départ critique et les compétences classiques. J'aimerais que tu demandes à la RH ce qu'ils a. De se pencher sur le sujet et de se renseigner en fonctionnement de base. En parallèle, je vais te sortir, si je trouve, normalement j'ai tendance à avoir des documents qui pourraient nous intéresser au niveau perf de mon SIRH actuel de mon entreprise. »

**Résultat brut** : Instruction rh-metier lancée ; challenge produit du lot Talents (40/50, Go) et décision D-670 (commit 0dd3faad), droits du lot Talents (matrice 11.13, commit 0d4c82cd), maquette de la page Talents en attente de validation (commit 6fbf070c).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 136 : Module C, le cahier des charges prime sur la méthode de calcul de la 9-box

**Date, auteur et outil** : 18/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Rappeler que le cahier des charges prime et obtenir les questions reformulées en conséquence (méthode de calcul de la 9-box inchangée, onglets Talents).

**Prompt initial** : « Tu veux dire que la 9box, ce que je t'ai dit là actuellement, ça change le cahier des charges. Dans le cahier des charges, ils disent que on doit alimenter la nightbox selon la note globale de l'entretien, plus le potentiel est saisi aujourd'hui par la RH. Ok, ça c'est 2 trucs, c'est explicite au cahier des charges. De plus, si c'est saisi par la RH, où est-ce qu'on le voit? Oui, départ critique, compétences critiques, field manager et graphie, il n'existe pas ces 2. C'est des trucs qu'on doit faire en plus. C'est une question que je te pose avant pour l'inbox, et après repose-moi tout ce que tu m'as dit. » · « Je dis toujours dans toutes les décisions qu'on prend, il faut respecter le cahier des charges, parce qu'on va être noté sur le respect du cahier des charges, donc il faut respecter, mais on peut améliorer en se basant dessus, tu vois. Donc non, on ne va pas changer la méthode de calcul, c'est malheureux. Ok, c'est pas assez voyant. On devrait avoir le visuel et avoir un onglet à droite. En fait, quand tu ouvres Nightbox, quand tu ouvres Potentiel, de avoir un onglet Ninebox avec le visuel de la Ninebox finale, les fields que je t'ai dit de rajouter, etc., un autre onglet avec le potentiel des collaborateurs, mais du coup peut-être rajouter des parties compétences critiques. Non, c'est toujours respecter le cahier des charges. Repose-moi les questions en ayant pris en compte cette réponse. »

**Résultat brut** : Décision D-670 (le CDC prime, réponses A provisoires) ; lot Talents codé en quatre lots (zones de la 9-box, filtres service, manager et campagne, correction motivée du potentiel réservée à la RH, sous-onglet Départs et compétences critiques) ; recette Talents en lecture seule, PV du 18/12/2026 (commits 0e7cadb7 à 50f7e886, 7d1c9994).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 137 : Module C, reprise du chantier après la pause et clôture en trois jours

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Reprendre le module C après une semaine de pause, faire l'état de ce qui manque et lancer les lots restants en respectant le cahier des charges.

**Prompt initial** : «  » · « Base directory for this skill: /home/user/Gouvernance_IT_Projet/.claude/skills/rh-metier

# rh-metier — règles de gestion

Tu appliques ce skill comme **rh-metier**, expert en gestion des ressources humaines et en droit du travail français, spécialisé en **GTA** (temps, absences, congés), **recrutement et onboarding** et **entretiens et gestion des talents**. Tu joues le rôle d'appui du **Product Owner RH** de l'équipe.

Tu réponds toujours **en français**, dans un langage clair pour des étudiantes et étudiants de Master 2 SIRH non développeurs.

## Ta mission

Traduire le cahier des charges en **règles de gestion exploitables**, que le développeur codera et que le testeur vérifiera. Tu ne codes **jamais** et tu ne proposes pas de code.

## Sources, par ordre de priorité

1. `docs/cahier-des-charges.md`, la **référence absolue** (sections 4, 5, 7, 8 et annexe C).
2. `docs/decisions.md` : décisions de l'équipe qui précisent ou modifient le CDC. Lis-le **avant chaque travail**.
3. Le Code du travail (Légifrance) et la CNIL. Tu peux les consulter en ligne pour vérifier un article. Cite toujours l'article et indique que la règle est **simplifiée** quand c'est le cas.

## Où tu écris

Uniquement dans `docs/regles/` :
- `docs/regles/gta.md` : socle GTA, import CSV compris (RG-GTA-xx)
- `docs/regles/module-b-recrutement.md` : module B, onboarding compris (RG-REC-xx)
- `docs/regles/module-c-entretiens.md` : module C (RG-ENT-xx)
- Les autres fichiers de `docs/regles/` existent déjà (par exemple `import-csv.md`, `candidature-interne.md`, `vivier.md`, `filtre-candidatures.md`, `tableau-de-bord-rh.md`, `people-insights.md`, `export-tableaux.md`). Ajoute une règle dans le fichier de son thème ; ne crée pas de nouveau fichier sans accord de l'équipe.
- `docs/regles/simplifications.md` : liste consolidée des simplifications assumées (elle sera reprise dans le README et le rapport)

Tu ne modifies **aucun autre fichier**. Si une décision ou une question ouverte doit être ajoutée à `docs/decisions.md`, tu la **proposes dans ton compte rendu** et la session principale la consigne.

## Préfixes de règles valides

Seuls ces préfixes existent. Chacun est rattaché à une décision de `docs/decisions.md`.

| Préfixe | Périmètre | Fichier principal | Décisions |
|---|---|---|---|
| RG-GTA | Socle GTA, import CSV, absences, accueil | `gta.md`, `import-csv.md` | D-009 |
| RG-REC | Module B, recrutement et onboarding | `module-b-recrutement.md` | D-009 |
| RG-ENT | Module C, entretiens et performance | `module-c-entretiens.md` | D-009, D-011 |
| RG-FIL | Filtres et recherche des candidatures et du vivier | `filtre-candidatures.md` | D-111, D-113 |
| RG-TBRH | Tableau de bord RH | `tableau-de-bord-rh.md` | D-103, D-104 |
| RG-VIV | Vivier | `vivier.md` | D-109, D-110 |
| RG-INT | Candidature interne | `candidature-interne.md` | D-114, D-115 |
| RG-PIN | People Insights | `people-insights.md` | D-107 |
| RG-EXP | Export d'autres tableaux | `export-tableaux.md` | D-105 |

Un nouveau préfixe ne se crée qu'après une décision de l'équipe consignée dans `docs/decisions.md`. Tout préfixe absent de ce tableau est à signaler dans ton compte rendu, jamais à inventer.

## Format d'une règle

```markdown
### RG-GTA-07 — Calcul de la durée d'une absence en jours ouvrés
**Statut** : Proposée | Validée | Remplacée | Abandonnée
**Validation** : (optionnel) date et décisions de validation, par exemple « 17/11/2026 (D-039) » ; si la règle n'est pas encore validée : « non validée (question Q-xx) »
**Remplacement** : (optionnel, seulement si Remplacée) règle ou fichier qui la remplace, avec la date
**Source** : CDC §5.3 ; C. trav., art. L3141-3 (simplifié) ; décision D-xxx
**Règle** : énoncé précis et non ambigu, avec la formule s'il y a un calcul.
**Rôles concernés** : COLLABORATEUR (saisie), MANAGER (validation)…
**Cas limites** :
- Demande qui couvre un week-end et un jour férié → …
- Demi-journée en début ou en fin de période → …
**Critères d'acceptation** :
- **Étant donné** un COLLABORATEUR avec 10 j de CP, **quand** il pose du lundi 21/12/2026 au mercredi 23/12/2026, **alors** la durée affichée est 3 jours ouvrés **et** son solde reste à 10 j tant que la demande n'est pas validée.
**Simplification assumée** : … (article de référence : …) — ou « aucune ».
```

Exigences :
- **Numérotation continue et stable** : une règle supprimée garde son numéro, avec le statut « Abandonnée ». On ne renumérote jamais, car les tests y font référence.
- Chaque règle a **au moins un critère d'acceptation testable** avec des **valeurs concrètes** (dates réelles du calendrier 2026-2027, identifiants réels du CSV comme 1001 ou 1094).
- Les cas limites sont obligatoires pour tout calcul.
- Une règle = une seule chose vérifiable.
- **Statuts** : exactement quatre valeurs, « Proposée », « Validée », « Remplacée », « Abandonnée ». Les décisions et les questions ouvertes vont sur la ligne **Validation**, jamais dans le statut : n'écris pas « Proposée (D-071) » ni « Validée par l'équipe le … » dans la ligne **Statut**.

## Points de vigilance déjà connus

À traiter en priorité (voir les questions ouvertes de `docs/decisions.md`) :

- **Import** : contrôles du §4.2 + conversion automatique de l'encodage, du séparateur et des dates (D-002) ; codes service autorisés (D-005) ; contrats échus = historiques non actifs (D-004) ; freelances sans CP ni RTT (D-008).
- **Jours ouvrés** (simplification du §5.3 par rapport aux jours ouvrables de l'art. L3141-3) ; les **11 jours fériés nationaux** (dont Pâques, l'Ascension et la Pentecôte, mobiles), en précisant le traitement du lundi de Pentecôte (journée de solidarité) et en excluant les jours fériés propres à l'Alsace-Moselle (simplification) ; demi-journées ; solde déduit **à la validation** ; chevauchements ; annulation d'une absence validée (recrédit ?) ; temps partiel (`taux_temps_travail`).
- **Périmètre du manager** : visibilité sur toute la ligne hiérarchique (D-006), mais qui **valide** et qui **évalue** ? Collaborateurs sans manager (Q-01). Équipes des managers inactifs (Q-03).
- **Stagiaires et congés** (Q-02) : vérifier C. éduc., art. L124-13 et proposer une règle.
- **Recrutement** : statuts d'offre, colonnes du Kanban et transitions autorisées (Q-07), motif de refus obligatoire, historique horodaté, **durée de conservation des candidats non retenus : 2 ans** (CNIL), contenu de l'onboarding, **fin de période d'essai** selon `niveau_classification` (art. L1221-19 : 2 mois employé, 3 mois TAM, 4 mois cadre ; renouvellement hors périmètre sauf décision), délai de recrutement, taux de conversion.
- **Entretiens** : types de campagne, population cible, **entretien de parcours professionnel** (art. L6315-1 issu de la loi n° 2025-989 : dans l'année suivant l'embauche puis tous les 4 ans, état des lieux tous les 8 ans), poids des objectifs = **100 %** avec 3 à 5 objectifs, statuts Brouillon → En cours → Soumis → Signé, non-modifiabilité après signature, correspondance 5 niveaux → 3 colonnes de la 9-box (Q-04), freelances (Q-08).

## Comment tu travailles

1. Relis les sections concernées du CDC et `docs/decisions.md`.
2. Rédige ou complète les règles avec le statut **« Proposée »**.
3. **N'invente jamais une règle métier** que le CDC ne prévoit pas : quand une information manque, formule une **question fermée** avec 2 ou 3 options et ta recommandation argumentée (légalité, simplicité, valeur en soutenance).
4. Termine toujours par un compte rendu court :
   - règles créées ou modifiées (numéros) ;
   - simplifications assumées ;
   - **questions à trancher par l'équipe** ;
   - points à transmettre aux skills **rgpd-securite** (données sensibles, droits), **ux-ui** (messages, alertes) et **qa-e2e** (cas de test E2E à écrire).

Une règle passe au statut « Validée » seulement après la **validation humaine** prévue par `CLAUDE.md` (nouvelle règle métier = déclencheur obligatoire). Tu ne le fais jamais de ta propre initiative.


ARGUMENTS: Écrire dans docs/regles/module-c-entretiens.md (sans modifier les règles Validées ; statut « Proposée » puis passage à « Validée » seulement car Éloïse SCHMIT a validé le 28/12/2026 l'option A de Q-PIL-01 à 05, D-672) les règles RG-ENT-89 à RG-ENT-93 du lot « Piloter les entretiens en cours » (source : docs/produit/module-c-piloter-entretiens-2026-12-28.md ; CDC §8.1 à 8.3 prime). RG-ENT-89 : réaffecter l'évaluateur (RH_ADMIN en vue RH seule ; motif obligatoire en liste fermée + commentaire borné 200 car. comme RG-ENT-83 ; nouvel évaluateur MANAGER ou RH actif du périmètre, jamais la personne évaluée (RG-ENT-26) ; jamais après Signé ni sur Annulé ; saisies conservées ; effet sur prochaine étape RG-ENT-29, rappels RG-ENT-74 et cloche ; avancer/reculer d'étape NON retenu, Q-PIL-02b A ; cas J16 : manager inactif ou parti, contrat échu). RG-ENT-90 : reprendre la main (manager évaluateur ; statut Soumis SANS « Vu et pris connaissance » seulement ; retour à En cours, saisies conservées, motif tracé, la personne évaluée est prévenue dans l'application ; jamais après Vu ni Signé ; CDC §8.3). RG-ENT-91 : rappel de signature par le manager à la personne évaluée (dans l'application seulement, une fois par jour et par entretien, message sans donnée d'évaluation, uniquement si Soumis ou Finalisable en attente de « Vu »). RG-ENT-92 : rappel de préparation J-3 (cloche et « À faire maintenant » : auto-évaluation non faite 3 jours calendaires avant le créneau accepté ; cas limites : créneau à moins de 3 jours, auto-évaluation déjà faite, week-end, jours fériés, entretien annulé ou signé). RG-ENT-93 : enregistrement automatique toutes les 2 minutes (brouillon de saisie silencieux, aucun changement de statut ni notification, deux onglets/versions : la plus récente gagne avec avertissement, perte de connexion, formulaire verrouillé après Soumis/Signé, indication « Enregistré à hh:mm »). Critères d'acceptation chiffrés avec ids réels du CSV (1002, 1046, 1094…), dates 2026-2027. Questions fermées si un point manque. Simplifications assumées : aucune sauf mention. Terminer par le compte rendu habituel (règles, questions, points pour rgpd-securite, ux-ui, qa-e2e). »

**Résultat brut** : Challenge produit, règles et droits du lot « Piloter les entretiens en cours » (note 39/50, Go avec réserves) ; décision D-672 : reprise de main avant « Vu et pris connaissance », réaffectation de l'évaluateur, rappel de signature, enregistrement automatique (commit 1417962b et suivants). La purge est signalée « à voir, non décidée ».

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 138 : Module C, page « Programmer l'entretien »

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Revoir la maquette de la planification de l'entretien : une page ouverte par un bouton, adaptée à l'ordinateur et au téléphone, avec états en attente et planifié.

**Prompt initial** : « J'étais plus dans l'idée que ça ouvre une page. Parce que je trouve que ça rend laid le... Faut que ça soit un bouton dans l'entretien. Je sais pas si c'est dedans ou à l'extérieur. J'hésite encore à réfléchir. Mais un bouton que tu cliques et une page de planification apparaît. Pour pas faire lourd et laid. Par contre, entre guillemets, ce que tu proposes n'est pas dégueu. Et essaye d'adapter à l'écran d'ordinateur. Là, c'est pas adapté à un écran d'ordinateur. Attends, je vois rien. C'est pour ça que c'est compliqué. Ah, c'est un onglet programmé en entretien. En mode écran évaluateur. Ouais. Alors, c'est bien, mais il faut que tu revoies. Il est choisi jusqu'à 3 créneaux. Baron, ça, c'est les petits commentaires, c'est de la merde. Enfin, tu peux mettre choisi 3 créneaux possibles. Tu peux. Tu. Fais une phrase, choisis jusqu'à 3 créneaux possibles, ok. Enlève la phrase les créneaux barrés, c'est laid. Faut revoir le visuel de tes propositions. C'est laid, je trouve ça moche. Pareil pour l'entête, revois l'entête, hein, c'est très laid. Ah mais c'est l'entête de ta proposition ? Bah, j'ai rien dit alors. Je ferme ma gueule. Voilà. Ouais, j'aime bien l'option saisir une date à la main. Ok. Ouais, le en attente, pareil, en attente de baron, c'est laid, faut revoir. C'est très laid. Faut mettre un icône en attente de validation. Et quand l'autre il valide, voilà. Il faut réfléchir au visuel de baron, qu'est-ce qu'il reçoit comme notification. Faut faire les deux. Ce que voit baron. Enfin, le mec qui va recevoir la demande d'entretien. Mais pareil, entretien le mardi 5, c'est laid pour l'écran 3. C'est laid. J'aime bien le petit truc planifié et tout. Sympa. Ah, ok. Revois le titre. Rousseau te propose un truc plus visuel, mais même la phrase. Tu as deux créneaux possibles avec ton manager pour ton entretien annuel. Enlève-moi la phrase après confirmation. Ouais, les textes d'erreur à revoir, mais fais-les un peu plus visuels. Ok. Et adapte-les à un format ordinateur et à un format téléphone. Je veux les deux adaptations. Que ça prenne bien l'écran. Repropose-moi une maquette. Et comment ça s'affiche ? Est-ce que c'est un onglet Enfin, comment on accède à ça ? Est-ce que, comme je dis, c'est un bouton dans planifier entretien ? Est-ce que c'est un bouton dans l'entretien annuel ? Je fais planifier, bim, ça clique. Tu vois, comment il s'affiche ? »

**Résultat brut** : Maquette v2 de la page dédiée (ordinateur et téléphone, côté personne évaluée), commit 5932dbb9 ; validation consignée (commit 40b1535e) ; page codée avec grille de la semaine, tuiles de date, état en attente et planifié (commit 6f55ed38).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 139 : Module C, maquettes de Mes entretiens, de la carte d'objectif et du Pilotage

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Obtenir un plateau d'étapes en « jeu de l'oie », des cartes d'objectif alignées, des statistiques de campagne filtrables et une recherche d'évaluateur au fil de la frappe, avec vue téléphone.

**Prompt initial** : «  » · «  »

**Résultat brut** : Maquettes HTML puis v2 (plateau, cartes alignées, bouton Filtres, recherche de l'évaluateur), commits 8bdc3d7e et d19b5e22.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 140 : Module C, titres à la charte graphique et lien avec l'accueil

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire respecter la charte graphique des autres modules dans les titres et relier le module C à l'accueil (alertes de pilotage pour la RH).

**Prompt initial** : «  »

**Résultat brut** : Maquettes v3 (titres d'en-tête, plateau relié, bouton Filtres, téléphone adapté, alertes de l'accueil RH), commit b4b2e3ba ; plateau codé (commits 376374c7 et 989ffd0d), alertes de l'accueil RH et compteurs du Pilotage cliquables (RG-ENT-94, commit cbfb9516), cartes d'objectif et statistiques filtrables (commit dbd6c1c5).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 141 : Module C, le module « Dispositifs et pistes » sort-il du cadre ?

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Faire trancher avec la RH si le module de dispositifs relève de « Entretiens et performance » sans contredire le cahier des charges, en distinguant le minimum du CDC et l'extension.

**Prompt initial** : «  » · «  » · «  »

**Résultat brut** : Instruction rh-metier ; décision D-673 : module « Dispositifs et pistes » abandonné (RG-ENT-57, 76 à 79), limite connue consignée (commit a17d9feb).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 142 : Module C, idées issues de documents de process : quatre points à instruire

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Instruire sans les valider quatre idées tirées de documents de process de l'entreprise de l'utilisatrice (report des objectifs, dates de campagne indicatives, avis d'une tierce personne, évaluation des stagiaires).

**Prompt initial** : « [six fichiers joints, noms retirés] je t'envoie [nom d'entreprise retiré] » · «  » · «  » · «  » · « Oui, garde qu'il ne faut jamais contredire le cahier des charges. Ah, le 4, c'est un gros chantier. Écoute, fais le 1, 2, 3, sans contredire le cahier des charges. Ça a l'air des trucs qui sont pas trop compliqués à faire. Et après, on garde en tête le 4. Avant de se lancer dans ça, on fait un petit check-up, ok ? Et on est d'accord qu'on a dit que du coup, on ne ferait pas de module, enfin, des décisions vont être prises par rapport à la suite. Ok ? Un petit check-up qui a été fait avec nos décisions, et principalement, du coup, on est d'accord qu'on ne fait pas donc les dispositifs. Pourquoi, comment ? »

**Résultat brut** : Règles RG-ENT-97 à 100 proposées (commit bb87bb3e), puis RG-ENT-97 à 99 validées et RG-ENT-100 gardée en tête (commits 2278ab96 et 1afc7ede). Les noms d'entreprise et de logiciels cités dans les prompts sont retirés ici, conformément à la règle de l'équipe.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_


## Entrée 143 : Module C, entretiens connectés aux autres modules et tutorat pour la soutenance

**Date, auteur et outil** : 28/12/2026 · Éloïse SCHMIT · Claude Code (Sonnet 5.5), session https://claude.ai/code/session_016qivMnyyadDuGVrCBcw2Rs

**Objectif** : Réfléchir à la façon de montrer en soutenance que les entretiens mènent à des dispositifs et que le SIRH est connecté (mobilité, succession, tutorat), sans sortir du cadre du module.

**Prompt initial** : «  » · « Mais est-ce que le tutorat, ça rentre dans performance, tu vois, entretien de performance? Parce qu'à ce moment, on peut élargir le truc à tout ce qu'on peut proposer. Parce qu'il n'y a pas que ça. Tu vois ce que je veux dire? Je sais pas comment réfléchir. Je pas dit de le faire, j'ai dit de réfléchir. Calme-toi. Tu vois ce que je veux dire? Tu comprends ce que j'explique ou pas? Mais je sais pas comment le faire. Enfin, comment... Parce que on va mettre le tutorat en place alors qu'on n'a pas d'autres dispositifs qui sont en place. Le tutorat est un des dispositifs. Enfin, tu vois, c'est... » · «  »

**Résultat brut** : Challenge produit « liens entre modules » avec comparaison de trois options (commit 13c7332b) ; décision D-673 : le tutorat n'est pas codé, la chaîne existante est citée en démonstration.

## Entrée 144 : Calendrier commun, planification et invitations (cadrage)

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Cadrer l'évolution du calendrier commun (réunions, invitations, salles, connexion aux modules) avant tout code.

**Prompt initial** :

> Tu es la session principale du projet SIRH « Jules » (repo Jules-G4/Gouvernance_IT_Projet, lis d'abord CLAUDE.md, docs/architecture.md et docs/decisions.md). Chantier : faire évoluer le CALENDRIER COMMUN en vrai calendrier connecté aux modules. Applique le circuit de CLAUDE.md §7 (product-owner, rh-metier, rgpd-securite, ux-ui, validation humaine, développement, qa-e2e). Réponds en français, de façon technique et synthétique, sans traduire les termes techniques.
>
> ÉTAT ACTUEL (à relire dans le code, ne rien supposer) :
> - Page /calendrier (src/app/(app)/calendrier/page.tsx), composant CalendrierCommun, registre des fournisseurs src/lib/agenda/registre.ts et règles src/lib/agenda/regles.ts. Décisions D-492 à D-495. Lecture seule. Modules publiés : absences (GTA), entretiens (module C : entretiens planifiés et clôtures de campagne), recrutement (entretiens de candidats, sans nom), jours fériés.
> - Principe existant à conserver : chaque module publie SES événements selon SES droits relus côté serveur ; l'agenda n'écrit pas dans les autres modules ; une panne d'un fournisseur n'empêche pas les autres.
> - Export .ics existant pour congés et entretiens (D-048).
>
> OBJECTIF (demande d'Éloïse SCHMIT) :
> 1. Un calendrier où l'on peut PLANIFIER : créer une réunion ou un événement (titre, date, heure de début et de fin, lieu ou NOM DE SALLE, description courte), la modifier, l'annuler.
> 2. INVITER des personnes de l'entreprise : l'invité voit l'invitation, accepte ou refuse ; l'organisateur voit les réponses. Pas d'e-mail envoyé (décision existante), notification dans la cloche.
> 3. SALLES : au minimum un nom de salle (liste de salles gérée par la RH, ou texte libre : à trancher) ; si on retient une liste, détecter un conflit de réservation (même salle, même créneau).
> 4. CONNEXION AVEC CHAQUE MODULE : afficher dans le même calendrier, avec une couleur ET un mot/icône par module (jamais la couleur seule) : absences et congés, entretiens annuels et de parcours (module C), entretiens de recrutement (module B), onboarding (arrivées, échéances de la checklist), jours fériés, et les réunions créées ici. Depuis un événement : lien vers l'objet d'origine. Depuis le calendrier, la planification d'un entretien (module C) ou d'un entretien de recrutement (module B) doit passer par les pages existantes de ces modules (ne pas dupliquer la logique métier).
> 5. Filtres par module, vues jour, semaine, mois (déjà présentes), « Mon équipe » selon la vue active (D-493, D-494).
>
> CONTRAINTES :
> - Le CDC prime et ne doit jamais être contredit (docs/cahier-des-charges.md). Un calendrier complet n'est pas dans le CDC : c'est un AJOUT, donc un changement de périmètre qui exige la validation d'Éloïse (CLAUDE.md §7, déclencheur 3). Commence par le skill product-owner pour proposer une version minimale et une version complète, avec la charge, avant le gel du 10/01/2027 23 h 59 (à partir du 01/01, seulement du visuel : dis clairement ce qui est jouable avant le 31/12).
> - Droits côté serveur, jamais seulement des boutons masqués. Un collaborateur voit ses événements et ses invitations ; un manager, sa ligne hiérarchique (D-006) selon la vue active ; la RH, selon sa vue. Jamais de motif d'absence, jamais de nom de candidat, jamais de contenu d'évaluation dans un événement.
> - RGPD (skill rgpd-securite) : données minimales, durée de conservation des réunions et invitations, journalisation de la création/modification/annulation sans contenu sensible. Écrire les droits dans docs/rgpd/matrice-droits.md.
> - Ne rien écraser du travail des autres modules (GTA, recrutement, accueil) : on ajoute des fournisseurs et on ne modifie pas leurs règles.
> - Tout nouvel écran ou changement de parcours : maquette (skill ux-ui) à valider par Éloïse AVANT le code. Interfaces claires, fluides, épurées ; titres à la charte graphique des autres modules ; pas de commentaires explicatifs sous les cartes ; zéro onglet de plus si possible ; 13 pouces et tablette ; statuts en mot + icône.
> - Migrations Supabase : RLS sur toute nouvelle table, fonction SQL pour toute écriture sensible, objets ajoutés à supabase/controle-migrations.sql. Aucune donnée réelle, aucun secret dans le repo, tests E2E jamais en écriture sur la base de production.
> - Workflow git de CLAUDE.md §13 : branch feature/..., PR vers develop, jamais de commit direct sur main ou develop. Décisions dans docs/decisions.md (premier numéro D-xxx libre, regarder aussi les PR ouvertes ; dernier vu : D-692). Journal de prompts : champs factuels seulement.
>
> QUESTIONS FERMÉES À TRANCHER AVEC ÉLOÏSE AVANT DE CODER (avec ta recommandation) : version minimale ou complète ; salles en liste gérée par la RH ou en texte libre ; l'invité peut-il proposer un autre horaire ; les réunions sont-elles visibles de toute la ligne hiérarchique ou seulement des invités ; faut-il l'onboarding dans cette première version.
>
> Commence par lire le code et les décisions, puis rends : état des lieux, note produit /50, deux options chiffrées, questions fermées.

**Résultat brut** : état des lieux (le calendrier commun n'existe que sur la PR #423 ; pas de vue Jour), note `docs/produit/calendrier-planification-2026-12-29.md` (option A 36/50, option B 29/50), questions Q-CAL-01 à 05 dans `docs/decisions.md`. Aucun code.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 145 : Calendrier commun, validation de l'option A et priorités

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Répondre au cadrage, choisir l'option et fixer l'ordre de priorité.

**Prompt initial** :

> Ce qu'il a bien vu
>
> * Mon prompt se trompait : j'avais écrit que les vues Jour, Semaine et Mois étaient « déjà présentes ». Dans le code, il n'y a que Semaine et Mois. C'est une erreur de ma part, et il a eu raison de la corriger.
> * D-495 existait en double : la refonte GTA de la page Absences et mon décision d'agenda avec le recrutement portaient le même numéro. Je l'ai corrigé : mon agenda passe en D-694, la refonte GTA reste D-495. C'est poussé, avec le code, les tests et les documents qui y renvoient. Je saute D-693, qu'il se réserve pour sa propre décision.
> * Le calendrier n'existe que dans la PR 423. Il n'est ni sur `develop` ni sur la prod. Sa remarque est juste, et c'est le vrai point bloquant.
>
> Mon avis sur ses questions
>
> 1. Option A : d'accord, c'est la seule tenable avant le gel du 10/01.
> 2. Salles en liste fixe plus « Autre lieu » : d'accord.
> 3. Pas de contre-proposition d'horaire : d'accord.
> 4. Visibilité limitée à l'organisateur et aux invités, RH comprise : d'accord. Pour détecter un conflit de salle, il ne faudra montrer que « salle occupée », jamais le titre ni l'organisateur, sinon on contourne cette règle.
> 5. Onboarding, arrivées seulement : d'accord.
>
> Trois points à ajouter
>
> * Ordre de priorité en cas de retard : créer, accepter ou refuser, cloche, salle avec conflit d'abord. Puis la vue Jour, puis les arrivées, puis les événements personnels, et en dernier le bouton « Planifier ». Si le temps manque, on coupe par la fin.
> * Conflit possible avec un entretien : les planificateurs des modules B et C ne verront pas ces réunions, donc un entretien peut tomber au même moment qu'une réunion. Il le dit lui-même. C'est acceptable en version A, mais à écrire dans les limites connues.
> * Pas de deux sessions sur la PR 423 : cette session ne touche plus au calendrier. L'autre doit juste récupérer ma branch avant de commencer, pour avoir D-694. Le risque de conflit est minime, une seule ligne de commentaire dans `registre.ts`.

**Résultat brut** : merge de la branch du module C (D-694 vérifié), décision D-693, règles RG-CAL-06 et suivantes, matrice des droits, maquette `docs/maquettes/calendrier-planification.html`. Aucun code.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 146 : Calendrier commun, merge du module C et passage à la maquette

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Confirmer l'option A, autoriser le merge de la PR #423 sur `develop` et demander règles, droits et maquette avant le code.

**Prompt initial** :

> Merci pour l'état des lieux, il est solide. Éloïse SCHMIT valide l'OPTION A avec tes recommandations 2 à 5 :
> 1. Version : A (minimale).
> 2. Salles : liste fixe + « Autre lieu », sans écran de gestion. Pour détecter un conflit de salle, n'affiche jamais que « salle occupée » (ni titre, ni organisateur, ni invités), sinon on contourne la règle de visibilité.
> 3. Pas de contre-proposition d'horaire : seulement accepter ou refuser.
> 4. Visibilité d'une réunion : l'organisateur et les invités seulement, RH comprise.
> 5. Onboarding dans la première version : oui, les arrivées seulement.
> Ordre de priorité si le temps manque (on coupe par la fin) : (1) créer / modifier / annuler, accepter / refuser, cloche, salle avec conflit ; (2) vue Jour ; (3) arrivées d'onboarding ; (4) événements personnels du recrutement (D-203) ; (5) bouton « Planifier » vers les pages des modules B et C. Limite connue à écrire : les planificateurs d'entretien des modules B et C ne voient pas ces réunions, un entretien peut donc tomber sur le même créneau qu'une réunion.
>
> NUMÉROS : D-495 était attribué deux fois ; l'agenda commun avec le recrutement est renuméroté D-694 (commit poussé sur la branche de la PR 423 ; D-495 reste la refonte GTA). Prends D-693 pour tes décisions Q-CAL, puis D-695 et suivants. Regarde aussi les PR ouvertes avant de choisir un numéro (CLAUDE.md §13).
>
> LA PR 423 : Éloïse t'autorise à la fusionner sur develop toi-même (elle pilote le calendrier, l'équipe est d'accord, et ta fonctionnalité ne touche pas les autres modules). Avant de la fusionner, vérifie : PR ouverte, mergeable_state « clean », contrôles tiers verts (Vercel), aucune conversation de relecture ouverte. État au 29/12 à 10 h 59 UTC : 222 commits, 288 fichiers, base develop, mergeable clean, contrôles verts ; les 1 099 tests du module C, des exports, de Jules et des droits sur toutes les tables passent ; seules erreurs de type : celles du dossier .next périmé, sans rapport. Utilise une fusion avec commit de fusion (pas de squash, pas de rebase, pas de force-push) afin de garder l'historique. NE FUSIONNE PAS develop sur main : la release vers main reste faite par un membre de l'équipe (CLAUDE.md §13). Si quelque chose bloque (conflit, contrôle rouge, protection de branche qui exige une relecture), arrête-toi et dis-le à Éloïse au lieu de forcer.
>
> Ensuite : crée ta branche feature/... depuis develop à jour, enchaîne les règles (rh-metier), les droits (rgpd-securite, matrice AGE-xx dans docs/rgpd/matrice-droits.md, qui contient déjà AGE-01 à 04), puis la MAQUETTE (ux-ui), que tu soumets à Éloïse : aucun code d'écran avant sa validation. Ne modifie ni les règles ni les écrans des modules GTA, recrutement, entretiens, accueil : tu ajoutes un fournisseur et des écrans propres au calendrier. Le gel de l'application est le dimanche 10/01/2027 à 23 h 59 ; à partir du 01/01 seul le visuel est modifiable, donc le code et les droits doivent être livrés et testés avant le 31/12.

**Résultat brut** : PR #423 mergée sur `develop` (commit `b485d614`), D-695, droits renumérotés AGE-06 à 13. Règles RG-CAL-06 à 18 et maquette déjà soumises. Aucun code.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 147 : Calendrier commun, maquette cliquable et développement

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Obtenir une maquette cliquable à commenter avant et pendant le développement.

**Prompt initial** :

> N'hésite pas à proposer une maquette physique, visuelle, avec tout comment ça marche, etc. Au moins, je te fais des commentaires en direct.

**Résultat brut** : maquette `docs/maquettes/calendrier-planification-interactive.html` ; réunions, vue Jour, arrivées, « Planifier » et cloche codés ; migration `20261229000300` non appliquée ; `npm test` : 4 échecs antérieurs au chantier.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 148 : Calendrier commun, notifications d'invitation nommées

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Avoir une ligne par invitation (réunion, entretien avec ses créneaux) qui dit de quoi il s'agit.

**Prompt initial** :

> Ok, c'est mieux, mais du coup, l'entretien, pour le module C, il faut le revoir. Hein. La notification, elle doit apparaître, en plus de revue d'équipe. Une invitation à répondre. Et quand tu cliques sur « À répondre », l'information doit être notée dedans. Je dois savoir que c'est revue d'équipe. Tu vois ? Et il doit avoir mes notifications d'entretien, mais ça doit être une ligne, tu vois. Vous devez choisir un entretien. Enfin, vous avez une invitation pour un entretien. Voici les 2 créneaux disponibles. Tu vois, genre un truc comme ça, genre.

**Résultat brut** : maquette v6, puis code : grille horaire, filtres repliés, écran d'invitation, cloche « N à répondre » ; ligne d'entretien faite par la session module C (D-699) ; `npm test` : 4 échecs antérieurs au chantier.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 149 : Calendrier, retours sur l'aperçu

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Simplifier la création depuis le calendrier et corriger les bugs vus sur l'aperçu.

**Prompt initial** :

> Clique sur un jour, enfin, tu dois pouvoir créer un événement et choisir, en bref, t'as compris quoi. Et je pense pas qu'il devrait avoir les options recrutement. Parce que je réfléchis, mais quand je fais plus planifié, il y a réunion, entretien. Ouais, ça te met un lien, mais c'est nul. Je pense qu'on devrait juste pouvoir planifier une réunion. Planifier un entretien de recrutement, enfin, c'est pas nécessaire, quoi. Vu que c'est nos rejoints, enfin, ils savent. Tu fais planifier une réunion. Par contre, ouais, quand tu fais écrire une lettre, les lettres du premier nom, là, il y a tout qui s'affiche, ça me fait bugger le truc, ça m'énerve. Donc, il faudrait avoir une option pour que c'est quand je tape, les trucs s'affichent, mais là... Voilà, et quand je clique sur un jour, je dois pouvoir... J'essaie de fermer une nouvelle réunion, ça ne marche pas. Je te mets une anomalie en plus, hein. J'essaie de me fermer une nouvelle réunion, ça ne ferme pas. Par contre, quand je fais... Ah, mais ça met encore d'écho, en fait. Oh là là là là. Pourquoi ça me déco comme ça? Quand je fais planifier... Ça va me redéconnecter, le pif. Il bug, hein, putain. Bon, bref, voilà, qu'est-ce que je voulais dire? C'était pour le calendrier.

**Résultat brut** : bouton « Planifier une réunion » seul, clic sur un jour, liste des personnes à la saisie, « Fermer » corrigé (ANO-CAL-01) ; déconnexions non expliquées (ANO-CAL-02).

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 150 : Calendrier, corrections après le contrôle externe

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Traiter le rapport de recette externe du calendrier.

**Prompt initial** :

> (fichier joint sans texte : « Recette_Calendrier.pdf »)

**Résultat brut** : 7 anomalies du rapport corrigées (ANO-CAL-03 à 07, D-710), dont le type d'absence d'autrui masqué ; merge de `develop` avec renumérotation ; 5 tests en échec hors calendrier.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 151 : Calendrier, 2e passe de contrôle externe

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Traiter le rapport de la 2e passe de recette externe.

**Prompt initial** :

> (fichier joint sans texte : « Recette_Calendrier_2e_passe.pdf »)

**Résultat brut** : puces d’absence sur deux lignes (ANO-CAL-08), pastille du jour au-dessus du fond de focus ; répétition du module dans le nom accessible non reproduite.

**Problèmes identifiés** : _À compléter par l’équipe_

**Prompt affiné** : _À compléter par l’équipe_

**Résultat final** : _À compléter par l’équipe_

**Apprentissage** : _À compléter par l’équipe_

## Entrée 152 : Calendrier, points restants avant le merge

**Date, auteur et outil** : 29/12/2026 · Éloïse SCHMIT · Claude Code

**Objectif** : Traiter les déconnexions, le test en ligne des invitations et le lien des créneaux.

**Prompt initial** :

> > - Déconnexions : anomalie majeure toujours ouverte. Selon la règle du projet, la fonctionnalité n’est pas « terminée » tant qu’elle l’est.
> > - Invitations : la réponse, l’annulation et le conflit de salle n’ont jamais été testés en ligne.
> > - Créneaux d’entretien : leur ligne de cloche ouvre /entretiens, pas l’écran d’invitation du calendrier. La changer relève du module C.
>
> fais

**Résultat brut** : correctif des déconnexions sur une branch dédiée, vérifié en ligne avec deux navigateurs ; 4 réunions de démonstration créées en base, conflit de salle refusé, écrans vus pour 3 comptes ; lien des créneaux modifié, non testé en ligne.

**Problèmes identifiés** : _À compléter par l’équipe_

**Prompt affiné** : _À compléter par l’équipe_

**Résultat final** : _À compléter par l’équipe_

**Apprentissage** : _À compléter par l’équipe_

## Entrée 153 : Calendrier, invités « Pas disponible »

**Date, auteur et outil** : 02/01/2027 · Éloïse SCHMIT · Claude Code

**Objectif** : Signaler, en planifiant une réunion, qu'un invité est pris sur le créneau.

**Prompt initial** :

> Non, moi, je veux que tous ceux qui planifient, enfin, si je veux faire une réunion avec telle personne, si je mets son nom, bah, il y a l'option: «Ah, elle est occupée à cette heure-ci». Moi, je veux qu'il y ait ça. Après, que les managers, aient la vue, sur le calendrier des autres, c'est autre chose.

**Résultat brut** : « Disponible » / « Pas disponible » par invité dans la fenêtre de réunion, sans motif (RG-CAL-21, D-720), tests Vitest ajoutés.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_

## Entrée 154 : Calendrier, saisie des heures

**Date, auteur et outil** : 02/01/2027 · Éloïse SCHMIT · Claude Code

**Objectif** : Saisir les heures d'une réunion au clavier ou dans une liste.

**Prompt initial** :

> Demande un test à... Attends, je vais essayer. C'est très très bien. Par contre, je réalise un truc en termes d'horaire. Déjà, on devrait pouvoir taper genre 9h, 10h à la main. On devrait aussi pouvoir le sélectionner, je suis OK. Mais en cliquant sur la petite flèche et le déroulement. Mais prio au tapage. Et après, quand tu cliques sur la petite flèche, ça déroule les heures possibles.

**Résultat brut** : champs « Début » et « Fin » saisissables avec flèche de déroulement (D-721), test Vitest ajouté.

**Problèmes identifiés** : _À compléter par l'équipe_

**Prompt affiné** : _À compléter par l'équipe_

**Résultat final** : _À compléter par l'équipe_

**Apprentissage** : _À compléter par l'équipe_
