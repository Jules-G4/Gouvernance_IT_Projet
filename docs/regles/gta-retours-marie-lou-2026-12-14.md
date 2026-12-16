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
