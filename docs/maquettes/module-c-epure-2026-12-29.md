# Module C épuré (maquette du 29/12/2026) : à valider avant tout code

**Statut** : proposition (skill ux-ui). **Source** : critique de design externe du 29/12/2026 (40 remarques, lecture seule). **Maquette** : `module-c-epure-2026-12-29.html`. **Périmètre** : module C seulement ; rien n'est codé ; validation d'Éloïse SCHMIT requise (nouveau parcours visuel, CLAUDE.md §7 déclencheur 4).

## Ce qui change (cinq lots, zéro onglet de plus)

| Lot | Remarques | Fichiers probables (module C seulement) |
|---|---|---|
| 1. En-tête aligné sur Recrutement : onglets, puis un seul bandeau titre avec une action primaire ; alerte « parcours à prévoir » en ligne cliquable ; plus de bandeau navy sur Talents | 1, 2, 3, 12 | `src/app/(app)/entretiens/page.tsx`, `OngletsEntretiens.tsx`, `CampagnesClient.tsx`, `TalentsClient.tsx`, `ParcoursDus.tsx`, `entretiens.module.css` |
| 2. Une action principale pleine par zone, les autres en secondaire neutre ou menu | 4, 10, 18, 19, 20, 23, 26 | `CampagnesClient.tsx`, `FormulairesClient.tsx`, `SuccessionClient.tsx`, `ListeEntretiens.tsx`, `PanneauEntretien.tsx` |
| 3. Supprimer les phrases qui expliquent l'écran ; ne plus répéter un chiffre | 6, 7, 8, 9, 13, 14, 16, 21, 40 | `SuiviCampagne.tsx`, `TableauSuiviCampagne.tsx`, `TalentsClient.tsx`, `LotPotentiel.tsx`, `PilotageEntretiens.tsx` |
| 4. Parcours en une seule rangée de six étapes numérotées (manager et collaborateur) ; l'étape décrit son état, plus de consigne contredisant « Fait » | 25, 36, 37 | `PlateauEntretien.tsx`, `src/lib/entretiens/plateau.ts` (texte de la case Programmation quand l'entretien est déjà fait), `entretiens.module.css` |
| 5. Mon équipe : une pastille par état, colonne Actions titrée ; Mes objectifs : progression au lieu de la zone blanche, un seul « Mettre à jour » | 22, 23, 38, 39 | `ListeEntretiens.tsx`, `ObjectifsBloc.tsx`, `PastilleStatut.tsx` |

À garder tel quel : grille de créneaux de « Programmer l'entretien », tableau de « Mon équipe » (avec les corrections du lot 5), sections 1 à 5 du panneau, Pilotage.

## Mis de côté (communs ou travail d'une autre étudiante : on ne touche pas, on y revient)

| Remarque | Sujet | Pourquoi on ne touche pas |
|---|---|---|
| 1 (partie autres modules) | Un gabarit d'en-tête identique pour Absences, Recrutement, Entretiens | Touche les écrans de GTA et du recrutement |
| 29 | Barre de navigation et grille à 768 px | Composant commun |
| 30, 31, 33 | Accueil RH et manager : carte « Prochaine action », carte de salutation, chiffres sans entretiens | Accueil par vue : travail d'une collègue |
| 32 | Date « 12/01/2026 » au format américain sur la carte « Jours d'absence » de l'accueil manager | GTA / accueil : à signaler à la responsable |
| 34, 35 | Popover de la cloche et historique des notifications | Composants communs |
| 44 (rapport précédent) | Cibles de 36 px du sélecteur de vue, du logo, de « Trier par » | Composants communs (design system) |

## Questions fermées

- **Q-UX-EPU-01 (en-tête).** A (recommandé) : comme Recrutement (bandeau lavande avec titre et action). B : titre simple sur fond crème, sans bandeau (proposition du critique, mais différent de Recrutement).
- **Q-UX-EPU-02.** Retirer toutes les phrases d'explication sans les déplacer (recommandé), la règle utile restant dans une infobulle ?
- **Q-UX-EPU-03.** Barre d'actions fixe en pied du panneau d'entretien (remarque 26) : dans ce lot ou après le 31/12 ? Recommandé : après, car elle touche les droits d'écriture du panneau.

## Points pour le développement et la recette

- Les `data-testid` existants sont conservés ; les tests de rendu (`tests/ecrans`) et les E2E de lecture seule (`tests/e2e/entretiens-recette-module-c.spec.ts`) sont ajustés aux nouveaux libellés.
- Statuts en mot + icône, cibles ≥ 44 px dans le module C, 13 pouces et tablette (768 px : étapes en deux rangées de trois, lues de gauche à droite).
- Aucune règle RG-ENT ni aucun droit ne change ; seule la case Programmation du plateau change de texte quand l'étape est faite sans date.
