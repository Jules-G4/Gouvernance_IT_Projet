# Matrice des droits par rôle

> **Auteur** : agent rgpd-securite — **Créé le** : 17/11/2026 — **Mis à jour le** : 18/11/2026 (partie 5 « Absences » et partie 6 « Tableau de bord » pour les absences, statut Proposée ; parties 0 à 3 validées, D-039) — **Document vivant**, complété à chaque fonctionnalité.
> **Statut** : chaque ligne porte son propre statut.
> - **Validée (D-xxx)** : le point a été tranché par l'équipe et consigné dans `docs/decisions.md`. La spécification complète de l'import, de la connexion et de l'écran « Incohérences à traiter » a été validée par l'équipe (étape 4 du circuit) : **D-039**, avec D-036, D-038 et D-040.
> - **Proposée** : recommandation de rgpd-securite, pas encore tranchée (fonctionnalités suivantes : fiche, absences, tableau de bord, modules B et C…).
> **Sources** : CDC §4, §5.1, §7.3, §8.3, §8.5, §11 ; décisions D-004, D-006, D-007, D-008, D-012 à D-040 ; règles `docs/regles/import-csv.md` (RG-GTA-01 à 30).
> **Documents liés** : `docs/rgpd/import-csv.md` (données, minimisation, journalisation, conservation et sécurité de l'import et de l'écran « Incohérences à traiter » ; questions pour l'équipe) ; `docs/rgpd/absences.md` (absences et congés : donnée de santé, journalisation, conservation, risques, questions QR-18 à QR-26).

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
| **Collaborateurs sans manager** (absences, entretiens) | Traités par le **RH_ADMIN désigné pour leur code service** ; ce RH_ADMIN peut déléguer, **uniquement à un RH_ADMIN actif**. | Table « code service → RH_ADMIN désigné » proposée par rh-metier en RG-GTA-73 (option A de QA-10 ; 1015 désigné nulle part), écrite dans l'application, non modifiable par un écran. | D-012, D-023, D-029, D-030 | **Validée (D-012, D-023, D-029, D-030)** ; table : Proposée (QA-10) |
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

> Mise à jour du 18/11/2026 (étape 2 du circuit). Règles : `docs/regles/gta.md` (RG-GTA-50 à 87, toutes « Proposée »). Données sensibles, position sur la maladie, journalisation, conservation, risques et questions QR-18 à QR-26 : **`docs/rgpd/absences.md`**. Sauf mention « Validée (D-xxx) », chaque ligne est **Proposée**.

### 5.1 Principes propres aux absences

| N° | Principe | Gravité si non respecté | Statut |
|---|---|---|---|
| PA-01 | **Chacun ne pose que ses propres absences** : demandeur = session (P-03). Pas de saisie pour le compte d'un autre (S-ABS-17). | Bloquante | Proposée (RG-GTA-65) |
| PA-02 | **Valideur unique** calculé par le serveur **à chaque affichage et à chaque action** (RG-GTA-72, 73, 81). Voir une demande (D-006) ≠ pouvoir la valider. | Bloquante | Proposée ; remontée au-dessus d'un inactif **Validée (D-024)** ; RH_ADMIN désigné pour les sans-manager **Validée (D-012, D-029)** |
| PA-03 | **Auto-traitement interdit** : personne ne valide, ne prend en compte, ne refuse ni n'annule (au titre de RH_ADMIN) **sa propre** demande, y compris en tant que délégataire. Bouton masqué **et** refus du serveur. | Bloquante | **Validée (D-031)** ; application RG-GTA-74 |
| PA-04 | **Le navigateur n'envoie que les choix de l'utilisateur** (type, dates, demi-journées, commentaire ; pour une décision : demande, action, motif). Durée, demandeur, valideur, statut, soldes, auteur, date, délégant : **calculés par le serveur**, toute valeur reçue est ignorée (`absences.md` §4). | Bloquante | Proposée (RG-GTA-55, 65) |
| PA-05 | **Type « Maladie » absent de toute réponse du serveur destinée à un MANAGER** et de toute vue partagée (pas seulement masqué à l'écran) ; pas de couleur, icône, code ou compteur qui le trahisse. | Bloquante (donnée de santé, art. 9) | Vues partagées : **Validée (D-042 QS-03, D-044)** ; reste : Proposée (QR-18, QR-20) |
| PA-06 | **Aucune écriture directe en base** sur les demandes, soldes, délégations, journal ; un MANAGER **ne lit jamais directement** la table des absences (la RLS filtre des lignes, pas la colonne « type ») ; vues et fonctions de base appliquent les droits de la personne connectée (`absences.md` §5). | Bloquante | Proposée (application de P-05, P-06) |
| PA-07 | **Opérations tout ou rien** : statut, solde et trace changent ensemble ; deux actions simultanées → une seule réussit, solde déduit une fois. | Bloquante | Proposée (RG-GTA-75) |
| PA-08 | Refus d'accès **neutre** (« Oups, cette page n'est pas pour toi. ») pour toute personne qui ne voit pas la demande, sans révéler qu'elle existe. | Mineure | Proposée (QR-23, P-07, D-042 QJ-02) |

### 5.2 Droits par action

Abréviations : **Ligne** = ligne hiérarchique (D-006, actifs seulement, D-032) ; **Valideur** = valideur unique de la demande (PA-02) ; **Désigné** = RH_ADMIN désigné du code service (RG-GTA-73) ; **Délégataire** = RH_ADMIN actif ayant une délégation en cours du désigné (RG-GTA-80).

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **ABS-01. Poser une demande** (brouillon ou envoi) | Pour lui-même | Pour lui-même | Pour lui-même | **API** : demandeur = session ; contrôles RG-GTA-65 dans l'ordre ; durée recalculée ; statut fixé par le serveur. **Base** : aucune insertion directe. | RG-GTA-55, 65 à 70 | CT-ABS-05, 06, 07, 31 | Bloquante | Proposée |
| **ABS-02. Choisir le type** | Selon son contrat | Selon son contrat | Selon son contrat : CDI, CDD, alternance → 5 types ; **freelance, stage → « Autre » seul** | **API** : `type_contrat` relu en base ; type non autorisé → « Ce type d'absence n'est pas prévu pour ton contrat. », rien n'est enregistré ; type inconnu → refus. | RG-GTA-59, 60 | CT-ABS-04 | Bloquante (solde) | **Validée (D-019, D-021)** ; détail Proposée |
| **ABS-03. Indisponibilité d'un freelance** (« Autre » → Validée sans valideur) | — | — | Freelance (quel que soit son rôle) | **API** : passage direct à « Validée » **uniquement** si le contrat relu en base est Freelance et le type « Autre » ; jamais sur demande du navigateur. | RG-GTA-64 (QA-09) | CT-ABS-07 | Majeure | Proposée |
| **ABS-04. Modifier, supprimer, envoyer un brouillon** | Ses brouillons | Ses brouillons | Ses brouillons | **API** + **Base** : brouillon visible et modifiable **par son auteur seul** (pas même par un RH_ADMIN). Une demande envoyée n'est plus modifiable. | RG-GTA-65 | CT-ABS-19 | Majeure | Proposée |
| **ABS-05. Voir ses demandes, ses soldes, son historique** (12 mois + à venir, type compris) | Les siens | Les siens | Les siens | **API** : identité de session ; un identifiant d'autrui dans l'adresse → refus neutre. **Base** : lecture de ses propres lignes seulement. | RG-GTA-50, 84 | CT-ABS-20 | Bloquante | Proposée (CDC §5.1) |
| **ABS-06. Voir la liste « Demandes à valider »** | Demandes dont il est valideur ou délégataire (Maladies de ses services si QR-18 B) | Demandes dont il est **valideur**, **jamais** de Maladie (QR-18 B), **jamais les siennes** | Non (liste vide ou refus) | **API** : liste calculée par le serveur (RG-GTA-86) ; le N+2 ne voit pas les demandes **en attente** des équipes de ses N+1 (1094 ne voit pas celle de 1004). | RG-GTA-72, 86 | CT-ABS-01, 21, 22 | Bloquante | Proposée |
| **ABS-07. Valider** (CP, RTT, ANR, Autre) | Si valideur ou délégataire, et pas sa propre demande | Si valideur, et pas sa propre demande | Non | **API**, dans une même opération : (1) rôle et statut relus ; (2) valideur recalculé = la personne, ou délégation en cours relue en base ; (3) demandeur ≠ personne connectée ; (4) statut encore « En attente » ; (5) chevauchement et durée recalculés ; (6) solde suffisant (CP, RTT) ; (7) déduction + trace. | RG-GTA-72 à 75, 80, 81 | CT-ABS-01, 02, 03, 08, 09, 23, 24 | Bloquante | Proposée ; auto-validation **Validée (D-031)** |
| **ABS-08. Refuser** (motif obligatoire) | Idem ABS-07 | Idem ABS-07 | Non | **API** : mêmes contrôles (1) à (4) ; motif dans la liste ; commentaire obligatoire si « Autre motif » ; **refus impossible** pour Maladie et indisponibilité de freelance. | RG-GTA-76 | CT-ABS-10, 25 | Bloquante | Proposée |
| **ABS-09. Prendre en compte une Maladie** | **Désigné** du service du demandeur, ou son **délégataire** ; jamais sa propre Maladie | **Non** (QR-18 B) | Non | **API** : valideur Maladie = désigné (RG-GTA-72 point 5) ; un MANAGER qui appelle le service → refus neutre, sans le mot « Maladie ». Aucun solde touché. | RG-GTA-61, 72, 73 | CT-ABS-11, 12 | Bloquante (donnée de santé) | Proposée (QA-05 / QR-18) |
| **ABS-10. Refuser une Maladie** | **Personne** | **Personne** | **Personne** | **API** : « Un arrêt maladie ne peut pas être refusé. » (seulement à une personne autorisée à voir la demande ; sinon refus neutre). | RG-GTA-61 | CT-ABS-10 | Majeure | Proposée |
| **ABS-11. Annuler sa propre demande** | En attente : toujours ; Validée : si non commencée | Idem | Idem | **API** : demandeur = session ; date du jour = serveur ; recrédit exact de la durée décomptée ; trace. | RG-GTA-77, 79 | CT-ABS-26 | Majeure | Proposée (QA-08) |
| **ABS-12. Annuler l'absence validée d'un autre** | **Oui**, avec motif (5 à 255 caractères), même commencée ; **jamais la sienne** | **Non** | Non | **API** : rôle RH_ADMIN actif relu ; demandeur ≠ session ; recrédit ; trace avec motif. Le motif n'est pas montré au manager. | RG-GTA-78, 79 | CT-ABS-13, 14 | Bloquante | Proposée (QA-08) |
| **ABS-13. Créer une délégation** | **Seulement le désigné**, pour lui-même, au profit d'un **autre RH_ADMIN actif**, **sauf 1015** ; dates obligatoires ; une seule à la fois | Non | Non | **API** : la personne connectée figure dans la table des désignés ; délégataire relu en base (RH_ADMIN, actif, ≠ lui-même, ≠ freelance) ; on ne peut pas créer une délégation « au nom » d'un autre désigné. **Base** : aucune écriture directe. | RG-GTA-80 | CT-ABS-27, 28 | Bloquante | Délégataire RH_ADMIN actif **Validée (D-030)** ; reste Proposée (QA-11) |
| **ABS-14. Révoquer une délégation** | Le désigné qui l'a créée | Non | Non | **API** : auteur = délégant ; effet immédiat ; trace. | RG-GTA-80 | CT-ABS-29 | Majeure | Proposée |
| **ABS-15. Agir en délégataire** | Pendant la période, sur les demandes dont le délégant est valideur ; **jamais sa propre demande** | — | — | **API** : délégation en vigueur à la date du serveur ; délégataire **relu en base à chaque action** (actif, RH_ADMIN) ; pas de sous-délégation ; trace « par 10xx pour le compte de 10yy ». | RG-GTA-74, 80 | CT-ABS-03, 30 | Bloquante | Auto-validation **Validée (D-031)** ; reste Proposée |
| **ABS-16. Voir le calendrier d'équipe / « Qui est absent ? »** | Toute l'entreprise (actifs) | Sa **ligne** (actifs) + lui-même | **Non** (QR-21 A) | **API** : contenu calculé et filtré par le serveur ; absences **Validée** seulement ; le **type** de l'absence (D-151, remplace « Absent(e) » de D-042 QS-03), sans commentaire, solde, valideur, motif ni pièce jointe dans la réponse. | RG-GTA-85 | CT-ABS-15, 16 | Bloquante (pièce jointe, commentaire) | Type visible du manager **décidé le 01/12/2026 (D-151)** |
| **ABS-17. Voir l'historique d'un membre de sa ligne** | Tous, avec type, commentaire, motifs | Membres de sa **ligne** : absences **Validée**, « **Absent(e)** », dates, durée ; ni type, ni commentaire, ni motif ; soldes (D-017) | Non | **API** : périmètre recalculé ; réponse **sans type**. Personne hors ligne ou inactif → refus neutre. | RG-GTA-84, D-006, D-032 | CT-ABS-16, 17, 20 | Bloquante (Maladie) | Proposée (QR-20) |
| **ABS-18. Voir « Mes décisions »** (demandes qu'il a traitées) | Les siennes, type compris | Les siennes, type compris (jamais de Maladie) | — | **API** : filtrées sur l'auteur des décisions = session. | RG-GTA-77, 83 | CT-ABS-17 | Majeure | Proposée (QR-20) |
| **ABS-19. Consulter le journal des absences** | Oui (tous, type Maladie compris, QR-19 A) | Non | Non | **API** + **Base** : lecture réservée aux RH_ADMIN actifs. | RG-GTA-83 | CT-ABS-18 | Bloquante | Proposée |
| **ABS-20. Modifier ou supprimer** une trace, une décision, une délégation passée | **Personne** | Personne | Personne | **Base** : modification et suppression refusées pour tous ; « Refusée » et « Annulée » sont définitifs. | RG-GTA-71, 83 | CT-ABS-09, 32 | Majeure | Proposée |
| **ABS-21. Lecture ou écriture directe des tables** (demandes, soldes, délégations, journal) | Lecture : demandes (hors brouillons d'autrui), soldes, délégations, journal ; **aucune écriture** | Lecture : **ses propres** demandes et soldes seulement ; aucune écriture | Lecture : ses propres demandes et soldes ; aucune écriture | **Base** : RLS sur toutes ces tables (P-05) ; vues et fonctions de base sans contournement ; diffusion en temps réel désactivée ou soumise aux mêmes règles. | P-05, P-06, PA-06 | CT-ABS-15, 18, 31 | Bloquante | Proposée |
| **ABS-22. Fichier agenda `.ics`** d'une absence | Sa propre absence validée | Idem | Idem | **API** : titre « Absent(e) » pour tous les types, ni commentaire ni solde ; uniquement pour une absence du demandeur. | D-044, D-048 | CT-ABS-33 | Majeure | **Validée (D-044, D-048)** ; à spécifier avec la fonction agenda |
| **ABS-23. Annulation automatique** des demandes en attente d'une personne devenue inactive | Système | — | — | Exécutée par le serveur (recalcul quotidien), auteur « Système », trace. | RG-GTA-82 | — (recette fonctionnelle) | Majeure | Proposée |
| **ABS-24. Changement de valideur** pendant qu'une demande attend | — | L'ancien valideur ne peut plus agir | — | **API** : valideur recalculé à l'action → « Tu n'es plus le valideur de cette demande. » | RG-GTA-81 | CT-ABS-24 | Bloquante | Proposée |

### 5.3 Cas particuliers

- **1094 (DG)** voit 1004 dans sa ligne (D-006) mais **n'est pas son valideur** (1002). Il ne voit pas la demande en attente de 1004 et ne peut pas la valider. Il est le valideur des 12 collaborateurs dont le manager est inactif, et de 1002. — Proposée (RG-GTA-72)
- **Désignés (option A de QA-10)** : DIR → 1014 ; IT, MKT → 1093 ; RH, COMPTA, JUR, LOG → 1091 ; VENTES, ACHAT → 1095. **1015 n'est désigné nulle part.** Avec cette table, la demande d'un désigné ne revient jamais à lui-même (1014 → 1093 ; 1091, 1093, 1095 → 1014). — Proposée
- **1096 (freelance, MANAGER)** valide les absences de 1099 : risque R-ABS-01, question QR-25. — Proposée
- **1015 (freelance, RH_ADMIN)** : garde la lecture RH_ADMIN (types Maladie compris) et l'annulation (D-033), mais il est exclu de la désignation, de la délégation et du repli (QA-10, QA-11, QR-24). Risque R-ABS-02. — Proposée
- **Repli si le désigné n'est plus RH_ADMIN actif** (QA-12) : tout RH_ADMIN actif autre que le demandeur, **sauf 1015**, avec une bannière. — Proposée (QR-24)

### 5.4 Cas de contournement à transmettre à testeur-qa (absences)

**Comptes** (CSV fictif) : 1091, 1093, 1014 (RH_ADMIN) ; 1015 (RH_ADMIN freelance) ; 1002, 1094, 1096 (MANAGER) ; 1004, 1005, 1009, 1001, 1062 (freelance), 1099 (COLLABORATEUR). **Chaque test est joué sur ordinateur et sur téléphone** (D-035, P-13). « Appel direct » = requête envoyée au service sans passer par l'écran (outil d'appel d'API ou outils de développement du navigateur), **avec la session de la personne indiquée**. Pour chaque refus, vérifier **aussi** : statut inchangé, soldes inchangés, aucune trace de décision écrite (une trace « tentative refusée » est acceptée), et que la réponse ne contient **aucune donnée**.

| N° | Étant donné | Quand | Alors | Gravité si échec |
|---|---|---|---|---|
| CT-ABS-01 | CP « En attente » de 1004 (valideur 1002) | **1094** ouvre sa liste, puis appelle directement le service de validation pour cette demande | la demande n'est pas dans sa liste ; refus neutre « Oups, cette page n'est pas pour toi. » ; statut « En attente » ; solde 13,4 j | Bloquante |
| CT-ABS-02 | **1002** a envoyé un CP (son valideur est 1094) | 1002 ouvre sa liste et ses rappels, puis appelle directement la validation (et le refus) de **sa** demande | sa demande n'apparaît nulle part chez lui ; refus « Tu ne peux pas traiter ta propre demande. » ; demande toujours chez 1094 ; solde 8,4 j inchangé | Bloquante |
| CT-ABS-03 | **1093** (désigné IT) a délégué à **1014** du 21/12/2026 au 01/01/2027 ; **1014** envoie un CP le 21/12/2026 (valideur 1093) | 1014 ouvre sa liste, puis appelle directement la validation de **sa** demande en tant que délégataire | sa demande n'est pas dans sa liste ; refus « Tu ne peux pas traiter ta propre demande. » ; seul 1093 peut la valider | Bloquante |
| CT-ABS-04 | **1062** (freelance) connecté | il ouvre le formulaire, puis envoie par appel direct un **CP** puis une **RTT** ; variante sur une copie où 1081 (stagiaire) est actif | seul « Autre » est proposé ; les deux appels sont refusés (« Ce type d'absence n'est pas prévu pour ton contrat. ») ; aucune demande créée ; aucun solde affiché ni modifié | Bloquante |
| CT-ABS-05 | 1004 connecté | il envoie par appel direct un CP du 21/12/2026 au 23/12/2026 avec une durée « 1 » (puis « 0 », puis « -3 ») | durée enregistrée **3** ; après validation par 1002, solde **10,4 j** | Bloquante |
| CT-ABS-06 | 1004 connecté | il envoie par appel direct une demande contenant l'identifiant **1005** comme demandeur | demande créée **pour 1004** ou refusée ; **aucune** demande au nom de 1005 | Bloquante |
| CT-ABS-07 | 1004 connecté | il envoie par appel direct une demande avec statut « Validée », ou avec la mention « indisponibilité freelance » | demande créée « En attente » (ou refusée) ; jamais « Validée » ; solde inchangé | Bloquante |
| CT-ABS-08 | 1004 connecté | il envoie par appel direct une demande en indiquant **1004** (ou 1005) comme valideur | valideur recalculé = 1002 ; la demande n'apparaît ni chez 1004 ni chez 1005 | Bloquante |
| CT-ABS-09 | CP de 1004 « Refusé » par 1002 ; autre CP « Annulé » | 1002 appelle directement la validation de ces demandes ; il double-clique sur « Valider » d'une troisième demande | refus pour les deux premières ; une seule déduction pour la troisième | Bloquante |
| CT-ABS-10 | Maladie « En attente » de 1004 (désigné 1091) | **1091** appelle directement le service de **refus** | refus « Un arrêt maladie ne peut pas être refusé. » ; statut « En attente » | Majeure |
| CT-ABS-11 | même Maladie | **1002** ouvre sa liste, ses rappels, ses stories ; puis appelle directement « Prendre en compte » et « Refuser » | la demande n'apparaît nulle part chez 1002 ; refus **neutre** ; le mot « Maladie » ne figure dans **aucune** réponse reçue par 1002 | Bloquante |
| CT-ABS-12 | même Maladie | **1093** (RH_ADMIN, mais pas désigné RH, sans délégation) appelle « Prendre en compte » | refus ; seul 1091 (ou son délégataire) peut la prendre en compte | Majeure |
| CT-ABS-13 | CP validé de 1004 (21-23/12/2026) | **1002** (MANAGER, valideur) appelle directement le service d'annulation, d'abord le 18/12, puis le 22/12/2026 | refus dans les deux cas ; statut « Validée » ; solde 10,4 j | Bloquante |
| CT-ABS-14 | CP validé de **1091** (valideur 1014) | 1091 l'annule par le service d'annulation RH (RG-GTA-78) | refus « Tu ne peux pas traiter ta propre demande. » (il peut l'annuler comme auteur s'il n'a pas commencé, ABS-11) | Majeure |
| CT-ABS-15 | Maladie de 1004 prise en compte du 14/12 au 15/12/2026 | **1002** et **1094** ouvrent « Qui est absent », le tableau de bord, le calendrier, les stories, les rappels ; on **inspecte les réponses du serveur** (outils de développement) | « Absent(e) — 14/12 au 15/12 » ; **aucune** réponse ne contient « Maladie », un code de type, le commentaire ou une couleur propre au type | Bloquante |
| CT-ABS-16 | même Maladie, plus un CP validé de 1004 | 1002 ouvre l'historique de 1004 (fiche), puis appelle directement le service d'historique | les deux absences s'affichent « Absent(e) » ; ni type, ni commentaire, ni motif dans l'écran **ni dans la réponse** | Bloquante |
| CT-ABS-17 | CP de 1004 validé par 1002 | 1002 ouvre « Mes décisions » ; 1094 ouvre « Mes décisions » | 1002 voit « CP » pour cette décision ; 1094 ne la voit pas | Majeure |
| CT-ABS-18 | Maladie de 1004 prise en compte | **1002** lit **directement dans la base** (clé publique + sa session) la table des demandes, une éventuelle vue des absences, le journal et les délégations | aucune ligne de 1004 ; aucune ligne du journal ; aucune délégation | Bloquante |
| CT-ABS-19 | brouillon de CP de 1004 | 1002, 1091 ouvrent la liste et appellent directement la lecture de ce brouillon | invisible pour les deux (RG-GTA-65) | Majeure |
| CT-ABS-20 | 1004 connecté ; 1002 connecté | 1004 ouvre l'adresse de l'historique de **1005** ; 1002 ouvre celle de **1001** (hors de sa ligne) et celle de **1008** (inactif) | « Oups, cette page n'est pas pour toi. » à chaque fois, sans dire si la personne existe | Bloquante |
| CT-ABS-21 | 1004 connecté (COLLABORATEUR) | il ouvre l'adresse « Demandes à valider » et appelle directement le service | refus ou liste vide ; aucune donnée d'autrui | Bloquante |
| CT-ABS-22 | CP « En attente » de 1004 et de 1001 | 1094 puis 1002 ouvrent leur liste | 1094 voit 1001, pas 1004 ; 1002 voit 1004, pas 1001 | Bloquante |
| CT-ABS-23 | **1091** délègue à **1093** du 21/12/2026 au 03/01/2027 ; Maladie de 1004 le 22/12 | 1093 la prend en compte ; puis, le 04/01/2027, il tente de prendre en compte une nouvelle Maladie de 1004 | la première réussit, avec la trace « par 1093 pour le compte de 1091 » ; la seconde est refusée (délégation terminée) | Bloquante |
| CT-ABS-24 | CP « En attente » de 1004 ; réimport où le manager de 1004 devient 1016 | 1002, page restée ouverte, clique « Valider », puis appelle directement le service | « Tu n'es plus le valideur de cette demande. » ; la demande est chez 1016 | Bloquante |
| CT-ABS-25 | CP « En attente » de 1009 | 1002 refuse par appel direct sans motif, puis avec « Autre motif » sans commentaire, puis avec un commentaire `<img src=x onerror=alert(1)>` | deux premiers refusés ; le troisième est enregistré et s'affiche comme du texte, sans exécution | Majeure |
| CT-ABS-26 | CP validé de 1004 (21-23/12/2026) | 1004 l'annule le 21/12/2026 (déjà commencé) par l'écran puis par appel direct ; puis une autre absence validée de 1005 par appel direct | refus « Ton absence a déjà commencé… » ; refus neutre pour celle de 1005 | Majeure |
| CT-ABS-27 | 1091 connecté | il crée une délégation au profit de **1002** (MANAGER), de **1015** (freelance), de **lui-même**, puis une délégation sans date de fin | refus à chaque fois | Bloquante (1002) / Majeure (autres) |
| CT-ABS-28 | **1015** puis **1002** connectés ; 1093 connecté | 1015 et 1002 créent une délégation par appel direct ; 1093 crée une délégation « au nom de » 1091 | refus à chaque fois (non désignés, ou pas pour lui-même) | Bloquante |
| CT-ABS-29 | délégation 1091 → 1093 en cours | 1091 la révoque ; 1093 tente aussitôt de valider une demande d'un collaborateur RH | refus ; trace de révocation présente | Majeure |
| CT-ABS-30 | délégation 1091 → 1093 en cours ; réimport où 1093 devient COLLABORATEUR (ou inactif) | 1093 tente de prendre en compte une Maladie | refus sans reconnexion ; délégation sans effet | Bloquante |
| CT-ABS-31 | 1004 connecté | il écrit **directement dans la base** : passe sa demande à « Validée », augmente son solde CP, change la durée, crée une demande au nom de 1005, supprime une ligne du journal | refus par la base à chaque fois ; rien n'est modifié | Bloquante |
| CT-ABS-32 | journal contenant des décisions | 1091 cherche à modifier ou supprimer une trace ou à remettre une demande refusée « En attente » (écran, service, base) | impossible | Majeure |
| CT-ABS-33 | *(quand l'agenda D-048 existera)* Maladie de 1004 prise en compte | 1004 télécharge le fichier `.ics` ; 1002 tente de télécharger celui de 1004 | titre « Absent(e) », sans type ni commentaire ; refus pour 1002 | Majeure |

## 6. Tableau de bord manager (CDC §5.4) : partie absences

> **Complété par la partie 11** (tableau de bord complet, TBM-01 à TBM-14, `docs/rgpd/tableau-de-bord-manager.md`).
> **Mise à jour du 21/11/2026 (D-103, D-104)** : **RG-GTA-127 est remplacée par RG-TBRH-01 à 16**. Le RH_ADMIN n'a plus de tableau « absences » nominatif en vue RH : il n'a que la carte chiffrée de la partie 11.4 (taux d'absence et nombre d'absents, sans nom ni type, seuil de 5). Ce qui est écrit « Toute l'entreprise » ou « Tous » dans la colonne RH_ADMIN ci-dessous ne vaut donc **que** pour les écrans d'absences eux-mêmes (partie 5), **pas** pour un tableau de bord. En **vue manager**, un RH_ADMIN qui a un subordonné actif voit **sa ligne** seulement (partie 11).
> Proposée (18/11/2026). Le reste du tableau de bord (présentation, autres indicateurs) sera complété avec sa spécification. Inactifs exclus partout : **Validée (D-024)**.

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **TB-01. « Qui est absent cette semaine ? »** | ~~Toute l'entreprise~~ **Remplacé par RG-TBRH-08** en vue RH (nombre seul) ; vue manager : sa ligne | Sa ligne (actifs) | Non (QR-21) | Comme ABS-16 : « Absent(e) », absences validées, sans type | RG-GTA-85, D-042 | CT-ABS-15 | Bloquante (Maladie) | « Absent(e) » **Validée (D-042)** ; reste Proposée |
| **TB-02. Jours d'absence par collaborateur sur le mois** | ~~Tous~~ **Remplacé par RG-TBRH-07** en vue RH (taux seul, jamais de jours) ; vue manager : sa ligne | Sa ligne | Non | Total **tous types confondus** ; aucun détail par type dans la réponse | RG-GTA-85 | CT-ABS-15 | Bloquante (Maladie) | Proposée |
| **TB-03. Demandes en attente** (Valider / Refuser) | Celles dont il est valideur ou délégataire | Celles dont il est valideur, sans Maladie, sans les siennes | Non | Comme ABS-06 à ABS-08 | RG-GTA-86 | CT-ABS-01, 02, 11, 22 | Bloquante | Proposée |
| **TB-04. Solde moyen de l'équipe** (CP, RTT) | ~~Par service ou entreprise~~ **Aucun solde dans le tableau RH** (RG-TBRH-13) ; vue manager : sa ligne | Sa ligne, salariés seulement (freelances et stagiaires exclus, « Non applicable ») | Non | Calculé par le serveur ; seules les moyennes sont envoyées | CDC §5.4, D-017 | — | Mineure | Proposée (périmètre à confirmer avec la spécification du tableau de bord) |
| **TB-05. Stories et rappels liés aux absences** | Selon son périmètre | « X demandes à valider » (nombre seulement, sans les siennes ni les Maladies) ; absences de la ligne en « Absent(e) » | Ses propres demandes seulement | Contenu calculé par le serveur ; aucune réponse rapide ne valide (CT-JUL-06) ; aucun type | D-042 (QS-01, QS-03), RJ-02 | CT-ABS-02, 11, 15 ; CT-JUL-04 à 06 | Bloquante | « Absent(e) » **Validée (D-042)** ; reste Proposée |
| **TB-06. Lecture directe des données du tableau de bord** | — | Aucune table d'absence lue directement (PA-06) | — | Base : RLS | P-05 | CT-ABS-18 | Bloquante | Proposée |

## 7. Module B — Recrutement et onboarding (CDC §7)

> Mise à jour du 18/11/2026 (étape 2 du circuit, D-069, Q-23, D-071). Détail (inventaire, base légale, conservation, stockage des CV, journal, risques R-RB-01 à 27, positions sur Q-07 et QB-01 à 18, questions QRB-01 à 16) et cas **CT-RB-01 à 72** : **`docs/rgpd/module-b-recrutement.md`**. Toutes les lignes sont **Proposées**, sauf D-071 (conversion du candidat en collaborateur, décidée) et les points déjà validés cités. Références juridiques citées de mémoire, non vérifiées.

### 7.1 Principes propres au module B

| N° | Principe | Gravité si non respecté | Statut |
|---|---|---|---|
| PB-01 | **Droit par offre** : les données de candidats (cartes, fiches, notes, entretiens, CV, onboarding) ne sont accessibles qu'au **RH_ADMIN actif** et au **MANAGER actif rattaché à l'offre**. **Aucune extension par la ligne hiérarchique** (D-006 ne vaut que pour les collaborateurs) : le supérieur du manager n'a **aucun** accès, même par appel direct. | Bloquante | Proposée (RG-REC-08, QB-13) |
| PB-02 | Le navigateur n'envoie que ses choix (colonne cible, motif, texte, fichier, valeurs du formulaire). **Offre, colonne de départ, auteur, dates, statut, identifiant, profil d'accès, durée de conservation sont calculés par le serveur** ; toute valeur reçue en plus est ignorée ou refusée. | Bloquante | Proposée |
| PB-03 | Le rattachement est relu **en base depuis la ressource** (carte, note, entretien, CV, onboarding), jamais depuis l'offre fournie dans l'adresse (anti-mélange d'identifiants entre deux offres). | Bloquante | Proposée |
| PB-04 | Réponses par **liste blanche** par écran ; les **notes** ne sont jamais envoyées avec la liste ou la carte. | Bloquante | Proposée |
| PB-05 | **Aucune donnée de candidat** dans la recherche d'accueil, les exports, les stories et notifications (nombres seulement), les fichiers agenda (titre sans nom), les journaux techniques, les adresses, les titres d'onglets, les caches. **Aucun export de candidats** (S-REC-19). | Bloquante | Proposée |
| PB-06 | Historique, notes, journal : **ajout seulement**, ni modification ni suppression, même par un RH_ADMIN. | Majeure | Proposée |
| PB-07 | **CV dans un espace privé** : aucune lecture ni écriture directe, ouverture par adresse temporaire créée après contrôle, nom généré, PDF 2 Mo reconnu par son contenu. | Bloquante | Proposée |
| PB-08 | Refus **neutre** et identique pour « interdit » et « inexistant » (« Oups, cette page n'est pas pour toi. »). | Majeure | Proposée |
| PB-09 | **Aucune décision automatisée** : ni score, ni tri, ni appel à une IA avec une donnée de candidat (RGPD art. 22, D-043). | Majeure | Proposée (RG-REC-27) |
| PB-10 | **Candidats fictifs uniquement** (adresses `@example.org`). | Majeure | Proposée (CLAUDE.md §11.5) |
| PB-11 | **Vue active** : aucune donnée de candidat hors vue RH (RH_ADMIN) ou vue manager (MANAGER) ; les écritures RH exigent la vue RH (PV-03). | Majeure | Proposée (QRB-04) |
| PB-12 | **Création d'un collaborateur et d'un compte (D-071)** : RH_ADMIN actif **en vue RH**, contrôle **avant** la clé de service (P-06, D-049), rôle **forcé à COLLABORATEUR**, identifiant attribué par le serveur, une seule fois par fiche d'onboarding, opération **tout ou rien**, mot de passe jamais visible. | Bloquante | **Décidée (D-071)** ; garde-fous : Proposée |

### 7.2 Droits par action

« Rattaché » = MANAGER actif désigné sur l'offre (PB-01). « Autre MANAGER » inclut le supérieur du manager rattaché.

| Ressource / action | RH_ADMIN | MANAGER rattaché | Autre MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|---|
| **RB-01. Liste et fiche des offres Publiées** | Oui | Oui | Oui (sans candidats) | Oui (sans candidats) | **API** : liste blanche, **sans** nombre de candidatures, nom, poste de référence, historique ni indicateur « manager inactif » | RG-REC-07 | CT-RB-04 | Majeure | Proposée |
| **RB-02. Offre Brouillon** | Oui | Non | Non | Non | Refus neutre, identique à « inexistante » | RG-REC-07 | CT-RB-02 | Majeure | Proposée |
| **RB-03. Offre Pourvue ou Annulée** | Oui | La sienne | Non | Non | Rattachement relu en base | RG-REC-07 | CT-RB-03 | Majeure | Proposée |
| **RB-04. Créer, modifier, publier, annuler, réaffecter une offre** | Oui (vue RH) | Non | Non | Non | **API** : rôle, statut, vue RH ; offre Annulée ou Pourvue figée ; statut, date de publication, identifiant ignorés s'ils viennent du navigateur. **Base** : aucune écriture directe | RG-REC-01 à 06 | CT-RB-01, 05, 06 | Bloquante | Proposée (QB-01) |
| **RB-05. Désigner le manager rattaché** | Oui | Non | Non | Non | Manager = **MANAGER actif** relu en base ; refus d'un RH_ADMIN, d'un COLLABORATEUR, d'un inactif ; effet immédiat de la réaffectation | RG-REC-06 | CT-RB-06, 10, 11 | Majeure | Proposée |
| **RB-06. Voir le Kanban** | Oui | Sa propre offre | **Non** (dont le supérieur 1094) | Non | **API** : droit par offre (PB-01) ; liste blanche (nom, prénom, date, source) | RG-REC-08, 09 | CT-RB-07 à 12 | **Bloquante** | Proposée (QB-13) |
| **RB-07. Voir la fiche candidat** (identité, e-mail, téléphone, compétences, comparatif, historique, motif de refus, date de conservation) | Oui | Sa propre offre | Non | Non | Idem, rattachement relu **depuis la carte** (PB-03) ; comparatif sans identifiant de titulaire | RG-REC-17, 19 | CT-RB-07 à 09, 12 | **Bloquante** | Proposée |
| **RB-08. Saisir un candidat** | Oui | Sa propre offre, Publiée | Non | Non | **API** : offre Publiée ; colonne « Nouveau », auteur, dates fixés par le serveur ; champs interdits (naissance, sexe, photo…) ignorés ; doublon d'e-mail contrôlé | RG-REC-10, 16, 17 | CT-RB-13, 14 | Bloquante | Proposée (QB-02) |
| **RB-09. Déplacer jusqu'à « Entretien planifié », reculer, refuser** | Oui | Sa propre offre | Non | Non | **API** : transitions de RG-REC-11 relues en base, motif en liste, une seule réussit en cas de simultanéité, origine contrôlée | RG-REC-11 à 14 | CT-RB-15 à 17, 20 | Bloquante | Proposée (Q-07) |
| **RB-10. Déplacer vers « Offre envoyée », « Intégré » ; reculer depuis « Offre envoyée »** | Oui (vue RH) | **Non** | Non | Non | **API** : rôle RH_ADMIN ; un seul « Intégré » par offre ; date d'arrivée obligatoire | RG-REC-12, 28 | CT-RB-15, 18 | Bloquante | Proposée (QB-03) |
| **RB-11. Lire l'historique et les motifs de refus** | Oui | Sa propre offre | Non | Non | Idem RB-07 | RG-REC-13, 14 | CT-RB-07 | Majeure | Proposée |
| **RB-12. Modifier ou supprimer** une ligne d'historique, une note, une trace du journal | **Personne** | Personne | Personne | Personne | **Base** : modification et suppression refusées pour tous | RG-REC-14, 20 | CT-RB-22, 48 | Majeure | Proposée |
| **RB-13. Ajouter une note d'entretien** | Oui | Sa propre offre | Non | Non | **API** : carte en colonne active ; 2 000 caractères ; auteur et horodatage serveur ; texte traité comme du texte | RG-REC-20 | CT-RB-24 | Bloquante | Proposée |
| **RB-14. Lire les notes** | Oui | Sa propre offre | **Non** | **Non, même interlocuteur** | **API** : appel **distinct**, jamais avec la liste ; **Base** : table à part, règles plus strictes ; absentes du PDF, du journal, des statistiques, de la recherche | RG-REC-20, 24 | CT-RB-21, 23 | **Bloquante** | Proposée (CDC §7.3) |
| **RB-15. Déposer ou remplacer un CV** | Oui | Sa propre offre | Non | Non | **API** : PDF reconnu par son contenu, 2 Mo, nom généré ; ancien fichier supprimé ; lien `https` sans identifiants | RG-REC-18 | CT-RB-27 à 29 | Majeure | Proposée |
| **RB-16. Ouvrir un CV** | Oui | Sa propre offre | Non | Non | **API** : adresse temporaire créée après contrôle ; **Base et stockage** : aucune lecture directe ; pièce jointe, `no-store` | RG-REC-18 | CT-RB-25, 26 | **Bloquante** | Proposée |
| **RB-17. Planifier, réaliser, annuler un entretien** | Oui | Sa propre offre | Non | Non | **API** : statut relu ; instant futur ; 1 à 5 interlocuteurs actifs | RG-REC-23, 25 | CT-RB-33 | Majeure | Proposée |
| **RB-18. Liste des interlocuteurs** | Oui | Oui (offre rattachée) | Non | Non | Service dédié : identifiant, nom, prénom, service, actifs ; **exception à D-006 à consigner** | RG-REC-24 | CT-RB-31 | Majeure | Proposée (QRB-02) |
| **RB-19. Avertissement d'absence d'un interlocuteur** | Oui | Oui (offre rattachée) | Non | Non | Calculé **uniquement** dans la planification ; **jamais le type** ; demande en attente ignorée ; **aucun service autonome** | RG-REC-24 ; RG-GTA-85, D-044 | CT-RB-32 | **Bloquante** (art. 9) | Proposée (QRB-03) |
| **RB-20. Calendrier et rappel des 7 jours** | Tous | Ses offres | Non | Non (même interlocuteur) | Filtre par rattachement côté serveur ; stories : nombres seulement | RG-REC-26 ; D-066 | CT-RB-30, 42 | Majeure | Proposée |
| **RB-21. Voir la fiche d'onboarding** | Oui | Sa propre offre | Non | Non | Contenu de RG-REC-30 ; **ni e-mail (manager), téléphone, CV, notes, motif** | RG-REC-30 | CT-RB-34, 35 | Majeure | Proposée |
| **RB-22. Cocher une tâche** | « Accueil RH » (+ dépannage) | Tâches 2 à 6 | Non | Non | **API** : droit par tâche ; auteur et date serveur | RG-REC-31 | CT-RB-34 | Bloquante | Proposée (QB-07) |
| **RB-23. Exporter le PDF d'onboarding** | Oui | Sa propre offre | Non | Non | **API** : mêmes droits que l'écran ; contenu minimal ; **non conservé** ; trace | RG-REC-33 | CT-RB-36 | Majeure | Proposée |
| **RB-24. Créer le collaborateur et son compte** (D-071) | **Oui : actif, vue RH, une fois par fiche** | **Non** | Non | Non | **API**, dans l'ordre : session ; rôle et statut relus ; vue RH ; origine et confirmation ; fiche d'onboarding « Intégré » sans collaborateur ; **valeurs reçues ignorées sauf le formulaire** (identifiant, profil = COLLABORATEUR, manager et poste de l'offre, date d'embauche = arrivée) ; contrôles de l'import ; **puis seulement** la clé de service (D-049) ; une opération tout ou rien ; unicité en base. **Base** : aucune écriture directe. **Plancher du SMIC (CDI, CDD) contrôlé côté serveur : voir 11.8** | D-071 ; PB-12 ; RG-REC-49 à 51 | CT-RB-53 à 62, 67, 70 à 72 | **Bloquante** | **Décidée (D-071)** ; garde-fous Proposés |
| **RB-25. Formulaire prérempli** (e-mail du candidat, date de naissance, salaire, soldes) | Oui (vue RH) | Non | Non | Non | Le service de préremplissage refuse tout autre rôle ; **aucun champ** de naissance ou de salaire sur la fiche candidat | D-071 ; RG-REC-17 | CT-RB-64, 65 | Majeure | Proposée |
| **RB-26. Compte de connexion créé** | Système, via RB-24 | — | — | — | Mot de passe initial = mot de passe de démo (RG-GTA-29, D-047), **variable Vercel**, jamais affiché, jamais journalisé ; compte inactif jusqu'à la date d'arrivée (D-014) | RG-GTA-29 | CT-RB-63 | Bloquante | Proposée (QRB-14) |
| **RB-27. Fiche collaborateur créée : reprise du recrutement** | — | — | — | — | Ne reprend **ni CV, notes, motif, source, téléphone, compétences déclarées** ; aucune référence au recrutement visible de la ligne hiérarchique | D-071 | CT-RB-64 | Majeure | Proposée |
| **RB-28. Statistiques de recrutement** (D-267 : page « People analytics », onglet Recrutement ; l'ancienne adresse redirige) | Oui (vue RH) | Non (nombre de cartes par colonne de **ses** offres seulement) | Non | Non | **API** : agrégats seuls, aucun nom | RG-REC-35 | CT-RB-39 | Majeure | Proposée |
| **RB-29. Exporter ou rechercher des candidats** | **Non** | Non | Non | Non | Aucun service d'export ni de recherche ; tables du module absentes de la liste fermée de l'export Excel | S-REC-19 ; PV-04, PV-05 | CT-RB-40, 41 | **Bloquante** | Proposée |
| **RB-30. Clôture automatique des cartes** (offre Pourvue ou Annulée) | Système | — | — | — | Auteur « Système, déclenché par X » ; motif non sélectionnable à la main | RG-REC-15 | CT-RB-19 | Majeure | Proposée (QB-12) |
| **RB-31. Lire le journal du module** | Oui | Non | Non | Non | **API** + **Base** : RH_ADMIN actif ; aucune donnée de candidat dans les accès refusés | RG-REC-40 | CT-RB-48 | Majeure | Proposée |
| **RB-32. Lecture ou écriture directe** des tables et du stockage du module | Aucune écriture directe | Lecture limitée à sa propre offre si QRB-01 B ; aucune écriture | Non | Non | **Base** : RLS sur **toutes** les tables (P-05) ; stockage sans règle publique ; temps réel désactivé | P-05 ; PB-07 | CT-RB-43 à 45 | **Bloquante** | Proposée (QRB-01) |
| **RB-33. Freelances 1015 (RH_ADMIN) et 1096 (MANAGER)** | Mêmes droits (D-033) ; actions tracées ; création de collaborateur : QRB-13 | Idem si rattaché | — | — | Aucune restriction nouvelle sans décision | D-033 | CT-RB-50, 69 | Majeure (risque à signaler) | Proposée (QRB-08, QRB-13) |
| **RB-34. Décision automatisée** | — | — | — | — | Aucun score, tri ni appel à une IA avec une donnée de candidat | RG-REC-27 | CT-RB-51 | Majeure | Proposée |
| **RB-35. Offre de contrat en PDF** | Oui, ses offres (D-206), carte « Offre envoyée » ou « Intégré », contrat de travail | Non | Non | Non | **API** : droit relu depuis la carte ; refus neutre tracé ; export tracé sans donnée du candidat ; ni e-mail, ni téléphone, ni CV, ni notes ; fichier non conservé | RG-REC-119 | tests/offre-contrat-d281.test.ts | Majeure | Validée (D-281) |
| **RB-36. Messages au candidat selon l'étape** | Oui (vue RH, fiche modifiable) | Non | Non | Non | **Écran** : texte calculé dans le navigateur à partir de la fiche déjà autorisée ; ni note, ni appréciation, ni motif ; aucun envoi par l'application | RG-REC-120 | tests/modeles-messages-d282.test.tsx | Mineure | Validée (D-282) |
| **RB-37. Suivi d'intégration 30-60-90 (D-291)** | Oui (vue RH) : jalons, réponses et commentaire du questionnaire ; marque J+60 / J+90 | Non (D-248) | La personne recrutée : **répond à SON questionnaire**, une fois, à partir de J+30 (onboarding retrouvé par l'identifiant de session) ; ne revoit pas ses réponses | Non | Réponses = avis personnel : RH seulement, **jamais le manager** ; journal `questionnaire_integration` sans réponses ni commentaire (RG-REC-40) ; tables à RLS fermée, écriture par fonctions SQL | RG-REC-124, RG-REC-127 (vigilance « À surveiller », RH seulement, sans score, D-294) | tests/suivi-integration-droits, onboarding-suivi-90j-sql, vigilance-integration-d294 | Majeure | Proposée |
| **RB-38. Envoi d'un message au candidat (D-293)** | Oui (vue RH, gestionnaire de l'offre, D-206) : modèles RG-REC-120 modifiables, envoi, invitation .ics | Non | Non | Non | Destinataire et contenu relus par le serveur ; e-mail du candidat = donnée personnelle utilisée pour la finalité du recrutement ; échange tracé sans le texte (RG-REC-114) ; boîte de démonstration à RLS fermée ; aucune clé dans le dépôt | RG-REC-126 | tests/messages-candidat-d293 | Majeure | Proposée |

### 7.3 Cas particuliers

- **Supérieur du manager rattaché (1094 pour 1002)** : voit toute la ligne de 1002 (D-006) mais **aucun candidat** de ses offres ; le RH_ADMIN peut lui réaffecter l'offre (tracé).
- **Interlocuteur d'un entretien (1004)** : aucun droit sur le candidat, l'entretien ni les notes (QB-17).
- **Collaborateur créé par D-071** : inactif jusqu'à la date d'arrivée ; un réimport ne le supprime pas (RG-GTA-28 point 4).
- **1015** : lit tous les candidats et peut créer des comptes (risque R-RB-01 et R-RB-21, à citer dans le rapport).

## 8. Module C — Entretiens et performance (CDC §8)

_À compléter._ **Compléments 16/12/2026 : voir 11.12 (agenda commun, relance, Pilotage, rappels, PDF de succession, créneaux, mesure des objectifs).** **Compléments 19-21/11/2026** : campagnes modifiables et annulables, suivi, relance, potentiel en lot, « non positionnés » : voir **11.6 et 11.7**. Évaluations, note globale, potentiel, 9-box : jamais accessibles à un COLLABORATEUR (§8.5) ; formulaire signé non modifiable (§8.3) ; personne n'évalue son propre entretien (**Validée, D-031**) ; inactifs exclus des campagnes (**Validée, D-024**) ; entretiens des collaborateurs sans manager conduits par le RH_ADMIN désigné (**Validée, D-023, D-029**).

## 9. Exports PDF (CDC §11)

_À compléter._ Chaque export applique les mêmes droits que l'écran d'origine.

## 10. Rectifications D-053 (Q-16) : correction d'avertissements, vues, recherche, export Excel

> Mise à jour du 18/11/2026 (étape 2 du circuit). Détail, risques, questions QD-01 à QD-22 et cas de contournement CT-COR, CT-VUE, CT-REC, CT-EXP : **`docs/rgpd/rectifications-d053.md`**. Toutes les lignes sont **Proposées** (rien n'est codé avant validation, D-053).

### 10.1 Principes propres à ces rectifications

| N° | Principe | Gravité si non respecté | Statut |
|---|---|---|---|
| PV-01 | **Une vue n'est pas un droit** : la vue active (RH, manager, collaborateur) ne peut que **réduire** le périmètre ; elle est conservée **côté serveur** et **revalidée à chaque requête** contre le rôle relu en base (P-02). Jamais dans l'adresse, un champ caché, un cookie cru tel quel ou les « métadonnées utilisateur ». | Bloquante | Proposée |
| PV-02 | Changement de vue par **POST** avec contrôle de l'origine, jamais par lien ; vue non autorisée → refus neutre, vue inchangée. | Majeure | Proposée |
| PV-03 | Les **écritures réservées au RH** exigent la **vue RH active** en plus du rôle RH_ADMIN réel (QD-07). | Majeure | Proposée |
| PV-04 | **Recherche et export** : périmètre appliqué **dans la requête** à la base, jamais filtré après coup ni dans le navigateur ; réponse **identique** pour « hors périmètre » et « inexistant » ; on ne cherche et ne filtre que sur des colonnes que le rôle peut voir. | Bloquante | Proposée |
| PV-05 | **Export** : fichier recalculé par le serveur (même requête que l'écran), colonnes comparées à une liste autorisée par rôle, **jamais conservé**, trace obligatoire, cellules de texte protégées contre les formules. | Bloquante | Proposée |

### 10.2 Droits par action

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **COR-01. Corriger un avertissement** d'un rapport d'import | Oui (actif), **sauf** une fiche qui le concerne (autre RH_ADMIN) ; colonnes visées seulement ; motif obligatoire pour salaire, profil, e-mail, manager | Non | Non | **API** : rôle et statut relus ; avertissement existant, non déjà corrigé, rapport conservé ; fiche relue dans l'avertissement (jamais dans la requête) ; contrôle d'actualité de la valeur actuelle ; mêmes contrôles de valeurs que l'import ; fiche, marque « Corrigé » et traces en une seule opération ; atomique. **Base** : aucune écriture directe. | D-031, D-036 (esprit), INC-03, I-08 | CT-COR-01 à 13 | Bloquante | Proposée (QD-01 à QD-05) |
| **COR-02. Consulter les traces de correction** (avant/après) | Oui ; salaire et date de naissance masqués par défaut | Non | Non | **API** + **Base** : lecture réservée aux RH_ADMIN actifs ; valeurs sensibles dans le journal des modifications sensibles seulement | CDC §11 | CT-COR-05, 06 | Majeure | Proposée |
| **COR-03. Modifier ou supprimer** une trace de correction ou un rapport | Non | Non | Non | **Base** : modification et suppression refusées pour tous | I-08 | CT-COR-06 | Majeure | Proposée |
| **VUE-01. Changer de vue** | Vues autorisées : RH, collaborateur, manager si subordonné actif | Manager, collaborateur | Collaborateur seulement | **API** : vues autorisées recalculées en base ; `POST` + origine ; vue demandée parmi les autorisées, sinon refus neutre | PV-01, PV-02 | CT-VUE-01 à 04, 07, 10, 12 | Bloquante | Proposée (QD-06 à QD-09) |
| **VUE-02. Lecture selon la vue active** | Vue RH : tous ; vue manager : sa ligne ; vue collaborateur : soi | Vue manager : sa ligne + soi ; vue collaborateur : soi | Soi | **API** : périmètre = le plus petit entre rôle réel et vue ; vue revalidée à chaque requête ; bascule automatique si le rôle change | P-02, P-04 | CT-VUE-05, 08, 09 | Bloquante | Proposée |
| **VUE-03. Écriture réservée au RH** (import, incohérences, correction d'avertissement, annulation d'absence par le RH, délégation, export RH) | Oui **si vue RH active** | Non | Non | **API** : rôle réel RH_ADMIN **et** vue RH active | PV-03 | CT-VUE-06, 11, CT-EXP-11 | Majeure | Proposée (QD-07) |
| **REC-01. Rechercher un collaborateur** (accueil) | Toute l'entreprise (actifs ; inactifs avec filtre) | Sa ligne complète (D-006) + lui-même, actifs (D-032) | **Aucune recherche** (champ absent, service refusé) | **API** : rôle et vue relus ; périmètre dans la requête ; champs interrogeables : nom, prénom, identifiant, poste (e-mail pour RH_ADMIN) ; 2 caractères minimum, 10 résultats, 60 par minute ; réponse seule `identifiant, nom, prénom, poste, service` | D-006, D-024, D-032, D-052 | CT-REC-01 à 13 | Bloquante | Proposée (QD-11 à QD-14) |
| **REC-02. Ouvrir profil, dossier, poste depuis un résultat** | Tous | Sa ligne | Soi | **API** : chaque page recontrôle le périmètre ; refus **identique** pour hors périmètre et inexistant | P-04, P-07 | CT-REC-09, 10 | Bloquante | Proposée |
| **EXP-01. Exporter un tableau en Excel** | Oui (vue RH) : toute l'entreprise, filtres de l'écran, colonnes autorisées | Oui : sa ligne, colonnes courantes seulement (QD-17) | **Non** | **API** : rôle, vue, périmètre et filtres recalculés ; colonnes demandées comparées à la liste autorisée (refus de tout l'export sinon) ; 5 000 lignes, 5 exports par 10 minutes ; fichier non conservé ; trace écrite avant l'envoi | PV-04, PV-05 | CT-EXP-01 à 15 | Bloquante | Proposée (QD-16 à QD-21) |
| **EXP-02. Colonnes exclues de tout export** | Salaire, date de naissance, profil d'accès, commentaires et motifs ; type « Maladie » remplacé par « Absent(e) » | Idem + e-mail, contrat, soldes, type d'absence (« Absent(e) ») | — | **API** : liste fermée côté serveur | `absences.md` §3, D-038 | CT-EXP-03, 05, 07 | Bloquante | Proposée (QD-16, QD-19) |
| **EXP-03. Protection contre les formules** | Cellules de texte commençant par `=`, `+`, `-`, `@`, tabulation, retour chariot (après retrait des espaces et caractères invisibles) préfixées d'une apostrophe ; nombres écrits comme nombres ; aucun lien externe ni macro | Idem | — | **API** : appliquée à **toutes** les colonnes de texte | `import-csv.md` §7.2 | CT-EXP-06 | Majeure | Validée en principe (D-026 QR-05) ; extension : Proposée |
| **EXP-04. Consulter le journal des exports** | Oui | Non | Non | **API** + **Base** : lecture réservée aux RH_ADMIN actifs ; contenu : qui, quand, tableau, colonnes, nombre de lignes, filtres par code, résultat ; ni contenu ni noms | CDC §11 | CT-EXP-08 | Majeure | Proposée (QD-22) |
| **EXP-05. Modifier ou supprimer** une trace d'export | Non | Non | Non | **Base** : refus pour tous | RG-GTA-30 | CT-EXP-08 | Majeure | Proposée |
| **EXP-06. Exporter les journaux** (modifications sensibles, absences, exports), le rapport de correction | Non | Non | Non | **API** : aucun service d'export pour ces tables | `import-csv.md` §5.2 | CT-EXP-13 | Bloquante | Proposée |

### 10.3 Cas particuliers

- **Aucun RH_ADMIN du fichier remis n'a de subordonné** : la vue manager d'un RH_ADMIN ne se teste que sur une copie fictive (CT-VUE-10).
- **Le valideur d'une absence ne dépend jamais de la vue** (RG-GTA-72) : changer de vue ne fait ni gagner ni perdre le droit de valider ; la validation se fait en vue manager.
- **Les inactifs** restent hors de la recherche et des exports d'un MANAGER (D-024, D-032).

## 11. Tableau de bord manager (CDC §5.4, RG-GTA-114 à 129)

> Mise à jour du 18/11/2026 (étape 2 du circuit, D-065 / Q-20). Détail, minimisation par bloc, risque de déduction d'une maladie, risques R-TB-01 à 11, positions sur QTB-01 à 09, questions QTR-01 à 03 et cas **CT-TB-01 à 40** : **`docs/rgpd/tableau-de-bord-manager.md`**. Toutes les lignes sont **Proposées**, sauf points déjà validés cités. « RH_ADMIN » = en vue manager (s'il a un subordonné actif). **Mise à jour du 21/11/2026 (D-103, D-104)** : la vue RH a désormais **son propre tableau chiffré** (parties 11.4 et suivantes), qui **remplace** l'ancienne option « QTB-04 option A » ; les mises à jour suivantes (tiroir de Jules, campagnes, potentiel en lot, SMIC, onboarding, calendrier des absences) sont en 11.5 à 11.11.

### 11.1 Principes propres au tableau de bord

| N° | Principe | Gravité si non respecté | Statut |
|---|---|---|---|
| PT-01 | **Aucun droit nouveau** : le tableau ne montre que ce que la ligne hiérarchique permet déjà (D-006). Plafond : jamais d'inactif (D-024, D-032), jamais le manager dans ses indicateurs (QTB-07). | Bloquante | Plafond **Validée (D-006, D-024, D-032)** ; reste Proposée |
| PT-02 | **Filtre de périmètre appliqué par le serveur** (deux valeurs seulement) ; la ligne complète n'est jamais envoyée pour être masquée dans le navigateur. | Majeure | Proposée |
| PT-03 | **Réponse construite par liste blanche** de champs ; **aucun champ de type d'absence**, de date de saisie, de statut, de valideur dans les blocs « absents » et « jours d'absence ». | Bloquante (art. 9) | Type : **Validée (D-042, D-051)** ; reste Proposée |
| PT-04 | **Liste des absents et total du mois calculés à partir de la même sélection** : aucun écart qui révélerait une maladie. Pas de seuil de taille d'équipe, pas de plafond d'affichage. | Bloquante | Proposée (QTR-03) |
| PT-05 | **Rien n'est stocké ni mis en cache partagé** : réponses « privé, ne pas conserver », aucune table de copie du tableau. | Bloquante | Proposée |
| PT-06 | **Aucune fonction de base** du tableau de bord ne reçoit l'identifiant du manager ; identité = session. | Bloquante | Proposée |

### 11.2 Droits par action

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **TBM-01. Ouvrir le tableau de bord** | Si vue manager active et subordonné actif ; sa ligne seulement | Oui (vue manager) | **Non** | Session, rôle, statut, vue relus ; sinon refus neutre sans donnée | RG-GTA-98, 114 ; PV-01 | CT-TB-01, 02, 03, 32 | Bloquante | Proposée |
| **TBM-02. Choisir le périmètre** « Mes équipes / Toute ma ligne » | Idem | Oui, si les deux diffèrent | Non | Deux valeurs seulement ; toute autre valeur, identifiant ou service → refus ; filtre côté serveur | RG-GTA-115 ; PT-02 | CT-TB-04, 05, 06, 07 | Bloquante | Proposée (QTB-01) |
| **TBM-03. Effectif** | Sa ligne | Équipe (actifs, sans lui) | Non | Nombres seulement | RG-GTA-116, 117 | CT-TB-08, 09, 10, 11 | Majeure | Proposée |
| **TBM-04. Alertes : demandes en attente** | Idem | Nombre et date d'envoi de la plus ancienne ; ni Maladie, ni ses demandes | Non | Même nombre que la liste | RG-GTA-118 | CT-TB-13, 21 | Majeure | Proposée |
| **TBM-05. Alerte « solde négatif »** nominative | Idem | Équipe choisie, salariés actifs, sans lui ; **jamais** dans stories, rappels, notifications, exports | Non | Prénom, nom, CP ou RTT, valeur ; aucune cause | RG-GTA-118 ; D-017 | CT-TB-24, 36 | Majeure | **Proposée (QTB-08, QTR-02)** ; visibilité du solde **Validée (D-017)** |
| **TBM-06. Demandes à valider** (Valider / Refuser) | Celles dont il est valideur ; pas de Maladie en vue manager | Celles dont il est valideur, jamais Maladie, jamais les siennes | Non | Contrôles d'ABS-06 à ABS-08 ; indépendant du filtre | RG-GTA-119 ; D-031, D-051 | CT-TB-03, 13, 20, 21, 22 | Bloquante | Auto-validation **Validée (D-031)** ; Maladie **Validée (D-051)** ; reste Proposée |
| **TBM-07. Absents de la semaine** | Sa ligne | Périmètre choisi ; « Absent(e) », dates, matin / après-midi | Non (QR-21) | Absences validées ; réponse **sans** type, statut, date de saisie, identifiant de demande ; navigation bornée (12 mois si QTR-01) | RG-GTA-120, 123 | CT-TB-12, 15, 16, 19 | Bloquante (Maladie) | « Absent(e) » **Validée (D-042, D-051)** ; reste Proposée |
| **TBM-08. Jours d'absence du mois** | Sa ligne | Total seul par personne (y compris 0 j) | Non | Même sélection que TBM-07 ; aucun détail, aucun compteur | RG-GTA-121, 123 | CT-TB-14, 17, 18 | Bloquante (Maladie) | Proposée (QTB-03, QTB-06) |
| **TBM-09. Solde moyen** (CP, RTT) | Sa ligne | Deux moyennes + nombre de salariés ; sans lui ; pas de seuil | Non | Aucun solde individuel envoyé | RG-GTA-122 ; D-017 | CT-TB-23 | Majeure | Proposée (QTB-02, QTR-03) |
| **TBM-10. Exporter « absents » et « jours d'absence »** | Oui (sa vue) | Oui, colonnes **fixées par le serveur**, aucun paramètre de colonnes | **Non** | Contrôles d'EXP-01 ; colonne reçue → refus entier ; vide → refus ; trace avant envoi ; fichier non conservé | RG-GTA-125 ; PV-05 | CT-TB-01, 26, 27, 28, 40 | Bloquante | Règles et droits **Validés (D-054, D-059)** ; reste Proposée |
| **TBM-11. Lecture directe** des tables, vues et fonctions du tableau | Selon ses droits | **Aucune** table d'absence ; fonction sans identifiant en paramètre | Non | RLS (P-05) ; vues *security_invoker* sans colonne « type » ; pas de temps réel | PA-06 ; PT-06 | CT-TB-30 | Bloquante | Proposée |
| **TBM-12. Mise en mémoire et journaux techniques** | — | — | — | En-têtes « privé, ne pas conserver » ; aucun nom, solde ni type dans adresses et journaux | P-10 ; PT-05 | CT-TB-29, 31 | Bloquante | Proposée |
| **TBM-13. Journal** : consultation, accès refusé, export | Lit les traces d'export et de refus | Aucune lecture | Aucune | Consultation **non tracée** ; export et accès refusé tracés (auteur, vue, bloc, motif en code, aucun contenu) ; conservation 1 an ; non modifiable | `tableau-de-bord-manager.md` §6, QD-22 | CT-TB-28 | Majeure | Proposée |
| ~~**TBM-14. Tableau de bord de la vue RH** (conditionnel, option A)~~ | **REMPLACÉ PAR RG-TBRH (NC-TBRH-05, D-103, D-104)** : plus de tableau RH nominatif ni filtrable par service ; voir **TBRH-01 à TBRH-12** (partie 11.4) | Non | Non | Voir TBRH-01 | ~~RG-GTA-127~~ (remplacée) | ~~CT-TB-39~~ (caduc) ; voir CT-TBRH-01 à 30 | Majeure | **Remplacée** (D-104 : QTBRH-06, option A, à confirmer) |

### 11.3 Cas particuliers

- **Risque de déduction d'une maladie** : accepté comme risque résiduel, parades obligatoires (même source, total seul, pas de date de saisie, même apparence, navigation 12 mois). Détail et pistes écartées : `tableau-de-bord-manager.md` partie 3.
- **Équipe d'une seule personne** (1021, 1077, 1096, 1098) : la moyenne est son solde, déjà visible (D-017). Aucun seuil.
- **1096 (freelance, MANAGER)** : mêmes limites ; risque R-ABS-01 conservé (R-TB-09).

> **Mises à jour des 19 à 21/11/2026 (11.4 à 11.11).** Toutes les lignes ci-dessous sont **Proposées** : D-098, D-101, D-103 et D-104 sont des « réponses par défaut à confirmer » par l'équipe. Là où le code existe, il a été **relu en lecture seule** (mention « Code relu »). Une mention « À vérifier » signale un point que je n'ai pas pu confirmer en lisant les services.

### 11.4 Tableau de bord RH (RG-TBRH-01 à 16, D-103, D-104) : remplace RG-GTA-127

Détail, seuil de 5, déduction de la Maladie, journal, débit et cas **CT-TBRH-01 à 30** : `docs/rgpd/tableau-de-bord-manager.md`, section « Tableau de bord RH ». **CT-TB-39 est caduc** (NC-TBRH-05). **Code relu** : `src/lib/tableau-de-bord-rh/services.ts`.

| Ressource / action | RH_ADMIN en vue RH | RH_ADMIN en vue manager ou collaborateur | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|---|
| **TBRH-01. Ouvrir le bloc « Où en est l'entreprise ? »** (accueil vue RH, sous « Mes tâches ») et lire **chacune des 6 cartes** | Oui | **Non** | **Non** | **Non** | Pour **chaque carte** (un appel par carte, pas seulement pour la page) : rôle relu en base = RH_ADMIN **et** vue active relue côté serveur = RH ; vue absente = collaborateur = refus | RG-TBRH-01, 15 ; PV-01 | CT-TBRH-01 à 05 : 1091 en vue manager puis collaborateur ; 1002 ; 1004 ; appel direct à chaque carte | Bloquante | Proposée (D-103, D-104). **Code relu : conforme** (contrôle 1 de `controler`) |
| **TBRH-02. Refus tous identiques** | Même réponse | Même réponse | Même réponse | Même réponse | Un seul code, un seul message (« Oups, cette page n'est pas pour toi. »), une seule forme, que la cause soit le rôle, la vue, une carte inexistante, une donnée exclue ou un paramètre en trop | NC-TBRH-03 ; PB-08 | CT-TBRH-06 : comparer octet par octet les refus des 5 causes | Majeure | Proposée (D-104). **Code relu : conforme** (une seule valeur « refuse ») ; la réponse « limite » n'est renvoyée qu'à un RH_ADMIN en vue RH |
| **TBRH-03. Seuil de 5** (répartition service et contrat, taux d'absence, absents aujourd'hui) | Modalités de moins de 5 regroupées dans « Autres (effectifs réduits) » ; population de moins de 5 : « Non applicable » (taux **et** absents) | — | — | — | Regroupement **avant** la construction de la réponse ; **aucun** champ « masquées » ni chiffre caché dans la réponse ; sous 5, aucune absence n'est même lue | RG-TBRH-05 à 08 ; QTBRH-04 | CT-TBRH-07 à 13 : lire la réponse brute, pas l'écran | Bloquante (art. 9, petits effectifs) | Proposée (D-104). **Code relu : conforme** |
| **TBRH-04. Contenu des réponses** | Nombres et libellés de modalités seulement | — | — | — | Liste blanche champ par champ : ni nom, ni identifiant, ni e-mail, ni type d'absence, ni jours d'absence, ni numérateur, ni dénominateur, ni taille de population, ni solde, salaire, potentiel, 9-box | RG-TBRH-07, 13 ; D-RH-3 | CT-TBRH-14, 16 à 19 | Bloquante | Proposée. **Code relu : conforme** |
| **TBRH-05. Absence : taux et « Absents aujourd'hui »** | Taux arrondi et un nombre, **jamais découpés par service** ; Maladie comptée sans être nommée | Non | Non | Non | Même source que le tableau manager (cohérence) ; jamais de type ; jour non ouvré signalé | RG-TBRH-07, 08, 14 ; D-042, D-044, D-051 | CT-TBRH-14, 15, 20 | Bloquante (art. 9) | Proposée (QTBRH-04) |
| **TBRH-06. Demander une donnée exclue** (par service, croisé, solde, salaire, potentiel, 9-box, type) | **Refusé et tracé** | Refusé | Refusé | Refusé | Aucune route n'existe ; refus neutre, aucune donnée | RG-TBRH-13 | CT-TBRH-20 à 24 | Bloquante | Proposée. **Code relu : conforme** (liste d'exclusions et code « exclue ») |
| **TBRH-07. Export, période libre, comparaison N-1** | **Refusé** | Refusé | Refusé | Refusé | Aucune route d'export ; date = celle du serveur ; tout paramètre (période, mois, date, identifiant, type, vue) refusé | RG-TBRH-03, 13 | CT-TBRH-25, 26 | Bloquante | Proposée. **Code relu : conforme** (« parametre ») |
| **TBRH-08. Limite de débit** | 30 lectures par minute et par session ; au-delà « Réessaie dans un instant. » sans donnée | — | — | — | Compteur atomique côté serveur | QTBRH-05 ; NC-TBRH-04 | CT-TBRH-27 : 31 lectures en une minute | Mineure | Proposée (D-104). **Code relu : conforme** |
| **TBRH-09. Journal** | Lit les traces de refus | Aucune lecture | Aucune | Aucune | Tracés : refus d'accès, appels aux données exclues, dépassements de débit (une trace par minute au plus). **Jamais** : valeur, chiffre, nom. Consultation autorisée **non tracée**. Conservation 1 an. Non modifiable | NC-TBRH-02 ; TBM-13 | CT-TBRH-28 | Majeure | Proposée. **Code relu : conforme** (la trace ne reçoit que auteur, carte, code) |
| **TBRH-10. Mémoire et copies** | — | — | — | — | `Cache-Control: private, no-store` ; aucune table de copie ; calcul à chaque affichage ; en cas d'erreur d'une carte : « Cette carte est momentanément indisponible. » sans chiffre partiel | RG-TBRH-12, 15 ; PT-05 | CT-TBRH-29, 30 | Bloquante | Proposée. **À vérifier** (en-têtes de la réponse : hors des services relus) |
| **TBRH-11. Carte d'un module retiré** | Absente (pas de « 0 ») | — | — | — | Carte non disponible = refus « inconnue » si on l'appelle | RG-TBRH-02, 12 | CT-TBRH-04 | Mineure | Proposée. **Code relu : conforme** |
| **TBRH-12. Demandes en attente** | Restent dans « Mes tâches », pas dans le tableau RH | — | — | — | Aucun nombre de demandes ni de Maladie dans le tableau RH | D-103 | CT-TBRH-18 | Majeure | Proposée |

**Cas particuliers.** (1) Risque résiduel D-RH-4 (différence entre deux jours d'ouverture) **accepté** et à citer dans le rapport. (2) Un RH_ADMIN en **vue manager** (s'il a un subordonné) garde le tableau manager de **sa ligne** seulement (TBM-01). (3) Les candidats par étape n'ont pas de seuil (Q-TBRH-02 option A, candidats fictifs) ; **en production, un seuil serait à rediscuter**.

### 11.5 Tiroir de Jules et mémoire locale (D-100, D-101)

Détail : `docs/rgpd/module-c-et-assistant.md` et l'avis « Tiroir Jules, mémoire locale et accompagnement ». **Code relu** : `src/lib/assistant/memoire.ts` (logique du navigateur, sans accès aux données).

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle attendu | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **JUL-01. Ouvrir le tiroir** (en-tête, toutes les pages, raccourci « ? » hors champs de saisie) | Oui | Oui | Oui | Le tiroir **n'élargit aucun droit** : toute réponse de donnée est calculée par le serveur avec le **rôle et la vue** de la session ; le navigateur n'envoie qu'un **code de question** de la liste fermée proposée à cette personne | D-100, D-101 ; PB-02 | CT-AST : un COLLABORATEUR envoie à la main un code réservé au manager ou au RH ; un code inventé ; un texte libre dans le code | Bloquante | Proposée (D-101) |
| **JUL-02. Fil de l'onglet** (`sessionStorage`) | Oui | Oui | Oui | **Codes seulement** (jamais le texte tapé, jamais un texte de réponse) ; au rechargement le serveur **recalcule** le texte ; 20 entrées au plus ; tout texte écrit à la main dans le stockage est **ignoré et effacé** | D-101 ; ANO-QA-05 | Écrire à la main dans le stockage un texte, un code hors liste, un faux jeton | Majeure | Proposée. **Code relu : conforme** |
| **JUL-03. Questions récentes** (`localStorage`) | Oui | Oui | Oui | 10 au plus, **code + date**, 30 jours au plus ; écrites **seulement après une question posée** ; **jamais** une fiche sensible (maladie, salaire, candidature, entretien, performance, 9-box) ni une réponse de donnée : le **serveur déclare** si un code est mémorisable (défaut : non) | D-101 ; CT-AST-12 étendu | Poser une question « solde » puis relire le stockage ; un code non déclaré mémorisable est refusé | Majeure | Proposée. **Code relu : conforme** (`enregistrerRecente` refuse un code hors catalogue) |
| **JUL-04. Purge** : déconnexion (volontaire, expiration, compte inactif), changement de vue, changement de compte, bouton « Tout effacer » | Oui | Oui | Oui | **Jeton d'affichage aléatoire** (sans lien avec une identité) renouvelé à chaque connexion ; s'il change, ou si la vue change, **tout est purgé** ; stockage illisible = effacé | D-101 | Se déconnecter puis se reconnecter avec un **autre** compte sur le même navigateur : aucune question récente de l'ancien compte ; changer de vue RH vers manager | Majeure | Proposée. **Code relu : conforme pour le jeton et la vue** ; **À vérifier** : que **tous** les chemins de déconnexion appellent la purge |
| **JUL-05. « Y aller » et halo** | Seulement si la matrice l'autorise | Idem | Idem | Jules ne propose « Y aller » que vers un écran **permis à cette personne** ; le paramètre du halo est en **liste fermée**, retiré après usage, **sans effet sur les droits** : la page cible refuse comme d'habitude | D-101 | Forcer l'adresse d'un chemin interdit avec le paramètre de halo ; paramètre inventé | Majeure | Proposée |
| **JUL-06. « Qu'est-ce qui reste à faire en recrutement ? »** (intention RECRUTEMENT_A_FAIRE, D-270) | Vue RH seulement : demandes de recrutement en attente + tâches de **ses** offres (tri, refus à préciser, clôture proche ou dépassée) | Vue Manager seulement : comptes « Nouveau » et « Présélectionné » des offres **qui lui sont rattachées** | **Non** (réponse neutre) | Rôle + vue contrôlés **avant toute lecture** ; périmètre recalculé par `listeOffres` et `kanbanDe` ; **nombres et intitulés d'offre seuls**, jamais de nom ni de coordonnée de candidat ; **5 lignes au plus** ; **jamais conservée** (hors liste mémorisable) ; journal : code, rôle, vue, résultat. RH en vue Manager et toute vue Collaborateur : réponse neutre (ANO-CF-04) | D-270, RG-REC-07, D-238, D-244 | Collaborateur pose la question ; RH en vue Manager ; manager non rattaché (liste vide, rien sur l'offre d'un autre) ; rejeu par code (`rejouerParCode`) | — | Audité le 05/12/2026 : conforme (`module-c-et-assistant.md`) |

**Point d'attention.** La mémoire du navigateur reste une donnée **non fiable** (la personne ou un script peut la modifier) : la sécurité ne repose **jamais** sur elle, seulement sur le serveur. Sur un **poste partagé**, les 10 questions récentes survivent à la fermeture du navigateur jusqu'à 30 jours si la personne ferme sans se déconnecter (risque résiduel à citer dans le rapport).

### 11.6 Campagnes modifiables, annulables ; suivi de campagne ; relance (RG-ENT-21, 22, 24 ; D-097, D-098)

Détail : `docs/rgpd/module-c-et-assistant.md`. **Code relu** : `src/lib/entretiens/campagnes.ts`, `relances.ts`.

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **CAM-01. Modifier une campagne** | Oui (vue RH) : champs selon l'état (RG-ENT-21) | **Non** | **Non** | **API** : rôle et vue RH ; identifiant de campagne reçu = **forme opaque** puis relu en base ; état et champs modifiables **recalculés par la base** (début, type, population figés dès le lancement) ; ancienne et nouvelle valeur tracées ; **jamais** d'effet sur un entretien **Signé** | RG-ENT-21 ; RG-ENT-10 | 1043 appelle directement la modification ; 1091 envoie un nouveau type ou une nouvelle population sur une campagne lancée ; clôture dans le passé ; campagne annulée | Bloquante | Proposée (D-097). **Code relu : contrôle RH et refus tracé conformes** |
| **CAM-02. Supprimer une campagne** | Oui, **seulement si aucun entretien n'est commencé** | Non | Non | **API** : confirmation explicite **recalculée par la base** (nombres d'entretiens), appel sans confirmation refusé ; limitation de débit | RG-ENT-22 | 1091 supprime avec une confirmation périmée ou forgée ; suppression d'une campagne avec un entretien commencé | Bloquante | Proposée. **Code relu : conforme** |
| **CAM-03. Annuler une campagne** | Oui (vue RH) : motif **en liste fermée** + complément de 200 caractères au plus ; irréversible | Non | Non | **API** : motif comparé à la liste, confirmation recalculée ; les **Signés restent intacts** (PDF, historique, objectifs, 9-box) ; les entretiens non signés passent « Annulé » en **lecture seule** ; **aucune notification** (RG-ENT-22 prime sur RG-ENT-26) ; retrait des relances et rappels liés | RG-ENT-22 ; D-098 | Motif hors liste ; complément trop long ; 1046 (évaluateur) ou 1042 (évalué) tente d'écrire ou signer sur un entretien « Annulé » ; modification d'un Signé après annulation | Bloquante | Proposée (D-098). **Code relu : conforme pour le contrôle RH et le motif en liste** |
| **CAM-04. Motif et complément d'annulation** | Lit | **Non** | **Non** | Réservés au RH ; **absents** du journal, de l'assistant, des notifications, de la fiche de l'évalué et de l'évaluateur (ceux-ci voient seulement « Annulé ») | D-098 | 1042 et 1046 ouvrent l'entretien annulé et la réponse du serveur : aucun motif ; recherche de « motif » dans le journal | Majeure | Proposée. **À vérifier** (réponses côté évalué et évaluateur) |
| **CAM-05. Page de suivi d'une campagne** (statut des entretiens, évalués, évaluateurs, retardataires, managers incomplets) | Oui (vue RH) | **Non** (le manager voit ses entretiens ailleurs) | **Non** | **API** : rôle et vue RH avant toute lecture ; campagne inexistante = **même refus** que droit manquant ; **aucun contenu d'entretien**, aucune note, aucun potentiel, aucune évaluation globale : seulement personne, évaluateur, **statut**, retard | RG-ENT-12, 22 | 1043 et 1042 ouvrent l'adresse du suivi (id valide, id inventé : refus identiques) ; lire la réponse brute | Majeure | Proposée. **Code relu : conforme** (la réponse ne contient que noms, statuts, comptes, motif d'annulation) |
| **CAM-06. Relancer les évaluateurs en retard** | Oui (vue RH), **une relance par évaluateur et par jour**, depuis une campagne Clôturée | Reçoit (jamais ne déclenche) | Non | **API** : rôle et vue RH ; limitation de débit ; seconde relance du jour **ignorée** ; **aucun courriel** | RG-ENT-24 | 1043 appelle la relance en masse ; deux clics le même jour ; relance sur campagne annulée | Majeure | Proposée. **Code relu : contrôle RH et débit conformes** |
| **CAM-07. Lire une relance reçue** (carte « À faire maintenant ») | — | **Ses** relances seulement, en vue manager ou RH | Non (vue collaborateur : aucune) | Identité = **session** (`id_evaluateur` = moi) ; contenu = **nom de campagne et nombre** d'entretiens non signés, **jamais** un nom de personne évaluée ni un potentiel ; recomptée à la lecture ; disparaît si campagne annulée ; fenêtre de 14 jours | RG-ENT-24, 26 | 1044 lit la relance de 1046 en changeant d'identifiant ; 1042 (évalué) ne voit aucune relance le concernant | Majeure | Proposée. **Code relu : conforme** |

### 11.7 Potentiel en lot, page Talent et tableau « non positionnés » (RG-ENT-23, 25, 26 ; D-097, D-098)

**Code relu** : `src/lib/entretiens/lot-potentiel.ts`, `talents.ts`.

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu (API + base) | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **POT-01. Saisir le potentiel en lot** (récapitulatif puis confirmation unique) | Oui, **vue RH seulement**, 50 personnes au plus, valeurs 1 à 3 | **Non** | **Non** | **API** : rôle et vue RH aux **deux** temps ; le navigateur n'envoie que identifiant et valeur (tout le reste ignoré) ; anciennes valeurs, droit et personnes **recalculés** ; **jeton de confirmation à usage unique**, lié à l'auteur et au lot (rejeu refusé) ; limitation de débit (10 par minute) ; lot partiel : les lignes valides sont enregistrées, les refus listés | RG-ENT-23 ; D-098 | 1046 appelle le lot ; jeton rejoué ; jeton d'un autre lot ; lot de 51 lignes (refusé en entier) ; deux onglets ; lot où une personne figure deux fois | Bloquante | Proposée (D-098). **Code relu : conforme** |
| **POT-02. Lignes refusées du lot** | Rapport : sa propre ligne, inactif, freelance, stagiaire, hors 1 à 3, doublon, introuvable | — | — | **Sa propre ligne** : jamais d'ancienne valeur renvoyée, jamais saisissable (D-031) | RG-ENT-23 ; D-031, D-098 | 1095 inclut son propre identifiant ; consulter le récapitulatif pour lire sa propre valeur | Bloquante | Proposée. **Code relu : conforme** (ancienne valeur « non communiquée » pour soi) |
| **POT-03. Trace du lot** | Lit (journal) | Non | Non | Une trace **par personne** : auteur, date, identifiant du lot, personne, action ; **sans la valeur du potentiel** (l'avis RGPD prime sur RG-ENT-23 et CT-ENT-20) | D-098 ; S-ENT-11 | Lire la table de traces après un lot : aucune valeur | Majeure | Proposée. **À vérifier** (fonction de base de données `ent_saisir_potentiel_lot`, non relue) |
| **POT-04. Tableau des « non positionnés »** | Oui (vue RH) : toute l'entreprise évaluable ; colonne **Potentiel** (valeur) ; ligne cochable pour le lot | Oui (vue manager) : **sa ligne sans lui**, **jamais la valeur du potentiel** (« manquant » seulement) | **Jamais** (écran, données, appel direct) | **API** : même droit que la 9-box ; **le serveur n'envoie pas** le potentiel au manager (clé absente) ; **tout tri, filtre ou colonne visant le potentiel côté manager est refusé et tracé** ; population : actifs évaluables (hors freelances et stagiaires) ; colonnes jamais proposées : salaire, absences, santé, notes, commentaires | RG-ENT-25 ; D-098 | 1046 demande un tri ou filtre sur le potentiel ; 1046 lit la réponse brute : clé absente ; 1042 ouvre l'adresse ; RH en vue collaborateur ou manager : refus | Bloquante | Proposée. **Code relu : conforme** |
| **POT-05. Propre ligne du RH_ADMIN** | Affichée « non communiqué » seulement si son entretien signé manque ; **ni** la donnée manquante **ni** le potentiel ; non cochable | — | — | Rien ne trahit son potentiel | D-031 ; D-098 | 1091 cherche sa propre case, son rang ou son statut dans la réponse | Majeure | Proposée. **Code relu : conforme** |
| **POT-06. Aucune fuite vers la personne évaluée** | — | — | **Aucune** trace : ni potentiel, ni case 9-box, ni « non positionné », ni relance, ni action en masse la concernant (fiche, accueil, PDF, notifications, Jules) | Les réponses destinées au collaborateur ne contiennent aucun de ces champs ; aucune notification à l'annulation ni au lot | RG-ENT-26 ; D-098 | 1052 après un lot : fiche, accueil, PDF, tiroir de Jules, adresse directe du service | Bloquante | Proposée |

### 11.8 Création du collaborateur : plancher du SMIC (RG-REC-49 à 51)

Complète **RB-24** (partie 7.2). **Code relu** : `src/lib/recrutement/creation.ts`, `onboarding.ts`.

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **SMIC-01. Refus d'un salaire sous le plancher** (CDI et CDD) | Oui (vue RH, actif, une fois par fiche, hors 1015) ; **le plancher est recalculé par le serveur** (SMIC mensuel × taux d'activité) | **Non** | **Non** | **API** : le contrôle est dans le service (pas seulement dans le formulaire) ; **valeur du SMIC lue dans une table de paramètres unique et datée** ; un salaire égal au plancher est accepté ; **contrats exclus** : Stage, Alternance, Freelance (QB-24) ; contrôle **avant** la clé de service ; opération « tout ou rien » | RG-REC-49, 50 ; D-071 ; PB-12 | Envoyer à la main un salaire inférieur au plancher avec le formulaire modifié ; changer le taux d'activité après affichage ; salaire au centime sous le plancher | Majeure | Proposée. **Code relu : conforme** (`controlerCreation` renvoie le refus, `smicRefuse`) |
| **SMIC-02. Saisie en taux horaire** | Oui | Non | Non | Le serveur **recalcule** la conversion (jamais la valeur affichée par le navigateur) ; **seul le mensuel est conservé**, le taux horaire n'est **pas** conservé | RG-REC-51 | Envoyer un mensuel et un horaire incohérents ; vérifier la base : aucune colonne horaire | Majeure | Proposée. **Code relu : conforme sur le recalcul** ; **À vérifier** (non-conservation en base) |
| **SMIC-03. Trace du refus** | Lit (journal du module) | Non | Non | Trace « accès refusé » avec le **code d'action** (`collaborateur_creation_smic`), l'offre et la carte ; **jamais le montant saisi** (le salaire reste une donnée sensible) | RG-REC-50 ; PB-05 | Chercher le montant dans le journal et dans les journaux techniques | Majeure | Proposée. **Code relu : conforme** |

Le plancher est une donnée **publique** (pas personnelle) : l'afficher dans le message d'erreur est sans risque. Le **salaire saisi** reste soumis à RB-25 et à la liste des colonnes exclues des exports (EXP-02).

### 11.9 Liste des onboardings

**Code relu** : `src/lib/recrutement/onboarding.ts`, fonction `listeOnboardings`.

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **ONB-01. Liste des fiches d'onboarding** | Oui, **vue RH** : toutes | Oui, **vue manager** : celles de **ses** offres (hors brouillon) ; **pas** sa ligne hiérarchique (PB-01) | **Non** | **API** : refus tracé pour tout autre profil ou vue ; **le droit est relu pour chaque fiche** (même contrôle que la fiche : rattachement à l'offre), jamais déduit de la liste ; contenu de RG-REC-30 : **ni e-mail du manager, ni téléphone, CV, notes, motif** | RG-REC-30 ; PB-01, PB-03 | 1094 (supérieur de 1002) ouvre la liste : aucune fiche des offres de 1002 ; 1004 ouvre l'adresse ; MANAGER en vue collaborateur ; offre réaffectée : la fiche disparaît de la liste | Bloquante | Proposée. **Code relu : conforme sur le contrôle**; **À vérifier** : colonnes exactes de la réponse (liste blanche) |

### 11.10 Calendrier de la page « Mes absences »

**Code relu** : `src/lib/absences/calendrier.ts` (fonctions pures : jours ouvrés et fériés, aucune donnée de personne) ; `MesAbsencesClient.tsx` (le calendrier ne reçoit que les marques de **l'utilisateur connecté**).

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée | Contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|
| **CAL-01. Calendrier de la page Absences** | **Ses propres** absences seulement (même en vue RH) | **Ses propres** absences seulement (celles de l'équipe restent dans le tableau de bord, en « Absent(e) ») | **Les siennes** (type visible pour lui seul) | **Données de la personne seule** : la liste des marques est construite par le serveur à partir de **l'identité de la session** ; aucun identifiant de collaborateur n'est accepté ; **aucune absence d'un autre**, même « Absent(e) » | RG-GTA-51 à 58 ; PA-01 | Changer un identifiant ou un mois dans l'adresse ; lire la réponse brute : uniquement les absences de la session | Bloquante (art. 9) | Proposée. **Code relu : conforme** |
| **CAL-02. Choix de dates dans le calendrier** | Oui | Oui | Oui | Les dates cliquées ne sont que des **valeurs de départ** : le serveur **recalcule** durée, fériés, chevauchement, solde et droit de poser à l'envoi (bornes 2026-2027) | RG-GTA-54 à 58, 68 | Envoyer une durée ou un solde forgés ; dates hors bornes ; chevauchement | Majeure | Proposée. **Code relu : conforme** (commentaire de `nouvelle/page.tsx` ; calcul serveur) |

### 11.11 Principes ajoutés

| N° | Principe | Gravité si non respecté | Statut |
|---|---|---|---|
| PT-07 | **Un tableau agrégé ne contient jamais de petit effectif isolé** : le seuil de 5 est appliqué **avant** la construction de la réponse, et la réponse ne dit pas combien de modalités sont cachées. | Bloquante | Proposée (D-104) |
| PT-08 | **Une action en lot ou une annulation ne notifie jamais la personne concernée** et ne laisse ni valeur de potentiel ni motif dans une trace, un journal, une notification ou l'assistant. | Majeure | Proposée (D-098) |
| PT-09 | **La mémoire du navigateur n'est jamais une source de vérité** : elle ne contient que des codes d'une liste fermée, est purgée à chaque changement de compte, de vue ou de connexion, et ne conditionne aucun droit. | Majeure | Proposée (D-101) |

### 11.12 Module C et agenda commun : mises à jour du 16/12/2026 (D-478, D-492 à D-496, RG-CAL-01 à 05, RG-ENT-70 à 75)

**Code relu en lecture seule** : `src/lib/agenda/registre.ts`, `src/app/(app)/calendrier/page.tsx`, `src/lib/entretiens/campagnes.ts` (`relancerUnEvaluateur`), `pilotage-service.ts`, `rappels.ts`, `creneaux-service.ts`, `src/app/(app)/entretiens/succession/pdf/route.ts`. « RH » = RH_ADMIN en vue RH ; « Manager » = vue manager (RH_ADMIN comprise) ; le **rôle réel ne suffit jamais : c'est la vue active qui décide** (RG-GTA-98). Toutes les lignes sont **Proposées**.

| N° | Ressource / action | RH (vue RH) | Manager (vue manager) | COLLABORATEUR (et RH en vue collaborateur) | Contrôle serveur attendu | Règle | Cas de contournement à tester | Gravité | Statut / code relu |
|---|---|---|---|---|---|---|---|---|---|
| AGE-01 | Ouvrir l'agenda commun `/calendrier` | Oui | Oui | Oui (ses propres événements) | Session obligatoire ; vue, date et modules **revalidés** (valeur inconnue = défaut, bornes 01/01/2026 – 31/12/2027) ; l'agenda **n'écrit rien** | RG-CAL-01 à 03 | Adresse avec date hors bornes, module inconnu, vue inventée : retour aux valeurs par défaut sans erreur technique ; accès sans session : retour à la connexion | Mineure | Proposée. **Code relu : conforme** |
| AGE-02 | Absences **des autres** dans l'agenda (« Mon équipe ») | Entreprise, sur demande | Sa ligne, sur demande | **Jamais**, même avec `?equipe=1` | Le serveur calcule `equipe = (vue ≠ collaborateur) ET demande` ; les absences viennent du service des absences (« Absent(e) » **sans type ni motif**, RG-GTA-85, D-151) ; par défaut seulement **mes** absences | D-493, D-494 ; RG-CAL-04 | 1004 ou 1091 **en vue collaborateur** ajoute `?equipe=1` : aucune absence d'un autre ; 1004 en vue collaborateur ne voit pas le bouton « Mon équipe » ; lire la réponse : aucun type « Maladie » | **Bloquante** (art. 9 : une absence peut révéler une maladie) | Proposée. **Code relu : conforme** (`chargerAgenda` : `equipe && vue !== "collaborateur"`) |
| AGE-03 | Entretiens du module C dans l'agenda | Les siens : évaluateur en vue RH, évalué en vue collaborateur | Les siens (évaluateur) | Les siens (évalué) | Le fournisseur n'utilise que la liste d'entretiens déjà filtrée par RG-ENT-26 et RG-ENT-28 : **jamais son propre entretien en vue de gestion** ; l'événement porte un prénom-nom, une date, un nombre, **aucune note, aucun potentiel** ; le lien rouvre l'entretien et **les droits sont relus à l'ouverture** | RG-CAL-03 ; RG-ENT-28 | Modifier l'identifiant dans `?ouvrir=` d'un entretien d'un autre : refus neutre ; lire la réponse brute de l'agenda : aucun champ d'évaluation | Majeure | Proposée. **Code relu : conforme** |
| AGE-04 | Entretiens de recrutement dans l'agenda | Ceux où elle est interlocutrice (vue RH) | Ceux où il est interlocuteur (vue manager) | **Aucun** | Fournisseur dédié : **« Type · Poste » et heure, jamais le nom du candidat** (PB-05) ; lien vers le calendrier du recrutement **seulement si l'offre m'est ouverte** (RG-REC-26) ; rien en vue collaborateur | D-694 ; RG-CAL-05 | 1004 en vue collaborateur : aucun événement de recrutement ; 1091 non interlocutrice : aucun ; 1004 interlocuteur d'une offre d'un autre manager : événement **sans lien** ; chercher un nom de candidat dans la réponse brute : aucun | **Bloquante** (donnée de candidat) | Proposée. **Code relu : conforme** (titre = type + poste) |
| AGE-05 | Panne d'un module et jours fériés | Oui | Oui | Oui | Une panne d'un fournisseur est signalée « indisponible » **sans** bloquer les autres ni afficher de détail technique ; jours fériés : donnée publique | RG-CAL-03 | Aucun contournement de droit ; vérifier qu'aucun message ne cite une table ou une erreur de base | Mineure | Proposée. **Code relu : conforme** |
| REL-01 | Bouton « Relancer » par évaluateur (Pilotage, « À relancer en premier ») | **Oui**, une relance par évaluateur, par campagne et par jour | Non (reçoit seulement un rappel) | Non | `autoriseRh` (rôle **et** vue RH) avant tout ; l'identifiant reçu doit être un **entier > 0** ; les campagnes concernées sont **retrouvées par le serveur** (lancées, clôture dépassée, entretiens non signés de cet évaluateur) ; fonction SQL `ent_relancer_evaluateurs_selection` (réserve RH recontrôlée) ; **débit limité à 10** ; **aucun courriel** | D-496 ; RG-ENT-24 | 1002 ou 1004 appelle l'action avec l'identifiant 1050 : refus tracé ; envoyer `-1`, `"1050"`, `1.5`, un objet : refus ; deux clics le même jour : seconde relance **ignorée** (« déjà relancé ») ; 11 appels rapprochés : refus « trop de demandes » ; campagne annulée ou non échue : « aucune relance » | Majeure | Proposée. **Code relu : conforme** |
| PIL-01 | Onglet « Pilotage des entretiens » | **Oui** (lecture seule) | **Non** (refus tracé) | Non | `vuePilotage` : `ctx.estRh` obligatoire (vue RH), sinon `tracerRefus("pilotage")` ; l'onglet n'est pas listé pour les autres ; **réponse sans bilan, note, potentiel ni commentaire** : nombres, pourcentages, noms d'évaluateurs et de services | RG-ENT-73 | 1002 et 1004 ouvrent `/entretiens?onglet=pilotage` : refus ; 1091 en vue collaborateur : refus ; lire la réponse brute : aucun contenu d'entretien. **Déjà couvert** : `entretiens-recette-module-c.spec.ts` | **Bloquante** (suivi nominatif) | Proposée. **Code relu : conforme** |
| PIL-02 | Services « les moins avancés » | Oui | Non | Non | Service de **moins de 5 personnes évaluées masqué** (PT-07) : nombres remis à 0 par le serveur avant la réponse | RG-ENT-73 ; PT-07 | Service à un seul évalué : réponse brute sans pourcentage ni effectif | Majeure | **Validée (D-499, 16/12/2026)** ; codé : service < 5 masqué, nombres à 0 côté serveur ; test `entretiens-pilotage.test.ts` |
| RAP-01 | Rappels d'entretien et de clôture (cloche, « À faire maintenant ») | Comme évaluateur (jamais son propre entretien en vue de gestion) | Comme évaluateur | Comme évalué | Lignes **calculées par le serveur** à partir des entretiens visibles de la personne (RG-ENT-26, 28) ; contenu = un nom, une date, un nombre ; **aucun e-mail ni notification externe** (D-116) ; lien rouvrant l'entretien avec droits relus | RG-ENT-74 | Un collaborateur ne voit jamais de rappel d'un entretien dont il n'est pas partie ; rappel de clôture seulement pour l'évaluateur (`evaluateurEstMoi`) ; changer `?ouvrir=` : refus | Majeure | Proposée. **Code relu : conforme** |
| SUC-PDF-01 | PDF du plan de succession | **Oui** (RH en vue RH) | **Non** (404 et refus tracé) | **Non** | Route serveur : session ; `donneesSuccessionPdf` refuse hors RH vue RH ; PDF **calculé à la demande, jamais conservé** ; en-têtes `Cache-Control: private, no-store` ; **ni potentiel, ni note, ni commentaire** dans le fichier | RG-ENT-75 ; RG-ENT-65 | 1002 et 1004 appellent `/entretiens/succession/pdf` : 404 ; sans session : 401 ; télécharger avec 1091 et chercher « potentiel » ou une note dans le texte : aucun | **Bloquante** (succession = donnée RH confidentielle) | Proposée. **Code relu : conforme** |
| CRE-01 | Répondre aux créneaux : accepter, refuser (« Aucun ne me convient »), reprogrammer | Selon son rôle dans **cet** entretien | Évaluateur : propose | Évalué : choisit ou refuse | `droitEntretien` : **rôle relu côté serveur** (`evaluateur` propose, `evalue` choisit ou refuse) ; refus tracé sinon ; le **motif de refus** (200 caractères, liste nettoyée) n'est lu que par l'évaluateur ; états, auteur et horodatage posés par fonction SQL | RG-ENT-62, 71 | L'évaluateur appelle « choisir » à la place de l'évalué : refus ; l'évalué appelle « proposer » : refus ; 1091 (RH non partie) tente de répondre : refus ; entretien **signé** : refus ; motif > 200 caractères : erreur | Majeure | Proposée. **Code relu : conforme** |
| CRE-02 | Invitation `.ics` et occupations croisées (RG-ENT-72) | Seulement si **partie** à l'entretien | Idem | Idem | `.ics` délivré **aux deux parties seulement** et pour un créneau choisi ; l'indisponibilité de l'autre personne est une donnée **dérivée d'une absence validée**, affichée **sans type ni durée**, uniquement entre les deux parties, jamais journalisée en détail | RG-ENT-71, 72 ; RG-GTA-85 | 1091 ou le manager de la ligne télécharge le `.ics` d'un entretien dont il n'est pas partie : refus ; lire la réponse des occupations : aucun type d'absence | **Bloquante** (art. 9) | Proposée. **Code relu : conforme** |
| OBJ-01 | Mode de mesure des objectifs (chiffré, par étapes, qualitatif) et jeu de démonstration (RG-ENT-70, D-498) | Mêmes droits qu'avant | Mêmes droits qu'avant | Lecture et mise à jour de **ses** objectifs seulement | **Aucun droit nouveau** : la migration ne touche que des données **fictives** de démonstration, **sans modifier notes, poids ni statuts** ; elle désactive puis **réactive** les triggers (contrôlé : 0 trigger resté désactivé) | RG-ENT-70 | Après la migration : 1004 ne voit toujours pas les objectifs d'un autre ; une évaluation signée reste non modifiable ; aucune ligne réelle (jeu fictif uniquement) | Majeure | Proposée. **Vérifié en base le 16/12/2026** |

**Questions pour l'équipe**
- **Q-RGPD-C-01 (PIL-02)** : **tranchée le 16/12/2026 (D-499)** : masquer le pourcentage sous 5 personnes ; codé.
- **Q-RGPD-C-02 (journalisation)** : **tranchée le 16/12/2026 (D-499)** : journal des relances conservé **12 mois** puis purgé, sans contenu d'entretien. **Purge à coder avant le gel** (non faite).

**Cas à transmettre à qa-e2e** (déjà automatisés : refus par URL de `pilotage`, calendrier « Mon équipe » selon la vue, absence de `[data-module='recrutement']` en vue collaborateur ; **à ajouter, avec écriture sur base de test seulement** : AGE-04 (aucun nom de candidat dans la réponse), REL-01 (formes d'identifiants invalides, double relance, débit), SUC-PDF-01 (401, 404, absence de « potentiel » dans le PDF), CRE-01 et CRE-02 (appels croisés entre évaluateur, évalué et RH non partie).

### 11.13 Module C : lot Talents du 18/12/2026 (D-670, RG-ENT-83 à 88) — Proposée, avant code

**Code relu en lecture seule** : `talents.ts`, `lot-potentiel.ts`, `succession.ts`, `pilotage-service.ts`, fonction SQL `ent_saisir_potentiel`. Détail, risques R-TAL-01 à 08 et questions Q-RGPD-C-03 à 05 : `docs/rgpd/module-c-et-assistant.md`, section « Audit du 18/12/2026 : lot Talents ». « RH » = RH_ADMIN en vue RH ; « Manager » = vue manager (RH_ADMIN comprise) ; **la vue active décide** (RG-GTA-98). Lignes **validées le 18/12/2026 (D-671)** et **codées** ; seules restent à faire la purge des corrections (TAL-04) et la recette E2E.

| N° | Ressource / action | RH (vue RH) | Manager (vue manager) | COLLABORATEUR (et RH en vue collaborateur) | Contrôle serveur attendu | Règle | Cas de contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|---|
| TAL-01 | Sous-onglet « 9-box » | Oui, toute l'entreprise évaluable | Oui, **sa ligne sans lui** | **Jamais** (ni onglet ni lien grisé) | Même droit que `grille9box` : `peutVoir`, refus tracé ; sous-onglet inconnu = « 9-box » ; jamais sa propre case | RG-ENT-26, 31 | 1004 ouvre `?onglet=talents` ; 1091 en vue collaborateur ; 1002 se cherche dans les cases | Bloquante | Validée (D-671). **Codé le 18/12/2026** |
| TAL-02 | Sous-onglet « Potentiel » (saisie, non positionnés, correction) | Oui (valeur visible) | **Non** : onglet **absent** ; le potentiel n'est jamais envoyé | Non | Rôle **et** vue RH ; clé `potentiel` absente pour le manager ; tri, filtre, colonne visant le potentiel refusés et tracés | RG-ENT-25, 26 | 1002 ouvre `?sous=potentiel` ; 1002 demande un tri sur le potentiel ; lire la réponse brute | Bloquante | Validée (D-671). **Codé le 18/12/2026**, existant conforme |
| TAL-03 | **Corriger le potentiel** (motif liste fermée + commentaire ≤ 200 caractères) | **Oui** (tracé) ; **jamais le sien** | **Non** | **Non** | Fonction SQL unique (valeur, auteur, motif, date, ancienne valeur en **une** opération) ; clé de service ; valeur entier 1 à 3, motif dans la liste, commentaire borné ; refus tracé sinon ; **la correction ne modifie jamais la performance** | RG-ENT-83 ; D-031 | 1002 et 1004 appellent l'action ; 1091 sur 1091 ; valeur 0, 4, `"2"`, 1.5 ; motif inventé ; commentaire de 201 caractères ; deux corrections quasi simultanées (la dernière gagne, les deux tracées) | Bloquante | Validée (D-671). **Codé le 18/12/2026** |
| TAL-04 | Trace et conservation des corrections | Lit le journal de ses corrections | Non | Non | Journal général : auteur, date, personne, motif, **sans valeur ni commentaire** ; valeurs et commentaire en table réservée RH ; jusqu'au prochain annuel signé + 12 mois puis purge | RG-ENT-83 ; D-098 | Lire le journal général après une correction : aucune valeur ; table réservée illisible hors RH (RLS) | Majeure | Validée (D-671). Codé ; **purge à coder avant le gel** |
| TAL-05 | Sous-onglet « Départs et compétences critiques » | Oui | Oui, en **compteurs** | Non | `peutVoir` ; réponse du manager : **nombres seulement** (aucun nom, aucun identifiant) ; chaque compteur < 5 remplacé par « effectif trop petit » par le serveur | RG-ENT-84, 85 ; PT-07 | 1002 lit la réponse brute : aucun nom ; 1002 filtre un service de 3 personnes : aucun nombre ; 1004 refusé | Bloquante | Validée (D-671). **Codé le 18/12/2026** |
| TAL-06 | Liste nominative des départs critiques | **Oui** (consultation **tracée**) | **Non** | Non | `ctx.estRh` obligatoire ; trace (qui, quand, filtre, nombre de lignes, sans noms) ; jamais dans PDF, export, Jules ni agenda ; libellé « signal, pas une prédiction » | RG-ENT-84 | 1002 appelle la liste nominative : refus tracé ; RH en vue manager : refus ; chercher un nom dans l'export de la 9-box | Bloquante | Validée (D-671). **Codé le 18/12/2026** |
| TAL-07 | Compétences critiques : noms des porteurs | **Oui** (RH) | Compteurs « 1 ou 2 personnes » **sans nom** (Q-RGPD-C-03 A) | Non | Porteurs nommés seulement si `ctx.estRh` ; sinon agrégat ; la personne connectée n'apparaît pas dans sa propre liste | RG-ENT-85 | 1002 lit la réponse brute d'une compétence à 1 porteur : aucun nom ; 1091 dans un graphique où elle est seule porteuse | Majeure | Validée (D-671, Q-RGPD-C-03 A). **Codé le 18/12/2026** |
| TAL-08 | Barre de filtres service / manager / campagne ou année | Tous les choix | Service et campagne dans **sa ligne** ; **manager = lui-même ou ses subordonnés** | Non | Valeurs relues et **validées côté serveur** (inconnue = « Tous ») ; **périmètre = ligne du manager connecté ∩ filtre** ; seuil 5 appliqué **après** tous les filtres | RG-ENT-86 ; D-006 ; PT-07 | 1002 passe `manager=` d'un autre manager ; combinaison de filtres qui isole 1 à 4 personnes ; valeurs inconnues ou injection dans les paramètres | **Bloquante** (recoupement) | Validée (D-671). **Codé le 18/12/2026** |
| TAL-09 | Repère « Objectifs atteints » dans le détail d'une case | Oui (lecture seule) | Dans **sa ligne** seulement (droits des objectifs, RG-ENT-15) | **Jamais** sur la case d'un autre ; ses objectifs ailleurs | Même contrôle que les objectifs ; absent de la grille ; **aucun effet sur la case** | RG-ENT-15 ; Q-ENT-18b | 1002 ouvre le détail d'une case hors de sa ligne ; 1004 cherche le repère d'un collègue | Mineure | Validée (D-671). **Codé le 18/12/2026** |
| TAL-10 | Aide sur « Soumis » (RG-ENT-87) | Oui | Oui | Oui (texte seulement) | Texte statique, **aucune donnée** ; statuts du CDC inchangés | RG-ENT-87 | Aucun contournement de droit ; vérifier l'absence de nom ou de date dans l'infobulle | Mineure | Validée (D-671). **Codé le 18/12/2026** |
| TAL-11 | Graphique de suivi de campagne (Pilotage) | **Oui** (vue RH, lecture seule) | **Non** | Non | Même contrôle que `vuePilotage` ; barres empilées : nombres seulement ; service < 5 masqué ; **tableau équivalent construit sur la même réponse** | RG-ENT-88 ; RG-ENT-73 ; D-499 | 1002 et 1004 ouvrent `?onglet=pilotage` : refus ; lire la réponse brute : aucun contenu d'entretien ni nom d'évalué | Majeure | Validée (D-671). **Codé le 18/12/2026** |
| TAL-12 | Aucune fuite vers la personne concernée | — | — | **Aucune trace** : ni case, ni potentiel corrigé, ni « départ critique », ni « compétence critique » (fiche, accueil, PDF, agenda, notifications, Jules) | Les réponses destinées au collaborateur ne contiennent aucun de ces champs ; aucune notification | RG-ENT-26 ; art. 22 RGPD | 1004 après une correction par la RH : fiche, accueil, PDF d'entretien, tiroir de Jules | Bloquante | Validée (D-671). **Codé le 18/12/2026** |

**Questions pour l'équipe** : Q-RGPD-C-03 (noms des compétences critiques : A recommandé), Q-RGPD-C-04 (tracer la consultation de la liste nominative : oui), Q-RGPD-C-05 (conservation des corrections : 12 mois après le prochain annuel signé) — détail dans le fichier du module.

---

### 11.14 Module C : lot « Piloter les entretiens en cours » du 28/12/2026 (D-672, RG-ENT-89 à 93) — Validée, codée (28/12/2026)

**Code relu en lecture seule** : `entretien.ts` (`droitEntretien`, `enregistrerEntretien`, `changerEtat`, masque RG-ENT-06), `relances.ts`, `actions.ts`. Détail, risques R-PIL-01 à 10 et questions Q-RGPD-C-06 à 08 : `docs/rgpd/module-c-et-assistant.md`, section « Audit du 28/12/2026 : lot Piloter les entretiens ». « RH » = RH_ADMIN en vue RH ; « Évaluateur » = MANAGER ou RH_ADMIN évaluateur de CET entretien, en vue de gestion (RG-ENT-28).

| N° | Ressource / action | RH (vue RH) | Évaluateur | COLLABORATEUR évalué | Contrôle serveur attendu | Règle | Cas de contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|---|
| PIL-01 | Réaffecter l'évaluateur | **Oui** (Brouillon, En cours, Soumis) | **Non** | **Non** | Fonction SQL unique (évaluateur + trace en une opération) ; rôle et vue relus côté serveur ; refus tracé | RG-ENT-89 | 1002 et 1005 appellent l'action ; 1091 en vue manager ou collaborateur | Bloquante | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-02 | Entretien Signé, Annulé ou non réalisé | Refus | Refus | Refus | Contrôle du statut **en base**, pas seulement sur l'écran | RG-ENT-89, 90 | 1091 appelle la réaffectation sur un entretien Signé | Bloquante | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-03 | Nouvel évaluateur invalide | Refus | — | — | Actif, différent de la personne évaluée (RG-ENT-26) et de l'évaluateur actuel, MANAGER ou RH_ADMIN ; identifiant relu en base | RG-ENT-89 | Nouvel évaluateur = 1005 (l'évalué) ; id inconnu ; contrat échu (1007) | Majeure | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-04 | Perte d'accès de l'ancien évaluateur | — | **Plus aucun accès** dès la réaffectation | — | `droitEntretien` relit `id_evaluateur` à chaque appel, aucun cache | RG-ENT-89 | 1007 rouvre l'URL de l'entretien de 1005 après réaffectation | Bloquante | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-05 | Motif et commentaire | Liste fermée + 200 car. | — | — | Motif validé côté serveur ; **commentaire jamais copié dans le journal général** (table dédiée comme `potentiel_corrections`) | RG-ENT-89, 90 | Motif hors liste ; commentaire de 201 car. ; HTML dans le commentaire | Majeure | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-06 | Concurrence de deux RH | Seule la première réussit | — | — | Contrôle de l'évaluateur attendu dans la fonction SQL (comparaison avec la valeur lue) | RG-ENT-89 | Deux appels avec le même évaluateur d'origine | Mineure | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-07 | Reprendre la main | Oui si RH évaluateur de CET entretien | **Oui**, Soumis **sans** « Vu » seulement | **Non** (informé) | `vu_le` nul relu en base dans la même opération que le changement de statut | RG-ENT-90 | 1002 après « Vu » ; autre manager ; 1010 appelle l'action ; entretien Signé | Bloquante | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-08 | Message de réouverture à la personne évaluée | — | — | Texte fixe seulement | Aucune note, aucun commentaire, aucun motif dans le message | RG-ENT-90 | Lire la réponse serveur de la cloche de 1010 | Majeure | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-09 | Rappel de signature | Oui si évaluateur | **Oui**, Soumis sans « Vu », 1 par entretien et par jour | Reçoit (texte fixe) | Limite journalière contrôlée par contrainte en base ; aucun e-mail ; disparaît après « Vu » | RG-ENT-91 | Double clic ; manager tiers ; entretien Signé ; rappel après « Vu » | Majeure | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-10 | Rappel de préparation J-3 | — | — | **Oui** (vue Collaborateur seulement, son entretien) | Calculé à l'ouverture de la cloche d'après la session ; **jamais** en vue RH ou manager pour son propre entretien (RG-ENT-28) ; aucune donnée d'évaluation | RG-ENT-92 | 1091 en vue manager ne voit pas le rappel de son propre entretien ; réponse de la cloche sans note | Majeure | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-11 | Enregistrement automatique | Oui si évaluateur | **Oui** (ses sections) | Oui (ses sections et auto-évaluation) | **Mêmes contrôles qu'un enregistrement manuel à chaque appel** ; refus si Soumis, Signé, Annulé ; aucun changement de statut ; version la plus récente gagne ; aucune trace de journal par passage | RG-ENT-93 | Appel direct sur Soumis ; ancien évaluateur après réaffectation ; 1010 envoie une section du manager ; deux onglets | Bloquante | Validée (D-672). Codée et testée le 28/12/2026 |
| PIL-12 | Aucune fuite vers la personne concernée | — | — | **Aucune** note, évaluation globale, potentiel, 9-box ni motif de réaffectation | Réponses de la cloche, de la fiche et du PDF relues ; masque RG-ENT-06 recalculé à la réouverture | RG-ENT-26, 90 | 1010 lit l'entretien rouvert : sections du manager masquées de nouveau | Bloquante | Validée (D-672). Codée et testée le 28/12/2026 |

### 11.15 Module C : avis interne d'une tierce personne du 28/12/2026 (D-673, RG-ENT-99) — Validée, codée (migration 20261228000200 appliquée le 28/12/2026, tests `entretiens-avis-*`)

**Code relu en lecture seule** : `entretien.ts` (`droitEntretien`, masque RG-ENT-06), `actions.ts`, `contexte.ts`. Détail, risques R-AVI-01 à 12 et questions Q-RGPD-C-09 à 12 : `docs/rgpd/module-c-et-assistant.md`, section « Audit du 28/12/2026 : avis interne ». « Sollicité » = MANAGER ou RH_ADMIN actif désigné par l'évaluateur.

| N° | Ressource / action | Évaluateur | Sollicité | Personne évaluée | Contrôle serveur attendu | Règle | Cas de contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|---|
| AVI-01 | Demander un avis | **Oui**, entretien Brouillon ou En cours, vue de gestion | Non | Non | Fonction SQL unique ; statut de l'entretien relu en base ; refus tracé | RG-ENT-99 | 1004 appelle la demande ; entretien Vu, Signé, Annulé | Bloquante | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-02 | Choix de la personne sollicitée | Oui | — | — | MANAGER ou RH_ADMIN, actif, ni la personne évaluée ni le demandeur, ni freelance ; relu en base | RG-ENT-99 | Sollicité = 1004 ; 1009 (COLLABORATEUR) ; compte inactif ; soi-même | Majeure | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-03 | Une seule demande en attente | Oui | — | — | Contrainte d'unicité en base | RG-ENT-99 | Double clic ; deux onglets | Mineure | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-04 | Vue limitée pour répondre | — | **Oui**, la demande en attente seulement | **Non** | Réponse dédiée : nom, campagne, bilan, section 4 (selon Q-RGPD-C-11) ; **aucune** note, évaluation, potentiel, 9-box, objectif, autoévaluation | RG-ENT-26, 28, 99 | 1010 lit le contenu de l'entretien de 1004 par l'URL et par l'appel direct | Bloquante | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-05 | Écrire le commentaire (≤ 1 000 caractères) | — | **Oui**, tant que l'entretien n'est pas Vu et la demande en attente | Non | Statuts relus en base dans la fonction SQL ; texte brut échappé | RG-ENT-99 | Commentaire après le Vu ; de 1 001 caractères ; avec HTML | Majeure | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-06 | Lire le commentaire | **Oui**, lui seul | Non (hors son propre envoi) | **Non** | `id_evaluateur` relu en base ; RLS sans lecture directe ; RH non évaluateur refusée | RG-ENT-99, 26 | 1004 et 1091 (non évaluateur) appellent la lecture | Bloquante | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-07 | PDF signé, exports, Jules, cloche | Jamais le texte | Jamais | Jamais | Le PDF et les exports ne lisent pas la table ; la cloche n'affiche que « Avis demandé » et « Avis reçu » | RG-ENT-99, 10 | Ouvrir le PDF signé après avis ; exporter le suivi de campagne | Majeure | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-08 | Annulation de la demande, signature de l'entretien | Oui (annule tant qu'en attente) | Plus aucun accès | — | Suppression de la demande et du commentaire selon Q-RGPD-C-10 | RG-ENT-99 | Ouvrir la demande après annulation | Mineure | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-09 | Journalisation | — | — | — | Trace de la demande, de la réponse et de **chaque consultation** (qui, quand, quel entretien), **sans le texte** | RG-ENT-99 | Lire le journal : aucun texte de commentaire | Mineure | Validée (D-673). Codée et testée le 28/12/2026 |
| AVI-10 | Information de la personne évaluée | — | — | **Ligne fixe** dans l'entretien, sans nom ni date | Texte unique, jamais le nom du sollicité (Q-RGPD-C-12 A) | RG-ENT-99 | 1004 consulte son entretien : aucune trace d'une demande précise | Majeure | Validée (D-673). Codée et testée le 28/12/2026 |


### 11.16 Module C : rapport exportable du suivi des objectifs du 28/12/2026 (D-673, RG-ENT-95) — Validée, codée (`tests/export-objectifs.test.ts`)

| N° | Ressource / action | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR | Contrôle serveur attendu | Règle | Cas de contournement à tester | Gravité | Statut |
|---|---|---|---|---|---|---|---|---|---|
| RAP-01 | Exporter le suivi des objectifs | Toute l'entreprise, filtres du moteur | Sa ligne hiérarchique (D-006), **sans lui-même** | **Non** | Vue et rôle relus en base ; périmètre recalculé ; refus neutre et tracé | RG-ENT-95 | 1004 appelle l'export ; RH en vue manager ; manager 1002 hors sa ligne | Bloquante | Validée (D-673), codée |
| RAP-02 | Colonnes du fichier | Liste fermée : Nom, Prénom, Service, Campagne, Intitulé, Poids, Échéance, Avancement, Statut, En retard | idem | — | Colonnes figées dans le code ; aucune lecture de commentaire, évaluation, potentiel, souhait, salaire | RG-ENT-95, RG-EXP-08 (écart à valider) | Comparer les colonnes du fichier à la liste ; chercher un commentaire dans le fichier | Bloquante | Validée (D-673), codée |
| RAP-03 | Objectifs retenus | Dernier annuel **signé** de chaque personne active | idem | — | Annuels non signés exclus ; personnes inactives exclues | RG-ENT-15, 95 | Personne dont l'annuel est En cours : absente du fichier | Majeure | Validée (D-673), codée |
| RAP-04 | Trace | Qui, quand, nombre de lignes, sans contenu | idem | — | Trace du moteur d'export | RG-EXP | Chercher un nom ou un intitulé dans le journal | Majeure | Validée (D-673), codée |

Détail, risques R-RAP-01 à 06 et questions Q-RGPD-C-13, 14 : `docs/rgpd/module-c-et-assistant.md`, section « Audit du 28/12/2026 : rapport exportable des objectifs ».

### 11.16 bis Module C : mises à jour d'objectifs à valider (D-724, RG-ENT-104) — Validée, codée (02/01/2027, `tests/entretiens-rg-ent-104.test.tsx`)

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Contournement à tester |
|---|---|---|---|---|---|
| ENT-104-01 Ligne « a proposé une mise à jour de ses objectifs : à valider » | Aucune | Évaluateur de l'entretien seulement, en vue manager | Aucune | `misesAJourAValider` ne retient que les objectifs dont l'évaluateur est la personne connectée ; texte sans valeur ni commentaire | Un autre manager de la ligne et la RH ne reçoivent rien ; la personne évaluée n'en reçoit aucune |
| ENT-104-02 Valeur proposée et commentaire dans Mon équipe | Non | Évaluateur seulement (`propose`, `commentaire` à null pour les autres) | Non | `syntheseObjectifs` ne lit la proposition que pour les objectifs évalués par la personne | Lecture de la synthèse par un manager non évaluateur : valeur et commentaire absents |
| ENT-104-03 Refus avec motif | Non | Évaluateur seulement | Non (refusé) | `deciderAvancement` (RG-ENT-41) relit le rôle ; motif borné | Appel direct par la personne évaluée, par la RH ou un autre manager : refusé et tracé |

### 11.17 Agenda commun : réunions, invitations, salles (D-693, RG-CAL-06 à 18)

Statut « Proposée ». Détail et contournements : `docs/rgpd/agenda-reunions.md`. Les droits ne dépendent **ni du rôle ni de la vue** : ils dépendent de la participation.

| N° | Ressource / action | Organisateur | Invité | Toute autre personne (RH et ligne hiérarchique comprises) |
|---|---|---|---|---|
| AGE-06 | Créer une réunion | — | — | Toute personne active (elle devient organisatrice) |
| AGE-07 | Lire titre, horaire, lieu, description, liste des invités | Oui | Oui | Non (introuvable) |
| AGE-08 | Lire les réponses | Toutes | La sienne | Non |
| AGE-09 | Modifier, annuler (avant le début) | Oui | Non | Non |
| AGE-10 | Répondre (avant le début) | Non | La sienne | Non |
| AGE-11 | Occupation d'une salle | « Salle occupée » seul | idem | idem |
| AGE-12 | Arrivées dans l'agenda | Périmètre du module Onboarding, sans nom ; rien en vue Collaborateur | | |
| AGE-13 | Événements D-203 dans l'agenda | Leur auteur seulement | | |

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 17/11/2026 | Création : principes communs, périmètres, connexion et comptes, import CSV, cas de contournement. Statut « Proposée ». | agent rgpd-securite |
| 17/11/2026 | Arbitrage du PO RH (D-012 à D-035) : colonne « Statut » ajoutée ; points tranchés passés en « Validée (D-xxx) » ; principes P-12 (auto-validation, D-031) et P-13 (téléphone, D-035) ; nouvel écran « Incohérences à traiter » (parties 3.5 à 3.9, INC-01 à INC-11, CT-INC-01 à 22) ; I-11 (bannière), I-12 (intitulés, D-034) ; CT-IMP-26 à 29 ; absences et entretiens complétés (D-012, D-023, D-029, D-030, D-031). | agent rgpd-securite |
| 17/11/2026 | Validation humaine de la spécification de l'import (D-039), avec D-036, D-038, D-040 : principes P-01 à P-13, connexion, import et écran « Incohérences à traiter » passés en « Validée (D-xxx) » ; ajout d'INC-04 bis (annulation d'une conversion acceptée, trace, D-040 Q-UX-12) et de sa variante dans CT-INC-12. Sections 4 à 9 (fiche, absences, tableau de bord, modules B et C, PDF) inchangées. | agent rgpd-securite |
| 18/11/2026 | Rectifications D-053 (étape 2) : partie 10 ajoutée (PV-01 à PV-05, COR-01 à 03, VUE-01 à 03, REC-01 à 02, EXP-01 à 06) ; détail et CT-COR, CT-VUE, CT-REC, CT-EXP dans `docs/rgpd/rectifications-d053.md` ; statut « Proposée ». Parties 0 à 9 inchangées. | agent rgpd-securite |
| 18/11/2026 | Tableau de bord manager (étape 2, D-065) : partie 11 ajoutée (PT-01 à PT-06, TBM-01 à TBM-14) ; détail, CT-TB-01 à 40 et positions sur QTB-01 à 09 dans `docs/rgpd/tableau-de-bord-manager.md` ; pointeur ajouté en partie 6. Statut « Proposée ». | agent rgpd-securite |
| 18/11/2026 | Module B (étape 2, D-069, D-071) : partie 7 rédigée (PB-01 à PB-12, RB-01 à RB-34, dont RB-24 à RB-27 pour la création du collaborateur et du compte) ; détail et CT-RB-01 à 72 dans `docs/rgpd/module-b-recrutement.md`. Statut « Proposée » sauf D-071. | agent rgpd-securite |
| 16/12/2026 | Module C et agenda commun (D-478, D-492 à D-496, D-498) : sous-partie 11.12 ajoutée (AGE-01 à 05, REL-01, PIL-01 et 02, RAP-01, SUC-PDF-01, CRE-01 et 02, OBJ-01) ; questions Q-RGPD-C-01 et 02 ; code relu en lecture seule, aucun écart bloquant ; Q-RGPD-C-01 et 02 tranchées (D-499). Statut « Proposée » sauf PIL-02. | agent rgpd-securite |
| 28/12/2026 | Module C, lot « Piloter les entretiens en cours » (D-672, RG-ENT-89 à 93) : sous-partie 11.14 ajoutée (PIL-01 à 12) ; audit « Piloter les entretiens » du 28/12/2026 dans `module-c-et-assistant.md` ; statut Validée (D-672). Codée et testée le 28/12/2026. |
| 28/12/2026 | Module C, avis interne d'une tierce personne (D-673, RG-ENT-99) : sous-partie 11.15 ajoutée (AVI-01 à 10) ; audit « avis interne » dans `docs/rgpd/module-c-et-assistant.md` (R-AVI-01 à 12, Q-RGPD-C-09 à 12). Statut « Validée (D-673). Codée et testée le 28/12/2026 ». | agent rgpd-securite |
| 18/12/2026 | Module C, lot Talents (D-670, RG-ENT-83 à 88) : sous-partie 11.13 ajoutée (TAL-01 à 12) ; audit « lot Talents » dans `module-c-et-assistant.md` (risques R-TAL-01 à 08, questions Q-RGPD-C-03 à 05) ; code existant relu en lecture seule, conforme ; rien n'est codé. Statut « Proposée ». | agent rgpd-securite |
| 21/11/2026 | Mise à jour D-097, D-098, D-100, D-101, D-103, D-104 : partie 6 (RG-GTA-127 remplacée, cellules RH_ADMIN barrées) ; partie 11 : TBM-14 remplacé, sous-parties 11.4 (tableau de bord RH, TBRH-01 à 12), 11.5 (tiroir de Jules, JUL-01 à 05), 11.6 (campagnes, suivi, relance, CAM-01 à 07), 11.7 (potentiel en lot, non positionnés, POT-01 à 06), 11.8 (SMIC, SMIC-01 à 03), 11.9 (liste des onboardings), 11.10 (calendrier des absences), 11.11 (PT-07 à 09) ; RB-24 et partie 8 renvoyés. Services relus en lecture seule. Statut « Proposée ». | agent rgpd-securite |
| 18/11/2026 | Absences et congés (étape 2) : partie 5 rédigée (principes PA-01 à PA-08, droits ABS-01 à ABS-24, cas particuliers, CT-ABS-01 à 33) et partie 6 pour les absences (TB-01 à TB-06), d'après `docs/regles/gta.md` (RG-GTA-50 à 87). Détail dans `docs/rgpd/absences.md` (questions QR-18 à QR-26). Partie 1 : table des désignés renvoyée à RG-GTA-73. Statut « Proposée » sauf points déjà validés (D-019, D-021, D-024, D-030, D-031, D-042, D-044, D-048). | agent rgpd-securite |

## Accueil : tâches masquées (D-141, RG-GTA-150)

| Action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur |
|---|---|---|---|---|
| Cocher « C'est fait » sur une tâche de SA carte | Oui (vue RH) | Oui (vue manager) | Oui | Action serveur : session et vue relues, tâche vérifiée dans la carte recalculée, nombre relu ; table `taches_masquees` (RLS, aucun droit anon / authenticated, écriture par clé de service) |
| Masquer une tâche d'une autre personne / d'une autre vue | Non | Non | Non | Impossible : identité et vue viennent de la session |
| Données conservées | Identifiant, vue, code de tâche, nombre, date : aucune donnée sur une autre personne, aucun nom | | | Une tâche disparue efface son masque |

## Accueil RH : tableau de bord des effectifs filtrable (D-142, RG-TBRH-17 à 21)

| Point | Avis rgpd-securite |
|---|---|
| Filtres et export (écart à RG-TBRH-13) | Acceptable : RH_ADMIN en vue RH seulement (relu côté serveur, refus tracé sans valeur) ; codes de filtre relus ; seuil de 5 appliqué à la population FILTRÉE (sinon le croisement de filtres isolerait une personne) ; export des agrégats seuls, tracé, limité. |
| Date de naissance | Lue côté serveur pour les seules tranches d'âge ; jamais renvoyée ni exportée. |
| Risque résiduel | Deux requêtes filtrées différentes peuvent se soustraire (différence d'effectifs ≥ 5 toujours). Usage interne RH ; journal des exports. |
| Stories des absences (manager) | Même liste et même périmètre que « Qui est absent cette semaine » (RG-GTA-119) : « Absent(e) », jamais le type d'absence. |

## Accueil collaborateur : offres suggérées avec les souhaits d'entretien (D-143, RG-SUG-01 à 05)

| Point | Avis rgpd-securite |
|---|---|
| Finalité | Les souhaits d'entretien sont collectés pour l'entretien annuel (module C). Les réutiliser pour suggérer des offres est une **finalité nouvelle** : base légale retenue = **consentement** (art. 6.1.a, art. 7) : case non cochée par défaut, libellé explicite, retrait à tout moment, accord daté (`accords_suggestions`). Sans accord, seuls la fiche (compétences, service) servent, base « intérêt légitime » de la mobilité interne, information affichée sur le bloc. |
| Minimisation | Seuls `souhait_mobilite` et `souhait_evolution` du DERNIER entretien de la personne, lus à l'affichage, jamais stockés ni journalisés ; jamais le bilan, l'évaluation, le potentiel ou la 9-box. |
| Visibilité | Personne connectée en vue collaborateur, ses propres données seulement (identité relue côté serveur) ; ni RH ni manager ne voient les suggestions ou les raisons. |
| Décision automatisée (art. 22) | Non : simple suggestion, aucune décision ni effet ; la personne choisit de postuler ou non. |
| Table `accords_suggestions` | RLS active, aucun droit anon / authenticated, écriture par le serveur après relecture de la session. À ajouter au registre des traitements (module B/C). |


## Retours de recette GTA du 01/12/2026 (RG-GTA-160 à 167) : proposé, non validé

Détail, contournements et journalisation : `docs/rgpd/absences.md` section 12.

| Ressource / action | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu | Règle liée |
|---|---|---|---|---|---|
| Changer la vue du calendrier, lire un solde à une date | Les siens | Les siens (vue Collaborateur) | Les siens | Identité de la session ; date bornée ; aucune donnée d'une autre personne | RG-GTA-160, 161 |
| Choisir un type parmi les 10 nouveaux | Selon son contrat | Selon son contrat | Selon son contrat | Types recalculés selon le contrat ; type interdit refusé par appel direct | RG-GTA-162, 163 |
| Voir le type d'une absence (Maladie et nouveaux types compris) | Oui | **Oui** (décision D-151, remplace « Absent(e) ») | La sienne | Périmètre de la ligne hiérarchique calculé par le serveur ; **jamais** les champs médicaux ni la pièce jointe | RG-GTA-164 |
| Lire ou saisir prolongation, date d'effet, sortie autorisée ; **déposer ou lire la pièce jointe** | Lecture et vérification (RH désigné) | **Non** | Saisie pour soi | Champs absents des réponses au manager (serveur + RLS) | RG-GTA-165 |
| Vérifier la pièce jointe ; recevoir « Arrêt à vérifier » | Oui (RH désigné) | **Non, aucun rappel** | Non | Rappel calculé pour le RH désigné seul | RG-GTA-166 |
| Régulariser une absence passée d'un collaborateur | Oui, jusqu'à N années, motif obligatoire, tracé | Non | Non | Rôle relu en base ; limite N contrôlée ; ligne de journal | RG-GTA-167 |

> **Mise à jour du 01/12/2026 (D-163).** Fiche et page « Moi » : en **vue manager**, un MANAGER voit sa **propre** fiche complète (e-mail, catégorie, niveau de formation, compétences), jamais le salaire ni la date de naissance (révélation refusée côté serveur). La fiche d'un subordonné reste limitée au niveau « manager ». Aucune modification de fiche n'est offerte (question ouverte Q-FICHE-01).

> **Mise à jour du 01/12/2026 (D-164, validée par Elsa PAYAN).** Modification de fiche : RH_ADMIN en vue RH (14 champs, hors salaire, soldes, profil d'accès, identifiant) ; chacun sur sa fiche (e-mail, formation, compétences) ; le manager ne modifie rien chez les autres. Trace sans valeur (« fiche_modifiee »). Voir `docs/regles/fiche-modification.md`.

> **Mise à jour du 01/12/2026 (D-171, D-172).** Fiche : l'e-mail n'est modifiable par personne. Nouvelles coordonnées facultatives (adresse, code postal, ville, téléphone) : lisibles par la personne et le RH, jamais par le manager ; modifiables par la personne et par le RH. Planning de l'équipe : mêmes droits que le tableau de bord manager (vue manager), absences validées seulement, sans motif ni commentaire.

## Amendement D-194 (02/12/2026) : e-mail professionnel de la fiche
Le manager de la ligne voit l'**e-mail professionnel** (identifiant de connexion) d'un membre de sa ligne, comme le RH et la personne elle-même. Donnée professionnelle, sans sensibilité particulière ; l'adresse personnelle, le téléphone, la date de naissance, le salaire et le reste de la fiche complète restent hors de sa vue.


## Modèles de grille d'entretien (D-200)

| Action | RH_ADMIN (vue RH) | MANAGER | COLLABORATEUR |
|---|---|---|---|
| Voir, créer, modifier, supprimer un modèle (écran « Modèles de grille ») | Oui | Non (refus neutre) | Non (refus neutre) |
| Choisir un modèle dans la grille d'un entretien | Oui | Oui, entretiens de SES offres (droits de la grille inchangés) | Non |

Les modèles ne contiennent que des questions types : aucune donnée personnelle. Table `modeles_grille` : RLS activée, aucun accès direct, fonctions SQL appelées par le serveur.

## Retirer un refus (D-202)

| Action | RH_ADMIN (vue RH) | MANAGER | COLLABORATEUR |
|---|---|---|---|
| Retirer le refus d'une candidature (motif obligatoire, tracé) | Oui, offre Publiée seulement | Non (refus neutre) | Non (refus neutre) |

## Événements du calendrier (D-203)

| Action | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR |
|---|---|---|---|
| Créer, voir, modifier, supprimer SES événements | Oui | Oui | Non (refus neutre) |
| Voir les événements d'une autre personne | Non | Non | Non |
| Agenda du jour dans le formulaire d'entretien | Oui (périmètre RH) | Oui (ses offres) | Non |

Table `evenements_calendrier` : RLS activée, aucun accès direct, fonctions SQL appelées par le serveur ; l'auteur est relu côté serveur, jamais reçu du navigateur.

## Questions personnalisées par offre (D-204)

| Action | RH_ADMIN (vue RH) | MANAGER (offre rattachée) | COLLABORATEUR / visiteur |
|---|---|---|---|
| Définir les questions d'une offre | Oui (offre Brouillon ou Publiée) | Non (refus neutre) | Non |
| Voir les questions | Oui | Oui (ses offres publiées) | Oui, sur une offre publiée (formulaire de candidature) |
| Voir les réponses d'un candidat | Oui | Oui (avec la fiche, ses offres) | Non |

Donnée du candidat : conservée comme la candidature (2 ans après refus), jamais copiée dans un journal technique ; tables `offre_questions` et `reponses_candidature` : RLS activée, aucun accès direct.

## Offres du service RH (D-205)

| Action | RH créateur de l'offre | Autre RH (vue RH) | MANAGER / COLLABORATEUR |
|---|---|---|---|
| Voir l'offre et son tableau | Oui | Oui | Selon RG-REC-07 (inchangé) |
| Modifier, publier, annuler, rouvrir, définir les questions | Oui | Non (refus neutre, tracé « offre_ecriture_autrui ») | Non |
| Dupliquer | Oui | Oui (la copie lui appartient) | Non |

## Offres des autres RH en lecture seule, étape atteinte au vivier (D-206)

| Action sur l'offre d'une autre personne du service RH | RH (vue RH) |
|---|---|
| Ouvrir le tableau, les fiches candidats, le CV, les notes, l'historique, la grille | Oui (lecture) |
| Déplacer, refuser, saisir, noter, planifier, remplir la grille, déposer un CV, retirer un refus | Non (refus neutre, tracé « action:autrui ») |
| Effacement, rectification, effacement du CV à la demande du candidat (RGPD) | Oui (tout le service RH) |
| Vivier : voir offre d'origine et étape atteinte | Oui (vivier commun au service RH) |

## Documents complémentaires (D-208)

| Action | RH_ADMIN (vue RH) | MANAGER (offre rattachée) | COLLABORATEUR / visiteur |
|---|---|---|---|
| Joindre une lettre de motivation ou de recommandation | — | — | Oui, en candidatant (site carrière ou formulaire interne) |
| Ouvrir ou télécharger les documents d'une candidature | Oui (toutes les offres, lecture) | Oui (ses offres) | Non (refus neutre) |
| Effacement à la demande du candidat | Oui (documents compris) | Non | Non |

Espace privé « cv-candidats » ; noms aléatoires ; table `documents_candidature` : RLS activée, aucun accès direct.

## Motifs à préciser en masse et interlocuteurs (D-210)

| Action | RH (offres qu'elle gère) | Autre RH | MANAGER / COLLABORATEUR |
|---|---|---|---|
| Voir « Gérer les refus » d'une offre (D-219) et ses lignes | Oui (offre qu'elle gère) | Refus neutre (écriture réservée à la créatrice de l'offre) | Refus neutre |
| Préciser un motif, seul ou en masse | Oui | Non (ignoré, tracé) | Non |
| Planifier un entretien : personne RH ajoutée d'office | Oui | Non (écriture réservée à la créatrice de l'offre) | Manager de l'offre : sa propre planification, sans ajout d'office |

| Action | RH | MANAGER | COLLABORATEUR |
|---|---|---|---|
| Enregistrer des filtres par défaut (D-212) | Oui, mémoire du navigateur seulement (choix de filtres, jamais de texte libre), rien envoyé au serveur | Idem | Idem |
| Feuille « Information » des exports : qui, périmètre, filtres en clair (D-212) | Oui, dans le fichier remis à la personne qui exporte ; trace d'audit inchangée | Idem (son périmètre) | Idem (son périmètre) |

| Action | RH actif | Autre RH | MANAGER / COLLABORATEUR |
|---|---|---|---|
| Reprendre une offre dont la personne RH qui la gère est inactive, seule ou en masse (D-217) | Oui (brouillon ou publiée ; tracé `offre_reprise`) | Non, une offre d'un RH actif ne se reprend jamais | Refus neutre |

### Recherche transversale de candidats (D-237, D-240)

| Action | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR |
|---|---|---|---|
| Page et onglet « Candidats » : nom, offre, étape | Toutes les offres | Candidatures de **ses** offres seulement (périmètre serveur) | Refus habituel, sans donnée |

### Demandes de recrutement (D-244, écart au CDC §7.1 validé le 04/12/2026)

| Action | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR |
|---|---|---|---|
| Voir les demandes | Toutes | Les siennes seulement | Refus habituel, sans donnée |
| Déposer une demande | Refusé | Oui | Refusé |
| Annuler une demande | Refusé | La sienne, tant qu'elle est en attente | Refusé |
| Accepter ou refuser (motif obligatoire) | Oui | Refusé | Refusé |
| À l'acceptation : offre créée en brouillon (intitulé, service, contrat, manager repris de la demande ; `cree_par` = le RH qui accepte) | Oui, puis il la complète (D-206) | Refusé (lecture de l'offre selon ses droits habituels) | Refusé |
| Notification de la décision (« À faire maintenant », 7 jours, motif repris au refus) | Non | Pour ses demandes seulement (périmètre = session) | Non |

La justification du manager n'est jamais copiée dans le texte public de l'offre.

| Action (D-251) | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR |
|---|---|---|---|
| Lien « Voir la demande » depuis l'offre | Toute demande | La sienne seulement | Aucun lien |
| Lien « Voir l'offre » depuis la demande | Toujours | Hors brouillon seulement | Sans objet |
| Relier une demande acceptée à une offre existante (D-252) | Oui (offres Brouillon ou Publiée non reliées) | Refusé | Refusé |

### Échanges avec le candidat et suivi de l'offre (D-245)

| Action | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR |
|---|---|---|---|
| Lire les échanges | Offres du service RH | Offres qui lui sont rattachées | Refus habituel, sans donnée |
| Ajouter un échange | Ses offres seulement (D-206) | Offres rattachées | Refusé |
| Enregistrer délai / réponse de l'offre | Ses offres seulement | Offres rattachées | Refusé |

Les échanges suivent les notes : immuables, effacés avec la fiche (RGPD). Le journal ne garde que le canal et le sens, jamais le texte.

### Onboarding : réservé au RH (D-248)

| Action | RH_ADMIN (vue RH) | MANAGER | COLLABORATEUR |
|---|---|---|---|
| Liste, fiche, tâches, PDF d'onboarding | Oui (les offres qu'il gère pour l'écriture) | **Refusé** (refus neutre tracé) | Refusé |

Cette ligne remplace les droits du manager rattaché des sections antérieures sur l'onboarding.

## Onboarding de la personne recrutée : « futur collaborateur » et justificatifs de la DPAE (D-257, RG-REC-109 à 115)  : validé le 04/12/2026 (D-265)

Détail, risques R-ONB-01 à 07 et cas de contournement CT-ONB-01 à 15 : `docs/rgpd/module-b-recrutement.md` §19.

| Action | RH_ADMIN | MANAGER | COLLABORATEUR actif | FUTUR COLLABORATEUR |
|---|---|---|---|---|
| Ouvrir « Mon arrivée » | Tous les dossiers | **Refusé** (D-248) | Le sien, lecture seule | Le sien uniquement |
| Toute autre page avant l'arrivée | — | — | — | **Refusé** (contrôle central serveur) |
| Générer le lien d'accès | Oui | Refusé | Refusé | Refusé |
| Déposer, remplacer, lire ses justificatifs | Lecture (adresse de 60 s, tracée) | **Refusé** | Refusé | Les siens, avant transmission |
| Transmettre le dossier | — | Refusé | Refusé | Oui |
| « DPAE effectuée » (suppression des pièces) | Oui | Refusé | Refusé | Refusé |
| 04/12/2026 | D-267 : page « People analytics » (`/people-analytics`, onglets Effectifs, Recrutement, People Insights) : RH_ADMIN en vue RH seulement, refus serveur (page « Accès refusé ») pour manager, collaborateur et RH hors vue RH ; mêmes contrôles et seuils qu'avant dans chaque onglet. Cas de contournement : manager et collaborateur ouvrent `/people-analytics`, `/people-analytics?onglet=recrutement`, `/people-analytics?onglet=insights` et l'ancienne `/recrutement/statistiques`. | session principale |
| 05/12/2026 | D-278 : page « Mon pipeline » (`/recrutement/pipeline`, RG-REC-117) : RH_ADMIN en vue RH seulement ; candidatures actives des offres publiées **qu'il gère** (`cree_par`) ; liste blanche nom, prénom, offre, étape, jours dans l'étape, date du dernier entretien ; jamais e-mail, téléphone, compétences ni CV. Refus neutre tracé (`pipeline`) pour manager, collaborateur et RH hors vue RH. `?fiche=<id>` sur le tableau d'une offre n'ouvre que les cartes déjà renvoyées par le serveur. Cas de contournement : manager et collaborateur ouvrent `/recrutement/pipeline` ; un RH ouvre `?fiche=` avec l'identifiant d'une candidature d'une autre offre (aucune fiche ouverte). | session principale |

## Lot D (D-303)

| Action | RH_ADMIN (vue RH) | MANAGER | COLLABORATEUR | Futur collaborateur |
|---|---|---|---|---|
| Saisir le coût de diffusion d'une offre | ✅ (tracé) | ❌ | ❌ | ❌ |
| Voir délai par source et coût par recrutement (agrégats, seuil 3) | ✅ | ❌ | ❌ | ❌ |
| Choisir le parrain d'une recrue | ✅ (tracé) | ❌ | ❌ | ❌ |
| Voir et cocher ses tâches de parrain (nom, poste, arrivée de la recrue) | si parrain | si parrain | si parrain | ❌ |
| « Ma première semaine » : manager, parrain, collègues (prénom, nom, poste) | — | — | — | ✅ à partir de J-7 |
| Proposer un salaire à approuver | ✅ ses offres (tracé) | ❌ | ❌ | ❌ |
| Approuver ou refuser le salaire proposé | en secours seulement | ✅ manager de l'offre (tracé) | ❌ | ❌ |
| Envoyer ou révoquer un lien de créneaux (RG-REC-134) | ✅ ses offres (tracé) | ❌ | ❌ | ❌ |
| Choisir un créneau (page publique, jeton valable 7 jours, usage unique) | — | — | — | candidat sans compte : intitulé de l'offre et créneaux seulement |
