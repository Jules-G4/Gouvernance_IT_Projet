# PV de recette locale — Lot C et reprises des lots A, B (18/11/2026)

- **Testeur** : testeur-qa (à faire confirmer par un membre de l'équipe) · **Version** : dépôt local, branche `claude/wonderful-ride-030mxc`, HEAD `65084c5` (commits `8d07b39` à `5d86100` + lot C `cf8d9c1`, `97820e2`, `f67f5b9`) · **Environnement** : local, **sans Supabase ni URL publique**.
- **Méthode** : `lint`, `test`, `build` ; relecture du code, des tests et des migrations ; rapprochement avec `pv-lots-a-b.md` (L-01 à L-08) et `pv-module-b-local.md` (1 à 10). Aucun écran connecté n'est rendu sans base : **aucune capture 390 px ou bureau**, rien n'a été joué en ligne.

## 1. Verdict : **Recette locale OK avec réserves** (pas « Recette OK » : rien en ligne, rien validé par l'équipe)

- `lint` OK · `test` **838/838** (44 fichiers) · `build` OK.
- Aucune anomalie Bloquante ou Majeure trouvée. 3 Mineures nouvelles. 2 mineures du module B restent non corrigées.
- La fonctionnalité n'est pas « terminée » (conditions 3 et 4 de la définition non remplies).

## 2. Contrôles du lot C

| Point | Résultat |
|---|---|
| Export CSV (6 tableaux) | OK par code et tests (`export-csv.test.ts`) : BOM UTF-8, `;`, dates JJ/MM/AAAA, décimale à la virgule, formules neutralisées par apostrophe (nombre négatif intact), refus total si colonne interdite, pas de colonne e-mail pour un manager, 6e export refusé (5 par 10 min), trace au format `csv`. |
| Migration `20261122000001` | OK : élargit la contrainte du journal à `xlsx`/`csv`, rejouable (`drop ... if exists` puis `add`). |
| Barre latérale à 3 états | Partiel : bouton unique accessible (`aria-label`, `aria-expanded`), mémorisation `localStorage`, barre du bas sans changement (règles CSS limitées à ≥ 1024 px). Mémorisation, clavier et mode compact **non testés** (un seul test). Voir N2 et N3. |
| Alerte « n candidatures dans Nouveau » | OK (`RappelEntretiens`, nombre seulement, pluriel géré). |
| Message de solde avec rôle du valideur (L-06) | OK, testé dans `coquille-barre.test.tsx`. |
| M1 « Inactif — embauche à venir le … » | OK sur la fiche et la liste RH (test `ecrans-collaborateurs`). |
| M2 offre Publiée | OK côté service **et** SQL (`REC_CHAMPS_MANQUANTS`, `REC_MANAGER_INVALIDE`), testé. `create or replace` conserve les droits d'exécution fermés. |
| M3 scénario CDC §7.6 | OK en test enchaîné (`recrutement-scenario-7-6.test.tsx`, 4 étapes) ; les actions serveur sont simulées et le rendu est statique : à rejouer en ligne. |

## 3. Statut des anomalies précédentes

| Anomalie | Statut | Preuve |
|---|---|---|
| L-01 repli : nom du valideur | **Corrigée** | `ce46102` |
| L-02 RH lisant le valideur d'un autre | **Corrigée** | `ce46102` |
| L-03 ligne « passe en Vue collaborateur » | **Corrigée** | `be19529` |
| L-04 cookie du message d'incohérence | **Corrigée** | `c9ec0a5` (à confirmer en ligne) |
| L-05 widget Agenda à 390 px | **Corrigée** | `79ee548` (visuel à confirmer en ligne) |
| L-06 rôle du valideur dans le message de solde | **Corrigée** | `f67f5b9`, test |
| L-07 lien vers `/agenda` | **Corrigée** | `f805672` |
| L-08 `.ics` | **Corrigée** | `f167e8c` |
| B-1 « embauche à venir » | **Corrigée** | `47cb80a`, test |
| B-2 offre Publiée vidée | **Corrigée** | `046c314`, tests service et SQL |
| B-3 scénario §7.6 et écrans non testés | **Partielle** | test enchaîné et tests de rendu ajoutés ; actions simulées, pas de clic ni de glisser-déposer, pas d'écran en ligne |
| B-4 RLS jamais testée avec le rôle `authenticated` | **Non corrigée** | aucun `set role` dans `recrutement-sql.test.ts` ; à jouer en ligne |
| B-5 `avecCtx` dans un fichier `use server` | **Corrigée** | `avec-ctx.ts` hors fichier d'actions |
| B-6 `ilike` avec jokers `_` et `%` | **Corrigée** | échappement dans `onboarding.ts` ; pas de test dédié |
| B-7 CV orphelin | **Corrigée** | `try/catch` avec suppression du fichier ; pas de test dédié |
| B-8 atomicité (branche `catch`, échec de `deleteUser`, double soumission) | **Non corrigée** | aucun test ajouté |
| B-9 test du jour férié vide | **Corrigée** | horloge fixée, avertissement exigé |
| B-10 trace PDF et champs longs | **Corrigée** | trace contrôlée, valeurs coupées à 68 caractères (test sur le poste) |

## 4. Migrations et pré-chargement

- **Ordre** : `20261117` → `20261118` → `20261119` ×2 → `20261120` ×4 → `20261121` ×2 → `20261122` ×2. Les dépendances sont respectées (`est_actif` en `20261117`, `journal_exports` en `20261120000003`, `rec_enregistrer_offre` en `20261121000001`).
- **Idempotence partielle** : `20261121000001` (`create table` sans `if not exists`) échoue dès le premier objet si rejouée, donc sans effet ; `20261121000002` et `20261122000002` (`create or replace`) et `20261122000001` se rejouent sans risque. « already exists » = déjà appliquée, comme l'écrit la procédure.
- **Workflow** `precharger.yml` : charge bien le recrutement (étape `npm run precharger:recrutement` après les collaborateurs, mêmes secrets, idempotent, message clair si la migration manque). Il lance aussi toute la suite de tests.
- `demo-en-ligne.md` : liste les 11 fichiers `20261118` à `20261122` ; il **n'est pas exact** par rapport au dossier (voir N1).

## 5. Nouvelles anomalies (3, toutes Mineures)

| N° | Gravité | Anomalie | Correction (une ligne) |
|---|---|---|---|
| N1 | Mineure | `docs/recette/demo-en-ligne.md` omet `20261117000001_schema_import.sql` (présent dans `supabase/migrations/`), et le README s'arrête à `20261121000002` : `20261122000001` et `20261122000002` n'y figurent pas. | Lister les 12 fichiers dans les deux documents, ou écrire « 20261117 supposée déjà appliquée ». |
| N2 | Mineure | En mode compact, le sélecteur de vue de la barre latérale est masqué (`barre !== "compact"`) : un RH_ADMIN ou un MANAGER ne peut plus changer de vue sans rouvrir le menu. | Garder un accès à la bascule de vue en compact (icône) ou le dire dans l'aide. |
| N3 | Mineure | L'état de la barre est lu après le premier rendu (`useEffect`) : flash « ouvert » au chargement quand l'état mémorisé est « compact » ou « fermé » ; mémorisation, clavier et 3 états non testés. | Ajouter des tests (état mémorisé, cycle ouvert > compact > fermé, absence d'effet à 390 px) et limiter le flash. |

## 6. Reste à jouer en ligne

Scénario 5.5 et §7.6 sur l'URL publique (1091, 1002, 1094, 1004), RLS réelle (B-4), CV et adresse de 60 s, création de 1101, export CSV ouvert dans Excel (accents, dates), barre latérale et barre du bas à 390 px et 13 pouces, persistance après redéploiement, PDF à l'impression.
