# Glossaire de vocabulaire : proposition à valider (module recrutement)

**Statut : proposé, non appliqué.** Rien n'est modifié dans l'application tant que l'équipe n'a pas validé (CLAUDE.md §7, déclencheur 4 : changement visible). Origine : demande d'Elsa PAYAN du 04/12/2026 (« même vocabulaire partout », principe : garder plusieurs façons de faire une même action, mais un seul mot par chose).

Principe : **un mot = une chose = un seul libellé**, partout (boutons, titres, messages, historique, exports, PDF).

## Termes à unifier (constats relevés dans le code et sur l'URL publique)

| # | Chose désignée | Variantes aujourd'hui | Proposition |
|---|---|---|---|
| 1 | Entretien avec un candidat | « Planifier un entretien » (8), « Planifier l'entretien » (5), « Nouvel événement » + type « Entretien avec un candidat », « Annuler l'événement » (pour un entretien) | Toujours **« entretien »** pour un entretien de recrutement : « Planifier un entretien », « Annuler l'entretien ». **« Événement »** reste réservé aux événements personnels du calendrier. |
| 2 | Entretien de recrutement et entretien annuel | Entrée de menu « Entretiens » (module performance) et « Planifier un entretien » (recrutement) | Module C : **« Entretiens annuels »** (menu). Recrutement : **« entretien de recrutement »** quand le contexte ne suffit pas (calendrier, accueil). |
| 3 | Refuser une candidature | « Refuser », « Refuser la candidature », colonne « Refusé », « Gérer les refus », « Refus sans motif », « Motif à préciser », « Je donnerai un motif plus tard » | Verbe **« Refuser »**, état **« Refusé »**. Motif non renseigné : toujours **« motif à préciser »** (menu, bouton, case, historique). Page : « Refus à préciser ». Case : « Je préciserai le motif plus tard ». |
| 4 | Mettre de côté au tri | « Voir plus tard » (bouton), « mise de côté pour plus tard », « Revoir les n candidatures mises de côté » | **« Reporter »** (bouton), **« candidatures reportées »** (messages). Ne plus mélanger avec le motif « à préciser ». |
| 5 | Créer la fiche du collaborateur après « Intégré » | « Créer le profil collaborateur » (4), « Créer le collaborateur » (11) | **« Créer le collaborateur »**. « Profil » est réservé au profil d'accès (RH_ADMIN, MANAGER, COLLABORATEUR). |
| 6 | Annuler / supprimer / retirer / garder | « Annuler l'offre », « Annuler l'événement », « Supprimer l'événement », « Retirer » (candidature, 48 occurrences), « Ne pas annuler », « Garder » | **Annuler** = arrêter quelque chose de planifié ou de publié (offre, entretien). **Supprimer** = effacer pour de bon (événement perso, modèle). **Retirer** = ce que fait le collaborateur de sa candidature. Bouton de sortie d'une confirmation : toujours **« Garder »**. |
| 7 | Entrée de menu des offres | RH « Recrutement », manager « Mes offres », collaborateur « Offres ouvertes » | Inchangé (chaque rôle voit son mot), mais le titre de page reprend le libellé du menu. |
| 8 | Étape après la préselection | « Offre envoyée », « Intégré », « Onboarding » (onglet), « Intégration » | Étapes inchangées. Après « Intégré », l'onglet et les textes disent **« Onboarding »** ; « Intégration » ne sert plus qu'à l'historique si besoin (à remplacer par « Intégré »). |
| 9 | Candidat, candidature, carte, fiche | « carte » dans les textes d'aide, « profil » pour un candidat | **Candidature** (le dossier dans une offre), **candidat** (la personne), **fiche** (la fenêtre). « Carte » ne s'écrit plus à l'écran. |
| 10 | Message « CV obligatoire » | Affiché deux fois dans la fenêtre « Postuler » | Un seul message. |

## Recommandations pour réduire la complexité (sans retirer les chemins multiples)

1. **Un seul mot par chose** (tableau ci-dessus) : c'est le gain le plus fort pour le moins de code.
2. **Un point de départ visible par rôle** : RH, bandeau « À faire » (candidatures à trier, entretiens à venir, refus à préciser) ; manager, ses offres puis ses entretiens ; collaborateur, offres et ses candidatures.
3. **Garder les raccourcis, mais rendre le chemin principal évident** : bouton principal plein pour l'action attendue à l'étape (Nouveau : « Trier » ; Présélectionné : « Planifier un entretien »), boutons secondaires pour le reste.
4. **Phrases d'aide courtes sous les écrans denses** (Kanban, fiche) plutôt que de nouveaux écrans.
5. **Mesurer** : temps de chargement (région Vercel, D-234) et nombre de clics des 3 parcours de la soutenance.

## À décider par l'équipe

- Valider chaque ligne du tableau (surtout 1, 3, 4, 5) ; une ligne refusée ne s'applique pas.
- Après validation : décision D-xxx, remplacement dans `src/lib/libelles*.ts` et composants, mise à jour des tests et de la documentation (README, docs/maquettes).
