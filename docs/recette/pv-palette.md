# PV de recette locale — palette « Sauge & corail » (D-094)

- **Date / testeur** : 19/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : commit 42e0771 (palette) sur 4af926f (corrections accueil copilote). **Local uniquement, sans URL publique** : cette recette ne permet pas de déclarer la fonctionnalité terminée.
- **Verdict** : **Recette locale OK** — 0 bloquante, 0 majeure, 3 mineures. Reste à voir à l'œil en ligne (section finale).

## 1. Lint, tests, build
| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc --noEmit) | OK, aucune erreur |
| `npm test` (vitest) | OK : 86 fichiers, 1 388 tests passés |
| `next build` | OK |

## 2. Contrastes
- Script `docs/recette/scripts/passe-graphique-contrastes-palette.js` relancé : **0 échec**.
- Vérification indépendante (calcul WCAG 2.1 en Python, puis mesure des couleurs calculées par Chromium dans le rendu réel). Valeurs concordantes avec le script.

| Couple | Ratio | Seuil | Verdict |
|---|---|---|---|
| Bouton primaire : blanc sur sauge #4F6B49 | 5,95 (7,86 au survol) | 4,5 | OK |
| Lien / bouton discret : sauge sur crème #FAF7F0 | 5,56 (5,95 sur blanc, 5,05 sur surface-2) | 4,5 | OK |
| Focus : contour 2 px sauge sur crème / surface-2 | 5,56 / 5,05 | 3 | OK |
| Navigation active : #2F4429 sur sauge doux #E6ECDC | 8,79 | 4,5 | OK |
| Bordure sauge sur sauge doux (bascule enfoncée) | 4,93 | 3 | OK |
| Texte secondaire #62594F sur crème / surface-2 / sauge doux | 6,41 / 5,83 / 5,68 | 4,5 | OK |
| Terracotta #B5472A sur crème / blanc / surface-2 | 5,03 / 5,39 / 4,57 | 4,5 | OK (marge faible sur surface-2) |
| Terracotta foncé sur poudre (phrase de Jules) | 7,47 | 4,5 | OK |
| Bordure de champ sur crème | 3,74 | 3 | OK |
| Statuts (texte sur fond) mesurés dans le rendu | succès 6,89 · attention 6,66 · erreur 7,56 · info 9,58 · information 8,41 · inactif 6,25 · neutre 12,75 · poudre 7,47 | 4,5 | OK |

## 3. Couleurs en dur et cohérence sauge / succès
- Aucun hex ni `rgb()` dans `src/` hors `src/app/theme.css` (grep sur .css, .ts, .tsx) : les variables ne sont pas contournées.
- Restent dans `theme.css` des `rgba(51, 38, 31, …)` (ombres, voile) calculés sur l'ancien brun #33261F, alors que l'encre est maintenant #2A2622 : voir ANO-PAL-01.
- Sauge (#4F6B49, teinte 109°) distincte du vert de succès (#145C38 sur #DDF3E6) : dans le rendu, les 6 statuts à teinte ont **icône + mot** ; « neutre » et « poudre » n'ont ni icône ni teinte de statut (mot seul, pas de signification d'état). Aucune confusion de sens constatée : un statut de succès reste reconnaissable à son coche et à son mot, jamais à la seule couleur.

## 4. Rendu Chromium (390 / 768 / 1280 px)
Méthode : copie hors dépôt du commit 42e0771, proxy d'authentification retiré, page d'exemple avec les vrais composants (Coquille, JulesHero grand, boutons, champs, onglets, badges, carte Jules, bannière) et la vraie `theme.css` ; polices Google non chargées (repli système). Aucune donnée réelle.

| Largeur | Débordement horizontal | Focus clavier (14 tabulations) | Jules |
|---|---|---|---|
| 390 | aucun (scrollWidth = 390) | 14/14 contours visibles, 2 px sauge | 88 × 88 px |
| 768 | aucun | 14/14 | **130 × 120 px** (hauteur 120 demandée : OK) |
| 1280 | aucun | 14/14 (liens de menu : contour 3 px encre, lisible) | 180 × 191 px |

Captures : `docs/recette/preuves/palette-retest-390.png`, `palette-retest-768.png`, `palette-retest-1280.png`.

## 5. Non-régression
- `42e0771` : uniquement CSS et variables (theme.css + 4 feuilles .module.css) et documentation ; aucun test touché.
- `4af926f` : textes (tutoiement, libellés), classe `lien-autonome`, hauteur de Jules, et **deux changements de logique** hors « CSS/variables/textes » : `etatDuJour` (les lignes d'information ne comptent plus comme actions, ANO-AC-01) et bouton « Passer » désormais affiché à la dernière étape de la visite. Ces changements correspondent aux anomalies corrigées annoncées ; ils sont couverts par un test ajouté.
- Tests : aucun supprimé ; un seul modifié (`tests/accueil-copilote-phrases.test.tsx`) : attendu « décision » devient « correction » (aligné sur le nouveau texte), plus un test ajouté. Pas d'affaiblissement constaté.

## Anomalies
| ID | Gravité | Constat | Attendu |
|---|---|---|---|
| ANO-PAL-01 | Mineure | Ombres et voile (`--jules-ombre-*`, `--jules-voile`) restent en `rgba(51, 38, 31)` (ancien brun) ; `--jules-ombre-defilement` en `rgba(60, 40, 20)` | Dériver de l'encre #2A2622 (42, 38, 34) pour la cohérence ; effet visuel quasi nul |
| ANO-PAL-02 | Mineure | Commentaires périmés : `theme.css` « Focus … 2 px terracotta », `ui.module.css` « barre 3 px terracotta » (onglets), `connexion/page.tsx` « focus terracotta » alors que tout est sauge | Mettre les commentaires à jour (risque de mauvaise lecture par un futur développeur) |
| ANO-PAL-03 | Mineure | Jules à 1280 px mesuré 180 × 191 px alors que le commentaire de `JulesHero` annonce « 160 px bureau » | Aligner commentaire ou taille (décision UX) |

## Reste à voir à l'œil en ligne
1. Navigation active (barre latérale sauge doux, barre du bas) : ratios calculés mais l'état actif n'a pas été rendu (la page d'exemple n'est pas une rubrique du menu).
2. Rendu des polices réelles (Bricolage Grotesque, Figtree) : non chargées dans cet environnement.
3. Distinction visuelle sauge / vert de succès sur un écran réel (téléphone, luminosité basse), notamment « Se déconnecter » et bouton primaire à côté d'une bannière de succès.
4. Pages métier réelles (Kanban, calendrier d'absences, 9-box, PDF) : non rendues ici, seules les feuilles de style communes l'ont été.
5. Contour de focus sur le panneau terracotta de la page de connexion (classe `.fond-sombre`) et sur la zone de dépôt de l'import.
