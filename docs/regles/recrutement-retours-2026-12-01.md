# Recrutement — retours de recette du 01/12/2026 (D-140)

Skill : rh-metier. Source : Google Doc de suivi de l'équipe, onglet « Copie de Suivi - 01/12/2026 » (Elsa PAYAN), arbitrages du 01/12/2026 consignés en D-140.
Statut des règles ci-dessous : **Validée** (arbitrage explicite d'Elsa PAYAN le 01/12/2026), sauf mention contraire.

| Ligne du retour | Règle |
|---|---|
| Offres : toutes les offres apparaissent | RG-REC-52 |
| Statistiques : filtres, recherche d'offre, statut, dates, export, tableau de bord | RG-STA-01 à 06 |
| Vivier : « Étiquettes » peu clair, tri, recherche avec propositions, Jules et phrases en gris | RG-VIV-17 |
| Calendrier (« à faire ») | Hors de ce lot : en attente des retours précis de l'équipe |
| Onboarding (« je ne sais pas si cela a sa place ici ») | Inchangé : le CDC §7.5 place l'onboarding dans le module B (scénario de démonstration, étape 4) |

---

### RG-REC-52 — Liste des offres du RH : offres publiées au départ
**Statut** : Validée (D-140)
**Source** : CDC §7.1 (« Liste des offres actives visible par tous les rôles ») ; retour du 01/12/2026
**Règle** :
1. Côté RH_ADMIN, l'écran « Recrutement » affiche au départ les seules offres **Publiées** (offres actives).
2. Les offres en **Brouillon**, **Pourvues** et **Annulées** restent accessibles par le filtre de statut (« Tous les statuts » ou un statut précis). Chaque statut affiche son nombre d'offres.
3. Les autres rôles ne voient, comme avant, que les offres Publiées (RG-REC-07, inchangée).
**Cas limites** : aucune offre publiée → « Aucune offre publiée pour le moment. », avec le bouton « Voir toutes les offres ».
**Critères d'acceptation** :
- **Étant donné** une offre Publiée et une offre en Brouillon, **quand** 1091 ouvre « Recrutement », **alors** seule l'offre Publiée apparaît ; **quand** il choisit « Brouillon (1) », **alors** l'offre en Brouillon apparaît.

### RG-STA-01 — Filtres des statistiques : service, offre, statut
**Statut** : Validée (D-140)
**Source** : CDC §7.6 (« par poste et par service ») ; retour du 01/12/2026 ; remplace le « filtre par offre » unique de RG-REC-37 et 38
**Règle** :
1. Filtre **Service** (« domaine ») : les 9 codes service du CSV (D-005), choix multiples ; une offre est retenue si son service est coché.
2. Filtre **Offre** : une ou plusieurs offres, choisies par une **barre de recherche** avec propositions (RG-STA-03).
3. Filtre **Statut de l'offre** : Publiée, Pourvue, Annulée (choix multiples). Les **brouillons ne sont jamais comptés** (RG-REC-37 point 4, inchangé).
4. Aucun choix dans un filtre = pas de restriction. Les filtres se combinent (ET entre filtres, OU à l'intérieur d'un filtre).
5. Les choix sont relus par le serveur : une valeur inconnue est ignorée.

### RG-STA-02 — Période « Du … au … »
**Statut** : Validée (D-140), y compris la définition des dates (Elsa PAYAN, 01/12/2026)
**Source** : retour du 01/12/2026 (« champs de date entière DD/MM/YYYY à DD/MM/YYYY ») ; remplace le sélecteur d'année de RG-REC-39 point 2
**Règle** :
1. Deux dates (du, au), bornes comprises. Par défaut : l'année civile en cours (comme l'ancien sélecteur d'année).
2. **Candidatures** (reçues, taux de conversion, sources) : comptées si leur **date de candidature** est dans la période. Une trace anonyme de candidature effacée (RG-CAR-20) n'a que son mois : elle compte si ce mois touche la période.
3. **Recrutements** (par mois, délai moyen) : comptés si la date du passage en « Intégré » (heure de Paris, RG-REC-28) est dans la période.
4. « Offres actives » : état du jour (offres Publiées retenues par les filtres), indépendant de la période.
5. Période de **36 mois au plus**. Date invalide, inversée ou période trop longue → période par défaut et message explicite.
**Cas limites** : candidature du 30/12/2026 intégrée le 05/01/2027, période 2026 → candidature comptée, recrutement non compté (il l'est en 2027).

### RG-STA-03 — Recherche d'offre avec propositions
**Statut** : Validée (D-140)
**Règle** : dès 1 lettre, la barre propose les offres (hors brouillon) dont un mot **commence** par le texte, sans casse ni accents ; 8 propositions au plus ; les libellés dont le premier mot correspond d'abord, puis ordre alphabétique (aucun score). Exemple : « Pa » propose « Paie », puis « Gestion de paie ». Le choix ajoute une pastille « Offre : … », retirable.

### RG-STA-04 — Périmètre des offres retenues
**Statut** : Validée (D-140)
**Règle** : une offre est retenue si elle n'est pas en brouillon et passe les filtres de RG-STA-01. Tous les indicateurs (RG-REC-35 à 39) sont calculés sur les offres retenues.

### RG-STA-05 — Présentation en tableau de bord
**Statut** : Validée (D-140)
**Règle** :
1. Une ligne de **chiffres clés** : offres actives, candidatures reçues, recrutements, délai moyen (RG-REC-36), **taux de conversion global** = candidatures arrivées en « Intégré » ÷ candidatures entrées en « Nouveau », arrondi à 0,1 % (« — » si aucune).
2. **Recrutements par mois** : histogramme vertical, un mois par barre sur la période (mois sans recrutement à 0, valeur écrite au-dessus de chaque barre non nulle) ; l'année figure dans le libellé si la période couvre deux années.
3. **Entonnoir de conversion** (RG-REC-37 inchangée pour le calcul) et **sources** (RG-REC-38) en barres horizontales, valeur et pourcentage écrits.
4. Le détail chiffré reste disponible sous chaque graphique (« Voir le détail »).

### RG-STA-06 — Export Excel et CSV des statistiques
**Statut** : Validée (D-140). **Remplace**, pour les statistiques agrégées, le point « aucun export » de RG-REC-35 point 4 et S-REC-19. L'interdiction d'exporter des données **nominatives** reste entière.
**Règle** :
1. RH_ADMIN en vue RH seulement. Un bouton « Exporter » par tableau (candidatures par offre, délai moyen, taux de conversion, sources, recrutements par mois) et un export **global** (tous les tableaux, filtres compris, en une feuille).
2. Format au choix : Excel (.xlsx) ou CSV. Le fichier reprend les filtres affichés ; les chiffres sont **recalculés par le serveur**.
3. Agrégats seulement : aucun nom, e-mail, téléphone, note ni motif. Mention : « Document interne : chiffres agrégés, sans donnée personnelle. »
4. Mêmes garde-fous que les autres exports (RG-GTA-104 à 109) : trace dans le journal des exports, 5 exports par 10 minutes.

### RG-VIV-17 — Présentation de la liste du vivier
**Statut** : Validée (D-140). Amende RG-VIV-16 (emplacement) et la maquette M-VIV-01 ; RG-VIV-06 (12 étiquettes) et RG-VIV-13 (aucun classement automatique) inchangées.
**Règle** :
1. La colonne « Étiquettes » est remplacée par deux colonnes : **Direction** (les 9 domaines) et **Niveau** (Employé, TAM, Cadre). Les filtres suivent : « Direction » et « Niveau » (ET entre toutes les cases cochées, comme RG-VIV-07).
2. **Tri sur toutes les colonnes** par un clic sur l'en-tête (flèches), croissant puis décroissant (RG-GTA-45). Ordre de départ : alphabétique. Ce tri est choisi par la personne : ce n'est ni un score ni un classement (RG-VIV-13 respectée).
3. La barre de recherche propose, dès 1 lettre, les **offres d'origine**, directions et niveaux dont un mot commence par le texte (RG-STA-03) ; choisir une proposition pose le filtre correspondant.
4. Plus de bulle de Jules ni de phrases d'aide en gris (consigne, aide de la barre, compteur des fiches purgées). L'alerte « N fiches expirent dans les 30 jours » (RG-VIV-10) reste.

### RG-REC-54 — Compétences d'une offre : référentiel et ajout libre
**Statut** : Validée (Elsa PAYAN, 01/12/2026, D-157). Complète RG-REC-05 et RG-REC-06 (contrôles de saisie inchangés).
**Source** : demande du 01/12/2026 (« une liste déroulante avec des compétences, donc un référentiel de compétences… on peut ajouter des compétences à volet »)
**Règle** :
1. Le champ « Compétences souhaitées » propose, dès 1 lettre, les compétences du **référentiel** dont un mot commence par le texte (sans casse ni accents), 8 au plus, hors celles déjà choisies. Le choix ajoute une pastille retirable.
2. Le référentiel compte **63 compétences**, reprises des compétences clés du CSV des collaborateurs (D-005) : aucune compétence inventée. Le contenu est ajustable par l'équipe.
3. Une compétence **absente du référentiel** peut être ajoutée par la ligne « Ajouter « … » » (aucune compétence ne bloque une offre).
4. Contrôles inchangés, relus par le serveur : 20 compétences au plus, 50 caractères chacune, pas de virgule, ne commence pas par =, +, - ou @, aucun mot sensible (RG-FIL-16).
**Critères d'acceptation** :
- **Étant donné** 1091 qui crée une offre, **quand** il tape « neg », **alors** « Négociation » est proposée ; **quand** il la choisit, **alors** une pastille apparaît et le compteur indique « 1 / 20 compétences ».
- **Étant donné** une compétence absente (« Gestion de crise »), **quand** il choisit « Ajouter « Gestion de crise » », **alors** elle devient une pastille.

### RG-REC-55 — Kanban : avancer ou reculer de plusieurs étapes d'un coup
**Statut** : Validée dans son principe (Elsa PAYAN, 01/12/2026, D-158) ; garde-fous ci-dessous proposés par Claude, à confirmer. **Amende** RG-REC-11 (« une étape à la fois »).
**Règle** :
1. Depuis les colonnes actives (Nouveau, Présélectionné, Entretien planifié, Offre envoyée), la carte peut aller vers **n'importe quelle autre colonne active** (avancer ou reculer), ou vers Intégré (RH) ou Refusé.
2. Garde-fous conservés : (a) « Entretien planifié » exige un entretien **planifié** (RG-REC-25) ; (b) vers « Offre envoyée » ou « Intégré » depuis avant « Entretien planifié », un entretien **planifié ou réalisé** doit exister ; (c) « Offre envoyée » et « Intégré » sont réservés au RH (RG-REC-12) ; (d) on ne quitte pas « Entretien planifié » ou « Offre envoyée » vers une colonne antérieure tant qu'un entretien est à venir ; (e) Intégré demande toujours la date d'arrivée.
3. Chaque déplacement est tracé (« avance » ou « retour », colonne de départ et d'arrivée), tout ou rien.
**Critères d'acceptation** :
- **Étant donné** un candidat en « Nouveau » avec un entretien planifié, **quand** le RH choisit « Passer en « Entretien planifié » », **alors** la carte y arrive en un seul geste.
- **Étant donné** un candidat en « Nouveau » sans entretien, **quand** le RH choisit « Offre envoyée », **alors** le refus « REC_ENTRETIEN_REQUIS » s'affiche et la carte reste en place.

### RG-REC-56 — Bouton « Planifier un entretien » sur « Présélectionné »
**Statut** : Validée (Elsa PAYAN, 01/12/2026, D-158). Les cartes de la colonne « Présélectionné » portent un bouton « Planifier un entretien » (offre ouverte) qui ouvre le formulaire d'entretien de RG-REC-23 ; mêmes contrôles côté serveur.

### RG-REC-26 (amendée, D-159) — Calendrier : vues Jour, Semaine, Mois
**Statut** : Validée (Elsa PAYAN, 01/12/2026). Voir D-159. Heures visibles en Jour et Semaine ; droits inchangés (RG-REC-26, RB-12).

## D-175 : Kanban en deux vues (RG-REC-60 à 62)
- **RG-REC-60** : le tableau d'une offre s'affiche en vue « Tri » (Nouveau, Présélectionné, Refusé) ou « Suivi » (Présélectionné, Entretien planifié, Offre envoyée, Refusé). Même données, mêmes droits, mêmes règles de mouvement (RG-REC-11, 12, 13) ; seul l'affichage change. Une phrase signale les candidatures d'une autre étape.
- **RG-REC-61** : plus de colonne « Intégré ». Le bouton « Créer le profil collaborateur » (RH, carte « Offre envoyée ») exécute le passage en « Intégré » existant : date d'arrivée, offre « Pourvue », autres candidatures « Refusé » (RG-REC-15), fiche d'onboarding. L'état reste en base ; une ligne « Recrutement conclu » le rappelle.
- **RG-REC-62** : pendant un glisser-déposer, le tableau (et la page) défilent près des bords ; les boutons « Déplacer » restent disponibles.

## D-176 à D-178 : offres, grille d'entretien, calendrier (RG-REC-63 à 68)
- **RG-REC-63** : la grille d'entretien se prépare (questions, critères) avant l'entretien et se complète pendant ou après ; critères par défaut : motivation, expérience, savoir-être, puis les compétences de l'offre (6 au plus).
- **RG-REC-64** : l'appréciation d'un critère est qualitative (3 niveaux), jamais chiffrée ; aucun total, aucun classement entre candidats (RG-REC-27).
- **RG-REC-65** : « Terminer la grille » exige une appréciation pour chaque critère ; elle passe l'entretien en « Réalisé » (sauf s'il n'a pas encore commencé) et fige la grille. Une grille se lit seule si la candidature est « Refusé » ou « Intégré », ou l'entretien annulé.
- **RG-REC-66** : visibilité de la grille : service RH et manager de l'offre, comme les notes ; supprimée avec la candidature.
- **RG-REC-67** : une offre Pourvue ou Annulée peut être dupliquée (copie en brouillon) ou rouverte (retour en « Publiée », sans date de clôture) par le RH ; les candidatures refusées le restent.
- **RG-REC-68** : lien de visio facultatif, https, 255 caractères au plus, sans identifiant ni mot de passe ; le calendrier n'en montre que le domaine.

## D-179 : correspondance avec l'offre et mode tri (RG-REC-69 à 72) ; amende RG-REC-27
- **RG-REC-69** : pourcentage = compétences de l'offre couvertes par celles déclarées du candidat ÷ compétences de l'offre, arrondi à l'entier ; comparaison sans casse, sans accents, espaces et doublons ignorés.
- **RG-REC-70** : non calculable (aucun pourcentage) si l'offre ou le candidat n'a aucune compétence ; jamais « 0 % » par défaut.
- **RG-REC-71** : affichage en tête de fiche : pourcentage, « n compétences sur m demandées », listes couvertes / manquantes / en plus, et mention « aide à la lecture : ne décide de rien ». Aucune autre donnée n'entre dans le calcul ; aucun classement, tri ou décision automatique.
- **RG-REC-72** : « Trier les nouveaux (n) » (colonne « Nouveau ») ouvre les fiches une à une dans l'ordre du tableau, avec « k sur n », « Présélectionner », « Refuser » (motif obligatoire, RG-REC-13) et « Passer » ; la fiche suivante s'ouvre après chaque décision ; fin de liste : message « Tri terminé ».
- **RG-REC-27 (amendée)** : « aucun score » ne s'applique plus à la correspondance de compétences (RG-REC-69) ; reste vrai pour la grille d'entretien (RG-REC-64), le classement et les décisions.

## D-180 : retours de recette (RG-REC-73, 74)
- **RG-REC-73** : le pourcentage de correspondance (RG-REC-69) s'affiche aussi sur les cartes des colonnes « Nouveau » et « Présélectionné » ; aucun tri ni classement par pourcentage ; la liste du Kanban ne renvoie que ce nombre (jamais les compétences).
- **RG-REC-74** : déplacer une carte vers « Entretien planifié » alors qu'aucun entretien n'est planifié ouvre le formulaire de planification ; une fois l'entretien enregistré, la carte est déplacée (le serveur revérifie, RG-REC-11 et RG-REC-23).

## D-181 : rond de correspondance et tri par glisser (RG-REC-75, 76)
- **RG-REC-75** : le pourcentage de correspondance (RG-REC-69) s'affiche sur les cartes « Nouveau » et « Présélectionné » dans un rond (anneau proportionnel, nombre au centre) ; pas de rond si non calculable ; l'ordre des cartes ne dépend pas du pourcentage.
- **RG-REC-76** : en mode tri, glisser la poignée à droite présélectionne, à gauche ouvre le refus (motif obligatoire, RG-REC-13) ; flèches droite, gauche et bas au clavier (hors saisie de texte, hors dialogue ouvert) ; les boutons équivalents restent ; le serveur décide de toute façon.

## D-182 : couleur du rond (RG-REC-77)
- **RG-REC-77** : rond et pourcentage de la fiche en vert à partir de 70 %, en jaune de 30 à 69 %, en rouge sous 30 % ; couleurs du thème ; libellé écrit « correspondance élevée / moyenne / faible » ; aucune conséquence automatique.

## D-183 : grande fenêtre centrée (RG-REC-78)
- **RG-REC-78** : la fiche candidat et la grille d'entretien s'ouvrent dans une fenêtre centrée de grande taille ; en mode tri, les boutons « Refuser » et « Présélectionner » encadrent la poignée à glisser ; aucune règle de décision ne change (RG-REC-13, 72, 76).

## D-184 : fiche candidat, ordre et couleurs (RG-REC-79)
- **RG-REC-79** : ordre de la fiche : CV, correspondance, compétences déclarées, comparatif, coordonnées, candidature interne, conservation, vivier, demandes du candidat, entretiens, puis message et informations du candidat (repliés). Le tri propose « Voir plus tard » (la candidature reste « Nouveau ») et les boutons Refuser / Présélectionner en bas à droite.

## D-185 : extraction du texte d'un CV (RG-REC-80, 81) — brique technique
- **RG-REC-80** : le texte d'un CV en PDF est extrait sans bibliothèque externe, dans le navigateur ou sur le serveur ; sont couverts les PDF « texte » (flux simples ou Flate, polices avec table ToUnicode) ; ne sont pas couverts : PDF scannés (images), polices sans table, PDF chiffrés (texte vide : « CV non lisible automatiquement », rien n'est deviné). Le texte n'est ni enregistré ni journalisé.
- **RG-REC-81** : les compétences « repérées » dans un CV sont celles du référentiel du projet (et des compétences de l'offre) dont le libellé apparaît dans le texte, mot entier, sans casse ni accents ; 40 au plus ; aucune inférence.
- À brancher (D-185, suite) : matching calculé sur les compétences du CV (colonne `competences_cv`, migration 023), pré-remplissage des compétences du formulaire de candidature interne, « Motif à préciser ».

## D-188 : matching sur le CV (RG-REC-82, 83)
- **RG-REC-82** : à l'ouverture d'une fiche, au dépôt d'un CV (site carrière ou RH) et au chargement d'un tableau (8 au plus), le CV PDF est analysé une seule fois : compétences repérées enregistrées (`competences_cv`, `cv_analyse_le`), texte jamais conservé ; l'ajout d'un nouveau CV relance l'analyse.
- **RG-REC-83** : le pourcentage (RG-REC-69) utilise les compétences repérées dans le CV ; à défaut, les compétences déclarées. La fiche affiche « Compétences repérées dans le CV ». Le formulaire de candidature interne pré-remplit les compétences depuis le CV (lecture dans le navigateur).

## D-189 : tri en trois volets, motif plus tard (RG-REC-84 à 87)
- **RG-REC-84** : « Trier les nouveaux » (RH) ouvre une grande fenêtre centrée à trois volets : file (ordre du tableau), fiche utile (CV, compétences), aide à la décision (correspondance, forces, points à creuser) ; actions : Présélectionner, Refuser, Voir plus tard ; la fiche complète reste accessible ; les CV non lus sont analysés à l'ouverture.
- **RG-REC-85** : la case « Je donnerai un motif plus tard » (mémorisée sur l'appareil, cochable et décochable) fait enregistrer le refus avec le motif provisoire « Motif à préciser » ; sans la case, le motif de la liste fermée reste demandé (RG-REC-13).
- **RG-REC-86** : un refus « Motif à préciser » est signalé (badge sur la carte, bloc en tête de fiche) ; le motif se précise une fois, dans la liste fermée, avec commentaire facultatif ; événement `motif_precise` dans l'historique et le journal.
- **RG-REC-87** : la fiche candidat masque dans un seul bloc « Autres informations » : coordonnées, message du candidat, conservation, vivier, demandes du candidat ; restent visibles : motif à préciser, CV, correspondance, compétences, comparatif, entretiens.

## D-190 : adresse de connexion automatique (RG-REC-88)
- **RG-REC-88** : à la création du collaborateur depuis un recrutement, une adresse e-mail laissée vide devient première lettre du prénom + nom de famille (minuscules, sans accents, espaces, tirets ni apostrophes) suivie de `@entreprise.fr` ; si elle est prise par un collaborateur (actif ou non, casse ignorée), `1`, puis `2`, puis `3`… s'ajoute avant le `@`. Le compte de connexion est créé avec cette adresse et le mot de passe de démonstration. Une adresse saisie reste acceptée et contrôlée (unicité, format).


## Modèles de grille d'entretien (D-200, D-201)

- **RG-REC-89** : un modèle de grille porte un nom unique (80 caractères au plus) et de 1 à 8 questions (100 caractères au plus chacune). Il peut être lié à un seul type de contrat, un type de contrat n'ayant qu'un modèle. Un seul modèle est favori ; le favori ne se supprime pas (on en choisit d'abord un autre).
- **RG-REC-90** : à la première ouverture de la grille d'un entretien, le modèle proposé est celui du type de contrat de l'offre ; à défaut, le favori ; à défaut, le premier modèle. La personne peut changer de modèle ou modifier la grille ; les réponses déjà saisies à une question de même libellé sont conservées. La grille n'est enregistrée qu'à l'enregistrement.
- **RG-REC-91** : une grille compte des **questions** (réponse libre, aucune appréciation exigée) et des **compétences** de l'offre (appréciation seule, exigée pour terminer). Les grilles enregistrées avant D-200 gardent leur ancienne règle. Aucun score (RG-REC-27).
- **RG-REC-92** : créer, modifier, supprimer un modèle : RH_ADMIN en vue RH seulement (contrôlé côté serveur). Supprimer un modèle ne change pas les grilles déjà remplies.
- **RG-REC-93** : le tri des candidatures s'applique aux étapes « Nouveau » (Présélectionner, Refuser) et « Présélectionné » (Planifier l'entretien, Refuser) ; aucune décision n'est automatique.

## Retirer un refus (D-202)

- **RG-REC-94** (amende RG-REC-11) : le service RH (vue RH) peut retirer le refus d'une candidature « Refusé » dont l'offre est encore **Publiée**. La candidature revient à « Nouveau », le motif, le commentaire et la date de refus sont effacés. Un motif de retrait (255 caractères au plus) est obligatoire ; il est tracé dans l'historique de la candidature (« refus_retire ») et dans le journal. Les entretiens annulés par le refus ne sont pas rétablis. Un refus automatique (offre pourvue ou annulée) ne se retire pas ; « Intégré » reste définitif.

## Événements du calendrier (D-203)

- **RG-REC-95** : le service RH (vue RH) et le manager (vue manager) peuvent créer des événements personnels dans le calendrier : titre (100 caractères au plus), date, heure (Paris), durée (15 min à 8 h), note facultative (255 caractères). 500 événements au plus par personne. Un événement n'est lu, modifié et supprimé que par son auteur ; il ne contient aucune donnée de candidat.
- **RG-REC-96** : en planifiant un entretien, l'agenda du jour choisi est affiché (entretiens planifiés du périmètre de la personne et ses événements). Un créneau qui en chevauche un autre déclenche un avertissement non bloquant.

## Questions personnalisées par offre (D-204)

- **RG-REC-97** : le RH (vue RH) peut définir jusqu'à 5 questions par offre Brouillon ou Publiée (200 caractères au plus chacune). Une question est « à choisir » (2 à 6 réponses de 80 caractères au plus) ou « à rédiger » (réponse de 1 000 caractères au plus) ; elle est obligatoire ou facultative. Une offre pourvue ou annulée ne se modifie plus.
- **RG-REC-98** : les questions sont posées sur le site carrière et dans le formulaire interne. Les contrôles sont faits côté serveur avant toute écriture : réponses obligatoires présentes, choix dans la liste, 1 000 caractères au plus, mêmes filtres que le message du candidat (mots sensibles RG-FIL-16, lignes commençant par = + - @). La base revérifie à l'enregistrement.
- **RG-REC-99** : les réponses sont enregistrées avec le libellé de la question telle qu'elle était posée, et affichées dans la fiche (RH et manager de l'offre). Elles ne participent ni à la correspondance ni à aucun classement (RG-REC-27).
- **RG-REC-100** : les réponses suivent la candidature : supprimées avec elle (purge à 2 ans, effacement à la demande, retrait du dépôt), et effacées lors de l'effacement partiel d'un candidat intégré. Une offre dupliquée garde ses questions.

## Offres du service RH (D-205)

- **RG-REC-101** (amende RG-REC-05, RG-REC-06) : une offre est « à moi » pour la personne RH qui l'a créée. Seule cette personne peut la modifier, la publier, l'annuler, la rouvrir et en définir les questions. Les autres personnes du service RH la consultent (fiche, tableau) et peuvent la dupliquer ; la copie leur appartient.
- **RG-REC-102** : dans la vue RH, la liste montre « Mes offres » puis « Toutes les offres » (les offres des autres) ; les filtres (statut, service, manager, contrat) et la recherche libre s'appliquent aux deux sections.

## Lecture seule sur les offres des autres RH, étape atteinte au vivier (D-206)

- **RG-REC-103** (précise RG-REC-101) : une personne RH ouvre le tableau et les fiches candidats de toutes les offres ; elle n'écrit (déplacer, refuser, saisir, noter, planifier, remplir la grille, déposer un CV, retirer un refus) que sur les offres qu'elle a créées. Le refus est neutre et tracé côté serveur. L'effacement et la rectification demandés par un candidat (RGPD) restent possibles pour tout le service RH.
- **RG-VIV-17** (amende RG-VIV-05) : la liste du vivier montre l'offre d'origine et l'étape la plus avancée atteinte par la candidature d'origine. Le motif du refus, les commentaires, les notes et le détail de l'historique ne sont toujours pas montrés. Le vivier est commun à tout le service RH.

## Documents complémentaires (D-208)

- **RG-REC-104** : une candidature (site carrière ou interne) peut comporter, en plus du CV, une lettre de motivation et une lettre de recommandation, facultatives, au format PDF, 2 Mo au plus chacune, un fichier par emplacement. Les contrôles (extension, « %PDF- », non vide, taille ; pour le site carrière aussi PDF chiffré ou contenu actif) sont faits côté serveur avant toute écriture.
- **RG-REC-105** : dépôt tout ou rien : si un document ne peut être enregistré, la candidature, le CV et les documents déjà déposés sont retirés et le candidat est invité à réessayer.
- **RG-REC-106** : les documents sont lisibles par le service RH et le manager de l'offre (mêmes droits que le CV), par adresse temporaire de 60 secondes ; ils ne participent ni à la correspondance ni à aucun classement. Ils suivent la candidature : fichiers supprimés avant la ligne à la purge de 2 ans et à l'effacement à la demande, y compris l'effacement partiel d'un candidat intégré.

## Interlocuteurs et motifs en masse (D-210)

- **RG-REC-107** : à la planification d'un entretien, la personne RH qui planifie est interlocutrice d'office (et ne se retire pas) ; la liste de suggestion, sans saisie, ne propose que le manager de l'offre ; les autres collaborateurs actifs se trouvent en tapant leur prénom ou leur nom. 1 à 5 interlocuteurs en comptant la personne RH.
- **RG-REC-108** : la précision en masse d'un motif (« Gérer les refus » de l'offre, D-219) s'applique aux refus au motif provisoire des offres que la personne gère, 200 candidatures au plus à la fois, avec un motif de la liste fermée (RG-REC-13) et un commentaire commun facultatif (255 caractères). Chaque candidature est vérifiée et tracée comme une précision à l'unité ; celles qui ne le permettent plus (déjà précisées, hors de ses offres) sont ignorées et comptées.
