# PV de la recette externe finale du module C (29/12/2026)

Passe complète en **lecture seule** par une autre IA, sur l'aperçu du dernier lien de partage, avec quatre comptes (Isabelle LEFEVRE RH_ADMIN, Adrien FRANCOIS et Françoise PERRIN MANAGER, Christophe FONTAINE COLLABORATEUR). Résultat annoncé : 47 points, 1 majeur, 6 mineurs, 38 conformes, 2 à confirmer. Aucun contournement de droits (54 requêtes d'URL directes, refus ou contenu attendus à chaque fois ; accès au PDF d'un autre refusé).

## Tri de la session principale
| Lignes | Constat | Tri | Raison |
|---|---|---|---|
| 1 (« majeure ») | Isabelle n'a pas de « Vue Manager » dans le sélecteur | **Conforme (RG-GTA-95)** | Une RH_ADMIN n'a la vue Manager que si elle a au moins un subordonné actif ; Isabelle n'en a pas dans les données. Hors module C. Ses entretiens à conduire passent par « Mes évaluations à conduire ». |
| 3 | « Mes évaluations à conduire » n'apparaît que sur son URL | **Conforme (D-458)** | Onglet masqué tant que la RH n'a aucun entretien à son nom à traiter (compteur à 0), visible quand on est dessus. |
| 5 | Collaborateur : une page, deux blocs | **Conforme (connu)** | Choix de conception du module C. |
| 16, 39 | Jules décrit l'action « Ajuster », introuvable | **Anomalie mineure réelle, corrigée** | Le bouton s'appelle « Corriger » (sous-onglet de saisie réservé à la RH). Texte du sujet Jules J-ENT-33 corrigé ; la mention « Ajusté » apparaît bien après une correction (non déclenchée ici : lecture seule). |
| 18 | « Parcours dus » : bandeau sans détail ni lien | **Piste visuelle** | Information présente, forme à améliorer : à traiter avec la maquette visuelle. |
| 34 | Accueil RH : pas de lignes de pilotage entretiens | **À confirmer, non reproduit** | Code et test présents (`tests/accueil-pilotage-entretiens-rh.test.ts`) ; la carte est plafonnée à 5 lignes avec « autres » à déplier : cause probable. À revérifier dépliée. |
| 36 | Calendrier : aucun entretien planifié dans les données | **Non testable** | Visibilité nominative couverte par les tests de droits ; à vérifier avec un entretien planifié en démonstration. |
| 44 | Boutons < 44 px | **Partiellement corrigé / exceptions du design system** | Filtre, lien PDF : 44 px (confirmé). Ouvrir / Programmer / Rappeler passés à 44 px dans le module C après ce contrôle (push suivant). Restent 36 px : sélecteur de vue, logo, en-têtes « Trier par », poignées : composants communs à tous les modules (design system : 36 px à la souris seulement). |

## Avis visuel de l'autre IA (questions a, b, c)
- **9-box manager** : noms dans les cases, « Voir la liste » sans note ni évaluation : propre. Rien à changer.
- **Plateau d'étapes** : clair pour le collaborateur (phrase-résumé), moins pour le manager (serpentin sans flèche ni numéro, badge « Tu es ici » sans trait de liaison, pas de carte-résumé équivalente). **Proposition à maquetter** : numéroter 1 à 6 ou ajouter une flèche de sens, carte-résumé « Prochaine étape » côté manager.
- **Écran le moins clair : Pilotage RH** : « En retard 99 » et « Sans date 160 » faciles à confondre, quatre liens « Voir par campagne » identiques, barres à quatre segments, « 58 restants sur 74 » ambigu (entretiens ou personnes ?), note de règle en bas. **À maquetter**.

## Suite
Corrections visuelles (plateau, Pilotage, parcours dus) : maquette à valider par Éloïse avant tout code (CLAUDE.md §7).
