# PV de recette — Alignement strict sur le CDC (PR #24, D-129 à D-138)

> Skill qa-e2e, 29/11/2026. Branch `feature/align_with_cdc`. **Statut : recette automatisée locale OK ; recette E2E en ligne NON JOUÉE.**

## 1. Ce qui a été joué

| Niveau | Commande | Résultat |
|---|---|---|
| Tests Vitest (règles, services, SQL sur base PostgreSQL embarquée, écrans) | `npm test` | **2 596 / 2 596 verts** |
| Typage | `npm run lint` | vert |
| Migration `20261129000001_alignement_cdc.sql` | `tests/migration-alignement-cdc.test.ts` | double application sans erreur ni changement |

## 2. Ce qui n'a PAS été joué (et pourquoi)

| Élément | Raison | Qui / quand |
|---|---|---|
| Suite E2E `tests/e2e/alignement-cdc.spec.ts` (CT-ALIGN-01, 02, 03, 07 ; D-138) | La préversion Vercel de la branch n'est pas joignable depuis la session (réseau) ; la production tourne encore sur `main` (ancien code) | Après merge sur `main` **et** migration appliquée : `E2E_MOT_DE_PASSE='…' npm run test:e2e -- -g "alignement"` |
| CT-ALIGN-11 (import du fichier d'origine refusé) | Garde d'écriture : pas de base de test | Sur une base de test (`E2E_ECRITURE=1`) |
| CT-ALIGN-04, 05, 06, 08, 09, 10 (décisions, objectifs, onboarding) | Écrivent en base : couverts par les tests Vitest sur base embarquée, pas en E2E | Base de test |

## 3. Correspondance contrôles → tests automatiques

| Contrôle | Test Vitest | Test E2E |
|---|---|---|
| CT-ALIGN-01, 02 | `collaborateurs-acces.test.ts` (équipe) ; `collaborateurs-services.test.ts` | `alignement-cdc.spec.ts` |
| CT-ALIGN-03 | `tableau-de-bord-services.test.ts`, `ecrans-tableau-de-bord.test.tsx` | `alignement-cdc.spec.ts` |
| CT-ALIGN-04, 05, 06 | `absences-services.test.ts`, `absences-sql.test.ts`, `absences-recette-corrections.test.ts` | — |
| CT-ALIGN-07 | `entretiens-services.test.ts` (inchangé) | `alignement-cdc.spec.ts` |
| CT-ALIGN-08 | `entretiens-services.test.ts` (RG-ENT-30) | — |
| CT-ALIGN-09 | `entretiens-services.test.ts` (RG-ENT-29) | — |
| CT-ALIGN-10 | `recrutement-onboarding.test.ts`, `recrutement-sql.test.ts` (RG-REC-52) | — |
| CT-ALIGN-11 | `import-fichiers-reference.test.ts`, `import-pieges.test.ts` | `alignement-cdc.spec.ts` (gardé) |
| D-138 | `ecrans-accueil-par-vue.test.tsx`, `ecrans-tableau-de-bord.test.tsx` | `alignement-cdc.spec.ts` |

## 4. Anomalies

Aucune anomalie ouverte par cette campagne (les tests en échec pendant le développement étaient des attendus de l'ancien comportement, réécrits sur les règles validées D-137).

## 5. Verdict

**Recette KO pour « terminé »** au sens de `CLAUDE.md` §8 : critère 3 (suite E2E passée sur l'URL publique) non rempli. À rejouer après merge et migration.
