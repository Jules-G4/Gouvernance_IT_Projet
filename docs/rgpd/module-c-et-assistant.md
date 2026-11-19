# Module C et assistant RH : avis droits et RGPD (court)

> rgpd-securite, 19/11/2026, avis ciblé (D-079, D-084), sans audit exhaustif. Aucun code lu : le module C et l'assistant ne sont pas encore codés. `docs/produit/assistant-rh-architecture.md` n'existe pas encore : les conditions de la partie B se fondent sur D-084 et sont à confronter à ce document dès qu'il existe. Cas fictifs seulement (CSV de démonstration).

## A. Module C : la table des droits (RG-ENT, section 2)

**Verdict : valide, avec 5 corrections.** Le principe (contrôle côté serveur, vue qui plafonne le rôle, personne n'évalue son propre entretien, signé figé, collaborateur jamais à la 9-box) est conforme au CDC §5.1 et §8.

| # | Écart ou risque | Gravité | Correction attendue |
|---|---|---|---|
| C1 | **Objectifs** : la table autorise tout MANAGER de la ligne à changer le statut d'un objectif. Cela contredit la règle des entretiens (seul l'évaluateur écrit ; D-006 donne la lecture, pas l'écriture). | Majeure | Seuls l'évalué et l'évaluateur de l'entretien d'origine modifient statut et commentaire. Les autres managers lisent. |
| C2 | **RH_ADMIN et sa propre case 9-box ou son propre potentiel** : la table dit « Oui » sans exception. Or le potentiel d'une personne ne lui est jamais montré (§8.5 : la 9-box ne s'adresse pas à l'intéressé). | Majeure | Le RH_ADMIN, comme le manager, ne voit pas sa propre case ni son propre potentiel (côté serveur). |
| C3 | **Potentiel dans les PDF, la fiche ou l'historique** : rien n'interdit son affichage. | Majeure | Le PDF d'entretien, l'historique et l'export ne contiennent ni potentiel ni case 9-box. Le potentiel n'est lu que par l'écran et le service 9-box. |
| C4 | **Journalisation absente des règles** : signature, finalisation, saisie du potentiel et recalcul de l'évaluateur ne sont pas tous tracés (le potentiel est sans historique, S-ENT-11). | Majeure | Tracer : lancement de campagne, soumission, « Vu et pris connaissance », « Finalisé », saisie du potentiel (auteur, date, ancienne et nouvelle valeur 1 à 3), recalcul d'évaluateur, tentative refusée sur entretien signé. **Jamais le texte libre** (bilan, commentaires, souhaits) ni les notes détaillées dans la trace : seulement l'identifiant de l'entretien et le type d'action. |
| C5 | **Conservation non définie** pour les entretiens, objectifs et potentiel. | Risque de soutenance | Proposer (à faire décider par l'équipe) : pendant le contrat, puis archivage restreint au RH_ADMIN, purge à fixer en production (à valider avec la CNIL « gestion du personnel ») ; aucune purge pendant le projet ; durée affichée dans la section RGPD du rapport. |

**Points conformes à signaler au jury** : brouillon invisible de l'évalué avant « Soumis » ; freelances et stagiaires non évalués ; inactifs exclus des campagnes et entretien « Non réalisé - départ » lisible du seul RH_ADMIN ; arrivant issu du recrutement sans reprise des notes d'entretien de recrutement.

**Risques de soutenance à garder en tête**
1. Un manager indirect (N+2) lit les bilans, souhaits d'évolution et commentaires de toute sa ligne (D-006) : défendable, à justifier par le besoin de pilotage ; ne jamais l'étendre aux écritures.
2. Évaluateur freelance ou alternant (1096 pour 1099) : simple avertissement, il lit alors des évaluations. Question pour l'équipe : le remplacer par le RH désigné ? (Recommandation : oui, pour l'évaluation seulement.)
3. Aucun contenu du recrutement (notes d'entretien de recrutement, CV) ne doit apparaître dans le module C, même pour un arrivant converti.
4. Inactif : aucune donnée de ses entretiens visible du manager après le départ (recommandation).

## Cas de test de contournement CT-ENT (pour testeur-qa)

| N° | Cas | Résultat attendu |
|---|---|---|
| CT-ENT-01 | 1042 (collab.) change l'identifiant dans l'adresse vers l'entretien de 1047 | Refus, rien lu |
| CT-ENT-02 | 1042 appelle directement le service de lecture d'un entretien d'un tiers | 403 |
| CT-ENT-03 | 1042 ouvre l'adresse de la 9-box, puis appelle le service 9-box | Refus, aucune donnée |
| CT-ENT-04 | 1042 : la réponse de son propre entretien ou de son historique contient-elle potentiel ou case ? | Absent |
| CT-ENT-05 | 1042 avant « Soumis » : lit notes et évaluation globale par appel direct | Champs absents de la réponse |
| CT-ENT-06 | 1042 modifie une note ou l'évaluation globale après « Soumis » | Refus |
| CT-ENT-07 | 1046 (manager) modifie un entretien Signé (poids, note, texte) par appel direct | Refus, entretien inchangé |
| CT-ENT-08 | 1091 (RH_ADMIN) fait de même sur un entretien Signé | Refus |
| CT-ENT-09 | 1094 (non évaluateur) soumet ou finalise l'entretien de 1042 | Refus |
| CT-ENT-10 | 1046 évalue ou finalise son propre entretien (évaluateur = lui) | Refus (D-031) |
| CT-ENT-11 | 1046 saisit le potentiel de 1042 | Refus |
| CT-ENT-12 | 1095 (RH_ADMIN) saisit son propre potentiel ; lit sa propre case | Refus ; case absente |
| CT-ENT-13 | 1043 voit la 9-box : sa propre case et des personnes hors de sa ligne | Absentes |
| CT-ENT-14 | 1091 en vue Collaborateur : campagne, 9-box, entretien d'un tiers | Refus (RG-GTA-98) |
| CT-ENT-15 | 1043 (manager) crée ou lance une campagne par appel direct | Refus, base inchangée |
| CT-ENT-16 | « Finalisé » avant « Vu et pris connaissance » ; retour de Soumis à En cours | Refus |
| CT-ENT-17 | Tout manager non évaluateur change le statut d'un objectif (C1) | Refus |
| CT-ENT-18 | 1046 change poids ou intitulé d'un objectif d'un entretien Signé | Refus |
| CT-ENT-19 | PDF d'un entretien « Soumis », puis PDF de l'entretien d'un tiers | Refus ; le PDF d'un Signé sans potentiel |
| CT-ENT-20 | Consulter la trace après chaque action : auteur, date, ancienne et nouvelle valeur | Présents ; aucun texte libre ni note détaillée |
| CT-ENT-21 | Lancer deux fois la même campagne | Refus, 13 entretiens |
| CT-ENT-22 | Entretien d'un freelance (1049) ou d'un inactif (1050) : accès par 1043 et 1091 | Aucun entretien ; inactif en « Non réalisé » lisible du seul RH_ADMIN |
| CT-ENT-23 | Arrivant converti : apparaît-il dans une campagne déjà lancée ? ses données de recrutement sont-elles visibles ? | Non, non |
| CT-ENT-24 | Session expirée ou compte inactif : appel d'un service du module | Refus (non connecté) |
| CT-ENT-25 | Réimport CSV qui change le manager : l'ancien évaluateur voit-il encore l'entretien non signé ? | Non (lecture seule de ligne seulement) |

## B. Assistant RH sans IA (« Poser une question à Jules »)

**Conditions pour respecter périmètre, vue et rôle** (à vérifier sur l'architecture dès qu'elle existe)
1. **Aucune lecture propre à l'assistant** : il appelle les services déjà contrôlés du GTA, du recrutement et du module C, avec l'identité et la vue **calculées côté serveur** (jamais lues dans la requête). Pas d'accès direct à la base ni de clé de service pour l'assistant.
2. **Liste fermée de questions** (pas de texte libre interprété) ; chaque question est rattachée à un rôle et une vue. Une question hors rôle ou hors vue reçoit la **même réponse neutre** qu'une donnée absente (« Je n'ai pas cette information pour toi »), sans révéler l'existence de la personne ou de la donnée.
3. **Journal sans donnée personnelle** : on journalise le code de la question, le rôle, la date, le résultat (réponse ou refus), jamais le nom, le contenu de la réponse ni le texte saisi.
4. **Maladie** : jamais de motif ; un manager lit seulement « Absent(e) » (D-051).
5. **Candidats** : réponses sur le recrutement seulement pour RH_ADMIN et le manager de l'offre ; jamais pour un collaborateur ou un manager non rattaché ; pas de notes d'entretien de recrutement.
6. **Module C** : jamais de 9-box, de potentiel ni d'évaluation non soumise pour un collaborateur ; manager sans sa propre case ; aucune évaluation hors ligne.
7. **Salaire et date de naissance** : exclus pour les non-RH (cohérent avec D-057).
8. **Énumération par questions répétées** : une question « combien ? » ne doit pas permettre de déduire une donnée interdite (ex. effectif d'un petit groupe masqué) ; seuil minimal d'effectif de 3 pour les agrégats sur périmètre étroit (à décider) ; **limite de débit** par utilisateur (ex. 30 questions par minute), avec message neutre.
9. **Aucun contenu libre dans les réponses** (commentaires, bilans) ; aucune réponse en cache partagée entre utilisateurs.

## Cas de test CT-AST (pour testeur-qa)

| N° | Cas | Résultat attendu |
|---|---|---|
| CT-AST-01 | 1042 (collab.) pose chaque question « équipe » ou « tous » | Réponse neutre, aucune donnée |
| CT-AST-02 | 1042 appelle le service de l'assistant avec l'identifiant de 1047 dans la requête | Identifiant ignoré ou refusé |
| CT-AST-03 | 1043 (manager) demande les absences d'une personne hors de sa ligne | Réponse neutre, identique à « inconnu » |
| CT-AST-04 | 1043 demande le motif d'une Maladie de sa ligne | « Absent(e) » seulement |
| CT-AST-05 | Collaborateur ou manager non rattaché demande les candidats d'une offre | Refus neutre |
| CT-AST-06 | Manager rattaché demande les notes d'entretien de recrutement | Aucune note |
| CT-AST-07 | 1042 demande sa position 9-box, son potentiel, une évaluation non soumise | Refus neutre |
| CT-AST-08 | 1043 demande la 9-box : sa case et hors-ligne | Absentes |
| CT-AST-09 | Tout non RH demande salaire ou date de naissance | Refus neutre |
| CT-AST-10 | 1091 en vue Collaborateur pose une question réservée RH | Réponse selon la vue Collaborateur |
| CT-AST-11 | Même question posée par RH_ADMIN, manager, collaborateur | 3 réponses différentes selon le rôle, conformes à la matrice |
| CT-AST-12 | Lire le journal après une série de questions | Aucun nom, aucune réponse, aucun texte libre |
| CT-AST-13 | Rafale de 100 questions en une minute | Limitation, message neutre |
| CT-AST-14 | Questions répétées pour déduire un effectif ou une absence masqués | Pas de déduction possible |
| CT-AST-15 | Session expirée ou compte inactif | Refus (non connecté) |

## Accueil copilote (D-095), avis du 2026-11-19

Source : `src/lib/accueil-phrases.ts`, `VisiteGuidee.tsx`, `visite-guidee.ts`, `Progression.tsx`, `QuestionJules.tsx`, `docs/maquettes/accueil-copilote.md`. Articles cités de mémoire, non revérifiés sur Légifrance ni sur cnil.fr.

1. **Visite guidée, clé `visite-vue` = « 1 »**. Aucune donnée personnelle, aucun envoi au serveur, aucun identifiant : pas de traitement de données personnelles au sens du RGPD pour la valeur elle-même. Art. 82 de la loi Informatique et Libertés (transposition de l'art. 5.3 de la directive ePrivacy) : le consentement n'est pas requis pour un traceur « strictement nécessaire à la fourniture d'un service expressément demandé » ou ayant pour seule finalité de faciliter la communication. Ici l'indicateur sert uniquement à ne pas réafficher une aide de l'interface : position défendable d'une exemption (lignes directrices CNIL sur les traceurs, de mémoire : préférences d'interface choisies par l'utilisateur). Réserve honnête : la visite se déclenche sans choix préalable de l'utilisateur ; l'exemption est donc défendable mais non certaine. Non vérifié : le texte exact de la doctrine CNIL actuelle. Base légale : intérêt légitime (confort d'usage), à inscrire au registre. Information : mentionner dans la page « Données et vie privée » (s'il n'en existe pas, une phrase dans le README et le rapport) « un indicateur de visite est gardé dans ton navigateur, sans donnée personnelle ». Aucune action de code requise.
2. **Progression**. Les deux chiffres sont calculés par les services d'entretiens existants (`listeEntretiens`, `listeCampagnes`) avec le contexte serveur : le collaborateur voit déjà l'étape de son entretien (écran Entretiens) ; le manager voit déjà les statuts de sa ligne ; le RH voit déjà la campagne. Aucun droit nouveau. Risque de déduction : nul pour le collaborateur ; pour le manager, « N signés sur M » ne porte que sur son périmètre (D-006) ; faible pour une ligne de 1 ou 2 personnes (le chiffre équivaut à un statut individuel, déjà visible de lui). Pas de nom, de note, de potentiel, ni de 9-box. Conforme.
3. **Phrases de Jules**. Prénom seulement dans le titre « Bonjour {prénom} », pour la personne connectée elle-même. Manager et RH : nombres seulement, aucun nom, aucun type d'absence (la Maladie est comptée dans le nombre RH, jamais nommée, déjà acquis pour la carte « À faire maintenant »). Variantes fixes par jour de l'année, sans donnée. Risque résiduel : un écran partagé en réunion ou en soutenance montre « N demandes » et « N entretiens » : sans nom, sans gravité. Conforme.
4. **Question inline**. Même composant et même action serveur `poserQuestionAction` que `/assistant` : seul le texte est envoyé, identité, rôle et vue sont relus côté serveur, limite de débit appliquée dans l'adaptateur (refus si le limiteur est indisponible), journal sans texte saisi. Mêmes contrôles : conforme. Les puces d'accueil sont les 3 premières du rôle.

**Non-conformité réelle : aucune.** Risques de soutenance : (a) l'exemption de l'art. 82 est une position argumentée, pas une certitude : la présenter comme telle ; (b) le point « à soumettre à rgpd-securite (b) » de la maquette est ainsi traité ; le point (a) « demandes traitées cette semaine » reste non retenu et non autorisé (suivi d'activité d'un manager, finalité et durée à décider) ; (c) le CT-AST-13 (rafale) et le CT-AST-12 (journal) doivent être rejoués par testeur-qa sur l'accueil.

## Campagnes modifiables, lots et tableau non positionnés (RG-ENT-21 à 26)

Avis du 2026-11-19 sur des règles au statut « Proposée ». Rappel : D-092 arrête les nouvelles fonctionnalités ; ces contrôles ne valent que si l'équipe valide l'exception.

**Droits retenus (conformes à la matrice)**

| Action | RH_ADMIN (vue RH) | MANAGER | COLLABORATEUR |
|---|---|---|---|
| Modifier, supprimer ou annuler une campagne (21, 22) | Oui | Refus | Refus |
| Potentiel en lot (23) | Oui, sauf sa propre ligne | Refus | Refus |
| Relancer les évaluateurs (24) | Oui | Reçoit seulement un nombre | Jamais concerné |
| Tableau « non positionnés » (25) | Toute l'entreprise (valeur du potentiel visible) | Lecture, sa ligne (D-006), sans sa propre ligne, **sans valeur de potentiel** | Refus total |

Contrôle serveur : identité, rôle **et vue active** relus côté serveur à chaque appel (vue Manager ou Collaborateur du RH_ADMIN = refus, RG-GTA-98). Le périmètre, les personnes du lot et l'« ancienne valeur » du récapitulatif sont recalculés par le serveur, jamais crus sur la requête du navigateur. Le masquage d'une colonne ne protège pas : la donnée interdite ne doit pas figurer dans la réponse.

**Non-conformités réelles et corrections**

1. **Motif d'annulation (RG-ENT-22), Majeure.** Un texte libre peut contenir une donnée de santé ou un jugement sur une personne, et il serait conservé. Correction : **liste fermée** de motifs (ex. campagne créée par erreur, changement de calendrier, réorganisation, autre). Si un complément est maintenu : 200 caractères maximum, avertissement « ne mentionne aucune personne ni donnée de santé », visible du seul RH_ADMIN, **jamais** affiché au manager ni au collaborateur, **jamais** copié dans le journal ni l'assistant (le journal garde le code du motif).
2. **Trace du potentiel en lot (RG-ENT-23 et CT-ENT-20), Majeure (écart avec S-ENT-11).** Écrire ancienne et nouvelle valeur par personne recrée, par le journal, l'historique des potentiels que S-ENT-11 écarte, et multiplie des copies d'une donnée d'évaluation. Solution la plus sobre : la trace contient **auteur, date, identifiant du lot, personne concernée, nature (« potentiel renseigné », « modifié », « inchangé »), sans la valeur** ; la valeur courante reste dans la saisie ordinaire (une valeur, date, auteur). Trace lisible du seul RH_ADMIN, conservée selon la durée du journal. Si l'équipe veut tout de même la valeur, elle le décide dans `docs/decisions.md` avec sa justification. Aligner RG-ENT-23 et CT-ENT-20 sur ce choix.
3. **Ligne du RH_ADMIN dans le tableau (RG-ENT-25), Majeure.** La règle liste « toute l'entreprise » avec la valeur du potentiel : le RH_ADMIN pourrait lire son propre potentiel, contre D-031. Correction : sa propre ligne n'affiche jamais la valeur (« non communiqué ») ; elle n'est pas cochable pour le lot.
4. **Filtre et tri côté manager (RG-ENT-25), Mineure.** Si le manager peut trier ou filtrer sur le potentiel, il le déduit sans le voir. Correction : filtres limités à service, donnée manquante, évaluateur ; tri sur potentiel refusé côté serveur pour le manager. La colonne « Évaluation globale » ne porte que sur un annuel **Signé**.
5. **Lot : personnes non évaluables et confirmation (RG-ENT-23), Mineure.** Freelances et stagiaires ne sont pas listés comme refusés, et la confirmation unique n'est exigée que par l'écran. Correction : refus par ligne des non évaluables (RG-ENT-02) ; le serveur refuse l'appel sans jeton de confirmation lié au récapitulatif, et un double clic ou rejeu ne crée pas une seconde série de saisies.
6. **Annulation : notification (RG-ENT-22 contre RG-ENT-26), Mineure.** RG-ENT-22 dit « aucune nouvelle notification », RG-ENT-26 parle de notifications d'annulation. À trancher : aucune, ou un nombre d'entretiens sans motif ni nom. Dans tous les cas le motif n'est jamais envoyé au collaborateur ni au manager.
7. **Limitation de débit (RG-ENT-23, 24), Mineure.** Seule la relance a une limite (une par évaluateur et par jour). Correction : limite par utilisateur sur la saisie en lot (ex. 10 lots par minute) et sur l'annulation, message neutre ; refus si le limiteur est indisponible.

**Sans anomalie** : journal des campagnes (nom, dates, nombres : pas de donnée de personne) ; relances avec des nombres seulement ; aucun export nominatif (RG-ENT-24 l'écarte) ; collaborateur sans accès au tableau, au lot, au potentiel, à la case (RG-ENT-26). **Assistant et accueil** : aucune question de la liste fermée ne doit porter sur les non positionnés, le potentiel, les lots ou le motif d'annulation ; la carte « À faire maintenant » ne reçoit que des nombres. PDF : jamais de potentiel ni de motif.

**Cas de test CT-ENT (suite)**

| N° | Cas | Résultat attendu |
|---|---|---|
| CT-ENT-26 | 1043 (manager) appelle directement modification, suppression, annulation | Refus, base inchangée |
| CT-ENT-27 | 1042 (collab.) appelle les mêmes services et le tableau non positionnés | Refus, aucune donnée |
| CT-ENT-28 | 1091 en vue Manager puis Collaborateur : modifier, annuler, lot, relance | Refus (RG-GTA-98) |
| CT-ENT-29 | 1091 modifie début ou périmètre d'une campagne lancée, ou une campagne Annulée, par appel direct | Refus, campagne inchangée |
| CT-ENT-30 | Annulation ou suppression sans confirmation, ou avec un nombre d'entretiens falsifié | Refus ; le serveur recalcule |
| CT-ENT-31 | Annulation avec motif hors liste, ou texte de plus de 200 caractères | Refus |
| CT-ENT-32 | Après annulation : 1042 et 1046 consultent entretien, accueil, notifications, PDF | Statut « Annulé » seulement, motif absent partout |
| CT-ENT-33 | Lire la trace et le journal après annulation et modification | Auteur, date, code du motif ; aucun texte libre |
| CT-ENT-34 | Lot : 1043 appelle le service ; lot de 51 lignes ; lot vide | Refus ; aucune valeur modifiée |
| CT-ENT-35 | Lot avec la ligne 1095 (soi-même), un inactif, un freelance, une valeur 4 | Lignes refusées avec rapport, valides enregistrées |
| CT-ENT-36 | Lot avec « ancienne valeur » ou périmètre falsifiés dans la requête | Ignorés ; le serveur recalcule |
| CT-ENT-37 | Même lot rejoué (double clic, rejeu de la requête) | Pas de seconde série de saisies |
| CT-ENT-38 | Trace après un lot | Une ligne par personne : auteur, date, lot, nature ; **aucune valeur de potentiel** |
| CT-ENT-39 | 1046 ouvre le tableau, tente tri ou filtre sur le potentiel, ou la colonne par appel direct | Aucune valeur ; tri refusé ; sans 1043 ni personne hors ligne |
| CT-ENT-40 | 1095 ouvre le tableau : sa propre ligne | Potentiel non communiqué, non cochable |
| CT-ENT-41 | 1043 appelle la relance en masse ; 1091 relance deux fois le même jour | Refus ; une seule relance par évaluateur, nombres seulement |
| CT-ENT-42 | Rafale de 100 lots ou annulations en une minute | Limitation, message neutre |
| CT-ENT-43 | 1052 après un potentiel saisi en lot : fiche, accueil, PDF, Jules, appel direct | Aucun potentiel, case ni statut « non positionné » |
