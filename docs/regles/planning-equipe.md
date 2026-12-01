# Planning de l'équipe (D-172)

Skill : rh-metier / ux-ui. Statut : **Validée** par Elsa PAYAN le 01/12/2026 (demande du planning d'équipe avec focus). Points de détail (62 jours, vues Semaine et Mois, week-ends grisés) : choix de Claude à confirmer.

### RG-GTA-170 — Fenêtre de dates
Le planning affiche une semaine (lundi → dimanche) ou un mois. Le serveur contrôle la fenêtre : dates valides, début ≤ fin, **62 jours au plus** ; sinon refus sans lire aucune absence.

### RG-GTA-171 — Qui voit quoi
Mêmes droits et même périmètre que le tableau de bord manager (RG-GTA-114 à 117) : MANAGER (ou RH_ADMIN ayant des subordonnés) **en vue manager**. Autres profils ou vues : « Oups, cette page n'est pas pour toi. ». L'équipe est celle du tableau de bord (équipes du manager) ; si la personne mise en avant est dans sa ligne hiérarchique mais hors de ses équipes directes, toute la ligne est montrée.

### RG-GTA-172 — Contenu
Seules les absences **validées** (jamais les demandes en attente, refusées, annulées), avec l'identité et les dates (demi-journées comprises). Libellé neutre « Absent(e) » ; **jamais** le motif ni le commentaire (D-151).

### RG-GTA-173 — Focus sur une personne
Un clic sur une story de l'accueil ouvre le planning avec un focus : la personne est surlignée, ses absences en couleur d'action, un bandeau liste ses dates ; les autres lignes sont atténuées. Un identifiant hors équipe ou mal formé est ignoré (aucun focus, aucune erreur, aucune donnée d'une personne hors équipe).

**Critères d'acceptation**
- **Étant donné** 1002 avec une absence validée de 1004 du 22 au 23/12/2026, **quand** il clique sa story, **alors** le planning de décembre s'ouvre avec 1004 surlignée et ces deux jours colorés.
- **Étant donné** un focus sur 1043 (hors équipe de 1002), **alors** aucun focus et aucune donnée de 1043.
- **Étant donné** 1004 (collaborateur), **quand** il ouvre l'adresse du planning, **alors** refus.
