# Module C épuré (maquette v4 du 29/12/2026) : à valider avant tout code

**Statut** : proposition v3 (v2 + écrans « 1 bis », « 3 bis » et « 6 bis » : titres, clic sur « + n », clics du suivi de campagne), après les retours d'Éloïse du 29/12/2026 (skill ux-ui). **Source** : critique de design externe du 29/12/2026 (40 remarques, lecture seule). **Maquette** : `module-c-epure-2026-12-29.html`. **Périmètre** : module C seulement ; rien n'est codé ; validation d'Éloïse SCHMIT requise (nouveau parcours visuel, CLAUDE.md §7 déclencheur 4).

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

## Retours d'Éloïse intégrés (v2)

- **Ok tel quel** : en-tête comme Recrutement (Q-UX-EPU-01 = A), rangée de six étapes (UX à regarder de près à 768 px), Mon équipe, Mes objectifs, Succession et Formulaires.
- **Carte de campagne** : les pastilles (type, dates, population) sont **gardées** ; seuls Modifier et Reconduire perdent leur couleur.
- **9-box** : titre dans un bandeau ; « 79 sur 85 positionnés » en pastille-chiffre à part, dit une seule fois (la ligne en doublon disparaît) ; filtres et cases comme proposé ; « + 1 », « + 5 », « + 11 » deviennent des boutons qui ouvrent la liste des autres noms.
- **Suivi de campagne** : bouton « Actions » inchangé ; phrase « lecture seule » supprimée ; les quatre cartes d'avant reviennent (82 · 49 % · 42 · 11 j) ; la barre est étiquetée « Signés 40 / 82 » ; « 14 évaluateurs en retard » devient une ligne dépliable claire, séparée de « Filtres » (qui reste sur la ligne de la liste).
- **Phrases d'explication** : supprimées (Q-UX-EPU-02 = oui).
- **Panneau d'entretien** : barre d'actions fixe en pied dans ce lot (Q-UX-EPU-03 = oui) ; seule la position des boutons change, droits et actions serveur inchangés.

## Précisions du 29/12/2026 (retours sur la v2)

- **« + n » de la 9-box** : le clic ouvre le panneau « Personnes de la case » qui existe déjà (aujourd'hui via « Voir la liste ») ; chaque nom y est cliquable vers la fiche collaborateur (droits inchangés).
- **Fiche collaborateur** : le bloc « Entretiens et objectifs » (lecture seule) réutilise `ObjectifsBloc`, donc la nouvelle progression des objectifs s'y affichera ; à vérifier en recette après le développement.
- **Suivi de campagne** : « évaluateurs en retard » déplie la liste existante (avancement par évaluateur, relance RH) ; « Filtres » ouvre le panneau service/évaluateur existant au-dessus de la liste (écran 6 bis).
- **Titres** : un seul bandeau lavande par page ; sous-pages avec « Retour » + titre de l'objet + actions à droite (écran 1 bis).

## Retours sur la v3 (v4)

- **Noms dans les titres** (« Programmer l'entretien de Camille DURAND », « Entretien de … ») : le nom variable est mis dans une pastille blanche à contour, visuellement distincte du titre.
- **9-box** : les noms (dans les cases et dans la liste) sont des liens soulignés vers la fiche, sans « Voir la fiche » ; « + n » (et « Voir la liste ») ouvre la liste **complète** de la case, pas seulement les autres personnes.
- **Suivi de campagne** : « Évaluateurs en retard » devient une ligne d'accordéon avec pastille « ⚠ 14 » (plus un bouton d'alerte) ; la recherche et « Filtres » sont sur une ligne juste au-dessus du tableau, le titre « Entretiens de la campagne » est seul au-dessus.

## Points pour le développement et la recette

- Les `data-testid` existants sont conservés ; les tests de rendu (`tests/ecrans`) et les E2E de lecture seule (`tests/e2e/entretiens-recette-module-c.spec.ts`) sont ajustés aux nouveaux libellés.
- Statuts en mot + icône, cibles ≥ 44 px dans le module C, 13 pouces et tablette (768 px : étapes en deux rangées de trois, lues de gauche à droite).
- Aucune règle RG-ENT ni aucun droit ne change ; seule la case Programmation du plateau change de texte quand l'étape est faite sans date.

- Lot 6 (ajouté) : barre d'actions fixe du panneau (remarques 24, 26) : `PanneauEntretien.tsx` (pied de tiroir) et `entretiens.module.css` ; la barre n'affiche que les boutons que `e.droits` autorise déjà.
