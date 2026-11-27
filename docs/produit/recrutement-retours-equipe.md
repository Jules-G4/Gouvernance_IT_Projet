# Module recrutement : retours de l'équipe, état actuel et points à trancher

> **Date** : 26/11/2026 · **Auteur** : orchestrateur (préparation des étapes 0 à 3 du circuit CLAUDE.md §7, sans code).
> **Statut** : **Proposé, rien n'est validé.** Aucune ligne de code n'est écrite. Les décisions ci-dessous passent à l'étape 4 (validation humaine) puis sont consignées dans `docs/decisions.md`.
> **Objectif fixé par l'équipe** : faire du module recrutement une référence (« best of breed ») : de l'expérience candidat jusqu'à la gestion interne, avant le socle GTA secondaire.

---

## 1. Synthèse en cinq points

1. **Trois demandes contredisent des décisions déjà prises** (vivier, recommandations, consentement). Elles ne peuvent pas être développées telles quelles sans une décision explicite de l'équipe, et sans avis RGPD. Voir section 3.
2. **La page où les candidats postulent n'existe pas.** Le bouton « Postuler » actuel est réservé aux collaborateurs qui candidatent en interne (D-115). Les demandes « ne pas accepter sans CV » et « fausses données de candidatures » supposent cette page : elle est donc le premier chantier réel, et elle a des risques de sécurité propres (voir section 4.2).
3. **Plusieurs demandes sont petites et peuvent partir vite** une fois les règles tranchées : droits des interlocuteurs, déplacement automatique dans le Kanban, liens précis depuis « Mes tâches », lignes d'entretien et d'onboarding dans « Mes tâches ».
4. **Les invitations Google Agenda automatiques ne sont pas une simple tâche de développement** : elles impliquent un choix d'architecture et une sortie de données hors de l'application. Le CDC prévoit déjà que l'interlocuteur est prévenu hors de l'application (S-REC-14). Voir question Q-REC-05.
5. **Les questions sur l'import et sur « Où en est l'entreprise ? » sont traitées à la fin de ce document** (section 6). Elles ne font pas partie du lot recrutement.

---

## 2. Tableau des retours : état actuel et prochaine étape

Légende de la colonne « Nature » : **Règle à trancher** (décision métier ou RGPD d'abord) · **Spécifiable** (règle claire, on peut passer à la spécification) · **Hors lot** (pas recrutement).

| # | Retour de l'équipe | Ce que fait l'application aujourd'hui (preuve) | Ce qu'il faudrait | Nature | Rôle suivant |
|---|---|---|---|---|---|
| R1 | Planifier un entretien : seulement le manager et les RH (1 à 2 personnes max). Invitation Google Agenda automatique, à terme. | Le contrôle serveur n'accepte **tout collaborateur actif**, jusqu'à 5 interlocuteurs (`rec_planifier_entretien`, migration `20261121000001_recrutement.sql`, règle RG-REC-23/24). Pas d'invitation. Le CDC (S-REC-14) prévoit un interlocuteur prévenu **hors** de l'application. | Interlocuteurs limités au **RH_ADMIN et au manager rattaché à l'offre**. Limite de nombre à trancher (Q-REC-01). Invitation : voir Q-REC-05. | Spécifiable (droits) + **Règle à trancher** (invitation) | rh-metier, rgpd-securite |
| R2 | Le candidat « tout le monde va dans le vivier dès qu'il postule » (accord stipulé à la candidature). Ajout manuel possible pour les favoris, anciens alternants, sortis. | Le vivier **exige un consentement enregistré** (date, mode, auteur) et refuse toute entrée automatique (RG-VIV-04 ; D-109 : « consentement obligatoire ») : Q-VIV-01 et D-110 (V-03). Les personnes ajoutées à la main existent déjà. | Entrée automatique à la candidature : **incompatible** avec D-110 et avec le RGPD (voir section 3, point A). | **Règle à trancher** (conflit) | rh-metier, rgpd-securite, équipe |
| R3 | Quand je publie une offre, on me recommande des personnes du vivier qui peuvent correspondre. | **Interdit** : « aucun matching ni score » (D-109), le vivier « ne propose aucune personne lors de la publication d'une offre » (`docs/regles/vivier.md`, règle sur les écrans). Cohérent avec RG-REC-27 (aucune décision automatique) et D-043 (IA encadrée). | Suggestion par mots-clés et étiquettes existants, **sur demande du RH**, sans score et sans personne proposée automatiquement. | **Règle à trancher** (conflit) | rh-metier, rgpd-securite, équipe |
| R4 | Ajouter de fausses données de candidatures (CV) et de vivier, après la page de candidature. | Données de démonstration existantes (`20261121000002_recrutement_demo.sql`, `20261123000002_entretiens_demo.sql`). Le CV est stocké dans un espace privé (`cv-candidats`, 2 Mo, PDF). | Jeu de données fictives **une fois** la page candidat livrée. Règle de D-069 : candidats fictifs créés par l'équipe uniquement. | Spécifiable (après R6) | rh-metier (jeu de test), testeur-qa |
| R5 | Les infos d'entretien de recrutement doivent apparaître dans « Mes tâches » de l'accueil, pas dans une nouvelle catégorie. | `src/lib/accueil-faire-maintenant.ts` classe les lignes par **thème** (Absences, Entretiens, Recrutement, Données). Les entretiens de recrutement **n'ont aucune ligne** dans « Mes tâches » ; seule la ligne « candidatures à traiter » existe. Les lignes « Entretiens » viennent du module C (campagnes), pas du recrutement. | Ligne « entretien à venir / à clore » rattachée au thème **Recrutement**, sans nouveau thème. | Spécifiable | ux-ui |
| R6 | « Voir la tâche » sur le recrutement ouvre la page recrutement, mais pas à l'endroit de l'information. | Le lien de la ligne « candidatures à traiter » pointe vers `/recrutement` **sans repère** (`lien: { href: "/recrutement" }`). | Lien profond vers la carte concernée (colonne ou fiche), avec repère visuel, comme pour les absences (`lienAvecHalo`). | Spécifiable | ux-ui, developpeur |
| R7 | Ne pas accepter de candidature sans CV. | Le CV est **facultatif** (RG-REC-18, statut « Proposée » ; colonne `cv_type` nullable). Le CDC §7.3 parle d'un « upload PDF ou lien URL » sans dire qu'il est obligatoire. | CV obligatoire à l'envoi, fichier PDF ≤ 2 Mo **ou** lien HTTPS. Pour la saisie RH, à trancher (Q-REC-03). | **Règle à trancher** (léger) | rh-metier |
| R8 | Recrutement interne : voir les entretiens en interne ? Envoyer une demande au manager. | Candidature interne existante (D-115, RG-INT-01 à 07). L'entretien est visible par le RH et le manager de l'offre seulement (RG-REC-24). Pas de « demande » au manager actuel (aucun envoi, D-115). | Précision nécessaire sur ce que voit le candidat interne et sur ce qu'est « la demande » (Q-REC-04). | **Règle à trancher** (formulation floue) | rh-metier |
| R9 | Planifier l'entretien doit faire passer la carte dans « Entretien planifié » sans action manuelle. | `rec_planifier_entretien` **n'appelle pas** le déplacement de carte (il insère seulement l'entretien et le journal). Le déplacement est fait par `rec_deplacer`, à la main. Q-23 (« pas de saut de colonne ») pose une règle à reconsidérer. | Passage automatique de « Nouveau » ou « Présélectionné » à « Entretien planifié » lors de la planification. Question de règle : saut de colonne autorisé ou non (Q-REC-02). | **Règle à trancher** (léger) puis spécifiable | rh-metier, developpeur |
| R10 | Dans « Mes tâches », ajouter ce qui concerne l'onboarding (arrivée du collaborateur, etc.). | Aucune ligne « onboarding » dans `accueil-faire-maintenant.ts`. Le module onboarding a ses tâches (`taches_onboarding`, `actionCocherTache`) mais elles ne remontent pas à l'accueil. | Lignes « arrivée à préparer / tâches d'onboarding en retard » pour le RH uniquement (périmètre à confirmer, voir Q-REC-06). | Spécifiable | ux-ui, rgpd-securite |
| R11 | « Ou en est l'entreprise » : l'équipe ne comprend pas. | C'est le bloc **« Où en est l'entreprise ? »** de l'accueil RH (RG-TBRH-01 à 16, D-104) : **six cartes de chiffres agrégés**, sans nom, avec un seuil d'anonymat de 5 personnes. Il ne liste aucune tâche (les tâches sont dans « Mes tâches »). | Question de **libellé et d'usage** (section 6). Pas de changement de règle à ce stade. | Hors lot / libellé | product-owner |
| R12 | Import : les données doivent se corriger toutes seules. | Règle actuelle : une ligne avec erreur est **rejetée** (erreurs de format) ou **mise en incohérence** et corrigée à la main (D-025, `docs/regles/import-csv.md`). | Décider quelles corrections sont automatiques (section 6). | Hors lot (question) | rh-metier |

---

## 3. Conflits avec les décisions déjà prises (à trancher avant toute spécification)

### A. Entrée automatique dans le vivier à la candidature (R2)

- **Ce qui est demandé** : une personne qui postule est dans le vivier, car l'accord est « stipulé » dans le formulaire de candidature.
- **Ce qui existe** : D-109 et D-110 imposent un consentement **enregistré** (date, mode, auteur) et un avis RGPD. Le vivier est une **nouvelle finalité** (garder une personne pour d'autres offres) : elle repose sur le consentement, pas sur l'intérêt légitime (`docs/regles/vivier.md`, section « Pourquoi le consentement »).
- **Risque** : une case pré-cochée, ou une mention « en postulant, vous acceptez », n'est **pas** un consentement valable au sens du RGPD (acte positif et libre, distinct de la candidature). Une entrée automatique serait donc à refuser en l'état. Le candidat peut en revanche être **informé** du vivier et **choisir** d'y entrer par une case **non pré-cochée**, ce qui reste compatible avec D-110 (V-03 : consentement avec date et mode).
- **Ce qui est recommandé** (à valider par rgpd-securite) : case facultative, non pré-cochée, au moment de la candidature ; à défaut de case cochée, le candidat n'entre pas au vivier, et le RH peut toujours ajouter un favori avec son accord recueilli (mode existant).

### B. Recommandations à la publication d'une offre (R3)

- **Ce qui est demandé** : à la publication, l'application propose des personnes du vivier.
- **Ce qui existe** : « aucun matching ni score » (D-109) ; le vivier « ne propose aucune personne lors de la publication d'une offre ». RG-REC-27 interdit toute décision automatique. D-043 encadre les fonctions d'IA : toute fonction passe par rh-metier, rgpd-securite, ux-ui et validation.
- **Proposition** (à trancher) : une **suggestion sur demande** (« Chercher dans le vivier » depuis une offre), à critères **visibles** (étiquettes du vivier, niveau, date d'expiration), **sans score**, **sans classement**, et **sans affichage du nombre** de personnes sur la carte de l'offre. Un tel changement doit être consigné comme décision explicite (§11.1 du CLAUDE.md).

### C. Candidature sans CV (R7)

- Changement léger de RG-REC-18 (statut « Proposée », donc modifiable). À trancher : obligatoire pour le candidat seulement, ou aussi pour la saisie faite par le RH à partir d'un CV papier ?

---

## 4. Ce qui manque pour une « page de candidature » digne d'un best of breed

### 4.1 Expérience candidat (à spécifier avec ux-ui et rh-metier)

- Une page publique par offre publiée (lien partageable), mobile d'abord, sans compte.
- Formulaire court : identité, e-mail, téléphone, CV (fichier ou lien), lien LinkedIn facultatif, message facultatif.
- Information RGPD visible **avant** l'envoi : finalité, durée de conservation (RG-REC-21), destinataires, droits.
- Accusé de réception et suivi de statut simple (« reçue », « en cours », « non retenue »), sans information sur les autres candidats.
- Refus poli : modèles existants (`ModelesRefus`, `modeles-refus.ts`).

### 4.2 Sécurité (à spécifier avec rgpd-securite avant toute ligne de code)

- Formulaire **anonyme** sur Internet : limitation de débit, protection anti-robot (sans traceur tiers non nécessaire), validation stricte.
- Dépôt de CV **anonyme** : le fichier doit être contrôlé (type réel, taille, pas d'exécutable), stocké dans l'espace privé, jamais servi directement, et accessible seulement au RH et au manager rattaché.
- Aucune écriture directe dans la base depuis le navigateur : tout passe par le serveur (règle du projet, §11 et contrôles en base).
- Test à prévoir : appel direct à l'API, URL modifiée, tentative d'écriture anonyme sur les candidatures, CV piégé.

---

## 5. Ordre de travail proposé (un lot à la fois, CLAUDE.md §3.4 et §7)

| Lot | Contenu | Pourquoi dans cet ordre | Dépend de |
|---|---|---|---|
| **L-A (rapide)** | R1 droits des interlocuteurs ; R6 lien précis ; R5 ligne d'entretien dans « Mes tâches » ; R9 déplacement automatique | Corrige ce qui existe, sans nouvelle donnée personnelle, sans nouvelle route publique | Réponses Q-REC-01, Q-REC-02 |
| **L-B (règles d'abord)** | R7 CV obligatoire ; R8 interne ; décisions sur le vivier (R2, R3) | Ce sont des conflits avec des décisions, il faut trancher avant de coder | Décisions A, B, C (section 3) |
| **L-C (candidat)** | Page de candidature publique (section 4) puis jeu de données fictives (R4) | Le plus risqué (surface publique) ; à faire après L-A et L-B | Avis rgpd-securite validé |
| **L-D** | R10 onboarding dans « Mes tâches » ; invitation d'entretien (R1, invitation) | Dépend des choix d'architecture (Q-REC-05) | Q-REC-05, Q-REC-06 |

Le socle GTA reste prioritaire en cas de manque de temps (CLAUDE.md §2). Le planning du 15/12 (point de suivi) impose qu'au moins L-A soit en ligne.

---

## 6. Questions à trancher par l'équipe (à valider avant l'étape 4)

| N° | Question | Réponse proposée (si l'équipe ne tranche pas) |
|---|---|---|
| **Q-REC-01** | Interlocuteurs d'un entretien : seulement le RH et le manager rattaché à l'offre, **combien** au maximum ? Un RH seul est-il suffisant ? | RH_ADMIN et manager rattaché uniquement ; 1 à 2 personnes ; le RH peut être le seul interlocuteur |
| **Q-REC-02** | Planifier un entretien fait passer la carte à « Entretien planifié » : est-ce un **saut** de colonne accepté (depuis « Nouveau » ou « Présélectionné ») ? | Oui, uniquement depuis « Nouveau » ou « Présélectionné », jamais depuis une colonne finale |
| **Q-REC-03** | CV obligatoire : pour le **candidat** seulement, ou aussi pour la **saisie RH** (candidature créée à partir d'un papier) ? | Candidat seulement ; la saisie RH reste possible sans CV avec la mention « CV non fourni » |
| **Q-REC-04** | Recrutement interne : que veut dire « envoyer une demande au manager » ? Le candidat voit-il ses entretiens, ou demande-t-il à son manager actuel de l'être ? | Non tranché : à préciser avec un exemple concret |
| **Q-REC-05** | Invitations automatiques : **(a)** fichier .ics envoyé par e-mail, lisible par Google Agenda (sans lien avec l'API Google, aucune donnée transmise à Google) ; **(b)** synchronisation directe avec Google Agenda (compte Google et autorisation de chaque interlocuteur, données envoyées à Google, coût technique). Quel e-mail sert à l'envoi (Supabase ou fournisseur à choisir) ? | Option (a), qui respecte S-REC-14 et évite un traitement chez un tiers |
| **Q-REC-06** | Onboarding dans « Mes tâches » : pour le RH seulement, ou aussi pour le manager de l'offre ? | RH seulement (les tâches d'onboarding contiennent des données administratives) |
| **Q-REC-07** | Vivier : case au moment de la candidature (décision A), suggestion sur demande lors d'une publication (décision B) : acceptez-vous ces deux points, ou souhaitez-vous garder le fonctionnement actuel (ajout manuel avec accord) ? | Garder le fonctionnement actuel (ajout manuel avec accord) + case facultative à la candidature |
| **Q-REC-08** | Accueil : le libellé « Où en est l'entreprise ? » est-il compris par les RH ? Faut-il une phrase d'explication ou un autre titre ? | Garder, avec une phrase d'aide : « Les chiffres de l'entreprise, sans nom. Les actions à faire sont dans Mes tâches. » |
| **Q-REC-09** | Import : quelles corrections doivent être **automatiques** ? (exemples : espaces en trop, majuscules sur les noms, date au format JJ/MM/AAAA convertie en AAAA-MM-JJ, séparateur `;` reconnu, Windows-1252 reconnu). Une erreur de **date impossible** (31/02) doit-elle rester à corriger à la main ? | Corrections de forme automatiques, erreurs de sens (date impossible, identifiant en double) toujours à corriger à la main. Décision séparée, hors recrutement |

---

## 7. Prochaines étapes

1. **Équipe** : répondre aux questions Q-REC-01 à 09 (au minimum Q-REC-01, 02, 05 et 07 pour pouvoir commencer le lot L-A).
2. **rgpd-securite** : avis sur la décision A (vivier à la candidature) et sur la page publique (section 4.2).
3. **rh-metier** : mise à jour de `docs/regles/module-b-recrutement.md` (RG-REC-18, 23, 24) et de `docs/regles/vivier.md` selon les réponses.
4. **ux-ui** : maquettes des lignes « Mes tâches » et des liens profonds (R5, R6, R10), puis de la page candidat.
5. **Validation humaine** (étape 4) : l'équipe valide chaque lot et la décision est consignée dans `docs/decisions.md` le jour même.
6. Développement seulement **après** cette validation (CLAUDE.md §6 et §7).

---

## 7 bis. Demandes complémentaires du 26/11/2026 (orientation de la cheffe de projet, à valider)

Ces demandes précisent les retours R1 à R9. Elles ne sont **pas encore validées** par l'équipe (étape 4). Aucun code n'a été écrit à ce stade.

| # | Demande | Traduction en règle | Bloquant ? |
|---|---|---|---|
| D1 | Candidature **non saisie à la main** : les données viennent du formulaire public | Page publique par offre publiée ; création automatique de la candidature (colonne « Nouveau ») à l'envoi du formulaire | Oui : la page publique doit passer par rgpd-securite (section 4.2) avant tout code |
| D2 | Déplacement **automatique** dans le Kanban quand un entretien est planifié | Candidature « Nouveau » ou « Présélectionné » → « Entretien planifié » lors de la planification ; réponse à Q-REC-02 : oui | Non |
| D3 | Invitation par e-mail envoyée automatiquement à la planification | Invitation .ics envoyée par e-mail aux interlocuteurs et au candidat (option Q-REC-05 a) | Oui : choix du fournisseur d'e-mail et information du candidat à valider |
| D4 | Acceptation d'une proposition : tous les **autres** candidats de la même offre passent en « Refusé » | Règle nouvelle : une seule candidature peut être « Intégré » par offre ; les autres sont refusées avec modèle de refus (`modeles-refus.ts`) | Non, mais **confirmer** le périmètre : « tous les autres » = même offre, pas toute l'entreprise |
| D5 | Interlocuteurs d'entretien : seulement **N+1, N+2 et RH** (et non tout le monde) | Réponse à Q-REC-01 : interlocuteurs limités au RH_ADMIN, au manager rattaché à l'offre et à sa ligne N+2 | Non, mais confirmer si le N+2 doit être choisi automatiquement ou à la main |
| D6 | Clause dans l'offre d'emploi : « j'accepte d'être dans le vivier pour 2 ans », pour que **tout le monde** entre au vivier | **Bloquant** (voir ci-dessous) | **Oui** |

### Pourquoi D6 ne peut pas être codé en l'état

- Une clause insérée dans une offre d'emploi n'est pas un **consentement** valable au sens du RGPD : il doit être libre, spécifique, éclairé et donné par un acte positif distinct de la candidature. Une clause que le candidat accepte en postulant ne remplit pas ces conditions, et une entrée automatique au vivier serait refusée par la CNIL.
- Elle contredit D-110 (consentement enregistré avec date, mode et auteur) et D-109 (consentement obligatoire).
- Solution compatible avec l'objectif « tout le monde ira au vivier » : une **case facultative non pré-cochée** au moment de la candidature, avec la durée de deux ans, la finalité et le moyen de retrait. Le taux de réponse n'est pas garanti : le document doit le dire à l'équipe.
- **Demande** : avis rgpd-securite avant toute mise en œuvre, et décision explicite de l'équipe (Q-REC-07 révisée).

### Questions restant à trancher pour lancer le lot (à répondre)

- **Q-REC-05 (invitation)** : option a (.ics par e-mail, sans Google) ou option b (synchronisation Google Agenda) ? Quel service d'envoi d'e-mail ?
- **Q-REC-10 (acceptation)** : « accepté » signifie-t-il la proposition acceptée (passage à « Offre envoyée » puis acceptation) ou l'intégration ? Quelle colonne déclenche le refus des autres ?
- **Q-REC-11 (page publique)** : hébergement sur le même site Next.js, protection anti-robot, plafond de taille de CV confirmé à 2 Mo ?

### Ordre proposé

1. **L-A** (sans nouvelle donnée personnelle) : D2, D5, liens précis, ligne d'entretien dans « Mes tâches ».
2. **L-B** : D4 (refus des autres) ; D3 après réponse Q-REC-05.
3. **L-C** : page publique et candidature automatique (D1), après avis rgpd-securite.
4. **D6** : seulement après avis RGPD et décision explicite ; sinon la case facultative à la candidature.

## 7 ter. Réponses de la cheffe de projet (26/11/2026, à confirmer par l'équipe)

| Point | Réponse | Effet sur le cadrage | Décision |
|---|---|---|---|
| Invitations (D3, Q-REC-05) | La connexion à Google Agenda est **reportée** ; pas d'invitation automatique pour la soutenance | Rien à développer dans ce lot | D-121 |
| Refus des autres (D4, Q-REC-10) | Refus des autres candidats **à l'intégration** (passage à « Intégré »), pas à l'acceptation | Le déclencheur est « Intégré », non « Offre envoyée » | D-122 |
| Vivier (D6) | **Case facultative non pré-cochée** au moment de la candidature, acceptée | Remplace la clause dans l'offre, qui n'est pas un consentement valable | D-123 |

Points restant ouverts : Q-REC-01 (nombre d'interlocuteurs), Q-REC-02 (saut de colonne), Q-REC-11 (page publique, anti-robot, plafond de CV), et l'avis rgpd-securite sur la case vivier et la page publique.

## 8. Ce que ce document ne fait pas

- Il ne modifie aucun code ni aucune base.
- Il ne décide pas à la place de l'équipe sur les conflits de la section 3.
- Il ne donne pas d'avis juridique : les points RGPD sont à faire valider par le responsable RGPD (rgpd-securite) et, si nécessaire, par l'enseignant.

## 9. Périmètre retenu (26/11/2026, à confirmer par l'équipe)

La cheffe de projet valide les points suivants du bilan « ce qui manque » : suivi candidat, statut détaillé de la proposition, purge automatique des candidatures (RG-REC-21), grille d'évaluation par critères sans score, questions de présélection éliminatoires, doublons inter-offres signalés au recruteur, modèles de proposition et de convocation, accessibilité mobile du Kanban.

**Exclu** : l'anonymisation des CV. **Exclus aussi** : le scoring et le matching automatique par IA (RG-REC-27, D-109).

Chaque point passe encore par rh-metier (règles), rgpd-securite (droits et conservation) et ux-ui (maquette) avant tout développement. Décision consignée : D-124.
