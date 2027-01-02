# Agenda commun — règles (lot 1, option D)

> Préfixe **RG-CAL** : à confirmer par l'équipe (non listé dans le tableau des préfixes du skill rh-metier). Statut : Proposée.

### RG-CAL-01 — Périodes affichées
**Statut** : Proposée. **Source** : D-492. **Règle** : vue mois = grille du lundi précédant le 1er au dimanche suivant le dernier jour ; vue semaine = lundi à dimanche ; vue par défaut = mois, date par défaut = aujourd'hui. **Critère** : le 15/12/2026, la grille du mois va du 30/11/2026 au 03/01/2027 (35 jours).

### RG-CAL-02 — Paramètres et bornes
**Statut** : Proposée. **Règle** : vue, date et modules viennent de l'adresse mais sont revalidés côté serveur ; valeur inconnue = valeur par défaut ; navigation bornée au 01/01/2026 – 31/12/2027.

### RG-CAL-03 — Lecture seule et droits
**Statut** : Proposée. **Règle** : l'agenda n'écrit rien. Chaque module publie ses événements selon ses propres droits : absences (RG-GTA-85 : soi, sa ligne, entreprise pour la RH ; « Absent(e) » sans motif pour les autres), entretiens (les siens : évalué ou évaluateur), jours fériés (tous). Une panne d'un module est signalée sans bloquer les autres.

### RG-CAL-04 — Filtres par module
**Statut** : Proposée. **Règle** : filtres Absences / Entretiens / Recrutement / Jours fériés conservés dans l'adresse ; au moins un module reste actif ; chaque événement porte le nom de son module (jamais la couleur seule).

**Précision D-710 (29/12/2026)** : avec « Mon équipe », l'absence d'une autre personne s'affiche « Nom : Absent(e) », quel que soit le rôle (manager et RH compris) et le type. Critère : 1002, manager, « Mon équipe », voit « Christophe FONTAINE : Absent(e) » et jamais « Maladie » ni « Congés payés ».

**Précision D-493** : dans l'agenda, les absences des autres personnes ne s'affichent que sur demande (« Mon équipe ») ; par défaut, seulement les siennes ; l'option n'existe pas pour un COLLABORATEUR (relue côté serveur).

### RG-CAL-05 — Entretiens de recrutement dans l'agenda
**Statut** : Proposée
**Validation** : 16/12/2026 (D-694).
**Règle** : le module « Recrutement » publie MES entretiens de candidats planifiés, c'est-à-dire ceux où je suis interlocuteur (RH en vue RH, manager en vue manager). Chaque événement affiche « Type · Poste » et l'heure, jamais le nom du candidat. Aucun événement en vue Collaborateur. Le lien vers le calendrier du recrutement n'est proposé que si ce calendrier m'est ouvert pour l'offre concernée (RG-REC-26).
**Critères d'acceptation** :
- **Étant donné** l'entretien Visio du 07/01/2027 à 14 h pour l'offre « Chargé(e) de paie » avec 1002 et 1004 comme interlocuteurs, **quand** 1002 (manager de l'offre, vue manager) ouvre le calendrier de la semaine du 04/01/2027, **alors** il voit « Visio · Chargé(e) de paie » à 14 h avec un lien, sans nom de candidat.
- **Quand** 1004 (interlocuteur, offre d'un autre manager) ouvre le même calendrier, **alors** il voit l'événement sans lien.
- **Quand** 1091 (RH, non interlocutrice) ou 1004 en vue Collaborateur l'ouvre, **alors** aucun entretien de recrutement n'apparaît.

## Planification dans l'agenda (D-693, 29/12/2026)

> RG-CAL-06 à 18 : **Proposées**, à valider avec la maquette `docs/maquettes/calendrier-planification.html` avant tout code. Les RG-CAL-03 et 04 sont amendées sur deux points : l'agenda écrit **ses propres** réunions (jamais les données d'un autre module) ; les filtres deviennent Absences, Entretiens, Recrutement, Réunions, Arrivées, Jours fériés.
> Ordre de priorité (D-693), coupe par la fin : **1** réunions, réponses, cloche, salles (RG-CAL-06 à 13, 18) ; **2** vue Jour (14) ; **3** arrivées (15) ; **4** événements personnels (16) ; **5** « Planifier » un entretien (17).

### RG-CAL-06 — Créer une réunion
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Source** : D-693.
**Règle** : toute personne connectée et active crée une réunion, dans toutes les vues. Titre obligatoire (1 à 100 caractères) ; date du jour ou future, au plus tard le 31/12/2027 ; heure de début et de fin par pas de 15 minutes, le même jour, fin après début (heure de Paris) ; lieu : aucun, une salle de la liste, ou « Autre lieu » (100 caractères) ; description facultative (255). L'organisateur est la personne connectée.
**Saisie de l'heure** (D-721) : on tape l'heure (« 9h », « 930 », « 09:15 ») ou on la choisit dans la liste ouverte par la flèche ; quarts d'heure seulement.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il crée « Point paie » le 07/01/2027 de 10:00 à 11:00, **alors** la réunion apparaît dans son calendrier avec 1004 comme organisateur.
- **Quand** la fin est 09:45 pour un début à 10:00, **alors** la création est refusée avec le champ en cause.

### RG-CAL-07 — Inviter
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : de 0 à 30 invités, parmi les collaborateurs actifs de l'entreprise (tous contrats), sans doublon ni l'organisateur. Aucun e-mail.
**Critères** : un collaborateur inactif n'est pas proposé, et son identifiant envoyé directement au serveur est refusé.

### RG-CAL-08 — Répondre à une invitation
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : états « En attente », « Acceptée », « Refusée ». L'invité répond et peut changer sa réponse tant que la réunion n'a pas commencé ; pas de contre-proposition d'horaire. L'organisateur voit la réponse de chacun ; un invité voit l'organisateur, la liste des invités et **sa** réponse seulement.
**Critères** : **Quand** 1002 accepte puis refuse avant le 07/01/2027 10:00, **alors** 1004 voit « Refusée » ; après 10:00 la réponse ne change plus.

### RG-CAL-09 — Modifier
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : l'organisateur seul, avant le début. Un changement de date ou d'heure remet toutes les réponses à « En attente » ; un changement de titre, lieu ou description les conserve. Un invité ajouté est « En attente » ; un invité retiré ne voit plus la réunion.
**Critères** : **Étant donné** 1002 « Acceptée », **quand** 1004 passe le début à 14:00, **alors** 1002 est « En attente » et reçoit la notification.

### RG-CAL-10 — Annuler
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : l'organisateur seul, avant le début, après confirmation. La réunion reste visible des participants avec la mention « Annulée » ; la salle est libérée ; rien n'est modifiable ensuite.
**Critères** : après annulation, la même salle est réservable sur le même créneau.

### RG-CAL-11 — Visibilité
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : une réunion est visible de son organisateur et de ses invités **seulement**, RH_ADMIN et ligne hiérarchique comprises ; « Mon équipe » ne l'ajoute pas. Une invitation refusée reste visible, marquée « Refusée ».
**Critères** : 1091 (RH), non invitée, ne voit pas « Point paie », ni par l'adresse ni par appel direct.

### RG-CAL-12 — Salles et conflit de réservation
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : liste fixe de 4 salles fictives créée par migration (Salle Atlas, Salle Boréale, Salle Cyprès, Salle Dune) et « Autre lieu » ; pas d'écran de gestion. Conflit : même salle, créneaux qui se recouvrent (la fin à 11:00 et un début à 11:00 ne se recouvrent pas), réunions annulées exclues ; refus **en base**, sous verrou, à la création et à la modification. Message : « Salle occupée sur ce créneau », **sans titre, organisateur, invités ni horaire** de l'autre réunion. « Autre lieu » n'est pas contrôlé.
**Critères** : Atlas réservée de 10:00 à 11:00 : 10:30-11:30 refusé ; 11:00-12:00 accepté.

### RG-CAL-13 — Cloche
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696, modifiée par D-708)
**Règle** : une ligne par invitation à une réunion sans réponse et à venir : « Titre · invitation de Prénom Nom : jour, début–fin », 5 lignes au plus puis un nombre ; réunions annulées : un nombre seul. La cloche devient rouge et dit « N à répondre » (réunions et créneaux d'entretien). Les créneaux d'entretien sont annoncés par le module C (D-699), jamais une seconde fois.
**Critères** : **étant donné** une invitation de Manon à « Point », **quand** l'invité ouvre la cloche, **alors** la ligne porte « Point · invitation de Manon » et ouvre l'écran d'invitation ; après réponse, elle disparaît.

### RG-CAL-14 — Vue Jour
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : vues Jour, Semaine, Mois ; Jour = liste du jour triée par heure ; précédent et suivant d'un jour ; mêmes bornes 2026-2027.

### RG-CAL-15 — Arrivées (onboarding)
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : « Arrivée · Poste » à la date d'arrivée, **sans nom** ; périmètre et lien repris du module Onboarding tel quel (RH : tous les dossiers, D-248 ; manager : les arrivées qu'il a à préparer sur ses offres, poste = intitulé de l'offre) ; rien en vue Collaborateur ; pas d'échéance de checklist.
**Critères** : en vue Collaborateur, aucune arrivée même avec `?modules=arrivees`.

### RG-CAL-16 — Mes événements du recrutement (D-203)
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : les événements personnels du calendrier de recrutement apparaissent sous « Recrutement », pour leur **auteur seul** (vue RH ou manager), en lecture, avec un lien vers ce calendrier.

### RG-CAL-17 — Planifier une réunion
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696, modifiée par D-709)
**Règle** : depuis le calendrier, on ne crée que des réunions : bouton « Planifier une réunion », clic sur n'importe quel jour (mois, y compris sur téléphone où le mois est une grille de points de couleur) ou sur la grille horaire. Un jour passé ouvre aussi la fenêtre, avec le lendemain d'aujourd'hui comme date proposée et un message. Les entretiens se planifient dans les pages de leurs modules, sans lien ici. La liste des personnes à inviter n'apparaît qu'après la première lettre tapée.
**Critères** : **étant donné** un jour (à venir ou passé), **quand** je clique le vide de sa case, **alors** « Nouvelle réunion » s'ouvre (à cette date si elle est à venir, sinon au lendemain avec un message) ; **quand** je clique « Fermer », le panneau disparaît aussitôt.

### RG-CAL-18 — Conservation
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-696)
**Règle** : une réunion, ses invités et ses réponses sont supprimés 12 mois après sa date (nettoyage à chaque nouvelle création) ; le journal (action, auteur, date, identifiant, sans titre ni description) est gardé 12 mois.

### RG-CAL-19 — Grille horaire et réponse attendue
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-708)
**Règle** : à partir de 48 em, jour et semaine en grille horaire avec une ligne « Toute la journée » distincte ; en dessous, liste par jour. Un événement sans durée connue occupe une heure. Une réunion sans ma réponse et un créneau d'entretien proposé sont en pointillés. Glisser sur la grille ouvre « Nouvelle réunion » à cet horaire. Filtres repliés derrière « Filtres ».
**Critères** : **étant donné** un créneau proposé non choisi, **alors** il est en pointillés ; une fois choisi, il devient plein et les autres créneaux ne sont plus affichés.

### RG-CAL-20 — Écran d'invitation
**Statut** : Validée
**Validation** : 29/12/2026, Éloïse SCHMIT (D-708)
**Règle** : ne montre que l'invitation demandée, relue parmi celles de la personne connectée. Réunion : Refuser ou Accepter. Entretien (personne évaluée, hors vue de gestion) : choisir un créneau et Accepter, ou refuser tous les créneaux avec un motif facultatif de 200 caractères (RG-ENT-71, actions du module C inchangées).
**Critères** : **étant donné** l'identifiant d'une invitation d'une autre personne, **alors** l'écran répond « Tu as déjà répondu, ou cette invitation n'existe plus. »

### RG-CAL-21 — Disponibilité des invités
**Statut** : Validée
**Validation** : 02/01/2027, Éloïse SCHMIT (D-720)
**Règle** : en créant ou modifiant une réunion, chaque invité choisi affiche « Disponible » ou « Pas disponible » pour le créneau saisi, quel que soit le rôle de la personne qui planifie. « Pas disponible » : absence validée, réunion organisée ou acceptée, entretien d'évaluation au créneau choisi, entretien de recrutement où la personne est interlocutrice, événement personnel. Aucune source, aucun titre, aucun motif. Avertissement seulement : l'invitation reste possible.
**Cas limites** : deux créneaux qui se touchent ne se recouvrent pas ; une demi-journée d'absence ne prend que sa moitié (coupure à 12:00) ; une demande d'absence en attente et une invitation sans réponse ne comptent pas ; la réunion modifiée ne compte pas ; si une source est illisible, rien n'est affiché.
**Critères** : **Étant donné** 1002 absent (validé) le 07/01/2027, **quand** 1004 l'invite ce jour de 10:00 à 11:00, **alors** « Pas disponible » s'affiche, sans motif, et la réunion peut être enregistrée.
