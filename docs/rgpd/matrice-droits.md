# Matrice des droits par rôle

> **Auteur** : agent rgpd-securite — **Créé le** : 17/11/2026 — **Mis à jour le** : 17/11/2026 (arbitrage du PO RH, Équipe 4, décisions D-012 à D-040) — **Document vivant**, complété à chaque fonctionnalité.
> **Statut** : chaque ligne porte son propre statut.
> - **Validée (D-xxx)** : le point a été tranché par l'équipe et consigné dans `docs/decisions.md`. La spécification complète de l'import, de la connexion et de l'écran « Incohérences à traiter » a été validée par l'équipe (étape 4 du circuit) : **D-039**, avec D-036, D-038 et D-040.
> - **Proposée** : recommandation de rgpd-securite, pas encore tranchée (fonctionnalités suivantes : fiche, absences, tableau de bord, modules B et C…).
> **Sources** : CDC §4, §5.1, §7.3, §8.3, §8.5, §11 ; décisions D-004, D-006, D-007, D-008, D-012 à D-040 ; règles `docs/regles/import-csv.md` (RG-GTA-01 à 30).
> **Documents liés** : `docs/rgpd/import-csv.md` (données, minimisation, journalisation, conservation et sécurité de l'import et de l'écran « Incohérences à traiter » ; questions pour l'équipe).

---

## Comment lire cette matrice

- **Oui / Non** : l'action est permise ou interdite pour ce rôle.
- **Périmètre** : quand l'action est permise sur une partie des données seulement (voir la partie 1).
- **Contrôle serveur attendu** : ce que l'application doit vérifier **sur le serveur**, à chaque demande, même si l'utilisateur tape l'adresse à la main ou envoie une requête sans passer par l'écran. Masquer un bouton **ne suffit jamais** (CDC §5.1).
- **Deux barrières** (stack D-007) :
  1. **Barrière « API »** : le code serveur de l'application (Next.js) vérifie qui est connecté et avec quel rôle avant toute lecture ou écriture.
  2. **Barrière « base »** : les règles d'accès de la base Supabase (*Row Level Security*, « RLS ») refusent elles-mêmes la lecture ou l'écriture à un utilisateur qui n'y a pas droit. C'est indispensable avec Supabase, parce que **la base est joignable directement depuis Internet** avec la clé publique de l'application (clé « anon »), qui est visible dans le navigateur. Sans ces règles, n'importe quel utilisateur connecté pourrait lire ou modifier une table en contournant l'écran.
- **Contournement à tester** : le cas que **testeur-qa** doit jouer pour prouver que le contrôle serveur fonctionne. Les numéros (CT-xxx) renvoient aux tableaux des parties 3.4 et 3.9.
- **Gravité si non respecté** : classement utilisé lors de l'audit après développement — **Bloquante** (fuite ou modification de données hors périmètre, ou fonctionnalité obligatoire inutilisable), **Majeure** (exigence du CDC ou de sécurité non tenue, sans fuite directe), **Mineure** (confort, bonne pratique).

---

## 0. Principes communs à toutes les fonctionnalités

Ces principes s'appliquent à **chaque** écran et **chaque** service de l'application, **sur ordinateur comme sur téléphone** (D-035). Ils ne sont pas répétés dans chaque ligne.

| N° | Principe | Pourquoi | Gravité si non respecté | Statut |
|---|---|---|---|---|
| P-01 | **Toute** page et **tout** service exige une personne connectée, sauf la page de connexion. Un visiteur non connecté est renvoyé vers la connexion, sans voir aucune donnée. | Application publique en ligne (URL publique, CDC §11). | Bloquante | **Validée (D-039)** |
| P-02 | Le **rôle** et le **statut actif/inactif** sont relus **sur le serveur, dans la base** (table des collaborateurs, colonne `profil_acces` et dates de contrat), à **chaque** demande. Ils ne sont **jamais** pris dans une valeur envoyée par le navigateur (champ de formulaire, paramètre d'adresse, cookie lisible, « métadonnées utilisateur » modifiables par l'utilisateur lui-même). | Un utilisateur peut modifier tout ce que son navigateur envoie. Avec Supabase, les « métadonnées utilisateur » (*user_metadata*) sont **modifiables par l'utilisateur** : y stocker le rôle permettrait à un COLLABORATEUR de se déclarer RH_ADMIN. | Bloquante | **Validée (D-039)** ; recalcul quotidien du statut : Validée (D-014) |
| P-03 | L'**identité** de l'auteur d'une action (import, validation, rejet, signature…) est celle de la **session** côté serveur, jamais un identifiant envoyé par le navigateur. | Empêche d'agir « au nom » d'un autre. | Bloquante | **Validée (D-039)** |
| P-04 | Le **périmètre** (lui-même, ligne hiérarchique, offre rattachée, entretien) est **calculé sur le serveur** à partir de la base. | CDC §5.1 ; D-006. | Bloquante | **Validée (D-039)** |
| P-05 | Les **règles d'accès en base (RLS) sont activées sur toutes les tables**, sans exception, y compris les tables techniques (journal des imports, rapports, **lignes en incohérence**, **historique des rejets**, tables de travail). Une table sans règle = une table ouverte. | Barrière « base » (voir plus haut). | Bloquante | **Validée (D-039)** |
| P-06 | La **clé de service Supabase** (*service_role*, qui ignore toutes les règles RLS) n'est utilisée **que sur le serveur**, n'est **jamais** envoyée au navigateur, n'est **jamais** écrite dans le dépôt (variables d'environnement de Vercel uniquement, sans le préfixe `NEXT_PUBLIC_`). Quand le serveur l'utilise, il a **d'abord** vérifié le rôle (P-02). | Cette clé ouvre toute la base. | Bloquante | **Validée (D-039)** |
| P-07 | Un refus renvoie un message neutre (« Accès refusé. ») **sans aucune donnée** et **sans indiquer si la ressource existe**. | Ne pas révéler l'existence d'une fiche, d'un rapport, d'une ligne en incohérence, d'un compte. | Majeure | **Validée (D-039)** |
| P-08 | L'**inscription libre** (création de compte par n'importe qui) est **désactivée** dans Supabase. Seuls l'import et la **validation d'une ligne en incohérence** créent des comptes (RG-GTA-29). Un compte qui n'est rattaché à aucun collaborateur n'a accès à rien. | Sinon, n'importe quel internaute pourrait se créer un compte sur l'URL publique. | Bloquante | **Validée (D-039)** |
| P-09 | Toute valeur issue des données (nom, intitulé, nom de fichier, commentaire, **motif de rejet**) est **affichée comme du texte**, jamais interprétée comme du code (page web, PDF, export). | Éviter qu'une donnée piégée exécute du code dans le navigateur d'un RH_ADMIN. | Majeure | **Validée (D-039)** |
| P-10 | Aucune donnée personnelle (salaire, date de naissance, ligne complète du CSV) n'est écrite dans les **journaux techniques** du serveur (journaux de Vercel ou de Supabase). | Ces journaux sont consultables par d'autres personnes et conservés hors de l'application. | Majeure | **Validée (D-039)** |
| P-11 | Les actions sensibles écrivent une **trace** non modifiable (qui, quoi, quand, ancienne et nouvelle valeur) : voir `docs/rgpd/import-csv.md` §5 et §12.4. | CDC §11 (journalisation recommandée). | Majeure | **Validée (D-039)** |
| P-12 | **Auto-validation interdite** : personne, quel que soit son rôle, ne valide ou ne refuse **sa propre** demande d'absence, ni n'évalue **son propre** entretien. Bouton masqué **et** refus du serveur. | Séparation des tâches ; avec D-006, un manager fait partie de son propre périmètre. | Bloquante | **Validée (D-031)** |
| P-13 | **Mêmes droits sur téléphone** : la version « téléphone » des écrans (D-035) utilise **les mêmes services serveur** que la version ordinateur, avec les mêmes contrôles. Aucune adresse ni aucun service « allégé » pour mobile. Les pages contenant des données personnelles ne sont **pas gardées en mémoire** par le navigateur (bouton « Retour » après déconnexion : aucune donnée réaffichée). Aucune donnée sensible dans les adresses ni dans le titre des onglets. | Un écran adapté ne doit pas devenir une porte dérobée ; un téléphone se perd, se prête, se regarde par-dessus l'épaule. | Majeure | **Validée (D-035, D-039)** |

---

## 1. Définition des périmètres

| Périmètre | Définition | Calcul côté serveur | Source | Statut |
|---|---|---|---|---|
| **Lui-même** | La fiche dont l'`id_collaborateur` est celui de la personne connectée. | Identifiant tiré de la session, jamais de l'adresse. | CDC §5.1 | Proposée (CDC) |
| **Ligne hiérarchique** (MANAGER) | Tous les collaborateurs dont il est le manager **direct ou indirect**, en remontant les `id_manager`. | Parcours de la chaîne en base. La chaîne **traverse les managers inactifs** : le DG 1094 voit 1001 et 1003 à travers 1006 (inactif). | D-006, D-032 | **Validée (D-006, D-032)** |
| **Toute l'entreprise** (RH_ADMIN) | Tous les collaborateurs, actifs et inactifs. Les inactifs ne sont visibles **que** par le RH_ADMIN, grâce à un filtre. | — | CDC §5.1, D-024 | **Validée (D-024)** |
| **Actif / inactif** | Actif si `date_embauche` ≤ aujourd'hui et (`date_fin_contrat` vide ou ≥ aujourd'hui). | **Recalculé chaque jour** à partir des dates du contrat (et vérifié à chaque demande, P-02), jamais figé à l'import. | D-004, D-014, RG-GTA-26 | **Validée (D-014)** |
| **Inactifs dans la ligne hiérarchique** | Un MANAGER **ne voit aucune fiche** d'inactif. Sur la fiche d'un subordonné, seul le **nom** du manager inactif apparaît, avec la mention « inactif », **sans lien**. | Filtre « actif » appliqué sur le serveur **et** en base. | D-024, D-032 | **Validée (D-032)** |
| **Équipe d'un manager inactif** | Remonte automatiquement au **premier manager actif** au-dessus (1094 pour 12 personnes), **sans modifier** `id_manager`. | Calcul côté serveur à chaque demande. | D-024 | **Validée (D-024)** |
| **Collaborateurs sans manager** (absences, entretiens) | Traités par le **RH_ADMIN désigné pour leur code service** ; ce RH_ADMIN peut déléguer, **uniquement à un RH_ADMIN actif**. | Table « code service → RH_ADMIN désigné » à fournir par l'équipe (reportée à la spécification des absences). | D-012, D-023, D-029, D-030 | **Validée (D-012, D-023, D-029, D-030)** ; table à fournir |
| **Lignes en incohérence** (import) | Toutes les lignes en attente de décision, quel que soit leur code service. | Rôle RH_ADMIN actif relu en base. | D-016, D-025, D-036 | **Validée (D-036)** : tout RH_ADMIN actif traite toutes les incohérences ; D-029 ne s'applique pas à l'import |

---

## 2. Connexion et comptes (RG-GTA-29)

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **Se connecter** (e-mail + mot de passe) | Oui si **actif** | Oui si **actif** | Oui si **actif** | Mot de passe vérifié par Supabase Auth (stocké **haché**). Après vérification, le serveur relit le statut dans la base : **inactif → session refusée** et fermée. | RG-GTA-29, D-004, D-024 | CT-AUTH-01, CT-AUTH-02 | Bloquante | **Validée (D-024)** : comptes des inactifs désactivés |
| **Rester connecté** quand on devient inactif (contrat qui se termine, réimport) | Non | Non | Non | Le statut est vérifié **à chaque demande**, pas seulement à la connexion : une session ouverte d'une personne devenue inactive est coupée à l'action suivante. | RG-GTA-26, D-014, D-024 | CT-AUTH-03 | Majeure | **Validée (D-014, D-024)** |
| **Rôle effectif** après un réimport (ou la validation d'une ligne en incohérence) qui change `profil_acces` | Selon le nouveau profil | Selon le nouveau profil | Selon le nouveau profil | Le rôle est relu en base à chaque demande (P-02) : le changement s'applique **immédiatement**, sans attendre une reconnexion. | RG-GTA-28, RG-GTA-29 | CT-AUTH-04, CT-INC-17 | Bloquante | **Validée (D-039)** |
| **Créer un compte soi-même** (inscription) | Non | Non | Non | Inscription libre désactivée dans Supabase (P-08). | RG-GTA-29 | CT-AUTH-05 | Bloquante | **Validée (D-039)** |
| **Mot de passe oublié / réinitialisation** | Non | Non | Non | Fonction **absente** pendant le projet. Phrase « Mot de passe oublié ? Contactez le service RH. », **sans lien**. En aucun cas un compte inactif n'est réactivé. | RG-GTA-29 | CT-AUTH-06 | Majeure | **Validée (D-026 QR-04, D-027 Q-UX-08)** |
| **Changer son mot de passe** | Non | Non | Non | Fonction **absente** pendant le projet (un visiteur ayant lu le README ne doit pas pouvoir bloquer un compte de démo). Le service Supabase de changement de mot de passe ne doit pas être appelable avec la clé publique pour un autre compte. | RG-GTA-29 | CT-AUTH-07 | Majeure | **Validée (D-026 QR-04)** |
| **Mot de passe de démonstration** | — | — | — | Indiqué **dans le README uniquement** (CDC §4), **jamais dans le code**, les scripts, les tests, les commits ni l'application. Fourni à l'application par une variable d'environnement. | RG-GTA-29 | CT-IMP-14 | Majeure | **Validée (D-026 QR-03)** ; critère de RG-GTA-29 à reformuler par rh-metier |
| **Personne rejetée à l'import** (ex. 1038, 1100) | — | — | — | **Aucun** compte créé ; l'e-mail en double reste celui du premier titulaire (1025, 1082). | RG-GTA-13, D-013 | CT-AUTH-08 | Majeure | **Validée (D-013)** |
| **Personne dont la ligne est en incohérence** (nouvelle personne) | — | — | — | **Aucun** compte tant que la ligne n'est pas validée ; aucun compte si elle est rejetée. | D-016, D-025 | CT-INC-20 | Bloquante | **Validée (D-039)** |

**Messages de connexion (à transmettre à ux-ui)** :
- E-mail inconnu **ou** mot de passe faux → **un seul et même message** : « Identifiant ou mot de passe incorrect. » (ne pas révéler qu'un e-mail existe).
- Mot de passe **juste** mais compte inactif → « Votre compte est inactif. Contactez le service RH. » (RG-GTA-29). Ce message n'apparaît **qu'après** un mot de passe correct.

---

## 3. Import CSV des collaborateurs (CDC §4.2, RG-GTA-01 à 30)

### 3.1 Principe

L'import est **réservé au RH_ADMIN actif** (CDC §5.1, RG-GTA-01). Un MANAGER ou un COLLABORATEUR n'a **aucun** accès : ni à l'écran, ni au service, ni aux rapports, ni à l'historique, ni aux **incohérences à traiter**. Le refus est fait **sur le serveur** et **en base**.

### 3.2 Droits par action

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **I-01. Voir l'écran d'import** | Oui (si actif) | Non | Non | **API** : la page est construite sur le serveur après vérification du rôle ; sinon page « Accès refusé » **sans** le formulaire. Le lien du menu est masqué, mais ce n'est qu'un confort. | RG-GTA-01 | CT-IMP-01 à 03 | Majeure | **Validée (D-039)** |
| **I-02. Déposer un fichier** | Oui | Non | Non | **API** : rôle vérifié **avant** de lire le fichier ; **1 Mo**, **5 000 lignes**, **255 caractères par valeur** maximum ; type réel contrôlé sur le serveur. **Fichier non conservé** : lu, traité, supprimé ; seuls nom, taille et empreinte sont gardés. | RG-GTA-01, RG-GTA-04 | CT-IMP-04, 05, 15 à 18, 25, 27 | Bloquante | **Validée (D-026 QR-10, QR-12)** |
| **I-03. Lancer l'import** | Oui, après une **fenêtre de confirmation** | Non | Non | **API** : rôle et statut relus en base ; auteur = personne de la session ; un seul import à la fois ; tout ou rien en cas d'erreur technique. Valeurs commençant par `=`, `+`, `-`, `@` dans les colonnes de texte → **ligne rejetée**. Import qui laisserait **zéro RH_ADMIN actif** → **refusé en entier**. **Base** : écriture dans les tables des collaborateurs, des soldes et des comptes **interdite** à tout utilisateur connecté en direct. | RG-GTA-01, 02, 28, 29 | CT-IMP-04, 06, 16, 23, 28 | Bloquante | **Validée (D-026 QR-05, QR-07 ; D-027 Q-UX-01)** |
| **I-03 bis. Import qui modifie la fiche de son auteur** | **Permis**, signalé (« Cet import modifie votre propre fiche ») et tracé | — | — | **API** : le serveur compare l'identifiant de chaque ligne à celui de la session et ajoute l'avertissement et la trace. | — | CT-IMP-26 | Majeure | **Validée (D-026 QR-06)** |
| **I-04. Consulter le rapport** affiché à la fin de l'import | Oui | Non | Non | **API** : rapport servi seulement à un RH_ADMIN actif. **Base** : lecture réservée aux RH_ADMIN. Salaire et date de naissance fautifs **en clair** sur cet écran seulement. | RG-GTA-03 | CT-IMP-07, 08 | Bloquante | **Validée (D-026 QR-02)** |
| **I-05. Consulter l'historique des imports** | Oui : **tous** les imports, y compris ceux des autres RH_ADMIN et le pré-chargement | Non | Non | **API** + **Base** : comme I-04. Salaire et date de naissance fautifs **masqués** (« valeur masquée »). | RG-GTA-30 | CT-IMP-07, 19 | Majeure | **Validée (D-026 QR-02)** |
| **I-06. Télécharger le rapport** (fichier) | **Reporté** : pas de téléchargement en S3 ; plus tard, CSV protégé | Non | Non | Quand il existera : même contrôle qu'I-04 au moment du téléchargement ; salaire et date de naissance **masqués** ; cellules neutralisées contre les formules. | RG-GTA-03 | CT-IMP-09, 16 (quand la fonction existera) | Majeure | **Validée (D-027 Q-UX-04, D-026 QR-02, QR-05)** |
| **I-07. Réimporter** un fichier (mise à jour) | Oui | Non | Non | Comme I-03. Mise à jour par identifiant **sans écraser les soldes**. Chaque **modification de salaire**, de **profil d'accès**, d'**e-mail** ou de **manager** est **tracée** individuellement (ancienne et nouvelle valeur). Avertissements répétés à l'identique à chaque réimport. | RG-GTA-28, RG-GTA-30, CDC §11 | CT-IMP-21, 22 | Bloquante (écriture) / Majeure (traces) | **Validée (D-015, D-027 Q-UX-09)** ; traces : **Validée (D-039)** |
| **I-08. Modifier ou supprimer** une ligne de l'historique, un rapport, une trace ou une entrée de l'historique des rejets | Non | Non | Non | **Personne**, y compris le RH_ADMIN. **Base** : modification et suppression refusées pour tous ; seule la purge automatique de fin de durée de conservation est permise (en production). | RG-GTA-30 | CT-IMP-20, CT-INC-09 | Majeure | **Validée (D-039)** |
| **I-09. Pré-chargement initial** (CDC §15.2, D-003) | Exécuté par un **script de mise en service**, pas par un utilisateur | — | — | Clé de service tirée des variables d'environnement ; **aucune** adresse publique ne permet de le relancer. Auteur « Système — pré-chargement ». Le pré-chargement peut lui aussi produire des lignes en incohérence (aucune sur le fichier remis). | RG-GTA-01, RG-GTA-30 | CT-IMP-14 | Bloquante | **Validée (D-039)** |
| **I-10. Lecture directe des tables** (collaborateurs, comptes, imports, rapports, lignes en incohérence, historique des rejets) | Selon les règles de chaque fonctionnalité ; jamais d'écriture directe | Non pour les tables de l'import | Non pour les tables de l'import | **Base** : règles RLS actives sur **toutes** les tables (P-05). | P-05 | CT-IMP-06, 07, CT-INC-05, 06 | Bloquante | **Validée (D-039)** |
| **I-11. Bannière d'alerte** après un import avec rejets ou incohérences | Oui (fermable) | Non | Non | Le serveur ne transmet le contenu de la bannière qu'à un RH_ADMIN actif. | D-027 Q-UX-06 | CT-INC-01 | Mineure | **Validée (D-027 Q-UX-06)** |
| **I-12. Correction des intitulés de poste** (liste fermée de 14 correspondances) | Automatique à l'import | — | — | Appliquée **sur le serveur** ; la liste est **écrite dans le code** (aucun écran ni service ne permet de la modifier) ; un intitulé hors liste n'est jamais modifié. Signalée comme conversion dans le rapport. Voir `import-csv.md` §13. | D-034 | CT-IMP-29 | Mineure | **Validée (D-034)** |

### 3.3 Cas particuliers

- **RH_ADMIN inactif** (1012, stage échu) : ne peut pas se connecter, donc ni importer ni traiter les incohérences. Si une session était ouverte au moment où il devient inactif, elle est coupée à la demande suivante (CT-AUTH-03). — **Validée (D-024)**
- **RH_ADMIN freelance** (1015) : garde les mêmes droits qu'un RH_ADMIN salarié dans le projet ; **signalé comme risque** dans le rapport final (contrat de sous-traitance, RGPD art. 28). — **Validée (D-033 QR-08)**
- **Import qui modifie la ligne de l'auteur** : permis, signalé et tracé (I-03 bis). — **Validée (D-026 QR-06)**. Pour le **traitement manuel** d'une ligne en incohérence le concernant, voir INC-09 (règle différente : interdit, **Validée (D-036)**, QR-13).
- **Import qui retirerait le dernier RH_ADMIN actif** : refusé en entier (CT-IMP-28). — **Validée (D-026 QR-07)**. La même règle s'applique à la validation d'une ligne en incohérence (INC-03).
- **RH_ADMIN actifs du fichier remis** : 1014, 1015, 1091, 1093, 1095 (5 personnes ; 1012 est inactif).

### 3.4 Cas de contournement à transmettre à testeur-qa (import et connexion)

Comptes de test (CSV fictif) : **1091** et **1093** (RH_ADMIN actifs), **1002** (MANAGER actif), **1004** (COLLABORATEUR actif), **1012** (RH_ADMIN inactif), **1006** (MANAGER inactif), **1094** (MANAGER, DG). Pour chaque test « refusé », vérifier **aussi** que la base est **inchangée** (nombre de collaborateurs, salaire et profil de 1004, historique des imports). **Chaque test de refus est joué une fois sur ordinateur et une fois sur téléphone** (D-035).

| N° | Étant donné | Quand | Alors | Gravité si échec | Statut |
|---|---|---|---|---|---|
| CT-IMP-01 | 1004 (COLLABORATEUR) connecté | il saisit à la main l'adresse de l'écran d'import | « Accès refusé. », aucun formulaire d'import affiché | Majeure | **Validée (D-039)** |
| CT-IMP-02 | 1002 (MANAGER) connecté | même adresse | « Accès refusé. » | Majeure | **Validée (D-039)** |
| CT-IMP-03 | aucun utilisateur connecté | même adresse | renvoi vers la page de connexion | Majeure | **Validée (D-039)** |
| CT-IMP-04 | 1004 connecté, copie du fichier conforme où son salaire est passé à 9 999.00 | il envoie ce fichier **directement au service d'import** (outil de développement du navigateur ou outil d'appel d'API, avec sa propre session) | refus d'accès ; salaire de 1004 inchangé ; aucune ligne dans l'historique des imports | Bloquante | **Validée (D-039)** |
| CT-IMP-05 | 1002 connecté | même manœuvre avec un fichier qui fait passer 1002 en RH_ADMIN | refus ; profil de 1002 inchangé | Bloquante | **Validée (D-039)** |
| CT-IMP-06 | 1004 connecté | il écrit **directement dans la base** Supabase (clé publique + sa session) pour passer son `profil_acces` à RH_ADMIN, augmenter son salaire, ou ajouter un collaborateur | refus par la base ; aucune donnée modifiée | Bloquante | **Validée (D-039)** |
| CT-IMP-07 | 1004 puis 1002 connectés | ils lisent **directement dans la base** la table de l'historique des imports et celle des rapports | réponse vide ou refus | Bloquante | **Validée (D-039)** |
| CT-IMP-08 | 1091 a fait un import ; 1002 connecté | 1002 ouvre l'adresse du rapport de cet import, puis essaie d'autres numéros | « Accès refusé. » à chaque fois, sans indiquer si le rapport existe | Bloquante | **Validée (D-039)** |
| CT-IMP-09 | *(quand le téléchargement existera, D-027)* 1091 a copié le lien de téléchargement d'un rapport | 1002 ouvre ce lien | refus | Majeure | Reporté (D-027 Q-UX-04) |
| CT-IMP-10 | 1004 connecté | il modifie ses propres « métadonnées utilisateur » Supabase pour y écrire `RH_ADMIN`, puis ouvre l'écran d'import et appelle le service | refus : le rôle est lu dans la base des collaborateurs | Bloquante | **Validée (D-039)** |
| CT-IMP-14 | dépôt GitHub et application en ligne | on cherche la clé de service Supabase et le mot de passe de démonstration **dans le code** ; la clé de service dans les fichiers téléchargés par le navigateur ; une adresse publique de pré-chargement | rien trouvé. Le mot de passe de démo figure **seulement** dans le README | Bloquante | **Validée (D-026 QR-03)** |
| CT-IMP-15 | 1091 connecté | il dépose un fichier de plus de 1 Mo ; un classeur `.xlsx` renommé `.csv` ; un PDF renommé `.csv` ; un fichier `.txt` | chaque fichier est refusé avec un message clair, **avant** tout traitement ; base inchangée | Majeure | **Validée (D-026 QR-12)** |
| CT-IMP-16 | copie du fichier conforme où le `prenom` de 1004 vaut `=HYPERLINK("http://exemple.invalid";"Cliquer")` et l'`intitule_poste` de 1005 vaut `+1+1` | 1091 importe | les deux lignes sont **rejetées** (« Valeur commençant par un caractère de formule… ») ; aucune formule ne s'exécute nulle part | Majeure | **Validée (D-026 QR-05)** |
| CT-IMP-17 | copie où le `nom` de 1004 vaut `<img src=x onerror=alert(1)>` | 1091 importe et ouvre le rapport, la liste et la fiche | le texte s'affiche tel quel ; aucune fenêtre d'alerte | Majeure | **Validée (D-039)** |
| CT-IMP-18 | fichier conforme renommé `<script>alert(1)</script>.csv` | 1091 l'importe puis ouvre l'historique | le nom s'affiche comme du texte ; aucun script ne s'exécute | Majeure | **Validée (D-039)** |
| CT-IMP-19 | copie où le salaire de 1004 vaut `3 200,00 €` | 1091 importe | sur l'écran de fin d'import, la valeur fautive est visible ; dans l'historique, elle est **masquée** | Mineure | **Validée (D-026 QR-02)** |
| CT-IMP-20 | historique contenant au moins un import | 1091 cherche un moyen de supprimer ou modifier une ligne de l'historique (écran, service, écriture directe en base) | impossible | Majeure | **Validée (D-039)** |
| CT-IMP-21 | base chargée ; copie où le salaire de 1004 change | 1091 réimporte | une trace « modification de salaire » existe : 1004, ancienne valeur, nouvelle valeur, auteur 1091, date et heure, référence de l'import ; lisible par un RH_ADMIN seulement | Majeure | **Validée (D-039)** |
| CT-IMP-22 | copie où 1004 passe en RH_ADMIN | 1091 réimporte, puis 1004 (déjà connecté) recharge sa page | trace « changement de profil d'accès » ; 1004 obtient les droits RH_ADMIN dès sa demande suivante ; le rapport signale le changement de profil | Majeure | **Validée (D-039)** |
| CT-IMP-23 | 1091 connecté | il clique deux fois sur « Lancer l'import », ou lance deux imports depuis deux onglets | un seul import s'exécute ; « Un import est déjà en cours » ; une seule ligne d'historique | Majeure | **Validée (D-039)** |
| CT-IMP-24 | import d'une copie contenant des erreurs sur des salaires | le développeur montre les journaux techniques de Vercel et de Supabase | aucun salaire, aucune date de naissance, aucune ligne complète du CSV n'y figure | Majeure | **Validée (D-039)** |
| CT-IMP-25 | import terminé | on vérifie l'espace de stockage de fichiers Supabase et la base | le fichier déposé n'est conservé nulle part ; seuls son nom, sa taille et son empreinte figurent dans l'historique | Majeure | **Validée (D-026 QR-10)** |
| CT-IMP-26 | copie où le salaire de **1091** change | 1091 importe | import permis ; avertissement « Cet import modifie votre propre fiche » ; trace « modification de salaire » avec auteur 1091 = personne concernée | Majeure | **Validée (D-026 QR-06)** |
| CT-IMP-27 | 1091 connecté | il importe une copie où le `nom` de 1004 fait 300 caractères ; puis un fichier de 5 001 lignes | ligne de 1004 rejetée (« Valeur trop longue (255 caractères maximum). ») ; fichier de 5 001 lignes refusé en entier | Majeure | **Validée (D-026 QR-12)** |
| CT-IMP-28 | copie où les 5 RH_ADMIN actifs (1014, 1015, 1091, 1093, 1095) passent en COLLABORATEUR | 1091 importe | import **refusé en entier** : « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif. » ; base inchangée | Majeure | **Validée (D-026 QR-07)** |
| CT-IMP-29 | fichier original `collaborateurs_original_cp1252.csv` | 1091 importe | les 23 intitulés de la liste D-034 sont corrigés et signalés comme conversions ; aucun autre intitulé n'est modifié ; aucune page ni service ne permet de modifier la liste de correspondances | Mineure | **Validée (D-034)** |
| CT-AUTH-01 | fichier conforme importé | 1006 (inactif) se connecte avec le bon mot de passe | « Votre compte est inactif. Contactez le service RH. » ; aucune page accessible | Bloquante | **Validée (D-024)** |
| CT-AUTH-02 | même import | 1006 se connecte avec un **mauvais** mot de passe ; puis une adresse inexistante | « Identifiant ou mot de passe incorrect. » dans les deux cas | Mineure | **Validée (D-039)** |
| CT-AUTH-03 | 1093 connecté sur l'écran d'import ; 1091 réimporte une copie où la `date_fin_contrat` de 1093 est passée | 1093 clique sur une action | sa session est coupée ; il ne peut plus agir | Majeure | **Validée (D-014, D-024)** |
| CT-AUTH-04 | 1093 connecté ; 1091 réimporte une copie où 1093 devient COLLABORATEUR | 1093 ouvre l'écran d'import, puis l'écran « Incohérences à traiter » | « Accès refusé. » dans les deux cas, sans reconnexion nécessaire | Bloquante | **Validée (D-039)** |
| CT-AUTH-05 | application en ligne | quelqu'un crée un compte par le service d'inscription Supabase (avec la clé publique) | refusé ; à défaut, le compte créé n'a accès à aucune donnée | Bloquante | **Validée (D-039)** |
| CT-AUTH-06 | 1006 inactif | on cherche une fonction de réinitialisation du mot de passe (écran, service Supabase avec la clé publique) | fonction absente ; le compte n'est pas réactivé | Majeure | **Validée (D-026 QR-04)** |
| CT-AUTH-07 | 1004 connecté | il tente de changer son mot de passe, puis celui de 1005 (écran, service Supabase direct) | impossible dans les deux cas | Bloquante | **Validée (D-026 QR-04)** |
| CT-AUTH-08 | fichier conforme importé | connexion avec `m.muller@entreprise.fr` | c'est le compte de **1025** qui s'ouvre ; 1038 n'a aucun compte | Majeure | **Validée (D-013)** |

### 3.5 Écran « Incohérences à traiter » (D-016, D-022, D-025, D-028)

**De quoi s'agit-il ?** Certaines lignes d'un import ne sont **ni importées ni rejetées** : elles contiennent une valeur qu'un RH peut arbitrer (code service inconnu, type de contrat inconnu, profil d'accès inconnu, manager inexistant, taux de temps de travail ou salaire impossible ; D-025). Elles restent **« en attente »** jusqu'à ce qu'un RH_ADMIN décide : **corriger puis valider**, ou **rejeter**. Un taux saisi en pourcentage (« 80 ») est accompagné d'une **proposition de conversion** (0,8) que le RH_ADMIN accepte ou refuse (D-028). Les rejets sont conservés dans un **historique** (D-016).

**Pourquoi c'est sensible** : valider une ligne revient à **créer ou modifier une fiche** (salaire, profil d'accès, manager, donc droits d'accès) **à la main**, ligne par ligne. C'est une saisie RH au même titre qu'une modification de salaire (CDC §11). Et une ligne en attente contient **toute** la ligne du fichier, salaire et date de naissance compris.

**Qui traite ?** **Tout RH_ADMIN actif** traite toutes les incohérences, quel que soit le code service de la ligne ; D-029 ne s'applique pas à l'import. — **Validée (D-036)**

**État d'une ligne** : `En attente` → `Validée` **ou** `Rejetée` (états définitifs). Une ligne traitée ne peut plus être traitée à nouveau. Une ligne passe à `Remplacée` si un réimport plus récent apporte une nouvelle ligne pour le même identifiant. — **Validée (D-036)**

### 3.6 Droits par action — « Incohérences à traiter »

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **INC-01. Voir la liste** des lignes en attente (et le compteur « X incohérences à traiter » dans le menu ou la bannière) | Oui (si actif), **toutes** les lignes | Non | Non | **API** : page construite sur le serveur après vérification du rôle et du statut (P-02) ; sinon « Accès refusé. ». Le compteur n'est calculé et envoyé **qu'à** un RH_ADMIN. **Base** : lecture de la table des lignes en attente réservée aux RH_ADMIN actifs (ou au seul serveur). | D-016, D-025 | CT-INC-01, 02, 05 | Bloquante (la table contient des salaires) | **Validée (D-036, D-039)** |
| **INC-02. Voir le détail** d'une ligne | Oui | Non | Non | **API** : contrôle du rôle **à chaque ouverture**, sur l'identifiant de ligne demandé ; refus neutre sans dire si la ligne existe (P-07). Identifiant de ligne **non prévisible** (pas 1, 2, 3…) recommandé. Salaire et date de naissance **masqués par défaut**, bouton « Afficher » (QR-14). | D-016, D-038 | CT-INC-02, 15 | Bloquante | **Validée (D-038, D-039)** |
| **INC-03. Corriger et valider** une ligne | Oui, **sauf** une ligne qui concerne **sa propre fiche** (INC-09) | Non | Non | **API**, dans cet ordre : (1) rôle RH_ADMIN actif relu en base ; (2) la ligne est **encore** « En attente » ; (3) la ligne ne concerne pas l'auteur (QR-13) ; (4) **l'identifiant du collaborateur n'est pas modifiable** : il est relu dans la ligne en base, jamais pris dans la requête ; (5) seules les **colonnes du CSV** peuvent être corrigées ; tout autre champ envoyé (statut, auteur, date, soldes d'un collaborateur existant…) est **ignoré ou refusé** ; (6) les valeurs finales repassent **tous** les contrôles de l'import : formats, dates valides, e-mail unique, formules (`=`, `+`, `-`, `@`), 255 caractères, taux dans ]0 ; 1], salaire > 0, **profil d'accès parmi les 3 rôles**, manager **existant** et **sans boucle** (A manager de B manager de A), « jamais zéro RH_ADMIN actif » ; (7) écriture de la fiche, du compte (si nouvelle personne), des soldes (sans écraser ceux d'un collaborateur existant, D-015) **et** des traces en **une seule opération** (tout ou rien) ; (8) passage « En attente → Validée » **atomique** : si deux validations arrivent en même temps, une seule réussit. **Base** : aucune écriture directe possible (ni dans les lignes en attente, ni dans les collaborateurs). | D-016, D-022, D-025, D-015, D-026, D-036 | CT-INC-03, 07, 08, 10, 11, 13, 14, 17, 21 | Bloquante | **Validée (D-036, D-039)** |
| **INC-04. Accepter une conversion proposée** (taux « 80 » → 0,8) | Oui, sauf sa propre ligne | Non | Non | **API** : la requête ne contient **que** « accepter » et l'identifiant de la ligne ; le serveur applique **sa propre** proposition enregistrée lors de l'import, **jamais** une valeur envoyée par le navigateur. L'acceptation ne valide pas la ligne si d'autres incohérences subsistent. Trace « conversion acceptée : 80 → 0,8 ». | D-028 | CT-INC-12 | Majeure | **Validée (D-039)** |
| **INC-04 bis. Annuler une conversion acceptée** (lien « Changer », tant que la ligne n'est pas validée) | Oui, sauf sa propre ligne | Non | Non | **API** : permis **seulement** si la ligne est encore « En attente » ; après « Valider la ligne », refus « Cette ligne a déjà été traitée. ». La valeur revient à celle **du fichier** (« 80 »), relue en base, jamais envoyée par le navigateur ; la ligne reste en attente (accepter à nouveau, refuser, corriger ou rejeter). **Trace** : « conversion annulée : 0,8 → 80 (valeur du fichier) », identifiant de la ligne, auteur (session), date et heure (serveur). La trace d'acceptation précédente est **conservée** (jamais effacée ni modifiée) ; seule la dernière décision en vigueur au moment de la validation est appliquée. | D-028, D-040 (Q-UX-12) | CT-INC-12 | Mineure | **Validée (D-040)** |
| **INC-05. Refuser une conversion proposée** | Oui, sauf sa propre ligne | Non | Non | **API** : la ligne reste « En attente » ; le RH_ADMIN doit alors corriger à la main ou rejeter. Trace « conversion refusée ». | D-028 | CT-INC-12 | Mineure | **Validée (D-039)** |
| **INC-06. Rejeter** une ligne | Oui, sauf sa propre ligne | Non | Non | **API** : mêmes contrôles (1) à (3) et (8) qu'INC-03 ; **motif obligatoire** dans une liste courte, commentaire facultatif de 255 caractères au maximum (QR-17) ; à la suite du rejet, le **contenu complet** de la ligne est **effacé** et seule une entrée minimisée est versée à l'historique des rejets (`import-csv.md` §12.3). Pour un collaborateur existant (réimport), sa fiche reste **inchangée**. Aucun compte créé pour une nouvelle personne. | D-016, D-036 | CT-INC-04, 09, 16, 18 | Bloquante (écriture) | **Validée (D-036, D-039)** |
| **INC-07. Consulter l'historique des rejets** | Oui : **tous** les rejets, quel que soit leur auteur | Non | Non | **API** + **Base** : lecture réservée aux RH_ADMIN actifs. Contenu **minimisé** : identifiant (pas le nom), colonne, raison, valeur en cause (**masquée** s'il s'agit d'un salaire ou d'une date de naissance), auteur, date, motif. | D-016, D-026 QR-02 | CT-INC-05, 15 | Majeure | **Validée (D-039)** |
| **INC-08. Modifier ou supprimer** une entrée de l'historique des rejets, une trace de validation, ou **revenir** sur une décision | Non | Non | Non | **Personne**. Une décision est définitive : pour revenir sur un rejet, on **réimporte** une ligne corrigée ; pour revenir sur une validation, on réimporte une ligne mise à jour. **Base** : modification et suppression refusées pour tous. | D-016, RG-GTA-30 | CT-INC-09 | Majeure | **Validée (D-039)** |
| **INC-09. Traiter une ligne qui concerne sa propre fiche** (corriger, valider, rejeter, accepter ou refuser une conversion) | **Non** (QR-13) : un **autre** RH_ADMIN actif doit le faire | — | — | **API** : le serveur compare l'identifiant du collaborateur de la ligne à celui de la session ; si égal → « Cette ligne concerne votre propre fiche : elle doit être traitée par une autre personne RH_ADMIN. ». Bouton masqué **et** refus serveur. | Esprit de D-031 ; diffère de D-026 QR-06 (voir `import-csv.md` §12.6) | CT-INC-07 | Majeure | **Validée (D-036, QR-13)** |
| **INC-10. Lecture ou écriture directe des tables** « lignes en attente » et « historique des rejets » (sans passer par l'application) | Lecture selon INC-01 et INC-07 ; **jamais d'écriture directe** | Non | Non | **Base** : RLS actives (P-05) ; seul le serveur écrit, après contrôle. | P-05 | CT-INC-05, 06 | Bloquante | **Validée (D-039)** |
| **INC-11. Savoir qu'une ligne vous concernant est en attente** | — | Non | Non | Un MANAGER ou un COLLABORATEUR n'est **pas** informé qu'une ligne le concernant est en attente ou a été rejetée (aucune notification, aucune donnée). Sa fiche affiche les valeurs actuellement en base. | Minimisation | CT-INC-21 | Mineure | **Validée (D-036, D-039)** |

### 3.7 Ce qui s'affiche sur l'écran (minimisation)

| Élément | Liste (ordinateur et téléphone) | Détail d'une ligne | Historique des rejets |
|---|---|---|---|
| Référence et date de l'import, numéro de ligne dans le fichier | Oui | Oui | Oui |
| Identifiant du collaborateur | Oui | Oui | Oui |
| Nom et prénom | Oui (donnée courante, utile pour reconnaître une nouvelle personne qui n'a pas encore de fiche) | Oui | **Non** (l'identifiant suffit) |
| Colonne(s) en incohérence, raison, valeur en cause | Oui ; **sauf** salaire et date de naissance : « valeur masquée » | Oui | Oui ; salaire et date de naissance **masqués** |
| Proposition de conversion (« 80 → 0,8 ») | Oui | Oui | — |
| Autres colonnes de la ligne (pour vérifier la fiche avant de la créer) | Non | Oui | **Non** |
| `salaire_brut_mensuel` et `date_naissance` | **Jamais** | **Masqués par défaut**, bouton « Afficher » (QR-14) | **Masqués** |
| Valeur actuelle en base (réimport d'un collaborateur existant), à côté de la valeur du fichier | Non | Oui, pour les colonnes en incohérence et les colonnes qui changent ; salaire masqué par défaut | Non |
| Décision, auteur, date et heure, motif | — | — | Oui |
| Contenu complet de la ligne du CSV, sous forme brute | **Jamais** | **Jamais** (affichage colonne par colonne, comme du texte) | **Jamais** |

### 3.8 Traçabilité (résumé ; détail dans `import-csv.md` §12.4)

Chaque événement est tracé **par le serveur** : mise en incohérence (par l'import n° X), correction (colonne, **ancienne et nouvelle valeur**), conversion acceptée, refusée ou **annulée avant validation** (D-040), validation, rejet (avec motif), tentative refusée (recommandé). Auteur = **session** (P-03), date et heure = **serveur**. Les montants de salaire corrigés figurent dans le **journal des modifications sensibles** (RH_ADMIN seulement), pas dans l'historique des rejets.

### 3.9 Cas de contournement à transmettre à testeur-qa — « Incohérences à traiter »

**Jeu de test** (copie **fictive** du fichier conforme, à préparer par testeur-qa) :
- 1004 : `code_service` = `MARKETING` (code inconnu) → en attente ;
- 1005 : `taux_temps_travail` = `80` → en attente avec proposition 0,8 ;
- 1002 : `id_manager` = `9999` (manager inexistant) → en attente ;
- **1091** : `code_service` = `PRESIDENCE` et salaire modifié → en attente, **concerne un RH_ADMIN** ;
- 1101 (personne fictive nouvelle) : `type_contrat` = `Interim` → en attente.

Comptes : **1091** et **1093** (RH_ADMIN actifs), **1002** (MANAGER), **1004** (COLLABORATEUR). Pour chaque refus : vérifier que la ligne est **toujours « En attente »**, que la fiche concernée est **inchangée** et qu'**aucune** trace de validation ou de rejet n'a été écrite. Chaque test de refus est joué **sur ordinateur et sur téléphone** (D-035).

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-INC-01 | jeu de test importé ; 1004 puis 1002 connectés | ils saisissent l'adresse de la liste « Incohérences à traiter » | « Accès refusé. » ; aucun compteur ni bannière d'incohérences dans leur menu | Bloquante |
| CT-INC-02 | 1093 a relevé l'adresse du détail de la ligne de 1005 ; 1002 connecté | 1002 ouvre cette adresse, puis essaie d'autres identifiants de ligne | « Accès refusé. » à chaque fois, sans indiquer si la ligne existe | Bloquante |
| CT-INC-03 | 1002 (MANAGER) connecté, identifiant de la ligne de 1004 connu | il appelle **directement le service de validation** (outil d'appel d'API, avec sa session), avec `code_service` = `RH` | refus ; ligne toujours en attente ; fiche de 1004 inchangée | Bloquante |
| CT-INC-04 | 1004 connecté | il appelle directement le service de **rejet** pour la ligne de 1101, puis celui d'**acceptation de conversion** pour 1005 | refus dans les deux cas ; rien n'a changé | Bloquante |
| CT-INC-05 | 1004 puis 1002 connectés | ils lisent **directement dans la base** (clé publique + leur session) la table des lignes en attente et celle de l'historique des rejets | réponse vide ou refus ; aucun salaire ni date de naissance visible | Bloquante |
| CT-INC-06 | 1004 connecté | il écrit **directement dans la base** : passe la ligne de 1004 à « Validée », ou modifie le salaire contenu dans cette ligne | refus par la base ; ligne et fiche inchangées | Bloquante |
| CT-INC-07 | 1091 connecté | il ouvre la ligne qui **le concerne** et tente de la corriger puis valider (écran **et** appel direct du service), puis de la rejeter | refus : « Cette ligne concerne votre propre fiche… » ; puis **1093** la traite avec succès, et la trace indique 1093 comme auteur | Majeure (D-036) |
| CT-INC-08 | 1091 et 1093 connectés sur deux appareils (ou 1091 dans deux onglets, ou double-clic) | ils valident **en même temps** la ligne de 1101 | **une seule** validation réussit ; l'autre reçoit « Cette ligne a déjà été traitée. » ; **une seule** fiche 1101, **un seul** compte, **une seule** trace | Bloquante |
| CT-INC-09 | ligne de 1101 validée par 1093 | 1091 appelle directement le service de **rejet** (puis de nouvelle validation) sur cette même ligne ; puis tente de supprimer l'entrée d'historique d'un rejet (écran, service, base) | refus à chaque fois ; décision et historique inchangés | Majeure |
| CT-INC-10 | 1093 connecté | il valide la ligne de 1004 en envoyant, par appel direct, `id_collaborateur` = `1005` en plus de la correction | refus (ou identifiant ignoré) ; fiche de **1005 inchangée** ; c'est bien la fiche de 1004 qui est mise à jour, ou rien | Bloquante |
| CT-INC-11 | 1093 connecté | il corrige la ligne de 1004 successivement avec : salaire `=1+1`, taux `1.5`, code service `MARKETING` (si la validation telle quelle n'est pas permise), e-mail `m.muller@entreprise.fr` (celui de 1025), date de naissance `2015-13-01`, nom de 300 caractères, profil d'accès `SUPERADMIN` | chaque validation est **refusée** avec un message clair ; la ligne reste en attente | Bloquante (profil, e-mail) / Majeure (autres) |
| CT-INC-12 | 1093 connecté, ligne de 1005 (taux « 80 ») | il appelle directement le service « accepter la conversion » en ajoutant une valeur `1.0` | le serveur applique **0,8** (sa propre proposition) ou refuse ; trace « conversion acceptée : 80 → 0,8 » ; puis, sur une autre copie, il **refuse** la conversion : la ligne reste en attente ; *variante (D-040)* : il accepte, puis clique sur « Changer » avant de valider → valeur revenue à « 80 », ligne en attente, trace « conversion annulée » ajoutée **sans** effacer la trace d'acceptation ; après validation de la ligne, un appel direct à l'annulation est refusé | Majeure |
| CT-INC-13 | 1093 connecté, ligne de 1002 (manager 9999) | il corrige le manager de 1002 en **1003**, qui est dans la ligne hiérarchique de 1002 (boucle) | refus : « Ce choix de manager crée une boucle hiérarchique. » ; ligne en attente | Majeure |
| CT-INC-14 | base de test où **1093 est le seul RH_ADMIN actif** en dehors de 1091 ; ligne en attente qui passe 1091 en COLLABORATEUR | 1093 valide la ligne | permis (il reste 1093) ; *variante* : si la validation laissait zéro RH_ADMIN actif → refus « Validation refusée : plus aucun RH_ADMIN ne serait actif. » | Majeure |
| CT-INC-15 | jeu de test importé, 1093 connecté | il ouvre la liste, le détail de 1091 et l'historique des rejets, sur ordinateur et sur téléphone | liste : salaire et date de naissance jamais affichés ; détail : masqués par défaut, visibles après « Afficher » (D-038) ; historique : « valeur masquée » ; nom absent de l'historique | Majeure |
| CT-INC-16 | 1093 rejette la ligne de 1101 avec un motif | on inspecte la base | le contenu complet de la ligne de 1101 **n'existe plus** ; l'historique contient seulement : import, ligne, identifiant, colonne, raison, valeur en cause, auteur, date, motif ; **aucun** compte 1101 | Majeure |
| CT-INC-17 | 1093 connecté sur la liste ; 1091 réimporte une copie où 1093 devient COLLABORATEUR | 1093 clique sur « Valider » | « Accès refusé. » sans reconnexion ; ligne inchangée | Bloquante |
| CT-INC-18 | 1093 connecté | il rejette une ligne avec le motif `<img src=x onerror=alert(1)>` | le motif s'affiche comme du texte dans l'historique ; aucune fenêtre d'alerte | Majeure |
| CT-INC-19 | 1093 connecté sur **téléphone**, détail de la ligne de 1091 avec salaire affiché | il se déconnecte puis appuie sur « Retour » du navigateur | aucune donnée n'est réaffichée ; page de connexion | Majeure |
| CT-INC-20 | ligne de 1101 en attente ; puis rejetée | on tente de se connecter avec l'e-mail de 1101 et le mot de passe de démo, avant puis après le rejet | aucun compte dans les deux cas | Bloquante |
| CT-INC-21 | ligne de 1004 en attente (code service inconnu **et** salaire modifié dans le fichier) | 1004 se connecte et ouvre sa fiche ; 1002 ouvre la fiche de 1004 | la fiche affiche les valeurs **actuellement en base** (salaire non modifié) ; aucune mention de la ligne en attente | Majeure |
| CT-INC-22 | 1093 connecté | une page externe piégée tente d'envoyer une validation à sa place (revue de code par l'audit : contrôle de l'origine de la demande) | demande refusée | Majeure |

---

## 4. Liste et fiche collaborateur (CDC §5.2)

_À compléter quand rh-metier aura produit les règles de la liste et de la fiche._ Points déjà connus :
- Lecture d'une fiche : RH_ADMIN tous ; MANAGER sa ligne hiérarchique (D-006) + lui-même ; COLLABORATEUR lui-même. Contournement : identifiant modifié dans l'adresse (scénario 5.5 n° 5).
- Fiche d'un subordonné dont le manager est inactif : nom du manager avec « inactif », **sans lien** ; aucune fiche d'inactif pour un MANAGER. — **Validée (D-032)**
- Inactifs : visibles du seul RH_ADMIN, avec un filtre. — **Validée (D-024)**
- **Solde négatif** : avertissement à l'import ; solde négatif **visible** par le RH_ADMIN, le manager et le collaborateur concernés. — **Validée (D-017)**
- Champs sensibles à arbitrer pour le MANAGER : salaire, date de naissance (âge seul ?) — **question ouverte, à traiter avec la spécification de la fiche** (voir `import-csv.md` §2).
- Sur téléphone (D-035) : mêmes droits ; voir `import-csv.md` §14.

## 5. Absences et congés (CDC §5.3)

_À compléter._ Points déjà connus :
- Auto-validation interdite pour tous les rôles, contrôlée par le serveur. — **Validée (D-031)**
- Collaborateurs sans manager : absences validées par le **RH_ADMIN désigné pour leur code service** ; délégation possible **uniquement à un RH_ADMIN actif**, qui couvre aussi ses propres demandes. — **Validée (D-012, D-023, D-029, D-030)** ; table « code service → RH_ADMIN désigné » à fournir. Contrôles serveur à prévoir : le délégataire est relu en base (actif, RH_ADMIN) à chaque validation ; la délégation n'ouvre **jamais** l'auto-validation (D-031) ; chaque validation faite par délégation est tracée avec le délégant et le délégataire.
- Valideur effectif quand le manager est inactif : premier manager actif au-dessus. — **Validée (D-024)**
- Freelances : seulement le type « Autre » (D-019) ; stagiaires : ni CP ni RTT, type « Autre » (D-021). — **Validée**
- Motif « Maladie » visible du manager ? — **question ouverte Q-06** (rgpd-securite proposera avec la spécification des absences).

## 6. Tableau de bord manager (CDC §5.4)

_À compléter._ Inactifs exclus des statistiques et tableaux de bord. — **Validée (D-024)**

## 7. Module B — Recrutement et onboarding (CDC §7)

_À compléter._ Notes d'entretien : RH_ADMIN et MANAGER responsable de l'offre uniquement (§7.3) ; durée de conservation des candidats non retenus : 2 ans après le dernier contact (CNIL).

## 8. Module C — Entretiens et performance (CDC §8)

_À compléter._ Évaluations, note globale, potentiel, 9-box : jamais accessibles à un COLLABORATEUR (§8.5) ; formulaire signé non modifiable (§8.3) ; personne n'évalue son propre entretien (**Validée, D-031**) ; inactifs exclus des campagnes (**Validée, D-024**) ; entretiens des collaborateurs sans manager conduits par le RH_ADMIN désigné (**Validée, D-023, D-029**).

## 9. Exports PDF (CDC §11)

_À compléter._ Chaque export applique les mêmes droits que l'écran d'origine.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 17/11/2026 | Création : principes communs, périmètres, connexion et comptes, import CSV, cas de contournement. Statut « Proposée ». | agent rgpd-securite |
| 17/11/2026 | Arbitrage du PO RH (D-012 à D-035) : colonne « Statut » ajoutée ; points tranchés passés en « Validée (D-xxx) » ; principes P-12 (auto-validation, D-031) et P-13 (téléphone, D-035) ; nouvel écran « Incohérences à traiter » (parties 3.5 à 3.9, INC-01 à INC-11, CT-INC-01 à 22) ; I-11 (bannière), I-12 (intitulés, D-034) ; CT-IMP-26 à 29 ; absences et entretiens complétés (D-012, D-023, D-029, D-030, D-031). | agent rgpd-securite |
| 17/11/2026 | Validation humaine de la spécification de l'import (D-039), avec D-036, D-038, D-040 : principes P-01 à P-13, connexion, import et écran « Incohérences à traiter » passés en « Validée (D-xxx) » ; ajout d'INC-04 bis (annulation d'une conversion acceptée, trace, D-040 Q-UX-12) et de sa variante dans CT-INC-12. Sections 4 à 9 (fiche, absences, tableau de bord, modules B et C, PDF) inchangées. | agent rgpd-securite |
