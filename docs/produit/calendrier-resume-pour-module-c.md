# Calendrier commun : résumé et demandes pour la conversation « module C »

Date : 29/12/2026. Rédigé par la session « calendrier » à la demande d'Éloïse SCHMIT, qui le transmet à la session « module C ».
**Ce document ne vaut pas validation** : il décrit une demande. Merci de répondre aux questions de la partie 3 avant de modifier quoi que ce soit.

## 1. Où en est le chantier

- Branch `feature/add_meeting_planning_to_shared_calendar`, [PR 499](https://github.com/Jules-G4/Gouvernance_IT_Projet/pull/499) vers `develop`, **non mergée**.
- Décisions : D-693 (option A), D-695 (merge de la PR 423 sur `develop`), D-696 (maquette et RG-CAL-06 à 18 validées, avant les retouches ci-dessous).
- Migration `20261229000100_agenda_reunions.sql` **non appliquée** en production.
- Codé dans la PR : réunions (créer, modifier, annuler, inviter, accepter, refuser), 4 salles avec conflit, vue Jour, filtres, arrivées sans nom, événements personnels du recrutement, bouton « Planifier », cloche en nombres.
- Tests : `lint` OK ; 4627 passés, 4 échecs déjà présents avant le chantier. E2E écrit, non lancé. Écrans réels non vus dans un navigateur.
- Échéances : code livré et testé avant le 31/12 ; à partir du 01/01 visuel seulement ; gel le 10/01/2027 à 23 h 59.

## 2. Tout ce qu'on veut sur le calendrier (A à Z)

**Demande de départ**
- Un vrai calendrier connecté aux modules, type Outlook : planifier, inviter, accepter ou refuser, sans e-mail, salles avec conflit, vues Jour / Semaine / Mois, couleur + icône + mot par module.
- Jamais de motif d'absence, de nom de candidat ni de contenu d'évaluation dans un événement. Droits côté serveur.
- Ne rien casser dans les autres modules, en particulier le module C.

**Retours sur la maquette, pas encore codés** (maquette : `docs/maquettes/calendrier-planification-interactive.html`)
1. Filtres repliés derrière un bouton « Filtres ».
2. Visuel et fonctionnement proches du calendrier recrutement : grille horaire, glisser pour créer.
3. « Toute la journée » bien distinct des heures (absences, arrivées), pour qu'on ne lise pas « 8 h ».
4. Tant qu'on n'a pas répondu, l'événement est **en pointillés** ; accepté, il devient plein. (Très apprécié.)
5. Cloche visible « N à répondre ». Le grand bandeau rouge a été **refusé** (trop impactant, information répétée).
6. **Une ligne nommée par invitation**, dans la cloche et à l'accueil (« À faire maintenant »), par exemple :
   - « Revue d'équipe · invitation de Sarah — ven. 8 janv., 09:00–09:30 » ;
   - « Invitation à un entretien avec Manon — 2 créneaux disponibles : mer. 6 janv. 14:00 ou ven. 8 janv. 11:00 ».
7. Un clic ouvre un **écran d'invitation dédié**, qui montre seulement cette invitation (nom, qui, quand, créneaux), avec « Refuser » et « Accepter » côte à côte. Pas un renvoi vers la page du module.
8. Adaptation téléphone : liste jour par jour, mois en points de couleur.

Point ouvert : le point 6 met des titres et des noms dans la cloche, qui n'affiche aujourd'hui que des nombres (D-324, RG-CAL-13). L'historique des notifications enregistre le texte des lignes. Pas encore confirmé par Éloïse.

## 3. Partie module C

**Demande** : quand le manager propose des créneaux, la personne évaluée doit le savoir (cloche et accueil, **une seule ligne** pour l'entretien, avec les créneaux), voir les créneaux en pointillés dans le calendrier, et répondre depuis l'écran d'invitation.

**Constaté dans le code**
- Le flux existe : `proposerCreneaux`, `choisirCreneau`, `refuserCreneaux` (`src/lib/entretiens/creneaux-service.ts`), RG-ENT-62 et 71.
- **Aucune ligne** dans la cloche ni dans « À faire maintenant » pour des créneaux proposés : `lib/entretiens/rappels.ts` ne traite que les entretiens déjà planifiés (dans les 7 jours). La carte « Choisis la date de ton entretien » n'apparaît que dans la page Entretiens.
- Le calendrier n'affiche que la date acceptée.
- Accepter un créneau ne marque pas les autres « refusés » : ils restent `propose`, la personne peut changer d'avis. Refuser porte sur **tous** les créneaux, avec motif facultatif.

**Ce que la session calendrier propose de faire, côté calendrier, sans modifier les règles ni les écrans du module C**
- Lire les créneaux proposés et les afficher en pointillés.
- Ajouter la ligne de cloche et d'accueil depuis `src/lib/agenda/rappels.ts`.
- Appeler les actions existantes `actionChoisirCreneau` et `actionRefuserCreneaux` depuis l'écran d'invitation.

**Questions pour la session module C**
1. As-tu déjà prévu, ou en cours, une notification ou une ligne d'accueil pour les créneaux proposés ? Si oui, où, pour éviter un doublon ?
2. D'accord pour que le calendrier appelle `actionChoisirCreneau` et `actionRefuserCreneaux` tels quels ? Un piège à connaître (vue active, statut, droits, motif) ?
3. Quelle lecture utiliser pour obtenir les créneaux proposés avec les bons droits (personne évaluée et évaluateur) ?
4. Confirmes-tu qu'on garde « refuser = tous les créneaux » ?
5. Une reprogrammation doit-elle apparaître comme une nouvelle invitation ?
6. Touches-tu en ce moment à `AFaireMaintenant.tsx`, à la cloche, à `lib/agenda/` ou à `lib/entretiens/` ? Quelle branch ?
7. La durée du créneau (30 à 90 min) est-elle disponible pour l'afficher sur la grille ?
