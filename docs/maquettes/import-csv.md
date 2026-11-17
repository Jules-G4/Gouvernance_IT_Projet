# Maquette — Import CSV des collaborateurs (socle GTA)

> **Auteur** : agent ux-ui — **Date** : 17/11/2026
> **Statut** : **Proposée**. Ce document n'est validé que par l'équipe (PO RH) ; l'orchestrateur consigne la validation dans `docs/decisions.md`.
> **Sources** : CDC §4, §4.1, §4.2, §5.1, §5.2, §5.5, §11 ; décisions D-002, D-003, D-004, D-005, D-006, D-008 ; règles `docs/regles/import-csv.md` (RG-GTA-01 à 30, « Proposée ») ; `docs/rgpd/matrice-droits.md` (§2, §3) et `docs/rgpd/import-csv.md` (§3, §5, §7, §11).
> **Réutilisation dans L1** : les sections 2 à 6 peuvent être copiées telles quelles dans le rapport de cadrage (parcours + maquettes). Les valeurs affichées sont **les vraies valeurs attendues** sur le fichier remis `collaborateurs_original_cp1252.csv`, si les règles sont validées telles quelles. Les valeurs marquées *(exemple)* sont illustratives.

## Sommaire

1. Principes de conception
2. Parcours par rôle
3. Écran d'import (dépôt, contrôle, lancement, en cours)
4. Écran de rapport d'import
5. Historique des imports
6. Écran de connexion et comptes inactifs
7. Page « Accès refusé »
8. Éléments liés pour la suite (liste et fiche collaborateur)
9. Libellés et messages (catalogue complet)
10. Questions ouvertes de design
11. Points d'attention pour le développeur

---

## 1. Principes de conception

| Principe | Application sur ces écrans | Source |
|---|---|---|
| **Une gestionnaire RH comprend sans aide** | Le rapport commence par une **phrase de bilan** (« 98 collaborateurs sur 100 ont été importés »), puis les chiffres, puis le détail. Chaque anomalie dit **ce qui a été fait** et **quoi corriger**. | CDC §4.2, §11 « rapport d'erreurs lisible » |
| **Colonne affichée avec son libellé RH et son nom technique** | « E-mail (`email`) », « Date de fin de contrat (`date_fin_contrat`) ». Le libellé RH se lit, le nom technique se retrouve tel quel dans Excel. | Choix ux-ui |
| **Identifiant, jamais le nom** dans le rapport | Colonne « Identifiant » (1038, 1100). Le RH_ADMIN ouvre la fiche s'il a besoin du nom. | rgpd-securite §3.1 |
| **Information jamais portée par la seule couleur** | Chaque niveau a un **mot** et un **symbole** : `[X] Rejet`, `[!] Avertissement`, `[i] Conversion`. | CDC §11 (accessibilité, bonus) |
| **Clavier** | La zone de dépôt est aussi un **bouton** « Choisir un fichier » ; les filtres sont des boutons ; l'ordre de tabulation suit la lecture. Le passage à l'état « en cours » puis au rapport est annoncé aux lecteurs d'écran. | CDC §11 |
| **Responsive** | Deux dispositions : **ordinateur 13 pouces** (et tablette à l'horizontale, ≥ 1024 px) ; **écran étroit** (tablette à la verticale et téléphone, < 1024 px) où les tableaux deviennent des cartes empilées. | CDC §11 |
| **Pas de jargon informatique** | Jamais « erreur 403 », « encodage invalide », « parsing », « null ». On dit « Accès refusé », « le fichier n'est pas un CSV lisible », « (vide) ». | Consigne ux-ui |
| **Rien n'est irréversible sans confirmation** | Avant d'écrire en base, une fenêtre de confirmation résume ce qui va se passer. | Choix ux-ui (à valider, Q-UX-01) |

Légende des maquettes : `[ Bouton ]`, `( ) bouton radio`, `[v] liste déroulante`, `[____]` champ de saisie, `▸` lien, `[X]` rejet, `[!]` avertissement, `[i]` information / conversion, `[OK]` succès.

---

## 2. Parcours par rôle

### 2.1 RH_ADMIN (ex. 1091, Isabelle LEFEVRE, actif)

| Étape | Ce qu'elle voit | Ce qu'elle fait | Règle |
|---|---|---|---|
| 1. Connexion | Écran de connexion (§6) | Saisit son e-mail professionnel et le mot de passe de démo | RG-GTA-29 |
| 2. Accueil | Menu latéral avec la rubrique **Administration ▸ Import des collaborateurs**. Si le dernier import contient des lignes rejetées, une **bannière** : « Dernier import (30/11/2026 à 10:15) : 2 lignes rejetées. ▸ Voir le rapport » (proposition, Q-UX-06) | Clique sur **Import des collaborateurs** (ou sur le bouton **Importer un fichier CSV** en haut de la liste des collaborateurs) | RG-GTA-01, CDC §11 alertes |
| 3. Dépôt | Écran d'import (§3.1) : rappel du format, zone de dépôt, dernier import en bref | Glisse le fichier dans la zone, ou clique **Choisir un fichier** | RG-GTA-01 |
| 4. Contrôle immédiat | Le nom et la taille du fichier s'affichent (« collaborateurs_original_cp1252.csv — 20 Ko environ »). Si l'extension ou la taille ne conviennent pas, le message s'affiche **tout de suite**, sans envoi (§3.2) | Corrige ou remplace le fichier si besoin | rgpd §7.1 |
| 5. Lancement | Bouton **Lancer l'import** → fenêtre de confirmation (§3.3) | Clique **Confirmer l'import** | RG-GTA-28 |
| 6. En cours | Écran « Import en cours » avec les étapes (lecture, contrôle, enregistrement) ; bouton désactivé (§3.4) | Attend quelques secondes | rgpd §7.1 (un seul import à la fois) |
| 7. Rapport | Rapport en 3 blocs : conversions, compteurs, anomalies (§4) | Filtre **Rejets**, lit les 2 lignes rejetées, note ce qu'il faut corriger | RG-GTA-03 |
| 8. Correction (hors application) | — | Corrige son fichier dans Excel (ex. donne une autre adresse e-mail à 1038 et 1100) | — |
| 9. Réimport | Retour à l'écran d'import (bouton **Importer un fichier corrigé** en bas du rapport) ; la confirmation rappelle que les collaborateurs existants sont **mis à jour**, pas dupliqués | Redépose et relance | RG-GTA-28 |
| 10. Historique | **Administration ▸ Historique des imports** (ou onglet sur l'écran d'import) : tous les imports, y compris ceux des autres RH_ADMIN et le pré-chargement (§5) | Rouvre un rapport passé (les salaires et dates de naissance fautifs y sont masqués, si QR-02 A) | RG-GTA-30, I-05 |
| 11. Vérification | **Collaborateurs** : la liste s'ouvre filtrée sur « Actifs » (73) ; badge « Inactif » visible en filtrant « Inactifs » ou « Tous » (§8) | Contrôle quelques fiches | RG-GTA-26, CDC §5.5 étape 1 |

### 2.2 MANAGER (ex. 1002) et COLLABORATEUR (ex. 1004)

| Situation | Ce qu'ils voient | Règle |
|---|---|---|
| Menu | **Aucune** rubrique « Administration », « Import des collaborateurs » ni « Historique des imports ». Pas de bouton « Importer un fichier CSV » sur leurs écrans. Pas même un lien grisé. | I-01 (confort seulement) |
| Adresse de l'écran d'import, de l'historique ou d'un rapport saisie à la main | Page **« Accès refusé »** (§7), neutre, identique quelle que soit l'adresse : elle ne dit pas si le rapport n° X existe. Aucun formulaire, aucun chiffre. | P-07, I-01, I-04, I-05, CT-IMP-01, 02, 08 |
| Bannière d'accueil | Aucune information sur les imports. | rgpd §11 |
| Visiteur non connecté qui saisit l'adresse | Renvoyé vers l'écran de connexion, sans rien voir. Après connexion, il n'est **pas** renvoyé vers l'import s'il n'est pas RH_ADMIN : il arrive sur son accueil. | P-01, CT-IMP-03 |
| Personne inactive (ex. 1006, 1012) | Ne peut pas se connecter (§6). | RG-GTA-29, Q-03 |

### 2.3 Schéma du parcours RH_ADMIN

```
Connexion ──► Accueil ──► Administration ▸ Import des collaborateurs
                                  │
                                  ▼
                         [Écran d'import] ── fichier non .csv / > 1 Mo ──► message sous la zone (rien n'est envoyé)
                                  │
                         [ Lancer l'import ]
                                  │
                         Fenêtre de confirmation ── [ Annuler ] ──► retour à l'écran d'import
                                  │ [ Confirmer l'import ]
                                  ▼
                         [Import en cours] ── un import déjà en cours ──► message, rien n'est fait
                                  │
          ┌───────────────────────┼─────────────────────────────┐
          ▼                       ▼                             ▼
   Import refusé            Import terminé               Import interrompu
   (colonne absente,        → [Rapport d'import]         (erreur technique :
    fichier vide…)            │                           aucune donnée enregistrée)
   base inchangée             ├─► ▸ Voir les collaborateurs importés
                              ├─► [ Importer un fichier corrigé ] ─► écran d'import (réimport)
                              └─► ▸ Historique des imports ─► rapport passé (valeurs sensibles masquées)
```

---

## 3. Écran d'import

**Adresse proposée** : `/administration/import`. Titre de la page (onglet du navigateur) : « Import des collaborateurs — SIRH ».

### 3.1 Ordinateur 13 pouces (et tablette à l'horizontale) — état initial

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ SIRH                                                        Isabelle LEFEVRE · RH_ADMIN  [Se déconnecter] │
├───────────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Accueil               │ Administration › Import des collaborateurs                           │
│ Collaborateurs        │                                                                      │
│ Absences              │ Import des collaborateurs                                            │
│ Recrutement           │ Importez le fichier CSV des collaborateurs. Les collaborateurs déjà  │
│ Entretiens            │ présents sont mis à jour à partir de leur identifiant ; personne     │
│ ▾ Administration      │ n'est supprimé.                                                      │
│   • Import des        │                                                                      │
│     collaborateurs    │  [ Importer un fichier ]   [ Historique des imports ]   ← onglets    │
│   • Historique des    │                                                                      │
│     imports           │ ┌────────────────────────────────────────────────────────────────┐   │
│                       │ │                                                                │   │
│                       │ │          Déposez votre fichier .csv ici                        │   │
│                       │ │                       ou                                       │   │
│                       │ │              [ Choisir un fichier ]                            │   │
│                       │ │                                                                │   │
│                       │ │   Fichier .csv · 1 Mo maximum · 5 000 lignes maximum           │   │
│                       │ └────────────────────────────────────────────────────────────────┘   │
│                       │                                                                      │
│                       │ ▾ Format attendu (cliquer pour afficher)                             │
│                       │ ┌────────────────────────────────────────────────────────────────┐   │
│                       │ │ • Ligne 1 = noms des colonnes. 16 colonnes obligatoires :      │   │
│                       │ │   id_collaborateur, nom, prenom, email, date_naissance,        │   │
│                       │ │   date_embauche, type_contrat, code_service, intitule_poste,   │   │
│                       │ │   niveau_classification, salaire_brut_mensuel,                 │   │
│                       │ │   taux_temps_travail, solde_cp, solde_rtt, id_manager,         │   │
│                       │ │   profil_acces                                                 │   │
│                       │ │   3 colonnes facultatives : niveau_formation,                  │   │
│                       │ │   competences_cles, date_fin_contrat                           │   │
│                       │ │ • Séparateur : virgule (le point-virgule d'Excel est accepté   │   │
│                       │ │   et converti automatiquement).                                │   │
│                       │ │ • Dates : AAAA-MM-JJ (le format JJ/MM/AAAA est accepté et      │   │
│                       │ │   converti automatiquement).                                   │   │
│                       │ │ • Accents : fichier UTF-8 ou fichier Excel Windows, converti   │   │
│                       │ │   automatiquement.                                             │   │
│                       │ │ • Valeurs autorisées :                                         │   │
│                       │ │   type_contrat : CDI, CDD, Alternance, Stage, Freelance        │   │
│                       │ │   profil_acces : RH_ADMIN, MANAGER, COLLABORATEUR              │   │
│                       │ │   code_service : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR,   │   │
│                       │ │   ACHAT                                                        │   │
│                       │ │ • Soldes CP et RTT : repris uniquement lors de la création du  │   │
│                       │ │   collaborateur ; un réimport ne les modifie pas.              │   │
│                       │ └────────────────────────────────────────────────────────────────┘   │
│                       │                                                                      │
│                       │ Dernier import : 30/11/2026 à 10:15 par Isabelle LEFEVRE —           │
│                       │ Terminé — 98 importées, 2 rejetées. ▸ Voir le rapport                │
└───────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

Notes :
- Le bloc « Format attendu » est **replié par défaut** pour ne pas noyer l'écran ; il est ouvert automatiquement après un refus pour colonne absente.
- Le rappel « Soldes CP et RTT … » dépend de RG-GTA-28 (nouvelle question 3). À retirer si l'équipe choisit une autre option.

### 3.2 Fichier choisi — contrôle immédiat

**Cas normal** (le fichier a l'extension .csv et pèse moins de 1 Mo) :

```
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ [OK] Fichier prêt : collaborateurs_original_cp1252.csv         │ │
│ │      Taille : 20 Ko environ                                    │ │
│ │      [ Changer de fichier ]                                    │ │
│ └────────────────────────────────────────────────────────────────┘ │
│                                                                    │
│                                    [ Annuler ]  [ Lancer l'import ]│
```

**Cas refusé avant envoi** (exemple : classeur Excel) — le message apparaît **sous la zone**, encadré, avec le symbole `[X]`, et le bouton « Lancer l'import » reste inactif :

```
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ [X] Seuls les fichiers .csv sont acceptés.                     │ │
│ │     « collaborateurs.xlsx » est un classeur Excel. Dans Excel, │ │
│ │     choisissez Fichier › Enregistrer sous › « CSV UTF-8 » ou   │ │
│ │     « CSV (séparateur : point-virgule) », puis déposez le      │ │
│ │     nouveau fichier.                                           │ │
│ │     [ Choisir un autre fichier ]                               │ │
│ └────────────────────────────────────────────────────────────────┘ │
```

Les contrôles faits dans le navigateur (extension, taille) sont **refaits sur le serveur** : le message serveur est identique (rgpd §7.1).

### 3.3 Fenêtre de confirmation

```
┌───────────────────────────────────────────────────────────────┐
│ Confirmer l'import                                        [×] │
├───────────────────────────────────────────────────────────────┤
│ Vous allez importer « collaborateurs_original_cp1252.csv ».   │
│                                                               │
│ • Les nouveaux identifiants seront créés, avec un compte de   │
│   connexion (mot de passe de démonstration).                  │
│ • Les identifiants déjà présents seront mis à jour.           │
│   Leurs soldes CP et RTT ne seront pas modifiés.              │
│ • Aucun collaborateur ne sera supprimé.                       │
│ • Les lignes en erreur seront rejetées ; les autres seront    │
│   importées. Vous verrez le détail dans le rapport.           │
│                                                               │
│                      [ Annuler ]   [ Confirmer l'import ]     │
└───────────────────────────────────────────────────────────────┘
```

- Le focus clavier arrive sur « Annuler » (action sans risque) ; Échap ferme la fenêtre.
- Le texte des points 2 et 3 reprend RG-GTA-28 (« Proposée »). Il change si l'équipe retient une autre option à la nouvelle question 3.

### 3.4 État « Import en cours »

```
│ Import en cours — collaborateurs_original_cp1252.csv                   │
│                                                                        │
│  [OK] 1. Lecture du fichier                                            │
│  [..] 2. Contrôle des lignes                                           │
│  [  ] 3. Enregistrement                                                │
│                                                                        │
│  Cela prend en général quelques secondes. Ne relancez pas l'import.    │
│                                                                        │
│                                         [ Import en cours… ] (inactif) │
```

- Indicateur **sans pourcentage** (le serveur ne renvoie pas forcément d'avancement ligne par ligne) : les étapes suffisent.
- Le changement d'étape est annoncé aux lecteurs d'écran (zone « annonce polie »).
- Le bouton est désactivé dès le premier clic (évite le double-clic, CT-IMP-23) ; le serveur refuse de toute façon un second import (§9.1, M-IMP-09).

### 3.5 Écran étroit (tablette à la verticale, téléphone)

```
┌──────────────────────────────┐
│ ☰  SIRH            I. LEFEVRE│
├──────────────────────────────┤
│ Import des collaborateurs    │
│                              │
│ [Importer] [Historique]      │
│                              │
│ ┌──────────────────────────┐ │
│ │  [ Choisir un fichier ]  │ │
│ │  Fichier .csv            │ │
│ │  1 Mo maximum            │ │
│ │  5 000 lignes maximum    │ │
│ └──────────────────────────┘ │
│                              │
│ ▸ Format attendu             │
│                              │
│ Dernier import :             │
│ 30/11/2026 10:15             │
│ Terminé · 98 importées ·     │
│ 2 rejetées                   │
│ ▸ Voir le rapport            │
│                              │
│ ┌──────────────────────────┐ │
│ │    [ Lancer l'import ]   │ │  ← bouton pleine largeur, collé en bas
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

- Sur écran tactile, le glisser-déposer n'existe pas : la zone devient un simple bouton « Choisir un fichier ».
- Le menu est replié derrière ☰ ; « Administration » n'y figure que pour un RH_ADMIN.

---

## 4. Écran de rapport d'import

**Adresse proposée** : `/administration/import/rapports/<numéro>`. Il s'affiche automatiquement à la fin de l'import et peut être rouvert depuis l'historique.

Valeurs ci-dessous : **fichier remis importé dans une base vide le 30/11/2026 à 10:15 par 1091** (critère global de rh-metier, RG-GTA-03 et section 2 du document de règles).

### 4.1 Ordinateur 13 pouces — haut de page (bilan, conversions, compteurs)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Administration › Import des collaborateurs › Rapport d'import n° 2                           │
│                                                                                              │
│ Rapport d'import                                                                             │
│ collaborateurs_original_cp1252.csv · 30/11/2026 à 10:15 · par Isabelle LEFEVRE (1091)        │
│ Statut : [OK] Terminé                                                                        │
│                                                                                              │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [OK] 98 collaborateurs sur 100 ont été importés.                                         │ │
│ │ [X]  2 lignes ont été rejetées : corrigez-les dans votre fichier, puis réimportez-le.    │ │
│ │      Les collaborateurs déjà importés ne seront pas dupliqués.                           │ │
│ │ [!]  54 avertissements sur 48 lignes : ces collaborateurs sont importés ; vérifiez-les.  │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ 1. CONVERSIONS APPLIQUÉES AUTOMATIQUEMENT                                                    │
│ Votre fichier n'était pas exactement au format attendu ; il a été converti sans perte.       │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [i] Accents : fichier Excel Windows (Windows-1252) converti en UTF-8.                    │ │
│ │ [i] Séparateur : point-virgule converti en virgule.                                      │ │
│ │ [i] Dates : 226 dates converties du format JJ/MM/AAAA au format AAAA-MM-JJ               │ │
│ │     (100 dates de naissance, 100 dates d'embauche, 26 dates de fin de contrat).          │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ 2. CHIFFRES CLÉS                                                                             │
│ ┌──────────────────┐ ┌──────────────────────┐ ┌──────────────────┐ ┌─────────────────────┐   │
│ │ Lignes lues      │ │ [OK] Importées       │ │ [X] Rejetées     │ │ [!] Avertissements  │   │
│ │                  │ │                      │ │                  │ │                     │   │
│ │      100         │ │        98            │ │       2          │ │        54           │   │
│ │                  │ │ 73 actifs            │ │ non importées,   │ │ sur 48 lignes       │   │
│ │ hors en-tête et  │ │ 25 inactifs          │ │ aucun compte     │ │ (importées)         │   │
│ │ lignes vides     │ │ ──────────────────   │ │ créé             │ │                     │   │
│ │                  │ │ 98 créés             │ │ ▸ Voir les rejets│ │ ▸ Voir les          │   │
│ │                  │ │ 0 mis à jour         │ │                  │ │   avertissements    │   │
│ │                  │ │ 0 sans changement    │ │                  │ │                     │   │
│ └──────────────────┘ └──────────────────────┘ └──────────────────┘ └─────────────────────┘   │
│                                                                                              │
│ ▸ Voir les collaborateurs importés      [ Importer un fichier corrigé ]                       │
```

**Variante « démo sur base pré-chargée »** (le fichier conforme a déjà été chargé au déploiement, D-003, puis 1091 importe le fichier remis) : seule la carte « Importées » change → « 98 — 0 créé · 0 mis à jour · 98 sans changement » (RG-GTA-28). Les autres chiffres sont identiques *(à confirmer par rh-metier : les avertissements sont-ils recalculés à l'identique lors d'un réimport ? voir Q-UX-09)*.

**Si Q-05 option B est retenue**, une 4ᵉ ligne s'ajoute au bloc 1 : « [i] Intitulés de poste : 23 intitulés réécrits (écriture inclusive abîmée, ex. « Directeurtrice » → « Directeur·trice ») ».

Bloc 1 vide (fichier déjà conforme, ex. `collaborateurs.csv`) : « Aucune conversion : votre fichier était déjà au format attendu. »

### 4.2 Ordinateur 13 pouces — bloc 3 : liste des anomalies

```
│ 3. DÉTAIL DES ANOMALIES                                                                      │
│                                                                                              │
│ Afficher : [ Tout (56) ] [ [X] Rejets (2) ] [ [!] Avertissements (54) ]                      │
│ Raison : [v Toutes les raisons          ]   Rechercher une ligne ou un identifiant : [____]  │
│           Toutes les raisons (56)                                                            │
│           Adresse e-mail déjà utilisée (2)                                                   │
│           Contrat échu, importé comme inactif (25)                                           │
│           Manager inactif (15)                                                               │
│           Aucun manager renseigné (7)                                                        │
│           Freelance : soldes ignorés (7)                                                     │
│                                                                                              │
│ ┌─────┬───────┬──────────────────┬────────────────────┬──────────────────────────┬────────────────┬──────────────────────────┐
│ │Ligne│Identi-│ Colonne          │ Valeur dans le     │ Raison                   │ Niveau         │ Ce qui a été fait        │
│ │     │fiant  │                  │ fichier            │                          │                │                          │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 39  │ 1038  │ E-mail (email)   │ m.muller@          │ Adresse déjà utilisée    │ [X] Rejet      │ Ligne non importée,      │
│ │     │       │                  │ entreprise.fr      │ ligne 26 (1025).         │                │ aucun compte créé.       │
│ │     │       │                  │                    │ À corriger : donnez une  │                │                          │
│ │     │       │                  │                    │ adresse différente à     │                │                          │
│ │     │       │                  │                    │ l'un des deux.           │                │                          │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 101 │ 1100  │ E-mail (email)   │ e.garcia@          │ Adresse déjà utilisée    │ [X] Rejet      │ Ligne non importée,      │
│ │     │       │                  │ entreprise.fr      │ ligne 83 (1082).         │                │ aucun compte créé.       │
│ │     │       │                  │                    │ À corriger : donnez une  │                │                          │
│ │     │       │                  │                    │ adresse différente à     │                │                          │
│ │     │       │                  │                    │ l'un des deux.           │                │                          │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 2   │ 1001  │ Manager          │ 1006               │ Manager 1006 inactif     │ [!] Avertis-   │ Importé, toujours        │
│ │     │       │ (id_manager)     │                    │ (contrat échu le         │     sement     │ rattaché à 1006.         │
│ │     │       │                  │                    │ 28/10/2024).             │                │ Absences validées par :  │
│ │     │       │                  │                    │                          │                │ [selon Q-03]             │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 4   │ 1003  │ Manager          │ 1006               │ Manager 1006 inactif     │ [!] Avertis.   │ idem                     │
│ │     │       │ (id_manager)     │                    │ (contrat échu le         │                │                          │
│ │     │       │                  │                    │ 28/10/2024).             │                │                          │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 6   │ 1005  │ Manager          │ 1007               │ Manager 1007 inactif     │ [!] Avertis.   │ idem                     │
│ │     │       │ (id_manager)     │                    │ (contrat échu le         │                │                          │
│ │     │       │                  │                    │ 28/05/2025).             │                │                          │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 7   │ 1006  │ Date de fin de   │ 28/10/2024         │ Contrat échu le          │ [!] Avertis.   │ Importé comme inactif    │
│ │     │       │ contrat          │                    │ 28/10/2024.              │                │ (historique). Ne peut    │
│ │     │       │ (date_fin_contrat│                    │                          │                │ pas se connecter.        │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 8   │ 1007  │ Date de fin de   │ 28/05/2025         │ Contrat échu le          │ [!] Avertis.   │ Importé comme inactif    │
│ │     │       │ contrat          │                    │ 28/05/2025.              │                │ (historique).            │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 9   │ 1008  │ Date de fin de   │ 28/03/2024         │ Contrat échu le          │ [!] Avertis.   │ Importé comme inactif    │
│ │     │       │ contrat          │                    │ 28/03/2024.              │                │ (historique).            │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 12  │ 1011  │ Date de fin de   │ 28/06/2024         │ Contrat échu le          │ [!] Avertis.   │ Importé comme inactif    │
│ │     │       │ contrat          │                    │ 28/06/2024.              │                │ (historique).            │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 13  │ 1012  │ Date de fin de   │ 28/06/2025         │ Contrat échu le          │ [!] Avertis.   │ Importé comme inactif    │
│ │     │       │ contrat          │                    │ 28/06/2025.              │                │ (historique).            │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 13  │ 1012  │ Manager          │ (vide)             │ Aucun manager renseigné. │ [!] Avertis.   │ Importé sans manager.    │
│ │     │       │ (id_manager)     │                    │                          │                │ Absences validées par :  │
│ │     │       │                  │                    │                          │                │ [selon Q-01]             │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 15  │ 1014  │ Manager          │ (vide)             │ Aucun manager renseigné. │ [!] Avertis.   │ idem                     │
│ │     │       │ (id_manager)     │                    │                          │                │                          │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 16  │ 1015  │ Manager          │ (vide)             │ Aucun manager renseigné. │ [!] Avertis.   │ idem                     │
│ │     │       │ (id_manager)     │                    │                          │                │                          │
│ ├─────┼───────┼──────────────────┼────────────────────┼──────────────────────────┼────────────────┼──────────────────────────┤
│ │ 16  │ 1015  │ Soldes CP et RTT │ CP 0.0 j ;         │ Freelance : les soldes   │ [!] Avertis.   │ Importé ; soldes         │
│ │     │       │ (solde_cp,       │ RTT 0.5 j          │ du fichier ne sont pas   │                │ affichés « Non           │
│ │     │       │ solde_rtt)       │                    │ utilisés (pas de CP ni   │                │ applicable (freelance) ».│
│ │     │       │                  │                    │ de RTT).                 │                │                          │
│ └─────┴───────┴──────────────────┴────────────────────┴──────────────────────────┴────────────────┴──────────────────────────┘
│ Affichage des anomalies 1 à 14 sur 56          [ ‹ Précédent ]  Page 1 sur 4  [ Suivant › ]  │
│                                                                                              │
│ [ Télécharger le rapport ] (si Q-UX-04 retenue)                                              │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

Règles d'affichage du bloc 3 :
- **Tri par défaut** : rejets d'abord, puis avertissements, chacun par numéro de ligne croissant. Tri possible par clic sur « Ligne » et « Identifiant ».
- **Une ligne du tableau par anomalie** : la ligne 13 (1012) apparaît deux fois (contrat échu + aucun manager). Les 6 lignes du fichier qui ont 2 avertissements sont 1012, 1015, 1034, 1066, 1086, 1087 (d'où 54 avertissements sur 48 lignes).
- **Identifiant cliquable** (vers la fiche) pour les lignes **importées** seulement. Pour une ligne rejetée (1038, 1100), l'identifiant n'est pas un lien : la fiche n'existe pas. Pour la ligne citée dans la raison (« ligne 26 (1025) »), 1025 est un lien vers la fiche.
- **Identifiant illisible** : afficher « identifiant illisible » (RG-GTA-03).
- **Valeur vide** : afficher « (vide) » en italique, jamais une case blanche ni « null ».
- **Valeur très longue** : 50 premiers caractères puis « … » (RG-GTA-03).
- **Valeurs autorisées** rappelées dans la raison pour une énumération (voir §9.3).
- **Pas de nom ni de prénom** dans ce tableau (rgpd §3.1).
- Les filtres « Rejets » et « Avertissements » et le filtre « Raison » se **combinent** ; un clic sur « Voir les rejets » dans les chiffres clés applique le filtre « Rejets » et fait défiler jusqu'au tableau.
- **Liste vide après filtre** : « Aucune anomalie ne correspond à ce filtre. ▸ Afficher toutes les anomalies ».
- **Aucune anomalie du tout** : le bloc 3 affiche « [OK] Aucune anomalie : toutes les lignes ont été importées sans avertissement. »
- La colonne « Ce qui a été fait » répond à la question de la gestionnaire : « est-ce que cette personne est dans l'application ou pas ? ». Les mentions `[selon Q-01]` / `[selon Q-03]` seront remplacées par le texte de la règle retenue (ex. « le service RH », « le manager 1094, premier manager actif au-dessus »).

### 4.3 Rapport rouvert depuis l'historique (valeurs sensibles masquées, si QR-02 A)

Le rapport est identique, avec deux différences :
- un bandeau en haut : « [i] Rapport consulté depuis l'historique. Les salaires et dates de naissance fautifs sont masqués : consultez votre fichier source si besoin. » ;
- dans la colonne « Valeur dans le fichier » : « valeur masquée (salaire) » ou « valeur masquée (date de naissance) ».

Sur le fichier remis, aucune anomalie ne porte sur un salaire ou une date de naissance : rien n'est masqué. Exemple sur une copie de test *(exemple, CT-IMP-19)* :

```
│ 5   │ 1004  │ Salaire brut mensuel     │ valeur masquée (salaire) │ Nombre attendu (ex. 3200.00). │ [X] Rejet │ Ligne non importée. │
```

### 4.4 Rapport d'un import refusé (exemple : colonne `email` absente)

```
│ Rapport d'import                                                                             │
│ copie_sans_email.csv · 30/11/2026 à 10:09 · par Isabelle LEFEVRE (1091)   (exemple)          │
│ Statut : [X] Refusé                                                                          │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [X] Import refusé : colonne obligatoire absente : email.                                 │ │
│ │     Aucun collaborateur n'a été importé ni modifié.                                      │ │
│ │     À corriger : ajoutez la colonne « email » dans la ligne 1 de votre fichier           │ │
│ │     (le nom doit être écrit exactement ainsi), remplissez-la pour chaque collaborateur,  │ │
│ │     puis relancez l'import.                                                              │ │
│ │     ▸ Voir le format attendu          [ Importer un fichier corrigé ]                    │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
```

Pas de blocs 1 à 3 : rien n'a été lu au-delà de l'en-tête.

### 4.5 Écran étroit (tablette à la verticale, téléphone)

```
┌──────────────────────────────┐
│ ‹ Import  Rapport d'import   │
├──────────────────────────────┤
│ collaborateurs_original_     │
│ cp1252.csv                   │
│ 30/11/2026 10:15             │
│ par Isabelle LEFEVRE (1091)  │
│ [OK] Terminé                 │
│                              │
│ [OK] 98 sur 100 importés     │
│ [X]  2 lignes rejetées :     │
│      à corriger puis         │
│      réimporter              │
│ [!]  54 avertissements       │
│      sur 48 lignes           │
│                              │
│ ▸ 1. Conversions (3)         │  ← sections repliables
│ ▾ 2. Chiffres clés           │
│ ┌────────────┬─────────────┐ │
│ │ Lues   100 │ Import. 98  │ │
│ │            │ 73 actifs   │ │
│ │            │ 25 inactifs │ │
│ ├────────────┼─────────────┤ │
│ │ Rejet.   2 │ Avert.  54  │ │
│ │            │ /48 lignes  │ │
│ └────────────┴─────────────┘ │
│                              │
│ ▾ 3. Anomalies               │
│ [Tout 56][Rejets 2][Avert.54]│
│ Raison [v Toutes          ]  │
│                              │
│ ┌──────────────────────────┐ │
│ │ [X] REJET                │ │
│ │ Ligne 39 · Identifiant   │ │
│ │ 1038                     │ │
│ │ Colonne : E-mail (email) │ │
│ │ Valeur :                 │ │
│ │ m.muller@entreprise.fr   │ │
│ │ Raison : adresse déjà    │ │
│ │ utilisée ligne 26 (1025).│ │
│ │ À corriger : donnez une  │ │
│ │ adresse différente à     │ │
│ │ l'un des deux.           │ │
│ │ Fait : ligne non         │ │
│ │ importée, aucun compte.  │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ [X] REJET                │ │
│ │ Ligne 101 · Identifiant  │ │
│ │ 1100                     │ │
│ │ Colonne : E-mail (email) │ │
│ │ Valeur :                 │ │
│ │ e.garcia@entreprise.fr   │ │
│ │ Raison : adresse déjà    │ │
│ │ utilisée ligne 83 (1082).│ │
│ │ …                        │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ [!] AVERTISSEMENT        │ │
│ │ Ligne 2 · Identifiant    │ │
│ │ ▸ 1001                   │ │
│ │ Colonne : Manager        │ │
│ │ Valeur : 1006            │ │
│ │ Raison : manager 1006    │ │
│ │ inactif (contrat échu le │ │
│ │ 28/10/2024).             │ │
│ │ Fait : importé, toujours │ │
│ │ rattaché à 1006.         │ │
│ └──────────────────────────┘ │
│ [ Afficher 20 de plus ]      │
│                              │
│ [ Importer un fichier        │
│   corrigé ]                  │
└──────────────────────────────┘
```

- En écran étroit, la pagination devient un bouton « Afficher 20 de plus » (plus simple au doigt).
- Le mot « REJET » / « AVERTISSEMENT » est écrit en toutes lettres en tête de carte (pas seulement une couleur de bordure).

---

## 5. Historique des imports

**Adresse proposée** : `/administration/import/historique`. Réservé au RH_ADMIN ; tous les imports, y compris ceux des autres RH_ADMIN et le pré-chargement (I-05). **Aucun bouton de modification ni de suppression** (I-08).

### 5.1 Ordinateur 13 pouces

Valeurs : situation de démo réaliste (base pré-chargée au déploiement avec `collaborateurs.csv`, puis import du fichier remis par 1091).

```
│ Administration › Historique des imports                                                      │
│                                                                                              │
│ Historique des imports                                                                       │
│ Tous les imports, y compris le chargement initial. Cet historique ne peut être ni modifié    │
│ ni supprimé.                                                                                 │
│                                                                                              │
│ Statut : [v Tous ]   (Tous / Terminé / Refusé / Interrompu)                                  │
│                                                                                              │
│ ┌────────────┬─────────────────────┬───────────────────────────┬──────────┬─────┬───────────────────┬────────┬────────┬──────────────┐
│ │ Date       │ Auteur              │ Fichier                   │ Statut   │Lues │ Importées         │Rejetées│Avertis-│              │
│ │            │                     │                           │          │     │ (créés / mis à    │        │sements │              │
│ │            │                     │                           │          │     │ jour / inchangés) │        │        │              │
│ ├────────────┼─────────────────────┼───────────────────────────┼──────────┼─────┼───────────────────┼────────┼────────┼──────────────┤
│ │ 30/11/2026 │ Isabelle LEFEVRE    │ collaborateurs_original_  │[OK]      │ 100 │ 98                │ 2      │ 54     │▸ Voir le     │
│ │ 10:15      │ (1091)              │ cp1252.csv                │Terminé   │     │ (0 / 0 / 98)      │        │        │  rapport     │
│ ├────────────┼─────────────────────┼───────────────────────────┼──────────┼─────┼───────────────────┼────────┼────────┼──────────────┤
│ │ 30/11/2026 │ Isabelle LEFEVRE    │ copie_sans_email.csv      │[X]       │ —   │ 0                 │ —      │ —      │▸ Voir le     │
│ │ 10:09      │ (1091)              │ (exemple)                 │Refusé    │     │                   │        │        │  motif       │
│ │            │                     │                           │colonne   │     │                   │        │        │              │
│ │            │                     │                           │obligatoi-│     │                   │        │        │              │
│ │            │                     │                           │re absente│     │                   │        │        │              │
│ │            │                     │                           │: email   │     │                   │        │        │              │
│ ├────────────┼─────────────────────┼───────────────────────────┼──────────┼─────┼───────────────────┼────────┼────────┼──────────────┤
│ │ 30/11/2026 │ Système —           │ collaborateurs.csv        │[OK]      │ 100 │ 98                │ 2      │ 54     │▸ Voir le     │
│ │ 08:00      │ pré-chargement      │                           │Terminé   │     │ (98 / 0 / 0)      │        │        │  rapport     │
│ │ (exemple)  │                     │                           │          │     │                   │        │        │              │
│ └────────────┴─────────────────────┴───────────────────────────┴──────────┴─────┴───────────────────┴────────┴────────┴──────────────┘
│ 3 imports                                                                                    │
```

- Le plus récent en haut.
- Le **nom de fichier** est affiché comme du texte brut, raccourci à 100 caractères avec « … » ; le nom complet apparaît au survol et dans le rapport (rgpd §5.1, CT-IMP-18).
- Statut « Interrompu » : « [X] Interrompu — aucune donnée enregistrée ».
- **Historique vide** (cas théorique, le pré-chargement y figure toujours) : « Aucun import pour le moment. ▸ Importer un fichier ».

### 5.2 Écran étroit

Une carte par import :

```
┌──────────────────────────────┐
│ 30/11/2026 10:15             │
│ Isabelle LEFEVRE (1091)      │
│ collaborateurs_original_     │
│ cp1252.csv                   │
│ [OK] Terminé                 │
│ 100 lues · 98 importées      │
│ (0 créé · 0 mis à jour ·     │
│ 98 inchangés)                │
│ 2 rejetées · 54 avert.       │
│ ▸ Voir le rapport            │
└──────────────────────────────┘
┌──────────────────────────────┐
│ 30/11/2026 10:09             │
│ Isabelle LEFEVRE (1091)      │
│ copie_sans_email.csv         │
│ [X] Refusé : colonne         │
│ obligatoire absente : email  │
│ ▸ Voir le motif              │
└──────────────────────────────┘
```

---

## 6. Écran de connexion et comptes inactifs

### 6.1 Ordinateur 13 pouces

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│                              SIRH                                            │
│                   Gestion des temps et des talents                           │
│                                                                              │
│              ┌──────────────────────────────────────────────┐                │
│              │ Connexion                                    │                │
│              │                                              │                │
│              │ E-mail professionnel                         │                │
│              │ [ prenom.nom@entreprise.fr               ]   │                │
│              │                                              │                │
│              │ Mot de passe                                 │                │
│              │ [ ••••••••••                  ] [Afficher]   │                │
│              │                                              │                │
│              │              [ Se connecter ]                │                │
│              │                                              │                │
│              │ Mot de passe oublié ? Contactez le service   │                │
│              │ RH. (texte simple, pas de lien — si QR-04 A) │                │
│              └──────────────────────────────────────────────┘                │
│                                                                              │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Aucun** lien « Créer un compte » (P-08) ni « Mot de passe oublié » cliquable (QR-04 A).
- Le mot de passe de démonstration n'apparaît **nulle part** dans l'application (rgpd §11) ; il figure seulement dans le README (QR-03).
- Le champ « E-mail professionnel » accepte les majuscules (l'e-mail est comparé en minuscules, RG-GTA-13).

### 6.2 Messages de connexion

Les messages s'affichent **au-dessus du bouton**, encadrés, avec le symbole, et sont annoncés aux lecteurs d'écran. Le champ mot de passe est vidé ; l'e-mail est conservé.

| Situation | Message | Règle |
|---|---|---|
| E-mail inconnu **ou** mot de passe faux (même message dans les deux cas) | « [X] Identifiant ou mot de passe incorrect. Vérifiez votre e-mail professionnel et votre mot de passe. » | Matrice §2, CT-AUTH-02 |
| Mot de passe **juste** mais compte inactif (ex. 1006, 1012) | « [X] Votre compte est inactif. Contactez le service RH. » | RG-GTA-29, Q-03, CT-AUTH-01 |
| Champ vide | « Saisissez votre e-mail professionnel. » / « Saisissez votre mot de passe. » (sous le champ concerné) | — |
| Session coupée car la personne est devenue inactive (contrat échu ou réimport) | Retour à la connexion avec : « [i] Votre session a été fermée car votre compte n'est plus actif. Contactez le service RH. » | CT-AUTH-03 |
| Session expirée (inactivité) | « [i] Votre session a expiré. Reconnectez-vous pour continuer. » | — |
| Personne rejetée à l'import (1038, 1100) | Aucun message particulier : `m.muller@entreprise.fr` ouvre le compte de **1025**, `e.garcia@entreprise.fr` celui de **1082** | CT-AUTH-08 |

### 6.3 Écran étroit

Même contenu en une colonne pleine largeur ; le bouton « Se connecter » est pleine largeur ; le clavier du téléphone s'ouvre en mode « e-mail » sur le premier champ.

---

## 7. Page « Accès refusé »

Affichée à un MANAGER ou à un COLLABORATEUR qui saisit l'adresse de l'import, de l'historique ou d'un rapport (existant ou non). **Même page, même texte** dans tous les cas (P-07). Le menu de la personne reste visible.

```
┌───────────────────────────────────────────────────────────────────────┐
│ SIRH                                     Prénom NOM · COLLABORATEUR   │
├─────────────────┬─────────────────────────────────────────────────────┤
│ Accueil         │                                                     │
│ Ma fiche        │  Accès refusé                                       │
│ Mes absences    │                                                     │
│                 │  Vous n'avez pas les droits nécessaires pour        │
│                 │  afficher cette page.                               │
│                 │  Si vous pensez qu'il s'agit d'une erreur,          │
│                 │  contactez le service RH.                           │
│                 │                                                     │
│                 │  [ Retour à mon accueil ]                           │
└─────────────────┴─────────────────────────────────────────────────────┘
```

- Pas de « 403 », pas de mention « import », « rapport n° 2 » ni « cette page n'existe pas ».
- En-tête : prénom et nom de la personne connectée (ici un exemple de mise en page).
- Le même texte sert au refus d'une action envoyée directement au serveur (le navigateur affiche ce message si l'écran l'a appelée).

---

## 8. Éléments liés pour la suite (liste et fiche collaborateur)

Ces éléments seront détaillés dans `docs/maquettes/liste-fiche-collaborateur.md` ; ils sont posés ici parce qu'ils découlent directement de l'import.

### 8.1 Badge « Inactif »

- Libellé : **« Inactif »**, écrit en toutes lettres, fond gris foncé, texte blanc (contraste suffisant), symbole `○`. Un actif n'a **pas** de badge (on ne signale que l'exception).
- Infobulle et fiche : motif complet — « Inactif — contrat échu le 28/10/2024 » ou « Inactif — embauche à venir le JJ/MM/AAAA » (RG-GTA-26).
- Visible **uniquement** du RH_ADMIN (si QR-01 A : le MANAGER ne voit aucune fiche d'inactif).

### 8.2 Filtre « Statut » de la liste des collaborateurs (RH_ADMIN)

```
│ Collaborateurs                                             [ Importer un fichier CSV ] │
│ Rechercher par nom ou prénom : [______________]                                        │
│ Statut : ( • ) Actifs (73)  (   ) Inactifs (25)  (   ) Tous (98)                       │
│ Service : [v Tous]   Type de contrat : [v Tous]   Rôle : [v Tous]                      │
```

- **Par défaut : « Actifs »**. Le filtre choisi est rappelé dans le titre de la liste (« 73 collaborateurs actifs ») pour qu'on ne croie pas qu'il manque des personnes.
- Filtres service, type de contrat et rôle : CDC §5.2. Bouton « Importer un fichier CSV » : RG-GTA-01, RH_ADMIN seulement.

### 8.3 Manager inactif sur la fiche d'un subordonné (ex. 1001)

- RH_ADMIN : « Manager : Camille MEYER (1006) — inactif » avec lien vers la fiche (RG-GTA-24).
- MANAGER (ex. 1094) : « Manager : Camille MEYER — inactif », **sans lien** (QR-01 A).
- Les deux : sous la ligne, « Demandes d'absence validées par : [selon Q-03] ».

### 8.4 Soldes d'un freelance (ex. 1062, 1096, 1015)

```
│ Soldes                                                  │
│ Congés payés (CP) : Non applicable (freelance)          │
│ RTT              : Non applicable (freelance)          │
```

- Même texte sur la fiche, dans « Mes absences » du freelance et dans le tableau de bord manager. Jamais « 0 j » (ce serait faux : ce n'est pas un solde nul, c'est un solde qui n'existe pas).
- Dans le tableau de bord manager, le solde moyen de l'équipe porte la mention « (hors freelances) » (RG-GTA-27).

### 8.5 Personnes sans manager (ex. 1094)

Fiche : « Manager : aucun ». Ligne « Demandes d'absence validées par : [selon Q-01] ».

---

## 9. Libellés et messages (catalogue complet)

Chaque message dit **ce qui se passe**, **pourquoi**, et **quoi faire**. Les codes M-IMP-xx servent de référence au développeur et à testeur-qa ; ils ne s'affichent pas à l'écran. Les valeurs entre chevrons `<…>` sont remplacées par les vraies valeurs.

### 9.1 Fichier refusé (rien n'est importé, la base est inchangée)

| Code | Situation | Message affiché | Règle |
|---|---|---|---|
| M-IMP-01 | Extension autre que .csv | « Seuls les fichiers .csv sont acceptés. « `<nom>` » n'est pas un fichier .csv. Dans Excel, choisissez Fichier › Enregistrer sous › « CSV UTF-8 » ou « CSV (séparateur : point-virgule) », puis déposez le nouveau fichier. » | rgpd §7.1 |
| M-IMP-02 | Fichier de plus de 1 Mo | « Fichier trop volumineux : `<taille>` pour 1 Mo maximum. Vérifiez qu'il s'agit bien du fichier des collaborateurs (environ 20 Ko pour 100 personnes) ; s'il contient des onglets ou des images, enregistrez-le de nouveau au format CSV. » | rgpd §7.1, QR-12 |
| M-IMP-03 | Plus de 5 000 lignes | « Fichier trop long : `<n>` lignes pour 5 000 maximum. Découpez-le en plusieurs fichiers et importez-les l'un après l'autre. » | rgpd §7.1, QR-12 |
| M-IMP-04 | Contenu non lisible (classeur ou PDF renommé) | « Le fichier n'est pas un CSV lisible. Il s'agit peut-être d'un classeur Excel ou d'un PDF renommé en .csv. Ouvrez-le dans Excel et enregistrez-le au format CSV, puis déposez-le de nouveau. » | RG-GTA-04 |
| M-IMP-05 | Fichier vide, ou en-tête seul, ou seulement des lignes vides | « Le fichier ne contient aucun collaborateur : seule la ligne d'en-tête est présente. Vérifiez que vous avez déposé le bon fichier. » (fichier totalement vide : « Le fichier est vide. Vérifiez que vous avez déposé le bon fichier. ») | RG-GTA-04 |
| M-IMP-06 | Colonne(s) obligatoire(s) absente(s) | « Import refusé : colonne obligatoire absente : `email`. Aucun collaborateur n'a été importé ni modifié. Ajoutez cette colonne dans la ligne 1 de votre fichier (le nom doit être écrit exactement ainsi), puis relancez l'import. » — au pluriel : « colonnes obligatoires absentes : `email`, `date_embauche` ». | RG-GTA-07, CDC §4.2 |
| M-IMP-07 | Aucune colonne reconnue (séparateur inconnu, ex. tabulation) | « Import refusé : aucune colonne n'a été reconnue dans la ligne 1. Le séparateur doit être la virgule ou le point-virgule. Dans Excel, enregistrez le fichier au format « CSV UTF-8 » ou « CSV (séparateur : point-virgule) ». » | RG-GTA-06, 07 |
| M-IMP-08 | Colonne en double dans l'en-tête | « Import refusé : la colonne `<nom>` apparaît deux fois dans la ligne 1. Supprimez l'une des deux colonnes, puis relancez l'import. » | RG-GTA-07 |
| M-IMP-09 | Import déjà en cours | « Un import est déjà en cours. Réessayez dans quelques instants. Le résultat apparaîtra dans l'historique des imports. » | rgpd §7.1, CT-IMP-23 |
| M-IMP-10 | Erreur technique pendant l'enregistrement | « Import interrompu : aucune donnée n'a été enregistrée. Votre base est restée dans l'état d'avant l'import. Relancez l'import ; si le problème se reproduit, signalez-le à l'équipe projet. » | RG-GTA-02 |
| M-IMP-11 | Plus aucun RH_ADMIN actif après l'import (si QR-07 A) | « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Vérifiez les colonnes `profil_acces` et `date_fin_contrat`, puis relancez l'import. » | QR-07 |
| M-IMP-12 | Aucun fichier choisi et clic sur « Lancer l'import » | Le bouton est inactif tant qu'aucun fichier n'est choisi ; texte d'aide sous la zone : « Choisissez d'abord un fichier .csv. » | — |

### 9.2 Ligne rejetée — niveau `[X] Rejet` — « Ce qui a été fait » : « Ligne non importée, aucun compte créé. »

| Code | Raison affichée (colonne « Raison ») | Règle |
|---|---|---|
| M-IMP-20 | « Valeur obligatoire manquante. À corriger : renseignez `<colonne>`. » | RG-GTA-09 |
| M-IMP-21 | « Ligne malformée : `<n>` champs trouvés, 19 attendus. Il manque ou il y a en trop un séparateur ; une valeur contenant une virgule doit être entre guillemets. » | RG-GTA-08 |
| M-IMP-22 | « Date invalide : `<valeur>` n'existe pas dans le calendrier. À corriger : saisissez une date réelle au format AAAA-MM-JJ ou JJ/MM/AAAA. » | RG-GTA-11 |
| M-IMP-23 | « Date non reconnue : `<valeur>`. Formats acceptés : AAAA-MM-JJ (ex. 2015-09-01) ou JJ/MM/AAAA (ex. 01/09/2015). » | RG-GTA-10, 11 |
| M-IMP-24 | « Identifiant invalide : `<valeur>`. L'identifiant doit être un nombre entier (ex. 1042). » | RG-GTA-12 |
| M-IMP-25 | « Identifiant `<id>` déjà présent ligne `<n>`. À corriger : attribuez un identifiant unique ou supprimez la ligne en double. » | RG-GTA-12 |
| M-IMP-26 | « Adresse e-mail invalide : `<valeur>`. Forme attendue : prenom.nom@entreprise.fr. » | RG-GTA-13 |
| M-IMP-27 | « Adresse déjà utilisée ligne `<n>` (`<id>`). L'e-mail sert d'identifiant de connexion et doit être unique. À corriger : donnez une adresse différente à l'un des deux. » | RG-GTA-13 |
| M-IMP-28 | (réimport) « Adresse déjà utilisée par le collaborateur `<id>` dans l'application. À corriger : choisissez une autre adresse. » | RG-GTA-28 |
| M-IMP-29 | « Type de contrat « `<valeur>` » non autorisé. Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance. » | RG-GTA-14 |
| M-IMP-30 | « Profil d'accès « `<valeur>` » non autorisé. Valeurs autorisées : RH_ADMIN, MANAGER, COLLABORATEUR. » | RG-GTA-14 |
| M-IMP-31 | « Code service « `<valeur>` » non autorisé. Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT. » | RG-GTA-15 |
| M-IMP-32 | « Nombre attendu, valeur reçue « `<valeur>` ». À corriger : chiffres uniquement, avec un point décimal (ex. 3200.00 ; 12.5), sans espace ni symbole € ou %. » | RG-GTA-17 |
| M-IMP-33 | « Taux de temps de travail hors limites : `<valeur>`. Attendu : entre 0 et 1 (ex. 0.8 pour 80 %, 1.0 pour un temps plein). » | RG-GTA-18 |
| M-IMP-34 | « Salaire brut mensuel nul ou négatif : `<valeur>`. À corriger : saisissez un montant supérieur à 0. » | RG-GTA-18 |
| M-IMP-35 | « La date de fin de contrat (`<date>`) est antérieure à la date d'embauche (`<date>`). À corriger : vérifiez les deux dates. » | RG-GTA-19 |
| M-IMP-36 | (si QR-12) « Valeur trop longue (255 caractères maximum). » | QR-12 |
| M-IMP-37 | (si QR-05 A) « Valeur commençant par un caractère de formule (=, +, -, @) : refusée pour des raisons de sécurité. À corriger : retirez ce caractère en début de cellule. » | QR-05 |

### 9.3 Ligne importée avec avertissement — niveau `[!] Avertissement`

| Code | Raison affichée | « Ce qui a été fait » | Règle |
|---|---|---|---|
| M-IMP-40 | « Contrat échu le `<date>`. » | « Importé comme inactif (historique). Ne peut pas se connecter. » | RG-GTA-26 |
| M-IMP-41 | « Embauche à venir le `<date>`. » | « Importé comme inactif jusqu'à cette date. » | RG-GTA-26 |
| M-IMP-42 | « Manager `<id>` inactif (contrat échu le `<date>`). » | « Importé, toujours rattaché à `<id>`. Absences validées par : [selon Q-03]. » | RG-GTA-24 |
| M-IMP-43 | « Aucun manager renseigné. » | « Importé sans manager. Absences validées par : [selon Q-01]. » | RG-GTA-23 |
| M-IMP-44 | « Manager `<id>` introuvable dans le fichier (ou ligne rejetée). » | « Importé sans manager. À corriger si besoin : vérifiez l'identifiant du manager. » | RG-GTA-22, CDC §4.2 |
| M-IMP-45 | « Le collaborateur est indiqué comme son propre manager. » | « Importé sans manager. » | RG-GTA-22 |
| M-IMP-46 | « Boucle hiérarchique détectée : `<id A>` → `<id B>` → `<id A>`. » | « Lien vers le manager supprimé pour cette ligne. À corriger : vérifiez la colonne id_manager. » | RG-GTA-22 |
| M-IMP-47 | « Le manager `<id>` n'a pas le profil MANAGER : il ne pourra pas valider les absences. » | « Importé ; profil inchangé. » | RG-GTA-25 |
| M-IMP-48 | « Freelance : les soldes du fichier ne sont pas utilisés (CP `<x>` j ; RTT `<y>` j). » | « Importé ; soldes affichés « Non applicable (freelance) ». » | RG-GTA-27, D-008 |
| M-IMP-49 | « CDD sans date de fin de contrat. » (ou « Stage sans date de fin de contrat. ») | « Importé. À compléter dans le fichier au prochain import. » | RG-GTA-21, CDC §4.2 |
| M-IMP-50 | « Date de fin renseignée pour un `<CDI / Alternance / Freelance>` : à vérifier. » | « Importé ; la date est conservée et compte pour le statut. » | RG-GTA-21 |
| M-IMP-51 | « Âge à l'embauche inférieur à 16 ans : vérifiez la date de naissance et la date d'embauche. » | « Importé. » | RG-GTA-20 |
| M-IMP-52 | « Solde `<CP / RTT>` négatif : `<valeur>` j. » | « Importé avec ce solde. » | RG-GTA-18 |
| M-IMP-53 | (réimport) « Solde CP du fichier (`<x>`) différent du solde dans l'application (`<y>`). » | « Solde non modifié : c'est l'application qui fait foi après le premier import. » | RG-GTA-28 |
| M-IMP-54 | (réimport) « Profil d'accès modifié : `<ancien>` → `<nouveau>`. » | « Mis à jour ; les droits changent dès la prochaine action de la personne. » | rgpd §3.1, CT-IMP-22 |
| M-IMP-55 | (réimport) « Salaire modifié. » (sans montant) | « Mis à jour ; ancien et nouveau montants dans le journal des modifications. » | rgpd §3.1 |
| M-IMP-56 | (réimport, si QR-06 A) « Cet import modifie votre propre fiche. » | « Mis à jour ; modification tracée. » | QR-06 |
| M-IMP-57 | Avertissement global : « Colonne facultative absente : `<colonne>`. » | « Import effectué sans cette information. » | RG-GTA-07 |
| M-IMP-58 | Avertissement global : « Colonne non reconnue, ignorée : `<colonne>`. » | « Cette colonne n'a pas été lue. » | RG-GTA-07 |
| M-IMP-59 | Information (réimport) : « `<n>` collaborateurs présents dans l'application sont absents du fichier. » | « Ni supprimés ni désactivés. ▸ Voir la liste » | RG-GTA-28 |

Les avertissements globaux (M-IMP-57 à 59) s'affichent dans le tableau avec « Ligne : 1 (en-tête) » ou « — », identifiant « — ».

### 9.4 Conversions — niveau `[i] Conversion` (bloc 1 du rapport)

| Code | Message | Règle |
|---|---|---|
| M-IMP-60 | « Accents : fichier Excel Windows (Windows-1252) converti en UTF-8. » | RG-GTA-05, D-002 |
| M-IMP-61 | « Séparateur : point-virgule converti en virgule. » | RG-GTA-06, D-002 |
| M-IMP-62 | « Dates : `<n>` dates converties du format JJ/MM/AAAA au format AAAA-MM-JJ (`<a>` dates de naissance, `<b>` dates d'embauche, `<c>` dates de fin de contrat). » | RG-GTA-10, D-002 |
| M-IMP-63 | « Nombres : `<n>` nombres à virgule décimale convertis (ex. 12,5 → 12.5). » | RG-GTA-06 |
| M-IMP-64 | (si Q-05 B) « Intitulés de poste : `<n>` intitulés réécrits (écriture inclusive abîmée, ex. « Directeurtrice » → « Directeur·trice »). » | Q-05 |
| M-IMP-65 | Aucun : « Aucune conversion : votre fichier était déjà au format attendu. » | — |

### 9.5 Libellés des écrans

| Élément | Libellé retenu | Libellés à éviter |
|---|---|---|
| Rubrique de menu | « Administration › Import des collaborateurs » ; « Historique des imports » | « Upload », « Chargement de données », « Admin » |
| Bouton sur la liste des collaborateurs | « Importer un fichier CSV » (RG-GTA-01) | « Uploader » |
| Zone de dépôt | « Déposez votre fichier .csv ici ou [ Choisir un fichier ] » | « Drag & drop » |
| Bouton principal | « Lancer l'import » ; confirmation : « Confirmer l'import » | « Valider » (réservé aux demandes d'absence), « Envoyer », « Submit » |
| Après rapport | « Importer un fichier corrigé » ; « Voir les collaborateurs importés » | « Recommencer » |
| Statuts d'un import | **Terminé** / **Refusé** / **Interrompu** (+ « Import en cours » pendant le traitement) | « Succès », « Échec », « Erreur » |
| Niveaux d'anomalie | **Rejet** / **Avertissement** / **Conversion** | « Erreur bloquante », « Warning », « Info » |
| Compteurs | Lignes lues ; Importées (créés / mis à jour / sans changement) ; Rejetées ; Avertissements (sur `<n>` lignes) | « Records », « Insertions » |
| Statut du collaborateur | **Actif** / **Inactif** (badge « Inactif ») | « Désactivé », « Archivé », « Supprimé » |
| Personne | « collaborateur » | « utilisateur », « employé », « ressource » |
| Soldes d'un freelance | « Non applicable (freelance) » | « 0 », « N/A », « — » |
| Valeur vide | « (vide) » | « null », « undefined », case blanche |
| Valeur masquée | « valeur masquée (salaire) », « valeur masquée (date de naissance) » | « *** » seul |
| Refus d'accès | « Accès refusé » | « Erreur 403 », « Forbidden », « Page introuvable » |

---

## 10. Questions ouvertes de design

> Recommandations de ux-ui. L'équipe tranche ; l'orchestrateur consigne la décision dans `docs/decisions.md`.

| N° | Question | Options | Recommandation ux-ui |
|---|---|---|---|
| **Q-05** | **Intitulés de poste mal formés** (23 lignes, 14 libellés : « Directeurtrice », « Développeuruse », « Contrôleureuse », « Acheteuruse »…) : afficher tels quels ou corriger ? | **A.** Importer et afficher tels quels (aucune donnée modifiée, conforme à RG-GTA-16 et à D-003 « contenu inchangé »), signalé dans les limites du README. **B.** Corriger **à l'import** grâce à une **table fermée de 14 correspondances** validée par le PO RH (ex. « Directeurtrice » → « Directeur·trice », « Développeuruse » et « Développeureuse » → « Développeur·euse », « Contrôleuruse » et « Contrôleureuse » → « Contrôleur·euse »), signalée comme une **conversion** dans le rapport (M-IMP-64), dans la logique de D-002. **C.** Garder la donnée telle quelle et corriger **seulement à l'affichage**. | **B**. Les intitulés apparaissent partout : liste, fiche, tableau de bord, **fiche d'onboarding PDF** (document « utilisable le jour J ») et **comparatif de compétences** du module B (« Développeuruse » et « Développeureuse » y seraient deux postes différents). Une gestionnaire RH et le jury verront tout de suite « Directeurtrice général » comme une erreur de l'application, pas du fichier. B reste traçable (conversion signalée, table fermée, rien d'inventé hors de la liste) ; C est à écarter (la base et l'écran diraient deux choses différentes, et les filtres ne fonctionneraient pas). **Point à arbitrer avec B** : le point médian « · » est mal lu par certains lecteurs d'écran ; alternative « Directeur ou directrice ». C'est une **nouvelle règle d'import** : rh-metier doit la rédiger (ex. RG-GTA-31 ou 32) et l'écart à D-003 doit être consigné. |
| Q-UX-01 | **Fenêtre de confirmation** avant l'import (§3.3) ? | A. Oui, toujours. B. Seulement si la base contient déjà des collaborateurs (réimport). C. Non. | **A** : une étape de plus, mais l'import écrit dans toute la base ; le texte rappelle ce qui sera mis à jour et ce qui ne le sera pas. |
| Q-UX-02 | **Simulation** (« Contrôler sans importer ») : voir le rapport avant d'écrire en base ? | A. Oui, bouton « Contrôler le fichier » en plus de « Lancer l'import ». B. Non : on importe, on lit le rapport, on réimporte (le réimport est sans dégâts, RG-GTA-28). | **B** pour S3 (le réimport sans dégâts suffit et économise du temps de développement) ; A peut venir en S8 si le temps le permet. C'est une fonctionnalité nouvelle, non prévue par le CDC. |
| Q-UX-03 | **Libellé des colonnes** dans le rapport : nom technique (`date_fin_contrat`), libellé RH (« Date de fin de contrat »), ou les deux ? | A. Les deux. B. Libellé RH seul. C. Nom technique seul. | **A** : le libellé RH se lit, le nom technique se retrouve dans la ligne 1 du fichier Excel à corriger. |
| Q-UX-04 | **Télécharger le rapport** (I-06) : format et priorité ? | A. CSV (filtrable dans Excel), valeurs neutralisées contre les formules et salaires/dates de naissance masqués. B. PDF. C. Pas de téléchargement en S3. | **C pour S3, puis A** si le temps le permet : l'écran filtrable couvre le besoin du CDC ; le téléchargement ajoute des tests de sécurité (CT-IMP-09, 16). Le PDF obligatoire du §11 sera mieux valorisé par la fiche d'onboarding ou l'entretien signé. |
| Q-UX-05 | **Filtre « Raison »** en plus de Rejets / Avertissements ? | A. Oui (liste déroulante avec compteurs). B. Non. | **A** : avec 54 avertissements, la gestionnaire veut voir d'un coup « les 15 managers inactifs ». |
| Q-UX-06 | **Bannière d'accueil** du RH_ADMIN après un import avec rejets (alertes visibles dès la connexion, §11) ? | A. Oui, jusqu'au prochain import sans rejet ou jusqu'à fermeture manuelle. B. Non. | **A**, fermable ; elle ne concerne que le RH_ADMIN. |
| Q-UX-07 | **Pagination** de la liste des anomalies : par 14, 25, 50 ou tout afficher ? | — | **25 par page** sur ordinateur (la maquette montre 14 lignes pour tenir sur la page), « Afficher 20 de plus » sur écran étroit. |
| Q-UX-08 | **Lien « Mot de passe oublié »** : rien, ou la phrase « Mot de passe oublié ? Contactez le service RH. » ? (dépend de QR-04) | A. Phrase simple sans lien. B. Rien. | **A** : évite qu'un utilisateur cherche en vain ; aucune fonction à coder. |
| Q-UX-09 | **Réimport du même fichier** : les avertissements « contrat échu », « manager inactif », « aucun manager », « freelance » sont-ils répétés à chaque import (54 à chaque fois) ? | A. Oui, à l'identique. B. Seulement les nouveaux. | Question pour **rh-metier** (règle) ; du point de vue écran, A est plus simple à comprendre (« un rapport décrit le fichier tel qu'il est »). |
| Q-UX-10 | **Texte de la colonne « Ce qui a été fait »** pour les managers inactifs et les personnes sans manager | Dépend de Q-01 et Q-03 | À compléter dès que Q-01 et Q-03 sont tranchées (actuellement `[selon Q-01]` / `[selon Q-03]`). |

---

## 11. Points d'attention pour le développeur

1. **Rien de cet écran n'est protégé par le masquage du menu** : chaque page (import, historique, rapport) et chaque service est contrôlé sur le serveur (rôle RH_ADMIN **actif** relu en base). La page « Accès refusé » est la même pour un rapport existant ou non (P-07).
2. **Tout texte venant du fichier** (noms, intitulés, nom du fichier, valeurs fautives) est affiché **comme du texte**, jamais interprété comme du code (CT-IMP-17, 18).
3. Le rapport à l'écran juste après l'import montre les valeurs fautives ; le rapport rouvert depuis l'historique masque salaires et dates de naissance (si QR-02 A). Prévoir les deux affichages.
4. Le numéro de ligne est le **numéro de ligne physique du fichier** (en-tête = ligne 1), ce qui correspond au numéro affiché par Excel.
5. Désactiver le bouton « Lancer l'import » au premier clic **et** refuser un second import côté serveur (M-IMP-09).
6. Les compteurs du rapport doivent être **calculés**, pas recopiés : testeur-qa les comparera à la section 2 des règles (100 / 98 dont 73 actifs et 25 inactifs / 2 / 54 sur 48 lignes / 226 dates).
7. Accessibilité : niveaux en texte + symbole ; chaque filtre est un vrai bouton ; la zone de dépôt est un bouton utilisable au clavier ; libellé visible pour chaque champ ; annonce des changements d'état (en cours, terminé, erreur) ; contraste d'au moins 4,5 pour 1 pour le texte.
8. Écran étroit : passer les tableaux en cartes en dessous de 1024 px de large ; aucun défilement horizontal de la page.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 17/11/2026 | Création. Statut « Proposée ». | agent ux-ui |
