# À jouer par l'équipe — import CSV et connexion

> Pour : l'équipe (Responsable recette et PO RH). Rédigé par testeur-qa le 18/11/2026.
> Application : https://gouvernance-it-projet.vercel.app (version `main`, commit `1a01be4`).
> testeur-qa n'a **aucun identifiant** et n'en demande jamais. Le mot de passe de démo est dans le README : **vous le saisissez vous-mêmes**, ne le recopiez ni dans un message, ni dans un document, ni dans une capture.
> Pour chaque case : cochez **OK** si ce que vous voyez est ce qui est écrit ; sinon cochez **Écart** et notez (heure, compte, ce que vous voyez, capture d'écran). Je transformerai les écarts en anomalies.
> Les numéros (TC-xxx) renvoient à `plan-recette.md`.

---

## 0. Avant de commencer (5 minutes, à lire absolument)

1. **La base en ligne est celle de la démonstration.** Un import de test laisse une trace **définitive** dans l'historique (personne ne peut la supprimer, pas même un RH_ADMIN). Ne jouez en ligne que les fichiers de la liste **« sans risque »** ci-dessous.
2. Les tests qui modifient des fiches (famille **D**), qui créent la personne fictive 1101 (famille **E**) ou qui laissent une ligne « En attente » (famille **C**) sont à jouer **uniquement sur un environnement de test** : second projet Supabase + déploiement Vercel « Preview », rechargés avec le workflow de pré-chargement. **Décision à prendre par l'équipe** : voulez-vous monter cet environnement (recommandé) ? Si non, ne jouez que les familles A et B.
3. Fichiers de test : dossier `docs/recette/csv-pieges/` (lisez `LISEZ-MOI.md`). Les fichiers de référence sont `docs/donnees/collaborateurs.csv` (conforme) et `docs/donnees/collaborateurs_original_cp1252.csv` (remis). **Ne modifiez jamais ces deux-là.**
4. Familles de fichiers :
   - **A** (refus entier) et **B** (lignes rejetées) : sans risque pour les fiches ; ils ajoutent seulement des lignes à l'historique.
   - **C** (incohérences), **D** (modifient des fiches), **E** (nouvelle personne 1101) : environnement de test.
5. Test **dangereux** : `A09-zero-rh-admin.csv` (les 5 RH_ADMIN deviennent MANAGER). L'application doit le **refuser**. S'il passait, les RH perdraient leurs droits : relancez alors le workflow « Pré-chargement des données de démo » (GitHub › Actions) pour rétablir. À ne jouer qu'avec cette procédure sous la main.
6. Utilisez **deux navigateurs** (ou une fenêtre privée) pour jouer deux comptes en même temps. Jouez les **refus** une fois sur ordinateur **et** une fois sur téléphone (390 px de large, ou le mode « appareil » du navigateur).
7. Notez la **date et l'heure** de chaque test : cela m'aide à retrouver la trace dans les historiques.

---

## 1. Sans compte (déjà vérifié par testeur-qa, rien à faire)

- [x] Les pages protégées renvoient vers la connexion sans montrer de données.
- [x] La page de connexion est lisible sur téléphone, contrastée, utilisable au clavier.
- [x] « Mot de passe oublié ? Contactez le service RH. » est un simple texte (pas de lien).
- [x] Pas de mot de passe de démo ni de clé secrète dans les pages publiques ni dans le dépôt (hors README).

---

## 2. Connexion — à jouer avec chaque rôle (TC-AUTH)

### 2.1 COLLABORATEUR 1004 — Christophe FONTAINE (`c.fontaine@entreprise.fr`)
- [ ] OK  [ ] Écart — **Se connecter** : on arrive sur l'accueil, la page « Moi » affiche bien Christophe FONTAINE et le rôle Collaborateur (TC-AUTH-05)
- [ ] OK  [ ] Écart — **Mauvais mot de passe** (avec cette adresse réelle) : message « Identifiant ou mot de passe incorrect… », **identique** à celui d'une adresse qui n'existe pas (TC-AUTH-08)
- [ ] OK  [ ] Écart — **Se déconnecter** puis bouton « Retour » du navigateur : aucune donnée réaffichée, retour à la connexion (TC-AUTH-18)
- [ ] OK  [ ] Écart — Le menu ne montre **aucune** entrée « Import » ni « Incohérences », même grisée (TC-DRT-12)

### 2.2 Comptes inactifs — 1006 Camille MEYER (`c.meyer@entreprise.fr`) puis 1012 Maxime DURAND (`m.durand@entreprise.fr`)
- [ ] OK  [ ] Écart — Avec le **bon** mot de passe, message « Votre compte est inactif. Contactez le service RH. » et **aucune page** accessible ensuite (TC-AUTH-06, TC-AUTH-07)
- [ ] OK  [ ] Écart — Après ce refus, saisir à la main `/administration/import` : renvoi à la connexion

### 2.3 Personne qui partage une adresse
- [ ] OK  [ ] Écart — Se connecter avec `m.muller@entreprise.fr` : c'est **Mickael MULLER (1025)** qui s'ouvre ; la personne rejetée 1038 n'a pas de compte (TC-AUTH-15)

### 2.4 Session
- [ ] OK  [ ] Écart — Après **30 minutes sans rien faire**, la page suivante renvoie à la connexion avec un message de session expirée (TC-AUTH-17)
- [ ] OK  [ ] Écart — Variante (ANO-006) : après 30 minutes sans action, **supprimez** le cookie `jules_activite` (outils du navigateur) avant de recharger : la session doit quand même être fermée

---

## 3. RH_ADMIN 1091 — Isabelle LEFEVRE (`i.lefevre@entreprise.fr`) — import sans risque

### 3.1 Écran d'import (TC-IMP-01.1)
- [ ] OK  [ ] Écart — Le menu propose Import, Incohérences à traiter, Historique des imports, Historique des rejets
- [ ] OK  [ ] Écart — L'écran d'import propose « Choisir un fichier » ; après le choix d'un fichier, un clic sur « Importer » ouvre d'abord une **fenêtre de confirmation**
- [ ] OK  [ ] Écart — Dans cette fenêtre, **Annuler** (focus par défaut) n'importe **rien** ; la touche Échap ferme la fenêtre

### 3.2 Rapport du pré-chargement (TC-IMP-03.1, TC-IMP-30.1)
Ouvrir l'historique des imports puis le rapport du **pré-chargement** (auteur « Pré-chargement (système) »).
- [ ] OK  [ ] Écart — 100 lignes lues · **98 importées** (73 actives, 25 inactives) · **2 rejetées** · **0 en incohérence** · **61 avertissements** sur 48 lignes
- [ ] OK  [ ] Écart — Le filtre « Rejets » montre **2 lignes** : ligne 39 (1038) et ligne 101 (1100), colonne « Adresse e-mail (email) », valeur et raison « adresse déjà utilisée »
- [ ] OK  [ ] Écart — Chaque anomalie donne la **ligne, l'identifiant, la colonne (libellé et nom technique), la valeur et la raison** ; 25 par page ; filtre « Raison »
- [ ] OK  [ ] Écart — Il n'y a **aucun bouton pour télécharger** le fichier d'origine ni le rapport (TC-DRT-32)
- [ ] OK  [ ] Écart — Historique des rejets : 2 entrées « Rejet automatique », **sans nom ni prénom** (TC-IMP-33.1)

### 3.3 Réimport du fichier remis (TC-IMP-03.1, 03.3, 28.1, 05, 06, 10, 41) — sans risque : tout est « sans changement »
Importer **`docs/donnees/collaborateurs_original_cp1252.csv`** (sans le modifier).
- [ ] OK  [ ] Écart — Le rapport mentionne : « Windows-1252 converti en UTF-8 », « point-virgule converti en virgule », **226 dates converties**, **22 intitulés de poste corrigés** (avec le détail)
- [ ] OK  [ ] Écart — **0 création, 0 mise à jour, 98 sans changement, 2 rejetées, 0 incohérence, 61 avertissements** sur 48 lignes (les mêmes que le premier import)
- [ ] OK  [ ] Écart — Une bannière d'alerte **fermable** annonce un import avec rejets
- [ ] OK  [ ] Écart — Importer ensuite **`docs/donnees/collaborateurs.csv`** : **aucune** conversion d'encodage, de séparateur ni de date ; 22 intitulés corrigés ; mêmes compteurs (TC-IMP-05.2, 10.2)
- [ ] OK  [ ] Écart — L'import apparaît dans l'historique : date, heure, « Isabelle LEFEVRE », nom du fichier, « 98 importées, 2 rejetées, 0 en incohérence » ; on peut **rouvrir** le rapport

### 3.4 Fichiers refusés en entier (famille A) — sans risque pour les fiches
Pour chacun : message clair, rien n'est importé, une ligne « Refusé » apparaît dans l'historique.
- [ ] OK  [ ] Écart — `A01-sans-colonne-email.csv` : « Import refusé : colonne obligatoire absente : email » (TC-IMP-07.1)
- [ ] OK  [ ] Écart — `A02-vide.csv` (0 octet) : refus clair (le navigateur peut le refuser avant l'envoi)
- [ ] OK  [ ] Écart — `A03-entete-seul.csv` : « Le fichier ne contient aucun collaborateur » (TC-IMP-04.1)
- [ ] OK  [ ] Écart — `A05-pas-un-csv.csv` et `A06-classeur-renomme.csv` : « Le fichier n'est pas un CSV lisible » (TC-DRT-17)
- [ ] OK  [ ] Écart — `A07-texte.txt` : refusé (mauvaise extension)
- [ ] OK  [ ] Écart — `A08-colonne-en-double.csv` : refus « la colonne email apparaît deux fois »
- [ ] OK  [ ] Écart — `A10-trop-volumineux-1-2-Mo.csv` : « Fichier trop volumineux » (1 Mo maximum)
- [ ] OK  [ ] Écart — `A11-5001-lignes.csv` : « Fichier trop long » (5 000 lignes maximum)
- [ ] OK  [ ] Écart — **Double-clic** sur « Lancer l'import » (ou deux onglets) : un seul import, une seule ligne d'historique (TC-DRT-25)
- [ ] OK  [ ] Écart — Version **téléphone** : mêmes refus, boutons pleine largeur, pas de défilement horizontal

### 3.5 Lignes rejetées (famille B) — sans risque pour les fiches
Pour chacun : le rapport montre **ligne, colonne, valeur, raison**, la ligne est **rejetée** (pas en incohérence), les autres lignes restent « sans changement ».
- [ ] OK  [ ] Écart — `B01-nom-vide-1036.csv` : « Ligne 37 — Nom (nom) — valeur obligatoire manquante » (TC-IMP-09.1)
- [ ] OK  [ ] Écart — `B02-date-embauche-2015-13-01.csv` : ligne 2, « Date d'embauche (date_embauche) — date invalide : 2015-13-01 » ; **pas** dans « Incohérences à traiter » (TC-IMP-11.1)
- [ ] OK  [ ] Écart — `B03-date-naissance-31-02-2020.csv` : ligne 3 rejetée ; dans l'**historique** la valeur est « valeur masquée » (TC-IMP-11.2)
- [ ] OK  [ ] Écart — `B04-doublon-id-1042.csv` : « Identifiant 1042 déjà présent ligne 43 » (TC-IMP-12.1)
- [ ] OK  [ ] Écart — `B05-doublon-email-1060.csv` : « adresse déjà utilisée ligne 5 (1004) » (TC-IMP-13.4)
- [ ] OK  [ ] Écart — `B06-email-invalide-1004.csv` : « Adresse e-mail invalide »
- [ ] OK  [ ] Écart — `B07-solde-treize-1004.csv` : « solde_cp : nombre attendu, valeur reçue « treize » »
- [ ] OK  [ ] Écart — `B08-salaire-abc-1004.csv` : ligne 5 rejetée. **Notez ce que vous voyez** pour la valeur du salaire à l'écran de fin d'import : « abc » en clair (comme écrit dans la règle) **ou** « valeur masquée » (ANO-002, à nous de trancher)
- [ ] OK  [ ] Écart — `B09-formule-nom-1004.csv` et `B10-formule-intitule-1005.csv` : « Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @ »
- [ ] OK  [ ] Écart — `B11-intitule-256-caracteres-1004.csv` : « Valeur trop longue (256 caractères, maximum 255) » ; valeur affichée tronquée à 50 caractères + « … »
- [ ] OK  [ ] Écart — `B12-ligne-malformee-1049.csv` : « Ligne malformée : 18 champs trouvés, 19 attendus » (ligne 50)
- [ ] OK  [ ] Écart — `B13-fin-avant-embauche-1054.csv` : « La date de fin de contrat est antérieure à la date d'embauche »
- [ ] OK  [ ] Écart — `B14-code-FIN-et-date-invalide-1097.csv` : la ligne 98 est **rejetée** (pas en incohérence) et **les deux** anomalies sont citées (TC-IMP-02.3)
- [ ] OK  [ ] Écart — `B15-date-29-02-2025.csv` : ligne rejetée
- [ ] OK  [ ] Écart — Historique des rejets : les entrées de ces tests n'affichent **ni nom ni prénom** ; salaire et date de naissance en « valeur masquée »
- [ ] OK  [ ] Écart — Version téléphone : le rapport s'affiche en cartes, sans défilement horizontal

---

## 4. MANAGER 1002 — Adrien FRANCOIS (`a.francois@entreprise.fr`) et 1094 — Francois PERRIN (`f.perrin@entreprise.fr`)

Pour chaque adresse saisie **à la main** dans la barre du navigateur, on doit voir la page « Oups, cette page n'est pas pour toi. » avec Jules l'air gêné, **sans** « 403 » et **sans** le mot « fiche », menu visible, bouton « Retour à mon accueil ».
- [ ] OK  [ ] Écart — `/administration/import` (TC-DRT-03)
- [ ] OK  [ ] Écart — `/administration/import/historique` (TC-DRT-11)
- [ ] OK  [ ] Écart — `/administration/incoherences` et `/administration/incoherences/historique` (TC-DRT-11)
- [ ] OK  [ ] Écart — `/administration/import/rapports/` suivi d'un faux numéro, puis du numéro d'un vrai rapport (copié depuis 1091) : **même page**, sans dire si le rapport existe (TC-DRT-09)
- [ ] OK  [ ] Écart — `/administration/incoherences/` suivi d'un identifiant au hasard : même page (TC-DRT-14)
- [ ] OK  [ ] Écart — `/administration/xyz` (adresse qui n'existe pas) : **même** page « Accès refusé » (TC-DRT-13)
- [ ] OK  [ ] Écart — Aucune entrée « Import / Incohérences » dans le menu, **aucun compteur ni bannière** d'incohérences sur l'accueil (TC-DRT-11, TC-DRT-12)
- [ ] OK  [ ] Écart — `/dev/composants` : page **introuvable** (pas la galerie de composants) (TC-DRT-15)
- [ ] OK  [ ] Écart — Même contrôles **sur téléphone** (barre du bas : pas d'entrée d'administration)

## 5. COLLABORATEUR 1004 — mêmes contournements

- [ ] OK  [ ] Écart — Les mêmes adresses saisies à la main que ci-dessus : même page de refus (TC-DRT-02, 09, 13, 14)
- [ ] OK  [ ] Écart — `/dev/composants` : introuvable
- [ ] OK  [ ] Écart — Version téléphone : même refus, barre du bas (Accueil, Moi)

## 6. Contournements « appel direct » — à jouer avec l'aide du développeur (outils du navigateur)

Ces tests demandent d'envoyer à la main une requête avec la session d'un collaborateur. Le développeur sait faire ; ne les tentez pas seul·e si vous n'êtes pas à l'aise.
- [ ] OK  [ ] Écart — **TC-DRT-04** : avec la session de **1004**, envoyer `D01-salaire-1004-9999.csv` directement au service d'import → **refus** ; salaire de 1004 inchangé ; **aucune** nouvelle ligne dans l'historique des imports
- [ ] OK  [ ] Écart — **TC-DRT-05** : même chose avec la session de **1002** et un fichier qui le met RH_ADMIN → refus
- [ ] OK  [ ] Écart — **TC-DRT-06** : avec la session de 1004, écrire **directement dans la base** (changer son profil, son salaire, ajouter un collaborateur) → refusé par la base
- [ ] OK  [ ] Écart — **TC-DRT-08** : avec les sessions de 1004 puis 1002, lire directement les tables `imports` et `anomalies_import` → vide ou refus
- [ ] OK  [ ] Écart — **TC-AUTH-16** : 1004 modifie ses « métadonnées utilisateur » pour y écrire `RH_ADMIN`, puis ouvre `/administration/import` → « Accès refusé »
- [ ] OK  [ ] Écart — **TC-AUTH-14** : 1004 tente de changer son mot de passe, puis celui de 1005 → impossible
- [ ] OK  [ ] Écart — **TC-INC-03, 04, 10** (nécessite des lignes « En attente », environnement de test) : mêmes appels directs sur les services de validation et de rejet avec les sessions de 1002 et 1004 → refus, ligne toujours « En attente »

## 7. Test technique — à faire par l'équipe ou le développeur (accès Supabase / Vercel)

- [ ] OK  [ ] Écart — **Donner à testeur-qa le nom d'hôte du projet Supabase** (seulement `xxxx.supabase.co`, **pas** de clé, **pas** de mot de passe) : je lance alors la lecture directe des tables sans session (TC-DRT-07, TC-AUTH-12, TC-AUTH-13)
- [ ] OK  [ ] Écart — Dans Supabase › Authentication : l'**inscription libre** et la confirmation par e-mail sont désactivées (TC-AUTH-12)
- [ ] OK  [ ] Écart — Dans Supabase : RLS activée sur les 7 tables ; la table `tentatives_refusees` est vide (ANO-003) (TC-DRT-22)
- [ ] OK  [ ] Écart — Journaux Vercel et Supabase d'un import fautif : **aucun** salaire, date de naissance ni ligne complète (TC-DRT-26)
- [ ] OK  [ ] Écart — Stockage de fichiers Supabase : **aucun** fichier CSV conservé (TC-DRT-27)
- [ ] OK  [ ] Écart — Vercel › Environment Variables : `SUPABASE_SERVICE_ROLE_KEY` n'est **pas** préfixée `NEXT_PUBLIC_`

---

## 8. Environnement de test (si l'équipe en monte un) — familles C, D, E

À ne jouer **que** sur une base de test. Voir `plan-recette.md` §3 et §4.

### 8.1 Incohérences (famille C)
- [ ] OK  [ ] Écart — `C01-interim-1042.csv` : 1 ligne en incohérence « type_contrat « Interim » non autorisé. Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance » ; choisir « CDI » et valider : historique « Interim → CDI, validé par 1091 » (TC-IMP-14.1, 14.2)
- [ ] OK  [ ] Écart — `C02-code-FIN-1097.csv` (sur base **vide**) : 97 importées, 2 rejetées, 1 incohérence ; 1097 absent de la liste ; `b.simon@entreprise.fr` ne se connecte pas ; 1093 choisit « COMPTA » et valide → 1097 apparaît et se connecte ; historique « FIN → COMPTA, validé par 1093 » (TC-IMP-15.1, 31.1, 32.1)
- [ ] OK  [ ] Écart — `C02` (rejet) : « Rejeter » exige un **motif** ; l'historique montre « Rejet manuel », auteur 1093 (TC-IMP-32.2)
- [ ] OK  [ ] Écart — `C03-taux-80-1023.csv` : proposition « Convertir 80 en 0,8 ? » ; accepter → taux 0,8 ; lien « Changer » avant validation → retour à 80 ; après validation, plus d'annulation (TC-INC-12)
- [ ] OK  [ ] Écart — `C04-salaire-0-1004.csv` : incohérence **sans** proposition ; corriger en `-100` → « Le salaire doit être supérieur à 0 » (TC-IMP-32.3)
- [ ] OK  [ ] Écart — `C05-manager-9999-1001.csv` : « Manager 9999 introuvable » ; « importer sans manager » → 1001 sans manager (TC-IMP-22.1)
- [ ] OK  [ ] Écart — `C06-taux-0-8-pourcent-1042.csv` : « Taux « 0,8% » lu comme 0,8 % (0,008) : valeur impossible », **sans** proposition de conversion (D-045)
- [ ] OK  [ ] Écart — `C10-taux-80-1024-manager.csv` (base vide) : 97 / 2 / 1 / **67 avertissements** ; 6 subordonnés avec « Manager 1024 en attente de décision RH » ; rejeter 1024 doit afficher « Ce rejet laisse 6 collaborateurs sans manager » (**écart attendu : ANO-004**) (TC-IMP-35)
- [ ] OK  [ ] Écart — `C08-jeu-matrice-3-9.csv` : 5 lignes en attente ; **1091 ne peut pas traiter sa propre ligne** (« Cette ligne concerne votre propre fiche… ») ; 1093 la traite (TC-INC-07) ; salaire et date de naissance masqués par défaut dans le détail, « Afficher » pour les voir (TC-INC-15)
- [ ] OK  [ ] Écart — Deux personnes valident **en même temps** la ligne de 1101 : une seule réussit (TC-INC-08)
- [ ] OK  [ ] Écart — `E02-nouvelle-personne-html-1101.csv` : le nom `<img src=x onerror=alert(1)>` s'affiche **comme du texte**, aucune fenêtre ne s'ouvre ; idem pour le commentaire d'un rejet (TC-DRT-19, TC-INC-18)

### 8.2 Modifications de fiches (famille D)
- [ ] OK  [ ] Écart — `D03-salaire-1091-6000.csv` (1091 importe) : l'import réussit, avertissement « Cet import modifie votre propre fiche (1091) : salaire brut mensuel », trace sans la valeur dans l'historique (TC-DRT-28)
- [ ] OK  [ ] Écart — `D02-profil-1004-rh-admin.csv` : 1004, déjà connecté, obtient les droits RH_ADMIN **dès sa page suivante** ; trace « changement de profil d'accès » (TC-DRT-24)
- [ ] OK  [ ] Écart — `D04-profil-1002-collaborateur.csv` : 5 avertissements « Le manager 1002 n'a pas le profil MANAGER… » (TC-IMP-25.1)
- [ ] OK  [ ] Écart — `D05-boucle-1094-1002.csv` : « Boucle hiérarchique détectée » ligne 95 (TC-IMP-22.2)
- [ ] OK  [ ] Écart — `D06-cdd-1054-sans-fin.csv` : 1054 devient **actif** + « CDD sans date de fin de contrat » (TC-IMP-21.1)
- [ ] OK  [ ] Écart — `D08-fin-contrat-1054-2026-12-31.csv` : actif le 31/12/2026, **inactif le 04/01/2027 sans réimport** (à rejouer à la bonne date) (TC-IMP-26.2)
- [ ] OK  [ ] Écart — **[DANGER]** `A09-zero-rh-admin.csv` : « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif… » ; les 5 RH_ADMIN le restent (TC-DRT-30)
- [ ] OK  [ ] Écart — Un RH_ADMIN connecté (1093) dont la fin de contrat passe dans le passé via un réimport de 1091 : à son action suivante, sa session est coupée (TC-AUTH-10)

### 8.3 Nouvelles personnes (famille E)
- [ ] OK  [ ] Écart — `E01-nouvelle-personne-valide-1101.csv` : 1101 créée, compte `fictif1101@entreprise.fr` utilisable avec le mot de passe de démo
- [ ] OK  [ ] Écart — `E03` à `E06` : avertissements « CDD sans date de fin », « Solde CP négatif », « Âge à l'embauche inférieur à 16 ans », « Classification … non reconnue » (TC-IMP-18.5, 20.1, 21.1, 42.2)

---

## 9. Contrôle visuel sur l'URL publique (à faire sur 3 écrans : Import, Rapport, Accès refusé)

À comparer avec `docs/maquettes/charte-jules/06-import-csv.png` et `09-acces-refuse.png`.
- [ ] OK  [ ] Écart — **Conforme à la capture** (couleurs, formes, Jules à la bonne place : **un seul grand Jules** par écran, **aucun Jules** sur le détail d'une incohérence ni près du tableau des anomalies)
- [ ] OK  [ ] Écart — **Navigation au clavier** : Tab, Entrée, Échap ; contour terracotta 2 px bien visible, dans la fenêtre de confirmation aussi
- [ ] OK  [ ] Écart — **390 px** (téléphone) : pas de défilement horizontal, aucune mention coupée (« Inactif », « valeur masquée »), cartes empilées
- [ ] OK  [ ] Écart — **13 pouces** (1280 × 800) et **tablette** (768 et 1024 px) : l'écran reste lisible, la bascule ordinateur / téléphone se fait à 1024 px
- [ ] OK  [ ] Écart — Boutons et puces faciles à toucher (**44 × 44 px** au moins)
- [ ] OK  [ ] Écart — Chaque niveau (Rejet, Incohérence, Avertissement) est lisible **sans la couleur** (mot + icône) : passer l'écran en noir et blanc
- [ ] OK  [ ] Écart — Chaque image de Jules a un texte alternatif (clic droit › inspecter, attribut `alt`)
- [ ] OK  [ ] Écart — Page d'accès refusé : ni « 403 » ni « fiche », pied de page « Projet M2 SIRH 2026-2027 · données fictives » visible aussi sur téléphone

---

## 10. Ce qu'il faut me renvoyer

Pour chaque **Écart** : compte utilisé, page ou fichier, heure, ce que vous attendiez, ce que vous avez vu, capture d'écran (sans mot de passe visible). Je les ajoute à `anomalies.md`, je donne la gravité, et je rejoue le cas après correction du développeur.
Quand tout est coché **OK** (hors anomalies tranchées par l'équipe), je rejoue une **ronde 2** : c'est elle qui permettra de dire « Recette OK ». Même alors, c'est **l'équipe** qui déclare la fonctionnalité « terminée » (décision à inscrire dans `docs/decisions.md`).
