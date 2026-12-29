# PV de recette : module C, lot « Piloter les entretiens » et refontes (28/12/2026)

**Périmètre** : D-672, RG-ENT-89 à 94 ; plateau de l'entretien, carte d'objectif, statistiques de campagne filtrables, recherche d'évaluateur, page « Programmer l'entretien ».
**Cible** : aperçu Vercel du commit `267b2eee` (branch `claude/amazing-mayer-8dc3sr`), base de données de démonstration. **Lecture seule** : aucun clic sur « Confirmer », « Relancer », « Reprendre la main » ni « Rappeler » (CLAUDE.md §11.7).
**Formats** : 13 pouces et tablette. **Comptes** : RH (1091), manager (1002), collaborateur (1004).

## Résultat E2E (`tests/e2e/entretiens-lot-piloter-2026-12-28.spec.ts`) : 16 verts sur 16 (8 scénarios × 2 formats)

| Scénario | Rôle | Résultat |
|---|---|---|
| Compteurs du Pilotage cliquables, lien vers « À relancer » (RG-ENT-94) | RH | OK |
| Aucune alerte « à débloquer » / « évaluateurs en retard » dans l'accueil | Manager, Collaborateur | OK (contournement : alerte réservée au RH en vue RH) |
| Alertes de l'accueil RH sans nom d'évaluateur | RH | OK |
| Suivi de campagne : statistiques, bouton « Filtres », périmètre Service / Évaluateur | RH | OK |
| Pas de bouton « Changer d'évaluateur » dans les entretiens | Manager, Collaborateur | OK (droit RH côté serveur) |
| « Mon parcours » : plateau, case en cours dite en mots (« Tu es ici ») | Collaborateur | OK |

## Vitest
Suite complète : 4 508 verts sur 4 514 avant correctifs. Deux échecs causés par ma branch corrigés (rejeu de migration, test People analytics). **4 échecs restants, hors module C et déjà présents sur `develop`** : `absences-sql` (annulation), `accueil-faire-maintenant-roles` ×2 (relance > 7 jours), `carriere-sql` (RG-CAR-09). Cause probable : ces tests utilisent des dates fixes de décembre 2026 alors que la date du jour a avancé (absence « déjà commencée », demande vieille de plus d'une semaine, clôture dépassée). Ils appartiennent à l'équipe GTA / Carrière : à traiter par elle.

## Non couvert (à faire)
- Écritures (changer d'évaluateur, reprendre la main, rappeler, enregistrement automatique, programmer un créneau) : à rejouer avec `E2E_ECRITURE=1` sur une base de test (il n'existe qu'une seule base, la production).
- Recette visuelle du plateau et de la page « Programmer l'entretien » sur téléphone (le format téléphone n'est pas dans la configuration Playwright).
- Tests Vitest du composant `PagePlanification`.

**Anomalies ouvertes** : aucune bloquante ni majeure constatée sur ce périmètre en lecture seule.
