# Frictions Recrutement : liste unique (09/12/2026)

Sources : revue du code des écrans (RH, Manager, Collaborateur), parcours SQL `tests/parcours-recrutement-sql.test.ts` (14 tests, PGlite, toutes les migrations). Aucun écran réel joué : le conteneur n'accède ni à la prod ni à Supabase, et E2E_MOT_DE_PASSE n'est pas fourni.

| # | Source | Friction | Rôle | Proposition | Statut |
|---|---|---|---|---|---|
| F-01 | revue code | Après « Enregistrer », rien ne propose de publier ; publier se fait depuis la liste des offres | RH | Bandeau « Publier maintenant » | PR à venir |
| F-02 | revue code | Barre d'outils du Kanban : ~21 boutons visibles | RH, Manager | Menu « Actions », actions de lot seulement sur sélection | PR à venir |
| F-03 | revue code | Bloc repliable « Autres informations (coordonnées, message, conservation, demandes…) » mélange coordonnées et données personnelles | RH | Séparer « Coordonnées » et « Données personnelles » | PR à venir |
| F-04 | revue code | Fiche candidat : ~14 blocs dans l'onglet candidature | RH, Manager | Carte « Résumé » unique | Attend l'avis d'Elsa |
| F-05 | revue code | Faire l'offre : approbation, PDF, signature, suivi sur plusieurs blocs | RH | Parcours guidé en 4 étapes | Attend l'avis d'Elsa |
| F-06 | revue code | « Mon pipeline » et « Offres » se recouvrent | RH | Fusion possible | Attend la décision d'Elsa |
| F-07 | SQL | Une copie d'offre naît sans date de clôture : la publication échoue (REC_CHAMPS_MANQUANTS) tant qu'elle n'est pas saisie | RH | Message qui nomme le champ manquant, ou clôture pré-remplie à +30 j | À vérifier à l'écran |
| F-08 | SQL | Doublon d'e-mail après refus : bloqué (REC_DOUBLON), y compris pour un candidat refusé | RH | Le message doit renvoyer vers la fiche existante avec « Retirer le refus » | À vérifier à l'écran |
| F-09 | SQL | Terminer une grille exige une appréciation par critère, une recommandation et un entretien commencé (REC_GRILLE_INCOMPLETE, REC_GRILLE_AVIS, REC_PAS_COMMENCE) : trois refus successifs possibles | Manager, Collaborateur | Un seul message listant tout ce qui manque ; bouton désactivé avec la raison | À vérifier à l'écran |
| F-10 | SQL | Le refus automatique (offre pourvue ou annulée) n'est pas rétractable (REC_OFFRE_FERMEE) ; la réouverture de l'offre ne restaure pas les cartes | RH | Après réouverture, proposer « Retirer le refus » en lot sur les cartes closes automatiquement | Proposition, impact RG à vérifier |

Aucune faille de droits trouvée sur les fonctions testées (mauvaise étape, rôle Manager, double décision, offre figée, introuvable : tous refusés avec un code, sans effet).
