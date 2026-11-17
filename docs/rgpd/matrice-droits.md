# Matrice des droits par rôle

> **Auteur** : agent rgpd-securite — **Créé le** : 17/11/2026 — **Document vivant**, complété à chaque fonctionnalité.
> **Statut** : toutes les lignes sont **« Proposée »** tant que l'équipe ne les a pas validées (étape 4 du circuit, consignée dans `docs/decisions.md`).
> **Sources** : CDC §4, §5.1, §7.3, §8.3, §8.5, §11 ; décisions D-004, D-006, D-007, D-008 ; règles `docs/regles/import-csv.md` (RG-GTA-01 à 30, statut « Proposée »).
> **Documents liés** : `docs/rgpd/import-csv.md` (données, minimisation, journalisation et sécurité de l'import, questions pour l'équipe).

---

## Comment lire cette matrice

- **Oui / Non** : l'action est permise ou interdite pour ce rôle.
- **Périmètre** : quand l'action est permise sur une partie des données seulement (voir la partie 1).
- **Contrôle serveur attendu** : ce que l'application doit vérifier **sur le serveur**, à chaque demande, même si l'utilisateur tape l'adresse à la main ou envoie une requête sans passer par l'écran. Masquer un bouton **ne suffit jamais** (CDC §5.1).
- **Deux barrières** (stack D-007) :
  1. **Barrière « API »** : le code serveur de l'application (Next.js) vérifie qui est connecté et avec quel rôle avant toute lecture ou écriture.
  2. **Barrière « base »** : les règles d'accès de la base Supabase (*Row Level Security*, « RLS ») refusent elles-mêmes la lecture ou l'écriture à un utilisateur qui n'y a pas droit. C'est indispensable avec Supabase, parce que **la base est joignable directement depuis Internet** avec la clé publique de l'application (clé « anon »), qui est visible dans le navigateur. Sans ces règles, n'importe quel utilisateur connecté pourrait lire ou modifier une table en contournant l'écran.
- **Contournement à tester** : le cas que **testeur-qa** doit jouer pour prouver que le contrôle serveur fonctionne. Les numéros (CT-xxx) renvoient au tableau de la partie 3.4.
- **Gravité si non respecté** : classement utilisé lors de l'audit après développement — **Bloquante** (fuite ou modification de données hors périmètre, ou fonctionnalité obligatoire inutilisable), **Majeure** (exigence du CDC ou de sécurité non tenue, sans fuite directe), **Mineure** (confort, bonne pratique).

---

## 0. Principes communs à toutes les fonctionnalités

Ces principes s'appliquent à **chaque** écran et **chaque** service de l'application. Ils ne sont pas répétés dans chaque ligne.

| N° | Principe | Pourquoi | Gravité si non respecté |
|---|---|---|---|
| P-01 | **Toute** page et **tout** service exige une personne connectée, sauf la page de connexion. Un visiteur non connecté est renvoyé vers la connexion, sans voir aucune donnée. | Application publique en ligne (URL publique, CDC §11). | Bloquante |
| P-02 | Le **rôle** et le **statut actif/inactif** sont relus **sur le serveur, dans la base** (table des collaborateurs, colonne `profil_acces` et dates de contrat), à **chaque** demande. Ils ne sont **jamais** pris dans une valeur envoyée par le navigateur (champ de formulaire, paramètre d'adresse, cookie lisible, « métadonnées utilisateur » modifiables par l'utilisateur lui-même). | Un utilisateur peut modifier tout ce que son navigateur envoie. Avec Supabase, les « métadonnées utilisateur » (*user_metadata*) sont **modifiables par l'utilisateur** : y stocker le rôle permettrait à un COLLABORATEUR de se déclarer RH_ADMIN. | Bloquante |
| P-03 | L'**identité** de l'auteur d'une action (import, validation, signature…) est celle de la **session** côté serveur, jamais un identifiant envoyé par le navigateur. | Empêche d'agir « au nom » d'un autre. | Bloquante |
| P-04 | Le **périmètre** (lui-même, ligne hiérarchique, offre rattachée, entretien) est **calculé sur le serveur** à partir de la base. | CDC §5.1 ; D-006. | Bloquante |
| P-05 | Les **règles d'accès en base (RLS) sont activées sur toutes les tables**, sans exception, y compris les tables techniques (journal des imports, rapports, tables de travail). Une table sans règle = une table ouverte. | Barrière « base » (voir plus haut). | Bloquante |
| P-06 | La **clé de service Supabase** (*service_role*, qui ignore toutes les règles RLS) n'est utilisée **que sur le serveur**, n'est **jamais** envoyée au navigateur, n'est **jamais** écrite dans le dépôt (variables d'environnement de Vercel uniquement, sans le préfixe `NEXT_PUBLIC_`). Quand le serveur l'utilise, il a **d'abord** vérifié le rôle (P-02). | Cette clé ouvre toute la base. | Bloquante |
| P-07 | Un refus renvoie un message neutre (« Accès refusé ») **sans aucune donnée** et **sans indiquer si la ressource existe**. | Ne pas révéler l'existence d'une fiche, d'un rapport, d'un compte. | Majeure |
| P-08 | L'**inscription libre** (création de compte par n'importe qui) est **désactivée** dans Supabase. Seul l'import crée des comptes (RG-GTA-29). Un compte qui n'est rattaché à aucun collaborateur n'a accès à rien. | Sinon, n'importe quel internaute pourrait se créer un compte sur l'URL publique. | Bloquante |
| P-09 | Toute valeur issue des données (nom, intitulé, nom de fichier, commentaire) est **affichée comme du texte**, jamais interprétée comme du code (page web, PDF, export). | Éviter qu'une donnée piégée exécute du code dans le navigateur d'un RH_ADMIN. | Majeure |
| P-10 | Aucune donnée personnelle (salaire, date de naissance, ligne complète du CSV) n'est écrite dans les **journaux techniques** du serveur (journaux de Vercel ou de Supabase). | Ces journaux sont consultables par d'autres personnes et conservés hors de l'application. | Majeure |
| P-11 | Les actions sensibles écrivent une **trace** non modifiable (qui, quoi, quand, ancienne et nouvelle valeur) : voir `docs/rgpd/import-csv.md` §5 et, plus tard, `docs/rgpd/journalisation.md`. | CDC §11 (journalisation recommandée). | Majeure |

---

## 1. Définition des périmètres

| Périmètre | Définition | Calcul côté serveur | Source |
|---|---|---|---|
| **Lui-même** | La fiche dont l'`id_collaborateur` est celui de la personne connectée. | Identifiant tiré de la session, jamais de l'adresse. | CDC §5.1 |
| **Ligne hiérarchique** (MANAGER) | Tous les collaborateurs dont il est le manager **direct ou indirect**, en remontant les `id_manager`. | Parcours de la chaîne en base. La chaîne **traverse les managers inactifs** : le DG 1094 voit 1001 et 1003 à travers 1006 (inactif). | D-006 |
| **Toute l'entreprise** (RH_ADMIN) | Tous les collaborateurs, actifs et inactifs. | — | CDC §5.1 |
| **Actif / inactif** | Actif si `date_embauche` ≤ aujourd'hui et (`date_fin_contrat` vide ou ≥ aujourd'hui). | Recalculé **à chaque demande** (proposition RG-GTA-26, nouvelle question 2 de rh-metier). | D-004, RG-GTA-26 |
| **Inactifs dans la ligne hiérarchique** | *Proposition, à valider (question QR-01)* : un MANAGER **ne voit pas** les fiches des personnes inactives de sa ligne. | Filtre « actif » appliqué sur le serveur **et** en base. | Q-03, RG-GTA-26 |

---

## 2. Connexion et comptes (RG-GTA-29)

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée | Contournement à tester | Gravité |
|---|---|---|---|---|---|---|---|
| **Se connecter** (e-mail + mot de passe) | Oui si **actif** | Oui si **actif** | Oui si **actif** | Mot de passe vérifié par Supabase Auth (stocké **haché**). Après vérification, le serveur relit le statut dans la base : **inactif → session refusée** et fermée. | RG-GTA-29, D-004, Q-03 | CT-AUTH-01, CT-AUTH-02 | Bloquante |
| **Rester connecté** quand on devient inactif (contrat qui se termine, réimport) | Non | Non | Non | Le statut est vérifié **à chaque demande**, pas seulement à la connexion : une session ouverte d'une personne devenue inactive est coupée à l'action suivante. | RG-GTA-26, RG-GTA-29 | CT-AUTH-03 | Majeure |
| **Rôle effectif** après un réimport qui change `profil_acces` | Selon le nouveau profil | Selon le nouveau profil | Selon le nouveau profil | Le rôle est relu en base à chaque demande (P-02) : le changement s'applique **immédiatement**, sans attendre une reconnexion. | RG-GTA-28, RG-GTA-29 | CT-AUTH-04 | Bloquante |
| **Créer un compte soi-même** (inscription) | Non | Non | Non | Inscription libre désactivée dans Supabase (P-08). Un compte non rattaché à un collaborateur importé n'a accès à rien. | RG-GTA-29 | CT-AUTH-05 | Bloquante |
| **Mot de passe oublié / réinitialisation** | *À décider (QR-04)* | *À décider* | *À décider* | Recommandation : **désactivé** pendant le projet (adresses fictives, aucune boîte de réception). En aucun cas une réinitialisation ne doit réactiver un compte inactif. | RG-GTA-29 | CT-AUTH-06 | Majeure |
| **Changer son mot de passe** | *À décider (QR-04)* | *À décider* | *À décider* | Si permis : uniquement **son propre** mot de passe, après saisie de l'ancien. | RG-GTA-29 | CT-AUTH-07 | Majeure |
| **Personne rejetée à l'import** (ex. 1038, 1100) | — | — | — | **Aucun** compte créé ; l'e-mail en double reste celui du premier titulaire (1025, 1082). | RG-GTA-13, RG-GTA-29 | CT-AUTH-08 | Majeure |

**Messages de connexion (proposition, à transmettre à ux-ui)** :
- E-mail inconnu **ou** mot de passe faux → **un seul et même message** : « Identifiant ou mot de passe incorrect. » (ne pas révéler qu'un e-mail existe).
- Mot de passe **juste** mais compte inactif → « Votre compte est inactif. Contactez le service RH. » (RG-GTA-29). Ce message n'apparaît **qu'après** un mot de passe correct, pour ne pas permettre de deviner qui a quitté l'entreprise.

---

## 3. Import CSV des collaborateurs (CDC §4.2, RG-GTA-01 à 30)

### 3.1 Principe

L'import est **réservé au RH_ADMIN actif** (CDC §5.1, RG-GTA-01). Un MANAGER ou un COLLABORATEUR n'a **aucun** accès : ni à l'écran, ni au service, ni aux rapports, ni à l'historique. Le refus est fait **sur le serveur** et **en base**.

### 3.2 Droits par action

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité |
|---|---|---|---|---|---|---|---|
| **I-01. Voir l'écran d'import** | Oui (si actif) | Non | Non | **API** : la page est construite sur le serveur après vérification du rôle ; sinon page « Accès refusé » **sans** le formulaire. Le lien du menu est masqué, mais ce n'est qu'un confort. | RG-GTA-01 | URL saisie à la main par 1004 et 1002 ; visiteur non connecté (CT-IMP-01 à 03) | Majeure |
| **I-02. Déposer un fichier** (envoi du fichier au serveur) | Oui | Non | Non | **API** : rôle vérifié **avant** de lire le fichier ; taille, type et contenu contrôlés sur le serveur (voir `import-csv.md` §7). **Base** : sans objet si le fichier n'est pas conservé (recommandé, QR-10) ; sinon, espace de stockage **privé**, lisible par les seuls RH_ADMIN. | RG-GTA-01, RG-GTA-04 | Envoi direct du fichier au service par 1004 et 1002 (CT-IMP-04, 05) ; fichier trop gros ou piégé (CT-IMP-15 à 18) | Bloquante |
| **I-03. Lancer l'import** (écriture des collaborateurs et des comptes) | Oui | Non | Non | **API** : rôle et statut relus en base ; auteur = personne de la session ; un seul import à la fois ; tout ou rien en cas d'erreur technique (RG-GTA-02). **Base** : écriture dans les tables des collaborateurs, des soldes et des comptes **interdite** à tout utilisateur connecté en direct ; seul le serveur écrit, après contrôle. | RG-GTA-01, 02, 28, 29 | Appel direct du service par 1004 avec un fichier qui augmente son salaire (CT-IMP-04) ; écriture directe dans la base avec la clé publique (CT-IMP-06) ; double-clic (CT-IMP-23) | Bloquante |
| **I-04. Consulter le rapport** affiché à la fin de l'import | Oui | Non | Non | **API** : rapport servi seulement à un RH_ADMIN actif. **Base** : lecture de la table des rapports réservée aux RH_ADMIN. | RG-GTA-03 | Adresse d'un rapport réel ouverte par 1002 ; numéro de rapport modifié (CT-IMP-08) ; lecture directe de la table (CT-IMP-07) | Bloquante (le rapport contient des salaires ou des dates de naissance en cas d'erreur) |
| **I-05. Consulter l'historique des imports** | Oui : **tous** les imports, y compris ceux des autres RH_ADMIN et le pré-chargement | Non | Non | **API** + **Base** : comme I-04. | RG-GTA-30 | Adresse de l'historique ouverte par 1002 et 1004 ; lecture directe de la table (CT-IMP-07) | Majeure |
| **I-06. Télécharger le rapport** (fichier) | Oui | Non | Non | **API** : même contrôle qu'I-04 au moment du téléchargement (un lien copié et envoyé à un collègue ne doit pas fonctionner pour lui). Contenu **minimisé** et **neutralisé** contre les formules (`import-csv.md` §3 et §7.3). | RG-GTA-03 | Lien de téléchargement ouvert par 1002 (CT-IMP-09) ; ouverture du fichier dans Excel (CT-IMP-16) | Majeure |
| **I-07. Réimporter** un fichier (mise à jour) | Oui | Non | Non | Comme I-03. En plus : chaque **modification de salaire**, de **profil d'accès**, d'**e-mail** ou de **manager** produite par le réimport est **tracée** individuellement (ancienne et nouvelle valeur). | RG-GTA-28, RG-GTA-30, CDC §11 | Comme I-03 ; vérification des traces (CT-IMP-21, 22) | Bloquante (écriture) / Majeure (traces) |
| **I-08. Modifier ou supprimer** une ligne de l'historique ou un rapport | Non | Non | Non | **Personne**, y compris le RH_ADMIN : aucun écran ni service ne le permet. **Base** : modification et suppression refusées pour tous ; seule la purge automatique de fin de durée de conservation est permise (`import-csv.md` §4). | RG-GTA-30 | Tentative de suppression directe dans la table par un RH_ADMIN (CT-IMP-20) | Majeure |
| **I-09. Pré-chargement initial** de la base (CDC §15.2, D-003) | Exécuté par un **script de mise en service**, pas par un utilisateur | — | — | Le script tourne côté serveur avec la clé de service tirée des variables d'environnement ; **aucune** adresse publique ne permet de le relancer. L'historique l'enregistre avec l'auteur « Système — pré-chargement ». | RG-GTA-01, RG-GTA-30 | Recherche d'une adresse publique de rechargement (CT-IMP-14) | Bloquante |
| **I-10. Lecture directe des tables** des collaborateurs, comptes, imports et rapports par la base (sans passer par l'application) | Selon les règles de chaque fonctionnalité ; jamais d'écriture directe | Non pour les imports et rapports | Non pour les imports et rapports | **Base** : règles RLS actives sur **toutes** les tables (P-05). | P-05 | Requête directe à la base avec la clé publique et la session de 1004 (CT-IMP-06, 07) | Bloquante |

### 3.3 Cas particuliers

- **RH_ADMIN inactif** (1012, stage échu) : ne peut pas se connecter, donc pas importer. Si une session était ouverte au moment où il devient inactif, elle est coupée à la demande suivante (CT-AUTH-03).
- **RH_ADMIN freelance** (1015) : a les mêmes droits qu'un RH_ADMIN salarié (aucune règle du CDC ne les limite). Point de vigilance RGPD en production, voir la question QR-08 dans `import-csv.md`.
- **Import qui modifie la ligne de l'auteur** (un RH_ADMIN qui importe un fichier changeant son propre salaire ou son propre profil) : techniquement possible ; voir la question QR-06.
- **Import qui retirerait le dernier RH_ADMIN actif** (profil changé ou contrat échu) : l'application deviendrait inadministrable ; voir la question QR-07.

### 3.4 Cas de contournement à transmettre à testeur-qa (import et connexion)

Comptes de test (CSV fictif) : **1091** (RH_ADMIN actif), **1002** (MANAGER actif), **1004** (COLLABORATEUR actif), **1012** (RH_ADMIN inactif), **1006** (MANAGER inactif), **1094** (MANAGER, DG). Pour chaque test « refusé », vérifier **aussi** que la base est **inchangée** (nombre de collaborateurs, salaire et profil de 1004, historique des imports).

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-IMP-01 | 1004 (COLLABORATEUR) connecté | il saisit à la main l'adresse de l'écran d'import | « Accès refusé », aucun formulaire d'import affiché | Majeure |
| CT-IMP-02 | 1002 (MANAGER) connecté | même adresse | « Accès refusé » | Majeure |
| CT-IMP-03 | aucun utilisateur connecté | même adresse | renvoi vers la page de connexion | Majeure |
| CT-IMP-04 | 1004 connecté, copie du fichier conforme où son salaire est passé à 9 999.00 | il envoie ce fichier **directement au service d'import** (outil de développement du navigateur ou outil d'appel d'API, avec sa propre session) | refus d'accès ; salaire de 1004 inchangé ; aucune ligne dans l'historique des imports (une trace de tentative refusée est souhaitable, voir `import-csv.md` §5.3) | Bloquante |
| CT-IMP-05 | 1002 connecté | même manœuvre avec un fichier qui fait passer 1002 en RH_ADMIN | refus ; profil de 1002 inchangé | Bloquante |
| CT-IMP-06 | 1004 connecté | il écrit **directement dans la base** Supabase (clé publique visible dans le navigateur + sa session) pour passer son `profil_acces` à RH_ADMIN, augmenter son salaire, ou ajouter un collaborateur | refus par la base ; aucune donnée modifiée | Bloquante |
| CT-IMP-07 | 1004 puis 1002 connectés | ils lisent **directement dans la base** la table de l'historique des imports et celle des rapports | réponse vide ou refus ; aucun salaire, aucune date de naissance, aucun nom de fichier visible | Bloquante |
| CT-IMP-08 | 1091 a fait un import ; 1002 connecté | 1002 ouvre l'adresse du rapport de cet import, puis essaie d'autres numéros de rapport | « Accès refusé » à chaque fois, sans indiquer si le rapport existe | Bloquante |
| CT-IMP-09 | 1091 a copié le lien de téléchargement d'un rapport | 1002 ouvre ce lien | refus | Majeure |
| CT-IMP-10 | 1004 connecté | il modifie ses propres « métadonnées utilisateur » Supabase pour y écrire `RH_ADMIN`, puis ouvre l'écran d'import et appelle le service | refus : le rôle est lu dans la base des collaborateurs, pas dans ces métadonnées | Bloquante |
| CT-IMP-14 | dépôt GitHub et application en ligne | on cherche dans le dépôt la clé de service Supabase et le mot de passe de démonstration **dans le code** ; on cherche dans les fichiers téléchargés par le navigateur la clé de service ; on cherche une adresse publique de pré-chargement | rien trouvé (pour le mot de passe dans le README, voir QR-03) | Bloquante |
| CT-IMP-15 | 1091 connecté | il dépose un fichier de plus de 1 Mo ; un classeur `.xlsx` renommé `.csv` ; un PDF renommé `.csv` ; un fichier `.txt` | chaque fichier est refusé avec un message clair, **avant** tout traitement ; base inchangée | Majeure |
| CT-IMP-16 | copie du fichier conforme où le `prenom` de 1004 vaut `=HYPERLINK("http://exemple.invalid";"Cliquer")` et l'`intitule_poste` de 1005 vaut `+1+1` | 1091 importe, puis télécharge le rapport et l'ouvre dans Excel | selon la décision QR-05 : ligne rejetée (recommandé) ; dans tous les cas, **aucune formule ne s'exécute** à l'ouverture du rapport | Majeure |
| CT-IMP-17 | copie du fichier conforme où le `nom` de 1004 vaut `<img src=x onerror=alert(1)>` | 1091 importe et ouvre le rapport, la liste et la fiche | le texte s'affiche tel quel ; aucune fenêtre d'alerte ne s'ouvre | Majeure |
| CT-IMP-18 | fichier conforme renommé `<script>alert(1)</script>.csv` | 1091 l'importe puis ouvre l'historique | le nom s'affiche comme du texte (éventuellement raccourci) ; aucun script ne s'exécute | Majeure |
| CT-IMP-19 | copie du fichier conforme où le salaire de 1004 vaut `3 200,00 €` | 1091 importe | à l'écran, la valeur fautive est visible pour corriger ; dans l'historique et dans le rapport téléchargé, elle est **masquée** (si QR-02 option A est retenue) | Mineure |
| CT-IMP-20 | historique contenant au moins un import | 1091 cherche un moyen de supprimer ou modifier une ligne de l'historique (écran, service, écriture directe en base) | impossible | Majeure |
| CT-IMP-21 | base chargée ; copie du fichier conforme où le salaire de 1004 change | 1091 réimporte | une trace « modification de salaire » existe : 1004, ancienne valeur, nouvelle valeur, auteur 1091, date et heure, référence de l'import ; elle est lisible par un RH_ADMIN seulement | Majeure |
| CT-IMP-22 | copie du fichier conforme où 1004 passe en RH_ADMIN | 1091 réimporte, puis 1004 (déjà connecté) recharge sa page | trace « changement de profil d'accès » ; 1004 obtient les droits RH_ADMIN dès sa demande suivante ; le rapport signale le changement de profil (avertissement) | Majeure |
| CT-IMP-23 | 1091 connecté | il clique deux fois de suite sur « Lancer l'import », ou lance deux imports depuis deux onglets | un seul import s'exécute ; le second reçoit « Un import est déjà en cours » ; une seule ligne d'historique | Majeure |
| CT-IMP-24 | import d'une copie contenant des erreurs sur des salaires | le développeur montre à testeur-qa les journaux techniques de Vercel et de Supabase pour cet import | aucun salaire, aucune date de naissance, aucune ligne complète du CSV n'y figure | Majeure |
| CT-IMP-25 | import terminé | on vérifie l'espace de stockage de fichiers Supabase et la base | le fichier déposé n'est conservé nulle part (si QR-10 option A est retenue) ; seuls son nom, sa taille et son empreinte figurent dans l'historique | Majeure |
| CT-AUTH-01 | fichier conforme importé | 1006 (inactif) se connecte avec le bon mot de passe | « Votre compte est inactif. Contactez le service RH. » ; aucune page accessible | Bloquante |
| CT-AUTH-02 | même import | 1006 se connecte avec un **mauvais** mot de passe ; puis une adresse inexistante | « Identifiant ou mot de passe incorrect » dans les deux cas (même message) | Mineure |
| CT-AUTH-03 | 1093 (RH_ADMIN actif) connecté sur l'écran d'import ; 1091 réimporte une copie où la `date_fin_contrat` de 1093 est passée | 1093 clique sur une action | sa session est coupée ; il ne peut plus agir | Majeure |
| CT-AUTH-04 | 1093 connecté ; 1091 réimporte une copie où 1093 devient COLLABORATEUR | 1093 ouvre l'écran d'import | « Accès refusé », sans reconnexion nécessaire | Bloquante |
| CT-AUTH-05 | application en ligne | quelqu'un crée un compte par le service d'inscription Supabase (avec la clé publique) | refusé ; à défaut, le compte créé n'a accès à aucune donnée | Bloquante |
| CT-AUTH-06 | 1006 inactif | on demande une réinitialisation de mot de passe pour `c.meyer@entreprise.fr` | fonction absente (si QR-04 option A) ; en aucun cas le compte n'est réactivé | Majeure |
| CT-AUTH-07 | 1004 connecté | il tente de changer le mot de passe de 1005 | impossible | Bloquante |
| CT-AUTH-08 | fichier conforme importé | connexion avec `m.muller@entreprise.fr` | c'est le compte de **1025** qui s'ouvre ; 1038 n'a aucun compte | Majeure |

---

## 4. Liste et fiche collaborateur (CDC §5.2)

_À compléter quand rh-metier aura produit les règles de la liste et de la fiche._ Points déjà connus :
- Lecture d'une fiche : RH_ADMIN tous ; MANAGER sa ligne hiérarchique (D-006) + lui-même ; COLLABORATEUR lui-même. Contournement : identifiant modifié dans l'adresse (scénario 5.5 n° 5).
- Fiche d'un subordonné dont le manager est inactif : afficher le nom du manager d'origine avec « inactif » (RG-GTA-24), **sans lien** cliquable vers sa fiche pour un non-RH (proposition, QR-01).
- Champs sensibles à arbitrer pour le MANAGER : salaire, date de naissance (âge seul ?), voir `docs/rgpd/import-csv.md` §2.

## 5. Absences et congés (CDC §5.3)

_À compléter._ Points déjà connus : motif « Maladie » (question Q-06) ; interdiction de valider sa propre demande (QR-09, lié à Q-01) ; valideur effectif quand le manager est inactif (Q-03).

## 6. Tableau de bord manager (CDC §5.4)

_À compléter._ Inactifs exclus (proposition rh-metier Q-03).

## 7. Module B — Recrutement et onboarding (CDC §7)

_À compléter._ Notes d'entretien : RH_ADMIN et MANAGER responsable de l'offre uniquement (§7.3) ; durée de conservation des candidats non retenus : 2 ans après le dernier contact (CNIL).

## 8. Module C — Entretiens et performance (CDC §8)

_À compléter._ Évaluations, note globale, potentiel, 9-box : jamais accessibles à un COLLABORATEUR (§8.5) ; formulaire signé non modifiable (§8.3).

## 9. Exports PDF (CDC §11)

_À compléter._ Chaque export applique les mêmes droits que l'écran d'origine.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 17/11/2026 | Création : principes communs, périmètres, connexion et comptes, import CSV, cas de contournement. Statut « Proposée ». | agent rgpd-securite |
