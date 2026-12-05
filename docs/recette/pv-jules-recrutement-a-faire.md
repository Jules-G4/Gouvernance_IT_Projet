# PV de recette — Jules : « Qu'est-ce qui reste à faire en recrutement ? » (D-270, phase 2)

Date : 05/12/2026 · Statut : **E2E non joués** (production non déployée, quota Vercel « Deployment rate limited ») · Mode prévu : **lecture seule**.
Spec : `tests/e2e/jules-recrutement-a-faire-droits.spec.ts` (3 scénarios × 2 formats = 6 tests, listés par `playwright test --list`).

## Vitest (joué, vert)
`tests/assistant-recrutement-a-faire.test.ts` : 15 tests verts ; suite complète `npm test` verte, `npm run lint` vert.

| Critère | Couverture | Résultat |
|---|---|---|
| Reconnaissance de la question type et de 3 variantes | Vitest | OK |
| J-REC-25 « Comment faire une demande de recrutement ? » reste une fiche | Vitest | OK |
| CT-AST-05 « Quelles sont les candidatures ? » non captée, neutre pour le collaborateur | Vitest | OK |
| RH en vue RH : demandes en attente + tâches de ses offres, « Y aller » /recrutement, non conservée, journal sans donnée | Vitest | OK |
| Manager rattaché : comptes « Nouveau » et « Présélectionné », aucun nom | Vitest | OK |
| Plafond de 5 lignes, total annoncé | Vitest | OK |
| CT-AST-30 collaborateur : neutre | Vitest + E2E (à jouer) | OK (Vitest) |
| CT-AST-31 manager non rattaché : rien sur l'offre d'un autre | Vitest + E2E (à jouer) | OK (Vitest) |
| CT-AST-32 RH en vue Manager : neutre, aucune lecture | Vitest (changer de vue écrit en base : pas en E2E production) | OK |
| CT-AST-33 rejeu par code : neutre, rien de conservé | Vitest | OK |

## À faire après déploiement
`npx playwright test tests/e2e/jules-recrutement-a-faire-droits.spec.ts` sur l'URL publique, avec `E2E_MOT_DE_PASSE` en variable d'environnement ; compléter ce PV avec le résultat.
