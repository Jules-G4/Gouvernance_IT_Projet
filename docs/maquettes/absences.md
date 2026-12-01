# Maquette — Absences et congés (socle GTA)

> **Auteur** : agent ux-ui — **Création** : 18/11/2026.
> **Statut du document** : **Proposée** (étape 3 du circuit, CLAUDE.md §7). Rien n'est validé tant que l'équipe n'a pas relu la spécification complète (règles `docs/regles/gta.md`, droits `docs/rgpd/absences.md` et `docs/rgpd/matrice-droits.md` parties 5 et 6, cette maquette) et consigné son accord dans `docs/decisions.md`. À valider **avant le lundi 07/12/2026** pour une démonstration au point de suivi du **mardi 15/12/2026**.
> **Sources** : CDC §5.1, §5.3, §5.4, §5.5, §11 ; règles RG-GTA-50 à 87 (toutes « Proposée ») et questions QA-01 à QA-16 ; `docs/rgpd/absences.md` (§3, §11, questions QR-18 à QR-26) ; matrice des droits ABS-01 à ABS-24, TB-01 à TB-06, CT-ABS-01 à 33 ; charte `docs/charte-graphique.md` ; plan validé `docs/maquettes/plan-refonte-jules.md` (**D-042** : composants C-01 à C-23, M-01 à M-05, règles transversales 1 à 11, fiches R-02, R-03, R-08, R-09, R-10) ; captures `02-tableau-de-bord-manager.png`, `03-rappels-mobile.png`, `08-poser-un-conge-mobile.png` ; décisions D-006, D-017, D-019, D-021, D-024, D-031, D-035, D-042, D-044, D-047, D-048.
> **Valeurs affichées** : sauf mention *(exemple)*, ce sont les vraies valeurs attendues avec le fichier fictif `docs/donnees/collaborateurs.csv` importé, à la date du **mardi 15/12/2026** (point de suivi).

---

## Hypothèses retenues dans cette maquette (à confirmer par l'équipe)

Cette maquette applique **les recommandations** de rh-metier et de rgpd-securite. Tant que l'équipe n'a pas tranché, chacune est une **hypothèse** : si l'équipe choisit une autre option, l'écran concerné change (colonne de droite).

| N° | Hypothèse | Question d'origine | Ce qui change si l'équipe choisit autrement |
|---|---|---|---|
| H-01 | Lundi de Pentecôte **férié chômé** (non décompté) | QA-01 (A) | Le 17/05/2027 n'est plus marqué « férié » dans le calendrier |
| H-02 | Demi-journée **au premier et au dernier jour seulement** | QA-02 (A) | Option B : sélecteur jour par jour (écran plus long) |
| H-03 | Temps partiel : **même décompte** qu'un temps plein | QA-03 (A) | Aucun changement d'écran ; la bulle de calcul donnerait un autre chiffre |
| H-04 | Solde insuffisant : **alerte à la saisie, blocage à la validation** | QA-04 (A) | Option B : bouton « Envoyer » remplacé par un message bloquant |
| H-05 | **Maladie prise en compte par le RH_ADMIN désigné** ; le manager ne voit que « Absent(e) », jamais la demande | QA-05 (B), QR-18 (B) | Option A : la Maladie apparaîtrait dans la liste du manager (à éviter, voir rgpd) |
| H-06 | **Aucun dépôt de justificatif** ; message « envoie ton arrêt au RH sous 48 heures » | QA-06 (A) | Option B : zone de dépôt à ajouter (C-19) |
| H-07 | CP, RTT, Absence non rémunérée, Autre **non posables dans le passé** ; Maladie oui | QA-07 (A) | Jours passés sélectionnables pour tous les types |
| H-08 | Annulation : par le collaborateur **avant le début** ; par un RH_ADMIN **à tout moment avec motif** ; jamais par un manager | QA-08 (A) | Option B : statut supplémentaire « Annulation demandée » |
| H-09 | Freelance : « Autre » = **indisponibilité déclarée**, validée tout de suite | QA-09 (A) | Option B : circuit normal, bouton « Envoyer à … » |
| H-10 | Table « code service → RH_ADMIN désigné » **croisée** (RH, COMPTA, JUR, LOG → 1091 ; IT, MKT → 1093 ; VENTES, ACHAT → 1095 ; DIR → 1014) | QA-10 (A) | Noms affichés dans « Envoyer à … » |
| H-11 | 1015 (freelance RH_ADMIN) **exclu** de la délégation et du repli | QA-11 (A), QR-24 (A) | 1015 apparaîtrait dans la liste des délégataires |
| H-12 | Repli si aucun désigné actif : tout RH_ADMIN actif (sauf demandeur et 1015) + **bannière** | QA-12 (A) | Option B : bannière bloquante |
| H-13 | **Pas de délégation pour les managers** | QA-13 (A) | Écran de délégation à ouvrir aux managers |
| H-14 | Refus : **motif dans une liste courte** + commentaire (obligatoire si « Autre motif ») | QA-14 (A) | Option B : simple zone de texte obligatoire |
| H-15 | Démo : solde réel de 1004 conservé, répétitions sur 1009 et 1010 | QA-15 (A) | — |
| H-16 | Manager direct de profil COLLABORATEUR : on remonte au-dessus | QA-16 (A) | — |
| H-17 | RH_ADMIN : **tous** les actifs voient le type Maladie (journal, annulation) | QR-19 (A) | Option B : type masqué aux RH_ADMIN non désignés |
| H-18 | Historique vu par un manager : **« Absent(e) » pour tous les types**, absences validées seulement ; « Mes décisions » pour le valideur | QR-20 (A) | Option B : type affiché sauf Maladie (déconseillé : on devine la maladie) |
| H-19 | Un COLLABORATEUR **ne voit pas** qui est absent dans son équipe | QR-21 (A) | Option B : calendrier « Absent(e) » des collègues |
| H-20 | Refus d'accès **neutre** (« Oups, cette page n'est pas pour toi. ») pour qui ne voit pas la demande | QR-23 (A) | — |
| H-21 | 1096 (freelance MANAGER) reste valideur de 1099, risque signalé | QR-25 (A) | — |
| H-22 | **Pas de champ commentaire pour le type Maladie** | QR-26 (B) | Option A : champ affiché avec le rappel |

---

## Écrans de ce lot (résumé réutilisable dans le rapport de cadrage L1)

Tous les écrans existent en **deux dispositions** : **ordinateur** (≥ 1024 px : écran 13 pouces, tablette à l'horizontale) et **téléphone** (< 1024 px : tablette à la verticale, téléphone dès 360 px ; maquettes à **390 px**), sans défilement horizontal de la page (D-035, QJ-15).

| N° | Écran | Qui le voit | Ce qu'on y fait | Grand Jules (un seul par écran) | Règles |
|---|---|---|---|---|---|
| A-01 | Accueil COLLABORATEUR | COLLABORATEUR | Voir ses soldes et ses rappels ; poser un congé | JulesHero `jules-coucou` | RG-GTA-50, R-02 |
| A-02 | **Poser un congé** | Tous (pour soi) | Choisir type, dates, demi-journées ; voir le calcul ; envoyer | Buste `jules-ordi` à côté de la bulle de calcul (aucun si Maladie) | RG-GTA-54 à 70 |
| A-03 | Mes absences (soldes, demandes, historique) | Tous (pour soi) | Suivre ses demandes, annuler, reprendre un brouillon, « Ajouter à mon agenda » | Aucun (JulesSidebarTip sur ordinateur) ; JulesState si vide | RG-GTA-71, 77, 84 |
| A-04 | Détail d'une de mes demandes | Tous (pour soi) | Lire statut, décideur, motif ; annuler | Aucun | RG-GTA-71, 76, 77 |
| A-05 | Accueil MANAGER (tableau de bord §5.4) | MANAGER (et RH_ADMIN valideur) | Demandes en attente, qui est absent, jours d'absence du mois, solde moyen | JulesHero `jules-coucou` | RG-GTA-85, 86 ; TB-01 à 05 |
| A-06 | Rappels (fil de messages) | Tous, contenu selon le rôle | Lire les rappels ; ouvrir les demandes | Téléphone : JulesHero ; ordinateur : aucun | R-03, TB-05 |
| A-07 | **Demandes à valider** | MANAGER, RH_ADMIN (valideur ou délégataire) | Valider, refuser avec motif, prendre en compte (Maladie, RH) | Manager : JulesState si vide ; RH : **aucun Jules** si la liste contient une Maladie | RG-GTA-72 à 76, 86 |
| A-08 | Fenêtre « Refuser la demande » | Valideur | Choisir le motif, commenter | Aucun | RG-GTA-76 |
| A-09 | Agenda de l'équipe (semaine) | MANAGER (sa ligne), RH_ADMIN (tous) | Voir qui est absent : « Absent(e) » pour tous les types | Aucun | RG-GTA-85, ABS-16 |
| A-10 | Bloc « Absences » de la fiche d'un membre de la ligne | MANAGER | Voir les absences validées en « Absent(e) », les soldes | Aucun (fiche) | ABS-17, QR-20 |
| A-11 | **Mes décisions** | Valideur (MANAGER, RH_ADMIN) | Relire les demandes qu'il a traitées, type compris (jamais de Maladie pour un manager) | Aucun | ABS-18 |
| A-12 | Prise en compte d'une Maladie | RH_ADMIN désigné ou délégataire | « Prendre en compte », sans « Refuser », sans commentaire | **Aucun** (donnée de santé) | RG-GTA-61, 62 |
| A-13 | **Délégation** (absences) | RH_ADMIN désigné | Créer (dates obligatoires), voir, révoquer | Aucun | RG-GTA-80 |
| A-14 | Absences d'un collaborateur vues par le RH + **annulation avec motif** + journal | RH_ADMIN | Annuler une absence validée d'un autre, lire le journal | Aucun (fiche) | RG-GTA-78, 79, 83 |
| A-15 | Accès refusé | Tous | Message neutre | `jules-tete-oups` | R-09, QR-23 |
| A-16 | Bouton « Ajouter à mon agenda » *(emplacement)* | Tous (ses absences validées) | Télécharger un `.ics` « Absent(e) » | — | D-044, D-048 |

**Trois idées à retenir pour L1** :
1. **Poser un congé tient en deux gestes** sur téléphone : toucher le premier jour puis le dernier jour, et Jules affiche tout de suite « 3 jours ouvrés · solde CP actuel 13,4 j · après validation 10,4 j ». Le solde ne bouge **qu'à la validation** (CDC §5.3).
2. **Le manager décide en voyant le décompte** : aucun bouton « Valider » n'existe ailleurs que sur une carte qui montre la durée, le solde avant et après, et l'alerte de solde. Pas de validation en bloc, pas de validation depuis une bulle de rappel.
3. **La santé reste chez le RH** : un arrêt maladie n'apparaît jamais chez le manager, ni à l'écran ni dans les données reçues. Partout où l'on partage (agenda, accueil, rappels, fiche), une absence s'affiche « **Absent(e)** », quel que soit son type.

---

## Sommaire

1. Principes de conception propres aux absences
2. Parcours par rôle
3. Accueil COLLABORATEUR (A-01)
4. Poser un congé (A-02)
5. Mes absences et détail d'une demande (A-03, A-04)
6. Accueil MANAGER : tableau de bord (A-05)
7. Rappels : fil de messages (A-06)
8. Demandes à valider, refus, prise en compte (A-07, A-08, A-12)
9. Agenda de l'équipe (A-09)
10. Fiche d'un membre de la ligne : bloc Absences (A-10)
11. Mes décisions (A-11)
12. RH_ADMIN : délégation (A-13)
13. RH_ADMIN : absences d'un collaborateur, annulation, journal (A-14)
14. Accès refusé et erreurs générales (A-15)
15. « Ajouter à mon agenda » (A-16, emplacement)
16. Scénario de démonstration 5.5, écran par écran
17. Libellés et messages (catalogue M-ABS)
18. Adresses, titres d'onglet, navigation
19. Questions de design pour l'équipe
20. Points d'attention pour le développeur

---

## 1. Principes de conception propres aux absences

| Principe | Application | Source |
|---|---|---|
| **Mobile d'abord pour le collaborateur** | « Poser un congé » est conçu à 390 px, puis élargi en fenêtre latérale de 480 px sur ordinateur | Charte §9, R-08 |
| **Deux gestes pour poser** | Type pré-choisi (hypothèse, QD-02), toucher début puis fin, « Envoyer à Adrien ». Demi-journée et commentaire repliés | PX-03 |
| **Le calcul est montré, jamais saisi** | La durée et les soldes avant / après sont **affichés** dans la bulle de Jules ; aucun champ ne permet de les modifier ; aucune valeur cachée dans le formulaire | RG-GTA-55, rgpd §11.5 |
| **Le solde bouge à la validation** | Toujours écrire « après validation » ou « quand Adrien aura validé », jamais « il te restera » | CDC §5.3, R-08 |
| **Décider en voyant** | « Valider » n'existe que sur une **carte de demande** qui montre le décompte, le solde avant / après et l'alerte. Les réponses rapides du fil **ouvrent** les demandes, elles ne décident jamais | N-03, RJ-08, CT-JUL-06 |
| **« Absent(e) » partout où l'on partage** | Agenda d'équipe, accueil, stories, rappels, fiche vue par un manager, `.ics` : même libellé, **même couleur, même icône** pour tous les types | D-042 QS-03, D-044, RG-GTA-85 |
| **Jamais « Maladie » chez un manager** | Le mot, une couleur ou une icône propre, un compteur « dont maladie », un tri ou un filtre par type : rien de tout cela dans un écran ni une réponse destinés à un manager (sauf ses **propres** absences) | PA-05, H-05 |
| **Jules ne dit jamais le motif** | Dans une bulle, un rappel, une story ou un toast, Jules ne prononce ni le type d'un autre, ni un motif de refus, ni un motif d'annulation. Il dit « ta demande », « une absence » | RJ-06 |
| **Pas de Jules près de la santé** | Formulaire en mode Maladie, carte Maladie du RH, journal : aucune image de Jules, pas même la carte de barre latérale | Charte §5.2, plan §3.2 |
| **Statuts exacts du CDC** | Brouillon / En attente / Validée / Refusée / Annulée, en badge **mot + icône** (jamais la couleur seule) | CDC §5.3, C-06 |
| **Un refus a toujours un motif** | « Refuser » ouvre une fenêtre avec la liste de motifs ; le motif est lu par le collaborateur | CDC §5.3, RG-GTA-76 |
| **Erreur = ce qui s'est passé + quoi faire** | Catalogue M-ABS (section 17) ; refus d'accès neutre | Charte §6, QR-23 |
| **Rien de sensible dans l'adresse ni l'onglet** | Identifiants de demande non prévisibles ; titres d'onglet génériques | RJ-10, rgpd §11.10 |

**Badges de statut (C-06)** :

| Statut | Rendu | Mention complémentaire possible |
|---|---|---|
| Brouillon | `[○ Brouillon]` neutre | « Visible par toi seul » |
| En attente | `[◷ En attente]` attention | « chez Adrien FRANCOIS » (pour le demandeur) |
| Validée | `[✓ Validée]` succès | « Prise en compte par le service RH » (Maladie) ; « Indisponibilité déclarée » (freelance) |
| Refusée | `[✕ Refusée]` erreur | « Motif : Solde insuffisant » (demandeur seulement) |
| Annulée | `[⊘ Annulée]` neutre | « par toi », « par le service RH », « Contrat échu le 31/12/2026 » |

**Créneaux d'absence dans les vues partagées (C-14)** : un seul style pour tous les types : fond `--jules-surface-2`, bordure pleine brune, texte « Prénom NOM · Absent(e) » (+ « matin » / « après-midi »). Les demandes **En attente** n'y figurent pas (RG-GTA-85).

---

## 2. Parcours par rôle

### 2.1 COLLABORATEUR (ex. 1004, Christophe FONTAINE)

```
Connexion ─► Accueil (A-01)
               │  JulesHero : « Salut Christophe ! Ton solde : 13,4 j de CP et 2,0 j de RTT. »
               │  Rappels personnels (demande validée / refusée, entretien à signer…)
               │
               ├─[Poser un congé]──► A-02 Poser un congé
               │                       1. Type pré-choisi « Congés payés » (ou autre puce)
               │                       2. Toucher le 1er jour, puis le dernier jour
               │                          → bulle de Jules : « 3 jours ouvrés · CP 13,4 j → 10,4 j après validation »
               │                       (option) Demi-journée, Commentaire
               │                       3. [Envoyer à Adrien] ──► succès « C'est envoyé ! » ─► A-03
               │                       (ou) [Enregistrer en brouillon]
               │
               └─[Congés] (barre du bas) / « Absences et congés » ──► A-03 Mes absences
                       ├ Soldes CP / RTT (ou « Non applicable »)
                       ├ À venir et en cours : En attente, Validée ─► A-04 Détail
                       │        ├ [Annuler ma demande]  (En attente : toujours ; Validée : avant le début)
                       │        └ [Ajouter à mon agenda] (Validée, emplacement D-048)
                       ├ Brouillons ─► [Reprendre] / [Supprimer]
                       └ Historique 12 mois (Refusée avec motif, Annulée, passées)
```

**Variantes** :
- **Freelance** (ex. 1062) et **stagiaire** : une seule puce « Autre » ; soldes « Non applicable (freelance) » / « Non applicable (stagiaire) ». Freelance : bouton « Déclarer mon indisponibilité », statut immédiat « Validée · Indisponibilité déclarée » (H-09). Stagiaire : circuit normal (« Envoyer à … »).
- **Maladie** : dates passées permises, pas de commentaire (H-22), pas de Jules, bouton « Déclarer mon arrêt », message « Pense à envoyer ton arrêt de travail au service RH sous 48 heures. » ; envoyée au **service RH** (nom du désigné) ; le manager ne verra que « Absent(e) » une fois l'arrêt pris en compte.
- **Ce que le collaborateur ne voit jamais** : la liste « Demandes à valider », l'agenda de l'équipe (H-19), la fiche d'un autre. Une adresse tapée à la main → A-15.

### 2.2 MANAGER (ex. 1002, Adrien FRANCOIS)

```
Connexion ─► Accueil MANAGER (A-05)
               │  JulesHero : « Salut Adrien ! J'ai préparé ta journée : 2 demandes d'absence à valider. »
               │  Stories : [Jules] [Demandes (2)] [Jean · Absent(e) ven.]
               │  Jules te rappelle (3 au plus)
               │  Demandes en attente (cartes avec décompte)   ← bloc CDC §5.4
               │  Qui est absent cette semaine ?               ← bloc CDC §5.4
               │  Jours d'absence ce mois-ci · Solde moyen     ← blocs CDC §5.4
               │
               ├─[Voir les demandes (2)] / story / rappel ──► A-07 Demandes à valider
               │        carte : nom, type, dates, durée, CP 13,4 j → 10,4 j, alerte éventuelle
               │        ├ [Valider]  → toast « C'est validé ! … » ; carte retirée ; solde déduit
               │        └ [Refuser]  → A-08 fenêtre motif (liste) → toast « Demande refusée »
               │
               ├─ Agenda (barre du bas / menu) ──► A-09 Agenda de l'équipe : « Absent(e) »
               ├─ Équipe › fiche d'un membre ──► A-10 bloc Absences : « Absent(e) », soldes
               ├─ Absences et congés › Mes décisions ──► A-11 (type des demandes qu'il a traitées)
               └─ Pour lui-même : [Poser un congé] / Moi › Mes absences (comme un COLLABORATEUR ;
                  ses demandes partent chez SON valideur, ex. 1094, et n'apparaissent jamais dans sa liste)
```

**Réponse rapide et décompte** : dans le fil, la bulle « 2 demandes d'absence t'attendent » propose [Voir les demandes] [Plus tard]. « Voir les demandes » **déplie les cartes de demande sous la bulle** (téléphone) ou ouvre A-07 (ordinateur). Le bouton « Valider » se trouve **sur la carte**, à côté du décompte : 2 gestes depuis le rappel, jamais 1 (voir QD-01).

### 2.3 RH_ADMIN (ex. 1091, Isabelle LEFEVRE, désignée RH, COMPTA, JUR, LOG)

```
Connexion ─► Accueil RH_ADMIN (bannières d'import validées E-02, puis blocs absences)
               │  JulesHero : « Salut Isabelle ! 1 demande d'absence à traiter. »
               │  (si délégataire) bannière info : « Tu remplaces Isabelle LEFEVRE pour les absences jusqu'au 03/01/2027. »
               │
               ├─► A-07 Demandes à traiter (onglet « À traiter »)
               │      ├ CP / RTT / ANR / Autre d'un collaborateur sans manager actif : [Valider] [Refuser]
               │      └ Maladie (services dont elle est désignée) : [Prendre en compte] seul, pas de commentaire,
               │        mention « Un arrêt maladie ne se refuse pas. »  → aucun Jules sur la page
               │
               ├─ Admin › Délégation (absences) ──► A-13 : délégataire, du… au… (obligatoires), [Révoquer]
               ├─ Équipe › fiche d'un collaborateur › Absences ──► A-14 : type, commentaire, motifs,
               │      [Annuler cette absence] (motif obligatoire) ; [Voir le journal]
               ├─ Agenda (toute l'entreprise, « Absent(e) »)
               └─ Pour elle-même : Poser un congé / Mes absences (ses demandes vont à 1014)
```

Un RH_ADMIN **non désigné** pour un service (ex. 1093 pour une Maladie du service RH) ne voit pas ces demandes dans sa liste ; il peut lire la fiche et le journal (H-17) et annuler une absence validée (RG-GTA-78).

---

## 3. Accueil COLLABORATEUR (A-01)

### 3.1 Ordinateur

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ jules.                │ ┌──────────────────────────────────────────────────────────────────────┐ │
│ [Rechercher… /] (—)   │ │ Mardi 15 décembre                                        ╭──────╮    │ │
│                       │ │ Salut Christophe !                                       │ Jules│    │ │
│ ▌Accueil              │ │ Ton solde : 13,4 j de CP et 2,0 j de RTT.               │coucou│    │ │
│  Absences et congés   │ │ [ Poser un congé ]  [ Voir mes absences ]                │      │    │ │
│  Agenda               │ │                                                          ╰──────╯    │ │
│  Mes entretiens       │ └──────────────────────────────────────────────────────────────────────┘ │
│                       │                                                                          │
│                       │ Jules te rappelle                                                        │
│                       │ ┌──────────────────────────────────────────────────────────────────────┐ │
│                       │ │ ● Nouveau  Ta demande du 04/01 au 05/01/2027 attend la réponse      │ │
│ ┌───────────────────┐ │ │            d'Adrien FRANCOIS.                     [ Voir ma demande ]│ │
│ │ Astuce de Jules   │ │ └──────────────────────────────────────────────────────────────────────┘ │
│ │ Je compte en jours│ │ (aucun autre rappel : « Tout est à jour. »)                              │
│ │ ouvrés : ni les   │ │                                                                          │
│ │ week-ends, ni les │ │                                                                          │
│ │ jours fériés.     │ │                                                                          │
│ │ (buste officiel)  │ │                                                                          │
│ └───────────────────┘ │                                                                          │
│ CF Christophe FONTAINE│                                                                          │
│ [Se déconnecter]      │                                Projet M2 SIRH 2026-2027 · données fictives│
└───────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```
*(Le rappel ci-dessus est un exemple ; au 15/12, 1004 n'a pas d'autre demande.)*

- **Pas** de stories d'équipe, **pas** de « Qui est absent » (CDC §5.1, H-19). La recherche « / » est absente pour un COLLABORATEUR (il ne voit que sa fiche).
- Freelance / stagiaire : « Salut François ! Tes congés se gèrent hors solde : pose une absence « Autre » quand tu n'es pas disponible. » — jamais « Non applicable » dans la bulle (formule réservée aux cartes de solde).
- Le solde n'apparaît **jamais** dans le titre de l'onglet (« Accueil — jules. ») ni dans une notification.

### 3.2 Téléphone (390 px)

```
┌──────────────────────────────────────┐
│ (J) jules.   Tes rappels du jour  (1)│
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Salut Christophe !        ╭────╮ │ │
│ │ Ton solde : 13,4 j de CP  │Jules│ │ │
│ │ et 2,0 j de RTT.          │ 96px│ │ │
│ │ [   Poser un congé    ]   ╰────╯ │ │
│ └──────────────────────────────────┘ │
│ Aujourd'hui, 8 h 30                  │
│ ┌────────────────────────────────┐   │
│ │ Ta demande du 04/01 au 05/01   │   │
│ │ attend la réponse d'Adrien.    │   │
│ └────────────────────────────────┘   │
│ [ Voir ma demande ] [ Plus tard ]    │
│                                      │
│  Projet M2 SIRH 2026-2027 ·          │
│  données fictives                    │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ✈ Congés  ◯ Moi │
│ ▔▔▔▔▔▔▔                               │
└──────────────────────────────────────┘
```

---

## 4. Poser un congé (A-02)

Écran **mobile d'abord** (capture 08, fiche R-08). Sur ordinateur : **fenêtre latérale de 480 px** ouverte par-dessus l'accueil ou « Mes absences », même ordre, calendrier sur **2 mois côte à côte**.

### 4.1 Structure et ordre des blocs

| # | Bloc | Composant | Contenu |
|---|---|---|---|
| 1 | Titre | C-22 | « Poser un congé » + bouton « Fermer » (libellé accessible « Fermer sans enregistrer ») |
| 2 | Soldes | C-05 compteur ×2, **identiques** | « Congés payés 13,4 j » · « RTT 2,0 j » ; ce sont des **informations**, pas des boutons (X-11). Freelance / stagiaire : une seule carte « Soldes : Non applicable (freelance) » |
| 3 | Type | C-03 puces, choix unique | « Congés payés » · « RTT » · « Maladie » · « Absence non rémunérée » · « Autre ». Pré-choix « Congés payés » (hypothèse QD-02). Freelance / stagiaire : « Autre » seul, déjà choisi, avec la phrase « En tant que freelance, tu peux poser uniquement des absences de type « Autre ». » |
| 4 | Dates | C-15 sélecteur de plage | Toucher le 1er jour puis le dernier jour ; toucher deux fois le même jour = 1 jour. Week-ends en `--jules-texte-3` + « non compté » ; fériés **barrés + mot « férié »** ; jours passés non sélectionnables (sauf Maladie) ; légende sous la grille. Rappel texte : « Du lun. 21/12/2026 au mer. 23/12/2026 » |
| 5 | Demi-journée | C-02 interrupteur « Demi-journée » (fermé par défaut) | Ouvert, plusieurs jours : **« Je commence »** [Le matin (journée entière)] [L'après-midi] ; **« Je termine »** [Le soir (journée entière)] [À midi]. Un seul jour : [Journée entière] [Matin seulement] [Après-midi seulement] |
| 6 | Commentaire | C-02 zone de texte repliée « Ajouter un commentaire (facultatif) » | 255 caractères, compteur « 0 / 255 », aide « Facultatif. N'écris aucune information médicale. » **Absent pour Maladie** (H-22) |
| 7 | Bulle de calcul | C-09 bulle de calcul + buste `jules-ordi` dans une arche poudré | Voir 4.2 ; mise à jour à chaque changement (`aria-live="polite"`) ; **sans Jules** pour Maladie |
| 8 | Alerte | C-12 bannière | Solde insuffisant (non bloquante) ou erreur bloquante renvoyée par le serveur |
| 9 | Actions | C-01 | Principal collé en bas : « Envoyer à Adrien » (prénom du valideur calculé par le serveur) ; discret : « Enregistrer en brouillon » |

### 4.2 Textes de la bulle de calcul (Jules, pose ordi)

| Situation | Bulle |
|---|---|
| Aucune date | « Choisis ton premier jour, puis ton dernier jour. Je fais le calcul. » |
| CP, 21 → 23/12/2026 | « J'ai fait le calcul : **3 jours ouvrés**. » puis, sous la phrase, deux lignes de chiffres : « Solde CP actuel **13,4 j** » · « Après validation **10,4 j** ». Puis : « Ton solde ne bouge pas tant qu'Adrien n'a pas validé. » |
| Avec férié / week-end dans la période (ex. 24 après-midi → 28/12) | « J'ai fait le calcul : **1,5 jour ouvré**. Le 25 est férié, le 26 et le 27 sont un week-end : je ne les compte pas. » + lignes de solde |
| Une autre demande CP en attente | ligne supplémentaire : « Déjà demandé (en attente) : 1,0 j » ; « Après validation » tient compte des deux (solde prévisionnel, RG-GTA-69) |
| RTT | mêmes lignes avec « Solde RTT » |
| Absence non rémunérée / Autre | « J'ai fait le calcul : **10 jours ouvrés**. Ce type d'absence ne touche pas tes soldes. » |
| Freelance (Autre) | « J'ai fait le calcul : **2 jours ouvrés**. Ton indisponibilité sera enregistrée tout de suite ; ton manager verra « Absent(e) ». » |
| Aucun jour ouvré | « Ces dates ne contiennent aucun jour ouvré (week-end ou jour férié). Choisis d'autres dates. » (+ bouton Envoyer qui affiche M-ABS-07 si on insiste) |
| **Maladie** (encart **sans Jules**, fond poudré) | « **2 jours ouvrés**. Un arrêt maladie ne touche pas tes soldes. Il sera pris en compte par le service RH (Isabelle LEFEVRE). Ton manager verra seulement « Absent(e) ». » |

Le chiffre de la bulle est un **aperçu** ; la durée enregistrée est celle calculée par le serveur à l'envoi (RG-GTA-55). Voir point développeur n° 3.

### 4.3 Téléphone (390 px) — état « dates choisies » (scénario 5.5, 1004)

```
┌──────────────────────────────────────┐
│ Poser un congé                   (✕) │
├──────────────────────────────────────┤
│ ┌───────────────┐ ┌───────────────┐  │
│ │ Congés payés  │ │ RTT           │  │
│ │ 13,4 j        │ │ 2,0 j         │  │
│ └───────────────┘ └───────────────┘  │
│ Type                                 │
│ [✓ Congés payés] [RTT] [Maladie]     │
│ [Absence non rémunérée] [Autre]      │
│                                      │
│ Décembre 2026              ‹  ›      │
│  L    M    M    J    V    S    D     │
│  14   15   16   17   18   19   20    │
│ ┌──┐┌──┐┌──┐                         │
│ │21││22││23│  24  2̶5̶   26   27      │
│ └──┘└──┘└──┘      férié              │
│ début inclus fin                     │
│  28   29   30   31                   │
│ Légende : ▇ début / fin · ▒ inclus · │
│ 25 : Noël, férié · S, D : non comptés│
│                                      │
│ Du lun. 21/12 au mer. 23/12/2026     │
│ ┌──────────────────────────────────┐ │
│ │ Demi-journée               ( ○ ) │ │
│ └──────────────────────────────────┘ │
│ ▸ Ajouter un commentaire (facultatif)│
│                                      │
│ ╭─────╮ ┌──────────────────────────┐ │
│ │Jules│ │ J'ai fait le calcul :    │ │
│ │ ordi│ │ 3 jours ouvrés.          │ │
│ │     │ │ Solde CP actuel  13,4 j  │ │
│ ╰─────╯ │ Après validation 10,4 j  │ │
│         │ Ton solde ne bouge pas   │ │
│         │ tant qu'Adrien n'a pas   │ │
│         │ validé.                  │ │
│         └──────────────────────────┘ │
│                                      │
│      Enregistrer en brouillon        │
│ ┌──────────────────────────────────┐ │
│ │        Envoyer à Adrien          │ │
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```
- Le bouton principal est **collé en bas** (au-dessus de la zone sûre du téléphone) ; la bulle se met à jour sans le déplacer.
- Les jours 14 à 15 (passés au 15/12 : le 14 seulement ; le 15 = aujourd'hui, sélectionnable) sont affichés en `--jules-texte-3` avec le libellé accessible « lundi 14 décembre, passé, non sélectionnable ».

### 4.4 Téléphone — demi-journée ouverte

```
│ ┌──────────────────────────────────┐ │
│ │ Demi-journée               ( ● ) │ │
│ │ Je commence le lun. 21/12        │ │
│ │ [✓ Le matin (journée entière)]   │ │
│ │ [ L'après-midi ]                 │ │
│ │ Je termine le mer. 23/12         │ │
│ │ [✓ Le soir (journée entière)]    │ │
│ │ [ À midi ]                       │ │
│ └──────────────────────────────────┘ │
```
Un seul jour choisi : `[✓ Journée entière] [Matin seulement] [Après-midi seulement]`. Pas de demi-journée au milieu d'une période (H-02) : l'aide le dit : « Pour une demi-journée au milieu, fais deux demandes. »

### 4.5 Téléphone — alerte de solde insuffisant (exemple : 1009, CP 1,7 j, 04 → 05/01/2027)

```
│ ╭─────╮ ┌──────────────────────────┐ │
│ │Jules│ │ J'ai fait le calcul :    │ │
│ │ ordi│ │ 2 jours ouvrés.          │ │
│ ╰─────╯ │ Solde CP actuel   1,7 j  │ │
│         │ Après validation −0,3 j  │ │
│         └──────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ ⚠ Attention : ton solde CP       │ │
│ │ prévisionnel (1,7 j) est         │ │
│ │ insuffisant pour cette demande   │ │
│ │ (2 j). Elle risque d'être        │ │
│ │ refusée. Tu peux réduire la      │ │
│ │ période, choisir un autre type,  │ │
│ │ ou l'envoyer quand même.         │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │     Envoyer quand même à Adrien  │ │
│ └──────────────────────────────────┘ │
```
L'alerte est **non bloquante** (H-04) ; « −0,3 j » est écrit avec le signe moins **et** le mot « insuffisant » (jamais le rouge seul). Le serveur bloquera la **validation** (RG-GTA-75).

### 4.6 Téléphone — type Maladie (sans Jules, sans commentaire)

```
│ Type                                 │
│ [Congés payés] [RTT] [✓ Maladie]     │
│ [Absence non rémunérée] [Autre]      │
│                                      │
│ Décembre 2026              ‹  ›      │
│ (les jours passés sont sélectionnables│
│  pour un arrêt)                      │
│  ...  [07]  [08]  09 ...             │
│ Du lun. 07/12 au mar. 08/12/2026     │
│ ┌──────────────────────────────────┐ │
│ │ Demi-journée               ( ○ ) │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │ 2 jours ouvrés.                  │ │
│ │ Un arrêt maladie ne touche pas   │ │
│ │ tes soldes. Il sera pris en      │ │
│ │ compte par le service RH         │ │
│ │ (Isabelle LEFEVRE). Ton manager  │ │
│ │ verra seulement « Absent(e) ».   │ │
│ │ Pas de commentaire pour un       │ │
│ │ arrêt : n'écris aucune           │ │
│ │ information médicale ici.        │ │
│ └──────────────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │        Déclarer mon arrêt        │ │
│ └──────────────────────────────────┘ │
```
- Les cartes de solde restent affichées (information) mais la bulle n'en parle pas.
- Aucun dépôt de fichier (H-06).
- Si le collaborateur avait ouvert le commentaire puis choisit Maladie, le texte saisi est **effacé** avec le message « Le commentaire n'est pas disponible pour un arrêt maladie : je l'ai effacé. » (rien n'est envoyé).

### 4.7 Téléphone — freelance (1062, François GARCIA)

```
│ ┌──────────────────────────────────┐ │
│ │ Soldes : Non applicable          │ │
│ │ (freelance)                      │ │
│ └──────────────────────────────────┘ │
│ Type                                 │
│ [✓ Autre]                            │
│ En tant que freelance, tu peux poser │
│ uniquement des absences de type      │
│ « Autre ».                           │
│ ...calendrier...                     │
│ ╭─────╮ ┌──────────────────────────┐ │
│ │Jules│ │ J'ai fait le calcul :    │ │
│ │ ordi│ │ 2 jours ouvrés. Ton      │ │
│ ╰─────╯ │ indisponibilité sera     │ │
│         │ enregistrée tout de      │ │
│         │ suite ; ton manager      │ │
│         │ verra « Absent(e) ».     │ │
│         └──────────────────────────┘ │
│ ┌──────────────────────────────────┐ │
│ │   Déclarer mon indisponibilité   │ │
│ └──────────────────────────────────┘ │
```
Stagiaire : même écran avec « Non applicable (stagiaire) », mais bouton « Envoyer à <prénom du valideur> » (circuit normal).

### 4.8 Ordinateur — fenêtre latérale de 480 px

```
┌──────────────────────────────────────────────────────┬───────────────────────────────────────┐
│ (Accueil assombri derrière)                          │ Poser un congé                    (✕) │
│                                                      ├───────────────────────────────────────┤
│                                                      │ ┌───────────────┐ ┌───────────────┐   │
│                                                      │ │ Congés payés  │ │ RTT           │   │
│                                                      │ │ 13,4 j        │ │ 2,0 j         │   │
│                                                      │ └───────────────┘ └───────────────┘   │
│                                                      │ Type                                  │
│                                                      │ [✓ Congés payés] [RTT] [Maladie]      │
│                                                      │ [Absence non rémunérée] [Autre]       │
│                                                      │  Décembre 2026      Janvier 2027  ‹ › │
│                                                      │  L M M J V S D      L M M J V S D     │
│                                                      │  … ▇21▒22▇23 24 2̶5̶  …                 │
│                                                      │ Du lun. 21/12 au mer. 23/12/2026      │
│                                                      │ Demi-journée                    ( ○ ) │
│                                                      │ ▸ Ajouter un commentaire (facultatif) │
│                                                      │ ╭─────╮ ┌───────────────────────────┐ │
│                                                      │ │Jules│ │ J'ai fait le calcul :     │ │
│                                                      │ │ ordi│ │ 3 jours ouvrés.           │ │
│                                                      │ ╰─────╯ │ Solde CP actuel   13,4 j  │ │
│                                                      │         │ Après validation  10,4 j  │ │
│                                                      │         └───────────────────────────┘ │
│                                                      │ Enregistrer en brouillon              │
│                                                      │ [         Envoyer à Adrien          ] │
└──────────────────────────────────────────────────────┴───────────────────────────────────────┘
```
Focus placé sur le titre à l'ouverture ; Échap = « Fermer sans enregistrer » (si des champs sont remplis : fenêtre C-13 « Fermer sans enregistrer ta demande ? » [Continuer ma demande] [Fermer sans enregistrer]).

### 4.9 États

| État | Rendu | Texte |
|---|---|---|
| **Chargement** (soldes et calendrier, > 400 ms) | Squelettes des cartes ; la bulle affiche `jules-ordi` (même grand Jules) | « Je récupère tes soldes… » |
| **Calcul en cours** (après un toucher, si > 400 ms) | Bulle : trois points animés (aucun avec `prefers-reduced-motion`) | « Je compte… » |
| **Envoi en cours** | Bouton « Envoi… » désactivé dès le 1er toucher | — |
| **Succès — envoi** (fin de parcours) | **JulesState succès** `jules-bravo`, plein écran sur téléphone, dans la fenêtre sur ordinateur (remplace la bulle : toujours un seul grand Jules) | Titre « C'est envoyé à Adrien ! » · Texte « Ta demande du 21/12 au 23/12/2026 (3 jours ouvrés) est **En attente**. Ton solde reste à 13,4 j tant qu'Adrien n'a pas validé. » · [Voir mes demandes] (principal) · « Retour à l'accueil » (discret) |
| **Succès — brouillon** | Toast `role="status"` | « Brouillon enregistré. Tu es le seul à le voir ; reprends-le quand tu veux dans « Mes absences ». » |
| **Succès — freelance** | JulesState succès | « C'est noté ! » · « Ton indisponibilité du 14/12 au 15/12/2026 est enregistrée. Ton manager verra « Absent(e) ». » |
| **Succès — Maladie** | Carte de confirmation **sans Jules** (icône ✓) | « Ton arrêt est déclaré. » · « Il est En attente de prise en compte par le service RH. Pense à envoyer ton arrêt de travail au service RH sous 48 heures. N'écris aucune information médicale dans l'application. » · [Voir mes demandes] |
| **Erreur bloquante** (renvoyée par le serveur) | Bannière erreur au-dessus du bouton (`role="alert"`), champ concerné bordé + message, focus sur le premier champ en erreur | Catalogue 17.2 (un seul message, le premier rencontré dans l'ordre RG-GTA-65) |
| **Erreur réseau** | Toast d'erreur qui ne disparaît pas seul ; saisie conservée | M-ABS-90 |

---

## 5. Mes absences et détail d'une demande (A-03, A-04)

### 5.1 Ordinateur — « Absences et congés › Mes absences » (1004, après validation du 15/12)

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ jules.                │ Absences et congés                                    [ Poser un congé ] │
│                       │ ┌────────────────────┐ ┌────────────────────┐                            │
│  Accueil              │ │ Congés payés       │ │ RTT                │  Soldes en jours ouvrés.   │
│ ▌Absences et congés   │ │ 10,4 j             │ │ 2,0 j              │  Ils bougent seulement     │
│  Agenda               │ └────────────────────┘ └────────────────────┘  quand une demande est     │
│  Mes entretiens       │                                                validée ou annulée.       │
│                       │ À venir et en cours                                                      │
│                       │ ┌──────────────────────────────────────────────────────────────────────┐ │
│                       │ │ Congés payés · lun. 21/12 → mer. 23/12/2026 · 3 jours ouvrés          │ │
│                       │ │ [✓ Validée] par Adrien FRANCOIS le 15/12/2026                         │ │
│                       │ │ [ Voir le détail ]  [ Annuler ma demande ]  Ajouter à mon agenda      │ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│                       │ Brouillons (visibles par toi seul)                                       │
│                       │   Aucun brouillon.                                                       │
│                       │ Historique (12 derniers mois)                                            │
│                       │ ┌──────────────┬─────────────────────────┬────────┬──────────────────────┐│
│ ┌───────────────────┐ │ │ Type         │ Dates                   │ Durée  │ Statut               ││
│ │ Astuce de Jules   │ │ ├──────────────┼─────────────────────────┼────────┼──────────────────────┤│
│ │ Une demande en    │ │ │ (exemple)RTT │ ven. 13/11/2026         │ 1 j    │ [✕ Refusée] Motif :  ││
│ │ attente peut être │ │ │              │                         │        │ Nécessités de service││
│ │ annulée à tout    │ │ └──────────────┴─────────────────────────┴────────┴──────────────────────┘│
│ │ moment.           │ │                                                                          │
│ └───────────────────┘ │                                Projet M2 SIRH 2026-2027 · données fictives│
└───────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```
- Ici le collaborateur voit **son** type (« Congés payés ») : c'est sa propre donnée.
- Freelance / stagiaire : les cartes de solde sont remplacées par « Soldes : Non applicable (freelance) ».
- Solde négatif importé (D-017) : « −2,0 j » + mention « solde négatif », en texte d'erreur.
- MANAGER et RH_ADMIN : même écran, accessible par l'onglet « Mes absences » (C-04 : « Mes absences · À valider (2) · Mes décisions »).

### 5.2 Téléphone — onglet « Congés » de la barre du bas

```
┌──────────────────────────────────────┐
│ ‹ Retour        Mes absences         │
├──────────────────────────────────────┤
│ ┌───────────────┐ ┌───────────────┐  │
│ │ Congés payés  │ │ RTT           │  │
│ │ 13,4 j        │ │ 2,0 j         │  │
│ └───────────────┘ └───────────────┘  │
│ ┌──────────────────────────────────┐ │
│ │      + Poser un congé            │ │
│ └──────────────────────────────────┘ │
│ À venir et en cours                  │
│ ┌──────────────────────────────────┐ │
│ │ Congés payés                     │ │
│ │ lun. 21/12 → mer. 23/12/2026     │ │
│ │ 3 jours ouvrés                   │ │
│ │ [◷ En attente] chez Adrien       │ │
│ │ FRANCOIS                         │ │
│ │ Après validation : CP 10,4 j     │ │
│ │ [ Voir le détail ]               │ │
│ └──────────────────────────────────┘ │
│ Brouillons                           │
│   Aucun brouillon.                   │
│ Historique (12 derniers mois)        │
│ ▸ Afficher (0)                       │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ✈ Congés  ◯ Moi │
│                      ▔▔▔▔▔▔          │
└──────────────────────────────────────┘
```
*(État de 1004 juste après l'envoi, étape 2 du scénario 5.5.)*

### 5.3 Détail d'une demande (A-04) — téléphone

```
┌──────────────────────────────────────┐
│ ‹ Mes absences   Ma demande          │
├──────────────────────────────────────┤
│ Congés payés                         │
│ [✓ Validée]                          │
│ Du lun. 21/12/2026 (journée entière) │
│ au mer. 23/12/2026 (journée entière) │
│ 3 jours ouvrés décomptés             │
│ Solde CP : 13,4 j → 10,4 j           │
│ Commentaire : —                      │
│                                      │
│ Suivi                                │
│ • 15/12/2026 10:02 — Envoyée par toi │
│ • 15/12/2026 10:41 — Validée par     │
│   Adrien FRANCOIS                    │
│                                      │
│  Ajouter à mon agenda (.ics)         │
│ ┌──────────────────────────────────┐ │
│ │       Annuler ma demande         │ │
│ └──────────────────────────────────┘ │
│ Possible jusqu'au dim. 20/12/2026.   │
└──────────────────────────────────────┘
```
- **Refusée** : « [✕ Refusée] par Adrien FRANCOIS le 15/12/2026 · Motif : Solde insuffisant · Commentaire : … » ; aucun bouton (statut définitif) ; aide « Tu peux poser une nouvelle demande. ».
- **Annulée par le RH** : « [⊘ Annulée] par le service RH (Isabelle LEFEVRE) le 22/12/2026 · Motif : … · Ton solde a été recrédité : 10,4 j → 13,4 j. »
- **Annulée automatiquement** : « [⊘ Annulée] · Contrat échu le 31/12/2026 ».
- **Maladie validée** : « Maladie · [✓ Validée] · Prise en compte par le service RH le … » ; pas de ligne de solde ; pas de commentaire.
- **Commencée** : bouton « Annuler ma demande » remplacé par le texte « Ton absence a déjà commencé. Pour l'annuler, contacte ton service RH. » (pas de bouton inutile).
- **Brouillon** : boutons [Reprendre] (ouvre A-02 pré-rempli) · [Supprimer le brouillon] (C-13 : « Supprimer ce brouillon ? Il n'a jamais été envoyé ; il disparaîtra sans laisser de trace. » [Garder] [Supprimer]).

### 5.4 Fenêtre « Annuler ma demande » (C-13, plein écran sur téléphone)

| Cas | Titre | Texte | Boutons (focus sur « Garder ») |
|---|---|---|---|
| En attente | « Annuler ta demande du 21/12 au 23/12/2026 ? » | « Adrien ne la verra plus. Ton solde ne change pas. » | [Garder ma demande] [Annuler la demande] |
| Validée, non commencée | « Annuler ton congé du 21/12 au 23/12/2026 ? » | « Ton solde CP repassera de 10,4 j à 13,4 j. Adrien verra que tu l'as annulé. Cette action est définitive : pour repartir, il faudra poser une nouvelle demande. » | [Garder mon congé] [Annuler le congé] |

Après annulation : toast « C'est annulé. Ton solde CP est de 13,4 j. » ; la carte passe dans l'historique avec « [⊘ Annulée] par toi le … ».

### 5.5 États de « Mes absences »

| État | Rendu |
|---|---|
| Chargement | Squelettes ; sur ordinateur, JulesSidebarTip inchangé ; pas de grand Jules |
| Vide (aucune demande) | **JulesState vide** `jules-ordi` : « Rien de prévu pour l'instant » · « Quand tu poseras un congé, tu suivras ici son avancement. » · [Poser un congé] |
| Erreur de chargement | JulesState erreur `jules-tete-oups` : « Oups, ça n'a pas marché. » · « Tes absences n'ont pas pu être chargées. Vérifie ta connexion, puis réessaie. Rien n'a été modifié. » · [Réessayer] |

---

## 6. Accueil MANAGER : tableau de bord (A-05)

Fiche R-02, avec les **blocs exigés par le CDC §5.4** (X-16). Valeurs du **15/12/2026** pour 1002, après l'envoi de 1004 (étape 3 du scénario).

### 6.1 Ordinateur

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ jules.                │ ┌──────────────────────────────────────────────────────────────────────┐ │
│ [Rechercher ou /]     │ │ Mardi 15 décembre                                       ╭──────╮     │ │
│                       │ │ Salut Adrien !                                          │ Jules│     │ │
│ ▌Accueil              │ │ J'ai préparé ta journée : 2 demandes d'absence à        │coucou│     │ │
│  Mon équipe           │ │ valider.                                                ╰──────╯     │ │
│  Absences et congés(2)│ │ [ Voir les demandes (2) ]  [ Poser un congé ]                        │ │
│  Agenda               │ └──────────────────────────────────────────────────────────────────────┘ │
│  Entretiens           │  (J)        (AF)          (JR)                                           │
│                       │  Jules   Demandes (2)   Jean · Absent(e)                                 │
│                       │          Nouveau        ven. 18                                          │
│                       │ Jules te rappelle                                                        │
│                       │ ┌──────────────────────────────────────────────────────────────────────┐ │
│                       │ │ ● 2 demandes d'absence attendent ta décision. La plus ancienne a été │ │
│                       │ │   envoyée le 30/11/2026.                         [ Voir les demandes ]│ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│                       │ Demandes en attente (2)                                                  │
│                       │ ┌──────────────────────────────────────────────────────────────────────┐ │
│                       │ │ Christophe FONTAINE · Congés payés                                    │ │
│                       │ │ lun. 21/12 → mer. 23/12/2026 · 3 jours ouvrés                         │ │
│                       │ │ Solde CP 13,4 j → 10,4 j après validation                             │ │
│                       │ │                                         [ Refuser ] [ Valider ]       │ │
│                       │ ├──────────────────────────────────────────────────────────────────────┤ │
│                       │ │ Julie FONTAINE · Congés payés                                         │ │
│                       │ │ lun. 04/01 → mar. 05/01/2027 · 2 jours ouvrés                         │ │
│                       │ │ Solde CP 1,7 j → ⚠ insuffisant (−0,3 j)                               │ │
│                       │ │ ⚠ Solde insuffisant : la validation sera refusée.                     │ │
│                       │ │                                         [ Refuser ] [ Valider ]       │ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│                       │ Qui est absent cette semaine ?                    [Semaine|Mois] ‹ ›     │
│                       │ ┌──────────┬──────────┬──────────┬──────────┬──────────┐                 │
│                       │ │ Lun 14   │▌Mar 15   │ Mer 16   │ Jeu 17   │ Ven 18   │                 │
│                       │ │          │aujourd'hui│         │          │┌────────┐│                 │
│                       │ │          │          │          │          ││Jean    ││                 │
│                       │ │          │          │          │          ││ROUSSEL ││                 │
│                       │ │          │          │          │          ││Absent(e)│                 │
│                       │ │          │          │          │          │└────────┘│                 │
│                       │ └──────────┴──────────┴──────────┴──────────┴──────────┘                 │
│                       │ ┌─────────────────────────────────┐ ┌──────────────────────────────────┐ │
│ ┌───────────────────┐ │ │ Jours d'absence en décembre      │ │ Solde moyen de l'équipe          │ │
│ │ Astuce de Jules   │ │ │ Christophe FONTAINE   0 j        │ │ CP  7,3 j · RTT 3,4 j            │ │
│ │ Je t'affiche le   │ │ │ Julie FONTAINE        0 j        │ │ (3 salariés ; freelances et      │ │
│ │ décompte avant    │ │ │ Jean ROUSSEL          1 j        │ │ stagiaires non comptés)          │ │
│ │ que tu valides.   │ │ │ (validées, tous types)           │ │ (exemple de calcul, TB-04)       │ │
│ └───────────────────┘ │ └─────────────────────────────────┘ └──────────────────────────────────┘ │
│ AF Adrien FRANCOIS    │                                Projet M2 SIRH 2026-2027 · données fictives│
│ [Se déconnecter]      │                                                                          │
└───────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```
Notes :
- « Demandes en attente » montre directement la **carte de demande** (décompte + solde) : « Valider » est donc toujours à côté du décompte (RJ-08). Pas de case à cocher, pas de « Tout valider ».
- La date « envoyée le 30/11/2026 » est un **exemple** (date de préparation de la demande de 1009).
- Story « Jean · Absent(e) » : jamais « Jean en RTT ». Libellé accessible : « Jean ROUSSEL, absent(e) vendredi 18 décembre ».
- La propre demande d'Adrien (s'il en a une) n'apparaît **jamais** dans ce bloc ni dans le compteur (D-031).
- Les blocs « Jours d'absence » et « Solde moyen » sont **calculés par le serveur** ; seules les sommes et moyennes arrivent (TB-02, TB-04). Le périmètre exact du solde moyen (lui compris ou non) sera fixé avec la spécification du tableau de bord.
- Le libellé du menu « Absences et congés (2) » porte le compteur, annoncé « Absences et congés, 2 demandes à valider ».

### 6.2 Téléphone (390 px)

```
┌──────────────────────────────────────┐
│ (J) jules.   Tes rappels du jour  (2)│
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Salut Adrien !            ╭────╮ │ │
│ │ 2 demandes d'absence à    │Jules│ │ │
│ │ valider.                  ╰────╯ │ │
│ │ [ Voir les demandes (2) ]        │ │
│ └──────────────────────────────────┘ │
│ (J)   (AF)       (JR)        ▸ Voir  │
│ Jules Demandes(2) Jean ·       tout  │
│       Nouveau    Absent(e)           │
│ Jules te rappelle                    │
│ ┌────────────────────────────────┐   │
│ │ Hey Adrien ! 2 demandes        │   │
│ │ d'absence t'attendent.         │   │
│ │ On s'en occupe ?               │   │
│ └────────────────────────────────┘   │
│ [ Voir les demandes ] [ Plus tard ]  │
│ Qui est absent cette semaine ?       │
│ ┌──────────────────────────────────┐ │
│ │ Ven. 18 déc.                     │ │
│ │ Jean ROUSSEL · Absent(e)         │ │
│ └──────────────────────────────────┘ │
│ Lun 14 → jeu 17 : personne.          │
│ ┌──────────────────────────────────┐ │
│ │ Jours d'absence en décembre  ▸   │ │
│ │ Solde moyen de l'équipe      ▸   │ │
│ └──────────────────────────────────┘ │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ☺ Équipe  ◯ Moi │
│ ▔▔▔▔▔▔▔                               │
└──────────────────────────────────────┘
```
Sur téléphone, le bloc « Demandes en attente » n'est pas répété sous le fil : « Voir les demandes » déplie les cartes (section 7.2) ou mène à A-07.

### 6.3 Variante RH_ADMIN

Bannières d'import validées (E-02) **au-dessus** du JulesHero ; puis le même tableau de bord avec : « Demandes à traiter » (valideur ou délégataire) ; « Qui est absent » sur **toute l'entreprise** (filtre par service, C-03) ; pas de story nominative au-delà de 5 personnes (« 4 absent(e)s aujourd'hui ») *(proposition de présentation, aucune donnée nouvelle)*. Si sa liste contient une Maladie, le JulesHero reste sur l'accueil (il ne mentionne **ni** le type **ni** le nom : « 1 demande d'absence à traiter »), mais la page A-07 n'a pas de Jules.

### 6.4 États

| État | Rendu |
|---|---|
| Aucune demande | Bloc « Demandes en attente » : « Rien à valider. Tout est à jour. » (texte simple, pas de second grand Jules ; le JulesHero dit « Rien à valider aujourd'hui, profite ! ») |
| Personne absent | « Personne n'est absent cette semaine. » |
| Chargement d'un bloc | Squelette du bloc ; au-delà de 10 s : « C'est plus long que prévu. Ça continue, tu peux rester sur la page. » |
| Erreur d'un bloc | Dans le bloc : « Ce bloc n'a pas pu être chargé. Recharge la page. Aucune décision n'a été perdue. » [Réessayer] ; les autres blocs restent affichés |

---

## 7. Rappels : fil de messages (A-06)

### 7.1 Rappels liés aux absences (contenu calculé par le serveur, sans état mémorisé)

| Pour qui | Quand le rappel existe | Bulle de Jules | Réponses rapides |
|---|---|---|---|
| Valideur (MANAGER, RH_ADMIN) | Au moins une demande « En attente » dont il est valideur ou délégataire (hors les siennes, hors Maladie pour un manager) | « Hey Adrien ! 2 demandes d'absence t'attendent. On s'en occupe ? » | [Voir les demandes] [Plus tard] |
| RH désigné / délégataire | Au moins une Maladie en attente | « 1 absence attend ta prise en compte. » (jamais le mot « maladie » dans la bulle, RJ-06) | [Voir la demande] [Plus tard] |
| Demandeur | Une de ses demandes est en attente | « Ta demande du 21/12 au 23/12 attend la réponse d'Adrien. » | [Voir ma demande] |
| Demandeur | Une de ses demandes a été **validée** il y a 7 jours au plus (hypothèse QD-09) | « Bonne nouvelle : Adrien a validé ta demande du 21/12 au 23/12. » | [Voir ma demande] |
| Demandeur | Une de ses demandes a été **refusée** il y a 7 jours au plus | « Adrien a répondu à ta demande du 04/01 au 05/01 : elle est refusée. Je t'explique dans le détail. » (le motif n'est **pas** dans la bulle) | [Voir le motif] |
| Demandeur | Une absence a été **annulée par le RH** il y a 7 jours au plus | « Le service RH a annulé ton absence du 21/12 au 23/12. Ton solde est à jour. » | [Voir le détail] |
| Délégataire | Une délégation en cours le désigne | « Tu remplaces Isabelle LEFEVRE pour les absences jusqu'au 03/01/2027. » | [Voir les demandes] |
| RH_ADMIN | Repli (aucun désigné actif pour un service, H-12) | Bannière non fermable (pas un rappel) : « Aucun RH_ADMIN désigné actif pour le service DIR : tout RH_ADMIN peut traiter ses demandes d'absence. » | [Voir les demandes] |

« Plus tard » replie le rappel **dans la page ouverte seulement** (RJ-01) : « OK, je te le remets en haut à ta prochaine connexion. » Le compteur reste affiché.

### 7.2 Téléphone — réponse rapide « Voir les demandes » qui déplie les cartes

```
┌──────────────────────────────────────┐
│ (J) jules.   Tes rappels du jour  (2)│
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │ Bonjour Adrien !          ╭────╮ │ │
│ │ 2 petites choses          │Jules│ │ │
│ │ aujourd'hui.              ╰────╯ │ │
│ └──────────────────────────────────┘ │
│        Aujourd'hui, 8 h 30           │
│ (J) ┌────────────────────────────┐   │
│     │ Hey Adrien ! 2 demandes    │   │
│     │ d'absence t'attendent.     │   │
│     │ On s'en occupe ?           │   │
│     └────────────────────────────┘   │
│               ┌───────────────────┐  │
│               │ Voir les demandes │  │ ← écho (bulle terracotta)
│               └───────────────────┘  │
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
│ │ Congés payés                     │ │
│ │ lun. 04/01 → mar. 05/01/2027     │ │
│ │ 2 jours ouvrés                   │ │
│ │ Solde CP 1,7 j → insuffisant     │ │
│ │ (−0,3 j)                         │ │
│ │ ⚠ La validation sera refusée :   │ │
│ │ tu peux refuser avec le motif    │ │
│ │ « Solde insuffisant ».           │ │
│ │ [ Refuser ]      [  Valider  ]   │ │
│ └──────────────────────────────────┘ │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ☺ Équipe  ◯ Moi │
└──────────────────────────────────────┘
```
- Les cartes sont **chargées à la demande** depuis le serveur, avec **tous** les contrôles de la page A-07 (rôle, périmètre, statut, auteur ≠ demandeur). Aucune information n'est préchargée dans la bulle ; l'adresse ne contient aucun jeton (RJ-08).
- Chaque carte a **son propre** bouton principal « Valider » (C-01 : un principal **par carte**).
- Si une carte contient trop d'éléments (commentaire long), elle propose « Voir le détail » qui ouvre A-07.

### 7.3 Ordinateur

Page « Rappels » (colonne de 640 px, pas de grand Jules, JulesSidebarTip) ; sur ordinateur, « Voir les demandes » **ouvre A-07** (les cartes y sont plus lisibles). Le bloc « Jules te rappelle » de l'accueil affiche 3 rappels au plus, un bouton chacun.

### 7.4 États

Fil vide : JulesState vide `jules-ordi` (téléphone, à la place du JulesHero pour garder un seul grand Jules) : « Tout est à jour. Je te préviens dès qu'il y a du nouveau. »

---

## 8. Demandes à valider, refus, prise en compte (A-07, A-08, A-12)

### 8.1 Ordinateur — MANAGER (1002), onglet « À valider »

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ jules.                │ Absences et congés                                                       │
│                       │ [ Mes absences ] [▌À valider (2)] [ Mes décisions ]                      │
│  Accueil              │                                                                          │
│ ▌Absences et congés(2)│ Demandes à valider · triées par date de début                            │
│  Agenda               │ ┌──────────────────────────────────────────────────────────────────────┐ │
│  Mon équipe           │ │ CF  Christophe FONTAINE · Chargé de recrutement                       │ │
│                       │ │     Congés payés                                                       │ │
│                       │ │     Du lun. 21/12/2026 (journée entière) au mer. 23/12/2026            │ │
│                       │ │     (journée entière) · 3 jours ouvrés                                 │ │
│                       │ │     Solde CP actuel 13,4 j → après validation 10,4 j                   │ │
│                       │ │     Commentaire : —                                                    │ │
│                       │ │     Envoyée le 15/12/2026 · ▸ Voir qui est absent ces jours-là         │ │
│                       │ │                                          [ Refuser ]  [ Valider ]      │ │
│                       │ ├──────────────────────────────────────────────────────────────────────┤ │
│                       │ │ JF  Julie FONTAINE · Gestionnaire administration du personnel         │ │
│                       │ │     Congés payés                                                       │ │
│                       │ │     Du lun. 04/01/2027 au mar. 05/01/2027 · 2 jours ouvrés             │ │
│                       │ │     Solde CP actuel 1,7 j → après validation : insuffisant (−0,3 j)    │ │
│                       │ │     ┌───────────────────────────────────────────────────────────────┐ │ │
│                       │ │     │ ⚠ Solde insuffisant (1,7 j pour 2 j) : la validation sera     │ │ │
│                       │ │     │ refusée. Tu peux refuser la demande avec le motif « Solde      │ │ │
│                       │ │     │ insuffisant ».                                                 │ │ │
│                       │ │     └───────────────────────────────────────────────────────────────┘ │ │
│                       │ │     Envoyée le 30/11/2026 (exemple)                                    │ │
│                       │ │                                          [ Refuser ]  [ Valider ]      │ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│ ┌───────────────────┐ │                                                                          │
│ │ Astuce de Jules   │ │                                                                          │
│ │ Un refus demande  │ │                                                                          │
│ │ toujours un motif.│ │                                                                          │
│ └───────────────────┘ │                                Projet M2 SIRH 2026-2027 · données fictives│
└───────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```
- « Valider » reste **actif** même avec l'alerte ; s'il est cliqué, le serveur refuse et la carte affiche M-ABS-31 avec un bouton « Refuser avec le motif « Solde insuffisant » » qui ouvre A-08 **pré-rempli** (le manager confirme).
- « ▸ Voir qui est absent ces jours-là » ouvre l'agenda d'équipe (A-09) sur la semaine concernée, en « Absent(e) » (aide pour le motif « Période déjà très demandée dans l'équipe », sans nouvelle donnée — QD-05).
- Mention « par délégation d'Isabelle LEFEVRE » sous le nom quand la personne connectée agit en délégataire.
- **Jamais** dans cette liste pour un manager : une Maladie, sa propre demande, une demande de quelqu'un dont il n'est pas le valideur (1094 ne voit pas celle de 1004).

### 8.2 Téléphone

Cartes empilées identiques à la section 7.2 (titre « Demandes à valider (2) », en-tête C-22 « ‹ Retour »), avec en plus le commentaire et « Voir qui est absent ces jours-là ». Boutons 48 px, « Valider » à droite.

### 8.3 Après « Valider »

| Étape | Rendu |
|---|---|
| Clic | Les deux boutons de la carte se désactivent ; « Valider » devient « Validation… » |
| Succès | Toast succès (avatar Jules) : « C'est validé ! Le solde CP de Christophe passe à 10,4 j. Il le verra dans ses rappels. » ; la carte disparaît de la liste (et apparaît dans « Mes décisions ») ; compteur « À valider (1) » mis à jour |
| Dernière demande traitée | **JulesState succès** `jules-bravo` (seul grand Jules de la page) : « Tout est traité ! » · « Plus aucune demande ne t'attend. » · [Retour à l'accueil] |
| Refus du serveur | Message dans la carte (`role="alert"`), carte inchangée : M-ABS-30 à 36 |

### 8.4 Fenêtre « Refuser la demande » (A-08, C-13, plein écran sur téléphone)

```
┌──────────────────────────────────────────────────────────────┐
│ Refuser la demande de Julie FONTAINE ?                        │
│ Congés payés · lun. 04/01 → mar. 05/01/2027 · 2 jours ouvrés  │
│                                                               │
│ Motif du refus *  (obligatoire)                               │
│ ( ) Nécessités de service                                     │
│ (•) Solde insuffisant                                         │
│ ( ) Période déjà très demandée dans l'équipe                  │
│ ( ) Autre motif                                               │
│                                                               │
│ Commentaire (facultatif ; obligatoire si « Autre motif »)     │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │                                                           │ │
│ └───────────────────────────────────────────────────────────┘ │
│ 0 / 255 · Julie lira ce motif et ce commentaire.              │
│ N'écris aucune information médicale.                          │
│                                                               │
│                         [ Ne pas refuser ]  [ Refuser ]       │
└──────────────────────────────────────────────────────────────┘
```
- Focus à l'ouverture sur « Ne pas refuser » ; Échap = « Ne pas refuser ».
- Aucun motif pré-choisi, **sauf** quand on vient du bouton « Refuser avec le motif « Solde insuffisant » » (8.1).
- « Refuser » est le bouton principal **de la fenêtre** ; sur la carte, « Refuser » reste secondaire.
- Erreurs : sans motif → M-ABS-40 sous le groupe ; « Autre motif » sans commentaire → M-ABS-41 sous le champ ; 256 caractères → M-ABS-42.
- Succès : toast « Demande refusée. Julie verra le motif « Solde insuffisant ». Son solde ne change pas. »

### 8.5 RH_ADMIN désigné — prise en compte d'une Maladie (A-12) — ordinateur

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ jules.                │ Absences et congés                                                       │
│                       │ [ Mes absences ] [▌À traiter (1)] [ Mes décisions ]                      │
│  Accueil              │                                                                          │
│ ▌Absences et congés(1)│ Demandes à traiter                                                       │
│  Agenda               │ ┌──────────────────────────────────────────────────────────────────────┐ │
│  Équipe               │ │ CF  Christophe FONTAINE · RH · Chargé de recrutement                  │ │
│  Admin                │ │     Maladie                                                            │ │
│                       │ │     Du lun. 07/12/2026 au mar. 08/12/2026 · 2 jours ouvrés             │ │
│                       │ │     Aucun solde utilisé.                                               │ │
│                       │ │     Déclarée le 09/12/2026.                                            │ │
│                       │ │     Un arrêt maladie ne se refuse pas. Le justificatif se suit hors    │ │
│                       │ │     de l'application.                                                  │ │
│                       │ │                                               [ Prendre en compte ]    │ │
│                       │ └──────────────────────────────────────────────────────────────────────┘ │
│ (pas de carte de      │                                                                          │
│  Jules sur cette page)│                                Projet M2 SIRH 2026-2027 · données fictives│
└───────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```
*(Exemple tiré du critère d'acceptation de RG-GTA-61, option B.)*
- **Pas** de bouton « Refuser », **pas** de commentaire (H-22), **pas** de Jules (ni grand, ni carte de barre latérale) sur une page qui contient une Maladie.
- Pas de fenêtre de confirmation : l'action n'enlève rien au collaborateur (aucun solde) ; bouton désactivé dès le 1er clic.
- Succès : toast **sans avatar de Jules** : « C'est pris en compte. Christophe le verra dans ses demandes ; son manager verra « Absent(e) » du 07/12 au 08/12. »
- Délégataire : sous le nom, « par délégation d'Isabelle LEFEVRE (jusqu'au 03/01/2027) ».
- Les autres demandes de la liste RH (CP d'un collaborateur sans manager actif, etc.) gardent [Refuser] [Valider].

Téléphone : même carte, pleine largeur, bouton « Prendre en compte » pleine largeur 48 px.

### 8.6 États de A-07

| État | Rendu |
|---|---|
| Chargement | Squelettes de 2 cartes ; pas de grand Jules |
| Vide (manager) | JulesState vide `jules-ordi` : « Rien à valider » · « Tout est à jour. Je te préviens dès qu'une demande arrive. » · [Voir l'agenda de l'équipe] |
| Vide (RH) | Texte simple sans Jules : « Aucune demande à traiter. » (la page peut contenir des Maladies ; on garde la même règle vide ou non, pour ne rien laisser deviner) |
| COLLABORATEUR qui tape l'adresse | A-15 « Oups, cette page n'est pas pour toi. » |
| Erreur de chargement | « La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. Aucune décision n'a été perdue. » [Réessayer] |

---

## 9. Agenda de l'équipe (A-09)

Composant C-14 ; contenu filtré par le serveur : MANAGER = sa ligne hiérarchique, actifs (D-006, D-024, D-032), plus lui-même ; RH_ADMIN = tout le monde ; COLLABORATEUR = **ses** absences seulement (« Mon agenda », avec ses types).

### 9.1 Ordinateur — semaine du 21/12/2026 vue par 1002 (après validation)

```
┌───────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ jules.                │ Agenda de l'équipe                [Semaine|Mois]  ‹ Semaine du 21/12 ›   │
│                       │ [ Aujourd'hui ]                                                          │
│  Accueil              │ ┌─────────────┬─────────────┬─────────────┬─────────────┬─────────────┐  │
│  Absences et congés   │ │ Lun 21      │ Mar 22      │ Mer 23      │ Jeu 24      │ Ven 25      │  │
│ ▌Agenda               │ │             │             │             │             │ Noël, férié │  │
│  Mon équipe           │ ├─────────────┴─────────────┴─────────────┤             │             │  │
│                       │ │ Christophe FONTAINE · Absent(e)         │             │             │  │
│                       │ ├─────────────────────────────────────────┘             │             │  │
│                       │ │                                                       │             │  │
│                       │ └───────────────────────────────────────────────────────┴─────────────┘  │
│                       │ Seules les absences validées s'affichent. « Absent(e) » vaut pour tous   │
│                       │ les types d'absence.                                                     │
│                       │                                Projet M2 SIRH 2026-2027 · données fictives│
└───────────────────────┴──────────────────────────────────────────────────────────────────────────┘
```
- Demi-journée : créneau sur la moitié de la case **et** mention « matin » / « après-midi » dans le texte.
- Un clic sur un créneau ouvre une petite carte : « Christophe FONTAINE · Absent(e) · du 21/12 au 23/12/2026 · [Voir la fiche] ». Rien d'autre (ni type, ni durée de solde, ni commentaire).
- **Aucune** légende par type, aucun filtre par type, aucune couleur par type (PA-05).
- Les demandes **En attente** ne figurent pas dans l'agenda (RG-GTA-85) : elles sont dans « À valider » (voir QD-05).

### 9.2 Téléphone — liste par jour

```
┌──────────────────────────────────────┐
│ ‹ Retour     Agenda de l'équipe      │
├──────────────────────────────────────┤
│ [Semaine|Mois]  ‹ Semaine du 21/12 › │
│ Lundi 21 décembre                    │
│ • Christophe FONTAINE · Absent(e)    │
│ Mardi 22 décembre                    │
│ • Christophe FONTAINE · Absent(e)    │
│ Mercredi 23 décembre                 │
│ • Christophe FONTAINE · Absent(e)    │
│ Jeudi 24 décembre                    │
│   Personne n'est absent.             │
│ Vendredi 25 décembre — Noël, férié   │
├──────────────────────────────────────┤
│ ⌂ Accueil  ▦ Agenda  ☺ Équipe  ◯ Moi │
│            ▔▔▔▔▔▔                    │
└──────────────────────────────────────┘
```

### 9.3 États

Vide : « Personne n'est absent cette semaine. » (texte, pas de grand Jules). Chargement : « Deux secondes, je rassemble les absences de l'équipe. » Erreur : message standard M-ABS-91.

---

## 10. Fiche d'un membre de la ligne : bloc « Absences » (A-10)

La fiche collaborateur (R-07) n'a **pas de Jules**. Bloc vu par 1002 sur la fiche de 1004, le 16/12/2026 :

```
┌──────────────────────────────────────────────────────────────────────┐
│ Absences                                                              │
│ Soldes : CP 10,4 j · RTT 2,0 j                                        │
│ Absences validées (12 derniers mois et à venir)                       │
│ ┌──────────────────────────────────┬──────────────────┬─────────────┐ │
│ │ Dates                            │ Durée            │             │ │
│ ├──────────────────────────────────┼──────────────────┼─────────────┤ │
│ │ lun. 21/12 → mer. 23/12/2026     │ 3 jours ouvrés   │ Absent(e)   │ │
│ └──────────────────────────────────┴──────────────────┴─────────────┘ │
│ Les types d'absence et les demandes non validées ne sont pas          │
│ affichés ici. Tes décisions sont dans « Mes décisions ».             │
└──────────────────────────────────────────────────────────────────────┘
```
- Ni type, ni commentaire, ni motif, ni demande En attente / Refusée / Annulée (H-18). Freelance : « Soldes : Non applicable (freelance) ».
- Téléphone : lignes en cartes « Absent(e) · 21/12 → 23/12/2026 · 3 jours ouvrés ».
- Vide : « Aucune absence validée sur les 12 derniers mois. »
- Fiche hors de sa ligne ou d'un inactif (1008) : A-15.

---

## 11. Mes décisions (A-11)

Onglet « Mes décisions » d'« Absences et congés » (MANAGER, RH_ADMIN). Liste des demandes **traitées par la personne connectée** (y compris par délégation), triées de la plus récente à la plus ancienne.

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ [ Mes absences ] [ À valider (1) ] [▌Mes décisions ]                                     │
│ ┌──────────────────────┬──────────────┬──────────────────────────┬────────┬─────────────┐│
│ │ Collaborateur        │ Type         │ Dates                    │ Durée  │ Ma décision ││
│ ├──────────────────────┼──────────────┼──────────────────────────┼────────┼─────────────┤│
│ │ Christophe FONTAINE  │ Congés payés │ 21/12 → 23/12/2026       │ 3 j    │ [✓ Validée] ││
│ │                      │              │                          │        │ le 15/12    ││
│ │ Jean ROUSSEL         │ RTT          │ ven. 18/12/2026          │ 1 j    │ [✓ Validée] ││
│ │ (exemple)            │              │                          │        │ le 14/12    ││
│ │ Julie FONTAINE       │ Congés payés │ 04/01 → 05/01/2027       │ 2 j    │ [✕ Refusée] ││
│ │ (exemple)            │              │                          │        │ Solde insuf.││
│ └──────────────────────┴──────────────┴──────────────────────────┴────────┴─────────────┘│
│ Si une absence que tu as validée est ensuite annulée, elle s'affiche ici « Annulée ».     │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```
- Une absence validée puis annulée par le collaborateur : « [⊘ Annulée] par le collaborateur le … » ; annulée par le RH : « [⊘ Annulée] » **sans motif** (le motif RH n'est pas montré au manager).
- Un manager n'y voit **jamais** de Maladie (il n'en traite pas). Un RH_ADMIN y voit les Maladies qu'il a prises en compte (« [✓ Validée] Prise en compte »).
- Téléphone : cartes « Christophe FONTAINE · Congés payés · 21/12 → 23/12/2026 · 3 j · Validée le 15/12 ».
- Vide : « Tu n'as encore pris aucune décision. » Titre d'onglet : « Mes décisions — jules. ».

---

## 12. RH_ADMIN : délégation (A-13)

Accès : **Admin › Délégation (absences)** (barre du bas « Admin » ; barre latérale « Administration »). L'entrée n'existe que pour un RH_ADMIN **désigné** (1014, 1091, 1093, 1095 selon H-10).

### 12.1 Ordinateur — 1091, aucune délégation

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Délégation (absences)                                                            │
│ Tu traites les demandes d'absence des services RH, COMPTA, JUR et LOG.          │
│ Pendant ton absence, une autre personne RH_ADMIN peut les traiter à ta place.   │
│ Tu gardes toi aussi le droit de les traiter.                                    │
│                                                                                  │
│ Délégataire *                                                                    │
│ [ Choisis une personne                                     ▾ ]                   │
│   · Maxime VINCENT (1014)                                                        │
│   · Sebastien DURAND (1093)                                                      │
│   · Francois FRANCOIS (1095)                                                     │
│ Du *                         Au *                                                │
│ [ JJ/MM/AAAA ]               [ JJ/MM/AAAA ]                                      │
│ Les deux dates sont obligatoires. La délégation s'arrête toute seule le soir    │
│ de la date de fin. Elle porte sur les absences uniquement.                       │
│                                                         [ Créer la délégation ]  │
└──────────────────────────────────────────────────────────────────────────────────┘
```
- La liste ne contient que des RH_ADMIN **actifs**, **sauf** la personne elle-même et 1015 (H-11). Phrase d'aide sous la liste : « Seules les personnes RH_ADMIN actives peuvent recevoir une délégation. »
- Pas de grand Jules (page d'administration) ; JulesSidebarTip autorisé (« Pense à révoquer ta délégation si tu reviens plus tôt. »).

### 12.2 Délégation en cours ou à venir

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│ Délégation (absences)                                                            │
│ ┌──────────────────────────────────────────────────────────────────────────────┐ │
│ │ [◷ En cours]  Sebastien DURAND traite tes demandes d'absence                  │ │
│ │ du lun. 21/12/2026 au dim. 03/01/2027.                                        │ │
│ │ Créée le 15/12/2026.                                     [ Révoquer ]         │ │
│ └──────────────────────────────────────────────────────────────────────────────┘ │
│ Une seule délégation à la fois. Pour changer de personne ou de dates, révoque    │
│ celle-ci puis crée-en une nouvelle.                                              │
│ Historique : délégations terminées ou révoquées (lecture seule)                  │
└──────────────────────────────────────────────────────────────────────────────────┘
```
Badge « À venir » (neutre) si la date de début est future. Fenêtre « Révoquer » (C-13) : « Révoquer la délégation à Sebastien DURAND ? » · « À partir de maintenant, il ne pourra plus traiter tes demandes d'absence. Les décisions déjà prises restent valables. » [Garder la délégation] [Révoquer]. Toast : « Délégation révoquée. Tu es de nouveau seule à traiter ces demandes. »

Téléphone : mêmes blocs empilés, liste déroulante native, champs de date pleine largeur, bouton pleine largeur.

### 12.3 Côté délégataire (1093)

- Bannière info (poudré, fermable pour la page seulement) sur l'accueil : « Tu remplaces Isabelle LEFEVRE pour les absences jusqu'au 03/01/2027. » [Voir les demandes].
- Dans A-07 : mention « par délégation d'Isabelle LEFEVRE » sur chaque carte concernée ; ses **propres** demandes n'y figurent jamais.

### 12.4 Messages

Succès création : « C'est fait ! Sebastien DURAND peut traiter tes demandes d'absence du 21/12/2026 au 03/01/2027. » Erreurs : M-ABS-60 à 66.

---

## 13. RH_ADMIN : absences d'un collaborateur, annulation, journal (A-14)

Sur la fiche d'un collaborateur, un RH_ADMIN voit le bloc « Absences » **complet** : type, dates, durée, statut, commentaire, motifs, décideur (H-17). Pas de Jules (fiche).

```
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│ Absences — Christophe FONTAINE                                                            │
│ Soldes : CP 10,4 j · RTT 2,0 j                                                            │
│ ┌────────────────┬──────────────────────────┬────────┬──────────────────────┬────────────┐│
│ │ Type           │ Dates                    │ Durée  │ Statut               │            ││
│ ├────────────────┼──────────────────────────┼────────┼──────────────────────┼────────────┤│
│ │ Congés payés   │ 21/12 → 23/12/2026       │ 3 j    │ [✓ Validée] par      │ [Annuler   ││
│ │                │                          │        │ Adrien FRANCOIS      │ l'absence] ││
│ │                │                          │        │ le 15/12/2026        │ [Journal]  ││
│ └────────────────┴──────────────────────────┴────────┴──────────────────────┴────────────┘│
│ Les brouillons du collaborateur ne sont visibles que par lui.                             │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```
- « Annuler l'absence » n'existe que sur une absence **Validée** d'**un autre** (jamais sur ses propres absences, D-031).

### 13.1 Fenêtre « Annuler l'absence » (C-13)

```
┌──────────────────────────────────────────────────────────────┐
│ Annuler l'absence de Christophe FONTAINE ?                    │
│ Congés payés · 21/12 → 23/12/2026 · 3 jours ouvrés décomptés  │
│ Son solde CP repassera de 10,4 j à 13,4 j.                    │
│                                                               │
│ Motif de l'annulation *  (obligatoire, 5 à 255 caractères)    │
│ ┌───────────────────────────────────────────────────────────┐ │
│ │                                                           │ │
│ └───────────────────────────────────────────────────────────┘ │
│ 0 / 255 · Christophe lira ce motif. Son manager verra         │
│ seulement « Annulée ». N'écris aucune information médicale.   │
│                                                               │
│ Cette action est définitive.                                  │
│                        [ Ne pas annuler ]  [ Annuler l'absence ]│
└──────────────────────────────────────────────────────────────┘
```
Succès : toast « Absence annulée. Le solde CP de Christophe est de 13,4 j. » Erreurs : M-ABS-70 à 72. Voir QD-07 sur le contenu du motif.

### 13.2 Journal d'une demande (lecture seule, RH_ADMIN)

```
│ Journal de la demande                                             │
│ 15/12/2026 10:02 · En attente · Christophe FONTAINE (1004)        │
│ 15/12/2026 10:41 · Validée · Adrien FRANCOIS (1002)               │
│                    CP 13,4 → 10,4 · durée décomptée 3 j           │
```
Panneau latéral (ordinateur) ou page (téléphone), sans commentaire du collaborateur (non copié dans le journal). Mention « pour le compte d'Isabelle LEFEVRE (délégation du 21/12/2026 au 03/01/2027) » quand c'est le cas. Aucun bouton de modification.

---

## 14. Accès refusé et erreurs générales (A-15)

Page validée R-09 : `jules-tete-oups`, « Oups, cette page n'est pas pour toi. » · « Tu n'as pas les droits pour l'afficher. Si tu penses que c'est une erreur, contacte le service RH. » · [Retour à mon accueil] · mention « Accès refusé ». Elle sert pour :
- 1004 sur l'adresse de la fiche ou de l'historique de 1005 (scénario 5.5, étape 5) ;
- un COLLABORATEUR sur « Demandes à valider » ;
- 1002 sur la fiche de 1001 (hors ligne) ou de 1008 (inactif) ;
- toute demande que la personne ne voit pas (1094 sur la demande de 1004) : on ne dit **jamais** si la demande existe (H-20).

Une **action** refusée pour la même raison affiche le même texte dans un toast d'erreur.

---

## 15. « Ajouter à mon agenda » (A-16, emplacement)

D-048 : niveau 1, fichier `.ics`, **fonctionnalité distincte** à spécifier et valider **après** les absences. Cette maquette ne fait que **réserver l'emplacement** :

| Élément | Choix |
|---|---|
| Où | Carte et détail d'une **de ses propres** absences **Validée** (A-03, A-04) ; jamais sur En attente, Refusée, Annulée, Brouillon ; jamais sur l'absence d'un autre |
| Bouton | Discret (C-01) « Ajouter à mon agenda », icône calendrier ; libellé accessible « Ajouter l'absence du 21 au 23 décembre à mon agenda » |
| Contenu du fichier (D-044) | Titre « Absent(e) — jules. » pour **tous** les types ; dates ; description « Voir dans jules. » ; ni type, ni commentaire, ni solde, ni invité |
| Nom du fichier | `jules-absence-2026-12-21.ics` (date de début ; jamais le nom ni le type) |
| Toast | « C'est téléchargé ! Ouvre le fichier pour l'ajouter à ton agenda. Si l'absence change, pense à la mettre à jour : ce fichier ne se met pas à jour tout seul. » |
| Avant la spécification | Bouton **absent** de l'application (recommandation QD-10) |

---

## 16. Scénario de démonstration 5.5, écran par écran

Point de suivi du **mardi 15/12/2026**, sur l'URL publique. Données préparées la veille via l'application (RG-GTA-87) : RTT de **1010** le ven. 18/12 validée par 1002 ; CP de **1009** du 04/01 au 05/01/2027 « En attente ». Mots de passe : README seulement (D-047).

| # | Qui / appareil conseillé | Écran | Ce qu'on fait | Ce qu'on voit (valeurs) |
|---|---|---|---|---|
| 0 | 1091 · ordinateur | Import (E-03 → E-06) | Importer le fichier remis | Rapport : 100 lues, 98 importées, 2 rejetées, 61 avertissements |
| 1 | 1004 · **téléphone** (ou fenêtre 390 px projetée) | Connexion → A-01 | Se connecter | « Salut Christophe ! Ton solde : 13,4 j de CP et 2,0 j de RTT. » |
| 2a | 1004 | A-01 → A-02 | Toucher « Poser un congé » | Cartes « Congés payés 13,4 j » · « RTT 2,0 j » ; puce « Congés payés » cochée |
| 2b | 1004 | A-02 (§4.3) | Toucher lun. 21, puis mer. 23 | « Du lun. 21/12 au mer. 23/12/2026 » ; bulle : « J'ai fait le calcul : 3 jours ouvrés. Solde CP actuel 13,4 j · Après validation 10,4 j » ; **aucune alerte** |
| 2c | 1004 | A-02 → succès | Toucher « Envoyer à Adrien » | JulesState bravo « C'est envoyé à Adrien ! » · « … est En attente. Ton solde reste à 13,4 j tant qu'Adrien n'a pas validé. » |
| 2d | 1004 | A-03 (§5.2) | « Voir mes demandes » | Carte « [◷ En attente] chez Adrien FRANCOIS » ; solde affiché **13,4 j** (inchangé) |
| 3a | 1002 · ordinateur | Connexion → A-05 (§6.1) | Se connecter | Hero « 2 demandes d'absence à valider » ; story « Demandes (2) · Nouveau » ; « Qui est absent cette semaine ? » : « Jean ROUSSEL · Absent(e) » vendredi 18 ; **pas** le mot « RTT » |
| 3b | 1002 | A-05 bloc « Demandes en attente » ou A-07 | Lire | Carte Christophe FONTAINE : « 3 jours ouvrés · Solde CP 13,4 j → 10,4 j » ; carte Julie FONTAINE avec **alerte de solde insuffisant** (montrée au jury en passant) |
| 4a | 1002 | A-07 | Cliquer « Valider » sur la carte de Christophe | Toast « C'est validé ! Le solde CP de Christophe passe à 10,4 j. » ; « À valider (1) » |
| 4b | 1002 | A-09 | Agenda, semaine suivante (21/12) | « Christophe FONTAINE · Absent(e) » lun. → mer. |
| 4c | 1004 | A-03 | Recharger « Mes absences » | « [✓ Validée] par Adrien FRANCOIS le 15/12/2026 » ; **CP 10,4 j** ; rappel « Bonne nouvelle : Adrien a validé ta demande du 21/12 au 23/12. » |
| 5 | 1004 | Barre d'adresse | Taper l'adresse de la fiche de 1005 | A-15 « Oups, cette page n'est pas pour toi. » (refus du serveur, pas un bouton masqué) |
| bonus | 1002 | A-08 | Refuser la demande de Julie avec « Solde insuffisant » | Toast « Demande refusée. Julie verra le motif… » (montre le motif obligatoire) |
| bonus | 1091 | A-14 › Journal | Ouvrir le journal de la demande de 1004 | 2 lignes : « En attente — 1004 » ; « Validée — 1002 — CP 13,4 → 10,4 » |

Soutenance (13/01/2027) : même enchaînement avec un CP du **lun. 01/02 au mer. 03/02/2027** : bulle « 3 jours ouvrés · Solde CP actuel 10,4 j · Après validation 7,4 j » (H-15).

---

## 17. Libellés et messages (catalogue M-ABS)

Tutoiement (charte §6, D-042). Chaque message dit **ce qui s'est passé** et **quoi faire**. Les dates s'écrivent JJ/MM/AAAA, les durées « 3 jours ouvrés », « 0,5 jour ouvré », les soldes « 13,4 j ».

### 17.1 Libellés des écrans

| Élément | Libellé |
|---|---|
| Menu (ordinateur) | « Absences et congés » ; onglets « Mes absences » · « À valider (n) » (« À traiter (n) » pour le RH) · « Mes décisions » ; « Agenda » ; Admin › « Délégation (absences) » |
| Barre du bas | COLLABORATEUR : Accueil · Agenda · Congés · Moi ; MANAGER : Accueil · Agenda · Équipe · Moi ; RH_ADMIN : Accueil · Agenda · Équipe · Admin |
| Types | « Congés payés » (abrégé « CP » dans les soldes), « RTT », « Maladie », « Absence non rémunérée », « Autre » |
| Vues partagées | « Absent(e) » (jamais « Absente », « en congé », « malade ») |
| Soldes | « Congés payés 13,4 j » · « RTT 2,0 j » · « Non applicable (freelance) » · « Non applicable (stagiaire) » |
| Demi-journées | « Je commence » : « Le matin (journée entière) » / « L'après-midi » · « Je termine » : « Le soir (journée entière) » / « À midi » · un jour : « Journée entière » / « Matin seulement » / « Après-midi seulement » |
| Calendrier | « férié », « non compté », « début », « fin », « inclus », « aujourd'hui », « passé, non sélectionnable » |
| Boutons collaborateur | « Poser un congé » · « Envoyer à <Prénom> » · « Envoyer quand même à <Prénom> » · « Déclarer mon arrêt » · « Déclarer mon indisponibilité » · « Enregistrer en brouillon » · « Reprendre » · « Supprimer le brouillon » · « Annuler ma demande » · « Voir le détail » · « Ajouter à mon agenda » |
| Boutons valideur | « Valider » · « Refuser » · « Prendre en compte » · « Voir les demandes (n) » · « Voir qui est absent ces jours-là » · « Refuser avec le motif « Solde insuffisant » » |
| Motifs de refus | « Nécessités de service » · « Solde insuffisant » · « Période déjà très demandée dans l'équipe » · « Autre motif » |
| Délégation | « Délégataire » · « Du » · « Au » · « Créer la délégation » · « Révoquer » · « En cours » · « À venir » · « par délégation de <Prénom NOM> » |
| Aides | Commentaire : « Facultatif. N'écris aucune information médicale. » · Maladie : « Pense à envoyer ton arrêt de travail au service RH sous 48 heures. N'écris aucune information médicale dans l'application. » |

### 17.2 Saisie et envoi (ordre des contrôles RG-GTA-65)

| Code | Quand | Message |
|---|---|---|
| M-ABS-01 | Type non choisi | « Choisis un type d'absence pour continuer. » |
| M-ABS-02 | Date manquante | « Choisis ton premier jour et ton dernier jour dans le calendrier. » |
| M-ABS-03 | Fin avant début (RG-GTA-55) | « La date de fin doit être après la date de début. Touche d'abord ton premier jour, puis ton dernier jour. » |
| M-ABS-04 | Hors 2026-2027 (RG-GTA-58) | « Les dates doivent être comprises entre le 01/01/2026 et le 31/12/2027. Pour une absence qui continue en 2028, arrête ta demande au 31/12/2027. » |
| M-ABS-05 | Type non autorisé pour le contrat (RG-GTA-60) | « Ce type d'absence n'est pas prévu pour ton contrat. En tant que freelance, tu peux poser uniquement des absences de type « Autre ». » (« stagiaire » selon le cas) |
| M-ABS-05b | Type inconnu (appel direct) | « Type d'absence inconnu. Choisis un type dans la liste. » |
| M-ABS-06 | Hors période du contrat (RG-GTA-66) | « Ta demande dépasse la période de ton contrat (fin le 31/12/2026). Arrête ta demande au plus tard à cette date. » (ou « (début le 01/02/2022) ») |
| M-ABS-07 | Date dans le passé (RG-GTA-67) | « Tu ne peux pas poser ce type d'absence dans le passé. Choisis une date à partir d'aujourd'hui, ou contacte ton service RH. » |
| M-ABS-08 | Aucun jour ouvré (RG-GTA-56) | « Ta demande ne contient aucun jour ouvré (week-end ou jour férié). Choisis d'autres dates. Tu peux aussi l'enregistrer en brouillon. » |
| M-ABS-09 | Chevauchement (RG-GTA-68) | « Tu as déjà une absence du 21/12/2026 au 23/12/2026 (En attente) sur cette période. Change tes dates, ou annule d'abord l'autre demande. » [Voir cette demande] |
| M-ABS-10 | Commentaire trop long (RG-GTA-70) | « Ton commentaire dépasse 255 caractères. Raccourcis-le (il en compte 256). » |
| M-ABS-11 | Alerte solde (non bloquante, RG-GTA-69) | « Attention : ton solde CP prévisionnel (1,7 j) est insuffisant pour cette demande (2 j). Elle risque d'être refusée. Tu peux réduire la période, choisir un autre type, ou l'envoyer quand même. » |
| M-ABS-12 | Maladie, à l'envoi (RG-GTA-62) | « Pense à envoyer ton arrêt de travail au service RH sous 48 heures. N'écris aucune information médicale dans l'application. » |
| M-ABS-13 | Commentaire effacé au passage en Maladie | « Le commentaire n'est pas disponible pour un arrêt maladie : je l'ai effacé. » |
| M-ABS-14 | Demande déjà envoyée qu'on tente de modifier | « Ta demande est déjà envoyée : elle ne se modifie plus. Pour changer les dates, annule-la puis pose une nouvelle demande. » |
| M-ABS-15 | Aucun valideur trouvé (repli impossible) | « Je ne trouve personne pour traiter ta demande pour le moment. Elle n'a pas été envoyée. Enregistre-la en brouillon et préviens ton service RH. » |

### 17.3 Succès (toasts et états)

| Code | Message |
|---|---|
| M-ABS-20 | « C'est envoyé à Adrien ! » · « Ta demande du 21/12 au 23/12/2026 (3 jours ouvrés) est En attente. Ton solde reste à 13,4 j tant qu'Adrien n'a pas validé. » |
| M-ABS-21 | « Brouillon enregistré. Tu es le seul à le voir ; reprends-le quand tu veux dans « Mes absences ». » |
| M-ABS-22 | « C'est noté ! Ton indisponibilité du 14/12 au 15/12/2026 est enregistrée. Ton manager verra « Absent(e) ». » |
| M-ABS-23 | « Ton arrêt est déclaré. Il est En attente de prise en compte par le service RH. » + M-ABS-12 |
| M-ABS-24 | Annulation par le collaborateur : « C'est annulé. Ton solde CP est de 13,4 j. » (en attente : « C'est annulé. Adrien ne verra plus cette demande. ») |
| M-ABS-25 | Brouillon supprimé : « Brouillon supprimé. » |
| M-ABS-26 | Validation : « C'est validé ! Le solde CP de Christophe passe à 10,4 j. Il le verra dans ses rappels. » (ANR / Autre : « C'est validé ! Christophe le verra dans ses rappels. ») |
| M-ABS-27 | Refus : « Demande refusée. Julie verra le motif « Solde insuffisant ». Son solde ne change pas. » |
| M-ABS-28 | Prise en compte : « C'est pris en compte. Christophe le verra dans ses demandes ; son manager verra « Absent(e) » du 07/12 au 08/12. » |
| M-ABS-29 | Liste vide après décision : « Tout est traité ! Plus aucune demande ne t'attend. » |

### 17.4 Décisions refusées par le serveur

| Code | Quand | Message |
|---|---|---|
| M-ABS-30 | Demande déjà traitée (concurrence, RG-GTA-75) | « Cette demande a déjà été traitée par Isabelle LEFEVRE le 22/12/2026 à 10:12. Rien n'a été modifié de ton côté. » [Actualiser la liste] |
| M-ABS-31 | Solde insuffisant à la validation (RG-GTA-75) | « Solde insuffisant (1,7 j pour 2 j) : la demande n'est pas validée. Tu peux la refuser avec le motif « Solde insuffisant ». » [Refuser avec le motif « Solde insuffisant »] |
| M-ABS-32 | Chevauchement apparu entre-temps (RG-GTA-68) | « Christophe a déjà une absence validée sur une partie de ces dates. Cette demande ne peut pas être validée ; tu peux la refuser avec le motif de ton choix. » |
| M-ABS-33 | Plus valideur (RG-GTA-81) | « Tu n'es plus le valideur de cette demande : elle a été transmise à la personne qui la traite désormais. Rien n'a été modifié. » [Actualiser la liste] |
| M-ABS-34 | Sa propre demande (RG-GTA-74) | « Tu ne peux pas traiter ta propre demande. Elle est entre les mains de ton valideur. » |
| M-ABS-35 | Statut définitif (RG-GTA-71) | « Cette action n'est pas possible pour une demande refusée (ou annulée). Le collaborateur peut poser une nouvelle demande. » |
| M-ABS-36 | Pas autorisé à voir la demande (QR-23) | « Oups, cette page n'est pas pour toi. Tu n'as pas les droits pour l'afficher. Si tu penses que c'est une erreur, contacte le service RH. » |
| M-ABS-37 | Refus d'une Maladie (RH, appel direct) | « Un arrêt maladie ne peut pas être refusé. Tu peux seulement le prendre en compte. » (jamais envoyé à un manager : il reçoit M-ABS-36) |
| M-ABS-38 | Délégation terminée ou révoquée | « Ta délégation pour Isabelle LEFEVRE est terminée (ou révoquée) : tu ne peux plus traiter cette demande. Rien n'a été modifié. » |

### 17.5 Refus (fenêtre A-08)

| Code | Message |
|---|---|
| M-ABS-40 | « Choisis un motif de refus. » |
| M-ABS-41 | « Précise le motif dans le commentaire : Julie le lira. » |
| M-ABS-42 | « Ton commentaire dépasse 255 caractères. Raccourcis-le. » |

### 17.6 Annulation

| Code | Quand | Message |
|---|---|---|
| M-ABS-50 | Collaborateur, absence commencée (RG-GTA-77) | « Ton absence a déjà commencé. Contacte ton service RH pour l'annuler. » |
| M-ABS-51 | Manager qui tente d'annuler (appel direct) | M-ABS-36 (neutre) |

### 17.7 Délégation

| Code | Quand | Message |
|---|---|---|
| M-ABS-60 | Délégataire manquant | « Choisis la personne qui te remplace. » |
| M-ABS-61 | Date manquante | « Indique la date de début et la date de fin : une délégation a toujours une fin. » |
| M-ABS-62 | Fin avant début | « La date de fin doit être après la date de début. » |
| M-ABS-63 | Fin après le 31/12/2027 | « La délégation doit se terminer au plus tard le 31/12/2027. » |
| M-ABS-64 | Délégataire non RH_ADMIN actif, freelance ou soi-même (appel direct) | « Tu ne peux déléguer qu'à une autre personne RH_ADMIN active. Choisis quelqu'un dans la liste. » |
| M-ABS-65 | Délégation déjà active ou à venir | « Tu as déjà une délégation à Sebastien DURAND jusqu'au 03/01/2027. Révoque-la d'abord pour en créer une autre. » |
| M-ABS-66 | Non désigné (appel direct) | M-ABS-36 (neutre) |

### 17.8 Annulation par le RH

| Code | Message |
|---|---|
| M-ABS-70 | « Indique le motif de l'annulation (5 caractères au moins) : Christophe le lira. » |
| M-ABS-71 | « Le motif dépasse 255 caractères. Raccourcis-le. » |
| M-ABS-72 | Sa propre absence : « Tu ne peux pas annuler ta propre absence depuis cet écran. Si elle n'a pas commencé, annule-la depuis « Mes absences ». » |

### 17.9 Erreurs générales

| Code | Message |
|---|---|
| M-ABS-90 | « Oups, ça n'a pas marché : ta demande n'a pas été envoyée. Vérifie ta connexion, puis réessaie. Ce que tu as saisi est conservé. » |
| M-ABS-91 | « La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. Aucune décision n'a été perdue. » |
| M-ABS-92 | Session expirée (D-038) : « Tu as été déconnecté après 30 minutes sans action. Reconnecte-toi : ta demande n'a pas été envoyée. » |

---

## 18. Adresses, titres d'onglet, navigation

| Écran | Adresse proposée (indicative) | Titre d'onglet |
|---|---|---|
| Poser un congé | `/absences/nouvelle` | « Poser un congé — jules. » |
| Mes absences | `/absences` | « Mes absences — jules. » |
| Détail d'une demande | `/absences/demande/<identifiant non prévisible>` | « Demande d'absence — jules. » |
| À valider / À traiter | `/absences/a-valider` | « Demandes à valider — jules. » |
| Mes décisions | `/absences/mes-decisions` | « Mes décisions — jules. » |
| Agenda de l'équipe | `/agenda` | « Agenda — jules. » |
| Délégation | `/admin/delegation` | « Délégation — jules. » |
| Fiche (bloc absences) | `/collaborateurs/<identifiant>` (existant) | « Fiche collaborateur — jules. » |

Jamais de type, de nom, de solde ni de filtre dans l'adresse ou le titre (RJ-10). Le titre ne change pas quand on choisit « Maladie » dans le formulaire.

---

## 19. Questions de design pour l'équipe

| N° | Question | Options | Recommandation ux-ui |
|---|---|---|---|
| **QD-01** | **Réponse rapide et validation** : la consigne demande une réponse rapide « permise seulement si le décompte est visible » ; le plan validé (N-03, D-042) et la matrice (TB-05, CT-JUL-06) interdisent toute réponse rapide qui décide | A. Les pilules du fil **ouvrent** (« Voir les demandes ») ; « Valider » n'existe que sur la carte de demande dépliée sous la bulle, qui montre le décompte (2 gestes) ; B. Un bouton « Valider » dans la bulle elle-même, à côté du décompte (1 geste) | **A** : conforme à D-042 sans le rouvrir, et le décompte est toujours à côté du bouton. B demanderait une nouvelle décision qui annule N-03 |
| **QD-02** | **Type pré-choisi** à l'ouverture de « Poser un congé » | A. « Congés payés » pré-choisi (salariés) ; « Autre » pour freelance et stagiaire ; B. Aucun type pré-choisi (un toucher de plus) | **A** : c'est le cas le plus fréquent et la bulle répète le type et le solde touché avant l'envoi |
| **QD-03** | **Confirmation avant « Valider »** | A. Pas de fenêtre : le décompte est sur la carte, bouton désactivé au 1er clic ; B. Fenêtre « Valider la demande de … ? » | **A** (2 gestes, PX-03) ; « Refuser » et toute **annulation** gardent leur fenêtre |
| **QD-04** | Affichage d'une Maladie prise en compte et d'une indisponibilité de freelance | A. Badge « Validée » du CDC + mention « Prise en compte par le service RH » / « Indisponibilité déclarée » ; B. Badge « Prise en compte » | **A** : statuts exacts du CDC |
| **QD-05** | Le valideur voit-il les demandes **en attente** dans l'agenda (créneau pointillé de la capture 02) ? | A. Non (RG-GTA-85 : validées seulement) ; lien « Voir qui est absent ces jours-là » depuis la carte ; B. Oui, en pointillé « En attente », pour le valideur seulement | **A** : aucune donnée nouvelle, pas d'écart à RG-GTA-85. B est une nouvelle règle (rh-metier, rgpd-securite) |
| **QD-06** | Bouton « Enregistrer en brouillon » sur téléphone | A. Bouton discret au-dessus du bouton principal ; B. Proposé seulement en fermant le formulaire (« Enregistrer en brouillon ? ») | **A** : visible, ne gêne pas l'envoi en 2 gestes |
| **QD-07** | Motif d'annulation par le RH : rh-metier donne l'exemple « Arrêt maladie pendant les congés », rgpd demande « N'écris aucune information médicale » | A. Rappel affiché, exemple neutre (« Demande du collaborateur », « Erreur de dates ») ; B. Liste courte de motifs neutres + texte | **A** pour le projet ; à confirmer par rh-metier et rgpd-securite (le motif est lu par le collaborateur et les RH seulement) |
| **QD-08** | Titre de l'écran : « Poser un congé » (plan validé) alors qu'on y déclare aussi un arrêt | A. Garder « Poser un congé » partout ; bouton « Déclarer mon arrêt » pour Maladie ; B. « Poser une absence » | **A** : libellé validé (D-042) et familier |
| **QD-09** | Combien de temps le rappel « demande validée / refusée / annulée » reste-t-il dans le fil du collaborateur, sans état mémorisé (RJ-01) ? | A. 7 jours après la décision (calculé à partir de la date de décision) ; B. Jusqu'au début de l'absence ; C. Pas de rappel, seulement le statut dans « Mes absences » | **A** : simple, calculable, aucune donnée nouvelle |
| **QD-10** | « Ajouter à mon agenda » avant la spécification D-048 | A. Bouton absent de l'application, emplacement réservé dans la maquette ; B. Bouton visible désactivé « Bientôt » | **A** : pas de fonction factice en démo |
| **QD-11** | Jules et la Maladie | A. Aucun Jules sur le formulaire en mode Maladie, sur la carte RH ni sur le toast de prise en compte ; B. Jules gardé dans la bulle de calcul | **A** : charte §5.2 et plan §3.2 (données sensibles) |
| **QD-12** | Accord du libellé partagé | A. « Absent(e) » partout ; B. « Absent » / « Absente » selon la personne | **A** : le fichier ne contient pas le genre ; c'est le libellé de D-042 |
| **QD-13** | Grande équipe (RH_ADMIN, 1094) : stories nominatives d'absence | A. Au-delà de 5 personnes, une story « n absent(e)s aujourd'hui » ; B. Une story par personne | **A** : rangée lisible ; aucune donnée nouvelle |

Questions **métier** relevées en dessinant (à renvoyer à rh-metier par l'orchestrateur) :
- **QM-01** : M-ABS-15 — que faire si aucun valideur n'est trouvable (ni manager, ni désigné, ni repli) ? Recommandation : envoi refusé, brouillon conservé.
- **QM-02** : le collaborateur doit-il voir le **nom** de la personne RH désignée pour sa Maladie (« Isabelle LEFEVRE ») ou seulement « le service RH » ? Recommandation : le nom, comme pour les autres types (transparence), à confirmer par rgpd-securite.

---

## 20. Points d'attention pour le développeur

1. **Aucun type d'absence** dans une réponse du serveur destinée à un manager (accueil, agenda, stories, rappels, fiche, compteurs), ni code caché, ni couleur ou icône par type : le serveur renvoie déjà « Absent(e) » (PA-05, CT-ABS-15, 16). Masquer à l'écran ne suffit pas.
2. **Aucun champ caché** dans le formulaire pour le demandeur, la durée, le valideur ou le statut : le navigateur n'envoie que type, dates, demi-journées, commentaire (PA-04).
3. **Bulle de calcul** : l'aperçu doit venir du **même calcul** que celui du serveur (appel au service de calcul, ou fonction partagée et testée) pour qu'on ne lise jamais « 3 jours » à l'écran et « 2 » dans la demande enregistrée. Le nom « Envoyer à <Prénom> » vient du serveur (valideur recalculé).
4. **« Valider » uniquement sur une carte qui montre le décompte** ; pas de case à cocher ni de validation groupée ; bouton désactivé au premier clic ; une seule déduction même en cas de double clic (PA-07). Les cartes dépliées dans le fil refont **tous** les contrôles ; aucune adresse avec jeton (RJ-08).
5. **Type Maladie** : pas de champ commentaire, pas de dépôt de fichier, pas de Jules ; pas de bouton « Refuser » ; refus du serveur neutre pour un manager (M-ABS-36), jamais M-ABS-37.
6. **Statuts** : badges mot + icône, libellés exacts du CDC ; « Prise en compte » et « Indisponibilité déclarée » sont des **mentions**, pas des statuts (QD-04).
7. **Un seul grand Jules par écran** ; dans « Poser un congé », le JulesState de succès **remplace** la bulle de calcul. Pas de Jules sur une page qui contient une Maladie, ni sur la fiche collaborateur.
8. **Adresses et onglets** : identifiants de demande non prévisibles ; titres d'onglet de la section 18 ; aucun solde dans le titre ni dans une notification.
9. **Téléphone** : bouton d'envoi collé en bas au-dessus de la zone sûre ; calendrier 7 × 48 px ; agenda en liste par jour ; fenêtres C-13 en plein écran ; aucun défilement horizontal de la page ; cibles ≥ 44 px.
10. **Accessibilité** : fériés barrés **et** « férié » dans le libellé accessible ; bulle de calcul en `aria-live="polite"` ; erreurs en `role="alert"` reliées au champ ; toasts d'erreur qui ne disparaissent pas ; navigation au clavier dans le calendrier (flèches, Entrée, Page suivante).
11. **Valeurs de démonstration** : ne pas les écrire en dur ; elles doivent sortir du calcul sur le fichier importé (13,4 → 10,4).
12. « Plus tard » et les rappels : **aucun état mémorisé en base** (RJ-01) ; un rappel disparaît quand sa situation n'existe plus.
13. Tant que le lot `messages-tutoiement.md` et cette maquette ne sont pas validés, ne coder aucun de ces écrans (circuit, étape 4).

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création (étape 3 du circuit pour les absences) : 16 écrans ou éléments (A-01 à A-16) en ordinateur et téléphone 390 px, parcours des 3 rôles, états, catalogue M-ABS, scénario 5.5 écran par écran, hypothèses H-01 à H-22, questions QD-01 à QD-13 et QM-01, QM-02. Statut « Proposée ». | agent ux-ui |

## 21. Retours de recette GTA du 01/12/2026 : maquettes proposées (RG-GTA-160 à 167)

> **Statut : proposé, non validé.** Aucun écran ajouté : tout se greffe sur « Mes absences » (A-01), « Faire une demande d'absence » (A-02, ex-« Poser un congé », D-149), l'accueil RH et la fiche collaborateur. Composants existants uniquement (`Onglets` C-04, `Champ`, `Bouton`, `Carte`, `Banniere` C-12, fenêtre), palette Indigo (D-102), tutoiement (D-094). Règles : `docs/regles/gta.md` section I ; droits : `docs/rgpd/absences.md` §12.

### 21.1 « Mes absences » : vue du calendrier ; solde à une date **reporté** (RG-GTA-160 ; RG-GTA-161 mise de côté le 01/12/2026)

13 pouces (grille 2 colonnes : calendrier à gauche, soldes à droite) :

```
Mes absences                                   [ Faire une demande d'absence ]
┌─ Calendrier ───────────────────────────────┐ ┌─ Mes soldes ───────────────────┐
│ ( Semaine | [Mois] | Année )   ◀ décembre 2026 ▶ │ │ Solde au  [ 31/12/2026 📅 ]   │
│ L  M  M  J  V  S  D                        │ │ ☐ Inclure mes demandes en attente│
│ 30  1  2  3  4  5  6   (week-ends grisés)  │ │  Congés payés   10,4 j          │
│  7  8  9 10 11 12 13                       │ │  RTT             2,0 j          │
│ 14 15 16 17 18 19 20   ▓▓ En attente       │ │ ⓘ Droits acquis après aujourd'hui │
│ …                                          │ │   non inclus.                   │
│ Légende : ▓ Validée  ▒ En attente  ░ Brouillon  grisé = week-end ou férié │ └────────────────────────────────┘
└────────────────────────────────────────────┘
```

Tablette (768 à 1023 px) : une colonne ; les soldes passent **au-dessus** du calendrier ; le sélecteur de vue reste sur une ligne.

| Élément | Comportement |
|---|---|
| Sélecteur « Semaine / Mois / Année » | Onglets segmentés (`Onglets`), **Mois** actif par défaut ; choix mémorisé pour la session seulement (aucune donnée serveur) ; `aria-label` « Affichage du calendrier » |
| Vue Semaine | Lundi au dimanche, 7 grandes cases ; flèches = semaine précédente ou suivante ; sélection d'une plage possible |
| Vue Année | 12 mini-mois, **lecture seule** (QGR-01) ; toucher un jour ouvre la vue Mois sur ce mois ; indication « Choisis un mois pour sélectionner des jours. » |
| Champ « Solde au » | Date, présélectionnée au 31/12 de l'année ; minimum = aujourd'hui |
| Case « Inclure mes demandes en attente » | Décochée par défaut ; le chiffre change **sans recharger la page** (aperçu calculé par le serveur) |
| Mention | Toujours visible sous les soldes : « Droits acquis après aujourd'hui non inclus. » (jamais en infobulle seule) |

Messages : date avant aujourd'hui : « Choisis une date à partir d'aujourd'hui pour voir ton solde à venir. » ; freelance ou stagiaire : bloc absent, remplacé par « Tes congés se gèrent hors solde. » (existant).

### 21.2 « Faire une demande d'absence » : menu Type groupé (RG-GTA-162, 163)

```
Type d'absence
┌──────────────────────────────────────────┐
│ Congés payés                           ▾ │   ← présélectionné
├──────────────────────────────────────────┤
│ Les plus utilisés                        │
│   Congés payés · RTT · Maladie           │
│ Autres motifs                            │
│   Absence non rémunérée                  │
│   Congé pour événement familial          │
│   Congé naissance ou adoption …          │
└──────────────────────────────────────────┘
```

- Menu natif `select` avec `optgroup` : accessible au clavier et sur tablette, **aucune fenêtre de plus**.
- **Journée école** et **Congé révision** n'apparaissent que pour un contrat Alternance. Les types sensibles (RG-GTA-164) sont dans la liste ; la confidentialité n'apparaît qu'après le choix (voir ci-dessous).
- Le manager voit le type de l'absence (D-151) : aucune mention de confidentialité du type. Pour une Maladie : « Ton arrêt est vérifié par le service RH. Ton manager voit le motif de ton absence, jamais ton arrêt. »
- Libellé du bouton d'envoi inchangé : « Envoyer la demande ».
- Ordre des types dans le menu et libellés complets : catalogue M-ABS §17 à compléter après validation de QGR-03.

### 21.3 Arrêt maladie : trois champs (RG-GTA-165)

Affichés **uniquement** si le type « Maladie » est choisi ; un seul bloc, sans nouvelle page.

```
Ton arrêt de travail
 Prolongation   ( ) Oui   ( ) Non                 ← obligatoire
 Date d'effet   [ jj/mm/aaaa 📅 ]                  ← obligatoire
 Sortie autorisée  ( ) Oui   ( ) Non              ← obligatoire
 Ton arrêt (PDF, JPEG ou PNG, 5 Mo max)  [ Choisir un fichier ]  ← à déposer sous 48 h
 ⓘ Seul le service RH lit ton arrêt. N'écris aucune information médicale dans le commentaire.
```

Erreurs (ce qui se passe, pourquoi, que faire) :
- Champ vide : « Indique si l'arrêt est une prolongation. Le service RH en a besoin pour traiter ton dossier. »
- Date d'effet après le début : « La date d'effet ne peut pas être après le premier jour de l'arrêt. Corrige la date ou ajuste la période. »
- Aucun commentaire libre n'est proposé pour une Maladie (existant).

### 21.4 Accueil RH : ligne « Arrêt à vérifier » (RG-GTA-166)

Dans « À faire maintenant » de la **vue RH** uniquement :

```
⚑ 1 arrêt à vérifier : justificatif non reçu après 48 h      [ Voir la demande ]
```

- Texte sans nom ni type pour plusieurs arrêts : « 3 arrêts à vérifier : justificatif non reçu après 48 h. » ; le nom n'apparaît qu'après avoir ouvert la demande.
- Sur la demande (RH désigné) : lien « Ouvrir l'arrêt » (lien signé de courte durée) et bouton « Marquer comme vérifié » ; confirmation : « C'est noté : l'arrêt est vérifié. » Erreurs du dépôt : « Ce fichier est trop lourd (5 Mo maximum). Choisis un fichier plus léger. » ; « Ce format n'est pas accepté. Choisis un PDF, un JPEG ou un PNG. »
- **Aucune ligne, aucune pastille, aucune notification** dans l'accueil du manager (RG-GTA-166, §12.5 du RGPD).

### 21.5 Fiche collaborateur (RH) : régulariser une absence passée (RG-GTA-167, QGR-10 option A)

- Dans la fiche d'un collaborateur, vue RH uniquement : bouton secondaire « Régulariser une absence passée » dans le bloc « Absences ».
- Ouvre la **fenêtre existante** (pas de page) avec : Type · Période · Demi-journées · **Motif de la régularisation (obligatoire)** · « Enregistrer la régularisation ».
- Messages : début trop ancien : « Tu ne peux pas régulariser une absence de plus de {N} ans. Pour une période plus ancienne, contacte l'équipe. » ; chevauchement : « Cette période recoupe une absence déjà enregistrée. Choisis d'autres dates. » ; confirmation : « C'est enregistré : l'absence est validée et le solde est mis à jour. »
- {N} vient du serveur (valeur à confirmer, QGR-09).

### 21.6 États, accessibilité, responsive

| Sujet | Décision |
|---|---|
| Vide | Aucune absence : « Tu n'as aucune absence sur cette période. » (existant) ; vue Année vide : même message |
| Chargement | Le chiffre du solde affiche « … » le temps du calcul ; la case reste utilisable |
| Clavier | Onglets de vue : flèches gauche et droite ; vue Année : Tab entre les mois ; focus visible |
| Couleur | Statuts toujours doublés d'une forme et d'un libellé (légende), week-ends et fériés grisés + libellé « férié » |
| Cibles | 44 px minimum sur tablette |

### 21.7 Questions de design pour l'équipe

1. Le choix de la vue (Semaine / Mois / Année) doit-il être mémorisé entre deux visites ? **Reco** : non (session seulement).
2. Vue Année en lecture seule : validé ? **Reco** : oui (QGR-01).
3. Le bouton « Régulariser une absence passée » sur la fiche est un changement de parcours : validation humaine requise.

### 21.8 Points d'attention pour le développement et les tests E2E

- Sélecteurs stables : rôle `tablist` « Affichage du calendrier » avec onglets « Semaine », « Mois », « Année » ; champ « Solde au » ; case « Inclure mes demandes en attente » ; `optgroup` « Les plus utilisés » et « Autres motifs » ; groupe « Ton arrêt de travail » avec « Prolongation », « Date d'effet », « Sortie autorisée » ; texte « arrêt à vérifier » (vue RH seulement) ; bouton « Régulariser une absence passée ».
- Textes dans `src/lib/absences/ecrans.ts` (jamais dans un composant).
- Le serveur calcule le solde à une date et les types autorisés ; le navigateur n'envoie que la date et la case.
