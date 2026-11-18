# SIRH — Projet M2 SIRH 2026-2027 (Gouvernance IT)
 
> Application SIRH conçue par **vibe coding** : socle **GTA** (temps et absences) + **module B — Recrutement (ATS léger, avec onboarding)** + **module C — Entretiens & performance**.
> Données : ~100 collaborateurs **fictifs** issus du CSV fourni. Aucune donnée réelle.
>
> 🚧 _Squelette : les rubriques marquées « À compléter » sont exigées par le CDC (§11 et annexe B) et doivent être remplies avant l'envoi du **10/01/2027 à 23 h 59**._
 
## Après chaque migration (contrôle de la base, 4 clics)

Une migration oubliée dans Supabase fait planter des pages sans qu'on comprenne pourquoi. Après CHAQUE migration appliquée, vérifie que la base est à jour :

1. Dans Supabase, ouvre **SQL Editor** puis **New query**.
2. Ouvre le fichier `supabase/controle-migrations.sql` sur GitHub, copie tout son contenu et colle-le dans l'éditeur.
3. Clique sur **Run**.
4. Lis la **première ligne** du tableau : « **OK** » = la base est à jour ; « **À REJOUER** » = la colonne « ce qui manque » dit quelle migration rejouer (le fichier du même nom dans `supabase/migrations/`). Rejoue-la, puis refais les clics 3 et 4 jusqu'à obtenir « OK ».

Ce contrôle ne modifie rien (lecture seule) et ne plante jamais, même si des tables manquent. Quand une migration est ajoutée au dépôt, ses objets doivent être ajoutés au contrôle (consigne en tête du fichier).
Si une page affiche « La base n'est pas à jour : une migration manque. Préviens l'équipe. », lance ce contrôle : le code d'erreur et l'objet manquant sont aussi écrits dans les journaux de l'application (Vercel, rubrique Logs, mot-clé « base non à jour »).

## 1. Accès à l'application
 
| Élément | Valeur |
|---|---|
| **URL publique** | https://gouvernance-it-projet.vercel.app |
| Version livrée | _Commit / date de l'envoi du 10/01/2027 (application gelée ensuite)_ |
 
## 2. Comptes de démonstration (un par rôle)
 
Mot de passe **commun à tous les comptes** (CDC §4) : `Demo-SIRH-2026!G4`
 
| Rôle | Compte (email) | Qui est-ce ? | Pour démontrer |
|---|---|---|---|
| RH_ADMIN | _À compléter_ | _id, poste_ | Import CSV, liste complète, offres, campagnes, 9-box |
| MANAGER | _À compléter_ | _id, poste, taille de l'équipe_ | Validation des absences, Kanban, entretiens |
| COLLABORATEUR | _À compléter_ | _id, poste, manager_ | Demande de CP, refus d'accès à la fiche d'un collègue, signature de l'entretien |
 
> Les comptes sont créés uniquement par l'application : l'inscription libre et la confirmation par e-mail sont désactivées dans Supabase.
 
## 3. Stack technique
 
| Brique | Choix |
|---|---|
| Application | Next.js 16 (TypeScript) — décision D-007 |
| Base de données et authentification | Supabase (PostgreSQL + Supabase Auth, règles d'accès RLS sur toutes les tables) — D-007 |
| Hébergement | Vercel — D-007 (déployé le 18/11/2026, branche `main`) |
| Génération de PDF | _À compléter_ |
| Outils d'IA utilisés | Claude Code (orchestrateur + 5 sous-agents, voir `CLAUDE.md`) ; _autres outils à compléter_ |
 
> SQLite a été écarté : sur Vercel, il ne conserve pas les données, alors que la persistance est obligatoire (CDC §11).
 
## 4. Procédure d'import du CSV
 
1. Se connecter avec le compte **RH_ADMIN**.
2. _À compléter : menu → bouton d'import → choix du fichier._
3. Lire le **rapport d'import** : lignes importées, lignes rejetées (ligne · colonne · valeur · raison), avertissements, conversions automatiques.
**Format attendu** (CDC §4) : UTF-8, séparateur virgule, en-têtes en ligne 1, dates AAAA-MM-JJ.
**Conversion automatique** (décision D-002) : un fichier en Windows-1252, avec le séparateur `;` ou des dates JJ/MM/AAAA, est **converti** au lieu d'être rejeté, et chaque conversion est signalée dans le rapport.
 
Fichiers fournis :
- `docs/donnees/collaborateurs.csv` : version conforme (données **pré-chargées** sur la version en ligne).
- `docs/donnees/collaborateurs_original_cp1252.csv` : fichier remis d'origine, utile pour tester la conversion.
### État du développement (18/11/2026)
 
- **Fait** : moteur d'import (conversion Windows-1252 / point-virgule / dates JJ/MM/AAAA, contrôles, rejets, lignes en incohérence, avertissements, correction des 14 intitulés, catégorie, statut actif/inactif, réimport sans écraser les soldes, refus si plus aucun RH_ADMIN actif) ; 88 tests automatisés (`npm test`) ; schéma de base `supabase/migrations/` avec RLS, **appliqué sur le projet Supabase** ; **déploiement Vercel en place** (variables d'environnement configurées).
- **Refonte « jules. » (branche `claude/refonte-charte-jules`, 18/11/2026)** : thème unique (`src/app/theme.css`), composants communs et mascotte, fichier unique des libellés (`src/lib/libelles.ts`) ; écrans connexion (Supabase Auth, compte inactif refusé, déconnexion après 30 min sans action, aucun lien « mot de passe oublié »), « Accès refusé », états (chargement, vide, succès, erreur), accueil avec bannières RH_ADMIN, import (dépôt, contrôle immédiat, confirmation, en cours), rapport rouvert depuis l'historique, historique des imports, liste et détail (lecture seule) des incohérences, historique des rejets, badges E-13. Taux saisi avec « % » lu comme un pourcentage (D-045). 89 tests.
- **Enregistrement branché (D-049)** : l'import enregistre les fiches, le rapport, les historiques et crée les comptes de connexion des collaborateurs actifs (mot de passe de démo) ; les comptes des inactifs sont désactivés. Les décisions sur les incohérences (accepter / refuser la conversion du taux, corriger et valider, rejeter avec motif) sont actives. Le serveur utilise la clé de service **uniquement après avoir vérifié en base que la personne est RH_ADMIN actif**.
- **Limites connues** : pas de transaction sur plusieurs tables (l'API Supabase ne le permet pas sans modifier la base) : en cas d'erreur technique au milieu d'un import, l'import est marqué « Interrompu » mais les écritures déjà faites restent (relancer l'import corrige l'état, car il est idempotent). Le message « Import interrompu » le dit : une partie des données a pu être enregistrée, relancer l'import remet tout d'aplomb (limite acceptée, D-073, simplification S-IMP-18 ; écart à RG-GTA-02 et à la matrice I-03). Les salaires et dates de naissance fautifs sont masqués dès la fin de l'import (la maquette les montrait en clair sur cet écran seulement). Avant le rejet d'une ligne en incohérence qui encadre d'autres collaborateurs, la fenêtre affiche « Ce rejet laisse N collaborateurs sans manager : <identifiants> » (R-03, RG-GTA-35 ; liste calculée par le serveur). Les accès refusés à l'import (compte non RH_ADMIN) sont tracés dans la table `tentatives_refusees` (identifiant, action de liste fermée, 10 lignes par minute et par personne au plus ; aucune migration nécessaire). La déconnexion après 30 minutes sans action repose sur une date d'activité **signée** : supprimer ou modifier le cookie ferme la session ; les sessions ouvertes avant cette version doivent se reconnecter une fois. Messages encore au vouvoiement (lot au tutoiement à valider, QJ-01).
- **Recherche, liste et fiche collaborateur (18/11/2026, D-057 à D-061)** : barre « Chercher un collaborateur » sur l'accueil (RH_ADMIN et MANAGER), liste « Collaborateurs » / « Équipe », fiche Profil, pastille de la vue active. Droits calculés **par le serveur** à chaque demande (rôle et statut relus en base, vue active enregistrée côté serveur et revérifiée, jamais lue dans l'adresse ni dans un cookie). Salaire et date de naissance **jamais envoyés** dans la fiche : ils ne sont transmis qu'après le clic « Afficher » (refusé à un manager). **À appliquer sur Supabase** : le fichier `supabase/migrations/20261118000001_vues_recherche_journal.sql` (vue active, journal d'accès, limite de 60 recherches par minute). Limites connues : la liste reçoit les lignes du périmètre en une fois (au plus ~100) et trie, filtre et pagine dans le navigateur au lieu du serveur (simplification S-LST-01 acceptée par D-064 et D-067, à revoir au-delà de 500 lignes) ; le texte correspondant n'est pas mis en gras dans les suggestions ; la recherche du RH_ADMIN filtre le statut dans la requête mais le texte (début de mot, sans accents) sur le serveur, après lecture des champs de recherche seulement.
- **Absences et congés (19/11/2026, D-051 et D-029 à D-036)** : poser un congé (types selon le contrat, calcul en jours ouvrés avec les 11 jours fériés 2026-2027, demi-journées début/fin, alerte de solde), brouillons, annulation (avant le début pour une absence validée, recrédit exact), valideur unique calculé par le serveur (manager actif le plus proche, sinon RH_ADMIN désigné par code service : DIR→1014 ; IT et MKT→1093 ; RH, COMPTA, JUR et LOG→1091 ; VENTES et ACHAT→1095 ; 1015 jamais), Maladie prise en compte par le RH désigné et jamais refusée (le manager ne voit que « Absent(e) », y compris dans les réponses du serveur), validation (solde déduit une seule fois, en base), refus motivé, délégation du RH désigné, agenda de la semaine, « Mes décisions », bloc « Absences » de la fiche (manager : « Absent(e) » ; RH : complet, avec annulation motivée et journal). **À appliquer sur Supabase, dans l'ordre** : `supabase/migrations/20261119000001_absences.sql` puis `20261119000002_absences_valideurs_connus.sql` (tables avec RLS, fonctions qui changent statut, solde et trace en une seule opération). Scénario 5.5 : 1004 pose du 21 au 23/12/2026 (3 jours, solde 13,4 j inchangé), 1002 valide, solde 10,4 j. **Tests** : calculs, valideur, services (scénario 5.5, contournements CT-ABS) et fonctions SQL jouées sur une vraie base embarquée. **Écarts et simplifications** : une Maladie n'est jamais refusée (écart au CDC §5.3) ; freelance : « Autre » = indisponibilité validée d'office ; jours ouvrés (lundi-vendredi) au lieu de jours ouvrables ; Pentecôte chômée ; temps partiel décompté comme un temps plein ; calendrier limité à 2026-2027. **Limites connues** : « Poser un congé » est une page (pas une fenêtre latérale) ; agenda en semaine seulement (pas de vue « Mois ») ; tableau de bord manager livré (voir ci-dessous) mais pas de rappels, de stories ni de bouton « Ajouter à mon agenda » (autres lots) ; mini-Jules dans la bulle de calcul au lieu du buste ; le message « Tu n'es plus le valideur » repose sur la mémoire des valideurs à l'envoi ; la bascule de vue n'a pas d'écran (une vue collaborateur ne traite rien).
- Page interne `/dev/composants` (connexion exigée, absente de la production) : galerie des composants pour la recette visuelle.

- **Corrections, bascule de vue et export Excel (18/11/2026, D-052 à D-067)** :
  - **Tri par clic** sur l'en-tête des tableaux (clavier compris) ; Service, Type de contrat et Statut se filtrent par listes.
  - **Bascule de vue** (RG-GTA-95 à 99) : sélecteur « Vue RH / Vue manager / Vue collaborateur » (menu sur ordinateur, bande au-dessus de la barre du bas sur téléphone), seulement avec au moins deux vues. **La vue active limite les droits** : un RH_ADMIN en vue manager ou collaborateur n'a plus accès à l'import, au suivi des imports, aux incohérences, à la délégation, ni à la correction des avertissements ni aux exports RH (ANO-003). Navigation, alertes d'import et compteur d'incohérences suivent la vue. Une fenêtre prévient si un formulaire modifié (congé, refus, correction) serait perdu ; seuls ces trois formulaires sont déclarés pour l'instant.
  - **Correction des avertissements d'un rapport d'import** (RG-GTA-88 à 94, 110 à 113) : 5 avertissements corrigeables (âge à l'embauche, CDD ou stage sans date de fin, CDI avec date de fin, propre manager, boucle) ; « Corriger » ou « Confirmer sans modifier » (3 d'entre eux) ; contrôles de l'import rejoués, enregistrement tout ou rien, jamais sur sa propre fiche, motif obligatoire pour le manager, rapport de plus de 6 mois refusé, fiche modifiée depuis l'ouverture refusée. Le rapport n'est jamais réécrit : l'état (À corriger, Corrigé, Vérifié, Information) est calculé à la consultation ; la trace est dans « Suivi des imports › Rejets ». **Au réimport, le fichier l'emporte** : corriger aussi le fichier source.
  - **Export Excel** (RG-GTA-104 à 109) sur la liste des collaborateurs et sur les trois tableaux de l'import : calculé par le serveur avec la vue et les droits de la personne, colonnes interdites refusées (salaire et date de naissance jamais exportés), textes neutralisés contre les formules, 5 000 lignes au plus, 5 exports par tranche de 10 minutes, trace sans contenu, fichier jamais conservé, avertissement de confidentialité. **Les tableaux « Qui est absent cette semaine ? » et « Jours d'absence du mois » du tableau de bord manager ont leur export (voir ci-dessous).** Le journal des exports et celui des changements de vue n'ont pas encore d'écran de lecture (QC-12).
  - **À appliquer sur Supabase, dans l'ordre** (après les migrations précédentes) : `20261120000001_journal_liste_refusee.sql`, `20261120000002_corrections_avertissements.sql`, `20261120000003_export_excel.sql`, `20261120000004_absences_corrections_recette.sql`.
  - **Absences (recette locale, D-070)** : l'annulation automatique d'une personne devenue inactive se fait aussi à la consultation du détail et de la fiche ; « Mes décisions » du RH désigné montre ce que son délégataire a traité pour son compte ; un RH_ADMIN en vue manager ne voit plus la Maladie ; le journal des tentatives refusées est limité (20 par heure et par personne) ; `absencesDeLaFiche` revérifie la ligne hiérarchique.

- **Tableau de bord manager (CDC §5.4, D-066 et D-068, RG-GTA-114 à 129)** : accueil de la « Vue manager ». Alertes sans clic (demandes en attente avec date de la plus ancienne, soldes négatifs), demandes à valider avec « Valider » à côté du décompte, effectif, « Qui est absent cette semaine ? » (« Absent(e) » pour tous les types, navigation de semaine bornée), « Jours d'absence du mois » (25 lignes puis « Afficher 25 de plus »), solde moyen CP/RTT, filtre « Mes équipes / Toute ma ligne hiérarchique » (proposé seulement s'il change quelque chose, ex. 1094), équipe vide, export Excel des deux tableaux. Tout est calculé par le serveur (vue active, rôle et équipe relus à chaque appel ; le navigateur n'envoie que périmètre et semaine ; aucun type d'absence ni donnée de santé dans les réponses). **Aucune migration SQL nécessaire.** **Limites connues** : pas de stories, de rappels ni de bouton agenda (hors périmètre), pas de tableau de bord RH_ADMIN sur toute l'entreprise (QTB-04, option B), pas de vue calendrier du mois, pas de mise à jour en direct (au rechargement ou à l'action). **Tests** : calculs (semaines, bornes, jours dans le mois, moyenne arrondie), services (équipes réelles des 15 managers, santé, contournements CT-TB), rendu des écrans, scénario 5.5 vu du tableau de bord.
- **Accueil collaborateur : fil « Jules te rappelle » (A-01, A-06, QD-09)** : en Vue collaborateur (un COLLABORATEUR, ou un manager / RH_ADMIN qui a basculé en Vue collaborateur), l'accueil affiche **ses propres** demandes en attente (« Ta demande du 04/01 au 05/01/2027 attend la réponse d'Adrien FRANCOIS » ; « du service RH » sans jamais deviner le type), la décision reçue (validée ou refusée) pendant **7 jours après la date de décision**, calculée à la volée (rien n'est mémorisé), 3 rappels au plus, et « Tout est à jour. » sinon. Le motif d'un refus n'y figure jamais (seulement un lien « Voir le motif » vers la demande) ; le mot « Maladie » n'y figure jamais (arrêt pris en compte : « Le service RH a pris en compte… »). Freelance et stagiaire : « Tes congés se gèrent hors solde… », sans solde chiffré. **Aucune migration.** **Limites connues** : pas de stories, de « Qui est absent », de rappel d'annulation par le RH, de rappels d'entretien (module C), de bouton « Plus tard » ni de bouton agenda ; l'accueil ne sera complet qu'avec le module C. **Tests** : `tests/accueil-collaborateur.test.tsx` (12).

### Installation pour les développeurs
 
1. `npm install`, puis `npm test` (tests du moteur, aucune base nécessaire).
2. Copier `.env.example` en `.env.local` et renseigner les valeurs (jamais commitées) :
   - `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase (`https://<id>.supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique (`sb_publishable_…`)
   - `SUPABASE_SERVICE_ROLE_KEY` : clé secrète (`sb_secret_…`), **à ne jamais partager**
   - `DEMO_PASSWORD` : mot de passe commun des comptes de démonstration

### Pré-chargement des données de démo (D-050) — marche à suivre pour l'équipe

Les collaborateurs du fichier `docs/donnees/collaborateurs.csv` et leurs comptes de connexion sont chargés par un **workflow GitHub lancé à la main**. Il est relançable sans créer de doublon (réimport : fiches mises à jour, soldes conservés).

1. **Une seule fois : saisir les 3 secrets du dépôt.** Sur GitHub : **Settings › Secrets and variables › Actions › New repository secret**, puis créer, avec exactement ces noms :
   - `SUPABASE_URL` : l'adresse du projet Supabase (`https://<id>.supabase.co`, Supabase › Project Settings › API) ;
   - `SUPABASE_SERVICE_ROLE_KEY` : la clé secrète `service_role` / `sb_secret_…` (Supabase › Project Settings › API). **Ne jamais la coller ailleurs** (conversation, code, journal) ;
   - `DEMO_PASSWORD` : le mot de passe de démonstration écrit dans ce README (section 2).
2. **Lancer le chargement** : onglet **Actions** › **Pré-chargement des données de démo** (colonne de gauche) › bouton **Run workflow** › **Run workflow**.
3. Attendre la coche verte (1 à 2 minutes). Le journal n'affiche que des compteurs (lignes lues, importées, rejetées, comptes créés), jamais de secret ni de donnée personnelle. Résultat attendu sur le fichier remis : 100 lues, 98 importées (73 actifs, 25 inactifs), 2 rejetées, 0 en incohérence.
4. Se connecter sur l'application avec l'e-mail professionnel d'un collaborateur **actif** du CSV (ex. 1091 RH_ADMIN, 1002 MANAGER, 1004 COLLABORATEUR) et le mot de passe de démo.

**Variables de Vercel** (Settings › Environment Variables, pour Production **et** Preview) : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement, jamais préfixée `NEXT_PUBLIC_`), `DEMO_PASSWORD`. Redéployer après une modification.

