# Analyse du module Recrutement : écrans, parcours, recommandations

Date : 04/12/2026 · Demandée par Elsa PAYAN · Produite par la session principale (Claude Code) à partir de la recette sur l'URL publique.
Statut : **analyse et propositions, rien n'est appliqué.** Toute recommandation qui crée un écran ou change un parcours validé attend l'accord de l'équipe (CLAUDE.md §7, déclencheurs 3 et 4) puis une décision `D-xxx`.

## 0. Méthode, couverture et limites (à lire d'abord)

| Écran | Rôle | Niveau d'examen |
|---|---|---|
| Liste des offres, Nouvelle offre, Modifier l'offre | RH | Ouvert, formulaire manipulé, capture lue |
| Kanban d'une offre, fiche candidat, tri, refus, planification, export | RH | **Manipulé en écriture** (entretien créé, refus fait, export téléchargé), captures lues |
| Calendrier (semaine, jour, mois), nouvel événement | RH | Manipulé en écriture, capture lue |
| Statistiques | RH | Ouvert, période modifiée, **capture lue en entier** |
| Vivier | RH | Ouvert, recherche testée, capture lue |
| Onboarding, Modèles de grille, Gérer les refus | RH | Ouvert, capture (onboarding) ou texte (autres) |
| Offres ouvertes, Postuler, Mes candidatures | Collaborateur | Manipulé en écriture (candidature avec CV déposée) |
| Kanban de ses offres, droits | Manager | Ouvert, droits testés ; planification non menée jusqu'au bout |

Limites : format 13 pouces seulement (tablette non testée) ; jugement d'experte, **sans test avec de vraies utilisatrices** ; les données de démonstration sont très uniformes (30 candidatures par offre, sources à ~20 % chacune), donc les statistiques sont jugées sur leur **structure**, pas sur leurs valeurs ; les appels directs aux actions serveur ne sont pas testés.

## 1. Verdict global

**Ce qui est solide** : cohérence visuelle (cartes, boutons, badges), tutoiement constant, messages d'erreur utiles, droits bien tenus côté serveur (collaborateur et manager bloqués en URL directe), historique de chaque candidature, plusieurs chemins pour une même action, aide en bulle de l'assistant Jules.

**Ce qui fait la complexité ressentie** (par ordre d'importance) :
1. **Pas de point de départ** : on arrive sur une liste d'offres ; rien ne dit « voilà ce qui t'attend aujourd'hui ».
2. **Pas de recherche transversale** : retrouver un candidat impose de connaître son offre ; trois champs de recherche différents, chacun avec son libellé et ses règles.
3. **Kanban noyé** : plus de 700 px de blocs au-dessus des colonnes ; sur un 13 pouces, le tableau n'est pas visible à l'ouverture.
4. **Vocabulaire non unifié** (voir `glossaire-vocabulaire-proposition.md`).
5. **Statistiques denses et peu guidées** : beaucoup de chiffres, peu d'explication, échantillons minuscules présentés comme des taux.
6. **Lenteur perçue** : 1,5 à 2,1 s avant le premier octet (région Vercel corrigée en D-234, à remesurer) et fiche candidat qui affiche « Je prépare la fiche… » jusqu'à 3 s.

## 2. Analyse écran par écran

### 2.1 Liste des offres (RH)
Bien : « Mes offres (3) » séparées des autres, mention « c'est toi », filtres en pastilles, filtre « Publiée » par défaut, boutons « Nouvelle offre », « Modèles de grille », « Site carrière ».
Problèmes :
- Le filtre « Statut (1) » et la pastille « Publiée » disent deux fois la même chose.
- Une carte d'offre n'indique **pas où en sont les candidatures** (combien à trier, combien en entretien) : il faut ouvrir le tableau pour le savoir.
- « Site carrière » ne dit pas ce qu'il fait (ouvre la page publique ?).
- Boutons d'action en bas des cartes, sous la ligne de flottaison à l'ouverture.
Recommandations :
- **R1** Afficher sur chaque carte les compteurs par étape (ex. « 12 à trier · 2 entretiens · 1 offre envoyée ») et faire du bouton « Ouvrir le tableau » le bouton principal.
- **R2** Retirer la pastille redondante ou le menu, pas les deux.
- **R3** Renommer « Site carrière » en « Voir le site carrière (public) ».

### 2.2 Nouvelle offre / Modifier l'offre
Bien : relecture obligatoire (« aucun nom… »), champs clairs, copie depuis une offre existante.
Problèmes : pas de message visible sur un envoi vide (peut-être la validation native du navigateur ; à vérifier à la main) ; le titre vidé n'affiche pas d'erreur détectable ; pas d'aperçu de ce que verra le collaborateur.
Recommandations : **R4** messages d'erreur sous chaque champ obligatoire, de façon uniforme ; **R5** bouton « Aperçu côté collaborateur ».

### 2.3 Kanban d'une offre (écran central)
Bien : colonnes lisibles, déplacement et boutons « Trier », propositions du vivier, export, historique, « Gérer les refus sans motif » au bon endroit (D-227).
Problèmes :
- **Ordre des blocs** : en-tête, « Propositions du vivier », bulle de Jules, champ de recherche, filtres, « Enregistrer ces filtres », compteur, bouton de tri… les colonnes commencent à plus de 700 px.
- Le champ de recherche impose « 2 lettres au moins par mot, 5 mots au plus » : une contrainte technique affichée à l'utilisatrice.
- « Ajouter un candidat » (saisie manuelle) et « Ajouter à l'offre » (vivier) sont deux verbes pour une même idée.
- Pas de sélection multiple : aucun refus, report ou export **en masse** ; le tri se fait une personne à la fois.
Recommandations :
- **R6** (structurant) **Remonter les colonnes** : barre unique (recherche + filtres + actions) sur une ligne ; « Propositions du vivier » repliée en un indicateur « 1 proposition » qui s'ouvre au clic ; bulle de Jules déplacée en coin ou en bas.
- **R7** (structurant) **Sélection multiple** (cases à cocher par carte) avec barre d'actions : refuser avec un motif commun, reporter, exporter la sélection, planifier le même créneau.
- **R8** Supprimer l'affichage de la règle « 2 lettres / 5 mots » (la recherche tolère simplement) ; message seulement en cas de saisie inutilisable.
- **R9** Un seul verbe : « Ajouter un candidat » (manuel ou depuis le vivier, deux entrées d'un même menu).

### 2.4 Fiche candidat
Bien : en-tête fixe avec « Planifier un entretien » et « Refuser la candidature » (D-230), onglets Candidature / Notes / Historique, historique complet, correspondance avec l'offre expliquée (aide, ne décide pas).
Problèmes : chargement visible (« Je prépare la fiche… ») ; l'historique commence par une date postérieure aux suivantes (données de démo, mais déroutant) ; trois onglets pour peu de contenu chacun.
Recommandations : **R10** précharger la fiche au survol ou au focus de la carte ; **R11** trier l'historique du plus récent au plus ancien, avec un filtre « décisions seulement » ; **R12** résumé en tête (étape, prochain entretien, dernier événement) pour éviter d'ouvrir les onglets.

### 2.5 Tri des candidatures
Bien : récapitulatif du poste à droite (D-231), raccourcis clavier, « reporter », fin de tri sans boucle (D-232), motif par défaut.
Problèmes : le bouton « Refuser » n'a pas répondu avant le choix du motif et le chargement de la fiche (message à vérifier à la main) ; « Voir plus tard » et « motif plus tard » se ressemblent.
Recommandations : **R13** désactiver visiblement « Refuser » tant que le motif manque, avec la phrase « Choisis un motif » à côté ; **R14** glossaire (« Reporter » / « motif à préciser »).

### 2.6 Planifier un entretien
Bien : agenda du jour des interlocuteurs, manager de l'offre proposé, RH d'office, alerte d'absence, lien de visio facultatif, annulation avec confirmation.
Problèmes (corrigés en D-233 : 1 à 4, à revérifier en ligne) : chevauchement signalé trop bas, champ interlocuteurs qui poussait les boutons, étape de la carte non mise à jour.
Restent : les interlocuteurs ne sont pas prévenus (message dans la fenêtre, pas d'invitation) ; planification possible de trois endroits (carte, fiche, calendrier) avec trois présentations.
Recommandations : **R15** une seule fenêtre de planification, identique partout ; **R16** (ambitieux) téléchargement d'une invitation `.ics` ou ouverture d'un e-mail pré-rédigé aux interlocuteurs ; **R17** (ambitieux) proposition de **créneaux libres communs** à partir des agendas et absences déjà connus.

### 2.7 Calendrier
Bien : vues Jour / Semaine / Mois, « Aujourd'hui », création d'événement personnel ou d'entretien, contrôle de l'heure de fin, info-bulle au survol.
Problèmes : à l'ouverture la grille commence à 8 h et l'entretien du jour est sous la ligne de flottaison ; le bouton « Nouvel événement » mélange deux notions (événement personnel / entretien) ; pas de légende des couleurs ; le changement de vue conserve la même URL de départ (à confirmer) ; info-bulle instable à certains endroits (retour du 04/12, corrigé en D-226).
Recommandations : **R18** défiler automatiquement sur l'heure courante ou le prochain entretien ; **R19** clic sur un créneau vide = création pré-remplie ; **R20** légende et filtre (« mes entretiens », « tous », « événements perso ») ; **R21** « Nouvel entretien » et « Nouvel événement perso » en deux entrées d'un menu.

### 2.8 Statistiques
Bien : filtres de période et de service, tuiles lisibles, entonnoir, sources, délai moyen, tableau par offre, notes de lecture (arrondis, date de calcul), export par bloc, mention « donnée incohérente, non comptée ».
Problèmes :
- **Échantillons minuscules présentés comme des taux** : 0,6 % de conversion pour 2 recrutements, délai moyen « 28 jours » pour une seule offre, sans mise en garde.
- Cinq tuiles : la cinquième seule sur une ligne ; « Offres actives » n'est pas liée à la période choisie sans que cela se voie.
- **Six boutons « Exporter »** sur une page ; page très longue (plus de 3 000 px).
- « Donnée incohérente, non comptée » sans lien pour la corriger.
- Aucune comparaison (période précédente, objectif) ; l'entonnoir n'est pas cliquable vers les candidatures concernées.
- Libellé de recherche différent des autres écrans (« Tape le début du nom… »).
Recommandations :
- **R22** Mention automatique « échantillon trop faible (n < 5) » à côté des taux et délais calculés sur peu de cas.
- **R23** Quatre tuiles + une ligne « Sur la période » claire ; préciser sur « Offres actives » : « à ce jour ».
- **R24** Un seul bouton « Exporter » avec choix du bloc, et regroupement des blocs en trois onglets : Vue d'ensemble, Entonnoir et sources, Délais et offres.
- **R25** Clic sur une étape de l'entonnoir = liste filtrée des candidatures ; lien « corriger » sur les données incohérentes.
- **R26** Comparaison avec la période précédente (écart en points).

### 2.9 Vivier
Bien : colonnes triables, filtres Offre / Direction / Niveau, choix des colonnes, compteur, « Jusqu'au » (durée de conservation), état.
Problèmes : **colonne « État » trop étroite : « Disponible » s'écrit en pile (Dis-po-nibl-e) à 13 pouces** ; huit colonnes pour un écran de 1 280 px ; pas d'action sur la ligne ; la durée de conservation n'est pas mise en évidence quand elle approche.
Recommandations : **R27** corriger la largeur de la colonne État (et vérifier en tablette) ; **R28** réduire les colonnes par défaut (Nom, Direction, Niveau, Offre d'origine, Jusqu'au) ; **R29** action « Proposer à une offre » sur la ligne et en masse ; **R30** surligner « Jusqu'au » à moins de 30 jours.

### 2.10 Onboarding
Bien : tableau court, avancement de la checklist, statut (« Arrivée à venir », « Collaborateur créé »).
Problèmes : page presque vide, sans alerte ; le statut ne dit pas ce qui manque ; « Collaborateur créé » avec 33 % de checklist se lit comme « terminé ».
Recommandations : **R31** barre de progression et prochaine tâche dans la ligne ; **R32** alerte « arrivée dans 7 jours, checklist à moins de 100 % » ; **R33** libellés d'état en deux axes séparés (collaborateur créé : oui/non ; checklist : n/6).

### 2.11 Modèles de grille, Gérer les refus sans motif
Bien : modèle favori, titre explicite « Refus sans motif », case de motif par défaut.
Recommandations : **R34** indiquer sur chaque modèle le nombre d'offres qui l'utilisent ; **R35** depuis « Gérer les refus », proposer la sélection multiple avec un motif commun (même mécanique que R7).

### 2.12 Côté collaborateur et manager
Collaborateur : parcours court et clair (offres ouvertes, Postuler, Mes candidatures, Retirer) ; **défaut** : le message « CV obligatoire » s'affiche deux fois. **R36** un seul message. **R37** page « Mes candidatures » : indiquer ce qui se passe ensuite (« le service RH revient vers toi sous… »).
Manager : accès restreint à ses offres, bloqué en URL directe sur modifier et refus ; il peut ajouter un candidat et planifier. **R38** question métier à poser à l'équipe : le manager doit-il pouvoir **ajouter** un candidat, ou seulement suivre et conduire les entretiens ? (À trancher avec `rh-metier`.)

### 2.13 Transversal
- **Recherche** : trois champs, trois libellés (« Rechercher une offre, un manager, un RH… », « Cherche un nom ou une compétence… », « Tape le début du nom… »). **R39 (structurant)** une recherche transversale de candidats dans la barre du module : nom, e-mail, compétence, sur toutes les offres et le vivier, résultats avec offre et étape.
- **Navigation** : cinq onglets (Offres, Calendrier, Onboarding, Statistiques, Vivier) + menu latéral avec « Entretiens » (module annuel) et « Collaborateurs » ; collision de mot (voir glossaire). **R40** « Entretiens annuels » pour le module C.
- **Slogan de pied de page** (« Trouve-toi un Jules. L'assistant RH sur qui compter. ») répété sur des écrans de travail : **R41** le garder sur l'accueil et la connexion seulement.
- **Performance** : **R42** squelettes de chargement ; préchargement des fiches ; remesure après D-234.
- **Tablette** : non testée. **R43** à faire avant le gel du 10/01/2027.

## 3. Grandes recommandations (par priorité)

| Priorité | Recommandation | Gain | Effort | Validation humaine |
|---|---|---|---|---|
| **P1** | **Écran d'accueil du recrutement « À faire »** : candidatures à trier, entretiens de la semaine, refus à préciser, offres proches de la clôture, onboardings incomplets | Un point de départ clair, la plus forte baisse de complexité | Moyen | Nouvel écran : oui |
| **P1** | **Recherche transversale de candidats** (R39) et un seul libellé de recherche | Retrouver quelqu'un en 2 clics | Moyen | Nouvelle fonctionnalité : oui |
| **P1** | **Kanban compact : colonnes visibles à l'ouverture** (R6) | Écran central utilisable sans défiler | Faible à moyen | Changement de parcours : oui |
| **P1** | **Glossaire appliqué partout** | Cohérence, moins d'erreurs de compréhension | Moyen (nombreux textes et tests) | Oui, ligne par ligne |
| **P2** | **Sélection multiple** (R7, R29, R35) : refus, report, export, proposition à une offre | Gain de temps sur les volumes (309 candidatures dans la démo) | Moyen à élevé | Oui |
| **P2** | **Statistiques guidées** (R22 à R26) | Chiffres crédibles pour la soutenance | Moyen | Écart léger : oui pour R24 |
| **P2** | **Une seule fenêtre de planification** (R15) et calendrier plus lisible (R18 à R21) | Moins de variantes, moins d'erreurs | Moyen | Oui pour R21 |
| **P3** | **Invitations `.ics` ou e-mail pré-rédigé** (R16), **créneaux libres communs** (R17) | Fonctions de SaaS moderne | Élevé | Oui |
| **P3** | **Comparaison de périodes** (R26), **alertes onboarding** (R32) | Pilotage | Moyen | Oui |

Corrections rapides sans décision métier (à enchaîner) : R2, R3, R8, R13, R27, R28, R30, R36, R41, et le rafraîchissement de la fiche après annulation d'un entretien.

## 4. Ce que l'équipe doit trancher

1. Valider ou refuser chaque ligne du glossaire.
2. Valider l'ordre des priorités P1 à P3.
3. Décider si le manager peut ajouter un candidat (R38).
4. Valider l'idée d'un écran d'accueil « À faire » du recrutement (nouvel écran).
5. Choisir ce qui entre dans le périmètre avant le gel du 10/01/2027 (priorité du CDC : GTA, puis un module complet, puis le second) : P1 est atteignable, P3 probablement pas.

## 5. Pertinence des fonctionnalités, et ce qui manque

Lecture : « CDC » = exigé par le cahier des charges §7 ; « Ajout » = décidé par l'équipe en plus. Note de pertinence pour la soutenance et l'usage réel : **A** indispensable, **B** utile, **C** à surveiller (coût de compréhension ou de maintenance supérieur au gain).

### 5.1 Fonctionnalités présentes

| Fonctionnalité | Origine | Pertinence | Avis |
|---|---|---|---|
| Offres : création, statuts Brouillon / Publiée / Pourvue / Annulée, manager rattaché, dates | CDC §7.1 | A | Cœur du module, couvert. |
| Offres : duplication, « Mes offres » vs offres d'un autre RH, filtres enregistrables | Ajout | B | Utiles dès qu'il y a plus de dix offres ; garder. |
| Kanban à 6 colonnes, glisser-déposer et boutons, motif de refus obligatoire, historique horodaté | CDC §7.2 | A | Couvert ; c'est l'écran à soigner (R6). |
| Fiche candidat : coordonnées, CV, compétences, notes d'entretien restreintes, historique | CDC §7.3 | A | Couvert. |
| Correspondance candidat / compétences de l'offre (affichée comme une aide) | CDC §7.3 (comparatif) | A | Bien cadrée (« elle ne décide de rien ») : bon réflexe RGPD et éthique. |
| Durée de conservation affichée, vivier à durée limitée | CDC §7.3 | A | Valorisé en soutenance ; la mettre en évidence quand elle approche (R30). |
| Planifier un entretien (type, date, heure, durée, interlocuteurs), calendrier, rappel des 7 jours | CDC §7.4 | A | Couvert ; reste à unifier (R15, R18 à R21). |
| Onboarding automatique à « Intégré », checklist manager, export PDF | CDC §7.5 | A | Couvert ; l'écran Onboarding est pauvre (R31 à R33). |
| Statistiques : délai moyen, conversion, sources, recrutements par mois, offres actives, candidatures par offre | CDC §7.1 et §7.6 | A | Toutes présentes ; à fiabiliser (R22 à R26). |
| **Tri des candidatures** (carte par carte, raccourcis, récapitulatif du poste) | Ajout | **A** | Meilleur ajout du module : réduit le volume (309 candidatures dans la démo). À étendre en masse (R7). |
| **Vivier** (candidats conservés, propositions pour une nouvelle offre) | Ajout | B | Pertinent (réutiliser les candidats non retenus), cohérent avec la conservation de 2 ans. Coût : un onglet et un écran de plus. |
| **Candidature interne** (collaborateur postule, « Offres ouvertes », « Mes candidatures ») | Ajout | A | Très crédible en démonstration : montre les trois rôles sur un même flux. |
| **Grilles d'entretien** et modèles par type de contrat | Ajout | B | Structurent l'évaluation ; utile si les notes servent à comparer (voir 5.2). |
| **Motifs par défaut, « motif à préciser », « Gérer les refus sans motif »** | Ajout | B | Résout un vrai besoin de rapidité, mais ajoute trois notions proches : à fusionner dans le vocabulaire (glossaire). |
| **Modèles de message de refus** | Ajout | C | Rédigés mais non personnalisés selon le motif ; l'équipe y réfléchit (D-232). Le texte neutre est le choix prudent (RGPD, art. 22). |
| **Site carrière public** et dépôt de candidature externe | Ajout | B | Rend la démo « de bout en bout » ; exige de la sécurité (pièces jointes, anti-abus). À garder si déjà stable. |
| **Événements personnels du calendrier** | Ajout | C | Détourne le calendrier de son rôle (entretiens). Sert surtout à bloquer des créneaux : le garder, mais derrière une entrée secondaire (R21). |
| Création du collaborateur après « Intégré » | Ajout | A | Boucle le processus avec le socle GTA. |

### 5.2 Ce qui manque et serait utile (par ordre de valeur)

| # | Fonctionnalité manquante | Pourquoi c'est utile | Effort | Lien avec le CDC |
|---|---|---|---|---|
| M1 | **Comparateur de candidats** (côte à côte : correspondance, notes, synthèses de grilles, entretiens) | Le moment de décision du RH et du manager est aujourd'hui dispersé entre fiches. | Moyen | Compatible §7.3 |
| M2 | **Alertes de stagnation** (candidature restée plus de n jours dans une étape ; offre proche de la clôture ; réponse à donner) | « Éviter les pertes d'information » (contexte du module) ; une partie existe (`CarteDelai`), pas de vue d'ensemble. | Faible à moyen | Compatible §7.1 |
| M3 | **Sélection multiple** : refuser, reporter, exporter, proposer à une offre | Volume ; c'est l'attente exprimée par Elsa (« rejeter en masse »). | Moyen | Hors CDC, cohérent |
| M4 | **Recherche transversale de candidats** | Voir R39. | Moyen | Hors CDC |
| M5 | **Demande de recrutement par le manager** (besoin, justification, validation RH) avant la création de l'offre | Le vrai point de départ d'un recrutement ; le CDC fait créer l'offre par la RH, la demande serait un pré-flux. | Moyen à élevé | **Écart au CDC à valider** (§7.1) |
| M6 | **Invitation à l'entretien** (fichier `.ics` ou e-mail pré-rédigé) | Les interlocuteurs ne sont aujourd'hui pas prévenus par l'application. | Faible à moyen | Compatible §7.4 |
| M7 | **Étape « Offre envoyée » outillée** (proposition de poste en PDF, date limite de réponse, accepté / refusé) | La colonne existe sans contenu ; le passage à « Intégré » devient un simple glissement. | Moyen | Compatible §7.2 et §7.5 |
| M8 | **Journal des échanges avec le candidat** (appel, e-mail, remarque datée) | Les notes d'entretien existent, pas le suivi de la relation. | Faible à moyen | Compatible §7.3 |
| M9 | **Indicateurs de qualité du processus** : délai de première réponse, taux de candidatures sans suite, part de refus sans motif | Prolonge les statistiques sans nouvelle saisie. | Faible | Compatible §7.6 |
| M10 | **Rappel de fin de période d'essai** dans l'onboarding (échéance calculée selon le contrat) | Dernière ligne de la checklist du CDC ; relie recrutement et règles RH du projet. | Faible | Compatible §7.5 |
| M11 | **Offre → gabarit** (modèle d'offre par poste réutilisable, au-delà de la duplication) | Rapidité de création. | Faible | Hors CDC |
| M12 | **Tableau de suivi de la cooptation** (source « Cooptation » : qui a recommandé, statut) | La source existe dans les statistiques sans exploitation. | Faible | Hors CDC |

À ne **pas** ajouter (risque supérieur au gain avant le gel) : note ou classement automatique des candidats (risque de décision automatisée), analyse de CV par IA au-delà de l'aide actuelle, statistiques de diversité ou de profils sensibles, envoi réel d'e-mails ou de SMS, intégration à des sites d'annonces externes.

### 5.3 Lecture stratégique pour la soutenance

Priorité du CDC : GTA, puis **un module complet**, puis le second. Le module recrutement couvre déjà **toutes** les exigences du §7 : le risque n'est pas un manque de fonctionnalités mais **la lisibilité** et **la fiabilité visible** (statistiques, recherche, Kanban). Ordre conseillé : P1 du §3 (accueil « À faire », recherche transversale, Kanban compact, glossaire), puis M2, M3, M6, M10, puis M1 si le temps le permet. M5 est le seul manquant qui change le périmètre et demande une décision explicite d'écart au CDC.
