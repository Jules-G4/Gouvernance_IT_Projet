# Règles de gestion — Accueil du collaborateur (socle GTA, version essentielle)

> **Auteur** : agent rh-metier (Équipe 4) — **19/11/2026**. Étape 1 du circuit (CLAUDE.md §7) ; ensuite droits (rgpd-securite), maquette (ux-ui), validation de l'équipe.
> **Périmètre** : uniquement ce qui est **déjà validé** par D-051 : maquette A-01 (`docs/maquettes/absences.md` §3), fil de rappels A-06 §7.1, QD-09 (décision visible 7 jours sans rien mémoriser), QM-02, QR-21, QD-11. Rien d'autre. Les entretiens (module C) et tout ajout sont rangés en fin de document, sous « Plus tard ».
> **Sources** : CDC §5.1, §5.3, §11 ; RG-GTA-27, 43, 50, 61, 64, 72, 75, 79, 83, 95 à 99 ; D-032, D-042, D-051, D-059.
> **Données** : `docs/donnees/collaborateurs.csv` : 1004 (CP 13,4 j ; RTT 2,0 j ; valideur 1002 Adrien FRANCOIS), 1009 (CP 1,7 j), 1002 (CP 8,4 j ; RTT 0,7 j ; valideur 1094 Francois PERRIN), 1091 (CP 0,7 j ; RTT 5,2 j), 1062 (freelance), copie où 1081 (stagiaire, manager 1076 Pierre LECOMTE) a `date_fin_contrat` = 2027-03-28.
> **Numérotation** : RG-GTA-130 et suivantes. Toutes les règles sont « Proposée » (validation de l'équipe à venir) ; leur contenu est **déjà validé** par D-051.

## À retenir

1. L'accueil = **bandeau** (solde CP / RTT, « Poser un congé », « Voir mes absences ») + carte **« À faire maintenant »** (5 lignes au plus par groupe depuis D-102, qui **reprend** l'ancien fil « Jules te rappelle », décision D-091) + état vide **« Tout est à jour. »** (un seul, dans la carte).
2. Le fil contient **seulement** : (a) mes demandes d'absence **en attente**, avec le **nom du manager** (ou « le service RH ») ; (b) la **décision reçue** (validée, refusée, annulée par le RH), visible **7 jours**, sans rien mémoriser.
3. Jamais le type d'absence, jamais « Maladie ». Rien sur l'équipe. Pas de stories, pas de recherche.
4. Manager ou RH_ADMIN en « Vue collaborateur » : le même accueil, **que ses propres données**.

## Sommaire

| N° | Objet |
|---|---|
| RG-GTA-130 | Contenu de l'accueil et exclusions |
| RG-GTA-131 | Données : les siennes seulement, calculées par le serveur |
| RG-GTA-132 | Bandeau : solde CP et RTT, freelance et stagiaire |
| RG-GTA-133 | Rappel d'une demande en attente |
| RG-GTA-134 | Rappel de décision visible 7 jours |
| RG-GTA-135 | Le type d'absence et la Maladie : jamais mis en avant |
| RG-GTA-136 | Pas d'équipe pour un COLLABORATEUR |
| RG-GTA-137 | Accueil sans contenu : « Tout est à jour. » |
| RG-GTA-138 | « Vue collaborateur » d'un MANAGER ou d'un RH_ADMIN |
| RG-GTA-139 | Date de référence et aucun état mémorisé |
| RG-GTA-140 | Démonstration |
| RG-GTA-141 | Bloc « Mes tâches » (ex-carte « À faire maintenant ») : lignes, ordre figé, plafond de 5 par groupe, fusion du fil (D-091, D-102) |

---

### RG-GTA-130 — Contenu de l'accueil et exclusions
**Statut** : Proposée
**Validation** : non validée (contenu validé : A-01, D-051)
**Source** : maquette A-01, A-06 ; CDC §5.1, §11.
**Règle** :
1. L'accueil contient : le **bandeau** (RG-GTA-132) avec les boutons **« Poser un congé »** et **« Voir mes absences »** (toujours présents) ; la carte **« À faire maintenant »** (RG-GTA-141), dont les lignes de rappel sont celles de RG-GTA-133 et 134 (il n'existe plus de fil « Jules te rappelle » séparé, D-091) ; l'état vide (RG-GTA-137).
2. Exclus : toute donnée sur d'autres personnes (RG-GTA-136), « Demandes à valider », historique complet (c'est « Mes absences »), blocs des modules B et C, stories, agenda.
3. La phrase provisoire « Les autres blocs de l'accueil (absences, tableau de bord, rappels) arriveront avec leurs propres spécifications. » **disparaît**.
4. Les alertes visibles dès la connexion (CDC §11) sont les **lignes de la carte « À faire maintenant »**, sans clic, calculés par le serveur.
**Rôles concernés** : COLLABORATEUR ; MANAGER et RH_ADMIN en « Vue collaborateur ».
**Cas limites** : téléphone : même contenu, de haut en bas.
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP « En attente » du 21/12/2026 au 23/12/2026, **quand** il se connecte le 15/12/2026, **alors** il lit le bandeau « 13,4 j de CP et 2,0 j de RTT », les boutons « Poser un congé » et « Voir mes absences » et un rappel de la demande ; **et** la phrase « arriveront avec leurs propres spécifications » n'apparaît nulle part.
**Simplification assumée** : accueil limité aux absences (S-ACC-01).

### RG-GTA-131 — Données : les siennes seulement, calculées par le serveur
**Statut** : Proposée
**Validation** : non validée (CDC §5.1, QR-23)
**Source** : CDC §5.1 ; RG-GTA-65 point 5, 98 ; D-051 (QR-23).
**Règle** : tout est calculé **par le serveur** pour la personne **de la session** ; aucun identifiant de collaborateur n'est accepté en paramètre. Seule donnée d'autrui : le **nom du manager** qui doit répondre ou qui a décidé. Un appel direct avec un autre identifiant (ex. 1005) est ignoré ou refusé (« Oups, cette page n'est pas pour toi. »), jamais servi. Non connecté ou inactif : rien n'est envoyé.
**Rôles concernés** : tous.
**Cas limites** : rechargement après un changement de statut : valeurs refaites par le serveur.
**Critères d'acceptation** :
- **Étant donné** 1004 connecté, **quand** un appel direct contient l'identifiant 1005, **alors** la réponse est l'accueil de 1004 (13,4 j de CP) ou un refus, sans aucune donnée de 1005.
**Simplification assumée** : aucune.

### RG-GTA-132 — Bandeau : solde CP et RTT, freelance et stagiaire
**Statut** : Proposée
**Validation** : non validée (A-01)
**Source** : A-01 ; CDC §5.1 ; RG-GTA-50, 27, 43 ; D-017, D-019, D-021.
**Règle** :
1. Le bandeau affiche le **solde actuel en base**, à une décimale : « Ton solde : 13,4 j de CP et 2,0 j de RTT. » Une demande « En attente » **ne le fait pas bouger** (il change à la validation, RG-GTA-75, ou au recrédit, RG-GTA-79).
2. Solde négatif : affiché avec « − » et en rouge (« −2,0 j »), sans alerte en plus. Solde nul : « 0,0 j ».
3. **Freelance et stagiaire** : aucun chiffre de CP ni de RTT (jamais « 0,0 j », jamais la valeur du fichier). La bulle dit : « Tes congés se gèrent hors solde : pose une absence « Autre » quand tu n'es pas disponible. » **« Non applicable » n'apparaît pas dans la bulle** (A-01) ; il se lit sur les cartes de solde de « Mes absences ».
4. Le solde n'apparaît jamais dans le titre de l'onglet ni dans une notification.
**Rôles concernés** : tous (pour soi).
**Cas limites** : 1081 (stagiaire, copie) a 3,1 j de CP dans le CSV : jamais affiché. Alternant 1018 (RTT 0,0 j) : salarié, « 0,0 j » affiché.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il se connecte le 15/12/2026, **alors** il lit « 13,4 j de CP et 2,0 j de RTT » et le titre de l'onglet est « Accueil — jules. ».
- **Étant donné** 1004 avec un CP « En attente » du 21/12/2026 au 23/12/2026, **quand** il ouvre l'accueil, **alors** le solde CP reste 13,4 j ; **quand** 1002 valide, **alors** il affiche 10,4 j.
- **Étant donné** 1062 (freelance, 7,2 j de CP dans le fichier), **quand** il se connecte, **alors** il lit « Tes congés se gèrent hors solde… » et « 7,2 » n'apparaît nulle part (écran et réponse du serveur).
- **Étant donné** la copie où 1081 est stagiaire, **quand** elle se connecte, **alors** « 3,1 » n'apparaît nulle part.
- **Étant donné** une copie où le `solde_cp` de 1010 vaut `-2.0`, **quand** 1010 se connecte, **alors** il lit « −2,0 j » en rouge.
**Simplification assumée** : soldes figés hors absences (S-ABS-02).

### RG-GTA-133 — Rappel d'une demande en attente
**Statut** : Proposée
**Validation** : non validée (A-06 §7.1, QM-02)
**Source** : A-01, A-06 ; RG-GTA-61, 71, 72, 73 ; D-032 ; D-051 (QM-02).
**Règle** :
1. Pour chaque demande **« En attente »** de la personne : « Ta demande du 21/12 au 23/12 attend la réponse d'Adrien FRANCOIS. » avec « Voir ma demande ». Demi-journée : « à partir de l'après-midi » / « jusqu'à midi ».
2. **Qui répond** (RG-GTA-72) : un **manager** (direct actif, ou premier actif au-dessus) : son **prénom NOM** ; le **RH désigné**, son délégataire ou le repli RH : « le service RH », sans nom (QM-02) ; une demande **Maladie** : toujours « le service RH ».
3. Le nom d'un manager **inactif** n'est jamais affiché (D-032) : on nomme le valideur réel. Si le valideur change (RG-GTA-81), le rappel suit à l'affichage suivant.
4. Aucun bouton « Valider » ni « Refuser » ici ; aucun type (RG-GTA-135).
**Rôles concernés** : tous (pour soi).
**Cas limites** : début dépassé et toujours « En attente » : le rappel reste (RG-GTA-67). Freelance : jamais de demande en attente (RG-GTA-64).
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP « En attente » du 21/12/2026 au 23/12/2026, **quand** il ouvre l'accueil le 15/12/2026, **alors** il lit « Ta demande du 21/12 au 23/12 attend la réponse d'Adrien FRANCOIS. » sans « CP ».
- **Étant donné** 1004 qui déclare le 09/12/2026 une Maladie du lundi 07/12/2026 au mardi 08/12/2026, **quand** il ouvre l'accueil, **alors** il lit « Ta demande du 07/12 au 08/12 attend la réponse du service RH. » sans « Maladie », « Isabelle » ni « LEFEVRE ».
- **Étant donné** 1001 (manager direct 1006 inactif) avec un CP « En attente », **quand** elle ouvre l'accueil, **alors** elle lit « …attend la réponse de Francois PERRIN. » et « Camille MEYER » n'apparaît pas.
- **Étant donné** 1094 (RH désigné 1014) avec un CP « En attente », **quand** il ouvre l'accueil, **alors** il lit « …attend la réponse du service RH. » sans « Maxime VINCENT ».
**Simplification assumée** : pas de relance ni d'ancienneté (S-TB-02).

### RG-GTA-134 — Rappel de décision visible 7 jours
**Statut** : Proposée
**Validation** : non validée (QD-09, A-06 §7.1)
**Source** : D-051 (QD-09) ; D-042 (QJ-10) ; RG-GTA-75, 77, 78, 83.
**Règle** :
1. Une décision reçue **il y a 7 jours au plus** fait l'objet d'un rappel : **validée** « Bonne nouvelle : Adrien FRANCOIS a validé ta demande du 21/12 au 23/12. » (Maladie : « Le service RH a pris en compte ta demande du … ») ; **refusée** « Adrien FRANCOIS a répondu à ta demande du 04/01 au 05/01 : elle est refusée. Je t'explique dans le détail. » avec « Voir le motif » (**motif non écrit** dans le rappel) ; **annulée par un RH_ADMIN** « Le service RH a annulé ton absence du 21/12 au 23/12. Ton solde est à jour. » (sans motif ; la mention du solde seulement s'il a été recrédité).
2. Visible si **(date du jour − date de la décision) ≤ 7**, date du journal (RG-GTA-83), à Paris. **Rien n'est mémorisé** (ni « vu », ni « fermé »).
3. Affiché seulement si la demande **a encore** le statut décidé (une absence validée annulée ensuite par la personne n'est plus rappelée).
4. Ne sont pas des décisions reçues : l'envoi, l'annulation par soi-même, l'indisponibilité d'un freelance (validée par le système, RG-GTA-64), l'annulation du système. Plusieurs décisions : la plus récente d'abord.
**Rôles concernés** : tous (pour soi).
**Cas limites** : décision le 15/12/2026 : visible du 15 au 22/12/2026 inclus, invisible le 23/12/2026. Décision d'un délégataire : présentée comme celle du service RH, sans nom.
**Critères d'acceptation** :
- **Étant donné** un CP de 1004 (21/12/2026 au 23/12/2026) validé par 1002 le 15/12/2026, **quand** 1004 ouvre l'accueil le 22/12/2026, **alors** il lit « Bonne nouvelle : Adrien FRANCOIS a validé ta demande du 21/12 au 23/12. » ; **le 23/12/2026**, le rappel a disparu et la demande reste dans « Mes absences ».
- **Étant donné** le CP de 1009 du 04/01/2027 au 05/01/2027 refusé par 1002 le 15/12/2026 (motif « Solde insuffisant »), **quand** 1009 se connecte le 15/12/2026, **alors** elle lit « …elle est refusée… » avec « Voir le motif » et « Solde insuffisant » n'apparaît pas sur l'accueil.
- **Étant donné** une Maladie de 1004 du 07/12/2026 au 08/12/2026 prise en compte par 1091 le 09/12/2026, **quand** 1004 ouvre l'accueil le 15/12/2026, **alors** il lit « Le service RH a pris en compte ta demande du 07/12 au 08/12. » sans « Maladie » ni nom de RH ; **le 17/12/2026**, le rappel a disparu.
- **Étant donné** un CP validé de 1004 (21/12/2026 au 23/12/2026) annulé par 1091 le 22/12/2026, **quand** 1004 ouvre l'accueil, **alors** il lit « Le service RH a annulé ton absence du 21/12 au 23/12. Ton solde est à jour. » sans le motif saisi par 1091.
- **Étant donné** la validation du 15/12/2026, **quand** 1004 annule lui-même l'absence le 18/12/2026, **alors** le rappel « a validé » n'apparaît plus.
**Simplification assumée** : fenêtre fixe de 7 jours, aucun historique sur l'accueil (S-ACC-02).

### RG-GTA-135 — Le type d'absence et la Maladie : jamais mis en avant
**Statut** : Proposée
**Validation** : non validée (RJ-06, QD-11, QA-05 / Q-06)
**Source** : D-051 ; maquette §1 (« Jules ne dit jamais le motif », « Pas de Jules près de la santé ») ; RGPD art. 9 ; RG-GTA-61, 85.
**Règle** : l'accueil **n'affiche jamais le type** d'une absence (ni dans un rappel, une alerte, la bulle, une notification, le titre d'onglet) ; il dit « ta demande », « ton absence ». Le serveur **n'envoie pas** le type à l'accueil. Aucune couleur, icône ou formulation propre à la Maladie ; **aucun Jules** sur un message qui la concerne. Le type reste lisible par son propriétaire dans « Mes absences ».
**Rôles concernés** : tous (pour soi).
**Cas limites** : le message « Pense à envoyer ton arrêt de travail au service RH sous 48 heures » (RG-GTA-62) reste dans le formulaire.
**Critères d'acceptation** :
- **Étant donné** 1004 avec une Maladie « En attente » du 07/12/2026 au 08/12/2026 et un CP validé du 21/12/2026 au 23/12/2026, **quand** il ouvre l'accueil, **alors** ni « Maladie », ni « arrêt », ni « CP », ni « RTT » n'apparaît dans les rappels **et** la réponse du serveur ne contient aucun champ « type » ; **quand** il ouvre « Mes absences », **alors** il lit les types.
**Simplification assumée** : le type n'est pas sur l'accueil (S-ACC-03).

### RG-GTA-136 — Pas d'équipe pour un COLLABORATEUR
**Statut** : Proposée
**Validation** : non validée (QR-21, A-01)
**Source** : CDC §5.1 ; D-051 (QR-21) ; D-044 ; RG-GTA-85, 96.
**Règle** : ni « qui est absent » chez les collègues, ni nom ou nombre de collègues, ni agenda d'équipe, ni recherche de collaborateur, ni stories. Le serveur refuse ces services à un COLLABORATEUR (« Oups, cette page n'est pas pour toi. »).
**Rôles concernés** : COLLABORATEUR ; MANAGER et RH_ADMIN en « Vue collaborateur ».
**Cas limites** : collègue de même manager absent le 16/12/2026 : non visible.
**Critères d'acceptation** :
- **Étant donné** 1010 (même manager que 1004) avec une RTT validée le 18/12/2026, **quand** 1004 ouvre l'accueil le 15/12/2026, **alors** aucun nom ni absence de collègue n'apparaît.
- **Étant donné** 1004, **quand** il appelle directement « qui est absent cette semaine », **alors** il reçoit « Oups, cette page n'est pas pour toi. » sans donnée.
**Simplification assumée** : pas de calendrier d'équipe pour les collaborateurs (S-ACC-04).

### RG-GTA-137 — Accueil sans contenu : « Tout est à jour. »
**Statut** : Proposée
**Validation** : non validée (A-01)
**Source** : A-01 (« aucun autre rappel : Tout est à jour. »), §6.4.
**Règle** :
1. Sans aucune ligne, la carte « À faire maintenant » reste affichée avec **« Tout est à jour. »** sous le bandeau (le bandeau et les deux boutons restent). C'est le **seul** « Tout est à jour. » de l'accueil (D-091) ; en v2 (D-102) le texte complet est « Tout est à jour. Rien ne t'attend aujourd'hui. ». **Plafond : 5 lignes par groupe « À faire » et « En cours » (RG-GTA-141), au lieu de 3 lignes au total.**
2. Si une source échoue et qu'aucune autre ligne n'est à afficher, on n'écrit **jamais** « Tout est à jour. » : on écrit « Ce bloc n'a pas pu être chargé. Recharge la page. » ; si d'autres lignes sont disponibles, elles s'affichent.
3. **Chargement** : squelette ; après 10 s : « C'est plus long que prévu. Ça continue, tu peux rester sur la page. » **Erreur** : « Ce bloc n'a pas pu être chargé. Recharge la page. » avec « Réessayer » ; le reste reste utilisable, aucune valeur inventée (pas de « 0,0 j » à la place d'un solde non chargé).
**Rôles concernés** : tous (pour soi).
**Cas limites** : personne sans aucune absence : cas vide complet.
**Critères d'acceptation** :
- **Étant donné** 1004 sans demande, **quand** il se connecte le 15/12/2026, **alors** il lit « Tout est à jour. », le solde « 13,4 j de CP et 2,0 j de RTT » et les deux boutons.
- **Étant donné** 1004 avec seulement un CP validé du 21/12/2026 au 23/12/2026 (décision vieille de plus de 7 jours), **quand** il se connecte, **alors** il lit « Tout est à jour. »
- **Étant donné** 1004 avec une demande « En attente » et la source des entretiens en panne, **quand** il se connecte le 15/12/2026, **alors** la ligne de la demande s'affiche et « Tout est à jour. » n'apparaît pas.
- **Étant donné** 1004 sans demande et la source des rappels en panne, **quand** il se connecte, **alors** il lit « Ce bloc n'a pas pu être chargé. Recharge la page. » avec « Réessayer », jamais « Tout est à jour. », et son solde reste lisible.
**Simplification assumée** : aucune.

### RG-GTA-138 — « Vue collaborateur » d'un MANAGER ou d'un RH_ADMIN
**Statut** : Proposée
**Validation** : non validée (RG-GTA-95 à 98 validées, D-059, D-070)
**Source** : RG-GTA-95, 96 (point 1), 97, 98 ; RG-GTA-114 (point 4) ; D-031.
**Règle** :
1. En « Vue collaborateur », l'accueil est **identique** à celui d'un COLLABORATEUR (RG-GTA-130 à 137), avec **uniquement ses propres données**.
2. Rien de son équipe ni de sa fonction : ni « Demandes à valider » ni compteur, ni « Qui est absent cette semaine ? », jours d'absence, solde moyen, effectif, recherche, ni prise en compte de Maladie de la vue RH.
3. Ses propres demandes vont à **son** valideur (RG-GTA-72) et s'affichent comme les autres (RG-GTA-133) ; il ne les traite jamais lui-même (D-031).
4. Changer de vue ne modifie ni ne mémorise rien (RG-GTA-97). Le serveur refuse tout service d'équipe à cette vue, même pour un RH_ADMIN (RG-GTA-98).
**Rôles concernés** : MANAGER, RH_ADMIN.
**Cas limites** : 1094 : aucune des 27 personnes de « Mes équipes » n'est mentionnée. 1091 avec une Maladie de 1004 à prendre en compte : rien sur son accueil (c'est dans sa Vue RH). 1015 (RH_ADMIN, freelance) : accueil de freelance.
**Critères d'acceptation** :
- **Étant donné** un CP « En attente » de 1004, **quand** 1002 bascule en « Vue collaborateur » le 15/12/2026, **alors** il lit « 8,4 j de CP et 0,7 j de RTT » et ni « Demandes à valider », ni « Christophe FONTAINE », ni compteur.
- **Étant donné** un CP « En attente » de 1002 envoyé le 14/12/2026, **quand** il est en « Vue collaborateur », **alors** il lit « …attend la réponse de Francois PERRIN. » ; **en « Vue manager »**, cette demande n'est ni dans le compteur ni dans « Demandes à valider » (RG-GTA-118 point 3).
- **Étant donné** 1091 en « Vue collaborateur », **alors** elle lit « 0,7 j de CP et 5,2 j de RTT » ; avec un CP « En attente » : « …attend la réponse du service RH. » (sans « Maxime VINCENT »).
- **Étant donné** 1002 en « Vue collaborateur », **quand** il appelle directement « qui est absent cette semaine », **alors** « Oups, cette page n'est pas pour toi. » sans donnée.
- **Étant donné** 1002 déconnecté puis reconnecté, **alors** il arrive en « Vue manager » (RG-GTA-97).
**Simplification assumée** : aucune mémorisation de la vue (D-042).

### RG-GTA-139 — Date de référence et aucun état mémorisé
**Statut** : Proposée
**Validation** : non validée (D-042 QJ-10, QD-09)
**Source** : RG-GTA-126, 84 ; D-042.
**Règle** : date de référence = jour courant **à Paris**, fixée à chaque affichage (elle sert aux 7 jours de RG-GTA-134). Chaque information se retrouve à l'identique dans « Mes absences » (dates, durée, statut) ; le solde est le même (RG-GTA-50). **Aucun état** par personne n'est enregistré (« lu », « fermé », « dernière vue ») ; un « Plus tard » ne vaut que pour la page ouverte. Pas de mise à jour en direct (S-TB-06).
**Rôles concernés** : tous.
**Cas limites** : décision à 23 h 30 le 15/12/2026 : date de décision = 15/12/2026.
**Critères d'acceptation** :
- **Étant donné** un refus de 1009 affiché le 15/12/2026, **quand** elle se déconnecte puis se reconnecte le 16/12/2026, **alors** le rappel est toujours là (rien n'est « marqué comme lu »).
- **Étant donné** le CP de 1004 validé le 15/12/2026, **quand** il consulte l'accueil puis « Mes absences », **alors** mêmes dates, même durée (3 jours ouvrés), solde 10,4 j.
**Simplification assumée** : aucune.

### RG-GTA-140 — Démonstration
**Statut** : Proposée
**Validation** : non validée (CDC §5.5, RG-GTA-87)
**Source** : CDC §5.5 (étapes 2 et 5) ; RG-GTA-87, 129.
**Règle** : le mardi 15/12/2026 : (1) 1004 se connecte : « 13,4 j de CP et 2,0 j de RTT », « Tout est à jour. » ; (2) il pose un CP du 21/12/2026 au 23/12/2026 : rappel « attend la réponse d'Adrien FRANCOIS », solde **13,4 j** ; (3) 1002 valide ; (4) 1004 rouvre l'accueil : « Bonne nouvelle : Adrien FRANCOIS a validé ta demande du 21/12 au 23/12. », solde **10,4 j** ; (5) 1004 tente la fiche de 1005 : « Oups, cette page n'est pas pour toi. » ; (6) 1002 bascule en « Vue collaborateur » : 8,4 j de CP, rien de son équipe. Répétitions sur 1009 et 1010 (QA-15).
**Rôles concernés** : COLLABORATEUR, MANAGER.
**Cas limites** : voir RG-GTA-87.
**Critères d'acceptation** :
- **Étant donné** le déroulé joué le 15/12/2026, **quand** l'étape 4 est faite, **alors** 1004 voit le message de validation avec « Adrien FRANCOIS » et un solde de 10,4 j.
**Simplification assumée** : aucune.

### RG-GTA-141 — Bloc « Mes tâches » (ex-carte « À faire maintenant ») : lignes, ordre figé, plafond de 5 par groupe, fusion du fil
**Statut** : Proposée
**Validation** : non validée (décision D-091 ; remplace le fil « Jules te rappelle » de RG-GTA-130)
**Source** : `docs/produit/a-faire-maintenant.md` §2 et §3 ; RG-GTA-133, 134, 137, 138 ; RG-ENT-15 ; RG-REC-26.
**Règle** :
1. Les rappels de l'accueil sont les **lignes d'une seule carte « À faire maintenant »**, placée sous le bonjour. **Accueil v2 (D-102) : deux groupes, « À faire » (les actions) et « En cours » (les informations), 5 lignes au plus par groupe**, puis « et n autres » ; chacune = une phrase + un seul bouton (« Y aller » : le bouton arrive avec le halo de Jules quand la page a un chemin accompagné). L'ordre figé ci-dessous s'applique dans chaque groupe. Aucune ligne nouvelle : mêmes sources et mêmes droits qu'avant. (Version D-091 : 3 lignes au plus.) Les textes de RG-GTA-133 et 134 sont **inchangés** (même phrase, même lien).
2. **Ordre figé, vue collaborateur** (puis, à rang égal, la plus récente d'abord) : (1) « Ton entretien est prêt à lire. » ; (2) décision **refusée** (RG-GTA-134) ; (3) « Tu as 2 objectifs en retard. » (« 1 objectif ») ; (4) demande **en attente** (RG-GTA-133) ; (5) décision **validée** ou **annulée** reçue (RG-GTA-134). Les lignes 4 et 5 (informations) n'apparaissent que s'il reste de la place après les actions.
3. **MANAGER** (vue manager) : (1) demandes à valider (texte RG-GTA-118 point 1) ; (2) « Tu as 3 entretiens à traiter, dont 1 en retard. » ; (3) « 2 candidatures attendent dans « Nouveau ». » (offres rattachées seulement). **RH_ADMIN** (vue RH) : l'ordre du document source, sans les lignes du manager. La **vue active** détermine l'ensemble : jamais de ligne manager ou RH en vue collaborateur, et inversement.
4. Nombres seulement pour le manager et le RH (aucun nom, aucun solde, aucun type d'absence). Aucun type ni « Maladie » dans une ligne (RG-GTA-135).
5. Aucune ligne : la carte affiche « Tout est à jour. » (RG-GTA-137). Panne d'une source : RG-GTA-137 point 2.
6. **Carte « Entretiens de recrutement des 7 prochains jours »** (RG-REC-26) : carte **séparée**, **masquée** quand elle est vide. « Tout est à jour. » **n'apparaît jamais à côté d'elle** : s'il est affiché, c'est qu'il n'y a ni ligne ni entretien de recrutement.
7. Aucun état mémorisé (RG-GTA-139) : recalcul à chaque affichage.
**Rôles concernés** : COLLABORATEUR ; MANAGER ; RH_ADMIN (selon la vue active).
**Cas limites** : 4 sources pleines : seules les 3 premières lignes sont montrées ; une ligne d'information ne cache jamais une action ; 1062 (freelance) : le plus souvent « Tout est à jour. ».
**Critères d'acceptation** :
- **Étant donné** 1004 (collaborateur) avec un entretien soumis, un refus reçu le 14/12/2026, 2 objectifs en retard et un CP « En attente », **quand** il se connecte le 15/12/2026, **alors** la carte montre 3 lignes dans l'ordre « Ton entretien est prêt à lire. », « …elle est refusée… », « Tu as 2 objectifs en retard. » ; la ligne « attend la réponse » n'est pas montrée.
- **Étant donné** 1004 avec seulement un CP « En attente » du 21/12/2026 au 23/12/2026, **quand** il se connecte le 15/12/2026, **alors** la carte montre « Ta demande du 21/12 au 23/12 attend la réponse d'Adrien FRANCOIS. » (texte RG-GTA-133 inchangé) et aucun bloc « Jules te rappelle » ni second « Tout est à jour. ».
- **Étant donné** 1002 (manager) avec 2 demandes à valider (la plus ancienne envoyée le 14/12/2026), 3 entretiens à traiter dont 1 en retard et 2 candidatures « Nouveau » de son offre, **quand** il se connecte en vue manager, **alors** la carte montre ces 3 lignes dans cet ordre ; **en vue collaborateur**, aucune des 3.
- **Étant donné** 1002 sans rien à faire et avec l'entretien de Léa le 07/01/2027 (offre de 1002), **quand** il se connecte le 01/01/2027, **alors** la carte « Entretiens de recrutement » est affichée **et** « Tout est à jour. » n'apparaît pas ; **quand** il n'y a plus d'entretien dans les 7 jours, **alors** la carte de recrutement est absente et « Tout est à jour. » apparaît.
- **Étant donné** 1091 (RH_ADMIN, vue RH) avec 4 lignes d'import à corriger, 2 demandes à décider, 3 entretiens à traiter et des candidatures « Nouveau », **quand** elle se connecte, **alors** la carte montre 3 lignes au plus, dans l'ordre figé, sans nom de personne.
- **Étant donné** 1062 (freelance) sans entretien, **quand** il se connecte, **alors** il lit « Tout est à jour. ».
**Simplification assumée** : ordre figé écrit en règle, pas de score de priorité ni de classement de personnes ; aucun état « lu » ou « fermé ».

---

## Simplifications assumées (à reprendre dans `simplifications.md`, le README, le rapport)

| N° | Simplification | Règle |
|---|---|---|
| S-ACC-01 | Accueil limité aux **absences** ; blocs des modules B et C ajoutés avec leurs spécifications. | RG-GTA-130 |
| S-ACC-02 | **Fenêtre fixe de 7 jours** pour la décision reçue ; pas de relance ; aucun historique sur l'accueil. | RG-GTA-134 |
| S-ACC-03 | **Le type d'absence n'est jamais sur l'accueil** (données de santé). | RG-GTA-135 |
| S-ACC-04 | Pas d'équipe ni d'agenda d'équipe pour un COLLABORATEUR. | RG-GTA-136 |

Écart au CDC : aucun.

## Plus tard (hors périmètre actuel, non spécifié)

Idées écartées par l'équipe pour l'instant ; elles passeraient par le circuit complet si elles étaient reprises. **Aucune règle n'est écrite.** Numéros à ne pas réutiliser : aucun réservé.
- Rappels d'entretien (à signer, entretien planifié) et blocs du **module C** ; blocs d'onboarding du module B.
- Bloc « Ma prochaine absence ».
- Rappel d'un brouillon non envoyé.
- (Le plafond de 3 lignes est désormais couvert par RG-GTA-141, D-091.) Texte « 3 puis + n autres », alerte de solde négatif, ligne « Non applicable » sous la bulle.

## Points à transmettre

**rgpd-securite** : confirmer que le type n'est jamais envoyé à l'accueil (RG-GTA-135) ; le nom du manager valideur est acceptable ; « le service RH » ne permet pas de déduire le désigné ; aucun état enregistré, identifiant ignoré (RG-GTA-131, 139) ; cas de test en Vue collaborateur d'un MANAGER et d'un RH_ADMIN (RG-GTA-136, 138) ; titre d'onglet sans solde.
**ux-ui** : compléter A-01 avec les rappels de décision (validée, refusée, annulée par le RH) de A-06 §7.1 et l'état vide ; retirer la phrase provisoire ; états chargement / erreur ; aucun Jules sur une prise en compte de Maladie ; pas de stories ni d'onglet « Équipe » pour un COLLABORATEUR ni en Vue collaborateur.
