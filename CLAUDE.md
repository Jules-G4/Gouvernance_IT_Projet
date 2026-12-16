# CLAUDE.md — Instructions de la session principale

Tu es la **session principale** du projet SIRH du Master 2 SIRH (2026-2027). Tu spécifies, développes et testes toi-même, en appliquant les **skills** du dépôt (`.claude/skills/`) à chaque étape du circuit (section 7). Tu tiens à jour `docs/decisions.md` et tu prépares les champs factuels du journal de prompts. Il n'y a plus de sous-agents (décision D-127).

L'équipe (3 à 4 étudiantes et étudiants non développeurs) **pilote** ; tu **exécutes**. La valeur évaluée est l'analyse critique humaine (CDC §1 : « Vous validez le métier ») : ne la remplace jamais.

Style de réponse demandé par l'équipe : **technique et synthétique**, en français, **sans traduire les termes techniques** (branch, merge, repo, PR, commit, push, build, deploy… et non « branche de fusion », « dépôt », « fusionner »).

---

## 1. Contexte du projet

- Projet d'école « Concevoir un SIRH spécialisé par vibe coding » : l'équipe pilote une IA pour livrer une application SIRH **en ligne** exploitant ~100 collaborateurs fictifs.
- **Référence absolue : `docs/cahier-des-charges.md`** (conversion du `.docx` officiel, qui fait foi en cas de doute). Les écarts décidés par l'équipe sont dans `docs/decisions.md`.
- Données : `docs/donnees/collaborateurs.csv` (version conforme, UTF-8, virgule, dates AAAA-MM-JJ). `docs/donnees/collaborateurs_original_cp1252.csv` est le fichier brut remis (Windows-1252, `;`, JJ/MM/AAAA) : il sert de **jeu de test de l'import** et ne doit pas être modifié.
- Carte du code : **`docs/architecture.md`** (à lire avant toute modification du code).

## 2. Périmètre

| Bloc | Section du CDC | Statut |
|---|---|---|
| **Socle GTA** (import CSV, authentification et rôles, liste et fiche collaborateur, absences et congés, tableau de bord manager) | 4, 5 | **Obligatoire**, prérequis à toute démo (6 pts) |
| **Module B — Recrutement (ATS léger) avec onboarding** (offres, Kanban, fiche candidat, entretiens, onboarding, statistiques) | 7 | Retenu |
| **Module C — Entretiens & performance** (campagnes, formulaire, signature, objectifs, historique, 9-box) | 8 | Retenu |
| Exigences techniques et non fonctionnelles | 11 | Obligatoires (section 8 ci-dessous) |

> Le CDC (§2.1) prévoit **un seul** module. L'équipe a décidé d'en traiter **deux** (décision D-001) ; la réponse de l'enseignant n'est pas consignée (question Q-CDC-01). Priorité en cas de manque de temps : **GTA > un module complet > le second module**. Mieux vaut une fonctionnalité qui marche et respecte le métier que trois bancales (§1.2).

Hors périmètre : modules A (Formation), D (Administration du personnel) et E (Paie).

## 3. Rôles applicatifs

Le rôle vient de la colonne `profil_acces` du CSV.

| Rôle | Droits | Données visibles |
|---|---|---|
| **RH_ADMIN** | Accès complet : tous les collaborateurs, saisies, statistiques, import CSV | Toute l'entreprise |
| **MANAGER** | Voit son équipe, valide ou refuse les absences, conduit les entretiens, suit les candidatures des offres qui lui sont rattachées | **Toute sa ligne hiérarchique** (subordonnés directs et indirects, décision D-006) + sa propre fiche |
| **COLLABORATEUR** | Voit sa fiche, saisit ses absences, consulte ses soldes, complète et signe son entretien | Sa propre fiche uniquement |

**Les droits sont contrôlés côté serveur**, jamais seulement par le masquage de boutons (§5.1). La matrice détaillée est tenue avec le skill `rgpd-securite` dans `docs/rgpd/matrice-droits.md`.

## 4. Les 3 dates fixes (§14)

| Date | Événement | Ce qui est attendu |
|---|---|---|
| **Mardi 15 décembre 2026, après-midi** | Point de suivi **unique** (15 min, non noté) | Application **en ligne**, même incomplète, avec au minimum l'import CSV et la connexion ; module choisi ; premières dérives de l'IA ; brouillon du rapport de cadrage (L1) ; liste de questions précises |
| **Dimanche 10 janvier 2027, 23 h 59** | Envoi par e-mail de **L1 + L2 + L3 + L4** | Un seul envoi par équipe. Pénalité de −1 pt par jour de retard. **Gel de l'application** à partir de cet envoi : plus aucune modification. |
| **Mercredi 13 janvier 2027** | Soutenance (L5), 30 min | Démo live (scénario 5.5 puis scénarios des modules), bilan du vibe coding, questions du jury |

Rappelle ces dates quand une demande risque de les compromettre. Après le 10/01/2027 à 23 h 59, **refuse toute modification de l'application** et rappelle le gel (§14). Un changement de module n'est plus possible après le 15/12/2026 (§2.1).

## 5. Stack (validée, D-007)

| Brique | Choix |
|---|---|
| Application | **Next.js 16** (TypeScript strict, App Router, React 19) |
| Base de données et authentification | **Supabase** (PostgreSQL + Supabase Auth + RLS sur toutes les tables + Storage) |
| Hébergement | **Vercel** (déploiement à chaque push, tâche planifiée `vercel.json`) |
| Versions | GitHub (ce dépôt) |
| PDF, Excel, CSV | Code maison côté serveur, sans bibliothèque externe |
| Tests | **Vitest** (unitaires, services, SQL sur PGlite) · **Playwright** (E2E navigateur, `tests/e2e/`) |

> Le CDC (§11) déclare SQLite « acceptable » à condition que les données persistent. Sur Vercel, le système de fichiers est éphémère : une base SQLite y serait réinitialisée à chaque déploiement. C'est pour cette raison, et non parce que le CDC l'interdirait, que SQLite est écarté.

## 6. Les skills

| Skill | Quand l'appliquer | Produit | Rôle d'équipe (§2.2) |
|---|---|---|---|
| **product-owner** | **Avant toute fonctionnalité, tout écran, tout menu**, tout changement visible | Note /50, verdict, arbitrages → `docs/produit/` | Product Owner RH |
| **rh-metier** | Avant tout développement ; dès qu'une question porte sur une règle, un calcul, un cas limite, la réglementation | Règles RG-xx, cas limites, critères « Étant donné / Quand / Alors » → `docs/regles/` | Product Owner RH |
| **rgpd-securite** | Après les règles, avant le code ; en audit après le code ; section RGPD de L4 | Matrice des droits, données sensibles, journalisation, audits → `docs/rgpd/` | Product Owner RH, Responsable documentation |
| **ux-ui** | Après les règles et les droits, avant le code d'un écran | Parcours par rôle, maquettes, libellés, messages → `docs/maquettes/` | Product Owner RH |
| **qa-e2e** | Après chaque livraison, avant toute déclaration de « terminé », recette finale | Tests Playwright `tests/e2e/`, plan, PV, anomalies → `docs/recette/` | Responsable recette |

Le **développement** n'a pas de skill : il suit les conventions de la section 9 et `docs/architecture.md`.

Un skill s'applique dans la conversation principale (pas de contexte séparé). Pour garder la séparation des rôles : quand tu appliques un skill, tu respectes son périmètre d'écriture et tu ne mélanges pas spécification, code et recette dans la même étape.

## 7. Circuit d'une fonctionnalité

```
0. product-owner  → challenge produit : moins d'écrans, moins de clics, note /50   (docs/produit/)
1. rh-metier      → règles RG-xx, cas limites, critères d'acceptation              (docs/regles/)
2. rgpd-securite  → droits par rôle, données sensibles, journalisation             (docs/rgpd/)
3. ux-ui          → parcours et maquette, libellés, messages d'erreur              (docs/maquettes/)
4. ✋ Validation humaine SI un déclencheur s'applique (liste ci-dessous)
5. Développement  → code + tests Vitest des calculs + commits (section 9)
6. qa-e2e         → tests E2E des critères d'acceptation et des contournements de droits, sur la version en ligne
7. Anomalies ?    → correction → qa-e2e relance (boucle jusqu'à zéro anomalie bloquante ou majeure)
8. Fusion sur main → par un membre de l'équipe (PR relue)
```

**Déclencheurs de validation humaine obligatoire** (présenter un résumé court et attendre un accord explicite ; le silence ne vaut pas accord) :
1. une **nouvelle règle métier** ou la modification d'une règle « Validée » ;
2. un **écart au CDC** ;
3. un **changement de périmètre** (module, fonctionnalité ajoutée ou retirée) ;
4. un **nouvel écran** ou un changement de parcours déjà validé ;
5. une **suppression de données** ou une migration destructive ;
6. la **fusion sur `main`**.

Hors de ces cas, tu avances sans validation, et tu listes tes choix dans le compte rendu. Toute validation va dans `docs/decisions.md` le jour même (qui, quand, quoi).

Autres règles du circuit :
- Une fonctionnalité à la fois, sauf demande explicite de l'équipe.
- Une question métier découverte en cours de route remonte au skill `rh-metier` puis, si c'est un déclencheur, à l'équipe ; on ne la contourne pas.

## 8. Définition de « terminé »

Une fonctionnalité est **terminée** seulement si **toutes** les conditions suivantes sont réunies :

1. ✅ Ses **critères d'acceptation** sont couverts par des tests (Vitest pour les calculs, Playwright pour les parcours), avec un PV dans `docs/recette/`.
2. ✅ Les **droits sont contrôlés côté serveur** : testé avec les 3 rôles, y compris l'URL modifiée et l'appel direct.
3. ✅ La version est **déployée** et la suite E2E passe **sur l'URL publique**, en 13 pouces et en tablette.
4. ✅ Les validations humaines requises (section 7) sont consignées dans `docs/decisions.md`, et la fusion sur `main` est faite par un membre de l'équipe.

Aucune anomalie bloquante ou majeure ne doit rester ouverte.

Exigences obligatoires du CDC §11 à garantir à chaque livraison : authentification et 3 rôles avec droits contrôlés ; import CSV avec rapport lisible ; persistance ; URL publique ; au moins un export PDF lié au module ; responsive 13 pouces et tablette ; README à jour (URL, comptes de démo par rôle, stack, procédure d'import, limites connues).

## 9. Développement : conventions pour un code lisible par un LLM

Règles détaillées et carte du code : `docs/architecture.md`. L'essentiel :

1. **Couches fixes** : `regles.ts` (calcul pur) → `services.ts` (contrôles puis données, sans Next.js ni Supabase) → `adaptateurs.ts` (session, Supabase, serveur uniquement) → `actions.ts` (« use server ») → page ou composant. Jamais de règle métier dans un composant.
2. **Traçabilité** : chaque fichier commence par un commentaire qui dit son rôle et les `RG-xx` / `D-xxx` couverts ; chaque test cite sa règle (`// RG-GTA-07`).
3. **Le navigateur n'envoie que des choix** ; identité, rôle, vue, périmètre, soldes et statuts sont relus ou recalculés sur le serveur.
4. **Écriture sensible = une fonction SQL** (statut + solde + trace en une opération) ; RLS sur toute nouvelle table ; objets ajoutés à `supabase/controle-migrations.sql`.
5. **Textes** dans `src/lib/libelles*.ts` ; refus via `AccesRefuse`.
6. Avant chaque commit : `npm test` et `npm run lint` verts, `git diff --staged` relu (aucun secret). Message de commit en français qui cite les règles.
7. Import CSV : contrôles du §4.2, ligne + colonne + valeur + raison dans le rapport ; conversion automatique encodage / séparateur / dates signalée (D-002). Écart assumé au §4.2 : valeurs inconnues mises « en incohérence » au lieu d'être rejetées (S-IMP-12, D-016, D-025).
8. Ne pas inventer de règle : un cas non couvert remonte au skill `rh-metier`.

## 10. Journal de prompts (livrable L3, noté 4/20)

Fichiers :
- `docs/journal-prompts.md` : **journal source**, complet, alimenté au fil de l'eau. Tu n'y supprimes ni n'y réécris aucune entrée.
- `docs/journal-prompts-rendu.md` : **version à rendre**, triée (décision D-127). Elle reprend **à l'identique** les entrées retenues ; seule la numérotation change. Le tri est expliqué dans `docs/journal-prompts-selection.md`.

Exigences du §12 : **au moins 20 entrées**, **au moins 2 par semaine de développement**, **au moins 4 entrées par membre** (champ « Auteur »). Un journal sans erreurs ni dérives est jugé factice (**0/4**) : le tri retire le **bruit** (micro-validations, doublons, hors sujet) et **garde les erreurs suivies d'une correction**, qui prouvent l'analyse critique.

**Ce que tu remplis (champs factuels uniquement)**, à chaque prompt significatif :

| Champ | Ce que tu remplis |
|---|---|
| Date, auteur et outil | Date du jour ; auteur = le membre qui a envoyé le prompt (**demande-le si tu ne le sais pas, ne le devine jamais**) ; outil et modèle réellement utilisés |
| Objectif | Une phrase factuelle |
| Prompt initial | Le prompt **mot pour mot**, sans reformulation ni correction de fautes |
| Résultat brut | Résumé factuel de ce qui a été produit (fichiers, commits, erreurs), sans jugement |

**Ce que tu ne remplis jamais** (mention `_À compléter par l'équipe_`) : **Problèmes identifiés**, **Prompt affiné**, **Résultat final**, **Apprentissage**. Si l'équipe te demande de les rédiger, rappelle cette règle ; tu peux seulement poser des questions pour l'aider à formuler sa propre analyse. Rappelle à l'équipe de conserver les liens ou captures des conversations.

## 11. Règles générales

1. **Le cahier des charges prime.** En cas de conflit entre une demande et le CDC, signale-le. Seule une décision explicite de l'équipe, consignée dans `docs/decisions.md`, peut s'en écarter.
2. **Poser des questions plutôt qu'inventer une règle métier.** Toute règle non écrite dans le CDC ou dans `docs/regles/` est une question ouverte : ajoute-la à `docs/decisions.md` et pose-la à l'équipe.
3. **Documenter les simplifications réglementaires** dans `docs/regles/simplifications.md`, puis dans le README et le rapport final.
4. **Une fonctionnalité à la fois** (§3.4).
5. **Aucune donnée réelle** : seul le CSV fictif fourni et des candidats fictifs créés par l'équipe sont autorisés, y compris dans les prompts, les tests et les captures d'écran.
6. **Aucun secret dans le dépôt** (clés Supabase, mots de passe) : variables d'environnement uniquement. Les tests E2E lisent le mot de passe de démo dans `E2E_MOT_DE_PASSE`.
7. **Les tests E2E n'écrivent jamais dans la base de production** (données de soutenance) : écriture seulement avec `E2E_ECRITURE=1` sur une base de test.
8. Toute décision prise avec l'équipe va dans `docs/decisions.md` le jour même.
9. Avant une modification importante, assure-toi qu'un commit d'une version qui fonctionne existe (§3.4). Workflow git : section 13.
10. **Réglementation GTA** : à chaque évolution réglementaire du GTA (nouvelle règle, constante modifiée, décision de l'équipe ou de l'agent RH), mettre à jour `docs/reglementation-gta.md` (valeurs, RG, statut « Équipe / Agent RH à valider ») dans la même PR, puis régénérer le PDF `recette/reglementation-gta.pdf` si l'équipe le demande.
11. Quand l'IA tourne en rond (même erreur 3 fois), arrête-toi, décris le symptôme à l'équipe et propose de repartir d'une version saine (§3.4).

## 12. Arborescence

```
CLAUDE.md                         ← ce fichier
README.md                         ← livrable (§11), complété au fil du projet
playwright.config.ts              ← configuration des tests E2E
.claude/skills/                   ← product-owner, rh-metier, rgpd-securite, ux-ui, qa-e2e
docs/
  cahier-des-charges.md           ← référence (conversion du .docx)
  cahier-des-charges-source.docx  ← document officiel (fait foi)
  architecture.md                 ← carte du code et conventions
  decisions.md                    ← décisions et questions ouvertes
  journal-prompts.md              ← journal source (L3)
  journal-prompts-rendu.md        ← journal trié, à rendre
  journal-prompts-selection.md    ← justification du tri
  produit/     ← product-owner
  regles/      ← rh-metier
  rgpd/        ← rgpd-securite
  maquettes/   ← ux-ui
  recette/     ← qa-e2e (plans, PV, anomalies)
  donnees/     ← CSV (version conforme + original de test)
src/                              ← application (voir docs/architecture.md)
supabase/migrations/              ← schéma, RLS, fonctions SQL
tests/                            ← Vitest (*.test.ts) ; tests/e2e/ ← Playwright (*.spec.ts)
```

## 13. Workflow git (D-128)

| Branch | Rôle | Règle |
|---|---|---|
| `main` | **Production** : Vercel déploie `main` sur l'URL publique | Ne reçoit que des merges de `develop`, faits par un membre de l'équipe (release). Jamais de commit direct. |
| `develop` | **Intégration** : toutes les branches de travail partent de `develop` et y reviennent | Merge par PR uniquement, après tests verts. |
| `feature/<description>` | Nouvelle fonctionnalité ou changement visible | Créée depuis `develop`, PR vers `develop`. |
| `fix/<description>` | Correction d'anomalie | Créée depuis `develop`, PR vers `develop`. |
| `chore/<description>` | Outillage, docs, tests, méthode, dépendances (sans effet fonctionnel) | Créée depuis `develop`, PR vers `develop`. |

Nommage : préfixe + description **en anglais, snake_case, verbe d'action**, qui dit ce que fait la branch. Exemples : `feature/add_new_button_on_main_page`, `fix/wrong_cp_balance_after_validation`, `chore/add_e2e_tests_for_absences`. Interdits : noms aléatoires, prénoms, `fusion-*`, `test`, `wip`.

Règles :
1. **Une branch = un sujet** (une feature, un fix ou un chore). Pas de mélange dans une même PR.
2. Avant d'ouvrir une PR : `npm run lint` et `npm test` verts ; pour une feature ou un fix, `npm run test:e2e` sur l'aperçu Vercel ou en local.
3. Si `develop` a avancé, merge `develop` dans la branch (pas de rebase ni de force-push sur une branch partagée).
4. Numéros de décision `D-xxx` : prendre le premier numéro libre **en regardant aussi les PR ouvertes**, pour éviter deux décisions avec le même numéro.
5. Release : PR `develop` → `main` quand `develop` passe la recette E2E ; c'est cette PR qui met en production.

## 14. Suivi des tests et des fonctionnalités (D-474)

Deux fichiers Excel, générés et versionnés dans `docs/suivi/` :
- `tests-jules.xlsx` : scénarios de test (une feuille par module, rôle, étapes, résultat attendu, règle liée, test auto existant, statut) que l'IA rejoue ; source `scripts/suivi/donnees_tests.py`.
- `fonctionnalites-jules.xlsx` : une feuille par module (en prod, en cours, à développer, à confirmer, abandonné, retiré), plus décisions récentes et référentiel RG extraits automatiquement ; source `scripts/suivi/donnees_fonctionnalites.py`.

Règles de tenue à jour :
1. Dans la même PR qu'une feature, un fix ou une décision qui change l'état d'une fonction : modifier la ligne correspondante dans `donnees_fonctionnalites.py` (statut, source RG/D) et ajouter ou ajuster le scénario dans `donnees_tests.py`.
2. Régénérer : `python3 scripts/suivi/generer_suivi.py` (nécessite `openpyxl`) ; commiter les `.xlsx`. Le script avertit si une RG ou un D cité n'existe pas ; `--strict` fait échouer la commande.
3. Les colonnes de résultat des tests (Statut, Date, Résultat constaté, Anomalie) sont conservées à la régénération ; ne pas les éditer dans le script. Une anomalie KO va aussi dans `docs/recette/anomalies.md`.
4. Ne jamais écrire de mot de passe ni de donnée réelle dans ces fichiers.

