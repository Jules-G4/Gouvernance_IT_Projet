# GTA : retours de Marie-Lou du 14/12/2026 (RG-GTA-181 et suivantes)

> Source : onglet « Suivi 02/12/2026 GTA » du doc de Marie-Lou. Analyse ligne par ligne : `/mnt/project-files/recette/gta-marie-lou-2026-12-14-analyse.md`. Choix d'Elsa du 14/12/2026 : **version légère** (pas de paie, pas de barème inventé ; D-186 reste en vigueur pour les soldes CET, heures et indemnités).
> Tout paramètre réglementaire marqué « à valider agent RH » est une constante nommée ou une donnée modifiable, jamais une valeur cachée.

### RG-GTA-181 — Recherche du motif et justificatif d'arrêt dès la saisie
**Statut** : Proposée (retour Marie-Lou, « choix des absences comme une barre de recherche » et « pièce jointe directement lors de la saisie »).
**Règle** : 1. Le formulaire de demande propose un champ « Rechercher un motif » : il filtre, sans accent ni casse, **les seuls types autorisés pour le contrat** (RG-GTA-60) ; vide, les onglets « Courants » et « Situations particulières » restent affichés. 2. Pour une **Maladie**, le formulaire accepte le justificatif (PDF, JPEG, PNG, 5 Mo) à l'envoi ; il est déposé par le même service que depuis le détail (RG-GTA-166), donc lisible du seul RH désigné. Il reste facultatif à la saisie (dépôt possible sous 48 h).
**Cas limites** : dépôt refusé (taille, format) → la demande reste envoyée, message « dépose-le depuis le détail » ; brouillon → le fichier n'est pas conservé (déposé à l'envoi seulement).
**Critères** : Étant donné un CDI, quand il tape « delegation », alors seul « Délégation » est proposé ; Étant donné un CDI, quand il tape « ecole », alors aucun motif. Étant donné une Maladie envoyée avec fichier, alors la ligne « Arrêt à vérifier » du RH montre un justificatif déposé.

### RG-GTA-182 — Solde consultable à une date (reprend RG-GTA-161)
**Statut** : Proposée (relance de Marie-Lou ; Elsa demande de traiter le retour le 14/12/2026).
**Règle** : sur « Mes absences », la personne choisit une date (31/12 de l'année par défaut, jamais avant aujourd'hui) et coche ou non « Tenir compte de mes demandes en attente ». Solde affiché = solde actuel (les absences validées sont déjà déduites) − si la case est cochée, les jours ouvrés des demandes **En attente** du même type (CP, RTT) qui tombent au plus tard à cette date. Calcul pur côté écran sur ses seules demandes ; le solde réel reste celui du serveur (RG-GTA-75).
**Cas limites** : demande à cheval sur la date → seuls les jours jusqu'à la date comptent ; demande après la date ou autre type → ignorée ; freelance et stagiaire : pas de bloc.
**Critères** : Étant donné 1004 (CP 13,4 j) avec 3 jours ouvrés CP en attente du 14 au 16/12/2026, au 31/12 case cochée → 10,4 j ; décochée → 13,4 j. **Simplification** : aucune projection d'acquisition (« Droits acquis après aujourd'hui non inclus »).

### RG-GTA-183 — Relance du valideur au bout d'une semaine
**Statut** : Proposée. **Source** : « Relance automatique au manager au bout d'une semaine si la demande d'absence n'est pas validée ».
**Règle** : une demande **En attente** envoyée depuis **7 jours calendaires ou plus** (`DELAI_RELANCE_VALIDEUR_JOURS`, à valider avec l'agent RH) fait apparaître chez son valideur (manager, RH désigné, délégataire) une tâche « n demandes attendent ta décision depuis plus d'une semaine » dans « À faire », en tête des demandes à valider. La tâche ne donne qu'un **nombre** (jamais de nom ni de type) ; elle disparaît à la décision. Les arrêts maladie (jamais chez le manager) ne sont pas concernés.
**Simplification assumée** : relance dans l'application ; pas de courriel tant que la clé courriel n'est pas installée (Elsa, semaine prochaine).
**Critères** : Étant donné une demande de 1004 envoyée le 05/12/2026, au 14/12 le manager 1002 lit la tâche ; le collaborateur 1004 n'a aucune tâche de ce type ; après validation, la tâche disparaît.

### RG-GTA-184 — Solde insuffisant : blocage dès la saisie ; demande spéciale « Congé annuel N+1 (anticipé) »
**Statut** : Validée (Elsa, 14/12/2026 : « Solde négatif : bloquer dès la saisie »). **Modifie** RG-GTA-69 (l'alerte non bloquante devient un refus à l'envoi).
**Règle** : 1. À l'envoi d'une demande de CP ou de RTT, le serveur refuse si les jours demandés dépassent le **solde prévisionnel** (solde − demandes déjà en attente du même type) : le solde ne peut jamais devenir négatif. Le message propose de réduire la période ou de poser un « Congé annuel N+1 (anticipé) ». L'écran affiche le même message dès le choix des dates et désactive l'envoi. Un **brouillon** n'est pas contrôlé. Le contrôle à la validation (RG-GTA-75) reste en place (solde modifié entre-temps). 2. Nouveau type **Congé annuel N+1 (anticipé)**, famille « Congés » de « Situations particulières » : circuit manager, refusable, **aucun solde touché** ; le valideur apprécie. Un solde importé déjà négatif (D-017) bloque toute nouvelle demande de CP.
**Critères** : Étant donné 1009 (CP 1,7 j), quand elle demande 2 jours de CP, alors refus avec la piste N+1 ; quand elle demande 2 jours de « Congé annuel N+1 », alors la demande part chez son valideur et ses soldes ne bougent pas.
**Simplification assumée** : le congé N+1 n'est pas décompté du solde de l'an prochain (aucune acquisition calculée, S-ABS-22) ; le RH ajuste au besoin. Migration `20261214000048`.

### Plafond de la réserve : conclusion de la vérification (14/12/2026)
Code du travail L3142-89 : le réserviste a droit à **au moins 10 jours ouvrés par année civile** (5 pour l'employeur de moins de 50 salariés qui le décide) ; au-delà, accord de l'employeur ; extension possible par accord écrit. **Le « 15 jours » du doc de Marie-Lou ne correspond pas à ce texte** (il peut venir d'un accord d'entreprise ou d'un autre statut). Conservé : **10 jours** (RG-GTA-174, paramétrable), à confirmer par l'agent RH. Sapeur-pompier volontaire : régime distinct, non vérifié, traité comme la réserve par simplification (D-187).

### RG-GTA-185 — Panneau latéral de demande sur « Mes absences »
**Statut** : Proposée (Elsa, 14/12/2026 : « OK pour la maquette à valider » ; maquette : `docs/maquettes/panneau-demande-absence-2026-12-14.md`). **Source** : retour Marie-Lou « affichage ».
**Règle** : choisir un jour (ou une plage) dans le calendrier de « Mes absences » ouvre, à droite (un tiers), un panneau avec les absences les plus utilisées (CP, RTT, Télétravail, Absence non rémunérée selon le contrat ; RG-GTA-180) ; un clic envoie la demande en journée entière par la même action serveur que le formulaire (RG-GTA-65, 184). Un type CP/RTT dont le solde prévisionnel ne couvre pas la durée est grisé avec « Solde insuffisant ». Maladie, demi-journée, commentaire et autres motifs : lien vers le formulaire complet. Aucun droit nouveau : l'identité, la durée et le valideur viennent du serveur.
**Critères** : Étant donné 1009 (CP 1,7 j), quand elle choisit 2 jours, alors « Congés payés » est grisé ; Étant donné 1004, quand il choisit 2 jours et clique « Télétravail », alors une demande En attente apparaît dans « À venir ».

### RG-GTA-186 — Espace « Régularisations » du RH (version légère)
**Statut** : Proposée (choix d'Elsa du 14/12/2026 : « version légère » ; D-186 maintenu : aucun calcul de solde d'épargne, de majoration ni de paie).
**Règle** : un onglet « Régularisations » (RH_ADMIN en vue RH seulement) permet d'enregistrer, sur la fiche d'une autre personne, une régularisation choisie dans quatre familles : compte épargne-temps (7 types), temps de travail et forfait en jours (11), heures complémentaires et supplémentaires (11), indemnités, avantages et représentation syndicale (6). Champs : personne, type, **date d'effet**, **valeur** (jours ou heures, négative pour retirer ; absente pour une simple déclaration) et **motif obligatoire** (255 caractères). L'enregistrement est tracé (auteur, date) dans la table `regularisations_rh` ; il ne modifie aucun solde CP/RTT et n'alimente aucune paie. Jamais pour soi-même ; jamais pour un manager ni un collaborateur (refus neutre).
**Données** : motif libre : ne pas y écrire d'information médicale ; type sensible (désignation d'un défenseur syndical) visible du seul RH.
**Questions pour l'agent RH (à valider)** : quelles régularisations sont réellement utilisées ? la déclaration d'un surcroît de travail doit-elle alerter le manager (non fait) ? les contrôles de fond (plafonds, éligibilité) à ajouter une fois leurs règles données.
**Critères** : Étant donné 1091 (RH, vue RH), quand il enregistre « Heures supplémentaires programmées majorées de 25 % » de 2,5 h pour 1004 avec un motif, alors la ligne apparaît dans « Dernières régularisations » avec son nom ; les soldes de 1004 ne bougent pas ; un manager ou un collaborateur reçoit le refus habituel. **Migration** : `20261214000049` (nouvelle table, RLS sans politique).

## Deuxième vague (14/12/2026, après-midi) : RG-GTA-187 à 191
> Source : même doc de Marie-Lou, nouveau tableau. Analyse : `/mnt/project-files/recette/gta-marie-lou-2-2026-12-14.md`. Décisions D-433 à D-435.

### RG-GTA-187 — Choix de l'absence : un seul champ « Autre motif » (remplace les onglets et le champ « Rechercher un motif » de RG-GTA-180 et 181 point 1)
**Statut** : Proposée (retour Marie-Lou « non conforme, à refaire »).
**Règle** : le formulaire montre les motifs courants en puces, puis **un seul champ « Autre motif »** : on déroule la liste (groupée par famille) **ou** on tape quelques lettres pour la filtrer (accents et casse ignorés). La liste ne contient que les types autorisés pour le contrat (RG-GTA-60, 163) ; le serveur recontrôle à l'envoi. Un brouillon d'un type particulier affiche ce type dans le champ.
**Critères** : Étant donné un CDI, quand il tape « deces », alors seuls les motifs contenant « décès » sont proposés ; quand il tape « ecole », alors aucun motif ; Étant donné un alternant, alors « Journée école » est proposée.

### RG-GTA-188 — « Mes absences » : un seul bloc Solde ; historique 12 mois en bouton repliable
**Statut** : Proposée. **Mise à jour 14/12 (D-436)** : l'historique 12 mois (CDC §5.3) est **remis** dans la vue collaborateur, en section repliée par défaut (bouton « Afficher ») placée sous les brouillons ; l'écart au CDC de D-433 est annulé.
**Règle** : 1. Un bloc « Mes soldes » réunit CP, RTT et le solde N+1 (s'il est non nul, RG-GTA-190). 2. « Voir le détail » ouvre le choix de la date (31/12 par défaut) et la case « Tenir compte de mes demandes en attente » (RG-GTA-182). 3. Les phrases « Soldes en jours ouvrés… », « Saisis jour, mois et année… » et « Droits acquis après aujourd'hui non inclus. » sont retirées.

### RG-GTA-189 — Un seul jour sélectionné
**Statut** : Proposée. **Règle** : dans le formulaire, toucher un seul jour suffit : sans dernier jour choisi, la fin est le premier jour (absence d'un jour). Cause du défaut : l'envoi exigeait les deux dates, donc il fallait toucher deux fois le même jour (arrêt maladie, mais aussi tout type). Le serveur reçoit toujours deux dates.
**Critères** : Étant donné un arrêt maladie, quand la personne touche le 16/12 seulement, alors « Déclarer l'arrêt » est actif et la durée est de 1 jour.

### RG-GTA-190 — Congé annuel N+1 : le solde de l'année suivante baisse (modifie la simplification de RG-GTA-184 et S-ABS-22)
**Statut** : Proposée. **Constat** : le congé N+1 ne touchait aucun solde. **Règle** : colonne `collaborateurs.solde_cp_n1` (0 par défaut) ; à la **validation**, elle baisse de la durée ; à l'**annulation** d'un congé validé, elle est restituée ; le solde CP actuel ne bouge pas ; une trace est écrite au journal (durée décomptée). Un solde N+1 négatif = jours déjà pris sur les droits de l'an prochain ; il est affiché dans « Mes soldes ». L'acquisition des droits N+1 n'est pas calculée (S-ABS-22) : le solde N+1 se **remet à zéro / s'ajuste au chargement des soldes de la nouvelle année** (à confirmer avec l'agent RH). Migration `20261214000054`.
**Critères** : Étant donné 1009, quand son congé N+1 de 2 jours est validé, alors `solde_cp_n1 = -2` et `solde_cp` inchangé ; quand il est annulé, alors `solde_cp_n1 = 0`.

### RG-GTA-191 — Panneau de demande et calendrier épurés
**Statut** : Proposée. **Règle** : retrait des phrases « Touche un jour libre… Tu ne vois ici que tes propres absences. » et « 1 jour ouvré. Un clic envoie la demande. » ; les motifs grisés (solde insuffisant, RG-GTA-184) sont rangés sous la rubrique « Solde insuffisant ».

### RG-GTA-192 — Panneau d'absence : « Autre motif » avant « Solde insuffisant »
**Statut** : Proposée (3e vague, D-436). **Règle** : dans le panneau, l'ordre est : motifs possibles, lien « Autre motif, demi-journée, commentaire… », puis rubrique « Solde insuffisant » (motifs grisés).

### RG-GTA-193 — Télétravail : cas limites (aucune règle nouvelle)
**Statut** : Proposée. **Règles confirmées par Elsa** : 3 mois d'ancienneté, accord du manager puis du RH, 25 jours ouvrés par trimestre civil. **Cas limites testés** : (a) ancienneté : le jour anniversaire est accepté, la veille refusée ; fin de mois ramenée au dernier jour (31/05 → 31/08, 29/11 → 28/02) ; une période qui commence avant la date d'éligibilité est refusée en entier ; (b) trimestre à cheval : chaque jour compte dans son trimestre (31/12 dans le T4, 01/01 dans le T1, compteur remis à zéro) ; (c) changement de contrat : le droit dépend de la seule date d'embauche et les jours déjà posés comptent quel que soit le contrat (CDD→CDI), seul le freelance est exclu. **Hypothèses à confirmer par l'agent RH** : ancienneté continue lors d'un changement de contrat ; ancienneté appréciée au premier jour de télétravail (et non à la date de la demande). **À fournir par l'agent RH (non codable)** : la confirmation écrite de l'accord collectif (texte, date, signataires).

### RG-GTA-194 — Paramètres réglementaires : 184 jours, 48 heures, 2 ans
**Statut** : Explication, aucune règle modifiée. Voir D-436.
- **184 jours** (`PLAFOND_ARRET_JOURS`, regles.ts) : choix de l'entreprise (D-168), pas une règle légale ; un arrêt maladie continu (prolongations enchaînées) de plus de 184 jours est signalé « anomalie » au RH, sans jamais refuser l'arrêt. À confirmer par l'agent RH.
- **48 heures** (`DELAI_ARRET_HEURES`) : délai d'envoi de l'arrêt à l'employeur, repris du document de suivi de l'équipe (RG-GTA-166, source de l'équipe : CSS R321-2 simplifié) ; au-delà, l'arrêt apparaît « à vérifier » chez le RH. À confirmer par l'agent RH.
- **2 ans** (`ANNEES_RETROACTIVITE_RH`) : hypothèse (QGR-09), confirmée par l'équipe le 14/12 : seul le RH peut saisir une absence passée, jusqu'à 2 ans en arrière ; le collaborateur ne peut pas poser dans le passé (RG-GTA-67), sauf arrêt maladie.

## Quatrième vague (14/12/2026, soir) : RG-GTA-195
### RG-GTA-195 — « Autre motif » se traite dans le panneau, sans changer de page
**Statut** : Proposée (D-437). **Constat** : « Autre motif, demi-journée, commentaire… » ouvrait le formulaire complet (`/absences/nouvelle`), dont le calendrier n'affichait pas les absences déjà posées (cause : `marques` non transmis au `Calendrier`). **Règle** : le lien devient un bouton qui déplie, dans le panneau (RG-GTA-185), le champ « Autre motif » (RG-GTA-187), la demi-journée, un commentaire et « Envoyer la demande » ; même action serveur que le formulaire (contrôles RG-GTA-65). Les cas du circuit RH (arrêt maladie) gardent le lien « formulaire complet ». Le calendrier du formulaire affiche désormais les absences du collaborateur (validées, en attente, brouillons) comme « Mes absences ». Texte d'aide « Choisis dans la liste ou écris le motif. » retiré.
**Critères** : Étant donné 1004 qui a un jour validé, quand il ouvre le formulaire, alors ce jour est marqué ; quand il choisit « Autre motif » dans le panneau, alors aucune navigation n'a lieu et le champ, la demi-journée et le commentaire apparaissent.

## Cinquième vague (15/12/2026) : RG-GTA-196
### RG-GTA-196 — « Mes absences » : soldes et demande dans une seule colonne, sans seconde page
**Statut** : Proposée (D-462). **Constat** : trois blocs séparés (soldes, panneau, formulaire complet) obligeaient à changer de page, notamment pour l'arrêt maladie.
**Règle** : (1) le calendrier occupe la gauche ; la droite empile « Mes soldes » puis la demande d'absence ; (2) « Faire une demande d'absence » ouvre le panneau sans changer de page, et il se ferme (bouton Fermer) ; (3) « Maladie » se déclare dans le panneau (prolongation, date d'effet, sortie autorisée, justificatif, RG-GTA-165/166), sans commentaire ; (4) un jour passé ne propose que le circuit RH (RG-GTA-67), le serveur reste seul juge ; (5) pas de légende « Aujourd'hui / Période / Férié / Indisponible » ; (6) les soldes n'affichent plus « jours ouvrés ».
**Critères** : Étant donné 1004 sur « Mes absences », quand il clique « Faire une demande d'absence », alors le panneau s'ouvre à droite sous « Mes soldes » sans navigation ; quand il choisit hier, alors seul « Maladie » (et le circuit RH) est proposé ; quand il déclare l'arrêt, alors la demande passe en circuit RH avec les champs de l'arrêt.

## Sixième vague (15/12/2026) : RG-GTA-197
### RG-GTA-197 — « Absences et congés » : un seul panneau, légende supprimée, tous les autres motifs dans un menu
**Statut** : Proposée (D-468). **Constat** (retour de Marie-Lou, 15/12, après la 5e vague) : panneau fusionné « KO à refaire », légende « incomplète », « Autre motif » encore un lien, motifs hors liste pas tous dans le menu.
**Règle** : (1) en haut de « Mes absences », UN panneau « Absences et congés » contient, dans l'ordre : le titre, « Mes soldes » (CP, RTT, N+1 s'il y a lieu, « Voir le détail »), puis le bouton « Faire une demande d'absence » ; la colonne de droite du calendrier ne porte plus que la fenêtre de demande ; (2) plus aucune légende sous ou autour du calendrier (ni « Aujourd'hui / Période choisie… », ni « Télétravail / Absence validée / En attente ») ; les jours gardent leur libellé accessible ; (3) dans la fenêtre de demande, seuls les motifs les plus utilisés sont des boutons (Congés payés, RTT, Télétravail, Absence non rémunérée) ; « Autre motif » est un bouton de menu déroulant (icône flèche) qui contient tous les autres motifs, **l'arrêt maladie en tête**, avec demi-journée et commentaire ; le formulaire d'arrêt s'affiche dans la fenêtre.
**Critères** : Étant donné 1004 sur « Mes absences », alors « Mes soldes » puis « Faire une demande d'absence » sont dans le même panneau, avant le calendrier ; aucune légende n'apparaît ; quand il choisit un jour, alors « Maladie » n'est plus un bouton à part mais le premier choix du menu « Autre motif ».
**Sans changement de règle de calcul** : durée, solde, valideur et statut restent recalculés par le serveur.

## Septième vague (16/12/2026) : RG-GTA-198
### RG-GTA-198 — « Absences et congés » : mise en page de la maquette de Marie-Lou
**Statut** : Proposée (D-495). **Source** : maquette HTML « Jules - Absences et congés » remise par Elsa PAYAN le 16/12/2026. **Aucune règle de calcul, de droit ni de type d'absence modifiée.**
**Règle** (affichage seulement, rien n'est envoyé au serveur) : (1) panneau lavande : titre et « Faire une demande d'absence » sur la même ligne, puis les soldes (CP, RTT, N+1 s'il y a lieu) dans des ronds, « Comprendre son solde » (ex-« Voir le détail », RG-GTA-182/188) ; solde négatif = rond rouge ET mention « solde négatif » ; (2) calendrier : onglets Semaine / Mois / Année, « Aller à une date » et « Aujourd'hui » (déplacement d'affichage, pas de sélection), **un seul mois** en vue Mois, cases hautes, code **CP ou RTT** sous le numéro (jamais le type d'une maladie ou d'un congé sensible, D-099), « Afficher la légende » repliée (**remplace** la suppression de la légende de RG-GTA-197 point 2, à la demande de Marie-Lou) ; (3) « À venir et en cours » : une carte par demande (type, durée en jours ouvrés, dates, statut, deux barres d'étapes : envoyée puis décidée, « Voir le détail », « Annuler ma demande » si permis) et une carte « Nouvelle demande » en pointillés ; (4) Brouillons et Historique (12 mois) restent repliés dans une même carte.
**Critères** : Étant donné 1004 avec une demande CP en attente, alors la carte affiche « En attente », une seule barre pleine, et la case du calendrier affiche « CP » et « attente » ; une maladie validée n'affiche aucun type dans le calendrier ; « Afficher la légende » ouvre les 6 repères ; « Nouvelle demande » ouvre le panneau de demande.

## Huitième vague (16/12/2026) : RG-GTA-199
### RG-GTA-199 — Panneau « Demande d'absence » : cartes à pastille, carte choisie dépliée
**Statut** : Proposée (D-595). **Source** : maquette « Demande d'absence – 3 états » (PDF et HTML) transmise par Éloïse SCHMIT pour Marie-Lou SIMON le 16/12/2026. **Aucune règle de calcul, de droit ni de type d'absence modifiée.**
**Règle** (affichage seulement) : (1) en-tête : titre « Demande d'absence », date du jour choisi en toutes lettres (« Mercredi 6 janvier 2027 ») ou « Du … au … » pour une période, bouton Fermer ; (2) une **carte** par motif courant disponible (CP, RTT, Télétravail, Absence non rémunérée selon le solde et le contrat) avec une pastille de code (CP, RTT, TT, ANR) ; (3) **choisir une carte ne soumet jamais** (RG-GTA-195) : la carte se déplie avec « Commentaire (facultatif) » puis « Envoyer la demande » (remplace « OK, envoyer la demande ») ; une seule carte dépliée à la fois ; (4) carte « Autre motif — Arrêt maladie, famille, demi-journée… » : se déplie avec Motif (liste groupée ou saisie, RG-GTA-187, arrêt maladie premier choix, RG-GTA-197), Durée (journée entière, matin, après-midi ; deux cases si plusieurs jours), champs de l'arrêt si Maladie, Commentaire (facultatif, absent pour les motifs du circuit RH) et « Envoyer la demande » ; (5) « Solde insuffisant » (RG-GTA-191) : les motifs grisés sont des pastilles non cliquables avec leur libellé, sous les cartes. Le serveur recalcule durée, solde, valideur et statut (RG-GTA-185).
**Critères** : Étant donné 1004 qui ouvre le mercredi 6 janvier 2027 avec 0 CP et 0 RTT, alors le panneau affiche « Demande d'absence », « Mercredi 6 janvier 2027 », les cartes Télétravail, Absence non rémunérée et Autre motif, et sous « Solde insuffisant » les pastilles CP et RTT ; quand il clique « Absence non rémunérée », alors la carte se déplie avec le commentaire et « Envoyer la demande », et rien n'est envoyé tant qu'il n'a pas cliqué ce bouton.
**Écart à la maquette** : le champ « Motif » reste une liste avec saisie (RG-GTA-187, demandée par Marie-Lou le 14/12) au lieu d'une liste simple ; le panneau reste dans la colonne de droite (13 pouces) et sous le calendrier en tablette, au lieu d'une feuille qui monte du bas (la maquette est au format téléphone, hors périmètre CDC §11) ; les pastilles sont indigo et non terracotta comme sur la maquette, la charte réservant le terracotta à Jules (test `refonte-graphique-css`).

## Neuvième vague (28/12/2026) : RG-GTA-200
> Source : prompts de correction de Marie-Lou SIMON (document « modif GTA » prévu le 24/12 et `gta_1.pdf` du 16/12), transmis par Éloïse SCHMIT le 28/12/2026. Chaque ligne a été comparée à l'état du code avant tout développement ; ce qui était déjà fait n'a pas été retouché.

### RG-GTA-200 — Calendrier : lettres sur toutes les absences, détail au clic, vue Année cliquable, date au format français, en-tête réduit
**Statut** : Proposée (D-690). **Source** : retours de Marie-Lou (24/12 et 16/12/2026). **Aucune règle de calcul, de droit ni de type d'absence modifiée.**
**Règle** (affichage seulement) : (1) toute absence posée porte des lettres dans sa case, avec son statut (« RTT attente ») : CP, RTT, N+1, ANR ; tout autre type affiche « Abs. » pour ne rien révéler d'une maladie ou d'un congé familial (D-099) ; le télétravail garde le mot « télétravail » ; (2) toucher une absence dans le calendrier (vues Semaine, Mois, Année) ouvre à droite une fenêtre « Ma demande » : motif, période, durée, statut et lien « Voir le détail » (page de la demande, accès contrôlé côté serveur) ; elle ne montre que mes propres absences ; (3) en vue Année, toucher un jour libre le sélectionne comme en vue Mois et ouvre la fenêtre de demande ; le nom du mois reste un bouton qui ouvre ce mois ; (4) « Aller à une date » s'écrit JJ/MM/AAAA quel que soit le navigateur ; une date inexistante ou hors du 01/01/2026 – 31/12/2027 est ignorée ; (5) le panneau « Absences et congés » est réduit : soldes en pastilles sur une ligne (capture du retour), « Comprendre son solde » conservé.
**Critères** : Étant donné 1004 avec une demande RTT en attente le jeudi 7/01/2027, alors la case affiche « RTT » et « attente » ; quand 1004 la touche, alors « Ma demande » s'ouvre à droite avec « RTT », le 07/01/2027, la durée, « En attente » ; en vue Année, un clic sur le 12/01/2027 ouvre « Demande d'absence » du mardi 12 janvier 2027 ; saisir « 6/1/2027 » dans « Aller à une date » affiche janvier 2027 ; saisir « 31/02/2027 » ne change rien.

### Analyse du prompt du 24/12 (Marie-Lou) : ce qui était fait, ce qui est fait ici, ce qui reste à décider
| Demande | Verdict |
|---|---|
| Régularisations RH (épargne-temps, temps de travail, heures, indemnités) | **Déjà fait** : RG-GTA-186, version légère, sans calcul de paie ni de majoration (D-186) |
| Congé annuel N+1 : solde de l'année suivante impacté, message « ne touche pas tes soldes » retiré | **Déjà fait** : migration 54, RG-GTA-190 ; test `absences-conge-n1-message` |
| Récapitulatif de la réglementation | **Déjà fait** : `docs/reglementation-gta.md` |
| Fenêtre « Demande d'absence », « Autre motif » en menu, légende, motifs courants envoyés directement | **Déjà fait** : RG-GTA-185, 195 à 199 |
| Compteurs : brouillon sans effet, réservation à l'envoi, débit unique à la validation, restitution au refus ou à l'annulation, télétravail et maladie sans débit, N+1 sans toucher N, même calcul dans les 3 vues | **Déjà fait** : fonctions SQL de décision et d'annulation (RG-GTA-69, 75 à 82, 184), test « 10,4 → 13,4 » ; double clic couvert par le statut `en_attente` contrôlé en base |
| Manager : « Voir l'agenda de l'équipe » même quand « À faire » est vide, impact sur le compteur avant de valider, refus avec motif, aucun justificatif médical | **Déjà fait** : carte de validation (solde avant → après), état vide avec lien vers l'agenda, RG-GTA-61, 164 à 166 |
| Lettres sur les absences, détail au clic, vue Année, date en français, en-tête réduit | **Fait ici** : RG-GTA-200 |
| Solde à une date (31/12/2027), RTT au forfait jours | **Reporté** par décision de l'équipe (01/12) |
| Feuille de temps, planning prévu / réalisé, régime horaire et horaires habituels, heures supplémentaires et complémentaires, export de prépaie | **Non fait, à décider** : hors du CDC §5 (absences, congés, tableau de bord manager) et contraire à D-149 (tout le monde au forfait jours) et à l'exclusion de la paie et des heures (module E) ; le CDC prime |
| RTT grisé « Non applicable au forfait jours » et « Jours de repos du forfait » à part des CP | **Non fait, à décider** : le CDC §5.3 et le scénario 5.5 exigent la déduction du solde RTT ; D-149 met tout le monde au forfait jours, ce qui grisererait le RTT pour tous |
| Bloc « Temps de travail » dans la fiche collaborateur (régime, cycle, plages, forfait annuel) ; signalement d'une surcharge, d'un repos ou d'une déconnexion ; suivi de la charge et de l'entretien annuel | **Non fait, à décider** : nouvelles données et nouvel écran hors CDC, à cadrer avec l'agent RH avant le gel du 10/01/2027 |



## Dixième vague (28/12/2026) : lots sans question (prompt de Marie-Lou du 24/12)

### RG-GTA-201 — « Voir le détail » du solde : solde, pris, réservé
**Statut** : Proposée
**Validation** : non validée (question DET-01 de la feuille de questions du 28/12)
**Source** : prompt du 24/12 (« Voir le détail : droits acquis, pris, réservés et solde ») ; CDC §5.3 (solde CP et RTT)
**Règle** : « Voir le détail » du solde affiche, pour CP et RTT, le solde du fichier, les jours pris (demandes validées) et les jours réservés (demandes en attente). Les droits acquis ne sont pas affichés : le fichier ne les contient pas. Affichage seulement, aucun calcul de solde modifié.
**Rôles concernés** : COLLABORATEUR (ses propres jours)
**Critères d'acceptation** :
- **Étant donné** un COLLABORATEUR avec 2 jours de CP validés et 1 jour en attente, **quand** il ouvre « Voir le détail », **alors** la ligne CP indique « pris 2 · réservé 1 ».
**Simplification assumée** : aucune.

### RG-GTA-202 — « Voir l'agenda de l'équipe » ouvre le planning
**Statut** : Proposée
**Validation** : non validée
**Source** : prompt du 24/12 (« Voir l'agenda de l'équipe doit ouvrir le planning, même quand À faire est vide ») ; CDC §5.4 (vue hebdomadaire des absences de l'équipe)
**Règle** : sur l'écran « À faire » du manager sans demande à traiter, le bouton « Voir l'agenda de l'équipe » ouvre `/absences/planning` (droits du tableau de bord manager, contrôlés côté serveur) et non l'accueil.
**Rôles concernés** : MANAGER
**Critères d'acceptation** :
- **Étant donné** le manager 1002 sans demande en attente, **quand** il clique sur « Voir l'agenda de l'équipe », **alors** le planning de son équipe s'ouvre.
**Simplification assumée** : aucune.

## Onzième vague (29/12/2026) : régime de temps de travail (lot 1, réponses de Marie-Lou)

Sources : prompt de Marie-Lou du 24/12 ; réponses du 29/12 (FJ-01, REG-01, REG-02, FJ-02, FJ-03, option B sur les RTT). Le CDC ne dit rien du régime horaire, du forfait jours ni de l'acquisition des RTT (§4.1 : `taux_temps_travail` et `solde_rtt` obligatoires ; §5.3 : « Déduction automatique du solde CP ou RTT correspondant à la validation »). Ce sont des extensions choisies par l'équipe, sans écart au CDC tant que le RTT reste demandable et déduit pour tous (D-704).

### RG-GTA-203 — Régime par défaut et plages standard
**Statut** : Proposée
**Validation** : réponses REG-01 et REG-02 de Marie-Lou du 29/12/2026 (D-704)
**Source** : prompt du 24/12 ; réponses du 29/12 ; remplace la décision interne D-149 (« tout le monde au forfait jours »), pas le CDC
**Règle** : sans régime enregistré, une personne dont `niveau_classification` commence par « Cadre » est au forfait jours ; toute autre est au régime horaire, durée 35 h × `taux_temps_travail`. Plages standard à taux plein : lundi au vendredi, 9 h 00-12 h 30 et 14 h 00-17 h 30 (35 h). À temps partiel, les plages sont à saisir (signalé au RH). Le RH peut changer le régime, la durée et les plages par salarié.
**Rôles concernés** : RH_ADMIN (saisie) ; la personne et sa ligne hiérarchique (lecture, sans alertes)
**Critères d'acceptation** :
- **Étant donné** le collaborateur 1001 (Employé), sans régime enregistré, **quand** le RH ouvre sa fiche (« Poste et contrat »), **alors** « Régime horaire », 35 h et les plages standard s'affichent avec la mention « par défaut ».
**Simplification assumée** : le critère « Cadre » remplace le texte de l'accord collectif, que nous n'avons pas.

### RG-GTA-204 — RTT au-delà de 35 h (option B)
**Statut** : Proposée
**Validation** : option B de Marie-Lou du 29/12/2026 (D-704) ; formule simplifiée à valider par le RH
**Source** : réponses du 29/12 ; CDC §4.1 et §5.3 (le solde du fichier reste la base)
**Règle** : à 35 h ou moins, aucune acquisition de RTT. Au-delà, RTT annuels = (H − 35) × 47 semaines ÷ (H ÷ 5 jours), arrondi au demi-jour, proratisés sur les jours restants de l'année à la date d'effet. Le crédit est ajouté au solde RTT du fichier en une seule opération avec l'enregistrement du régime, une seule fois par année civile (jamais de double crédit : seul le complément est ajouté). Le forfait jours ne crédite jamais de RTT.
**Rôles concernés** : RH_ADMIN
**Cas limites** :
- Durée relevée dans l'année : seul le complément est crédité. Durée réduite : aucun retrait.
- Date d'effet au 01/07 : 184 jours restants sur 365.
**Critères d'acceptation** :
- **Étant donné** 1001 avec 4 j de RTT, **quand** le RH enregistre 39 h au 04/01/2027, **alors** son solde RTT passe de 4 à 28 (24 j ajoutés) ; un second enregistrement la même année ne crédite rien.
**Simplification assumée** : 47 semaines travaillées (52 moins 5 de congés payés) ; jours fériés et ponts non déduits.

### RG-GTA-205 — Repos théoriques du forfait jours (indicatif)
**Statut** : Proposée
**Validation** : FJ-02 de Marie-Lou du 29/12/2026
**Source** : réponses du 29/12 ; CDC §4.1 (le solde RTT du fichier reste le solde réel)
**Règle** : repos théoriques = jours de l'année − week-ends − 25 jours de CP − jours fériés tombant un jour ouvré − nombre de jours du forfait (saisi par le RH, sans valeur par défaut). Affiché à titre indicatif, jamais crédité. Tant que le nombre de jours manque, il est signalé au RH.
**Rôles concernés** : RH_ADMIN, la personne concernée
**Critères d'acceptation** :
- **Étant donné** un Cadre au forfait de 218 jours en 2027, **quand** le RH ouvre sa fiche, **alors** les repos théoriques sont affichés comme indicatifs et le solde RTT du fichier est inchangé.
**Simplification assumée** : 25 jours de CP ouvrés pour tous ; fériés de la liste nationale.

### RG-GTA-206 — Alertes du bloc « Temps de travail » (RH seul)
**Statut** : Proposée
**Validation** : FJ-03 et REG-02 de Marie-Lou du 29/12/2026
**Source** : réponses du 29/12
**Règle** : le RH voit : forfait jours sans nombre de jours ; accord collectif ou convention individuelle non cochés ; forfait jours hors niveau Cadre ; plages manquantes à temps partiel ; solde RTT dans le fichier pour un salarié au régime horaire sans dépassement de 35 h (signalé, jamais effacé, jamais bloquant : le RTT reste demandable, CDC §5.3). Une règle manquante est signalée, jamais inventée.
**Critères d'acceptation** :
- **Étant donné** 1001 (Employé, 4 j de RTT dans le fichier) à 35 h, **quand** le RH ouvre sa fiche, **alors** une alerte mentionne « 4 j » et le solde reste 4.

### RG-GTA-207 — Saisie du régime
**Statut** : Proposée
**Validation** : non validée
**Source** : prompt du 24/12 (« garde l'historique sans appliquer rétroactivement »)
**Règle** : seul le RH_ADMIN en vue RH enregistre un régime, jamais le sien. Date d'effet aujourd'hui ou plus tard. Chaque enregistrement s'ajoute à l'historique (auteur, date, crédit de RTT). Horaire : durée 0,1 à 60 h, plages cohérentes avec la durée, au plus deux par jour. Forfait jours : entier de 1 à 366. Contrôles rejoués sur le serveur ; la base impose l'écriture par une fonction réservée au serveur.
**Critères d'acceptation** :
- **Étant donné** le RH, **quand** il enregistre une date d'effet passée, **alors** l'enregistrement est refusé avec un message.
- **Étant donné** un manager ou un collaborateur, **quand** il appelle l'action d'enregistrement, **alors** le refus est neutre.

## Douzième vague (29/12/2026) : feuille de temps hebdomadaire (lot 3)

Sources : prompt de Marie-Lou du 24/12 (« Planning et feuille de temps… ») ; réponses du 29/12 (ordre de livraison, « toujours sans pointage ni badgeur »). Le CDC ne prévoit ni planning ni feuille de temps : extension choisie par l'équipe, sans écart au CDC (aucun solde CP ou RTT n'est touché par la feuille, D-705).

### RG-GTA-208 — Prévu et réalisé, « Conforme au planning »
**Statut** : Proposée
**Validation** : non validée
**Source** : prompt du 24/12 ; RG-GTA-203 (le prévu vient du régime)
**Règle** : chaque semaine (lundi au vendredi), la personne voit par jour le prévu (plages du régime horaire, ou « journée » au forfait jours) et le réalisé, avec le total de la semaine. « Conforme au planning » reprend le prévu pour tous les jours à déclarer ; sinon elle corrige les plages et pauses des jours concernés (régime horaire : deux plages au plus par jour) ou choisit journée, demi-journée ou aucun (forfait jours, sans horaires ni heures). Pas de pointage ni de badgeur : la personne déclare. Le prévu est figé à l'enregistrement : une modification ultérieure du planning n'écrase jamais ce qui a été déclaré. Un écart avec le prévu n'est pas une heure supplémentaire : aucune heure supplémentaire n'est calculée.
**Rôles concernés** : tout rôle, pour SA feuille seulement
**Cas limites** : semaine future ou de plus de 8 semaines en arrière : refus ; plages qui se chevauchent ou fin avant début : refus.
**Critères d'acceptation** :
- **Étant donné** un Employé à 35 h, **quand** il clique « Conforme au planning » puis envoie la semaine du 11/01/2027, **alors** réalisé = prévu = 35 h.
- **Étant donné** la même personne, **quand** elle corrige le mardi 12/01 en 9 h-12 h 30 et 14 h-19 h, **alors** le réalisé est 36 h 30 pour 35 h prévues, sans heure supplémentaire.

### RG-GTA-209 — Jours fériés et congés validés
**Statut** : Proposée
**Règle** : un jour férié affiche « Férié » ; un jour couvert par une absence validée (hors télétravail) affiche « Congé » : il ne se déclare pas et ne compte pas comme temps travaillé. Le type de l'absence n'est jamais montré (D-099, D-151).
**Critères d'acceptation** : **Étant donné** un CP validé le mercredi 13/01/2027, **alors** ce jour affiche « Congé » et le réalisé de la semaine est de 28 h.
**Simplification assumée** : une demi-journée d'absence rend la journée entière « Congé ».

### RG-GTA-210 — Totaux
**Statut** : Proposée
**Règle** : total des heures (régime horaire) et total des jours (forfait jours), jamais mélangés ; fériés et congés comptent 0.

### RG-GTA-211 — Envoi, brouillon et verrouillage
**Statut** : Proposée
**Règle** : la personne enregistre un brouillon ou envoie sa semaine à son manager. Rien n'est confirmé automatiquement. Une feuille envoyée ou validée n'est plus modifiable (un second clic sur « Envoyer » est refusé) ; une feuille « à corriger » redevient modifiable et se renvoie. Écriture par fonction SQL réservée au serveur.
**Critères d'acceptation** : **Étant donné** une feuille envoyée, **quand** la personne tente de l'enregistrer de nouveau, **alors** refus « déjà envoyée ».

### RG-GTA-212 — Décision du manager
**Statut** : Proposée
**Règle** : le manager direct (vue manager) voit les feuilles envoyées de son équipe directe (prévu et réalisé par jour), les valide, ou les renvoie à corriger avec un motif obligatoire (255 caractères). Sans manager, la décision revient au RH_ADMIN en vue RH. Jamais sur sa propre feuille ; un autre manager, un collaborateur ou le RH en vue manager reçoivent un refus neutre. Le droit est recalculé sur le serveur.
**Critères d'acceptation** : **Étant donné** la feuille de 1001 envoyée, **quand** le manager 1002 la renvoie sans motif, **alors** refus ; avec le motif « Jeudi à revoir », la feuille passe « à corriger » et 1001 lit ce motif.

### RG-GTA-213 — Accès
**Statut** : Proposée
**Règle** : « Ma feuille de temps » est un lien de la page « Mes absences » ; « Feuilles de temps » est un onglet des vues manager et RH. Chacun ne lit et n'écrit que sa propre feuille ; l'identité n'est jamais envoyée par le navigateur.

## Treizième vague (29/12/2026) : signalement de charge, de repos ou de déconnexion (lot 4)

Sources : prompt de Marie-Lou du 24/12 ; ordre de livraison du 29/12 (point 4). Le CDC ne prévoit pas ce signalement : extension choisie par l'équipe, sans écart au CDC (aucun solde touché, D-706).

### RG-GTA-214 — Envoi d'un signalement
**Statut** : Proposée
**Validation** : non validée
**Source** : prompt du 24/12 ; C. trav., art. L4121-1 (obligation de sécurité de l'employeur, simplifié)
**Règle** : toute personne peut signaler à son manager direct une charge de travail trop forte, un repos insuffisant ou une difficulté à se déconnecter, avec un message facultatif de 500 caractères au plus. Aucune durée légale n'est contrôlée ; ce n'est pas un avis médical.
**Cas limites** : nature inconnue : refus ; message de 501 caractères : refus ; plus de 5 signalements en 24 h : refus « réessaie demain ».
**Critères d'acceptation** : **Étant donné** 1001, **quand** il signale « Charge de travail trop forte » avec le message « Trop de dossiers », **alors** le signalement apparaît dans « Mes signalements » avec l'état « Envoyé ».

### RG-GTA-215 — Destinataire et lecture
**Statut** : Proposée
**Règle** : le message n'est lu que par le manager direct (vue manager) ou, pour une personne sans manager, par le RH_ADMIN en vue RH. Ni un autre manager, ni le RH pour une personne qui a un manager, ni un collaborateur. Donnée sensible (RGPD) : le message peut révéler une situation personnelle ; il n'est jamais journalisé dans les logs techniques.
**Critères d'acceptation** : **Étant donné** le signalement de 1001 (manager 1002), **alors** 1002 le voit ; 1050 (manager d'une autre équipe) ne le voit pas et ne peut pas le prendre en compte.

### RG-GTA-216 — Prise en compte
**Statut** : Proposée
**Règle** : le destinataire marque le signalement « Pris en compte » (une seule fois) ; la personne voit l'état changer. Jamais pour son propre signalement.

### RG-GTA-217 — Accès
**Statut** : Proposée
**Règle** : lien « Signaler (charge, repos) » sur « Mes absences » ; onglet « Signalements » pour manager et RH. Écriture par fonctions SQL réservées au serveur ; table sans politique RLS (accès par le serveur après contrôle des droits).

## Quatorzième vague (29/12/2026) : fil privé des demandes (lot 5)

### RG-GTA-218 — Fil de mes demandes
**Statut** : Proposée
**Validation** : non validée
**Source** : prompt de Marie-Lou du 24/12 ; ordre de livraison du 29/12 (point 5)
**Règle** : sur « Mes absences », une section repliée « Fil de mes demandes » liste mes demandes décidées (validée, refusée, annulée) de la plus récente à la plus ancienne : type, période, décision, personne et date. Jamais les demandes d'autrui. Pour un type du circuit RH, le nom de la personne n'est pas affiché (comme dans la liste). Données déjà chargées pour la personne connectée : aucune lecture supplémentaire.
**Critères d'acceptation** : **Étant donné** un CP validé le 20/12/2026 par Adrien FRANCOIS et un CP refusé le 01/11/2026, **alors** le fil affiche « Validée par Adrien FRANCOIS le 20/12/2026 » avant « Refusée par … le 01/11/2026 ».
**Non fait (à confirmer avec l'équipe de l'accueil)** : actions principales supplémentaires sur l'accueil. L'accueil est un module partagé, verrouillé par ses propres tests (raccourcis limités à 2 par rôle) ; les liens « Ma feuille de temps » et « Signaler » sont sur « Mes absences ».

## Quinzième vague (29/12/2026) : retours de test de Marie-Lou (e-mail de 17 h 05)

### RG-GTA-219 — « Aller à une date » et détail du solde
**Statut** : Proposée
**Validation** : demandé par Marie-Lou le 29/12 ; non validée par l'équipe
**Source** : e-mail de Marie-Lou du 29/12 (points 1 et 2) ; RG-GTA-200, RG-GTA-201
**Règle** :
- L'icône calendrier de « Aller à une date » ouvre le sélecteur de date du navigateur. Une date tapée (JJ/MM/AAAA) amène au bon mois et sélectionne le jour (si la personne peut poser une absence). Date inexistante ou hors du 01/01/2026 – 31/12/2027 (ex. 06/01/2016) : refusée avec le message « Date invalide : choisis une date entre le 01/01/2026 et le 31/12/2027 ». Cliquer un jour met la date du champ à jour ; « Aujourd'hui » remet champ et vue sur aujourd'hui et efface la sélection.
- « Voir le détail » affiche, pour CP et RTT : acquis · pris · réservé · solde. **Acquis = solde du fichier + jours pris** (demandes validées affichées sur 12 mois) : calcul d'affichage, sans acquisition légale (S-ABS-22).
- « Solde au » recalcule les compteurs CP et RTT : solde du fichier moins les demandes en attente jusqu'à la date (date postérieure à aujourd'hui) ; « Revenir à aujourd'hui » les remet. Aucune projection d'acquisition de droits.
**Critères d'acceptation** : **Étant donné** 1004 (CP 13,4 j, 3 jours CP en attente du 14 au 16/12/2026), **quand** il saisit le 31/12/2026 dans « Solde au », **alors** le compteur CP affiche 10,4 j ; **quand** il saisit 06/01/2016 dans « Aller à une date », **alors** message d'erreur et le calendrier ne bouge pas.
**Simplification assumée** : l'« acquis » n'est pas l'acquisition légale (2,5 j ouvrables par mois, C. trav., art. L3141-3) mais solde + pris.

### RG-GTA-220 — Feuille de temps : total en direct, heures du jour conforme, semaine suivante
**Statut** : Proposée
**Source** : e-mail de Marie-Lou du 29/12 (point 3) ; RG-GTA-208 à 213
**Règle** : le total de la semaine se recalcule en direct pendant la saisie. Un jour « conforme » affiche les plages (ou journée) réalisées, pas le mot « Conforme ». « Semaine suivante » est toujours proposée jusqu'à 4 semaines à venir : lecture seule (prévu seulement), impossible à enregistrer ni à envoyer ; seules les semaines passées ou en cours se déclarent.
**Critères d'acceptation** : **Étant donné** 1001 le 13/01/2027, **quand** il ouvre la semaine du 18/01/2027, **alors** il voit le prévu en lecture seule ; l'enregistrement de cette semaine est refusé.

### RG-GTA-221 — « Temps et absences » : file unique « À valider »
**Statut** : Proposée
**Source** : e-mail de Marie-Lou du 29/12 (points 4, 5 et 6)
**Règle** : le RH a une seule entrée « Temps et absences » à trois onglets, dans l'ordre : « À valider » (avec en pastille le nombre d'éléments), « L'équipe », « Règles ». « À valider » réunit en une seule file les absences, les feuilles de temps et les signalements : par ligne, un avatar, le nom, le type, les dates et les chiffres utiles (solde après validation, ou prévu et réalisé) ; bouton principal « Valider » et lien « Refuser » (absence) ou « Renvoyer » (feuille, motif obligatoire) ; pour un signalement « Pris en compte » et « Ouvrir la fiche ». Le manager retrouve la même file (son équipe directe) sous « Absences ». Le RH et le manager ne voient que les éléments des collaborateurs : le formulaire de signalement et la feuille de temps n'existent que dans la vue Collaborateur (refus serveur ailleurs). Historique, régularisations et délégation sont accessibles depuis « Règles ». Style : liste simple, avatars, onglets soulignés, peu de texte, jetons de la charte.
**Critères d'acceptation** : **Étant donné** une absence CP en attente, une feuille envoyée et un signalement d'un collaborateur sans manager, **quand** le RH ouvre « À valider », **alors** les trois lignes sont dans la même liste, la pastille indique 3 ; **quand** le RH (vue RH) appelle l'envoi d'un signalement ou d'une feuille, **alors** refus.

### RG-GTA-222 — « L'équipe »
**Statut** : Proposée
**Règle** : liste des personnes actives (hors soi) : régime (horaire ou forfait jours, heures ou jours), solde CP, solde RTT, repos théoriques du forfait (indicatif, RG-GTA-205), prochaine absence (date seulement, jamais le type ni le motif). RH_ADMIN en vue RH seulement, droit relu côté serveur.
**Critères d'acceptation** : 1004 (Cadre, CP 13,4, RTT 4) : « Forfait jours », 13,4, 4 ; un manager ou un collaborateur reçoit le refus habituel.

### RG-GTA-223 — « Règles »
**Statut** : Proposée
**Règle** : trois explications courtes (RTT au-delà de 35 h, congé N+1, forfait jours) reprenant RG-GTA-204, 190 et 205, et les accès à l'historique, aux régularisations et à la délégation. RH_ADMIN en vue RH.

### RG-GTA-224 — Historique épuré
**Statut** : Proposée
**Règle** : dans la vue RH, la liste « Demandes d'absence » n'affiche plus la barre « Colonnes / Filtres » ; l'export reste derrière un bouton discret et exporte les colonnes par défaut. Aucune règle d'export ni de droit modifiée (RG-EXP-01, 03, 04).



## Seizième vague (retours de Marie-Lou du 29/12/2026, points 7 à 16)

### RG-GTA-225 — Un seul manager : celui de la fiche (demandes, feuilles, signalements)
**Statut** : Proposée
**Validation** : non validée (D-713, à confirmer par Marie-Lou / Éloïse)
**Source** : e-mail de Marie-Lou du 29/12/2026 (point 10) ; remplace pour les absences la remontée de RG-GTA-72 (point 2) et QA-16 A.
**Règle** : une demande d'absence, une feuille de temps ou un signalement part chez le manager de la fiche s'il est actif et MANAGER ou RH_ADMIN le jour J ; sinon (inactif, absent, simple COLLABORATEUR, pas de manager) chez le RH désigné du service (RG-GTA-73, repli QA-12). Plus de remontée au manager du manager. Le tableau de bord manager et les évaluateurs des entretiens gardent leur calcul (RG-GTA-72, 116).
**Critères d'acceptation** : **Étant donné** 1001 dont le manager 1006 est inactif, **quand** il envoie un CP, **alors** la demande est chez 1091 (RH désigné) et non chez 1094. **Étant donné** 1004 dont le manager 1002 est actif, **alors** chez 1002 ; si 1002 devient inactif le 04/01/2027, **alors** chez 1091. Un signalement ou une feuille de 1001 arrive chez 1091.
**Simplification assumée** : aucune.

### RG-GTA-226 — Compteur de congé annuel N+1 réglé par le RH
**Statut** : Proposée
**Source** : e-mail du 29/12/2026 (point 12) ; RG-GTA-190.
**Règle** : le RH (vue RH) règle le compteur `solde_cp_n1` (−60 à 60 jours, négatif = jours déjà pris par anticipation) avec un motif obligatoire (255 car.) depuis le bloc « Temps de travail » de la fiche ; une fonction SQL met à jour le compteur et trace le réglage (`regularisations_rh`, code CP_N1_REGLAGE, valeur avant dans le motif). Jamais pour soi-même ni pour une personne inactive. Le collaborateur voit « Solde N+1 » dans le détail de son solde. Aucun autre solde n'est touché.
**Critères d'acceptation** : **Étant donné** le RH 1014, **quand** il règle 1001 à −3,5 avec le motif « Régularisation », **alors** le compteur vaut −3,5 et une trace existe ; un manager ou 1014 sur sa propre fiche sont refusés côté serveur.
**Simplification assumée** : aucun calcul d'acquisition légale.

### RG-GTA-227 — Justificatifs d'arrêt dans la file « À valider »
**Statut** : Proposée
**Source** : e-mail du 29/12/2026 (point 13) ; RG-GTA-224.
**Règle** : pour le RH, les « Justificatifs d'arrêt à vérifier » sont des lignes de la file unique « À valider » (pastille comprise), plus une section séparée. Régularisations et Délégation restent dans l'onglet « Règles ».
**Critères d'acceptation** : un arrêt à vérifier ajoute 1 à la pastille et s'affiche avec « Vérifier » ou « Suivre ».

### RG-GTA-228 — Fil de mes demandes : « Demande envoyée le… »
**Statut** : Proposée
**Source** : e-mail du 29/12/2026 (point 15) ; RG-GTA-218.
**Règle** : une demande en attente apparaît au fil avec « Demande envoyée le JJ/MM/AAAA » ; le message vide devient « Aucune demande pour le moment. ».
**Critères d'acceptation** : 1001 a une demande envoyée le 28/12/2026 sans décision : le fil affiche « Demande envoyée le 28/12/2026 ».

### RG-GTA-229 — Raccourcis d'accueil du collaborateur
**Statut** : Proposée
**Source** : e-mail du 29/12/2026 (point 7).
**Règle** : l'accueil collaborateur propose, à côté de la demande d'absence, « Ma feuille de temps » et « Signaler (charge, repos) » ; les deux pages sont aussi trouvables par la recherche.

### RG-GTA-230 — Type d'absence dans l'historique RH (écran seulement)
**Statut** : Proposée
**Source** : e-mail du 29/12/2026 (point 13) ; CDC §5.4 ne l'interdit pas ; RG-EXP / M-EXP-17 maintenus.
**Règle** : la liste « Historique » du RH affiche une colonne « Absence » (type) à l'écran ; le type n'est jamais exporté.

### RG-GTA-231 — Blocage de connexion assoupli
**Statut** : Proposée
**Source** : e-mail du 29/12/2026 (point 9) ; SEC-05, D-464.
**Règle** : la limite par adresse passe de 30 à 100 tentatives par 10 minutes (essais de plusieurs comptes depuis un même réseau) ; la limite par e-mail reste à 10 : le blocage est assoupli, pas supprimé.


## Dix-septième vague (retours de Marie-Lou après test, 29/12/2026 au soir)

### RG-GTA-232 — Vue RH « Temps et absences » très épurée
**Statut** : Proposée
**Source** : retours du 29/12 au soir, points 1 à 6 ; RG-GTA-221 à 224.
**Règle** : bandeau lavande « Temps et absences » avec une ligne de contexte, sans pastille de comptage (le nombre reste sur l'onglet « À valider »). Une demande = une ligne (avatar rond, nom en gras, détail « • Absence · Congés payés · 5 → 9 janvier · 4 j · solde après 6,3 j » avec un petit point de couleur), sans bordure, ombre ni pastille ; un filet clair entre les lignes ; bouton principal indigo et lien gris à droite sur ordinateur, sous le texte sur téléphone. « L'équipe » : avatar, nom, régime et soldes en texte gris. L'onglet « Règles » devient « Gestion » : Régularisations, Délégations, Compteurs et règles. La phrase « Le type d'absence n'apparaît jamais ici » est retirée (le type est visible à l'écran, jamais exporté, RG-GTA-230).
**Critères d'acceptation** : le RH voit « Absence · Congés payés · 5 → 9 janvier · 4 j » ; l'onglet s'appelle « Gestion ».

### RG-GTA-233 — « Aller à une date » : Entrée, erreur qui disparaît, sélecteur français
**Statut** : Proposée
**Règle** : la date tapée est appliquée dès qu'elle est complète et valide, ou à Entrée ; « Date invalide » disparaît dès que la date est bonne ; le sélecteur (mois, jours, semaine du lundi) est toujours en français, quel que soit le navigateur.

### RG-GTA-234 — Solde disponible à l'envoi d'une absence
**Statut** : Proposée
**Règle** : sur « Faire une demande », les compteurs CP et RTT affichent le solde DISPONIBLE (solde du fichier moins les jours réservés par les demandes en attente) avec « CP : 2 j réservés sur 10 j. Débités à la validation. ». Le solde du fichier n'est débité qu'à la validation (RG-GTA-75). « Solde au » : si aucune demande en attente n'est antérieure à la date, la page dit que le solde reste celui du fichier.
**Critères d'acceptation** : 1001 a 10 CP et une demande en attente de 2 j : l'écran affiche 8 j et « 2 j réservés sur 10 j ».

### RG-GTA-235 — Feuille de temps : total prévu dès l'ouverture
**Statut** : Proposée
**Règle** : le total prévu de la semaine est affiché dès l'ouverture (tous les jours travaillés) ; le réalisé suit la saisie.

### RG-GTA-236 — Repos du forfait expliqués
**Statut** : Proposée
**Règle** : le repos du forfait est calculé par personne (jours de l'année − week-ends − 25 CP − fériés ouvrés − jours du forfait) ; l'écran « L'équipe » affiche le calcul terme par terme. Tous les cadres à 218 j affichent donc le même chiffre (9 j en 2026) ; un forfait différent donne un autre chiffre.

### RG-GTA-237 — Manager inactif signalé
**Statut** : Proposée
**Règle** : au RH, une demande, une feuille ou un signalement dont le manager de la fiche est inactif porte la mention « manager inactif » ; au collaborateur, le destinataire est indiqué (« chez Adrien FRANCOIS », « adressée au service RH, ton manager n'est plus actif »). Le compteur N+1 porte la mention « compteur réglé par le RH, sans acquisition légale » (RG-GTA-226).

### RG-GTA-238 — Données de démonstration rejouables
**Statut** : Proposée
**Règle** : un réimport du CSV remet les valeurs du fichier. Les ajustements de démonstration (manager, soldes de Sophie MEYER, régimes, accords fictifs « démo » et un cadre non coché pour montrer l'alerte) sont dans `supabase/demo/ajustements-demo.sql`, à rejouer après un réimport. Le CSV de référence n'est pas modifié (jeu de test de l'import, 48 tests en dépendent).

### RG-GTA-239 — Bouton flottant de Jules sur téléphone
**Statut** : Proposée
**Règle** : sur téléphone, aucun lien ou bouton d'une ligne de « À valider » n'est placé sous le bouton flottant de Jules (marge à droite des actions et en bas de liste) : « Ouvrir la fiche » reste cliquable.


## Dix-huitième vague (retours de Marie-Lou, 30/12/2026)

### RG-GTA-240 — À valider : arrêt, journal et décision lisibles
**Statut** : Proposée
**Règle** : (1) une ligne d'arrêt de la file RH a un bouton indigo (« Suivre » ou « Vérifier ») ; (2) « justificatif manquant » remplace « Aucun justificatif déposé » ; (3) « Historique des demandes » est placé au-dessus de la liste ; (4) le fil d'une demande ajoute « Refusée par … » (avec le motif) ou « Validée par … » à la date de la décision ; (5) le bloc « Commentaire » vide n'est plus affiché.

### RG-GTA-241 — Après l'envoi : réservé et disponible
**Statut** : Proposée
**Règle** : après l'envoi d'un CP ou RTT, le message dit « 1 jour réservé, débité à la validation » (« 2 jours réservés, débités… ») et le disponible restant. Les compteurs de « Mes soldes » affichent le DISPONIBLE (solde du fichier moins les jours en attente) avec « CP : 1 j réservé sur 8 j ». Critère : 8 CP, 1 j en attente → 7 j affichés.

### RG-GTA-242 — Du … au …, matin / après-midi, récapitulatif avant envoi
**Statut** : Proposée
**Règle** : le panneau de demande propose « Du … au … » ; matin, après-midi ou journée entière pour tout type, CP et RTT compris ; avant l'envoi : nombre de jours et solde après la demande.

### RG-GTA-243 — Heures en 24 h
**Statut** : Proposée
**Règle** : les champs d'heure de la feuille de temps et du régime horaire s'écrivent HH:MM en 24 h, quelle que soit la langue du navigateur (« 9 » → 09:00, « 930 » → 09:30 ; « 24:00 » refusé).

### RG-GTA-244 — Absence validée sur une feuille déjà envoyée
**Statut** : Proposée
**Règle** : quand une absence (hors télétravail) est validée sur un jour déjà déclaré d'une feuille envoyée ou validée, la feuille repasse « à corriger » avec le motif « Une absence validée (du … au …) change ta feuille : vérifie-la et renvoie-la » ; la personne voit un bandeau sur « Mes absences » et sur la feuille. Les validations faites hors du circuit de décision (régularisation RH) ne déclenchent pas encore ce renvoi (limite connue).

### RG-GTA-245 — Mobile : onglets et libellés
**Statut** : Proposée
**Règle** : sur téléphone, les onglets qui passent à la ligne ne se chevauchent pas et « validée » ne se coupe plus dans le calendrier.

### RG-GTA-246 — Message de validation sans deviner le genre
**Statut** : Proposée
**Règle** : « Sophie le verra dans ses rappels » (prénom), jamais « Il/Elle » : le fichier collaborateurs n'a pas de colonne genre et l'outil ne le déduit pas du prénom.

### RG-GTA-247 — Télétravail à part des absences
**Statut** : Proposée
**Règle** : dans le panneau de demande, le télétravail est sous « Temps de travail (pas une absence) », hors de la liste des motifs d'absence.

## Retours du 02/01/2027 (15 points)

### RG-GTA-248 — Un seul « j » et « réservé / débité »
**Statut** : Proposée
**Règle** : « CP : 1,0 j réservé sur 8,0 j. Débités à la validation. » (un seul « j »). Après l'envoi : « Ta demande … est En attente. 1 jour réservé, débité à la validation. Disponible après la demande : … » (plus de « Ton solde reste à … »).
**Critères d'acceptation** : Étant donné 1 jour de CP en attente sur 8 j, quand la collaboratrice ouvre « Mes soldes », alors elle lit « 1,0 j réservé sur 8,0 j. ».

### RG-GTA-249 — Accords marqués « Démo : »
**Statut** : Proposée
**Règle** : quand l'accord collectif ou la convention individuelle d'une fiche vient de la démonstration, la fiche affiche « Démo : … » sous la mention ; un cadre (1020) reste non coché.

### RG-GTA-250 — Un seul compteur « À traiter »
**Statut** : Proposée
**Règle** : le compteur du menu RH et celui de l'onglet « À traiter » (ex. « À valider ») sont le même nombre : demandes, arrêts, feuilles et signalements à traiter.

### RG-GTA-251 — Équipe du manager : un seul chiffre
**Statut** : Proposée
**Règle** : l'écran « Mon équipe » affiche un seul effectif (le badge) ; le bloc « Mon périmètre » ne répète pas un second nombre.

### RG-GTA-252 — Planning de toutes les équipes pour le RH
**Statut** : Proposée
**Règle** : en vue RH, « Planning » (menu et onglet « Temps et absences ») affiche les absences de toutes les personnes actives, en lecture seule. Le droit est relu sur le serveur (RH_ADMIN en vue RH) ; manager et collaborateur gardent leur périmètre.

### RG-GTA-253 — Recherche sur « L'équipe » du RH
**Statut** : Proposée
**Règle** : une barre « Chercher une personne » filtre la liste (nom, prénom, sans accent) ; la touche « / » y place le curseur.

### RG-GTA-254 — Temps relatif et fil unique
**Statut** : Proposée
**Règle** : chaque ligne du fil « À traiter » dit « il y a 2 h » (« à l'instant », « il y a 3 j », puis la date au-delà de 7 jours) ; le fil mélange absences, arrêts, feuilles et signalements, le plus récent d'abord. Les entretiens gardent leur écran (hors de ce fil).

### RG-GTA-255 — Sélection multiple, « Tout valider »
**Statut** : Proposée
**Règle** : cases à cocher + « Tout sélectionner » + « Tout valider (n) » pour absences, feuilles et signalements (RH et manager). Chaque décision est contrôlée côté serveur comme une décision seule ; les arrêts maladie ne se valident pas en lot (vérification individuelle).

### RG-GTA-256 — Annuler pendant 5 secondes
**Statut** : Proposée
**Règle** : après « Valider », un message « Validé pour X. Annuler » reste 5 s ; la décision n'est envoyée au serveur qu'à l'issue du délai ; « Annuler » remet la ligne ; quitter la page valide immédiatement.

### RG-GTA-257 — Squelette de chargement
**Statut** : Proposée
**Règle** : pendant le chargement de « Temps et absences », un squelette (rond + deux traits) s'affiche tout de suite, sans écran vide.

### RG-GTA-258 — Mobile : une rangée sur « Mes absences »
**Statut** : Proposée
**Règle** : à 640 px et moins, bouton principal + deux icônes sur une seule rangée, au-dessus des soldes.

### RG-GTA-259 — Mobile : menu « ⋯ » des tableaux
**Statut** : Proposée
**Règle** : à 480 px et moins, Colonnes / Filtres / Exporter se rangent derrière un bouton « ⋯ ».

### RG-GTA-260 — Notifications de feuille de temps
**Statut** : Proposée
**Règle** : la cloche de la collaboratrice annonce « Ta feuille de temps de la semaine du … a été validée » (7 jours) et « … est à renvoyer » (tant qu'elle est à corriger, y compris après une absence validée, RG-GTA-244).

### RG-GTA-261 — Réimport : manager jamais vidé
**Statut** : Proposée
**Règle** : une colonne `id_manager` vide dans un réimport ne retire pas le manager déjà enregistré.
**Critères d'acceptation** : Étant donné 1001 (manager 1002) et un fichier où 1001 a `id_manager` vide, quand on réimporte, alors 1001 garde 1002 et aucun changement de manager n'est annoncé.

### RG-GTA-262 — Aperçu avant l'import
**Statut** : Proposée
**Règle** : avant « Confirmer l'import », la fenêtre annonce : personnes créées, fiches mises à jour et sans changement, changements de manager (avant → après), lignes à décider et rejetées. Lecture seule : rien n'est écrit, le fichier n'est pas conservé.

### RG-GTA-263 — Télétravail hors du panneau d'absence
**Statut** : Proposée
**Remplace** : RG-GTA-247 (le télétravail n'est plus présenté dans le panneau d'absence).
**Règle** : le panneau de demande ne propose plus le télétravail parmi les motifs ; un lien « Demander du télétravail (ce n'est pas une absence) » ouvre le même panneau en mode télétravail (même circuit, RG-GTA-176 inchangée).

## Retours du 02/01/2027, second passage (17 h 58)

### RG-GTA-264 — Formulaire de demande : réservé plutôt que « ton solde ne bouge pas »
**Statut** : Proposée
**Règle** : dans la bulle de Jules du formulaire de demande, la phrase « Ton solde ne bouge pas tant que … n'a pas validé » est remplacée par « 1 jour réservé, débité à la validation. » (le solde après la demande reste affiché). Le télétravail n'est plus une puce du choix de motif : un bouton « Demander du télétravail (ce n'est pas une absence) » le sélectionne. Une absence validée renvoie « à corriger » toute feuille envoyée ou validée dont la semaine contient un jour ouvré de l'absence, que ce jour ait été déclaré ou non (migration 20270102000100). L'effectif de l'équipe du manager n'apparaît qu'une fois (le compte « N lignes » du tableau ne s'affiche que si un filtre réduit la liste). Squelette de chargement immédiat sur toutes les rubriques. Trois cadres de la démonstration (1014, 1015, 1020) ont des accords non cochés pour montrer l'alerte.

### RG-GTA-265 — Les entretiens à conduire dans le fil « À traiter »
**Statut** : Proposée
**Règle** : pour un manager, le fil « À traiter » ajoute une ligne « Entretiens : N entretiens à conduire, dont M en retard » (nombres seulement) avec le lien « Voir les entretiens » ; elle n'entre pas dans le compteur du menu (l'écran entretiens a le sien).

### RG-GTA-262 (précisée) — L'aperçu d'import s'affiche dès le choix du fichier
**Règle** : l'aperçu (créations, mises à jour, changements de manager) apparaît sous « Fichier prêt » dès que le fichier est choisi, et reste rappelé dans la fenêtre de confirmation.
