# Maquette — Recherche de collaborateur, liste et fiche collaborateur

> **Auteur** : agent ux-ui — **Création** : 18/11/2026.
> **Statut** : **Proposée** (étape 3 du circuit, CLAUDE.md §7). **Rien n'est codé** avant la validation de l'équipe (étape 4), à consigner dans `docs/decisions.md`.
> **Décisions prises en compte** : D-006 (ligne hiérarchique), D-024 (inactifs réservés au RH), D-032 (manager inactif : nom seulement), D-035 (téléphone), D-042 (tutoiement, accès refusé), D-052 (recherche début de mot ; tableaux : colonnes redimensionnables, choix des colonnes, filtres ; slogan), D-053 (vues, recherche, export), D-054 (droits proposés par rgpd-securite), D-056 (priorité), **D-057 (la recherche mène uniquement à la fiche : plus de « Dossier » ni de « Poste »)**.
> **Sources** : `docs/regles/rectifications-d053.md` (RG-GTA-95 à 109, **Proposées**) ; `docs/rgpd/rectifications-d053.md` §4 et §7 ; `docs/rgpd/matrice-droits.md` partie 10 (REC-01, REC-02, VUE-01 à 03, EXP-01 à 06) et partie 4 ; `docs/charte-graphique.md` ; `docs/maquettes/plan-refonte-jules.md` (R-02, R-07) ; `docs/maquettes/messages-tutoiement.md` ; CDC §5.1, §5.2, §11.
> **Numérotation des écrans** : **R-11 à R-19**, à la suite de R-01 à R-10 du plan de refonte. R-12 à R-16 **précisent et remplacent** R-07 (liste et fiche), qui était une coquille.
> **Données** : celles du fichier fictif. Comptes de démonstration : 1091 et 1093 (RH_ADMIN), 1002 (MANAGER), 1094 (DG), 1004 (COLLABORATEUR).
> **Dépendance à signaler** : les règles de la **liste et de la fiche** (numéros RG-GTA-44 à 49, réservés) ne sont **pas encore écrites**. Tout ce qui les concerne ci-dessous est marqué **hypothèse** et repris dans les questions.

---

## 0. Écrans de ce lot (résumé réutilisable dans L1)

| N° | Écran | Qui le voit | Ce qu'on y fait | Règles |
|---|---|---|---|---|
| R-11 | Accueil : barre « Chercher un collaborateur » | RH_ADMIN, MANAGER (**jamais** le COLLABORATEUR) | Taper le début d'un nom, prénom, poste ou identifiant | RG-GTA-100, 101 |
| R-12 | Résultats au fil de la saisie (et tous ses états) | RH_ADMIN, MANAGER | Choisir une personne ; voir « Aucun résultat. » ; attendre ; réessayer | RG-GTA-102 ; REC-01 |
| R-13 | Liste des collaborateurs (tableau interactif) | RH_ADMIN, MANAGER | Trier, filtrer par colonne, choisir et redimensionner les colonnes, exporter | CDC §5.2 ; RG-GTA-104 à 106 |
| R-14 | Liste en cartes (sous 1024 px) | RH_ADMIN, MANAGER | Mêmes actions, sans défilement horizontal | D-035 |
| R-15 | Fiche collaborateur (ordinateur) | Tous, selon le périmètre | Lire l'identité, le service, le manager, le contrat | CDC §5.2 ; RG-GTA-103 |
| R-16 | Fiche collaborateur (téléphone) | Tous, selon le périmètre | Idem, en blocs empilés | D-035 |
| R-17 | Export Excel (bouton et avertissement) | RH_ADMIN, MANAGER | Exporter ce qui est affiché | RG-GTA-104 à 109 |
| R-18 | Indicateur permanent de la vue active | RH_ADMIN, MANAGER (si au moins 2 vues) | Savoir « en tant que quoi » je regarde | RG-GTA-95 à 99 |
| R-19 | Messages d'erreur et accès refusé | Tous | Comprendre et savoir quoi faire | P-07, D-042 |

**Trois idées à retenir pour L1** :
1. **On ne trouve que ce qu'on a le droit de voir** : un manager qui cherche une personne hors de son équipe obtient la même réponse que pour une personne qui n'existe pas (« Aucun résultat. »).
2. **Une recherche, une fiche** : taper, cliquer sur une personne, lire sa fiche. Pas de rubriques en plus (D-057).
3. **Les données sensibles restent discrètes** : ni salaire ni date de naissance dans la recherche, la liste ou l'export ; sur la fiche, selon le rôle et masqués par défaut.

---

## 1. Principes de conception

| Principe | Application | Source |
|---|---|---|
| Aucune recherche pour un COLLABORATEUR | Pas de champ, pas de loupe, pas de lien grisé, ni sur l'accueil ni ailleurs. Même un RH_ADMIN ou un MANAGER **en vue collaborateur** n'a pas de barre de recherche. | CDC §5.1 ; RG-GTA-100 pt 3 |
| Le périmètre est calculé par le serveur | L'écran ne reçoit que les résultats demandés, jamais l'annuaire. | RG-GTA-100 pt 4 ; PV-04 |
| Réponse neutre | « Aucun résultat. » est **le même** pour : personne absente, hors périmètre, inactif (manager). Pas de compteur « dont N masqués ». | rgpd §4.3 |
| Rien de personnel dans l'adresse ni le titre de l'onglet | Le texte tapé, les filtres, les colonnes ne sont **jamais** dans l'adresse. Titre d'onglet : « Collaborateurs — jules. », « Fiche collaborateur — jules. ». | RJ-10 |
| Information jamais portée par la seule couleur | Badges « Inactif » et « Toi » en texte ; tri indiqué par une flèche **et** « trié par nom, croissant » pour les lecteurs d'écran ; vue active écrite en toutes lettres. | CDC §11 |
| Ordinateur et téléphone | ≥ 1024 px : tableau. < 1024 px (tablette verticale comprise) : cartes, barre du bas, aucun défilement horizontal de la page. | D-035, QJ-15 |
| Jules | **Aucun grand Jules** sur la fiche (données personnelles) ni dans la liste déroulante des résultats. Un grand Jules au plus sur la liste (carte-astuce non métier) et sur l'accueil (Hero existant). | Charte §5.2, plan règle 2 |
| Tutoiement | Tous les textes ; messages = « ce qui se passe + quoi faire ». | D-042 |
| Pas d'état mémorisé par personne en base | Largeurs et choix de colonnes : voir question QF-08. | RJ-01, D-042 |

Légende des maquettes : `[ Bouton ]`, `[____]` champ, `▸` lien, `▾` menu, `[v ...]` liste déroulante, `[x]` case cochée, `[ ]` case vide, `○` badge, `*` obligatoire.

---

## 2. Parcours par rôle

### 2.1 RH_ADMIN (ex. 1091, Isabelle LEFEVRE)

| Étape | Ce qu'elle voit | Ce qu'elle fait |
|---|---|---|
| 1. Connexion | Écran de connexion avec le slogan « Trouve-toi un Jules. L'assistant RH sur qui compter. » | Se connecte ; arrive en **Vue RH** (RG-GTA-97) |
| 2. Accueil | Bannières d'alerte (incohérences, dernier import avec rejets), puis Jules « Salut Isabelle ! », puis la barre **« Chercher un collaborateur »** | Tape « fon » |
| 3. Résultats | Au plus 8 personnes, par début de mot, avec la case « Inclure les inactifs » | Clique sur « FONTAINE Christophe » ou tape Entrée |
| 4. Fiche | Fiche de 1004 : identité, service, manager, contrat ; salaire et date de naissance masqués avec « Afficher » (hypothèse) | Clique sur le nom du manager (lien) ou revient aux résultats |
| 5. Liste | Menu « Collaborateurs » : 73 actifs ; filtres par colonne | Filtre « Service : IT », choisit les colonnes, clique « Exporter en Excel » |
| 6. Vue | Si elle a une équipe (copie de test), un indicateur et un sélecteur de vue | Bascule vers « Vue collaborateur » : la barre de recherche disparaît |

### 2.2 MANAGER (ex. 1002)

| Étape | Ce qu'il voit | Ce qu'il fait |
|---|---|---|
| 1. Accueil | Barre « Chercher un collaborateur » (pas de case « Inclure les inactifs ») | Tape « chr » |
| 2. Résultats | Seulement des personnes **actives** de **sa ligne hiérarchique** + lui-même (mention « Toi ») | Ouvre la fiche de 1004 |
| 3. Fiche | Identité, service, manager, contrat ; **ni salaire ni date de naissance** (hypothèse) | Lit, revient |
| 4. Hors ligne | Cherche « meyer » (1001, hors de sa ligne) : « Aucun résultat. » | Comprend sans savoir si la personne existe |
| 5. Liste | « Équipe » : sa ligne, actifs, colonnes limitées ; export limité aux colonnes courantes | — |
| 6. Vues | « Vue manager » / « Vue collaborateur » (sélecteur) | En « Vue collaborateur » : plus de recherche, seulement sa fiche |

### 2.3 COLLABORATEUR (ex. 1004)

| Étape | Ce qu'il voit | Ce qu'il fait |
|---|---|---|
| 1. Accueil | **Aucune barre de recherche**, aucune liste | — |
| 2. « Moi » | Sa propre fiche (identité, service, manager, contrat ; sa rémunération et sa date de naissance masquées par défaut : hypothèse QF-07) | Consulte |
| 3. Adresse d'une autre fiche tapée à la main (ex. celle de 1005) | « Oups, cette page n'est pas pour toi. » — **identique** pour une fiche qui n'existe pas (9999) | Retourne à son accueil |

### 2.4 Schéma

```
Accueil (RH_ADMIN, MANAGER)
   │  tape ≥ 2 caractères
   ▼
Résultats (≤ 8)  ── « Aucun résultat. » ──► (même réponse : absent, hors périmètre, inactif pour un manager)
   │ clic / Entrée                    └─► « Voir tous les résultats » ──► Liste déjà filtrée
   ▼
Fiche collaborateur  (une seule page, pas d'onglets)
   ├─► ▸ nom du manager ──► fiche du manager (sauf manager inactif : nom seul, sans lien)
   └─► ◄ Retour (aux résultats ou à la liste)

Chaque ouverture de fiche : le serveur recontrôle le périmètre (lien ≠ droit).
```

---

## 3. R-11 — Accueil : barre « Chercher un collaborateur »

**Emplacement** (ordinateur) : sous les bannières d'alerte et le bandeau Jules, **avant** les stories, pleine largeur de la colonne centrale (640 px au plus). **Téléphone** : sous le bandeau Jules compact, avant les stories ; le bandeau reste inchangé.

### 3.1 Ordinateur — RH_ADMIN (état de repos)

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ jules.                                   [ Isabelle LEFEVRE · RH_ADMIN ▾ ]                   │
├───────────────────────┬──────────────────────────────────────────────────────────────────────┤
│ Accueil               │ [!] 6 lignes d'import attendent une décision…  [ Traiter ]           │
│ Collaborateurs        │                                                                      │
│ Absences              │ ┌──────────────────────────────────────────────────────────────────┐ │
│ Administration        │ │ Salut Isabelle !                                    (Jules coucou)│ │
│                       │ └──────────────────────────────────────────────────────────────────┘ │
│                       │                                                                      │
│                       │ Chercher un collaborateur                                            │
│                       │ ┌──────────────────────────────────────────────────────────────┐     │
│                       │ │ 🔍 [ Nom, prénom, poste, identifiant ou e-mail      ]  [/]  │     │
│                       │ └──────────────────────────────────────────────────────────────┘     │
│                       │ [ ] Inclure les inactifs                                             │
│                       │                                                                      │
│                       │ (stories, rappels, etc.)                                             │
│ Jules te conseille    │                                                                      │
└───────────────────────┴──────────────────────────────────────────────────────────────────────┘
```

- **Libellé visible** « Chercher un collaborateur » au-dessus du champ (jamais seulement un placeholder). Texte d'aide dans le champ : « Nom, prénom, poste, identifiant ou e-mail » pour le **RH_ADMIN** ; « Nom, prénom, poste ou identifiant » pour le **MANAGER** (l'e-mail n'est pas cherchable par lui, QD-11).
- Raccourci clavier **« / »** : place le curseur dans la barre (rappelé par la pastille [/] à droite, masquée sur téléphone). Tout est faisable sans souris.
- Case **« Inclure les inactifs »** : **RH_ADMIN seulement** (QRS-01, D-024). Pour le MANAGER, la case **n'existe pas** (pas même grisée).
- Décochée par défaut à chaque visite (rien n'est mémorisé).
- Un seul bouton principal par écran : ici il n'y en a pas ; la recherche se fait à la saisie, avec un bouton loupe pour valider au clavier ou au toucher.

### 3.2 Ordinateur — MANAGER

Identique, **sans** la case « Inclure les inactifs », aide « Nom, prénom, poste ou identifiant ».

### 3.3 COLLABORATEUR (et toute personne en « Vue collaborateur »)

Aucune barre. L'accueil est celui de R-02 (variante COLLABORATEUR) : « Salut Christophe ! Ton solde : … ». **Aucun libellé, loupe ni espace réservé** à la recherche.

### 3.4 Téléphone (390 px) — RH_ADMIN

```
┌────────────────────────────────┐
│ (JA) jules.          IL ▾      │
├────────────────────────────────┤
│ [!] 6 lignes attendent une     │
│     décision.     [ Traiter ]  │
│ Salut Isabelle !   (Jules)     │
│                                │
│ Chercher un collaborateur      │
│ ┌────────────────────────────┐ │
│ │ 🔍 Nom, poste, identifiant…│ │
│ └────────────────────────────┘ │
│ [ ] Inclure les inactifs       │
│                                │
│ (stories, rappels)             │
│ Projet M2 SIRH 2026-2027 ·     │
│ données fictives               │
├────────────────────────────────┤
│ Accueil Agenda Équipe  Admin   │
└────────────────────────────────┘
```

- Champ de 48 px de haut ; case de 44 × 44 px (zone tactile) ; clavier « recherche » sur mobile avec bouton « Rechercher ».
- Le placeholder raccourci (« Nom, poste, identifiant… ») est complété par une **aide sous le champ** dite aux lecteurs d'écran avec la liste complète des champs.

### 3.5 Accessibilité de la barre

Champ de type « combobox » : rôle annoncé, liste associée, `Échap` ferme, `↓ ↑` parcourent, `Entrée` ouvre la fiche surlignée, `Tab` sort de la liste. Le nombre de résultats est annoncé **une fois** à l'arrêt de la frappe (« 3 résultats »), jamais à chaque lettre. Contour de focus terracotta 2 px.

---

## 4. R-12 — Résultats au fil de la saisie et états

**Comportement** (RG-GTA-101, 102 ; rgpd §4.3) :
- Correspondance sur le **début des mots** (nom, prénom, poste, identifiant ; e-mail avant le « @ » pour le RH_ADMIN seulement), sans tenir compte des majuscules ni des accents ; plusieurs mots = tous doivent correspondre.
- **2 caractères minimum** pour un texte ; **1 caractère accepté** si c'est un chiffre (identifiant). **50 caractères au plus**.
- La requête part **300 ms** après la dernière frappe (pas à chaque lettre).
- **8 suggestions affichées** au plus (**plafond du serveur : 10**, jamais plus), puis un lien « Voir tous les résultats » qui ouvre la **liste** déjà filtrée (même périmètre). Ordre : identifiant exact, puis nom, puis prénom.
- Chaque ligne : **NOM Prénom** (la partie qui correspond est en gras **et** soulignée légèrement), poste, service, identifiant. **Rien d'autre** : ni e-mail, ni salaire, ni date de naissance, ni solde, ni manager.

### 4.1 États — ordinateur (RH_ADMIN)

**a) Saisie trop courte (1 caractère)** :
```
│ 🔍 [ f                                              ]                      │
│ Tape au moins 2 caractères.                                                │
```
(Un chiffre seul, « 1 », lance la recherche d'identifiant.)

**b) Chargement** (après 300 ms) :
```
│ 🔍 [ fon                                            ]                      │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ ◌ Je cherche…                                                          │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
```
Texte annoncé aux lecteurs d'écran ; pas de grand Jules ici. Si la réponse tarde plus de 5 s : « Ça prend plus de temps que prévu… » puis, au bout de 15 s, l'état Erreur (e).

**c) Résultats** :
```
│ 🔍 [ fon                                            ]                      │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ (FC)  FONTAINE Christophe                                  1004        │ │
│ │       Chargé de recrutement · RH                                       │ │
│ │ ─────────────────────────────────────────────────────────────────────  │ │
│ │ (FN)  FONTANEL Nadia                                       1033        │ │
│ │       Comptable · COMPTA                                               │ │
│ │ ─────────────────────────────────────────────────────────────────────  │ │
│ │ ▸ Voir tous les résultats                                              │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
│ 2 résultats                                                                │
```
*(« FONTANEL Nadia » est une personne d'exemple pour montrer plusieurs lignes ; les vrais résultats viennent du fichier.)*

- Avatars = initiales sur fond poudré (pas de photo, RJ-11).
- Un homonyme se distingue par le poste et l'identifiant.
- **Avec « Inclure les inactifs »** cochée : la ligne d'un inactif porte le badge **« ○ Inactif »** (texte, neutre).
- **Pour le MANAGER** : sa propre ligne porte le badge « Toi ».

**d) Aucun résultat** (même écran pour : absent, hors périmètre, inactif pour un manager) :
```
│ 🔍 [ meyer                                          ]                      │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ Aucun résultat.                                                        │ │
│ │ Tu peux chercher par le début d'un nom, d'un prénom ou d'un poste.     │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
```
La seconde phrase est **identique dans tous les cas** : elle ne laisse **jamais** deviner la raison. Aucun « dans ton périmètre », aucun compteur masqué (question QF-04).

**e) Limite atteinte** (plus de 10 correspondances) :
```
│ │ … (8 lignes) …                                                          │ │
│ │ Précise ta recherche pour voir plus.                                    │ │
│ │ ▸ Voir tous les résultats                                               │ │
```

**f) Erreur de connexion ou du serveur** :
```
│ │ [X] La recherche n'a pas pu aboutir (connexion interrompue).           │ │
│ │     Vérifie ta connexion, puis réessaie.        [ Réessayer ]          │ │
```
Ton neutre (pas d'« Oups » sur des données de personnes). Ne se ferme pas toute seule. Aucun code technique.

**g) Limite de débit** (plus de 60 recherches par minute) :
```
│ │ [i] Trop de recherches. Réessaie dans un instant.                      │ │
```
Message neutre ; le champ reste actif ; la frappe suivante est ignorée 10 secondes environ (valeur à fixer avec le développeur, sans conséquence sur le droit).

**h) Session expirée** : message M-CNX-07 « Ta session a expiré. Reconnecte-toi pour continuer. », retour à la connexion.

**i) Vue ou droits changés** : « Ta vue a changé. Recharge la page. » ou « Tes droits ont changé. Tu es passé(e) en vue … » (RG-GTA-99) ; aucun résultat de l'ancienne vue ne reste affiché.

**j) Personne non autorisée à chercher (COLLABORATEUR, appel direct)** : « Oups, cette page n'est pas pour toi. » (D-042) — jamais visible en usage normal puisque le champ n'existe pas.

### 4.2 Téléphone

```
┌────────────────────────────────┐
│ Chercher un collaborateur      │
│ ┌────────────────────────────┐ │
│ │ 🔍 fon                  ✕  │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ (FC) FONTAINE Christophe   │ │
│ │      Chargé de recrutement │ │
│ │      RH · 1004             │ │
│ ├────────────────────────────┤ │
│ │ (FN) FONTANEL Nadia        │ │
│ │      Comptable             │ │
│ │      COMPTA · 1033         │ │
│ ├────────────────────────────┤ │
│ │ ▸ Voir tous les résultats  │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

- Panneau sous le champ, pleine largeur, lignes d'au moins 56 px ; bouton ✕ (« Effacer ») de 44 px ; la barre du bas se masque quand le clavier est ouvert.
- Les mêmes états (a à j) s'affichent en carte pleine largeur ; textes identiques.
- Aucune ligne n'est tronquée de façon à masquer « Inactif » ou « Toi ».

---

## 5. R-13 — Liste des collaborateurs (ordinateur)

**Accès** : menu « Collaborateurs » (RH_ADMIN) ou « Équipe » (MANAGER). **Titre de l'onglet** : « Collaborateurs — jules. ». **Adresse** sans filtre, tri ni texte.

**Principe** : **un seul tableau interactif commun** aux deux rôles ; seuls changent le périmètre (RG-GTA-96), les colonnes autorisées et la présence du filtre « Statut ».

### 5.1 RH_ADMIN, Vue RH

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ Collaborateurs · 73 actifs          [ Importer un fichier CSV ]  [ Exporter en Excel ]       │
│ [ Colonnes ▾ ]  [ Rétablir l'affichage ]                      Filtres actifs : Service IT ✕ │
│ ┌──────┬──────────────┬────────────┬──────────────────────┬───────┬────────────┬──────────┐  │
│ │ ID  ▲│ Nom        ⇅ │ Prénom   ⇅ │ Poste              ⇅ │Service│ Contrat    │ Statut   │  │
│ │[__1_]│[ ______ ]    │[ ______ ]  │[ ____________ ]      │[v IT ]│[v Tous ]   │[v Actifs]│  │
│ ├──────┼──────────────┼────────────┼──────────────────────┼───────┼────────────┼──────────┤  │
│ │ 1014 │ VINCENT      │ Maxime     │ DSI                  │ IT    │ CDI        │          │  │
│ │ 1015 │ HENRY        │ Claire     │ DSI                  │ IT    │ Freelance  │          │  │
│ │ …    │              │            │                      │       │            │          │  │
│ └──────┴──────────────┴────────────┴──────────────────────┴───────┴────────────┴──────────┘  │
│ 1 à 25 sur 12                                         [ ◄ Précédent ]  Page 1  [ Suivant ► ] │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Ligne de filtres sous les en-têtes** : un champ **par colonne** (texte = début de mot ; liste pour Service, Contrat, Statut). Chaque champ a un **libellé accessible** (« Filtrer la colonne Poste »).
- **Filtres actifs** rappelés en puces avec « ✕ » (« Service : IT ») **et** compteur dans le titre. Le filtre « Statut » est **réservé au RH_ADMIN** et **sur « Actifs » par défaut**, rappelé dans le titre (« 73 actifs ») (D-024).
- **Jamais de filtre ni de colonne** sur le salaire, la date de naissance, le profil d'accès ni les motifs d'absence (rgpd §4.2). Ces colonnes n'existent pas dans le sélecteur.
- **Tri** : clic sur l'en-tête (↑ croissant, ↓ décroissant, ⇅ non trié) ; **tri par défaut : nom A → Z** (question QF-13). Le tri actif est dit en toutes lettres aux lecteurs d'écran.
- **Pagination** : 25 lignes par page (CDC §5.2).
- Le bouton **« Importer un fichier CSV »** reste réservé au RH_ADMIN et à la Vue RH (déjà validé).
- Ligne cliquable **et** lien sur le nom : ouvre la fiche (R-15).

### 5.2 Choix des colonnes

```
[ Colonnes ▾ ]
┌──────────────────────────────────┐
│ Colonnes à afficher              │
│ [x] Identifiant   [x] Nom        │
│ [x] Prénom        [x] Poste      │
│ [x] Service       [x] Contrat    │
│ [x] Statut        [ ] E-mail     │
│ [ ] Date d'embauche              │
│ [ ] Fin de contrat               │
│ [ ] Taux de temps de travail     │
│ [ ] Catégorie                    │
│ [ ] Manager                      │
│ [ ] Solde CP     [ ] Solde RTT   │
│ [ ] Niveau de formation          │
│ [ ] Compétences clés             │
│ [ Rétablir les colonnes par défaut ] │
└──────────────────────────────────┘
```

- Cases à cocher natives, ouvrables au clavier ; **Nom est toujours affiché** (case cochée et inactive, avec le texte « obligatoire »).
- **Colonnes proposées au RH_ADMIN** (liste fermée, RG-GTA-106 + rgpd §5.2) : Identifiant, Nom, Prénom, E-mail, Poste, Service, Type de contrat, Catégorie, Taux de temps de travail, Statut, Date d'embauche, Date de fin de contrat, Manager, Solde CP, Solde RTT, Niveau de formation, Compétences clés. **Jamais** : salaire, date de naissance, âge, profil d'accès.
- **Colonnes proposées au MANAGER** (hypothèse, QF-01) : Identifiant, Nom, Prénom, Poste, Service, Type de contrat, Date d'embauche, Manager, Solde CP, Solde RTT. **Ni e-mail, ni catégorie, ni taux, ni formation, ni compétences** (colonnes que le serveur refuse, matrice EXP-02). Le choix des colonnes **ne propose que ce que le rôle peut voir**.
- Colonnes par défaut : RH_ADMIN = Identifiant, Nom, Prénom, Poste, Service, Type de contrat, Statut ; MANAGER = Identifiant, Nom, Prénom, Poste, Service, Type de contrat (hypothèse).
- Soldes d'un freelance ou d'un stagiaire : « Non applicable (freelance) » / « Non applicable (stagiaire) » (validé) ; solde négatif : « −2,0 j (négatif) » (validé).

### 5.3 Redimensionner les colonnes

```
│ Nom ⇅        ║ Prénom ⇅     ║ Poste ⇅ ...
               ▲ poignée (curseur ↔ au survol, 12 px de large)
```

- **À la souris** : glisser la poignée à droite de l'en-tête ; double-clic = largeur automatique.
- **Au clavier** (obligatoire) : Tab jusqu'à la poignée (annoncée « Redimensionner la colonne Poste ») ; `←` `→` changent la largeur de 10 px, `Maj + ←/→` de 50 px ; `Début` rétablit la largeur par défaut.
- Largeur minimale 80 px ; **aucun texte important n'est rogné sans infobulle** ; le contenu long revient à la ligne (jamais d'« … » sur « Inactif »).
- Bouton **« Rétablir l'affichage »** : colonnes, largeurs, filtres et tri reviennent aux valeurs par défaut.
- **Persistance** : voir question **QF-08** (recommandation : mémoriser largeurs et choix **dans le navigateur seulement**, sans aucune donnée personnelle ; jamais en base, RJ-01).

### 5.4 Aucune ligne, chargement, erreur

| État | Texte / rendu |
|---|---|
| Chargement | Lignes grises animées (≤ 200 ms, fixes si l'animation est réduite) + « Je charge la liste… » |
| Aucune ligne après filtre | « Aucun collaborateur ne correspond à ces filtres. [ Retirer les filtres ] » |
| Liste vide pour un MANAGER sans équipe active | « Aucun collaborateur dans ton équipe pour le moment. » (RG-GTA-95 pt 3) ; sa propre ligne reste affichée avec « Toi » |
| Erreur | « [X] La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. [ Recharger ] » |
| Accès à la liste en Vue collaborateur | « Oups, cette page n'est pas pour toi. » |

### 5.5 MANAGER, Vue manager (« Équipe »)

```
│ Équipe · 14 collaborateurs actifs                              [ Exporter en Excel ]         │
│ [ Colonnes ▾ ]  [ Rétablir l'affichage ]                                                     │
│ ┌──────┬──────────────┬────────────┬──────────────────────┬───────┬────────────┬──────────┐  │
│ │ ID   │ Nom          │ Prénom     │ Poste                │Service│ Contrat    │          │  │
│ │ 1002 │ ROUX         │ Julie      │ Responsable RH       │ RH    │ CDI        │ ○ Toi    │  │
│ │ 1004 │ FONTAINE     │ Christophe │ Chargé de recrutement│ RH    │ CDI        │          │  │
```

- Pas de filtre « Statut » (jamais d'inactif), pas de bouton « Importer un fichier CSV ».
- Sa propre fiche figure avec le badge « Toi » (D-006).
- Les valeurs sont **à titre d'exemple** : le jeu de données réel décidera des lignes.

---

## 6. R-14 — Liste en cartes (sous 1024 px : tablette verticale et téléphone)

```
┌────────────────────────────────┐
│ ← Collaborateurs · 73 actifs   │
│ [ Filtres (2) ]  [ Colonnes ]  │
│ Filtres : Service IT ✕         │
│ Tri : nom A → Z  [ Changer ]   │
│ ┌────────────────────────────┐ │
│ │ VINCENT Maxime · 1014      │ │
│ │ DSI · IT                   │ │
│ │ CDI                        │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ HENRY Claire · 1015        │ │
│ │ DSI · IT                   │ │
│ │ Freelance                  │ │
│ └────────────────────────────┘ │
│ [ Exporter en Excel ]          │
│ 1 à 25 sur 12  [ Suivant ► ]   │
│ Projet M2 SIRH 2026-2027 ·     │
│ données fictives               │
├────────────────────────────────┤
│ Accueil Agenda Équipe  Admin   │
└────────────────────────────────┘
```

- **« Filtres (2) »** ouvre un panneau plein écran : un champ par colonne filtrable, avec leurs libellés, un bouton principal « Appliquer » et un bouton discret « Tout effacer ».
- **« Colonnes »** devient « Champs affichés sur la carte » (mêmes cases qu'en 5.2) : la carte montre toujours Nom, Prénom et identifiant, puis les champs choisis, l'un sous l'autre.
- **Pas de redimensionnement** sur cartes (sans objet) ; le tri se choisit dans une liste (« Nom A → Z », « Nom Z → A », « Identifiant »…).
- Toute la carte est cliquable (≥ 44 px) ; badges « Inactif » et « Toi » **entiers**.
- Sur **tablette horizontale** (≥ 1024 px) : disposition ordinateur ; en dessous : cartes.

---

## 7. R-15 — Fiche collaborateur (ordinateur)

**Une seule fiche, une seule page, sans onglets ni rubriques annexes** (D-057). **Adresse** : identifiant technique non prévisible (RJ-10) ; titre de l'onglet « Fiche collaborateur — jules. » (jamais le nom). **Aucun Jules.**

### 7.1 Contenu selon le rôle (hypothèses à valider : QF-07)

| Bloc | RH_ADMIN (toute fiche) | MANAGER (fiche de sa ligne, active) | COLLABORATEUR (sa fiche) |
|---|---|---|---|
| En-tête : avatar initiales, NOM Prénom, poste, service, badge **○ Inactif** | Oui (badge si inactif) | Oui (jamais inactif) | Oui |
| **Identité** : identifiant, e-mail | Identifiant + e-mail | Identifiant (e-mail : QF-01) | Identifiant + e-mail |
| **Identité** : **date de naissance** et âge | Date **masquée** + « Afficher » ; âge calculé | **Non affichés** (hypothèse) | Sa date **masquée** + « Afficher » |
| **Poste et service** : intitulé, code service, catégorie | Oui | Intitulé, service | Oui |
| **Manager** : nom + lien vers sa fiche | Oui | Oui ; manager hors périmètre ou inactif : **nom seul, sans lien** (D-032) | Nom ; **lien seulement si** le serveur autorise la fiche (sinon texte) |
| **Contrat** : type, date d'embauche, **ancienneté calculée**, date de fin, taux de temps de travail | Tous | Type, date d'embauche, ancienneté (fin de contrat et taux : QF-07) | Tous |
| **Soldes** CP et RTT | Oui | Oui (visibles du manager, D-017) | Oui |
| **Rémunération** : salaire brut mensuel | **Masqué** + « Afficher » | **Non affiché** | Son salaire **masqué** + « Afficher » (QF-07) |
| Niveau de formation, compétences clés | Oui | Non (hypothèse) | Oui |
| Profil d'accès | Oui (RH) | Non | Non |

> Le CDC (§5.2) dit « tous les champs du CSV de façon lisible » ; la matrice laisse **ouverte** la part visible par le manager (salaire, date de naissance). La maquette applique la **recommandation la plus prudente** (minimisation) et attend la décision.

### 7.2 RH_ADMIN — fiche de 1004

```
┌──────────────────────────────────────────────────────────────────────────────────────────────┐
│ ◄ Retour aux résultats          Collaborateurs › Fiche                                       │
│                                                                                              │
│ (FC)  FONTAINE Christophe                                      [ Exporter la fiche en PDF ]  │
│       Chargé de recrutement · Service RH · 1004                                              │
│                                                                                              │
│ ┌─ Identité ───────────────────────────┐  ┌─ Contrat ──────────────────────────────────────┐ │
│ │ Identifiant : 1004                   │  │ Type : CDI                                     │ │
│ │ E-mail : c.fontaine@entreprise.fr    │  │ Embauché le : 01/09/2015                       │ │
│ │ Date de naissance : •••• [Afficher]  │  │ Ancienneté : 11 ans et 3 mois (calculée)       │ │
│ │ Âge : 38 ans (calculé)               │  │ Fin de contrat : (vide)                        │ │
│ └──────────────────────────────────────┘  │ Taux de temps de travail : 100 %               │ │
│ ┌─ Poste et service ───────────────────┐  └────────────────────────────────────────────────┘ │
│ │ Poste : Chargé de recrutement        │  ┌─ Soldes ───────────────────────────────────────┐ │
│ │ Service : RH                         │  │ Congés payés (CP) : 13,4 j                     │ │
│ │ Catégorie : TAM                      │  │ RTT : 4,0 j                                    │ │
│ └──────────────────────────────────────┘  └────────────────────────────────────────────────┘ │
│ ┌─ Manager ────────────────────────────┐  ┌─ Rémunération ─────────────────────────────────┐ │
│ │ ▸ ROUX Julie (1002)                  │  │ Salaire brut mensuel : •••• [Afficher]         │ │
│ └──────────────────────────────────────┘  └────────────────────────────────────────────────┘ │
│ Niveau de formation : …   Compétences clés : …                                               │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```

*(Valeurs d'exemple : seuls l'identifiant, le nom, le poste, les soldes CP 13,4 j et le manager 1002 sont repris de la spécification ; les autres seront ceux du fichier.)*

- **« Afficher » / « Masquer »** : sans recharger la page, **sans mettre la valeur dans l'adresse**, valeur de nouveau masquée en quittant la page (comme D-038). Libellé accessible : « Afficher la date de naissance ».
- **Bouton « Exporter la fiche en PDF »** : proposé seulement si l'équipe le retient (CDC §11 : au moins un PDF) ; **hors du champ de cette maquette** : à confirmer (QF-19). Si retenu, mêmes droits que l'écran.
- Fiche d'un **inactif** (RH_ADMIN seulement) : badge « ○ Inactif — contrat échu le 28/10/2024 » dans l'en-tête, déjà validé (§12 de `import-csv.md`).
- Mention manager inactif : « Manager : Camille MEYER (▸ 1006) — inactif » pour le RH ; « Équipe suivie par : … » (validé).
- **Collaborateur sans manager** : « Manager : aucun. Absences et entretiens traités par le RH_ADMIN désigné pour le service DIR. » (validé).

### 7.3 MANAGER — fiche de 1004

Mêmes blocs, **sans** : date de naissance, âge, salaire, e-mail (QF-01), niveau de formation, compétences clés, profil d'accès. Aucun bouton « Afficher » (rien à révéler). Manager de la personne : lien **seulement si** ce manager appartient à la ligne du MANAGER connecté.

### 7.4 COLLABORATEUR — « Moi »

Même présentation que 7.2 pour **sa** fiche, avec ses propres date de naissance et salaire masqués par défaut (hypothèse QF-07), sans « Retour aux résultats » (il n'y en a pas) : lien « ◄ Retour à mon accueil ». Aucun lien vers la fiche d'une autre personne, sauf son manager **si** le serveur l'autorise.

### 7.5 États de la fiche

| État | Texte |
|---|---|
| Chargement | « Je charge la fiche… » (trame grise des blocs) |
| Accès refusé (hors périmètre, **inexistante**, inactive pour un manager) | **Même page** : « Oups, cette page n'est pas pour toi. » + « Tu n'as pas les droits pour afficher cette page. Si tu penses que c'est une erreur, contacte le service RH. » + « Retour à mon accueil » (M-ACC-01 à 04). Jamais « fiche introuvable » ni « 403 ». |
| Erreur technique | « [X] La fiche n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. [ Recharger ] » |
| Droits ou vue changés pendant la lecture | « Ta vue a changé. Recharge la page. » |
| Valeur absente | « (vide) » (jamais « null » ni case blanche) |

---

## 8. R-16 — Fiche collaborateur (téléphone)

```
┌────────────────────────────────┐
│ ◄ Retour         Fiche         │
├────────────────────────────────┤
│ (FC)                           │
│ FONTAINE Christophe            │
│ Chargé de recrutement          │
│ RH · 1004                      │
│ ┌────────────────────────────┐ │
│ │ Manager                    │ │
│ │ ▸ ROUX Julie (1002)        │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Identité                   │ │
│ │ E-mail : c.fontaine@…      │ │
│ │ Date de naissance :        │ │
│ │ ••••  [ Afficher ]         │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Contrat                    │ │
│ │ CDI · depuis le 01/09/2015 │ │
│ │ Ancienneté : 11 ans 3 mois │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Soldes                     │ │
│ │ Congés payés (CP) : 13,4 j │ │
│ │ RTT : 4,0 j                │ │
│ └────────────────────────────┘ │
│ ┌────────────────────────────┐ │
│ │ Rémunération               │ │
│ │ Salaire brut : ••••        │ │
│ │ [ Afficher ]               │ │
│ └────────────────────────────┘ │
│ Projet M2 SIRH 2026-2027 ·     │
│ données fictives               │
├────────────────────────────────┤
│ Accueil Agenda Équipe  Admin   │
└────────────────────────────────┘
```

- Les **mêmes blocs**, empilés : **Manager d'abord** (accès rapide, 1 toucher), puis Identité, Contrat, Soldes, Rémunération (RH seulement).
- Boutons « Afficher » de 44 px ; valeur remasquée dès que la page est quittée ; pas de donnée réaffichée par « Retour » après déconnexion (CT-INC-19, CT-VUE-08).
- Aucune mention supprimée (« Inactif », « Non applicable… », « (négatif) »).

---

## 9. R-17 — Export Excel (liste)

**Qui** : RH_ADMIN en Vue RH, MANAGER en Vue manager. **Pas de bouton** pour le COLLABORATEUR ni en Vue collaborateur (pas même grisé).

```
Étape 1 : [ Exporter en Excel ]  (dans l'en-tête de la liste)

Étape 2 : fenêtre de confirmation
┌───────────────────────────────────────────────────────────────┐
│ Exporter la liste                                         [×] │
├───────────────────────────────────────────────────────────────┤
│ Tu vas exporter 12 lignes, avec les colonnes affichées :      │
│ Identifiant, Nom, Prénom, Poste, Service, Type de contrat.    │
│                                                               │
│ [i] Ce fichier contient des données personnelles. Ne le       │
│     transmets pas par e-mail et supprime-le dès que tu n'en   │
│     as plus besoin.                                           │
│                                                               │
│ Le salaire et la date de naissance ne sont jamais exportés.   │
│                                                               │
│                           [ Annuler ]   [ Exporter ]          │
└───────────────────────────────────────────────────────────────┘
```

- Focus sur « Annuler » ; Échap ferme. Nom du fichier proposé : `sirh_collaborateurs_2026-12-15_14h30.xlsx` (RG-GTA-108 ; aucun nom, filtre ni texte de recherche).
- L'export reprend **les filtres, le tri et les colonnes affichés**, **toutes les pages**.
- Messages : « Trop de lignes : affine ta recherche ou tes filtres. » (au-delà de 5 000) · « Aucune ligne à exporter. » (bouton inactif quand la liste est vide) · « Trop d'exports pour le moment. Réessaie dans quelques minutes. » (5 par 10 minutes) · « Colonne non disponible. » (rare, appel anormal : rien n'est exporté) · « Tu n'as pas les droits pour faire cette action. Si tu penses que c'est une erreur, contacte le service RH. » (M-ACC-05).
- **Téléphone** : fenêtre en plein écran, boutons pleins largeur empilés (« Exporter » puis « Annuler »).
- Succès : toast « C'est prêt : le fichier est téléchargé. » **et** la ligne du fichier dans les téléchargements du navigateur (le toast n'est pas la seule trace).
- Le fichier contient un 2e onglet « Informations » (date, vue, nombre de lignes, « Document confidentiel — données personnelles. Ne pas diffuser. ») : non maquettable, signalé au développeur.

---

## 10. R-18 — Indicateur permanent de la vue active

**Utile seulement si la personne a au moins 2 vues** (RG-GTA-95 pt 4) : MANAGER (manager + collaborateur), RH_ADMIN (RH + collaborateur, + manager si équipe). Un COLLABORATEUR n'a qu'**une vue** : **rien ne s'affiche** (pas d'indicateur inutile).

### 10.1 Ordinateur

```
│ jules.      [ ● Vue RH ]            [ Isabelle LEFEVRE · RH_ADMIN ▾ ]                        │
```

- **Pastille « Vue RH » / « Vue manager » / « Vue collaborateur »** dans l'en-tête, **toujours visible**, à côté du bloc nom + rôle. Forme : icône + **texte** + liseré de couleur sous l'en-tête (une couleur par vue **et** le mot : jamais la couleur seule).
- Cliquer sur la pastille ouvre le **sélecteur** (hypothèse de maquette, **la bascule n'est pas codée dans ce lot**) :

```
┌───────────────────────────┐
│ Changer de vue            │
│ ( • ) Vue RH              │
│ (   ) Vue manager         │   ← présente seulement si la personne a une équipe active
│ (   ) Vue collaborateur   │
│ Ta vue change ce que tu   │
│ vois, jamais tes droits.  │
└───────────────────────────┘
```

- **Libellés** : « Vue RH », « Vue manager », « Vue collaborateur » (noms à valider, QF-11). La vue **non autorisée n'apparaît pas** (pas de ligne grisée).
- En **Vue collaborateur**, la pastille et le liseré **restent affichés** : c'est ce qui rappelle pourquoi la recherche et la liste ont disparu. Texte d'aide discret sur l'accueil : « Tu es en Vue collaborateur : tu vois seulement ta fiche. »
- Au changement : rechargement complet de la page, **aucune donnée de la vue précédente** ne reste à l'écran ; un formulaire non enregistré est signalé avant de quitter : « Tu as des modifications non enregistrées. Veux-tu vraiment changer de vue ? [ Rester ] [ Changer de vue ] ».

### 10.2 Téléphone

```
│ (JA) jules.   [ Vue RH ]   IL ▾ │
```

- Pastille compacte dans l'en-tête ; le sélecteur s'ouvre en **panneau plein écran** (boutons de 48 px). Dans la barre du bas, rien ne change.

### 10.3 Messages

| Situation | Message |
|---|---|
| Vue demandée non autorisée | « Cette vue n'est pas disponible pour toi. » |
| Vue obsolète (autre onglet, rôle changé) | « Ta vue a changé. Recharge la page. » |
| Droits modifiés pendant la session | « Tes droits ont changé. Tu es passé(e) en vue … » |
| MANAGER sans équipe en Vue manager | « Aucun collaborateur dans ton équipe pour le moment. » |
| Action RH tentée en Vue collaborateur | « Tu n'as pas les droits pour faire cette action. Si tu penses que c'est une erreur, contacte le service RH. » |

**Remarque** : le **valideur** d'une absence ne dépend pas de la vue (RG-GTA-72) : le message d'accueil d'un manager en Vue collaborateur peut dire « Des demandes t'attendent en Vue manager » (nombre seulement, QD-10 option B acceptable) : **hypothèse**, non retenue sans réponse.

---

## 11. R-19 — Messages d'erreur : récapitulatif

| Situation | Message (tutoiement) | Qui |
|---|---|---|
| Recherche < 2 caractères | « Tape au moins 2 caractères. » | RH, MANAGER |
| Aucun résultat (toutes causes) | « Aucun résultat. » | RH, MANAGER |
| Plus de 10 correspondances | « Précise ta recherche pour voir plus. » | RH, MANAGER |
| Trop de recherches | « Trop de recherches. Réessaie dans un instant. » | RH, MANAGER |
| Recherche échouée | « La recherche n'a pas pu aboutir (connexion interrompue). Vérifie ta connexion, puis réessaie. » | RH, MANAGER |
| Fiche hors périmètre, inexistante ou inactive (manager) | « Oups, cette page n'est pas pour toi. » + « Tu n'as pas les droits pour afficher cette page. Si tu penses que c'est une erreur, contacte le service RH. » | Tous |
| Recherche ou liste appelée sans droit | Même page « Accès refusé » (ou toast M-ACC-05 pour une action) | COLLABORATEUR |
| Liste sans résultat après filtre | « Aucun collaborateur ne correspond à ces filtres. » | RH, MANAGER |
| Liste en erreur | « La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. » | RH, MANAGER |
| Export trop long | « Trop de lignes : affine ta recherche ou tes filtres. » | RH, MANAGER |
| Export vide | « Aucune ligne à exporter. » | RH, MANAGER |
| Trop d'exports | « Trop d'exports pour le moment. Réessaie dans quelques minutes. » | RH, MANAGER |
| Session expirée | « Ta session a expiré. Reconnecte-toi pour continuer. » | Tous |
| Compte devenu inactif | « Ta session a été fermée car ton compte n'est plus actif. Contacte le service RH. » | Tous |

Aucun message ne contient « 403 », « 404 », « null », « requête », « jeton ».

---

## 12. Libellés et vocabulaire

| Élément | Libellé retenu | À éviter |
|---|---|---|
| Barre de l'accueil | « Chercher un collaborateur » | « Rechercher un utilisateur », « Search » |
| Case RH | « Inclure les inactifs » | « Archivés », « Désactivés » |
| Suggestions | « Voir tous les résultats » | « Plus… » |
| Liste (RH) / (manager) | « Collaborateurs » / « Équipe » | « Employés », « Annuaire » |
| Boutons de liste | « Colonnes », « Rétablir l'affichage », « Filtres », « Exporter en Excel », « Importer un fichier CSV » | « Export XLS », « Uploader » |
| Statut | « Actifs », « Inactifs », « Tous » ; badge « ○ Inactif » | « Désactivé » |
| Sa propre ligne (manager) | « ○ Toi » | « Moi-même » |
| Fiche | « Fiche collaborateur » ; blocs « Identité », « Poste et service », « Manager », « Contrat », « Soldes », « Rémunération » | « Dossier », « Profil » (D-057 : une seule fiche) |
| Valeurs sensibles | « •••• » + bouton « Afficher » / « Masquer » ; libellé « Salaire brut mensuel », « Date de naissance » | « *** » seul |
| Valeur absente | « (vide) » | « null », « N/A » |
| Vues | « Vue RH », « Vue manager », « Vue collaborateur » | « Mode », « Profil » (confusion avec profil d'accès) |
| Personne | « collaborateur » | « utilisateur », « salarié » dans l'interface |

---

## 13. Accessibilité (récapitulatif)

- Contrastes AA de la charte (texte secondaire `#7A6A61` au minimum ; `#9A8A80` interdit pour une information).
- **Clavier** : barre de recherche (combobox), liste (en-têtes triables = boutons ; poignées de redimensionnement atteignables au clavier), cases de colonnes, fenêtres (focus sur « Annuler »).
- **Lecteurs d'écran** : en-têtes réels de tableau ; tri annoncé ; nombre de résultats annoncé une seule fois ; « Afficher la date de naissance » explicite.
- **Cibles tactiles** ≥ 44 px ; pied de page « Projet M2 SIRH 2026-2027 · données fictives » visible à 390 px au-dessus de la barre du bas.
- Animations ≤ 200 ms, désactivées si l'utilisateur le demande.

---

## 14. Écrans à venir : libellés prêts (correction d'avertissements, hors de ce lot)

La **correction d'un avertissement** (RG-GTA-88 à 94, **Proposée**) n'est **pas maquettée ici** : D-056 donne la priorité à la recherche, à la liste et à la fiche. Libellés déjà fixés pour la suite, à intégrer à `import-csv.md` quand l'équipe validera ces règles :

| Élément | Libellé |
|---|---|
| Boutons et états | « Corriger » ; « À corriger » ; « Information » ; « Corrigé le JJ/MM/AAAA par 10xx » ; « Issu d'une correction » |
| Propre fiche | « Tu ne peux pas corriger ta propre fiche : demande à un autre RH_ADMIN. » (aucun bouton) |
| Concurrence | « Cet avertissement a déjà été corrigé par … le … » ; « Cette fiche a été modifiée depuis. Actualise la page. » |
| Autres refus | « Aucune modification » ; « Champ non modifiable » ; « Cet avertissement ne concerne plus la fiche actuelle » ; « Une date de fin est obligatoire pour un CDD » |
| Confirmation de statut | « Cette correction rendra 1054 inactif (contrat échu le 31/10/2026) et désactivera son compte. » |
| Date de naissance | masquée par défaut avec « Afficher » (D-038) |
| Question en attente | QRA-03 « Confirmer sans modifier » : décision de l'équipe attendue |

Le **sélecteur de vue** (R-18) et le **bouton d'export** (R-17) reprennent les consignes de rgpd-securite §7 ; la liste « corrections » dans l'onglet « Rejets » du « Suivi des imports » est signalée dans `import-csv.md` (mise à jour D-052).

---

## 15. Questions pour l'équipe (avec recommandation)

| N° | Question | Options | Recommandation ux-ui |
|---|---|---|---|
| **QF-01** | **E-mail** : le MANAGER voit-il et cherche-t-il l'e-mail ? rh-metier (RG-GTA-101, 106) dit oui ; rgpd-securite (QD-11, §5.2) dit **non** (RH_ADMIN seulement). | A. RH seulement ; B. aussi le manager | **A** (minimisation). La maquette suit A. |
| **QF-02** | **Minimum de caractères** : RG-GTA-101 pt 5 dit « aucun minimum » ; rgpd (QD-13) et D-056 disent **2** | A. 2 caractères (1 chiffre accepté) ; B. aucun | **A** (limite l'énumération). |
| **QF-03** | **Nombre de résultats** : 8 suggestions (QRS-03) ou 10 maximum (rgpd) ? | A. 8 affichés, plafond serveur 10 ; B. 10 affichés | **A** (lisible sur téléphone) : cohérent avec les deux. |
| **QF-04** | **Message sans résultat** : RG-GTA-102 pt 4 écrit « Aucun collaborateur ne correspond à « … » dans ton périmètre. » ; rgpd veut « Aucun résultat. » | A. « Aucun résultat. » seul + phrase d'aide identique ; B. message long | **A** : « dans ton périmètre » **révèle** qu'un périmètre existe et le texte tapé n'est pas à renvoyer. |
| **QF-05** | **« Voir tous les résultats (N) »** avec un nombre, ou sans ? | A. sans nombre ; B. avec | **A** (rgpd : pas de décompte révélateur). |
| **QF-06** | Transmission du texte tapé à la liste sans le mettre dans l'adresse | A. conservé en mémoire de la page ; B. dans l'adresse | **A** (RJ-10) : à régler par le développeur. |
| **QF-07** | **Champs sensibles de la fiche** (la liste, RG-GTA-44 à 49, n'est pas écrite) : RH_ADMIN voit salaire et date de naissance masqués avec « Afficher » ; MANAGER ne voit ni l'un ni l'autre ; COLLABORATEUR voit les siens masqués ? Fin de contrat et taux visibles du manager ? | A. comme la maquette ; B. manager voit l'âge seul ; C. manager voit tout | **A**. À écrire par rh-metier avant le développement. |
| **QF-08** | **Préférences de tableau** (colonnes, largeurs) | A. mémorisées dans le navigateur, sans donnée personnelle ; B. jamais mémorisées ; C. en base | **A** (pas de base : RJ-01). |
| **QF-09** | **Aperçu latéral** de R-07 au clic sur une ligne | A. supprimé : un clic ouvre la fiche ; B. conservé | **A** (une seule fiche, D-057 ; moins de données affichées). |
| **QF-10** | La barre est sur l'**accueil** seulement. Une loupe dans l'en-tête de toutes les pages ? | A. accueil seulement ; B. loupe partout | **A** (périmètre D-056). |
| **QF-11** | Noms des vues et place du sélecteur | « Vue RH / Vue manager / Vue collaborateur » dans l'en-tête | Valider les mots ; la **bascule** reste à spécifier. |
| **QF-12** | **Tri par défaut** de la liste | A. nom A → Z ; B. identifiant | **A**. |
| **QF-13** | **Pagination** | A. 25 par page (CDC §5.2) ; B. défilement continu | **A**. |
| **QF-14** | **Soldes sur la fiche** : D-057 cite « identité, service, manager, contrat » ; les soldes (déjà validés, §12 de `import-csv.md`) restent-ils sur la fiche ? | A. oui ; B. non | **A** (déjà décidé : D-017, D-008). |
| **QF-15** | **Bouton « Exporter la fiche en PDF »** (CDC §11) | A. oui, plus tard ; B. non | À arbitrer avec le futur PDF. |
| **QF-16** | **Vue manager d'un RH_ADMIN** : aucun RH_ADMIN du fichier remis n'a d'équipe ; la maquette ne se démontre qu'avec une copie de test | — | Préparer la copie de test (testeur-qa). |
| **QF-17** | **Lien du manager** sur la fiche d'un collaborateur : lien seulement si la fiche du manager est autorisée | — | Conforme à D-032 ; à écrire dans RG-GTA-44 à 49. |
| **QF-18** | **« Moi »** : sur ordinateur, l'onglet est fusionné avec « nom + rôle » (D-052) ; sur téléphone, entrée « Moi » de la barre du bas pour MANAGER/COLLABORATEUR, avatar de l'en-tête pour le RH_ADMIN (qui a « Admin ») | — | Valider cette répartition. |
| **QF-19** | Jules sur la liste (carte-astuce non métier du plan R-07) | A. conservé sous le tableau ; B. retiré | **B** si l'équipe veut une liste très sobre ; sinon A. |

### Points qui dépendent des règles de rh-metier (à ajuster par lui)

| Passage de `docs/regles/rectifications-d053.md` | Ajustement attendu (D-057 et conflits constatés) |
|---|---|
| **RG-GTA-100** | Aucun changement de périmètre. Le cas limite « 1002 cherche 1005 » reste valable. Le message cité au critère d'acceptation (« Aucun collaborateur ne correspond à « meyer » dans ton périmètre. ») → « Aucun résultat. » (QF-04). |
| **RG-GTA-101** | Point 1 : e-mail cherchable seulement par le RH_ADMIN (QF-01). Point 5 : **2 caractères minimum** (1 chiffre pour un identifiant) et 50 au plus, pas 255 (QF-02). Cas « s.mey » : réservé au RH_ADMIN. |
| **RG-GTA-102** | Point 2 : plafond serveur **10**, 8 affichées, **« Voir tous les résultats »** sans « (N) » (QF-03, QF-05). Point 4 : message « Aucun résultat. ». Critère « 1002 saisit « 1 » » : 1 chiffre accepté (identifiant). |
| **RG-GTA-103** | **À réécrire entièrement (D-057)** : la recherche ouvre **uniquement la fiche** ; **supprimer** « Dossier » (point 2), « Poste » (point 3, liste des personnes de même poste) et leurs cas limites et critères (poste « Chargé de recrutement », « Responsable sourcing », Maladie dans le dossier). Garder les points 1 (fiche), 4 (contrôle serveur, même refus hors périmètre ou inexistant) et 5 (inactif : fiche réservée au RH_ADMIN, manager inactif sans lien). Retirer QRS-02. |
| **RG-GTA-96** (tableau) | Ligne « Entretiens, candidatures » et « Absences » : sans objet pour la recherche. |
| **RG-GTA-44 à 49** | **À écrire** : colonnes de la liste, tri par défaut, pagination, contenu de la fiche selon le rôle (QF-07), lien du manager (QF-17). |
| **RG-GTA-105 / 106** | Colonnes du manager : retirer l'e-mail si QF-01 = A. |

---

## 16. Points d'attention pour le développeur

1. **Aucun contrôle par masquage** : barre, liste, fiche, export et sélecteur vérifient côté serveur le rôle **réel**, le statut actif et la **vue** à chaque demande ; la fiche recontrôle le périmètre à **chaque ouverture**.
2. **Une seule réponse** pour « hors périmètre », « inexistant » et « inactif (manager) » : mêmes forme, texte et durée, pour la recherche **et** pour la fiche.
3. **Le navigateur ne reçoit jamais l'annuaire** : seulement identifiant, nom, prénom, poste et service (ni e-mail, ni salaire, ni naissance, ni manager, ni solde) pour la recherche.
4. **Texte tapé, filtres, colonnes, tri** : jamais dans l'adresse, le titre de l'onglet ni les journaux techniques.
5. **Valeurs sensibles** : absentes de la réponse du serveur quand le rôle n'y a pas droit (pas seulement cachées à l'écran) ; pour le RH_ADMIN, masquées par défaut et révélées sans mise en cache.
6. **Liste = recherche** : même moteur (début de mot), mêmes colonnes autorisées ; export recalculé par le serveur, jamais depuis le navigateur.
7. **Redimensionnement** : poignée utilisable au clavier ; jamais de texte « Inactif » rogné.
8. **Cartes sous 1024 px** : aucun défilement horizontal, tablette verticale comprise.
9. **Pages sans cache** après déconnexion ou changement de vue (CT-VUE-08).
10. **Chaînes de texte** : tous les libellés de ce document sont à reprendre tels quels ; textes venant des données affichés comme du texte.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création (priorité D-056) : barre de recherche de l'accueil, liste interactive, fiche, vue active, parcours, messages, questions QF-01 à QF-19. Intègre D-057 (recherche → fiche uniquement). Statut « Proposée ». | agent ux-ui |
