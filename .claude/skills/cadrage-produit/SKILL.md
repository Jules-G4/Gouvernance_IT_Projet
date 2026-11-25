---
name: cadrage-produit
description: "Grille d'évaluation produit sur 50 (dix critères notés sur 5), justification d'un nouvel écran, modèle d'arbitrage et règle « moins d'écrans, moins de clics » pour challenger une fonctionnalité, un écran, un menu ou un parcours du SIRH « Jules » avant toute spécification. Agent : product-owner."
---

# Cadrage produit

## 1. Questions à poser pour chaque proposition

1. **Valeur utilisateur** : quel problème de quel rôle est résolu ? Comment fait-il aujourd'hui ?
2. **Simplicité** : peut-on faire plus simple ? Peut-on ne rien faire ?
3. **Clics** : combien de clics depuis l'accueil, avant et après ?
4. **Fusion** : peut-elle vivre dans un écran existant (carte, onglet, tiroir, écran vide, confirmation) ?
5. **CDC et décisions** : quelle section du CDC, quelle décision `D-xxx` ? Un écart au CDC doit être signalé comme tel.

Règle par défaut : **un besoin utilisateur = une expérience**, pas « une fonctionnalité = une page ». Objectif : −20 à −30 % d'écrans et de parcours sans perdre de fonctionnalité (D-075).

## 2. Avant tout nouvel écran (obligatoire)

- Pourquoi il est nécessaire.
- Pourquoi il ne peut pas être fusionné avec un écran existant.
- Alternatives étudiées (au moins deux), avec leur note /50.

## 3. Grille /50

| Critère | /5 | Justification en une phrase |
|---|---|---|
| Réduction des clics | | |
| Simplicité | | |
| Valeur utilisateur | | |
| Respect du CDC | | |
| Respect RGPD | | |
| Compatibilité mobile | | |
| Cohérence avec Jules | | |
| Cohérence avec le reste du produit | | |
| Modernité | | |
| Impact soutenance jury | | |
| **Total** | **/50** | |

Repère : 5 = exemplaire, 3 = acceptable, 1 = problème à corriger avant d'aller plus loin. Une note RGPD ou CDC ≤ 2 se signale en tête du compte rendu.

## 4. Modèle d'arbitrage (une ligne par demande)

| N° | Demande | État (✅ fait · ◐ en partie · ⬜ à faire) | Proposition retenue (note /50) | Alternatives (notes) | Effort estimé | Arbitrage demandé à l'équipe |
|---|---|---|---|---|---|---|

Chaque arbitrage est une **question fermée** avec ta recommandation. L'équipe tranche ; l'orchestrateur consigne dans `docs/decisions.md`.

## 5. Repères produit

- Référence d'usage : la facilité d'adoption de Gmail, Google Agenda, Canva, Notion, Slack, LinkedIn, Linear (comprendre pourquoi, ne pas copier).
- Jules aide, accompagne, explique, rappelle, onboarde, confirme ; jamais décoratif ; jamais dans la barre latérale, les menus ni les zones de travail.
- Priorité de livraison : GTA > un module complet > le second module (CLAUDE.md §2).
