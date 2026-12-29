# Récapitulatif pour Marie-Lou — retours du 29/12/2026 (points 1 à 16)

Tout est **en ligne** (release du 29/12/2026, déploiement Vercel réussi). Règles : RG-GTA-219 à 231 ; décisions D-711 à D-713.

## Ce qui a changé

| # | Retour | Résultat |
|---|---|---|
| 1 | Aller à une date | Date tapée JJ/MM/AAAA → bon mois et jour sélectionné ; date invalide ou hors 2026-2027 refusée ; le champ suit le jour cliqué ; « Aujourd'hui » remet champ et vue |
| 2 | Détail du solde | « acquis · pris · réservé · solde » ; « Solde au » recalcule vraiment, avec « Revenir à aujourd'hui » |
| 3, 14 | Feuille de temps | Total en direct, heures du jour conforme affichées, « Semaine suivante » (jusqu'à 4 semaines, lecture seule) |
| 4 | Vue RH | Entrée « Temps et absences » : onglets « À valider » (absences + feuilles + signalements + justificatifs d'arrêt, pastille), « L'équipe », « Règles » ; plus de « Ma feuille de temps » ni de signalement pour le RH ; historique épuré (export derrière un bouton discret) |
| 5 | Manager | Plus de formulaire de signalement ni de feuille personnelle dans les pages d'équipe |
| 6 | Style | Listes épurées, onglets soulignés, peu de texte |
| 7 | Accueil | Raccourcis « Ma feuille de temps » et « Signaler (charge, repos) » à côté de la demande d'absence |
| 8, 10 | Démo / manager | Sophie MEYER chez Adrien FRANCOIS, 10 CP, 2,5 RTT. **Un seul manager, celui de la fiche ; s'il est inactif, la demande, la feuille ou le signalement va au RH désigné** (plus de remontée) |
| 9 | Connexion | Limite par adresse relevée de 30 à 100 tentatives / 10 min ; limite par e-mail inchangée (10) |
| 11 | Régimes | Saisis dans la démo (effet 29/12/2026) : cadres forfait jours 218, employés 35 h, TAM 37 h |
| 12 | Compteur N+1 | Réglé par le RH depuis la fiche (motif obligatoire, tracé) ; visible dans le détail du solde du collaborateur |
| 13 | Vue RH | Justificatifs d'arrêt dans « À valider » ; Régularisations et Délégation dans « Règles » ; colonne « Absence » (type) à l'écran dans l'historique RH, **jamais exportée** |
| 15 | Fil de mes demandes | « Demande envoyée le… » pour une demande en attente |
| 16 | Téléphone | Bouton « Aujourd'hui » ne se coupe plus (correctif CSS) |

## À valider par toi
- **RG-GTA-225** (manager inactif → RH, plus de remontée) remplace la règle précédente pour les absences : à confirmer.
- Le compteur N+1 est un simple compteur réglé par le RH, sans calcul d'acquisition légale.
- Données de démo : accord collectif et convention individuelle cochés pour les cadres (fictifs, pour éviter les alertes). Un réimport du CSV remettrait Camille MEYER comme manager de Sophie.

## Limites connues
- Rendu non contrôlé dans un navigateur réel, notamment sur téléphone (point 16) : à vérifier dans les 3 vues.
- Tests automatiques : 4 692 sur 4 697 passent ; les 5 échecs existaient avant (annulation d'absence, dépôt de candidature, 2 tests d'accueil, une couleur du module C).
- Pas de pointage, de badgeur ni d'export de prépaie ; les autres modules ne sont pas touchés.
- Gel de l'application le **10/01/2027 à 23 h 59**.
