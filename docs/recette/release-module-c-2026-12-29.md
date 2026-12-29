# Récap de release du module C (branch `claude/amazing-mayer-8dc3sr` → `develop`)

> Préparé le 29/12/2026 par la session principale pour la PR relue par un membre de l'équipe. **Rien n'est fusionné.** La release `develop` → `main` est faite par l'équipe (CLAUDE.md §13).

## Contenu (décisions D-672 et D-673)
- **Piloter les entretiens** (D-672) : reprendre la main avant « Vu » (RG-ENT-90), changer d'évaluateur (RG-ENT-89), rappel de signature (RG-ENT-91), enregistrement automatique (RG-ENT-93), alertes de pilotage de l'accueil RH (RG-ENT-94), plateau de l'entretien, programmer l'entretien (RG-ENT-62, 71, 72).
- **Liens entre modules** (D-673) : reprise d'un objectif non terminé (RG-ENT-97), aide sur la date de clôture (RG-ENT-98), **avis interne d'une tierce personne** (RG-ENT-99), **rapport exportable du suivi des objectifs** en Excel et CSV (RG-ENT-95), **9 sujets Jules** J-ENT-25 à 33 (RG-ENT-96).
- **Retiré** (D-673) : module « Dispositifs et pistes » (RG-ENT-57, 76 à 79). Limite connue au README : le module oriente et trace, il n'exécute pas les dispositifs ; le suivi de formation relève du module A.

## Migrations Supabase (base unique = production)
Toutes les migrations du module C sont déjà appliquées en production, dont `20261228000100_piloter_entretiens.sql` et `20261228000200_avis_interne.sql` (liste : https://supabase.com/dashboard/project/mpkrkpguxwxifbjvhuxv/database/migrations). À vérifier avant la release : aucune migration en attente dans `supabase/migrations/` qui ne figure pas dans cette liste.

## Vérifications faites
- Vitest : `tests/entretiens`, `tests/ecrans`, `tests/export*`, `tests/jules*`, `tests/assistant` verts.
- Aperçus Vercel du dernier push : READY.
- RLS sur toutes les tables et rejeu des migrations : verts.

## À faire avant la fusion
1. Recette E2E **en lecture seule** sur l'URL de l'aperçu (`npm run test:e2e`, mot de passe de démo dans `E2E_MOT_DE_PASSE`) : les tests d'écriture ne se rejouent pas (base unique).
2. Contrôle manuel des 3 rôles (en cours, par une autre IA le 29/12/2026) puis lecture de son rapport ; les anomalies vont dans `docs/recette/anomalies.md`.
3. Relecture de la PR : elle est grosse (≈ 200 commits, ≈ 285 fichiers) car le module C n'a pas été fusionné par étapes.
4. Revérifier que le numéro **D-673** n'est pas pris par une autre PR (CLAUDE.md §13, règle 4).
5. Les 4 échecs Vitest hors module C (GTA, Carrière, dates fixes) existaient déjà ; ils sont à corriger par les personnes qui portent ces modules.

## Calendrier
Module C clos du 28 au 31/12/2026 ; du 01 au 10/01/2027, seulement des corrections de visuel ; **gel le 10/01/2027 à 23 h 59** ; soutenance le 13/01/2027.
