# Rôle : inventaire des fonctionnalités par module (source du fichier docs/suivi/fonctionnalites-jules.xlsx).
# Mise à jour : éditer ce fichier puis lancer `python3 scripts/suivi/generer_suivi.py` (voir CLAUDE.md §14).
# Statuts : "En prod" | "En cours" | "À développer" | "À confirmer" | "Abandonné" | "Retiré"
# Priorité : P1 (avant le 19/12) | P2 (avant le gel du 10/01) | P3 (après) | "-" (rien à faire)
# Une ligne = (fonctionnalité, statut, priorité, rôles, source RG/D, commentaire)
F = {}

F["Général"] = [
("Import CSV avec conversion encodage/séparateur/dates et rapport lisible", "En prod", "-", "RH", "§4.2 CDC, D-002, S-IMP-12", "Valeurs inconnues « en incohérence » (écart assumé D-016, D-025)"),
("Authentification, 3 rôles, droits contrôlés côté serveur", "En prod", "-", "Tous", "§5.1 CDC, D-006, matrice-droits", "Manager = toute sa ligne hiérarchique"),
("Limitation des tentatives de connexion (10/10 min par e-mail, 30/10 min par IP)", "En cours", "P1", "Tous", "D-464, SEC-05", "PR cybersécurité en attente du merge"),
("CSP, HSTS, Permissions-Policy", "En cours", "P1", "Tous", "D-465, SEC-12", "À rejouer en E2E sur les écrans connectés après déploiement"),
("Test « aucune table sans RLS »", "En cours", "P1", "-", "D-466, SEC-02", "En attente du merge"),
("Exigences cybersécurité SEC-01 à SEC-22 (10 écarts E-1 à E-10)", "À confirmer", "P2", "-", "D-463, docs/rgpd/cybersecurite.md", "Statut « Proposée » : validation équipe attendue ; 3 écarts corrigés, 7 restants"),
("Listes déroulantes toutes par ordre alphabétique", "À développer", "P1", "Tous", "Demande Elsa 15/12 ; D-222 (filtres déjà faits)", "D-222 couvre les filtres ; auditer les listes des formulaires (offre, demande, poste de référence, services…)"),
("Le RH voit qui est dans son périmètre (collaborateurs rattachés à ce RH)", "À développer", "P1", "RH", "Demande Elsa 15/12", "Périmètre RH à définir (par service / établissement ?) : question à poser à Elsa avant dev (déclencheur n° 1)"),
("Exports PDF / Excel / CSV serveur sans bibliothèque", "En prod", "-", "RH, Manager", "RG-EXP-01 à 12, D-099", ""),
("Assistant de recherche globale (palette)", "En prod", "-", "Tous", "pv-palette", ""),
("Agenda de l'accueil (widget Google Agenda)", "Retiré", "P3", "-", "roadmap.md", "Widget et page /agenda conservés mais non affichés ; synchro Google Agenda = .ics seulement"),
("Calendrier commun : module Recrutement (mes entretiens de candidats, sans nom)", "En cours", "P1", "RH, Manager", "RG-CAL-05, D-495", "Codé et testé en Vitest ; E2E à rejouer en ligne"),
("Calendrier commun : réunions (inviter, répondre, salles), vue Jour, arrivées, « Planifier »", "En cours", "P1", "Tous", "RG-CAL-06 à 20, D-693, D-696, D-708, D-709, D-710", "Grille horaire, écran d'invitation, cloche rouge ; testé en Vitest ; migration appliquée en production le 29/12 ; 1re passe de contrôle corrigée (D-710), à revérifier"),
("Bloc « À faire » de l'accueil", "Abandonné", "-", "Tous", "D-439", "Supprimé sur demande d'Elsa ; tâches gardées dans la cloche « À faire » du header"),
("Envoi automatique des e-mails (boîte Jules, Resend)", "À développer", "P1", "RH", "Demande Elsa 15/12 ; D-116 (aucun e-mail réel jusqu'ici)", "COURRIEL_API_CLE et COURRIEL_EXPEDITEUR à poser dans Vercel par Elsa (semaine du 21/12) ; voir module Recrutement pour la partie fonctionnelle"),
("Gel de l'application après le 10/01/2027 23 h 59", "À confirmer", "P2", "-", "CLAUDE.md §4", "Aucune modification après l'envoi L1-L4"),
]

F["GTA"] = [
("Absences et congés : demande, validation manager, soldes, calendrier", "En prod", "-", "Tous", "RG-GTA-01 à 130, docs/regles/gta.md", ""),
("Panneau unique « Absences et congés » (soldes + demande) et « Autre motif »", "En prod", "-", "Collaborateur", "D-468, RG-GTA-196, 197", "6e vague Marie-Lou"),
("Demande d'absence en cartes à pastille, commentaire dans la carte dépliée, soldes insuffisants en pastilles", "En prod", "-", "Collaborateur", "D-595, RG-GTA-199", "Maquette « 3 états » Marie-Lou 16/12"),
("Calendrier : lettres sur toutes les absences, détail au clic, vue Année cliquable, date en JJ/MM/AAAA, en-tête réduit", "En prod", "-", "Collaborateur", "D-690, RG-GTA-200", "Prompts Marie-Lou 24/12 et 16/12"),
("Fiche collaborateur : bloc « Temps de travail » (régime horaire ou forfait jours, plages, RTT au-delà de 35 h, repos indicatifs, alertes RH, historique)", "En cours", "-", "RH, Manager, Collaborateur", "D-704, RG-GTA-203 à 207", "Lot 1 ; migration 20261229000100 ; Marie-Lou 29/12"),
("Feuille de temps hebdomadaire : prévu et réalisé, « Conforme au planning », envoi au manager, validation ou renvoi avec motif", "En cours", "-", "Tous, Manager", "D-705, RG-GTA-208 à 213", "Lot 3 ; migration 20261229000200 ; sans pointage ni heures supplémentaires"),
("Signalement de charge, de repos ou de déconnexion au manager (message facultatif, prise en compte)", "En cours", "-", "Tous, Manager", "D-706, RG-GTA-214 à 217", "Lot 4 ; migration 20261229000300"),
("Fil privé « Fil de mes demandes » sur Mes absences (décisions datées)", "En cours", "-", "Tous", "D-707, RG-GTA-218", "Lot 5 ; actions principales de l'accueil non faites (module partagé)"),
("Détail du solde (solde, pris, réservé) et agenda de l'équipe depuis « À faire » vide", "En prod", "-", "Collaborateur, Manager", "D-691, RG-GTA-201, RG-GTA-202", "Lot 2"),
("Solde négatif bloqué dès la saisie ; congé N+1 décompté sur solde_cp_n1", "En prod", "-", "Collaborateur", "RG-GTA-184, 190, D-435", "Remise à zéro de solde_cp_n1 à la nouvelle année : À valider par l'agent RH"),
("Relance du valideur à 7 jours ; solde à une date ; PJ d'arrêt à la saisie", "En prod", "-", "Manager, Collaborateur", "RG-GTA-181, 182, 183", "Paramètres (7 j, 184 j, 48 h, rétroactivité 2 ans) : « à valider agent RH »"),
("Historique 12 mois de la vue collaborateur", "En prod", "-", "Collaborateur", "D-436 (annule D-433), CDC §5.3", "Retiré puis remis"),
("Régularisations RH : enregistrement tracé, sans calcul (paie hors périmètre)", "En prod", "-", "RH", "RG-GTA-186, D-186", "Version légère validée : pas de CET/heures/repos nuit-astreinte"),
("Télétravail : cas limites testés", "À confirmer", "P2", "Tous", "RG-GTA-193, S-ABS-25", "Confirmation écrite de l'accord collectif à fournir par l'agent RH"),
("Plafond réserve opérationnelle (10 j ouvrés, L3142-89)", "À confirmer", "P2", "RH", "D-417", "Le 15 j du document de Marie-Lou non retrouvé ; à confirmer par l'agent RH"),
("Récapitulatif réglementaire GTA (md + PDF)", "En prod", "-", "Équipe", "D-437, reglementation-gta.md", "PDF à régénérer sur demande"),
("Vue RH GTA : initialisation des compteurs, forfaits", "À développer", "P3", "RH", "D-462", "Lignes « à vérifier quand on fera la vue RH » du document Marie-Lou, hors vague"),
("Page /absences/nouvelle comme chemin normal", "Abandonné", "-", "Collaborateur", "D-462", "Reste accessible par lien direct (brouillons, assistant)"),
("Tableau de bord manager (absents, tâches, agenda équipe)", "En prod", "-", "Manager", "docs/regles/tableau-de-bord-manager.md", ""),
]

F["Recrutement"] = [
("Numéro automatique des offres (OFF-AAAA-NNNN) et des candidatures (CAN-AAAA-NNNN), recherche par numéro", "En cours", "P1", "RH, Manager", "D-650", "Migration 20261218000066 à appliquer avant la release ; recherche Jules par numéro (autre thread)"),
("Offres : création, statuts, publication, clôture, manager rattaché", "En prod", "-", "RH, Manager", "RG-REC-01 à 08", ""),
("Demandes de recrutement (onglet tableau + bouton « Faire une demande »)", "En cours", "P1", "Manager, RH", "D-244, D-429", "Bug signalé par Elsa 15/12 (détail d'une demande, bouton « Faire une demande ») : correctif en PR 458 (D-472, numéro pris)"),
("Demande liée à une personne recrutée : statut « Fermée » ou « Réalisée »", "En cours", "P1", "RH, Manager", "Demande Elsa 15/12", "PR 458 (statut Réalisée, D-472) à vérifier contre la demande ; statut à poser automatiquement au passage en « Intégré » (RG-REC-28)"),
("Postes de référence : tri alphabétique + ajout d'un poste de référence", "À développer", "P1", "RH", "Demande Elsa 15/12 ; D-211 (pré-remplissage)", "Création depuis le formulaire d'offre, droits RH"),
("Canaux de diffusion sous « Diffusion » (site carrière toujours coché, LinkedIn…)", "À développer", "P1", "RH", "Demande Elsa 15/12", "Pas de publication réelle externe au départ : choix et traçabilité des canaux ; connecteurs = P3"),
("Kanban propre à chaque type de contrat (étapes, nombre d'entretiens)", "À développer", "P1", "RH", "Demande Elsa 15/12 ; RG-REC-09, 11", "Étapes ajoutables/supprimables à la création de l'offre et enregistrées par type de contrat (CDI, CDD, alternance, cadre) ; vue de l'offre alignée. Impacte RG-REC-11 : validation équipe requise (nouvelle règle métier)"),
("Kanban : cartes, déplacement, ancienneté dans l'étape, motif de refus", "En prod", "-", "RH, Manager", "RG-REC-09 à 16, 55, 116", ""),
("Fiche candidat épurée, avis des entretiens en tête, volets repliables", "En prod", "-", "RH, Manager", "D-163, D-280, D-427, RG-REC-118", ""),
("CV : analyse, compétences détectées, zone de dépôt", "En prod", "-", "RH", "D-185, D-417 (carrière), RG-REC-18", "Comparatif automatique de compétences retiré (D-198)"),
("Analyse du CV par IA (extraits vérifiés, statuts Couvert / Partiel / Non repéré, questions d'entretien)", "En cours", "P1", "RH, Manager", "D-662, RG-REC-IA-01 à 14", "Code livré 19/12 ; frise d'expériences sourcées et export PDF ajoutés 24/12 ; clé ANTHROPIC_API_KEY à poser dans Vercel par Elsa ; bouton « Ajouter aux compétences » et texte d'information v7 à valider"),
("Tri et recherche fiables : parsing de CV propre, filtres/mots-clés, décision côté recruteur", "En cours", "P1", "RH, Manager", "Demande Elsa 15/12 ; RG-FIL-01 à 17, RG-REC-27", "Base faite (filtres, mots entiers, jamais de score). Reste : qualité du parsing CV et filtres utiles sur gros volumes ; aucun matching automatique (RG-FIL-13)"),
("Tri à l'aveugle", "En prod", "-", "RH", "RG-REC-128", ""),
("Salaire : fourchette, négociation, pré-remplissage ; CDD motif + salarié remplacé", "En prod", "-", "RH, Manager", "D-428, RG-REC-139 bis", ""),
("Manager rédige l'offre ; favoris manager ; vivier", "En prod", "-", "Manager, RH", "D-424, D-425, RG-VIV-*", ""),
("Entretiens : planification, disponibilité (« Tu es dispo »), calendrier, kit d'entretien, grilles", "En prod", "-", "RH, Manager", "RG-REC-23 à 27, 123, D-430", ""),
("Bandeau « Entretien prévu » (ex-Événements) ouvrant la grille d'évaluation", "En cours", "P1", "RH, Manager", "D-429, D-440", "En attente du merge"),
("Messages au candidat par étape (modèles)", "En prod", "-", "RH", "RG-REC-120, 126, D-282, D-293", "Ancienne catégorie « Message » à supprimer au profit du bouton d'envoi (ligne suivante)"),
("Bouton « Envoyer le mail » → « Mail déjà envoyé », personnalisé (prénom, nom, motif/convocation), action en masse sur plusieurs candidatures et plusieurs offres", "À développer", "P1", "RH", "Demande Elsa 15/12", "Dépend de la clé courriel (Resend, boîte Jules). Retirer la catégorie « Message ». Écart à D-116 : validation requise"),
("Offre de contrat PDF, signature maison avec code par courriel", "En prod", "-", "RH, Candidat", "D-281, D-336", ""),
("Approbation d'une offre, recommandation (CV obligatoire)", "En prod", "-", "RH, Manager", "D-303, D-417", ""),
("Candidature interne et cooptation", "En prod", "-", "Collaborateur, RH", "RG-INT-01 à 15", ""),
("Site carrière public (dépôt, antispam, suivi côté candidat)", "En prod", "-", "Candidat", "RG-CAR-01 à 33", ""),
("Statistiques de recrutement (délai, conversion, sources, mois), qualité du recrutement, goulots", "En prod", "-", "RH", "RG-REC-35 à 39, 122, 125", ""),
("Actions groupées sur les candidatures", "En prod", "-", "RH", "D-312", "Base de l'envoi de mails en masse"),
("Publication réelle sur LinkedIn / job boards (multiposting)", "À développer", "P3", "RH", "Benchmark ATS", "Après le 19/12 ; nécessite des connecteurs externes"),
("Planification d'entretien avec synchro agenda externe", "Retiré", "P3", "RH", "roadmap.md", "Seul le .ics est livré"),
]

F["Onboarding"] = [
("Fiche d'onboarding générée au passage en « Intégré » ; phases et échéances", "En prod", "-", "RH", "RG-REC-28 à 34, 121, D-283", "Manager ne voit jamais l'onboarding (D-248)"),
("Espace « Mon arrivée » du futur collaborateur (accès limité, justificatifs DPAE)", "En prod", "-", "Futur collaborateur", "RG-REC-109 à 115, D-265", ""),
("Création du collaborateur depuis la fiche (compte, soldes, SMIC)", "En prod", "-", "RH", "RG-REC-42 à 51", ""),
("Suivi d'intégration 30-60-90 et questionnaire J+30 ; vigilance période d'essai", "En prod", "-", "RH", "RG-REC-124, 127", "Migration 27"),
("Alertes d'onboarding en retard (cloche, accueil)", "En prod", "-", "RH", "D-242", ""),
("Onboarding : onglets Onboarding / Offboarding", "En prod", "-", "RH", "D-410", ""),
("Export PDF de la fiche d'onboarding", "En prod", "-", "RH", "RG-REC-33", ""),
("Matériel : liste fixe cochée à la main (sans provisioning)", "En prod", "-", "RH", "S-ONB-05, RG-ONB-MAT-01", "Simplification assumée"),
]

F["Offboarding"] = [
("Dossier de départ : ouverture, motif RH seul, checklist légale, clôture", "En prod", "-", "RH", "RG-OFF-01 à 05", ""),
("Ouverture automatique (CDD/alternance à moins de 30 jours de la fin)", "En prod", "-", "RH", "RG-OFF-06", "Tâche quotidienne (vercel.json)"),
("Préavis calculé (minimum légal) et documents de sortie", "En prod", "-", "RH", "RG-OFF-07, 08, S-OFF-01/02", "Modèles à faire valider par le juridique"),
("Envoi de départ automatique des documents", "En cours", "P1", "RH", "D-402", "Génération faite ; voir ligne suivante"),
("Bouton « Envoyer les documents » qui coche seul la tâche d'envoi", "À développer", "P1", "RH", "Demande Elsa 15/12", "Dépend du service courriel ; la case se coche à l'envoi réussi, tracée"),
]

F["People Analytics"] = [
("Tableau de bord RH « Où en est l'entreprise ? » (6 cartes, seuil d'anonymat 5)", "En prod", "-", "RH", "RG-TBRH-01 à 22", ""),
("People Insights (ancienneté, absentéisme par équipe, entrées/sorties)", "En prod", "-", "RH", "RG-PIN-01 à 15", "Manager : aucune donnée (RG-PIN-02)"),
("Refonte People Analytics (D-383)", "À confirmer", "P1", "RH", "D-383", "Vérifier le périmètre exact déjà livré avant la refonte demandée le 15/12"),
("Valeurs affichées sur les points des graphiques", "À développer", "P1", "RH", "Demande Elsa 15/12 ; RG-TBRH-22", "Respecter l'anonymat (< 5 masqué)"),
("3 catégories de tableaux de bord : Général / Talent / Gestion, puis section Rapport", "À développer", "P1", "RH", "Demande Elsa 15/12", "Refonte d'écran : maquette + validation équipe (déclencheur n° 4)"),
("Rapports pré-établis par module (Talent / Gestion) avec filtres et export Excel/CSV incluant les graphiques", "À développer", "P1", "RH", "Demande Elsa 15/12 ; RG-EXP-*", "Export des graphiques dans le fichier : à cadrer (Excel avec images ?)"),
("Rapports sur mesure : champs choisis, champs calculés, diffusion (moi / mon équipe / tous)", "À développer", "P2", "RH", "Demande Elsa 15/12 ; migration 42 (rapports_pa)", "Table rapports_pa existe déjà : vérifier ce qui est livré. Droits de diffusion à définir (RGPD)"),
("Rapports internes (société dans le temps) et externes (benchmark web)", "À développer", "P2", "RH", "Demande Elsa 15/12 ; D-391 (références du marché)", "Benchmark web par Jules : sources, fraîcheur et mention « indicatif » à cadrer ; aucune donnée personnelle envoyée à l'extérieur"),
("Alertes PA et goulots", "En prod", "-", "RH", "D-317, RG-REC-122", ""),
("Codir (vue synthèse)", "À confirmer", "P3", "RH", "src/app/(app)/people-analytics/codir", "Existe dans le code ; statut à confirmer"),
]

F["Entretiens et performance"] = [
("Campagnes, formulaire, double validation, signature", "En prod", "-", "Tous", "RG-ENT-01 à 17", ""),
("Objectifs, historique 3 entretiens, 9-box, page Talent", "En prod", "-", "RH, Manager", "RG-ENT-15 à 25", ""),
("Cloche et accueil : créneaux proposés (personne évaluée) et créneaux refusés (évaluateur), une ligne par entretien", "En cours", "P1", "Collaborateur, Manager", "RG-ENT-71, 74, D-699", "Codé et testé en Vitest ; E2E à rejouer en ligne"),
("Talents : sous-onglets 9-box / Potentiel / Départs et compétences critiques, filtres service-manager-campagne, zones colorées (mot + icône)", "En cours", "P1", "RH, Manager", "RG-ENT-83 à 88, D-670, D-671", "Codé et testé en Vitest ; non poussé ni déployé ; E2E à écrire ; purge des corrections à coder avant le gel"),
("Correction motivée du potentiel par la RH (motif + commentaire, tracée, jamais visible du collaborateur)", "En cours", "P1", "RH", "RG-ENT-83, D-671, matrice 11.13", "Migration 20261218000100 appliquée en base ; E2E sur base de test à faire"),
("Piloter les entretiens : changer d'évaluateur (RH, motif + commentaire 200 car., bloc « À débloquer » du Pilotage)", "En cours", "P1", "RH", "RG-ENT-89, D-672", "Codé, migration 20261228000100 appliquée en base, non déployé"),
("Reprendre la main sur un entretien soumis sans « Vu » (évaluateur, motif tracé)", "En cours", "P1", "Manager", "RG-ENT-90, D-672", "Codé, non déployé"),
("Rappel de signature à la personne évaluée (1 par jour et par entretien, dans l'application)", "En cours", "P1", "Manager", "RG-ENT-91, D-672", "Codé, non déployé"),
("Rappel de préparation J-3 (cloche et « À faire maintenant »)", "En cours", "P1", "Collaborateur", "RG-ENT-92, D-672", "Codé, non déployé"),
("Enregistrement automatique toutes les 2 minutes + « Enregistré à hh:mm » + avertissement « modifié ailleurs »", "En cours", "P1", "Manager, Collaborateur", "RG-ENT-93, D-672", "Codé, non déployé"),
("Alertes de pilotage dans l'accueil RH (entretiens à débloquer, évaluateurs en retard) et compteurs du Pilotage cliquables", "En cours", "P2", "RH", "RG-ENT-94, D-672", "Codé le 28/12/2026 ; déploiement et recette à faire"),
("Carte d'objectif alignée (badges à gauche, Historique avec pastille) et statistiques de campagne filtrables (bouton Filtres, par évaluateur)", "En cours", "P2", "Tous", "RG-ENT-73, D-672", "Codé le 28/12/2026 ; déploiement et recette à faire"),
("Recherche du nouvel évaluateur au fil de la frappe (changer d'évaluateur)", "En cours", "P2", "RH", "RG-ENT-89, D-672", "Codé le 28/12/2026 ; déploiement et recette à faire"),
("Plateau « jeu de l'oie » de l'entretien (panneau de l'entretien et « Mes entretiens »)", "En cours", "P2", "Collaborateur, Manager", "D-672", "Codé le 28/12/2026 ; déploiement et recette à faire"),
("Bouton « Changer d'évaluateur » sur les lignes du suivi de campagne", "En cours", "P2", "RH", "RG-ENT-89, D-672", "Codé le 28/12/2026 ; recette des écritures à faire"),
("Refonte épurée de Programmer l'entretien, Mes entretiens, carte d'objectif, Pilotage", "À confirmer", "P2", "Tous", "D-672", "Maquette HTML docs/maquettes/module-c-programmer-entretien.html à valider avant tout code"),
("Onglet « Dispositifs et pistes » (fiches, Mes pistes), catalogue RH, tutorat", "Abandonné", "-", "Tous", "RG-ENT-57, 76 à 79, D-673", "Relève du module A (hors périmètre) ; limite connue"),
("Rapport exportable du suivi des objectifs de l'équipe (manager et RH, Excel/CSV)", "En cours", "P2", "Manager, RH", "RG-ENT-95, D-673", "Codé le 28/12 (RG-ENT-95, Excel et CSV, sans PDF) ; à déployer et recetter"),
("Reprendre un objectif non terminé dans l'annuel suivant", "En cours", "P2", "Manager", "RG-ENT-97, D-673", "Codé et testé en Vitest le 28/12/2026 ; marquage « Repris de… » non conservé ; non déployé"),
("Aide sur les dates de campagne (indicatives, non bloquantes)", "En cours", "P3", "RH", "RG-ENT-98, D-673", "Codé le 28/12/2026 (texte d'aide, création et modification) ; non déployé"),
("Avis interne d'une tierce personne (commentaire seul)", "En cours", "P2", "Manager", "RG-ENT-99, D-673", "Codé et migration appliquée le 28/12 ; à déployer puis à recetter (écritures non rejouables en E2E faute de base de test)"),
("Fiche de fin de mission des stagiaires et alternants (lien vivier)", "À confirmer", "P3", "Manager, RH", "RG-ENT-100, D-673", "Gros chantier, gardé en tête ; limite connue sinon"),
("Sujets Jules du module C (9 questions guidées, texte fixe)", "En cours", "P2", "Tous", "RG-ENT-96, D-673", "Codés le 28/12 (J-ENT-25 à 33) ; à déployer et recetter"),
("Suivi de campagne en barre empilée et aide sur « Soumis »", "En cours", "P1", "RH, Tous", "RG-ENT-87, RG-ENT-88, D-671", "Codé, non déployé"),
("Entretien de parcours professionnel (formulaire allégé)", "En prod", "-", "Tous", "RG-ENT-11", ""),
("Accusés de lecture", "En prod", "-", "Tous", "D-316", ""),
("Bouton « Relancer » par évaluateur dans le Pilotage (À relancer en premier)", "En cours", "P1", "RH", "RG-ENT-24, D-496", "Codé et testé en Vitest ; E2E à rejouer en ligne"),
]

F["Jules"] = [
("Assistant à fiches fixes (sans LLM), tiroir, « Y aller avec moi »", "En prod", "-", "Tous", "RG-JUL, D-469", ""),
("Lot L1 : sujets Onboarding (J-ONB-01 à 14) et Départs (J-OFF-01 à 05)", "En cours", "P1", "RH", "D-467", "Contenu à relire par Elsa"),
("People analytics : Talent en sous-onglets Onboarding et Offboarding, rapports en cartes, onglet Marché", "En cours", "P1", "RH", "D-620", "PR vers develop ; export Excel/CSV des vues Onboarding/Offboarding à confirmer"),
("People analytics : bibliothèque de rapports (recherche, favoris, lecture, thème Absences) et onglet Packs PDF/Excel", "En cours", "P1", "RH", "D-650, RG-PA-BIB-01 à 11", "Une PR (lot 18/12) ; à valider : rapport manager, envoi planifié, N-1 sur la page rapport"),
("Lot L2 : People analytics (J-PA-01 à 16)", "En cours", "P1", "RH", "D-468 (jules)", "Contenu à relire par Elsa ; numéro D-468 en double avec GTA 6e vague : à renuméroter"),
("Lot L3 : Recrutement approfondi (où en est <personne> / <offre>, conseil)", "En cours", "P1", "RH, Manager", "D-471", "Écart au plan D-467 (nommer la personne dans le périmètre) à valider par Elsa"),
("Lots L4 / L7a : onboarding en retard + « Cocher » après Confirmer", "En cours", "P1", "RH", "D-470", "Première action d'écriture"),
("Lots L5, L6, L7b à L11 (déplacer un candidat, planifier, relancer, etc.)", "À développer", "P2", "RH", "D-467", "Ordre validé jusqu'au 19/12 ; détail dans docs/produit/jules-expert-plan.md"),
("Demandes à la RH depuis Jules ; journal Jules", "En prod", "-", "Tous", "migrations 40, 41", ""),
("Jules agentique (vision Instinct : messages RH, accompagnement de bout en bout)", "À développer", "P3", "Tous", "Mémoire projet 06/12 et 15/12", "Chantier de fond, après le 19/12 ; questions en langage naturel et offboarding : « non pour l'instant » (06/12)"),
]

# Demandes d'Elsa du 15/12/2026 : (demande, module, statut, renvoi vers la ligne de l'inventaire)
DEMANDES_15_12 = [
("Mes demandes : bug au « voir le détail » ; bouton « Faire une demande » disparu ?", "Recrutement", "En cours (PR 458)", "Recrutement : Demandes de recrutement"),
("Demande aux statuts « Fermée » / « Réalisée » quand la personne est recrutée", "Recrutement", "En cours (PR 458)", "Recrutement : Demande liée à une personne recrutée"),
("Offboarding : bouton d'envoi des documents qui coche l'envoi seul", "Offboarding", "À développer", "Offboarding : Bouton « Envoyer les documents »"),
("Listes déroulantes par ordre alphabétique", "Général", "À développer", "Général : Listes déroulantes"),
("Document Excel des tests et situations pour l'IA", "Général", "Fait (ce fichier)", "docs/suivi/tests-jules.xlsx"),
("Le RH voit qui est dans son périmètre", "Général", "À cadrer (périmètre RH)", "Général : périmètre RH"),
("Postes de référence : tri et ajout", "Recrutement", "À développer", "Recrutement : Postes de référence"),
("Offre : canaux de diffusion (site carrière toujours coché)", "Recrutement", "À développer", "Recrutement : Canaux de diffusion"),
("Kanban différent selon le type de contrat, géré à la création de l'offre et dans la vue de l'offre", "Recrutement", "À développer (validation équipe)", "Recrutement : Kanban propre à chaque type de contrat"),
("Tri et recherche fiables, parsing de CV propre, filtres/mots-clés", "Recrutement", "En cours", "Recrutement : Tri et recherche fiables"),
("People Analytics : valeur au niveau des points des graphiques", "People Analytics", "À développer", "PA : Valeurs affichées sur les points"),
("Refonte PA : Général / Talent / Gestion + section Rapport", "People Analytics", "À développer (maquette d'abord)", "PA : 3 catégories"),
("Rapports pré-établis, export Excel/CSV avec graphiques", "People Analytics", "À développer", "PA : Rapports pré-établis"),
("Rapports sur mesure, champs calculés, diffusion", "People Analytics", "À développer", "PA : Rapports sur mesure"),
("Rapports internes et externes (benchmark web par Jules)", "People Analytics", "À développer", "PA : Rapports internes et externes"),
("Mails 100 % automatiques (présélection, confirmation + .ics avec adresse, offre, refus avec motif, refus des autres à l'intégration) et Historique des mails en lecture seule", "Recrutement", "En cours", "D-630, RG-REC-153 (amendement) : PR retours du 16/12, migration 65 à appliquer"),
("Fichier Excel : une feuille par module, tenu à jour", "Général", "Fait (ce fichier)", "docs/suivi/fonctionnalites-jules.xlsx"),
]
