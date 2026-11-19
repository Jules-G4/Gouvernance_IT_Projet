# PV de recette locale : dernière passe UX (D-083)

- **Date / testeur** : 19/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, commits 15cccb4 → 48e70a1 (HEAD 21e9008). Sans Supabase, sans URL publique : recette locale seulement.
- **Référence** : `docs/produit/revue-ux-finale.md`, points 1 à 7.

## Verdict : Recette locale OK (aucune anomalie bloquante ni majeure)

Ce verdict ne vaut pas « terminé » : la recette en ligne n'est pas faite (voir « Reste à jouer en ligne »). C'est l'équipe qui déclare.

## Exécution

| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | OK, 0 erreur |
| `npm test` | OK : 47 fichiers, 870 tests verts, lancés à 23 h 07 UTC (horloge réelle, après le seuil où les tests du module B échouaient avant 48e70a1) |
| `npm run build` | OK, toutes les routes compilées |

## Contrôles par lecture du code et tests d'écran (comptes 1091, 1002, 1004, vue RH / Manager / Collaborateur)

| Contrôle | Résultat | Preuve |
|---|---|---|
| Menus bureau et barre du bas : pas de doublon, pas d'entrée du portail collaborateur en vue RH ou manager | OK | `Coquille` reçoit `roleNav = profilDeVue(vue)` ; libellé « Absences » (RH, manager) / « Mes absences » (collaborateur) ; `BoutonVueCollaborateur` supprimé (test `recette-lots-ab`), seul le sélecteur de vue reste |
| `/absences` redirige RH et manager vers « À traiter » | OK | `redirect("/absences/a-valider")` si `vue !== "collaborateur"` ; onglets masqués en vue collaborateur |
| Poser un congé en vue RH ou manager | Refusé par le serveur | `preparerPose` refuse, la page n'affiche qu'un texte d'orientation ; tests absences existants verts |
| Recherche de pages : jamais une page interdite, liste venue du serveur | OK | `pagesRecherche(vue)` appelée côté serveur avec la vue relue en base ; délégation seulement RH désigné en vue RH ; Imports seulement vue RH ; test « chaque entrée de navigation est retrouvable » |
| Texte tapé non journalisé | OK | filtrage local des pages ; la recherche de personnes ne journalise que `recherche_refusee` et `limite_recherche`, sans le terme |
| Inactifs seulement pour le RH | OK | `inclureInactifs` ignoré hors vue RH côté serveur ; case absente en manager et collaborateur |
| Collaborateur : pages seulement | OK | `personnes=false` : aucun appel au serveur ; l'action serveur refuse de toute façon un COLLABORATEUR |
| Aide à l'import comparée au moteur (`src/lib/import/`) | OK, 5 phrases exactes | séparateur `;` converti et signalé (M-IMP, rapport) ; Windows-1252 converti (`outils.ts`) ; type, service et profil inconnus = incohérence (M-IMP-29/30/31) ; `=+-@` rejeté seulement sur les colonnes de texte (`COLONNES_TEXTE`) ; 255 caractères = rejet (M-IMP-36) |
| 6 exports sans régression | OK | seuls des intitulés ont changé ; tests d'export verts |

## Anomalies (4 Mineures, 0 Bloquante, 0 Majeure)

1. **Mineure** : collaborateur qui tape un mot sans page correspondante : aucun message (l'état « aucun résultat » n'existe que pour les personnes). Correction : afficher « Aucune page ne correspond » quand `personnes` est faux et `nbPages` vaut 0.
2. **Mineure** : texte lecteur d'écran `RECHERCHE.aideLecteur` cite nom, prénom et poste, y compris pour le collaborateur qui ne cherche que des pages. Correction : utiliser un texte « pages » quand `personnes` est faux.
3. **Mineure** : aucun test d'écran de l'accueil par vue pour 1091 / 1002 / 1004 ni du redirect de `/absences` (contrôlés ici par lecture du code). Correction : ajouter un test de rendu de l'accueil et de la page `/absences` par vue.
4. **Mineure** : `revue-ux-finale.md` annonce 840 tests verts alors que la suite en compte 870. Correction : mettre le chiffre à jour.

## Reste à jouer en ligne (URL publique, Supabase)

- Menus bureau et barre du bas à 390 px, puis sur 13 pouces, avec les trois comptes dans chaque vue et le sélecteur de vue.
- Redirection de `/absences` et refus réel du serveur à la pose d'un congé en vue RH ou manager (appel direct à l'action).
- Recherche : appel direct à l'action de recherche avec la session d'un COLLABORATEUR, puis d'un MANAGER avec `inclureInactifs=true` ; vérifier que le journal ne contient pas le texte tapé.
- Agenda (semaine vide, jour courant), historique replié et brouillons masquables après rechargement.
- Import réel du CSV Windows-1252 : intitulés de colonnes à l'écran et dans les exports, texte de l'aide.
- Les 6 exports (ouverture dans Excel, intitulés), puis le scénario 5.5 complet.
