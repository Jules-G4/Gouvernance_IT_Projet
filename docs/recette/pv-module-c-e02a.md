# PV de recette : module C, E-02a objectifs mesurables (14/12/2026)

**Règles couvertes** : RG-ENT-40 (mesure et %), RG-ENT-41 (proposition et validation), RG-ENT-43 (repère de dépassement). Décision D-437.

| Critère | Preuve | Résultat |
|---|---|---|
| 80 000 € sur 100 000 € = 80 % ; 120 000 € = 120 % sans plafond ; cible 0 refusée | `tests/entretiens-avancement-regles.test.ts` | Vert |
| 3 étapes sur 4 = 75 % ; 2 ou 6 étapes refusées ; qualitatif : niveau 0 à 100 par 25 et commentaire obligatoire | idem + `tests/entretiens-avancement-sql.test.ts` | Vert |
| L'évalué propose : % validé inchangé, « en attente » ; l'évaluateur valide ou refuse (motif obligatoire) | `tests/entretiens-avancement-sql.test.ts` (base réelle PGlite) | Vert |
| Droits : évalué, autre manager, RH, collaborateur étranger refusés (appel direct) | `tests/entretiens-avancement-sql.test.ts`, `tests/entretiens-avancement-services.test.ts` | Vert |
| Mesure figée après signature ; historique non modifiable ; 100 % ne passe pas « Atteint » | `tests/entretiens-avancement-sql.test.ts` | Vert |
| Repère « à reconnaître lors de la revue RH » : évaluateur et RH, jamais l'évalué | `tests/entretiens-avancement-services.test.ts`, `tests/entretiens-avancement-ecrans.test.tsx` | Vert |
| Parcours Playwright sur l'URL en ligne, 13 pouces et tablette | Non exécuté (migration 20261214000100 à appliquer, Playwright absent de l'environnement de développement) | **À faire** |

**Écarts de réalisation** : bloc « Objectifs de l'équipe », tâche « À faire », alerte de retard et % sur la fiche collaborateur reportés en E-02b ; kit de préparation en E-08.
**Anomalies ouvertes** : aucune connue. La recette sur l'URL publique reste à faire après application de la migration.
