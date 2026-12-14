# Jules · Audit de navigation du 14 décembre 2026

## Décision proposée pour la pull request

Livrer les repères de navigation en premier. Conserver les couleurs, les routes et le périmètre de la vue active. Valider le rendu en prévisualisation avant fusion. Les résultats « après » décrivent le code de la branche et attendent une recette visuelle.

| Parcours | Avant, observé en production | Après, dans le correctif |
|---|---|---|
| RH sur ordinateur | Sept liens de même niveau | Accueil puis Talents (Recrutement, Onboarding/Offboarding), Pilotage (People analytics), Gestion RH (Absences, Entretiens annuels, Collaborateurs). Aucun clic supplémentaire. |
| RH sur téléphone | Cinq raccourcis, deux destinations absentes du menu | Les cinq restent en place. Menu → Autres rubriques RH → Onboarding/Offboarding ou People analytics. |
| Manager | Équipe et Mes offres correspondent à un périmètre limité | Les intitulés et l’ordre restent stables. Le titre d’espace suit la vue active, même pour un compte multivue. |
| Collaborateur | Mes absences devient Congés sur téléphone | Mes absences sur les deux supports. |
| Navigation clavier | Sur téléphone, Tab depuis la croix quittait la liste | Focus sur le premier lien, Tab et Maj+Tab restent dans le menu, Échap rend le focus au bouton. En mode compact, le nom du lien reste lisible par les technologies d’assistance. |
| Compteurs | Le raccourci mobile Collaborateurs ne reprenait pas le compteur RH | Même source pour les deux menus, y compris les compteurs transmis par le serveur. |

D-090 et D-274 encadrent les cinq raccourcis et l’ordre. D-117 conserve « Mes offres » pour le manager. D-235 distingue « Entretiens annuels » des entretiens de recrutement. D-099 rattache l’import à Collaborateurs. Les libellés proposés « Recrutement » pour le manager et « Mes entretiens » pour le collaborateur restent à arbitrer en cas de révision de ces décisions. Aucun changement dans les modules GTA et Entretiens, les traitements serveur ou les autorisations.

## Ce qui gêne sur ordinateur

À 1 280 px, le menu RH ouvert occupe 256 px. Aucun des sept liens ne débordait. Le contraste calculé à partir des couleurs du navigateur atteint 10,3 pour 1 pour la rubrique active et 15 pour 1 pour les liens ordinaires. Le brun secondaire sur blanc atteint 6,9 pour 1. Ces mesures concernent le menu et ne constituent pas une certification du site.

Sur l’accueil manager, la recherche, la bannière de bienvenue et le champ de Jules précèdent « À faire ». À environ 500 px du haut, ce bloc laisse peu de place à la première action. L’accueil RH annonce « Liste vide » alors que des événements sont visibles. Sur téléphone, la commande flottante recouvre ponctuellement une partie des cartes. Les noms et les postes des événements se fragmentent à 390 px. À 320 px, le texte indicatif de recherche d’offre est tronqué.

## Prochaines améliorations à tester séparément

1. **Accueil manager et RH.** Placer les tâches prioritaires juste après la recherche. Lorsque tout est traité, afficher « Aucune tâche en attente » avec le prochain événement. Garder Jules accessible dans l’en-tête. Mesurer si la première action devient visible sans défilement à 1 280 × 720.
2. **Accès aux dossiers.** Pour chaque rappel, ouvrir la liste déjà filtrée si la destination le permet. Conserver les filtres et la position au retour. Vérifier les droits côté serveur et ne jamais faire transiter de nom dans l’adresse.
3. **Collaborateur.** Tester un raccourci direct « Mes candidatures » depuis l’accueil pour éviter le détour par Offres ouvertes. Conserver la confidentialité de la vue individuelle.
4. **RH.** Tester un raccourci depuis le compteur d’incohérences vers le suivi filtré, distinct du lien Collaborateurs, sans ajouter une rubrique Imports.
5. **Petits écrans.** Tester les événements en liste avec heure, nom et poste sur des lignes distinctes. Réserver une marge pour le bouton flottant et raccourcir l’indication de recherche en « Rechercher une offre ».

Ces cinq pistes sont des propositions. Elles ne font pas partie du correctif.

## Preuves et limites

Trois connexions indépendantes dans le navigateur intégré. Sur ordinateur, menus des trois rôles, réduction et fermeture de la barre RH, réouverture, People analytics, Onboarding/Offboarding et Recrutement. À 390 px, accès à Collaborateurs, Équipe et Offres ouvertes selon le compte. Inspection supplémentaire des offres à 320 px. La largeur ordinateur effectivement mesurée est de 1 280 px. Les demandes de redimensionnement à 1 024 et 1 366 px n’ont pas produit ces largeurs dans le navigateur. Aucune soumission métier, aucun export ni changement de vue enregistré. Les écrans pouvant déclencher des traitements à la consultation ont été écartés.

Dix tests ciblés exécutés via Node sur les fonctions TypeScript, avec adaptation des imports et des assertions Vitest. Analyse syntaxique TSX et contrôle Git des espaces réussis. Environnement local partiel sans npm. Aucune validation complète de compilation, Vitest, Playwright ou lecteur d’écran.

Avant fusion, exécuter les suites du projet sur une base de test, vérifier le changement de vue, les compteurs non nuls, les trois modes du menu, le zoom à 200 %, les en-têtes sur écran bas, le défilement du menu mobile en paysage, le focus après navigation et la fermeture par Échap. Contrôler aussi les anciens tests qui recherchent « Congés » dans la navigation mobile.
