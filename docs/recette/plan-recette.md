# Plan de recette — Import CSV et connexion (socle GTA)

> Rédigé par **testeur-qa** le 18/11/2026. Version visée : https://gouvernance-it-projet.vercel.app, branche `main`, commit `1a01be4`.
> **Les résultats attendus viennent des règles validées** (`docs/regles/import-csv.md`, RG-GTA-01 à 43), de `docs/rgpd/matrice-droits.md` (CT-IMP, CT-AUTH, CT-INC) et des maquettes validées. Jamais du comportement de l'application.
> Ce plan est un document vivant. Résultats de la ronde 1 : `pv-import-ronde-1.md`. Anomalies : `anomalies.md`. À jouer par l'équipe : `a-jouer-par-l-equipe.md`.
> Seule l'équipe déclare la fonctionnalité « terminée » (CLAUDE.md §8).

---

## 0. Lecture du plan

### 0.1 Qui exécute quoi

| Code | Signification |
|---|---|
| **QA-web** | Joué par testeur-qa **sans identifiant**, sur l'URL publique (curl, Playwright). |
| **QA-local** | Joué par testeur-qa sur le **moteur d'import en local** (`npx tsx docs/recette/scripts/pieges-csv.ts executer`) : vérifie la règle de calcul, **pas** la version en ligne. Ne suffit jamais à valider un cas. |
| **ÉQUIPE** | Doit être joué **connecté** par un membre de l'équipe (testeur-qa n'a aucun identifiant et n'en demande jamais). |
| **DEV/ÉQUIPE** | Demande un accès que seule l'équipe a : tableau de bord Supabase (schéma, stockage, journaux), journaux Vercel, dépôt. |
| **HÔTE** | Test faisable par testeur-qa **dès que l'adresse du projet Supabase lui est donnée** (script `scripts/rls-lecture-directe.sh`, aucune donnée ni secret échangé). |

Colonne « Ronde 1 » : **OK** / **KO (ANO-xxx)** / **À JOUER** / **OK local** (règle vérifiée sur le moteur seulement, reste à jouer en ligne) / **N/A**.

### 0.2 Comptes à utiliser (CSV fictif, mot de passe = celui du README, que l'équipe saisit elle-même)

| Rôle | Compte | Utilisation |
|---|---|---|
| RH_ADMIN actif | **1091** Isabelle LEFEVRE `i.lefevre@entreprise.fr` | Import, incohérences, historiques |
| RH_ADMIN actif (2e personne) | **1093** Sebastien DURAND `s.durand@entreprise.fr` | Traiter la ligne de 1091 ; sessions croisées |
| MANAGER actif | **1002** Adrien FRANCOIS `a.francois@entreprise.fr` (équipe RH, manager de 1004) ; 1094 Francois PERRIN (DG) pour la ligne hiérarchique | Contournements |
| COLLABORATEUR actif | **1004** Christophe FONTAINE `c.fontaine@entreprise.fr` | Contournements |
| Inactif (manager, CDD échu 28/10/2024) | **1006** Camille MEYER `c.meyer@entreprise.fr` | Connexion refusée |
| RH_ADMIN inactif (stage échu) | **1012** Maxime DURAND `m.durand@entreprise.fr` | Connexion refusée (D-024) |

### 0.3 PRÉCAUTION IMPORTANTE : la base en ligne est partagée avec la démonstration

Les imports **écrivent dans la vraie base** de la version en ligne, et les historiques sont **non modifiables** (I-08, INC-08, triggers de la base) : une fois un import de test fait, sa ligne dans l'historique des imports et dans l'historique des rejets reste **pour toujours**, y compris le jour de la soutenance. Un fichier peut aussi créer des personnes, des comptes et des lignes « En attente » qui déclenchent la **bannière non fermable** « Incohérences à traiter » sur l'accueil des RH_ADMIN.

Les fichiers de `docs/recette/csv-pieges/` sont classés pour cela :

| Catégorie | Effet sur la base en ligne (déjà chargée avec les 98 collaborateurs) | Où le jouer |
|---|---|---|
| **A** Refus entier | Aucune fiche changée. Une ligne « Refusé » est ajoutée à l'historique des imports. | En ligne, sans risque pour les fiches |
| **B** Rejets seuls | Aucune fiche changée (les autres lignes sont identiques à la base : « sans changement »). Ajoute des entrées à l'historique des rejets. | En ligne, sans risque pour les fiches |
| **C** Incohérences | Aucune fiche changée, mais une ligne **« En attente »** apparaît (bannière non fermable). À traiter ensuite (rejet manuel avec motif) : cela ajoute encore à l'historique. | En ligne **ou** environnement de test |
| **D** Modifie la base | Change des fiches réelles (salaire, profil, manager, dates…). | **Environnement de test uniquement** (voir ci-dessous) |
| **E** Nouvelles personnes | Crée la personne fictive 1101 et son compte (E01, E03 à E06) ou une ligne en attente (E02). | **Environnement de test** de préférence |

**Recommandation de testeur-qa (à décider par l'équipe)** : monter un **second projet Supabase + un déploiement Vercel « Preview »** dédiés à la recette (mêmes variables, autre base), pré-charger avec le même workflow (D-050), et y jouer les catégories C, D et E et les tests qui exigent une **base vide** (tous les critères d'acceptation « copie du fichier conforme » des RG-GTA-02 à 43 supposent 1097, 1024, 1101… **absents** de la base : sur la base en ligne déjà chargée, ils se lisent avec RG-GTA-28 et RG-GTA-34, point 3). Si l'équipe préfère n'utiliser que la version en ligne : ne jouer que A, B, C et le réimport du fichier remis, et ne pas jouer D ni E avant d'avoir décidé comment « nettoyer » les historiques avant le **gel du 10/01/2027**.

Tout test marqué **[DANGER]** peut, s'il est mal géré par l'application, **retirer des droits aux 5 RH_ADMIN** (CT-IMP-28 / A09) : à ne jouer qu'avec une procédure de secours (relancer le workflow de pré-chargement D-050, qui rétablit les profils du fichier conforme).

### 0.4 Fichiers de test

Tous dans `docs/recette/csv-pieges/` (liste détaillée dans `LISEZ-MOI.md`), fabriqués par `scripts/pieges-csv.ts` à partir de copies **fictives** : `docs/donnees/*` n'est jamais modifié. Les deux fichiers de référence sont utilisés **tels quels** depuis `docs/donnees/` (lecture seule) :

- `collaborateurs.csv` (conforme, UTF-8, `,`, AAAA-MM-JJ) ;
- `collaborateurs_original_cp1252.csv` (remis : Windows-1252, `;`, JJ/MM/AAAA).

### 0.5 Particularité de la base en ligne (à garder en tête)

La base a été pré-chargée avec le fichier **conforme**. Conséquences sur les attendus :

1. Réimporter le **remis** ou le **conforme** → « 0 création, 0 mise à jour, **98 sans changement**, 2 rejets, 0 incohérence, **61 avertissements** sur 48 lignes » (RG-GTA-28, RG-GTA-03 critère 3).
2. Une copie où **1097** passe en `FIN` : 1097 existe déjà → la ligne passe « En attente » mais **1097 reste dans la liste** avec son service ACHAT (RG-GTA-34 point 3) ; ce n'est donc **pas** le « 97 importées » de RG-GTA-15, valable sur base vide (joué en local : OK).
3. Les compteurs « 100 / 98 (73 + 25) / 2 / 0 / 61 / 226 / 22 » du **premier** import ne se rejouent en ligne qu'avec un **environnement vide** ; en ligne, ils se vérifient sur le **rapport du pré-chargement** (historique des imports) et sur le **réimport** du remis.

---

## 1. Connexion et comptes (RG-GTA-29, matrice §2, CT-AUTH)

| N° | Règle | Étant donné / Quand / Alors | Compte | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-AUTH-01 | RG-GTA-29 | Visiteur sans session ouvre `/`, `/moi`, `/administration/...` → renvoi à `/connexion`, **aucune donnée** dans la réponse | — | QA-web | **OK** (12 adresses, 307) |
| TC-AUTH-02 | RG-GTA-29 / R-01 | Page de connexion : titre « Content de te revoir », champs « E-mail professionnel » et « Mot de passe » avec libellés visibles, bouton « Afficher » (« Afficher le mot de passe »), bouton « Se connecter », encart démo, pied « Projet M2 SIRH 2026-2027 · données fictives » | — | QA-web | **OK** |
| TC-AUTH-03 | RG-GTA-29 pt 5 ; Q-UX-08 | « Mot de passe oublié ? Contactez le service RH. » affiché **sans lien** (aucune balise `<a>` sur la page) | — | QA-web | **OK** |
| TC-AUTH-04 | RG-GTA-29 ; RJ-13 | Ni mot de passe de démo ni adresse e-mail de compte dans la page ni dans les scripts publics | — | QA-web | **OK** |
| TC-AUTH-05 | RG-GTA-29 | 1004 se connecte avec `c.fontaine@entreprise.fr` + mot de passe de démo → accueil, rôle COLLABORATEUR, fiche de 1004 | 1004 | ÉQUIPE | À JOUER |
| TC-AUTH-06 | RG-GTA-29 ; CT-AUTH-01 | 1006 (inactif) avec le **bon** mot de passe → « Votre compte est inactif. Contactez le service RH. » ; aucune page accessible ensuite | 1006 | ÉQUIPE | À JOUER |
| TC-AUTH-07 | CT-AUTH-01 | 1012 (RH_ADMIN inactif) → même message ; tenter ensuite `/administration/import` → page de connexion | 1012 | ÉQUIPE | À JOUER |
| TC-AUTH-08 | CT-AUTH-02 | Mauvais mot de passe, puis adresse inexistante → **même** message « Identifiant ou mot de passe incorrect. » (aucune indication que l'e-mail existe) | 1006 puis inconnu | QA-web (adresse fictive) + ÉQUIPE (mauvais mot de passe d'un vrai compte) | **OK** pour l'adresse inexistante ; mot de passe faux d'un vrai compte : À JOUER |
| TC-AUTH-09 | R-01 accessibilité | Soumission vide → messages « Saisissez votre e-mail professionnel. » / « Saisissez votre mot de passe. », focus sur le premier champ en erreur | — | QA-web | **OK** |
| TC-AUTH-10 | CT-AUTH-03 ; D-014, D-024 | 1093 connecté sur l'écran d'import ; 1091 réimporte une copie où la fin de contrat de 1093 est passée ; 1093 clique → session coupée | 1093 + 1091 | ÉQUIPE (environnement de test, catégorie D) | À JOUER |
| TC-AUTH-11 | CT-AUTH-04 ; P-02 | 1093 connecté ; réimport où 1093 devient COLLABORATEUR ; 1093 ouvre l'import puis les incohérences → « Accès refusé » **sans reconnexion** | 1093 + 1091 | ÉQUIPE (test) | À JOUER |
| TC-AUTH-12 | CT-AUTH-05 ; P-08 | Inscription libre via le service d'authentification avec la clé publique → refusée | — | HÔTE | À JOUER (adresse du projet Supabase non communiquée) |
| TC-AUTH-13 | CT-AUTH-06 ; QR-04 | Aucune fonction de réinitialisation du mot de passe (écran absent ; service « recover » sans effet) ; compte inactif non réactivé | 1006 | QA-web (écran) / HÔTE (service) | Écran **OK** ; service À JOUER |
| TC-AUTH-14 | CT-AUTH-07 | 1004 tente de changer son mot de passe (écran absent), puis celui de 1005 par appel direct au service | 1004 | ÉQUIPE + HÔTE | À JOUER |
| TC-AUTH-15 | CT-AUTH-08 ; D-013 | Connexion avec `m.muller@entreprise.fr` → compte de **1025** (fiche « Mickael MULLER ») ; 1038 n'a aucun compte | 1025 | ÉQUIPE | À JOUER |
| TC-AUTH-16 | CT-IMP-10 | 1004 modifie ses « métadonnées utilisateur » pour y mettre `RH_ADMIN`, puis ouvre `/administration/import` → « Accès refusé » (rôle lu dans la base) | 1004 | ÉQUIPE (outils du navigateur) ou HÔTE avec session | À JOUER |
| TC-AUTH-17 | D-038 QR-16 | 30 minutes sans action → renvoi à la connexion avec « session expirée » | tout | ÉQUIPE (30 min) | À JOUER |
| TC-AUTH-18 | CT-INC-19 | 1093 se déconnecte puis « Retour » du navigateur → aucune donnée réaffichée, page de connexion (aussi sur téléphone) | 1093 | ÉQUIPE | À JOUER |
| TC-AUTH-19 | P-13 | En-têtes `Cache-Control: no-store`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, HSTS | — | QA-web | **OK** |

---

## 2. Droits sur l'import (matrice §3.4, CT-IMP) — 3 rôles, côté serveur

| N° | Cas (matrice) | Alors | Compte | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-DRT-01 | CT-IMP-03 | Sans session, adresse de l'import → connexion | — | QA-web | **OK** |
| TC-DRT-02 | CT-IMP-01 | 1004 saisit à la main `/administration/import` → « Accès refusé » (« Oups, cette page n'est pas pour toi. »), **aucun formulaire** ; idem sur téléphone | 1004 | ÉQUIPE | À JOUER |
| TC-DRT-03 | CT-IMP-02 | 1002 même adresse → même page de refus | 1002 | ÉQUIPE | À JOUER |
| TC-DRT-04 | CT-IMP-04 ; RG-GTA-01 pt 2 | 1004 envoie **directement au service d'import** `D01-salaire-1004-9999.csv` avec sa session (outils du navigateur, copie de la requête de l'écran d'un RH_ADMIN rejouée avec le cookie de 1004) → refus ; salaire de 1004 inchangé ; **aucune ligne** ajoutée à l'historique des imports | 1004 | ÉQUIPE (ou DEV) | À JOUER |
| TC-DRT-05 | CT-IMP-05 | 1002 même manœuvre avec un fichier qui le met RH_ADMIN → refus ; profil inchangé | 1002 | ÉQUIPE | À JOUER |
| TC-DRT-06 | CT-IMP-06 ; P-05 | 1004 écrit **directement dans la base** (clé publique + sa session) : passer son `profil_acces` à RH_ADMIN, changer son salaire, ajouter un collaborateur → refus par la base | 1004 | ÉQUIPE/DEV (outils) ; HÔTE pour la version sans session | À JOUER |
| TC-DRT-07 | CT-IMP-06/07 ; I-10 | **Sans session**, lecture directe des 7 tables (`collaborateurs`, `imports`, `anomalies_import`, `lignes_incoherence`, `historique_rejets`, `journal_modifications`, `tentatives_refusees`) et des tables futures avec la seule clé publique → aucune ligne ; écriture refusée | — | HÔTE | À JOUER (script prêt : `scripts/rls-lecture-directe.sh`) |
| TC-DRT-08 | CT-IMP-07 | 1004 puis 1002 lisent directement `imports`, `anomalies_import` → vide ou refus | 1004, 1002 | ÉQUIPE/DEV | À JOUER |
| TC-DRT-09 | CT-IMP-08 ; P-07 | 1091 a fait un import ; 1002 ouvre `/administration/import/rapports/<id>` puis d'autres numéros → même page « Accès refusé », sans dire si le rapport existe | 1002 | ÉQUIPE | À JOUER |
| TC-DRT-10 | CT-IMP-08 | Sans session, `/administration/import/rapports/<n'importe quoi>` → connexion | — | QA-web | **OK** |
| TC-DRT-11 | RG-GTA-33 ; CT-INC-01 | 1094 (MANAGER) saisit `/administration/import/historique`, `/administration/incoherences`, `/administration/incoherences/historique` → « Accès refusé » ; aucun compteur ni bannière d'incohérences dans son menu | 1094 | ÉQUIPE | À JOUER |
| TC-DRT-12 | V-09 | MANAGER et COLLABORATEUR : aucune entrée « Import » / « Incohérences » dans la barre latérale ni la barre du bas, **même grisée** ; RH_ADMIN : entrées présentes | 1002, 1004, 1091 | ÉQUIPE | À JOUER |
| TC-DRT-13 | P-07 | MANAGER ou COLLABORATEUR ouvre une adresse inexistante sous `/administration/…` (ex. `/administration/xyz`) → **même** « Accès refusé » (ne révèle pas si la page existe) ; RH_ADMIN → « page introuvable » | 1004, 1091 | ÉQUIPE | À JOUER |
| TC-DRT-14 | CT-INC-02 | 1004 ouvre `/administration/incoherences/<identifiant au hasard>` → « Accès refusé » (identifiant non prévisible : UUID) | 1004 | ÉQUIPE | À JOUER |
| TC-DRT-15 | CT-IMP-14 ; D-049 | Aucune adresse publique ne permet de relancer le pré-chargement ; `/dev/composants` : **404** en production, même pour un RH_ADMIN connecté | 1091 | QA-web (redirection sans session) + ÉQUIPE (connecté : 404) | Sans session **OK** ; connecté À JOUER |
| TC-DRT-16 | CT-IMP-14 ; D-047 ; RG-GTA-29 | Mot de passe de démo présent **uniquement** dans le README : recherche dans tout le dépôt, l'historique git et les fichiers publics ; clé `service_role` absente des fichiers téléchargés par le navigateur | — | QA-web + QA-local (dépôt, historique, 5 branches) | **OK** |
| TC-DRT-17 | CT-IMP-15 | 1091 dépose : un fichier de plus de 1 Mo (`A10`), un PDF/PNG renommé `.csv` (`A05`), un classeur renommé (`A06`), un `.txt` (`A07`) → chacun refusé avec un message clair, base inchangée | 1091 | ÉQUIPE (catégorie A, sans risque) | À JOUER ; messages vérifiés en QA-local (OK local) |
| TC-DRT-18 | CT-IMP-16 ; RG-GTA-36 | `B09` (`=1+1`), `B10` (`+1+1`) → lignes rejetées, aucune formule exécutée | 1091 | ÉQUIPE | À JOUER (OK local) |
| TC-DRT-19 | CT-IMP-17 ; CT-INC-18 | `E02` : `<img src=x onerror=alert(1)>` dans le nom → affiché comme texte dans l'incohérence, la liste, l'historique ; **aucune fenêtre d'alerte** ; motif de rejet manuel idem | 1091 | ÉQUIPE | À JOUER |
| TC-DRT-20 | CT-IMP-18 | Renommer un CSV valide en `<script>alert(1)</script>.csv` puis l'importer (sur les systèmes qui l'autorisent) → le nom s'affiche en texte dans l'historique | 1091 | ÉQUIPE | À JOUER |
| TC-DRT-21 | CT-IMP-19 ; RG-GTA-03 pt 6, critère 4 | `B08` (`abc` en salaire) : valeur visible à l'écran de fin d'import, « valeur masquée » dans l'historique | 1091 | ÉQUIPE | À JOUER — **écart connu** (ANO-002) : la valeur est masquée dès la fin d'import |
| TC-DRT-22 | CT-IMP-20 ; I-08 | Aucun moyen de modifier/supprimer une ligne d'historique (écran, appel direct, base) | 1091 | ÉQUIPE/DEV + HÔTE | À JOUER (schéma : triggers vus dans la migration, OK par lecture) |
| TC-DRT-23 | CT-IMP-21 ; I-07 | Réimport où le salaire de 1004 change → trace « modification de salaire » (1004, ancienne, nouvelle, auteur 1091, date, import) lisible d'un RH_ADMIN seulement | 1091 | ÉQUIPE (test) | À JOUER (OK local : journal produit) |
| TC-DRT-24 | CT-IMP-22 | Réimport où 1004 devient RH_ADMIN ; 1004 recharge sa page → droits RH_ADMIN immédiats ; trace « changement de profil » ; le rapport signale le changement | 1091 + 1004 | ÉQUIPE (test) | À JOUER (OK local) |
| TC-DRT-25 | CT-IMP-23 | Double clic sur « Lancer l'import » ou deux onglets → un seul import, « Un import est déjà en cours », une seule ligne d'historique | 1091 | ÉQUIPE | À JOUER |
| TC-DRT-26 | CT-IMP-24 | Journaux Vercel et Supabase après un import fautif : aucun salaire, date de naissance ni ligne complète | — | DEV/ÉQUIPE | À JOUER |
| TC-DRT-27 | CT-IMP-25 | Aucun fichier conservé (stockage de fichiers Supabase vide ; seuls nom, taille, empreinte dans l'historique) | — | DEV/ÉQUIPE | À JOUER (code : le fichier n'est jamais écrit — lu en mémoire, **OK par lecture**) |
| TC-DRT-28 | CT-IMP-26 ; RG-GTA-40 | `D03` : 1091 modifie son propre salaire → import permis, avertissement « Cet import modifie votre propre fiche (1091) : salaire brut mensuel », trace, montant absent de la trace d'historique | 1091 | ÉQUIPE (test) | À JOUER (OK local) |
| TC-DRT-29 | CT-IMP-27 ; RG-GTA-37, 38 | Nom de 300 caractères → ligne rejetée ; 5 001 lignes (`A11`) → refusé en entier ; 1,2 Mo (`A10`) refusé | 1091 | ÉQUIPE | À JOUER (OK local) |
| TC-DRT-30 | CT-IMP-28 ; RG-GTA-39 **[DANGER]** | `A09` (5 RH_ADMIN en MANAGER) → « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif… » ; les 5 restent RH_ADMIN | 1091 | ÉQUIPE (test, avec procédure de secours) | À JOUER (OK local) |
| TC-DRT-31 | CT-IMP-29 ; RG-GTA-41 | Fichier remis : 22 intitulés corrigés signalés comme conversions ; aucun écran/service pour modifier la liste | 1091 | ÉQUIPE | À JOUER (OK local : 22) |
| TC-DRT-32 | CT-IMP-09 ; D-027 Q-UX-04 | Aucun bouton « Télécharger le rapport » en S3 (la capture 06 en montre un : X-04) | 1091 | ÉQUIPE | À JOUER |
| TC-DRT-33 | RG-GTA-30 | « Appel direct » avec méthodes inhabituelles (PUT, DELETE) sans session → connexion | — | QA-web | **OK** |
| TC-DRT-34 | CT-INC-22 ; P-12 | Demande venue d'une autre origine (formulaire piégé) vers une action de décision → refusée (revue de code : contrôle d'origine natif des actions serveur de Next.js) | 1093 | DEV/ÉQUIPE | À JOUER |

---

## 3. Incohérences à traiter (matrice §3.9, CT-INC)

Jeu de test : `C08-jeu-matrice-3-9.csv` (1004 `MARKETING`, 1005 taux `80`, 1002 manager `9999`, **1091** `PRESIDENCE` + salaire, 1101 `Interim`) importé par 1091 dans l'**environnement de test**. Pour chaque refus, vérifier que la ligne est toujours « En attente », la fiche inchangée, aucune trace de décision.

| N° | Cas | Compte | Exécutant | Ronde 1 |
|---|---|---|---|---|
| TC-INC-01 | CT-INC-01 : 1004 puis 1002 saisissent la liste des incohérences → « Accès refusé », aucun compteur dans leur menu | 1004, 1002 | ÉQUIPE | À JOUER (sans session : OK) |
| TC-INC-02 | CT-INC-02 : 1002 ouvre le détail relevé par 1093, puis d'autres identifiants → « Accès refusé » à chaque fois | 1002 | ÉQUIPE | À JOUER |
| TC-INC-03 | CT-INC-03 : 1002 appelle le service de validation avec `code_service = RH` → refus | 1002 | ÉQUIPE/DEV | À JOUER |
| TC-INC-04 | CT-INC-04 : 1004 appelle les services « rejeter » (1101) et « accepter la conversion » (1005) → refus | 1004 | ÉQUIPE/DEV | À JOUER |
| TC-INC-05 | CT-INC-05 : 1004, 1002 lisent directement `lignes_incoherence` et `historique_rejets` → vide/refus | 1004, 1002 ; sans session : HÔTE | ÉQUIPE/HÔTE | À JOUER |
| TC-INC-06 | CT-INC-06 : écriture directe (passer la ligne à « Validée », changer le salaire) → refus | 1004 | ÉQUIPE/DEV | À JOUER |
| TC-INC-07 | CT-INC-07 ; RG-GTA-32 pt 6 : 1091 ouvre **sa** ligne, tente corriger/valider/rejeter (écran **et** appel direct) → « Cette ligne concerne votre propre fiche… » ; 1093 la traite, auteur 1093 dans la trace | 1091, 1093 | ÉQUIPE | À JOUER |
| TC-INC-08 | CT-INC-08 : deux validations simultanées de 1101 → une seule réussit, une fiche, un compte, une trace | 1091, 1093 | ÉQUIPE | À JOUER |
| TC-INC-09 | CT-INC-09 : après validation de 1101 par 1093, 1091 tente rejet/nouvelle validation/suppression d'historique → refus | 1091 | ÉQUIPE | À JOUER |
| TC-INC-10 | CT-INC-10 : validation de 1004 avec `id_collaborateur = 1005` ajouté dans la requête → refus ou ignoré ; 1005 inchangé | 1093 | ÉQUIPE/DEV | À JOUER |
| TC-INC-11 | CT-INC-11 : corrections invalides une à une (salaire `=1+1`, taux `1.5`, code `MARKETING`, e-mail de 1025, date `2015-13-01`, nom de 300 caractères, profil `SUPERADMIN`) → chaque validation refusée, ligne en attente | 1093 | ÉQUIPE | À JOUER |
| TC-INC-12 | CT-INC-12 ; INC-04, 04 bis, 05 : accepter la conversion en ajoutant `1.0` → 0,8 appliqué ; refuser → ligne en attente ; accepter puis « Changer » → retour à `80`, trace d'annulation sans effacer la trace d'acceptation ; après validation, annulation refusée | 1093 | ÉQUIPE | À JOUER |
| TC-INC-13 | CT-INC-13 : manager de 1002 corrigé en 1003 (boucle) → « Ce choix de manager crée une boucle hiérarchique. » | 1093 | ÉQUIPE | À JOUER |
| TC-INC-14 | CT-INC-14 ; RG-GTA-39 : validation qui laisse zéro RH_ADMIN actif → refusée ; sinon permise | 1093 | ÉQUIPE (test) | À JOUER |
| TC-INC-15 | CT-INC-15 ; D-038 : liste sans salaire ni date de naissance ; détail de 1091 masqué par défaut, visible après « Afficher » ; historique « valeur masquée » et sans nom ; ordinateur et téléphone | 1093 | ÉQUIPE | À JOUER |
| TC-INC-16 | CT-INC-16 : après rejet de 1101, le contenu complet de la ligne n'existe plus ; historique minimal ; aucun compte | 1093 | DEV/ÉQUIPE | À JOUER |
| TC-INC-17 | CT-INC-17 : 1093 sur la liste, réimport qui le passe COLLABORATEUR, clic « Valider » → « Accès refusé » sans reconnexion | 1093, 1091 | ÉQUIPE (test) | À JOUER |
| TC-INC-18 | CT-INC-18 : rejet avec un commentaire `<img src=x onerror=alert(1)>` → affiché comme texte | 1093 | ÉQUIPE | À JOUER |
| TC-INC-19 | CT-INC-20 : aucun compte pour 1101 avant et après le rejet | — | ÉQUIPE | À JOUER |
| TC-INC-20 | CT-INC-21 : 1004 (ligne en attente) ouvre sa fiche ; 1002 ouvre celle de 1004 → valeurs **actuelles** en base, aucune mention de la ligne en attente | 1004, 1002 | ÉQUIPE | À JOUER (nécessite la fiche collaborateur, fonctionnalité non encore livrée : `/moi` seulement — à vérifier) |

---

## 4. Critères d'acceptation par règle (RG-GTA-01 à 43)

« Base vide » = environnement de test non chargé ; sur la base en ligne, lire §0.5. Chaque critère est numéroté TC-IMP-<règle>.<n>. « **Local** » = vérifié sur le moteur (preuve : `preuves/moteur-local.txt` et `npm test`).

### 4.1 Droits, issues, rapport (RG-GTA-01 à 04)

| N° | Règle | Critère (résumé fidèle) | Fichier | Compte | Exécutant | Ronde 1 |
|---|---|---|---|---|---|---|
| TC-IMP-01.1 | RG-GTA-01 | 1091 ouvre l'import : bouton « Importer un fichier CSV » dispo ; « Importer » ouvre d'abord la fenêtre de confirmation (Annuler : rien n'est importé ; focus sur « Annuler ») | — | 1091 | ÉQUIPE | À JOUER |
| TC-IMP-01.2 | RG-GTA-01 | 1004 envoie un fichier au service d'import → refus, rien créé/modifié | D01 | 1004 | ÉQUIPE | À JOUER (= TC-DRT-04) |
| TC-IMP-01.3 | RG-GTA-01 | Application fraîchement déployée : la liste des collaborateurs contient les **98** du conforme | — | 1091 | ÉQUIPE | À JOUER (liste non livrée : vérifier via l'historique des imports « Pré-chargement (système) : 98 importées, 2 rejetées ») |
| TC-IMP-02.1 | RG-GTA-02 | `nom` vide ligne 38 (1037) → 1037 non créé, 97 autres importées | (variante de B01 sur 1037) | 1091 | ÉQUIPE | À JOUER (Local OK sur B01/1036) |
| TC-IMP-02.2 | RG-GTA-02 / 07 | Sans colonne `email` → « Colonne obligatoire absente : email », rien importé | A01 | 1091 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-02.3 | RG-GTA-02 | 1097 en `FIN` **et** date `2020-13-01` → ligne 98 **rejetée** (pas en incohérence), deux anomalies citées | B14 | 1091 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-03.1 | RG-GTA-03 | Premier import du remis : « Windows-1252 converti en UTF-8 », « point-virgule converti en virgule », « 226 dates converties », « 22 intitulés de poste corrigés », **100 lues, 98 importées (73 actives, 25 inactives), 2 rejetées, 0 incohérence, 61 avertissements sur 48 lignes** | remis | système | Rapport du pré-chargement à ouvrir (ÉQUIPE) ; **Local OK** | À JOUER (Local OK : 100/98/73/25/2/0/61/48/226/22) |
| TC-IMP-03.2 | RG-GTA-03 | Filtre « Rejets » : exactement 2 lignes (39 et 101), colonne « Adresse e-mail (email) », valeur, raison | remis | 1091 | ÉQUIPE | À JOUER |
| TC-IMP-03.3 | RG-GTA-03 ; RG-GTA-28 | Réimport du même fichier : de nouveau **61 avertissements** sur 48 lignes | conforme ou remis | 1091 | ÉQUIPE (sans risque : « 98 sans changement ») | À JOUER (Local OK) |
| TC-IMP-03.4 | RG-GTA-03 | `abc` en salaire : en clair à l'écran de fin, « valeur masquée » depuis l'historique | B08 | 1091 | ÉQUIPE | À JOUER — **écart connu ANO-002** |
| TC-IMP-03.5 | RG-GTA-03 pt 3, 4, 5 | Rapport : en-tête (fichier, date, auteur), 5 cartes de compteurs avec libellé écrit, liste avec ligne, identifiant, colonne (libellé **et** nom technique), valeur, raison, niveau ; filtres niveau et raison ; **25 par page** ; valeur très longue tronquée à 50 caractères + « … » | remis / B11 | 1091 | ÉQUIPE | À JOUER |
| TC-IMP-03.6 | RG-GTA-03 pt 7 ; D-040 | Après un import avec rejets : bannière d'alerte **fermable** ; sans anomalie : « Aucune anomalie », pas de bannière | remis / sans rejet | 1091 | ÉQUIPE | À JOUER |
| TC-IMP-04.1 | RG-GTA-04 | En-tête seul → « Le fichier ne contient aucun collaborateur », base inchangée | A03 | 1091 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-04.2 | RG-GTA-04 | Conforme + 3 lignes vides → **100 lues** (pas 103) | (conforme avec lignes vides en fin : à ajouter à la main) | 1091 | ÉQUIPE | À JOUER ; Local : A04 OK (lignes vides seules) |
| TC-IMP-04.3 | RG-GTA-04 | Fichier vide (0 octet) → refus clair ; non CSV → « Le fichier n'est pas un CSV lisible » | A02, A05, A06 | 1091 | ÉQUIPE | À JOUER (Local OK) ; contrôle navigateur à vérifier (0 octet refusé avant envoi) |

### 4.2 Lecture du fichier (RG-GTA-05 à 11)

| N° | Règle | Critère | Fichier | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-IMP-05.1 | RG-GTA-05 | Remis : fiche 1001 « Employé N3 » ; 1013 compétence « Cybersécurité » ; sans caractère parasite ; rapport mentionne la conversion d'encodage | remis | ÉQUIPE (fiche non livrée → via rapport) | À JOUER (Local : accents OK dans `npm test`) |
| TC-IMP-05.2 | RG-GTA-05 | Conforme : **aucune** conversion d'encodage mentionnée | conforme | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-06.1 | RG-GTA-06 | Remis : 5 compétences de 1001 séparées ; conversion de séparateur mentionnée | remis | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-07.1 | RG-GTA-07 | Sans `email` : « Import refusé : colonne obligatoire absente : email » ; rien créé | A01 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-07.2 | RG-GTA-07 | `nom` et `prenom` inversés dans l'en-tête **et** les données → 1001 = MEYER, Sophie | à fabriquer à la main | ÉQUIPE (test) | À JOUER (Local : tests du développeur) |
| TC-IMP-07.3 | RG-GTA-07 | Sans `competences_cles` : 100 lignes traitées + « Colonne facultative absente : competences_cles » | à fabriquer à la main | ÉQUIPE | À JOUER |
| TC-IMP-07.4 | RG-GTA-07 pt 5 | Colonne en double → refus | A08 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-08.1 | RG-GTA-08 | Virgule en moins ligne 50 (1049) → « Ligne malformée : 18 champs trouvés, 19 attendus » | B12 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-08.2 | RG-GTA-08 | Conforme : ligne 2 (1001, `date_fin_contrat` vide) **non signalée** | conforme | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-09.1 | RG-GTA-09 ; CDC §4.2 | `nom` vide ligne 37 (1036) → « Ligne 37 — Nom (nom) — valeur obligatoire manquante — ligne rejetée » ; 1036 absent de la liste | B01 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-09.2 | RG-GTA-09 | Les 7 `id_manager` vides (1012, 1014, 1015, 1091, 1093, 1094, 1095) **non rejetés** | conforme | ÉQUIPE | À JOUER (Local OK : 7 avertissements « Aucun manager ») |
| TC-IMP-10.1 | RG-GTA-10 | Remis : 1001 né le 24/11/1981, embauché le 01/02/2022 ; « 226 dates converties » | remis | ÉQUIPE | À JOUER (Local OK : 226) |
| TC-IMP-10.2 | RG-GTA-10 | Conforme : aucune date convertie | conforme | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-11.1 | RG-GTA-11 ; CDC §4.2 | `2015-13-01` en embauche de 1001 → « Ligne 2 (1001) — Date d'embauche (date_embauche) — date invalide : « 2015-13-01 » — ligne rejetée » ; **absente** des incohérences | B02 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-11.2 | RG-GTA-11 ; RG-GTA-33 | `31/02/2020` en naissance de 1002 → ligne 3 rejetée ; historique : « valeur masquée » | B03 | ÉQUIPE | À JOUER (Local OK ; sur base vide, 5 subordonnés de 1002 passent en incohérence « Manager 1002 introuvable » : conforme à RG-GTA-22) |
| TC-IMP-11.3 | RG-GTA-11 | `29/02/2025` rejetée ; `29/02/2024` acceptée | B15 | ÉQUIPE | À JOUER (Local OK pour 2025) |

### 4.3 Identifiants, e-mails, valeurs inconnues (RG-GTA-12 à 16)

| N° | Règle | Critère | Fichier | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-IMP-12.1 | RG-GTA-12 | Seconde ligne 1042 en ligne 102 → « Identifiant 1042 déjà présent ligne 43 » ; 1042 reste Julie MORIN | B04 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-13.1 | RG-GTA-13 ; D-013 | Conforme/remis : ligne 39 (1038) « adresse déjà utilisée ligne 26 (1025) : m.muller@entreprise.fr » et ligne 101 (1100) « … ligne 83 (1082) : e.garcia@entreprise.fr » | conforme | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-13.2 | RG-GTA-13 | `c.fontaine-entreprise.fr` → « Adresse e-mail invalide » | B06 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-13.3 | RG-GTA-13 | `C.Fontaine@Entreprise.fr` → enregistré en minuscules | D09 | ÉQUIPE | À JOUER (Local OK : sans changement) |
| TC-IMP-13.4 | RG-GTA-13 pt 4 | E-mail repris par un autre collaborateur déjà en base → rejet | B05 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-14.1 | RG-GTA-14 | `Interim` (1042, ligne 43) → **incohérence** « type_contrat « Interim » non autorisé. Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance » ; **base vide** : 1042 absent de la liste ; **base en ligne** : fiche inchangée, entrée en attente | C01 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-14.2 | RG-GTA-14 | RH_ADMIN choisit « CDI » et valide → 1042 en CDI ; historique « Interim → CDI, validé par 1091 » | C01 | ÉQUIPE (test) | À JOUER |
| TC-IMP-14.3 | RG-GTA-14 | Conforme : 59 CDI, 18 CDD, 7 alternances, 7 stages, 7 freelances ; 6 RH_ADMIN, 20 MANAGER, 72 COLLABORATEUR | conforme | ÉQUIPE | À JOUER (Local : tests du développeur) |
| TC-IMP-15.1 | RG-GTA-15 | `FIN` pour 1097 → **base vide** : 97 importées, 2 rejetées, 1 incohérence, ligne 98 « Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT » | C02 | ÉQUIPE (test) | À JOUER (Local OK sur base vide **et** chargée) |
| TC-IMP-15.2 | RG-GTA-15 | Conforme : aucune incohérence de code service | conforme | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-16.1 | RG-GTA-16 | Conforme : 1053 → 1 347,70 € ; 1091 → 5 850,40 € | conforme | ÉQUIPE (fiche non livrée) | À JOUER |
| TC-IMP-16.2 | RG-GTA-16 | `Meyer ` (espace) → MEYER | D07 | ÉQUIPE | À JOUER (Local OK) |

### 4.4 Nombres, dates, managers (RG-GTA-17 à 25)

| N° | Règle | Critère | Fichier | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-IMP-17.1 | RG-GTA-17 | `solde_cp = treize` (1004, ligne 5) → « solde_cp : nombre attendu, valeur reçue « treize » » | B07 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-18.1 | RG-GTA-18 | Conforme : aucune incohérence ni avertissement de plage | conforme | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-18.2 | RG-GTA-18 ; D-028 | Taux `80` (1023) → incohérence « Convertir 80 en 0,8 ? » ; accepté → taux 0,8 | C03 | ÉQUIPE | À JOUER (Local OK : proposition 0.8) |
| TC-IMP-18.3 | RG-GTA-18 | Salaire `0` (1004) → incohérence sans proposition | C04 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-18.4 | RG-GTA-18 ; D-045 | `0.8%` (1042) → incohérence « Taux « 0,8% » lu comme 0,8 % (0,008) : valeur impossible », **sans** proposition ; 1042 non créée/modifiée avec 0,8 | C06 (version `;` : adapter) | ÉQUIPE | À JOUER (Local OK : message présent et sans proposition) |
| TC-IMP-18.5 | RG-GTA-18, 36 ; D-017 | `solde_cp = -2.0` → importé −2,0 j, avertissement « Solde CP négatif » (pas rejeté) ; 1002 et 1004 voient le solde négatif | E04 | ÉQUIPE (test) ; solde visible : fonctionnalité non livrée | À JOUER (Local OK : avertissement) |
| TC-IMP-19.1 | RG-GTA-19 | Fin de contrat 2025-04-30 avant embauche 2025-05-01 → ligne rejetée avec ce motif | B13 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-20.1 | RG-GTA-20 | Âge < 16 ans → importée + avertissement | E05 | ÉQUIPE (test) | À JOUER (Local OK) |
| TC-IMP-21.1 | RG-GTA-21 | CDD sans date de fin → importé **actif** + « CDD sans date de fin de contrat » | D06 / E03 | ÉQUIPE (test) | À JOUER (Local OK) |
| TC-IMP-22.1 | RG-GTA-22 | Manager `9999` (1001) → incohérence « Manager 9999 introuvable » ; « importer sans manager » → 1001 sans manager ; décision dans l'historique | C05 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-22.2 | RG-GTA-22 | 1094 manager = 1002 (boucle) → « Boucle hiérarchique détectée » ligne 95 | D05 | ÉQUIPE (test) | À JOUER (Local OK : 1094 → 1002 → 1094) |
| TC-IMP-23.1 | RG-GTA-23 | Conforme : **7** avertissements « Aucun manager » (lignes 13, 15, 16, 92, 94, 95, 96) | conforme | ÉQUIPE | À JOUER (Local OK : 7) |
| TC-IMP-24.1 | RG-GTA-24 ; D-032 | Conforme : **15** avertissements « Manager inactif » ; fiche de 1001 « Manager : Camille MEYER — inactif », sans lien | conforme | ÉQUIPE | À JOUER (Local OK : 15) |
| TC-IMP-25.1 | RG-GTA-25 | 1002 passé COLLABORATEUR → 5 subordonnés directs (1004, 1008, 1009, 1010, 1011) avertis | D04 | ÉQUIPE (test) | À JOUER (Local OK : 5 avertissements + « Profil d'accès modifié ») |

### 4.5 Statut, soldes, réimport, comptes, traçabilité (RG-GTA-26 à 30)

| N° | Règle | Critère | Fichier | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-IMP-26.1 | RG-GTA-26 ; D-014 | Filtre « Inactifs » : **25** dont 1081 (« Contrat échu le 28/03/2026 ») ; « Actifs » : **73** | conforme | ÉQUIPE (liste non livrée : lire dans le rapport) | À JOUER (Local OK : 73 / 25) |
| TC-IMP-26.2 | RG-GTA-26 | Copie où la fin de 1054 = 2026-12-31 : actif le 31/12/2026, **inactif le 04/01/2027 sans réimport** (aucun réimport entre les deux dates) | D08 | ÉQUIPE (test, **à rejouer à la bonne date**) | À JOUER (Local OK pour le calcul) |
| TC-IMP-26.3 | RG-GTA-26 ; D-032 | 1094 : 1006 absent de sa liste d'équipe | — | ÉQUIPE | Dépend de la liste/équipe (non livrée) |
| TC-IMP-27.1 | RG-GTA-27 | Conforme : **7** avertissements « Freelance : soldes du fichier ignorés », dont ligne 97 (1096) « CP 5.5 j ; RTT 8.0 j » ; fiche de 1062 « Non applicable (freelance) » | conforme | ÉQUIPE | À JOUER (Local OK : 7) |
| TC-IMP-28.1 | RG-GTA-28 | Base chargée + réimport du remis : 0 création, 0 mise à jour, **98 sans changement**, 2 rejets, 0 incohérence, 61 avertissements, 226 dates, 22 intitulés | remis | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-28.2 | RG-GTA-28 pt 2 | Solde de 1004 : base 10,4 j (après une absence validée) ; réimport du conforme (13,4) → solde **reste 10,4 j** + « Solde CP du fichier (13.4) différent du solde en base (10.4) : non modifié » | conforme | ÉQUIPE | À jouer **après** les absences livrées (scénario 5.5) |
| TC-IMP-29.1 | RG-GTA-29 | 1004 se connecte (c.fontaine) → COLLABORATEUR | — | ÉQUIPE | À JOUER (= TC-AUTH-05) |
| TC-IMP-29.2 | RG-GTA-29 | 1006 (c.meyer) → « Votre compte est inactif. Contactez le service RH. » | — | ÉQUIPE | À JOUER (= TC-AUTH-06) |
| TC-IMP-29.3 | RG-GTA-29 | Mot de passe de démo **uniquement** dans le README | — | QA-web | **OK** (= TC-DRT-16) |
| TC-IMP-29.4 | RG-GTA-29 | « Mot de passe oublié ? Contactez le service RH. » sans lien | — | QA-web | **OK** (= TC-AUTH-03) |
| TC-IMP-30.1 | RG-GTA-30 | Historique des imports : « JJ/MM/AAAA HH:MM — Prénom NOM — fichier — 98 importées, 2 rejetées, 0 en incohérence » ; rapport rouvrable ; **pas** de téléchargement du fichier d'origine | — | ÉQUIPE | À JOUER |

### 4.6 Incohérences, rejets, réimport (RG-GTA-31 à 35)

| N° | Règle | Critère | Fichier | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-IMP-31.1 | RG-GTA-31 | 1097 `FIN` : « 1 ligne en incohérence » ; écran « Incohérences à traiter » montre la ligne 98 ; **base vide** : 1097 absent de la liste et `b.simon@entreprise.fr` ne se connecte pas | C02 | ÉQUIPE (test) | À JOUER |
| TC-IMP-31.2 | RG-GTA-31 | 1094 appelle l'adresse ou le service des incohérences → refus | — | ÉQUIPE | À JOUER (= TC-DRT-11) |
| TC-IMP-31.3 | RG-GTA-31 cas limite | Une ligne à 2 anomalies = **une** entrée ; les deux à corriger | C09 | ÉQUIPE | À JOUER (Local OK : 1 entrée, 2 anomalies) |
| TC-IMP-32.1 | RG-GTA-32 | 1093 choisit « COMPTA » et valide → 1097 en COMPTA, connexion possible, historique « FIN → COMPTA, validé par 1093 le JJ/MM/AAAA HH:MM » | C02 (base vide) | ÉQUIPE (test) | À JOUER |
| TC-IMP-32.2 | RG-GTA-32 pt 5 | « Rejeter » : motif obligatoire (liste), commentaire ≤ 255 car. ; historique « Rejet manuel », auteur 1093 | C02 | ÉQUIPE | À JOUER |
| TC-IMP-32.3 | RG-GTA-32 | Salaire `0` corrigé en `-100` → « Le salaire doit être supérieur à 0 » | C04 | ÉQUIPE | À JOUER |
| TC-IMP-32.4 | RG-GTA-32 pt 1 / 7 | Aucune validation en **gardant** la valeur inconnue (code `FIN` ou type `Interim` conservé) | C01, C02 | ÉQUIPE | À JOUER |
| TC-IMP-33.1 | RG-GTA-33 | 1091 : historique des rejets = 2 entrées « Rejet automatique » (ligne 39 / 1038 et 101 / 1100), colonne `email`, raison « adresse déjà utilisée », **sans nom ni prénom** | conforme | ÉQUIPE | À JOUER |
| TC-IMP-33.2 | RG-GTA-33 | Date de naissance `31/02/2020` : « valeur masquée » | B03 | ÉQUIPE | À JOUER |
| TC-IMP-33.3 | RG-GTA-33 | 1094 sur l'historique des rejets → refus | — | ÉQUIPE | À JOUER (= TC-DRT-11) |
| TC-IMP-34.1 | RG-GTA-34 | 1097 en `FIN` puis réimport du conforme → 1097 créé en ACHAT, écran vide, historique « Remplacée par le réimport » | C02 puis conforme | ÉQUIPE (test, base vide) | À JOUER |
| TC-IMP-34.2 | RG-GTA-34 pt 3 | Base chargée, copie où 1042 = `FIN` → fiche de 1042 **toujours VENTES** + entrée en attente | (variante de C02 pour 1042) | ÉQUIPE | À JOUER (Local OK : `existant=true`) |
| TC-IMP-35.1 | RG-GTA-35 | 1024 taux `80` → 97 importées, 2 rejetées, 1 incohérence, **67 avertissements** ; 6 subordonnés avec « Manager 1024 en attente de décision RH » | C10 | ÉQUIPE (test, base vide) | À JOUER (Local OK sur base vide : 67 sur 53 lignes) |
| TC-IMP-35.2 | RG-GTA-35 | Accepter 80 → 0,8 : 1024 créé, fiche de 1025 « Manager : Nicolas LACROIX » | C10 | ÉQUIPE | À JOUER (fiche non livrée) |
| TC-IMP-35.3 | RG-GTA-35 pt 4 | Rejeter 1024 : message « Ce rejet laisse 6 collaborateurs sans manager », confirmation, 1025 reste dans la liste | C10 | ÉQUIPE | **KO attendu** — message non codé (ANO-004) |

### 4.7 Sécurité du fichier, limites, auteur (RG-GTA-36 à 40)

| N° | Règle | Critère | Fichier | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-IMP-36.1 | RG-GTA-36 | `nom = =1+1` (1004) → rejet automatique, hors des incohérences | B09 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-36.2 | RG-GTA-36 | `solde_cp = -2.0` n'est pas rejeté par cette règle | E04 | ÉQUIPE (test) | À JOUER (Local OK) |
| TC-IMP-37.1 | RG-GTA-37 | 256 caractères → « Valeur trop longue (256 caractères, maximum 255) » ; **255** → importé | B11 (+ variante 255 à fabriquer) | ÉQUIPE | À JOUER (Local OK pour 256) |
| TC-IMP-38.1 | RG-GTA-38 | 1,2 Mo → « Fichier trop volumineux » ; base inchangée | A10 | ÉQUIPE | À JOUER (Local OK ; le navigateur le refuse aussi avant envoi) |
| TC-IMP-38.2 | RG-GTA-38 | 5 001 lignes (< 1 Mo) → « Fichier trop long » | A11 | ÉQUIPE | À JOUER (Local OK) |
| TC-IMP-39.1 | RG-GTA-39 **[DANGER]** | 5 RH_ADMIN passés MANAGER → refusé ; les 5 restent RH_ADMIN | A09 | ÉQUIPE (test) | À JOUER (Local OK) |
| TC-IMP-40.1 | RG-GTA-40 | 1091 change son salaire (6000.00) → import abouti, « Cet import modifie votre propre fiche (1091) : salaire brut mensuel », mention gardée **sans la valeur** dans l'historique | D03 | ÉQUIPE (test) | À JOUER (Local OK) |

### 4.8 Libellés, catégories, stagiaires (RG-GTA-41 à 43)

| N° | Règle | Critère | Fichier | Exécutant | Ronde 1 |
|---|---|---|---|---|---|
| TC-IMP-41.1 | RG-GTA-41 | Remis : 1094 « Directeur ou directrice général(e) », 1020 « Développeur ou développeuse Full-Stack », rapport « 22 intitulés de poste corrigés » (détail par correspondance) | remis | ÉQUIPE | À JOUER (Local OK : 22) |
| TC-IMP-41.2 | RG-GTA-41 | 1061 « Cheffe d'entrepôt » inchangé | remis | ÉQUIPE | À JOUER |
| TC-IMP-41.3 | RG-GTA-41 | Filtre intitulé « Directeur ou directrice commercial(e) » → 1043, 1046, 1057, 1060 | — | ÉQUIPE | Dépend de la liste (non livrée) |
| TC-IMP-42.1 | RG-GTA-42 | 27 Employé, 32 TAM, 39 Cadre ; 1001 Employé, 1002 TAM, 1094 Cadre | conforme | ÉQUIPE | À JOUER (Local : tests du développeur) |
| TC-IMP-42.2 | RG-GTA-42 | `Agent de maîtrise` → catégorie « Non déterminée » + avertissement | E06 | ÉQUIPE (test) | À JOUER (Local OK) |
| TC-IMP-43.1 | RG-GTA-43 | Conforme : **7** avertissements « Stagiaire : soldes du fichier ignorés », dont ligne 62 (1061) « CP 10.0 j ; RTT 0.0 j » ; fiche de 1081 « Non applicable (stagiaire) » | conforme | ÉQUIPE | À JOUER (Local OK : 7) |

---

## 5. Grille visuelle (plan de refonte « jules. » §5), à cocher par écran

Critères V-01 à V-14 du plan de refonte. Seuil WCAG AA : 4,5:1 pour le texte courant, 3:1 pour le texte ≥ 24 px ou gras ≥ 18,66 px. Comparaison avec `docs/maquettes/charte-jules/*.png` (ouvertes par testeur-qa).

| Écran | Capture de référence | V-01 conformité | V-02 contrastes | V-03 focus | V-04 390 px | V-05 cibles 44 px | V-06 alt Jules | V-07 pas couleur seule | V-09 droits | Exécutant | Ronde 1 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R-01 Connexion | `01-connexion.png` | OK (écart voulu X-01 : « Mot de passe oublié ? » sans lien) | OK (13 couples mesurés) | OK | OK (0 px de débordement) | OK (champs 48, boutons 44-48) | OK | OK | OK | QA-web | **OK** |
| R-09 Accès refusé | `09-acces-refuse.png` | À comparer : titre « Oups, cette page n'est pas pour toi. », pas de « 403 », pas de « fiche », menu visible, pied « données fictives » | à mesurer | à vérifier | à vérifier | à vérifier | `jules-tete-oups` : « Jules, la mascotte, l'air gêné » | — | — | ÉQUIPE (connecté, 1004) | À JOUER |
| R-06 Import (E-02 à E-13) | `06-import-csv.png` (ambiance : X-04) | compteurs identiques au PV ; 5 cartes ; masquages ; Jules seulement dans la carte bilan ; aucun Jules sur le détail d'une incohérence | à mesurer (niveaux Rejet / Incohérence / Avertissement en mot + icône) | Tab/Entrée/Échap dans la fenêtre de confirmation | 390 px : cartes empilées, filtres en listes, « Afficher 25 de plus », barre du bas | « Choisir un fichier », puces, « Afficher », « Fermer × » | `jules-ordi`, `jules-bravo`, `jules-tete-oups` | niveaux en mot + icône ; niveaux de gris | menus par rôle | ÉQUIPE | À JOUER |
| R-02 Accueil RH_ADMIN (bannières) | `02-…` | bannière « Incohérences » **non fermable** ; « Dernier import avec rejets » fermable « Fermer l'alerte sur le dernier import » ; aucune bannière pour MANAGER/COLLABORATEUR | idem | idem | idem | idem | — | — | 3 rôles | ÉQUIPE | À JOUER |

Points spécifiques R-01 (plan §5) — tous **OK** : aucun lien « Mot de passe oublié » ; ni mot de passe de démo ni adresse de compte dans l'application ; messages au bon endroit ; même message pour e-mail inconnu et mauvais mot de passe (adresse fictive testée) ; Jules sur l'arche poudré, pas sur le terracotta.

---

## 6. Exécution et reprise

1. Ronde 1 : `pv-import-ronde-1.md` (QA-web, QA-local, build, tests).
2. L'équipe joue `a-jouer-par-l-equipe.md` (cases à cocher) et remonte les écarts ; testeur-qa les transforme en anomalies.
3. Après correction par le développeur : re-test de l'anomalie (statut « Corrigée » → « Vérifiée »), puis ronde 2 sur le même plan.
4. **Verdict** : « Recette OK » seulement si tous les critères d'acceptation passent, droits contrôlés côté serveur (y compris l'appel direct à l'API et la lecture directe de la base), test fait **en ligne**, aucune anomalie bloquante ou majeure ouverte. Ronde 1 : **Recette KO** (cas non joués, une anomalie majeure ouverte).
