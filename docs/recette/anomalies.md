# Registre des anomalies — Import CSV et connexion

> Tenu par **testeur-qa**. Gravité : **Bloquante** = un scénario de démonstration ou un droit est cassé ; **Majeure** = une règle métier est fausse ; **Mineure** = ergonomie ou libellé.
> Statuts : Ouverte → Corrigée (commit) → Vérifiée → Fermée. testeur-qa ne corrige jamais le code : le développeur corrige, testeur-qa re-teste.
> Chaque anomalie est **à faire confirmer par un membre de l'équipe**. Version testée : https://gouvernance-it-projet.vercel.app, `main` @ `1a01be4`.

## Synthèse (ronde 1, 18/11/2026)

| Gravité | Ouvertes | Détail |
|---|---|---|
| Bloquante | **0** | — |
| Majeure | **2** | ANO-004, ANO-005 |
| Mineure | **4** | ANO-001, ANO-002, ANO-003, ANO-006 |

Aucun droit contourné n'a été constaté sur les contrôles faisables sans identifiant. **Les droits côté serveur ne sont pas encore validés** : les contournements avec une session (1002, 1004) restent à jouer par l'équipe (`a-jouer-par-l-equipe.md`).

---

### ANO-004 — Le message « Ce rejet laisse N collaborateurs sans manager » n'existe pas
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : https://gouvernance-it-projet.vercel.app · `main` @ `1a01be4` (constat par lecture du code `src/lib/libelles.ts` et `src/lib/import/decisions.ts` ; aucun libellé de ce type ; le README le reconnaît : « L'encadré « ce rejet laisse N collaborateurs sans manager » (R-03) n'est pas encore affiché »)
- **Rôle / compte** : RH_ADMIN 1091 (à confirmer en jouant le cas)
- **Étapes** : 1. Sur un environnement de test **vide**, importer `docs/recette/csv-pieges/C10-taux-80-1024-manager.csv` → 1024 passe en incohérence, ses 6 subordonnés directs sont importés. 2. Ouvrir la ligne 1024 dans « Incohérences à traiter ». 3. Cliquer « Rejeter la ligne », choisir un motif.
- **Attendu** : avant le rejet, un message prévient « Ce rejet laisse 6 collaborateurs sans manager : 1018, 1020, 1022, 1023, 1025, 1027 », avec confirmation ; l'information est tracée (RG-GTA-35 pt 4 et critère d'acceptation 3 ; D-036 pt 7).
- **Obtenu** : (lecture du code) aucun avertissement ; le rejet s'enregistre sans prévenir. À confirmer en jouant le cas.
- **Gravité** : **Majeure** (critère d'acceptation d'une règle validée non satisfait ; sans conséquence sur les droits)
- **Statut** : Ouverte
- **Règle** : RG-GTA-35, D-036 pt 7 (réf. TC-IMP-35.3)

### ANO-005 — « Import interrompu : aucune donnée n'a été enregistrée » peut être faux (pas de « tout ou rien »)
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : `main` @ `1a01be4` (lecture de `src/lib/import/persistance.ts`, `enregistrerImport` ; `src/lib/libelles.ts` l. 214-215 ; README « Limites connues »)
- **Rôle / compte** : RH_ADMIN 1091
- **Étapes** : 1. Lancer un import qui échoue **après** l'écriture des fiches (erreur technique réseau/base sur l'étape « comptes » ou « journal »). 2. Lire le message et l'état de la base.
- **Attendu** : tout ou rien : « Import interrompu, aucune donnée enregistrée » et base **inchangée** (RG-GTA-02, cas limite « Erreur technique au milieu de l'enregistrement → rien n'est enregistré » ; matrice I-03 « tout ou rien en cas d'erreur technique »).
- **Obtenu** : le code écrit les fiches, puis les lignes d'incohérence, les rejets, les anomalies, le journal et les comptes **dans des appels séparés, sans retour arrière** ; en cas d'erreur, l'import est seulement marqué « Interrompu ». Le message affiché affirme pourtant « aucune donnée n'a été enregistrée. Votre base est restée dans l'état d'avant l'import » : **trompeur** si l'erreur survient après l'écriture des fiches. Limite connue du README, mais **aucune décision D-xxx** ne l'accepte.
- **Gravité** : **Majeure** (règle validée non respectée ; message faux). Atténuant : l'import est idempotent (relancer corrige l'état) ; risque faible pendant la démonstration.
- **Statut** : Ouverte
- **Règle** : RG-GTA-02 (cas limites), matrice I-03, CT-IMP-23 (compagnon). Pistes pour l'équipe/développeur (non appliquées par testeur-qa) : soit une décision D-xxx qui assume la limite **et** une correction du message (« Import interrompu. Relancez-le : l'état sera rétabli »), soit un enregistrement transactionnel (fonction SQL).

### ANO-001 — Un message technique cite des noms de variables secrètes (présent dans un script public)
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : https://gouvernance-it-projet.vercel.app · `main` @ `1a01be4`
- **Rôle / compte** : visiteur sans compte (lecture des fichiers JavaScript publics) ; RH_ADMIN pour voir le message
- **Étapes** : 1. `curl https://gouvernance-it-projet.vercel.app/connexion`, relever les scripts `/_next/static/...js`. 2. Télécharger le script d'ID `3gl-pxc43jzcd.js` (valeur du moment) et chercher `SUPABASE_SERVICE_ROLE_KEY`. 3. Même constat dans `docs/recette/preuves/controles-sans-connexion.txt`.
- **Attendu** : aucun nom de secret ni de variable interne dans ce qui est téléchargé par un visiteur ; message compréhensible par un non-développeur (RG-GTA-29, CT-IMP-14 : « rien trouvé » ; CLAUDE.md §11 pt 7).
- **Obtenu** : le texte « … le serveur n'est pas configuré pour enregistrer (variables SUPABASE_SERVICE_ROLE_KEY ou DEMO_PASSWORD absentes) … » (`IMPORT.indisponible`, `src/lib/libelles.ts` l. 219) est embarqué dans le script public. **Aucune valeur** n'est exposée (aucun `sb_secret_`, aucun jeton) : c'est seulement un nom de variable.
- **Gravité** : **Mineure** (information sur l'architecture, aucune clé ; message trop technique pour l'utilisateur)
- **Statut** : Ouverte
- **Règle** : CT-IMP-14 (esprit), CLAUDE.md §11

### ANO-002 — Salaire et date de naissance fautifs masqués dès l'écran de fin d'import (la règle les veut en clair à cet endroit)
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : `main` @ `1a01be4` (lecture de `persistance.ts` : `masquerAnomalie` appliqué avant l'écriture de `anomalies_import` ; README « Limites connues »)
- **Rôle / compte** : RH_ADMIN 1091
- **Étapes** : 1. Importer `B08-salaire-abc-1004.csv`. 2. Sur le rapport affiché à la fin, lire la valeur de la ligne 5.
- **Attendu** : « abc » **en clair** sur l'écran de fin d'import, puis « valeur masquée » une fois le rapport rouvert depuis l'historique (RG-GTA-03 pt 6 et critère d'acceptation 4 ; D-026 QR-02 ; matrice I-04).
- **Obtenu** : (lecture du code et du README) « valeur masquée » dès la fin de l'import, jamais de valeur en clair. C'est **plus protecteur** que la règle, mais le critère d'acceptation tel qu'écrit échouera, et aucune décision D-xxx ne documente cet écart.
- **Gravité** : **Mineure** (écart de protection en faveur de la confidentialité ; l'équipe doit trancher : modifier la règle par une décision D-xxx, ou coder l'affichage en clair)
- **Statut** : Ouverte — **à arbitrer par l'équipe**
- **Règle** : RG-GTA-03, D-026 QR-02 (réf. TC-IMP-03.4, TC-DRT-21)

### ANO-003 — Les tentatives d'accès refusées ne sont jamais journalisées
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : `main` @ `1a01be4` (recherche dans `src/` : la table `tentatives_refusees` existe dans la migration mais aucune écriture ne la renseigne)
- **Rôle / compte** : MANAGER 1002 ou COLLABORATEUR 1004 (à confirmer en base après un accès refusé)
- **Étapes** : 1. Se connecter avec 1004, saisir `/administration/import` (refusé). 2. Consulter la table `tentatives_refusees` (tableau de bord Supabase).
- **Attendu** : une ligne « tentative refusée » (matrice §3.8 : « tentative refusée (recommandé) » ; `docs/rgpd/import-csv.md` §5.3, priorité basse).
- **Obtenu** : table vide (aucune écriture dans le code).
- **Gravité** : **Mineure** (recommandation de priorité basse, non exigée par le CDC)
- **Statut** : Ouverte
- **Règle** : matrice §3.8 ; rgpd import-csv §5.3

### ANO-006 — La déconnexion après 30 minutes repose sur un cookie que l'on peut supprimer
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : `main` @ `1a01be4` (lecture de `src/proxy.ts`)
- **Rôle / compte** : tout compte connecté (à confirmer en jouant le cas)
- **Étapes** : 1. Se connecter. 2. Supprimer le cookie `jules_activite` (outils du navigateur). 3. Attendre plus de 30 minutes sans action, puis recharger une page.
- **Attendu** : session fermée, retour à la connexion avec « session expirée » (D-038 pt 14, QR-16).
- **Obtenu** : (lecture du code) sans ce cookie, le calcul d'inactivité est sauté et la page se charge ; le cookie est remis à neuf. Il est `httpOnly` mais **non signé** ; la durée de vie de la session Supabase reste le seul garde-fou.
- **Gravité** : **Mineure** (il faut avoir déjà la session ; le risque visé par QR-16, un poste laissé ouvert, reste couvert tant que le cookie est présent)
- **Statut** : Ouverte — **à confirmer par un test réel** (TC-AUTH-17)
- **Règle** : D-038 pt 14 ; RG-GTA-29

---

## Observations (non comptées comme anomalies)

| N° | Observation | Source |
|---|---|---|
| OBS-01 | **Liste et fiche collaborateur non livrées** (seule la page « Moi » existe) : les critères d'acceptation qui parlent de « la fiche de 1001 », « la liste », « le filtre Inactifs » ne peuvent pas être joués tels quels ; ils sont vérifiés par le rapport d'import ou restent à jouer après la livraison. | `src/app/(app)/` |
| OBS-02 | Aucun en-tête `Content-Security-Policy` ni `Permissions-Policy` (les 5 autres en-têtes sont présents). Non exigé par les règles ; recommandé pour la section RGPD du rapport final. | `preuves/controles-sans-connexion.txt` |
| OBS-03 | README (« 88 tests », « 89 tests ») : la suite en compte **92** au 18/11/2026. | `npm test` |
| OBS-04 | Le message de connexion ajoute « Vérifiez votre e-mail professionnel et votre mot de passe. » après « Identifiant ou mot de passe incorrect. » : identique pour e-mail inconnu et mot de passe faux, donc conforme à la matrice §2. | `preuves/connexion-390-mauvais.png` |
| OBS-05 | Sur une base **vide**, rejeter la ligne d'un manager (ex. 1002, `B03`) met ses subordonnés directs en incohérence « Manager 1002 introuvable » : conforme à RG-GTA-22 (manager rejeté dans le même fichier), à expliquer à la démo. Sur la base en ligne (déjà chargée), pas d'effet. | `preuves/moteur-local.txt` |
| OBS-06 | `/deconnexion` accepte une requête GET sans session et renvoie vers la connexion ; sans effet de sécurité (cookies `SameSite=Lax`). | test en ligne |
| OBS-07 | Les messages sont encore au **vouvoiement** (lot de tutoiement QJ-01 non validé) : normal, voir README. | README |
| OBS-08 | **Aucun test sur la lecture directe de la base** n'a pu être exécuté : l'adresse du projet Supabase n'est ni dans le dépôt ni dans les pages publiques (comportement attendu). Script prêt : `scripts/rls-lecture-directe.sh`. | `pv-import-ronde-1.md` |

---

## Lot final (20/11/2026, recette locale, `main` @ `2b8a320`)

### ANO-JUL-01 — « Comment exporter les offres ? » est traitée comme une demande de données
- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Étapes** : poser la question à `comprendre()` en RH (vue RH) et en COLLABORATEUR (script d'observation).
- **Attendu** : une fiche d'explication (« comment »), comme pour « Comment poser un congé ? ».
- **Obtenu** : intention de données `RECRUTEMENTS_EN_COURS` (liste des offres) ; idem « comment exporter les candidats » (`CANDIDATS_ATTENTE_ENTRETIEN`). Hors RH : réponse neutre, sans fuite.
- **Gravité** : **Mineure** · **Statut** : Ouverte

### ANO-DEB-01 — Migration 20261127000001 sans test SQL, et recherche refusée tant qu'elle n'est pas appliquée
- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Constat** : `consommer_debit_glissant` n'est exécutée par aucun test (seulement listée dans `controle-migrations.sql`) ; `recherchePermise` refuse toute recherche si l'appel échoue (choix prudent, voulu).
- **Attendu** : fenêtre de 60 s glissantes (RG-FIL-17, ANO-FIL-02) prouvée sur base réelle ou de test.
- **Obtenu** : seule la logique TypeScript est testée (`tests/filtre-services.test.ts:305`) ; effet de bord sur la base en ligne : migration 20 oubliée = barre de recherche inutilisable.
- **Gravité** : **Mineure** (documentée dans `demo-en-ligne.md`) · **Statut** : Ouverte

## Tâches d'outillage (orchestrateur, 23/11/2026)

> Ajoutée par l'orchestrateur, à partir d'un constat du dépôt. Le registre est tenu par testeur-qa : cette section peut être déplacée dans un fichier dédié si l'équipe le préfère. **Validée par l'équipe le 23/11/2026** (décision D-119) : prête à être prise en charge par developpeur.

### ANO-OUT-01 — Les fichiers `*.test.ts` de `docs/recette/scripts/` ne sont pas lancés par `npm test`
- **Date / source** : 23/11/2026 · orchestrateur (constat du dépôt ; validée par l'équipe le 23/11/2026, décision D-119)
- **Version testée** : branche `claude/blissful-lovelace-k2mcli` (PR n°11)
- **Rôle / compte** : sans objet (outillage)
- **Étapes** : lancer `npm test` ; `vitest.config.mts` ne lit que `tests/**/*.test.{ts,tsx}`.
- **Attendu** : chaque vérification de recette automatisable est lancée par `npm test`, ou signalée « non rejouée automatiquement ».
- **Obtenu** : les 13 fichiers suivants ne sont jamais lancés :
  - `copilote-formulations.test.ts`
  - `exports-absences.test.ts`
  - `exports-action.test.ts`
  - `exports-candidats.test.ts`
  - `exports-entretiens.test.ts`
  - `exports-import-formules.test.ts`
  - `filtres-recette.test.ts`
  - `migrations-rejeu.test.ts`
  - `module-c-contournements.test.ts`
  - `retours-d096-droits-suivi.test.ts`
  - `tdb-rh-jules.test.ts`
  - `tdb-rh-recette.test.ts`
  - `vivier-recette.test.ts`
- **Gravité** : Mineure (outillage de recette ; aucun droit ni scénario de démonstration n'en dépend directement)
- **Statut** : Ouverte
- **Prise en charge** : developpeur, prête (validée par l'équipe le 23/11/2026, D-119)

**Tâche pour developpeur** :
1. Rattacher ces 13 fichiers à Vitest, soit en élargissant `include` dans `vitest.config.mts`, soit en les déplaçant dans `tests/`. Si on les déplace, corriger leurs imports relatifs.
2. Lancer `npm test` et noter le résultat complet. Un échec se signale, il ne se masque pas : aucun test n'est désactivé ni retiré pour passer au vert.
3. Ne pas modifier `docs/recette/` (territoire de testeur-qa).
4. Commit en français, selon les règles du projet, sur la branche de travail indiquée.
5. Compte rendu en langage non technique : nombre de fichiers rattachés, résultat de `npm test`, échecs éventuels.

Le développeur ne déclare pas cette tâche terminée. Testeur-qa vérifie, puis l'équipe valide.

---

## Site carrière public (27/11/2026, recette locale, `0c1ba4d` à `120322c` puis D-123 `3835769`, `df5216f`)

> Plan : `plan-site-carriere.md` ; procès-verbal : `pv-site-carriere-local.md`. Code module : **ANO-CAR** (nouveau code, signalé à l'orchestrateur). Aucune anomalie n'a été constatée en ligne : la recette en ligne n'est pas faite (migrations non appliquées).

| Gravité | Ouvertes | Détail |
|---|---|---|
| Bloquante | **0** | — |
| Majeure | **3** | ANO-CAR-03 (corrigée, vérifiée par les tests automatiques, rejeu en ligne à faire), 05, 13 (décision en attente) |
| Mineure | **7** | ANO-CAR-06 à 12 |
| Corrigées, vérifiées en local | 3 | ANO-CAR-01, 02 (à fermer après la recette en ligne), 04 (fermée le 28/11/2026) |

### ANO-CAR-01 — Une candidature sans CV, ou avec un fichier de 0 octet, est acceptée et crée une carte sans CV (D-123)
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : visiteur anonyme
- **Étapes** : 1. Instance locale avec dépôt actif et base factice (`docs/recette/scripts/carriere-base-factice.mjs`). 2. Ouvrir `/carrieres/<référence>/postuler`, remplir nom, prénom, e-mail, cocher la case, ne choisir aucun fichier, attendre 4 s, « Envoyer ». 3. Variante : `node docs/recette/scripts/carriere-contournements.js` (appel direct sans champ CV ; fichier de 0 octet).
- **Attendu** : Refus côté serveur « Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature. », rien d'enregistré, saisie conservée (RG-CAR-06 point 1, D-123 ; CT-CAR-31, 32, 33)
- **Obtenu** : Sur `120322c` : écran « Candidature reçue » et carte créée sans CV (`p_cv_chemin` nul) ; un fichier de 0 octet était ignoré par l'action. **Après `3835769`** : refus avec le message exact, aucune carte, même réponse pour un e-mail déjà reçu et un e-mail neuf (CV contrôlé avant le doublon) ; vérifié en local (interface et envoi direct)
- **Gravité** : Majeure (la fiche CT-CAR-31 de rgpd-securite la classe Bloquante pour un contrôle seulement visuel)
- **Statut** : Ouverte → Corrigée (3835769) → **Vérifiée en local le 27/11/2026** ; à fermer après la recette en ligne

### ANO-CAR-02 — D-123 non codé : texte d'information version 1 « CV facultatif » et message M-CAR-15 absent
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : visiteur anonyme
- **Étapes** : 1. Ouvrir le formulaire et lire « Ce que nous recevons ». 2. Envoyer sans CV.
- **Attendu** : Texte version 2 « CV en PDF (obligatoire, 2 Mo au plus) » ; message M-CAR-15 ; carte en version 2 (RG-CAR-08 point 1 c, CT-CAR-34)
- **Obtenu** : Sur `120322c` : version 1 « facultatif », aucun message. **Après `3835769`** : texte v2 affiché (formulaire et mentions), message M-CAR-15 exact, carte transmise en version 2, version forcée à 1 refusée. Reste hors périmètre : suppression du CV seul (CT-CAR-35, 36) = **non implémenté, décision de l'équipe en attente**
- **Gravité** : Majeure
- **Statut** : Ouverte → Corrigée (3835769) → **Vérifiée en local le 27/11/2026** ; table réelle et migration `20261128000002` à vérifier en ligne

### ANO-CAR-03 — Aucune rectification du nom, prénom, e-mail, téléphone d'une candidature du site
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : RH_ADMIN 1091
- **Étapes** : 1. Lister les actions de `src/app/(app)/recrutement/actions.ts`. 2. Ouvrir la fiche d'une carte « Site carrière » : seul le remplacement du CV existe.
- **Attendu** : Le RH_ADMIN corrige les données et la modification est tracée (RG-CAR-18 point 5, matrice CAR-11, CT-CAR-11 « rectifier ») ; droit de rectification de l'article 16
- **Obtenu (27/11, avant D-124)** : Aucune action de rectification ; la seule correction possible est de supprimer la candidature (le candidat redépose, l'historique et la date d'origine sont perdus). CT-CAR-11 et RG-CAR-18 critère g ne sont pas vérifiables
- **Gravité** : Majeure (règle non réalisable dans l'application ; à arbitrer par l'équipe : simplification assumée ou développement)
- **Statut** : Ouverte → Corrigée (6f343c2, D-124) → **Vérifiée par les tests automatiques le 28/11/2026** (181 tests `tests/carriere-*`, dont `carriere-demandes*`) ; **pas fermée** : rejeu à faire en ligne avec les sessions de 1091, 1002, 1094, 1004 et appel direct

- **Constat du 28/11/2026** : action RH_ADMIN « Corriger les coordonnées » ajoutée (SC-10a) : mêmes contrôles que le formulaire public refaits côté serveur ; historique et journal avec les seuls noms des champs ; refus neutre pour manager rattaché, autre manager, collaborateur, RH en vue manager ou collaborateur, autre source ; fonction `car_rectifier` réservée à la clé de service. Choix par défaut appliqués et non validés : doublon d'e-mail refusé (QU-CAR-27), rectification permise pour Refusé et Intégré (QU-CAR-28) : **décision en attente**.

### ANO-CAR-04 — Texte d'information publié avec « [à renseigner par l'équipe…] » (hébergeurs, région) alors que le dépôt est ouvert
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : visiteur anonyme
- **Étapes** : 1. Démarrer l'instance avec `CARRIERE_DEPOT_ACTIF`, `CARRIERE_RESPONSABLE`, `CARRIERE_EMAIL_RH`, `CARRIERE_SECRET` seulement (valeurs fictives). 2. Ouvrir le formulaire. 3. Lire « Qui les héberge ».
- **Attendu** : Texte d'information complet avant toute collecte, ou dépôt fermé tant que hébergeurs et région ne sont pas renseignés (RG-CAR-08 point 1, QRC-16)
- **Obtenu** : Le dépôt s'ouvre ; le texte montre trois fois le texte entre crochets à la place des deux hébergeurs et de la région (`configCarriere` n'exige que 4 variables). Conforme à « jamais de faux nom », mais le candidat n'est pas informé
- **Gravité** : Majeure
- **Statut** : Ouverte → Corrigée (6aac164, D-124) → **Vérifiée en local le 28/11/2026** → **Fermée** (à reconfirmer lors de la recette en ligne avec les 7 variables)
- **Constat du 28/11/2026** : le dépôt ne s'ouvre que si l'interrupteur, le responsable, l'adresse RH, l'hébergeur du site, l'hébergeur de la base, la région et le secret sont renseignés. Neuf configurations rejouées (chaque variable retirée, interrupteur à « non », région faite d'espaces) : même écran « Le dépôt de candidature n'est pas ouvert pour le moment. Revenez nous voir un peu plus tard. », aucun crochet sur le formulaire, la fiche d'offre ni les mentions légales, aucun nom de variable exposé.

### ANO-CAR-05 — Migrations non appliquées : fiche candidat et statistiques du module B existant en erreur ; dépôt refusé sans la migration 20261128000002
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : RH_ADMIN 1091 ; visiteur
- **Étapes** : **Non exécuté** (lecture de code) : 1. Déployer le code sans appliquer `20261128000001`. 2. Ouvrir une fiche candidat (RH) puis « Statistiques ». 3. Déployer sans `20261128000002` et envoyer une candidature.
- **Attendu** : Aucune régression du module B tant qu'une migration manque, ou procédure imposant « migrations puis déploiement » (README, `demo-en-ligne.md`)
- **Obtenu** : `fiche.ts` sélectionne `message_candidat, info_acceptee_le, info_version, reference_candidature` pour toutes les cartes, `statistiques.ts` lève une erreur si `carriere_traces_anonymes` manque ; sans la version 2 en base, le dépôt répond « problème » (la version courante n'existe pas). À confirmer en ligne
- **Gravité** : Majeure (devient Bloquante si le code est déployé avant la migration : le scénario du module B est cassé)
- **Statut** : Ouverte
- **Mise à jour 28/11/2026** : **quatre** migrations sont désormais à appliquer avant le déploiement (`20261128000001` à `20261128000004`). Sans la version 3 du texte d'information (migration 3), tout dépôt est refusé ; sans la migration 4, les actions de rectification et de suppression du CV échouent. Toujours **non exécuté** (lecture de code) ; à rejouer en ligne.
- **Mise à jour 30/11/2026 (D-139)** : les quatre migrations sont **appliquées sur la base de prod avant tout déploiement du code** (contrôle après coup : 5 tables `carriere_*` avec RLS, textes v1 à v3, référence publique sur les 5 offres, 14 fonctions `car_*` fermées à anon et authenticated). L'ordre « migrations puis déploiement » est donc respecté pour cette mise en ligne. **Statut proposé : Corrigée (D-139), à vérifier en ligne** (fiche candidat et statistiques du module B après le déploiement), puis Fermée.

### ANO-CAR-06 — Formulaire inutilisable sans JavaScript
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : visiteur anonyme
- **Étapes** : 1. Playwright avec `javaScriptEnabled: false`. 2. Ouvrir le formulaire, remplir, cocher, « Envoyer ».
- **Attendu** : Formulaire utilisable : seuls compteur, résumé d'erreurs, copie et aide au fichier exigent un script (maquette §12)
- **Obtenu** : La page se recharge en GET (`?cv=&site_web=`), la saisie est perdue, aucun appel à la base ; aucune donnée personnelle dans l'adresse (les champs n'ont pas d'attribut `name`)
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-CAR-07 — Aucune limite ni cache en lecture sur la liste et les fiches publiques
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : visiteur anonyme
- **Étapes** : 1. `seq 1 200 | xargs -P 20 -I{{}} curl -s -o /dev/null http://<hôte>/carrieres`. 2. Compter les appels reçus par la base factice.
- **Attendu** : Limitation sans plantage au-delà d'un seuil généreux ou cache court (CT-CAR-23, QRC-19, rgpd §6)
- **Obtenu** : 200 réponses 200 en 1,5 s et 200 appels à la base ; ni 429 ni cache. Pas de plantage
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-CAR-08 — Personne au vivier : purge et effacement à la demande suspendus (cas non prévu par la spécification)
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : RH_ADMIN 1091 ; système
- **Étapes** : 1. Lire `src/lib/carriere/purge.ts` (`auVivier`). 2. Test `tests/carriere-service.test.ts` (« une personne au vivier : l'effacement est refusé »).
- **Attendu** : Comportement défini par la spécification (RG-CAR-17, 18 et RG-VIV)
- **Obtenu** : Effacement refusé (« Retire-la d'abord du vivier ») ; la purge ignore la carte tant que la fiche du vivier existe, sans plafond si elle est renouvelée. Question à trancher par rh-metier et l'équipe
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-CAR-09 — La tâche de purge s'exécute aussi en environnement de démonstration
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : système
- **Étapes** : Lire `src/app/api/cron/carrieres-purge/route.ts` : `CARRIERE_DEMO` n'est pas lu.
- **Attendu** : Données de démonstration non soumises à la purge réelle (RG-CAR-21 point 4)
- **Obtenu** : La purge s'applique aux cartes « Site carrière » de la démonstration comme au réel (sans effet visible avant 2028)
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-CAR-10 — Message « Ce champ contient un caractère qui n'est pas accepté » absent de la maquette
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : visiteur anonyme
- **Étapes** : Saisir un caractère de contrôle (U+0007) dans « Nom », envoyer ; comparer à la liste M-CAR.
- **Attendu** : Messages issus de la liste unique de la maquette
- **Obtenu** : Message affiché correctement, mais ajouté par le développeur (`messages.ts` le dit lui-même) : à valider par ux-ui
- **Gravité** : Mineure
- **Statut** : Ouverte
- **Mise à jour 28/11/2026 (D-124, point b)** : le même message existe aussi dans le jeu RH (tutoiement, « … Retire-le. », `messages-rh.ts`), également absent de la maquette. À valider par ux-ui pour les deux jeux.

### ANO-CAR-11 — Les écritures POST, PUT, DELETE, PATCH sur les pages publiques répondent 200 au lieu de 405
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : visiteur anonyme
- **Étapes** : `curl -X DELETE -d x=1 http://<hôte>/carrieres` (idem sur la fiche, le formulaire, les mentions).
- **Attendu** : 405 : toute route publique est en lecture seule sauf le dépôt (rgpd CAR-01, PB-12)
- **Obtenu** : HTTP 200 et la page ; aucun effet de bord observé
- **Gravité** : Mineure
- **Statut** : Ouverte

### ANO-CAR-12 — Les critères de RG-CAR-07, 10, 17 et 18 contredisent les arbitrages D-122 appliqués dans le code (écart documentaire)
- **Date / testeur** : 27/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : exécution locale (base factice), code `0c1ba4d` à `120322c` ; rejeu après D-123 sur `3835769` et `df5216f` ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : RH_ADMIN 1091 ; visiteur
- **Étapes** : Comparer : RG-CAR-07 critère 2 (« arrêt maladie » toléré), RG-CAR-10 point 3 (phrase de doublon seulement en cas de doublon), RG-CAR-17 critère 2 (dates exactes), RG-CAR-18 critère 3 (Intégré refusé) au comportement.
- **Attendu** : Règles et critères alignés sur D-122 (l'avis de rgpd-securite s'applique)
- **Obtenu** : Le code applique l'avis rgpd (refus de « arrêt maladie », phrase de doublon toujours affichée, trace au mois, effacement partiel d'un candidat « Intégré ») ; le texte des règles n'a pas été mis à jour. À aligner par rh-metier
- **Gravité** : Mineure (documentaire)
- **Statut** : Ouverte

- **Mise à jour 28/11/2026** : D-124 n'est repris que dans la maquette ; `docs/regles/site-carriere.md` et `docs/rgpd/site-carriere.md` ne mentionnent ni la rectification (RG-CAR-18 point 5 reste « le RH_ADMIN corrige »), ni l'ouverture conditionnée du dépôt, ni le texte version 3, ni le contact RH ; CT-CAR-35 et 36 y sont écrits pour D-123. À aligner par rh-metier et rgpd-securite.

### ANO-CAR-13 — Un manager rattaché peut ajouter ou remplacer le CV (fichier ou lien) d'une carte « Site carrière », même après l'effacement du CV demandé par le candidat
- **Date / testeur** : 28/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : lecture de code et tests automatiques, code `6f343c2` (D-124) ; pas d'URL (migrations non appliquées)
- **Rôle / compte** : MANAGER rattaché 1002 (appel direct)
- **Étapes** : 1. Lire `src/lib/recrutement/fiche.ts` : `definirCvFichier` et `definirCvLien` contrôlent `droitSurCarte(ctx, carteId, "cv_ecriture")`, qui accepte le manager rattaché. 2. Le test existant `tests/recrutement-fiche.test.ts` (ligne 65, `definirCvFichier(mgr, …)` renvoie `ok`) le confirme pour un manager. 3. En ligne : avec la session de 1002, après une suppression du CV seul par 1091 sur une carte « Présélectionné », appeler `actionFichierCv` (ou `actionLienCv`) avec la carte.
- **Attendu** : seule la personne RH_ADMIN peut ajouter ou remplacer le CV d'une carte « Site carrière » (matrice rgpd CAR-11 « rectifier / remplacer le CV : RH_ADMIN seul » ; maquette SC-10b : « Ajouter un CV (PDF) » réservé au RH_ADMIN, absent pour le manager). Droit contrôlé côté serveur, pas seulement par le masquage du bouton (CLAUDE.md §3)
- **Obtenu** : le bouton est masqué au manager (test d'écran), mais l'action serveur reste ouverte : un manager rattaché peut remettre un fichier ou un lien sur une carte dont le candidat a fait effacer le CV (cartes non finales seulement ; `rec_definir_cv` refuse Refusé et Intégré). Comportement hérité du module B (RG-REC-18), non réexaminé pour les cartes du site. **Non rejoué avec une vraie session**
- **Gravité** : **Majeure** (règle métier contraire à la matrice des droits ; devient Bloquante si l'équipe tient la matrice pour un droit)
- **Statut** : Ouverte, **décision en attente** de l'équipe : restreindre ces deux actions au RH_ADMIN pour la source « Site carrière », ou accepter le comportement du module B et corriger la matrice

### ANO-ENT-01 — Jules décrit un bouton « Ajuster » qui n'existe pas (sujet J-ENT-33)
- **Date / testeur** : 29/12/2026 · recette externe finale du module C (autre IA), ligne 16 et 39
- **Version testée** : aperçu Vercel du 29/12/2026
- **Rôle / compte** : RH_ADMIN (Isabelle LEFEVRE), Jules « Comment corriger la position d'une personne dans la grille des talents ? »
- **Obtenu** : la réponse disait « choisis Ajuster » alors que l'écran propose « Corriger » dans le sous-onglet de saisie réservé à la RH.
- **Gravité** : Mineure
- **Statut** : **Corrigée** (texte de J-ENT-33 ; tests des sujets Jules verts), à revérifier sur l'aperçu suivant.

### ANO-CAL-01 — « Fermer » ne ferme pas la nouvelle réunion
- **Date / testeur** : 29/12/2026 · Éloïse SCHMIT, aperçu de la PR 499
- **Obtenu** : le panneau reste affiché après « Fermer ». Reproduit : la fermeture attendait la fin du recalcul du calendrier.
- **Gravité** : Mineure
- **Statut** : **Corrigée** (D-709), à revérifier sur l'aperçu.

### ANO-CAL-02 — Déconnexions pendant l'utilisation
- **Date / testeur** : 29/12/2026 · Éloïse SCHMIT, aperçu de la PR 499
- **Obtenu** : retour à la page de connexion en naviguant, entre autres autour de « Planifier ».
- **Constat** : les journaux Supabase montrent des déconnexions globales répétées des comptes de démo ; l'action qui les déclenche n'est pas identifiée. Non reproduite.
- **Gravité** : Majeure
- **Statut** : **Corrigée** sur la branch `fix/keep_other_sessions_open_on_logout` (ANO-SES-01, D-714), à vérifier après son merge.

### ANO-CAL-03 — Semaine à 768 px : libellé du module coupé, titre invisible
- **Date / testeur** : 29/12/2026 · contrôle externe, aperçu de la PR 499
- **Gravité** : Majeure
- **Statut** : **Corrigée** (D-710), à revérifier sur l'aperçu.

### ANO-CAL-04 — Semaine ou jour sans événement : aucun message sur ordinateur
- **Date / testeur** : 29/12/2026 · contrôle externe, aperçu de la PR 499
- **Gravité** : Mineure
- **Statut** : **Corrigée** (D-710), à revérifier sur l'aperçu.

### ANO-CAL-05 — Nouvelle réunion : focus perdu à la fermeture ; Échap ferme la fenêtre au lieu de la liste des invités
- **Date / testeur** : 29/12/2026 · contrôle externe, aperçu de la PR 499
- **Gravité** : Mineure
- **Statut** : **Corrigée** (D-710), à revérifier sur l'aperçu.

### ANO-CAL-06 — Jour courant proche de l'anneau de focus ; nom accessible sans le module sur un bloc court
- **Date / testeur** : 29/12/2026 · contrôle externe, aperçu de la PR 499
- **Gravité** : Mineure
- **Statut** : **Corrigée** (D-710), à revérifier sur l'aperçu.

### ANO-CAL-07 — « Mon équipe » : le type de l'absence d'autrui est visible
- **Date / testeur** : 29/12/2026 · contrôle externe, aperçu de la PR 499
- **Gravité** : Majeure
- **Statut** : **Corrigée** (D-710), à revérifier sur l'aperçu.

### ANO-CAL-08 — Puces d'absence coupées avant « Absent(e) » (mois et semaine)
- **Date / testeur** : 29/12/2026 · contrôle externe (2e passe), aperçu de la PR 499
- **Gravité** : Mineure
- **Statut** : **Corrigée** (nom puis statut sur deux lignes), à revérifier sur l'aperçu.

### ANO-SES-01 — Déconnexions pendant l'utilisation
- **Date / testeur** : 29/12/2026 · Éloïse SCHMIT
- **Obtenu** : « Session expirée » ou retour à la connexion alors qu'on utilise l'application.
- **Cause** : toute déconnexion ou expiration fermait TOUTES les sessions du compte (journaux Supabase : `logout?scope=global`) ; le minuteur d'un onglet oublié ignorait les autres onglets.
- **Gravité** : Majeure
- **Statut** : **Corrigée** (D-714), à vérifier avec deux navigateurs sur le même compte.

### ANO-ENT7-01 — Objectifs : le manager n'est pas notifié d'une mise à jour à valider (7e passe, anomalie 1)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Obtenu** : aucune ligne dans la cloche ni l'historique quand le collaborateur propose une mise à jour ; seul le bloc « Mises à jour à valider » de Mon équipe → Objectifs la signale.
- **Gravité** : Majeure (selon le testeur)
- **Statut** : **Corrigée** (RG-ENT-104, D-724, validée par Éloïse le 02/01/2027), à revérifier sur l'aperçu.

### ANO-ENT7-02 — Objectifs : commande de refus introuvable depuis Mon équipe (7e passe, anomalie 2)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Obtenu** : le bloc « Mises à jour à valider » n'offre que « Valider les mises à jour sélectionnées », sans refus, motif ni valeur proposée.
- **Cause (lecture du code)** : le refus avec motif existe (RG-ENT-41) dans « Entretiens et objectifs » de la fiche de la personne, volet « Compétences et talent » ; la fiche s'ouvre sur le volet « Identité » et Mon équipe ne renvoie pas vers elle.
- **Gravité** : Majeure (accès) ; règle déjà codée.
- **Statut** : **Corrigée** (RG-ENT-104 : « Refuser » avec motif, valeur proposée et commentaire dans le bloc ; validée par Éloïse le 02/01/2027), à revérifier sur l'aperçu.

### ANO-ENT7-03 — Objectifs : le collaborateur change le statut sans validation (7e passe, anomalie 3)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Obtenu** : « Suivi de l'objectif » (Non démarré, En cours, Atteint, Non atteint) enregistré tout de suite par le collaborateur.
- **Cause** : **conforme au CDC §8.4** (« MANAGER et COLLABORATEUR peuvent mettre à jour le statut ») et à RG-ENT-15 (Validée le 29/12/2026). Seule la phrase de RG-ENT-41 (« l'évaluateur confirme le statut final ») prête à confusion : elle vise le passage automatique à « Atteint » à 100 %, qui n'a pas lieu.
- **Gravité** : aucune (non retenue comme défaut ; le testeur l'avait classée Majeure)
- **Statut** : **Non retenue** ; reformulation de RG-ENT-41 à proposer à Éloïse (règle Validée : son accord d'abord). Bloquer le collaborateur contredirait le CDC.

### ANO-ENT7-04 — Tableau de suivi de campagne : pas d'indice de défilement visible (7e passe, anomalie 4)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Obtenu** : clientWidth 943 px, scrollWidth 975 px, aucune ombre de bord relevée. Le dégradé de la 6e passe existait (propriété `background`) mais il était trop discret.
- **Gravité** : Mineure
- **Statut** : **Corrigée** (ombre 32 % sur 1,4 rem, vérifiée sur une page de test), à revérifier sur l'aperçu.

### ANO-ENT7-05 — Historique des notifications : « Choisis la date » reste « (À faire) » (7e passe, anomalie 5)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Cause** : le suffixe « (À faire) » décrit le type de la notification à sa réception (page Historique, commune à tous les modules), pas son état.
- **Gravité** : Mineure
- **Statut** : **Corrigée** sur demande d'Éloïse (02/01/2027) : un jour passé affiche « Reçue » ; « À faire » reste pour le jour même. Page commune, libellé seul modifié ; à revérifier.

### ANO-ENT7-06 — Rédaction : saisie perdue au rechargement (7e passe, anomalie 6)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Obtenu** : 414 caractères saisis, rechargement : champ vide, sans avertissement. Aucun brouillon automatique n'est prévu.
- **Gravité** : Mineure
- **Statut** : **Corrigée** sur demande d'Éloïse (02/01/2027) : une confirmation du navigateur s'affiche si on recharge ou ferme la page avec une saisie pas encore enregistrée (l'enregistrement automatique passe toutes les 2 minutes, RG-ENT-93). À revérifier.

### ANO-ENT7-07 — Historique d'un objectif : « Mise à jour validé / proposé / saisi » (7e passe, anomalie 7)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Gravité** : Mineure
- **Statut** : **Corrigée** (validée, proposée, refusée, saisie), à revérifier sur l'aperçu.

### ANO-ENT7-08 — PDF d'un entretien signé : colonne « Indicateur » coupée (7e passe, anomalie 8)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Cause** : l'indicateur était tronqué à 30 caractères (`slice`) au lieu de passer à la ligne.
- **Gravité** : Majeure (selon le testeur)
- **Statut** : **Corrigée** (retour à la ligne, test sur `couper`), à revérifier sur le PDF de l'entretien annuel 2026.

### ANO-ENT7-09 — PDF d'un entretien signé : cadres de signature vides (7e passe, anomalie 9)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Cause** : les deux cadres ne contenaient que le nom et « Date et signature » ; les actes enregistrés (Vu, Finalisé) étaient écrits au-dessus.
- **Gravité** : Majeure (selon le testeur)
- **Statut** : **Corrigée** (l'acte et sa date figurent dans le cadre ; le cadre reste signable à la main), à revérifier sur le PDF.

### ANO-ENT7-10 — Pilotage à 768 px : défilement horizontal, boutons « Relancer » coupés (7e passe, anomalie 10)
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Obtenu** : 784 px de contenu pour 753 px visibles.
- **Gravité** : Mineure
- **Statut** : **Corrigée** (la ligne passe à la ligne sous 1 024 px), à revérifier à 768 px.

### ANO-ENT7-11 — Rédaction à 768 px : champs trop étroits ; sous-titres de l'étape Rédaction contradictoires
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Obtenu** : « Indicateur de réussite » 290 px pour 310 à 401 px de texte ; sélecteur de note coupé (« 4 — Dépassé les atte ») ; étape « Rédaction — Formulaire à compléter » avec la pastille « Fait » chez Julie.
- **Gravité** : Mineure
- **Statut** : **Corrigée** (indicateur pleine largeur, note au-dessus du commentaire sous 1 024 px, sous-titre « Formulaire envoyé » une fois l'entretien soumis), à revérifier à 768 px.

### ANO-ENT7-12 — Préférences de style de la 7e passe
- **Date / testeur** : 02/01/2027 · contrôle externe (7e passe, production)
- **Statut** : traitées sur demande d'Éloïse.
  - « Il ou elle a reçu ta proposition » : **corrigée** (le nom de la personne).
  - « (validée par son évaluateur) » sur une mise à jour en attente : **corrigée** dans Mon équipe (« à valider par son évaluateur »).
  - Deux boutons « Exporter » identiques : **corrigée** (« Exporter les objectifs » et « Exporter les entretiens », nom accessible inchangé).
  - Bandeau « Enregistré. » qui reste : **corrigée** (s'efface au bout de 6 secondes).
  - « Rétablir l'affichage » laisse la recherche : **corrigée** (efface aussi la recherche du suivi de campagne).
  - Motif facultatif du refus de créneau : **laissée** (le libellé est cohérent avec la règle ; rendre le motif obligatoire serait une règle à décider).
  - Case du calendrier « 14:00 Ton entr… » coupée : **laissée** (module Calendrier, autre équipe).
  - Hors module C, **laissés** : visite guidée de l'accueil qui recouvre la cloche (4e et 6e passes) ; champ « Rechercher » sans libellé visible dans le panneau Filtres du composant commun de tableau.

## 8e passe du module C (02/01/2027, production)

Rapport : notes 9,2 / 8,6 / 8,3 / 8,2 (7ᵉ passe : 9,1 / 8,5 / 8,2 / 8,1). 7 corrections sur 9 acquises, RG-ENT-104 conforme de bout en bout, droits tenus.

| N° | Point | Verdict | Traitement (02/01/2027) |
|---|---|---|---|
| ANO-ENT8-01 | « Rétablir l'affichage » ne vide pas la recherche (A8, KO) | Cause trouvée : mon rappel `surRetablir` avait été posé au mauvais endroit (au masquage d'une colonne, pas au rétablissement) | **Corrigée** ; test de structure `entretiens-8e-passe-retablir` |
| ANO-ENT8-02 | Compteurs de la cloche : « dont 1 à répondre » sans ligne correspondante ; « (À faire) » gardé dans l'historique du jour | « À faire » du jour : conforme (l'historique garde le type de la notification à sa réception). Compteur : **non reproduit**, cause inconnue | **À revérifier** en 9ᵉ passe : relever l'identifiant de la ligne comptée |
| ANO-ENT8-03 | Aucune notification de réouverture chez la personne évaluée | Conforme à RG-ENT-103 (Validée) : le parcours de la personne montre « Rédaction » ; aucune notification n'est prévue | **Option A retenue par Éloïse (D-728)** : pas de notification ; le texte du panneau de l'évaluateur est reformulé |
| ANO-ENT8-04 | Le manager ne peut pas changer le statut d'un objectif de son équipe | **Écart au CDC §8.4** (« MANAGER et COLLABORATEUR peuvent mettre à jour le statut ») ; l'action serveur `majObjectif` l'autorise déjà à l'évaluateur, mais aucune commande n'existe à l'écran | **Corrigée** (D-727, accord d'Éloïse) : l'évaluateur change le statut depuis la fiche de la personne (bloc « Entretiens et objectifs »), comme le prévoit le CDC §8.4 (« depuis la fiche collaborateur ») ; à revérifier en 9ᵉ passe |
| ANO-ENT8-05 | Bouton « Vu et pris connaissance » reste « (en cours) » ~20 s | Le bouton disparaît maintenant dès l'action réussie, sans attendre le rechargement du panneau | **Corrigée** (la lenteur du chargement du panneau reste ; performance à surveiller) |
| ANO-ENT8-06 | Libellé « Réalisé (%) » sur un objectif en postes | Donnée de l'objectif (unité « % », cible 90 %) : le libellé reprend l'unité saisie ; le testeur a saisi des postes dans un taux | **Non retenue** |
| ANO-ENT8-07 | Refus sans motif : message loin du champ, champ non signalé | Message sous le champ, champ marqué en erreur | **Corrigée** |
| Style | « Il ou elle devra le relire » ; titre « Mises à jour à valider » pour un manager non évaluateur ; « 52.5 » ; PDF page 2 vide aux deux tiers ; messages de statut qui s'empilent ; commentaire de préparation sur une ligne ; cloche 2 contre 3 ; « Prochaine étape » du Proposé | | **Corrigés** : nom de la personne, titre « en attente », virgule française. **Laissés** : PDF (mise en page validée), messages empilés, préparation multi-ligne (champ validé), « Prochaine étape » (choix validé), cloche (voir 02) |

## 9e passe du module C (02/01/2027, production)

Rapport : **aucune anomalie** ; notes 9,4 / 8,7 / 8,6 / 8,3 (8ᵉ passe : 9,2 / 8,6 / 8,3 / 8,2). Acquis : « Rétablir l'affichage », texte de reprise de la main, décimales, statut d'objectif par le manager (D-727, écriture puis retour vérifiés), droits (autre manager, RH, collaborateur sans sélecteur), compteurs de la cloche justes sur 7 comptes (le badge montre le nombre « à répondre » quand il y en a, sinon le total : conception, pas un défaut ; ANO-ENT8-02 **close**).

- **Non testés faute de mise à jour en attente** (aucune n'existe, le brief interdisait d'en créer) : motif de refus vide, titres « en attente / à valider », « n % proposé » et « Refuser » dans Mon équipe ; clic sur « Vu ». Couverts par les tests automatiques et vus à la 7ᵉ et 8ᵉ passes.
- **Style corrigé** : les commentaires d'objectif et de préparation par compétence (et de notation) sont des zones de texte sur 2 lignes au lieu d'un champ d'une ligne tronqué.
- **Style laissé** : libellé de l'onglet « Compétences et talent » de la fiche (page commune à d'autres modules) ; sens du badge de la cloche (composant commun) ; « Mis à jour le » (ne distingue pas statut et avancement).
- **Donnée de démo** : l'historique de l'objectif « Taux de période d'essai validée » de Christophe FONTAINE contient deux lignes de la recette (« En cours → En cours » avec un commentaire sans apostrophes, puis les deux changements corrects). À garder ou à nettoyer avant la soutenance : décision d'Éloïse.
