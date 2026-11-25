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

## Constats du dépôt (orchestrateur, 23/11/2026, D-124)

> Ajoutée par l'orchestrateur à partir d'une lecture du code. Le registre reste tenu par testeur-qa ; cette entrée peut être reprise dans son format habituel. Aucune correction n'est appliquée à ce stade.

### ANO-IMP-01 — Date d'une correction affichée la veille entre 00 h et 1 h (hiver) ou 2 h (été), heure de Paris
- **Date / source** : 23/11/2026 · orchestrateur (lecture du code, `src/app/(app)/administration/import/rapports/[id]/page.tsx:80`)
- **Version testée** : branche `claude/blissful-lovelace-k2mcli`, commit `bc6d659`
- **Rôle / compte** : RH_ADMIN (écran de rapport d'import, avertissements corrigés)
- **Étapes** : corriger un avertissement d'un import, à une heure situé entre 00 h et 1 h (heure de Paris, hiver), puis ouvrir le rapport ou la page de correction.
- **Attendu** : « Corrigé le 23/11/2026 » (date de Paris, comme les autres dates de l'application).
- **Obtenu** : « Corrigé le 22/11/2026 ». La donnée stockée est exacte ; seul l'affichage est faux.
- **Cause** : la date affichée est tronquée à 10 caractères (`slice(0, 10)`) sur un horodatage `timestamptz`. Cette troncature donne la **date UTC**, pas la date de Paris.
- **Localisation** :
  - `src/app/(app)/administration/import/rapports/[id]/page.tsx:80` : `creeLe.slice(0, 10)` ;
  - `src/app/(app)/administration/import/rapports/[id]/corriger/[anomalieId]/page.tsx:41` : même troncature dans le message « déjà traité le … ».
- **Exemple** : correction faite le 23/11/2026 à 00 h 30 à Paris (UTC+1). Stockée `2026-11-22T23:30:00+00:00`, affichée « Corrigé le 22/11/2026 ».
- **Autres occurrences du même défaut** (à confirmer au moment de la correction) :
  - `src/lib/entretiens/carte-talent.ts:40` : `finaliseLe.slice(0, 10)` ;
  - `src/lib/entretiens/talents.ts:68` : `signeLe.slice(0, 10)` ;
  - `src/components/entretiens/ObjectifsBloc.tsx:62` et `:70`, et `src/components/entretiens/SuiviCampagne.tsx:70` : horodatages passés à `dateFr` de la variante V4, qui tronque de la même façon.
- **Correction proposée (non appliquée)** : convertir l'horodatage en date de Paris avant d'extraire la date, avec le même mécanisme que `dateDuJourParis`. Tests attendus : `2026-11-22T23:30:00Z` → `23/11/2026` ; `2026-11-23T10:00:00Z` → `23/11/2026` ; un horodatage en été (UTC+2).
- **Gravité** : **Mineure** (donnée exacte, affichage faux d'un jour, sur une fenêtre de 1 à 2 h par jour ; touche la traçabilité « Corrigé le »)
- **Statut** : Ouverte · **Prise en charge** : à arbitrer par l'équipe ; hors D-124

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
