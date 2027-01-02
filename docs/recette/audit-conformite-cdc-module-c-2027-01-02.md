# Audit de conformité du module C au CDC §8 (02/01/2027)

Demande d'Éloïse SCHMIT après la 8ᵉ passe : « regarde si on n'a aucun écart avec le cahier des charges ». Méthode : relecture du CDC §8.1 à §8.5 et du scénario de démonstration, rapprochée des règles (`docs/regles/module-c-entretiens.md`), des décisions (`docs/decisions.md`) et d'un contrôle du code aux points sensibles. **Ce n'est pas un test en ligne** : la recette des passes 1 à 8 couvre les parcours.

## Résultat
**Un écart réel trouvé et corrigé** (§8.4, statut côté manager, D-727). Les autres exigences sont conformes ; quelques ajouts et une incohérence de rédaction sont listés en fin de document.

| CDC | Exigence | Verdict | Où |
|---|---|---|---|
| §8.1 | Campagne : nom, type (annuel / parcours / mi-année), dates, population (tous / service / type de contrat) | Conforme (mi-année : hypothèse QC-04 A, consignée) | RG-ENT-01, 02, 16 |
| §8.1 | Un entretien par collaborateur, `id_manager` évaluateur | Conforme ; écart **consigné** : évaluateur freelance remplacé par la RH désignée | RG-ENT-03, 04 ; D-085 |
| §8.1 | Parcours pro : entretiens dus (1ʳᵉ année, plus de 4 ans) — bonus | Conforme | RG-ENT-27 |
| §8.1 | % complétés, retardataires, relance visuelle du manager | Conforme | RG-ENT-12, 73, 74 |
| §8.2 | 5 sections, rédacteurs, 3 à 5 objectifs, somme = 100 % contrôlée | Conforme | RG-ENT-06, 08 |
| §8.2 | Statuts Brouillon / En cours / Soumis / Signé | Conforme ; le statut « Non réalisé — départ » est un **complément** | RG-ENT-05, 14 |
| §8.3 | Soumission puis notification ; commentaires sans modifier l'évaluation ; double validation ; Signé non modifiable ; PDF | Conforme (droits contrôlés côté serveur, testés) | RG-ENT-09, 10, 26 |
| §8.4 | Objectifs du dernier entretien, depuis la fiche | Conforme | RG-ENT-15 |
| §8.4 | 4 statuts, commentaire, date, historique | Conforme | RG-ENT-15, 41 |
| §8.4 | **MANAGER et COLLABORATEUR mettent à jour le statut** | **Écart trouvé : le manager n'avait aucune commande** ; **corrigé** (D-727) | `ObjectifsBloc.tsx` |
| §8.4 | Synthèse de l'équipe par statut (manager) | Conforme | RG-ENT-42 |
| §8.5 | 3 derniers entretiens, comparaison des notes | Conforme | RG-ENT-17 |
| §8.5 | 9-box : X = note globale, Y = potentiel 1 à 3 défini par le RH_ADMIN | Conforme : RG-ENT-81 (performance par les objectifs) et RG-ENT-82 (potentiel proposé par le manager) **abandonnées** le 18/12 pour respecter le CDC | RG-ENT-18, 19, 23 |
| §8.5 | Initiales ou prénoms, filtre par service | Conforme | page Talents |
| §8.5 | Jamais accessible au COLLABORATEUR | Conforme (refus serveur, testé à chaque passe) | RG-ENT-26 |

## Scénario de démonstration
1. Campagne « Entretien annuel 2027 » pour VENTES : possible.
2. Le manager remplit ; somme des poids contrôlée : conforme.
3. « Le COLLABORATEUR commente et valide ; le formulaire passe en Signé » : **à expliquer en soutenance** : le CDC §8.3 demande une double validation (Vu par la personne **et** Finalisé par le manager). Le formulaire passe donc en Signé après le « Finalisé » du manager, pas dès le « Vu ». C'est la lecture du §8.3, pas un écart.
4. 9-box pour la RH, refusée au collaborateur : conforme.

## Ajouts qui ne contredisent pas le CDC
Créneaux d'entretien, préparation du collaborateur, « Reprendre la main » avant le « Vu » (RG-ENT-90, 103), avis interne (RG-ENT-99), mises à jour d'objectifs à valider (RG-ENT-41, 104), Pilotage RH, Succession et vivier, exports. Tous sont validés et consignés. Le CDC §2.1 prévoit un seul module ; le choix de deux modules est D-001 (réponse de l'enseignant non consignée, Q-CDC-01).

## Point de rédaction à corriger (règle Validée : ton accord d'abord)
RG-ENT-05 écrit « sans retour arrière » et « aucune réouverture (S-ENT-05) » alors que RG-ENT-90 (Validée) permet à l'évaluateur de rouvrir un entretien Soumis avant le « Vu ». Le CDC ne l'interdit pas ; c'est le texte de RG-ENT-05 qui est à harmoniser.
