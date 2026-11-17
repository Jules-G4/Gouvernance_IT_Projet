# Import CSV — Protection des données et sécurité

> **Auteur** : agent rgpd-securite — **Date** : 17/11/2026
> **Statut** : **« Proposée »**. Toutes les mesures et recommandations ci-dessous attendent la validation de l'équipe (étape 4 du circuit), consignée par l'orchestrateur dans `docs/decisions.md`.
> **Sources** : CDC §4, §4.1, §4.2, §5.1, §11 (encadré « Protection des données »), §15.2 ; décisions D-002, D-003, D-004, D-006, D-007, D-008 ; règles `docs/regles/import-csv.md` (RG-GTA-01 à 30, « Proposée ») ; RGPD (art. 5, 6, 9, 25, 30, 32) ; CNIL, référentiel « gestion du personnel » et recommandation sur la journalisation.
> **Documents liés** : `docs/rgpd/matrice-droits.md` (droits par rôle et cas de contournement CT-xxx).
> **Rappel** : les données du projet sont **fictives**. Elles ont cependant la forme de vraies données personnelles : on les protège comme si elles étaient réelles (CDC §11).

---

## 1. Ce que fait l'import, du point de vue des données

L'import fait entrer **d'un coup** dans l'application toutes les données personnelles de l'entreprise : identité, âge, salaire, contrat, soldes, rôle dans l'application. C'est donc **l'opération la plus sensible du socle GTA** : une erreur de droits sur l'import permettrait à quelqu'un de modifier tous les salaires ou de se donner le rôle RH_ADMIN. Trois conséquences :

1. L'import est **réservé au RH_ADMIN actif**, contrôlé sur le serveur et en base (voir la matrice, partie 3).
2. On n'en montre et on n'en garde **que le strict nécessaire** (principe de **minimisation**, RGPD art. 5.1.c).
3. Chaque import, et chaque modification sensible qu'il entraîne, laisse une **trace** (CDC §11, RG-GTA-30).

---

## 2. Inventaire des données du CSV

Niveaux de sensibilité utilisés :
- **Très sensible** : sa divulgation peut causer un préjudice direct (rémunération, informations permettant une discrimination) ou donner des droits (rôle d'accès).
- **Sensible** : donnée personnelle dont l'accès doit être limité au besoin.
- **Courante** : donnée professionnelle d'usage interne, visible largement dans l'entreprise.

Aucune colonne du CSV n'est une **donnée de santé** ou une autre « catégorie particulière » au sens de l'article 9 du RGPD. Les données de santé arriveront avec les absences (motif « Maladie », question Q-06).

| Colonne | Nature | Sensibilité | Pourquoi | Remarque pour la suite |
|---|---|---|---|---|
| `id_collaborateur` | Identifiant interne | Courante | Sert à relier toutes les données | Identifiant **prévisible** (1001, 1002…) : c'est pour cela que le contrôle d'accès par fiche est obligatoire (CDC §5.1). |
| `nom`, `prenom` | Identité | Courante | Visibles dans l'entreprise | — |
| `email` | Identité **et identifiant de connexion** | Sensible | Sert à se connecter : sa modification change qui peut entrer dans quel compte | Toute modification par réimport est **tracée** (§5.2). |
| `date_naissance` | Identité | **Très sensible** | Révèle l'âge : critère de discrimination interdit (C. trav., art. L1132-1) | Recommandation : un MANAGER voit au plus **l'âge**, pas la date complète (à trancher pour la fiche collaborateur). |
| `date_embauche` | Contrat | Courante | Ancienneté | — |
| `type_contrat` | Contrat | Sensible | Statut précaire visible (CDD, stage, freelance) | — |
| `date_fin_contrat` | Contrat | Sensible | Révèle un départ prévu | Détermine le statut actif/inactif, donc le **droit de se connecter**. |
| `code_service`, `intitule_poste`, `niveau_classification` | Poste | Courante | Organisation | — |
| `salaire_brut_mensuel` | Rémunération | **Très sensible** | Confidentialité de la rémunération ; seul le service RH en a besoin pour la gestion | Toute modification est une **action sensible** à tracer (CDC §11). Visibilité par le MANAGER à trancher pour la fiche collaborateur (recommandation : non). |
| `taux_temps_travail` | Contrat | Sensible | Un temps partiel peut révéler indirectement une situation personnelle (temps partiel thérapeutique, parental) | Affiché en pourcentage, sans motif. |
| `solde_cp`, `solde_rtt` | Temps | Sensible | Données individuelles de gestion | Non écrasés au réimport (RG-GTA-28). Ignorés pour les freelances (D-008). |
| `id_manager` | Organisation | Sensible (indirectement) | Détermine **qui voit qui** (ligne hiérarchique, D-006) | Toute modification par réimport change les droits d'un manager : **tracée** (§5.2). |
| `profil_acces` | Habilitation | **Très sensible** | Détermine les droits dans l'application | Toute modification par réimport est **tracée** et signalée dans le rapport (§5.2). |
| `niveau_formation`, `competences_cles` | Parcours | Courante | Usage RH et recrutement interne | — |

---

## 3. Minimisation : ce que montre le rapport d'import

Le rapport n'est visible que par un RH_ADMIN, qui a déjà accès à toutes les données (CDC §5.1). Le risque ne vient donc pas de l'écran lui-même, mais des **copies** : rapport conservé dans l'historique, fichier de rapport téléchargé, transmis par e-mail ou laissé sur un poste. D'où une règle à trois niveaux.

### 3.1 Règles proposées

| Élément | Écran de fin d'import (RH_ADMIN) | Rapport conservé dans l'historique | Rapport téléchargé |
|---|---|---|---|
| Numéro de ligne, identifiant, colonne, raison, niveau (Rejet / Avertissement) | Oui | Oui | Oui |
| **Valeur fautive** d'une colonne courante (date d'embauche, type de contrat, code service, e-mail en double…) | Oui (nécessaire pour corriger, CDC §4.2) | Oui | Oui |
| **Valeur fautive** de `salaire_brut_mensuel` | Oui (nécessaire pour corriger) | **Masquée** : « valeur masquée (salaire) » | **Masquée** |
| **Valeur fautive** de `date_naissance` | Oui | **Masquée** : « valeur masquée (date de naissance) » | **Masquée** |
| Nom et prénom de la personne concernée | **Non** : l'identifiant suffit (le RH_ADMIN ouvre la fiche si besoin) | Non | Non |
| Contenu **complet** de la ligne du CSV | **Jamais** | **Jamais** | **Jamais** |
| Soldes ignorés d'un freelance (« CP 5.5 j ; RTT 8.0 j », RG-GTA-27) | Oui | Oui | Oui |
| Écart de solde au réimport (« solde du fichier 13.4, en base 10.4 », RG-GTA-28) | Oui | Oui | Oui |
| Changement de salaire au réimport | « Salaire modifié » **sans les montants** (les montants sont dans le journal des modifications, §5.2) | Idem | Idem |
| Changement de profil d'accès au réimport | « Profil modifié : COLLABORATEUR → RH_ADMIN » (avertissement) | Oui | Oui |
| **Mot de passe** de démonstration | **Jamais** | **Jamais** | **Jamais** |

**Écart avec rh-metier** : RG-GTA-03 propose d'afficher la valeur fautive d'un salaire « puisque le rapport n'est visible que par le RH_ADMIN ». Je suis d'accord **pour l'écran de fin d'import**, mais je recommande de la **masquer dans les copies durables** (historique et téléchargement). Voir la question **QR-02**.

### 3.2 Pourquoi cela suffit pour corriger

Le RH_ADMIN a toujours son **fichier source** sous la main : le rapport n'a besoin que de lui dire **où** est l'erreur (ligne, colonne, raison). La valeur affichée à l'écran au moment de l'import est un confort ; la conserver indéfiniment n'apporte rien.

---

## 4. Stockage du fichier déposé et durées de conservation

### 4.1 Le fichier déposé : ne pas le conserver (recommandation)

| Option | Effet | Avantages | Inconvénients |
|---|---|---|---|
| **A — Fichier lu puis oublié** (recommandée) | Le fichier est lu **en mémoire** sur le serveur, traité, puis **supprimé**. On garde seulement son **nom**, sa **taille** et une **empreinte** (une sorte de « code-barres » calculé à partir du contenu, qui permet de prouver plus tard qu'un fichier donné est bien celui qui a été importé, sans le garder). | Aucune copie supplémentaire de tous les salaires ; rien à protéger ni à purger ; le RH_ADMIN garde son original. | On ne peut pas retélécharger le fichier importé depuis l'application. |
| B — Fichier conservé 30 jours | Stocké dans un espace **privé** de Supabase Storage, lisible par les seuls RH_ADMIN, supprimé automatiquement au bout de 30 jours. | Possibilité de réexaminer le fichier. | Une copie complète supplémentaire des données ; règle d'accès et purge à coder et à tester. |

La base de données **est** la copie de référence après l'import : garder le fichier en plus ne fait que multiplier les endroits où un salaire peut fuir. Voir **QR-10**.

### 4.2 Durées de conservation proposées

| Élément | Pendant le projet | Proposition en production | Justification |
|---|---|---|---|
| Fichier déposé | Non conservé (option A) | Non conservé | Minimisation (RGPD art. 5.1.c et 5.1.e) |
| **Ligne d'historique** d'un import (date, auteur, nom de fichier, empreinte, compteurs, statut) | Toute la durée du projet, aucune purge avant la soutenance | **1 an** | La CNIL recommande en général de conserver les traces de journalisation de **6 mois à 1 an** |
| **Rapport détaillé** (liste des anomalies) | Toute la durée du projet | **6 mois** | Utile pour corriger les imports récents ; contient des valeurs de données personnelles |
| **Journal des modifications sensibles** (salaire, profil, e-mail, manager), §5.2 | Toute la durée du projet | **1 an** pour la trace ; l'historique des salaires lui-même relève du dossier salarié | Recommandation CNIL sur la journalisation |
| Données des collaborateurs | Toute la durée du projet | Durée du contrat, puis archivage limité (§8) | Référentiel CNIL « gestion du personnel » |

Ces durées sont des **propositions** (voir **QR-11**). Pendant le projet, aucune purge automatique n'est nécessaire, mais le rapport final doit citer ces durées (CDC §11).

---

## 5. Journalisation (RG-GTA-30 et CDC §11)

### 5.1 Une ligne par import

Chaque import est tracé, **qu'il réussisse ou non**, y compris le pré-chargement initial.

| Information | Contenu | Origine |
|---|---|---|
| Date et heure | Heure du **serveur** (pas celle du navigateur), affichée en heure de Paris | Serveur |
| Auteur | Identifiant et nom du RH_ADMIN **de la session** ; « Système — pré-chargement » pour le chargement initial | Session (P-03) |
| Fichier | Nom du fichier (raccourci à 100 caractères, affiché comme du texte), taille, empreinte | Serveur |
| Conversions | Encodage d'origine, séparateur d'origine, nombre de dates converties (D-002) | Traitement |
| Résultat | Statut : **Terminé**, **Refusé** (avec le motif, ex. « colonne obligatoire absente : email »), **Interrompu** (aucune donnée enregistrée) | Traitement |
| Compteurs | Lues, créées, mises à jour, sans changement, rejetées, avertissements | Traitement |
| Lien vers le rapport | Rapport détaillé, minimisé selon §3 | Traitement |

**Règles** : la trace est écrite **par le serveur**, jamais par le navigateur ; **personne** ne peut la modifier ni la supprimer, pas même un RH_ADMIN (matrice, I-08) ; elle est lisible par les seuls RH_ADMIN.

### 5.2 Une trace par modification sensible faite par un réimport

Le CDC §11 cite la **modification de salaire** parmi les actions sensibles à tracer. Un réimport peut modifier le salaire de dizaines de personnes d'un coup : chacune de ces modifications doit être tracée individuellement, comme si elle avait été faite à la main.

| Champ modifié | Trace attendue | Pourquoi |
|---|---|---|
| `salaire_brut_mensuel` | Collaborateur, **ancienne et nouvelle valeur**, auteur, date et heure, « origine : import n° X » | CDC §11 |
| `profil_acces` | Idem | Changement de droits (élévation possible jusqu'à RH_ADMIN) |
| `email` | Idem | Change l'identifiant de connexion (RG-GTA-28 point 5) |
| `id_manager` | Idem | Change qui voit qui (D-006) |
| Création de compte, désactivation d'un compte devenu inactif | Collaborateur, événement, date, origine | RG-GTA-29 |

Ce journal contient des montants de salaire : il est lisible par les **seuls RH_ADMIN**, et jamais exporté en clair hors de l'application.

### 5.3 Tentatives refusées (recommandé)

Une tentative d'accès à l'import par un MANAGER ou un COLLABORATEUR (adresse saisie à la main, appel direct du service) est **refusée** et, de préférence, **tracée** : qui, quand, quelle action. Cela permet de montrer au jury que le contrôle fonctionne et qu'on saurait détecter un abus. Ce n'est pas exigé par le CDC : priorité basse.

### 5.4 Ce qui ne doit **pas** être journalisé

- Le mot de passe (ni en clair, ni haché) ;
- Le contenu complet des lignes du CSV ;
- Les salaires et dates de naissance dans les **journaux techniques** de Vercel ou de Supabase (messages d'erreur du programme). En cas d'erreur, le programme écrit « ligne 5, colonne salaire_brut_mensuel, format invalide », jamais la valeur (matrice, P-10, test CT-IMP-24).

---

## 6. Comptes de connexion et mot de passe de démonstration (RG-GTA-29)

### 6.1 Règles proposées

1. Le mot de passe de démonstration est fourni à l'application par une **variable d'environnement** (réglée dans Vercel, ou utilisée une seule fois par le script de pré-chargement). Il n'apparaît **jamais** dans le code, les scripts, les fichiers de test, les messages de commit ni le rapport d'import.
2. Il est stocké **haché** par Supabase Auth (le mot de passe lui-même n'est jamais enregistré, seulement une empreinte impossible à inverser). C'est le bonus « mots de passe hachés » du CDC §11.
3. Les variables d'environnement contenant des secrets ne portent **jamais** le préfixe `NEXT_PUBLIC_` (ce préfixe les envoie au navigateur).
4. Un fichier d'exemple (`.env.example`) peut lister les **noms** des variables, avec des valeurs vides. Le vrai fichier `.env` est exclu du dépôt.
5. Le rôle de chaque compte est lu dans la table des collaborateurs (colonne `profil_acces`), **pas** dans les « métadonnées utilisateur » de Supabase, que l'utilisateur peut modifier lui-même (matrice, P-02, test CT-IMP-10).
6. L'inscription libre est désactivée dans Supabase (matrice, P-08).

### 6.2 Contradiction à arbitrer : README ou pas README ?

- Le **CDC §4** exige que le mot de passe de démo soit « **indiqué dans le README** », et le §11 exige des comptes de démonstration dans le README.
- Le critère d'acceptation de **RG-GTA-29** (rh-metier) dit : « quand on recherche le mot de passe de démo dans le dépôt GitHub, alors on ne le trouve pas ». Or le README **fait partie** du dépôt.

Ces deux exigences sont incompatibles. Ma recommandation (**QR-03**) : appliquer le CDC. Le mot de passe de démo figure **uniquement dans le README**, comme information de démonstration, et **jamais dans le code**. Ce n'est pas un « secret technique » comme la clé de service Supabase, qui, elle, ne doit figurer **nulle part** dans le dépôt. Le critère de RG-GTA-29 devra être reformulé par rh-metier en « … dans le **code** de l'application ».

### 6.3 Risque à connaître

Avec un mot de passe **commun**, une URL **publique** et un README qui le donne, **n'importe qui** ayant lu le README peut se connecter en RH_ADMIN. C'est accepté par le CDC pour une démo sur données fictives. Deux conséquences pratiques :
- si le changement de mot de passe est permis, un visiteur peut changer celui du compte RH_ADMIN de démo et **bloquer la soutenance** (voir **QR-04**) ;
- c'est **inacceptable en production** (§9).

---

## 7. Sécurité du dépôt de fichier

### 7.1 Taille et type

| Contrôle | Proposition | Message (pour ux-ui) | Moment du contrôle |
|---|---|---|---|
| Taille maximale | **1 Mo** (le fichier de 100 lignes pèse environ 20 Ko ; 1 Mo laisse une large marge et reste sous la limite de 4,5 Mo des fonctions Vercel) | « Fichier trop volumineux (1 Mo maximum). » | **Avant** toute lecture du contenu |
| Nombre de lignes maximal | **5 000** lignes | « Fichier trop long (5 000 lignes maximum). » | Au début de la lecture |
| Extension | `.csv` uniquement | « Seuls les fichiers .csv sont acceptés. » | Dans le navigateur (confort) **et** sur le serveur |
| Contenu réel | Le serveur vérifie que c'est bien du **texte** lisible en UTF-8 ou Windows-1252 (RG-GTA-05) : un classeur Excel `.xlsx` ou un PDF renommé en `.csv` est refusé (RG-GTA-04). Le type annoncé par le navigateur **n'est pas cru** : il est falsifiable. | « Le fichier n'est pas un CSV lisible. » | Sur le serveur |
| Un seul fichier à la fois | Oui | — | Sur le serveur |
| Un seul import en cours | Un second import lancé pendant le premier (double-clic, deuxième onglet, autre RH_ADMIN) est refusé | « Un import est déjà en cours. Réessayez dans quelques instants. » | Sur le serveur |
| Longueur maximale d'une valeur | **255 caractères** par cellule (proposition) ; au-delà, ligne rejetée | « Valeur trop longue (255 caractères maximum). » | Sur le serveur — **règle métier nouvelle à confirmer par rh-metier** (QR-12) |

### 7.2 Valeurs piégées : injection de formules

**Le risque** : une cellule qui commence par `=`, `+`, `-` ou `@` est interprétée comme une **formule** par Excel ou LibreOffice. Si un nom vaut par exemple `=HYPERLINK("http://site-pirate";"Cliquez")`, la formule peut s'exécuter quand un RH_ADMIN ouvre un **export** (rapport téléchargé, future liste exportée) : lien piégé, envoi de données à l'extérieur.

**Deux protections, complémentaires** :
1. **À l'import** (recommandé, **QR-05**) : dans les colonnes de **texte libre** (`nom`, `prenom`, `intitule_poste`, `niveau_classification`, `niveau_formation`, `competences_cles`), une valeur qui **commence** par `=`, `+`, `-`, `@`, une tabulation ou un retour chariot entraîne le **rejet de la ligne** : « Valeur commençant par un caractère de formule (=, +, -, @) : refusée pour des raisons de sécurité. » Aucune valeur du fichier remis n'est concernée. Les colonnes **numériques** (un solde de `-2.0`, RG-GTA-18) ne sont pas concernées : elles sont contrôlées comme des nombres.
2. **À chaque export de type tableur** (obligatoire, quelle que soit la décision sur le point 1) : toute cellule de texte commençant par l'un de ces caractères est précédée d'une apostrophe `'`, ce qui la force à rester du texte dans Excel.

### 7.3 Valeurs piégées : code dans les pages ou les PDF

Un nom ou un intitulé peut contenir du code de page web (`<script>…`). L'application l'affiche **comme du texte**, jamais comme du code : à l'écran, dans le rapport, dans l'historique (nom du fichier compris) et dans les PDF (matrice, P-09 ; tests CT-IMP-17 et CT-IMP-18). Le nom du fichier déposé ne sert **jamais** à écrire un fichier sur le serveur.

### 7.4 Action déclenchée à l'insu du RH_ADMIN

Une page piégée ouverte par un RH_ADMIN **déjà connecté** ne doit pas pouvoir lancer un import à sa place (attaque dite « CSRF »). Le serveur vérifie que la demande vient bien de l'application elle-même (contrôle de l'origine de la demande, fourni par Next.js pour les actions serveur). Gravité Mineure à Majeure ; vérification par revue de code lors de l'audit.

---

## 8. Personnes inactives et personnes rejetées

### 8.1 Personnes inactives (D-004, RG-GTA-26)

| Question | Proposition |
|---|---|
| Leurs données sont-elles importées ? | **Oui**, comme historique (D-004). C'est conforme au RGPD : l'employeur doit conserver certaines données après le départ (obligations légales, §9). |
| Peuvent-elles se connecter ? | **Non** : compte désactivé (proposition rh-metier, option A de Q-03). C'est le principe de **limitation des accès au strict besoin** : une personne partie n'a plus besoin d'accéder au SIRH. Le contrôle est fait à **chaque demande** (matrice, partie 2). |
| Qui voit leurs fiches ? | Le **RH_ADMIN** uniquement, avec un badge « Inactif » et un filtre « Statut » positionné par défaut sur « Actifs ». |
| Le MANAGER les voit-il ? | **Non** (recommandation, **QR-01**). Il voit seulement, sur la fiche de ses subordonnés, le **nom** de leur manager d'origine avec la mention « inactif », **sans lien** vers sa fiche. |
| Figurent-elles dans les statistiques et tableaux de bord ? | Non (proposition rh-metier, Q-03). |
| Leurs données sont-elles modifiées par un réimport ? | Oui, comme les autres (RG-GTA-28) : un contrat prolongé dans le fichier réactive la personne et son compte, avec une trace (§5.2). |

### 8.2 Personnes rejetées (ex. 1038 et 1100, e-mails en double)

- **Rien** n'est enregistré à leur sujet, ni fiche ni compte (RG-GTA-29).
- Seule subsiste la ligne du rapport : numéro de ligne, identifiant, colonne `email`, valeur, raison. L'e-mail affiché est celui du **premier titulaire** (1025 ou 1082) : il est déjà connu du RH_ADMIN, ce n'est pas une fuite.

---

## 9. Ce qu'il faudrait en production (matière pour la section RGPD du rapport final)

À reprendre dans `docs/rgpd/section-rgpd-rapport.md` (à créer plus tard).

| Thème | Mesure nécessaire en production |
|---|---|
| **Base légale** | Gestion du personnel : exécution du contrat de travail (RGPD art. 6.1.b) et respect des obligations légales de l'employeur (art. 6.1.c). |
| **Registre** | Inscription du traitement « gestion du personnel » au registre des traitements (art. 30). |
| **Information** | Information des salariés sur le traitement de leurs données (art. 13). |
| **Habilitations** | Accès au strict besoin, revus régulièrement ; comptes désactivés au départ ; **mot de passe individuel** (lien d'activation personnel) au lieu d'un mot de passe commun ; **double authentification** pour les RH_ADMIN. |
| **Prestataires externes** | Un prestataire (freelance) ayant le rôle RH_ADMIN (1015) accéderait à tous les salaires : en production, il faudrait un contrat encadrant ce traitement (art. 28) et une limitation de ses droits, ou ne pas lui donner ce rôle (QR-08). |
| **Durées de conservation** | Données du collaborateur : durée du contrat, puis archivage limité selon les délais légaux (par exemple 5 ans après le départ pour le registre unique du personnel, C. trav. art. R1221-26 ; 3 ans pour les éléments de salaire, art. L3245-1 — **à vérifier sur Légifrance**) ; traces : 6 mois à 1 an ; fichiers d'import : non conservés. |
| **Hébergement** | Base Supabase et fonctions Vercel situées dans l'**Union européenne** (choisir une région européenne à la création du projet Supabase et pour les fonctions Vercel) ; Supabase et Vercel étant des sociétés américaines, encadrement des transferts (clauses contractuelles types ou certification « Data Privacy Framework ») ; sauvegardes chiffrées. |
| **Sécurité** | Connexion chiffrée (HTTPS, fourni par Vercel) ; règles d'accès en base (RLS) sur toutes les tables ; clé de service hors du code ; journalisation des actions sensibles ; analyse d'impact (AIPD) si le traitement s'étend à des données de santé ou à l'évaluation des salariés (module C). |

---

## 10. Questions pour l'équipe

> Ce sont des **recommandations**. L'équipe tranche ; l'orchestrateur consigne chaque décision dans `docs/decisions.md`. Numérotation provisoire « QR » (questions rgpd-securite), pour ne pas se confondre avec les « nouvelles questions » 1 à 9 de rh-metier.

| N° | Question | Options | Recommandation | Bloque |
|---|---|---|---|---|
| **QR-01** | **Que voit un MANAGER des personnes inactives** de sa ligne hiérarchique (ex. 1094 et les 25 inactifs ; 1006 inactif, manager d'origine de 1001) ? | **A.** Rien : fiches invisibles ; seul le **nom** du manager inactif apparaît sur la fiche du subordonné, avec « inactif », sans lien. **B.** Fiches visibles en lecture seule, avec badge « Inactif ». **C.** Visibles pendant une période limitée après le départ (ex. 3 mois). | **A** : un manager n'a plus besoin des données (âge, contrat, soldes) d'une personne partie ; c'est le RH qui gère l'après-départ. Cohérent avec la proposition rh-metier sur Q-03. **Attention** : le calcul de la ligne hiérarchique doit quand même **traverser** les managers inactifs (1094 doit voir 1001 à travers 1006). | Fiche collaborateur, tableau de bord |
| **QR-02** | **Valeurs fautives sensibles dans le rapport** : salaire et date de naissance en clair partout ? | **A.** En clair sur l'écran de fin d'import ; **masquées** dans l'historique et le rapport téléchargé. **B.** En clair partout (proposition RG-GTA-03). **C.** Masquées partout. | **A** : le RH_ADMIN corrige avec l'écran et son fichier source ; les copies durables n'ont pas besoin des montants. | Rapport d'import |
| **QR-03** | **Mot de passe de démo dans le README** : le CDC §4 l'exige, le critère de RG-GTA-29 l'interdit dans le dépôt. | **A.** Dans le README seulement (CDC), jamais dans le code ; critère de RG-GTA-29 reformulé en « dans le code ». **B.** Hors du dépôt, transmis par l'e-mail d'envoi (écart au CDC). | **A** : c'est le CDC à la lettre ; la vraie exigence de sécurité porte sur les **secrets techniques** (clé de service), qui restent hors du dépôt. À transmettre à rh-metier pour corriger le critère. | Comptes, README |
| **QR-04** | **Mot de passe oublié et changement de mot de passe** pendant le projet. | **A.** Les deux désactivés (mot de passe de démo fixe). **B.** Changement permis, réinitialisation désactivée. **C.** Les deux permis. | **A** : les adresses sont fictives (aucun e-mail ne peut arriver) et un visiteur ayant lu le README ne doit pas pouvoir changer le mot de passe d'un compte de démo et bloquer la soutenance. À citer dans les limites du README et dans le §9 (production). | Connexion |
| **QR-05** | **Valeurs commençant par `=`, `+`, `-`, `@`** dans les colonnes de texte : les rejeter à l'import ? | **A.** Rejet de la ligne + neutralisation à chaque export. **B.** Import accepté, neutralisation à chaque export seulement. | **A** : double protection, simple à tester ; aucune ligne du fichier remis n'est touchée. C'est une **nouvelle règle métier d'import** : rh-metier doit l'ajouter (ex. RG-GTA-31). | Import |
| **QR-06** | **Import qui modifie la ligne de son auteur** (un RH_ADMIN dont le fichier change son propre salaire ou profil). | **A.** Permis, mais signalé dans le rapport (« Cet import modifie votre propre fiche ») et tracé. **B.** Interdit : la ligne de l'auteur est rejetée. **C.** Aucun traitement particulier. | **A** : l'import est une opération globale, l'interdire compliquerait la démo ; la trace et l'avertissement suffisent pour montrer la vigilance (séparation des tâches, comme pour QR-09). | Import |
| **QR-07** | **Import qui laisserait zéro RH_ADMIN actif** (tous passés en autre profil, ou tous échus). | **A.** Import refusé en entier avec un message clair. **B.** Simple avertissement. | **A** : sinon l'application n'est plus administrable et il faudrait intervenir directement en base. Cas peu probable, test simple. | Import |
| **QR-08** | **Freelance RH_ADMIN** (1015) : un prestataire externe accède à tous les salaires. | **A.** Garder tel quel dans le projet (fichier fictif), le signaler comme risque dans le rapport final. **B.** Limiter ses droits. | **A** pour le projet (aucune règle du CDC ne prévoit de limiter ses droits) ; à valoriser à l'oral et dans la section RGPD (contrat de sous-traitance, art. 28). | Rapport final |
| **QR-09** | **Interdiction de l'auto-validation** (lié à Q-01, option A de rh-metier). | **A.** Interdite **côté serveur** pour **tous les rôles** : personne, pas même un RH_ADMIN ou un MANAGER, ne valide ou ne refuse **sa propre** demande d'absence (ni n'évalue son propre entretien). Le bouton est masqué **et** le serveur refuse. **B.** Interdite seulement pour les MANAGER. **C.** Pas d'interdiction. | **A**. C'est la condition qui rend l'option A de Q-01 acceptable (5 RH_ADMIN actifs : il y a toujours quelqu'un d'autre). Point de vigilance : avec D-006, un MANAGER fait partie de son propre périmètre (« sa ligne + lui-même ») ; sans cette règle explicite, il pourrait valider ses propres congés. La validation est tracée avec son auteur (CDC §11). Test à prévoir : 1094 envoie directement au serveur la validation de sa propre demande → refus. | Absences, entretiens |
| **QR-10** | **Conserver le fichier déposé** ? | **A.** Non : lu, traité, supprimé ; on garde nom, taille, empreinte. **B.** Oui, 30 jours, espace privé RH_ADMIN. | **A** (§4.1). | Import |
| **QR-11** | **Durées de conservation** proposées au §4.2 (historique 1 an, rapport détaillé 6 mois en production ; aucune purge pendant le projet). | Valider ou modifier. | Valider telles quelles et les citer dans le rapport final. | Rapport final |
| **QR-12** | **Longueur maximale d'une valeur** (255 caractères) et **taille maximale du fichier** (1 Mo, 5 000 lignes). | Valider ou modifier. | Valider ; la longueur maximale est une nouvelle règle à ajouter par rh-metier. | Import |

---

## 11. Ce que ux-ui doit prendre en compte

**Peut s'afficher**
- Écran d'import, rapport, historique : **uniquement** pour un RH_ADMIN. Lien « Import » absent du menu des autres rôles (le serveur refuse de toute façon).
- Rapport à l'écran : ligne, identifiant (pas le nom), colonne, valeur fautive (y compris un salaire ou une date de naissance, **sur l'écran de fin d'import seulement**), raison, niveau ; filtres Rejets / Avertissements.
- Historique : date et heure, auteur, nom du fichier (raccourci, affiché comme du texte), statut (Terminé / Refusé / Interrompu), compteurs, lien vers le rapport.
- Avertissement « Profil modifié : X → Y » et « Cet import modifie votre propre fiche » (si QR-06 A).
- Avant le dépôt : rappel des limites (« Fichier .csv, 1 Mo maximum »).

**Ne peut pas s'afficher**
- Le **mot de passe** de démonstration, nulle part dans l'application.
- Le **contenu complet** d'une ligne du CSV.
- Le nom et le prénom des personnes dans le rapport (l'identifiant suffit).
- Les montants de salaire **modifiés** par un réimport dans le rapport (seulement « Salaire modifié ») ; les montants sont dans le journal des modifications, réservé aux RH_ADMIN.
- Salaire et date de naissance fautifs dans l'**historique** et le **rapport téléchargé** (« valeur masquée », si QR-02 A).
- Pour un MANAGER : aucune fiche d'inactif ; nom du manager inactif sans lien (si QR-01 A).

**Messages à prévoir**
- Accès refusé : « Accès refusé. » (neutre, sans dire si la ressource existe).
- Connexion : « Identifiant ou mot de passe incorrect. » (e-mail inconnu ou mot de passe faux, même message) ; « Votre compte est inactif. Contactez le service RH. » (seulement après un mot de passe correct).
- Dépôt : « Fichier trop volumineux (1 Mo maximum). » ; « Seuls les fichiers .csv sont acceptés. » ; « Le fichier n'est pas un CSV lisible. » ; « Un import est déjà en cours. Réessayez dans quelques instants. »
- Ligne rejetée pour formule (si QR-05 A) : « Valeur commençant par un caractère de formule (=, +, -, @) : refusée pour des raisons de sécurité. »
- Import refusé (si QR-07 A) : « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif. »
- Pas de lien « Mot de passe oublié » ni « Créer un compte » (si QR-04 A et P-08).

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 17/11/2026 | Création. Statut « Proposée ». | agent rgpd-securite |
