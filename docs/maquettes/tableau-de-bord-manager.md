# Maquette — Tableau de bord manager (socle GTA, CDC §5.4)

> **Auteur** : agent ux-ui — **Création** : 18/11/2026.
> **Statut du document** : **Proposée** (étape 3 du circuit, CLAUDE.md §7). Rien n'est validé tant que l'équipe n'a pas relu la spécification complète (règles `docs/regles/tableau-de-bord-manager.md`, droits `docs/rgpd/tableau-de-bord-manager.md`, cette maquette) et consigné son accord dans `docs/decisions.md`. **Aucun code avant cet accord (étape 4).**
> **Sources** : CDC §5.1, §5.4, §5.5, §11 ; règles **RG-GTA-114 à 129** (validées par D-066) et questions QTB-01 à 09 ; droits : matrice partie 11 (TBM-01 à 14), consignes ux-ui §10, risques R-TB-01 à 11, questions **QTR-01 à 03** (Q-21, non encore tranchées) ; maquettes existantes : `absences.md` (A-05 ancêtre de cet écran, A-07 demandes, A-08 refus, A-09 agenda, catalogue M-ABS), `recherche-collaborateurs.md` (R-11 recherche d'accueil, R-17 export, R-18 pastille de vue), `corrections-vues-export.md` (C-39 à C-44, M-VUE, M-EXP), `messages-tutoiement.md` (M-ACC, M-CNX) ; charte `docs/charte-graphique.md` ; décisions D-006, D-017, D-024, D-031, D-035, D-042, D-044, D-051, D-053 à D-066.
> **Numérotation** : écrans **TB-01 à TB-13** ; messages **M-TDB-01 et suivants** ; questions **QTD-01 et suivantes**. (« A-05 » reste le numéro historique de l'accueil manager dans `absences.md` ; cette maquette le **complète et le remplace sur le contenu des blocs** — voir QTD-10, section 17.)
> **Valeurs affichées** : sauf mention *(exemple)*, ce sont les vraies valeurs attendues avec le fichier fictif `docs/donnees/collaborateurs.csv` importé, le **mardi 15/12/2026**, pour **1002 (Adrien FRANCOIS)** après l'envoi du CP de 1004 (14/12) et de 1009 (15/12), et une RTT validée de 1010 le vendredi 18/12. Variante longue : **1094 (François PERRIN)**.
> **Ce que cette maquette ne redessine pas** : la carte de demande, la fenêtre de refus et les toasts (A-07, A-08, M-ABS-26 à 42), la fenêtre d'export (C-43, C-44, M-EXP), la pastille de vue (C-39, C-40), la recherche d'accueil (R-11). Ils sont **réutilisés tels quels** et seulement référencés.

---

## 0. Écrans de ce lot (résumé réutilisable dans L1)

Tous les écrans existent en **deux dispositions** : **ordinateur** (≥ 1024 px : écran 13 pouces, tablette à l'horizontale) et **téléphone** (< 1024 px : tablette à la verticale, téléphone dès 360 px ; maquettes à **390 px**), sans défilement horizontal de la page (D-035).

| N° | Écran | Qui le voit | Ce qu'on y fait | Règles |
|---|---|---|---|---|
| **TB-01** | Tableau de bord manager, **ordinateur** (vue d'ensemble, 1002) | MANAGER, RH_ADMIN qui a une équipe (vue manager) | Lire les alertes, traiter les demandes, voir les absences et les chiffres de l'équipe | RG-GTA-114, 118 à 122, 126 |
| **TB-02** | Même écran, **téléphone 390 px** et tablette verticale | idem | Idem, en cartes empilées | D-035 |
| **TB-03** | Bloc **Alertes** (variantes) | idem | Voir ce qui demande une action, sans clic | RG-GTA-118 |
| **TB-04** | Bloc **Demandes à valider** (réutilise A-07 / A-08) | idem (valideur) | Valider, refuser avec motif | RG-GTA-119 |
| **TB-05** | **Filtre de périmètre** « Mes équipes / Toute ma ligne hiérarchique » | MANAGER dont les deux périmètres diffèrent (1094) | Élargir ou resserrer les chiffres | RG-GTA-115 |
| **TB-06** | Bloc **Effectif** | idem | Savoir combien de personnes sont comptées | RG-GTA-117 |
| **TB-07** | Bloc **Qui est absent cette semaine ?** (+ navigation de semaine) | idem | Voir les absents, changer de semaine, exporter | RG-GTA-120, 125 |
| **TB-08** | Bloc **Jours d'absence du mois** (3 lignes, 67 lignes) | idem | Voir le total par collaborateur, exporter | RG-GTA-121, 125 |
| **TB-09** | Bloc **Solde moyen de l'équipe** | idem | Lire les moyennes CP et RTT | RG-GTA-122 |
| **TB-10** | **Export Excel** des deux tableaux (variantes de C-43) | idem | Lire l'avertissement, exporter | RG-GTA-125 ; C-42 à C-44 |
| **TB-11** | **Équipe vide** | MANAGER sans personne active dans sa ligne | Comprendre pourquoi il n'y a rien | RG-GTA-124 |
| **TB-12** | **Chargement, erreurs par bloc, session expirée** | idem | Comprendre et réessayer | RG-GTA-126 ; M-ABS-91 |
| **TB-13** | **Accès refusé** | COLLABORATEUR, vue collaborateur, RH_ADMIN sans équipe | Comprendre sans rien apprendre sur les autres | RG-GTA-114, 98 |

**Trois idées à retenir pour L1** :
1. **Tout ce qui demande une action est en haut, sans clic** : les demandes en attente (avec leur plus ancienne date d'envoi) et les soldes négatifs. Le manager décide **en voyant le décompte** (durée, solde avant et après), jamais « à l'aveugle ».
2. **« Absent(e) » pour tout le monde, sans exception** : aucune couleur, icône, tri, filtre ni compteur ne distingue un type d'absence d'un autre. Un manager attentif peut déduire une maladie par élimination ; l'application, elle, ne lui donne **jamais** la cause (choix à valoriser en soutenance : un total cohérent avec la liste plutôt qu'un masquage qui aurait révélé l'arrêt par la différence).
3. **Le serveur calcule, l'écran affiche** : périmètre, semaine, mois, totaux et moyennes sont calculés à chaque affichage ; rien n'est mémorisé d'une connexion à l'autre.

---

## 1. Principes de conception propres à ce tableau de bord

| Principe | Application | Source |
|---|---|---|
| **Agir avant de regarder** | Ordre de la page : bonjour + alertes → demandes à valider → chiffres de l'équipe. Une personne pressée n'a pas à défiler pour trouver ce qu'on attend d'elle | CDC §11 (alertes dès la connexion) |
| **Décider en voyant** | « Valider » n'existe que sur une carte qui montre durée, solde avant / après et alerte de solde. Pas de case à cocher, pas de « Tout valider » | RG-GTA-119 ; RJ-08 |
| **Un seul nombre pour une chose** | La bannière, le menu « Absences et congés (2) », la story et la liste portent **le même nombre**, mis à jour ensemble après chaque décision | RG-GTA-126 pt 3 |
| **« Absent(e) », rien d'autre** | Même fond, même bordure, même icône, même mot pour toutes les absences ; aucun mot qui évoque la santé (« arrêt », « retour prévu », « rétablissement ») ; aucun compteur « dont… » | RG-GTA-123 ; rgpd §10 pt 1 |
| **Les chiffres ne sont jamais mis en valeur** | Pas de barre, de jauge, de couleur ou de gras pour un total « élevé » : un manager ne doit pas être guidé vers un indice (risque D-4). Un « 0 j » et un « 12 j » ont **la même apparence** | rgpd §3 (D-4, D-5) |
| **Solde négatif sans reproche** | Ligne d'information **neutre** (fond gris chaud, icône « i », texte). Pas de rouge, pas de point d'exclamation : cela peut venir d'un import ou d'une régularisation, pas d'une faute | rgpd §10 pt 4 |
| **Le périmètre est dit en toutes lettres** | Chaque bloc chiffré rappelle de qui il parle (« ton équipe », « toute ta ligne hiérarchique ») ; le filtre n'existe que s'il change quelque chose | RG-GTA-115 pt 5 |
| **Jamais de nom dans les stories, rappels, notifications** | Seulement des **nombres** ; le détail est à un clic, dans l'application | QTR-02 (recommandation, voir QTD-02) |
| **Rien de sensible dans l'adresse ni l'onglet** | Titre d'onglet « Accueil — jules. » ; l'adresse ne contient que, au plus, une date de semaine et l'une des deux valeurs de périmètre | rgpd §10 pt 7 |
| **Jules** | **Un seul grand Jules** : le JulesHero (ou le JulesState de l'équipe vide). Jules ne dit jamais un type d'absence, un nom en solde négatif ni un motif | Charte §5.2 ; RJ-06 |
| **Tutoiement** | Tous les textes | D-042 |
| **Information jamais portée par la couleur seule** | Icône + mot pour chaque alerte, chaque statut, chaque état de bouton désactivé (avec la raison écrite) | CDC §11 |

---

## 2. Parcours par rôle

### 2.1 MANAGER sur ordinateur (1002, Adrien FRANCOIS) — scénario 5.5, étapes 3 et 4

```
Connexion ─► arrivée directe sur le tableau de bord (Vue manager, RG-GTA-97)
   │ TB-01  1. Il lit « Salut Adrien ! … 2 demandes d'absence à valider. »
   │        2. Alertes : « 2 demandes d'absence attendent ta décision. La plus ancienne a été
   │           envoyée le 14/12/2026. »
   │        3. Demandes à valider : 2 cartes (Christophe, Julie) avec décompte et solde
   │              ├─ Christophe : [Valider] ─► toast « C'est validé ! … » ; la carte disparaît ;
   │              │     compteurs 2 → 1 partout ; « Jours d'absence » de Christophe : 3 j ;
   │              │     moyenne CP : 7,3 → 6,3 j ; « Qui est absent » : Christophe 21/12 au 23/12
   │              │     (si la semaine du 21/12 est affichée)
   │              └─ Julie : alerte « solde insuffisant » ─► [Refuser] ─► fenêtre de motif (A-08)
   │        4. Il lit « Qui est absent cette semaine ? » : Jean ROUSSEL — Absent(e) — 18/12
   │        5. Il passe à la semaine suivante (‹ › ), puis revient à « Cette semaine »
   │        6. Il lit « Jours d'absence en décembre » et « Solde moyen de l'équipe »
   └─ Option : [Exporter en Excel] sur « Qui est absent » ou « Jours d'absence »
              ─► avertissement de confidentialité ─► fichier téléchargé
```

### 2.2 MANAGER sur téléphone (390 px)

```
Connexion ─► TB-02 (haut de la page)
   1. JulesHero : « Salut Adrien ! 2 demandes d'absence à valider. »
   2. Alerte « 2 demandes d'absence attendent ta décision… » (visible sans défiler)
   3. Cartes de demandes empilées (3 au plus affichées, puis « Voir toutes les demandes (n) »)
        ├─ [Valider] 48 px ─► toast
        └─ [Refuser] ─► fenêtre plein écran (motif)
   4. « Qui est absent cette semaine ? » en cartes ; ‹ Semaine précédente · Semaine suivante ›
   5. « Jours d'absence en décembre ▸ » et « Solde moyen de l'équipe » : cartes repliées
        ▸ ouvre l'écran complet (liste paginée, bouton « Exporter en Excel » sous la liste)
   6. Bande « ▣ Vue manager · Changer ▴ » au-dessus de la barre du bas (C-40)
```

### 2.3 MANAGER avec une ligne plus large que son équipe (1094, François PERRIN)

```
TB-01 / TB-02 + TB-05 : une barre « Afficher : ( • ) Mes équipes ( ) Toute ma ligne hiérarchique »
   par défaut « Mes équipes » (27 personnes) ; un clic sur « Toute ma ligne hiérarchique » recharge
   effectif (67), absents, jours d'absence (67 lignes, paginées), solde moyen et alertes de solde négatif.
   « Demandes à valider » ne change PAS (il ne voit que les demandes dont il est valideur).
   À chaque connexion : retour à « Mes équipes » (rien n'est mémorisé).
```

### 2.4 RH_ADMIN

| Cas | Ce qu'il voit |
|---|---|
| **Sans subordonné actif** (1091, 1093, 1095, 1014, 1015 dans le fichier remis) | Pas de « Vue manager » dans le sélecteur ; adresse tapée à la main : TB-13. Son accueil est la **Vue RH** (import, absences à traiter, y compris la prise en compte d'une Maladie). |
| **Avec au moins une personne active dans sa ligne** (copie de test) | « Vue manager » proposée ; **même écran** que le MANAGER, mêmes blocs, sur **sa ligne seulement**, **sans** « Prendre en compte » une Maladie (cela se fait en Vue RH, A-12). |
| **Tableau de bord RH sur toute l'entreprise** | **Non maquetté** : conditionnel (QTB-04, D-066 : seulement si le temps le permet après le 11/12/2026). Si l'équipe le décide, il reprendra TB-01 sans nouveau composant, avec un filtre de service. |

### 2.5 COLLABORATEUR (1004)

Ni lien, ni bloc, ni ligne grisée : **aucune** trace du tableau de bord. S'il tape l'adresse : TB-13. Son accueil (A-01) montre son solde et ses rappels personnels. En « Vue collaborateur », un manager ou un RH_ADMIN est dans le même cas.

---

## 3. TB-01 — Tableau de bord manager, ordinateur (≥ 1024 px)

Ordre de la page, de haut en bas :

| # | Zone | Composant | Contenu |
|---|---|---|---|
| 1 | En-tête | R-18 / C-39 | Logo, recherche d'accueil (R-11), pastille « ▣ Vue manager ▾ », avatar |
| 2 | Bonjour | JulesHero | « Salut Adrien ! J'ai préparé ta journée : 2 demandes d'absence à valider. » + [Voir les demandes (2)] [Poser un congé] |
| 3 | Stories | rangée d'avatars ronds | **Nombres seulement** : (Jules) · Demandes (2) · Absent(e)s cette semaine (1) |
| 4 | Alertes (TB-03) | bandeau | Jusqu'à 3 alertes, sans clic |
| 5 | Demandes à valider (TB-04) | cartes de demande (A-07) | Titre avec compteur |
| 6 | Périmètre (TB-05) | barre à 2 choix | **Seulement si les deux périmètres diffèrent** |
| 7 | Effectif (TB-06) | bandeau compact | « Ton équipe : 3 personnes dont 3 salariés… » |
| 8 | Absents de la semaine (TB-07) | tableau | + navigation de semaine + [Exporter en Excel] |
| 9 | Jours d'absence du mois (TB-08) | tableau (gauche) | + [Exporter en Excel] |
| 10 | Solde moyen (TB-09) | carte (droite) | CP et RTT |

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ jules.                │ [Chercher un collaborateur… /]            [ ▣ Vue manager ▾ ]  (AF) ▾    │
│                       │ ═════ liseré de la vue ══════════════════════════════════════════════════ │
│ ▌Accueil              │ ┌──────────────────────────────────────────────────────────────────────┐ │
│  Mon équipe           │ │ Mardi 15 décembre                                       ╭──────╮     │ │
│  Absences et congés(2)│ │ Salut Adrien !                                          │ Jules│     │ │
│  Agenda               │ │ J'ai préparé ta journée : 2 demandes d'absence à        │coucou│     │ │
│  Entretiens           │ │ valider.                                                ╰──────╯     │ │
│                       │ │ [ Voir les demandes (2) ]  [ Poser un congé ]                        │ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│                       │  (J)          (AF)                 (◔)                                   │
│                       │  Jules    Demandes (2)       Absent(e)s : 1                              │
│                       │                                                                          │
│                       │ À faire                                                                  │
│                       │ ┌──────────────────────────────────────────────────────────────────────┐ │
│                       │ │ ◷ 2 demandes d'absence attendent ta décision. La plus ancienne a été │ │
│                       │ │   envoyée le 14/12/2026.                          [ Voir les demandes]│ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│                       │                                                                          │
│                       │ Demandes à valider (2)                                                   │
│                       │ ┌──────────────────────────────────────────────────────────────────────┐ │
│                       │ │ CF  Christophe FONTAINE · Congés payés                                │ │
│                       │ │     lun. 21/12 → mer. 23/12/2026 · 3 jours ouvrés                     │ │
│                       │ │     Solde CP 13,4 j → 10,4 j après validation                         │ │
│                       │ │     Envoyée le 14/12/2026 · ▸ Voir qui est absent ces jours-là        │ │
│                       │ │                                         [ Refuser ]  [ Valider ]      │ │
│                       │ ├──────────────────────────────────────────────────────────────────────┤ │
│                       │ │ JF  Julie FONTAINE · Congés payés                                     │ │
│                       │ │     lun. 04/01 → mar. 05/01/2027 · 2 jours ouvrés                     │ │
│                       │ │     Solde CP 1,7 j : insuffisant (−0,3 j)                             │ │
│                       │ │     ⚠ Solde insuffisant : la validation sera refusée. Tu peux        │ │
│                       │ │       refuser la demande avec le motif « Solde insuffisant ».         │ │
│                       │ │                                         [ Refuser ]  [ Valider ]      │ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│                       │                                                                          │
│                       │ Ton équipe : 3 personnes · dont 3 salariés pris en compte dans les soldes│
│                       │                                                                          │
│                       │ Qui est absent cette semaine ?                  [ Exporter en Excel ]    │
│                       │ ‹ Semaine précédente   Du 14 au 20 décembre 2026   Semaine suivante ›    │
│                       │ ┌────────────────────────────┬──────────────────────┬──────────────────┐ │
│                       │ │ Collaborateur              │ Absence              │ Dates            │ │
│                       │ ├────────────────────────────┼──────────────────────┼──────────────────┤ │
│                       │ │ Jean ROUSSEL               │ ▣ Absent(e)          │ 18/12            │ │
│                       │ └────────────────────────────┴──────────────────────┴──────────────────┘ │
│                       │                                                                          │
│                       │ ┌──────────────────────────────────┐ ┌─────────────────────────────────┐ │
│ ┌───────────────────┐ │ │ Jours d'absence en décembre      │ │ Solde moyen de l'équipe         │ │
│ │ Astuce de Jules   │ │ │ Absences validées, jours à venir │ │                                 │ │
│ │ Je t'affiche le   │ │ │ compris.        [Exporter Excel] │ │  CP  7,3 j      RTT  3,4 j      │ │
│ │ décompte avant    │ │ │ Christophe FONTAINE        0 j   │ │ (3 salariés ; freelances et     │ │
│ │ que tu valides.   │ │ │ Julie FONTAINE             0 j   │ │ stagiaires non comptés)         │ │
│ └───────────────────┘ │ │ Jean ROUSSEL               1 j   │ │                                 │ │
│ AF Adrien FRANCOIS    │ └──────────────────────────────────┘ └─────────────────────────────────┘ │
│ [Se déconnecter]      │                                Projet M2 SIRH 2026-2027 · données fictives│
└───────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```

Notes :
- **Pas de sélecteur de périmètre** ici : pour 1002 les deux périmètres donnent 3 personnes (RG-GTA-115 pt 5).
- **Pas de bouton « Semaine | Mois »** (QTB-09 option A) : seule la navigation de semaine existe ; le mois en cours est dans « Jours d'absence ».
- 1008 et 1011 (contrats échus) n'apparaissent **nulle part** ; 1002 lui-même non plus (RG-GTA-116).
- La propre demande d'Adrien (s'il en a une) n'est ni dans la liste, ni dans le compteur, ni dans la bannière (D-031).
- **Disposition à 1280 px** : colonne principale ≈ 900 px, deux colonnes pour « Jours d'absence » et « Solde moyen » (60 / 40). **À 1024 px** (tablette horizontale, 13 pouces étroit) : barre latérale réduite aux icônes et libellés au survol/focus, même ordre ; si la place manque, « Solde moyen » passe **sous** « Jours d'absence » (pleine largeur).

---

## 4. TB-02 — Même écran, téléphone 390 px (et tablette verticale)

```
┌──────────────────────────────────────┐
│ (J) jules.   [Chercher…]  (AF)       │
│ ════ liseré de la vue ═══════════════ │
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Salut Adrien !            ╭────╮ │ │
│ │ 2 demandes d'absence à    │Jules│ │ │
│ │ valider.                  ╰────╯ │ │
│ │ [ Voir les demandes (2) ]        │ │
│ └──────────────────────────────────┘ │
│ (J)   (AF)        (◔)                │
│ Jules Demandes(2) Absent(e)s : 1     │
│                                      │
│ ┌──────────────────────────────────┐ │
│ │ ◷ 2 demandes d'absence attendent │ │
│ │ ta décision. La plus ancienne a  │ │
│ │ été envoyée le 14/12/2026.       │ │
│ └──────────────────────────────────┘ │
│ Demandes à valider (2)               │
│ ┌──────────────────────────────────┐ │
│ │ Christophe FONTAINE              │ │
│ │ Congés payés                     │ │
│ │ lun. 21/12 → mer. 23/12/2026     │ │
│ │ 3 jours ouvrés                   │ │
│ │ Solde CP 13,4 j → 10,4 j         │ │
│ │ [ Refuser ]      [  Valider  ]   │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ Julie FONTAINE                   │ │
│ │ … (alerte de solde insuffisant)  │ │
│ │ [ Refuser ]      [  Valider  ]   │ │
│ └──────────────────────────────────┘ │
│                                      │
│ Ton équipe : 3 personnes             │
│ dont 3 salariés pris en compte dans  │
│ les soldes                           │
│                                      │
│ Qui est absent cette semaine ?       │
│ Du 14 au 20 décembre 2026            │
│ ┌──────────────────────────────────┐ │
│ │ Jean ROUSSEL                     │ │
│ │ ▣ Absent(e) · 18/12              │ │
│ └──────────────────────────────────┘ │
│ [ ‹ Semaine préc. ] [ Semaine suiv. ›]│
│ [ Exporter en Excel ]                │
│                                      │
│ ┌──────────────────────────────────┐ │
│ │ Jours d'absence en décembre   ▸  │ │
│ │ 3 collaborateurs                 │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ Solde moyen de l'équipe          │ │
│ │ CP 7,3 j · RTT 3,4 j             │ │
│ │ (3 salariés ; freelances et      │ │
│ │ stagiaires non comptés)          │ │
│ └──────────────────────────────────┘ │
│ Projet M2 SIRH 2026-2027 · fictives  │
├──────────────────────────────────────┤
│ ▣ Vue manager              Changer ▴ │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ☺ Équipe  ◯ Moi │
└──────────────────────────────────────┘
```

Règles propres au téléphone :
- **Les cartes de demandes sont affichées directement** (conforme à RG-GTA-129 : « sans clic »), **3 au plus**, puis un lien « Voir toutes les demandes (n) » qui mène à A-07. C'est un écart avec A-05 (où elles étaient repliées sous « Voir les demandes ») : voir **QTD-03**.
- « Jours d'absence du mois » est une **carte repliée** (« 3 collaborateurs ▸ ») qui ouvre un **écran plein page** (TB-08) ; **jusqu'à 67 lignes** pour 1094 : liste paginée par 25 (« Afficher 25 de plus »), bouton « Exporter en Excel » **sous la liste**, avant la pagination.
- Le bouton « Exporter en Excel » est **pleine largeur**, 48 px (C-42).
- La navigation de semaine : deux boutons de 48 px, côte à côte, sous la liste.
- **Tablette verticale** (768 px) : même disposition ; cartes de demandes sur **2 colonnes** si la largeur dépasse 720 px.
- Pas de glisser-déposer ni de geste obligatoire ; aucune donnée du tableau de bord n'est conservée après la déconnexion (le bouton « Retour » du navigateur ne ramène aucune donnée).

---

## 5. TB-03 — Bloc « Alertes » (RG-GTA-118)

**Principe** : le bloc **n'existe pas** quand il n'y a rien à signaler (pas de « Aucune alerte » qui occupe la place). Il n'enregistre **aucun état par personne** (pas de « lu / non lu », pas de bouton « Fermer »). Les alertes sont des lignes, pas des fenêtres.

| N° | Alerte | Quand | Rendu |
|---|---|---|---|
| **a** | Demandes en attente | n ≥ 1 demande « En attente » dont il est valideur (hors les siennes, hors Maladie) | Ligne en style **Attention** : `◷` + texte + [Voir les demandes] (descend à TB-04 / ouvre A-07) |
| **b** | Solde insuffisant | Sur la **carte** de chaque demande concernée (pas dans le bandeau) | `⚠` + « Solde CP 1,7 j : insuffisant (−0,3 j) » (RG-GTA-118 pt 2 ; texte de A-07) |
| **c** | Solde négatif dans l'équipe | Un salarié du périmètre choisi a un solde CP ou RTT < 0 | Ligne **neutre** : `ⓘ` + « Solde négatif : Jean ROUSSEL, CP −2,0 j » ; **une ligne par personne et par type** |

**Variante avec les trois alertes** (copie de test : CP de 1010 à −2,0 j) :

```
│ À faire                                                                                      │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ ◷ 2 demandes d'absence attendent ta décision. La plus ancienne a été envoyée le          │ │
│ │   14/12/2026.                                                  [ Voir les demandes ]     │ │
│ │ ⓘ Solde négatif : Jean ROUSSEL, CP −2,0 j                                                │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
```

Règles :
- **Le nombre** de l'alerte « demandes en attente » est **celui de la liste** : la bannière, le menu « Absences et congés (2) », la story « Demandes (2) » et la liste affichent **toujours le même nombre** ; après « Valider » ou « Refuser », tous passent à 1 ensemble, sans recharger (RG-GTA-126). Le menu annonce « Absences et congés, 2 demandes à valider ».
- **Singulier** : « 1 demande d'absence attend ta décision. Elle a été envoyée le 14/12/2026. » (M-TDB-02).
- **Plusieurs soldes négatifs** : **3 lignes** au plus affichées, puis « ▸ Voir les n autres soldes négatifs » qui déplie la suite (voir **QTD-04**).
- **Le périmètre choisi s'applique** à l'alerte « solde négatif » (1094 : absente en « Mes équipes » si la personne est hors de son équipe de valideur, présente en « Toute ma ligne »).
- **Jamais** de nom ni de solde négatif dans une story, un rappel, une notification, le titre de l'onglet ou un export (QTR-02, R-TB-07).
- Un **freelance** ou un **stagiaire** n'a pas de solde : aucune alerte pour eux.
- **Pas de relance** (« en attente depuis plus de 5 jours ») pour le 15/12 : l'alerte donne seulement la date d'envoi de la plus ancienne (QTB-05 option A).
- Les alertes sur les **entretiens** (module C) et les **candidatures** (module B) sont ajoutées **avec ces modules** : le bandeau est prévu pour accueillir de nouvelles lignes, dans la limite d'une zone « À faire » unique.
- `role="status"` pour le bandeau, texte complet lu par les lecteurs d'écran ; icône **et** texte ; jamais la couleur seule.

---

## 6. TB-04 — Bloc « Demandes à valider » (RG-GTA-119)

**Réutilisation** : la carte, les boutons, la fenêtre « Refuser la demande » (A-08), les toasts (M-ABS-26 à 29) et les erreurs (M-ABS-30 à 36) sont **ceux d'A-07**. Ce lot précise seulement ce que le tableau de bord ajoute.

| Sujet | Règle d'affichage |
|---|---|
| **Contenu de la liste** | Demandes « En attente » dont le manager est **le valideur** (ou délégataire), triées par date de début ; **jamais** les siennes ; **jamais** une Maladie ; **indépendant du filtre de périmètre** |
| **Titre** | « Demandes à valider (2) » ; le nombre = celui de la bannière |
| **Carte** | Nom et prénom · type (Congés payés, RTT, Absence non rémunérée, Autre) · dates et demi-journées · durée en jours ouvrés · solde actuel et après validation · alerte de solde · commentaire · [Refuser] [Valider] |
| **Types visibles ici** | Oui : le manager **décide** sur ces demandes et doit savoir de quoi il s'agit. C'est le **seul** endroit du tableau de bord qui nomme un type, et il ne contient **jamais** de Maladie |
| **« Valider »** | Pas de confirmation (D-051). Désactivé dès le 1er clic (« Validation… ») ; toast M-ABS-26 ; la carte disparaît |
| **« Refuser »** | Fenêtre A-08 : motif obligatoire (liste), commentaire (obligatoire si « Autre motif ») ; sans motif, rien n'est enregistré et la carte reste (M-ABS-40) |
| **Après une décision** | La carte disparaît ; le **compteur baisse de 1** partout ; **les blocs « absents », « jours d'absence » et « solde moyen » sont recalculés** ; focus sur la carte suivante (ou sur le titre si plus aucune) |
| **Dernière demande traitée** | Le bloc affiche « Aucune demande à valider pour le moment. » ; le toast M-ABS-29 « Tout est traité ! Plus aucune demande ne t'attend. » (sans nouveau grand Jules : le JulesHero est déjà là) |
| **Liste vide** | « Aucune demande à valider pour le moment. » ; le JulesHero dit « Rien à valider aujourd'hui, profite ! » ; la bannière et la story « Demandes » disparaissent |
| **Demande traitée ailleurs** (délégation, autre valideur) | Au clic : M-ABS-30 « Cette demande a déjà été traitée par … le … à … » + [Actualiser la liste] |
| **Valideur changé** | Au clic : M-ABS-33 « Tu n'es plus le valideur de cette demande… » |
| **Solde insuffisant** | « Valider » reste actif ; le serveur refuse avec M-ABS-31 + bouton [Refuser avec le motif « Solde insuffisant »] qui ouvre A-08 pré-rempli |
| **Plus de 3 cartes** | Ordinateur : toutes les cartes (liste limitée à ce que le manager peut traiter) ; téléphone : 3 + « Voir toutes les demandes (n) » |

```
Après « Valider » sur la carte de Christophe (ordinateur) :
│ Demandes à valider (1)                                                                       │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ JF  Julie FONTAINE · Congés payés … [ Refuser ] [ Valider ]                              │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
│  ✓ C'est validé ! Le solde CP de Christophe passe à 10,4 j. Il le verra dans ses rappels.    │ (toast)
│  À faire : ◷ 1 demande d'absence attend ta décision. Elle a été envoyée le 15/12/2026.       │
│  Jours d'absence en décembre : Christophe FONTAINE 3 j · Solde moyen : CP 6,3 j · RTT 3,4 j  │
```

---

## 7. TB-05 — Filtre de périmètre « Mes équipes / Toute ma ligne hiérarchique » (RG-GTA-115)

**Quand il apparaît** : **uniquement** si « Mes équipes » et « Toute ma ligne hiérarchique » donnent des résultats différents. Dans le fichier remis, c'est le cas de **1094 seul** (27 contre 67). Pour les 14 autres managers (dont 1002), **aucun sélecteur, aucun libellé de périmètre grisé** : l'écran est celui de TB-01.

**Où** : une barre **sous** « Demandes à valider » et **au-dessus** de l'effectif : elle gouverne ce qui est en dessous, et l'on voit tout de suite qu'elle ne touche pas aux demandes.

```
Ordinateur (1094) :
│ Afficher les chiffres de :  ( • ) Mes équipes     (   ) Toute ma ligne hiérarchique           │
│ ⓘ Ce choix ne change pas « Demandes à valider » : tu y vois toujours les demandes que tu dois │
│   traiter toi-même.                                                                           │
│ ─────────────────────────────────────────────────────────────────────────────────────────── │
│ Ton équipe : 27 personnes · dont 25 salariés pris en compte dans les soldes                   │

Après un clic sur « Toute ma ligne hiérarchique » :
│ Afficher les chiffres de :  (   ) Mes équipes     ( • ) Toute ma ligne hiérarchique           │
│ Ta ligne hiérarchique : 67 personnes · dont 61 salariés pris en compte dans les soldes        │
```

```
Téléphone (390 px) : deux grands boutons-choix empilés dans la barre (48 px chacun)
│ Afficher les chiffres de :           │
│ ( • ) Mes équipes                    │
│ (   ) Toute ma ligne hiérarchique    │
│ ⓘ Ce choix ne change pas « Demandes  │
│ à valider ».                         │
```

Règles :
- **Contrôle** : groupe de deux choix exclusifs (boutons radio), jamais une liste déroulante. Libellés : **« Mes équipes »** et **« Toute ma ligne hiérarchique »** (pas de nombre dans le libellé, pour que le serveur n'ait pas à calculer le périmètre non choisi).
- **Au changement** : le serveur **recalcule** les blocs (rien n'est masqué dans le navigateur) ; chaque bloc concerné passe en squelette ; une phrase annoncée aux lecteurs d'écran : « Tu vois maintenant : toute ta ligne hiérarchique (67 personnes). » (M-TDB-13). Le focus **reste** sur le choix cliqué.
- **Titre de chaque bloc chiffré** : un sous-titre rappelle le périmètre : « Mes équipes » ou « Toute ma ligne hiérarchique » (jamais seulement la couleur ou la position de la barre).
- **Erreur au changement** : le choix revient à l'état précédent, et un message dit ce qui se passe (M-TDB-35).
- **Mémoire** : rien n'est mémorisé ; **à chaque connexion** : « Mes équipes » (QTB-01 A). L'adresse peut contenir seulement l'une de ces deux valeurs.
- **Export** : l'export reprend **le périmètre affiché** (C-43 le rappelle : « Périmètre : Mes équipes »).
- **Cas particulier** : un manager qui n'a plus d'équipe → TB-11 ; un manager dont la situation change en cours de session (équipe devenue identique à la ligne) → au prochain affichage, le sélecteur disparaît et l'écran se met à « Mes équipes ».

---

## 8. TB-06 — Bloc « Effectif » (RG-GTA-117)

```
Ordinateur et téléphone (bandeau compact) :
│ ☺ Ton équipe : 3 personnes · dont 3 salariés pris en compte dans les soldes                   │
│ ☺ Ton équipe : 4 personnes · dont 2 salariés pris en compte dans les soldes     (1044)        │
│ ☺ Ton équipe : 2 personnes · dont 1 salarié pris en compte dans les soldes      (1021)        │
│ ☺ Ton équipe : 1 personne · dont 1 salarié pris en compte dans les soldes       (1098)        │
│ ☺ Ton équipe : 2 personnes · dont 0 salarié pris en compte dans les soldes      (cas limite)  │
```

- **Un décompte, rien d'autre** : pas de taux d'absentéisme, pas de pyramide, pas de liste des freelances ou des stagiaires (S-TB-04).
- Le nombre de **salariés** est **le même** que dans « Solde moyen » (le dénominateur) ; les deux ne peuvent jamais différer.
- Le manager **n'est pas compté**. Les inactifs non plus (aucune mention d'« inactifs »).
- Avec le filtre de 1094 : « Ton équipe : 27 personnes … » devient « Ta ligne hiérarchique : 67 personnes … ».
- Accessibilité : `<p>` simple ; pas d'icône porteuse d'information.

---

## 9. TB-07 — Bloc « Qui est absent cette semaine ? » (RG-GTA-120)

### 9.1 Ordinateur

```
│ Qui est absent cette semaine ?                                   [ Exporter en Excel ]       │
│ Mes équipes                                                                                  │
│ [ ‹ Semaine précédente ]   Du 14 au 20 décembre 2026 (cette semaine)   [ Semaine suivante › ]│
│ ┌───────────────────────────────┬──────────────────────┬──────────────────────────────────┐  │
│ │ Collaborateur                 │ Absence              │ Dates                            │  │
│ ├───────────────────────────────┼──────────────────────┼──────────────────────────────────┤  │
│ │ Christophe FONTAINE           │ ▣ Absent(e)          │ 14/12 au 15/12                   │  │
│ │ Jean ROUSSEL                  │ ▣ Absent(e)          │ 18/12                            │  │
│ │ Julie FONTAINE                │ ▣ Absent(e)          │ 24/12 après-midi au 28/12        │  │
│ └───────────────────────────────┴──────────────────────┴──────────────────────────────────┘  │
```
*(Lignes 1 et 3 : exemples des cas limites de RG-GTA-120 ; au 15/12 sans autre donnée, seule la ligne de Jean ROUSSEL s'affiche.)*

- **Une ligne par absence** (deux absences de la même personne dans la semaine = deux lignes). **Tri** : date de début, puis nom. **Aucun** autre critère (ni ancienneté de saisie, ni type).
- **Les dates sont celles de l'absence entière**, pas seulement de la semaine : une absence du 28/12 au 05/01 apparaît, avec « 28/12 au 05/01 », dans la semaine du 28/12 **et** dans celle du 04/01. Une absence qui ne couvre que le week-end n'apparaît pas.
- **Demi-journée** : « 24/12 après-midi au 28/12 », « 21/12 matin ». Rien de plus.
- **Un seul style** pour toutes les lignes : même fond `--jules-surface-2`, même bordure pleine brune, même icône `▣`, même mot « Absent(e) » (composant C-14 d'`absences.md`). **Pas** de variante pour un freelance (« Indisponibilité déclarée » n'apparaît pas ici).
- Ne figurent **que** les absences « Validée » : une demande « En attente » n'y est pas (le lien « Voir qui est absent ces jours-là » de la carte mène à l'agenda A-09, dont la règle est la même).
- **Pas de commentaire, de valideur, de statut ni de date de saisie** : le serveur ne les envoie pas.
- **Lien** discret sous le tableau : « ▸ Voir l'agenda de l'équipe » (A-09) ; le bouton « Exporter en Excel » du tableau de bord et celui de l'agenda sont **le même composant** (C-42).

### 9.2 Navigation de semaine

| Élément | Règle |
|---|---|
| Boutons | « ‹ Semaine précédente » et « Semaine suivante › » (48 px, libellés complets, pas seulement des flèches) |
| Intitulé | « Du 14 au 20 décembre 2026 » + « (cette semaine) » quand c'est la semaine en cours |
| Retour | Quand une autre semaine est affichée : bouton discret « ↺ Revenir à cette semaine » |
| Borne passée | **12 mois en arrière** si QTR-01 est retenue (recommandé) : le bouton « Semaine précédente » devient **inactif** avec le texte « Tu ne peux pas remonter avant le 15/12/2025. » (M-TDB-22) ; à défaut, 01/01/2026 |
| Borne future | 31/12/2027 : « Semaine suivante » inactif avec « Le calendrier s'arrête au 31/12/2027. » (M-TDB-23) |
| Semaine hors bornes ou invalide (adresse modifiée) | On retombe sur la semaine en cours, sans message technique |
| Clavier | `Tab` sur les boutons ; `Entrée` change ; l'intitulé est annoncé (« Semaine du 21 au 27 décembre 2026 ») ; le focus **reste** sur le bouton pressé |
| Mémoire | La semaine n'est **pas** mémorisée d'une connexion à l'autre |

### 9.3 Téléphone

```
│ Qui est absent cette semaine ?       │
│ Mes équipes · Du 14 au 20 déc. 2026  │
│ ┌──────────────────────────────────┐ │
│ │ Jean ROUSSEL                     │ │
│ │ ▣ Absent(e) · 18/12              │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ Julie FONTAINE                   │ │
│ │ ▣ Absent(e) · 24/12 après-midi   │ │
│ │ au 28/12                         │ │
│ └──────────────────────────────────┘ │
│ [ ‹ Semaine préc. ] [ Semaine suiv. ›]│
│ [ Exporter en Excel ]                │
```

### 9.4 États

| État | Rendu |
|---|---|
| Chargement | Squelette de 2 lignes ; l'intitulé de la semaine est déjà affiché |
| **Aucun absent** | « Personne n'est absent(e) cette semaine. » (RG-GTA-124) ; pour une autre semaine : « Personne n'est absent(e) du 21 au 27 décembre 2026. » (+, M-TDB-21) ; bouton d'export **désactivé** avec le texte « Aucune ligne à exporter. » à côté |
| Erreur du bloc | Voir TB-12 |

---

## 10. TB-08 — Bloc « Jours d'absence du mois » (RG-GTA-121)

### 10.1 Ordinateur (1002, 3 lignes)

```
│ Jours d'absence en décembre                                      [ Exporter en Excel ]       │
│ Mes équipes · Absences validées, jours à venir compris.                                      │
│ ┌────────────────────────────────────────────────────────────┬──────────────────────────┐   │
│ │ Collaborateur                                              │ Jours d'absence          │   │
│ ├────────────────────────────────────────────────────────────┼──────────────────────────┤   │
│ │ Christophe FONTAINE                                        │ 0 j                      │   │
│ │ Julie FONTAINE                                             │ 0 j                      │   │
│ │ Jean ROUSSEL                                               │ 1 j                      │   │
│ └────────────────────────────────────────────────────────────┴──────────────────────────┘   │
```

Règles :
- **Une ligne par personne de l'équipe**, **y compris les « 0 j »** ; tri par nom puis prénom ; total en jours ouvrés **au dixième** (« 1,5 j ») ; **tous types additionnés, sans les distinguer** et **sans le dire** (le libellé « tous types » de l'ancien A-05 est **retiré**, voir QTD-06).
- **Seul le total** est affiché : pas de nombre d'absences, pas de détail, pas de date, pas de comparaison avec le mois précédent.
- **Aucune mise en valeur** d'un total élevé : mêmes police, couleur et graisse pour « 0 j » et « 12 j » ; pas de barre ni de tri par valeur (rgpd D-4, D-5).
- **Mois entier**, jours passés **et à venir** (QTB-06 A) ; seuls les jours **compris dans le mois** comptent (QTB-03 A). Pas de navigation de mois (QTB-09 A) : le titre suit le mois en cours (« en décembre », « en janvier »).
- **Même source que la liste des absents** : la somme des jours ouvrés des lignes « Absent(e) » de toutes les semaines du mois donne le total (test CT-TB-14). L'écran ne contient rien qui permette de soustraire un type.
- Lecteurs d'écran : chaque ligne annonce « Jean ROUSSEL, 1 jour d'absence en décembre ».

### 10.2 Longue liste (1094, 67 lignes en « Toute ma ligne hiérarchique »)

```
Ordinateur :
│ Jours d'absence en décembre · Toute ma ligne hiérarchique              [ Exporter en Excel ] │
│ Affichage de 25 personnes sur 67                                                             │
│ ┌──────────────────────────────────────────────────────────┬──────────────────────────────┐ │
│ │ Collaborateur                                            │ Jours d'absence              │ │
│ │ … 25 lignes …                                            │                              │ │
│ └──────────────────────────────────────────────────────────┴──────────────────────────────┘ │
│ [ Afficher 25 de plus ]                                                                      │

Téléphone (écran plein page ouvert par la carte « Jours d'absence en décembre ▸ ») :
│ ‹ Retour    Jours d'absence       │
│ Toute ma ligne hiérarchique        │
│ 25 personnes sur 67                │
│ ┌────────────────────────────────┐ │
│ │ Alice DUBOIS             0 j   │ │   (exemple de forme ; lignes de 56 px)
│ │ …                              │ │
│ └────────────────────────────────┘ │
│ [ Exporter en Excel ]              │   ← avant la pagination
│ [ Afficher 25 de plus ]            │
```

- Pagination **« Afficher 25 de plus »** (même composant que la liste des collaborateurs, D-027 Q-UX-07) ; **chaque page est demandée au serveur** (ne jamais charger 67 lignes pour en masquer 42 quand le périmètre est « Mes équipes »).
- **L'export contient les 67 lignes**, pas seulement les 25 affichées (C-43 le dit).
- Pas de champ de recherche ici : la recherche d'accueil (R-11) permet de retrouver une personne.

---

## 11. TB-09 — Bloc « Solde moyen de l'équipe » (RG-GTA-122)

```
Cas normal (1002) :
│ Solde moyen de l'équipe                         │
│ Mes équipes                                      │
│   CP  7,3 j          RTT  3,4 j                  │   ← chiffres en Bricolage Grotesque 800
│ (3 salariés ; freelances et stagiaires non       │
│ comptés)                                         │

Équipe sans salarié (cas limite) :
│ Solde moyen : non applicable.                    │
│ Aucun salarié titulaire de congés payés ou de    │
│ RTT dans cette équipe.                           │

Solde négatif compris dans la moyenne (copie de test, 1010 à −2,0 j CP) :
│   CP  4,4 j          RTT  3,4 j                  │
│ (3 salariés ; freelances et stagiaires non       │
│ comptés)                                         │
```

- **Deux moyennes seulement** (CP, RTT) + le nombre de salariés ; **jamais** de solde individuel, d'identifiant ni du solde du manager (minimisation, rgpd §5).
- Population vide : « Solde moyen : non applicable. » — **jamais « 0,0 j »** ; la phrase d'explication est ajoutée (+, M-TDB-30) pour que la personne ne croie pas à un bug.
- **Équipe d'une seule personne** (1021, 1077, 1096, 1098) : la moyenne est le solde de la personne ; aucun message spécial (la fiche le montre déjà, D-017) — **pas de seuil** (QTR-03 recommandée A).
- Les demandes **en attente** ne comptent pas (le solde ne bouge qu'à la validation) ; après une validation, la moyenne se met à jour **dans la même page** (6,3 j après la validation du CP de 1004).
- Un solde moyen négatif s'écrit avec le signe « − » et le mot « j » (« CP −0,4 j »), sans couleur d'alerte.
- Avec le filtre de 1094 : « Mes équipes : CP 9,9 j · RTT 3,2 j (25 salariés …) » ; « Toute ma ligne hiérarchique : (61 salariés …) ».

---

## 12. TB-10 — Export Excel des deux tableaux (RG-GTA-125)

**Composant et états : C-42 à C-44, inchangés.** Ce lot ne fait qu'**attacher le bouton** aux deux blocs et préciser le texte de la fenêtre.

| Élément | « Qui est absent cette semaine ? » | « Jours d'absence du mois » |
|---|---|---|
| Bouton | « Exporter en Excel », **en haut à droite** du bloc, secondaire | idem |
| Contenu exporté | **La semaine affichée** et le **périmètre affiché** | **Le mois en cours**, le périmètre affiché, **toutes les lignes** (y compris « 0 j », toutes pages) |
| Colonnes | Nom · Prénom · « Absent(e) » · Date de début · Date de fin · Matin / après-midi | Nom · Prénom · Nombre de jours |
| Jamais | type, motif, commentaire, e-mail, contrat | idem |
| Fichier | `sirh_absents-semaine_2026-12-15_09h05.xlsx` | `sirh_jours-absence-mois_2026-12-15_09h05.xlsx` |
| Bouton inactif si | aucune absence cette semaine-là → « Aucune ligne à exporter. » écrit à côté | (équipe vide : le bloc n'existe pas) |

> **Correction à faire dans `corrections-vues-export.md` (C-42, tableau, ligne 2)** : le nom d'exemple `…_2026-12-14_09h05` suppose la date de début de semaine ; RG-GTA-125 place **la date et l'heure de l'export** dans le nom. Voir **QTD-14**.

**Fenêtre (variante de C-43)** :

```
┌───────────────────────────────────────────────────────────────┐
│ Exporter les absents de la semaine                        [×] │
├───────────────────────────────────────────────────────────────┤
│ Tu vas exporter 1 ligne.                                      │
│ Semaine du 14/12/2026 au 20/12/2026 · Périmètre : Mes équipes │
│ Colonnes : Nom, Prénom, Absence, Début, Fin, Matin ou         │
│ après-midi.                                                   │
│                                                               │
│ [!] Ce fichier contient des données personnelles. Ne le       │
│     transmets pas par e-mail et supprime-le dès que tu n'en   │
│     as plus besoin.                                           │
│                                                               │
│ Le type d'absence n'est jamais exporté : seule la mention     │
│ « Absent(e) » apparaît.                                       │
│                                                               │
│ Nom du fichier : sirh_absents-semaine_2026-12-15_09h05.xlsx   │
│ Il contient 2 feuilles : le tableau et « Informations ».      │
│                                                               │
│                           [ Annuler ]   [ Exporter ]          │
└───────────────────────────────────────────────────────────────┘
```

- Variante « jours d'absence » : titre « Exporter les jours d'absence du mois », « Tu vas exporter 3 lignes, toutes pages comprises. », « Mois : décembre 2026 · Périmètre : Mes équipes », « Colonnes : Nom, Prénom, Jours d'absence. », même avertissement, même phrase sur le type.
- Focus sur « Annuler » ; `Échap` ferme ; plein écran sur téléphone, boutons empilés ; **pas de case « J'ai compris »** (QC-10).
- États (en préparation, prêt, trop d'exports, droits, erreur) : **C-44 inchangé**, avec les messages M-EXP-01 à 16.
- **Pas d'export** pour « Demandes à valider », « Solde moyen », « Effectif » et « Alertes » : **aucun bouton** (pas grisé).
- **Changement de vue ou de droits entre l'ouverture et le clic** : M-VUE-02 (notification d'erreur qui reste).

---

## 13. TB-11 à TB-13 — États particuliers

### 13.1 TB-11 — Équipe vide (RG-GTA-124)

Un manager (ex. 1096 quand 1099 devient inactif) garde sa Vue manager, mais n'a **aucune personne active** dans sa ligne.

```
Ordinateur :
│ [ ▣ Vue manager ▾ ]                                                                          │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │            ╭──────────╮   Aucun collaborateur dans ton équipe pour le moment.            │ │
│ │            │ jules-   │   Dès qu'une personne rejoindra ton équipe, tu verras ici ses     │ │
│ │            │ ordi     │   absences et les demandes qui t'attendent.                       │ │
│ │            ╰──────────╯   [ Poser un congé ]    [ Passer en Vue collaborateur ]          │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────┘ │
```

- **JulesState vide** (le seul grand Jules). **Aucun** bloc à zéro, aucune moyenne, aucun bouton d'export, aucune bannière.
- Téléphone : même contenu, boutons empilés (« Poser un congé » principal).
- Si l'équipe se vide **pendant** la session : au prochain affichage, cet écran (RG-GTA-99).

### 13.2 TB-12 — Chargement, erreurs par bloc, session expirée

| État | Rendu | Message |
|---|---|---|
| **Chargement** (> 400 ms) | Squelette **par bloc** ; le JulesHero et les titres restent affichés ; `aria-busy` | — |
| **Chargement long** (> 10 s) | Texte sous le bloc | M-TDB-34 |
| **Erreur d'un bloc** | Dans le bloc : texte + [Réessayer] ; **les autres blocs restent affichés** ; aucune décision n'est perdue | M-TDB-33 |
| **Erreur de toute la page** | JulesState erreur `jules-tete-oups` : « Oups, ça n'a pas marché. » + texte + [Réessayer] | M-TDB-36 |
| **Changement de périmètre échoué** | Le choix précédent est conservé ; notification qui ne se ferme pas seule | M-TDB-35 |
| **Décision refusée** (« Valider » / « Refuser ») | Message **dans la carte** (`role="alert"`), carte inchangée | M-ABS-30 à 36 |
| **Export refusé ou échoué** | C-44 | M-EXP-xx |
| **Session expirée** (30 min, D-038) | Retour à la connexion | M-CNX-07 |
| **Compte devenu inactif** | Session coupée | M-CNX-06 |
| **Droits changés** (profil modifié par un réimport) | Arrivée en Vue collaborateur avec l'encadré non fermable « Tes droits ont changé… » (C-41) | M-VUE |

### 13.3 TB-13 — Accès refusé (RG-GTA-114, 98)

```
┌──────────────────────────────────────┐
│            ╭──────────╮              │
│            │ jules-   │              │
│            │ tete-oups│              │
│            ╰──────────╯              │
│ Oups, cette page n'est pas pour toi. │
│ Tu n'as pas les droits pour afficher │
│ cette page. Si tu penses que c'est   │
│ une erreur, contacte le service RH.  │
│ [ Retour à mon accueil ]             │
│ Accès refusé                         │
└──────────────────────────────────────┘
```

- Concerne : un COLLABORATEUR, une personne en **Vue collaborateur** ou en **Vue RH**, un RH_ADMIN sans subordonné actif ; tout appel d'un bloc avec un périmètre ou un identifiant non autorisé.
- **Même page et même texte** pour : page inexistante, personne hors ligne, périmètre inventé, tentative de prise en compte d'une Maladie (M-ACC-01 à 04, M-ABS-36). **Jamais** « fiche introuvable », « Un arrêt maladie ne peut pas être refusé », ni « 403 » en gros ; le mot « Accès refusé » en petit (M-ACC-04).
- **Action refusée depuis l'écran** (appel direct d'un bouton, vue changée) : toast M-ACC-05, sans « Oups ».

---

## 14. Scénario 5.5 vu du tableau de bord (RG-GTA-129)

| Étape du CDC | Qui | Ce qui se voit (écran TB-xx) |
|---|---|---|
| **3. Le manager voit la demande** | 1002, connecté le 15/12/2026 | TB-01 : bandeau « 2 demandes d'absence attendent ta décision… » ; carte « Christophe FONTAINE · Congés payés · lun. 21/12 → mer. 23/12/2026 · 3 jours ouvrés · Solde CP 13,4 j → 10,4 j après validation » avec [Refuser] [Valider] |
| **4. Il valide** | 1002 | Toast « C'est validé ! Le solde CP de Christophe passe à 10,4 j… » ; carte disparue ; compteurs 2 → 1 ; « Jours d'absence en décembre » : Christophe FONTAINE **3 j** ; moyenne CP 7,3 → **6,3 j** ; **semaine du 21/12** (via « Semaine suivante ») : « Christophe FONTAINE — Absent(e) — 21/12 au 23/12 » |
| **Annulation par le collaborateur** (RG-GTA-120) | 1004 annule le 18/12 | Au rechargement, 1004 a disparu de la semaine du 21/12 et son total repasse à 0 j |
| **Soutenance du 13/01/2027** | 1002 | Même parcours avec un CP du 01/02 au 03/02/2027 ; « Jean ROUSSEL — Absent(e) — 15/01 » et « Jours d'absence en janvier : Jean ROUSSEL 1 j » ; carte de 1009 (CP du 08/02 au 09/02) avec alerte de solde insuffisant |

---

## 15. Catalogue des messages (tutoiement, numérotés)

Chaque message dit **ce qui se passe, pourquoi et quoi faire**. Les codes **M-TDB** ne s'affichent pas. Les messages **repris tels quels** d'une règle validée n'ont pas de marque ; **(+)** = phrase ajoutée pour expliquer ou guider, à valider ; **(réf.)** = message existant réutilisé sans le réécrire.

### 15.1 Bonjour, alertes, stories

| Code | Situation | Message |
|---|---|---|
| M-TDB-01 | Alerte, n ≥ 2 demandes | « 2 demandes d'absence attendent ta décision. La plus ancienne a été envoyée le 14/12/2026. » |
| M-TDB-02 | Alerte, 1 demande | « 1 demande d'absence attend ta décision. Elle a été envoyée le 14/12/2026. » (+) |
| M-TDB-03 | Alerte « solde insuffisant » (sur la carte) | « Solde CP 1,7 j : insuffisant (−0,3 j). » + (réf.) M-ABS-31 / texte d'A-07 : « Solde insuffisant (1,7 j pour 2 j) : la validation sera refusée. Tu peux refuser la demande avec le motif « Solde insuffisant ». » |
| M-TDB-04 | Alerte « solde négatif » | « Solde négatif : Jean ROUSSEL, CP −2,0 j » (une ligne par personne et par type ; RTT : « RTT −1,0 j ») |
| M-TDB-05 | Plus de 3 soldes négatifs | « Voir les 2 autres soldes négatifs » (+) |
| M-TDB-06 | JulesHero, n ≥ 2 | « Salut Adrien ! J'ai préparé ta journée : 2 demandes d'absence à valider. » |
| M-TDB-07 | JulesHero, 1 demande | « Salut Adrien ! J'ai préparé ta journée : 1 demande d'absence à valider. » (+) |
| M-TDB-08 | JulesHero, aucune | « Salut Adrien ! Rien à valider aujourd'hui, profite ! » |
| M-TDB-09 | Stories (nombres seulement) | « Demandes (2) » · « Absent(e)s cette semaine : 1 » ; libellés accessibles « 2 demandes à valider », « 1 absent(e) cette semaine » (QTR-02 ; voir QTD-02) |
| M-TDB-10 | Titre de la zone d'alertes (lecteurs d'écran) | « À faire » |

### 15.2 Demandes à valider

| Code | Situation | Message |
|---|---|---|
| M-TDB-11 | Titre | « Demandes à valider (2) » |
| M-TDB-12 | Liste vide | « Aucune demande à valider pour le moment. » |
| — | Valider, refuser, dernière demande, déjà traitée, plus valideur, solde insuffisant, propre demande, statut définitif, motif manquant | (réf.) **M-ABS-26, 27, 29, 30, 31, 33, 34, 35, 40, 41, 42** |
| — | Accès non autorisé à une demande | (réf.) M-ABS-36 |

### 15.3 Périmètre et effectif

| Code | Situation | Message |
|---|---|---|
| M-TDB-13 | Intitulé du filtre | « Afficher les chiffres de : » · « Mes équipes » · « Toute ma ligne hiérarchique » |
| M-TDB-14 | Aide du filtre | « Ce choix ne change pas « Demandes à valider » : tu y vois toujours les demandes que tu dois traiter toi-même. » (+) |
| M-TDB-15 | Annonce après changement | « Tu vois maintenant : toute ta ligne hiérarchique (67 personnes). » / « Tu vois maintenant : tes équipes (27 personnes). » (+) |
| M-TDB-16 | Effectif, équipe | « Ton équipe : 3 personnes · dont 3 salariés pris en compte dans les soldes » ; singuliers « 1 personne », « 1 salarié » ; « dont 0 salarié » |
| M-TDB-17 | Effectif, ligne | « Ta ligne hiérarchique : 67 personnes · dont 61 salariés pris en compte dans les soldes » |

### 15.4 Absents de la semaine

| Code | Situation | Message |
|---|---|---|
| M-TDB-18 | Titre | « Qui est absent cette semaine ? » |
| M-TDB-19 | Ligne | « Jean ROUSSEL — Absent(e) — 18/12 » ; « Christophe FONTAINE — Absent(e) — 14/12 au 15/12 » ; demi-journée : « Julie FONTAINE — Absent(e) — 24/12 après-midi au 28/12 » |
| M-TDB-20 | Aucun absent (semaine en cours) | « Personne n'est absent(e) cette semaine. » |
| M-TDB-21 | Aucun absent (autre semaine) | « Personne n'est absent(e) du 21 au 27 décembre 2026. » (+) |
| M-TDB-22 | Borne passée atteinte | « Tu ne peux pas remonter avant le 15/12/2025. » (+ ; sous réserve de QTR-01) |
| M-TDB-23 | Borne future atteinte | « Le calendrier s'arrête au 31/12/2027. » (+) |
| M-TDB-24 | Intitulé de semaine | « Du 14 au 20 décembre 2026 » · « (cette semaine) » · « ↺ Revenir à cette semaine » |

### 15.5 Jours d'absence et solde moyen

| Code | Situation | Message |
|---|---|---|
| M-TDB-25 | Titre | « Jours d'absence en décembre » (le mois en cours, en toutes lettres) |
| M-TDB-26 | Sous-titre | « Absences validées, jours à venir compris. » (+) |
| M-TDB-27 | Ligne | « Jean ROUSSEL — 1 j » ; « 1,5 j » ; « 0 j » |
| M-TDB-28 | Pagination | « Affichage de 25 personnes sur 67 » · « Afficher 25 de plus » |
| M-TDB-29 | Solde moyen | « Solde moyen de l'équipe » · « CP 7,3 j · RTT 3,4 j » · « (3 salariés ; freelances et stagiaires non comptés) » |
| M-TDB-30 | Solde moyen non applicable | « Solde moyen : non applicable. » + « Aucun salarié titulaire de congés payés ou de RTT dans cette équipe. » (+) |
| M-TDB-31 | Équipe vide | « Aucun collaborateur dans ton équipe pour le moment. » + « Dès qu'une personne rejoindra ton équipe, tu verras ici ses absences et les demandes qui t'attendent. » (+) |

### 15.6 Chargement, erreurs, accès, export

| Code | Situation | Message |
|---|---|---|
| M-TDB-32 | Chargement d'un bloc | « Je prépare tes chiffres… » |
| M-TDB-33 | Erreur d'un bloc | « Ce bloc n'a pas pu être chargé. Recharge la page. Aucune décision n'a été perdue. » [Réessayer] (réf. A-05, 6.4) |
| M-TDB-34 | Chargement long | « C'est plus long que prévu. Ça continue, tu peux rester sur la page. » (réf. A-05, 6.4) |
| M-TDB-35 | Changement de périmètre échoué | « Je n'ai pas pu mettre à jour les chiffres. Tu vois toujours « Mes équipes ». Vérifie ta connexion, puis réessaie. » (+) |
| M-TDB-36 | Erreur de toute la page | « Oups, ça n'a pas marché. » + « Ton tableau de bord n'a pas pu être chargé. Vérifie ta connexion, puis réessaie. Rien n'a été modifié. » [Réessayer] (+) |
| M-TDB-37 | Accès refusé (page) | (réf.) M-ACC-01 à 04 : « Oups, cette page n'est pas pour toi. » |
| M-TDB-38 | Action refusée (bouton) | (réf.) M-ACC-05 |
| M-TDB-39 | Export : titres de fenêtre | « Exporter les absents de la semaine » · « Exporter les jours d'absence du mois » |
| M-TDB-40 | Export : périmètre et période | « Semaine du 14/12/2026 au 20/12/2026 · Périmètre : Mes équipes » · « Mois : décembre 2026 · Périmètre : Toute ma ligne hiérarchique » (+) |
| — | Export : avertissement, absence de type, aucune ligne, trop d'exports, prêt, erreurs | (réf.) **M-EXP-01 à 12, 15, 16** |
| — | Session expirée, compte inactif, vue changée, droits changés | (réf.) M-CNX-06, M-CNX-07, M-VUE-02, M-VUE-04 à 06 |

### 15.7 Libellés et vocabulaire

| Élément | Libellé retenu | À éviter |
|---|---|---|
| Page | « Accueil » (titre d'onglet « Accueil — jules. ») | « Dashboard », « Tableau de bord KPI » dans l'interface |
| Personnes | « collaborateur » ; « ton équipe » ; « ta ligne hiérarchique » | « subordonnés », « N-1 », « périmètre » (mot interne) |
| Absence | « Absent(e) » ; « demande d'absence » ; « congés payés (CP) » ; « RTT » | « arrêt », « maladie », « retour prévu » |
| Décompte | « jours ouvrés » ; « j » dans les chiffres | « jours calendaires », « ouvrables » |
| Soldes | « solde » ; « solde moyen » ; « Solde négatif » | « déficit », « dette », « dépassement » |
| Statut | « En attente » | « Pending », « À traiter » (réservé à la Vue RH) |
| Actions | « Valider » ; « Refuser » ; « motif de refus » ; « Exporter en Excel » | « Approuver », « Rejeter », « Télécharger » |
| Navigation de semaine | « Semaine précédente » ; « Semaine suivante » ; « Revenir à cette semaine » | « Précédent / Suivant » seuls |
| Filtre | « Mes équipes » ; « Toute ma ligne hiérarchique » | « Direct / Indirect », « Tous » |

---

## 16. Accessibilité (récapitulatif)

- **Contrastes AA** de la charte ; `#9A8A80` interdit pour une information ; chiffres clés en brun sur blanc.
- **Information jamais portée par la couleur seule** : alertes = icône + mot ; absence = icône `▣` + « Absent(e) » ; bouton d'export inactif = texte « Aucune ligne à exporter. » écrit à côté ; borne de semaine = texte.
- **Clavier** : ordre de tabulation = ordre visuel (hero → alertes → cartes → filtre → boutons de semaine → exports → pastille de vue) ; chaque bouton a son libellé complet (« Valider la demande de Christophe FONTAINE du 21 au 23 décembre ») ; focus visible 2 px ; focus replacé après chaque fenêtre sur le bouton qui l'a ouverte.
- **Lecteurs d'écran** : bandeau d'alertes en `role="status"` ; compteur du menu annoncé ; changement de périmètre et de semaine annoncés ; tableaux avec en-têtes ; « 0 j » lu « 0 jour d'absence ».
- **Tactile** : cibles ≥ 44 px ; boutons de carte 48 px ; aucune action qui dépende du survol ou d'un glisser-déposer.
- **Mouvement** : animations ≤ 200 ms, désactivées si la personne le demande (squelettes fixes).
- **Responsive** : ≥ 1024 px disposition ordinateur (13 pouces et tablette horizontale) ; en dessous cartes et barre du bas, **aucun défilement horizontal**.

---

## 17. Questions pour l'équipe (avec recommandation)

| N° | Question | Options | Recommandation ux-ui |
|---|---|---|---|
| **QTD-01** | **Forme de « Qui est absent cette semaine ? »** : A-05 (validée) montrait une **grille par jour** (lun. à ven.), alors que RG-GTA-120 définit **une ligne par absence** avec les dates de l'absence entière et que l'export a ce format | A. **Liste** « Prénom NOM — Absent(e) — dates » (cette maquette) ; B. Grille par jour (A-05) | **A** : identique à l'export, plus simple à lire sur téléphone, évite de recalculer jour par jour. La grille pourrait venir en S8 avec la vue calendrier (QTB-09 B). |
| **QTD-02** | **Stories : noms ou nombres ?** D-051 prévoyait une story « Jean · Absent(e) » (noms jusqu'à 5) ; rgpd-securite recommande des **nombres seulement** dans stories, rappels et notifications (QTR-02, Q-21, non tranchée) | A. Nombres seulement (« Absent(e)s cette semaine : 1 ») ; B. Noms jusqu'à 5 | **A** : une story peut apparaître sur un écran partagé ou verrouillé ; le détail est à un clic. La maquette suit A ; si l'équipe choisit B, la story reprend « Jean · Absent(e) ven. 18 » (jamais de solde négatif nominatif). |
| **QTD-03** | **Téléphone : cartes de demandes affichées directement ou repliées** ? A-05 (validée) les repliait sous « Voir les demandes » ; RG-GTA-129 écrit « sans clic » | A. Affichées directement, 3 au plus + « Voir toutes les demandes (n) » ; B. Repliées | **A** : conforme à RG-GTA-129 et au critère « alertes visibles dès la connexion » ; reste en 2 gestes (D-051). |
| **QTD-04** | **Combien de lignes « Solde négatif »** ? RG-GTA-118 dit « au plus trois alertes » mais prévoit une ligne par personne et par type | A. 3 lignes visibles puis « Voir les n autres » ; B. Toutes les lignes | **A** : garde le haut de page court pour 1094 (jusqu'à 61 salariés). Règle à confirmer par rh-metier. |
| **QTD-05** | **Bouton « Semaine / Mois »** de la maquette A-05 | A. **Retiré** (QTB-09 A : pas de vue calendrier pour le 15/12) ; B. Conservé | **A** (cohérent avec D-066). |
| **QTD-06** | **Libellé « (validées, tous types) »** de l'ancien A-05 sous « Jours d'absence » | A. Remplacé par « Absences validées, jours à venir compris. » ; B. Conservé | **A** : « tous types » signale qu'il existe des types à distinguer, ce qui peut aider une déduction. |
| **QTD-07** | **Textes ajoutés (+)** : singuliers, phrase de l'équipe vide, de l'absence de salarié, des bornes de semaine, du filtre, de l'erreur de périmètre | A. Les valider en un lot ; B. Ne garder que les textes des règles | **A** : aucune règle nouvelle, seulement de la clarté ; à valider avec le lot de messages au tutoiement. |
| **QTD-08** | **Navigation limitée à 12 mois en arrière** (QTR-01, Q-21) : boutons inactifs au 15/12/2025 | A. 12 mois (recommandation de rgpd-securite) ; B. Jusqu'au 01/01/2026 | **A**. Sans effet visible avant décembre 2027 sur le fichier remis ; la maquette prévoit le message. |
| **QTD-09** | **Tableau de bord du RH_ADMIN** (QTB-04, D-066 : seulement après le 11/12 si le temps le permet) | A. Ne pas maquetter maintenant ; B. Maquetter dès maintenant avec filtre de service | **A** : TB-01 sera repris sans nouveau composant si l'équipe le décide. |
| **QTD-10** | **Mise à jour de la maquette A-05** (`absences.md` §6) : elle contient la grille « Semaine/Mois », « tous types », une story nominative et des cartes repliées sur téléphone | A. Marquer A-05 « complétée par `tableau-de-bord-manager.md` » (par l'orchestrateur, hors dossier `maquettes/` de cet agent : ux-ui ne le fait pas seul) ; B. Laisser tel quel | **A**, pour qu'un lecteur de L1 ne confonde pas les deux versions. |
| **QTD-11** | **Jules dans le JulesHero quand un arrêt maladie est en cours dans l'équipe** | A. Inchangé (le hero ne dépend jamais d'une absence) ; B. Aucun Jules | **A** : le hero ne mentionne que le nombre de demandes ; aucune donnée de santé n'y entre. |
| **QTD-12** | **Seuil d'équipe** pour « Solde moyen » (QTR-03) | A. Aucun seuil ; B. Seuil de 3 salariés | **A** (7 managers sur 15 perdraient l'indicateur ; les soldes sont déjà visibles). La maquette n'a aucun état « trop petit pour être affiché ». |
| **QTD-13** | **Emplacement de l'effectif** : bandeau au-dessus de « Qui est absent » (cette maquette) ou carte à côté de « Solde moyen » | A. Bandeau ; B. Carte | **A** : il sert de titre au périmètre pour les trois blocs qui suivent. |
| **QTD-14** | **Nom du fichier d'export de la semaine** : C-42 (maquette validée) montre `…_2026-12-14_09h05` (début de semaine) ; RG-GTA-125 utilise la date d'export | A. Date et heure de l'**export** (RG-GTA-125) ; B. Date de début de semaine | **A** : une seule règle pour les 6 exports, aucune donnée de la semaine dans le nom. À corriger dans C-42 par l'orchestrateur. |

---

## 18. Points d'attention pour le développeur

1. **Un seul jeu de services** pour ordinateur et téléphone ; la disposition change, jamais les données (P-13). Pas d'adresse « allégée ».
2. **Tout est calculé par le serveur** à chaque affichage et après chaque action ; date du jour = horloge de Paris ; semaine et mois dérivés du serveur ; toute date « du jour » reçue du navigateur est ignorée.
3. **Aucun contrôle par masquage** : bouton absent ≠ droit refusé. Le serveur relit rôle, statut actif et **vue active** pour chaque bloc, chaque décision et chaque export ; toute vue autre que « manager » = refus neutre (TB-13).
4. **Le filtre de périmètre est appliqué dans la requête** : en « Mes équipes », les 40 autres personnes de la ligne de 1094 ne sont **ni dans la réponse, ni dans la page embarquée**. Deux valeurs seulement ; toute autre valeur, tout identifiant → refus.
5. **Réponses construites champ par champ** (liste blanche) : pour « absents » : identifiant, nom, prénom, libellé « Absent(e) », début, fin, matin/après-midi ; pour « jours d'absence » : identifiant, nom, prénom, total ; **aucun champ « type »**, statut, valideur, date de saisie ni identifiant de demande.
6. **Même sélection d'absences validées** pour la liste des absents et pour le total du mois (jamais de soustraction) — test CT-TB-14.
7. **Cohérence des compteurs** : bannière, menu, story, titre de la liste = **le même nombre**, mis à jour **dans la même page** après « Valider » / « Refuser » (sans recharger l'application).
8. **Aucun cache partagé** : en-têtes « privé, ne pas conserver » ; aucune donnée du tableau de bord après déconnexion (bouton « Retour » compris).
9. **Rien dans l'adresse** que la semaine (date) et l'une des deux valeurs de périmètre ; titre d'onglet générique ; aucun nom ni solde dans les journaux techniques.
10. **Les stories, rappels et notifications ne reprennent que des nombres** (QTR-02) ; jamais le nom d'une personne en solde négatif.
11. **Textes** : reprendre le catalogue §15 tel quel ; les textes qui viennent des données (noms, commentaires) s'affichent comme du **texte**, jamais interprétés (test CT-TB-34).
12. **Jeu de test** : fichier conforme au 15/12/2026 ; copies pour : solde négatif (1010 à −2,0), Maladie prise en compte (1004), équipe vide (1099 inactif), RH_ADMIN avec subordonné (1004 managé par 1091), contrats échus pendant la session, 5 001 lignes d'export. 1094 sert de test des 67 lignes et de la pagination.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création : tableau de bord manager (TB-01 à TB-13), parcours par rôle (ordinateur, téléphone, 1094, RH_ADMIN, COLLABORATEUR), catalogue M-TDB-01 à 40, questions QTD-01 à 14. Statut « Proposée ». | agent ux-ui |
