
## 5. Pertinence des fonctionnalités, et ce qui manque

Lecture : « CDC » = exigé par le cahier des charges §7 ; « Ajout » = décidé par l'équipe en plus. Note de pertinence pour la soutenance et l'usage réel : **A** indispensable, **B** utile, **C** à surveiller (coût de compréhension ou de maintenance supérieur au gain).

### 5.1 Fonctionnalités présentes

| Fonctionnalité | Origine | Pertinence | Avis |
|---|---|---|---|
| Offres : création, statuts Brouillon / Publiée / Pourvue / Annulée, manager rattaché, dates | CDC §7.1 | A | Cœur du module, couvert. |
| Offres : duplication, « Mes offres » vs offres d'un autre RH, filtres enregistrables | Ajout | B | Utiles dès qu'il y a plus de dix offres ; garder. |
| Kanban à 6 colonnes, glisser-déposer et boutons, motif de refus obligatoire, historique horodaté | CDC §7.2 | A | Couvert ; c'est l'écran à soigner (R6). |
| Fiche candidat : coordonnées, CV, compétences, notes d'entretien restreintes, historique | CDC §7.3 | A | Couvert. |
| Correspondance candidat / compétences de l'offre (affichée comme une aide) | CDC §7.3 (comparatif) | A | Bien cadrée (« elle ne décide de rien ») : bon réflexe RGPD et éthique. |
| Durée de conservation affichée, vivier à durée limitée | CDC §7.3 | A | Valorisé en soutenance ; la mettre en évidence quand elle approche (R30). |
| Planifier un entretien (type, date, heure, durée, interlocuteurs), calendrier, rappel des 7 jours | CDC §7.4 | A | Couvert ; reste à unifier (R15, R18 à R21). |
| Onboarding automatique à « Intégré », checklist manager, export PDF | CDC §7.5 | A | Couvert ; l'écran Onboarding est pauvre (R31 à R33). |
| Statistiques : délai moyen, conversion, sources, recrutements par mois, offres actives, candidatures par offre | CDC §7.1 et §7.6 | A | Toutes présentes ; à fiabiliser (R22 à R26). |
| **Tri des candidatures** (carte par carte, raccourcis, récapitulatif du poste) | Ajout | **A** | Meilleur ajout du module : réduit le volume (309 candidatures dans la démo). À étendre en masse (R7). |
| **Vivier** (candidats conservés, propositions pour une nouvelle offre) | Ajout | B | Pertinent (réutiliser les candidats non retenus), cohérent avec la conservation de 2 ans. Coût : un onglet et un écran de plus. |
| **Candidature interne** (collaborateur postule, « Offres ouvertes », « Mes candidatures ») | Ajout | A | Très crédible en démonstration : montre les trois rôles sur un même flux. |
| **Grilles d'entretien** et modèles par type de contrat | Ajout | B | Structurent l'évaluation ; utile si les notes servent à comparer (voir 5.2). |
| **Motifs par défaut, « motif à préciser », « Gérer les refus sans motif »** | Ajout | B | Résout un vrai besoin de rapidité, mais ajoute trois notions proches : à fusionner dans le vocabulaire (glossaire). |
| **Modèles de message de refus** | Ajout | C | Rédigés mais non personnalisés selon le motif ; l'équipe y réfléchit (D-232). Le texte neutre est le choix prudent (RGPD, art. 22). |
| **Site carrière public** et dépôt de candidature externe | Ajout | B | Rend la démo « de bout en bout » ; exige de la sécurité (pièces jointes, anti-abus). À garder si déjà stable. |
| **Événements personnels du calendrier** | Ajout | C | Détourne le calendrier de son rôle (entretiens). Sert surtout à bloquer des créneaux : le garder, mais derrière une entrée secondaire (R21). |
| Création du collaborateur après « Intégré » | Ajout | A | Boucle le processus avec le socle GTA. |

### 5.2 Ce qui manque et serait utile (par ordre de valeur)

| # | Fonctionnalité manquante | Pourquoi c'est utile | Effort | Lien avec le CDC |
|---|---|---|---|---|
| M1 | **Comparateur de candidats** (côte à côte : correspondance, notes, synthèses de grilles, entretiens) | Le moment de décision du RH et du manager est aujourd'hui dispersé entre fiches. | Moyen | Compatible §7.3 |
| M2 | **Alertes de stagnation** (candidature restée plus de n jours dans une étape ; offre proche de la clôture ; réponse à donner) | « Éviter les pertes d'information » (contexte du module) ; une partie existe (`CarteDelai`), pas de vue d'ensemble. | Faible à moyen | Compatible §7.1 |
| M3 | **Sélection multiple** : refuser, reporter, exporter, proposer à une offre | Volume ; c'est l'attente exprimée par Elsa (« rejeter en masse »). | Moyen | Hors CDC, cohérent |
| M4 | **Recherche transversale de candidats** | Voir R39. | Moyen | Hors CDC |
| M5 | **Demande de recrutement par le manager** (besoin, justification, validation RH) avant la création de l'offre | Le vrai point de départ d'un recrutement ; le CDC fait créer l'offre par la RH, la demande serait un pré-flux. | Moyen à élevé | **Écart au CDC à valider** (§7.1) |
| M6 | **Invitation à l'entretien** (fichier `.ics` ou e-mail pré-rédigé) | Les interlocuteurs ne sont aujourd'hui pas prévenus par l'application. | Faible à moyen | Compatible §7.4 |
| M7 | **Étape « Offre envoyée » outillée** (proposition de poste en PDF, date limite de réponse, accepté / refusé) | La colonne existe sans contenu ; le passage à « Intégré » devient un simple glissement. | Moyen | Compatible §7.2 et §7.5 |
| M8 | **Journal des échanges avec le candidat** (appel, e-mail, remarque datée) | Les notes d'entretien existent, pas le suivi de la relation. | Faible à moyen | Compatible §7.3 |
| M9 | **Indicateurs de qualité du processus** : délai de première réponse, taux de candidatures sans suite, part de refus sans motif | Prolonge les statistiques sans nouvelle saisie. | Faible | Compatible §7.6 |
| M10 | **Rappel de fin de période d'essai** dans l'onboarding (échéance calculée selon le contrat) | Dernière ligne de la checklist du CDC ; relie recrutement et règles RH du projet. | Faible | Compatible §7.5 |
| M11 | **Offre → gabarit** (modèle d'offre par poste réutilisable, au-delà de la duplication) | Rapidité de création. | Faible | Hors CDC |
| M12 | **Tableau de suivi de la cooptation** (source « Cooptation » : qui a recommandé, statut) | La source existe dans les statistiques sans exploitation. | Faible | Hors CDC |

À ne **pas** ajouter (risque supérieur au gain avant le gel) : note ou classement automatique des candidats (risque de décision automatisée), analyse de CV par IA au-delà de l'aide actuelle, statistiques de diversité ou de profils sensibles, envoi réel d'e-mails ou de SMS, intégration à des sites d'annonces externes.

### 5.3 Lecture stratégique pour la soutenance

Priorité du CDC : GTA, puis **un module complet**, puis le second. Le module recrutement couvre déjà **toutes** les exigences du §7 : le risque n'est pas un manque de fonctionnalités mais **la lisibilité** et **la fiabilité visible** (statistiques, recherche, Kanban). Ordre conseillé : P1 du §3 (accueil « À faire », recherche transversale, Kanban compact, glossaire), puis M2, M3, M6, M10, puis M1 si le temps le permet. M5 est le seul manquant qui change le périmètre et demande une décision explicite d'écart au CDC.
