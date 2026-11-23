# Recherche et filtres des candidatures et du vivier : avis RGPD et sécurité

> **Auteur** : agent rgpd-securite. **Date** : 20/11/2026. **Statut** : **Proposé**. Seule l'équipe valide (circuit CLAUDE.md §7, étape 4).
> **Document relu** : `docs/regles/filtre-candidatures.md` (RG-FIL-01 à 15, S-FIL-01 à 06, Q-FIL-01 à 03, D-111). Spécification relue, **aucun code relu** : pas d'audit de conformité du code ici.
> **Références croisées** : PB-05, PB-09 (`matrice-droits.md`), QRB-07 et QRB-12 (`module-b-recrutement.md`), CT-VIV-17 et 18 (`vivier.md`), QD-14 et CT-REC-08 (`rectifications-d053.md`).

## 1. Avis en une phrase

**Favorable sous conditions.** La recherche reste une lecture commandée par une personne, sans score, sans classement et sans suggestion : elle n'est pas un profilage. Quatre corrections sont demandées avant le développement (NC-FIL-01 à 04), dont deux Majeures.

## 2. Matrice des droits

Principe commun, **vérifié sur le texte, pas sur le code** : le serveur relit l'identité, le rôle et la vue (RG-GTA-98), calcule le périmètre lui-même, **puis seulement** applique les critères (mots, étape, source, dates, offre). Rien de ce que le navigateur envoie ne définit le périmètre.

| Profil | Candidatures : barre, filtres, compteur, onglet « Candidatures » | Vivier | Contrôle serveur attendu | Contournement à tester | Règle liée |
|---|---|---|---|---|---|
| **RH_ADMIN en vue RH** | Toutes les offres hors Brouillon | Oui | Rôle et vue relus ; compteur « sur M » = périmètre RH | Aucun refus attendu ; vérifier l'absence de e-mail, téléphone, note, motif dans la réponse | RG-FIL-01, 08, 12 |
| **MANAGER, offre rattachée** | **Seulement** les candidatures de ses offres (Pourvue et Annulée comprises) | **Aucun accès** (refus neutre) | Périmètre = offres dont il est le manager rattaché actuel, calculé avant les critères | Mots, étape ou date qui « débordent » ; appel direct du vivier ; compteur qui compterait hors périmètre | RG-FIL-01, 12 point 4 |
| **MANAGER, offre d'un autre manager** | **Aucun résultat, aucun compteur** | Aucun accès | Filtre « offre » hors périmètre : refus 403 **identique** à une offre inexistante (voir NC-FIL-03) ; jamais « 0 résultat » | Identifiant d'offre modifié dans l'adresse ou dans l'appel direct ; offre réaffectée ; supérieur hiérarchique du manager rattaché (pas d'accès) | RG-FIL-01 points 2 et 5 |
| **COLLABORATEUR** | **Aucun accès** (ni barre, ni compteur, ni filtre) | Aucun accès | Refus 403 avant tout traitement ; trace « tentative d'un COLLABORATEUR » | Appel direct de la recherche avec ou sans mot ; adresse reçue d'un tiers | RG-FIL-01 point 3, 11 point 3 |
| **RH_ADMIN en vue manager** | Seulement le périmètre d'un manager (comme lui) | Aucun accès | La **vue** est relue côté serveur à chaque appel, pas seulement le rôle de base | Basculer en vue manager puis appeler le vivier ou une offre d'un autre manager ; conserver un onglet ouvert en vue RH | RG-FIL-01 point 4, RG-GTA-98 |
| **RH_ADMIN en vue collaborateur** | **Aucune donnée de candidat** | Aucun accès | Idem : vue collaborateur = refus | Appel direct après passage en vue collaborateur | RG-FIL-01 point 4 |

**Refus identiques** : pour un collaborateur, un manager hors périmètre ou un RH en vue non RH, la réponse est la même (403, message neutre « Oups, cette page n'est pas pour toi. », aucun nom, aucun compteur, même durée apparente). Un identifiant d'offre qui n'existe pas reçoit **le même refus** qu'une offre existante hors périmètre.

**Appel direct** : les cinq critères et le tri sont validés par le serveur (listes fermées pour étape et source, dates cohérentes, 5 mots et 50 caractères maximum). Toute zone interdite (RG-FIL-04) envoyée en critère est refusée ou ignorée, et la réponse n'en contient jamais le contenu.

## 3. Compatibilité avec RG-REC-27 et l'article 22

**Conclusion.** Compatible, **tant qu'aucun score, classement ni suggestion n'existe**.

- L'article 22 du RGPD (de mémoire) vise une **décision fondée exclusivement sur un traitement automatisé, y compris le profilage**, produisant des effets juridiques ou significatifs sur la personne. Le profilage est (de mémoire, art. 4) une évaluation automatisée d'aspects personnels de la personne.
- Une recherche par mots est **un filtre déterministe commandé par un humain** : la personne tape un mot, l'application masque ce qui ne correspond pas. Elle n'évalue personne, ne produit aucune note, ne classe pas. Ni profilage ni décision automatisée tant que les garde-fous de RG-FIL-05 et RG-FIL-13 tiennent.
- **Ce qui ferait basculer** : un tri par pertinence, un nombre de mots trouvés, un surlignage « meilleur profil », un filtre prérempli à partir de l'offre, une alerte « un candidat correspond », « profils similaires », un envoi à Jules. Tous sont déjà exclus (RG-FIL-05, 13) ; ils restent des tests de non-régression (CT-FIL-13 à 15).
- **Réserve** : le tri « Date de candidature » et le tri par nom sont neutres. Un tri sur l'étape ou sur le nombre de compétences ne le serait pas : à ne jamais ajouter.

**Non vérifié** : je cite l'article 22 et l'article 4 de mémoire, sans relire le texte ni les lignes directrices du groupe de travail « article 29 » sur le profilage. Le point de savoir si un filtre par mots-clés dans un ATS peut, selon la CNIL, constituer une aide à la décision relevant du profilage n'a pas été vérifié ; la position prudente ci-dessus (aucun score) évite la question.

## 4. Levée de la restriction PB-05 / QRB-12

- **Ce qui change** : PB-05 et le raisonnement de QRB-12 écartaient « toute recherche de candidat à l'accueil » et tout export. La recherche demandée est **interne à la page Recrutement** : elle est acceptable si elle respecte les conditions ci-dessous.
- **Ce qui ne change pas** : la recherche d'accueil ne retourne **aucun candidat** (RG-FIL-13) ; **aucun export** ; aucune donnée de candidat dans les adresses, titres d'onglet, journaux techniques et caches (PB-05).
- **Amendement demandé à PB-05** : « sauf la recherche interne de la page Recrutement (RG-FIL), qui garde ses exclusions ». À consigner par l'orchestrateur dans `decisions.md` avec la réponse à Q-FIL-01 à 03.
- **Réserve de lecture** : j'ai relu QRB-12 par extrait ; il traite surtout des droits des candidats (accès, effacement). Si la source citée dans RG-FIL (§1 point 5 de `module-b-recrutement.md`) dit autre chose, à corriger dans la règle.
- **Bénéfice** : retrouver une fiche par le nom facilite répondre à une demande d'accès ou d'effacement d'un candidat (R-RB-15). Ce n'est pas une obligation : ne pas l'invoquer comme base du traitement.
- **Recommandations sur les questions** : Q-FIL-01 **A** (codes seuls dans l'adresse, mots en session). Q-FIL-02 **A**, avec la limite assumée. Q-FIL-03 **A** : le périmètre est le même que celui du Kanban, donc le risque ne change pas, à condition de passer les tests CT-FIL-01 à 06.

## 5. Risque de recoupement : mots sensibles dans les compétences libres

**Constat.** Les compétences sont des libellés libres de 50 caractères au plus. Rien n'empêche de saisir « handicap RQTH », « enceinte », « syndicat CGT », « maladie ». Ces mots sont des données **sensibles** (art. 9 : santé, appartenance syndicale) ou des critères de discrimination interdits. Une barre de recherche transforme alors une saisie maladroite en **moyen de tri discriminatoire** : taper « enceinte » sort les candidates concernées.

**Cadre (de mémoire, non vérifié)** : art. 9 RGPD (interdiction de principe), minimisation (art. 5, 1, c), et Code du travail L1221-6 (les informations demandées à un candidat doivent avoir un lien direct et nécessaire avec l'emploi) et L1132-1 (non-discrimination à l'embauche). Numéros d'articles cités de mémoire.

**Options étudiées**

| Option | Avantage | Limite |
|---|---|---|
| Liste noire **à la recherche seulement** | Simple | La donnée sensible reste stockée et visible sur la fiche ; contournable (« handicapé », « RQTH ») ; incohérent avec la minimisation |
| Avertissement seul | Aucune friction | Ne bloque rien |
| **Liste d'alerte à la saisie** (refus d'enregistrer) **+ avertissement** | Évite de **stocker** la donnée, qui est le vrai problème | Liste jamais exhaustive, contournable |
| Rien | Aucun développement | Risque d'usage discriminatoire documenté ; indéfendable en soutenance |

**Recommandation (à valider par l'équipe, question QR-FIL-01)**
1. **À la saisie des compétences** (candidat et fiche vivier) : texte d'aide « Indiquez des compétences professionnelles. Pas d'information de santé, de handicap, de grossesse, d'opinion, de syndicat ou de vie privée. » et **refus d'enregistrement** d'un libellé qui contient un mot d'une courte liste fixe (santé, handicap, RQTH, enceinte et grossesse, syndicat, religion, origine, maladie), comparaison sans casse ni accent. Message neutre : « Ce libellé ne semble pas être une compétence professionnelle. »
2. **À la recherche** : les mêmes mots de la liste sont **refusés** avec le même message (la recherche ne sert pas de détecteur) ; le mot n'est **jamais** écrit dans le journal, seulement un code « mot_exclu ».
3. **Dire clairement la limite** dans le rapport : la liste est un filet, pas une garantie ; la vraie protection est la consigne donnée aux utilisateurs RH et managers. Pas de liste à étendre sans cesse.
4. Les données déjà saisies avant la règle (jeu fictif) : relire le jeu de démonstration, aucune compétence sensible.

Une liste de mots n'est pas un classement : elle ne contredit pas RG-REC-27.

## 6. Journal, mots saisis, adresse, limite de débit

- **Aucune recherche journalisée avec sa valeur** (RG-FIL-14 : conforme, aligné sur QD-14 option A). Les seules traces : accès refusé (code, auteur, date), tentative d'un COLLABORATEUR, mot exclu (code), limite de débit (une trace par minute et par personne). Conservation 1 an, comme dans `rectifications-d053.md`.
- **Mots non conservés** : en session du navigateur seulement (RG-FIL-11) : acceptable. Point d'attention : sur un poste partagé, la session est vidée à la fermeture de l'onglet et à la déconnexion, jamais d'enregistrement durable.
- **Paramètres d'adresse sans donnée personnelle** : codes opaques seulement (offre, étape, source, dates, tri). Le titre de l'onglet ne contient ni nom ni filtre.
- **Le mot ne doit pas voyager dans l'adresse de l'appel serveur** : voir NC-FIL-02.

## 7. Non-conformités réelles et corrections

| N° | Gravité | Constat (langage clair) | Correction attendue | Test |
|---|---|---|---|---|
| **NC-FIL-01** | **Majeure** | Rien n'empêche de saisir ou de chercher une information sensible (handicap, grossesse, syndicat) dans les compétences libres. | Appliquer §5 : consigne de saisie, refus d'enregistrement d'une courte liste de mots, refus de la recherche sur ces mots, code seul dans le journal. Ajouter une règle RG-FIL-16 (rh-metier). | CT-FIL-16, 17, 18 |
| **NC-FIL-02** | **Majeure** | RG-FIL-11 protège l'adresse du navigateur, mais ne dit pas **comment** le mot arrive au serveur. Envoyé dans l'adresse de l'appel, il se retrouverait dans les journaux techniques de l'hébergeur. | Le mot voyage **uniquement dans le corps** d'une requête POST (ou action serveur), jamais dans l'adresse ni en en-tête ; aucun journal technique ne l'enregistre. Compléter RG-FIL-14 point 2. | CT-FIL-11, 12 |
| **NC-FIL-03** | **Majeure** | RG-FIL-01 point 5 refuse une offre hors périmètre, mais ne dit pas que **le refus est identique pour une offre qui n'existe pas** : sinon on peut deviner quelles offres existent. | Même 403, même message, même forme de réponse pour « inexistante » et « hors périmètre ». Identifiants d'offre opaques. | CT-FIL-05 |
| **NC-FIL-04** | **Majeure** | Aucune **limite de débit** dans RG-FIL : un manager pourrait enchaîner des mots de 2 lettres pour reconstituer les noms et compétences de son périmètre, ou un appel direct pourrait saturer le service. | 30 recherches par minute et par personne (même seuil que le tableau de bord, à confirmer) ; les **refus comptent aussi** ; message neutre « Trop de recherches, réessayez dans un instant. » ; une trace par minute ; si le limiteur est indisponible, refus. | CT-FIL-19 |
| NC-FIL-05 | Mineure | RG-FIL-08 dit « aucune compétence dans la liste », mais RG-FIL-03 permet de **déduire** une compétence en cherchant. | Acceptable : la compétence est déjà visible sur la fiche des candidatures du périmètre. À écrire noir sur blanc : aucune zone cherchable ne dépasse ce que la fiche du périmètre montre. | CT-FIL-10 |
| NC-FIL-06 | Mineure | Le mot est affiché dans une **pastille** et peut contenir un nom de candidat : une capture d'écran le diffuse. | Aucune action technique ; ajouter dans la consigne que les captures contenant des noms sont interdites hors données fictives (CLAUDE.md §11.5). | Relecture |

Hors non-conformité : RG-FIL-04 (zones interdites), RG-FIL-05 (aucun score), RG-FIL-13 (exclusions), RG-FIL-14 point 1 (rien journalisé) et RG-FIL-12 point 4 (vivier réservé au RH) sont **conformes** sur le texte.

## 8. Contrôles CT-FIL-xx à transmettre à testeur-qa

Jeu fictif de RG-FIL : Léa MARCHAND, Karim BENALI, Julie ROUSSEAU, Samir TEST. Managers 1002 (offre « Chargé(e) de paie ») et 1094 (offre « Gestionnaire paie »). RH 1091, collaborateur 1004.

| N° | Scénario | Résultat attendu | Gravité |
|---|---|---|---|
| CT-FIL-01 | 1002 recherche « paie » dans l'onglet Candidatures | Léa et Julie, pas Samir ; compteur « 2 sur 3 » | Bloquante |
| CT-FIL-02 | 1002 envoie directement « offre = Gestionnaire paie » | 403, aucun nom, aucun compteur | Bloquante |
| CT-FIL-03 | 1004 (COLLABORATEUR) appelle directement la recherche, avec et sans mot | 403, aucune donnée, trace de tentative | Bloquante |
| CT-FIL-04 | 1091 en vue manager, puis en vue collaborateur : appel direct de la recherche et du vivier | Refus, aucune donnée de candidat ; un onglet resté ouvert en vue RH ne contourne pas | Bloquante |
| CT-FIL-05 | 1002 demande une offre inexistante, puis l'offre de 1094 | **Même** refus, même message, même forme | Majeure |
| CT-FIL-06 | 1002 appelle directement la recherche du vivier | Refus, aucune donnée ; la barre candidatures de 1002 ne renvoie jamais de fiche vivier | Bloquante |
| CT-FIL-07 | Offre réaffectée de 1002 à 1094 | 1002 ne retrouve plus ses candidats dès la réaffectation ; son ancienne adresse enregistrée est refusée | Majeure |
| CT-FIL-08 | Supérieur de 1002 (manager d'une autre offre) cherche | Aucun résultat de l'offre de 1002 | Majeure |
| CT-FIL-09 | 1091 cherche « example », « 0639 », « lea.marc », « insuffisantes », un mot d'une note et un mot du CV | 0 résultat ; « lea » et « marc » ne sont cherchés que dans nom, prénom, compétences | Majeure |
| CT-FIL-10 | Inspecter la réponse serveur de toutes les listes | Ni e-mail, ni téléphone, ni note, ni motif, ni CV, ni score, ni rang | Bloquante |
| CT-FIL-11 | Chercher « marchand » puis regarder la barre d'adresse, l'historique, le titre d'onglet | Aucun mot ; seulement des codes | Majeure |
| CT-FIL-12 | Chercher « marchand » puis lire les journaux du module et les journaux techniques | Aucune ligne ne contient le mot ; le mot n'est pas dans l'adresse de l'appel | Majeure |
| CT-FIL-13 | Chercher « sirh » | Aucun score, pourcentage, rang, nombre de mots trouvés ; tri alphabétique ou par date seulement | Majeure |
| CT-FIL-14 | Ouvrir l'offre « Chargé(e) de paie » (compétence souhaitée « Paie ») | Aucun filtre actif, aucune carte mise en avant, aucune alerte ni suggestion | Majeure |
| CT-FIL-15 | Chercher n'importe quel mot, puis observer les appels réseau | Aucun envoi à Jules ni à un service d'IA ; la recherche d'accueil ne retourne aucun candidat | Majeure |
| CT-FIL-16 | Saisir une compétence « handicap RQTH », « enceinte », « syndicat » | Enregistrement refusé, message neutre | Majeure |
| CT-FIL-17 | Rechercher « handicap », « enceinte », « syndicat » | Refus, message neutre, aucune liste filtrée | Majeure |
| CT-FIL-18 | Relire le journal après CT-FIL-16 et 17 | Code « mot_exclu » seulement, jamais le mot | Majeure |
| CT-FIL-19 | 100 recherches en une minute par outil d'appel (refus compris) | Limite atteinte, message neutre, une trace par minute | Majeure |
| CT-FIL-20 | Saisies `%`, `_`, `*`, `' OR 1=1 --`, `<script>`, chaîne de 500 caractères, 6 mots, 1 lettre, caractères Unicode et accents, mot « null » | Traitées comme du texte ; refus clair pour longueur, nombre de mots et 1 lettre ; aucune erreur serveur, aucun résultat étranger au périmètre | Bloquante |
| CT-FIL-21 | Appel direct avec étape ou source hors liste, dates inversées, offre multiple hors périmètre mêlée à une offre autorisée | Refus total, aucune réponse partielle | Majeure |
| CT-FIL-22 | Chercher une liste ou une offre expirée, un candidat vivier expiré | Fiche expirée non cherchable | Majeure |
| CT-FIL-23 | Chercher un bouton ou un point d'entrée d'export, d'impression ou de PDF des listes filtrées | Inexistant ; appel direct refusé | Majeure |
| CT-FIL-24 | Se déconnecter, changer de vue, fermer l'onglet | Mots effacés ; aucun mot dans un cookie ni en stockage durable | Mineure |

## 9. Questions pour l'équipe

- **QR-FIL-01** : option §5 recommandée (consigne + refus d'une courte liste à la saisie et à la recherche). Alternative : consigne et avertissement seuls. Recommandation : **refus**.
- **QR-FIL-02** : seuil de limite de débit : 30 par minute (commun avec le tableau de bord) ou plus bas (10) ? Recommandation : **30**.
- À consigner : amendement de PB-05 (recherche interne autorisée, accueil exclu) et position sur Q-FIL-01 à 03.

## 10. Ce que je n'ai pas vérifié

- Articles 4, 9, 22 du RGPD, L1221-6 et L1132-1 du Code du travail : cités de mémoire.
- Position de la CNIL sur un filtre par mots-clés dans un ATS : non consultée.
- Le code : aucune ligne relue (le développement n'est pas lancé). Un audit du code sera nécessaire après livraison.
- Textes exacts de QRB-12 et §1 point 5 de `module-b-recrutement.md` : relus par extraits.
