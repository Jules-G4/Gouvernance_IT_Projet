---
name: import-gta
description: "Procédure et checklist de l'import CSV des collaborateurs (CDC §4.2, décisions D-002 à D-008 et suivantes, règles RG-GTA-01 à 43). À utiliser pour coder, tester ou spécifier l'import, la conversion automatique (Windows-1252, « ; », JJ/MM/AAAA), le rapport d'import, l'écran « Incohérences à traiter », ou pour rejouer les CSV piégés de docs/recette/csv-pieges/. Agents : developpeur, testeur-qa, rh-metier."
---

# Import CSV des collaborateurs : procédure

Les règles ne sont **pas** ici. Elles font foi dans `docs/regles/import-csv.md` (RG-GTA-01 à 43, validées D-039). Ce skill dit où regarder et dans quel ordre vérifier.

## 1. Sources à ouvrir

| Besoin | Fichier |
|---|---|
| Contrôles minimaux | `docs/cahier-des-charges.md` §4.1 et §4.2 |
| Écarts décidés au §4.2 | `docs/decisions.md` : D-002 (conversion au lieu du rejet), D-003 (fichiers de données), D-004 et D-014 (contrats échus, actif/inactif), D-005 (9 codes service), D-008, D-019, D-021 (freelances, stagiaires), D-013 à D-040 (doublons, incohérences, sécurité, ergonomie) |
| Règles, compteurs attendus | `docs/regles/import-csv.md`, sections 1 (règles), 3 (compteurs attendus), 4 (critères par règle), 5 (simplifications) |
| Droits et contournements | `docs/rgpd/matrice-droits.md` §2 et §3 (CT-IMP, CT-AUTH, CT-INC) ; `docs/rgpd/import-csv.md` |
| Maquette et messages | `docs/maquettes/import-csv.md`, `docs/maquettes/messages-tutoiement.md` |
| Fichiers de test | `docs/donnees/collaborateurs_original_cp1252.csv` (brut, jamais modifié) ; `docs/recette/csv-pieges/LISEZ-MOI.md` (un fichier = un cas, avec sa règle) |
| Plan et résultats | `docs/recette/plan-recette.md` §2 à §4 ; `docs/recette/pv-import-ronde-1.md` |
| Code et tests existants | `src/lib/import/` ; `tests/import-pieges.test.ts`, `tests/import-fichiers-reference.test.ts`, `tests/import-rejet-sans-manager.test.ts` |

## 2. Checklist dans l'ordre du traitement

1. **Droit** : seul un RH_ADMIN actif, en vue RH, importe ; rôle et statut relus en base à chaque appel (matrice P-02, P-03).
2. **Fichier entier** : vide, illisible, pas un CSV, colonne obligatoire absente, trop gros → refus global avec message explicite ; rien n'est enregistré.
3. **Conversion automatique** (D-002) : encodage, séparateur, format de date. Chaque conversion apparaît dans le rapport, **jamais en silence**.
4. **Ligne par ligne** : chaque ligne a exactement une issue (importée, importée avec avertissement, rejetée, en incohérence). Le tableau des issues est dans RG-GTA-02.
5. **Chaque anomalie affichée** avec : numéro de ligne, colonne, valeur, raison (et conséquence). Salaire et date de naissance : masquage selon D-026, D-038, D-074.
6. **Rapport final** : importées / rejetées / avertissements / conversions / en incohérence.
7. **Réimport** : mise à jour par identifiant, soldes jamais écrasés (D-015).
8. **Résultat de référence** : le fichier brut s'importe **sans perte** grâce à la conversion ; les compteurs doivent égaler ceux de `import-csv.md` §3.1.

## 3. Pour chaque agent

- **developpeur** : un test par critère d'acceptation, commentaire `// RG-GTA-xx` ; rejouer les deux fichiers de `docs/donnees/` et au moins un fichier par catégorie A à E de `csv-pieges/`.
- **testeur-qa** : jouer chaque fichier de `csv-pieges/` ; attendu = la règle citée dans `LISEZ-MOI.md`, jamais le résultat de l'application ; vérifier ligne, colonne, valeur et raison dans le rapport affiché.
- **rh-metier** : une nouvelle anomalie d'import devient une règle RG-GTA dans `import-csv.md` (numéro suivant libre, jamais réutilisé), au statut « Proposée » (skill `redaction-regle`).

## 4. Pièges connus

- Le CDC §4.2 cite « 01/09/2015 » comme date invalide : D-002 la convertit. C'est un écart assumé (S-IMP-01), pas une anomalie.
- Les fichiers de `csv-pieges/` contiennent des données fictives uniquement ; n'en fabriquez pas à partir d'autres sources.
- La base en ligne est partagée avec la démonstration : lire `docs/recette/plan-recette.md` §0.3 avant tout import en ligne.
