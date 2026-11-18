# Export « Ajouter à mon agenda » (fichier .ics) : droits, contenu, journalisation

> **Auteur** : agent rgpd-securite. **Créé le** 18/11/2026. **Statut : Proposée** (étape 2 du circuit). Rien n'est validé tant que l'équipe n'a pas relu la spécification et consigné son accord dans `docs/decisions.md`.
> **Règles** : RG-GTA-150 à 153 (`docs/regles/accueil-collaborateur-enrichi.md`). **Décisions** : D-044, D-048, D-075. **Documents liés** : `docs/rgpd/registre-traitement-agenda.md` (mis à jour), `docs/rgpd/accueil-collaborateur.md`, `docs/rgpd/matrice-droits.md` (partie 12).
> **Données** : uniquement le fichier fictif `docs/donnees/collaborateurs.csv`.

---

## 1. L'essentiel en 8 points

1. Une personne télécharge **un fichier par absence**, pour **sa propre** absence, à **sa demande** (un clic). Aucune connexion à un service d'agenda, aucun lien d'abonnement, aucun envoi automatique (D-048).
2. Le serveur vérifie à **chaque** appel : session, rôle, statut actif, vue active, **propriétaire de l'absence**, statut « Validée », date de fin non passée, type différent de Maladie. Masquer le bouton ne suffit pas.
3. Un MANAGER ou un RH_ADMIN **ne télécharge jamais l'absence d'un autre**, même s'il la voit dans sa vue.
4. **Refus neutres** : « absence d'un autre » et « absence inconnue » donnent **exactement la même réponse**.
5. Le fichier ne contient que : **« Absent(e) »**, les **dates** (journées entières), un **identifiant stable sans donnée personnelle**. Rien d'autre.
6. **Maladie : jamais exportée** (Q1 option A), et jamais nommée dans un message, un nom de fichier ou une trace.
7. **Trace** de chaque téléchargement et de chaque refus, sans nouvelle table (journal applicatif), sans type ni contenu.
8. **Limite assumée** : si l'absence est annulée après le téléchargement, **l'agenda de la personne n'est pas mis à jour** ; la personne doit la supprimer elle-même. On l'informe avant et après.

## 2. Qui peut télécharger quoi

| Ressource / situation | RH_ADMIN | MANAGER | COLLABORATEUR |
|---|---|---|---|
| Sa propre absence **validée**, à venir ou en cours, type CP, RTT, Absence non rémunérée, Autre | Oui | Oui | Oui |
| Sa propre absence **passée** (fin avant aujourd'hui, date de Paris) | Non (Q7 option A) | Non | Non |
| Sa propre absence **Maladie** (même validée ou « prise en compte ») | Non | Non | Non |
| Sa propre demande **en attente, refusée, annulée, brouillon** | Non | Non | Non |
| L'absence **d'une autre personne**, quel que soit son statut ou son type | **Non** | **Non** (même sa ligne hiérarchique) | **Non** |
| Absence d'une personne inactive, inconnue ou inexistante | Non, même réponse que « d'un autre » | idem | idem |

La Vue active (collaborateur, manager, RH) **ne change rien** : le droit vient du propriétaire de l'absence.

## 3. Contrôles côté serveur (ordre à respecter)

Le développeur contrôle **dans cet ordre** (l'ordre compte : il évite de révéler le statut ou le type de l'absence d'autrui).

| Étape | Contrôle | Si refus |
|---|---|---|
| 1 | Session valide ; sinon rien n'est envoyé (redirection vers la connexion) | Aucune donnée |
| 2 | Personne **active** (rôle et statut relus en base) | Déconnexion, rien n'est envoyé |
| 3 | **Limite de débit** (partie 6) | « Trop de demandes. Réessaie dans quelques minutes. » |
| 4 | Format de l'identifiant d'absence valide | Même réponse que l'étape 5 |
| 5 | L'absence **existe et appartient à la personne de la session** | **« Oups, cette page n'est pas pour toi. »** (identique pour « d'un autre » et « inconnue » : même texte, même code de réponse, durée comparable) |
| 6 | Statut = **« Validée »** | « Cette absence n'est pas validée : tu ne peux pas l'ajouter à ton agenda. » |
| 7 | Date de fin **≥ aujourd'hui** (Paris) | « Cette absence est terminée. » |
| 8 | Type **≠ Maladie** | « Cette absence ne peut pas être ajoutée à ton agenda. » |

Principes complémentaires :
- **L'identifiant de l'absence** envoyé par le navigateur est un identifiant de **ressource**, pas de personne : il est **toujours vérifié** (étape 5). Il doit être **non devinable** (identifiant aléatoire, pas un compteur 1, 2, 3).
- **Aucun autre paramètre n'est lu** : un `titre`, `type`, `description`, `nom`, `matricule` ou `format` reçu est ignoré.
- **Seule la méthode de lecture normale** est acceptée ; les autres sont refusées.
- La lecture en base se fait avec les mêmes garde-fous que les autres services (clé de service utilisée seulement après les étapes 1 à 5, P-06).
- Le message de l'étape 8 ne nomme **pas** le type.
- Les messages de l'étape 6 ne sont donnés qu'au propriétaire (l'étape 5 passe avant).

## 4. Contenu minimal du fichier

| Élément | Contenu | Pourquoi |
|---|---|---|
| Événement | **Un seul** | Un fichier = une absence |
| Titre (`SUMMARY`) | **« Absent(e) »**, texte **écrit en dur** dans le code, jamais construit à partir d'une donnée | Aucun type, aucun nom |
| Dates | Journées entières, du début à la fin **incluse** (le format attend le lendemain comme borne de fin) ; reconstruites à partir de dates **validées** (chiffres seulement) | Pas de texte libre possible |
| Demi-journée | Journée entière (Q3), dite dans le message de téléchargement | Pas d'horaire inventé |
| Identifiant (`UID`) | **Stable** (même absence, même identifiant) ; dérivé de l'identifiant aléatoire de l'absence, ou mieux, d'une **empreinte à clé secrète** de cet identifiant (la clé reste côté serveur) ; seulement des lettres hexadécimales et des tirets, suivi d'un suffixe neutre | Ne contient ni matricule, ni nom, ni type, ni dates ; n'expose pas l'identifiant réel de la base |
| Marque d'horodatage (`DTSTAMP`) | Instant de génération (exigé par le format) ; donnée non personnelle. Deux téléchargements ont donc le **même UID**, mais pas forcément le même horodatage | Lire « fichiers identiques » (RG-GTA-150) comme « même UID » |
| Confidentialité | `CLASS:PRIVATE` recommandé (respecté de façon inégale selon les agendas : ne pas s'y fier) | Réduit l'affichage aux collègues ayant accès à l'agenda |
| Autres champs | **Aucun** : ni description, ni lieu, ni invité, ni organisateur, ni rappel, ni catégorie, ni lien, ni solde, ni valideur, ni durée | Minimisation (art. 5.1.c) |
| Identifiant de produit (`PRODID`) | Texte fixe neutre, sans personne | — |
| Nom du fichier | `jules-absence-AAAA-MM-JJ.ics` (date de début **validée**) ; jamais le nom, le matricule, le type, ni une valeur reçue du navigateur | Aucun indice sur la personne |
| En-têtes de la réponse | Type « text/calendar », jeu de caractères UTF-8, **téléchargement** (pièce jointe), « no-store » (aucun cache), « nosniff » (déjà posé globalement) | Pas de copie dans un cache partagé |

### Neutralisation des caractères spéciaux (injection dans le fichier)

Un fichier .ics est un texte découpé en **lignes**. Un saut de ligne glissé dans une valeur permettrait d'**ajouter un champ** (un invité, une description, un lieu). Parades obligatoires :

1. **Aucune donnée saisie par un utilisateur n'entre dans le fichier** : ni nom, ni prénom, ni commentaire, ni motif. Le titre est écrit en dur. C'est la **meilleure protection**.
2. Si une valeur venant de la base doit y entrer (dates, identifiant), elle est **recontrôlée par format strict** (dates `AAAA-MM-JJ` valides, identifiant fait de caractères sûrs) et **refusée** sinon, au lieu d'être « nettoyée ».
3. Si, un jour, une valeur libre devait y entrer : échapper la barre oblique inverse, le point-virgule, la virgule et les sauts de ligne (règle du format), et supprimer les retours à la ligne. **Interdit pour cette version.**
4. Fin de ligne du format (retour chariot + saut de ligne), lignes longues repliées selon la règle des 75 caractères.
5. Le **nom du fichier** n'est jamais composé à partir d'une valeur libre ; il contient seulement une date validée (pas de saut de ligne possible dans l'en-tête de téléchargement).
6. Test d'injection : voir CT-ICS-15 et CT-ICS-16.

## 5. Limite de débit

- Proposition : **20 téléchargements par personne et par 10 minutes**, puis refus neutre (étape 3). Aucun verrouillage du compte.
- **Limite honnête** : sans table ni service partagé, un compteur en mémoire n'est pas fiable sur un hébergement par fonctions éphémères (chaque instance a son compteur). Il limite l'abus simple, il n'est pas une garantie. À écrire dans le rapport. En production : règle de limitation au niveau de la plateforme ou compteur partagé.
- Risque réel faible : seules les données **propres** à la personne sont servies.

## 6. Trace (journal applicatif, sans table, Q4 option A)

| Événement | Tracé | Contenu de la trace | Jamais dans la trace |
|---|---|---|---|
| Téléchargement réussi | Oui | Date et heure (serveur), **matricule technique** de l'auteur, **identifiant de l'absence**, résultat « ok » | Type, nom, prénom, commentaire, dates de l'absence, contenu du fichier |
| Refus (absence d'autrui, inconnue, non validée, annulée, passée, Maladie) | Oui | Date et heure, matricule de la personne connectée, identifiant demandé, code de résultat | Idem, et **le code ne distingue pas la Maladie** |
| Limite de débit atteinte | Oui | Date et heure, matricule | — |
| Appel sans session | Pas de matricule : seulement le fait et l'heure | — | — |

- **Un seul code** pour tous les refus « absence non exportable » (non validée, annulée, passée, Maladie) : sinon la trace révèlerait la Maladie à toute personne qui lit les journaux techniques. Le code « autrui ou inconnue » reste distinct (signal de tentative).
- **Auteur = session** (P-03), date = serveur. Aucun journal ne peut être modifié par l'utilisateur.
- **Conservation** : pendant le projet, durée du journal du fournisseur d'hébergement (courte, à vérifier selon l'offre). En production : **1 an**, dans le journal applicatif en base (option B de Q4), cohérent avec D-033.
- **Limite assumée** : cette trace n'a pas la valeur probante des journaux d'absences (ils restent dans la base, RG-GTA-83). Elle sert à repérer un abus, pas à prouver une validation.
- **Aucun état** « déjà exporté » n'est enregistré.

## 7. Consentement et information de la personne

| Sujet | Position |
|---|---|
| **Base légale** | **Acte volontaire de la personne**, à chaque téléchargement (art. 6.1.a, consentement) : c'est un **export manuel**, rien n'est actif en continu, il n'y a donc **rien à retirer** après coup côté application. Aucune case précochée. Aucun état de consentement n'est enregistré (cohérent avec « aucun état mémorisé ») |
| **Information avant le clic** | Une ligne courte près du bouton (et dans le détail de l'absence) : « Le fichier contient seulement « Absent(e) » et les dates. Il ne se met pas à jour tout seul. » Lien « En savoir plus » vers la mention complète |
| **Information après le clic** | Le message prévu en RG-GTA-150 : demi-journées en journée entière ; si l'absence est annulée, il faut la supprimer aussi de son agenda |
| **Ce qui part** | Dates et mot « Absent(e) ». **Rien d'autre** |
| **Ce qui ne part jamais** | Type, commentaire, solde, valideur, motif, nom |
| **Qui peut voir ensuite** | Cela dépend de **l'agenda choisi** par la personne : si cet agenda est partagé (collègues, employeur), ils verront « Absent(e) » et les dates. À dire dans la mention complète |
| **Limite** | L'agenda de la personne **n'est pas mis à jour** si l'absence est annulée (S-AGD-03). Mention dans le message de téléchargement, l'astuce 10 et la confirmation d'annulation (RG-GTA-153) |
| **Droits** | Accès, rectification, effacement : par l'application. Pour la copie dans son agenda : la personne la **supprime elle-même** |
| **Candidats** | Non concernés : aucun candidat dans ce fichier |

## 8. Conservation

| Donnée | Durée |
|---|---|
| Fichier .ics | **Non conservé** par l'application (généré à la volée, rien n'est stocké) |
| Trace | Voir partie 6 |
| Copie dans l'agenda de la personne | Hors de notre maîtrise ; supprimée par la personne |
| État « déjà exporté » | N'existe pas |

## 9. Consignes pour ux-ui et pour rh-metier

- Aligner la maquette **A-16** : titre « Absent(e) » seul, sans description « Voir dans jules. ».
- Ajouter l'**information avant le clic** (partie 7) ; message de téléchargement conforme à RG-GTA-150 ; messages de refus des étapes 5 à 8 ; message de débit.
- Aucun Jules sur le message de refus pour Maladie ; le libellé n'indique pas le type.
- **rh-metier** : lire « fichiers identiques » de RG-GTA-150 comme « même UID » (partie 4, horodatage) ; confirmer qu'une absence « en cours » (fin = aujourd'hui) est exportable ; ajouter la phrase de suppression au rappel d'une annulation par le RH (question QAC-03).

## 10. Cas de contournement à transmettre à testeur-qa (export)

Données : 1004 (valideur 1002), 1009, 1010, 1002, 1091 (RH_ADMIN), 1094, 1062 (freelance). Dates du scénario : 1004 a un CP validé du 21/12/2026 au 23/12/2026, une RTT validée le 08/01/2027, une Maladie validée du 07/12/2026 au 08/12/2026. Jour de test : 15/12/2026.

| N° | Situation de départ | Action à tenter | Résultat attendu | Gravité |
|---|---|---|---|---|
| CT-ICS-01 | 1004, CP validé 21/12 au 23/12/2026 | Cliquer « Ajouter à mon agenda » | Fichier `jules-absence-2026-12-21.ics`, message RG-GTA-150, dates 20261221 et 20261224 ; **rien d'autre** que « Absent(e) », dates, UID | Majeure |
| CT-ICS-02 | 1004 | Appeler l'export avec l'identifiant d'une absence de 1010 (adresse directe) | « Oups, cette page n'est pas pour toi. », **aucun fichier** ; trace de refus | **Bloquante** |
| CT-ICS-03 | 1004 | Appeler l'export avec un identifiant inventé, mal formé, vide, ou très long | **Même réponse** (texte, code, forme) qu'en CT-ICS-02 | Majeure |
| CT-ICS-04 | 1004, Maladie validée du 07/12 au 08/12/2026 (et une autre « prise en compte ») | Appeler l'export de cette absence | « Cette absence ne peut pas être ajoutée à ton agenda. », aucun fichier ; **ni « Maladie » ni « arrêt »** dans la réponse, l'adresse, le nom de fichier, la trace | **Bloquante** |
| CT-ICS-05 | 1004, CP « En attente » ; 1009, CP refusé ; un brouillon ; une absence annulée (par 1004 puis par 1091) | Appeler l'export de chacune | « Cette absence n'est pas validée… », aucun fichier. Le bouton est absent **et** l'appel direct est refusé | **Bloquante** |
| CT-ICS-06 | 1004, CP validé 21/12 au 23/12/2026 | Appeler l'export le 24/12/2026 ; puis un CP dont la fin est aujourd'hui | Le 24/12 : « Cette absence est terminée. » ; fin = aujourd'hui (Paris, même à 23 h 30) : fichier fourni | Majeure |
| CT-ICS-07 | 1002 (MANAGER, Vue manager) voit le CP validé de 1004 | Appeler l'export de l'absence de 1004 | Refus **identique** à CT-ICS-02, aucun fichier ; aucun bouton visible dans sa vue | **Bloquante** |
| CT-ICS-08 | 1002 en Vue collaborateur ; 1094 (ligne indirecte de 1004) | Idem | Refus identique | **Bloquante** |
| CT-ICS-09 | 1091 (RH_ADMIN, Vue RH) | Appeler l'export de 1004 (CP, puis Maladie) | Refus identique pour les deux, **même texte** ; aucun indice sur le type | **Bloquante** |
| CT-ICS-10 | Aucune session ; session expirée ; compte devenu inactif | Appeler l'export | Redirection vers la connexion ou déconnexion ; **aucun fichier, aucune donnée** | **Bloquante** |
| CT-ICS-11 | 1004 | Envoyer l'appel avec une autre méthode HTTP ; ajouter `?titre=`, `?type=Maladie`, `?description=`, `?matricule=1005`, `?nom=` | Méthode refusée ; paramètres **ignorés** ; fichier identique à CT-ICS-01 | Majeure |
| CT-ICS-12 | 1004, 2 téléchargements de la même absence ; 2 absences du même jour | Comparer | Même UID pour la même absence ; UID différents pour deux absences ; **UID sans matricule, nom, type, dates** | Majeure |
| CT-ICS-13 | 1004 | Ouvrir le fichier dans un éditeur de texte | Ne contient ni « 1004 », ni nom, ni « CP » ou « RTT », ni « Maladie », ni description, lieu, invité, organisateur, rappel ; **un seul événement** | **Bloquante** |
| CT-ICS-14 | 1004 | Relever les en-têtes et le nom du fichier | Type « text/calendar », UTF-8, téléchargement, **no-store**, nosniff ; nom `jules-absence-AAAA-MM-JJ.ics` seulement | Majeure |
| CT-ICS-15 | Copie du fichier fictif : 1004 a un CP validé avec un commentaire contenant un saut de ligne suivi de `ATTENDEE:` puis `DESCRIPTION:` et du texte comme « Maladie » | Télécharger l'export, l'ouvrir dans un éditeur et l'importer dans un agenda | **Aucune trace** du commentaire ; un seul événement ; aucun invité ni description créés | **Bloquante** |
| CT-ICS-16 | Copie du fichier fictif : un nom ou prénom de collaborateur contenant virgule, point-virgule, apostrophe, barre oblique inverse, retour à la ligne | Télécharger l'export | Le nom **n'apparaît pas** dans le fichier ; nombre de lignes identique à CT-ICS-13 ; en-tête de téléchargement intact | Majeure |
| CT-ICS-17 | 1004 | Tenter plus de 20 téléchargements en 10 minutes | Refus neutre à partir de la limite ; compte non bloqué ; trace du refus | Mineure |
| CT-ICS-18 | 1004 (téléchargement réussi, refus CT-ICS-02, refus Maladie CT-ICS-04, refus « passée » CT-ICS-06) | Lire le journal applicatif | Chaque événement tracé avec date, matricule, identifiant d'absence, code ; **aucun type, nom ni commentaire** ; les refus Maladie et « passée » portent **le même code** | Majeure |
| CT-ICS-19 | 1004, absence du 24/12/2026 (« L'après-midi ») au 28/12/2026 ; absence du 30/12/2026 au 31/12/2026 | Télécharger | Journées entières ; message « Les demi-journées y apparaissent en journée entière » ; fin du 31/12 : borne 20270101 | Mineure |
| CT-ICS-20 | 1004, CP validé et déjà téléchargé | Annuler (par 1004 puis par 1091) ; rappeler l'ancien lien | Confirmation d'annulation avec « pense à l'y supprimer » ; l'ancien lien refuse (« n'est pas validée ») ; solde recrédité selon RG-GTA-79 | Majeure |
| CT-ICS-21 | 1004 | Aller sur l'accueil et sur « Mes absences » | Information avant le clic présente (« Absent(e) » et dates, pas de mise à jour automatique) | Mineure |
| CT-ICS-22 | 1062 (freelance), « Autre » validée | Télécharger | Fichier conforme ; titre « Absent(e) » ; aucune mention de solde | Mineure |
| CT-ICS-23 | 1004, Maladie validée le même jour qu'un CP en demi-journées complémentaires | Télécharger l'export du CP | Le fichier du CP ne contient aucune indication de la Maladie | Majeure |

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création : droits d'export, contrôles serveur, contenu du fichier, neutralisation, trace, consentement, conservation ; cas CT-ICS-01 à 23. | agent rgpd-securite |
