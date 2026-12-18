# Module C — lot 0 : challenge produit (14/12/2026)

> **Statut : Proposée.** Étape 0 du circuit pour le lot 0 (C-01, C-14, C-02, C-03, C-05, C-08, C-11). Périmètre : **module C uniquement** (consigne d'Éloïse du 14/12 : on ne modifie pas les autres modules). Contexte : `module-c-etat-des-lieux-2026-12-14.md`.

## Besoin par rôle

- **RH_ADMIN** : savoir **qui doit agir** dans une campagne et **qui est bloqué**, sans ouvrir chaque entretien ; retrouver une personne vite.
- **MANAGER** : voir en un coup d'œil où en est chaque entretien de son équipe et quoi faire ensuite.
- **Tous** : ne jamais voir son propre entretien dans une vue de gestion (confusion des rôles, risque de conflit d'intérêts).

## Alternatives étudiées

| Point | Option retenue | Écartée | Pourquoi |
|---|---|---|---|
| C-01, C-14 | Retirer l'onglet en vue RH et manager, refuser côté serveur | Garder l'onglet avec un bandeau d'explication | Un onglet qui ne sert pas est du bruit ; la vue Collaborateur existe déjà |
| C-02 | Recherche **dans le suivi de campagne** (Q1 option B, non répondue : retenue par défaut) | Nouvelle liste RH de tous les entretiens | Aucun écran en plus |
| C-03, C-11 | Colonne « Prochaine étape » + frise + pastilles dans les écrans existants | Nouvel écran « relances » | Zéro écran, un filtre suffit pour savoir qui relancer |
| C-05 | Données de démo + replier les non-positionnés + clic sur une case | Nouvelle page de calibrage | Le module paraît vide aujourd'hui, le besoin est la donnée |
| C-08 | Test E2E qui clique chaque lien + message d'onglet clair | — | Aucun écran |

## Note /50 (lot 0 entier)

| Critère | /5 | Critère | /5 |
|---|---|---|---|
| Réduction des clics | 4 | Respect RGPD | 5 |
| Simplicité | 4 | Compatibilité mobile | 4 |
| Valeur utilisateur | 5 | Cohérence Jules | 3 |
| Respect du CDC | 5 | Cohérence produit | 4 |
| Modernité | 3 | Impact soutenance | 5 |
| **Total** | | | **42/50 — Go** |

## Écrans

Ajoutés : **0**. Fusionnés : 0. Supprimés : 1 onglet (« Mes entretiens » en vue RH et manager). Modifiés : suivi de campagne, listes À réaliser et Mon équipe, page Talents.

## Arbitrages à trancher

1. Libellés de la « prochaine étape » : ceux de ton prompt disent « le manager », or l'évaluateur peut être un RH_ADMIN (RG-ENT-04). **Recommandation** : garder « Le manager … » comme demandé, sauf quand l'évaluateur n'est pas MANAGER : « L'évaluateur … ».
2. Seuil du « sans action depuis N jours » : **7 jours** proposés (même logique que le Kanban, RG-REC-116).
3. Dans le suivi de campagne, le RH voit-il sa **propre ligne** (statut seul, sans lien) ? **Recommandation** : oui, pour que le comptage reste exact (66 sur 66), mais jamais ouvrable en vue RH.

## À transmettre

rh-metier : RG-ENT-28 à 31. rgpd-securite : contournements CT-ENT-28 à 35. ux-ui : `docs/maquettes/module-c-lot0.md`. qa-e2e : E2E des liens (C-08) et des 3 rôles × 3 vues.
