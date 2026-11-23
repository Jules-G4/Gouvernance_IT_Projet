# Index de la documentation : quel fichier fait foi ?

> Point d'entrée de tous les agents. Pour chaque sujet : **le fichier qui fait foi** (la référence en cas de doute), puis les fichiers liés.
> Cet index **ne contient aucune règle** : il dit seulement où elles sont. S'il contredit un fichier qu'il désigne, c'est le fichier désigné qui a raison ; signale l'écart à l'orchestrateur.
> Tenu par l'orchestrateur (créé le 23/11/2026). Un agent qui ajoute un fichier de référence le signale dans son compte rendu ; l'orchestrateur met l'index à jour.

## 0. Références générales

| Sujet | Fait foi | Fichiers liés |
|---|---|---|
| Cahier des charges | `docs/cahier-des-charges-source.docx` (officiel) | `docs/cahier-des-charges.md` (conversion de travail, à lire en premier) |
| Décisions et questions ouvertes | `docs/decisions.md` | — |
| Instructions de l'orchestrateur, circuit, définition de « terminé » | `CLAUDE.md` | `.claude/agents/*.md`, `.claude/skills/*/SKILL.md` |
| Données fictives | `docs/donnees/collaborateurs.csv` (conforme) | `docs/donnees/collaborateurs_original_cp1252.csv` (fichier brut, jeu de test de l'import, **jamais modifié**) |
| Simplifications réglementaires (README, rapport L4) | `docs/regles/simplifications.md` | section « Simplification » de chaque règle |
| Journal de prompts (L3) | `docs/journal-prompts.md` | `CLAUDE.md` §10 |
| README (livrable) | `README.md` | — |

## 1. Règles de gestion (`docs/regles/`, rh-metier)

| Préfixe | Périmètre | Fait foi | Décisions | Autres fichiers liés |
|---|---|---|---|---|
| RG-GTA-01 à 43 | Import CSV | `docs/regles/import-csv.md` | D-002 à D-040 (validation D-039) | `docs/regles/simplifications.md` §1 |
| RG-GTA-44 à 49, 88 à 113 | Liste, fiche, recherche, corrections d'avertissements, vues, export Excel/CSV (RG-GTA-104) | `docs/regles/rectifications-d053.md` | D-053 à D-063 | — |
| RG-GTA-50 à 87 | Absences et congés (jours ouvrés, fériés, soldes, circuit de validation) | `docs/regles/gta.md` | D-046, D-051 | `docs/regles/simplifications.md` §2 |
| RG-GTA-114 à 129 | Tableau de bord manager (RG-GTA-127 remplacée par RG-TBRH) | `docs/regles/tableau-de-bord-manager.md` | D-065, D-066, D-068 | — |
| RG-GTA-130 à 141 | Accueil du collaborateur | `docs/regles/accueil-collaborateur.md` | D-086 | — |
| RG-REC | Module B : recrutement et onboarding | `docs/regles/module-b-recrutement.md` | D-069, D-071, D-081, D-117 | — |
| RG-ENT | Module C : entretiens et performance | `docs/regles/module-c-entretiens.md` | D-080, D-085, D-097, D-098 | — |
| RG-FIL | Filtres et recherche des candidatures et du vivier | `docs/regles/filtre-candidatures.md` | D-111, D-113 | — |
| RG-TBRH | Tableau de bord RH | `docs/regles/tableau-de-bord-rh.md` | D-103, D-104 | — |
| RG-VIV | Vivier | `docs/regles/vivier.md` | D-109, D-110 | — |
| RG-INT | Candidature interne | `docs/regles/candidature-interne.md` | D-114, D-115 | — |
| RG-PIN | People Insights | `docs/regles/people-insights.md` | D-107, D-108 | — |
| RG-EXP | Export de trois listes supplémentaires | `docs/regles/export-tableaux.md` | D-105, D-106 | complète RG-GTA-104 (`rectifications-d053.md`) |
| — | Contenu « process » de Jules | `docs/regles/jules-contenu-process.md` | D-099, D-100 | `docs/produit/jules-*.md` |

Fichiers de `docs/regles/` **non normatifs** (ils ne créent aucune règle) : `process-par-module.md` (résumé de relecture), `propositions-rh-metier.md` (registre de propositions).

Les RG-GTA sont réparties dans **cinq** fichiers ; aucun numéro n'est en double (vérifié le 23/11/2026). Le statut d'une règle (Proposée, Validée, Remplacée, Abandonnée, D-120) se lit dans **la règle elle-même** ; les sommaires et en-têtes de fichier peuvent être en retard.

## 2. Droits et RGPD (`docs/rgpd/`, rgpd-securite)

| Sujet | Fait foi | Fichiers liés |
|---|---|---|
| Matrice des droits par rôle, principes P-01 à P-10, gravités | `docs/rgpd/matrice-droits.md` | tous les fichiers ci-dessous |
| Import CSV, connexion, « Incohérences à traiter » (CT-IMP, CT-AUTH, CT-INC) | `docs/rgpd/matrice-droits.md` §2 et §3 | `docs/rgpd/import-csv.md` |
| Liste, fiche, recherche, corrections, vues, export Excel | `docs/rgpd/matrice-droits.md` §4 et §10 | `docs/rgpd/rectifications-d053.md` |
| Absences (donnée de santé « Maladie ») | `docs/rgpd/matrice-droits.md` §5 | `docs/rgpd/absences.md` |
| Tableau de bord manager | `docs/rgpd/matrice-droits.md` §6 et §11 | `docs/rgpd/tableau-de-bord-manager.md` |
| Tableau de bord RH | `docs/rgpd/matrice-droits.md` §11.4 | `docs/rgpd/tableau-de-bord-manager.md` |
| Module B (notes d'entretien, CV, conservation 2 ans) | `docs/rgpd/matrice-droits.md` §7 | `docs/rgpd/module-b-recrutement.md` |
| Module C (évaluations, 9-box, signature) et assistant | `docs/rgpd/matrice-droits.md` §8, §11.6, §11.7 | `docs/rgpd/module-c-et-assistant.md` |
| Exports PDF | `docs/rgpd/matrice-droits.md` §9 | — |
| Exports de listes | `docs/rgpd/export-tableaux.md` | matrice §10 |
| Vivier, filtres, candidature interne, People Insights | `docs/rgpd/vivier.md`, `docs/rgpd/filtre-candidatures.md`, `docs/rgpd/candidature-interne.md`, `docs/rgpd/people-insights.md` | matrice §11 |
| Jules (tiroir, mémoire locale, contenu) | `docs/rgpd/matrice-droits.md` §11.5 | `docs/rgpd/jules-contenu-pourquoi.md`, `docs/rgpd/audit-plan-refonte-jules.md` |
| Agenda (fichier `.ics`) | `docs/rgpd/registre-traitement-agenda.md` | D-044, D-048 |
| Section RGPD du rapport final (L4) | `docs/rgpd/section-rgpd-rapport.md` (**à créer** sur demande de l'orchestrateur) | CDC §11 « Protection des données » |

## 3. Maquettes et interface (`docs/maquettes/`, ux-ui)

| Sujet | Fait foi | Fichiers liés |
|---|---|---|
| Charte graphique | `docs/charte-graphique.md` | `docs/maquettes/design-system.md`, `docs/maquettes/refonte-graphique.md`, D-094, D-102 |
| Composants et style | `docs/maquettes/design-system.md` | — |
| Vocabulaire, messages, tutoiement | `docs/maquettes/messages-tutoiement.md` | D-042 |
| Import CSV | `docs/maquettes/import-csv.md` | `docs/maquettes/visuel-import/` |
| Recherche, liste, fiche | `docs/maquettes/recherche-collaborateurs.md` | `docs/maquettes/corrections-vues-export.md` |
| Absences | `docs/maquettes/absences.md` | — |
| Tableau de bord manager / RH | `docs/maquettes/tableau-de-bord-manager.md` / `docs/maquettes/tableau-de-bord-rh.md` | `docs/maquettes/people-insights.md` |
| Accueil | `docs/maquettes/accueil-todo-v2.md` | `docs/maquettes/accueil-copilote.md` |
| Module B, vivier, filtres, candidature interne | `docs/maquettes/module-b-recrutement.md` | `docs/maquettes/vivier.md`, `docs/maquettes/filtre-candidatures.md`, `docs/maquettes/candidature-interne.md` |
| Module C | aucune maquette dédiée | `docs/maquettes/charte-jules/04-entretien-annuel.png`, règles RG-ENT |
| Exports | `docs/maquettes/export-tableaux.md` | `docs/maquettes/corrections-vues-export.md` |
| Jules (identité, tiroir) | `docs/maquettes/charte-jules/` | `docs/maquettes/tiroir-jules.md`, `docs/maquettes/plan-refonte-jules.md` |

## 4. Recette (`docs/recette/`, testeur-qa)

| Sujet | Fait foi | Fichiers liés |
|---|---|---|
| Plan de recette import et connexion | `docs/recette/plan-recette.md` | `docs/recette/pv-import-ronde-1.md`, `docs/recette/a-jouer-par-l-equipe.md` |
| Plan de recette absences | `docs/recette/plan-absences.md` | `docs/recette/pv-absences-local.md` |
| Plan de recette recherche, liste, fiche | `docs/recette/plan-recherche-collaborateurs.md` | `docs/recette/pv-recherche-collaborateurs-local.md` |
| Registre des anomalies | `docs/recette/anomalies.md` | — |
| Procès-verbaux | `docs/recette/pv-*.md` | `docs/recette/preuves/` |
| CSV piégés | `docs/recette/csv-pieges/LISEZ-MOI.md` | `docs/recette/scripts/pieges-csv.ts` |
| Scripts de recette | `docs/recette/scripts/` | `docs/recette/scripts/vitest.recette.config.mts` (les `*.test.ts` de ce dossier **ne sont pas lancés par `npm test`**, ANO-OUT-01) |
| Recette en ligne et démonstration | `docs/recette/demo-en-ligne.md` | CDC §5.5, §7, §8, §15.2 |

## 5. Code : contexte serveur, PDF, exports, calculs

> Le code est la référence de **ce qui est fait**, jamais de **ce qui doit être fait** (ce sont les règles validées).

| Sujet | Fichiers de référence | Fichiers liés |
|---|---|---|
| Session, rôle, statut actif | `src/lib/session.ts` (`lireSession`, `rhAdminActif`) | `src/lib/session-constantes.ts` |
| Clé de service (D-049, P-06) | `src/lib/supabase/admin.ts` (`adminServeur`) | `src/lib/supabase/serveur.ts`, `src/lib/supabase/config.ts` |
| Contexte serveur par module | **aucune décision ne fixe un contexte unique** (question ouverte) | `src/lib/collaborateurs/adaptateurs.ts` (`contexteServeur`), `src/lib/absences/adaptateurs.ts` (`contexteAbsences`), `src/lib/recrutement/contexte.ts` (`contexteRec`), `src/lib/recrutement/avec-ctx.ts` (`avecCtx`), `src/lib/entretiens/contexte.ts` (réutilise `contexteRec`), `src/lib/tableau-de-bord-rh/adaptateurs.ts` (`contexteTbrh`, `contextePin`), `src/lib/assistant/adaptateurs.ts` (`contexteAssistant`) |
| PDF d'onboarding (module B, RG-REC-33) | `src/lib/recrutement/pdf.ts` | `src/app/(app)/recrutement/onboarding/[id]/pdf/route.ts` |
| PDF de l'entretien signé (module C, RG-ENT-10) | `src/lib/entretiens/pdf.ts` | `src/app/(app)/entretiens/[id]/pdf/route.ts`, `tests/entretiens-pdf-mise-en-page.test.ts`, `docs/recette/scripts/module-c-pdf.ts` |
| Exports de listes (Excel, CSV) | `src/app/(app)/export/actions.ts` | `src/lib/export/`, `src/lib/*/export.ts` |
| Jours ouvrés, jours fériés, durée d'une absence | `src/lib/absences/calendrier.ts` | `tests/absences-calendrier.test.ts`, `tests/absences-regles.test.ts` |
| Moteur d'import | `src/lib/import/moteur.ts` | `src/lib/import/`, `tests/import-pieges.test.ts`, `tests/import-fichiers-reference.test.ts` |
| Schéma de la base, RLS | `supabase/migrations/` | `supabase/controle-migrations.sql`, `tests/rls-authenticated.test.ts` |
| Tests automatisés (`npm test`) | `vitest.config.mts` (lit `tests/` seulement) | `tests/` |

## 6. Produit (`docs/produit/`, product-owner)

| Sujet | Fait foi | Fichiers liés |
|---|---|---|
| Audit UX global, menu | `docs/produit/audit-ux-global.md` | D-076 |
| Arbitrages produit | `docs/produit/synthese-arbitrages.md` | `docs/produit/demandes-equipe.md`, D-075, D-080 |
| Avancement, feuille de route | `docs/produit/avancement.md` | `docs/produit/roadmap.md`, `docs/produit/plan-avant-soutenance.md` |
| Rôle de Jules | `docs/produit/jules-experience-2.0.md` | `docs/produit/jules-*.md` |
