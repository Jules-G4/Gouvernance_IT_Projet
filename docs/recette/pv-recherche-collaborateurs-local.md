# Procès-verbal partiel — Recherche, liste et fiche collaborateur (vérifications locales)

- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, branche courante, commits 6d6fb4c à 270b961 (dernier : 270b961). **Aucune URL publique ni Supabase disponibles dans cet environnement** : rien n'a été vérifié en ligne.
- **Nature** : relecture des règles, des tests et du code ; exécution des tests automatisés. Aucune correction du code.
- **Plan associé** : `docs/recette/plan-recherche-collaborateurs.md`

## 1. Résultats des commandes

| Commande | Résultat |
|---|---|
| `npm run lint` (`tsc --noEmit`) | OK, aucune erreur |
| `npm test` (vitest) | OK : 9 fichiers, **203 tests réussis**, 0 échec |
| `npm run build` (Next.js 16) | OK : toutes les routes compilées (`/collaborateurs` et `/collaborateurs/[id]` dynamiques) |

Réserve : ces tests utilisent un dépôt de données **en mémoire** (`tests/aides-collaborateurs.ts`). Le code qui parle réellement à Supabase (`src/lib/collaborateurs/adaptateurs.ts`), les règles d'accès de la base (RLS) et la migration `20261118000001` ne sont couverts par **aucun test automatisé** : ils ne peuvent être vérifiés qu'en ligne.

## 2. Couverture des critères d'acceptation par les tests automatisés

« Couvert » = un test vérifie le critère au niveau du service ou de l'écran rendu côté serveur. « Partiel » = une partie seulement. « Non couvert » = aucun test ; à jouer en ligne (plan).

| Critère | État | Où / remarque |
|---|---|---|
| RG-GTA-100 : 1094 trouve 1001, pas 1006 ; 1002 ne trouve pas « meyer » ; 1091 « durand » avec/sans inactifs ; 1004 refusé | Couvert | collaborateurs-services (recherche), collaborateurs-acces. « Le message ne reprend pas le texte » : écran non testé |
| RG-GTA-100 cas limite : 1002 cherche « 1005 » (identifiant exact hors ligne) | Partiel | testé avec des noms, pas avec l'identifiant |
| RG-GTA-101 : début de mot, e-mail RH seulement, jokers, 2 à 50 caractères, « maladie » / « 5850 » | Couvert | collaborateurs-acces |
| RG-GTA-101 : 51 caractères refusés côté champ (`maxLength`) | Non couvert | écran `BarreRecherche` sans test |
| RG-GTA-102 : 8 suggestions, plafond 10, lien « Voir tous » sans nombre, « Aucun résultat. » exact | Partiel | plafond 10, champs renvoyés testés ; **aucun test de l'écran** (8 visibles, lien, message) |
| RG-GTA-103 : fiche seule, sans onglet ; clic sur le poste inerte | Non couvert | pas d'assertion « pas d'onglet / pas de Dossier » ; le code n'a ni onglet ni lien sur le poste |
| RG-GTA-103 crit. 3 et 4 : même refus hors périmètre / inexistant / inactif | Couvert | collaborateurs-services (fiche) |
| RG-GTA-44 : colonnes RH et manager, jamais salaire/naissance/âge/profil | Couvert (données) ; Partiel (écran) | le test d'écran manager vérifie l'absence d'e-mail, pas le contenu du panneau « Colonnes » (Statut, Catégorie…) |
| RG-GTA-44 crit. 3 : 1062 « Non applicable (freelance) », 1004 « 13,4 » | Partiel | valeurs au niveau service ; format écran non testé |
| RG-GTA-44 crit. 2 « appel direct de la colonne e-mail refusé » | Sans objet | la liste n'accepte aucun paramètre de colonne ; le serveur envoie toujours le jeu complet autorisé |
| RG-GTA-45 : tri A→Z, MEYER Camille avant Sophie | Couvert | services |
| RG-GTA-45 : 25 lignes/page, « 1 à 25 sur 73 », page 3 = 23 lignes | Non couvert | seul un test générique du tableau (2 par page) |
| RG-GTA-45 : tri par clic Z→A et retour page 1 | **Non livré** | ANO-001 |
| RG-GTA-45 pt 4 : le navigateur reçoit au plus 25 lignes | **Non respecté** | ANO-002 |
| RG-GTA-46 : 73 actifs, 1006 absent puis présent avec « Inactif » ; 1094 ; 1002 | Couvert | services + écran RH (« 73 actifs »), écran manager (« Équipe · 3 collaborateurs actifs », « Toi ») |
| RG-GTA-47 : 1004 vu par RH, manager, collaborateur ; sans manager ; 1094 | Couvert | services + écran fiche |
| RG-GTA-48 : masqué par défaut, « Afficher », manager refusé, collaborateur, RH en vue collaborateur | Couvert (service) ; Non couvert (comportement navigateur : effacement à `pagehide`, « Masquer ») | |
| RG-GTA-49 : liens manager (inactif RH, sans lien manager, 1002 → 1094) | Couvert | services + écran |
| RG-GTA-95 : vues disponibles (6 critères) | Couvert | collaborateurs-acces (1006/1099 simulés, copie de 1004 sous 1091) |
| RG-GTA-96 : contenu de chaque vue | Non couvert | demandes d'absence hors lot |
| RG-GTA-97 : vue par défaut ; reconnexion | Partiel | vue par défaut testée ; reconnexion = nouvelle session, à jouer en ligne |
| RG-GTA-98 : la vue plafonne les droits | Couvert (service) | dont fiche en vue collaborateur, recherche en vue collaborateur ; validation d'absence hors lot |
| RG-GTA-98 pt 3 : import, listes, export refusés en vue collaborateur | **Non respecté pour l'import** | ANO-003 |
| RG-GTA-99 : changement de situation | Partiel | rétrogradation testée ; contrat échu en cours de session non testé |

| CT | État | Remarque |
|---|---|---|
| CT-REC-01 (collaborateur : recherche refusée, aucune lecture, tentative tracée) | Couvert | |
| CT-REC-02 (10 maximum ; inactif absent puis présent) | Couvert | |
| CT-REC-03 (même réponse hors ligne / inexistant) | Couvert | égalité stricte de la réponse ; durée non mesurée |
| CT-REC-04, 05, 06, 07 | Couvert | |
| CT-REC-08 (limite 60/min, jokers, 1 caractère, 500 caractères) | Couvert (service) | le compteur réel (RPC `consommer_debit`) n'est testé qu'en ligne ; la recherche n'utilise **aucune requête SQL avec le texte** (filtrage en mémoire), donc pas d'injection SQL possible |
| CT-REC-09 (périmètre recontrôlé à l'ouverture) | Couvert | |
| CT-REC-10 (1005 existant vs 9999) | Couvert (service) | à jouer pour le rendu et le code HTTP |
| CT-REC-11 (le navigateur ne reçoit pas l'annuaire) | Partiel | vrai pour la **recherche** et le manager ; **faux pour la liste du RH_ADMIN** (toutes les lignes) : ANO-002 |
| CT-REC-12 (terme absent des journaux) | Couvert côté code ; Non vérifiable | aucun `console.*`, aucun terme dans `journal_acces` ; à vérifier dans Vercel et Supabase |
| CT-REC-13 (1091 en vue manager) | Couvert | |
| CT-VUE-01, 02, 03, 04, 12 | Couvert (service) | aucun cookie ni paramètre d'adresse n'est lu pour la vue ; la vue vient d'une table côté serveur liée à la session du jeton signé |
| CT-VUE-05 (profil changé en cours de session) | Partiel | |
| CT-VUE-06 (RH_ADMIN en vue collaborateur : import refusé) | **Échoue** | ANO-003 |
| CT-VUE-07 (origine, POST seulement) | Non couvert | repose sur la protection d'origine des actions serveur de Next.js ; à jouer en ligne |
| CT-VUE-08, 09 | Non couvert | en ligne ; CT-VUE-09 sans objet dans le modèle actuel (une vue par session) |
| CT-VUE-10 | Couvert | |
| CT-VUE-11 | Hors lot | absences non développées |

## 3. Revue du code serveur : contournements de droits recherchés

| Point examiné | Constat |
|---|---|
| Périmètre filtré après coup | **Manager** : le périmètre est calculé d'abord (structure sans donnée personnelle), puis la base n'est interrogée que pour ses identifiants (`.in("id_collaborateur", ids)`) : conforme. **RH_ADMIN** : toute l'entreprise est lue puis filtrée en mémoire sur le serveur (écart avec rgpd §4.3, sans fuite : le RH a le droit de tout voir) : ANO-004. |
| Valeur sensible envoyée au navigateur | Fiche : salaire jamais lu à l'ouverture ; date de naissance lue pour calculer l'âge mais **non copiée** dans la réponse (construction par liste blanche). Manager : colonnes sans e-mail, naissance, salaire. Liste : jamais salaire, naissance, âge ni profil. Révélation : une valeur à la fois, après les mêmes contrôles ; refusée à un manager ; champ restreint à deux noms. Conforme. |
| Cookie ou paramètre de vue pris pour argent comptant | Aucun `searchParams` ni cookie de vue dans le code. La vue est lue dans `vues_actives` par l'identifiant de session du jeton signé, puis **revérifiée** contre les vues autorisées aujourd'hui. Les actions serveur ne prennent ni rôle, ni vue, ni périmètre en argument. Conforme. |
| Message différent hors périmètre / inexistant / inactif | Fiche, révélation et recherche : même réponse, même événement de journal (`fiche_refusee`), identifiant mal formé traité pareil. Seule différence : un identifiant mal formé est refusé avant la lecture de la structure (donc légèrement plus vite) : sans conséquence pratique. Conforme. |
| Texte de recherche journalisé | Aucune écriture du terme : le journal ne reçoit que auteur, événement et un détail court (nom de vue connu ou `salaire:id`) ; table limitée à 30 caractères et à une liste fermée d'événements. Aucun `console.*`. Conforme (à confirmer dans les journaux Vercel/Supabase). |
| Clé `service_role` utilisée avant contrôle | `lireSession` (profil et statut relus en base avec la session de la personne) précède tout usage de la clé de service ; un COLLABORATEUR est refusé avant toute lecture ; la lecture de la structure (identifiants, liens, dates, sans nom) par la clé de service intervient avant la revérification de la vue mais après le contrôle du profil. Conforme, avec la réserve ANO-007 sur la gestion silencieuse d'une session sans identifiant. |
| Accès direct par l'API de la base | La RLS ne donne à un non-RH que sa propre ligne ; aucune politique manager ; `journal_acces`, `vues_actives` et `limites_debit` sans écriture pour les utilisateurs ; `consommer_debit` réservée à `service_role`. À vérifier en ligne (E11, E12, E22). |
| Anti-énumération | Plafond de 10, limite de 60 par minute, texte de 2 à 50 caractères, réponse neutre : conformes. Pas de limite de débit sur la fiche par identifiant (non demandée). |

## 4. Anomalies

Aucune anomalie **bloquante**. Trois **majeures**, quatre **mineures**. Numérotation provisoire : à reporter dans `docs/recette/anomalies.md` (à créer) par l'équipe ou à la prochaine campagne.

### ANO-001 — Pas de tri par clic sur l'en-tête de colonne
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, commit 270b961 (non déployé)
- **Rôle / compte** : RH_ADMIN 1091, MANAGER 1002
- **Étapes** : 1. Ouvrir la liste. 2. Cliquer sur l'en-tête « Nom ».
- **Attendu** : tri inversé Z→A, retour à la page 1 (RG-GTA-45 pt 1 et critère 3).
- **Obtenu** : aucune fonction de tri dans `TableauInteractif` (README : « pas de tri par clic sur l'en-tête »). Seul le tri A→Z par défaut existe.
- **Gravité** : Majeure (critère d'acceptation non satisfait ; écart déjà déclaré dans le README mais non décidé par l'équipe)
- **Statut** : Ouverte

### ANO-002 — Liste : tri, filtres et pagination faits dans le navigateur, avec toutes les lignes envoyées
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : commit 270b961 (code relu)
- **Rôle / compte** : RH_ADMIN 1091 (les ~98 lignes et 16 colonnes) ; MANAGER 1002 (sa ligne)
- **Étapes** : 1. Ouvrir la liste. 2. Onglet « Réseau » : lire les données de la page.
- **Attendu** : « Le tri, la page et les filtres sont calculés par le serveur ; le navigateur ne reçoit jamais plus de 25 lignes » (RG-GTA-45 pt 4) ; « le serveur n'envoie que les colonnes demandées et autorisées » (RG-GTA-44 pt 4).
- **Obtenu** : `listerCollaborateurs` envoie toutes les lignes du périmètre avec toutes les colonnes autorisées ; `ListeClient` / `TableauInteractif` filtrent et paginent côté navigateur (README « Limites connues »). Aucun droit n'est dépassé (tout est dans le périmètre et les colonnes du rôle), mais la règle écrite n'est pas respectée et l'e-mail, la catégorie, etc. du RH_ADMIN sont transmis même masqués à l'écran.
- **Gravité** : Majeure (règle écrite non respectée ; peut être ramenée à Mineure si l'équipe décide de la simplification par écrit, par une décision consignée dans `docs/decisions.md`, et si rgpd-securite l'accepte)
- **Statut** : Ouverte

### ANO-003 — La vue active n'est pas appliquée à l'import ni à l'administration
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : commit 270b961 (code relu : `rhAdminActif` dans `src/lib/session.ts` ne regarde que le profil)
- **Rôle / compte** : RH_ADMIN 1091 en vue collaborateur
- **Étapes** : 1. Se placer en vue collaborateur (action de changement de vue, sans écran). 2. Ouvrir `/administration/import` ou appeler l'action d'import.
- **Attendu** : refus (« la vue collaborateur interdit import, listes, recherche, export, validations, même pour un RH_ADMIN », RG-GTA-98 pt 3 ; CT-VUE-06).
- **Obtenu** : accès accordé sur le seul profil. La recherche, la liste et la fiche respectent bien la vue ; l'import, les incohérences et le suivi non.
- **Gravité** : Majeure, **latente** : aucun écran ne permet de changer de vue aujourd'hui. Elle devient **Bloquante** dès que la bascule de vue est livrée. À corriger avant toute livraison de la bascule.
- **Statut** : Ouverte

### ANO-004 — Recherche du RH_ADMIN : toute l'entreprise est lue puis filtrée en mémoire
- **Date / testeur** : 18/11/2026 · testeur-qa
- **Version testée** : commit 270b961 (code relu : `candidats(null)`, plafond 5000)
- **Rôle / compte** : RH_ADMIN
- **Attendu** : « le serveur ne cherche que parmi les personnes du périmètre dans la requête » (rgpd §4.3, CT-REC-11).
- **Obtenu** : pas de filtre (texte, statut) dans la requête ; filtrage en mémoire sur le serveur. Aucune fuite vers le navigateur (10 résultats au plus, 5 champs).
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-005 — Annonce « N résultats » pour lecteur d'écran incohérente
- **Date / testeur** : 18/11/2026 · testeur-qa
- **Version testée** : commit 270b961 (`BarreRecherche.tsx`)
- **Rôle / compte** : RH_ADMIN, MANAGER avec lecteur d'écran
- **Attendu** : pas de décompte révélateur (RG-GTA-102 pt 2, QF-05) ; l'annonce doit correspondre à ce qui est affiché.
- **Obtenu** : texte masqué à l'écran « N résultats » avec N jusqu'à 10, alors que 8 lignes sont affichées.
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-006 — Filtres Statut, Service et Type de contrat saisis comme du texte
- **Date / testeur** : 18/11/2026 · testeur-qa
- **Version testée** : commit 270b961 (`TableauInteractif.tsx`, aucun `<select>`)
- **Rôle / compte** : RH_ADMIN, MANAGER
- **Attendu** : « listes pour Service, Type de contrat et, pour le RH_ADMIN, Statut » (RG-GTA-45 pt 3).
- **Obtenu** : un champ texte « début de mot » par colonne ; « Tous » n'existe pas comme choix (filtre vide). À confirmer visuellement en ligne (TC-REC-C09).
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-007 — Changement de vue « accepté » sans être enregistré si l'identifiant de session manque ; événement de journal imprécis
- **Date / testeur** : 18/11/2026 · testeur-qa
- **Version testée** : commit 270b961 (`adaptateurs.ts`, `services.ts`)
- **Étapes** : revue de code. `enregistrerVue` retourne sans rien écrire si le jeton n'a pas d'identifiant de session, mais `changerVue` répond « ok ». Le refus de la liste d'un COLLABORATEUR est tracé sous l'événement `recherche_refusee`.
- **Attendu** : réponse fidèle à l'état réel ; événements de journal distincts pour la liste et la recherche.
- **Obtenu** : voir ci-dessus. Sans conséquence aujourd'hui (pas d'écran de bascule, la vue par défaut s'applique).
- **Gravité** : Mineure
- **Statut** : Ouverte

## 5. Ce qui reste à vérifier sur l'URL publique

Tout le plan `docs/recette/plan-recherche-collaborateurs.md`, en particulier :

1. **Migration appliquée** sur Supabase (sinon la recherche répond « Trop de recherches » à tous).
2. Séries A à E sur ordinateur **et** téléphone 390 px, avec 1091, 1093, 1095, 1002, 1094, 1004, 1005, 1001, 1008.
3. Droits réels de la base (RLS) : lecture directe de la table par 1004 et 1002 (E11, E12), journal (E21, E22), `consommer_debit` réservée au serveur.
4. Compteur de débit réel : 61e recherche (B16).
5. Journaux Vercel et Supabase sans terme recherché (E20).
6. Identité des réponses « hors périmètre / inexistant / inactif » dans le navigateur (code HTTP, page, durée : D08, D09, B11).
7. Persistance après rechargement et redéploiement ; rendu à 13 pouces et sur tablette ; README (la table des comptes de démonstration du §2 contient encore « À compléter »).
8. Valeurs « Afficher » (salaire de 1001, naissance de 1004) et non-présence avant clic dans le trafic réseau (D03, D04).

## 6. Verdict provisoire

**Recette KO (provisoire)** : pas testé en ligne, trois anomalies majeures ouvertes (ANO-001, ANO-002, ANO-003 latente). Aucun écart de droit exploitable n'a été trouvé dans le code relu pour la recherche, la liste et la fiche ; le contrôle côté serveur est cohérent avec les règles et les droits. La bascule de vue (écran), l'export Excel et la correction des avertissements ne sont pas livrés : ils ne sont pas jugés ici.

C'est l'équipe qui déclare la fonctionnalité terminée.

| Cas joués localement | Réussis | Échoués | Non couverts / à jouer en ligne |
|---|---|---|---|
| 203 tests automatisés + revue du code | 203 | 0 | critères signalés « Non couvert » ou « Partiel » ci-dessus ; 87 pas du plan à jouer en ligne |
