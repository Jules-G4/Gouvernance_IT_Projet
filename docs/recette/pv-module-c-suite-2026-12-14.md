# PV de recette : module C, suite du 14/12/2026 (RG-ENT-48 à 63, RG-SUG-06)

**Décisions** : D-442 à D-454. **Statut** : recette automatisée locale (Vitest, base PostgreSQL embarquée PGlite rejouant les vraies migrations) **verte**, 3937 tests dont 3 échecs préexistants sur `main` (menu, navigation de l'équipe : `menu-imports`, `pages-recherche`), étrangers au module C. Recette Playwright sur l'URL publique : **à faire** (déploiement Vercel bloqué le 14/12 par la limite de 100 déploiements par jour).

| Fonctionnalité | Règles | Preuve | Résultat |
|---|---|---|---|
| Souhaits progressifs (champs selon le choix) | RG-ENT-48 | `tests/entretiens-regles.test.ts`, `tests/ecrans-entretiens.test.tsx` | Vert |
| Rapprochement souhaits ↔ offres internes (poste visé, compétence souhaitée) | RG-SUG-06 | `tests/suggestions-offres.test.tsx` | Vert |
| Leviers de développement et pistes (catalogue de 13 dispositifs, 4 au plus, « pourquoi », retenir, suivi par la personne évaluée) | RG-ENT-49, 55, 56 | `tests/entretiens-dispositifs.test.ts`, `tests/entretiens-pistes-sql.test.ts` | Vert |
| Plan de succession : RH seule, vivier par compétences communes (seuil « prêt » 60 %), décisions, historique immuable | RG-ENT-50 à 54 | `tests/entretiens-succession.test.ts`, `tests/entretiens-succession-sql.test.ts` ; onglet absent pour manager, collaborateur, RH en vue manager | Vert |
| Objectifs de l'équipe (avancement, alertes, validation en masse) | RG-ENT-42 | `tests/entretiens-regles.test.ts` (alerte), écrans | Vert |
| Mi-année en point d'étape | RG-ENT-58 | `tests/entretiens-mi-annee-sql.test.ts` | Vert |
| Reconduire une campagne ; relance des évaluateurs choisis (une relance par jour) | RG-ENT-59, 60 | `tests/entretiens-reconduire.test.ts`, `tests/entretiens-mi-annee-sql.test.ts` | Vert |
| Kit de préparation (lecture, jamais de potentiel ni de 9-box) | RG-ENT-44 | `tests/entretiens-kit.test.tsx` | Vert |
| Équité des évaluations : RH seule, seuil de 5, écart de 0,75 | RG-ENT-61 | `tests/entretiens-equite.test.tsx`, `tests/entretiens-equite-service.test.ts` (refus manager, collaborateur, RH en vue manager) | Vert |
| Créneaux : l'évaluateur propose, l'évalué choisit, un seul créneau choisi, invitation `.ics` (évaluateur et évalué seulement), date dans la liste, pistes dans la liste | RG-ENT-62, 56 | `tests/entretiens-creneaux.test.ts` (base réelle) | Vert |
| Carte « à faire maintenant » de « Mes entretiens » | RG-ENT-63 | `tests/entretiens-carte-action.test.tsx` | Vert |
| Données de démonstration fictives (souhaits, pistes, postes clés), idempotentes | D-450 | `tests/entretiens-demo-souhaits-sql.test.ts` | Vert |
| Migrations 120 à 180 appliquées sur Supabase ; RLS activée sur les 5 nouvelles tables ; 9 fonctions présentes | D-443 à D-452 | Requête de contrôle du 14/12/2026 par la session principale | Vert |
| Parcours Playwright sur l'URL en ligne (3 rôles, URL modifiée, appel direct, 13 pouces et tablette) | tous | Non exécuté | **À faire** |

**Anomalie corrigée** : build Vercel en échec (4 déploiements) : un composant navigateur importait un service serveur (succession) ; correctif `7d9d3d0`. **Anomalies ouvertes** : aucune connue sur le module C. **À recetter en ligne après déploiement** : onglet Succession (RH), Pistes, Créneaux et téléchargement `.ics`, carte « Mes entretiens », équité sous la 9-box. Note : la démo 170 ne crée des lignes qu'une fois le jeu de la 9-box chargé.
