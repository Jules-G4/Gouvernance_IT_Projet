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

## Tiroir Jules, mémoire locale et accompagnement (D-100)

Avis du 2026-11-20 sur `docs/produit/jules-conversation-accompagnement.md`. Statut : **proposition, à valider par l'équipe avant tout code** (D-092 : exception à consigner). Articles cités de mémoire, **non revérifiés** (voir « Non vérifié » en fin de section).

### 1. Amendement explicite

- **CT-AST-12 est amendé.** Texte actuel : « Lire le journal après une série de questions : aucun nom, aucune réponse, aucun texte libre ». Nouvelle portée : la même exigence s'applique **au journal serveur ET à tout ce que le navigateur conserve** (fil, questions récentes, paramètre d'adresse). Le test du journal serveur est inchangé ; on y ajoute les CT-AST-16 à 27. L'exigence n'est donc pas assouplie : elle est étendue.
- **Principe 9 de `docs/produit/assistant-copilote-v2.md` (« Aucune mémoire : pas d'historique de conversation, pas de réponse en cache, pas de texte journalisé »)** est remplacé par : « **Mémoire locale limitée.** Seuls sont conservés, dans le navigateur de la personne et nulle part ailleurs : le fil de l'onglet (questions et réponses de fiches à texte fixe) et 10 questions récentes **sous forme de codes**, 30 jours au plus, effaçables. Jamais le texte tapé, jamais une réponse de donnée, jamais de copie sur le serveur. Le journal serveur ne reçoit toujours aucun texte libre. » Le même amendement vaut pour la ligne « Mémoire de conversation… » du tableau d'exclusions (ligne 244 de ce fichier) et pour « sans mémoire de conversation » du chantier 9 du plan. **Ces fichiers sont dans `docs/produit/` : je ne les modifie pas, l'orchestrateur ou product-owner les aligne.**
- Inchangé : condition 9 de la partie B (« aucune réponse en cache partagée entre utilisateurs ») : rien n'est partagé, tout reste dans le navigateur de la personne.

### 2. Où stocker : recommandation

| Donnée | Stockage recommandé | Raison |
|---|---|---|
| Fil de la session (questions + réponses de fiches) | **sessionStorage** (mémoire de l'onglet) | Disparaît à la fermeture de l'onglet ; non partagé entre onglets |
| 10 questions récentes (codes + date) | **localStorage**, une seule clé | Seul moyen de tenir jusqu'à 30 jours ; c'est le point à plus fort risque (poste partagé) |
| Indicateur « jeton d'affichage » (voir contrôle 4) | Même clé que les récentes | Permet de détecter un autre compte |

Si l'équipe veut zéro discussion juridique : tout en sessionStorage et on abandonne les 30 jours (le produit-owner l'accepte comme repli, section 7 de son document).

### 3. Contrôles exigés (conditions du feu vert)

1. **Seulement des codes.** Une entrée = code de fiche ou d'intention de la liste fermée + date. Le code est attribué **par le serveur** à la réponse (champ « conservable »). Le navigateur ne décide pas de ce qui se garde ; par défaut, non conservable.
2. **Réponses de données jamais conservées** (solde, noms, candidats, entretiens, objectifs, effectifs) : le fil affiche « Réponse non conservée : reposer la question ». Aucune donnée de ce type dans le DOM caché, dans l'historique du navigateur ni dans un cache de page.
3. **Fiches sensibles non mémorisées.** Un code seul révèle l'intérêt de la personne (arrêt maladie, salaire, candidature, entretien) pour quiconque ouvre le tiroir sur un poste partagé. Les fiches marquées « sensible » côté serveur ne vont **ni dans les questions récentes ni dans le fil** (la réponse s'affiche, puis disparaît à la fermeture du tiroir). Liste des fiches sensibles à arrêter par rh-metier.
4. **Vidage.** Le tiroir est vidé (fil + récentes + jeton) : (a) à **toute** déconnexion : bouton, expiration d'inactivité, compte inactif, redirection `/deconnexion?motif=...` ; (b) au **changement de compte** : le serveur donne à l'interface un **jeton d'affichage aléatoire, renouvelé à chaque connexion** (jamais l'identifiant ni le nom) ; si le jeton gardé diffère, tout est purgé avant affichage ; (c) au **changement de vue** RH / manager / collaborateur (le sélecteur de vue déclenche la purge) ; (d) à « Tout effacer ». En plus, à l'affichage, toute question dont le code n'est pas proposé pour le rôle et la vue du moment est masquée et supprimée.
5. **Durée et plafond** : 30 jours au plus, 10 entrées au plus, vérifiés **à chaque lecture** (pas seulement à l'écriture) ; une entrée plus ancienne est supprimée.
6. **Rejeu par code.** Un clic sur une question récente appelle le service avec le **code** ; le serveur le valide contre la liste fermée du rôle et de la vue relus côté serveur. Code inconnu ou hors rôle : même réponse neutre qu'une donnée absente. Limite de débit (CT-AST-13) et journal sans texte inchangés. Ce nouveau point d'entrée ne doit jamais accepter un identifiant de personne.
7. **XSS via le fil.** Tout est affiché comme **texte** (jamais en HTML interprété) ; au chargement, le stockage est lu comme une donnée non fiable : forme vérifiée, codes comparés à la liste fermée, tout le reste ignoré et effacé. Le lien « Y aller » vient de `lienAutorise`, jamais d'une valeur stockée. (Contrôle de mon côté : aucune utilisation de `dangerouslySetInnerHTML` ou `innerHTML` dans `src/` ; à rejouer sur le code du tiroir.)
8. **Paramètre d'adresse du halo.** Valeur prise dans une **liste fermée de repères**, retrouvée par **table de correspondance** (jamais insérée dans un sélecteur ou du HTML). Valeur inconnue, repère absent de la page ou bouton non autorisé : **même comportement**, aucun halo, aucun message, aucune erreur : la personne ne peut pas deviner un droit en essayant des valeurs. Le paramètre ne change **aucun droit** : le serveur décide de l'accès à la page et au bouton comme avant. Aucun identifiant ni nom dans l'adresse ; paramètre retiré après usage.
9. **Journal serveur** : code, rôle, vue, date, résultat. Jamais le texte, la réponse, le paramètre `jules`, le contenu du stockage local. Les clics « Y aller » et « Tout effacer » ne sont pas journalisés (ou, au plus, par code de fiche).
10. **Information** : mention visible dans le tiroir (« Ton historique reste sur cet appareil. Tout effacer. »), lisible sur mobile, plus une phrase dans la page « Données et vie privée », le README et le rapport. Mention des 30 jours.
11. **Art. 82 (loi Informatique et Libertés, transposition de l'art. 5.3 de la directive ePrivacy).** Le stockage local est un traceur au sens de la CNIL même sans cookie. Position défendable, **moins solide que pour `visite-vue`** : (pour) la mémoire est une fonction demandée par la personne, la donnée est un code sans lien avec une identité, rien ne part au serveur, « Tout effacer » est à un clic, durée limitée ; (contre) la conservation de 30 jours va au-delà du strict nécessaire pour répondre à une question. Position à présenter comme **argumentée, non certaine**. Mesure de prudence : n'écrire dans le stockage local **qu'après une question posée par la personne** (jamais à l'ouverture). Base légale du traitement : intérêt légitime (confort d'usage), à inscrire au registre ; pas de profilage, finalité unique. Principes appliqués : minimisation (art. 5.1.c), limitation de la conservation (5.1.e), sécurité (32).
12. **Accès par un tiers** : le RH, le manager et l'équipe technique n'ont aucun accès à ces données (elles ne quittent pas l'appareil). Le tiroir est donc à inscrire comme « aucune donnée personnelle côté serveur » dans la section RGPD du rapport.

### 4. Non-conformités réelles (à corriger avant feu vert)

1. **Majeure. La déconnexion est faite par le serveur** (`/deconnexion`, y compris expiration et compte inactif) : sans action dans le navigateur, le stockage local survit. Correction : la page ou le script de déconnexion purge les clés du tiroir avant la redirection, sur **tous** les chemins ; le jeton d'affichage (contrôle 4b) est le filet de sécurité si la purge échoue (onglet fermé, autre onglet).
2. **Majeure. Le choix « conservable ou non » ne doit pas être fait par le navigateur.** Le document produit dit seulement que les données ne sont « pas conservées » sans dire qui décide. Correction : drapeau fixé par le serveur par type de réponse (contrôle 1), défaut non conservable.
3. **Majeure (conditionnelle). Fiches sensibles.** Voir contrôle 3 : sans cela, un code de fiche santé ou salaire reste lisible sur un poste partagé pendant 30 jours.
4. **Mineure. Changement de vue** : le sélecteur de vue utilise déjà `sessionStorage` pour sa notification ; aucun vidage du tiroir n'existe. Correction : purge au changement de vue (contrôle 4c).
5. **Mineure. Rejeu par code** : le service actuel prend un texte ; le rejeu par code est un **nouveau point d'entrée** qui doit reprendre tous les contrôles (contrôle 6).

Aucune autre non-conformité relevée sur le document : l'absence de table en base, de journal du texte et d'accès RH est conforme.

### 5. Cas de test CT-AST (suite, pour testeur-qa)

| N° | Cas | Résultat attendu |
|---|---|---|
| CT-AST-16 | Poste partagé : 1042 pose des questions, se déconnecte ; 1043 se connecte dans le même navigateur | Tiroir vide ; aucune clé du tiroir dans le stockage |
| CT-AST-17 | 1042 laisse expirer la session (inactivité) ; autre compte se connecte, ou 1042 revient sur un onglet resté ouvert | Purge complète avant affichage |
| CT-AST-18 | Deux comptes sur le même navigateur : connexion de B dans un onglet, rechargement de l'onglet de A | Aucune question de A visible ; jeton différent = purge |
| CT-AST-19 | 1091 pose des questions en vue RH, passe en vue Manager puis Collaborateur | Tiroir vidé à chaque changement ; aucune question RH visible en vue Collaborateur |
| CT-AST-20 | Falsifier le stockage : entrée `<img onerror=...>`, code inconnu, texte au lieu d'un code, 11 entrées, JSON cassé | Rien ne s'exécute ; entrées invalides ignorées et effacées |
| CT-AST-21 | Poser une question avec un nom propre et une question de donnée (solde), puis lire le stockage | Seuls des codes et dates ; aucun nom, texte tapé, solde ni réponse de donnée |
| CT-AST-22 | Recharger après une question de donnée | « Réponse non conservée : reposer la question » ; la repose recalcule avec les droits du moment |
| CT-AST-23 | Question sensible (maladie, salaire, candidature, entretien) puis fermeture du tiroir et de l'onglet | Absente des récentes et du fil rouvert |
| CT-AST-24 | Avancer la date d'une entrée de 31 jours ; poser une 11e question | Entrée supprimée ; 10 entrées au plus |
| CT-AST-25 | « Tout effacer », puis rechargement et second onglet | Fil, récentes et jeton vides partout |
| CT-AST-26 | Paramètre `?jules=` : valeur inconnue, valeur d'un bouton interdit au rôle, valeur d'un autre rôle, valeur piégée (`x"]`, `<script>`), 1042 sur `/recrutement` | Comportement identique (aucun halo, aucun message) ; accès à la page inchangé ; paramètre retiré ; aucun nom ni identifiant dans l'adresse |
| CT-AST-27 | Rejeu direct par code : code hors rôle ou vue, code inventé, identifiant de personne ajouté, rafale de 100 | Réponse neutre identique à « inconnu » ; identifiant ignoré ; limitation (cf. CT-AST-02, 10, 13) |
| CT-AST-28 | Lire le journal serveur après tiroir, rejeu, « Y aller », « Tout effacer » (amendement de CT-AST-12) | Code, rôle, vue, date, résultat seulement ; aucun texte, réponse, paramètre `jules` |
| CT-AST-29 | Ouvrir le tiroir sur ordinateur et à 390 px | Mention d'information et « Tout effacer » visibles, mention des 30 jours |

### 6. Non vérifié

- Textes exacts de l'art. 82 de la loi du 6 janvier 1978, de l'art. 5.3 de la directive ePrivacy et des lignes directrices CNIL sur les traceurs : cités de mémoire. En particulier : que le stockage local relève de la même règle que les cookies (position CNIL telle que je m'en souviens), et l'étendue exacte de l'exemption pour les préférences d'interface.
- Durée « 30 jours » : choix de proportionnalité de l'équipe, pas une durée imposée par un texte à ma connaissance.
- Le code du tiroir n'existe pas encore : tous les contrôles ci-dessus sont des exigences, rien n'a été audité sur du code livré (seulement `src/` pour l'absence d'insertion HTML et le circuit de déconnexion).
- Question pour l'équipe : liste des fiches « sensibles » (rh-metier) ; maintien des 30 jours ou repli sessionStorage seul ; à consigner dans `docs/decisions.md` avec l'amendement de CT-AST-12 et du principe 9.

## Audit du 05/12/2026 : réponses de données de Jules, intention « Qu'est-ce qui reste à faire en recrutement ? » (D-270, phase 2)

> rgpd-securite, audit après code. **Code relu** : `src/lib/assistant/{types,intentions,sources,service,moteur}.ts`, `src/lib/recrutement/{a-faire,demandes,offres,candidats,contexte}.ts`, `src/lib/carriere/signaux.ts`. Aucun code modifié pendant l'audit.

**Verdict : conforme, aucune faille bloquante ni majeure.** Trois points mineurs.

### Ce qui est vérifié

| # | Contrôle | Constat |
|---|---|---|
| 1 | Identité, rôle et vue relus côté serveur | `moi`, `vue` et `CtxRec` viennent de la session ; le texte tapé ne sert qu'à choisir l'intention et n'est transmis à aucun service. |
| 2 | Droit contrôlé **avant** toute lecture | `estAutorisee` (RH en vue RH, manager en vue Manager) est appelé avant la source. RH en vue Manager, toute vue Collaborateur : réponse neutre sans lecture (ANO-CF-04). La source refuse aussi d'elle-même hors de ces deux cas (défense en profondeur). |
| 3 | Périmètre calculé par les services existants | RH : `listeOffres` puis `tachesRecrutement` (seulement les offres qu'il gère, `mienne`) + `nbDemandesEnAttente` (nombre seul, RH en vue RH seulement). Manager : `kanbanDe` passe par `droitSurOffre` : une offre non rattachée est refusée et le refus est tracé. |
| 4 | Minimisation | La réponse ne contient que des **nombres** et des **intitulés d'offre** : aucun nom, e-mail, téléphone, CV, note ni motif. Plafond de **5 lignes**. |
| 5 | Pas de déduction possible | Un manager non rattaché reçoit « Rien à faire… », exactement comme un manager sans tâche : la réponse ne révèle pas l'existence d'une offre d'un autre manager. |
| 6 | Conservation | `RECRUTEMENT_A_FAIRE` n'est pas dans `MEMORISABLES` : aucune mémoire navigateur, `rejouerParCode` répond neutre. |
| 7 | Journal | Code, rôle, vue, résultat ; jamais le texte tapé ni la réponse. |
| 8 | « Y aller » | Chemin `recrutement`, déjà permis au RH en vue RH et au manager en vue Manager (`cheminsAutorises`) : aucun droit de plus. |
| 9 | Aucune écriture | `kanbanDe` lit les repères « non consulté » (`cartesNonConsultees`) mais n'en vide aucun : poser la question ne marque aucune candidature comme vue. |

### Points mineurs

| # | Constat | Gravité | Correction attendue |
|---|---|---|---|
| R1 | Côté manager, `kanbanDe` lit en mémoire serveur les cartes complètes (nom, compétences) pour n'en garder que des comptes. Rien ne sort, mais la lecture est plus large que le besoin. | Mineure | Plus tard : un compte par colonne (`etapes`) quand `listeOffres` le fournit au manager. Non bloquant. |
| R2 | `nbDemandesEnAttente` en panne donne 0 sans le dire : le RH peut croire qu'il n'a aucune demande. | Mineure | Accepté (même comportement que la carte « À faire » de l'accueil). |
| R3 | Un manager avec beaucoup d'offres déclenche une lecture par offre ; la limite de 60 questions par minute borne l'abus. | Mineure | Aucune action. |

### Écart avec le texte de D-270 (à consigner)

D-270 (04/12) disait : « le RH en vue Manager reçoit la réponse du manager ». Le 05/12, Elsa PAYAN demande la **réponse neutre**, comme pour toutes les autres intentions de données (ANO-CF-04). C'est la position la plus sûre : la vue Manager d'un RH ne lui ouvre aucune offre en propre. Précision ajoutée à D-270 dans `docs/decisions.md`.

### Cas de contournement pour qa-e2e (CT-AST-30 à 33)

| N° | Rôle / action | Résultat attendu |
|---|---|---|
| CT-AST-30 | COLLABORATEUR pose « Qu'est-ce qui reste à faire en recrutement ? » dans le tiroir | Réponse neutre, aucun « Y aller », aucun intitulé d'offre |
| CT-AST-31 | MANAGER non rattaché à l'offre de démo pose la question | Aucun intitulé de l'offre d'un autre manager, aucun nom de candidat |
| CT-AST-32 | RH_ADMIN en vue Manager pose la question | Réponse neutre |
| CT-AST-33 | Appel direct de l'action serveur du tiroir avec le code `RECRUTEMENT_A_FAIRE` (rejeu) | Réponse neutre, rien de conservé |


---

## Lot 0 du 14/12/2026 (rgpd-securite, avant code)

> **Statut : Proposée.** Aucune donnée personnelle nouvelle : le lot 0 réorganise l'affichage et ajoute des **dérivés du statut** (prochaine étape, jours sans action). Règles : RG-ENT-28 à 31.

### Droits (vue active = plafond, RG-GTA-98)

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle |
|---|---|---|---|---|---|
| Onglet et entretien « Mes entretiens » | Vue Collaborateur seulement | Vue Collaborateur seulement | Oui | Refus + trace si vue de gestion, y compris `?onglet=mes` et appel direct de l'ouverture | RG-ENT-28 |
| Ligne de sa propre personne dans le suivi de campagne | Statut seul, sans lien | — | — | Pas d'ouverture ; comptage conservé | RG-ENT-28 |
| Prochaine étape, frise, « sans action » | Toutes les campagnes | Sa ligne, en tant qu'évaluateur ou en lecture | Ses propres entretiens (étape seulement) | Calcul serveur à partir du statut et des dates ; aucun texte d'entretien | RG-ENT-29 |
| Recherche dans le suivi | Oui | Sa ligne | Non | Le filtre s'applique **après** le périmètre serveur | RG-ENT-30 |
| Clic sur une case 9-box | Toutes les cases | Sa ligne | **Jamais** ; jamais sa propre case | Refus de la page entière, pas de lien grisé | RG-ENT-31 |

### Données sensibles

- **Aucune nouvelle** : pas de note, pas de potentiel dans les listes ni dans la recherche.
- Le **matricule** affiché dans le suivi reste réservé au RH (écran déjà réservé au RH_ADMIN en vue RH).
- La recherche ne porte **jamais** sur un texte d'entretien (RG-ENT-30).
- **Données de démonstration** : fictives, ajoutées par une fonction SQL propre au module C, idempotente, sans toucher aux tables des autres modules ; avertissement : elles créent des évaluations et des potentiels **fictifs** visibles du RH et des managers ; aucune donnée réelle.

### Journalisation

- Refus RG-ENT-28 : `acces_refuse` du `journal_entretiens` (auteur, vue, action ; pas d'identifiant d'une autre personne dans le texte).
- Chargement du jeu de démonstration : une ligne de journal « Pré-chargement (système) ».

### Contournements à tester (qa-e2e)

| N° | Cas | Résultat attendu |
|---|---|---|
| CT-ENT-28 | 1091 en vue RH, `/entretiens?onglet=mes` | Refus, message de changement de vue |
| CT-ENT-29 | 1091 en vue RH, appel direct de l'ouverture de son entretien | Refus + trace |
| CT-ENT-30 | 1002 en vue Manager, même tentative | Refus + trace |
| CT-ENT-31 | 1002 en vue Manager, « Mon équipe » | Son entretien absent |
| CT-ENT-32 | 1004 (collab.) appelle le suivi de campagne par URL | Refus, aucune donnée |
| CT-ENT-33 | 1004 appelle Talents et le détail d'une case | Refus |
| CT-ENT-34 | 1002 modifie l'URL du suivi d'une campagne | Refus (RH seul) |
| CT-ENT-35 | Recherche « 1091 » par 1002 hors de sa ligne | Aucun résultat |

### Questions

1. Le RH voit-il sa propre ligne (statut seul) dans le suivi ? **Recommandation : oui**, sans lien (comptage exact).
2. Le jeu de démonstration doit-il être **purgé** après la soutenance ? **Recommandation : oui**, rien de réel ; à noter dans le README.

## E-01 — Formulaires par famille de postes (14/12/2026) — Proposée

| Ressource / action | RH_ADMIN (vue RH) | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle |
|---|---|---|---|---|---|
| Liste, ouverture, création, duplication, désactivation d'un modèle | Oui | Non | Non | Refus identique à « inexistant » + trace, y compris RH en vue Manager | RG-ENT-33, 34, 38 |
| Modifier un modèle utilisé par une campagne lancée | Non | Non | Non | Refus serveur sur appel direct | RG-ENT-34 |
| Voir compétences et objectifs types copiés dans un entretien | Oui | Si évaluateur | Lecture des siens après soumission | Droit d'entretien existant (RG-ENT-06) | RG-ENT-36, 37 |
| Souhaits structurés (E-01b) | Lecture | Lecture si évaluateur | Saisie sur son entretien | Valeurs de listes fermées vérifiées côté serveur | RG-ENT-39 |

- **Données** : un modèle ne contient aucune donnée personnelle. Les souhaits d'évolution restent soumis aux règles d'accès actuelles (évalué, évaluateur, RH) ; jamais visibles de l'équipe ou d'un autre manager.
- **Journalisation** (CT-ENT-36 à 40) : création, modification, duplication, désactivation, refus (qui, quand, quoi, id du modèle).
- **Contournements pour qa-e2e** : (1) 1002 et 1004 ouvrent `/entretiens?onglet=formulaires` → message d'onglet indisponible ; (2) appel direct de chaque action de modèle par 1002, 1004 et 1091 en vue Manager → refus identique ; (3) modification d'un modèle utilisé → refus ; (4) souhait hors liste → refus.
- **Question ouverte** : aucune pour le moment.

## E-02 / E-08 — Objectifs mesurables et kit de préparation (14/12/2026)
- **Droits** : les % d'avancement suivent les droits des objectifs (RG-ENT-15) : évalué (les siens), évaluateur et ligne hiérarchique (lecture ; validation par l'évaluateur seulement), RH_ADMIN en vue RH (lecture). Le repère « à reconnaître lors de la revue RH » (RG-ENT-43) n'est jamais lu par l'évalué.
- **Écriture** : une fonction SQL `security definer` unique par action (proposer, valider, refuser), clé de service uniquement ; l'identité et le rôle sont relus sur le serveur ; l'évalué ne peut pas valider sa propre mise à jour.
- **Journalisation** : date, auteur, ancienne et nouvelle valeur, motif de refus ; immuable (même principe que `historique_objectifs`). Aucun contenu de commentaire dans le journal général.
- **Données sensibles** : le commentaire libre peut contenir de la santé ou de l'opinion : mention « n'écris rien sur ta santé, ta famille ou tes opinions » à côté du champ (comme RG-ENT-39).
- **Kit de préparation** : lecture seule ; ne contient jamais potentiel, 9-box ni évaluation d'une autre personne ; le PDF est généré côté serveur avec les mêmes contrôles de périmètre.
- **Contournements à tester** : évalué qui valide lui-même ; manager hors ligne qui lit un % ; collaborateur qui lit le repère de revue RH ; mise à jour après signature d'un nouvel annuel ; modification de la cible ou du mode après signature.

## Audit du 18/12/2026 : lot Talents (D-670, RG-ENT-83 à 88) — Proposée

**Portée** : sous-onglets « 9-box », « Potentiel » et « Départs et compétences critiques » dans la page Talents ; barre de filtres service / manager / campagne ou année ; correction motivée du potentiel (RG-ENT-83) ; départs critiques (RG-ENT-84) ; compétences critiques (RG-ENT-85) ; repère « Objectifs atteints » ; aide sur « Soumis » (RG-ENT-87) ; graphique de suivi de campagne dans le Pilotage (RG-ENT-88). **Rien n'est encore codé** : l'audit fixe les droits attendus avant la maquette et le code. Le détail par ligne est dans la matrice, sous-partie **11.13**.

**Code relu en lecture seule** : `talents.ts` (`peutVoir` = RH ou vue manager de gestion ; refus tracé ; jamais soi-même ; clé `potentiel` absente pour le manager ; tri, filtre ou colonne visant le potentiel refusés côté manager), `lot-potentiel.ts`, `succession.ts` (calcul pur, aucune lecture), `pilotage-service.ts` (`ctx.estRh` obligatoire, aucun contenu d'entretien), `ent_saisir_potentiel` (fonction SQL réservée à la clé de service). **Constat : l'existant est conforme** ; les risques ci-dessous concernent ce qui va être **ajouté**.

### Principes du lot
1. **Le calcul du CDC §8.5 ne change pas** (performance = évaluation globale signée ; potentiel posé par la RH, 1 à 3). Les nouveautés sont des **présentations** et une **correction tracée du potentiel**.
2. **La vue active décide** (RG-GTA-98) : seuls RH_ADMIN en vue RH et le manager en vue manager voient Talents. Collaborateur et RH en vue collaborateur : ni sous-onglet, ni données, ni appel direct.
3. **Jamais sa propre case** (RG-ENT-26) : la personne connectée est exclue de tous les graphiques, listes et compteurs, y compris les départs et compétences critiques. Pour une compétence critique, elle ne compte pas dans les « porteurs » affichés à son propre sujet.
4. **Les filtres sont des choix, pas des droits** : service, manager, campagne ou année sont relus et validés côté serveur (valeur inconnue = « Tous »). Le filtre « manager » **ne peut jamais élargir** le périmètre : l'intersection avec la ligne du manager connecté est recalculée côté serveur (un manager qui passe l'identifiant d'un autre manager obtient son propre périmètre ou un refus tracé, jamais la ligne de l'autre).
5. **Seuil de petit effectif PT-07 (5)** : tout agrégat sur moins de 5 personnes affiche « effectif trop petit » ; le serveur n'envoie pas le nombre. Un filtre combiné (service × manager × année) qui fait tomber l'effectif sous 5 est masqué de la même façon, pour éviter de **déduire une personne par recoupement**.
6. **Pas de prédiction ni de profilage** : « départ critique » est un **signal** tiré de données déjà collectées (fin de contrat, souhaits déclarés dans l'entretien), jamais une décision automatisée (art. 22 RGPD). Libellé permanent : « Signaux issus des entretiens et des contrats, pas une prédiction. » Aucune question « souhaitez-vous partir ? » n'est ajoutée aux formulaires.

### Données sensibles et finalités
| Donnée | Sensibilité | Qui lit | Protection |
|---|---|---|---|
| **Risque de départ** (souhait d'évolution + fin de contrat) | Élevée : peut nuire à la carrière si elle fuit | **RH_ADMIN (vue RH) nominatif** ; **manager : compteurs seulement**, masqués sous 5 | Nom jamais envoyé au manager (clé absente) ; jamais dans le PDF, l'historique, l'assistant, l'agenda ni les exports |
| **Souhait « changer de métier / mobilité »** | Moyenne (opinion et projet personnel) | Évalué, évaluateur, RH (règle existante) | Inchangé ; le lot ne l'étend pas à l'équipe ni à un autre manager |
| **Correction du potentiel** (valeur, motif, commentaire) | Élevée (évaluation) | RH_ADMIN seul | Jamais visible du collaborateur ni du manager ; **commentaire libre limité à 200 caractères** avec mise en garde « n'écris rien sur la santé, la famille ou les opinions » ; absent des PDF, exports et de Jules |
| **Compétences critiques** (compétence, nombre de porteurs, nombre de postes) | Faible si agrégé ; **forte si un porteur est nommé** | RH : compteurs ; **liste nominative des porteurs : RH seulement** | Sous 5 porteurs agrégés **et** ≤ 2 porteurs : le nombre exact peut identifier la personne → **nom réservé à la RH**, le manager voit « 1 ou 2 personnes » sans nom (voir Q-RGPD-C-03) |
| **Repère « Objectifs atteints »** | Moyenne | Mêmes droits que les objectifs (RG-ENT-15) | Lecture seule dans le détail d'une case de la **RH** ; **jamais** dans la grille, jamais pour le manager hors sa ligne ; **n'influence pas la case** |
| **Suivi de campagne** (graphique) | Faible | RH (vue RH) | Nombres et pourcentages seulement ; service < 5 masqué (PIL-02) |

### Journalisation
- **Correction du potentiel** : une trace **par correction** : auteur, date, personne, **motif (liste fermée)** ; **ancienne et nouvelle valeur conservées dans une table réservée à la RH** (nécessaires pour restituer « Calculé : … » et justifier devant l'intéressé en cas d'accès RGPD), mais **jamais dans le journal général** (même principe que POT-03 : l'avis RGPD prime). Le **commentaire** reste dans la table réservée, pas dans le journal général.
- **Refus** : tout appel hors droit (sous-onglet, filtre manager hors périmètre, correction par un non-RH) est **tracé** avec l'action seulement, sans paramètre ni valeur.
- **Consultation des départs critiques** (liste nominative) : **tracée** (qui, quand, filtre appliqué, nombre de lignes), car c'est une lecture sensible.
- **Durées** : corrections de potentiel et leurs commentaires **jusqu'au prochain entretien annuel signé** (RG-ENT-83), puis **12 mois** d'archive en table réservée RH, puis purge ; journal des consultations : **12 mois**. **À coder avant le gel** (même lot que la purge des relances) ; à inscrire dans la section RGPD du rapport.
- **Droit d'accès (art. 15)** : la personne peut demander à la RH ce qui la concerne ; la fonction d'export de la RH doit alors pouvoir restituer valeur, motif et commentaire d'**une** personne. Procédure à décrire, pas d'écran en plus.

### Risques relevés (avant code)
| N° | Risque | Gravité | Correction attendue |
|---|---|---|---|
| R-TAL-01 | Le filtre « manager » est une **valeur envoyée par le navigateur** : sans recontrôle, un manager peut lire la ligne d'un autre | **Bloquante** | Périmètre = ligne du manager connecté ∩ filtre, calculé côté serveur ; valeur hors périmètre = refus tracé |
| R-TAL-02 | **Recoupement par filtres** (service × manager × année) pour deviner un départ ou un potentiel individuel | Majeure | Seuil 5 appliqué **après** tous les filtres ; compteurs à 0 côté serveur |
| R-TAL-03 | Graphique **à bulles / points** qui place des noms (survol) pour le manager | **Bloquante** | Pour le manager : barres agrégées uniquement, aucun nom dans la réponse |
| R-TAL-04 | Le commentaire de la correction peut contenir de la santé ou de l'opinion | Majeure | Limite 200 caractères, mise en garde, jamais dans un journal général, PDF ou export |
| R-TAL-05 | **« Départ critique » perçu comme étiquette** (décision automatisée, effet sur promotion) | Majeure | Libellé « signal », aucune décision déclenchée par le lot, aucun effet automatique sur la case |
| R-TAL-06 | Le **repère « Objectifs atteints »** contredit la note globale et prête à confusion avec la performance | Mineure | Libellé « repère », jamais dans la grille ; aucun calcul de case |
| R-TAL-07 | Une correction **visible du collaborateur** par un détour (PDF, fiche, Jules, notification) | **Bloquante** | Aucune sortie vers le collaborateur ; test de fuite sur ces canaux |
| R-TAL-08 | Un tableau « équivalent » du graphique reprend le nom **par accessibilité** et le donne au manager | Majeure | Le tableau équivalent est construit sur la **même réponse** que le graphique (mêmes droits, mêmes masquages) |

### Questions pour l'équipe (avec recommandation)
- **Q-RGPD-C-03 (compétences critiques, qui voit les noms)** : (A) **RH seule nominative, manager compteurs sans nom (recommandé)** ; (B) manager nominatif dans sa ligne ; (C) personne nominatif. Recommandation A : cohérente avec RG-ENT-84 et le seuil 5.
- **Q-RGPD-C-04 (traces de consultation)** : tracer la **consultation de la liste nominative** des départs critiques (qui, quand, 12 mois) ? Recommandation : **oui**.
- **Q-RGPD-C-05 (durée des corrections)** : conservation 12 mois après le prochain entretien annuel signé, puis purge. Recommandation : **oui**, à valider par l'agent RH.

### Cas de contournement à transmettre à qa-e2e (base de test pour les écritures)
1. 1002 (manager) ouvre `/entretiens?onglet=talents&sous=departs` : voit des **compteurs sans nom** ; la réponse brute ne contient aucun nom ni identifiant de départ critique.
2. 1002 ajoute `&manager=<identifiant d'un autre manager>` : refus tracé ou retour à sa ligne ; jamais la ligne de l'autre.
3. 1004 (collaborateur) ouvre l'adresse de chaque sous-onglet et appelle chaque action : refus ; RH (1091) **en vue collaborateur** : refus.
4. 1002 appelle l'action de correction du potentiel : refus tracé ; valeur 0, 4, `"2"`, 1.5, objet : erreur de bornes ; commentaire de 201 caractères : erreur ; motif hors liste : erreur.
5. 1091 (RH) tente de corriger **son propre** potentiel : refus (D-031) ; sa propre ligne absente des graphiques.
6. Après une correction par la RH : aucune trace côté 1004 (fiche, accueil, PDF d'entretien, tiroir de Jules, agenda, notifications).
7. Filtres combinés qui laissent < 5 personnes : réponse brute sans effectif ni pourcentage.
8. Valeurs inconnues de `service`, `manager`, `campagne`, `annee` dans l'adresse : retour à « Tous », aucune erreur technique.
9. Aucun potentiel, motif ni commentaire dans l'export ou le PDF du plan de succession.


## Audit du 28/12/2026 : lot Piloter les entretiens (D-672, RG-ENT-89 à 93) — Validée, avant code

**Portée** : réaffecter l'évaluateur (RH), reprendre la main (évaluateur), rappel de signature, rappel de préparation J-3, enregistrement automatique. Aucun nouvel écran. Matrice : `matrice-droits.md`, sous-partie 11.14 (PIL-01 à 12).

**Code relu en lecture seule** : `entretien.ts` (`droitEntretien` relit le rôle dans l'entretien ; `enregistrerEntretien` : droit « entretien_ecriture », refus tracé, statut annulé refusé ; masque RG-ENT-06 selon le statut ; `changerEtat`), `relances.ts` (relances reçues), actions serveur. Constat : le code actuel contrôle déjà l'identité, le rôle dans l'entretien et le statut côté serveur ; les nouvelles actions doivent suivre le même schéma.

### Risques
| N° | Risque | Gravité | Correction attendue |
|---|---|---|---|
| R-PIL-01 | Réaffectation par un non-RH ou en vue manager / collaborateur | Bloquante | Rôle **et** vue relus côté serveur ; une seule fonction SQL réservée à `service_role` ; refus tracé (`entretien_reaffectation`) |
| R-PIL-02 | Réaffecter un entretien Signé ou Annulé | Bloquante | Statut relu **dans la fonction SQL** (pas seulement dans le service) |
| R-PIL-03 | Nouvel évaluateur = la personne évaluée, inactif ou inconnu | Majeure | Contrôles en base ; message lisible |
| R-PIL-04 | L'ancien évaluateur garde un accès (cache, onglet ouvert) | Bloquante | Aucun cache ; `id_evaluateur` relu à chaque appel, y compris pour l'enregistrement automatique |
| R-PIL-05 | Commentaire libre copié dans le journal général | Majeure | Table dédiée (motif en liste, commentaire borné 200 car.), journal sans commentaire ; purge à décider avec Q-RGPD-C-06 |
| R-PIL-06 | Reprise de main après « Vu » : la validation de la personne serait effacée (écart au CDC §8.3) | Bloquante | `vu_le` nul vérifié en base dans la même opération |
| R-PIL-07 | Rappels : texte libre ou donnée d'évaluation dans la cloche | Majeure | Textes fixes ; rappel de signature limité à un par jour et par entretien par contrainte unique |
| R-PIL-08 | Rappel J-3 vu en vue RH ou manager pour son propre entretien | Majeure | Calcul d'après la session et la vue active (RG-ENT-28) |
| R-PIL-09 | Enregistrement automatique : appel direct sur un entretien Soumis ou Signé, ou par un ancien évaluateur, ou section du manager écrite par l'évalué | Bloquante | Mêmes contrôles que l'enregistrement manuel à chaque appel ; chaque rôle n'écrit que ses sections |
| R-PIL-10 | Enregistrement automatique : volume de traces, écrasement de version | Mineure | Pas de trace par passage ; comparaison de `modifie_le` avant écriture |
| R-PIL-11 | À la reprise de main, l'évalué a déjà lu les sections du manager (Soumis) | Mineure, assumée | Le masque RG-ENT-06 se recalcule dès le retour à En cours ; la personne a pu les lire, ce qui est normal avant « Vu » ; documenté |

### Questions pour l'équipe
- **Q-RGPD-C-06** — Durée de conservation des motifs de réaffectation et de reprise : A : avec l'entretien (même durée) · B : 12 mois puis purge. **Recommandation : A** (la purge reste « à voir », Éloïse l'estime gênante pour l'usage).
- **Q-RGPD-C-07** — La personne évaluée voit-elle qu'un évaluateur a changé ? A : oui, nom du nouvel évaluateur seulement, sans motif · B : non. **Recommandation : A** (elle doit savoir qui conduit son entretien, sans le motif).
- **Q-RGPD-C-08** — Enregistrement automatique : stockage du brouillon avec l'entretien (A) ou dans une table distincte purgée à la soumission (B). **Recommandation : A** (pas de nouvelle copie de données d'évaluation).

### Cas à transmettre à qa-e2e
Lecture seule sur la production ; écritures (réaffectation, reprise, rappels, enregistrement automatique) **seulement avec `E2E_ECRITURE=1` sur une base de test** : PIL-01 (1002 et 1005 appellent la réaffectation, refus), PIL-02 (entretien Signé), PIL-03 (nouvel évaluateur = 1005), PIL-04 (1007 rouvre l'URL après réaffectation), PIL-07 (reprise après « Vu » refusée), PIL-09 (second rappel du même jour), PIL-10 (1091 en vue manager sans rappel de son propre entretien), PIL-11 (appel direct sur Soumis refusé), PIL-12 (réponse de 1010 sans note ni motif). Tests Vitest sur PGlite pour les fonctions SQL.

## Audit du 28/12/2026 : avis interne d'une tierce personne (D-673, RG-ENT-99) — Validée, avant code

**Périmètre** : l'évaluateur demande l'avis d'**un MANAGER ou d'un RH_ADMIN actif** (Q-PRO-04 B) ; la personne sollicitée laisse **un commentaire texte** (1 000 caractères) et ne modifie **rien** (CDC §8.3, Q-PRO-03 A) ; le commentaire n'est **jamais** dans le PDF signé (Q-PRO-05 A). Code relu en lecture seule : `entretien.ts` (`droitEntretien`, masque RG-ENT-06), `actions.ts`, `contexte.ts`, matrices 11.13 et 11.14. **Rien n'est codé** : les droits ci-dessous sont les attendus du développement.

### Données et durée
| Donnée | Sensibilité | Qui la lit | Durée |
|---|---|---|---|
| Demande d'avis (entretien, évaluateur, personne sollicitée, date, statut) | Moyenne | Évaluateur ; personne sollicitée (sa demande) | Jusqu'à la signature de l'entretien (Q-RGPD-C-10) |
| Commentaire (≤ 1 000 caractères) | **Élevée** (jugement sur une personne) | **Évaluateur seulement** | Idem ; jamais dans le PDF, jamais exporté |
| Vue limitée donnée à la personne sollicitée | **Élevée** (souhaits d'évolution d'un tiers, hors de sa ligne) | La personne sollicitée, pendant la demande en attente | Disparaît à la réponse, à l'annulation ou au Vu |
| Trace (qui a demandé, qui a répondu, qui a consulté, quand) | Faible | RH (journal), **sans le texte** | Comme le journal des entretiens |

### Ce que la personne sollicitée voit (RG-ENT-26, 28)
**Seulement** : le nom de la personne évaluée et de l'évaluateur, la campagne, le **bilan de l'année** et la **section 4 (souhaits)**. **Jamais** : notes de compétences, évaluation globale, potentiel, 9-box, objectifs détaillés, autoévaluation par compétence, commentaires de l'évaluateur sur les compétences, historique, pistes retenues. Le serveur construit une **réponse dédiée** (pas le masque habituel de l'entretien) : aucune autre donnée n'est envoyée au navigateur.

### Risques
| N° | Risque | Gravité | Correction attendue |
|---|---|---|---|
| R-AVI-01 | La personne sollicitée lit l'entretien complet par l'URL ou l'appel direct de l'entretien | Bloquante | `droitEntretien` ne lui donne aucun rôle ; sa seule porte est une action dédiée « avis » qui renvoie la vue limitée |
| R-AVI-02 | Le commentaire est lu par la personne évaluée (ou par la RH non évaluateur) | Bloquante | Lecture réservée à `id_evaluateur` de l'entretien, relu en base à chaque appel ; table sans lecture directe côté navigateur (RLS) |
| R-AVI-03 | Demande sur un entretien Vu, Signé, Annulé ou non réalisé | Bloquante | Statut relu **en base** dans la fonction SQL qui crée la demande et qui enregistre le commentaire |
| R-AVI-04 | Sollicité invalide : personne évaluée, évaluateur lui-même, inactif, freelance, simple COLLABORATEUR | Majeure | Contrôles dans la fonction SQL (rôle `profil_acces` MANAGER ou RH_ADMIN, actif, ni évalué ni demandeur) ; identifiant relu en base |
| R-AVI-05 | Souhaits d'évolution d'un tiers (mobilité, changement de métier) lus par un manager **hors de sa ligne** | **Majeure** | Voir Q-RGPD-C-11 ; chaque consultation est **tracée** (qui, quand, quel entretien) |
| R-AVI-06 | Commentaire repris dans le PDF signé, un export, la cloche ou Jules | Majeure | Le PDF et les exports ne lisent pas la table ; la cloche ne contient que « Avis demandé » / « Avis reçu », jamais le texte |
| R-AVI-07 | Deuxième demande en parallèle (double clic, deux onglets) | Mineure | Contrainte d'unicité en base : une seule demande **en attente** par entretien |
| R-AVI-08 | Commentaire laissé après le Vu ou après l'annulation de la demande | Majeure | Écriture refusée dans la fonction SQL (statut de l'entretien et de la demande relus) |
| R-AVI-09 | Texte HTML ou script dans le commentaire | Mineure | Texte brut, 1 000 caractères, échappé à l'affichage |
| R-AVI-10 | Commentaire conservé indéfiniment alors qu'il ne sert plus | Mineure | Q-RGPD-C-10 (suppression à la signature) |
| R-AVI-11 | La personne évaluée ignore qu'un tiers peut lire son bilan et ses souhaits | Majeure (transparence, RGPD art. 13) | Q-RGPD-C-12 : information fixe dans la notice de l'entretien |
| R-AVI-12 | L'évaluateur sollicite pour contourner la hiérarchie (obtenir un avis défavorable) | Mineure, assumée | Avis consultatif, jamais une note ; la décision reste celle de l'évaluateur |

### Questions pour l'équipe
- **Q-RGPD-C-09** — Le commentaire est-il modifiable après l'envoi ? A : oui, par la personne sollicitée, **tant que l'entretien n'est pas Vu** (une seule version conservée) · B : non, un seul envoi. **Recommandation : A.**
- **Q-RGPD-C-10** — Conservation : A : le commentaire et la demande sont **supprimés à la signature de l'entretien** (le commentaire n'est pas dans le PDF, il ne sert plus) · B : conservés avec l'entretien. **Recommandation : A** (minimisation ; il ne s'agit pas de la purge générale de la démonstration, qui reste « à voir »).
- **Q-RGPD-C-11** — La section 4 (souhaits) est-elle montrée à la personne sollicitée ? A : **toujours** (comme RG-ENT-99) avec consultation tracée · B : seulement si la personne sollicitée est dans la ligne hiérarchique de la personne évaluée ou RH_ADMIN · C : jamais (bilan seulement). **Recommandation : B** (un souhait de partir ou de changer de métier n'a pas à être lu par un manager d'un autre service ; la validation RG-ENT-99 mentionne la section 4 : si tu préfères A, la consigner).
- **Q-RGPD-C-12** — Information de la personne évaluée : A : **ligne fixe** dans l'entretien (« Ton évaluateur peut demander l'avis d'un manager ou de la RH sur ton bilan ») sans nom ni date · B : notification à chaque demande (elle saurait qui est sollicité). **Recommandation : A** (RG-ENT-99 : demande invisible de la personne évaluée).

### Cas à transmettre à qa-e2e
Écritures **seulement avec `E2E_ECRITURE=1` sur une base de test** (il n'en existe pas aujourd'hui : écritures non rejouables en ligne). **AVI-01** : 1004 (évalué) appelle directement la demande et le commentaire de 1010 : refus tracé. **AVI-02** : 1010 (sollicité) ouvre l'URL de l'entretien de 1004 : refus ; il ne lit que la vue limitée (aucune note, aucune évaluation). **AVI-03** : demande sur un entretien Vu, Signé ou Annulé : refus. **AVI-04** : 1002 se sollicite lui-même ou sollicite 1004, un COLLABORATEUR (1009) ou un compte inactif : refus. **AVI-05** : deuxième demande pendant qu'une est en attente : refus. **AVI-06** : commentaire après le Vu : refus ; le PDF signé n'en contient aucun. **AVI-07** : 1091 (RH, non évaluateur) appelle le commentaire : refus. **AVI-08** : double clic sur « Demander un avis » : une seule demande.

## Audit du 28/12/2026 : rapport exportable des objectifs (D-673, RG-ENT-95) — Validée, codée

**Périmètre** : export (Excel, CSV) du suivi des objectifs du dernier annuel signé : Nom, Prénom, Service, Campagne, Intitulé, Poids, Échéance, Avancement %, Statut, En retard. Écart à RG-EXP-08 point 2 (intitulé, poids, avancement), à valider (Q-RAP-01).

| Risque | Gravité | Contrôle attendu |
|---|---|---|
| R-RAP-01 Fuite de contenu sensible dans le fichier (commentaires d'avancement, évaluation, potentiel, 9-box, souhaits, salaire, date de naissance) | Bloquante | Colonnes en **liste fermée** dans le code ; test qui compare les colonnes du fichier à la liste ; les commentaires ne sont jamais recopiés dans les lignes du fichier (test : mot-clé de commentaire absent du CSV et de l'Excel) |
| R-RAP-02 Un manager exporte hors de sa ligne ou ses propres objectifs | Bloquante | Périmètre recalculé côté serveur (`ligneDe`, sans lui-même, actifs seulement) ; le navigateur n'envoie qu'un choix de campagne éventuel |
| R-RAP-03 Collaborateur ou vue collaborateur appelle l'export (URL, appel direct) | Bloquante | Refus neutre et tracé avant toute lecture ; même réponse qu'un identifiant inconnu |
| R-RAP-04 RH_ADMIN en vue manager exporte toute l'entreprise | Majeure | « Toute l'entreprise » seulement en vue RH ; en vue manager, la ligne hiérarchique |
| R-RAP-05 Volume et rejeu | Mineure | Plafond de lignes et limite de débit du moteur (5 exports / 10 min) |
| R-RAP-06 Fichier conservé trop longtemps | Mineure | Mention de confidentialité du moteur dans le fichier et dans la fenêtre d'avertissement |

**Journalisation** : qui, quand, nombre de lignes, tableau, vue ; jamais le contenu ni les noms (trace du moteur existante).

**Questions fermées** : Q-RGPD-C-13 — l'export est-il disponible pour un objectif d'un annuel non signé ? A : non, signés seulement (les objectifs ne sont fixés qu'à la signature, RG-ENT-15) · B : oui. **Reco A.** Q-RGPD-C-14 — la RH peut-elle filtrer par manager ? A : oui, filtre existant du moteur (colonne Service seulement au départ) · B : non. **Reco A** (service).

**Cas pour qa-e2e** : 1004 (COLLABORATEUR) appelle l'export → refus ; manager 1002 : fichier sans personne hors de sa ligne ni lui-même ; RH 1091 en vue manager : ligne seulement ; colonnes du fichier = liste fermée ; aucun commentaire.
