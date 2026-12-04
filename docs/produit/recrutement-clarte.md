# Challenge produit — Clarifier le module Recrutement (skill product-owner)

> **Date** : 04/12/2026 — **Demande** : Elsa PAYAN (« trop de boutons, fonctionnalités pas claires »). **Maquettes** : `docs/maquettes/recrutement-clarte.md` (CLA-01 à CLA-06). **Statut** : proposition, à valider.

## 1. Valeur utilisateur et simplicité

- **Problème** : plusieurs boutons de même poids par écran (jusqu'à 4 en en-tête + 5 ou 6 par ligne), sans « action du jour » évidente ; deux boutons pour un même sujet dans la fiche (planifier et remplir une grille) ; actions lourdes (refuser, annuler) aussi visibles que les actions positives.
- **Réponse** : une action principale par écran, le reste dans « ⋯ » ; action de carte dépendante de l'étape ; onglets ordonnés par le travail.
- **Alternative écartée** : tout regrouper dans un seul écran « pipeline ». Trop dense pour un manager et pour la tablette.

## 2. Écrans

| Mouvement | Détail |
|---|---|
| **Ajoutés** | Aucun |
| **Fusionnés** | Onglets « Notes » et « échanges » de la fiche en un seul ; option : « Demandes » dans « Offres » |
| **Supprimés** | Bouton « Mes candidatures » de la gestion des offres (déplacé dans le profil) ; bouton « Tout désélectionner » (remplacé par ✕) |

Effet : environ **20 à 30 % de boutons visibles en moins** par écran, sans perte de fonctionnalité (objectif du skill atteint sur les boutons ; l'objectif sur les écrans dépend de l'option de fusion).

## 3. Note /50

| Critère | /5 |
|---|---|
| Réduction des clics | 4 |
| Simplicité | 5 |
| Valeur utilisateur | 4 |
| Respect du CDC | 5 |
| Respect RGPD | 5 |
| Compatibilité mobile | 4 |
| Cohérence avec Jules | 4 |
| Cohérence avec le reste du produit | 4 |
| Modernité | 4 |
| Impact soutenance jury | 4 |
| **Total** | **43 / 50 : Go** |

Réserve : le menu « ⋯ » cache des actions ; chaque action déplacée doit rester trouvable (recherche de Jules mise à jour, textes d'aide).

## 4. Arbitrages à trancher (recommandation)

1. Fusionner « Demandes » dans « Offres » : **non** pour l'instant (garder l'onglet avec compteur), à revoir si l'équipe veut 4 onglets.
2. « Mes candidatures » hors gestion des offres : **oui**.
3. Bouton de carte unique selon l'étape : **oui** (le plus gros gain de clarté).
4. Onglet « Entretiens » dans la fiche et « Refuser » dans « ⋯ » : **oui**.
5. Ordre des onglets : Demandes · Offres · Vivier · Statistiques · Calendrier : **oui**.

## 5. À transmettre

- **rh-metier** : aucune nouvelle règle ; vérifier que « Refuser » dans « ⋯ » garde la confirmation et le motif (RG-REC) et que l'action de carte respecte les transitions permises (Intégré, Offre envoyée : RH seul).
- **ux-ui** : maquettes CLA-01 à CLA-06 ; tests de lisibilité 13 pouces et tablette ; mise à jour des textes d'aide de Jules (chemins « Y aller »).
- **Recette** : à rejouer en ligne avec les 3 rôles et captures avant et après (nécessite `E2E_MOT_DE_PASSE`).
