# PV de recette locale : module C, lot 0 (RG-ENT-28 à 31, D-427)

- **Date / testeur** : 14/12/2026 · session principale (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, commits `ed3624d` et `e40dca9`. **Rien déployé, aucun test sur l'URL publique.**
- **Références** : `docs/regles/module-c-entretiens.md`, `docs/rgpd/module-c-et-assistant.md` (CT-ENT-28 à 35), `docs/maquettes/module-c-lot0.md`.

## Verdict : **Recette locale partielle. Pas de « Recette OK » déclarable.**

| Contrôle | Résultat |
|---|---|
| `npm test` (Vitest, PGlite) | 3774 tests, tous verts après correction de la fiche de l'assistant et du test de démo (1 échec intermédiaire corrigé) |
| `npm run lint` (tsc) | Aucune erreur hors `tests/e2e/*` (Playwright absent de cet environnement) |
| Droits côté serveur (CT-ENT-28 à 35) | Couverts en Vitest : entretien propre refusé en vue de gestion, onglet `mes`, Talents et suivi refusés au collaborateur |
| Données de démo 9-box | 6 tests : 25 à 30 personnes, 9 cases d'au moins 2 personnes, ligne de 1002 positionnée, scénario CDC §8 intact, idempotence |
| E2E Playwright (`tests/e2e/entretiens-lot0.spec.ts`) | **Écrit, non exécuté** : à lancer sur l'URL publique en 13 pouces (lecture seule) |

## À faire avant « terminé » (CLAUDE.md §8)
1. Appliquer la migration 20261214000060 sur une base de test, puis sur la production (équipe).
2. Déployer, lancer `npm run test:e2e` sur l'URL publique (13 pouces et tablette).
3. PR vers `develop` relue par un membre ; aucune fusion sur `main` avant le point du 15/12 sans accord d'Éloïse.
