# PV de recette : module C, lot Talents (18/12/2026)

Cible : aperçu Vercel du commit `37203048` (`https://gouvernance-it-projet-k0rrsn14k-eloiseschmit-ui.vercel.app`). Spec : `tests/e2e/entretiens-talents.spec.ts` (14 scénarios, lecture seule : aucune écriture en base).
Règles : RG-ENT-83 à 88 ; droits : matrice 11.13 (TAL-01 à 12) ; décisions D-670, D-671.

| Format | Résultat |
|---|---|
| 13 pouces | 14 / 14 verts |
| Tablette | 14 / 14 verts (13 au premier run, 2 scénarios relancés après correction de sélecteur : verts) |

Couverture : collaborateur sans trace de Talents (URL directe incluse), manager (9-box, compteurs, jamais « Potentiel » ni noms de départs), RH (3 sous-onglets, filtres, zones lisibles, correction du potentiel proposée sans enregistrement), aide « Soumis » et graphique de suivi de campagne.

## Réserves
- Échecs transitoires « bloqué sur /connexion » lorsque plusieurs séries sont enchaînées : limiteur de connexion D-464 (10 tentatives / 10 min par e-mail), pas une anomalie applicative. Espacer les séries d'au moins 10 min.
- La correction du potentiel (écriture) n'est pas rejouée en E2E sur la production ; elle est couverte par Vitest sur PGlite (`tests/entretiens-potentiel-correction-sql.test.ts`). À rejouer sur une base de test avec `E2E_ECRITURE=1`.
- Recette complète du module C (`entretiens-recette-module-c.spec.ts`) non rejouée en entier ; un scénario calendrier trouve un texte en double (sélecteur ambigu) : à examiner à part.
- Test Vitest préexistant en échec : `tests/migration-campagnes-lots-rejouable.test.ts` (hors lot).
