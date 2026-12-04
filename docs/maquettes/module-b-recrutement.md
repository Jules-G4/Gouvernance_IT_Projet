# Maquette — Module B : Recrutement (ATS léger) avec onboarding (CDC §7)

> **Auteur** : agent ux-ui — **Création** : 18/11/2026.
> **Statut du document** : **Proposée** (étape 3 du circuit, CLAUDE.md §7). Rien n'est validé tant que l'équipe n'a pas relu la spécification complète (règles `docs/regles/module-b-recrutement.md`, droits `docs/rgpd/module-b-recrutement.md`, cette maquette) et consigné son accord dans `docs/decisions.md`. **Aucun code avant cet accord (étape 4).**
> **Sources** : CDC §7.1 à §7.6, §11 ; règles **RG-REC-01 à 48** (Q-23, Q-24, statut « Proposée ») ; droits : liste blanche de champs par écran (§5.3), minimisation par écran (§8), consignes « À ux-ui » (§15), questions QRB-01 à 16 (Q-25), cas CT-RB ; décisions D-041 à D-071 ; charte `docs/charte-graphique.md` ; maquettes existantes réutilisées : `plan-refonte-jules.md` (R-05, composants C-04, C-12, C-13, C-14, C-16 à C-18, C-20 à C-23, barre du bas C-21, X-08, QJ-14), `tableau-de-bord-manager.md` (TB-01, M-TDB), `absences.md` (A-08 fenêtre de refus, M-ABS), `corrections-vues-export.md` (C-39 à C-41, M-VUE), `recherche-collaborateurs.md`, `messages-tutoiement.md` (M-ACC, M-CNX).
> **Numérotation** : écrans **RB-01 à RB-18** ; messages **M-REC-01 et suivants** (ils ne s'affichent pas) ; questions **QMB-01 et suivantes** (M pour maquette, B pour module B ; ne pas confondre avec QRB, qui est à rgpd-securite).
> **Valeurs affichées** : le jeu de démonstration de RG-REC-41 (offre « Chargé(e) de paie », candidats fictifs Léa MARCHAND, Karim BENALI, Julie ROUSSEAU), avec **1091 Isabelle LEFEVRE** (RH_ADMIN), **1002 Adrien FRANCOIS** (MANAGER rattaché), **1004 Christophe FONTAINE** (COLLABORATEUR, interlocuteur de l'entretien), **1094 François PERRIN** (MANAGER non rattaché, supérieur de 1002). Les chiffres sont ceux des critères d'acceptation des règles.
> **Ce que cette maquette ne redessine pas** : fenêtre de confirmation (C-13), bannière (C-12), pastille de vue (C-39/C-40), toasts et pages d'erreur (M-ACC, M-TDB-33 à 36), barre de navigation (C-20/C-21). Ils sont **réutilisés** et seulement référencés.

---

## 0. Écrans de ce lot (résumé réutilisable dans L1)

Tous les écrans existent en **deux dispositions** : **ordinateur** (≥ 1024 px : écran 13 pouces, tablette à l'horizontale) et **téléphone** (< 1024 px : tablette à la verticale, téléphone dès 360 px ; maquettes à **390 px**), sans défilement horizontal de la page (D-035). Seule exception : entre 1024 et 1279 px, la zone du Kanban défile dans son cadre (plan V-04).

| N° | Écran | Qui le voit | Ce qu'on y fait | Règles |
|---|---|---|---|---|
| **RB-01** | Alertes et entrée de menu « Recrutement » | RH_ADMIN, MANAGER rattaché | Voir dès la connexion les entretiens des 7 prochains jours ; entrer dans le module | RG-REC-26 ; CDC §11 |
| **RB-02** | Liste des offres | RH_ADMIN (toutes), MANAGER (les siennes) | Retrouver une offre, voir le statut et le nombre de candidatures, créer | RG-REC-02, 07, 35 |
| **RB-03** | Offres ouvertes, lecture seule | Tous les rôles (voir QMB-01) | Lire les offres publiées, sans aucun candidat | RG-REC-07 ; CDC §7.1 |
| **RB-04** | Créer, modifier, publier, annuler, réaffecter une offre | RH_ADMIN | Saisir l'offre, la publier, la prolonger, l'annuler | RG-REC-01 à 06, 15 |
| **RB-05** | **Kanban** — ordinateur | RH_ADMIN, MANAGER rattaché | Suivre les 6 colonnes, déplacer par glisser-déposer ou par bouton | RG-REC-09 à 15 |
| **RB-06** | Kanban — **téléphone 390 px** et tablette verticale | idem | Une colonne à la fois, déplacement par bouton | RG-REC-09, 11 |
| **RB-07** | **Déplacer** : menu, règles, refus de mouvement | idem | Avancer, reculer, refuser, sans jamais sauter une colonne | RG-REC-11, 12, 25 |
| **RB-08** | Fenêtre « Refuser la candidature » | idem | Choisir un motif obligatoire, consigne d'objectivité | RG-REC-13 |
| **RB-09** | Saisir un candidat | idem | Ajouter une candidature (personne fictive) | RG-REC-10, 16, 17 |
| **RB-10** | **Fiche candidat** en panneau superposé (3 onglets) | idem | CV, comparatif de compétences sans score, entretiens, notes séparées, historique | RG-REC-14, 17 à 21 |
| **RB-11** | Planifier un entretien | idem | Type, date, heure, durée, interlocuteurs, avertissements | RG-REC-23, 24 |
| **RB-12** | **Calendrier des entretiens** (semaine, mois) | idem | Voir les entretiens, ouvrir la fiche | RG-REC-26 |
| **RB-13** | Fenêtre de confirmation « Intégré » | RH_ADMIN | Saisir la date d'arrivée, confirmer l'embauche (définitive) | RG-REC-28, 29 |
| **RB-14** | **Fiche d'onboarding** (6 tâches, qui coche quoi) | RH_ADMIN, MANAGER rattaché | Cocher, corriger l'arrivée, exporter | RG-REC-30 à 33 |
| **RB-15** | Formulaire **« Créer le collaborateur »** | RH_ADMIN (actif, vue RH) | Compléter, vérifier, créer la fiche et le compte | RG-REC-34, 42 à 48 ; D-071 |
| **RB-16** | **Statistiques de recrutement** | RH_ADMIN | Délai, taux de conversion, sources, recrutements par mois | RG-REC-35 à 39 |
| **RB-17** | **PDF d'onboarding**, « document officiel » | RH_ADMIN, MANAGER rattaché | Imprimer et signer le jour J | RG-REC-33 |
| **RB-18** | États vides, chargement, erreurs, lecture seule, accès refusé | tous | Comprendre ce qui se passe et quoi faire | RG-REC-07, 11 ; M-ACC |

**Cinq idées à retenir pour L1** :
1. **Un Kanban qu'un manager comprend sans formation** : six colonnes dans l'ordre du CDC, un compteur par colonne, et sur chaque carte **un seul bouton « Déplacer »** qui n'offre que les mouvements permis (une étape à la fois, ou refuser). Le glisser-déposer est un confort en plus, jamais une obligation.
2. **L'application ne note personne** : aucun score, aucun pourcentage, aucun classement. Le comparatif de compétences se lit en **trois listes** (en commun, manquantes, en plus), classées par ordre alphabétique, avec la mention « c'est toi qui choisis ».
3. **Les notes d'entretien sont à part** : onglet « Notes » séparé, chargé seulement quand on l'ouvre, réservé au service RH et au manager de l'offre, jamais dans une liste, un PDF ni une alerte.
4. **Rien n'est créé sans toi** : « Intégré » est définitif et demande confirmation ; « Créer le collaborateur » montre un formulaire prérempli, dit ce qui n'est pas modifiable et demande une dernière confirmation.
5. **Le PDF du jour J tient sur une page A4**, imprimable en noir et blanc, avec les 6 tâches, trois zones de signature, la mention « Document fictif — projet pédagogique » et **sans Jules**.

---

## 1. Principes de conception propres au module B

| Principe | Application | Source |
|---|---|---|
| **Utilisable sans formation** | Un seul bouton « Déplacer » par carte, menu de 2 ou 3 choix écrits en toutes lettres (« Passer en « Présélectionné » »). Aucune règle à connaître : l'écran ne propose que ce qui est possible, et dit pourquoi le reste ne l'est pas | CDC §7.2 (critère qualité) ; RG-REC-11 |
| **Une étape à la fois** | Pas de saut de colonne, ni en glisser-déposer ni au bouton. Un saut tenté reçoit un message qui dit par où passer | RG-REC-11 |
| **Glisser-déposer ET boutons** | Les deux passent par les mêmes contrôles serveur. Au clavier, au doigt (téléphone) et à la tablette verticale : **boutons seulement** | CDC §7.2, §11 ; D-035 |
| **Pas de score, pas de tri par pertinence** | Cartes classées par date de candidature (la plus ancienne en haut), puis nom. Aucun menu de tri, aucun filtre par pertinence, aucun pourcentage | RG-REC-09, 19, 27 ; D-042 QJ-12 |
| **Carte minimale** | Nom, prénom, date de candidature, source. Rien d'autre : ni e-mail, ni téléphone, ni indicateur d'entretien ou de CV (liste blanche du Kanban) | CDC §7.2 ; rgpd §5.3 |
| **Notes à part** | Onglet distinct, contenu chargé à l'ouverture de l'onglet, mention de qui peut les lire, consigne d'objectivité | RG-REC-20 ; rgpd §8 |
| **Objectivité rappelée au bon moment** | Consigne au-dessus du champ de note et du commentaire de refus | RG-REC-13, 20 ; C. trav. L1132-1 |
| **Décision humaine visible** | Chaque mouvement porte le nom de la personne qui l'a fait, dans l'historique. Jules ne décide jamais (« Je n'ai rien décidé : c'est toi qui présélectionnes. ») | RG-REC-27 ; charte §7 |
| **Dire pourquoi on ne peut pas** | Un bouton ou un choix indisponible reste **lisible, avec la raison écrite à côté** (« réservé au service RH »), jamais seulement grisé | CDC §11 (couleur seule) |
| **Définitif = confirmé** | « Intégré », annulation d'une offre, création du collaborateur : fenêtre de confirmation, focus sur « Annuler » | C-13 ; RG-REC-28, 15, 34 |
| **Personnes fictives** | Bandeau sur les formulaires de candidat ; avertissement si l'adresse n'est pas en `@example.org` (non bloquant) | CLAUDE.md §11.5 ; QRB-09 |
| **Rien de personnel dans l'adresse ni l'onglet** | Titres d'onglet : « Recrutement — jules. », « Candidature — jules. », « Onboarding — jules. » ; identifiants opaques dans l'adresse ; jamais un nom | RJ-10 ; rgpd §6 |
| **Aucun export de candidats** | Aucun bouton « Exporter en Excel » dans ce module, ni sur les statistiques. Seul export : le **PDF d'onboarding** | CT-RB-40 ; S-REC-19 |
| **Jules** | Un seul grand Jules par écran, **jamais** sur la fiche candidat, les notes, l'onboarding, le formulaire de création, le PDF. Voir la carte « Où est Jules » en fin de §1 | Charte §5.2, §7 ; D-042 QJ-14 |
| **Tutoiement** | Tous les textes ; vocabulaire exact du CDC | D-042 |
| **Information jamais portée par la couleur seule** | Chaque statut : icône + mot ; colonne actuelle : mot ; avertissement : icône + texte | CDC §11 |

**Où est Jules dans ce module** : RB-02 (barre latérale, astuce « Je ne trie jamais les candidats à ta place. »), RB-05 (carte astuce sous le Kanban, nombre seulement), RB-18 (écran vide d'un Kanban, accès refusé `jules-tete-oups`). **Pas de Jules** : RB-04, RB-08 à RB-17 (formulaires, fiches, notes, PDF, données personnelles).

**Disposition responsive du module**

| Largeur | RB-05 Kanban | RB-10 Fiche candidat | RB-12 Calendrier | Navigation |
|---|---|---|---|---|
| **≥ 1280 px** (13 pouces et plus) | 6 colonnes visibles | Panneau de 480 px à droite | Grille de 7 jours | Barre latérale |
| **1024 à 1279 px** (tablette horizontale) | 6 colonnes, la zone défile dans son cadre | Panneau de 480 px | Grille de 7 jours | Barre latérale |
| **< 1024 px** (tablette verticale, téléphone) | **Une colonne à la fois**, barre d'étapes avec compteurs | **Plein écran**, bouton « ‹ Retour au tableau » | **Liste par jour** | Barre du bas (C-21) |
| **390 px** | Idem, cartes pleine largeur, boutons ≥ 48 px | Idem, onglets en haut défilants | Idem | Idem |

---

## 2. Parcours par rôle

### 2.1 RH_ADMIN sur ordinateur (1091, Isabelle LEFEVRE) — scénario du CDC §7 de bout en bout

```
Connexion ─► Accueil (Vue RH) : bannière « 1 entretien de recrutement dans les 7 prochains jours. »   [RB-01]
   │
   ├─ Menu « Admin › Recrutement » ─► Liste des offres [RB-02]  ─► [+ Nouvelle offre]
   │      1. Saisit « Chargé(e) de paie », choisit le manager Adrien FRANCOIS [RB-04]
   │      2. [Publier l'offre] ─► confirmation ─► « C'est publié ! »  (date de publication = aujourd'hui)
   │
   ├─ Ouvre l'offre ─► Kanban [RB-05]
   │      3. [+ Ajouter un candidat] ×3 (Léa, Karim, Julie) ─► 3 cartes dans « Nouveau · 3 » [RB-09]
   │      4. Léa : « Déplacer » ─► « Passer en Présélectionné » ─► puis « Entretien planifié » :
   │         l'écran ouvre « Planifier un entretien » [RB-11] ─► visio jeudi 07/01/2027 14:00 ─► la carte avance
   │      5. Karim : « Déplacer » ─► « Refuser la candidature… » ─► motif « Compétences insuffisantes » [RB-08]
   │      6. Julie : Présélectionné ─► Entretien planifié ─► Offre envoyée (réservé RH) ─► « Intégré » :
   │         fenêtre [RB-13] ─► date d'arrivée 04/01/2027 ─► confirmation (définitif)
   │
   ├─ Fiche d'onboarding [RB-14] (générée) : 6 tâches non cochées, fin de période d'essai 03/03/2027
   │      7. [Exporter en PDF] ─► onboarding_ROUSSEAU_Julie_2027-01-04.pdf [RB-17]
   │      8. [Créer le collaborateur] ─► formulaire prérempli [RB-15] ─► saisit naissance, salaire, e-mail pro ─►
   │         confirmation ─► fiche 1101 « Inactif — Embauche à venir le 04/01/2027 »
   │
   └─ « Statistiques » [RB-16] : délai 8 jours · 100,0 / 66,7 / 50,0 / 100,0 % · sources 1-1-1 · décembre 2026 = 1
```

### 2.2 RH_ADMIN sur téléphone (390 px)

```
Barre du bas : Accueil · Agenda · Équipe · Admin ─► « Admin » ─► liste : Import · … · Recrutement
Recrutement : onglets « Offres » · « Calendrier » · « Statistiques » (en haut, défilants)
Offres (cartes) ─► offre ─► Kanban une colonne à la fois : bandeau d'étapes (6 puces avec compteur)
   Appui sur une carte ─► fiche plein écran (onglets Candidature · Notes · Historique)
   « Déplacer » (48 px) ─► feuille du bas avec les choix écrits ─► refus : fenêtre plein écran
Formulaires et fenêtres (RB-04, 08, 09, 11, 13, 15) : plein écran, bouton principal collé en bas
Aucun glisser-déposer sur téléphone.
```

### 2.3 MANAGER rattaché (1002, Adrien FRANCOIS), ordinateur puis téléphone

```
Connexion ─► Accueil (Vue manager) : bannière « 1 entretien de recrutement dans les 7 prochains jours. »
             + bloc « Entretiens de recrutement » (liste nominative, ses offres seulement)             [RB-01]
   │
   ├─ « Recrutement » (menu ; sur téléphone : « Équipe › Recrutement ») ─► « Mes offres » [RB-02]
   │      1. Ouvre « Chargé(e) de paie » ─► Kanban [RB-05]
   │      2. [+ Ajouter un candidat]  ·  « Déplacer » : Nouveau ↔ Présélectionné ↔ Entretien planifié, « Refuser »
   │      3. Colonnes « Offre envoyée » et « Intégré » : mention « Réservé au service RH » (aucun bouton pour y aller)
   │      4. Fiche candidat : lit CV, comparatif, ajoute une note (07/01/2027 15:10), planifie l'entretien
   │      5. « Calendrier » : seulement les entretiens de ses offres
   │
   └─ Après « Intégré » (fait par le RH) : fiche d'onboarding [RB-14]
          coche les tâches 2 à 6 (jamais « Accueil RH ») ; [Exporter en PDF] ; AUCUN bouton « Créer le collaborateur »
Il ne voit PAS : « Statistiques », les offres des autres managers (Brouillon, Pourvue, Annulée), ni les candidatures d'une autre offre.
```

### 2.4 MANAGER non rattaché (ex. 1094, supérieur de 1002) et COLLABORATEUR (ex. 1004)

```
Aucune entrée « Recrutement » dans le menu, aucune pastille, aucun rappel, aucune ligne grisée.
Seule trace : le lien « Offres d'emploi » (liste des offres Publiées, lecture seule, sans candidat) [RB-03, QMB-01].
Adresse tapée à la main (Kanban, fiche, calendrier, onboarding, PDF, statistiques) :
   ─► page « Oups, cette page n'est pas pour toi. » (M-ACC-01 à 04) — la même pour « existe mais interdit »
      et « n'existe pas ». Jamais le nom d'un candidat, jamais « fiche introuvable ».
1004 est interlocuteur de l'entretien de Léa : il ne le voit PAS dans l'application (QB-17) et n'a aucun droit sur le candidat.
```

### 2.5 Schéma d'ensemble

```
                         ┌────────────── RH_ADMIN ───────────────┐      ┌── MANAGER rattaché ──┐
 Offre (RB-04) ─publie─► │ Liste (RB-02) ─► Kanban (RB-05/06) ◄───┼──────┤ Mes offres (RB-02)   │
                         │    │            │  │  │               │      │  Kanban              │
                         │    │   Déplacer │  │  └─ Refuser (RB-08)     │  Déplacer (jusqu'à   │
                         │    │   (RB-07)  │  └─ Fiche (RB-10) ──┐       │  « Entretien planifié ») │
                         │    │            │        Planifier (RB-11) ─► Calendrier (RB-12)     │
                         │ Offre envoyée ─► Intégré (RB-13) ─► Onboarding (RB-14) ─► PDF (RB-17)│
                         │                                   └─► Créer le collaborateur (RB-15) │
                         │ Statistiques (RB-16)                                                 │
                         └─────────────────────────────────────────────────────────────────────┘
```

---

## 3. RB-01 — Alertes dès la connexion et entrée dans le module

### 3.1 Qui voit quoi

| Rôle | Menu | Bannière d'accueil | Bloc d'accueil | Story |
|---|---|---|---|---|
| RH_ADMIN (Vue RH) | « Admin › Recrutement » (ordinateur) ; onglet « Admin » (téléphone) | « n entretiens de recrutement dans les 7 prochains jours. » (tous les entretiens) | « Entretiens de recrutement » : liste nominative | « Entretiens : n » (nombre seulement) |
| MANAGER rattaché (Vue manager) | « Recrutement » (ordinateur) ; « Équipe › Recrutement » (téléphone), **seulement s'il a au moins une offre** | Idem, **ses offres seulement** | Idem | Idem |
| MANAGER sans offre, COLLABORATEUR, RH_ADMIN en Vue manager ou collaborateur | Aucune entrée | Aucune | Aucun | Aucune |

Dans une story, une notification ou une bannière : **des nombres, jamais un nom** (D-066 QTR-02). La liste nominative n'est que dans le bloc d'accueil, pour les deux profils autorisés.

### 3.2 Ordinateur — accueil du RH_ADMIN, mardi 05/01/2027

```
┌─ jules. ──────────────────────────── [▣ Vue RH ▾] ───────────────── [Isabelle LEFEVRE · RH_ADMIN ▾] ┐
│ ░░ Salut Isabelle ! … (JulesHero, texte de l'accueil existant) ░░                                   │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ ⓘ À faire — 1 entretien de recrutement dans les 7 prochains jours.      [ Voir le calendrier ]│ │
│ └──────────────────────────────────────────────────────────────────────────────────────────────┘ │
│ (autres blocs de l'accueil RH : import, absences à traiter…)                                        │
│                                                                                                      │
│ Entretiens de recrutement · 7 prochains jours                                                        │
│ ┌──────────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ jeu. 07/01/2027 · 14:00   Visio · 45 min     Léa MARCHAND — Chargé(e) de paie    [ Ouvrir ]  │ │
│ └──────────────────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- La bannière est un **rappel d'information** (C-12, style Info poudré), pas une alerte d'erreur ; elle **ne vole pas le focus** (`role="status"`).
- Ce bloc **complète TB-01** (accueil manager) : il se place **sous « Qui est absent cette semaine ? »** (QMB-06). Un manager rattaché le voit sur sa propre offre uniquement.
- [Ouvrir] ouvre la fiche du candidat en panneau superposé (RB-10, onglet Candidature).
- Variante, **proposition à valider (QMB-04)** : une seconde ligne dans la bannière « 3 candidatures attendent dans « Nouveau ». » (nombre seulement, avec lien « Voir le tableau »).

### 3.3 Téléphone (390 px) — accueil du MANAGER rattaché

```
┌──────────────────────────────┐
│ (JR) jules.        🔔 2      │
│ ░ Salut Adrien ! … ░         │
│ (○)(○)(○)  stories :         │
│ Demandes (2) · Entretiens :1 │   ← nombres seulement
│ ┌──────────────────────────┐ │
│ │ ⓘ 1 entretien de         │ │
│ │ recrutement dans les 7   │ │
│ │ prochains jours.         │ │
│ │ [ Voir le calendrier ]   │ │
│ └──────────────────────────┘ │
│ … cartes de demandes …       │
│ Entretiens de recrutement    │
│ ┌──────────────────────────┐ │
│ │ jeu. 07/01 · 14:00       │ │
│ │ Visio · 45 min           │ │
│ │ Léa MARCHAND             │ │
│ │ Chargé(e) de paie        │ │
│ │ [ Ouvrir la fiche ]      │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ ▣ Vue manager      Changer ▴ │
│ Accueil Agenda Équipe  Moi   │
└──────────────────────────────┘
```

### 3.4 États

| État | Rendu | Message |
|---|---|---|
| Aucun entretien dans les 7 jours | Pas de bannière ; le bloc dit la phrase | M-REC-91 |
| Chargement du bloc | Squelette dans le bloc, le reste de l'accueil s'affiche | (réf.) M-TDB-32 |
| Erreur du bloc | Texte + [Réessayer], les autres blocs restent | (réf.) M-TDB-33 |

---

## 4. RB-02 — Liste des offres et RB-03 — Offres ouvertes (lecture seule)

### 4.1 RB-02 — Ordinateur, RH_ADMIN (Vue RH)

```
┌ jules. ──────────────────────────────────────────────────────────────────────────────────────────┐
│ Recrutement                                        [ Calendrier ] [ Statistiques ] [ + Nouvelle offre ]│
│ 1 offre active · 3 candidatures reçues                                                              │
│ Afficher :  ( Publiées ) ( Brouillons ) ( Pourvues ) ( Annulées ) ( Toutes )     Service : [ Tous ▾ ]│
│ ┌────────────────────────────────────────────────────────────────────────────────────────────────┐│
│ │ Intitulé              Service  Contrat  Statut        Manager rattaché  Clôture      Candidatures ││
│ │ Chargé(e) de paie      RH      CDI     ✔ Publiée     Adrien FRANCOIS   29/01/2027   3          ││
│ │ Assistant(e) RH        RH      CDD     ✎ Brouillon   — (à choisir)     —            —          ││
│ │ Chargé(e) de recrut.   RH      CDI     ● Pourvue     François PERRIN   30/11/2026   5          ││
│ └────────────────────────────────────────────────────────────────────────────────────────────────┘│
│ Affichage de 3 offres                                                                               │
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Bande de synthèse** (« 1 offre active · 3 candidatures reçues ») = le « Tableau de bord RH : offres actives, candidatures reçues par offre » du CDC §7.1. La colonne « Candidatures » compte **toutes** les cartes de l'offre, quelle que soit leur colonne (RG-REC-35).
- **Statuts** (icône + mot, jamais la couleur seule) : `✎ Brouillon` (neutre) · `✔ Publiée` (succès) · `● Pourvue` (info poudré) · `✕ Annulée` (erreur).
- **Badges en plus** : `⚠ Clôture dépassée` (Attention, quand la date du jour est **strictement** après la clôture, l'offre reste Publiée) ; `⚠ Manager inactif : à réaffecter` (**RH_ADMIN seulement**).
- Colonnes **redimensionnables** et choix des colonnes comme les autres tableaux (D-052). Tri par clic sur l'en-tête, annoncé. Par défaut : « Publiées », puis intitulé A→Z.
- Un clic sur une ligne ouvre le **Kanban** de l'offre (RB-05) ; sur un Brouillon, le formulaire (RB-04). Une offre n'est **jamais supprimée** (pas de bouton « Supprimer »).
- **Jules** : astuce de la barre latérale (« Je ne trie jamais les candidats à ta place. »).

### 4.2 RB-02 — MANAGER rattaché (ordinateur)

Même tableau, titre « **Mes offres** », **sans** bouton « Nouvelle offre », « Statistiques » ni filtre « Brouillons ». Il liste **ses** offres Publiées, Pourvues et Annulées (jamais un Brouillon). Colonne « Candidatures » = le nombre de cartes de **sa** offre. Lien discret sous le tableau : « Voir toutes les offres ouvertes » (RB-03).

### 4.3 RB-02 — Téléphone (390 px), cartes

```
┌──────────────────────────────┐
│ ‹ Recrutement                │
│ Offres · Calendrier · Stats  │  ← onglets (Stats : RH seulement)
│ 1 offre active · 3 candidatures│
│ [ + Nouvelle offre ]  (RH)   │
│ ( Publiées ▾ )               │
│ ┌──────────────────────────┐ │
│ │ Chargé(e) de paie        │ │
│ │ ✔ Publiée                │ │
│ │ RH · CDI · Employé N3    │ │
│ │ Manager : Adrien FRANCOIS│ │
│ │ Clôture le 29/01/2027    │ │
│ │ 3 candidatures           │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```
Aucune colonne retirée par rapport à l'ordinateur : mêmes informations, empilées (C-16).

### 4.4 RB-03 — Offres ouvertes en lecture seule (tous les rôles) — **à valider (QMB-01)**

```
┌──────────────────────────────────────────────────────────────┐
│ Offres d'emploi                                              │
│ Chargé(e) de paie                              ✔ Publiée     │
│ Service RH · CDI · Employé N3 · clôture le 29/01/2027        │
│ Manager : Adrien FRANCOIS                                    │
│ Description du poste … (texte)                               │
│ Profil recherché … (texte)                                   │
│ Compétences souhaitées : Paie · SIRH · DSN                   │
└──────────────────────────────────────────────────────────────┘
```
- Champs de RG-REC-01 **sans** poste de référence. **Ni nombre de candidatures, ni nom, ni historique, ni « manager inactif », ni Brouillon** (liste blanche).
- Accès : lien « Offres d'emploi » dans le menu (ordinateur, pour tous) ou dans « Moi » (téléphone, pour un COLLABORATEUR). Aucun bouton d'action.
- Aucune offre active : « Aucune offre active pour le moment. » (M-REC-03).
- Une offre Pourvue, Annulée ou Brouillon demandée par adresse : page neutre (M-ACC).

---

## 5. RB-04 — Créer, modifier, publier, annuler, réaffecter une offre (RH_ADMIN)

### 5.1 Formulaire — ordinateur

```
┌ Nouvelle offre ──────────────────────────────────────────────────────────  [ Enregistrer en brouillon ] ┐
│ ⓘ Seul l'intitulé est obligatoire pour enregistrer un brouillon. Pour publier, tous les champs * le sont.│
│                                                                                                          │
│ Intitulé du poste *                         Service *                    Type de contrat *               │
│ [ Chargé(e) de paie              ]  0/100   [ RH ▾ ]                      [ CDI ▾ ]                      │
│                                                                                                          │
│ Niveau de classification cible *            Date de publication          Date de clôture *               │
│ [ Employé N3 ▾ ]                            Renseignée à la publication  [ 29/01/2027 📅 ]               │
│ Catégorie déduite : Employé                                                                              │
│                                                                                                          │
│ Description du poste *                                                                                   │
│ [                                                                                    ]  0 / 2 000        │
│ Profil recherché *                                                                                       │
│ [                                                                                    ]  0 / 2 000        │
│                                                                                                          │
│ Compétences souhaitées * (au moins une, 20 au plus)                                                      │
│ [ Paie ✕ ] [ SIRH ✕ ] [ DSN ✕ ]  [ Ajouter une compétence…        ] [Ajouter]      3 / 20               │
│                                                                                                          │
│ Poste de référence (facultatif) — sert au comparatif de compétences                                      │
│ [ Gestionnaire paie ▾ ]    Sans poste de référence, le comparatif sera « impossible ».                   │
│                                                                                                          │
│ Manager rattaché * — il suivra les candidatures                                                          │
│ [ Adrien FRANCOIS (RH) ▾ ]     ⚠ Le manager appartient à un autre service. (si c'est le cas)             │
│                                                                                                          │
│                                     [ Annuler ]   [ Enregistrer en brouillon ]   [ Publier l'offre ]     │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- Libellés **au-dessus** des champs, jamais seulement un placeholder ; astérisque **et** mot « obligatoire » dans l'aide.
- **Service** : les 9 codes (liste fermée). **Type de contrat** : CDI, CDD, Alternance, Stage, Freelance. **Niveau** : les 9 libellés du fichier ; la **catégorie** (Employé / TAM / Cadre) s'affiche en dessous. Aucun texte libre pour ces trois champs.
- **Date de publication** : champ **non modifiable** « Renseignée à la publication » (RG-REC-03). Après publication, elle s'affiche en lecture seule.
- **Compétences** : puces à ajouter une à une (50 caractères au plus, 20 au plus). Un texte qui commence par `=`, `+`, `-` ou `@` est refusé (M-REC-08).
- **Manager rattaché** : liste des **MANAGER actifs** seulement (un RH_ADMIN, un COLLABORATEUR ou un inactif n'y figure pas). Avertissement non bloquant si son service diffère de celui de l'offre.
- **Boutons** : « Publier l'offre » est le bouton principal ; « Enregistrer en brouillon » secondaire. Sur une offre déjà Publiée : « Enregistrer les modifications » ; « Publier » disparaît.
- **Offre Publiée** — actions en haut de page : [Prolonger la clôture] · [Réaffecter] · [Annuler l'offre]. **Offre Pourvue ou Annulée** : formulaire en **lecture seule** + encart M-REC-13.

### 5.2 Publier — erreurs et confirmation (QMB-03)

- Clic sur « Publier l'offre » avec des champs manquants : **résumé des erreurs en haut du formulaire** (`role="alert"`, liens vers chaque champ) : « Pour publier, il manque : Description du poste, Profil recherché. L'offre reste en brouillon. » (M-REC-04). Le focus va au résumé.
- Si tout est complet : **fenêtre de confirmation** (C-13, simple) : titre « Publier l'offre « Chargé(e) de paie » ? » ; texte « Elle sera visible de tous les collaborateurs. Elle ne repassera plus en brouillon : tu pourras seulement la prolonger ou l'annuler. » ; boutons [Annuler] (focus) [Publier l'offre].
- Succès : toast « C'est publié ! … » (M-REC-10). La page passe en « Publiée ».

### 5.3 Annuler une offre (RG-REC-15) — fenêtre de confirmation

```
┌──────────────────────────────────────────────────────────────┐
│ Annuler l'offre « Chargé(e) de paie » ?                      │
│ ⚠ Cette offre a 2 candidatures en cours. Elles passeront en  │
│ « Refusé » avec le motif « Poste pourvu ou offre annulée ».  │
│ Une offre annulée ne se rouvre pas : pour recruter à nouveau,│
│ tu crées une nouvelle offre.                                  │
│                              [ Ne pas annuler ] [ Annuler l'offre ] │
└──────────────────────────────────────────────────────────────┘
```
Offre sans carte active : la phrase des candidatures est retirée. Offre en Brouillon : « Annuler l'offre « … » ? Elle ne sera jamais publiée. » Le **nombre** de cartes est donné, **pas de noms**. Succès : M-REC-12.

### 5.4 Réaffecter, prolonger

- **Réaffecter** (fenêtre) : « Choisis le nouveau manager rattaché » (MANAGER actif) + texte : « Le nouveau manager verra toutes les candidatures de cette offre. L'ancien n'y aura plus accès. » (M-REC-16). Succès : toast.
- **Prolonger la clôture** (fenêtre) : un seul champ date ≥ date actuelle de clôture. Le badge « Clôture dépassée » disparaît si la nouvelle date est dans le futur.
- **Manager inactif** : bandeau Attention en haut de l'offre (RH_ADMIN seulement) : « Le manager de cette offre n'est plus actif. Choisis un autre manager pour que l'équipe puisse suivre les candidatures. » [Réaffecter] (M-REC-15). Dans l'intervalle, seul le RH_ADMIN accède au Kanban.

### 5.5 Téléphone

Formulaire en **une colonne**, blocs courts séparés par des titres (« L'essentiel », « Le poste », « Compétences », « Suivi ») ; barre d'actions collée en bas : [Enregistrer en brouillon] (secondaire) et [Publier l'offre] (principal), 48 px. Compétences : champ + bouton « Ajouter » sous les puces.

### 5.6 États

| État | Rendu | Message |
|---|---|---|
| Enregistrement du brouillon | Toast | M-REC-11 |
| Champ trop long, caractère interdit | Message sous le champ | M-REC-08, 09 |
| Clôture avant la publication | Sous le champ clôture, à la publication | M-REC-05 |
| Manager non actif ou non MANAGER (appel direct) | Sous le champ | M-REC-06 |
| Offre déjà Pourvue ou Annulée | Formulaire en lecture seule + encart | M-REC-13 |
| Pas autorisé (MANAGER, COLLABORATEUR) | Page neutre | M-ACC-01 à 04 |

---

## 6. RB-05 — Kanban (ordinateur)

### 6.1 Structure et état de démonstration (RH_ADMIN, lundi 21/12/2026)

```
┌ jules. ─────────────────────────────── [▣ Vue RH ▾] ───────────────────── [Isabelle LEFEVRE · RH_ADMIN ▾] ┐
│ ‹ Offres                                                                                                   │
│ Chargé(e) de paie                                                    ✔ Publiée                            │
│ Service RH · CDI · Employé N3 · Manager : Adrien FRANCOIS · publiée le 14/12/2026 · clôture le 29/01/2027   │
│ [ + Ajouter un candidat ]   [ Calendrier des entretiens ]   [ Modifier l'offre ]                           │
│                                                                                                            │
│ ┌ Nouveau · 0 ┐┌ Présélectionné · 0 ┐┌ Entretien planifié · 1 ┐┌ Offre envoyée · 1 ┐┌ Intégré · 0 ┐┌ Refusé · 1 ┐│
│ │ Aucune      ││ Aucune             ││ ┌────────────────────┐ ││ ┌────────────────┐││ Aucune      ││┌──────────┐││
│ │ candidature.││ candidature.       ││ │⋮⋮ Léa MARCHAND     │ ││ │⋮⋮ Julie ROUSSEAU│││ candidature.││││ Karim    │││
│ │             ││                    ││ │ Candidature 15/12  │ ││ │ Candidature    │││             ││││ BENALI   │││
│ │             ││                    ││ │ /2026 · LinkedIn   │ ││ │ 17/12/2026     │││             ││││ 16/12/26 │││
│ │             ││                    ││ │ [ Déplacer ▾ ]     │ ││ │ Cooptation     │││             ││││ Indeed   │││
│ │             ││                    ││ └────────────────────┘ ││ │ [ Déplacer ▾ ] │││             ││││ (lecture │││
│ │             ││                    ││                        ││ └────────────────┘││             │││ seule)   │││
│ └─────────────┘└────────────────────┘└────────────────────────┘└───────────────────┘└─────────────┘│└──────────┘││
│                                                                                                            │
│ ┌ Jules ───────────────────────────────────────────────────────────────────────────────────────────────┐ │
│ │ (JulesTipCard) Aucun candidat n'attend dans « Nouveau ». Je ne trie jamais à ta place.                  │ │
│ └─────────────────────────────────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```
*(Les 6 colonnes sont dessinées étroites ; à 1280 px, chaque colonne mesure environ 165 px. « Intégré » et « Refusé » sont deux colonnes distinctes, comme le CDC.)*

**Carte** — exactement : **nom, prénom, date de candidature, source** (CDC §7.2), une poignée `⋮⋮` (glisser) et le bouton **« Déplacer »** (libellé complet pour lecteur d'écran : « Déplacer la candidature de Léa MARCHAND »). Aucune note, aucun score, aucun pourcentage, aucun e-mail ni téléphone. Un clic sur le nom ouvre la fiche (RB-10).

**En-tête de colonne** : nom de l'étape + **compteur** (« Entretien planifié · 1 »). Colonne vide : « Aucune candidature. » (M-REC-20). Les compteurs sont du texte, annoncés par les lecteurs d'écran.

**Ordre des cartes** : date de candidature croissante (la plus ancienne en haut), puis nom A→Z. **Aucun** contrôle de tri, **aucun** filtre « pertinence ».

**Colonnes finales** : « Intégré » et « Refusé » n'ont **aucun** bouton « Déplacer » (définitives). La carte reste cliquable (fiche en lecture seule). Une carte « Refusé » affiche en plus « Refusé le 17/12/2026 » (**date seulement**, pas de motif sur la carte).

**Barre d'état de l'offre** (au-dessus des colonnes) : offre Publiée → rien. **Pourvue ou Annulée** → encart « Cette offre est pourvue : le tableau est en lecture seule. » (M-REC-31) ; **plus aucun** bouton « Déplacer » ni « Ajouter un candidat ». **Clôture dépassée** → badge `⚠ Clôture dépassée` à côté du statut, saisie encore possible (avertissement à la saisie).

### 6.2 Différences selon le rôle

| Élément | RH_ADMIN | MANAGER rattaché |
|---|---|---|
| Colonnes visibles | Les 6 | Les 6 |
| Colonnes **Offre envoyée** et **Intégré** | Normales, avec boutons | **En-tête avec la mention `🔒 Réservé au service RH`** (texte écrit), pas de zone de dépôt, cartes visibles en lecture (QMB-02) |
| Menu « Déplacer » | Tous les mouvements permis | Nouveau ↔ Présélectionné ↔ Entretien planifié, « Refuser » ; les choix vers/depuis « Offre envoyée » sont **affichés avec la raison écrite** |
| « Ajouter un candidat » | Oui | Oui (sur son offre) |
| « Modifier l'offre », « Calendrier » | Oui | « Calendrier » seulement |
| JulesTipCard | Oui | Oui |

### 6.3 Glisser-déposer (ordinateur et tablette à l'horizontale)

1. On saisit la carte par la **poignée `⋮⋮`** (souris, trackpad, doigt sur tablette). La carte prend l'ombre flottante.
2. Les **seules** colonnes de dépôt valides s'entourent d'une **bordure pointillée terracotta** avec le texte « Dépose ici » : la colonne **voisine** (suivante, précédente) et **« Refusé »**, selon les droits du rôle.
3. Lâcher sur une colonne valide : le serveur contrôle ; succès = la carte se place, toast « La candidature de Léa MARCHAND est passée en « Présélectionné ». » (M-REC-22) ; la colonne d'arrivée et la colonne de départ mettent à jour leur compteur.
4. Lâcher sur « Refusé » : la **fenêtre de motif** s'ouvre (RB-08) ; **la carte reste à sa place** tant que le refus n'est pas confirmé.
5. Lâcher sur une colonne non valide (saut) : la carte **revient** et le message M-REC-24 s'affiche (« Une candidature avance d'une étape à la fois… »).
6. Lâcher sur « Entretien planifié » **sans entretien planifié** : la fenêtre « Planifier un entretien » s'ouvre (RB-11) ; la carte avance **seulement** quand l'entretien est enregistré.
7. Échap pendant le glissement : annule.
8. **Sur téléphone et tablette verticale (< 1024 px) : pas de glisser-déposer**, uniquement les boutons.

### 6.4 Clavier et lecteur d'écran

- Ordre de tabulation : bouton « Ajouter un candidat » → colonne 1 (nom de chaque carte, puis son bouton « Déplacer ») → colonne 2 → … Les colonnes sont des **groupes** étiquetés par leur titre (« Nouveau, 3 candidatures »).
- Sur « Déplacer » : `Entrée` ou `Espace` ouvre le menu ; `↓ ↑` parcourent les choix ; `Entrée` choisit ; `Échap` ferme et **rend le focus au bouton**.
- Après un mouvement : le **focus** va sur la carte à sa nouvelle place (ou, si la colonne est lue autrement, sur le titre de la colonne d'arrivée) et une **annonce vocale** donne le résultat (M-REC-34).
- Le glisser-déposer n'est **jamais** le seul moyen.

### 6.5 États

| État | Rendu | Message |
|---|---|---|
| Chargement | Squelette de 6 colonnes ; titre et boutons visibles ; `aria-busy` | M-REC-190 |
| Offre sans aucune candidature | JulesState vide (`jules-ordi`) au centre du tableau + bouton « Ajouter un candidat » ; **les 6 colonnes restent affichées** avec leur compteur à 0 au-dessus | M-REC-21 |
| Offre Pourvue ou Annulée | Lecture seule | M-REC-31 |
| Déplacement échoué (réseau) | Notification qui ne se ferme pas seule, carte à sa place | M-REC-33 |
| Autre utilisateur a déplacé la carte | Notification + [Actualiser] | M-REC-30 |
| Accès refusé | Page neutre | M-ACC-01 à 04 |

---

## 7. RB-06 — Kanban sur téléphone (390 px) et tablette verticale

```
┌──────────────────────────────┐
│ ‹ Offres                     │
│ Chargé(e) de paie  ✔ Publiée │
│ RH · CDI · Manager : Adrien  │
│ [ + Ajouter un candidat ]    │
│ ┌──────────────────────────┐ │
│ │ ◉ Nouveau 3 │ ○ Présél. 0│ │  ← puces défilantes, libellé complet
│ │ ○ Entretien 0 │ ○ Offre 0│ │    sous la puce : « Étape 1 sur 5 »
│ │ ○ Intégré 0 │ ○ Refusé 0 │ │
│ └──────────────────────────┘ │
│ Nouveau · 3 candidatures     │
│ ┌──────────────────────────┐ │
│ │ Léa MARCHAND             │ │
│ │ Candidature le 15/12/2026│ │
│ │ Source : LinkedIn        │ │
│ │ [  Déplacer  ]  (48 px)  │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Karim BENALI  …  Indeed  │ │
│ │ [  Déplacer  ]           │ │
│ └──────────────────────────┘ │
│ ┌──────────────────────────┐ │
│ │ Julie ROUSSEAU … Cooptation│
│ │ [  Déplacer  ]           │ │
│ └──────────────────────────┘ │
├──────────────────────────────┤
│ Accueil Agenda Équipe  Moi   │
└──────────────────────────────┘
```

- **Barre d'étapes** (C-18, indicateur) : les **6 colonnes avec leur compteur**, toujours visibles en haut ; l'étape affichée est cochée **et** écrite (`aria-current="step"`). Un appui sur une puce change de colonne. **Pas de glisser-déposer** ni de défilement horizontal de la page.
- Le bouton « Déplacer » ouvre une **feuille du bas** (choix de 56 px, un appui = un choix) ; « Refuser » ouvre la fenêtre de motif en plein écran.
- Même contenu de carte que sur ordinateur (nom, prénom, date, source). Aucune information ajoutée pour « gagner de la place ».
- Pour un **manager**, les puces « Offre envoyée » et « Intégré » portent la mention « Réservé au service RH » en petit sous le libellé ; la colonne s'ouvre en lecture.

---

## 8. RB-07 — « Déplacer » : menu, règles, refus de mouvement

### 8.1 Ce que le menu propose, colonne par colonne

| La carte est dans | Choix proposés (dans cet ordre) | Particularités |
|---|---|---|
| **Nouveau** | « Passer en « Présélectionné » » · « Refuser la candidature… » | — |
| **Présélectionné** | « Revenir en « Nouveau » » · « Passer en « Entretien planifié » » · « Refuser la candidature… » | Sans entretien planifié : la planification s'ouvre (RB-11) |
| **Entretien planifié** | « Revenir en « Présélectionné » » · « Passer en « Offre envoyée » » · « Refuser la candidature… » | **Manager** : « Passer en « Offre envoyée » » affiché **avec la raison** « Réservé au service RH » ; le serveur refuse le retour s'il reste un entretien planifié à venir (M-REC-29) |
| **Offre envoyée** | « Revenir en « Entretien planifié » » · « Passer en « Intégré » » · « Refuser la candidature… » | Retour et « Intégré » : **RH seulement** ; « Intégré » ouvre RB-13 |
| **Intégré**, **Refusé** | **Aucun** (colonnes définitives) | Bouton « Déplacer » absent |

**Aucun choix de saut** n'existe dans le menu : on ne peut donc pas « sauter » par le bouton. « Refuser » est le dernier choix, séparé par un trait, en texte erreur **avec** le mot « Refuser ».

### 8.2 Aspect du menu (ordinateur, menu déroulant ; téléphone, feuille du bas)

```
 [ Déplacer ▾ ]                         Feuille du bas (390 px)
┌──────────────────────────────┐        ┌──────────────────────────────┐
│ Revenir en « Nouveau »       │        │ Déplacer Léa MARCHAND     [×]│
│ Passer en « Entretien planifié »│     │ Revenir en « Nouveau »       │
│ ──────────────────────────── │        │ Passer en « Entretien planifié »│
│ Refuser la candidature…      │        │ Refuser la candidature…      │
└──────────────────────────────┘        └──────────────────────────────┘
Menu d'un manager, carte dans « Entretien planifié » :
┌─────────────────────────────────────────────────────────┐
│ Revenir en « Présélectionné »                           │
│ Passer en « Offre envoyée » — réservé au service RH     │  ← texte lisible, non cliquable (aria-disabled)
│ ─────────────────────────────────────────────────────── │
│ Refuser la candidature…                                 │
└─────────────────────────────────────────────────────────┘
```

### 8.3 Refus d'un mouvement par le serveur (rien ne bouge, la carte reste à sa place)

| Situation | Message (toast d'erreur qui ne se ferme pas seul) | Action proposée |
|---|---|---|
| Saut de colonne (1→3, 1→4, 2→4) | M-REC-24 | — |
| Retour de plusieurs colonnes | M-REC-25 | — |
| Sortie d'une colonne finale | M-REC-26 | — |
| Étape réservée au RH (manager) | M-REC-27 | — |
| « Entretien planifié » sans entretien | M-REC-28 | [Planifier un entretien] |
| Retour depuis « Entretien planifié » avec entretien planifié à venir | M-REC-29 | [Voir l'entretien] |
| Carte déplacée entre-temps par une autre personne | M-REC-30 | [Actualiser] |
| Offre Pourvue ou Annulée | M-REC-31 | — |
| Carte déjà « Refusé » ou « Intégré » | M-REC-32 | — |
| Réseau | M-REC-33 | [Réessayer] |

---

## 9. RB-08 — Fenêtre « Refuser la candidature » (motif obligatoire)

Dérivée de A-08 (refus d'une demande d'absence) : même structure, mêmes réflexes. **Plein écran sous 1024 px.**

```
┌──────────────────────────────────────────────────────────────────┐
│ Refuser la candidature de Karim BENALI ?                          │
│ Offre « Chargé(e) de paie » · actuellement « Présélectionné »     │
│                                                                    │
│ Motif du refus *  (obligatoire)                                    │
│ ( ) Profil ne correspondant pas au poste                           │
│ (•) Compétences insuffisantes                                      │
│ ( ) Autre candidat retenu                                          │
│ ( ) Désistement du candidat                                        │
│ ( ) Prétentions salariales incompatibles                           │
│ ( ) Autre                                                          │
│                                                                    │
│ Commentaire (facultatif)                                           │
│ ⓘ Indique uniquement des éléments objectifs en lien avec le poste. │
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │                                                                │ │
│ └────────────────────────────────────────────────────────────────┘ │
│ 0 / 255 · Seuls le service RH et le manager de l'offre le liront.  │
│                                                                    │
│                         [ Ne pas refuser ]   [ Refuser la candidature ] │
└──────────────────────────────────────────────────────────────────┘
```

- **Six motifs**, liste fermée, dans l'ordre de RG-REC-13. **Aucun motif pré-choisi** (la capture ci-dessus en montre un pour l'exemple). Le motif « Poste pourvu ou offre annulée » **n'est pas proposé** (clôtures automatiques seulement).
- **Consigne d'objectivité** juste **au-dessus** du champ de commentaire, en encart Info (icône ⓘ + texte), **toujours visible** (non repliée).
- Commentaire **facultatif**, y compris pour « Autre » (D-063). 255 caractères au plus, compteur en direct.
- **Focus à l'ouverture** sur « Ne pas refuser » ; Échap = « Ne pas refuser » ; « Refuser la candidature » est le bouton principal **de la fenêtre**.
- **Erreurs** : sans motif → M-REC-42 sous le groupe ; 256 caractères → M-REC-43 sous le champ.
- **Succès** : toast M-REC-44. La carte passe en « Refusé », en lecture seule ; la **date de fin de conservation** s'affiche dans sa fiche.
- **Depuis le glisser-déposer** : la fenêtre s'ouvre à l'identique ; « Ne pas refuser » remet la carte à sa place.

---

## 10. RB-09 — Saisir un candidat

### 10.1 Formulaire (fenêtre latérale de 480 px sur ordinateur ; plein écran sur téléphone)

```
┌ Ajouter un candidat ───────────────────────────────────────────────────  [×] ┐
│ ┌──────────────────────────────────────────────────────────────────────────┐ │
│ │ ⓘ Personnes fictives uniquement. Utilise une adresse en @example.org.     │ │
│ └──────────────────────────────────────────────────────────────────────────┘ │
│ Offre : Chargé(e) de paie                                                    │
│ Nom *                         Prénom *                                       │
│ [ MARCHAND            ]       [ Léa                ]                         │
│ E-mail *                                                                     │
│ [ lea.marchand@example.org                                  ]                │
│ Téléphone (facultatif)                                                       │
│ [ 06 39 98 00 01                ]                                            │
│ Source *                       Date de candidature *                         │
│ [ LinkedIn ▾ ]                 [ 15/12/2026 📅 ]                              │
│ Compétences déclarées (facultatif, 20 au plus)                               │
│ [ SIRH ✕ ][ Paie ✕ ][ Recrutement ✕ ][ Excel ✕ ]  [ Ajouter…          ]      │
│ CV (facultatif) : tu pourras l'ajouter depuis la fiche du candidat.          │
│                                                                              │
│ Rien d'autre n'est demandé : pas de date de naissance, de photo, d'adresse   │
│ ni de situation familiale. Ce n'est pas utile pour le poste.                 │
│                                       [ Annuler ]   [ Ajouter le candidat ]  │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Champs** : exactement ceux de RG-REC-17 (nom, prénom, e-mail, téléphone, source) + date de candidature + compétences. **Aucun** champ de la liste interdite (naissance, âge, sexe, photo, nationalité, adresse, situation familiale, santé, rémunération, numéro de sécurité sociale), **aucun champ libre « autre information »**.
- **Source** : LinkedIn, Indeed, Candidature spontanée, Cooptation, Autre (liste fermée).
- **Date de candidature** : aujourd'hui par défaut ; ni dans le futur, ni avant la date de publication de l'offre (M-REC-66).
- **Téléphone** : chiffres, espaces, points, tirets, « + », 20 caractères au plus (M-REC-65).
- **Adresse hors `@example.org`** : avertissement **non bloquant** sous le champ (M-REC-64) ; on peut enregistrer quand même.
- **Offre à clôture dépassée** : encart Attention en haut du formulaire « La date de clôture est dépassée (29/01/2027). Tu peux saisir une candidature. » (M-REC-14).
- **E-mail déjà présent sur cette offre** (insensible à la casse) : erreur M-REC-63. Sur une **autre** offre : accepté (deux fiches indépendantes).
- **Succès** : la fenêtre se ferme, la carte apparaît en « Nouveau », toast M-REC-68, focus sur la nouvelle carte.
- **Pas de modification du candidat** dans cette maquette : voir QMB-08.
- Bouton « Ajouter un candidat » **absent** si l'offre n'est pas Publiée (Brouillon, Pourvue, Annulée).

---

## 11. RB-10 — Fiche candidat en panneau superposé (CDC §7.3)

### 11.1 Contenant

- **Ordinateur** : panneau **à droite, 480 px**, par-dessus le Kanban (qui reste visible et assombri à gauche). Le Kanban **ne rétrécit pas** (X-08, QJ-14). En haut du panneau : nom, **indicateur d'étapes** (C-18) montrant l'étape actuelle **écrite** (« Étape 3 sur 5 — Entretien planifié »), actions. Fermer : [×], Échap, ou clic hors du panneau ; le focus **revient sur la carte** qui l'a ouvert.
- **Téléphone et tablette verticale** : **plein écran**, bouton « ‹ Retour au tableau » en haut.
- **Trois onglets** (C-04) : **Candidature** · **Notes** · **Historique**. Les notes sont dans leur propre onglet, **chargées seulement à l'ouverture de cet onglet** (QRB, §5.3 et §8).
- Titre de l'onglet du navigateur : « Candidature — jules. » ; adresse avec un identifiant **opaque**. **Aucun Jules** dans le panneau.

### 11.2 En-tête et onglet « Candidature » — RH_ADMIN ou manager rattaché (carte « Entretien planifié »)

```
┌──────────────────────────────────────────────────────────  [×] ┐
│ Léa MARCHAND                                                   │
│ Chargé(e) de paie · Candidature du 15/12/2026 · LinkedIn       │
│ ✔ Nouveau ─ ✔ Présélectionné ─ ◉ Entretien planifié ─ ○ Offre envoyée ─ ○ Intégré │
│ Étape 3 sur 5 — Entretien planifié                             │
│ [ Planifier un entretien ]  [ Déplacer ▾ ]  [ Refuser ]       │
│ ┌ Candidature ┐ Notes  Historique                              │
│ ├────────────────────────────────────────────────────────────┤
│ │ Coordonnées                                                │
│ │ E-mail : lea.marchand@example.org                          │
│ │ Téléphone : 06 39 98 00 01                                 │
│ │                                                            │
│ │ CV                                                         │
│ │ 📄 cv-lea-marchand.pdf (PDF, 300 Ko)                        │
│ │ [ Ouvrir le CV ]   [ Remplacer le CV ]                     │
│ │                                                            │
│ │ Compétences déclarées                                      │
│ │ SIRH · Paie · Recrutement · Excel                          │
│ │                                                            │
│ │ Comparatif avec le poste « Gestionnaire paie »             │
│ │ ⓘ Aide à la lecture : le comparatif ne note personne et ne │
│ │ décide de rien. C'est toi qui choisis.                     │
│ │ ✔ En commun            SIRH · Recrutement                  │
│ │ ○ Manquantes pour le poste   Communication · GPEC ·        │
│ │                        Gestion admin RH                    │
│ │ ＋ En plus chez le candidat   Excel · Paie                 │
│ │ (listes classées par ordre alphabétique)                   │
│ │                                                            │
│ │ Entretiens                                                 │
│ │ jeu. 07/01/2027 · 14:00 · Visio · 45 min · Planifié        │
│ │ Avec : Adrien FRANCOIS, Christophe FONTAINE                │
│ │ [ Marquer comme réalisé ]  [ Annuler l'entretien ]         │
│ │                                                            │
│ │ ┌ Conservation ─────────────────────────────────────────┐ │
│ │ │ Conservation : calculée à la décision (2 ans après un  │ │
│ │ │ refus). En production, les candidatures non retenues   │ │
│ │ │ seraient supprimées ou anonymisées à cette date.       │ │
│ │ └────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
```

**Comparatif** (RG-REC-19) :
- **Trois listes** de libellés, **jamais** de score, de pourcentage, de barre, de jauge ni de compteur « 2 sur 5 ». Ordre **alphabétique** dans chaque liste (pas d'ordre de pertinence). Icône **et** mot pour chaque liste.
- Aucun nom ni nombre de titulaires du poste de référence (liste blanche).
- Sans poste de référence ou sans titulaire actif : le bloc montre seulement « Aucun collaborateur actif n'occupe ce poste : comparatif impossible. » (M-REC-72), **sans** les trois listes.
- Candidat sans compétence déclarée : « Aucune compétence déclarée. » dans la zone, et le comparatif montre uniquement « Manquantes pour le poste ».

**CV** (RG-REC-18) :

| État | Rendu |
|---|---|
| Aucun CV | « Aucun CV joint. » + [Ajouter un CV] (deux choix : « Un fichier PDF » ou « Un lien https:// ») |
| Fichier PDF | Nom du fichier, taille, [Ouvrir le CV] (téléchargé en pièce jointe, adresse temporaire créée après contrôle) ; [Remplacer le CV] avec la phrase « Le CV actuel sera supprimé. » |
| Lien | Domaine affiché (« exemple.org ») + « s'ouvre dans un nouvel onglet » ; [Ouvrir le lien] |
| Erreurs d'envoi | M-REC-69 (format, 2 Mo, faux PDF, fichier vide, lien non https) — **avant** tout enregistrement |

**Entretiens** : liste des entretiens de la candidature avec **statut écrit** : « Planifié », « Réalisé », « Annulé » ; un entretien « Planifié » dont l'heure est passée affiche « À renseigner » (Attention) + M-REC-88. Boutons « Marquer comme réalisé » (actif à partir de l'heure de début, sinon M-REC-87) et « Annuler l'entretien » (fenêtre simple). Un interlocuteur devenu inactif est suivi de « (inactif) ».

**Actions de l'en-tête** : « Planifier un entretien » est le bouton principal (présent uniquement pour une carte en colonne active, sur une offre Publiée) ; « Déplacer » (même menu que RB-07) ; « Refuser ». Carte **Refusé** ou **Intégré**, ou offre **Pourvue/Annulée** : **aucune action**, encart « Cette candidature est « Refusé » : elle ne se modifie plus. » (M-REC-32).

**Conservation** (encart **à part**, jamais mélangé à autre chose — RJ-07) :

| Situation | Texte |
|---|---|
| Candidature en cours | M-REC-74a : « Conservation : calculée à la décision (2 ans après un refus). En production, les candidatures non retenues seraient supprimées ou anonymisées à cette date. » |
| Refusé (ex. Karim, 17/12/2026) | M-REC-74b : « Conservation jusqu'au 17/12/2028 (2 ans après la fin de la candidature). En production, les candidatures non retenues seraient supprimées ou anonymisées à cette date. » |
| Intégré (ex. Julie) | **Deux textes possibles, à trancher (QMB-09)** — M-REC-74c (règle RG-REC-21) : « Durée de conservation non applicable : les données sont reprises dans le dossier du salarié. » ; M-REC-74d (proposition rgpd QRB-05) : « Pièces du recrutement (CV, notes) : conservation jusqu'au 04/01/2029 ; les données utiles au contrat sont reprises dans le dossier du salarié. » |

### 11.3 Onglet « Notes » (séparé)

```
┌ Candidature  ┌ Notes ┐  Historique ───────────────────────────┐
│ 🔒 Visible seulement du service RH et du manager de l'offre.   │
│                                                                │
│ 07/01/2027 15:10 — Adrien FRANCOIS · entretien du 07/01/2027   │
│ Bonne maîtrise de la paie, à confirmer sur la DSN.             │
│ ─────────────────────────────────────────────────────────────  │
│ Ajouter une note                                                │
│ ⓘ Note uniquement des éléments objectifs en lien avec le poste.│
│ [                                                           ]  │
│ 0 / 2 000 · Une note ne se modifie pas : pour corriger,         │
│ ajoute une nouvelle note.                                       │
│ Rattacher à un entretien (facultatif) : [ — ▾ ]                 │
│                                           [ Ajouter la note ]   │
└────────────────────────────────────────────────────────────────┘
```
- Les notes sont **du texte brut** affiché comme texte (aucun code interprété). Classées **du plus ancien au plus récent**. Chaque note : date, heure, **auteur** (nom, « (inactif) » si besoin). **Ni bouton « Modifier », ni « Supprimer »** (l'absence est voulue).
- Consigne d'objectivité **au-dessus** du champ, **toujours visible**.
- Carte Refusé ou Intégré : zone de saisie **absente**, encart de lecture seule (M-REC-71c).
- Aucune note n'apparaît ailleurs : ni Kanban, ni calendrier, ni PDF, ni alerte.
- Aucune note : « Aucune note pour le moment. » (M-REC-71e).

### 11.4 Onglet « Historique »

```
┌ Candidature  Notes  ┌ Historique ┐ ─────────────────────────────┐
│ 15/12/2026 09:05  Candidature créée en « Nouveau »  — Adrien FRANCOIS            │
│ 16/12/2026 09:30  « Nouveau » → « Présélectionné »   — Adrien FRANCOIS            │
│ 17/12/2026 11:00  « Présélectionné » → « Entretien planifié » — Isabelle LEFEVRE  │
│ …                                                                                │
└──────────────────────────────────────────────────────────────────────────────────┘
```
- Du **plus ancien au plus récent** ; format `JJ/MM/AAAA HH:MM` (Europe/Paris) ; **auteur** à chaque ligne ; un retour en arrière porte la mention « Retour en arrière » (écrite). Un refus : « « Présélectionné » → « Refusé », motif : Compétences insuffisantes » + commentaire éventuel. Clôture automatique : « Système (déclenché par Isabelle LEFEVRE) — motif : Poste pourvu ou offre annulée ».
- **Aucune ligne modifiable ni supprimable.** Un auteur devenu inactif garde son nom suivi de « (inactif) ».

### 11.5 Téléphone

Plein écran ; onglets **Candidature · Notes · Historique** en haut, défilants ; actions en **barre collée en bas** : [Planifier un entretien] (principal) et [Plus…] (ouvre « Déplacer », « Refuser »). Les listes du comparatif s'empilent. Le bouton « Ouvrir le CV » mesure 48 px.

---

## 12. RB-11 — Planifier un entretien

### 12.1 Formulaire (fenêtre de 480 px ; plein écran sur téléphone)

```
┌ Planifier un entretien — Léa MARCHAND ────────────────────────── [×] ┐
│ Type d'entretien *                                                    │
│ ( ) Téléphonique   (•) Visio   ( ) Présentiel                         │
│ Date *                    Heure de début *       Durée *              │
│ [ 07/01/2027 📅 ]         [ 14:00 ]              [ 45 minutes ▾ ]     │
│ Interlocuteur(s) * (de 1 à 5)                                         │
│ [ Chercher un collaborateur…                                    ]     │
│ [ Adrien FRANCOIS · RH ✕ ] [ Christophe FONTAINE · IT ✕ ]            │
│ ┌─ Avertissements (tu peux continuer) ──────────────────────────────┐ │
│ │ ⚠ Christophe FONTAINE est absent(e) ce jour-là.                   │ │
│ └───────────────────────────────────────────────────────────────────┘ │
│ ⓘ Les interlocuteurs ne sont pas prévenus par l'application :         │
│   pense à les avertir.                                                │
│                              [ Annuler ]   [ Planifier l'entretien ]  │
└───────────────────────────────────────────────────────────────────────┘
```

- **Champs obligatoires** : type, date, heure, durée (15 à 240 minutes, **par pas de 15** : liste de choix), interlocuteur(s) (1 à 5).
- **Interlocuteurs** : champ de recherche + liste des **collaborateurs actifs** seulement (nom, prénom, **service**, rien d'autre : ni e-mail, ni poste détaillé, ni profil). Tout profil est admis. Chaque personne choisie devient une puce avec bouton « ✕ » (libellé « Retirer Christophe FONTAINE »).
- **Avertissements non bloquants** (encart Attention, icône + texte, annoncés en `role="status"`) :
  - week-end : M-REC-81 ; jour férié : M-REC-82 ;
  - **absence d'un interlocuteur** : M-REC-83 — **sans jamais dire le type** (ni « congés », ni « maladie ») ; calculée uniquement pour la date choisie ; une demande en attente ne déclenche rien.
- **Erreurs bloquantes** : instant passé (M-REC-80) ; durée hors pas (M-REC-85) ; 0 ou plus de 5 interlocuteurs (M-REC-84).
- **Depuis un déplacement vers « Entretien planifié »** : le titre devient « Planifier un entretien pour passer Léa MARCHAND en « Entretien planifié » » ; après enregistrement, **la carte avance toute seule** (et le toast le dit).
- **Succès** : toast M-REC-86 ; l'entretien apparaît dans la fiche et au calendrier.
- Bouton absent sur une candidature Refusé ou Intégré (M-REC-94).

---

## 13. RB-12 — Calendrier des entretiens (CDC §7.4)

### 13.1 Ordinateur — vue « Semaine » (RH_ADMIN, semaine du 04/01/2027)

```
┌ Calendrier des entretiens ───────────────────────────────────────────────────────────────────────────┐
│ Offre : [ Toutes les offres ▾ ]     ( Semaine ) ( Mois )          ‹ Semaine précédente  [ Aujourd'hui ]  Semaine suivante › │
│ Du 4 au 10 janvier 2027                                                                                │
│        lun. 04     mar. 05     mer. 06     jeu. 07            ven. 08     sam. 09     dim. 10        │
│ 09:00 │          │          │          │                  │          │ (week-end, │ (week-end) │
│ 12:00 │          │          │          │                  │          │  colonnes  │            │
│ 14:00 │          │          │          │ ┌───────────────┐│          │  étroites) │            │
│       │          │          │          │ │14:00 Visio 45m││          │            │            │
│       │          │          │          │ │Léa MARCHAND   ││          │            │            │
│       │          │          │          │ │Chargé(e) paie ││          │            │            │
│       │          │          │          │ └───────────────┘│          │            │            │
│ 18:00 │          │          │          │                  │          │            │            │
│ Légende : plein = Planifié · ✔ = Réalisé · ⚠ « À renseigner » = heure passée, à marquer          │
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```
- **7 colonnes** (lundi à dimanche) pour que ni un entretien du samedi ni du dimanche (permis avec avertissement) ne soit invisible ; les colonnes de week-end sont plus étroites (QMB-07). Le jour courant a un en-tête poudré **et** le mot « aujourd'hui ».
- **Contenu d'un créneau** (texte complet, pas seulement une couleur) : heure, type, durée, **nom du candidat**, poste. Aucune note, aucun CV, aucun motif.
- Statuts : **Planifié** (créneau plein) ; **Réalisé** (✔ + « Réalisé ») ; **« À renseigner »** (⚠ + texte) ; les **Annulés sont masqués**.
- Un clic ou `Entrée` sur un créneau ouvre la **fiche** (RB-10) en panneau, onglet Candidature.
- **Filtre « Offre »** : le RH_ADMIN choisit une offre ou « Toutes les offres » ; le manager rattaché n'a que **ses offres**.
- Navigation : « Semaine précédente », « Semaine suivante », « Aujourd'hui » ; bornes du calendrier 01/01/2026 → 31/12/2027 (M-REC-92, réf. M-TDB-22/23).

### 13.2 Ordinateur — vue « Mois » (janvier 2027)

```
┌ Janvier 2027 ──────────────── ‹ Mois précédent   [ Aujourd'hui ]   Mois suivant › ───────────┐
│  lun    mar    mer    jeu    ven    sam    dim                                               │
│                              1      2      3                                                 │
│   4      5      6      7      8      9     10                                                │
│                         ┌──────┐                                                              │
│                         │14:00 Léa M.│ ← « 14:00 · Léa MARCHAND » (texte complet au survol,   │
│                         │+0 autre│     au clavier et dans la liste du jour)                  │
│  11     12     13     14     15     16     17                                                │
│ Jeudi 07/01/2027 — 1 entretien : 14:00 · Visio · Léa MARCHAND — Chargé(e) de paie  [ Ouvrir ] │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```
Chaque jour montre **au plus 2 entretiens** puis « + n autres » ; le **jour choisi** liste tous ses entretiens sous la grille (lisible au clavier). Un jour avec entretien porte un **nombre** (« 1 ») en plus du fond.

### 13.3 Téléphone (390 px) — liste par jour

```
┌──────────────────────────────┐
│ ‹ Recrutement  Calendrier    │
│ ( Semaine ) ( Mois )         │
│ ‹ Semaine préc.  Semaine suiv. ›│
│ Du 4 au 10 janvier 2027      │
│ lun. 04/01 — Aucun entretien │
│ jeu. 07/01                   │
│ ┌──────────────────────────┐ │
│ │ 14:00 · Visio · 45 min   │ │
│ │ Léa MARCHAND             │ │
│ │ Chargé(e) de paie        │ │
│ │ Planifié                 │ │
│ └──────────────────────────┘ │
│ ven. 08/01 — Aucun entretien │
└──────────────────────────────┘
```
La vue « Mois » sur téléphone est un mini-calendrier (jours avec un nombre d'entretiens) au-dessus de la **liste du jour choisi**.

### 13.4 États

| État | Message |
|---|---|
| Aucun entretien sur la période | M-REC-90 |
| Chargement | Squelette de grille ; « Je prépare le calendrier… » (M-REC-190) |
| Bornes atteintes | M-REC-92 |
| Accès refusé (COLLABORATEUR, manager non rattaché, 1004 interlocuteur) | Page neutre ; **l'entretien n'apparaît pas** |

---

## 14. RB-13 — Fenêtre de confirmation « Intégré » (RH_ADMIN)

```
┌──────────────────────────────────────────────────────────────────┐
│ Passer Julie ROUSSEAU en « Intégré » ?                           │
│ Offre « Chargé(e) de paie » · actuellement « Offre envoyée »     │
│                                                                    │
│ Date d'arrivée *                                                   │
│ [ 04/01/2027 📅 ]  (lundi)   ⚠ (si samedi/dimanche/férié) Le 02/01/2027 est un samedi. Tu peux continuer. │
│                                                                    │
│ ⚠ C'est définitif. Tu ne pourras pas revenir en arrière.           │
│ • L'offre « Chargé(e) de paie » passera en « Pourvue ».            │
│ • Les 1 autre(s) candidature(s) en cours passeront en « Refusé »,  │
│   avec le motif « Poste pourvu ou offre annulée ».                 │
│ • La fiche d'onboarding sera créée. Le collaborateur, lui, n'est   │
│   créé que lorsque tu le décides.                                  │
│                                                                    │
│                       [ Annuler ]   [ Passer en « Intégré » ]      │
└──────────────────────────────────────────────────────────────────┘
```
- **Focus à l'ouverture sur « Annuler »** ; Échap = Annuler ; **plein écran** sous 1024 px.
- La date d'arrivée est **obligatoire**, **aujourd'hui ou plus tard** (M-REC-101, 102). Week-end ou jour férié : avertissement non bloquant (M-REC-103).
- Le nombre d'autres candidatures en cours est un **nombre** (pas de noms). Zéro : la ligne est retirée.
- **Succès** : on arrive sur la **fiche d'onboarding** (RB-14) avec un bandeau M-REC-104. **Échec** (la fiche n'a pas pu être créée) : rien n'est modifié, l'offre reste Publiée (M-REC-105).
- Seul le RH_ADMIN (vue RH) voit « Passer en « Intégré » » ; un manager voit la raison écrite (RB-07).
- Une seconde tentative sur une offre déjà pourvue : M-REC-106.

---

## 15. RB-14 — Fiche d'onboarding (CDC §7.5)

### 15.1 Ordinateur — vue RH_ADMIN (Julie ROUSSEAU, mardi 04/01/2027, 09:05)

```
┌ Onboarding — Julie ROUSSEAU ───────────────────────── [ Exporter en PDF ] ─────────────────────────┐
│ ‹ Chargé(e) de paie                                                                                 │
│ ┌ Informations ──────────────────────────────────────────────────────────────────────────────────┐ │
│ │ Poste : Chargé(e) de paie     Service : RH       Contrat : CDI    Niveau : Employé N3 (Employé)│ │
│ │ Manager : Adrien FRANCOIS     Intégrée le 22/12/2026                                           │ │
│ │ Date d'arrivée : lundi 04/01/2027  [ Corriger la date ]                                        │ │
│ │ Fin de période d'essai : 03/03/2027                                                            │ │
│ │ (durée maximale légale ; la durée réelle est celle du contrat ; renouvellement non géré)       │ │
│ └────────────────────────────────────────────────────────────────────────────────────────────────┘ │
│ Avancement : 1 tâche sur 6 · 17 %    [█░░░░░░░░░░░]                                                │
│ ┌ Checklist d'intégration ───────────────────────────────────────────────────────────────────────┐ │
│ │ ☐ 1. Accueil RH              Responsable : service RH      —                                    │ │
│ │ ☑ 2. Remise du matériel      Responsable : manager         04/01/2027 09:00 — Adrien FRANCOIS  │ │
│ │ ☐ 3. Accès informatiques     Responsable : manager         —                                    │ │
│ │ ☐ 4. Présentation de l'équipe Responsable : manager        —                                    │ │
│ │ ☐ 5. Formation d'intégration Responsable : manager         —                                    │ │
│ │ ☐ 6. Fin de période d'essai  Responsable : manager         À venir : cochable à partir du 03/03/2027│ │
│ └────────────────────────────────────────────────────────────────────────────────────────────────┘ │
│ ┌ Collaborateur ─────────────────────────────────────────────────────────────────────────────────┐ │
│ │ Fiche collaborateur non créée.                                    [ Créer le collaborateur ]   │ │
│ └────────────────────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 15.2 Qui coche quoi (RG-REC-31)

| Tâche | Responsable affiché | RH_ADMIN | MANAGER rattaché | Autre |
|---|---|---|---|---|
| 1. Accueil RH | Service RH | **Coche et décoche** | **Case non cliquable**, texte « Réservé au service RH » | Aucun accès |
| 2. Remise du matériel | Manager | Peut (dépannage) | **Coche et décoche** | — |
| 3. Accès informatiques | Manager | Peut | **Coche et décoche** | — |
| 4. Présentation de l'équipe | Manager | Peut | **Coche et décoche** | — |
| 5. Formation d'intégration | Manager | Peut | **Coche et décoche** | — |
| 6. Fin de période d'essai | Manager | Peut, **à partir de la date de fin** | Idem | — |

- Chaque case a un **libellé complet** (« Cocher : Remise du matériel »). La case cochée affiche **date, heure et auteur** (« 04/01/2027 09:00 — Adrien FRANCOIS »). **Décocher** est possible (même droit) ; chaque cochage et décochage est tracé (pas de message à l'écran, juste la mise à jour).
- **Avancement** = tâches cochées ÷ tâches applicables, **arrondi à l'unité** ; texte **et** barre (« 1 tâche sur 6 · 17 % »). Barre en une seule couleur avec le chiffre écrit.
- **Tâche 6** : avant la date de fin, case **non cliquable avec le texte « À venir : cochable à partir du 03/03/2027 »** (M-REC-122). **CDD / Alternance** : « Selon le contrat (art. L1242-10 pour le CDD ; art. L6222-16 pour l'apprentissage), non calculée » ; **Stage / Freelance** : « Sans objet » ; dans ces cas la tâche 6 affiche « Sans objet » et **sort de l'avancement** (sur 5).
- **Aucune échéance**, aucun rappel automatique (S-REC-16). **Aucun e-mail, téléphone, CV, note** sur cette fiche.
- Cocher « Accès informatiques » **ne dépend pas** de la création du compte : le texte d'aide « Cette case reste à cocher à la main. » est affiché sous la tâche 3 après la création du collaborateur.

### 15.3 Bloc « Collaborateur » (RG-REC-30 pt 6, RG-REC-34)

| Situation | RH_ADMIN (actif, vue RH) | MANAGER rattaché |
|---|---|---|
| Pas encore créé | « Fiche collaborateur non créée. » + [Créer le collaborateur] | « Fiche collaborateur non créée. » **sans bouton** |
| Créé | « Fiche collaborateur créée : identifiant 1101, le 22/12/2026 par Isabelle LEFEVRE. » + [Voir la fiche] | « Fiche collaborateur créée le 22/12/2026. » **sans identifiant ni lien** tant qu'il n'a pas droit à cette fiche (collaborateur « Embauche à venir », hors ligne ou inactif — D-032, CT-RB-37) ; **lien** seulement s'il y a droit |
| RH_ADMIN **freelance** (1015), si QRB-13 « exclure » est retenu | Aucun bouton ; texte « La création d'un collaborateur est réservée au service RH interne. » | — |

Le bouton n'existe **que** si la candidature est « Intégré », la fiche d'onboarding n'est pas déjà reliée à un collaborateur, et la personne est RH_ADMIN actif en **vue RH**.

### 15.4 Corriger la date d'arrivée (RH_ADMIN)

Fenêtre simple : « Nouvelle date d'arrivée * » (≥ aujourd'hui). Texte d'effet : « La fin de période d'essai sera recalculée : 10/03/2027. » et, si le collaborateur est déjà créé : « La date d'embauche de sa fiche sera mise à jour aussi. » (M-REC-125). **Refus** si l'arrivée est déjà atteinte et que le collaborateur est créé : M-REC-126. Chaque correction est tracée (ancienne et nouvelle date).

### 15.5 Téléphone (390 px) — manager rattaché

```
┌──────────────────────────────┐
│ ‹ Chargé(e) de paie          │
│ Onboarding                   │
│ Julie ROUSSEAU               │
│ Arrivée : lundi 04/01/2027   │
│ Essai jusqu'au : 03/03/2027  │
│ Avancement 17 % · 1 sur 6    │
│ ☐ 1. Accueil RH              │
│   Réservé au service RH      │
│ ☑ 2. Remise du matériel      │
│   04/01/2027 09:00 — Adrien  │
│ ☐ 3. Accès informatiques     │
│   [ Cocher ]  (48 px)        │
│ …                            │
│ Collaborateur : fiche non    │
│ créée.                       │
│ [   Exporter en PDF   ]      │
└──────────────────────────────┘
```
Cases de 48 px avec le libellé cliquable ; le PDF se télécharge sur le téléphone (M-REC-127).

### 15.6 États

| État | Rendu | Message |
|---|---|---|
| Génération échouée à l'intégration | Pas de fiche ; l'intégration est annulée | M-REC-105 |
| Aucune tâche cochée | Avancement « 0 sur 6 · 0 % » | — |
| Case refusée (appel direct) | Case inchangée + notification | M-REC-121 |
| Export impossible | Notification | (réf.) M-ABS-90 variante M-REC-128 |
| Accès refusé | Page neutre | M-ACC-01 à 04 |

---

## 16. RB-15 — Formulaire « Créer le collaborateur » (D-071)

> **Accès** : RH_ADMIN actif en **vue RH**, depuis le bloc « Collaborateur » de RB-14. Rien n'est créé tant que le formulaire n'est pas validé **et confirmé** ; il n'y a **aucune création automatique**.

### 16.1 Ordinateur — Julie ROUSSEAU (CDI, service RH)

```
┌ Créer le collaborateur — Julie ROUSSEAU ──────────────────────────────────────── [ Annuler ] ┐
│ ⓘ Rien n'est créé tant que tu n'as pas validé. Les champs grisés viennent de l'offre : ils     │
│ ne se modifient pas ici. Cette action crée la fiche ET le compte de connexion.                  │
│                                                                                                 │
│ Repris du recrutement (non modifiable)                                                          │
│ Date d'embauche    04/01/2027 (= date d'arrivée)        Type de contrat    CDI                  │
│ Service            RH                                   Profil d'accès     COLLABORATEUR        │
│ Manager            Adrien FRANCOIS                                                              │
│                                                                                                 │
│ À vérifier                                                                                      │
│ Nom *            [ ROUSSEAU        ]   Prénom *   [ Julie             ]                         │
│ E-mail professionnel *  [ julie.rousseau@example.org                          ]                 │
│   Saisis l'adresse professionnelle de la personne : elle servira d'identifiant de connexion.    │
│ Intitulé du poste *   [ Chargé(e) de paie                                   ]                   │
│ Niveau de classification *  [ Employé N3 ▾ ]   Catégorie déduite : Employé                      │
│                                                                                                 │
│ À saisir                                                                                        │
│ Date de naissance *  [ __/__/____ 📅 ]       Salaire brut mensuel * [ ________ ] €             │
│ Taux de temps de travail * [ 1,0 ]  (entre 0 et 1, par exemple 0,8)                             │
│ Solde de congés payés (CP) * [ 0,0 ] j     Solde de RTT * [ 0,0 ] j      (jours ouvrés, au dixième)│
│                                                                                                 │
│ Facultatif                                                                                      │
│ Niveau de formation [ ____ ]   Compétences clés [ SIRH ✕ ][ Paie ✕ ][ Recrutement ✕ ][ Excel ✕ ]│
│ Date de fin de contrat [ __/__/____ ]                                                           │
│                                                                                                 │
│ ┌ Avertissements (tu peux continuer) ───────────────────────────────────────────────────────┐ │
│ │ ⚠ Âge à l'embauche inférieur à 16 ans : vérifie les dates.         (si c'est le cas)      │ │
│ │ ⚠ CDD sans date de fin : tu peux continuer, mais pense à la renseigner. (CDD ou Stage)     │ │
│ └────────────────────────────────────────────────────────────────────────────────────────────┘ │
│                                           [ Annuler ]        [ Vérifier et créer ]              │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Origine de chaque champ** (RG-REC-42) :

| Champ | Valeur de départ | Modifiable ? | Affichage |
|---|---|---|---|
| Nom, prénom | Candidat (nom en majuscules) | Oui | Champ normal |
| E-mail | **E-mail du candidat** | Oui — **visible du RH_ADMIN seulement** (QRB-11 A) | Champ + aide de connexion |
| Date d'embauche | **Date d'arrivée** de l'onboarding | **Non** (se corrige dans RB-14) | Texte, **non un champ grisé seul** : « (= date d'arrivée) » |
| Type de contrat, service | Offre | **Non** | Texte lisible « Repris du recrutement » |
| Profil d'accès | **COLLABORATEUR** | **Non** (jamais proposé) | Texte |
| Manager | Manager rattaché à l'offre | **Non**, sauf manager inactif | Texte ; si inactif : liste de choix (voir ci-dessous) |
| Intitulé, niveau | Offre | Oui (niveau : liste des 9 libellés) | Champs |
| Date de naissance, salaire | **Vides** | **Obligatoires** | Champs |
| Taux | 1,0 | Oui, dans ]0 ; 1] | Champ |
| Soldes CP, RTT | 0,0 et 0,0 | Oui (≥ 0, au dixième) — **Stage et Freelance : forcés à 0,0 et non modifiables** | Champs ; voir ci-dessous |
| Niveau de formation | Vide | Oui | Facultatif |
| Compétences clés | **Compétences déclarées** du candidat | Oui | Puces |
| Date de fin de contrat | Vide | Oui | Facultatif |

**Soldes grisés pour Stage et Freelance** (RG-REC-45, D-008, D-021) : les deux champs montrent « 0,0 j » **et** le texte « Non applicable (stagiaire) » ou « Non applicable (freelance) » à côté (libellés d'`absences.md`), jamais seulement grisés. Aide : « Les absences d'un freelance passent par « Autre ». »

**Manager inactif** (RG-REC-44 pt 3) : le champ Manager devient une **liste des MANAGER actifs** (vide au départ), avec le texte « Le manager de l'offre n'est plus actif. Choisis un autre manager. » (M-REC-150). Un choix « Aucun manager » existe ; il demande une confirmation (M-REC-151).

**Avertissements non bloquants** : âge < 16 ans à l'arrivée (M-REC-144) ; CDD ou Stage sans date de fin (M-REC-149). Ils s'affichent **dès la saisie** et à nouveau dans la confirmation.

**Contrôles avec refus immédiat** (messages sous chaque champ, résumé en haut avec liens) : e-mail déjà utilisé, actif ou inactif, casse ignorée (M-REC-142) ; date de naissance valide et **avant** la date d'arrivée (M-REC-143) ; salaire > 0 à deux décimales (M-REC-145) ; taux dans ]0 ; 1] — « 80 » et « 80 % » refusés (M-REC-146) ; soldes ≥ 0 au dixième (M-REC-147) ; fin de contrat ≥ arrivée (M-REC-148) ; texte commençant par `=`, `+`, `-`, `@` (M-REC-08).

### 16.2 Fenêtre de confirmation (dernier garde-fou) — « Embauche à venir »

```
┌────────────────────────────────────────────────────────────────────┐
│ Créer la fiche et le compte de Julie ROUSSEAU ?                    │
│                                                                    │
│ • Une fiche collaborateur sera créée (identifiant attribué par     │
│   l'application), profil COLLABORATEUR, manager : Adrien FRANCOIS. │
│ • Un compte de connexion sera créé avec l'e-mail                   │
│   j.rousseau@entreprise.fr et le mot de passe de démonstration     │
│   (voir le README). Personne ne le voit dans l'application.        │
│ • Son arrivée est le 04/01/2027 : elle sera « Inactive — Embauche à │
│   venir le 04/01/2027 ». Son compte restera désactivé jusqu'à ce   │
│   jour, puis deviendra actif tout seul.                            │
│ • Tant qu'elle est « Embauche à venir », son manager ne la voit pas.│
│ ⚠ (avertissements éventuels répétés ici)                           │
│                                                                    │
│                      [ Retour au formulaire ]   [ Créer le collaborateur ] │
└────────────────────────────────────────────────────────────────────┘
```
- Focus à l'ouverture sur « Retour au formulaire » ; Échap = retour ; plein écran sous 1024 px. Si la date d'arrivée est **déjà atteinte**, la 3e ligne devient « Son arrivée est le 04/01/2027 : elle sera tout de suite active. » (M-REC-153/154).
- **Double clic** : un seul envoi (bouton désactivé après le premier appui, texte « Création en cours… »).

### 16.3 Après la création

- Retour sur la fiche d'onboarding, bloc « Collaborateur » mis à jour, bandeau de succès **sans Jules** : « C'est créé ! La fiche 1101 de Julie ROUSSEAU existe. Statut : Inactif — Embauche à venir le 04/01/2027. Elle deviendra active toute seule le jour de son arrivée. » (M-REC-153) [Voir la fiche].
- **Badge réutilisé dans les listes et la fiche collaborateur** (RH_ADMIN seulement, avant l'arrivée) : badge neutre « Inactif » + mention écrite « Embauche à venir le 04/01/2027 » ; le **filtre « Inactifs »** de la liste des collaborateurs la montre. Pas de mention du recrutement sur la fiche collaborateur (QMB-10).
- Connexion avant l'arrivée : « Ton compte est inactif. Contacte le service RH. » (M-CNX-03).

### 16.4 Erreurs de création

| Situation | Message | Effet |
|---|---|---|
| Déjà créé (deux clics, deux RH) | M-REC-155 | Rien n'est dupliqué ; le bouton disparaît |
| Échec du compte de connexion | M-REC-156 | **Rien n'est créé** (ni fiche, ni compte) ; formulaire conservé |
| Identifiant pris entre-temps | M-REC-157 | Réessayer |
| Pas autorisé (manager, collaborateur, RH en vue manager/collaborateur, RH devenu inactif) | Page neutre ou toast M-ACC-05 | Rien n'est créé |
| Candidat non « Intégré » | Page neutre | — |
| Réseau | M-REC-90 variante : « Oups, ça n'a pas marché : rien n'a été créé. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé. » (M-REC-158) | Formulaire conservé |

### 16.5 Téléphone (390 px)

Formulaire en **sections empilées** (« Repris du recrutement », « À vérifier », « À saisir », « Facultatif »), chacune repliable sauf « À saisir » ; les champs repris du recrutement sont du **texte** (pas de champs grisés) ; **barre du bas collée** avec [Vérifier et créer] (48 px) ; confirmation en plein écran ; résumé des erreurs en haut avec liens, champ en erreur ramené à l'écran. Le formulaire est **conservé** en cas d'erreur.

---

## 17. RB-16 — Statistiques de recrutement (RH_ADMIN seulement)

### 17.1 Ordinateur — exemple au 05/01/2027 avec le jeu de démonstration

```
┌ Statistiques de recrutement ───────────────────────────────────────────────────────────────────────┐
│ Calculées à l'instant : 05/01/2027 à 09:12                       Offre : [ Toutes les offres ▾ ]    │
│                                                                                                     │
│ Offres et candidatures                                                                              │
│ Offres actives : 1                                                                                  │
│ Candidatures reçues par offre : Chargé(e) de paie 3 · Assistant(e) RH (exemple) 0                   │
│                                                                                                     │
│ Délai moyen de recrutement (de la publication à « Intégré »)                                        │
│ Par poste                                  Par service                                              │
│ Chargé(e) de paie      8,0 jours (1 offre)  RH      8,0 jours (1 offre)                             │
│ Gestionnaire paie      —                    COMPTA  —                                               │
│                                                                                                     │
│ Taux de conversion par étape                                                                        │
│ Nouveau → Présélectionné            100,0 %   (3 sur 3)    ██████████                               │
│ Présélectionné → Entretien planifié  66,7 %   (2 sur 3)    ███████                                  │
│ Entretien planifié → Offre envoyée   50,0 %   (1 sur 2)    █████                                    │
│ Offre envoyée → Intégré             100,0 %   (1 sur 1)    ██████████                               │
│ Une candidature compte pour une étape si elle l'a occupée au moins une fois.                        │
│                                                                                                     │
│ Répartition des sources                                    Total : 3 candidatures                   │
│ LinkedIn 1 (33,3 %)  Indeed 1 (33,3 %)  Cooptation 1 (33,3 %)  Candidature spontanée 0 (0,0 %)  Autre 0 (0,0 %)│
│                                                                                                     │
│ Recrutements par mois      Année : ( 2026 ) ( 2027 )                                                │
│  1│                                        █                                                         │
│  0│ ·   ·   ·   ·   ·   ·   ·   ·   ·   ·   ·  1                                                    │
│    janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc.                                  │
│ Valeurs : déc. 2026 = 1 · les 11 autres mois = 0                                                    │
└─────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Page réservée au RH_ADMIN** (Vue RH). Un manager ne voit que le **nombre de cartes par colonne** de ses offres, dans le Kanban.
- **Chaque série a ses valeurs écrites** (nombre et pourcentage) : les barres ne sont qu'un complément, **en une seule couleur**. Les graphiques ont un équivalent texte : un tableau « Afficher les valeurs » en dessous (lecteurs d'écran).
- **Délai** : moyenne arrondie à 0,1 jour des offres **Pourvues** ; « — » (jamais « 0 ») s'il n'y a rien ; « 1 offre » quand le regroupement repose sur une seule offre. Deux offres du même intitulé dans deux services : regroupées « par poste », séparées « par service ».
- **Taux** : arrondis à 0,1 % ; dénominateur nul = « — » ; le filtre « Offre » s'applique aux taux et aux sources.
- **Sources** : les 5 sources, même à 0 ; le total des pourcentages peut valoir 99,9 % (note : « Les pourcentages sont arrondis. »).
- **Recrutements par mois** : 12 mois d'une année civile, sélecteur **2026 / 2027**, par défaut **l'année en cours** ; le mois compté est celui de **« Intégré »** (pas de l'arrivée). Les mois sans recrutement affichent **0**.
- **Aucun bouton d'export**, aucune liste de noms, aucune note (agrégats seulement).

### 17.2 Téléphone (390 px)

Cartes empilées dans l'ordre : Offres et candidatures · Délai · Taux · Sources · Recrutements par mois. Les tableaux deviennent des **listes** (« Chargé(e) de paie — 8,0 jours (1 offre) »). Le graphique mensuel devient une **liste des 12 mois** avec la valeur, plus un petit histogramme décoratif (`aria-hidden`). Le sélecteur d'année est un contrôle à deux boutons de 48 px.

### 17.3 États

| État | Message |
|---|---|
| Aucune offre | « Aucune statistique disponible. » (M-REC-170) |
| Offre sans candidature | Comptée 0 ; sources : « Aucune candidature. » (M-REC-174) |
| Dénominateur nul | « — » (M-REC-173) |
| Chargement | Squelette par bloc (M-REC-190) |
| Erreur d'un bloc | M-TDB-33 |
| Accès refusé | Page neutre |

---

## 18. RB-17 — PDF d'onboarding (« document officiel », sans Jules)

> **Objectif** : **utilisable le jour J**. Une page A4 portrait, lisible en **noir et blanc**, imprimable sans réglage, avec des cases à cocher **dessinées** (carrées, assez grandes pour être cochées au stylo) et trois zones de signature. Même modèle commun que le futur PDF d'entretien signé (NOUV-RH-09).

```
┌──────────────────────────────────────────────────────────────────┐
│ [Nom de l'entreprise fictive — à fixer, QMB-11]    Réf. ONB-1101? │  (pas de logo Jules)
│ ────────────────────────────────────────────────────────────────  │
│ FICHE D'INTÉGRATION                                               │
│ Nouvel arrivant : Julie ROUSSEAU                                  │
│ Arrivée le : lundi 04 janvier 2027                                │
│ ────────────────────────────────────────────────────────────────  │
│ Poste : Chargé(e) de paie          Service : RH                   │
│ Contrat : CDI                      Niveau : Employé N3 (Employé)  │
│ Manager : Adrien FRANCOIS          Identifiant collaborateur : 1101│  ← ou « Non créé »
│ Fin de période d'essai : 03/03/2027                               │
│ ────────────────────────────────────────────────────────────────  │
│ CHECKLIST D'INTÉGRATION                                           │
│ ┌─────┬──────────────────────────┬──────────┬───────────────┬───────────────┐ │
│ │ Fait│ Tâche                    │ Respons. │ Fait le / par │ Observations  │ │
│ ├─────┼──────────────────────────┼──────────┼───────────────┼───────────────┤ │
│ │ [ ] │ 1. Accueil RH            │ Serv. RH │               │               │ │
│ │ [X] │ 2. Remise du matériel    │ Manager  │ 04/01/2027    │               │ │
│ │     │                          │          │ 09:00 A. FRANCOIS │          │ │
│ │ [ ] │ 3. Accès informatiques   │ Manager  │               │               │ │
│ │ [ ] │ 4. Présentation de l'équipe│ Manager│               │               │ │
│ │ [ ] │ 5. Formation d'intégration│ Manager │               │               │ │
│ │ [ ] │ 6. Fin de période d'essai│ Manager  │ (à partir du 03/03/2027)│       │ │
│ └─────┴──────────────────────────┴──────────┴───────────────┴───────────────┘ │
│ Avancement : 1 tâche sur 6 (17 %)                                 │
│ ────────────────────────────────────────────────────────────────  │
│ SIGNATURES                                                        │
│ Le nouvel arrivant      Le manager              Le service RH     │
│ Nom : ____________      Nom : ____________      Nom : ____________│
│ Date : ___________      Date : ___________      Date : ___________│
│                                                                   │
│ Signature :             Signature :             Signature :       │
│                                                                   │
│ ────────────────────────────────────────────────────────────────  │
│ Document fictif — projet pédagogique · Édité le 04/01/2027 à 09:05│
│ par Adrien FRANCOIS · Page 1 / 1                                  │
└──────────────────────────────────────────────────────────────────┘
```

**Contenu et règles** (RG-REC-33, RG-REC-30 pt 4) :
- **Présent** : nom, prénom ; identifiant collaborateur ou « Non créé » ; intitulé ; service ; contrat ; niveau (+ catégorie) ; manager (nom) ; date d'arrivée ; fin de période d'essai (ou la mention de RG-REC-32 : « Selon le contrat… non calculée » / « Sans objet ») ; **les 6 tâches** avec case cochée ou non, responsable, date, heure et auteur du cochage ; avancement ; zones de signature ; mention « Document fictif — projet pédagogique » ; **date et heure d'édition** ; **pagination** « Page 1 / 1 ».
- **Jamais** : e-mail, téléphone, CV, notes d'entretien, motif de refus, salaire, date de naissance, **Jules**, couleurs porteuses de sens.
- **Cases** : `[X]` / `[ ]` — l'état est lisible en noir et blanc **et** annoncé par le mot (« Fait » dans la colonne « Fait le / par » quand c'est coché). Cases à 5 mm au moins.
- **Colonne « Observations »** : vide, pour le suivi à la main le jour J (**ajout de mise en page**, voir QMB-11).
- **Tâche 6** : tant que la date de fin n'est pas atteinte, la ligne dit « (à partir du 03/03/2027) » ; pour un CDD / Alternance / Stage / Freelance : « Sans objet » ou « Selon le contrat » (la tâche sort de l'avancement, qui devient « x tâches sur 5 »).
- **Police** : sans empattement lisible, **corps ≥ 10 pt**, titres en gras ; marges 15 mm ; zone d'impression sûre ; aucun fond coloré imposé.
- **Nom du fichier** : `onboarding_ROUSSEAU_Julie_2027-01-04.pdf` (date d'arrivée ; sans accents ni espaces ; « DE LA ROCHE » → `DE_LA_ROCHE`). Nom piégé (`=1+1`, `<b>x</b>`) : écrit **comme du texte**.
- **Génération** par le serveur, **non conservée**, reflète l'**état au moment de l'export** ; chaque export est tracé (auteur, date).
- Un nom très long passe à la ligne sans casser le tableau.
- **Dans l'application** : bouton [Exporter en PDF] (RB-14) → toast « Le PDF est prêt : onboarding_ROUSSEAU_Julie_2027-01-04.pdf. Il n'est pas conservé : il montre la fiche telle qu'elle est maintenant. » (M-REC-127). Sur téléphone, le fichier se télécharge ou s'ouvre dans la visionneuse du téléphone.
- **Accès** : RH_ADMIN et manager rattaché ; tout autre appel : refus neutre.

---

## 19. RB-18 — États vides, chargement, erreurs, lecture seule, accès refusé

| Situation | Écran / rendu | Message |
|---|---|---|
| Aucune offre (RH) | JulesState vide dans la liste + [+ Nouvelle offre] | M-REC-01 |
| Filtre sans résultat | Texte dans le tableau + [Voir toutes les offres] | M-REC-02 |
| Aucune offre active (tous rôles, RB-03) | Texte centré | M-REC-03 |
| Kanban sans candidature | JulesState vide + [Ajouter un candidat] ; 6 colonnes à 0 | M-REC-21 |
| Colonne vide | Texte dans la colonne | M-REC-20 |
| Calendrier sans entretien | Texte dans la grille | M-REC-90 |
| Aucun entretien dans les 7 jours | Texte dans le bloc d'accueil | M-REC-91 |
| Offre Pourvue ou Annulée | Encart + plus aucun bouton d'action | M-REC-31, 13 |
| Candidature Refusé ou Intégré | Encart dans la fiche, plus d'action | M-REC-32 |
| Chargement | Squelettes ; titres et boutons visibles ; `aria-busy` | M-REC-190 |
| Chargement long (> 10 s) | Texte sous le bloc | (réf.) M-TDB-34 |
| Erreur d'un bloc | Texte + [Réessayer] | (réf.) M-TDB-33 |
| Erreur de toute la page | JulesState erreur `jules-tete-oups` | M-REC-191 |
| Session expirée | Retour à la connexion | (réf.) M-CNX-07 |
| Compte devenu inactif, manager réaffecté ou plus MANAGER | Prochaine demande : page neutre (ou connexion si inactif) | M-ACC-01 à 04 ; M-CNX-06 |
| **Accès refusé** (Kanban, fiche, calendrier, onboarding, PDF, statistiques, formulaire de création) | **Même page, même texte** pour « existe mais interdit » et « n'existe pas » : `jules-tete-oups`, « Oups, cette page n'est pas pour toi. », [Retour à mon accueil], mention « Accès refusé », titre d'onglet « Accès refusé — jules. » | M-ACC-01 à 04 |
| **Action refusée depuis l'écran** (appel direct d'un bouton) | Toast sans « Oups » | M-ACC-05 |
| Page restée ouverte après réaffectation de l'offre | À la demande suivante : page neutre | M-ACC |

**Jamais** dans un message : « 403 » en gros, « fiche introuvable », le nom d'un candidat, le texte d'une note, le type d'une absence, « existe mais interdit ».

---

## 20. Catalogue des messages (tutoiement, numérotés)

Chaque message dit **ce qui se passe, pourquoi et quoi faire**. Les codes **M-REC** ne s'affichent pas. **(réf.)** = message existant réutilisé tel quel ; **(+)** = ajouté pour guider, à valider ; **(RG)** = repris du texte de la règle, **mis au tutoiement** (les règles sont rédigées au vouvoiement).

### 20.1 Offres (RB-02 à RB-04)

| Code | Situation | Message |
|---|---|---|
| M-REC-01 | Aucune offre (RH) | « Aucune offre pour le moment. Crée la première avec « Nouvelle offre ». » (+) |
| M-REC-02 | Filtre sans résultat | « Aucune offre ne correspond à ce filtre. » [Voir toutes les offres] (+) |
| M-REC-03 | Aucune offre active | « Aucune offre active pour le moment. » (RG-REC-07) |
| M-REC-04 | Publication refusée, champs manquants | « Pour publier, il manque : Description du poste, Profil recherché. L'offre reste en brouillon. » (RG) |
| M-REC-05 | Clôture avant publication | « La date de clôture (10/12/2026) est avant la date de publication (aujourd'hui, 14/12/2026). Choisis une date de clôture à partir d'aujourd'hui. » (RG, +) |
| M-REC-06 | Manager invalide | « Choisis un manager actif. Cette personne n'est pas un manager en activité. » (RG) |
| M-REC-07 | Manager d'un autre service (avertissement) | « Le manager appartient à un autre service. Tu peux continuer. » (RG) |
| M-REC-08 | Texte commençant par `=`, `+`, `-`, `@` | « Ce texte ne peut pas commencer par =, +, - ou @. Retire ce caractère. » |
| M-REC-09 | Texte trop long | « Ton texte dépasse 2 000 caractères (il en compte 2 013). Raccourcis-le. » · intitulé : « 100 caractères au plus » · « Une compétence ne peut pas dépasser 50 caractères. » · « Tu as déjà 20 compétences : c'est le maximum. » |
| M-REC-10 | Publication réussie (toast) | « C'est publié ! L'offre « Chargé(e) de paie » est visible de tous. Adrien FRANCOIS suit les candidatures. » (+) |
| M-REC-11 | Brouillon enregistré | « Brouillon enregistré. Tu pourras le compléter et le publier plus tard. » (+) |
| M-REC-12 | Offre annulée | « L'offre est annulée. 2 candidatures en cours sont passées en « Refusé » (motif : poste pourvu ou offre annulée). » (+) |
| M-REC-13 | Offre figée | « Cette offre est pourvue (ou annulée) : elle ne se modifie plus. Pour recruter à nouveau, crée une nouvelle offre. » (+) |
| M-REC-14 | Clôture dépassée | « La date de clôture est dépassée (29/01/2027). Tu peux saisir une candidature, mais pense à prolonger l'offre ou à l'annuler. » (RG, +) |
| M-REC-15 | Manager inactif (RH seulement) | « Manager inactif : à réaffecter. » + « Le manager de cette offre n'est plus actif. Choisis un autre manager pour que l'équipe puisse suivre les candidatures. » (RG, +) |
| M-REC-16 | Réaffectation | Texte de la fenêtre : « Le nouveau manager verra toutes les candidatures de cette offre. L'ancien n'y aura plus accès. » ; toast : « C'est réaffecté. François PERRIN suit désormais les candidatures. » (+) |
| M-REC-17 | Clôture prolongée | « La clôture est repoussée au 28/02/2027. » (+) |

### 20.2 Kanban et mouvements (RB-05 à RB-07)

| Code | Situation | Message |
|---|---|---|
| M-REC-20 | Colonne vide | « Aucune candidature. » (RG) |
| M-REC-21 | Offre sans candidature | « Aucune candidature pour le moment. » + « Ajoute la première avec « Ajouter un candidat ». » (+) |
| M-REC-22 | Avancée réussie | « La candidature de Léa MARCHAND est passée en « Présélectionné ». » |
| M-REC-23 | Retour réussi | « La candidature de Léa MARCHAND est revenue en « Nouveau ». » (+) |
| M-REC-24 | Saut de colonne | « Une candidature avance d'une étape à la fois. Passe d'abord par « Présélectionné ». » (+) |
| M-REC-25 | Retour de plusieurs colonnes | « Tu ne peux reculer que d'une étape à la fois. » (+) |
| M-REC-26 | Sortie d'une colonne finale | « Une candidature « Refusé » ou « Intégré » ne change plus d'étape. » (+) |
| M-REC-27 | Étape réservée au RH | « Cette étape est réservée au service RH. » (RG-REC-12) |
| M-REC-28 | « Entretien planifié » sans entretien | « Planifie d'abord un entretien pour cette candidature. » [Planifier un entretien] (RG) |
| M-REC-29 | Retour bloqué par un entretien à venir | « Annule d'abord l'entretien planifié, puis recommence. » [Voir l'entretien] (RG) |
| M-REC-30 | Déplacée entre-temps | « Cette candidature a été déplacée entre-temps. Actualise le tableau pour voir sa nouvelle place. Rien n'a été écrasé. » [Actualiser] (RG, +) |
| M-REC-31 | Offre fermée | « Cette offre est pourvue (ou annulée) : le tableau est en lecture seule. » (+) |
| M-REC-32 | Carte fermée | « Cette candidature est « Refusé » (ou « Intégré ») : elle ne se modifie plus. » (+) |
| M-REC-33 | Échec réseau | « Je n'ai pas pu déplacer la candidature : elle est restée dans « Nouveau ». Vérifie ta connexion, puis réessaie. » (+) |
| M-REC-34 | Annonce vocale | « Léa MARCHAND déplacée vers Présélectionné. Présélectionné : 1 candidature. Nouveau : 2 candidatures. » (+) |

### 20.3 Refus (RB-08)

| Code | Situation | Message |
|---|---|---|
| M-REC-40 | Titre | « Refuser la candidature de Karim BENALI ? » |
| M-REC-41 | Consigne d'objectivité | « Indique uniquement des éléments objectifs en lien avec le poste. » (RG) |
| M-REC-42 | Motif manquant | « Choisis un motif de refus. » (RG) |
| M-REC-43 | Commentaire trop long | « Ton commentaire dépasse 255 caractères. Raccourcis-le (il en compte 256). » |
| M-REC-44 | Succès | « La candidature de Karim BENALI est refusée. Le motif est enregistré dans l'historique. Elle sera conservée jusqu'au 17/12/2028. » |
| M-REC-45 | Aide | « Seuls le service RH et le manager de l'offre liront le motif et le commentaire. » |

### 20.4 Candidat et fiche (RB-09, RB-10)

| Code | Situation | Message |
|---|---|---|
| M-REC-60 | Bandeau de saisie | « Personnes fictives uniquement. Utilise une adresse en @example.org. » |
| M-REC-61 | Champ obligatoire | « Saisis le nom. » · « Saisis le prénom. » · « Saisis l'adresse e-mail. » · « Choisis la source. » |
| M-REC-62 | E-mail invalide | « Cette adresse e-mail n'est pas valide. Vérifie-la (exemple : prenom.nom@example.org). » |
| M-REC-63 | Doublon sur l'offre | « Une candidature avec cet e-mail existe déjà pour cette offre. » (RG) |
| M-REC-64 | Adresse non fictive (avertissement) | « Utilise une adresse fictive (en @example.org). Tu peux enregistrer quand même, mais ne saisis jamais une vraie personne. » |
| M-REC-65 | Téléphone invalide | « Le téléphone ne peut contenir que des chiffres, des espaces, des points, des tirets et « + » (20 caractères au plus). » |
| M-REC-66 | Date de candidature | « La date de candidature ne peut pas être dans le futur. » · « La date de candidature ne peut pas être avant la publication de l'offre (14/12/2026). » |
| M-REC-67 | Offre non Publiée | « Tu ne peux pas ajouter de candidat : cette offre n'est pas publiée (ou elle est pourvue ou annulée). » |
| M-REC-68 | Succès | « C'est ajouté ! La candidature de Léa MARCHAND est dans « Nouveau ». » |
| M-REC-69 | CV | « Seuls les fichiers PDF sont acceptés. » · « Le fichier dépasse 2 Mo. Choisis un PDF plus léger. » · « Ce fichier n'est pas un vrai PDF. Choisis un autre fichier. » · « Ce fichier est vide. » · « Le lien doit commencer par https:// (255 caractères au plus, sans identifiant ni mot de passe). » |
| M-REC-70 | CV enregistré | « CV enregistré. » ; remplacement : « Le CV actuel sera supprimé. » |
| M-REC-71 | Notes | a. consigne : « Note uniquement des éléments objectifs en lien avec le poste. » · b. aide : « Une note ne se modifie pas : pour corriger, ajoute une nouvelle note. » · c. carte fermée : « Cette candidature est « Refusé » (ou « Intégré ») : tu ne peux plus ajouter de note. » · d. trop longue : « Ta note dépasse 2 000 caractères. Raccourcis-la. » · e. vide : « Aucune note pour le moment. » · f. succès : « Note ajoutée. » · g. mention d'accès : « Visible seulement du service RH et du manager de l'offre. » |
| M-REC-72 | Comparatif impossible | « Aucun collaborateur actif n'occupe ce poste : comparatif impossible. » (RG) ; « Aucune compétence déclarée. » (+) |
| M-REC-73 | Mention du comparatif | « Aide à la lecture : le comparatif ne note personne et ne décide de rien. C'est toi qui choisis. » (charte §7.2) |
| M-REC-74 | Conservation | a, b : voir §11.2 ; c, d : intégré (QMB-09) |

### 20.5 Entretiens (RB-11, RB-12)

| Code | Situation | Message |
|---|---|---|
| M-REC-80 | Instant passé | « La date et l'heure sont déjà passées. Choisis un moment à venir. » |
| M-REC-81 | Week-end (avertissement) | « Le 09/01/2027 est un samedi. Tu peux continuer. » |
| M-REC-82 | Jour férié (avertissement) | « Le 01/01/2027 est un jour férié. Tu peux continuer. » |
| M-REC-83 | Interlocuteur absent (avertissement) | « Christophe FONTAINE est absent(e) ce jour-là. Tu peux continuer, mais la personne n'est pas prévenue par l'application. » (RG, **sans type d'absence**) |
| M-REC-84 | Nombre d'interlocuteurs | « Choisis de 1 à 5 interlocuteurs. » |
| M-REC-85 | Durée | « Choisis une durée entre 15 et 240 minutes, par pas de 15. » |
| M-REC-86 | Succès | « C'est planifié ! Visio le jeudi 07/01/2027 à 14:00 (45 minutes). Les interlocuteurs ne sont pas prévenus par l'application : pense à les avertir. » |
| M-REC-87 | « Réalisé » trop tôt | « L'entretien n'a pas encore commencé : tu pourras le marquer comme réalisé à partir de 14:00. » |
| M-REC-88 | « À renseigner » | « À renseigner : l'entretien a-t-il eu lieu ? Marque-le comme réalisé ou annule-le. » |
| M-REC-89 | Annuler l'entretien | Titre : « Annuler l'entretien du 07/01/2027 à 14:00 ? » ; texte : « Il disparaîtra du calendrier. Les interlocuteurs ne sont pas prévenus par l'application. » ; [Ne pas annuler] [Annuler l'entretien] |
| M-REC-90 | Calendrier vide | « Aucun entretien du 4 au 10 janvier 2027. » |
| M-REC-91 | Rappel vide | « Aucun entretien dans les 7 prochains jours. » (RG) |
| M-REC-92 | Bornes | « Tu ne peux pas remonter avant le 01/01/2026. » · « Le calendrier s'arrête au 31/12/2027. » (réf. M-TDB-22/23) |
| M-REC-93 | Alerte d'accueil | « 2 entretiens de recrutement dans les 7 prochains jours. » · singulier : « 1 entretien de recrutement dans les 7 prochains jours. » · story : « Entretiens : 2 » (nombre seulement) |
| M-REC-94 | Candidature fermée | « Tu ne peux plus planifier d'entretien : la candidature est « Refusé » (ou « Intégré »). » |

### 20.6 Intégration et onboarding (RB-13, RB-14)

| Code | Situation | Message |
|---|---|---|
| M-REC-100 | Fenêtre « Intégré » | Titre : « Passer Julie ROUSSEAU en « Intégré » ? » ; texte : « C'est définitif. Tu ne pourras pas revenir en arrière. » + les trois conséquences de §14 (+) |
| M-REC-101 | Date manquante | « Indique la date d'arrivée. » |
| M-REC-102 | Date passée | « La date d'arrivée ne peut pas être dans le passé. Choisis aujourd'hui ou un jour à venir. » |
| M-REC-103 | Week-end ou férié | « Le 02/01/2027 est un samedi. Tu peux continuer. » |
| M-REC-104 | Succès | « C'est fait ! Julie ROUSSEAU est intégrée. L'offre « Chargé(e) de paie » est pourvue et sa fiche d'onboarding est prête. » |
| M-REC-105 | Échec | « Je n'ai pas pu finaliser l'intégration : rien n'a été modifié et l'offre reste publiée. Réessaie. » (RG, +) |
| M-REC-106 | Offre déjà pourvue | « Cette offre est déjà pourvue : un seul candidat peut être intégré. Pour recruter à nouveau, crée une nouvelle offre. » |
| M-REC-120 | Tâches | « Accueil RH » · « Remise du matériel » · « Accès informatiques » · « Présentation de l'équipe » · « Formation d'intégration » · « Fin de période d'essai » |
| M-REC-121 | Case refusée | « Cette tâche est réservée au service RH. » |
| M-REC-122 | Tâche 6 trop tôt | « À venir : tu pourras cocher cette tâche à partir du 03/03/2027. » |
| M-REC-123 | Fin de période d'essai | CDI : « Fin de période d'essai : 03/03/2027 (durée maximale légale ; la durée réelle est celle du contrat ; renouvellement non géré) » · CDD / Alternance : « Selon le contrat (art. L1242-10 pour le CDD ; art. L6222-16 pour l'apprentissage), non calculée » · Stage / Freelance : « Sans objet » |
| M-REC-124 | Avancement | « Avancement : 1 tâche sur 6 · 17 % » ; sur 5 : « 2 tâches sur 5 · 40 % » |
| M-REC-125 | Correction de l'arrivée | « La fin de période d'essai sera recalculée : 10/03/2027. » + « La date d'embauche de sa fiche sera mise à jour aussi. » (si créée) |
| M-REC-126 | Arrivée déjà atteinte | « La date d'arrivée est déjà atteinte : elle ne peut plus être modifiée. » |
| M-REC-127 | PDF prêt | « Le PDF est prêt : onboarding_ROUSSEAU_Julie_2027-01-04.pdf. Il n'est pas conservé : il montre la fiche telle qu'elle est maintenant. » |
| M-REC-128 | Export échoué | « Je n'ai pas pu préparer le PDF. Vérifie ta connexion, puis réessaie. » |
| M-REC-129 | Bloc collaborateur | « Fiche collaborateur non créée. » · « Fiche collaborateur créée : identifiant 1101, le 22/12/2026 par Isabelle LEFEVRE. » · manager : « Fiche collaborateur créée le 22/12/2026. » · 1015 : « La création d'un collaborateur est réservée au service RH interne. » |

### 20.7 Créer le collaborateur (RB-15)

| Code | Situation | Message |
|---|---|---|
| M-REC-140 | Encart d'en-tête | « Rien n'est créé tant que tu n'as pas validé. Les champs grisés viennent de l'offre : ils ne se modifient pas ici. Cette action crée la fiche ET le compte de connexion. » (+) |
| M-REC-141 | Aide e-mail | « Saisis l'adresse professionnelle de la personne : elle servira d'identifiant de connexion. » |
| M-REC-142 | E-mail déjà utilisé | « Cet e-mail est déjà utilisé par un collaborateur. Saisis une autre adresse. » (RG) |
| M-REC-143 | Naissance | « La date de naissance doit être avant le 04/01/2027 (date d'arrivée). » · « Saisis la date de naissance. » |
| M-REC-144 | Âge < 16 ans (avertissement) | « Âge à l'embauche inférieur à 16 ans : vérifie les dates. » (RG) |
| M-REC-145 | Salaire | « Saisis un salaire supérieur à 0, avec deux décimales au plus. » |
| M-REC-146 | Taux | « Saisis un taux entre 0 et 1, par exemple 0,8. » (RG) |
| M-REC-147 | Soldes | « Saisis un solde de 0 ou plus, au dixième (par exemple 2,5). » |
| M-REC-148 | Fin de contrat | « La date de fin de contrat doit être le jour de l'arrivée ou après. » |
| M-REC-149 | CDD ou Stage sans fin (avertissement) | « CDD sans date de fin : tu peux continuer, mais pense à la renseigner. » (RG, +) ; Stage : « Stage sans date de fin : … » |
| M-REC-150 | Manager inactif | « Le manager de l'offre n'est plus actif. Choisis un autre manager. » |
| M-REC-151 | « Aucun manager » | « Créer sans manager ? La personne sera traitée comme « sans manager » : ses demandes d'absence iront au service RH. » (+, à valider avec rh-metier) |
| M-REC-152 | Confirmation | Texte de §16.2 |
| M-REC-153 | Succès, arrivée à venir | « C'est créé ! La fiche 1101 de Julie ROUSSEAU existe. Statut : Inactif — Embauche à venir le 04/01/2027. Elle deviendra active toute seule le jour de son arrivée. » |
| M-REC-154 | Succès, arrivée atteinte | « C'est créé ! La fiche 1101 de Julie ROUSSEAU existe et son compte est actif. » |
| M-REC-155 | Déjà créé | « Un collaborateur a déjà été créé pour cette candidature (identifiant 1101). Rien n'a été dupliqué. » (RG) |
| M-REC-156 | Échec du compte | « Je n'ai pas pu créer le compte de connexion. Rien n'a été créé : tu peux réessayer. » |
| M-REC-157 | Identifiant pris | « Je n'ai pas pu attribuer d'identifiant. Réessaie. » |
| M-REC-158 | Erreur réseau | « Oups, ça n'a pas marché : rien n'a été créé. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé. » |
| M-REC-159 | Soldes non applicables | « Non applicable (stagiaire) » · « Non applicable (freelance) » |

### 20.8 Statistiques et généralités (RB-16, RB-18)

| Code | Situation | Message |
|---|---|---|
| M-REC-170 | Aucune offre | « Aucune statistique disponible. » (RG) |
| M-REC-171 | Regroupement sans donnée | « — » |
| M-REC-172 | Une seule offre | « 8,0 jours (1 offre) » |
| M-REC-173 | Dénominateur nul | « — » avec info-bulle « Aucune candidature n'a atteint cette étape. » |
| M-REC-174 | Aucune candidature | « Aucune candidature. » |
| M-REC-175 | Arrondis | « Les pourcentages sont arrondis : leur total peut valoir 99,9 %. » |
| M-REC-176 | Date de calcul | « Calculées à l'instant : 05/01/2027 à 09:12. » |
| M-REC-190 | Chargement | « Je prépare le tableau… » · « Je prépare le calendrier… » · « Je prépare tes chiffres… » (réf. M-TDB-32) |
| M-REC-191 | Erreur de page | « Oups, ça n'a pas marché. » + « Cette page n'a pas pu être chargée. Vérifie ta connexion, puis réessaie. Rien n'a été modifié. » [Réessayer] (réf. M-TDB-36) |
| — | Accès refusé, action refusée, session | (réf.) M-ACC-01 à 06, M-CNX-06, M-CNX-07 |

---

## 21. Libellés et vocabulaire

| Élément | Libellé retenu | À éviter |
|---|---|---|
| Module | « Recrutement » ; titre d'onglet « Recrutement — jules. » | « ATS », « Pipeline », « Hiring » |
| Offre | « offre d'emploi », « offre » ; statuts **Brouillon · Publiée · Pourvue · Annulée** | « Annonce », « Ouverte/Fermée » |
| Personne | « candidat » (fiche), « candidature » (carte, étape) | « Profil », « Lead » |
| Colonnes | **Nouveau · Présélectionné · Entretien planifié · Offre envoyée · Intégré · Refusé** | « Shortlist », « À contacter » |
| Actions du Kanban | « Déplacer » ; « Passer en « X » » ; « Revenir en « X » » ; « Refuser la candidature » | « Move », « Rejeter », « Éliminer » |
| Refus | « motif de refus » ; les 6 motifs de RG-REC-13 | « Raison », « Cause » |
| Entretien | « Planifier un entretien » ; types **Téléphonique · Visio · Présentiel** ; statuts **Planifié · Réalisé · Annulé** ; « interlocuteur » | « Rendez-vous », « Créneau » |
| Onboarding | « fiche d'onboarding » ; « checklist d'intégration » ; « période d'essai » ; « Fin de période d'essai » | « Check-list RH », « To-do » |
| Création | « Créer le collaborateur » ; « Embauche à venir » ; « Inactif » (badge neutre) | « Convertir », « Promouvoir », « Activer » |
| Comparatif | « comparatif de compétences » ; « En commun », « Manquantes pour le poste », « En plus chez le candidat » | « Score », « Match », « Correspondance », « Pertinence » |
| Conservation | « Conservation jusqu'au JJ/MM/AAAA » | « Purge », « Suppression prévue » |
| Dates | `JJ/MM/AAAA`, heures `HH:MM` | `AAAA-MM-JJ` (sauf nom de fichier) |
| Soldes | « Congés payés (CP) », « RTT », « solde », « jours ouvrés » | — |
| Rôles | « service RH », « manager de l'offre », « manager rattaché » (documentation) | « Admin RH », « superviseur » |

---

## 22. Accessibilité (récapitulatif)

- **Contrastes AA** de la charte ; `#9A8A80` jamais pour une information utile ; badges de statut = icône + mot.
- **Information jamais portée par la couleur seule** : statut d'offre (icône + mot) ; colonne actuelle (mot « Étape 3 sur 5 ») ; avertissement (icône ⚠ + texte) ; case cochée (☑ + date) ; mention « Réservé au service RH » écrite ; barres de statistiques avec valeurs écrites ; créneau « Réalisé » (✔ + mot).
- **Clavier** : tout le Kanban, le menu « Déplacer », les fenêtres, le calendrier et les formulaires se parcourent à la touche `Tab`, `Entrée`, `Espace`, `Échap`, flèches. Le glisser-déposer a un **équivalent complet** (« Déplacer »). Focus visible (contour 2 px terracotta, décalage 2 px). Focus rendu au bouton ou à la carte d'origine à la fermeture d'une fenêtre ou du panneau.
- **Fenêtres** (C-13) : focus à l'ouverture sur le bouton **prudent** (« Annuler », « Ne pas refuser », « Retour au formulaire »), piège du focus, `Échap` = annuler, titre = question, plein écran < 1024 px.
- **Lecteurs d'écran** : colonnes = groupes avec compteur ; annonce vocale après chaque mouvement (M-REC-34) ; panneau = fenêtre de dialogue étiquetée par le nom du candidat ; onglets Candidature / Notes / Historique avec rôles d'onglet ; bannière en `role="status"` ; erreurs de formulaire en `role="alert"` avec résumé et liens ; tableaux avec vrais en-têtes ; calendrier en tableau avec un titre par jour ; graphiques doublés d'un tableau.
- **Formulaires** : libellé au-dessus de chaque champ ; aide reliée au champ ; erreur reliée au champ et annoncée ; valeur saisie **conservée** après une erreur ; obligatoire écrit (« * » **et** « obligatoire »).
- **Tactile** : cibles ≥ 44 px, boutons de carte et de formulaire 48 px ; aucune action qui dépende du survol ou du glisser.
- **Mouvement** : animations ≤ 200 ms ; `prefers-reduced-motion` respecté (pas de glissement, simple fondu).
- **PDF** : texte réel (pas d'image), ordre de lecture logique, titres, corps ≥ 10 pt, noir et blanc.

---

## 23. Questions pour l'équipe (avec recommandation)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QMB-01** | **Offres ouvertes pour tous.** La consigne d'origine dit « le COLLABORATEUR et le manager non rattaché n'ont aucun accès », mais le CDC §7.1 et RG-REC-07 exigent une **liste des offres actives visible par tous les rôles** (sans candidats). Quoi faire de RB-03 ? | A. Garder RB-03 en lecture seule, lien « Offres d'emploi » ; B. Supprimer RB-03 : le module est invisible hors RH et manager rattaché (écart au CDC §7.1) | **A** : le CDC prime (non négociable) ; l'accès à RB-03 ne montre aucun candidat |
| **QMB-02** | **Colonnes « Offre envoyée » et « Intégré » pour un manager** : les afficher avec « Réservé au service RH », ou les masquer ? | A. Afficher en lecture avec la mention ; B. Masquer | **A** : le manager comprend le parcours complet sans formation et sait pourquoi il ne peut pas y aller |
| **QMB-03** | **Confirmation avant « Publier »** (non écrite dans RG-REC-02 : la publication est irréversible, visible de tous) | A. Fenêtre de confirmation ; B. Publication directe | **A** : une publication ne se retire plus (S-REC-03) |
| **QMB-04** | **Alerte « n candidatures attendent dans « Nouveau » »** à l'accueil du RH et du manager rattaché (nombre seulement). Le CDC §11 recommande des alertes dès la connexion ; seules celles des entretiens sont spécifiées | A. Oui ; B. Non | **A**, nombre seulement, aucun nom. Règle à confirmer par rh-metier |
| **QMB-05** | **Alerte RH « n fiches d'onboarding sans collaborateur créé »** | A. Oui ; B. Non, l'état se lit dans la fiche | **B** : RG-REC-34 ne fixe aucune échéance ; éviter une alerte qui pousse à créer |
| **QMB-06** | **Bloc « Entretiens de recrutement » ajouté à l'accueil manager (TB-01 validé)** | A. Oui, sous « Qui est absent cette semaine ? » ; B. Seulement le calendrier | **A** : exigé par le CDC §7.4 (« rappel dans le tableau de bord ») ; complète TB-01 sans le modifier |
| **QMB-07** | **Calendrier à 7 colonnes** (avec week-end) au lieu des 5 jours de C-14 | A. 7 colonnes, week-end étroit ; B. 5 colonnes | **A** : un entretien le samedi est permis (avertissement) et ne doit pas être invisible |
| **QMB-08** | **Corriger la fiche d'un candidat** (faute de frappe sur le nom ou l'e-mail) : **aucune règle** ; la maquette ne propose que de remplacer le CV | A. Aucune modification (on re-saisit) ; B. Modification par le RH_ADMIN, tracée | **À poser à rh-metier** ; sans réponse, A (rien d'inventé) |
| **QMB-09** | **Texte de conservation d'un candidat « Intégré »** : RG-REC-21 pt 4 (« non applicable ») contre la proposition rgpd QRB-05 (2 ans après l'arrivée). Q-25 retient la proposition rgpd | A. Texte M-REC-74d (rgpd) ; B. Texte M-REC-74c (règle) | **A**, une fois RG-REC-21 réécrite par rh-metier |
| **QMB-10** | **Fiche collaborateur et recrutement.** RG-REC-34 pt 4 prévoit « Issu du recrutement (offre …) » sur la fiche collaborateur ; rgpd §17.4 dit « aucune référence au recrutement ». Et le manager voit-il l'**identifiant** créé ? (RG-REC-34 oui ; CT-RB-37 non) | A. Aucune mention de recrutement sur la fiche collaborateur ; le manager ne reçoit ni identifiant ni lien sans droit ; B. Suivre RG-REC-34 | **A** (le plus protecteur ; c'est ce que la maquette montre) ; à faire concilier par rh-metier et rgpd-securite |
| **QMB-11** | **PDF** : nom de l'entreprise fictive dans l'en-tête ; colonne « Observations » (ajout de mise en page) ; numéro de référence | A. Nom à fixer par l'équipe + colonne Observations, sans numéro de référence ; B. Strictement le contenu de RG-REC-33 | **A** pour le jour J (la colonne aide à noter à la main) ; le nom de l'entreprise est un choix de l'équipe |
| **QMB-12** | **RH_ADMIN freelance (1015) et « Créer le collaborateur »** (QRB-13) : bouton absent avec le texte « réservé au service RH interne » | A. Exclure (recommandation rgpd) ; B. Autoriser (D-033), risque signalé | **A** (action plus lourde que lire) ; décision de l'équipe |
| **QMB-13** | **Vue « Liste » du plan R-05** (« Tableau · Liste · Agenda ») | A. Non maquettée pour le module B ; B. L'ajouter (sans score, tri par date) | **A** : hors CDC §7.2 ; la liste des offres et le calendrier suffisent ; à rouvrir si le temps le permet |
| **QMB-14** | **Annuler un déplacement** (bouton « Annuler » dans le toast) | A. Non ; B. Oui pendant 5 s | **A** : l'historique est non modifiable et certains retours sont réservés au RH ; le menu « Déplacer » sert de retour |
| **QMB-15** | **Format des noms** : « Léa MARCHAND » (prénom NOM, comme les autres maquettes) contre « MARCHAND Léa » (RG-REC-24) | A. Prénom NOM partout ; B. NOM Prénom | **A** : cohérence avec TB, absences, fiche collaborateur |
| **QMB-16** | **Mot de passe de démonstration** cité dans la fenêtre de confirmation (« voir le README ») | A. Oui, sans la valeur ; B. Non | **A** : le RH comprend comment le nouvel arrivant se connectera, sans rien afficher de secret |
| **QMB-17** | **Où placer « Recrutement » dans la barre du bas du MANAGER** (QJ-04 prévoit « Équipe » avec « offres rattachées ») | A. Sous « Équipe » ; B. 5e entrée | **A** : la charte limite la barre à 4 entrées ; l'entrée n'apparaît que si le manager a une offre |

### Écarts entre sources, à faire concilier (ne pas trancher ici)

| N° | Écart | Ce que la maquette a retenu |
|---|---|---|
| E-1 | RG-REC-21 pt 4 (« non applicable » pour l'intégré) contre rgpd QRB-05 | Les deux textes sont prêts (QMB-09) |
| E-2 | RG-REC-34 pt 4 (identifiant visible, mention « Issu du recrutement ») contre rgpd §17.4 et CT-RB-37 | La version la plus stricte (QMB-10) |
| E-3 | Plan R-05 : libellé « Dernier contact : … suppression prévue après … » contre RG-REC-21 (« Conservation jusqu'au… ») | Le libellé de RG-REC-21 |
| E-4 | Plan R-05 : « Aucune candidature ici. Glisse une carte ou utilise « Déplacer ». » | Remplacé par « Aucune candidature. » (RG-REC-09) : un message sur le glisser serait faux sur téléphone et sur une offre fermée |
| E-5 | Les messages des règles sont au **vouvoiement** (« Planifiez d'abord… ») | Mis au **tutoiement** (D-042) ; le sens ne change pas |
| E-6 | RG-REC-33 ne parle pas de la colonne « Observations » ni du nom de l'entreprise | Voir QMB-11 |

---

## 24. Points d'attention pour le développeur (après validation)

1. **Identifiants opaques** dans les adresses de cartes, de fiches, de notes, d'entretiens et d'onboarding. Aucun nom de candidat dans l'adresse ni dans le titre de l'onglet. Titres : « Recrutement — jules. », « Candidature — jules. », « Onboarding — jules. », « Accès refusé — jules. ».
2. **Liste blanche par écran** : la réponse du Kanban ne contient que identifiant opaque, nom, prénom, date de candidature, source, colonne, compteurs. **Rien de masqué seulement à l'écran** : e-mail, téléphone, CV, notes, motifs, comparatif, date de conservation n'arrivent que **à l'ouverture de la fiche**.
3. **Notes** : appel **séparé**, déclenché à l'ouverture de l'onglet « Notes ». Texte affiché **comme du texte** (aucun HTML interprété).
4. **Le menu « Déplacer » est construit côté écran selon le rôle, mais le serveur décide.** Un choix réservé au RH s'affiche avec sa raison écrite (aria-disabled), il ne déclenche **pas** d'appel. Toute transition passe par le même contrôle que le glisser-déposer (RG-REC-11, 12).
5. **Glisser-déposer** : poignée dédiée, désactivé sous 1024 px, `Échap` annule, la carte reste à sa place tant que le serveur n'a pas répondu (et pendant la fenêtre de motif).
6. **Concurrence** : deux mouvements sur la même carte → un seul réussit, l'autre reçoit M-REC-30 ; un double clic sur « Créer le collaborateur » ou « Intégré » ne crée qu'une fois (bouton désactivé, contrainte d'unicité côté base).
7. **Aucune donnée de candidat dans le cache** : pages, CV et PDF en `no-store` ; temps réel désactivé ; pas de mémoire partagée.
8. **Vues** : en Vue collaborateur ou manager, un RH_ADMIN ne reçoit **aucune** donnée de candidat ; un manager ne voit le recrutement qu'en Vue manager. Les explications des vues (M-VUE-13) doivent mentionner « recrutement » en Vue RH.
9. **Messages** : le serveur renvoie un **code** (par exemple `REC_SAUT_COLONNE`), l'écran affiche le texte du catalogue (M-REC). Jamais le message technique, jamais « 403 ».
10. **Formulaires** : valeur conservée après erreur ; résumé d'erreurs en haut avec liens ; le focus va au résumé ; dates `JJ/MM/AAAA` ; fuseau Europe/Paris.
11. **Pas d'export** : aucun bouton, aucune route d'export dans ce module. Seul le PDF d'onboarding.
12. **PDF** : généré par le serveur, **non conservé**, une page A4 ; texte réel, polices incorporées ; cases dessinées ; nom `onboarding_NOM_Prenom_AAAA-MM-JJ.pdf` ; noms piégés écrits comme du texte ; **sans Jules**.
13. **Création du collaborateur** : contrôles de droit et de vue **avant** toute utilisation de la clé de service (D-049) ; profil forcé à COLLABORATEUR ; bouton absent sinon ; confirmation obligatoire dans la demande ; le compte et la fiche réussissent ou échouent ensemble.
14. **Statut « Embauche à venir »** : badge et filtre « Inactifs » de la liste des collaborateurs (RH seulement) ; ne jamais montrer cette personne à un manager avant l'arrivée.
15. **Calendrier** : tableau accessible (jours en en-têtes), 7 colonnes, créneaux = liens avec texte complet ; mois limité à 01/01/2026 – 31/12/2027.
16. **Jules** : aucune image de Jules dans le panneau candidat, les notes, l'onboarding, la création du collaborateur ni le PDF ; `alt` obligatoire ailleurs.
17. **Rien de personnel** dans les journaux techniques, les titres d'onglet, les notifications et les stories.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création (étape 3, D-069 / Q-23 à Q-25, D-071) : écrans RB-01 à RB-18, parcours RH_ADMIN et MANAGER rattaché, catalogue M-REC-01 à 191, questions QMB-01 à 17, écarts E-1 à E-6. Statut « Proposée ». | agent ux-ui |

## 21. Onboarding de la personne recrutée : « Mon arrivée » et traitement par le RH (D-257, RG-REC-109 à 115, avis rgpd §19)

> Maquette textuelle **validée le 04/12/2026 par Elsa PAYAN (D-265)** : nouveaux écrans ONB-01 à ONB-05. Ton **tutoiement** (messages-tutoiement.md), composants du design system (`Champ`, `Bouton`, `Banniere`, `Badge`, `Carte`, `FenetreConfirmation`), **sans Jules** dans les zones de travail (Jules peut apparaître dans la bulle d'accueil de ONB-01 seulement). Formats : **13 pouces** et **tablette** (une colonne, boutons ≥ 44 px). Aucune donnée réelle.

### 21.1 Parcours

**FUTUR COLLABORATEUR** : e-mail 1 (lien + identifiant) puis e-mail 2 (code), reçus dans sa boîte personnelle (RG-REC-110) → ouvre le lien, saisit le code, choisit son mot de passe, se connecte avec son adresse professionnelle → **ONB-01 « Mon arrivée »** → vérifie ses informations (ONB-02) → dépose ses justificatifs (ONB-03) → **transmet** (ONB-04) → attend ; si le RH rouvre, il corrige puis retransmet ; après la DPAE, il voit le message de clôture (ONB-04, état final). Le jour de l'arrivée il a ses accès normaux ; « Mon arrivée » n'est plus proposée.

**RH_ADMIN** : fiche d'onboarding (existante) → **ONB-05** bloc « Dossier d'arrivée » : donne l'accès (lien), voit l'état, lit les pièces, traite les signalements, rouvre ou clique « DPAE effectuée ». L'accueil RH affiche « n dossier(s) d'arrivée à traiter » dans « À faire maintenant ».

**MANAGER** : aucun écran, aucune entrée de menu, aucune ligne de tâche (D-248).

### 21.2 Menu et navigation du futur collaborateur

Une **seule entrée** : « Mon arrivée ». Pas de barre d'onglets du module, pas de recherche de candidats, pas d'accueil GTA. Barre du bas (tablette, mobile) : 1 entrée. Statut affiché sous le nom, en pied de menu : badge « **Futur collaborateur** » (mot + icône, jamais la couleur seule). Toute autre adresse : écran de refus neutre (M-ONB-30).

### 21.3 ONB-01 « Mon arrivée » (page unique, 4 cartes empilées)

```
┌──────────────────────────────────────────────────────────────┐
│ Mon arrivée                         [Futur collaborateur]     │
│ Bienvenue Julie ! Tu arrives le lundi 4 janvier 2027.         │
│ Il reste 3 étapes pour préparer ton arrivée.                  │
│ ● 1 Mes informations   ○ 2 Mes justificatifs   ○ 3 Transmettre│
├──────────────────────────────────────────────────────────────┤
│ [Carte 1] Mes informations              (ONB-02)              │
│ [Carte 2] Mes justificatifs             (ONB-03)              │
│ [Carte 3] Transmettre mon dossier       (ONB-04)              │
└──────────────────────────────────────────────────────────────┘
```

- Le suivi en 3 étapes est du **texte + icône** (fait / à faire), jamais la couleur seule. Chaque carte est repliée une fois faite (clic pour rouvrir).
- Bandeau fixe (Banniere info) : « **Dépose uniquement des documents fictifs.** Ce site est une démonstration pédagogique. » (M-ONB-01)
- État vide / chargement : « Chargement de ton dossier… » ; erreur réseau : « Oups, ton dossier n'a pas pu s'afficher. Vérifie ta connexion, puis recharge la page. » (M-ONB-02)

### 21.4 ONB-02 Carte « Mes informations » (RG-REC-111)

Liste en lecture seule, une ligne par information : **Nom · Prénom · Date de naissance · Poste · Service · Type de contrat · Date d'arrivée · Manager · Fin de période d'essai**. À droite de chaque ligne, un bouton tertiaire « **Signaler une erreur** » (ouvre un champ de 200 caractères avec compteur « 0 / 200 », bouton « Envoyer »). **Jamais** de salaire ni de lieu de travail.

En bas : deux réponses exclusives, l'une obligatoire :
- bouton principal « **Tout est correct** » ;
- ou, si au moins une erreur est signalée, le texte « 1 erreur signalée au service RH » (la réponse est alors considérée donnée).

Messages : succès « Merci, c'est noté. » (M-ONB-10) ; trop long « Ton message fait plus de 200 caractères. Raccourcis-le. » (M-ONB-11) ; caractère refusé « Ton message ne peut pas commencer par = + - ou @. » (M-ONB-12) ; après transmission, la carte est en lecture seule : « Ton dossier est transmis, tu ne peux plus le modifier. » (M-ONB-13).

### 21.5 ONB-03 Carte « Mes justificatifs » (RG-REC-112)

Quatre lignes :

| Justificatif | Obligatoire | État | Actions |
|---|---|---|---|
| Pièce d'identité | oui | « À déposer » ou « Déposé le 29/12/2026 » | Choisir un fichier · Remplacer · Supprimer |
| Justificatif de sécurité sociale | oui | idem | idem |
| RIB | oui | idem | idem |
| Titre de séjour | seulement si coché | case « **Je suis concerné(e) par un titre de séjour** » ; masqué sinon | idem |

- Une zone d'aide unique au-dessus : « Formats acceptés : PDF, JPG ou PNG, 5 Mo au plus par fichier. Ces pièces servent à la déclaration préalable à l'embauche (DPAE) et seront **supprimées une fois la DPAE faite**. » (M-ONB-20)
- Pendant le dépôt : bouton désactivé avec « Dépôt en cours… » (indicateur de chargement, annoncé aux lecteurs d'écran).
- Erreurs (ce qui se passe, pourquoi, quoi faire) : fichier trop lourd « Ce fichier fait 6 Mo, la limite est de 5 Mo. Réduis-le ou choisis un autre fichier. » (M-ONB-21) ; mauvais format « Ce fichier n'est pas un PDF, un JPG ou un PNG. Choisis un autre fichier. » (M-ONB-22) ; échec « Oups, le dépôt n'a pas marché : rien n'a été enregistré. Vérifie ta connexion, puis réessaie. » (M-ONB-23) ; justificatif supprimé « Justificatif supprimé. » (M-ONB-24).
- Décocher « titre de séjour » après un dépôt : fenêtre de confirmation « Supprimer ton titre de séjour déposé ? » · « Supprimer » (danger) · « Garder ».

### 21.6 ONB-04 Carte « Transmettre mon dossier » : états

| État | Ce que voit la personne | Bouton |
|---|---|---|
| **En cours** (incomplet) | « Il manque : <liste> » (ex. « RIB », « confirmation de tes informations ») | « Transmettre mon dossier au service RH » **désactivé**, raison écrite sous le bouton |
| **En cours** (complet) | « Tout est prêt. » | Bouton principal actif |
| **Transmis** | Badge « Dossier transmis le 30/12/2026 à 10:00 » ; « Le service RH vérifie ton dossier. » | aucun |
| **Rouvert** | Banniere attention « Le service RH te redemande une correction : « RIB illisible ». Corrige-le puis retransmets ton dossier. » | bouton actif quand corrigé |
| **DPAE faite** | Banniere succès « La DPAE a été faite le 31/12/2026. Tes pièces ont été supprimées. » ; justificatifs : « Supprimés » | aucun |

Fenêtre de confirmation à la transmission : titre « Transmettre ton dossier ? » ; texte « Après la transmission, tu ne pourras plus le modifier. » ; « Transmettre » · « Revenir ». Succès : « Ton dossier est transmis au service RH. » (M-ONB-40). Échec : « Oups, ton dossier n'a pas été transmis. Rien n'a été modifié. Réessaie. » (M-ONB-41).

### 21.7 ONB-05 Fiche d'onboarding du RH : bloc « Dossier d'arrivée » (ajout à RB-14)

Nouveau bloc, **sous** « Collaborateur » (RG-REC-34), visible du **RH_ADMIN seul** :

```
┌─ Dossier d'arrivée ─────────────────── [Dossier transmis] ──┐
│ Accès de la personne : Accès donné le 28/12/2026             │
│ [Envoyer l'accès à la personne]  (2 e-mails, lien valable 7 jours) │
│ Informations : confirmées par la personne le 30/12/2026      │
│ Signalement : « Prénom : j'écris Julie-Anne »   [Marquer traité]│
│ Justificatifs : Pièce d'identité · Sécurité sociale · RIB    │
│    chacun : [Ouvrir]  (valable 60 s)                          │
│ [Redemander à la personne]     [DPAE effectuée]               │
└──────────────────────────────────────────────────────────────┘
```

- « **Envoyer l'accès à la personne** » : fenêtre de confirmation « Deux e-mails vont partir vers l'adresse personnelle de la personne : un lien avec son identifiant, puis un code. Le lien est valable 7 jours. » ; succès « Accès envoyé le JJ/MM/AAAA. » (M-ONB-50). Ni lien ni code ne sont jamais affichés au RH. **Mode démonstration** (aucun service d'envoi configuré) : bandeau « Mode démonstration : aucun e-mail réel n'est envoyé » et lien « Voir la boîte d'envoi de démonstration » (RH_ADMIN seul), qui affiche les deux e-mails.
- « **Redemander à la personne** » : fenêtre avec motif obligatoire (200 caractères) ; succès « La personne voit ta demande. » (M-ONB-51).
- « **DPAE effectuée** » : **fenêtre de confirmation explicite** (action irréversible) : titre « Confirmer que la DPAE est faite ? » ; texte « Les justificatifs de <Prénom Nom> seront **supprimés définitivement** : pièce d'identité, justificatif de sécurité sociale, RIB. Fais la DPAE avant de confirmer. » ; boutons « Confirmer la DPAE » (principal) · « Pas encore » ; succès « DPAE enregistrée le 31/12/2026. 3 justificatifs supprimés. » (M-ONB-52) ; échec « Les justificatifs n'ont pas pu être supprimés : la DPAE n'est pas enregistrée. Réessaie. » (M-ONB-53).
- Alerte : bandeau sur la fiche et ligne de l'accueil « DPAE à faire pour Julie ROUSSEAU (arrivée le 04/01/2027) » dans les 7 jours (M-ONB-54).
- Dans la **liste** des onboardings : colonne « Dossier » avec un Badge texte : « Accès non donné » · « En cours » · « Dossier transmis » · « DPAE faite ».

### 21.8 Refus et accès non autorisé (M-ONB-30)

Écran neutre, sans révéler l'existence de la page : « Cette page n'existe pas ou n'est pas pour toi. » + bouton « Retour à Mon arrivée » (futur collaborateur) ou « Retour à l'accueil » (autres). Lien d'accès invalide : « Ce lien n'est plus valable. Demande-en un nouveau au service RH. » (M-ONB-31).

### 21.9 Tablette et accessibilité

- Une colonne ; cartes pleine largeur ; boutons de dépôt et de transmission **pleine largeur**, ≥ 44 px ; le suivi en 3 étapes devient une ligne de texte « Étape 2 sur 3 : Mes justificatifs ».
- Chaque champ avec son libellé visible ; état des justificatifs en **texte** ; focus visible ; fenêtres de confirmation piégeant le focus ; erreurs annoncées (`role="alert"`).

### 21.10 Sélecteurs stables pour qa-e2e

Titres : « Mon arrivée », « Mes informations », « Mes justificatifs », « Transmettre mon dossier », « Dossier d'arrivée ». Boutons : « Tout est correct », « Signaler une erreur », « Transmettre mon dossier au service RH », « Donner l'accès à la personne », « Redemander à la personne », « DPAE effectuée », « Confirmer la DPAE ». Champs : « Pièce d'identité », « Justificatif de sécurité sociale », « RIB », « Titre de séjour » (fichiers) ; case « Je suis concerné(e) par un titre de séjour ». Badges : « Futur collaborateur », « Dossier transmis », « DPAE faite ».

### 21.11 Questions pour l'équipe

- **Q-UX-ONB-01** : **tranchée par Elsa PAYAN (« choisis toi »), 04/12/2026, D-265** : une **bulle sobre de Jules** en haut de « Mon arrivée » (une phrase chaleureuse, aucun conseil sur les pièces).
- **Q-UX-ONB-02** : le RH doit-il pouvoir **imprimer** un récapitulatif du dossier (sans pièces) ? Recommandation : non (le PDF d'onboarding existe, RG-REC-33).
- **Q-UX-ONB-03** : libellé de l'entrée de menu : « Mon arrivée » (recommandé) ou « Mon dossier d'arrivée ».
