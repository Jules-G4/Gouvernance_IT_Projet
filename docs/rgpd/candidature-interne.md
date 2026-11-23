# Candidature interne : avis RGPD et sécurité (RG-INT-01 à 16, D-114)

> **Auteur** : agent rgpd-securite — **Date** : 20/11/2026 — **Statut** : **Proposé** (à valider par l'équipe, circuit CLAUDE.md §7, étape 4).
> **Documents relus** : `docs/regles/candidature-interne.md`, `docs/rgpd/module-b-recrutement.md` (R-RB-13), `docs/rgpd/matrice-droits.md` (ligne RB-01), D-006, D-114.
> **Références juridiques citées de mémoire, NON vérifiées** (aucun accès en ligne) : RGPD art. 5, 6, 13, 15, 22, 25 ; CNIL, référentiel « recrutement » (2 ans après le dernier contact pour un candidat non retenu) ; Code du travail L1132-1 (non-discrimination), L1221-6 à L1221-9 (informations demandées au candidat, information préalable). À revérifier sur Légifrance et cnil.fr avant le rendu. Pas vérifié non plus : si une analyse d'impact (AIPD) est nécessaire (je pense que non pour ~100 personnes fictives, à confirmer).

## 1. Verdict

Le dispositif est **globalement conforme** dans son principe (identité seulement, manager actuel non prévenu, motif jamais communiqué, 2 ans). **Cinq points à corriger** avant la spécification finale (section 9) : 2 Majeurs, 3 Mineurs. Aucun Bloquant.

## 2. Base légale

| Traitement | Base proposée | Remarque |
|---|---|---|
| Instruire la candidature (lecture par le RH et le manager de l'offre, entretiens, décision) | **Exécution de mesures précontractuelles prises à la demande de la personne** (RGPD art. 6.1.b) | C'est elle qui demande à postuler. Le texte d'origine (RG-INT-04 point 5) dit « intérêt légitime » : formulation à corriger (NC-3). |
| Garder la trace d'un refus ou d'un retrait 2 ans | **Intérêt légitime** (art. 6.1.f) : pouvoir justifier l'absence de discrimination en cas de contestation | Le collaborateur est informé et peut s'y opposer auprès du RH. |
| Journal des actions | Intérêt légitime (sécurité) | Sans contenu (section 10). |

**Le consentement n'est pas la base** : dans une relation employeur/salarié il n'est pas libre. Aucune case à cocher, comme prévu par RG-INT-04 : on **informe**, on ne demande pas d'accord.

## 3. Information du collaborateur avant l'envoi (texte fixe)

Affiché en tête du formulaire « Postuler », **non modifiable, sans case à cocher**, avec la date de version dans le journal technique :

> **Avant d'envoyer ta candidature**
> **Ce qui est transmis** : ton nom, ton prénom, ton e-mail professionnel, tes compétences telles que tu les as relues, ton message et ton CV si tu en ajoutes un. Rien d'autre de ta fiche (ni salaire, ni absences, ni évaluations, ni date de naissance).
> **Qui la voit** : le service RH et le manager responsable de cette offre. Ton manager actuel n'est pas prévenu par l'application. [Si le manager de l'offre est dans sa ligne : « Le manager de cette offre fait partie de ta ligne hiérarchique : il verra ta candidature. »]
> **Pourquoi** : étudier ta candidature à ce poste (c'est toi qui le demandes).
> **Combien de temps** : si ta candidature n'aboutit pas ou si tu la retires, elle est conservée 2 ans à partir de cette date, puis supprimée.
> **Tes droits** : tu peux voir, faire corriger ou demander la suppression de ces données en t'adressant au service RH, qui te répond dans un délai d'un mois. Tu vois toi-même l'état de ta candidature dans « Mes candidatures ».

Même texte résumé (durée + date de conservation) dans la confirmation de retrait. Contrôle : CT-INT-14.

## 4. Matrice des droits

« Offre » = offre Publiée. « Manager de l'offre » = manager rattaché (PB-01). Le périmètre est toujours calculé **côté serveur** à partir de la session, jamais d'un identifiant envoyé par le navigateur.

| Ressource / action | Collaborateur candidat (vue Collab.) | Autre collaborateur | RH_ADMIN vue RH | RH_ADMIN vue Manager ou Collab. | Manager de l'offre (vue Manager) | Manager actuel du candidat (hors offre) | Contrôle serveur attendu | CT |
|---|---|---|---|---|---|---|---|---|
| Envoyer une candidature | Oui si éligible (RG-INT-01 à 03) | Pour lui-même seulement | Non (jamais) | Non | Non pour son offre ; oui pour une autre, en vue Collab. | Comme tout collaborateur éligible | Identité = session ; vue, contrat, statut, statut de l'offre, date, doublon relus en base ; refus identique si inéligible | 01, 02 |
| Lire sa propre candidature (5 états, date, titre, date de conservation) | Oui | Non | Non applicable | Non | Non applicable | Non | Liste blanche : aucun motif, note, colonne, historique, nombre de candidats | 08 |
| Lire la candidature d'un autre | Non | Non | Oui | Non | Oui, pour son offre seulement | **Non, aucune visibilité** | Refus **identique** à « inexistante » ; identifiant de candidature **opaque** | 03, 04 |
| Kanban, fiche candidat, notes, motif, historique | Non | Non | Oui (avec identifiant collaborateur) | Non | Oui, **sans** identifiant collaborateur | Non | API en liste blanche ; extension D-006 (ligne hiérarchique) **non applicable** aux candidats | 04, 05 |
| Retirer sa candidature | Oui, la sienne, colonnes actives | Non | Non | Non | Non | Non | Auteur = session ; statut relu en base ; un seul effet si double envoi | 09 |
| Refuser, déplacer, noter | Non | Non | Oui | Non | Oui, son offre | Non | Rôle, vue, rattachement relus en base | 05, 10 |
| Réaffecter l'offre | Non | Non | Oui, avec contrôles | Non | Non | Non | Voir NC-1 | 07 |
| Statistiques (ligne « Interne ») | Non | Non | Oui, agrégées | Non | Non | Non | Aucune donnée nominative ; seuil (section 7) | 11 |
| Ajouter au vivier / créer le collaborateur depuis la candidature | Non | Non | Refusé pour un candidat interne | Non | Non | Non | Refus côté serveur | 13 |
| Journal | Non | Non | Lecture | Non | Non | Non | Journal limité au RH_ADMIN en vue RH | 12 |

### Mise à jour à reporter dans `docs/rgpd/matrice-droits.md` (je n'écris pas ce fichier)

Ligne **RB-01**, colonne COLLABORATEUR, remplacer « Oui (sans candidats) » par : **« Oui (sans candidats) ; en vue Collaborateur seulement, et seulement s'il est éligible : bouton Postuler, et état de sa propre candidature (5 libellés, sans motif ni note) »**. Colonne « Autre MANAGER » : inchangée, avec la précision « le manager actuel d'un candidat n'a aucun accès à sa candidature ». Ajouter 3 lignes : **RB-INT-01** envoi, **RB-INT-02** lecture « la sienne », **RB-INT-03** retrait (voir section 4). Règle liée : RG-INT-01 à 16 ; contrôles : CT-INT-01 à 18.

## 5. Risque de fuite vers le manager actuel (confidentialité de la mobilité interne)

Remplace **R-RB-13**, devenu **caduc** (une candidature interne est désormais gérée : le risque n'est plus « le RH saisit un collaborateur » mais « le manager actuel apprend la candidature »).

| Canal de fuite | Parade exigée | CT |
|---|---|---|
| Écran partagé (le collaborateur partage son écran en réunion, le manager voit « Reçue ») | Voir NC-4 : l'état est affiché dans « Mes candidatures », pas dans la liste partagée « Offres ouvertes » | 18 |
| Statistiques « Interne » | Visibles du RH seulement ; si un jour montrées à un manager : masquer toute ligne de moins de 5 candidatures | 11 |
| Notifications, e-mails, accueil | **Aucune** vers le manager actuel (RG-INT-07) ; vérifier aussi l'absence de rappels et d'e-mails « nouvelle candidature » vers d'autres personnes que RH et manager de l'offre | 04 |
| « Mes tâches » et « Mes décisions » du manager | Les tâches liées à une candidature (nouvelle carte, entretien à planifier, checklist) ne vont **qu'au manager de l'offre**, jamais à la ligne hiérarchique du candidat | 04 |
| Calendrier ou planning d'équipe | Un entretien « Planifié » avec un candidat interne **ne crée ni absence, ni indisponibilité, ni événement** dans le planning GTA (NC-6) | 04 |
| Équipe, fiche collaborateur, tableau de bord, recherche | Aucune mention de candidature (RG-INT-08 point 5) | 04 |
| Journal | Réservé au RH ; jamais repris dans un « historique d'activité » de manager | 12 |
| Fiche d'onboarding après « Intégré » | Identifiant collaborateur visible du RH seulement (NC-2) | 17 |
| Manager de l'offre qui est un supérieur du candidat | Cas **toléré et prévenu avant l'envoi** (RG-INT-07 point 2), calculé côté serveur ; reste un risque **résiduel accepté**, à écrire dans le rapport | 06 |

## 6. Réutilisation de la fiche : identité seulement

Copie figée du nom, prénom, e-mail professionnel, plus l'identifiant (RH seulement). **Conforme** à la minimisation. Exigences : la réponse de l'API des candidatures est une **liste blanche** (jamais la fiche collaborateur complète filtrée a posteriori) ; les compétences préremplies sont une **copie** relue par le collaborateur ; le formulaire ne charge ni salaire, ni date de naissance, ni soldes (CT-INT-05).

## 7. Conflits d'intérêts (manager candidat à une offre de sa ligne)

RG-INT-03 est bonne : exclusion du RH_ADMIN, du manager de l'offre, et du manager dont un subordonné suit l'offre. **Trou** : le contrôle porte sur l'envoi seulement, pas sur les changements ultérieurs, voir **NC-1**. Le contrôle doit aussi être refait **à chaque lecture** (hiérarchie modifiée par un réimport après l'envoi : le manager de l'offre ne doit pas se retrouver subordonné du candidat sans que le RH le voie).

## 8. Retrait, conservation, refus, article 22

- **Retrait** : un clic avec confirmation, traité comme refus « Désistement du candidat », auteur = collaborateur. Conforme. Les entretiens à venir sont annulés sans message au manager actuel.
- **Conservation** : 2 ans à partir du refus ou du retrait, affichée au collaborateur. Conforme au repère CNIL (cité de mémoire : le repère CNIL part du dernier contact, ici la date de refus, équivalente). Candidature « Intégrée » : le contenu rejoint le dossier du salarié. **Purge** non exécutée pendant le projet (données fictives) : à écrire dans la section RGPD du rapport comme mesure nécessaire en production.
- **Refus** : motif et commentaire jamais affichés au collaborateur dans l'application (RG-INT-11). Acceptable **à condition** de ne pas vider le droit d'accès, voir NC-5.
- **Article 22 (décision automatisée)** : **non concerné** si les trois conditions restent vraies : chaque passage de colonne et chaque refus est décidé par une personne ; le comparatif de compétences n'a **aucun score ni classement** (D-042 QJ-12) ; la clôture automatique « Poste pourvu ou offre annulée » est une conséquence de l'état de l'offre, non une appréciation de la personne. Toute évolution vers un tri ou un score automatique rouvre la question.

## 9. Non-conformités réelles et corrections

| N° | Gravité | Constat (une phrase) | Correction attendue | Test |
|---|---|---|---|---|
| **NC-1** | **Majeure** | La réaffectation d'une offre ne refuse que le manager « candidat » (RG-INT-03 point 5) : un RH peut la confier au **supérieur** du candidat, qui découvre alors la candidature sans que le collaborateur ait été prévenu, ou à un **subordonné** qui évalue son supérieur. | Refuser la réaffectation si le nouveau manager est dans la ligne hiérarchique (au-dessus ou en dessous) d'une candidature **non terminée** de l'offre ; message neutre au RH : « Cette réaffectation crée un conflit avec une candidature en cours. » | CT-INT-07 |
| **NC-2** | **Majeure** | RG-INT-13 point 2 affiche « identifiant 1004 » et un lien vers la fiche sur la fiche d'onboarding, alors que RG-INT-05 réserve l'identifiant au RH et que le manager de l'offre voit la checklist : il apprendrait le lien avec la fiche et pourrait ouvrir la fiche si elle est dans sa ligne. | Identifiant et lien vers la fiche **visibles du RH_ADMIN seulement** ; le manager de l'offre voit « Collaborateur interne » sans identifiant ni lien. L'identifiant interne de la candidature dans les adresses est un identifiant **opaque**, jamais le numéro de collaborateur. | CT-INT-05, 17 |
| **NC-3** | Mineure | La base légale annoncée (« intérêt légitime ») n'est pas la bonne pour l'instruction de la candidature. | Écrire « mesures précontractuelles à la demande de la personne (art. 6.1.b) », avec l'intérêt légitime pour la seule conservation après refus (section 2). | Relecture |
| **NC-4** | Mineure | RG-INT-09 place le badge « Reçue / En cours » sur la liste « Offres ouvertes », écran susceptible d'être projeté. | Badge uniquement dans « Mes candidatures » (ouverture volontaire) ; dans « Offres ouvertes », seulement « Tu as déjà candidaté » sans l'état, ou rien. | CT-INT-18 |
| **NC-5** | Mineure | RG-INT-11 dit que le RH « juge de la communication » : formulé ainsi, cela ressemble à un droit de refuser l'accès au motif, alors que le droit d'accès (art. 15) existe. | Écrire : réponse du RH **sous un mois**, communication du motif et des notes qui concernent le collaborateur, sauf ce qui porte atteinte aux droits d'un tiers (par exemple identité d'un autre candidat). | Relecture |
| **NC-6** | Mineure | Rien n'interdit explicitement qu'un entretien ou une tâche « Candidature » apparaisse dans le planning ou « Mes tâches » de la ligne hiérarchique. | Ajouter à RG-INT-07 : aucune tâche, ni événement, ni indisponibilité hors du manager de l'offre et du RH. | CT-INT-04 |

## 10. Journal (RG-INT-16) : conforme, avec 2 précisions

Conforme : auteur, date et heure, action, **sans valeur** (ni message, ni CV, ni compétences, ni motif). À ajouter : la candidature est désignée par son **identifiant opaque**, pas par le nom ; les **tentatives refusées** (RH_ADMIN, conflit, lecture d'une candidature d'un autre, appel du manager actuel) sont journalisées sans donnée de la cible ; le journal n'est lisible que du RH_ADMIN en vue RH. Mettre à jour `docs/rgpd/journalisation.md` (j'attends votre accord, je ne l'ai pas modifié).

## 11. Contrôles CT-INT-xx pour testeur-qa (3 rôles, URL modifiée, appel direct)

| N° | Contrôle |
|---|---|
| CT-INT-01 | RH_ADMIN, freelance (1015), stagiaire, inactif, manager en vue Manager : appel direct d'envoi refusé, aucune carte créée. |
| CT-INT-02 | Envoi en glissant l'identité d'un autre collaborateur, un statut, une source ou une date dans la requête : valeurs ignorées ; doublon et après-clôture refusés ; double clic = 1 carte. |
| CT-INT-03 | Un collaborateur change l'identifiant de candidature dans l'adresse ou l'appel : réponse **identique** à celle d'une candidature inexistante ; identifiant non devinable (pas le numéro de collaborateur). |
| CT-INT-04 | Manager actuel du candidat : appel direct du Kanban, de la fiche, de l'historique, de la candidature = refusé ; aucune trace dans équipe, fiche, tableau de bord, « Mes tâches », notifications, planning, e-mails. |
| CT-INT-05 | Manager de l'offre : réponse sans identifiant collaborateur, salaire, date de naissance, soldes, absences, évaluations, poste actuel (lire la réponse brute). |
| CT-INT-06 | Offre suivie par un supérieur du candidat : l'avertissement est exigé par le serveur ; envoi sans confirmation refusé ; offre hors ligne : pas d'avertissement. |
| CT-INT-07 | Conflits : manager de l'offre, ligne du manager, RH_ADMIN ; réaffectation vers un manager candidat, supérieur ou subordonné d'un candidat = refusée (NC-1). |
| CT-INT-08 | Lecture par le collaborateur : 5 états seulement ; ni motif, note, historique, colonne, entretien, nombre de candidats. |
| CT-INT-09 | Retrait : sa candidature uniquement, colonnes actives uniquement, refus pour celle d'un autre ou « Intégré » ; entretiens à venir annulés. |
| CT-INT-10 | Refus avec motif : le collaborateur n'obtient jamais le motif, même par appel direct de l'historique. |
| CT-INT-11 | Statistiques : ligne « Interne » absente pour manager et collaborateur ; aucune donnée nominative ; seuil de 5 si un jour exposée hors RH. |
| CT-INT-12 | Journal : envoi, retrait, intégration, refus d'accès tracés, sans valeur ; illisible hors RH_ADMIN en vue RH. |
| CT-INT-13 | « Ajouter au vivier » et « Créer le collaborateur » refusés pour une candidature interne ; source « Interne » refusée à la saisie manuelle. |
| CT-INT-14 | Le texte fixe de la section 3 est présent, complet, avec la date de conservation. |
| CT-INT-15 | CV : fichier non public ; adresse temporaire ou contrôle de rôle à chaque ouverture ; essai avec l'adresse d'un autre CV. |
| CT-INT-16 | Date de conservation = refus ou retrait + 2 ans, identique côté RH et côté collaborateur. |
| CT-INT-17 | Fiche d'onboarding : identifiant et lien fiche visibles du RH seulement (NC-2). |
| CT-INT-18 | Liste « Offres ouvertes » : aucun état de candidature affiché (NC-4). |

## 12. Questions pour l'équipe (à consigner dans `docs/decisions.md`)

1. Retenir la base 6.1.b pour l'instruction et 6.1.f pour la conservation ? Recommandation : oui.
2. Accepter le risque résiduel « le manager de l'offre est un supérieur du candidat, prévenu avant envoi » ? Recommandation : oui, à écrire dans le rapport.
3. Refuser toute réaffectation créant un conflit (NC-1) ? Recommandation : oui.
