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
