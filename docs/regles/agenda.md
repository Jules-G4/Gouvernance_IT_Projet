# Agenda commun — règles (lot 1, option D)

> Préfixe **RG-CAL** : à confirmer par l'équipe (non listé dans le tableau des préfixes du skill rh-metier). Statut : Proposée.

### RG-CAL-01 — Périodes affichées
**Statut** : Proposée. **Source** : D-492. **Règle** : vue mois = grille du lundi précédant le 1er au dimanche suivant le dernier jour ; vue semaine = lundi à dimanche ; vue par défaut = mois, date par défaut = aujourd'hui. **Critère** : le 15/12/2026, la grille du mois va du 30/11/2026 au 03/01/2027 (35 jours).

### RG-CAL-02 — Paramètres et bornes
**Statut** : Proposée. **Règle** : vue, date et modules viennent de l'adresse mais sont revalidés côté serveur ; valeur inconnue = valeur par défaut ; navigation bornée au 01/01/2026 – 31/12/2027.

### RG-CAL-03 — Lecture seule et droits
**Statut** : Proposée. **Règle** : l'agenda n'écrit rien. Chaque module publie ses événements selon ses propres droits : absences (RG-GTA-85 : soi, sa ligne, entreprise pour la RH ; « Absent(e) » sans motif pour les autres), entretiens (les siens : évalué ou évaluateur), jours fériés (tous). Une panne d'un module est signalée sans bloquer les autres.

### RG-CAL-04 — Filtres par module
**Statut** : Proposée. **Règle** : filtres Absences / Entretiens / Jours fériés conservés dans l'adresse ; au moins un module reste actif ; chaque événement porte le nom de son module (jamais la couleur seule).

**Précision D-493** : dans l'agenda, les absences des autres personnes ne s'affichent que sur demande (« Mon équipe ») ; par défaut, seulement les siennes ; l'option n'existe pas pour un COLLABORATEUR (relue côté serveur).
