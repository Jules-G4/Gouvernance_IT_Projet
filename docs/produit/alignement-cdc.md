# Évaluation produit — Alignement strict sur le CDC (D-129 à D-135)

> Skill product-owner, 29/11/2026. Demande d'Elsa PAYAN : « coller au cahier des charges ».

## 1. Ce qui change pour l'utilisateur

| # | Changement | Écran touché | Clics | Écran ajouté ? |
|---|---|---|---|---|
| 1 | **Maladie** (D-129) : la demande part au manager direct, qui valide ou refuse avec motif, comme un congé. Le badge « Prise en compte » disparaît. | « À valider » (manager), « Poser un congé », détail d'une demande | = (même bouton Valider / Refuser) | Non |
| 2 | **Équipe directe** (D-130) : le manager ne voit que ses subordonnés directs (plus ceux d'un subordonné direct inactif, repli D-024). Le filtre « Mes équipes / Toute ma ligne » du tableau de bord **disparaît**. | Tableau de bord manager, liste « Équipe », fiche, Entretiens > Mon équipe, Talents (9-box), exports | **−1** (filtre supprimé) | Non |
| 3 | **Import strict** (D-131) : une date JJ/MM/AAAA rejette la ligne (valeur fautive affichée), un fichier à « ; » est refusé avec un message explicite. | Rapport d'import, message de refus | = | Non |
| 4 | **Campagnes strictes** (D-132) : freelances et stagiaires reçoivent un entretien ; l'évaluateur est le `id_manager`. | Création et suivi de campagne | = | Non |
| 5 | **Parcours professionnel dû** (D-133, bonus) : à la création d'une campagne de type « parcours professionnel », une ligne « N collaborateurs dont l'entretien est dû » avec un filtre « Dus seulement » dans le suivi. | Création / suivi de campagne | +0 (information affichée sans clic), +1 pour filtrer | Non |
| 6 | Écarts mineurs (D-135) : checklist d'onboarding cochée par le manager, « Autre » du freelance soumis au manager, date de publication saisissable. | Onboarding, Poser un congé, Offre | = | Non |

**Bilan écrans** : 0 ajouté, 0 supprimé, 1 contrôle supprimé (filtre de périmètre). Aucune nouvelle entrée de menu.

## 2. Note /50

| Critère | Note | Commentaire |
|---|---|---|
| Réduction des clics | 4 | Un filtre en moins ; rien en plus |
| Simplicité | 5 | Un seul circuit d'absence pour tous les types ; périmètre manager évident (« mon équipe ») |
| Valeur utilisateur | 3 | Peu de valeur nouvelle pour l'utilisateur ; la valeur est la conformité |
| Respect du CDC | 5 | Objectif même du lot |
| Respect RGPD | 2 | Maladie visible du manager (donnée de santé, art. 9) : recul assumé, à atténuer (voir rgpd-securite) |
| Compatibilité mobile | 5 | Aucun nouvel écran |
| Cohérence avec Jules | 4 | Phrases de Jules à revoir (Maladie « prise en compte par le service RH » devient fausse) |
| Cohérence produit | 4 | Retire des exceptions ; quelques textes et la fiche d'aide à mettre à jour |
| Modernité | 3 | Neutre |
| Impact soutenance | 5 | Plus aucun écart à défendre sur le socle GTA ; bonus §8.1 démontrable |
| **Total** | **40/50** | **Go** |

## 3. Arbitrages (recommandations)

1. **Maladie dans le « Qui est absent ? » et l'agenda d'équipe** : garder « Absent(e) » sans type (le CDC ne demande le type qu'au valideur). → recommandé.
2. **Bonus parcours dû** : information dans le suivi de campagne existant, **pas** de nouvel écran ni d'alerte d'accueil. → recommandé.
3. **Filtre de périmètre supprimé** plutôt que figé : moins d'interface. → recommandé.

## 4. À transmettre

- **rh-metier** : règles des 6 points, cas limites (Maladie dans le passé, solde non déduit, manager absent ; DG sans manager ; freelance évaluateur ; date de référence du « dû »).
- **ux-ui** : libellés (refus d'une Maladie, refus d'un fichier à « ; »), ligne « dus » dans le suivi, retrait du filtre, textes de Jules.
