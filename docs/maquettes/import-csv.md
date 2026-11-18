# Maquette — Import CSV des collaborateurs (socle GTA)

> **Auteur** : agent ux-ui — **Création** : 17/11/2026 — **Mise à jour** : 17/11/2026, après l'arbitrage de l'équipe (Équipe 4, décisions D-012 à D-040).
> **Statut du document** : **version validée par l'équipe le 17/11/2026** (étape 4 du circuit, décision **D-039** : « ok pour tout »). Tous les choix portent la mention **« Validée (D-xxx) »** ; les dernières recommandations ont été tranchées par D-036, D-037, D-038 et D-040 (voir section 14). Toute modification ultérieure de cette maquette devra repasser par l'équipe et être consignée dans `docs/decisions.md`.
> **Sources** : CDC §4, §4.1, §4.2, §5.1, §5.2, §5.5, §11 ; décisions D-002 à D-006, D-008, D-012 à D-035 ; `docs/regles/import-csv.md` (RG-GTA-01 à 43, compteurs de la section 3) ; `docs/rgpd/import-csv.md` (§3, §7, §11, §12, §12.8, §13, §14) ; `docs/rgpd/matrice-droits.md` (parties 3.5 à 3.9).
> **Valeurs affichées** : sauf mention *(exemple)*, ce sont **les vraies valeurs attendues** sur le fichier remis `collaborateurs_original_cp1252.csv`, importé le lundi 30/11/2026. Le fichier remis ne produit **aucune** incohérence : l'écran « Incohérences à traiter » est illustré avec une **copie de test fictive** (section 6.1), signalée comme exemple.

---

## Écrans de ce lot (résumé réutilisable dans le rapport de cadrage L1)

Le lot « Import CSV » couvre **13 écrans ou éléments**. Tous existent en **deux dispositions** : **ordinateur** (écran 13 pouces et tablette à l'horizontale, à partir de 1024 px de large) et **téléphone** (tablette à la verticale et téléphone, dès 360 px de large, sans défilement horizontal, D-035).

| N° | Écran | Qui le voit | Ce qu'on y fait | Ordinateur | Téléphone | Règles |
|---|---|---|---|---|---|---|
| E-01 | Connexion | Tout le monde | Se connecter avec l'e-mail professionnel ; message clair si le compte est inactif | §10.1 | §10.3 | RG-GTA-29 |
| E-02 | Accueil RH_ADMIN — bannières d'alerte | RH_ADMIN | Voir dès la connexion les lignes **en incohérence** et le dernier import avec **rejets** | §9.1 | §9.2 | RG-GTA-03, D-027 |
| E-03 | Import (dépôt du fichier) | RH_ADMIN | Déposer le fichier .csv, contrôle immédiat (type, taille) | §3.1 | §3.6 | RG-GTA-01, 38 |
| E-04 | Fenêtre de confirmation de l'import | RH_ADMIN | Confirmer avant d'écrire dans la base | §3.3 | §3.6 | D-027 Q-UX-01 |
| E-05 | Import en cours | RH_ADMIN | Suivre les étapes ; impossible de relancer | §3.4 | §3.6 | — |
| E-06 | Rapport d'import | RH_ADMIN | Lire le bilan, les conversions, les compteurs (dont **« en incohérence »**), filtrer les anomalies | §4.1 à §4.4 | §4.6 | RG-GTA-03 |
| E-07 | **Incohérences à traiter — liste** | RH_ADMIN | Voir les lignes qui attendent une décision | §6.2 | §6.3 | RG-GTA-31 |
| E-08 | **Détail d'une ligne en incohérence** | RH_ADMIN | Corriger la ou les colonnes en cause, accepter ou refuser une conversion, valider ou rejeter | §6.4 à §6.7 | §6.8 | RG-GTA-32 |
| E-09 | **Fenêtres de décision** (valider, rejeter) | RH_ADMIN | Confirmer une décision définitive ; motif de rejet | §6.9 | §6.9 | RG-GTA-32, 33 |
| E-10 | **Historique des rejets** | RH_ADMIN | Relire les rejets et décisions (sans nom, valeurs sensibles masquées) | §7.1 | §7.2 | RG-GTA-33 |
| E-11 | Historique des imports | RH_ADMIN | Relire tous les imports, rouvrir un rapport | §8.1 | §8.2 | RG-GTA-30 |
| E-12 | Accès refusé | MANAGER, COLLABORATEUR | Message neutre quand une adresse réservée est saisie à la main | §11.1 | §11.2 | P-07 |
| E-13 | Badges et mentions (liste et fiche collaborateur) | Selon le rôle | « Inactif », « Non applicable (freelance) », « Non applicable (stagiaire) », manager inactif | §12 | §12 | RG-GTA-24, 26, 27, 43 |

**Trois idées à retenir pour L1** :
1. **Rien n'est perdu en silence** : chaque ligne du fichier finit « importée », « rejetée » ou « en incohérence », et le rapport le dit en une phrase.
2. **Un humain RH décide** quand une valeur est inconnue ou impossible (D-016) : l'écran « Incohérences à traiter » montre la valeur fautive, la raison, et ne laisse corriger que la colonne en cause.
3. **Les données sensibles restent discrètes** : pas de nom dans le rapport ni dans l'historique des rejets ; salaire et date de naissance masqués hors de l'écran de fin d'import (D-026) ; écrans identiques en droits sur ordinateur et téléphone.

---

## Mise à jour D-052 (18/11/2026) : écran Import actuel

> Rectifications demandées par l'équipe sur le premier rendu (D-052). Elles **changent la présentation seulement** : aucun droit, aucune règle de l'import ne change. Les sections 3.1 et 3.6 ci-dessous sont déjà corrigées ; les autres écrans gardent leur contenu, mais **les menus des schémas anciens doivent se lire avec la navigation ci-dessous**.

| N° D-052 | Changement | Où dans cette maquette |
|---|---|---|
| (2) | **Plus de bloc « Dernier import / Dernier rapport »** sur l'écran Import (doublon avec l'historique). La bannière d'accueil « Dernier import avec rejets » (§9) est **conservée**. | §3.1, §3.6 |
| (3) | **Format attendu** = **tableau lisible** toujours visible, sous le titre **« Tu te demandes comment avoir des données fiables ? »**. | §3.1 |
| (4) | **Une seule page « Suivi des imports » à onglets** remplace trois entrées de menu : **Imports** (ex-« Historique des imports »), **Rejets** (ex-« Historique des rejets »), **Incohérences à traiter** (avec compteur). | ci-dessous |
| (5) | **Onglet « Moi » fusionné** avec le bloc **nom + rôle** de l'en-tête : un seul élément cliquable « Isabelle LEFEVRE · RH_ADMIN » qui ouvre la fiche de la personne et « Se déconnecter ». | ci-dessous |
| (9) | **Slogan** : « Trouve-toi un Jules. L'assistant RH sur qui compter. » (connexion, §10 ; remplace « Jules s'occupe de l'admin. Toi, des humains. »). | `plan-refonte-jules.md` R-01 ; maquette visuelle `visuel-import/Main.dc.html` |

### Page « Suivi des imports » (RH_ADMIN uniquement, ordinateur)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ jules.                                         [ Isabelle LEFEVRE · RH_ADMIN ▾ ]             │
├───────────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Accueil               │ Administration › Suivi des imports                                   │
│ Collaborateurs        │                                                                      │
│ Absences              │ Suivi des imports                                                    │
│ ▾ Administration      │ [ Imports ]  [ Rejets ]  [ Incohérences à traiter (6) ]   ← onglets  │
│   • Import des        │ ──────────────────────────────────────────────────────────────────   │
│     collaborateurs    │ (contenu de l'onglet actif : tableau de §8, de §7 ou de §6.2)        │
│   • Suivi des         │                                                                      │
│     imports (6)       │                                                                      │
└───────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

- **Onglet par défaut** : « Incohérences à traiter » s'il reste des lignes en attente (c'est l'action attendue, D-040), sinon « Imports ». Le détail d'une ligne (§6.4 à §6.8) s'ouvre **dans** cette page, avec « ▸ Retour à la liste ».
- Le **compteur** « (6) » figure sur l'onglet **et** sur l'entrée de menu (RH_ADMIN seulement). Libellé accessible : « Suivi des imports, 6 incohérences à traiter ».
- Les trois onglets sont des **vrais onglets** (rôles et flèches du clavier) ; l'onglet actif est souligné **et** en gras (pas la couleur seule). Un MANAGER ou un COLLABORATEUR qui tape l'adresse reçoit « Accès refusé » (§11), comme avant.
- **Téléphone** : les trois onglets deviennent une rangée de 3 puces sous le titre, défilant à l'intérieur de leur cadre si besoin ; entrée « Admin » de la barre du bas (QJ-04) qui mène à cette page. Aucune mention supprimée.
- Les adresses anciennes (`/administration/incoherences`, `.../historique`) ouvrent le **bon onglet** de la page unique. Aucun terme de recherche ni filtre dans l'adresse.
- Recherche dans cette page (D-055) : **identifiant seulement** dans « Imports » et « Rejets » ; nom, prénom, poste, e-mail et identifiant dans « Incohérences à traiter » (RH_ADMIN).
- Une entrée « Avertissement corrigé » s'ajoutera à l'onglet « Rejets » avec la correction des avertissements (RG-GTA-91, **Proposée**) : non maquettée ici.

### En-tête : onglet « Moi » fusionné avec nom + rôle

```
Ordinateur : │ jules.                       [ Isabelle LEFEVRE · RH_ADMIN ▾ ] │
              (un seul bouton : prénom NOM · rôle ; il ouvre un petit menu :
               « Ma fiche » · « Se déconnecter »)

Téléphone  : barre du bas  [ Accueil ] [ Agenda ] [ Équipe ] [ Admin ]
              l'avatar rond (initiales « IL ») de l'en-tête ouvre « Ma fiche » et « Se déconnecter »
              (pour le COLLABORATEUR et le MANAGER, l'entrée « Moi » de la barre du bas fait de même)
```

- Le **rôle est écrit en toutes lettres** à côté du nom (« RH_ADMIN », « MANAGER », « COLLABORATEUR ») : il reste le seul rappel de rôle permanent. L'indicateur de **vue active** (nouveau, voir `recherche-collaborateurs.md` R-18) s'y ajoute **sans doublon** : si la personne n'a qu'une vue, rien de plus ne s'affiche.
- Plus d'onglet ou d'entrée « Moi » séparée **sur ordinateur**. Sur téléphone, l'entrée « Moi » de la barre du bas (QJ-04) reste pour MANAGER et COLLABORATEUR (4 entrées maximum) ; pour le RH_ADMIN, « Admin » prend la 4e place et « Ma fiche » passe par l'avatar. À confirmer : question **QF-18** de `recherche-collaborateurs.md`.

---

## Sommaire

0. Écrans de ce lot (ci-dessus)
1. Principes de conception
2. Parcours par rôle
3. Écran d'import (dépôt, contrôle, confirmation, en cours)
4. Rapport d'import
5. Accès à l'écran « Incohérences à traiter » depuis le rapport
6. Écran « Incohérences à traiter » (liste, détail, décisions)
7. Historique des rejets
8. Historique des imports
9. Accueil du RH_ADMIN : bannières d'alerte
10. Connexion
11. Page « Accès refusé »
12. Badges et mentions liés à l'import (liste et fiche collaborateur)
13. Libellés et messages (catalogue complet)
14. Questions tranchées
15. Points d'attention pour le développeur

---

## 1. Principes de conception

| Principe | Application sur ces écrans | Statut |
|---|---|---|
| **Une gestionnaire RH comprend sans aide** | Le rapport commence par une **phrase de bilan** (« 98 collaborateurs sur 100 ont été importés »), puis les chiffres, puis le détail. Chaque anomalie dit **ce qui a été fait** et **quoi corriger**. | CDC §4.2, §11 |
| **Colonne affichée avec son libellé RH et son nom technique** | « Adresse e-mail (email) », « Date de fin de contrat (date_fin_contrat) ». Le libellé se lit ; le nom technique se retrouve tel quel dans la ligne 1 du fichier Excel. | **Validée (D-027, Q-UX-03)** |
| **Identifiant, jamais le nom**, dans le rapport et l'historique des rejets | Colonne « Identifiant » (1038, 1100). Exception : la liste et le détail « Incohérences à traiter » affichent le nom, utile pour reconnaître une nouvelle personne sans fiche (matrice 3.7). | **Validée (D-026)** ; matrice 3.7 |
| **Salaire et date de naissance discrets** | En clair **seulement** sur l'écran de fin d'import ; « valeur masquée » dans l'historique et dans la liste des incohérences ; masqués par défaut avec un bouton « Afficher » dans le détail d'une incohérence. | **Validée (D-026, QR-02)** ; bouton « Afficher » : **Validée (D-038, QR-14)** |
| **Information jamais portée par la seule couleur** | Chaque niveau a un **mot** et un **symbole** : `[X] Rejet`, `[?] Incohérence`, `[!] Avertissement`, `[i] Conversion`, `[OK]`. | CDC §11 |
| **Clavier et lecteurs d'écran** | Zone de dépôt = vrai bouton ; filtres = boutons ; ordre de tabulation = ordre de lecture ; changements d'état annoncés ; chaque champ a son libellé visible ; focus placé sur « Annuler » dans les fenêtres de décision. | CDC §11 |
| **Ordinateur et téléphone** | ≥ 1024 px : tableaux. < 1024 px : **cartes empilées**, menu derrière ☰, boutons pleine largeur, **aucun défilement horizontal**, aucune mention (« inactif », « valeur masquée ») supprimée pour gagner de la place. | **Validée (D-035)** ; rgpd §14 |
| **Rien d'irréversible sans confirmation** | Fenêtre de confirmation avant chaque import, chaque validation et chaque rejet d'incohérence. | **Validée (D-027, Q-UX-01)** ; rgpd §12.8 |
| **Pas de jargon informatique** | Jamais « erreur 403 », « encodage invalide », « null », « parsing ». On dit « Accès refusé », « le fichier n'est pas un CSV lisible », « (vide) ». | Consigne ux-ui |
| **Aucune donnée sensible dans l'adresse ou le titre de l'onglet** | Titres d'onglet génériques (« Incohérences à traiter — SIRH ») ; adresses avec un identifiant technique non prévisible. | rgpd §12.8, §14 |

Légende des maquettes : `[ Bouton ]`, `( ) bouton radio`, `[v ...]` liste déroulante, `[____]` champ de saisie, `▸` lien, `*` champ obligatoire, `[X]` rejet, `[?]` incohérence, `[!]` avertissement, `[i]` information ou conversion, `[OK]` succès.

---

## 2. Parcours par rôle

### 2.1 RH_ADMIN (ex. 1091, Isabelle LEFEVRE, actif)

| Étape | Ce qu'elle voit | Ce qu'elle fait | Règle |
|---|---|---|---|
| 1. Connexion | Écran de connexion (§10) | Saisit son e-mail professionnel et le mot de passe de démonstration (donné dans le README) | RG-GTA-29 |
| 2. Accueil | Menu **Administration** (Import des collaborateurs · **Suivi des imports**, avec compteur d'incohérences — D-052). **Bannières** : lignes en incohérence restantes ; dernier import avec rejets (§9) | Clique sur **Import des collaborateurs** (ou sur **Importer un fichier CSV** en haut de la liste des collaborateurs) | RG-GTA-01, D-027 Q-UX-06 |
| 3. Dépôt | Écran d'import (§3.1) : zone de dépôt, tableau « Format attendu » sous « Tu te demandes comment avoir des données fiables ? » (plus de bloc « Dernier import », D-052) | Glisse le fichier ou clique **Choisir un fichier** | RG-GTA-01 |
| 4. Contrôle immédiat | Nom et taille du fichier ; message tout de suite si ce n'est pas un .csv ou s'il dépasse 1 Mo (§3.2) | Remplace le fichier si besoin | RG-GTA-38 |
| 5. Lancement | **Lancer l'import** → fenêtre de confirmation (§3.3) | **Confirmer l'import** | **Validée (D-027, Q-UX-01)** |
| 6. En cours | Étapes lecture, contrôle, enregistrement (§3.4) | Attend quelques secondes | — |
| 7. Rapport | Bilan, conversions, compteurs dont **« en incohérence »**, anomalies filtrables (§4) | Filtre **Rejets**, lit les 2 lignes rejetées | RG-GTA-03 |
| 8. Incohérences (s'il y en a) | Lien **Traiter les incohérences** depuis le rapport, la bannière ou le menu (§5, §6) | Ouvre chaque ligne, corrige la colonne en cause puis **Corriger et valider**, ou **Rejeter** avec un motif | RG-GTA-31, 32 |
| 9. Correction des rejets (hors application) | — | Corrige son fichier dans Excel (ex. adresse e-mail de 1038 et 1100) | — |
| 10. Réimport | **Importer un fichier corrigé** en bas du rapport ; la confirmation rappelle que les collaborateurs existants sont **mis à jour** et que leurs soldes ne sont **pas** modifiés | Redépose et relance | RG-GTA-28, D-015 |
| 11. Historiques | Page **Suivi des imports**, onglets « Imports » (§8) et « Rejets » (§7) | Rouvre un rapport passé (salaires et dates de naissance masqués) | RG-GTA-30, 33 |
| 12. Vérification | **Collaborateurs** : liste filtrée sur « Actifs » (73) ; badge « Inactif » en filtrant « Inactifs » (25) ou « Tous » (98) (§12) | Contrôle quelques fiches | RG-GTA-26, CDC §5.5 |

**Cas d'une ligne qui la concerne** (ex. un réimport modifie le code service de 1091) : la ligne apparaît dans sa liste avec la mention « Concerne votre propre fiche », mais **aucun bouton d'action** ; c'est un autre RH_ADMIN actif (ex. 1093) qui la traite (§6.7). **Validée (D-036, QR-13 / R-05)**.

### 2.2 MANAGER (ex. 1002) et COLLABORATEUR (ex. 1004)

| Situation | Ce qu'ils voient | Règle |
|---|---|---|
| Menu | **Aucune** rubrique « Administration », « Import », « Incohérences à traiter », « Historique des imports » ni « Historique des rejets ». Pas de bouton « Importer un fichier CSV ». Pas même un lien grisé. | I-01, INC-01 |
| Bannière d'accueil | Aucune information sur les imports ni sur les incohérences, aucun compteur. | rgpd §11, §12.8 |
| Adresse d'un de ces écrans saisie à la main | Page **« Accès refusé »** (§11), identique quelle que soit l'adresse, sans dire si la ligne ou le rapport existe. | P-07, INC-02, CT-INC-01, 02 |
| Ligne les concernant en attente | Rien : leur fiche affiche les valeurs **actuellement en base** ; aucune notification. | INC-11, CT-INC-21 |
| Visiteur non connecté | Renvoyé vers la connexion ; après connexion, il arrive sur **son** accueil, pas sur l'écran demandé s'il n'y a pas droit. | P-01 |
| Personne inactive (ex. 1006, 1012) | Ne peut pas se connecter : « Votre compte est inactif. Contactez le service RH. » | **Validée (D-024)** |

### 2.3 Schéma du parcours RH_ADMIN

```
Connexion ──► Accueil (bannières) ──► Administration ▸ Import des collaborateurs
                    │                          │
                    │                          ▼
                    │                 [Écran d'import] ── fichier non .csv / > 1 Mo ──► message sous la zone
                    │                          │ [ Lancer l'import ]
                    │                          ▼
                    │                 Fenêtre de confirmation ── [ Annuler ] ──► retour
                    │                          │ [ Confirmer l'import ]
                    │                          ▼
                    │                 [Import en cours] ── import déjà en cours ──► message, rien n'est fait
                    │                          │
                    │        ┌─────────────────┼─────────────────────────┐
                    │        ▼                 ▼                         ▼
                    │   Import refusé     Import terminé            Import interrompu
                    │   (base inchangée)  → [Rapport d'import]      (aucune donnée enregistrée)
                    │                          │
                    │                          ├─► ▸ Voir les collaborateurs importés
                    │                          ├─► [ Importer un fichier corrigé ]
                    │                          ├─► ▸ Historique des imports
                    │                          └─► ▸ Traiter les incohérences (si > 0)
                    │                                   │
                    └──► ▸ Traiter les incohérences ────┤
                                                        ▼
                                          [Incohérences à traiter — liste]
                                                        │ [ Ouvrir ]
                                                        ▼
                                          [Détail d'une ligne]
                                   ┌────────────────────┼────────────────────┐
                                   ▼                    ▼                    ▼
                         Accepter / Refuser      [ Corriger et valider ]  [ Rejeter la ligne ]
                         la conversion (taux)          │                      │ motif obligatoire
                                                        ▼                      ▼
                                              Confirmation → fiche créée   Confirmation → ligne effacée,
                                              ou mise à jour + compte      entrée minimisée dans
                                                                           l'historique des rejets
```

---

## 3. Écran d'import

**Adresse** : `/administration/import`. Titre de l'onglet : « Import des collaborateurs — SIRH ». Réservé au RH_ADMIN actif (contrôle serveur).

### 3.1 Ordinateur — état initial

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ SIRH                                                Isabelle LEFEVRE · RH_ADMIN  [Se déconnecter] │
├───────────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Accueil               │ Administration › Import des collaborateurs                           │
│ Collaborateurs        │                                                                      │
│ Absences              │ Import des collaborateurs                                            │
│ Recrutement           │ Importez le fichier CSV des collaborateurs. Les collaborateurs déjà  │
│ Entretiens            │ présents sont mis à jour à partir de leur identifiant ; personne     │
│ ▾ Administration      │ n'est supprimé.                                                      │
│   • Import des        │                                                                      │
│     collaborateurs    │ ┌────────────────────────────────────────────────────────────────┐   │
│   • Suivi des         │ │                                                                │   │
│     imports (0)       │ │          Dépose ton fichier .csv ici                           │   │
│                       │ │                       ou                                       │   │
│                       │ │              [ Choisir un fichier ]                            │   │
│                       │ │                                                                │   │
│                       │ │   Fichier .csv · 1 Mo maximum · 5 000 lignes maximum           │   │
│                       │ └────────────────────────────────────────────────────────────────┘   │
│                       │                                                                      │
│                       │ Tu te demandes comment avoir des données fiables ?                   │
│                       │ Voici le format attendu du fichier (tableau ci-dessous).             │
└───────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

> **Mise à jour D-052 (18/11/2026)** : le bloc « Dernier import » est **supprimé** de cet écran (il faisait doublon avec la page « Suivi des imports », où le dernier import est la première ligne de l'onglet « Imports »). Le bloc « Format attendu » n'est plus un texte replié : c'est un **tableau lisible, toujours visible**, placé **sous le titre-question « Tu te demandes comment avoir des données fiables ? »** (voir ci-dessous). Le rappel du dernier import avec rejets reste porté par la **bannière d'accueil** (§9), qui ne change pas.

**Tableau « Format attendu »** (sous le titre-question ; il s'ouvre aussi en tête de page après un refus pour colonne absente, avec la ligne concernée en surbrillance **et** marquée « manquante » en toutes lettres) :

```
│ Tu te demandes comment avoir des données fiables ?                                           │
│                                                                                              │
│ ┌────────────────────────────┬────────────┬──────────────────────────────────────────────┐   │
│ │ Colonne du fichier         │ Obligatoire│ Ce qu'on attend                              │   │
│ ├────────────────────────────┼────────────┼──────────────────────────────────────────────┤   │
│ │ id_collaborateur           │ Oui        │ Nombre entier unique (ex. 1042)              │   │
│ │ nom, prenom                │ Oui        │ Texte, 255 caractères au plus                │   │
│ │ email                      │ Oui        │ prenom.nom@entreprise.fr, unique             │   │
│ │ date_naissance,            │ Oui        │ AAAA-MM-JJ (JJ/MM/AAAA accepté, converti)    │   │
│ │ date_embauche              │            │                                              │   │
│ │ type_contrat               │ Oui        │ CDI, CDD, Alternance, Stage, Freelance       │   │
│ │ code_service               │ Oui        │ RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR,  │   │
│ │                            │            │ ACHAT                                        │   │
│ │ intitule_poste             │ Oui        │ Texte                                        │   │
│ │ niveau_classification      │ Oui        │ Texte (ex. Cadre, TAM, Employé N2)           │   │
│ │ salaire_brut_mensuel       │ Oui        │ Nombre supérieur à 0, point décimal          │   │
│ │ taux_temps_travail         │ Oui        │ Entre 0 et 1 (0.8 = 80 %), sans symbole %    │   │
│ │ solde_cp, solde_rtt        │ Oui        │ Nombre (repris à la création seulement)      │   │
│ │ id_manager                 │ Oui        │ Identifiant d'un collaborateur, ou vide      │   │
│ │ profil_acces               │ Oui        │ RH_ADMIN, MANAGER, COLLABORATEUR             │   │
│ │ niveau_formation,          │ Non        │ Texte                                        │   │
│ │ competences_cles           │            │                                              │   │
│ │ date_fin_contrat           │ Non        │ AAAA-MM-JJ                                   │   │
│ └────────────────────────────┴────────────┴──────────────────────────────────────────────┘   │
│ Règles de forme : ligne 1 = noms des colonnes · séparateur virgule (le point-virgule         │
│ d'Excel est accepté et converti) · fichier UTF-8 ou Excel Windows (converti) · aucune        │
│ valeur ne commence par =, +, - ou @.                                                        │
│ Une valeur inconnue ne bloque pas l'import : la ligne est mise « en incohérence » et         │
│ attend la décision d'un RH_ADMIN.                                                            │
```

- Le tableau reprend **exactement** les 16 colonnes obligatoires et les 3 facultatives de l'ancien bloc (aucune règle nouvelle) ; seules les colonnes de même nature sont regroupées sur une ligne pour que le tableau tienne sans défilement. La colonne « Obligatoire » est un **mot** (« Oui » / « Non »), pas une couleur.
- Sur **téléphone** (< 1024 px) le tableau devient une **liste de cartes** (une carte par colonne ou groupe : nom du fichier en gras, « Obligatoire » ou « Facultative », « Ce qu'on attend »), sans défilement horizontal.
- Mention « sans symbole % » sur le taux : proposition **Q-TU-03 (a)**, encore à valider.

Contenu de référence de l'ancien bloc (conservé pour la traçabilité des règles ; **n'est plus affiché sous cette forme**) :

```
│ • Ligne 1 = noms des colonnes. 16 colonnes obligatoires :                        │
│   id_collaborateur, nom, prenom, email, date_naissance, date_embauche,           │
│   type_contrat, code_service, intitule_poste, niveau_classification,            │
│   salaire_brut_mensuel, taux_temps_travail, solde_cp, solde_rtt, id_manager,     │
│   profil_acces                                                                   │
│   3 colonnes facultatives : niveau_formation, competences_cles, date_fin_contrat │
│ • Séparateur : virgule (le point-virgule d'Excel est accepté et converti).        │
│ • Dates : AAAA-MM-JJ (le format JJ/MM/AAAA est accepté et converti).             │
│ • Accents : fichier UTF-8 ou fichier Excel Windows (converti automatiquement).   │
│ • Valeurs autorisées :                                                           │
│   type_contrat : CDI, CDD, Alternance, Stage, Freelance                          │
│   profil_acces : RH_ADMIN, MANAGER, COLLABORATEUR                                │
│   code_service : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT               │
│   Une valeur inconnue ne bloque pas l'import : la ligne est mise « en            │
│   incohérence » et attend la décision d'un RH_ADMIN.                             │
│ • Taux de temps de travail : entre 0 et 1 (0.8 = 80 %).                          │
│ • Aucune valeur ne doit commencer par =, +, - ou @ ; 255 caractères au plus.     │
│ • Soldes CP et RTT : repris uniquement à la création du collaborateur ;          │
│   un réimport ne les modifie pas.                                                │
```

Statut : contenu **Validée** (D-002, D-005, D-015, D-016, D-026).

### 3.2 Fichier choisi — contrôle immédiat

**Cas normal** :

```
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ [OK] Fichier prêt : collaborateurs_original_cp1252.csv         │ │
│ │      Taille : 20 Ko environ                                    │ │
│ │      [ Changer de fichier ]                                    │ │
│ └────────────────────────────────────────────────────────────────┘ │
│                                    [ Annuler ]  [ Lancer l'import ]│
```

**Cas refusé avant envoi** (exemple : classeur Excel) — message sous la zone, avec `[X]` ; « Lancer l'import » reste inactif avec l'aide « Choisissez d'abord un fichier .csv. » :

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

Les contrôles du navigateur (extension, taille) sont **refaits sur le serveur**, avec le même message.

### 3.3 Fenêtre de confirmation — **Validée (D-027, Q-UX-01)**

```
┌───────────────────────────────────────────────────────────────┐
│ Confirmer l'import                                        [×] │
├───────────────────────────────────────────────────────────────┤
│ Vous allez importer « collaborateurs_original_cp1252.csv ».   │
│                                                               │
│ • Les nouveaux identifiants seront créés, avec un compte de   │
│   connexion.                                                  │
│ • Les identifiants déjà présents seront mis à jour.           │
│   Leurs soldes CP et RTT ne seront pas modifiés.              │
│ • Aucun collaborateur ne sera supprimé.                       │
│ • Les lignes en erreur seront rejetées ; les lignes avec une  │
│   valeur inconnue attendront votre décision (incohérences).   │
│   Tout le reste sera importé. Le rapport vous dira tout.      │
│                                                               │
│                      [ Annuler ]   [ Confirmer l'import ]     │
└───────────────────────────────────────────────────────────────┘
```

- Focus sur « Annuler » ; Échap ferme la fenêtre. Fermer = rien n'est importé (RG-GTA-01).
- Le mot de passe de démonstration n'apparaît **pas** dans ce texte (D-026, QR-03).

### 3.4 Import en cours

```
│ Import en cours — collaborateurs_original_cp1252.csv                   │
│                                                                        │
│  [OK] 1. Lecture du fichier                                            │
│  [..] 2. Contrôle des lignes                                           │
│  [  ] 3. Enregistrement                                                │
│                                                                        │
│  Cela prend en général quelques secondes. Ne relancez pas l'import.    │
│                                         [ Import en cours… ] (inactif) │
```

- Pas de pourcentage ; changement d'étape annoncé aux lecteurs d'écran.
- Bouton désactivé dès le premier clic ; le serveur refuse de toute façon un second import (M-IMP-09).

### 3.5 Import refusé en entier (exemple : zéro RH_ADMIN actif)

```
│ ┌────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [X] Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif et   │ │
│ │     l'application ne pourrait plus être administrée.                           │ │
│ │     Aucun collaborateur n'a été importé ni modifié.                            │ │
│ │     À corriger : vérifiez les colonnes profil_acces et date_fin_contrat, puis  │ │
│ │     relancez l'import.                                                         │ │
│ │     [ Importer un fichier corrigé ]                                            │ │
│ └────────────────────────────────────────────────────────────────────────────────┘ │
```

Même présentation pour tous les refus de fichier (§13.1). **Validée (D-026, QR-07)**.

### 3.6 Téléphone — écran d'import, confirmation, en cours

```
┌────────────────────────────────┐   ┌────────────────────────────────┐   ┌────────────────────────────────┐
│ ☰  SIRH            I. LEFEVRE  │   │ Confirmer l'import         [×] │   │ ☰  SIRH            I. LEFEVRE  │
├────────────────────────────────┤   ├────────────────────────────────┤   ├────────────────────────────────┤
│ Import des collaborateurs      │   │ Vous allez importer            │   │ Import en cours                │
│                                │   │ « collaborateurs_original_     │   │ collaborateurs_original_       │
│ ┌────────────────────────────┐ │   │ cp1252.csv ».                  │   │ cp1252.csv                     │
│ │  [ Choisir un fichier ]    │ │   │                                │   │                                │
│ │  Fichier .csv              │ │   │ • Nouveaux identifiants :      │   │ [OK] 1. Lecture du fichier     │
│ │  1 Mo maximum              │ │   │   créés, avec un compte.       │   │ [..] 2. Contrôle des lignes    │
│ │  5 000 lignes maximum      │ │   │ • Identifiants présents :      │   │ [  ] 3. Enregistrement         │
│ └────────────────────────────┘ │   │   mis à jour, soldes CP et     │   │                                │
│                                │   │   RTT inchangés.               │   │ Cela prend en général quelques │
│ Tu te demandes comment avoir   │   │ • Personne n'est supprimé.     │   │ secondes. Ne relancez pas      │
│ des données fiables ?          │   │ • Lignes en erreur rejetées ;  │   │ l'import.                      │
│ ▸ Format attendu (cartes)      │   │   valeurs inconnues : votre    │   │                                │
│                                │   │   décision (incohérences).     │   │                                │
│ (D-052 : plus de bloc          │   │                                │   │                                │
│ « Dernier import »)            │   │ ┌────────────────────────────┐ │   │                                │
│                                │   │ │   [ Confirmer l'import ]   │ │   │ ┌────────────────────────────┐ │
│                                │   │ └────────────────────────────┘ │   │ │ [ Import en cours… ]       │ │
│ ┌────────────────────────────┐ │   │ ┌────────────────────────────┐ │   │ │ (inactif)                  │ │
│ │    [ Lancer l'import ]     │ │   │ │        [ Annuler ]         │ │   │ └────────────────────────────┘ │
│ └────────────────────────────┘ │   │ └────────────────────────────┘ │   │                                │
└────────────────────────────────┘   └────────────────────────────────┘   └────────────────────────────────┘
```

- Sur écran tactile, pas de glisser-déposer : la zone devient le bouton « Choisir un fichier » (sélecteur de fichiers du téléphone).
- Menu replié derrière ☰ ; « Administration » n'y figure que pour un RH_ADMIN ; « Se déconnecter » toujours présent dans ce menu (rgpd §14).
- Fenêtres de confirmation en plein écran ; boutons pleine largeur, empilés, au moins 44 px de haut.
- Les messages de refus (§3.2, §3.5) s'affichent en carte pleine largeur, texte identique.

---

## 4. Rapport d'import

**Adresse** : `/administration/import/rapports/<identifiant technique>`. S'affiche à la fin de l'import et se rouvre depuis l'historique. Valeurs : **fichier remis importé dans une base vide le 30/11/2026 à 10:15 par 1091** (règles, section 3.1).

### 4.1 Ordinateur — bilan, conversions, chiffres clés

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Administration › Import des collaborateurs › Rapport d'import                                │
│                                                                                              │
│ Rapport d'import                                                                             │
│ collaborateurs_original_cp1252.csv · 30/11/2026 à 10:15 · par Isabelle LEFEVRE (1091)        │
│ Statut : [OK] Terminé                                                                        │
│                                                                                              │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [OK] 98 collaborateurs sur 100 ont été importés (73 actifs, 25 inactifs).                │ │
│ │ [X]  2 lignes ont été rejetées : corrigez-les dans votre fichier, puis réimportez-le.    │ │
│ │      Les collaborateurs déjà importés ne seront pas dupliqués.                           │ │
│ │ [?]  Aucune ligne en incohérence : aucune décision à prendre.                            │ │
│ │ [!]  61 avertissements sur 48 lignes : ces collaborateurs sont importés ; vérifiez-les.  │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ 1. CONVERSIONS APPLIQUÉES AUTOMATIQUEMENT                                                    │
│ Votre fichier n'était pas exactement au format attendu ; il a été converti sans perte.       │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [i] Accents : fichier Excel Windows (Windows-1252) converti en UTF-8.                    │ │
│ │ [i] Séparateur : point-virgule converti en virgule.                                      │ │
│ │ [i] Dates : 226 dates converties du format JJ/MM/AAAA au format AAAA-MM-JJ               │ │
│ │     (100 dates de naissance, 100 dates d'embauche, 26 dates de fin de contrat).          │ │
│ │ [i] Intitulés de poste : 22 intitulés corrigés (liste fermée de 14 correspondances).     │ │
│ │     Ex. « Directeurtrice général » → « Directeur ou directrice général(e) ».             │ │
│ │     ▸ Voir le détail des 22 corrections                                                  │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ 2. CHIFFRES CLÉS                                                                             │
│ ┌────────────────┐ ┌──────────────────┐ ┌────────────────┐ ┌──────────────────┐ ┌───────────────────┐
│ │ Lignes lues    │ │ [OK] Importées   │ │ [X] Rejetées   │ │ [?] En           │ │ [!] Avertissements│
│ │                │ │                  │ │                │ │     incohérence  │ │                   │
│ │     100        │ │       98         │ │      2         │ │       0          │ │       61          │
│ │                │ │ 73 actifs        │ │ non importées, │ │ Aucune ligne à   │ │ sur 48 lignes     │
│ │ hors en-tête   │ │ 25 inactifs      │ │ aucun compte   │ │ traiter          │ │ (importées)       │
│ │ et lignes      │ │ ──────────────── │ │ créé           │ │                  │ │                   │
│ │ vides          │ │ 98 créés         │ │ ▸ Voir les     │ │ ▸ Incohérences   │ │ ▸ Voir les        │
│ │                │ │ 0 mis à jour     │ │   rejets       │ │   à traiter      │ │   avertissements  │
│ │                │ │ 0 sans changement│ │                │ │                  │ │                   │
│ └────────────────┘ └──────────────────┘ └────────────────┘ └──────────────────┘ └───────────────────┘
│                                                                                              │
│ ▸ Voir les collaborateurs importés      [ Importer un fichier corrigé ]                       │
```

- **Réimport du fichier remis sur la base pré-chargée** (démo, règles §3.2) : seule la carte « Importées » change → « 98 — 0 créé · 0 mis à jour · 98 sans changement ». Les **61 avertissements** sont répétés à l'identique. **Validée (D-027, Q-UX-09)**.
- Bloc 1 vide (fichier déjà conforme, ex. `collaborateurs.csv`) : les trois premières lignes disparaissent ; seule reste la ligne « Intitulés de poste : 22 intitulés corrigés ». Si aucune conversion du tout : « Aucune conversion : votre fichier était déjà au format attendu. »
- Carte « En incohérence » : le lien « ▸ Incohérences à traiter » est **toujours** présent (même à 0, il mène à la liste vide et à l'historique des rejets).

**Détail des 22 corrections d'intitulés** (repliable sous le bloc 1) — **Validée (D-034)** :

| Intitulé dans le fichier | Intitulé enregistré | Lignes | Identifiants |
|---|---|---|---|
| Directeurtrice commercial | Directeur ou directrice commercial(e) | 3 | 1046, 1057, 1060 |
| Directeurtrice commerciale | Directeur ou directrice commercial(e) | 1 | 1043 |
| Directeurtrice général | Directeur ou directrice général(e) | 1 | 1094 |
| Directeurtrice achats | Directeur ou directrice achats | 1 | 1098 |
| Directeurtrice juridique | Directeur ou directrice juridique | 1 | 1089 |
| Directeurtrice marketing | Directeur ou directrice marketing | 1 | 1076 |
| Contrôleuruse de gestion | Contrôleur ou contrôleuse de gestion | 3 | 1031, 1033, 1036 |
| Contrôleureuse de gestion | Contrôleur ou contrôleuse de gestion | 1 | 1034 |
| Développeuruse Full-Stack | Développeur ou développeuse Full-Stack | 1 | 1020 |
| Développeureuse Full-Stack | Développeur ou développeuse Full-Stack | 1 | 1027 |
| Préparateurtrice de commandes | Préparateur ou préparatrice de commandes | 3 | 1063, 1067, 1074 |
| Administrateurtrice systèmes | Administrateur ou administratrice systèmes | 2 | 1013, 1030 |
| Coordinateurtrice transport | Coordinateur ou coordinatrice transport | 2 | 1064, 1069 |
| Acheteuruse | Acheteur ou acheteuse | 1 | 1097 |
| **Total** | **11 intitulés distincts** | **22** | (1038, rejetée, n'est pas comptée) |

Phrase sous le tableau : « Seuls ces 14 intitulés sont corrigés ; tout autre intitulé est importé tel quel. »

### 4.2 Ordinateur — détail des anomalies

```
│ 3. DÉTAIL DES ANOMALIES                                                                      │
│                                                                                              │
│ Afficher : [ Tout (63) ] [ [X] Rejets (2) ] [ [?] Incohérences (0) ] [ [!] Avertissements (61) ] │
│ Raison : [v Toutes les raisons                    ]   Rechercher une ligne ou un identifiant : [____] │
│           Toutes les raisons (63)                                                            │
│           Adresse e-mail déjà utilisée (2)                                                   │
│           Contrat échu, importé comme inactif (25)                                           │
│           Manager inactif (15)                                                               │
│           Aucun manager renseigné (7)                                                        │
│           Freelance : soldes du fichier ignorés (7)                                          │
│           Stagiaire : soldes du fichier ignorés (7)                                          │
│                                                                                              │
│ ┌─────┬──────┬──────────────────┬──────────────────┬───────────────────────────┬─────────────┬───────────────────────────┐
│ │Ligne│Identi│ Colonne          │ Valeur dans le   │ Raison                    │ Niveau      │ Ce qui a été fait         │
│ │     │-fiant│                  │ fichier          │                           │             │                           │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 39  │ 1038 │ Adresse e-mail   │ m.muller@        │ Adresse déjà utilisée     │ [X] Rejet   │ Ligne non importée,       │
│ │     │      │ (email)          │ entreprise.fr    │ ligne 26 (▸ 1025).        │             │ aucun compte créé.        │
│ │     │      │                  │                  │ À corriger : donnez une   │             │                           │
│ │     │      │                  │                  │ adresse différente à l'un │             │                           │
│ │     │      │                  │                  │ des deux.                 │             │                           │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 101 │ 1100 │ Adresse e-mail   │ e.garcia@        │ Adresse déjà utilisée     │ [X] Rejet   │ Ligne non importée,       │
│ │     │      │ (email)          │ entreprise.fr    │ ligne 83 (▸ 1082).        │             │ aucun compte créé.        │
│ │     │      │                  │                  │ À corriger : idem.        │             │                           │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 2   │▸1001 │ Manager          │ 1006             │ Manager 1006 inactif      │ [!] Avertis-│ Importé ; rattachement à  │
│ │     │      │ (id_manager)     │                  │ (contrat échu le          │     sement  │ 1006 conservé. Équipe     │
│ │     │      │                  │                  │ 28/10/2024).              │             │ suivie par le premier     │
│ │     │      │                  │                  │                           │             │ manager actif au-dessus : │
│ │     │      │                  │                  │                           │             │ 1094.                     │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 4   │▸1003 │ Manager          │ 1006             │ Manager 1006 inactif      │ [!] Avertis.│ Idem : équipe suivie par  │
│ │     │      │ (id_manager)     │                  │ (contrat échu le          │             │ 1094.                     │
│ │     │      │                  │                  │ 28/10/2024).              │             │                           │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 6   │▸1005 │ Manager          │ 1007             │ Manager 1007 inactif      │ [!] Avertis.│ Idem : équipe suivie par  │
│ │     │      │ (id_manager)     │                  │ (contrat échu le          │             │ 1094.                     │
│ │     │      │                  │                  │ 28/05/2025).              │             │                           │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 7   │▸1006 │ Date de fin de   │ 28/10/2024       │ Contrat échu le           │ [!] Avertis.│ Importé comme inactif     │
│ │     │      │ contrat (date_   │                  │ 28/10/2024.               │             │ (historique). Ne peut pas │
│ │     │      │ fin_contrat)     │                  │                           │             │ se connecter.             │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 8   │▸1007 │ Date de fin de   │ 28/05/2025       │ Contrat échu le           │ [!] Avertis.│ Importé comme inactif     │
│ │     │      │ contrat          │                  │ 28/05/2025.               │             │ (historique).             │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 9   │▸1008 │ Date de fin de   │ 28/03/2024       │ Contrat échu le           │ [!] Avertis.│ Importé comme inactif     │
│ │     │      │ contrat          │                  │ 28/03/2024.               │             │ (historique).             │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 12  │▸1011 │ Date de fin de   │ 28/06/2024       │ Contrat échu le           │ [!] Avertis.│ Importé comme inactif     │
│ │     │      │ contrat          │                  │ 28/06/2024.               │             │ (historique).             │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 12  │▸1011 │ Soldes CP et RTT │ CP 5.4 j ;       │ Stagiaire : soldes du     │ [!] Avertis.│ Importé ; soldes affichés │
│ │     │      │ (solde_cp,       │ RTT 0.0 j        │ fichier ignorés (pas de   │             │ « Non applicable          │
│ │     │      │ solde_rtt)       │                  │ CP ni de RTT).            │             │ (stagiaire) ».            │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 13  │▸1012 │ Date de fin de   │ 28/06/2025       │ Contrat échu le           │ [!] Avertis.│ Importé comme inactif     │
│ │     │      │ contrat          │                  │ 28/06/2025.               │             │ (historique).             │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 13  │▸1012 │ Manager          │ (vide)           │ Aucun manager renseigné.  │ [!] Avertis.│ Importé sans manager.     │
│ │     │      │ (id_manager)     │                  │                           │             │ Absences et entretiens    │
│ │     │      │                  │                  │                           │             │ traités par le RH_ADMIN   │
│ │     │      │                  │                  │                           │             │ désigné pour le service   │
│ │     │      │                  │                  │                           │             │ RH.                       │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 13  │▸1012 │ Soldes CP et RTT │ CP 0.6 j ;       │ Stagiaire : soldes du     │ [!] Avertis.│ Importé ; « Non applicable│
│ │     │      │                  │ RTT 0.0 j        │ fichier ignorés.          │             │ (stagiaire) ».            │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 15  │▸1014 │ Manager          │ (vide)           │ Aucun manager renseigné.  │ [!] Avertis.│ Importé sans manager.     │
│ │     │      │ (id_manager)     │                  │                           │             │ RH_ADMIN désigné pour le  │
│ │     │      │                  │                  │                           │             │ service IT.               │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 16  │▸1015 │ Manager          │ (vide)           │ Aucun manager renseigné.  │ [!] Avertis.│ Idem (service IT).        │
│ ├─────┼──────┼──────────────────┼──────────────────┼───────────────────────────┼─────────────┼───────────────────────────┤
│ │ 16  │▸1015 │ Soldes CP et RTT │ CP 0.0 j ;       │ Freelance : soldes du     │ [!] Avertis.│ Importé ; soldes affichés │
│ │     │      │ (solde_cp,       │ RTT 0.5 j        │ fichier ignorés (pas de   │             │ « Non applicable          │
│ │     │      │ solde_rtt)       │                  │ CP ni de RTT).            │             │ (freelance) ».            │
│ └─────┴──────┴──────────────────┴──────────────────┴───────────────────────────┴─────────────┴───────────────────────────┘
│ (extrait) Affichage des anomalies 1 à 25 sur 63     [ ‹ Précédent ]  Page 1 sur 3  [ Suivant › ] │
```

Règles d'affichage du bloc 3 :
- **25 anomalies par page** — **Validée (D-027, Q-UX-07)**. Filtre « Raison » — **Validée (D-027, Q-UX-05)**. Pas de bouton « Télécharger le rapport » — **Validée (D-027, Q-UX-04)**.
- **Tri par défaut** : rejets, puis incohérences, puis avertissements, chacun par numéro de ligne croissant. Tri possible sur « Ligne » et « Identifiant ».
- **Une ligne du tableau par anomalie** : 63 anomalies = 2 rejets + 61 avertissements. 11 lignes du fichier ont plusieurs avertissements (1011, 1012, 1015, 1026, 1034, 1035, 1061, 1066, 1081, 1086, 1087) ; 1012 et 1066 en ont trois. D'où **61 avertissements sur 48 lignes**.
- **Identifiant cliquable** (vers la fiche) pour les lignes **importées** seulement ; jamais pour une ligne rejetée (1038, 1100). Les identifiants cités dans la raison (1025, 1082) sont des liens.
- **Le service** cité pour « Aucun manager » est le code service de la ligne. La personne précise (RH_ADMIN désigné) sera affichée quand la table « code service → RH_ADMIN désigné » sera fournie avec la spécification des absences (D-029).
- **Valeur vide** : « (vide) » en italique ; **valeur longue** : 50 premiers caractères puis « … » ; **identifiant illisible** : « identifiant illisible ».
- **Pas de nom ni de prénom** (D-026).
- Filtres de niveau et de raison **combinables** ; un clic sur un lien des chiffres clés applique le filtre et fait défiler jusqu'au tableau.
- Liste vide après filtre : « Aucune anomalie ne correspond à ce filtre. ▸ Afficher toutes les anomalies ». Aucune anomalie du tout : « [OK] Aucune anomalie : toutes les lignes ont été importées sans avertissement. » (et pas de bannière).

### 4.3 Rapport d'un import avec des lignes en incohérence *(exemple, copie de test du §6.1)*

Bilan et carte « En incohérence » :

```
│ │ [OK] 94 collaborateurs sur 102 ont été importés.                                         │ │
│ │ [X]  2 lignes ont été rejetées : corrigez-les dans votre fichier, puis réimportez-le.    │ │
│ │ [?]  6 lignes sont en incohérence : elles attendent la décision d'un RH_ADMIN.           │ │
│ │      Tant qu'elles ne sont pas traitées, ces personnes n'ont pas de compte et les        │ │
│ │      fiches concernées ne sont pas modifiées.  ▸ Traiter les incohérences                │ │
│ │ [!]  59 avertissements sur 46 lignes : ces collaborateurs sont importés ; vérifiez-les.  │ │

│ ┌──────────────────┐
│ │ [?] En           │
│ │     incohérence  │
│ │       6          │
│ │ en attente de    │
│ │ décision RH      │
│ │ ▸ Traiter les    │
│ │   incohérences   │
│ └──────────────────┘
```

Ligne correspondante dans le tableau des anomalies (une ligne par anomalie, niveau « Incohérence ») :

```
│ │ 6   │ 1005 │ Taux de temps de │ 80               │ Taux hors limites : attendu│ [?] Incohé- │ En attente de décision RH │
│ │     │      │ travail (taux_   │                  │ entre 0 et 1. Proposition :│     rence   │ (fiche non modifiée).     │
│ │     │      │ temps_travail)   │                  │ 80 → 0,8.                 │             │ ▸ Traiter                 │
```

- Les avertissements d'une ligne en incohérence **ne sont pas comptés** ici ; ils s'affichent avec la ligne dans l'écran « Incohérences à traiter » (RG-GTA-03, point 9). D'où 59 avertissements au lieu de 61 dans cet exemple (1005 « manager inactif » et 1091 « aucun manager » sont en attente).
- Dans ce tableau, une valeur fautive de salaire ou de date de naissance est en clair (écran de fin d'import seulement, D-026).

### 4.4 Rapport rouvert depuis l'historique (valeurs sensibles masquées) — **Validée (D-026, QR-02)**

Identique, avec :
- un bandeau : « [i] Rapport consulté depuis l'historique. Les salaires et dates de naissance fautifs sont masqués : consultez votre fichier source si besoin. » ;
- « valeur masquée (salaire) » ou « valeur masquée (date de naissance) » dans la colonne « Valeur dans le fichier ».

Sur le fichier remis, aucune anomalie ne porte sur ces colonnes : rien n'est masqué. Exemple sur une copie de test *(exemple)* :

```
│ │ 5   │ 1004 │ Salaire brut mensuel     │ valeur masquée (salaire) │ Nombre attendu (ex. 3200.00). │ [X] Rejet │ Ligne non importée. │
```

### 4.5 Rapport d'un import refusé (exemple : colonne `email` absente)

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

### 4.6 Téléphone — rapport d'import

```
┌────────────────────────────────┐
│ ‹ Import   Rapport d'import    │
├────────────────────────────────┤
│ collaborateurs_original_       │
│ cp1252.csv                     │
│ 30/11/2026 10:15               │
│ par Isabelle LEFEVRE (1091)    │
│ [OK] Terminé                   │
│                                │
│ [OK] 98 sur 100 importés       │
│      (73 actifs, 25 inactifs)  │
│ [X]  2 lignes rejetées :       │
│      à corriger puis           │
│      réimporter                │
│ [?]  0 en incohérence          │
│ [!]  61 avertissements         │
│      sur 48 lignes             │
│                                │
│ ▸ 1. Conversions (4)           │  ← sections repliables
│ ▾ 2. Chiffres clés             │
│ ┌──────────────┬─────────────┐ │
│ │ Lues     100 │ Importés 98 │ │
│ │              │ 73 actifs   │ │
│ │              │ 25 inactifs │ │
│ ├──────────────┼─────────────┤ │
│ │ [X] Rejetés  │ [?] En inco-│ │
│ │           2  │ hérence   0 │ │
│ ├──────────────┴─────────────┤ │
│ │ [!] Avertissements 61      │ │
│ │     sur 48 lignes          │ │
│ └────────────────────────────┘ │
│ ▸ Incohérences à traiter       │
│                                │
│ ▾ 3. Anomalies                 │
│ Afficher [v Tout (63)        ] │
│ Raison   [v Toutes           ] │
│                                │
│ ┌────────────────────────────┐ │
│ │ [X] REJET                  │ │
│ │ Ligne 39 · Identifiant     │ │
│ │ 1038                       │ │
│ │ Colonne : Adresse e-mail   │ │
│ │ (email)                    │ │
│ │ Valeur :                   │ │
│ │ m.muller@entreprise.fr     │ │
│ │ Raison : adresse déjà      │ │
│ │ utilisée ligne 26          │ │
│ │ (▸ 1025). À corriger :     │ │
│ │ donnez une adresse         │ │
│ │ différente à l'un des deux.│ │
│ │ Fait : ligne non importée, │ │
│ │ aucun compte créé.         │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ [!] AVERTISSEMENT          │ │
│ │ Ligne 2 · Identifiant      │ │
│ │ ▸ 1001                     │ │
│ │ Colonne : Manager          │ │
│ │ (id_manager)               │ │
│ │ Valeur : 1006              │ │
│ │ Raison : manager 1006      │ │
│ │ inactif (contrat échu le   │ │
│ │ 28/10/2024).               │ │
│ │ Fait : importé ; équipe    │ │
│ │ suivie par 1094.           │ │
│ └────────────────────────────┘ │
│ [ Afficher 25 de plus ]        │
│                                │
│ ┌────────────────────────────┐ │
│ │ [ Importer un fichier      │ │
│ │   corrigé ]                │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

- Les filtres de niveau deviennent une **liste déroulante** (quatre boutons ne tiennent pas sur 360 px).
- La pagination devient « Afficher 25 de plus » (même pas que sur ordinateur, D-027 Q-UX-07).
- Le niveau est écrit **en toutes lettres** en tête de carte (« REJET », « INCOHÉRENCE », « AVERTISSEMENT »).
- Le détail des 22 corrections d'intitulés s'affiche en cartes « Directeurtrice général → Directeur ou directrice général(e) · 1 ligne : 1094 ».

---

## 5. Accès à l'écran « Incohérences à traiter »

Quatre portes d'entrée, **toutes réservées au RH_ADMIN actif** (contrôle serveur, INC-01) :

| Porte | Libellé | Quand |
|---|---|---|
| Menu | « Administration › Incohérences à traiter (6) » — le compteur entre parenthèses est le nombre de lignes **en attente** | Toujours (compteur « (0) » si aucune) |
| Bannière d'accueil | « ▸ Traiter les incohérences » (§9) | Tant qu'au moins une ligne est en attente |
| Rapport d'import | Carte « En incohérence » et phrase de bilan (§4.3) | Après un import |
| Carte d'une anomalie « Incohérence » dans le rapport | « ▸ Traiter » | Après un import, ouvre directement le détail de la ligne |

Le compteur est **calculé et envoyé par le serveur uniquement à un RH_ADMIN** ; il n'existe pas dans la page d'un MANAGER ou d'un COLLABORATEUR (INC-01, CT-INC-01).

---

## 6. Écran « Incohérences à traiter » (RH_ADMIN uniquement)

**Adresses** : liste `/administration/incoherences` ; détail `/administration/incoherences/<identifiant technique non prévisible>` ; historique des rejets `/administration/incoherences/historique`. Titre de l'onglet : « Incohérences à traiter — SIRH », **sans** nom, identifiant ni montant (rgpd §12.8).

**Statut** : principe, périmètre et décisions possibles **Validée (D-016, D-022, D-025, D-028)**. Points de détail **Validée (D-036, D-038, D-040)** : traitement par tout RH_ADMIN actif (D-036 point 8, rgpd §10.2), ligne qui concerne le RH_ADMIN connecté (D-036 point 1, QR-13 / R-05), bouton « Afficher » (D-038, QR-14), motif obligatoire (D-036 point 6, QR-17 / R-08), seules les colonnes en cause modifiables et jamais de valeur inconnue gardée (D-036 points 2 et 5, R-07), avertissement sur les subordonnés (D-036 point 7, R-03).

### 6.1 Données d'exemple *(exemple fictif — le fichier remis ne produit aucune incohérence)*

Copie de test fictive `copie_test_incoherences.csv`, importée par **1091** le **mercredi 02/12/2026 à 14:30** sur la base déjà chargée (fichier conforme). Elle reprend le **jeu de test de la matrice des droits** (partie 3.9) et y ajoute **une ligne 1102**, pour montrer le masquage d'un salaire en cause :

| Ligne | Identifiant | Nouvelle personne ? | Colonne en cause | Valeur du fichier | Origine |
|---|---|---|---|---|---|
| 3 | 1002 FRANCOIS Adrien | Non (en base) | Manager (id_manager) | 9999 | Matrice 3.9 |
| 5 | 1004 FONTAINE Christophe | Non (en base) | Code service (code_service) ; le salaire change aussi dans le fichier | MARKETING | Matrice 3.9 |
| 6 | 1005 BARON Thierry | Non (en base) | Taux de temps de travail (taux_temps_travail) | 80 | Matrice 3.9 |
| 92 | 1091 LEFEVRE Isabelle | Non (en base) — **concerne la personne connectée** | Code service (code_service) ; le salaire change aussi | PRESIDENCE | Matrice 3.9 |
| 102 | 1101 GIRAUD Inès *(personne fictive)* | Oui | Type de contrat (type_contrat) | Interim | Matrice 3.9 (nom inventé ici) |
| 103 | 1102 MARCHAND Hugo *(personne fictive)* | Oui | Salaire brut mensuel (salaire_brut_mensuel) | 0 | **Ajoutée par ux-ui pour l'exemple** (absente de la matrice) |

Rapport de cet import *(exemple, à recalculer par testeur-qa)* : 102 lignes lues, 94 importées (0 créée, 0 mise à jour, 94 sans changement), 2 rejetées (1038, 1100), **6 en incohérence**, 59 avertissements sur 46 lignes.

### 6.2 Ordinateur — liste (vue par 1091)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ SIRH                                                Isabelle LEFEVRE · RH_ADMIN  [Se déconnecter] │
├───────────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Accueil               │ Administration › Incohérences à traiter                              │
│ Collaborateurs        │                                                                      │
│ Absences              │ Incohérences à traiter                                               │
│ Recrutement           │ Ces lignes d'import contiennent une valeur inconnue ou impossible.   │
│ Entretiens            │ Elles ne sont ni importées ni rejetées : un RH_ADMIN doit corriger   │
│ ▾ Administration      │ puis valider, ou rejeter. Tant qu'elles attendent, la personne n'a   │
│   • Import des        │ pas de compte (nouvelle personne) ou sa fiche reste inchangée.       │
│     collaborateurs    │                                                                      │
│   • Incohérences à    │ [ À traiter (6) ]  [ Historique des rejets ]          ← onglets      │
│     traiter (6)       │                                                                      │
│   • Historique des    │ Colonne en cause : [v Toutes (6)      ]   Import : [v Tous        ]  │
│     imports           │                                                                      │
│   • Historique des    │ 6 lignes en attente, dont 1 qui concerne votre propre fiche.         │
│     rejets            │                                                                      │
└───────────────────────┴──────────────────────────────────────────────────────────────────────┘

┌────────────┬─────┬────────┬──────────────────┬───────────────────┬────────────────────────────┬──────────────┬─────────────┬───────────┐
│ Import     │Ligne│Identi- │ Nom et prénom    │ Colonne en cause  │ Raison                     │ Valeur du    │ Proposition │           │
│            │     │fiant   │                  │                   │                            │ fichier      │             │           │
├────────────┼─────┼────────┼──────────────────┼───────────────────┼────────────────────────────┼──────────────┼─────────────┼───────────┤
│ 02/12/2026 │ 3   │ 1002   │ FRANCOIS Adrien  │ Manager           │ Manager 9999 introuvable.  │ 9999         │ —           │[ Ouvrir ] │
│ 14:30      │     │ (en    │                  │ (id_manager)      │                            │              │             │           │
│            │     │ base)  │                  │                   │                            │              │             │           │
├────────────┼─────┼────────┼──────────────────┼───────────────────┼────────────────────────────┼──────────────┼─────────────┼───────────┤
│ 02/12/2026 │ 5   │ 1004   │ FONTAINE         │ Code service      │ Code service non autorisé. │ MARKETING    │ —           │[ Ouvrir ] │
│ 14:30      │     │ (en    │ Christophe       │ (code_service)    │                            │              │             │           │
│            │     │ base)  │                  │                   │                            │              │             │           │
├────────────┼─────┼────────┼──────────────────┼───────────────────┼────────────────────────────┼──────────────┼─────────────┼───────────┤
│ 02/12/2026 │ 6   │ 1005   │ BARON Thierry    │ Taux de temps de  │ Taux hors limites (attendu │ 80           │ 80 → 0,8 ?  │[ Ouvrir ] │
│ 14:30      │     │ (en    │                  │ travail (taux_    │ entre 0 et 1).             │              │             │           │
│            │     │ base)  │                  │ temps_travail)    │                            │              │             │           │
├────────────┼─────┼────────┼──────────────────┼───────────────────┼────────────────────────────┼──────────────┼─────────────┼───────────┤
│ 02/12/2026 │ 92  │ 1091   │ LEFEVRE Isabelle │ Code service      │ Code service non autorisé. │ PRESIDENCE   │ —           │[ Consulter]│
│ 14:30      │     │ (en    │ [i] Concerne     │ (code_service)    │                            │              │             │           │
│            │     │ base)  │ votre propre     │                   │                            │              │             │           │
│            │     │        │ fiche            │                   │                            │              │             │           │
├────────────┼─────┼────────┼──────────────────┼───────────────────┼────────────────────────────┼──────────────┼─────────────┼───────────┤
│ 02/12/2026 │ 102 │ 1101   │ GIRAUD Inès      │ Type de contrat   │ Type de contrat non        │ Interim      │ —           │[ Ouvrir ] │
│ 14:30      │     │ (nou-  │                  │ (type_contrat)    │ autorisé.                  │              │             │           │
│            │     │ velle) │                  │                   │                            │              │             │           │
├────────────┼─────┼────────┼──────────────────┼───────────────────┼────────────────────────────┼──────────────┼─────────────┼───────────┤
│ 02/12/2026 │ 103 │ 1102   │ MARCHAND Hugo    │ Salaire brut      │ Salaire nul ou négatif.    │ valeur       │ —           │[ Ouvrir ] │
│ 14:30      │     │ (nou-  │                  │ mensuel (salaire_ │                            │ masquée      │             │           │
│            │     │ velle) │                  │ brut_mensuel)     │                            │ (salaire)    │             │           │
└────────────┴─────┴────────┴──────────────────┴───────────────────┴────────────────────────────┴──────────────┴─────────────┴───────────┘
```

Règles de la liste :
- **Une ligne par ligne du fichier**, même si elle a plusieurs anomalies : la colonne « Colonne en cause » les liste alors toutes (« Code service ; Taux de temps de travail »), et « 2 anomalies » s'affiche sous l'identifiant (RG-GTA-31).
- « (en base) » / « (nouvelle) » indique tout de suite si la décision **mettra à jour** une fiche ou en **créera** une.
- **Salaire et date de naissance jamais affichés dans la liste** : « valeur masquée (salaire) », « valeur masquée (date de naissance) » (matrice 3.7). Pas de bouton « Afficher » dans la liste.
- Proposition de conversion : seulement pour un taux entre 1 et 100 (« 80 → 0,8 ? »). **Validée (D-028)**.
- Tri par défaut : import le plus ancien d'abord, puis numéro de ligne (les lignes les plus anciennes attendent depuis le plus longtemps).
- Ligne qui **concerne le RH_ADMIN connecté** : mention « [i] Concerne votre propre fiche » et bouton « Consulter » au lieu d'« Ouvrir » (le détail s'ouvre sans bouton d'action, §6.7). **Validée (D-036, QR-13)**.
- Filtre « Colonne en cause » (Code service, Type de contrat, Profil d'accès, Manager, Taux de temps de travail, Salaire brut mensuel) et filtre « Import » (date et nom de fichier).
- **Liste vide** : « [OK] Aucune incohérence à traiter. Toutes les lignes des imports ont été importées ou rejetées. ▸ Voir l'historique des rejets ».
- **Chargement** : « Chargement des incohérences… » (annoncé aux lecteurs d'écran).
- **Erreur de chargement** : « La liste n'a pas pu être chargée. Vérifiez votre connexion, puis rechargez la page. Aucune décision n'a été perdue. [ Recharger ] ».

### 6.3 Téléphone — liste en cartes

```
┌────────────────────────────────┐
│ ☰  SIRH            I. LEFEVRE  │
├────────────────────────────────┤
│ Incohérences à traiter         │
│ [À traiter (6)] [Historique]   │
│                                │
│ Ces lignes attendent la        │
│ décision d'un RH_ADMIN.        │
│ 6 en attente, dont 1 qui       │
│ concerne votre propre fiche.   │
│                                │
│ Colonne en cause               │
│ [v Toutes (6)               ]  │
│                                │
│ ┌────────────────────────────┐ │
│ │ [?] INCOHÉRENCE            │ │
│ │ 1005 · BARON Thierry       │ │
│ │ En base (mise à jour)      │ │
│ │ Ligne 6 · import du        │ │
│ │ 02/12/2026 14:30           │ │
│ │ Colonne : Taux de temps de │ │
│ │ travail (taux_temps_       │ │
│ │ travail)                   │ │
│ │ Valeur : 80                │ │
│ │ Raison : hors limites      │ │
│ │ (attendu entre 0 et 1).    │ │
│ │ Proposition : 80 → 0,8 ?   │ │
│ │ ┌────────────────────────┐ │ │
│ │ │       [ Ouvrir ]       │ │ │
│ │ └────────────────────────┘ │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ [?] INCOHÉRENCE            │ │
│ │ 1102 · MARCHAND Hugo       │ │
│ │ Nouvelle personne          │ │
│ │ Ligne 103 · import du      │ │
│ │ 02/12/2026 14:30           │ │
│ │ Colonne : Salaire brut     │ │
│ │ mensuel (salaire_brut_     │ │
│ │ mensuel)                   │ │
│ │ Valeur : valeur masquée    │ │
│ │ (salaire)                  │ │
│ │ Raison : salaire nul ou    │ │
│ │ négatif.                   │ │
│ │ ┌────────────────────────┐ │ │
│ │ │       [ Ouvrir ]       │ │ │
│ │ └────────────────────────┘ │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ [?] INCOHÉRENCE            │ │
│ │ 1091 · LEFEVRE Isabelle    │ │
│ │ [i] Concerne votre propre  │ │
│ │ fiche : une autre personne │ │
│ │ RH_ADMIN doit la traiter.  │ │
│ │ Colonne : Code service     │ │
│ │ (code_service)             │ │
│ │ Valeur : PRESIDENCE        │ │
│ │ ┌────────────────────────┐ │ │
│ │ │     [ Consulter ]      │ │ │
│ │ └────────────────────────┘ │ │
│ └────────────────────────────┘ │
│ … (3 autres cartes)            │
└────────────────────────────────┘
```

- Mêmes informations que sur ordinateur, **sans** salaire ni date de naissance (rgpd §12.8, §14).
- Les onglets deviennent deux boutons pleine largeur côte à côte ; aucun tableau, aucun défilement horizontal.

### 6.4 Ordinateur — détail d'une **nouvelle personne** (1101, type de contrat « Interim »)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Administration › Incohérences à traiter › Ligne 102                                          │
│                                                                                              │
│ Ligne 102 · Identifiant 1101 · GIRAUD Inès                         Statut : [?] En attente   │
│ Import du 02/12/2026 à 14:30 · copie_test_incoherences.csv · par Isabelle LEFEVRE (1091)     │
│ [i] Nouvelle personne : aucune fiche n'existe. Si vous validez, la fiche et le compte de     │
│     connexion seront créés. Si vous rejetez, rien ne sera créé.                              │
│                                                                                              │
│ ┌ À CORRIGER — 1 colonne ──────────────────────────────────────────────────────────────────┐ │
│ │ [?] Type de contrat (type_contrat)                                                        │ │
│ │     Valeur du fichier : « Interim »                                                       │ │
│ │     Raison : type de contrat non autorisé.                                                │ │
│ │     Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance.                          │ │
│ │                                                                                           │ │
│ │     Nouvelle valeur *  [v Choisissez un type de contrat        ]                          │ │
│ │                          CDI / CDD / Alternance / Stage / Freelance                       │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ AUTRES COLONNES DU FICHIER — lecture seule                                                   │
│ ┌───────────────────────────────────────────┬──────────────────────────────────────────────┐ │
│ │ Identifiant (id_collaborateur)            │ 1101  (non modifiable)                       │ │
│ │ Nom (nom)                                 │ GIRAUD                                       │ │
│ │ Prénom (prenom)                           │ Inès                                         │ │
│ │ Adresse e-mail (email)                    │ i.giraud@entreprise.fr                       │ │
│ │ Date de naissance (date_naissance)        │ valeur masquée            [ Afficher ]       │ │
│ │ Date d'embauche (date_embauche)           │ 16/11/2026                                   │ │
│ │ Code service (code_service)               │ LOG                                          │ │
│ │ Intitulé de poste (intitule_poste)        │ Préparateur ou préparatrice de commandes     │ │
│ │                                           │ [i] corrigé à l'import (fichier :            │ │
│ │                                           │ « Préparateurtrice de commandes »)           │ │
│ │ Niveau de classification                  │ Employé N1                                   │ │
│ │ (niveau_classification)                   │                                              │ │
│ │ Salaire brut mensuel                      │ valeur masquée            [ Afficher ]       │ │
│ │ (salaire_brut_mensuel)                    │                                              │ │
│ │ Taux de temps de travail                  │ 1,0 (temps plein)                            │ │
│ │ Solde CP / Solde RTT (solde_cp, solde_rtt)│ 0,0 j / 0,0 j                                │ │
│ │ Manager (id_manager)                      │ 1094 — PERRIN Francois                       │ │
│ │ Profil d'accès (profil_acces)             │ COLLABORATEUR                                │ │
│ │ Niveau de formation (niveau_formation)    │ CAP                                          │ │
│ │ Compétences clés (competences_cles)       │ Logistique, Cariste                          │ │
│ │ Date de fin de contrat (date_fin_contrat) │ 26/02/2027                                   │ │
│ └───────────────────────────────────────────┴──────────────────────────────────────────────┘ │
│                                                                                              │
│ AVERTISSEMENTS QUI S'APPLIQUERONT SI VOUS VALIDEZ                                            │
│ Aucun.                                                                                       │
│                                                                                              │
│ [ Rejeter la ligne ]                                              [ Corriger et valider ]     │
│                                                                                              │
│ ▸ Retour à la liste                                                                          │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

Règles du détail (toutes les variantes) :
- **Seules les colonnes en cause sont modifiables** (encadré « À corriger ») ; toutes les autres sont en **lecture seule**, affichées une par une comme du texte (jamais la ligne brute). **Validée (D-036, R-07, RG-GTA-32 point 8)**.
- **Identifiant jamais modifiable** : « (non modifiable) » à côté de la valeur (INC-03).
- **Une valeur inconnue ne peut jamais être gardée** : la liste déroulante ne propose que les valeurs autorisées (5 types, 3 profils, 9 codes service). **Validée (D-036, R-07, RG-GTA-32 point 7)**.
- **Salaire et date de naissance masqués par défaut**, avec « Afficher » ; une fois affichés, le bouton devient « Masquer ». Ils sont de nouveau masqués à chaque ouverture de la page. **Validée (D-038, QR-14)**.
- **Intitulé corrigé par D-034** : mention « corrigé à l'import » et valeur d'origine. **Validée (D-034)** ; rgpd §13.
- Bloc « Avertissements qui s'appliqueront si vous validez » : les avertissements de la ligne (RG-GTA-03 point 9), ex. « Manager 1007 inactif » pour 1005.
- « **Corriger et valider** » est toujours actif ; s'il manque une valeur, le message apparaît sous le champ concerné et le focus y est placé (« Choisissez une valeur pour Type de contrat. »). On n'utilise pas de bouton grisé, peu accessible.
- Bouton « Rejeter la ligne » à gauche et « Corriger et valider » à droite, **séparés** pour éviter les erreurs.

### 6.5 Ordinateur — détail d'un **collaborateur déjà en base** (1004, code service « MARKETING ») : valeur actuelle / valeur du fichier

```
│ Ligne 5 · Identifiant 1004 · FONTAINE Christophe                     Statut : [?] En attente │
│ Import du 02/12/2026 à 14:30 · copie_test_incoherences.csv · par Isabelle LEFEVRE (1091)     │
│ [i] Collaborateur déjà présent : sa fiche n'a pas été modifiée par cet import. Si vous       │
│     validez, toutes les colonnes ci-dessous qui changent seront mises à jour en une fois.    │
│     Ses soldes CP et RTT ne seront pas modifiés. Si vous rejetez, la fiche reste inchangée.  │
│                                                                                              │
│ ┌ À CORRIGER — 1 colonne ──────────────────────────────────────────────────────────────────┐ │
│ │ Colonne                 │ Valeur actuelle  │ Valeur du fichier │ Nouvelle valeur *        │ │
│ │ [?] Code service        │ RH               │ MARKETING         │ [v Choisissez un code ]  │ │
│ │     (code_service)      │                  │                   │                          │ │
│ │ Raison : code service non autorisé. Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT,   │ │
│ │ JUR, DIR, ACHAT.                                                                          │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ AUTRES COLONNES QUI CHANGENT — lecture seule, appliquées si vous validez                     │
│ ┌─────────────────────────┬────────────────────────────┬────────────────────────────┐        │
│ │ Colonne                 │ Valeur actuelle            │ Valeur du fichier          │        │
│ │ Salaire brut mensuel    │ valeur masquée [ Afficher ]│ valeur masquée [ Afficher ]│        │
│ │ (salaire_brut_mensuel)  │                            │                            │        │
│ └─────────────────────────┴────────────────────────────┴────────────────────────────┘        │
│                                                                                              │
│ ▸ Afficher les 15 colonnes identiques à la fiche                                             │
│                                                                                              │
│ [ Rejeter la ligne ]                                              [ Corriger et valider ]     │
```

- Le **seul** « Afficher » dévoile **les deux** valeurs de la ligne salaire (actuelle et fichier), pour comparer.
- Les colonnes identiques sont repliées pour ne montrer que ce qui change (matrice 3.7).
- Les soldes CP et RTT ne sont **jamais** listés comme « colonnes qui changent » pour un collaborateur en base : ils ne sont pas modifiés (D-015).

### 6.6 Blocs « À corriger » selon l'anomalie

**Taux de temps de travail en pourcentage (1005, « 80 »)** — **Validée (D-028)** :

```
│ ┌ À CORRIGER — 1 colonne ──────────────────────────────────────────────────────────────────┐ │
│ │ [?] Taux de temps de travail (taux_temps_travail)                                         │ │
│ │     Valeur actuelle : 1,0 (temps plein)      Valeur du fichier : 80                       │ │
│ │     Raison : taux hors limites. Attendu : entre 0 et 1 (0.8 = 80 %).                      │ │
│ │                                                                                           │ │
│ │     Proposition : 80 a sans doute été saisi en pourcentage. Convertir 80 en 0,8 ?         │ │
│ │     [ Accepter la conversion ]   [ Refuser la conversion ]                                │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
```

Après « Accepter la conversion » :

```
│ │     [OK] Conversion acceptée : 0,8 · ▸ Changer                                            │ │
```

- **Lien « Changer »** — **Validée (D-040, Q-UX-12)** : tant que la ligne n'est pas validée, « Changer » fait revenir au choix « [ Accepter la conversion ] [ Refuser la conversion ] » (état initial du bloc). Une fois la ligne validée, le lien disparaît. Vrai lien, accessible au clavier, avec le libellé complet annoncé aux lecteurs d'écran : « Changer le choix de conversion du taux de temps de travail ».

Après « Refuser la conversion » :

```
│ │     Conversion refusée. Saisissez le taux :                                               │ │
│ │     Nouveau taux *  [______]   ex. 0.8 pour 80 %, 1.0 pour un temps plein                 │ │
```

- Le navigateur envoie seulement « accepter » : c'est le serveur qui applique **sa** proposition (INC-04).
- Accepter la conversion **ne valide pas** la ligne : il faut ensuite « Corriger et valider » (INC-04). Si la conversion est la seule anomalie, le texte d'aide sous le bouton l'indique : « Il ne reste plus qu'à valider la ligne. »
- Pas de proposition si la valeur n'est pas entre 1 et 100 (ex. 0, −0,5, 150) : seul le champ de saisie apparaît.

**Manager inexistant (1002, « 9999 »)** — **Validée (D-025)** :

```
│ │ [?] Manager (id_manager)                                                                  │ │
│ │     Valeur actuelle : 1094 — PERRIN Francois      Valeur du fichier : 9999                │ │
│ │     Raison : manager 9999 introuvable (aucun collaborateur ne porte cet identifiant).     │ │
│ │                                                                                           │ │
│ │     Nouveau manager *                                                                     │ │
│ │     ( ) Choisir un collaborateur : [ Rechercher par nom ou identifiant…  ]                │ │
│ │     ( ) Sans manager                                                                      │ │
```

- La recherche ne propose que des collaborateurs **existants** (identifiant + nom).
- « Sans manager » : texte d'aide « Ses absences et entretiens seront traités par le RH_ADMIN désigné pour son service. » (D-029).

**Profil d'accès inconnu** *(exemple : « ADMIN »)* :

```
│ │ [?] Profil d'accès (profil_acces)                                                         │ │
│ │     Valeur du fichier : ADMIN                                                             │ │
│ │     Raison : profil d'accès non autorisé.                                                 │ │
│ │     Nouvelle valeur *  [v Choisissez un profil : RH_ADMIN, MANAGER ou COLLABORATEUR ]     │ │
│ │     [i] Le profil d'accès détermine ce que la personne pourra voir et faire.              │ │
```

**Salaire nul ou négatif (1102, « 0 »)** :

```
│ │ [?] Salaire brut mensuel (salaire_brut_mensuel)                                           │ │
│ │     Valeur du fichier : valeur masquée  [ Afficher ]                                      │ │
│ │     Raison : salaire nul ou négatif.                                                      │ │
│ │     Nouveau salaire brut mensuel (en euros) *  [__________]  ex. 2150.00                  │ │
```

Le champ de saisie du salaire est un champ ordinaire (la valeur saisie par le RH_ADMIN lui-même n'est pas masquée pendant la saisie).

### 6.7 Ligne qui concerne le RH_ADMIN connecté (1091 ouvre la ligne 92) — **Validée (D-036, QR-13 / R-05)**

```
│ Ligne 92 · Identifiant 1091 · LEFEVRE Isabelle                       Statut : [?] En attente │
│ Import du 02/12/2026 à 14:30 · copie_test_incoherences.csv · par Isabelle LEFEVRE (1091)     │
│                                                                                              │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ [i] Cette ligne concerne votre propre fiche : elle doit être traitée par une autre        │ │
│ │     personne RH_ADMIN. Vous pouvez la consulter, mais pas la corriger, la valider ni la   │ │
│ │     rejeter.                                                                              │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                              │
│ COLONNE EN CAUSE — lecture seule                                                             │
│ │ [?] Code service (code_service) │ Actuelle : DIR │ Fichier : PRESIDENCE │                  │
│ │ Raison : code service non autorisé.                                    │                  │
│ AUTRES COLONNES QUI CHANGENT — lecture seule                                                 │
│ │ Salaire brut mensuel │ valeur masquée [ Afficher ] │ valeur masquée [ Afficher ] │         │
│                                                                                              │
│ ▸ Retour à la liste                                                                          │
```

- **Aucun** bouton « Accepter / Refuser la conversion », « Corriger et valider » ni « Rejeter » ; aucun champ de saisie.
- Le serveur refuse de toute façon l'action avec le même texte (INC-09, CT-INC-07).
- Vue par **1093** : la même ligne s'affiche normalement, avec tous les boutons.

### 6.8 Téléphone — détail

```
┌────────────────────────────────┐   ┌────────────────────────────────┐
│ ‹ Liste   Ligne 5              │   │ (suite, en faisant défiler)    │
├────────────────────────────────┤   │                                │
│ 1004 · FONTAINE Christophe     │   │ AUTRES COLONNES QUI CHANGENT   │
│ [?] En attente                 │   │ ┌────────────────────────────┐ │
│ Import du 02/12/2026 14:30     │   │ │ Salaire brut mensuel       │ │
│ par Isabelle LEFEVRE (1091)    │   │ │ Actuel : valeur masquée    │ │
│                                │   │ │ Fichier : valeur masquée   │ │
│ [i] Collaborateur déjà         │   │ │ [ Afficher ]               │ │
│ présent : fiche non modifiée.  │   │ └────────────────────────────┘ │
│ Si vous validez, tout ce qui   │   │                                │
│ change est appliqué ; soldes   │   │ ▸ 15 colonnes identiques       │
│ CP et RTT inchangés.           │   │                                │
│                                │   │ ┌────────────────────────────┐ │
│ À CORRIGER                     │   │ │  [ Corriger et valider ]   │ │
│ ┌────────────────────────────┐ │   │ └────────────────────────────┘ │
│ │ [?] Code service           │ │   │                                │
│ │ (code_service)             │ │   │                                │
│ │ Actuel : RH                │ │   │ ┌────────────────────────────┐ │
│ │ Fichier : MARKETING        │ │   │ │   [ Rejeter la ligne ]     │ │
│ │ Raison : code service non  │ │   │ └────────────────────────────┘ │
│ │ autorisé. Codes autorisés :│ │   │                                │
│ │ RH, IT, COMPTA, VENTES,    │ │   │ ▸ Retour à la liste            │
│ │ LOG, MKT, JUR, DIR, ACHAT. │ │   │                                │
│ │ Nouvelle valeur *          │ │   │                                │
│ │ [v Choisissez un code    ] │ │   │                                │
│ └────────────────────────────┘ │   │                                │
└────────────────────────────────┘   └────────────────────────────────┘
```

- Chaque colonne devient une **carte** « libellé (nom technique) / Actuel / Fichier ».
- Les deux boutons de décision sont **pleine largeur**, empilés et **séparés par un espace** d'au moins 24 px (appuis involontaires) ; chaque décision ouvre une fenêtre de confirmation en plein écran.
- Bouton « Afficher » d'au moins 44 px de haut.

**Bloc taux de temps de travail sur téléphone (1005, « 80 »)** — avant et après « Accepter la conversion » ; lien « Changer » **Validée (D-040, Q-UX-12)** :

```
┌────────────────────────────────┐   ┌────────────────────────────────┐
│ À CORRIGER                     │   │ À CORRIGER                     │
│ ┌────────────────────────────┐ │   │ ┌────────────────────────────┐ │
│ │ [?] Taux de temps de       │ │   │ │ [?] Taux de temps de       │ │
│ │ travail                    │ │   │ │ travail                    │ │
│ │ (taux_temps_travail)       │ │   │ │ (taux_temps_travail)       │ │
│ │ Actuel : 1,0 (temps plein) │ │   │ │ Actuel : 1,0 (temps plein) │ │
│ │ Fichier : 80               │ │   │ │ Fichier : 80               │ │
│ │ Raison : taux hors limites.│ │   │ │                            │ │
│ │ Attendu : entre 0 et 1     │ │   │ │ [OK] Conversion acceptée : │ │
│ │ (0.8 = 80 %).              │ │   │ │ 0,8 · ▸ Changer            │ │
│ │ Proposition : convertir    │ │   │ │                            │ │
│ │ 80 en 0,8 ?                │ │   │ └────────────────────────────┘ │
│ │ ┌────────────────────────┐ │ │   │                                │
│ │ │ [ Accepter la          │ │ │   │                                │
│ │ │   conversion ]         │ │ │   │                                │
│ │ └────────────────────────┘ │ │   │                                │
│ │ ┌────────────────────────┐ │ │   │                                │
│ │ │ [ Refuser la           │ │ │   │                                │
│ │ │   conversion ]         │ │ │   │                                │
│ │ └────────────────────────┘ │ │   │                                │
│ └────────────────────────────┘ │   │                                │
└────────────────────────────────┘   └────────────────────────────────┘
```

- « Changer » ramène à l'état de gauche tant que la ligne n'est pas validée ; zone d'appui d'au moins 44 px de haut.

### 6.9 Fenêtres de décision (ordinateur ; en plein écran sur téléphone)

**Valider — nouvelle personne (1101)** :

```
┌───────────────────────────────────────────────────────────────┐
│ Valider la ligne 102 (1101) ?                             [×] │
├───────────────────────────────────────────────────────────────┤
│ • La fiche de 1101 (GIRAUD Inès) sera créée avec :            │
│   Type de contrat : CDD  (fichier : « Interim »)              │
│ • Un compte de connexion sera ouvert pour                     │
│   i.giraud@entreprise.fr.                                     │
│ • Cette décision est définitive. Pour la modifier ensuite,    │
│   il faudra réimporter une ligne corrigée.                    │
│                                                               │
│ Commentaire (facultatif)                                      │
│ [_________________________________________________] 0 / 255   │
│ N'indiquez aucune information personnelle (santé, situation   │
│ familiale…).                                                  │
│                                                               │
│                       [ Annuler ]   [ Valider la ligne ]      │
└───────────────────────────────────────────────────────────────┘
```

**Valider — collaborateur en base (1004)** : premier point remplacé par « La fiche de 1004 (FONTAINE Christophe) sera mise à jour : Code service : RH → MKT ; Salaire brut mensuel : modifié (montants masqués). Ses soldes CP et RTT ne seront pas modifiés. » ; pas de point « compte de connexion » (il existe déjà).

**Rejeter — nouvelle personne (1101)** :

```
┌───────────────────────────────────────────────────────────────┐
│ Rejeter la ligne 102 (1101) ?                             [×] │
├───────────────────────────────────────────────────────────────┤
│ • La ligne ne sera pas importée et son contenu sera effacé.   │
│ • Aucune fiche ni aucun compte ne sera créé pour 1101.        │
│ • Seule une trace minimale (identifiant, colonne, raison,     │
│   motif) sera conservée dans l'historique des rejets.         │
│ • Cette décision est définitive. Pour importer cette          │
│   personne plus tard, corrigez votre fichier et réimportez-le.│
│                                                               │
│ Motif du rejet *                                              │
│ [v Choisissez un motif                              ]         │
│    Erreur de saisie dans le fichier                           │
│    Personne inconnue                                          │
│    Doublon                                                    │
│    Autre                                                      │
│                                                               │
│ Commentaire (facultatif)                                      │
│ [_________________________________________________] 0 / 255   │
│ N'indiquez aucune information personnelle (santé, situation   │
│ familiale…).                                                  │
│                                                               │
│                       [ Annuler ]   [ Rejeter la ligne ]      │
└───────────────────────────────────────────────────────────────┘
```

**Rejeter — collaborateur en base (1004)** : premiers points remplacés par « La fiche de 1004 reste inchangée : elle garde toutes ses valeurs actuelles. Les autres changements de cette ligne (salaire) ne sont pas appliqués. »

**Rejeter — manager dont la ligne est en incohérence** *(exemple de RG-GTA-35 : premier import, 1024 avec un taux « 80 »)* — un encadré d'avertissement s'ajoute **en haut** de la fenêtre :

```
│ ┌───────────────────────────────────────────────────────────┐ │
│ │ [!] Attention : ce rejet laisse 6 collaborateurs sans     │ │
│ │     manager : 1018, 1020, 1022, 1023, 1025, 1027.         │ │
│ │     Ils restent importés. Leurs absences et entretiens    │ │
│ │     seront traités par le RH_ADMIN désigné pour leur      │ │
│ │     service.                                              │ │
│ └───────────────────────────────────────────────────────────┘ │
```

**Validée (D-036, R-03, RG-GTA-35)**.

Règles des fenêtres :
- Focus sur « Annuler » ; Échap = Annuler ; rien n'est envoyé avant le clic sur le bouton d'action.
- Motif **obligatoire** pour un rejet (liste de 4) ; commentaire **facultatif**, **255 caractères au plus**, compteur visible, rappel « N'indiquez aucune information personnelle (santé, situation familiale…). ». **Validée (D-036, QR-17 / R-08)**.
- Le bouton d'action est désactivé dès le premier clic (évite le double envoi) ; le serveur garantit de toute façon une seule décision (INC-03 point 8).

**Après la décision** : retour à la liste, avec un message en haut :
- « [OK] Ligne 102 (1101) validée : la fiche de GIRAUD Inès a été créée et son compte ouvert. ▸ Voir la fiche »
- « [OK] Ligne 5 (1004) validée : la fiche de FONTAINE Christophe a été mise à jour. ▸ Voir la fiche »
- « [OK] Ligne 102 (1101) rejetée. Elle figure dans l'historique des rejets. »
- Si c'était la dernière ligne : « [OK] Aucune incohérence à traiter. » et la bannière d'accueil disparaît.

### 6.10 Messages d'erreur de l'écran « Incohérences à traiter »

Affichés **en haut de la fenêtre** ou **sous le champ concerné**, avec `[X]`, annoncés aux lecteurs d'écran. La ligne reste **en attente** dans tous ces cas, sauf mention contraire.

| Code | Situation | Message affiché | Source |
|---|---|---|---|
| M-INC-01 | Un autre RH_ADMIN a déjà décidé (ou double clic) | « Cette ligne a déjà été traitée par `<Prénom NOM (id)>` le `<JJ/MM/AAAA à HH:MM>`. Votre décision n'a pas été enregistrée. ▸ Retour à la liste » | rgpd §12.8, RG-GTA-32, CT-INC-08 |
| M-INC-02 | Manager choisi qui crée une boucle | « Ce choix de manager crée une boucle hiérarchique : `<id choisi>` a déjà `<id ligne>` au-dessus de lui (directement ou non). Choisissez un autre manager ou « Sans manager ». » | rgpd §12.8, CT-INC-13 |
| M-INC-03 | Manager saisi qui n'existe pas | « Ce manager n'existe pas : aucun collaborateur ne porte l'identifiant `<id>`. Choisissez un collaborateur dans la liste ou « Sans manager ». » | rgpd §12.8 |
| M-INC-04 | Profil d'accès inconnu (ex. appel direct avec « SUPERADMIN ») | « Profil d'accès inconnu : choisissez RH_ADMIN, MANAGER ou COLLABORATEUR. » | rgpd §12.8, CT-INC-11 |
| M-INC-05 | Validation qui laisserait zéro RH_ADMIN actif | « Validation refusée : plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Choisissez un autre profil d'accès, ou rejetez la ligne. » | RG-GTA-39, CT-INC-14 |
| M-INC-06 | Ligne qui concerne la personne connectée (appel direct) | « Cette ligne concerne votre propre fiche : elle doit être traitée par une autre personne RH_ADMIN. » | INC-09 (QR-13) |
| M-INC-07 | Valeur obligatoire non choisie | « Choisissez une valeur pour `<libellé de la colonne>`. » | RG-GTA-32 |
| M-INC-08 | Taux saisi hors limites | « Le taux de temps de travail doit être supérieur à 0 et au plus égal à 1 (ex. 0.8 pour 80 %). » | RG-GTA-18 |
| M-INC-09 | Salaire saisi nul ou négatif | « Le salaire doit être supérieur à 0. Saisissez le salaire brut mensuel en euros (ex. 2150.00). » | RG-GTA-32 |
| M-INC-10 | Nombre illisible saisi | « Nombre attendu : chiffres uniquement, avec un point décimal (ex. 2150.00), sans espace ni symbole € ou %. » | RG-GTA-17 |
| M-INC-11 | Motif de rejet non choisi | « Choisissez un motif de rejet. » | QR-17 |
| M-INC-12 | Commentaire trop long | « Commentaire trop long : `<n>` caractères pour 255 au maximum. » | D-026 |
| M-INC-13 | Valeur saisie commençant par =, +, - ou @ | « Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @. » | RG-GTA-36 |
| M-INC-14 | La ligne échoue à un contrôle de rejet automatique au moment de la validation (ex. e-mail pris entre-temps) — **la ligne est rejetée** | « La ligne n'a pas pu être validée et a été rejetée : l'adresse `<email>` est maintenant utilisée par le collaborateur `<id>`. Elle figure dans l'historique des rejets. Pour l'importer, corrigez l'adresse dans votre fichier et réimportez-le. » | RG-GTA-32 point 2 |
| M-INC-15 | Connexion coupée pendant l'envoi | « Votre décision n'a pas pu être enregistrée (connexion interrompue). La ligne est toujours en attente. Réessayez. » | — |
| M-INC-16 | Le RH_ADMIN a perdu ses droits pendant la consultation (CT-INC-17) | Page « Accès refusé » (§11). | INC-03 |

---

## 7. Historique des rejets (RH_ADMIN uniquement)

**Adresse** : `/administration/incoherences/historique` (onglet « Historique des rejets » de l'écran des incohérences, et entrée de menu). Lecture seule : **aucun** bouton de modification, de suppression ni d'annulation (INC-08). **Statut** : principe **Validée (D-016, D-026, D-033)** ; contenu détaillé et types « Validée après correction » et « Remplacée par un réimport » **Validée (D-036, D-039, RG-GTA-33, 34)**.

### 7.1 Ordinateur

```
│ Administration › Historique des rejets                                                       │
│                                                                                              │
│ Historique des rejets                                                                        │
│ Toutes les lignes rejetées automatiquement ou par un RH_ADMIN, et les décisions prises sur   │
│ les incohérences. Cet historique ne peut être ni modifié ni supprimé. Les noms ne sont pas   │
│ affichés ; les salaires et dates de naissance sont masqués.                                  │
│                                                                                              │
│ Type : [v Tous ]  (Rejet automatique / Rejet manuel (après incohérence) / Validée après      │
│                    correction / Remplacée par un réimport)                                   │
│ Rechercher un identifiant : [____]                                                           │
│                                                                                              │
│ ┌──────────────┬──────────────────┬─────┬────────┬────────────────┬────────────────┬──────────────────┬──────────────────┬───────────────────┐
│ │ Décision le  │ Import           │Ligne│Identi- │ Colonne        │ Valeur en      │ Raison           │ Type             │ Auteur et motif   │
│ │              │                  │     │fiant   │                │ cause          │                  │                  │                   │
│ ├──────────────┼──────────────────┼─────┼────────┼────────────────┼────────────────┼──────────────────┼──────────────────┼───────────────────┤
│ │ 02/12/2026   │ 02/12/2026 14:30 │ 103 │ 1102   │ Salaire brut   │ valeur masquée │ Salaire nul ou   │ [X] Rejet manuel │ Sébastien DURAND  │
│ │ 15:10        │ copie_test_      │     │        │ mensuel        │ (salaire)      │ négatif.         │ (après           │ (1093)            │
│ │ (exemple)    │ incoherences.csv │     │        │ (salaire_brut_ │                │                  │ incohérence)     │ Motif : Erreur de │
│ │              │                  │     │        │ mensuel)       │                │                  │                  │ saisie dans le    │
│ │              │                  │     │        │                │                │                  │                  │ fichier           │
│ ├──────────────┼──────────────────┼─────┼────────┼────────────────┼────────────────┼──────────────────┼──────────────────┼───────────────────┤
│ │ 02/12/2026   │ 02/12/2026 14:30 │ 5   │ 1004   │ Code service   │ MARKETING      │ Code service non │ [OK] Validée     │ Sébastien DURAND  │
│ │ 15:02        │ copie_test_      │     │        │ (code_service) │ → MKT          │ autorisé.        │ après correction │ (1093)            │
│ │ (exemple)    │ incoherences.csv │     │        │                │                │                  │                  │ Commentaire : —   │
│ ├──────────────┼──────────────────┼─────┼────────┼────────────────┼────────────────┼──────────────────┼──────────────────┼───────────────────┤
│ │ 02/12/2026   │ 02/12/2026 14:30 │ 39  │ 1038   │ Adresse e-mail │ m.muller@      │ Adresse déjà     │ [X] Rejet        │ Import par        │
│ │ 14:30        │ copie_test_      │     │        │ (email)        │ entreprise.fr  │ utilisée ligne   │ automatique      │ Isabelle LEFEVRE  │
│ │              │ incoherences.csv │     │        │                │                │ 26 (1025).       │                  │ (1091)            │
│ ├──────────────┼──────────────────┼─────┼────────┼────────────────┼────────────────┼──────────────────┼──────────────────┼───────────────────┤
│ │ 30/11/2026   │ 30/11/2026 10:15 │ 101 │ 1100   │ Adresse e-mail │ e.garcia@      │ Adresse déjà     │ [X] Rejet        │ Import par        │
│ │ 10:15        │ collaborateurs_  │     │        │ (email)        │ entreprise.fr  │ utilisée ligne   │ automatique      │ Isabelle LEFEVRE  │
│ │              │ original_cp1252  │     │        │                │                │ 83 (1082).       │                  │ (1091)            │
│ ├──────────────┼──────────────────┼─────┼────────┼────────────────┼────────────────┼──────────────────┼──────────────────┼───────────────────┤
│ │ 30/11/2026   │ 30/11/2026 10:15 │ 39  │ 1038   │ Adresse e-mail │ m.muller@      │ Adresse déjà     │ [X] Rejet        │ Import par        │
│ │ 10:15        │ collaborateurs_  │     │        │ (email)        │ entreprise.fr  │ utilisée ligne   │ automatique      │ Isabelle LEFEVRE  │
│ │              │ original_cp1252  │     │        │                │                │ 26 (1025).       │                  │ (1091)            │
│ ├──────────────┼──────────────────┼─────┼────────┼────────────────┼────────────────┼──────────────────┼──────────────────┼───────────────────┤
│ │ 30/11/2026   │ 30/11/2026 08:00 │ 101 │ 1100   │ Adresse e-mail │ e.garcia@      │ Adresse déjà     │ [X] Rejet        │ Pré-chargement    │
│ │ 08:00        │ collaborateurs.  │     │        │ (email)        │ entreprise.fr  │ utilisée ligne   │ automatique      │ (système)         │
│ │ (exemple)    │ csv              │     │        │                │                │ 83 (1082).       │                  │                   │
│ └──────────────┴──────────────────┴─────┴────────┴────────────────┴────────────────┴──────────────────┴──────────────────┴───────────────────┘
│ (extrait) 25 entrées par page                                                                │
```

- **Pas de nom ni de prénom** ; identifiant **non cliquable** pour une ligne rejetée (aucune fiche) ; cliquable pour « Validée après correction ».
- Valeurs de **salaire** et de **date de naissance** toujours « valeur masquée (salaire) » / « valeur masquée (date de naissance) », y compris pour la valeur retenue d'une validation. Les montants corrigés vont dans le journal des modifications sensibles, pas ici (matrice 3.8).
- Le **motif** et le **commentaire** sont affichés comme du texte (jamais interprétés, CT-INC-18) ; « Commentaire : — » si vide.
- « Remplacée par un réimport » *(si RG-GTA-34 est retenue)* : auteur « Système — remplacée par l'import du JJ/MM/AAAA à HH:MM ».
- **Historique vide** : « Aucun rejet pour le moment. »

### 7.2 Téléphone

```
┌────────────────────────────────┐
│ ☰  SIRH            I. LEFEVRE  │
├────────────────────────────────┤
│ Historique des rejets          │
│ [À traiter (4)] [Historique]   │
│ Lecture seule. Noms non        │
│ affichés ; salaires et dates   │
│ de naissance masqués.          │
│ Type [v Tous                ]  │
│                                │
│ ┌────────────────────────────┐ │
│ │ [X] REJET MANUEL           │ │
│ │ (après incohérence)        │ │
│ │ 02/12/2026 15:10           │ │
│ │ Identifiant 1102 · ligne   │ │
│ │ 103                        │ │
│ │ Import du 02/12/2026 14:30 │ │
│ │ Colonne : Salaire brut     │ │
│ │ mensuel                    │ │
│ │ Valeur : valeur masquée    │ │
│ │ (salaire)                  │ │
│ │ Raison : salaire nul ou    │ │
│ │ négatif.                   │ │
│ │ Par : Sébastien DURAND     │ │
│ │ (1093)                     │ │
│ │ Motif : Erreur de saisie   │ │
│ │ dans le fichier            │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ [OK] VALIDÉE APRÈS         │ │
│ │ CORRECTION                 │ │
│ │ 02/12/2026 15:02           │ │
│ │ Identifiant ▸ 1004 · l. 5  │ │
│ │ Colonne : Code service     │ │
│ │ MARKETING → MKT            │ │
│ │ Par : Sébastien DURAND     │ │
│ │ (1093)                     │ │
│ └────────────────────────────┘ │
│ [ Afficher 25 de plus ]        │
└────────────────────────────────┘
```

---

## 8. Historique des imports (RH_ADMIN uniquement)

**Adresse** : `/administration/import/historique`. Tous les imports, y compris ceux des autres RH_ADMIN, les imports refusés et le pré-chargement. Aucun bouton de modification ni de suppression. **Validée (D-026, D-033, RG-GTA-30)**.

### 8.1 Ordinateur

```
│ Administration › Historique des imports                                                      │
│                                                                                              │
│ Historique des imports                                                                       │
│ Tous les imports, y compris le chargement initial. Le fichier déposé n'est pas conservé ;    │
│ seuls son nom, sa taille et une empreinte le sont. Cet historique ne peut être ni modifié    │
│ ni supprimé.                                                                                 │
│                                                                                              │
│ Statut : [v Tous ]   (Tous / Terminé / Refusé / Interrompu)                                  │
│                                                                                              │
│ ┌────────────┬──────────────────┬──────────────────────┬──────────┬─────┬────────────────┬───────┬───────┬────────┬─────────────┐
│ │ Date       │ Auteur           │ Fichier              │ Statut   │Lues │ Importées      │Rejet- │En inco│Avertis-│             │
│ │            │                  │                      │          │     │ (créés / mis à │ées    │hérence│sements │             │
│ │            │                  │                      │          │     │ jour / inchan- │       │       │        │             │
│ │            │                  │                      │          │     │ gés)           │       │       │        │             │
│ ├────────────┼──────────────────┼──────────────────────┼──────────┼─────┼────────────────┼───────┼───────┼────────┼─────────────┤
│ │ 02/12/2026 │ Isabelle LEFEVRE │ copie_test_          │[OK]      │ 102 │ 94             │ 2     │ 6     │ 59     │▸ Voir le    │
│ │ 14:30      │ (1091)           │ incoherences.csv     │Terminé   │     │ (0 / 0 / 94)   │       │       │        │  rapport    │
│ │ (exemple)  │                  │                      │          │     │                │       │       │        │             │
│ ├────────────┼──────────────────┼──────────────────────┼──────────┼─────┼────────────────┼───────┼───────┼────────┼─────────────┤
│ │ 30/11/2026 │ Isabelle LEFEVRE │ collaborateurs_      │[OK]      │ 100 │ 98             │ 2     │ 0     │ 61     │▸ Voir le    │
│ │ 10:15      │ (1091)           │ original_cp1252.csv  │Terminé   │     │ (0 / 0 / 98)   │       │       │        │  rapport    │
│ ├────────────┼──────────────────┼──────────────────────┼──────────┼─────┼────────────────┼───────┼───────┼────────┼─────────────┤
│ │ 30/11/2026 │ Isabelle LEFEVRE │ copie_sans_email.csv │[X]       │ —   │ 0              │ —     │ —     │ —      │▸ Voir le    │
│ │ 10:09      │ (1091)           │ (exemple)            │Refusé :  │     │                │       │       │        │  motif      │
│ │            │                  │                      │colonne   │     │                │       │       │        │             │
│ │            │                  │                      │obligatoi-│     │                │       │       │        │             │
│ │            │                  │                      │re absente│     │                │       │       │        │             │
│ ├────────────┼──────────────────┼──────────────────────┼──────────┼─────┼────────────────┼───────┼───────┼────────┼─────────────┤
│ │ 30/11/2026 │ Pré-chargement   │ collaborateurs.csv   │[OK]      │ 100 │ 98             │ 2     │ 0     │ 61     │▸ Voir le    │
│ │ 08:00      │ (système)        │                      │Terminé   │     │ (98 / 0 / 0)   │       │       │        │  rapport    │
│ │ (exemple)  │                  │                      │          │     │                │       │       │        │             │
│ └────────────┴──────────────────┴──────────────────────┴──────────┴─────┴────────────────┴───────┴───────┴────────┴─────────────┘
│ 4 imports                                                                                    │
```

- Le plus récent en haut. Nom de fichier affiché comme du texte, raccourci à 100 caractères avec « … ».
- Statut « Interrompu » : « [X] Interrompu — aucune donnée enregistrée ».
- Le rapport rouvert d'ici masque salaires et dates de naissance (§4.4).

### 8.2 Téléphone

```
┌────────────────────────────────┐
│ Historique des imports         │
│ Statut [v Tous              ]  │
│ ┌────────────────────────────┐ │
│ │ 30/11/2026 10:15           │ │
│ │ Isabelle LEFEVRE (1091)    │ │
│ │ collaborateurs_original_   │ │
│ │ cp1252.csv                 │ │
│ │ [OK] Terminé               │ │
│ │ 100 lues · 98 importées    │ │
│ │ (0 créé · 0 mis à jour ·   │ │
│ │ 98 inchangés)              │ │
│ │ 2 rejetées · 0 en          │ │
│ │ incohérence · 61 avert.    │ │
│ │ ▸ Voir le rapport          │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ 30/11/2026 10:09           │ │
│ │ Isabelle LEFEVRE (1091)    │ │
│ │ copie_sans_email.csv       │ │
│ │ [X] Refusé : colonne       │ │
│ │ obligatoire absente : email│ │
│ │ ▸ Voir le motif            │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

---

## 9. Accueil du RH_ADMIN : bannières d'alerte (alertes visibles dès la connexion, CDC §11)

Deux bannières possibles, **pour le RH_ADMIN seulement**, empilées en haut de l'accueil (les autres alertes de l'accueil, absences, entretiens, etc., seront ajoutées par leurs propres spécifications).

| Bannière | Quand elle s'affiche | Fermeture | Statut |
|---|---|---|---|
| **Incohérences à traiter** | Tant qu'au moins une ligne est en attente (tous imports confondus) | **Non fermable** tant qu'il reste des lignes ; disparaît d'elle-même à la dernière décision | Bannière **Validée** (rgpd §12.8, consigne de l'équipe) ; non-fermeture **Validée (D-040, Q-UX-11)** |
| **Dernier import avec rejets** | Après un import comportant au moins une ligne rejetée | **Fermable** ; disparaît aussi au prochain import sans rejet | **Validée (D-027, Q-UX-06)** |

### 9.1 Ordinateur

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ SIRH                                                Isabelle LEFEVRE · RH_ADMIN  [Se déconnecter] │
├───────────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Accueil               │ Bonjour Isabelle                                                     │
│ Collaborateurs        │                                                                      │
│ Absences              │ ┌──────────────────────────────────────────────────────────────────┐ │
│ Recrutement           │ │ [?] 6 lignes d'import attendent une décision (incohérences).     │ │
│ Entretiens            │ │     Tant qu'elles ne sont pas traitées, ces personnes n'ont pas  │ │
│ ▾ Administration      │ │     de compte et les fiches concernées ne sont pas mises à jour. │ │
│   • Import des        │ │     Dont 1 ligne qui concerne votre propre fiche : une autre     │ │
│     collaborateurs    │ │     personne RH_ADMIN doit la traiter.                           │ │
│   • Incohérences à    │ │     ▸ Traiter les incohérences                                   │ │
│     traiter (6)       │ └──────────────────────────────────────────────────────────────────┘ │
│   • Historique des    │ ┌──────────────────────────────────────────────────────────────────┐ │
│     imports           │ │ [X] Dernier import (02/12/2026 à 14:30) : 2 lignes rejetées.     │ │
│   • Historique des    │ │     Corrigez-les dans votre fichier, puis réimportez-le.         │ │
│     rejets            │ │     ▸ Voir le rapport                                 [ Fermer × ]│ │
│                       │ └──────────────────────────────────────────────────────────────────┘ │
│                       │                                                                      │
│                       │ (autres blocs de l'accueil : à définir avec les spécifications       │
│                       │  des absences et du tableau de bord)                                 │
└───────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

Textes :
- 1 seule ligne : « [?] 1 ligne d'import attend une décision (incohérence). … »
- Phrase « Dont 1 ligne qui concerne votre propre fiche… » seulement si c'est le cas. **Validée (D-036, QR-13)**. Si **toutes** les lignes restantes concernent la personne connectée : « [i] 1 ligne d'import concerne votre propre fiche et attend la décision d'une autre personne RH_ADMIN. ▸ Consulter »
- Sur le fichier remis (démo du 30/11) : seule la bannière « Dernier import (30/11/2026 à 10:15) : 2 lignes rejetées. » s'affiche.
- Le bouton « Fermer × » a un libellé accessible complet : « Fermer l'alerte sur le dernier import ».
- Les bannières utilisent un **rôle d'alerte** pour les lecteurs d'écran, sans voler le focus.

### 9.2 Téléphone

```
┌────────────────────────────────┐
│ ☰  SIRH            I. LEFEVRE  │
├────────────────────────────────┤
│ Bonjour Isabelle               │
│ ┌────────────────────────────┐ │
│ │ [?] 6 lignes d'import      │ │
│ │ attendent une décision     │ │
│ │ (incohérences).            │ │
│ │ Sans décision : pas de     │ │
│ │ compte, fiche non mise à   │ │
│ │ jour.                      │ │
│ │ Dont 1 qui vous concerne : │ │
│ │ une autre personne         │ │
│ │ RH_ADMIN doit la traiter.  │ │
│ │ ┌────────────────────────┐ │ │
│ │ │ [ Traiter les          │ │ │
│ │ │   incohérences ]       │ │ │
│ │ └────────────────────────┘ │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ [X] Dernier import         │ │
│ │ (02/12/2026 14:30) :       │ │
│ │ 2 lignes rejetées.         │ │
│ │ ▸ Voir le rapport          │ │
│ │                 [ Fermer ×]│ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

Le compteur « (6) » apparaît aussi à côté de ☰ (« ☰ (6) ») pour être visible menu fermé, avec le libellé accessible « Menu, 6 incohérences à traiter ».

---

## 10. Connexion

### 10.1 Ordinateur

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
│              │ RH.                                          │                │
│              └──────────────────────────────────────────────┘                │
└──────────────────────────────────────────────────────────────────────────────┘
```

- « Mot de passe oublié ? Contactez le service RH. » est un **texte simple, sans lien** — **Validée (D-026 QR-04, D-027 Q-UX-08)**.
- **Aucun** lien « Créer un compte » ni « Changer de mot de passe ».
- Le mot de passe de démonstration n'apparaît **nulle part** dans l'application ; il figure seulement dans le README — **Validée (D-026, QR-03)**.
- L'e-mail est accepté en majuscules (comparé en minuscules, RG-GTA-13).

### 10.2 Messages de connexion

Au-dessus du bouton, encadrés, avec le symbole, annoncés aux lecteurs d'écran. Le mot de passe est vidé ; l'e-mail est conservé.

| Situation | Message | Règle |
|---|---|---|
| E-mail inconnu **ou** mot de passe faux (même message) | « [X] Identifiant ou mot de passe incorrect. Vérifiez votre e-mail professionnel et votre mot de passe. » | Matrice §2 |
| Mot de passe juste, compte inactif (ex. 1006, 1012) | « [X] Votre compte est inactif. Contactez le service RH. » | **Validée (D-024)** |
| Personne dont la ligne est en incohérence ou rejetée (ex. 1101 avant décision) | Même message que l'e-mail inconnu : « Identifiant ou mot de passe incorrect… » (aucun compte n'existe) | RG-GTA-29, CT-INC-20 |
| Champ vide | « Saisissez votre e-mail professionnel. » / « Saisissez votre mot de passe. » (sous le champ) | — |
| Session coupée car la personne est devenue inactive | « [i] Votre session a été fermée car votre compte n'est plus actif. Contactez le service RH. » | RG-GTA-26 |
| Session expirée après une période sans activité | « [i] Votre session a expiré. Reconnectez-vous pour continuer. » | Durée (30 minutes) : **Validée (D-038, QR-16)** |
| 1038 et 1100 (rejetées) | Aucun message particulier : `m.muller@entreprise.fr` ouvre le compte de **1025**, `e.garcia@entreprise.fr` celui de **1082** | D-013 |

### 10.3 Téléphone

```
┌────────────────────────────────┐
│             SIRH               │
│ Gestion des temps et des       │
│ talents                        │
│                                │
│ Connexion                      │
│                                │
│ E-mail professionnel           │
│ [ prenom.nom@entreprise.fr   ] │
│                                │
│ Mot de passe                   │
│ [ ••••••••••       ][Afficher] │
│                                │
│ ┌────────────────────────────┐ │
│ │      [ Se connecter ]      │ │
│ └────────────────────────────┘ │
│                                │
│ Mot de passe oublié ?          │
│ Contactez le service RH.       │
└────────────────────────────────┘
```

Le clavier du téléphone s'ouvre en mode « e-mail » sur le premier champ ; les messages s'affichent au-dessus du bouton, pleine largeur.

---

## 11. Page « Accès refusé »

Affichée à un MANAGER ou à un COLLABORATEUR (ou à un RH_ADMIN devenu inactif ou ayant perdu ce rôle) qui saisit l'adresse de l'import, d'un rapport, des historiques, de la liste ou du détail d'une incohérence (existant ou non). **Même page, même texte** dans tous les cas (P-07). Le menu de la personne reste visible.

### 11.1 Ordinateur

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

### 11.2 Téléphone

```
┌────────────────────────────────┐
│ ☰  SIRH            Prénom NOM  │
├────────────────────────────────┤
│                                │
│ Accès refusé                   │
│                                │
│ Vous n'avez pas les droits     │
│ nécessaires pour afficher      │
│ cette page.                    │
│ Si vous pensez qu'il s'agit    │
│ d'une erreur, contactez le     │
│ service RH.                    │
│                                │
│ ┌────────────────────────────┐ │
│ │ [ Retour à mon accueil ]   │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

- Pas de « 403 », ni « import », « incohérence », « rapport », ni « cette page n'existe pas ».
- Même texte quand une **action** envoyée directement au serveur est refusée.

---

## 12. Badges et mentions liés à l'import (liste et fiche collaborateur)

Ces éléments seront repris dans `docs/maquettes/liste-fiche-collaborateur.md`. Ils sont fixés ici car ils découlent de l'import. Tous sont des **textes** (jamais une simple couleur), avec un contraste d'au moins 4,5 pour 1, et restent **entiers** sur téléphone.

| Élément | Rendu | Qui le voit | Où | Statut |
|---|---|---|---|---|
| Badge **« Inactif »** | `○ Inactif` — fond gris foncé, texte blanc. Un actif n'a **pas** de badge. Infobulle et fiche : « Inactif — contrat échu le 28/10/2024 » ou « Inactif — embauche à venir le JJ/MM/AAAA ». | **RH_ADMIN uniquement** | Liste (filtre « Inactifs » ou « Tous »), fiche | **Validée (D-024, D-032)** |
| Mention **« Non applicable (freelance) »** | À la place de la valeur du solde CP et du solde RTT. Jamais « 0 j », « N/A » ou « — ». | RH_ADMIN ; le manager de la ligne hiérarchique ; le freelance lui-même | Fiche, « Mes absences », tableau de bord manager | **Validée (D-008, D-019)** |
| Mention **« Non applicable (stagiaire) »** | Idem pour un stagiaire. | Idem (dans le fichier remis, les 7 stagiaires sont inactifs : seul le RH_ADMIN les voit) | Idem | **Validée (D-021)** |
| Manager inactif sur la fiche d'un subordonné | RH_ADMIN : « Manager : Camille MEYER (▸ 1006) — inactif ». MANAGER : « Manager : Camille MEYER — inactif », **sans lien**. Sous la ligne : « Équipe suivie par : Francois PERRIN (1094) » (prénom écrit comme dans le fichier, sans cédille). | RH_ADMIN, MANAGER | Fiche | **Validée (D-024, D-032)** |
| Collaborateur sans manager | « Manager : aucun ». Sous la ligne : « Absences et entretiens traités par le RH_ADMIN désigné pour le service DIR. » | RH_ADMIN, l'intéressé | Fiche | **Validée (D-012, D-023, D-029)** — nom du RH_ADMIN désigné à afficher quand la table sera fournie |
| Solde négatif | « Solde CP : −2,0 j » avec la mention « (négatif) » en toutes lettres. | RH_ADMIN, manager, collaborateur | Fiche, « Mes absences », tableau de bord | **Validée (D-017)** |

**Ordinateur — extrait de la liste (RH_ADMIN, filtre « Tous »)** :

```
│ Collaborateurs                                             [ Importer un fichier CSV ] │
│ Statut : (   ) Actifs (73)  (   ) Inactifs (25)  ( • ) Tous (98)                       │
│ 98 collaborateurs (actifs et inactifs)                                                 │
│ ┌──────┬────────────────────┬─────────┬──────────────────────────────────┬───────────┐ │
│ │ 1006 │ MEYER Camille      │ RH      │ Responsable formation            │ ○ Inactif │ │
│ │ 1014 │ VINCENT Maxime     │ IT      │ DSI                              │           │ │
│ │ 1015 │ HENRY Claire       │ IT      │ DSI                              │           │ │
│ └──────┴────────────────────┴─────────┴──────────────────────────────────┴───────────┘ │
```

**Ordinateur — bloc « Soldes » d'une fiche** :

```
│ Soldes                                                  │
│ Congés payés (CP) : Non applicable (freelance)          │
│ RTT              : Non applicable (freelance)          │
```

**Téléphone — carte de la liste et bloc « Soldes »** :

```
┌────────────────────────────────┐
│ ┌────────────────────────────┐ │
│ │ MEYER Camille · 1006       │ │
│ │ ○ Inactif                  │ │
│ │ Contrat échu le 28/10/2024 │ │
│ │ RH · Responsable formation │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Soldes                     │ │
│ │ Congés payés (CP) :        │ │
│ │ Non applicable (stagiaire) │ │
│ │ RTT :                      │ │
│ │ Non applicable (stagiaire) │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

- Filtre « Statut » de la liste, **par défaut sur « Actifs »**, rappelé dans le titre (« 73 collaborateurs actifs ») — **Validée (D-024)**. Sur téléphone, le filtre devient une liste déroulante.
- Dans le tableau de bord manager, le solde moyen de l'équipe porte la mention « (hors freelances et stagiaires) ».

---

## 13. Libellés et messages (catalogue complet)

Chaque message dit **ce qui se passe**, **pourquoi**, et **quoi faire**. Les codes M-IMP-xx et M-INC-xx servent au développeur et à testeur-qa ; ils ne s'affichent pas. Les valeurs entre `<…>` sont remplacées par les vraies valeurs.

### 13.1 Fichier refusé (rien n'est importé, la base est inchangée)

| Code | Situation | Message affiché | Règle |
|---|---|---|---|
| M-IMP-01 | Extension autre que .csv | « Seuls les fichiers .csv sont acceptés. « `<nom>` » n'est pas un fichier .csv. Dans Excel, choisissez Fichier › Enregistrer sous › « CSV UTF-8 » ou « CSV (séparateur : point-virgule) », puis déposez le nouveau fichier. » | rgpd §7.1 |
| M-IMP-02 | Plus de 1 Mo | « Fichier trop volumineux : `<taille>` pour 1 Mo maximum. Vérifiez qu'il s'agit bien du fichier des collaborateurs (environ 20 Ko pour 100 personnes) ; s'il contient des onglets ou des images, enregistrez-le de nouveau au format CSV. » | RG-GTA-38 |
| M-IMP-03 | Plus de 5 000 lignes | « Fichier trop long : `<n>` lignes pour 5 000 maximum. Découpez-le en plusieurs fichiers et importez-les l'un après l'autre. » | RG-GTA-38 |
| M-IMP-04 | Contenu non lisible | « Le fichier n'est pas un CSV lisible. Il s'agit peut-être d'un classeur Excel ou d'un PDF renommé en .csv. Ouvrez-le dans Excel et enregistrez-le au format CSV, puis déposez-le de nouveau. » | RG-GTA-04 |
| M-IMP-05 | Vide, ou en-tête seul | « Le fichier ne contient aucun collaborateur : seule la ligne d'en-tête est présente. Vérifiez que vous avez déposé le bon fichier. » (totalement vide : « Le fichier est vide. Vérifiez que vous avez déposé le bon fichier. ») | RG-GTA-04 |
| M-IMP-06 | Colonne(s) obligatoire(s) absente(s) | « Import refusé : colonne obligatoire absente : `email`. Aucun collaborateur n'a été importé ni modifié. Ajoutez cette colonne dans la ligne 1 de votre fichier (le nom doit être écrit exactement ainsi), puis relancez l'import. » — au pluriel : « colonnes obligatoires absentes : `email`, `date_embauche` ». | RG-GTA-07 |
| M-IMP-07 | Aucune colonne reconnue | « Import refusé : aucune colonne n'a été reconnue dans la ligne 1. Le séparateur doit être la virgule ou le point-virgule. Dans Excel, enregistrez le fichier au format « CSV UTF-8 » ou « CSV (séparateur : point-virgule) ». » | RG-GTA-06, 07 |
| M-IMP-08 | Colonne en double | « Import refusé : la colonne `<nom>` apparaît deux fois dans la ligne 1. Supprimez l'une des deux colonnes, puis relancez l'import. » | RG-GTA-07 |
| M-IMP-09 | Import déjà en cours | « Un import est déjà en cours. Réessayez dans quelques instants. Le résultat apparaîtra dans l'historique des imports. » | rgpd §7.1 |
| M-IMP-10 | Erreur technique | « Import interrompu : aucune donnée n'a été enregistrée. Votre base est restée dans l'état d'avant l'import. Relancez l'import ; si le problème se reproduit, signalez-le à l'équipe projet. » | RG-GTA-02 |
| M-IMP-11 | Zéro RH_ADMIN actif après l'import | « Import refusé : après cet import, plus aucun RH_ADMIN ne serait actif et l'application ne pourrait plus être administrée. Aucun collaborateur n'a été importé ni modifié. Vérifiez les colonnes `profil_acces` et `date_fin_contrat`, puis relancez l'import. » | **Validée (D-026, QR-07)**, RG-GTA-39 |
| M-IMP-12 | Aucun fichier choisi | Bouton inactif ; aide sous la zone : « Choisissez d'abord un fichier .csv. » | — |

### 13.2 Ligne rejetée automatiquement — `[X] Rejet` — « Ce qui a été fait » : « Ligne non importée, aucun compte créé. »

| Code | Raison affichée | Règle |
|---|---|---|
| M-IMP-20 | « Valeur obligatoire manquante. À corriger : renseignez `<colonne>`. » | RG-GTA-09 |
| M-IMP-21 | « Ligne malformée : `<n>` champs trouvés, 19 attendus. Il manque ou il y a en trop un séparateur ; une valeur contenant une virgule doit être entre guillemets. » | RG-GTA-08 |
| M-IMP-22 | « Date invalide : `<valeur>` n'existe pas dans le calendrier. À corriger : saisissez une date réelle au format AAAA-MM-JJ ou JJ/MM/AAAA. » | RG-GTA-11 |
| M-IMP-23 | « Date non reconnue : `<valeur>`. Formats acceptés : AAAA-MM-JJ (ex. 2015-09-01) ou JJ/MM/AAAA (ex. 01/09/2015). » | RG-GTA-10, 11 |
| M-IMP-24 | « Identifiant invalide : `<valeur>`. L'identifiant doit être un nombre entier (ex. 1042). » | RG-GTA-12 |
| M-IMP-25 | « Identifiant `<id>` déjà présent ligne `<n>`. À corriger : attribuez un identifiant unique ou supprimez la ligne en double. » | RG-GTA-12 |
| M-IMP-26 | « Adresse e-mail invalide : `<valeur>`. Forme attendue : prenom.nom@entreprise.fr. » | RG-GTA-13 |
| M-IMP-27 | « Adresse déjà utilisée ligne `<n>` (`<id>`). L'e-mail sert d'identifiant de connexion et doit être unique. À corriger : donnez une adresse différente à l'un des deux. » | **Validée (D-013)** |
| M-IMP-28 | (réimport) « Adresse déjà utilisée par le collaborateur `<id>` dans l'application. À corriger : choisissez une autre adresse. » | RG-GTA-28 |
| M-IMP-32 | « Nombre attendu, valeur reçue « `<valeur>` ». À corriger : chiffres uniquement, avec un point décimal (ex. 3200.00 ; 12.5), sans espace ni symbole € ou %. » | RG-GTA-17 |
| M-IMP-35 | « La date de fin de contrat (`<date>`) est antérieure à la date d'embauche (`<date>`). À corriger : vérifiez les deux dates. » | RG-GTA-19 |
| M-IMP-36 | « Valeur trop longue (`<n>` caractères, maximum 255). À corriger : raccourcissez la valeur. » | **Validée (D-026, QR-12)**, RG-GTA-37 |
| M-IMP-37 | « Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @ (protection contre les formules de tableur). À corriger : retirez ce caractère en début de cellule. » | **Validée (D-026, QR-05)**, RG-GTA-36 |

### 13.3 Ligne en incohérence — `[?] Incohérence` — « Ce qui a été fait » : « En attente de décision RH (pas de compte ; fiche existante non modifiée). ▸ Traiter »

| Code | Raison affichée | Proposition | Règle |
|---|---|---|---|
| M-IMP-29 | « Type de contrat « `<valeur>` » non autorisé. Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance. » | — | **Validée (D-016, D-025)**, RG-GTA-14 |
| M-IMP-30 | « Profil d'accès « `<valeur>` » non autorisé. Valeurs autorisées : RH_ADMIN, MANAGER, COLLABORATEUR. » | — | **Validée (D-025)**, RG-GTA-14 |
| M-IMP-31 | « Code service « `<valeur>` » non autorisé. Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT. » | — | **Validée (D-016)**, RG-GTA-15 |
| M-IMP-33 | « Taux de temps de travail hors limites : `<valeur>`. Attendu : entre 0 et 1 (ex. 0.8 pour 80 %, 1.0 pour un temps plein). » | Si entre 1 et 100 : « `<valeur>` → `<valeur ÷ 100>` ? » | **Validée (D-022, D-028)**, RG-GTA-18 |
| M-IMP-34 | « Salaire brut mensuel nul ou négatif : `<valeur>` » (valeur masquée hors écran de fin d'import et dans la liste des incohérences) | — | **Validée (D-022)**, RG-GTA-18 |
| M-IMP-44 | « Manager `<id>` introuvable (aucun collaborateur ne porte cet identifiant). » | — | **Validée (D-025)**, RG-GTA-22 |

### 13.4 Ligne importée avec avertissement — `[!] Avertissement`

| Code | Raison affichée | « Ce qui a été fait » | Règle |
|---|---|---|---|
| M-IMP-40 | « Contrat échu le `<date>`. » | « Importé comme inactif (historique). Ne peut pas se connecter. » | **Validée (D-004, D-024)** |
| M-IMP-41 | « Embauche à venir le `<date>`. » | « Importé comme inactif jusqu'à cette date. » | RG-GTA-26 |
| M-IMP-42 | « Manager `<id>` inactif (contrat échu le `<date>`). » | « Importé ; rattachement à `<id>` conservé. Équipe suivie par le premier manager actif au-dessus : `<id>`. » | **Validée (D-024)** |
| M-IMP-43 | « Aucun manager renseigné. » | « Importé sans manager. Absences et entretiens traités par le RH_ADMIN désigné pour le service `<code>`. » | **Validée (D-012, D-023, D-029)** |
| M-IMP-45 | « Le collaborateur est indiqué comme son propre manager. » | « Importé sans manager. » | RG-GTA-22 |
| M-IMP-46 | « Boucle hiérarchique détectée : `<id A>` → `<id B>` → `<id A>`. » | « Lien vers le manager supprimé pour cette ligne. À corriger : vérifiez la colonne id_manager. » | RG-GTA-22 |
| M-IMP-47 | « Le manager `<id>` n'a pas le profil MANAGER : il ne pourra pas valider les absences. » | « Importé ; profil inchangé. » | RG-GTA-25 |
| M-IMP-48 | « Freelance : soldes du fichier ignorés (CP `<x>` j ; RTT `<y>` j). » | « Importé ; soldes affichés « Non applicable (freelance) ». » | **Validée (D-008)** |
| M-IMP-66 | « Stagiaire : soldes du fichier ignorés (CP `<x>` j ; RTT `<y>` j). » | « Importé ; soldes affichés « Non applicable (stagiaire) ». » | **Validée (D-021)**, RG-GTA-43 |
| M-IMP-49 | « CDD sans date de fin de contrat. » (ou « Stage sans… ») | « Importé. À compléter dans le fichier au prochain import. » | RG-GTA-21 |
| M-IMP-50 | « Date de fin renseignée pour un `<CDI / Alternance / Freelance>` : à vérifier. » | « Importé ; la date est conservée et compte pour le statut. » | RG-GTA-21 |
| M-IMP-51 | « Âge à l'embauche inférieur à 16 ans : vérifiez la date de naissance et la date d'embauche. » | « Importé. » | RG-GTA-20 |
| M-IMP-52 | « Solde `<CP / RTT>` négatif : `<valeur>` j. » | « Importé avec ce solde (visible du collaborateur et de son manager). » | **Validée (D-017)** |
| M-IMP-53 | (réimport) « Solde CP du fichier (`<x>`) différent du solde dans l'application (`<y>`). » | « Solde non modifié : c'est l'application qui fait foi après le premier import. » | **Validée (D-015)** |
| M-IMP-54 | (réimport) « Profil d'accès modifié : `<ancien>` → `<nouveau>`. » | « Mis à jour ; les droits changent dès la prochaine action de la personne. » | rgpd §3 |
| M-IMP-55 | (réimport) « Salaire modifié. » (sans montant) | « Mis à jour ; anciens et nouveaux montants dans le journal des modifications. » | rgpd §3 |
| M-IMP-56 | (en tête du rapport) « Cet import modifie votre propre fiche (`<id>`) : `<champs modifiés>`. » | « Mis à jour ; modification tracée. » | **Validée (D-026, QR-06)** |
| M-IMP-67 | « Classification « `<valeur>` » non reconnue : catégorie non déterminée (période d'essai non calculable). » | « Importé ; catégorie « Non déterminée ». » | RG-GTA-42 |
| M-IMP-68 | « Manager `<id>` en attente de décision RH (incohérence). » | « Importé ; absences et entretiens traités par le RH_ADMIN désigné pour le service `<code>` en attendant. » | **Validée (D-036, R-03)**, RG-GTA-35 |
| M-IMP-57 | Global : « Colonne facultative absente : `<colonne>`. » | « Import effectué sans cette information. » | RG-GTA-07 |
| M-IMP-58 | Global : « Colonne non reconnue, ignorée : `<colonne>`. » | « Cette colonne n'a pas été lue. » | RG-GTA-07 |
| M-IMP-59 | Information (réimport) : « `<n>` collaborateurs présents dans l'application sont absents du fichier. » | « Ni supprimés ni désactivés. ▸ Voir la liste » | RG-GTA-28 |

Les avertissements globaux (M-IMP-57 à 59) s'affichent avec « Ligne : 1 (en-tête) » ou « — », identifiant « — ».

### 13.5 Conversions — `[i] Conversion` (bloc 1 du rapport)

| Code | Message | Règle |
|---|---|---|
| M-IMP-60 | « Accents : fichier Excel Windows (Windows-1252) converti en UTF-8. » | **Validée (D-002)** |
| M-IMP-61 | « Séparateur : point-virgule converti en virgule. » | **Validée (D-002)** |
| M-IMP-62 | « Dates : `<n>` dates converties du format JJ/MM/AAAA au format AAAA-MM-JJ (`<a>` dates de naissance, `<b>` dates d'embauche, `<c>` dates de fin de contrat). » | **Validée (D-002)** |
| M-IMP-63 | « Nombres : `<n>` nombres à virgule décimale convertis (ex. 12,5 → 12.5). » | RG-GTA-06 |
| M-IMP-64 | « Intitulés de poste : `<n>` intitulés corrigés (liste fermée de 14 correspondances). Ex. « Directeurtrice général » → « Directeur ou directrice général(e) ». ▸ Voir le détail » | **Validée (D-034)**, RG-GTA-41 |
| M-IMP-65 | « Aucune conversion : votre fichier était déjà au format attendu. » | — |

### 13.6 Écran « Incohérences à traiter »

Voir §6.10 (M-INC-01 à M-INC-16) et les messages de confirmation du §6.9.

### 13.7 Libellés des écrans

| Élément | Libellé retenu | Libellés à éviter |
|---|---|---|
| Rubriques de menu | « Administration › Import des collaborateurs » ; « Incohérences à traiter (`<n>`) » ; « Historique des imports » ; « Historique des rejets » | « Upload », « Anomalies », « Admin », « Quarantaine » |
| Bouton sur la liste des collaborateurs | « Importer un fichier CSV » | « Uploader » |
| Bouton principal de l'import | « Lancer l'import » ; confirmation : « Confirmer l'import » | « Valider » (réservé aux demandes d'absence et aux incohérences), « Submit » |
| Après rapport | « Importer un fichier corrigé » ; « Voir les collaborateurs importés » ; « Traiter les incohérences » | « Recommencer » |
| Statuts d'un import | **Terminé** / **Refusé** / **Interrompu** (+ « Import en cours ») | « Succès », « Échec » |
| Niveaux d'anomalie | **Rejet** / **Incohérence** / **Avertissement** / **Conversion** | « Erreur bloquante », « Warning » |
| Statuts d'une ligne en incohérence | **En attente** / **Validée** / **Rejetée** / **Remplacée** | « Pending », « Bloquée » |
| Types de l'historique des rejets | « Rejet automatique » ; « Rejet manuel (après incohérence) » ; « Validée après correction » ; « Remplacée par un réimport » | — |
| Boutons de décision | « Accepter la conversion » / « Refuser la conversion » ; « Corriger et valider » ; « Rejeter la ligne » ; dans les fenêtres : « Valider la ligne » / « Rejeter la ligne » / « Annuler » | « OK », « Supprimer », « Ignorer » |
| Motifs de rejet | « Erreur de saisie dans le fichier » ; « Personne inconnue » ; « Doublon » ; « Autre » | — |
| Comparaison | « Valeur actuelle » / « Valeur du fichier » / « Nouvelle valeur » | « Ancienne / nouvelle donnée » |
| Compteurs | Lignes lues ; Importées (créés / mis à jour / sans changement) ; Rejetées ; En incohérence ; Avertissements (sur `<n>` lignes) | « Records », « Insertions » |
| Statut du collaborateur | **Actif** / **Inactif** (badge « Inactif ») | « Désactivé », « Archivé » |
| Soldes non applicables | « Non applicable (freelance) » ; « Non applicable (stagiaire) » | « 0 », « N/A », « — » |
| Personne | « collaborateur » | « utilisateur », « employé », « ressource » |
| Valeur vide | « (vide) » | « null », case blanche |
| Valeur masquée | « valeur masquée (salaire) », « valeur masquée (date de naissance) » ; bouton « Afficher » / « Masquer » | « *** » seul |
| Refus d'accès | « Accès refusé » | « Erreur 403 », « Forbidden », « Page introuvable » |

---

## 14. Questions tranchées

**Toutes les questions de cette maquette sont tranchées** (validation de l'équipe le 17/11/2026, D-039). Les questions de design de la version précédente (Q-05, Q-UX-01 à Q-UX-10) l'avaient été par D-027, D-034, et Q-UX-10 par déduction de D-012, D-023, D-024. Les dernières questions sont tranchées comme suit ; la maquette applique la réponse retenue.

| N° | Question | Partie de la maquette concernée | Réponse retenue | Décision |
|---|---|---|---|---|
| **QR-13 / R-05** (rgpd, rh-metier) | Un RH_ADMIN peut-il traiter une ligne en incohérence qui concerne **sa propre fiche** ? | §6.2, §6.7, §9 (mention « concerne votre propre fiche », bouton « Consulter », aucun bouton d'action) | **Non** : un autre RH_ADMIN actif la traite. | **Validée (D-036, point 1)** |
| **QR-14** (rgpd) | Salaire et date de naissance **masqués par défaut avec un bouton « Afficher »** dans le détail ? | §6.4 à §6.8 | Oui, partout (ordinateur et téléphone). | **Validée (D-038, point 12)** |
| **QR-17 / R-08** (rgpd, rh-metier) | **Motif obligatoire** dans une liste de 4 pour un rejet, commentaire facultatif de 255 caractères (aussi pour une validation) ? | §6.9, §7 | Oui. | **Validée (D-036, point 6)** |
| **R-07** (rh-metier) | Seules les **colonnes en cause** sont modifiables ; une valeur inconnue n'est **jamais** gardée ; pour un collaborateur en base, **toute** la ligne attend la décision ; un réimport **remplace** la ligne en attente. | §6.4 à §6.6 (lecture seule, listes fermées), §6.9 (texte « toutes les colonnes qui changent »), §7 (type « Remplacée ») | Oui aux 4 points. | **Validée (D-036, points 2 à 5)** |
| **R-03** (rh-metier) | **Subordonnés** d'un manager dont la ligne est en incohérence : importés, et avertissement avant le rejet du manager ? | §6.9 (encadré « ce rejet laisse N collaborateurs sans manager »), M-IMP-68 | Oui (option A). | **Validée (D-036, point 7)** |
| **R-04** (rh-metier) | Taux saisi « 80% » : même proposition de conversion que « 80 » ? | §6.6 (seul le texte « Valeur du fichier : 80% » change) | Oui. | **Validée (D-037, point 10)** |
| **Tout RH_ADMIN actif** (rgpd §10.2) | **Tout RH_ADMIN actif** traite toutes les incohérences (D-029 non étendu à l'import) ? | §6.2 (la liste montre toutes les lignes à chaque RH_ADMIN) | Oui. | **Validée (D-036, point 8)** |
| **QR-16** (rgpd) | Expiration de session après **30 minutes** sans activité ? | §10.2 (le message ne cite pas la durée ; il pourra dire « après 30 minutes sans activité ») | Oui, 30 minutes. | **Validée (D-038, point 14)** |
| **Q-UX-11** (ux-ui) | La bannière « Incohérences à traiter » est-elle **non fermable** tant qu'il reste des lignes (alors que celle des rejets est fermable, D-027) ? | §9 | **Non fermable** : une ligne en attente bloque l'arrivée d'une personne (pas de compte) ; l'alerte reste visible jusqu'à la décision. | **Validée (D-040)** |
| **Q-UX-12** (ux-ui) | Après « Accepter la conversion », peut-on **revenir** sur ce choix avant de valider la ligne (lien « Changer ») ? | §6.6 | Oui, tant que la ligne n'est pas validée (rien n'est définitif avant « Valider la ligne »). La trace correspondante est à préciser par rgpd-securite (INC-04 parle d'une trace « conversion acceptée »). | **Validée (D-040)** |

Questions **sans effet sur ces écrans**, également tranchées (pour mémoire) : R-02 (rejet des formules limité aux colonnes de texte, D-037 point 9), R-06 (table des catégories, D-037 point 11), QR-15 (durées de conservation en production, D-038 point 13).

---

## 15. Points d'attention pour le développeur

1. **Rien n'est protégé par le masquage du menu** : chaque page (import, rapport, historiques, liste et détail des incohérences) et chaque service (import, accepter/refuser la conversion, valider, rejeter) vérifie sur le serveur le rôle **RH_ADMIN actif**, relu en base à chaque action. Page « Accès refusé » identique que la ressource existe ou non.
2. **Tout texte venant du fichier ou saisi** (noms, intitulés, nom du fichier, valeurs fautives, motif, commentaire) est affiché **comme du texte**, jamais interprété.
3. **Masquage** : salaire et date de naissance en clair **uniquement** sur l'écran de fin d'import ; « valeur masquée » dans l'historique des imports, l'historique des rejets et la liste des incohérences ; masqués par défaut dans le détail, révélés par « Afficher » sans rechargement de page et sans les mettre dans l'adresse. Aucune valeur sensible dans l'adresse ni dans le titre de l'onglet.
4. **Identifiant non modifiable** et **colonnes hors cause en lecture seule** : le serveur relit l'identifiant dans la ligne en base et ignore toute autre colonne envoyée.
5. **Conversion du taux** : le navigateur envoie seulement « accepter » ; le serveur applique sa propre proposition.
6. **Décision atomique** : une seule validation ou un seul rejet par ligne, même en cas de double clic ou de deux RH_ADMIN simultanés (M-INC-01). Désactiver aussi le bouton au premier clic.
7. **Revalidation complète** à la validation (formats, 255 caractères, formules, e-mail unique, manager existant et sans boucle, zéro RH_ADMIN) ; si un contrôle de rejet automatique échoue, la ligne est rejetée et M-INC-14 s'affiche.
8. **Compteurs calculés, pas recopiés** : testeur-qa comparera au fichier remis : 100 lus / 98 importés (73 actifs, 25 inactifs) / 2 rejetés (lignes 39 et 101) / 0 en incohérence / 61 avertissements sur 48 lignes / 226 dates / 22 intitulés corrigés. Le numéro de ligne est la ligne physique du fichier (en-tête = ligne 1).
9. **Compteur du menu et bannière** : calculés côté serveur et envoyés **seulement** à un RH_ADMIN actif ; la bannière disparaît dès la dernière décision.
10. **Téléphone** : en dessous de 1024 px, tableaux → cartes ; aucun défilement horizontal dès 360 px ; boutons d'au moins 44 px ; boutons « Corriger et valider » et « Rejeter la ligne » séparés ; fenêtres de confirmation en plein écran ; « Se déconnecter » toujours dans le menu ; pages de données personnelles non gardées en mémoire par le navigateur après déconnexion (CT-INC-19). Mêmes services et mêmes contrôles que sur ordinateur.
11. **Accessibilité** : niveaux en texte + symbole ; filtres = vrais boutons ou listes ; libellé visible pour chaque champ ; champs obligatoires marqués « * » **et** annoncés ; erreurs reliées à leur champ, focus placé sur la première erreur ; changements d'état annoncés ; contraste d'au moins 4,5 pour 1.
12. **Jeu de test** : l'écran « Incohérences à traiter » ne peut être montré qu'avec une copie de test (§6.1), à préparer par testeur-qa dans `docs/recette/` ; le fichier remis ne doit jamais être modifié. Prévoir ce jeu pour la démo si l'équipe veut montrer cet écran au jury.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 17/11/2026 | Création. Statut « Proposée ». | agent ux-ui |
| 17/11/2026 | Version finale après l'arbitrage de l'Équipe 4 (D-012 à D-035) : choix tranchés passés en « Validée (D-xxx) », variantes non retenues supprimées ; compteurs finaux de rh-metier (61 avertissements, 22 intitulés corrigés, compteur « en incohérence ») ; nouvel écran « Incohérences à traiter » (liste, détail, décisions, messages) et historique des rejets, en version ordinateur et téléphone ; bannières d'accueil du RH_ADMIN ; badges « Inactif », « Non applicable (freelance) », « Non applicable (stagiaire) » ; version téléphone de chaque écran (D-035) ; résumé « Écrans de ce lot » pour L1 ; questions restantes limitées à celles encore ouvertes. | agent ux-ui |
| 17/11/2026 | **Version validée par l'équipe** (D-039, avec D-036, D-037, D-038, D-040) : toutes les mentions « Proposée » passées en « Validée (D-xxx) » ; section 14 marquée comme tranchée ; en-tête « Statut du document » mis à jour. Aucun changement sur le fond. | agent ux-ui |
