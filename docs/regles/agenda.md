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

**Précision D-493** : dans l'agenda, les absences des autres personnes ne s'affichent que sur demande (« Mon équipe ») ; par défaut, seulement les siennes ; l'option n'existe pas pour un COLLABORATEUR (relue côté serveur).

### RG-CAL-05 — Entretiens de recrutement dans l'agenda
**Statut** : Proposée
**Validation** : 16/12/2026 (D-495).
**Règle** : le module « Recrutement » publie MES entretiens de candidats planifiés, c'est-à-dire ceux où je suis interlocuteur (RH en vue RH, manager en vue manager). Chaque événement affiche « Type · Poste » et l'heure, jamais le nom du candidat. Aucun événement en vue Collaborateur. Le lien vers le calendrier du recrutement n'est proposé que si ce calendrier m'est ouvert pour l'offre concernée (RG-REC-26).
**Critères d'acceptation** :
- **Étant donné** l'entretien Visio du 07/01/2027 à 14 h pour l'offre « Chargé(e) de paie » avec 1002 et 1004 comme interlocuteurs, **quand** 1002 (manager de l'offre, vue manager) ouvre le calendrier de la semaine du 04/01/2027, **alors** il voit « Visio · Chargé(e) de paie » à 14 h avec un lien, sans nom de candidat.
- **Quand** 1004 (interlocuteur, offre d'un autre manager) ouvre le même calendrier, **alors** il voit l'événement sans lien.
- **Quand** 1091 (RH, non interlocutrice) ou 1004 en vue Collaborateur l'ouvre, **alors** aucun entretien de recrutement n'apparaît.
