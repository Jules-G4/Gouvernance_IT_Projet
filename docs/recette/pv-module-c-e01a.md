# PV de recette locale : module C, E-01a formulaires (RG-ENT-33 à 38, D-430)

- **Date / testeur** : 14/12/2026 · session principale (à faire confirmer par un membre de l'équipe)
- **Version testée** : local. **Rien déployé, aucun test sur l'URL publique.**
- **Références** : `docs/regles/module-c-entretiens.md`, `docs/rgpd/module-c-et-assistant.md` (E-01), `docs/maquettes/module-c-e01-formulaires.md`.

## Verdict : **Recette locale partielle. Pas de « Recette OK » déclarable.**

| Contrôle | Résultat |
|---|---|
| `npm test` | 335 fichiers, tous verts |
| `tsc` | aucune erreur hors `tests/e2e/*` (Playwright absent de cet environnement) |
| SQL (PGlite) : `tests/entretiens-modeles-sql.test.ts` | 7 cas : modèles de départ, droits, doublon de nom, limites, duplication, copie figée, modèle utilisé non modifiable, lancement refusé sans modèle |
| Services : `tests/entretiens-formulaires-services.test.ts` | 5 cas : refus identique pour manager, collaborateur, RH en vue Manager ou Collaborateur (5 actions) ; identifiant inexistant ou mal formé ; refus tracés ; objectifs types visibles de l'évaluateur seulement |
| Migration rejouable | `tests/migration-campagnes-lots-rejouable.test.ts` rejoue la 70 après la 20261124 |
| E2E Playwright `tests/e2e/entretiens-formulaires.spec.ts` | **Écrit, non exécuté** (lecture seule) |

## Changement de comportement constaté
Les entretiens des campagnes annuelles contiennent désormais les compétences du modèle en plus de celles du CSV (le test du scénario CDC §8 attend 6 compétences au lieu de 3). Le contrôle de soumission (toutes les compétences notées) est inchangé.

## À faire avant « terminé » (CLAUDE.md §8)
1. Appliquer la migration 20261214000070 sur une base de test, puis la production (équipe), puis lancer `supabase/controle-migrations.sql`.
2. Déployer, lancer `npm run test:e2e` sur l'URL publique (13 pouces et tablette), y compris la suite du lot 0.
3. Faire relire par l'équipe les objectifs types proposés pour MKT, JUR, ACHAT, DIR et Générique.
4. PR vers `develop` relue par un membre ; aucune fusion sur `main` avant le point du 15/12 sans accord d'Éloïse.
