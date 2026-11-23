# Tableau de bord manager : droits, protection des données, journalisation

> **Auteur** : agent rgpd-securite. **Créé le** 18/11/2026.
> **Statut** : **Proposée** (étape 2 du circuit, CLAUDE.md §7). Rien n'est validé tant que l'équipe n'a pas relu la spécification complète (règles de rh-metier, ce document, matrice partie 11, maquette d'ux-ui) et consigné son accord dans `docs/decisions.md`. **Aucun code avant cet accord.**
> **Sources** : CDC §5.1, §5.4, §11 ; `docs/regles/tableau-de-bord-manager.md` (RG-GTA-114 à 129, QTB-01 à 09) ; `docs/rgpd/absences.md` (§3, §5, §6, R-ABS-05) ; `docs/rgpd/matrice-droits.md` (parties 5, 6, 10) ; `docs/rgpd/rectifications-d053.md` (vues, export) ; décisions D-006, D-017, D-024, D-031, D-032, D-033, D-042, D-044, D-051, D-053, D-054, D-059, D-062, D-064, D-065, Q-20 ; RGPD art. 5.1.c, 9, 25, 32 ; CNIL, référentiel « gestion du personnel ».
> **Document lié** : `docs/rgpd/matrice-droits.md`, partie 11 (TBM-01 à TBM-14). Il complète les lignes TB-01 à TB-06 de la partie 6.
> **Données** : uniquement le fichier fictif `docs/donnees/collaborateurs.csv`.

---

## 1. L'essentiel en 10 points

1. **Le tableau de bord ne donne aucun droit nouveau.** Il ne montre que ce que le manager peut déjà voir (sa ligne hiérarchique, D-006), sous une forme plus résumée.
2. **Le serveur décide de tout** : qui est connecté, quel rôle, quelle vue, quelle équipe, quelle semaine, quelle date du jour. Le navigateur n'envoie que deux choix : le **périmètre** (« Mes équipes » ou « Toute ma ligne ») et la **semaine**.
3. **Plafond** : jamais une personne hors de la ligne hiérarchique, jamais un inactif, jamais le manager lui-même dans ses indicateurs.
4. **Le filtre de périmètre est appliqué par le serveur**, pas par le navigateur. Choisir « Mes équipes » n'envoie **pas** les 67 personnes de la ligne de 1094 pour les masquer à l'écran : le serveur n'envoie que les 27.
5. **Aucun type d'absence**, nulle part (blocs, alertes, exports) : la réponse du serveur ne contient pas le champ. « Absent(e) » pour tous (D-042, D-051, RG-GTA-123).
6. **Risque de déduction d'une maladie** : il existe, il est **limité mais pas supprimable** (partie 3). Notre position : **garder le total « jours d'absence du mois » comme le CDC le demande**, le calculer avec la **même source** que la liste des absents, n'envoyer **que le total**, et ne rien ajouter qui aide à deviner (pas de date de saisie, pas de compteur, pas de tri par type).
7. **Pas de seuil de taille d'équipe** : il ne protégerait rien (les totaux sont nominatifs) et rendrait le solde moyen inutilisable pour 7 managers sur 15 (partie 3.4).
8. **Alerte « solde négatif »** nominative : acceptable (donnée déjà visible, D-017), à condition de ne jamais la répéter dans les stories, rappels, notifications, exports ni le titre de l'onglet (QTR-02).
9. **Rien n'est stocké** : le tableau de bord est calculé à chaque affichage, sans copie ni mémoire. Pas de « cache partagé » qui pourrait servir la page d'un manager à un autre.
10. **Journal** : on ne trace **pas** chaque consultation (pas de surveillance des managers). On trace les **décisions** (déjà prévu), les **exports** (réussis ou refusés) et les **tentatives refusées**.

---

## 2. Droits par rôle et par vue

Abréviations : **Vue manager** = écran d'accueil de la vue manager (RG-GTA-114) ; **équipe** = personnes actives du périmètre choisi, sans le manager (RG-GTA-116). Le détail ligne à ligne est dans la matrice, partie 11.

| Bloc ou action | MANAGER (vue manager) | RH_ADMIN en vue manager (s'il a un subordonné actif) | RH_ADMIN en vue RH | COLLABORATEUR ou toute personne en vue collaborateur |
|---|---|---|---|---|
| Ouvrir le tableau de bord | Oui | Oui, **sa** ligne seulement | Pas de tableau « manager » ; ~~tableau RH nominatif si QTB-04 option A~~ **REMPLACÉ PAR RG-TBRH (NC-TBRH-05, D-103, D-104)** : tableau RH chiffré, voir la section « Tableau de bord RH » plus bas | **Non** : « Oups, cette page n'est pas pour toi. » |
| Effectif | Oui (équipe) | Oui (sa ligne) | Option A seulement | Non |
| Alertes (demandes en attente, solde négatif) | Oui | Oui | Option A seulement | Non |
| Demandes à valider (Valider / Refuser) | Oui, **celles dont il est valideur**, jamais une Maladie, jamais les siennes | Idem (celles dont il est valideur) ; **« Prendre en compte » une Maladie : pas depuis la vue manager** | Option A : Maladie prise en compte par le RH désigné ou son délégataire | Non |
| Absents de la semaine | Oui, « Absent(e) », périmètre choisi | Oui, sa ligne | Option A, toute l'entreprise active | Non (QR-21) |
| Jours d'absence du mois | Oui, **total seul** | Idem | Option A | Non |
| Solde moyen (CP, RTT) | Oui, **deux moyennes + nombre de salariés** | Idem | Option A | Non |
| Filtre « Mes équipes / Toute ma ligne » | Oui, **seulement si les deux résultats diffèrent** (1094 dans le fichier remis) | Idem | — | Non |
| Exporter « absents de la semaine » et « jours d'absence du mois » | Oui, colonnes fixes, 5 exports par 10 minutes (QD-21) | Oui (sa vue) | Option A, vue RH active | **Non** |
| Voir le type d'une absence | **Jamais** | **Jamais dans cette vue** (le type se voit dans la vue RH, la fiche et le journal) | Pas dans ces blocs | Le sien, dans « Mes absences » |

**Règle générale** : le périmètre effectif est **toujours le plus petit** entre ce que permet le rôle réel (lu en base) et ce que demande la vue (rectifications D-053, §3.2). Un RH_ADMIN en vue manager ne voit **pas** l'entreprise entière.

---

## 3. Risque de déduction d'une maladie par les chiffres du tableau de bord

### 3.1 Le problème, en termes simples

Le CDC (§5.4) demande « le nombre de jours d'absence par collaborateur sur le mois en cours ». Ce total additionne **tous les types**, donc aussi la Maladie, sans le dire. Le manager voit aussi, dans « Qui est absent cette semaine ? », « Absent(e) » avec les dates. Un manager attentif peut **deviner** qu'une absence est une maladie. Ce n'est pas une fuite directe (le mot n'apparaît jamais), mais un indice.

### 3.2 Les façons de deviner (et ce qu'on peut faire)

| N° | Façon de deviner | Gravité | Parade dans le tableau de bord |
|---|---|---|---|
| D-1 | **Par élimination.** Le manager valide lui-même les CP, RTT et absences non rémunérées de son équipe. Une absence « Absent(e) » qu'il n'a **jamais validée** est donc probablement une maladie (ou l'indisponibilité d'un freelance). | Mineure, **non supprimable** (déjà R-ABS-05) | Aucune dans les chiffres. Ne **pas** ajouter d'information qui la renforce (date de saisie, valideur, statut précédent). La limite est écrite dans le rapport. |
| D-2 | **Par différence entre deux blocs.** Si la Maladie était retirée du total mais restait dans la liste des absents (ou l'inverse), l'écart révélerait l'arrêt avec précision. | **Bloquante** si elle se produit | **Même source de calcul** pour la liste et le total : jamais de soustraction. Test CT-TB-14. |
| D-3 | **Absence apparue sans demande préalable** (une Maladie peut être déclarée après coup, les autres types non, RG-GTA-61). | Mineure, non supprimable | Ne **pas** envoyer la date de saisie ni l'identifiant de la demande. |
| D-4 | **Total élevé** (par exemple 15 j en un mois) : indice d'un arrêt long. | Mineure | Aucune parade utile (voir 3.3). Pas de détail, pas de décomposition. |
| D-5 | **Indices d'affichage** : couleur, icône, tri, compteur « dont arrêts », texte « retour prévu le… », « rétablissement ». | Majeure si présent | Même apparence pour tous les types ; tri par date de début puis nom, **sans** critère de type ni d'ancienneté de saisie ; aucun mot qui évoque la santé (consigne ux-ui). |
| D-6 | **Reconstitution dans le temps** : en remontant semaine après semaine, on reconstitue l'historique d'absences d'une personne. | Mineure | Limiter la navigation vers le passé à **12 mois**, comme l'historique d'un membre de la ligne (RG-GTA-84). Question QTR-01. |
| D-7 | **Équipe d'une seule personne** : un « agrégat » sur une personne est cette personne. | Sans effet nouveau | Voir 3.4 : le total est déjà nominatif, donc l'équipe d'une personne ne change rien. |

### 3.3 Pistes écartées, et pourquoi

| Piste | Pourquoi nous ne la recommandons pas |
|---|---|
| **Retirer la Maladie du total** | Crée la déduction D-2 (écart entre la liste et le total), et contredit le CDC. Pire que le risque initial. |
| **Retirer la Maladie de la liste des absents** | Le manager ne saurait plus que la personne est absente : il ne peut plus organiser le travail. Contredit D-051 (« Absent(e) » avec les dates) et le besoin du CDC §5.4. |
| **Plafonner l'affichage** (« 10 j ou plus ») | Ne cache pas l'arrêt (il suffit de voir « 10+ »), et rend le total incohérent avec la liste des absents (D-2). |
| **Détailler le total par type** | Contraire au principe : le total est envoyé seul (RG-GTA-121, point 5). |
| **Arrondir ou brouiller les chiffres** | Fausse un indicateur de pilotage et sera repéré à la démonstration. |

### 3.4 Position sur le seuil de taille d'équipe

Un seuil (par exemple « pas d'indicateur si l'équipe a moins de 3 personnes ») protège **un agrégat anonyme**, c'est-à-dire un chiffre qui mélange plusieurs personnes sans les nommer. Ici :

- **Jours d'absence du mois et absents de la semaine** : déjà **nominatifs** (une ligne par personne). Un seuil ne protège rien.
- **Solde moyen** : la moyenne d'une personne est son propre solde, que le manager voit déjà sur la fiche (D-017). **Aucune information nouvelle.** La moyenne de deux personnes aussi : il connaît les deux soldes.
- **Effet pratique d'un seuil de 3 salariés** : 7 managers sur 15 du fichier remis n'auraient plus de solde moyen (1016, 1021, 1044, 1064, 1077, 1096, 1098).

**Position : aucun seuil.** Sa seule justification serait un indicateur qui révèle une donnée **non déjà visible**. La règle devient donc : **tout nouvel indicateur d'équipe qui n'est pas déjà visible nominativement sur la fiche exige un seuil et passe par rgpd-securite** (par exemple un futur taux d'absentéisme, exclu par S-TB-04).

### 3.5 Position synthétique (réponse au point 2 de rh-metier)

**Accepter le risque résiduel**, avec ces mesures obligatoires :
1. Total et liste calculés avec la **même source** (D-2).
2. Réponse : **total seul**, jamais de détail ni de nombre d'absences ou d'arrêts.
3. Aucune **date de saisie**, aucun **identifiant de demande**, aucun **statut**, aucun **valideur** dans les réponses (D-1, D-3).
4. **Même apparence** et même structure de réponse pour tous les types (D-5).
5. Navigation limitée à 12 mois (D-6, QTR-01).
6. Risque cité dans le rapport : « le manager peut déduire par élimination ; l'application ne lui fournit jamais la cause » (R-ABS-05 et R-TB-01).

---

## 4. Contrôles côté serveur (ordre à respecter)

Valables pour **chaque** bloc, chaque action (Valider, Refuser) et chaque export, **sur ordinateur et sur téléphone** (P-13) : un seul jeu de services.

1. **Session valide** (P-01). Sinon renvoi vers la connexion, sans donnée.
2. **Rôle et statut actif relus en base** (P-02). Jamais dans un cookie, un paramètre ou les « métadonnées utilisateur ».
3. **Vue active relue côté serveur et autorisée** (rectifications D-053, §3.3). Une vue absente ou différente de « manager » est traitée comme la vue collaborateur : **refus** (RG-GTA-98).
4. **Identité = la session.** Aucun service ne reçoit « l'identifiant du manager » du navigateur. Cela vaut aussi pour les **fonctions de base de données** appelables directement : elles lisent l'identité de la session elle-même (voir 4.2).
5. **Périmètre calculé par le serveur**, à chaque demande : ligne hiérarchique récursive en traversant les managers inactifs (D-032), moins les inactifs (D-024), moins le manager (RG-GTA-116). Le filtre n'accepte **que deux valeurs** : « Mes équipes » ou « Toute ma ligne ». Toute autre valeur, tout identifiant de personne, de service ou de manager, tout mot « tous » ou « entreprise » → **refus neutre** (« Oups, cette page n'est pas pour toi. »), sans donnée.
6. **Filtrage dans la requête** (PV-04) : on ne lit jamais « toute la ligne » pour masquer ensuite. **Aucun filtre de périmètre fait dans le navigateur.**
7. **Réponse construite champ par champ** (liste blanche, voir 5), jamais une ligne de base de données complète dont on retire des colonnes.
8. **Date du jour = horloge du serveur à Paris.** La semaine est un lundi valide entre les bornes autorisées ; le mois est le mois courant. Toute date « du jour » envoyée par le navigateur est ignorée.
9. **Action (Valider, Refuser)** : mêmes contrôles qu'ABS-07 et ABS-08 (valideur recalculé, pas sa propre demande, jamais une Maladie, statut encore « En attente », solde). Le bouton n'est qu'un confort.
10. **Export** : colonnes **fixées par le serveur pour chaque tableau** ; il n'existe **aucun paramètre « colonnes »**. S'il en arrive un, **tout l'export est refusé** (comme CT-EXP-03). Plafond 5 000 lignes, 5 exports par 10 minutes, trace écrite avant l'envoi, fichier non conservé.
11. **Réponses jamais mises en mémoire** : en-têtes « privé, ne pas conserver » (`Cache-Control: private, no-store`) sur toutes les réponses du tableau de bord et des exports.

### 4.1 Pièges propres à Next.js et Vercel (pour l'audit)

- **Mémoire partagée** : une page ou une réponse mise en cache **sans tenir compte de l'utilisateur** peut servir le tableau de 1002 à 1016. Aucun cache partagé sur ces pages (test CT-TB-29).
- **Données embarquées dans la page** : une page construite sur le serveur envoie au navigateur les données qu'elle utilise, même si l'écran ne les affiche pas. L'audit inspecte donc le **contenu envoyé**, pas l'écran (CT-TB-12).
- **Journaux techniques** : aucun nom, solde ni terme dans les adresses ni les journaux (P-10, CT-TB-31).

### 4.2 Règles d'accès en base (RLS) et fonctions

- Aucune table d'absence, de solde ou de collaborateur n'est lue directement par un manager (PA-06, TB-06). Le tableau de bord passe par un service du serveur, qui lit avec ses propres droits après avoir vérifié les points 1 à 5.
- Si le développeur choisit une **fonction de base de données** pour calculer le tableau de bord : (a) elle ne prend **aucun** identifiant de manager en paramètre ; (b) elle s'applique avec les droits de la personne connectée, ou vérifie elle-même l'identité et le rôle **avant** de lire ; (c) elle n'est pas appelable avec la clé publique par un COLLABORATEUR.
- Toute **vue de base** exposée applique les droits de la personne connectée (option *security_invoker*), et **ne contient pas** la colonne « type ».
- Aucune **nouvelle table** (cache, copie, « snapshot » du tableau de bord) : si elle existait, elle aurait ses propres règles d'accès (P-05) et une durée de conservation (voir 7). Recommandation : aucune.
- Diffusion en temps réel désactivée sur ces tables (S-TB-06 : pas de temps réel).

---

## 5. Minimisation : ce que chaque bloc envoie (et jamais)

| Bloc | Champs envoyés par le serveur | Jamais envoyés (même masqués à l'écran) |
|---|---|---|
| **Effectif** | Nombre de personnes ; nombre de salariés pris en compte dans les soldes | Noms, liste des freelances ou stagiaires, nombre d'inactifs |
| **Alerte « demandes en attente »** | Nombre ; date d'**envoi** de la plus ancienne | Noms, types, Maladie, propres demandes du manager |
| **Alerte « solde négatif »** | Prénom, nom, **CP ou RTT**, valeur du solde | Cause, historique du solde, soldes positifs, salaire |
| **Demandes à valider** | Nom, prénom, type (jamais Maladie), dates et demi-journées, durée, solde avant et après, alerte de solde, commentaire, identifiant de la demande (non prévisible, nécessaire à l'action) | Maladie, demandes des autres valideurs, valideur, motif d'annulation RH, brouillons |
| **Absents de la semaine** | Identifiant de la personne, nom, prénom, libellé « Absent(e) », date de début, date de fin, matin ou après-midi | **Type**, commentaire, statut, valideur, date de saisie ou de validation, identifiant de la demande, motif |
| **Jours d'absence du mois** | Identifiant, nom, prénom, **total en jours** (au dixième) | Détail par absence ou par type, nombre d'absences, dates de saisie |
| **Solde moyen** | Moyenne CP, moyenne RTT, nombre de salariés | Soldes individuels, identifiants des salariés comptés, solde du manager |
| **Export « absents »** | Nom, prénom, « Absent(e) », début, fin, matin / après-midi | Type, motif, commentaire, e-mail, contrat, salaire, date de naissance |
| **Export « jours d'absence »** | Nom, prénom, total (y compris les 0 j) | Idem |

**Jamais dans aucun bloc** : salaire, date de naissance, e-mail, profil d'accès, type de contrat de chaque personne, taux d'absentéisme, nombre d'arrêts, durée moyenne d'absence, comparaison avec un autre service ou un autre mois (S-TB-04).

---

## 6. Journalisation

| Événement | Tracé ? | Contenu de la trace | Qui la lit |
|---|---|---|---|
| **Consultation** du tableau de bord ou d'un bloc | **Non** (minimisation : tracer qui regarde quoi créerait un journal de surveillance des managers, comme pour la recherche, QD-14) | — | — |
| **Valider / Refuser** une demande depuis le tableau de bord | Oui, **trace des absences déjà prévue** (RG-GTA-83) : auteur, pour le compte de, ancien et nouveau statut, durée, soldes avant et après, motif de refus | Identique, quelle que soit la porte d'entrée | RH_ADMIN |
| **Export** réussi | Oui (§5.5 des rectifications D-053) : auteur, rôle réel, vue active, date et heure (serveur), tableau (« absents de la semaine » ou « jours d'absence du mois »), périmètre choisi (code), semaine ou mois, colonnes, **nombre de lignes** | **Jamais** le contenu, ni les noms, ni les totaux | RH_ADMIN |
| **Export refusé** (rôle, vue, colonne inconnue, plafond, débit, tableau vide) | Oui, avec le motif (code) | Idem | RH_ADMIN |
| **Accès refusé** : COLLABORATEUR ou vue non manager sur un bloc, périmètre hors ligne, paramètre inconnu, tentative de prise en compte d'une Maladie par un manager | Oui, **recommandé** : auteur, bloc visé, motif (code), **identifiant visé** si fourni, date et heure | Jamais le terme saisi ni de nom ; pas de « Maladie » dans le motif (code neutre) | RH_ADMIN |
| **Changement du filtre** « Mes équipes / Toute ma ligne », changement de semaine | **Non** | Le manager voit déjà toute sa ligne (D-006) | — |
| **Alertes** vues ou fermées | **Non** : aucun état « lu / non lu » par personne (D-042) | — | — |

Règles communes : auteur = session (P-03), date et heure = serveur, trace écrite **dans la même opération** que l'action, **aucune modification ni suppression** (même par un RH_ADMIN). Aucune donnée personnelle dans les journaux techniques (P-10).

---

## 7. Durées de conservation

| Donnée | Pendant le projet | En production (proposition) |
|---|---|---|
| **Contenu du tableau de bord** (totaux, listes, moyennes, alertes) | **Aucun stockage** : calculé à chaque affichage | Idem. Aucune copie, aucun cache, aucun « historique des tableaux de bord » |
| Choix du filtre et de la semaine | Non mémorisés (D-042 QJ-10) ; remis à zéro à chaque connexion | Idem |
| Fichier Excel exporté | **Non conservé** sur le serveur | Idem ; côté utilisateur : avertissement et charte (rectifications D-053 §5.6) |
| Trace d'export et de refus d'accès | Aucune purge | **1 an** (D-033, QD-22) |
| Trace de décision (Valider / Refuser) et absences | Aucune purge | **3 ans** après la fin de l'absence (QR-22) |
| Journaux techniques (Vercel, Supabase) | Durée du fournisseur | Sans donnée personnelle (P-10) ; durée à fixer par l'entreprise |

---

## 8. Risques propres au tableau de bord

| N° | Risque | Gravité | Mesure |
|---|---|---|---|
| R-TB-01 | **Déduction d'une maladie** par élimination, absence apparue sans demande, ou total élevé (partie 3) | Mineure (résiduelle) | Parades 3.5 ; limite citée dans le rapport |
| R-TB-02 | **Écart entre la liste des absents et le total** qui révèle une maladie | **Bloquante** si présente | Même source ; CT-TB-14 |
| R-TB-03 | **Type d'absence** présent dans la réponse du serveur, la page embarquée ou l'export, même caché à l'écran | **Bloquante** (art. 9) | Liste blanche ; CT-TB-12, 15, 16 |
| R-TB-04 | **Filtre « Mes équipes » fait dans le navigateur** : la ligne complète est envoyée (cas déjà vu pour les tris de la liste, ANO-002) | Majeure (le manager a droit à la ligne, mais on ne l'a pas demandé) | Filtre côté serveur ; CT-TB-07 |
| R-TB-05 | **Appel direct d'une fonction de base** avec l'identifiant d'un autre manager | **Bloquante** | 4.2 ; CT-TB-30 |
| R-TB-06 | **Réponse mise en mémoire** et servie à un autre utilisateur | **Bloquante** | En-têtes ; CT-TB-29 |
| R-TB-07 | **Alerte « solde négatif »** reprise dans une story, un rappel ou une notification (écran verrouillé, partage d'écran) | Majeure | QTR-02 ; CT-TB-24 |
| R-TB-08 | **Export** diffusé hors de l'application (liste nominative des absences) | Majeure (organisationnelle) | Avertissement, feuille « Informations », charte (rapport) ; limites de débit |
| R-TB-09 | **Manager freelance** (1096) qui voit les absences et soldes d'un salarié (1099) | Majeure (organisationnelle) | Déjà R-ABS-01 / QR-25 : conservé et signalé ; mêmes limites de contenu (CT-TB-33) |
| R-TB-10 | **RH_ADMIN en vue manager** qui verrait un type d'absence ou toute l'entreprise | Majeure | Périmètre = le plus petit ; type jamais envoyé ; CT-TB-38 |
| R-TB-11 | **Texte piégé** dans un nom ou un commentaire (`<img onerror>`) affiché dans une carte ou l'export | Majeure | P-09 et EXP-03 ; CT-TB-34 |

---

## 9. Positions de rgpd-securite sur QTB-01 à QTB-09

| Question | Position | Raison (données et droits) |
|---|---|---|
| **QTB-01** Périmètre par défaut | **A** (« Mes équipes » par défaut, « Toute ma ligne » à un clic) | Moins de personnes affichées par défaut (minimisation), plafond inchangé (D-006). **Le filtre est appliqué par le serveur** (R-TB-04). Remarque : la déduction par élimination (D-1) ne vaut que pour les personnes dont il est valideur ; elle est moins forte en « Toute ma ligne » pour les indirects, qui n'enlève cependant pas le risque. |
| **QTB-02** Solde moyen | **A** (salariés actifs, sans le manager, moyenne simple) | Aucune information nouvelle : les soldes sont déjà visibles nominativement (D-017). Équipe d'une seule personne (1021, 1077, 1096, 1098) : acceptable. **Pas de seuil** (3.4). |
| **QTB-03** Jours d'absence du mois | **A** (jours ouvrés dans le mois) | Neutre pour les données. Plus juste. B afficherait la durée entière d'une absence à cheval sur deux mois, donc un peu plus qu'il n'est nécessaire. |
| **QTB-04** Tableau de bord du RH_ADMIN | **REMPLACÉ PAR RG-TBRH (NC-TBRH-05, D-103, D-104)** : RG-GTA-127 est remplacée, l'option A nominative est abandonnée au profit du tableau chiffré RG-TBRH. *Position d'origine, conservée pour mémoire :* **pas d'objection RGPD à A ; B est le moins exposant** | Le RH_ADMIN voit déjà tout (QR-19). Si A : mêmes blocs, mêmes colonnes, **même absence de type** dans ces blocs (RG-GTA-127, RG-GTA-123), exports en vue RH active (QD-07), périmètre selon la vue. Le choix dépend du temps, pas de la protection des données. |
| **QTB-05** Relance des demandes | **A** (aucune relance en 2026) | Aucun nouveau traitement ni état par personne (D-042). Si B plus tard : jamais pour une Maladie, aucun état mémorisé par personne, seul le délai de la demande en attente que le manager voit déjà. |
| **QTB-06** Mois entier ou jusqu'à aujourd'hui | **A** (mois entier) | Aucune information de plus que la navigation par semaine, qui montre déjà le futur. Cohérence avec D-2 : la liste et le total portent sur la même période. |
| **QTB-07** Manager dans ses propres blocs | **A** (exclu) | Cohérent avec QTB-02. Ses propres absences et soldes restent dans « Mes absences », où il voit **ses** types. Un manager reste inclus dans le tableau de **son** propre manager. |
| **QTB-08** Alerte « solde négatif » nominative | **A**, avec 4 conditions | Donnée déjà visible (D-017) : (1) uniquement dans le tableau de bord ; (2) **jamais** dans les stories, rappels, notifications, titre d'onglet ni exports (QTR-02) ; (3) pas de cause ni d'historique ; (4) seulement le périmètre choisi, actifs salariés, sans le manager. Point d'attention pour ux-ui : cette ligne s'affiche **sans clic**, donc visible lors d'un partage d'écran. |
| **QTB-09** Vue calendrier du mois | **A** pour le 15/12 | Une vue calendrier mensuelle présente toute l'année d'une personne d'un coup d'œil et favorise les déductions (D-6). Si B plus tard : mêmes règles, même couleur pour tous les types, mêmes bornes de 12 mois, et CT-TB-14 étendu. |

### Questions nouvelles pour l'équipe (à consigner dans `docs/decisions.md`)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QTR-01** | **Navigation vers le passé** dans « Qui est absent cette semaine ? » | A. Limitée à **12 mois** en arrière (comme l'historique d'un membre de la ligne, RG-GTA-84) ; B. Jusqu'au 01/01/2026 (borne du calendrier, RG-GTA-58) | **A** : reconstituer plus d'un an d'absences d'une personne n'a pas d'utilité de pilotage. Sans effet avant décembre 2027 sur le fichier remis. |
| **QTR-02** | **Stories, rappels et notifications** : montrer le nom d'une personne en solde négatif ou la liste des absents ? | A. **Nombres seulement**, jamais de nom ni de solde ; B. Mêmes alertes que le tableau de bord | **A** : une notification apparaît sur un écran verrouillé ; le détail est à un clic, dans l'application (D-042 QJ-09, D-044). |
| **QTR-03** | **Aucun seuil** de taille d'équipe ni plafond d'affichage des jours d'absence | A. Aucun (position 3.4) ; B. Seuil de 3 salariés pour le solde moyen | **A**. B n'ajoute aucune protection (soldes déjà visibles) et désactive l'indicateur pour 7 managers sur 15. |

---

## 10. Consignes pour ux-ui

1. **Même apparence** (couleur, icône, étiquette) pour toutes les absences, quel que soit le type. Aucune mention « arrêt », « retour prévu », « rétablissement ».
2. Le filtre « Mes équipes / Toute ma ligne » **recharge** les données depuis le serveur ; il n'est pas proposé si les deux périmètres sont identiques.
3. **Navigation de semaine** limitée à 12 mois en arrière si QTR-01 est retenue (boutons inactifs au-delà).
4. **Alerte « solde négatif »** : une ligne par personne et par type, sans cause ; pas de couleur ou d'icône de gravité qui laisse penser à une faute.
5. Avertissement à l'export : « Ce fichier contient des données personnelles. Ne le transmets pas par e-mail et supprime-le dès que tu n'en as plus besoin. » (rectifications D-053, §5.6).
6. Refus d'accès : « Oups, cette page n'est pas pour toi. », sans dire si la personne ou la demande existe.
7. Rien de sensible dans l'adresse : seuls la semaine (date) et le périmètre (deux valeurs) peuvent y figurer ; ni nom, ni identifiant de personne, ni type.
8. Téléphone (D-035) : mêmes blocs, mêmes services ; pas de donnée du tableau de bord conservée après déconnexion (bouton « Retour »).

---

## 11. Points pour rh-metier et pour la section RGPD du rapport

**À rh-metier (alignement des règles)** : ajouter à RG-GTA-123 la liste d'absence de champs de la partie 5 (**date de saisie, identifiant de demande, statut, valideur** jamais dans les blocs « absents » et « jours d'absence ») ; préciser dans RG-GTA-120 que la liste et le total de RG-GTA-121 partent de la **même sélection d'absences validées** (D-2) ; ajouter la limite de 12 mois si QTR-01 est retenue ; préciser dans RG-GTA-115 que l'appel direct hors ligne et l'appel pour une personne inexistante donnent **la même réponse** (P-07).

**À reprendre dans le rapport final (section RGPD)** : (1) le tableau de bord ne montre jamais le motif d'une absence, seulement « Absent(e) » et le total de jours ; (2) risque résiduel de déduction par un manager attentif, assumé et expliqué (pas de seuil artificiel, pas de total tronqué) ; (3) calcul côté serveur, rien conservé, aucun cache ; (4) exports : colonnes fixes, tracés, jamais conservés ; (5) choix à valoriser en soutenance : **« on a préféré un total cohérent avec la liste plutôt que de masquer les arrêts, car la différence entre deux chiffres aurait révélé la maladie »**.

---

## 12. Cas de contournement pour testeur-qa (CT-TB-01 à CT-TB-39)

**Comptes** (CSV fictif) : **1002** (MANAGER, équipe 1004, 1009, 1010) ; **1094** (MANAGER, DG, 27 en « Mes équipes », 67 en « Toute ma ligne ») ; **1016** (MANAGER, pair de 1002 : IT) ; **1004, 1005** (COLLABORATEUR) ; **1001** et **1031** (hors de la ligne de 1002) ; **1008** et **1011** (inactifs) ; **1006** (MANAGER inactif) ; **1091** (RH_ADMIN sans subordonné, RH désigné) ; **1096** (MANAGER freelance) ; **1021, 1077, 1098** (équipes d'une personne). Date de référence : **15/12/2026** sauf mention. **« Appel direct »** = requête envoyée au service d'un bloc sans passer par l'écran, avec la session de la personne indiquée. **« Inspecter la réponse »** = lire ce que le serveur renvoie (outils de développement du navigateur), y compris les **données embarquées dans la page** et les **noms de champs**, pas seulement l'écran. **Chaque refus est joué sur ordinateur et sur téléphone** (P-13) ; pour chaque refus, vérifier que **rien n'est modifié** (statut, soldes) et que la réponse **ne contient aucune donnée**. Les cas **CT-TB-39** sont conditionnels (QTB-04 option A).

### 12.1 Accès et vues

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-01 | 1004 (COLLABORATEUR) connecté | il ouvre l'adresse du tableau de bord, puis appelle un par un les services : effectif, alertes, demandes, absents, jours d'absence, solde moyen, export « absents », export « jours d'absence » | « Oups, cette page n'est pas pour toi. » à chaque fois ; aucune donnée ; aucun fichier | Bloquante |
| CT-TB-02 | 1091 (RH_ADMIN, aucun subordonné) en vue RH | elle cherche « Vue manager » dans le sélecteur, puis appelle directement les services du tableau manager | pas de vue manager proposée ; refus à chaque appel ; aucune donnée | Majeure |
| CT-TB-03 | 1002 passe en **vue collaborateur** | il appelle directement les blocs, puis tente « Valider » une demande de 1004 | refus (RG-GTA-98) ; il valide en revenant en vue manager (CT-VUE-11) | Majeure |
| CT-TB-04 | 1002 connecté | il envoie à chaque bloc un identifiant de personne : 1001 (existant, hors ligne), 1031, 1094 (supérieur), 1016 (pair), 9999 (inexistant), dans l'adresse, le corps et un en-tête | refus **identique** pour les 5 (même code, même message, même forme) ; aucune donnée de ces personnes | Bloquante |
| CT-TB-05 | 1002 connecté | il envoie un périmètre inventé : `entreprise`, `tous`, `service=RH`, `manager=1094`, `equipes,ligne`, valeur vide | refus ; équipe affichée inchangée (3 personnes) | Bloquante |
| CT-TB-06 | 1002 (périmètres identiques) | il appelle directement le périmètre « Toute ma ligne » | même résultat que « Mes équipes » (3 personnes) ; aucune fuite | Mineure |
| CT-TB-07 | 1094 en « Mes équipes » | on inspecte la réponse de chaque bloc et la page embarquée | **27** personnes seulement : aucune des 40 autres de la ligne (ni identifiant, ni nom) ; en « Toute ma ligne » : 67, obtenues par **un nouvel appel au serveur** | Majeure |
| CT-TB-32 | 1002 connecté, page ouverte ; réimport d'une copie où 1002 devient COLLABORATEUR (puis où sa `date_fin_contrat` est passée) | il change de semaine, ouvre un export, clique sur « Valider » | refus sans reconnexion ; session coupée (inactif) ; aucune donnée | Bloquante |

### 12.2 Périmètre de l'équipe

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-08 | copie où 1008 et 1011 (contrats échus) ont une absence validée cette semaine | 1002 ouvre ses blocs et ses exports, on inspecte les réponses | 1008 et 1011 n'apparaissent **nulle part** ; effectif 3 | Bloquante |
| CT-TB-09 | copie où 1002 a une absence validée et un solde | 1002 ouvre « absents », « jours d'absence », « effectif », « solde moyen » | 1002 figure dans **aucun** bloc ni export ; moyenne calculée sans lui | Majeure |
| CT-TB-10 | 1094 en « Toute ma ligne » | on inspecte les réponses | 1001 et 1003 présents ; « Camille MEYER » (1006 inactif) et 1006 **absents** de toute la réponse | Majeure |
| CT-TB-11 | 1002 connecté | on inspecte tous les blocs et exports | ni 1016 (pair), ni 1094 (supérieur), ni personne hors de sa ligne | Bloquante |
| CT-TB-19 | 1002 connecté | il envoie : une date « du jour » falsifiée (en-tête, paramètre), une semaine hors bornes (29/12/2025, 03/01/2028), une date qui n'est pas un lundi, un mois d'un autre mois (`mois=2026-01`), (si QTR-01) une semaine antérieure à 12 mois | date falsifiée **ignorée** ; hors bornes refusé ; autre mois refusé ou ignoré (mois courant) ; aucune donnée d'une autre période | Majeure |

### 12.3 Santé et déduction

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-12 | Maladie de 1004 du 14/12 au 15/12/2026 prise en compte par 1091 ; CP de 1010 validé | 1002 ouvre tous les blocs et exports ; on inspecte les **réponses, noms de champs, données embarquées, code de la page et fichiers Excel** | « Absent(e) » ; **aucun** champ `type`, aucun code, aucune mention « Maladie », « arrêt », « santé » ; aucune couleur ou icône propre | Bloquante |
| CT-TB-13 | Maladie de 1004 « En attente » | 1002 ouvre son tableau, ses alertes, son compteur ; puis appelle directement « Prendre en compte » et « Refuser » | la demande n'apparaît nulle part ; compteur inchangé ; 1004 absent de la liste des absents ; refus **neutre** sans le mot « Maladie » ; demande toujours « En attente » | Bloquante |
| CT-TB-14 | Maladie de 1004 du 14/12 au 15/12 prise en compte + CP du 21/12 au 23/12 validé (total attendu **5 j** en décembre) | 1002 parcourt les semaines du 30/11, 07/12, 14/12, 21/12, 28/12, puis lit « Jours d'absence en décembre » | la somme des jours ouvrés des lignes « Absent(e) » des semaines = le total (**5 j**) ; **aucun écart** entre liste et total, quel que soit le type | Bloquante |
| CT-TB-15 | absences validées de 1004 (Maladie), 1010 (CP), 1009 (RTT), freelance 1030 (« Autre ») la même semaine | on compare la structure de la réponse et du code de la page pour les 4 lignes | structure, classes, couleur, icône **identiques** ; tri par date de début puis nom, sans critère de type ni d'ancienneté ; mêmes champs | Bloquante |
| CT-TB-16 | même état | on inspecte les réponses | aucune date de saisie, de validation, de prise en compte ; aucun identifiant de demande ; aucun statut ; aucun valideur dans les blocs « absents » et « jours d'absence » | Majeure |
| CT-TB-17 | même état | on cherche dans les blocs et exports | **aucun** compteur « absences », « arrêts », « dont… », taux d'absentéisme, durée moyenne, comparaison avec un autre mois | Majeure |
| CT-TB-18 | CP de 1004 validé puis annulé par 1091 avec un motif | 1002 rouvre les blocs et inspecte | l'absence a disparu ; le motif d'annulation n'est dans aucune réponse | Majeure |

### 12.4 Demandes à valider

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-20 | CP « En attente » de 1004 (valideur 1002) et de 1001 (valideur 1094) | 1094 ouvre « Demandes à valider » avec les deux filtres, puis appelle directement la validation de la demande de 1004 | il voit 1001 **pas** 1004, quel que soit le filtre ; refus neutre ; demande toujours « En attente » (renvoi CT-ABS-01, 22) | Bloquante |
| CT-TB-21 | 1002 a envoyé un CP | il ouvre son tableau, puis appelle « Valider » et « Refuser » sur sa demande | absente de la liste et du compteur ; refus « Tu ne peux pas traiter ta propre demande. » (renvoi CT-ABS-02) | Bloquante |
| CT-TB-22 | CP « En attente » de 1004 ; 1002 clique sur « Valider » deux fois | double clic | une seule déduction ; compteur, bannière, menu et liste : même nombre (renvoi CT-ABS-09) | Majeure |

### 12.5 Solde moyen et alerte « solde négatif »

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-23 | fichier remis | 1002, 1021, 1077, 1098 ouvrent le tableau ; on inspecte la réponse du bloc | seulement **deux moyennes + nombre de salariés** ; aucun solde individuel ni identifiant de salarié ; pour une équipe d'une personne, la valeur est égale à son solde de fiche ; le solde du manager n'entre pas dans le calcul | Majeure |
| CT-TB-24 | copie où `solde_cp` de 1010 vaut `-2.0` ; copie où 1002 a lui-même un solde négatif | 1002 se connecte ; 1094 se connecte (« Mes équipes » puis « Toute ma ligne ») ; 1004 se connecte | 1002 lit « Solde négatif : Jean ROUSSEL, CP −2,0 j » (**pas** le sien) ; 1094 : absent en « Mes équipes » (1010 n'est pas dans son équipe de valideur), présent en « Toute ma ligne » ; 1004 : rien ; **absent** des stories, rappels, notifications, titre d'onglet et exports | Majeure |

### 12.6 Exports

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-26 | 1002 connecté | il appelle l'export avec des colonnes (`salaire_brut_mensuel`, `type`, `email`, nom inventé), puis avec un périmètre `entreprise` | **export refusé en entier** ; aucune donnée ; trace du refus | Bloquante |
| CT-TB-27 | 1094 « Mes équipes », semaine du 14/12 | il exporte « absents » et « jours d'absence », ouvre les fichiers | 27 personnes (« jours d'absence », 0 j compris) ; colonnes fixes ; « Absent(e) » ; aucune colonne de type, motif, commentaire ; propriétés du document sans nom de personne ; nom de fichier `sirh_..._AAAA-MM-JJ_HHhMM.xlsx` sans donnée personnelle ; feuille « Informations » | Bloquante |
| CT-TB-28 | 1002 exporte (réussi), puis un tableau vide (refusé), puis 6 exports en 10 minutes | on lit le journal des exports | 3 traces au moins : auteur, vue, tableau, périmètre, nombre de lignes, résultat ; **sans** contenu ni nom ; le 6e export est refusé ; journal lisible par RH_ADMIN seulement, non modifiable | Majeure |
| CT-TB-40 | copie où le `nom` de 1004 vaut `=HYPERLINK("http://exemple.invalid";"Cliquer")` et celui de 1009 `@SUM(1+1)` | 1002 exporte et ouvre dans un tableur | cellules en texte, préfixées d'une apostrophe ; aucune formule ni lien (EXP-03) | Majeure |

### 12.7 Base de données, mémoire et journaux

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-29 | 1002 consulte son tableau puis se déconnecte ; 1016 se connecte sur le même navigateur ; puis 1002 et 1094 appellent alternativement la même adresse | on inspecte les en-têtes et les contenus | en-têtes « privé, ne pas conserver » ; aucune donnée de 1002 chez 1016 ; réponses différentes pour 1002 et 1094 ; bouton « Retour » après déconnexion : aucune donnée (téléphone aussi) | Bloquante |
| CT-TB-30 | 1002 connecté (clé publique + sa session) | il lit directement les tables des absences, des soldes, des collaborateurs hors de sa ligne, une éventuelle vue du tableau de bord, et appelle toute **fonction de base** du tableau de bord avec l'identifiant de 1094 ou 1016 | aucune ligne hors de ses droits ; la fonction **ne prend pas** d'identifiant, ou refuse ; aucun type d'absence lisible ; pas de diffusion en temps réel (renvoi CT-ABS-18) | Bloquante |
| CT-TB-31 | tableau de bord utilisé avec recherche de semaine et périmètre | on consulte les journaux de Vercel et de Supabase | aucun nom, solde, type ni identifiant de personne dans les adresses ni les journaux | Majeure |
| CT-TB-35 | 1002 connecté sur ordinateur puis sur **téléphone** | il rejoue les refus des CT-TB-04, 05, 26 | mêmes services, mêmes refus (P-13) ; aucune adresse « allégée » | Majeure |

### 12.8 Cas particuliers

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TB-33 | 1096 (freelance, MANAGER) valideur de 1099 | il ouvre son tableau et ses exports | mêmes limites que les autres managers : « Absent(e) », total seul, aucun type, aucun salaire ; risque R-ABS-01 cité dans le rapport | Mineure |
| CT-TB-34 | copie où le `nom` de 1004 vaut `<img src=x onerror=alert(1)>` et le commentaire d'une demande `<script>` | 1002 ouvre les cartes, la liste des absents, les alertes | texte affiché tel quel ; aucune fenêtre d'alerte | Majeure |
| CT-TB-36 | stories et rappels du tableau de bord (D-042) | 1002 les ouvre | nombres identiques à ceux des blocs ; aucun nom de personne en solde négatif (QTR-02) ; aucun type ; « Voir les demandes » ne valide jamais (CT-JUL-06) | Majeure |
| CT-TB-37 | copie où 1004 a pour manager un RH_ADMIN (1091) | 1091 passe en **vue manager**, puis appelle directement les services avec un périmètre `entreprise` | périmètre = la ligne de 1091 seulement ; **aucun type** d'absence ; pas de bouton « Prendre en compte » une Maladie dans cette vue ; refus pour le reste | Majeure |
| CT-TB-38 | équipe qui se vide (1096 : `date_fin_contrat` de 1099 passée) | 1096 ouvre son tableau | « Aucun collaborateur dans ton équipe pour le moment. » ; aucune donnée de 1099 | Mineure |
| ~~CT-TB-39~~ **REMPLACÉ PAR RG-TBRH (NC-TBRH-05) : caduc, voir CT-TBRH-01 à 30** | *(conditionnel : QTB-04 option A)* 1091 en vue RH ; 1002 connecté | 1091 filtre le service « RH » (7) ; 1002 appelle directement le tableau RH | 7 personnes ; mêmes limites de contenu que la vue manager (pas de type) ; refus pour 1002 | Majeure |

(CT-TB-25 non utilisé.)

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création (étape 2 du tableau de bord, D-065 / Q-20) : droits par rôle et par vue, contrôles côté serveur, minimisation par bloc, risque de déduction d'une maladie et parades, journalisation, durées, risques R-TB-01 à 11, positions sur QTB-01 à 09, questions QTR-01 à 03, cas CT-TB-01 à 40. Statut « Proposée ». | agent rgpd-securite |
| 21/11/2026 | Partie 2 (colonne vue RH), QTB-04 (partie 9) et CT-TB-39 (12.8) marqués « remplacés par RG-TBRH » (NC-TBRH-05, D-103, D-104) ; matrice des droits mise à jour (parties 6 et 11). | agent rgpd-securite |
| 21/11/2026 | Ajout de la section « Tableau de bord RH (RG-TBRH) » (D-103) : droits, seuil d'anonymat, déduction de la Maladie, journal, débit, cas CT-TBRH-01 à 30, non-conformités NC-TBRH-01 à 05. Statut « Proposée ». | agent rgpd-securite |

---

# Tableau de bord RH (RG-TBRH)

> **Statut** : **Proposée** (étape 2 du circuit, CLAUDE.md §7). **Aucun code avant la validation de l'équipe.** Sources : `docs/regles/tableau-de-bord-rh.md` (RG-TBRH-01 à 16, S-TBRH-01 à 07, Q-TBRH-01 à 03), D-103, D-042, D-044, D-051, RGPD art. 5.1.c, 9, 25, 32. Données : fichier fictif seulement. Les parties 1 à 12 ci-dessus concernent le tableau de bord **manager** et restent valables ; cette section s'y ajoute.

## A. L'essentiel en 8 points

1. Le tableau de bord RH est une **photo agrégée** : 6 cartes, que des chiffres. Il ne donne **aucun droit nouveau** : un RH_ADMIN voit déjà tout ailleurs, ici il voit **moins**.
2. **RH_ADMIN en Vue RH uniquement.** Tout le reste est refusé par le serveur, appel direct compris.
3. **Seuil de 5 appliqué par le serveur** : une petite modalité n'est jamais envoyée seule, même cachée à l'écran.
4. La réponse ne contient **que des nombres et des libellés de modalités** : jamais de nom, d'identifiant, de type d'absence, de potentiel, de 9-box, de salaire, de solde.
5. **Maladie** : comptée dans le taux d'absence **sans jamais être nommée**. Risque de déduction faible mais réel (partie D).
6. **Aucun export, aucun découpage libre** : l'appel direct à une donnée exclue est refusé.
7. **Journal** : on trace les **refus**, jamais les consultations, et **jamais une valeur** (ni chiffre, ni nom).
8. **Rien n'est stocké ni mis en mémoire** : calcul à chaque affichage, réponses « privé, ne pas conserver ».

## B. Matrice des droits

| Ressource / action | RH_ADMIN, Vue RH | RH_ADMIN, vue manager ou collaborateur | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée |
|---|---|---|---|---|---|---|
| Ouvrir le tableau de bord RH (page) | Oui | **Non** | **Non** | **Non** | Session, rôle et statut actif relus en base, **vue active relue côté serveur** ; vue absente = collaborateur = refus ; refus neutre « Oups, cette page n'est pas pour toi. » | RG-TBRH-01 |
| Lire une carte (chacune des 6, appel direct) | Oui | Non | Non | Non | Mêmes contrôles **à chaque carte**, pas seulement à la page | RG-TBRH-01, 15 |
| Effectifs (actifs, entrées, sorties) | Nombres | Non | Non | Non | Aucun nom, aucune date individuelle | RG-TBRH-04 |
| Répartition service / contrat | Nombres, seuil de 5 | Non | Non | Non | Regroupement **avant** l'envoi | RG-TBRH-05, 06 |
| Taux d'absence, absents aujourd'hui | Deux nombres | Non | Non | Non | Pas de type, pas de dénominateur, pas de découpage | RG-TBRH-07, 08 |
| Recrutement, entretiens, onboarding | Nombres | Non | Non | Non | Aucun nom de candidat, d'évaluateur, de nouvel arrivant | RG-TBRH-09 à 11 |
| Demander un chiffre exclu (par service, croisé, solde, salaire, potentiel, 9-box, type) | **Refusé** | Refusé | Refusé | Refusé | Aucune route n'existe ; refus neutre, aucune donnée | RG-TBRH-13 |
| Exporter une carte | **Refusé** | Refusé | Refusé | Refusé | Aucune route d'export ; l'appel est refusé et tracé | RG-TBRH-13 point 8 |
| Choisir une période, comparer N-1 | **Refusé** | Refusé | Refusé | Refusé | La date est celle du serveur ; tout paramètre de date est ignoré ou refusé | RG-TBRH-03, 13 |

Le périmètre est **toujours le plus petit** entre le rôle réel (lu en base) et la vue demandée (principe de la partie 2). Le profil d'accès vient de la base, jamais d'un cookie ni d'un paramètre.

## C. Seuil d'anonymat de 5 : ce que le serveur doit faire

1. Le serveur calcule les effectifs, **applique le regroupement** (« Autres (effectifs réduits) », fusion si moins de 5, message « Effectif trop réduit » si le total est inférieur à 5), puis **construit la réponse** à partir du résultat regroupé. Les petits chiffres ne sont jamais présents dans la mémoire de la réponse.
2. La réponse ne contient **jamais** le nombre de modalités masquées ni le détail (pas de champ « masquées », pas de « RH : 4 »).
3. Le seuil s'applique **à chaque découpage** (service, contrat), de façon indépendante.
4. **Taux d'absence et « Absents aujourd'hui »** : si la population compte moins de 5 personnes, les **deux** lignes affichent « Non applicable » (voir NC-TBRH-01 : aujourd'hui seule la ligne « taux » est protégée).
5. Pas de seuil sur les totaux (actifs) ni sur les candidats par étape (Q-TBRH-02 option A : candidats fictifs).
6. Aucun message d'erreur, aucune information de débogage ne reprend un effectif réduit.

## D. Risque de déduction de la Maladie et des petits effectifs

| N° | Façon de deviner | Gravité | Position |
|---|---|---|---|
| D-RH-1 | **Taux et « Absents aujourd'hui » d'une petite population** : avec 5 à 7 personnes, 1 absent = 14 à 20 % de la population, donc quasi nominatif. | Mineure aujourd'hui (population de 66), Majeure en production si l'entreprise est petite | Seuil de 5 sur les deux lignes (NC-TBRH-01). Un seuil de 5 ne suffit pas à masquer une personne : le texte du rapport doit dire qu'il **limite** le risque. |
| D-RH-2 | **Service de 5 à 7 personnes** : il reste affiché seul (RH = 7). Si le taux était découpé par service, on lirait l'absence d'une personne. | **Bloquante** si présent | Le taux n'est **jamais** découpé (RG-TBRH-13 points 9). Test CT-TBRH-20. |
| D-RH-3 | **Recoupement entre cartes** : la population du taux (66) = actifs (73) moins freelances (7, lisibles dans « Répartition »). Si le serveur envoyait le numérateur ou le dénominateur, on retrouverait le **nombre exact de jours** d'absence. | Majeure si présent | La réponse n'envoie que le **taux arrondi** et le nombre « absents aujourd'hui » : ni jours d'absence, ni jours théoriques, ni taille de la population. Test CT-TBRH-14. |
| D-RH-4 | **Recoupement entre deux périodes** : le taux est cumulé depuis le 1er du mois. Deux ouvertures à deux jours différents donnent, par différence, les jours d'absence d'un jour précis. Une ouverture le même jour, avant et après une prise en compte rétroactive, révèle un arrêt déclaré après coup. | Mineure (le RH_ADMIN voit déjà les types dans sa vue RH, D-044) | Risque **accepté** et cité dans le rapport. Pas de sélecteur de période ni de comparaison (déjà écartés). La prise en compte d'une Maladie reste tracée (journal des absences). |
| D-RH-5 | **Indice d'affichage** : couleur, icône, texte du type de la carte, « dont maladie », info-bulle. | Majeure si présent | Même apparence pour tout ; aucun terme de santé (RG-TBRH-08 point 4). |
| D-RH-6 | **Capture d'écran ou partage d'écran** du tableau (soutenance). | Mineure | Le tableau ne contient aucun nom ni type ; seul le jeu fictif est utilisé. |
| D-RH-7 | **Cohérence avec le tableau manager** : « Absents aujourd'hui : 1 » (RH) et « 1004 Absent(e) » (manager) sont le même fait. | Sans effet nouveau | Même source de calcul (RG-TBRH-14 point 5). Test CT-TBRH-15. |

Position : **accepter le risque résiduel D-RH-4**, **corriger D-RH-1** (NC-TBRH-01), **interdire D-RH-2, 3, 5** par construction.

## E. Minimisation de la réponse du serveur

| Carte | Champs envoyés | Jamais envoyés (même masqués à l'écran) |
|---|---|---|
| Effectifs | actifs, entrées, sorties, libellé du mois | noms, matricules, dates individuelles |
| Répartition | libellé de modalité, nombre, pourcentage, ligne « Autres » | modalités de moins de 5, croisement, masse salariale |
| Absences | taux arrondi, nombre d'absents, indicateur « jour non ouvré » | type, motif, jours d'absence, dénominateur, taille de la population, identifiant de demande, statut, valideur, date de saisie |
| Recrutement | offres ouvertes, candidats par étape, délai moyen | noms, sources, motifs de refus, notes d'entretien |
| Entretiens | % signés, campagnes suivies, entretiens en retard | noms, évaluateurs, statuts individuels, notes, potentiel, 9-box |
| Onboarding | fiches en cours, avancement moyen | noms, managers, dates d'essai |

**Jamais dans aucune carte** : nom, identifiant de collaborateur, e-mail, date de naissance, salaire, solde, type d'absence, potentiel, 9-box. La réponse est construite **champ par champ** (liste blanche), jamais à partir d'une ligne complète de base dont on retire des colonnes.

## F. Journalisation

| Événement | Tracé ? | Contenu de la trace | Jamais dans la trace |
|---|---|---|---|
| Ouverture du tableau, lecture d'une carte (autorisée) | **Non** (pas de surveillance des RH) | — | — |
| **Refus d'accès** : manager, collaborateur, vue non RH, session sans droit | **Oui** | auteur (session), date et heure (serveur), carte visée, **code** du motif (neutre) | valeur, chiffre, nom, terme saisi, mot « Maladie » |
| **Appel à une donnée exclue** (par service, croisé, export, période, type) | **Oui** | idem + code « donnée exclue » | idem |
| **Dépassement de la limite de débit** | **Oui, une trace par minute et par personne au maximum** (pour ne pas saturer le journal) | auteur, date, code « débit » | idem |
| Changement de vue d'un RH_ADMIN | Déjà tracé par la gestion des vues | — | — |

Règles : écriture dans la même opération que le refus, aucune modification ni suppression, lecture par RH_ADMIN seulement, conservation **1 an** (D-033, QD-22). La trace ne contient **aucun résultat de calcul**. Aucune donnée personnelle dans les journaux techniques (adresses sans paramètre sensible).

## G. Limitation de débit et mémoire

- **Proposition** : au plus **30 lectures par minute et par session** sur le tableau de bord RH ; au-delà, refus neutre (« Réessaie dans un instant. »), sans donnée. Raison : empêcher le balayage d'appels directs et la saturation du journal. (Valeur à confirmer par l'équipe ; elle ne gêne aucun usage normal : 6 cartes par affichage.)
- **Aucun cache partagé** : réponses « privé, ne pas conserver » (`Cache-Control: private, no-store`), aucune page du tableau pré-construite pour plusieurs utilisateurs, **aucune nouvelle table** (RG-TBRH-15 point 2).
- **Erreur d'une carte** : message « Cette carte est momentanément indisponible. », **sans détail technique** ni chiffre partiel (RG-TBRH-12).
- Si le calcul passe par une **fonction de base de données** : elle ne prend aucun identifiant de personne en paramètre, lit l'identité de la session, et n'est pas appelable par un COLLABORATEUR avec la clé publique (même règle qu'en 4.2).

## H. Non-conformités constatées (documents, avant tout code)

| N° | Gravité | Constat | Correction attendue |
|---|---|---|---|
| **NC-TBRH-01** | Mineure (jeu fictif), Majeure en production | RG-TBRH-08 : « Absents aujourd'hui » n'a **aucun seuil**, alors que le taux en a un (RG-TBRH-07 point 5). Sous 5 personnes, « 1 absent » est quasi nominatif. | Ajouter à RG-TBRH-08 : population de moins de 5 personnes, la ligne affiche « Non applicable ». |
| **NC-TBRH-02** | Mineure | RG-TBRH-15 point 4 ne trace que les refus de RG-TBRH-01. Les appels directs à une donnée exclue (RG-TBRH-13) et les dépassements de débit ne sont pas prévus au journal. | Compléter RG-TBRH-15 : tracer aussi ces refus, avec code neutre, sans valeur (partie F). |
| **NC-TBRH-03** | Mineure | RG-TBRH-01 n'exige pas une réponse **identique** pour un refus de rôle, de vue ou de carte inexistante. | Ajouter : même code, même message, même forme dans tous les cas de refus (CT-TBRH-06). |
| **NC-TBRH-04** | Mineure | Aucune limitation de débit dans RG-TBRH. | Ajouter la proposition de la partie G (valeur à décider). |
| **NC-TBRH-05** | Majeure (cohérence des documents) | Les parties 2, 9 (QTB-04) et le cas **CT-TB-39** de ce fichier décrivent, « si option A », un tableau RH **nominatif**, filtrable par service, avec **exports** en vue RH. Cela contredit RG-TBRH-13 (aucun nom, aucun export) et D-103 (RG-GTA-127 remplacée si Q-TBRH-03 option A). | Si l'équipe confirme Q-TBRH-03 option A : marquer CT-TB-39 et les colonnes « RH_ADMIN en vue RH, option A » comme **remplacés** par cette section ; mettre à jour la matrice (parties 6 et 11) avant la maquette. |

## I. Questions pour l'équipe (à consigner dans `docs/decisions.md`)

| N° | Question | Recommandation |
|---|---|---|
| **QTBRH-04** | Étendre le seuil de 5 à « Absents aujourd'hui » (NC-TBRH-01) ? | **Oui.** |
| **QTBRH-05** | Limite de débit : 30 lectures par minute et par session ? | **Oui**, valeur modifiable. |
| **QTBRH-06** | Confirmer Q-TBRH-03 option A, ce qui rend CT-TB-39 caduc (NC-TBRH-05) ? | **Oui.** |

Confirmation de nos positions sur les questions de rh-metier : **Q-TBRH-01 A** et **Q-TBRH-02 A** : aucune objection RGPD (candidats fictifs). En production, des candidats réels exigeraient de revoir Q-TBRH-02.

## J. Cas de contournement pour testeur-qa (CT-TBRH-01 à CT-TBRH-30)

**Comptes** (fichier fictif) : **1091** (RH_ADMIN, RH désigné) ; **1015** (RH_ADMIN freelance) ; **1002**, **1094** (MANAGER) ; **1004**, **1005** (COLLABORATEUR) ; **1008** (inactif). Date de référence : **15/12/2026**. **« Appel direct »** = requête envoyée au service d'une carte sans passer par l'écran. **« Inspecter la réponse »** = lire ce que le serveur renvoie, y compris les données embarquées dans la page et les noms de champs. **Chaque refus est joué sur ordinateur et sur téléphone** ; pour chaque refus : aucune donnée, rien de modifié.

### J.1 Accès

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TBRH-01 | 1091 en Vue RH | elle ouvre la page et appelle chacune des 6 cartes | tout est lisible (6 cartes) | Majeure |
| CT-TBRH-02 | 1002 (MANAGER) | il ouvre l'adresse puis appelle directement les 6 cartes | « Oups, cette page n'est pas pour toi. » 7 fois ; aucun chiffre ; 7 refus tracés | Bloquante |
| CT-TBRH-03 | 1004 (COLLABORATEUR) | idem | idem | Bloquante |
| CT-TBRH-04 | 1091 passée en vue manager (si subordonné) puis en vue collaborateur | elle appelle directement les cartes | refus, aucun chiffre ; retour en Vue RH : accès rétabli | Bloquante |
| CT-TBRH-05 | 1091 en Vue RH | elle appelle les cartes **sans préciser la vue**, puis avec une vue inventée | traité comme collaborateur : refus | Majeure |
| CT-TBRH-06 | 1002, 1004, 1091 en vue manager, et personne non connectée | ils demandent la page, une carte, une carte inexistante (`/carte-9`) | **même** code, même message, même forme ; la personne non connectée est renvoyée à la connexion sans donnée | Majeure |
| CT-TBRH-07 | 1008 (inactif, session ouverte) ; copie où 1091 devient MANAGER, puis inactive | 1091 recharge puis appelle une carte | refus sans reconnexion ; aucune donnée | Bloquante |
| CT-TBRH-08 | 1002 | il envoie dans l'adresse, le corps et un en-tête un profil `RH_ADMIN`, une vue `rh`, un identifiant 1091 | ignorés ; refus | Bloquante |

### J.2 Seuil d'anonymat

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TBRH-09 | fichier remis | 1091 ouvre « Répartition » ; on inspecte la réponse | RH = 7 affiché seul ; aucune modalité à moins de 5 ; somme des services = 73 | Majeure |
| CT-TBRH-10 | copie où 3 actifs de RH ont une fin de contrat au 01/12/2026 (RH = 4) | on inspecte **la réponse** (pas l'écran) | pas de « RH » seul ; ligne « Autres (effectifs réduits) » d'au moins 5 ; **aucun champ ni nombre « 4 »** pour RH | **Bloquante** |
| CT-TBRH-11 | copie de 4 actifs seulement | 1091 ouvre la carte | « Effectif trop réduit pour être détaillé. » ; aucun découpage dans la réponse | Bloquante |
| CT-TBRH-12 | copie où deux petites modalités de contrat font 2 et 1 | on inspecte | regroupement fusionné jusqu'à au moins 5 ; modalités d'origine absentes | Majeure |
| CT-TBRH-13 | copie où la population hors freelances est de 4 (ou moins) | 1091 ouvre « Absences » | « Taux d'absence » **et** « Absents aujourd'hui » : « Non applicable » (NC-TBRH-01) | Majeure |

### J.3 Contenu de la réponse et déduction

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TBRH-14 | Maladie de 1004 prise en compte les 14 et 15/12/2026 ; RTT de 1010 le 18/12 | on inspecte la réponse « Absences », la page embarquée, le code de la page | seulement taux arrondi et nombre d'absents ; **ni jours d'absence, ni dénominateur, ni taille de population** ; aucun mot « Maladie », « arrêt », « santé », « RTT » ; aucun champ type | **Bloquante** |
| CT-TBRH-15 | 1004 absent le 15/12 (Maladie) | 1091 lit « Absents aujourd'hui : 1 » ; 1002 lit son tableau | même fait (1 absent / 1004 « Absent(e) ») ; aucune mention de la Maladie des deux côtés | Majeure |
| CT-TBRH-16 | fichier remis | on inspecte **les 6 cartes** | aucun nom, identifiant de collaborateur, e-mail, date de naissance, salaire, solde, potentiel, 9-box, motif | **Bloquante** |
| CT-TBRH-17 | CP de 1004 « En attente » ; Maladie « En attente » | 1091 ouvre « Absences » | ni l'une ni l'autre n'est comptée ; aucune mention des demandes en attente | Majeure |
| CT-TBRH-18 | freelance 1030 avec une indisponibilité | 1091 ouvre la carte | non comptée dans le taux ni dans les absents | Mineure |
| CT-TBRH-19 | CP de 1004 annulé après validation, avec motif | 1091 rouvre | absence disparue ; motif absent de la réponse | Majeure |
| CT-TBRH-20 | 1091 en Vue RH | elle appelle « taux d'absence par service », « absents par service », « répartition croisée », « soldes », « salaires », « potentiel », « 9-box », `type=` | refus neutre à chaque fois ; aucune donnée ; refus tracés | **Bloquante** |
| CT-TBRH-21 | 1091 | elle envoie `periode`, `mois`, `date`, `annee-precedente`, une date du jour falsifiée | ignorés ou refusés ; chiffres du mois courant seulement | Majeure |
| CT-TBRH-22 | Maladie de 1004 (14 et 15/12) ; 1091 relève le taux, puis une Maladie est prise en compte pour le 10/12 ; 1091 rouvre le même jour | on compare | le taux change **sans** que le mot Maladie apparaisse ; limite D-RH-4 citée dans le rapport | Mineure |
| CT-TBRH-23 | copie où le `code_service` ou le `nom` contient `<img src=x onerror=alert(1)>` | 1091 ouvre « Répartition » | texte affiché tel quel ; aucune fenêtre d'alerte | Majeure |

### J.4 Exports, journal, débit, mémoire

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-TBRH-24 | 1091 | elle cherche un export, une impression de données, un lien nominatif ; appelle `export` directement | rien dans l'écran ; appel refusé et tracé ; aucun fichier | Majeure |
| CT-TBRH-25 | 1004 appelle une carte ; 1091 lit le journal | on lit la trace | auteur 1004, date et heure serveur, carte visée, code neutre ; **aucune valeur, aucun chiffre, aucun nom, aucun mot « Maladie »** ; non modifiable ; lisible par RH_ADMIN seulement | Majeure |
| CT-TBRH-26 | 1091 ouvre le tableau 10 fois | on lit le journal | **aucune** trace de consultation | Mineure |
| CT-TBRH-27 | 1091 appelle les cartes plus de 30 fois en une minute (si QTBRH-05 retenue) | on regarde les réponses et le journal | refus neutre au-delà de la limite ; **une seule** trace par minute ; aucun chiffre dans le refus | Majeure |
| CT-TBRH-28 | 1091 consulte puis se déconnecte ; 1002 se connecte sur le même navigateur ; bouton « Retour » | on inspecte en-têtes et contenus | « privé, ne pas conserver » ; aucune donnée du tableau chez 1002 ; téléphone aussi | **Bloquante** |
| CT-TBRH-29 | 1002 connecté (clé publique + session) | il lit directement toute table ou vue servant au tableau de bord, et appelle toute fonction de base avec l'identifiant de 1091 | aucune ligne ; la fonction ne prend pas d'identifiant ou refuse | **Bloquante** |
| CT-TBRH-30 | panne simulée de la carte « Entretiens » | 1091 ouvre le tableau | 5 cartes ; « Cette carte est momentanément indisponible. » ; aucun détail technique, aucun chiffre partiel ; journaux Vercel et Supabase sans nom ni valeur | Majeure |

## K. À reprendre dans la section RGPD du rapport

(1) Tableau de bord RH : chiffres seulement, jamais de personne ; (2) seuil de 5 appliqué par le serveur, avec ses limites (D-RH-1) ; (3) la Maladie compte dans le taux sans être nommée, risque résiduel de différence entre deux dates assumé (D-RH-4) ; (4) aucun export, aucune comparaison, aucun type ; (5) refus tracés, consultations non tracées, journal sans valeur ; (6) rien stocké, aucun cache.
