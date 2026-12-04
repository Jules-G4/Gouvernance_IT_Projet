# Maquettes — Clarifier le module Recrutement (moins de boutons, une action évidente par écran)

> **Auteur** : session principale (skills product-owner puis ux-ui) — **Création** : 04/12/2026 — **Statut** : **Validée le 04/12/2026 (D-253), mise en œuvre partielle** : voir D-253 pour ce qui reste. Rien n'est validé avant l'accord de l'équipe (déclencheur n°4 : changement de parcours déjà validé).
> **Origine** : retour d'Elsa PAYAN (04/12/2026) : « trop de boutons, les fonctionnalités ne sont pas claires ».
> **Méthode** : audit du code des écrans (nombre d'éléments cliquables par écran, libellés réels). **Aucun test en navigateur** : la recette en ligne demande `E2E_MOT_DE_PASSE` (non disponible dans cette session). À rejouer avec les captures dès que possible.
> **Identifiants** : écrans **CLA-01 à CLA-06**.

## 1. Constat chiffré (RH, vue RH)

| Écran | Éléments cliquables visibles d'emblée | Ce qui trouble |
|---|---|---|
| Liste des offres | **4 boutons d'en-tête** (Nouvelle offre, Modèles de grille, Voir le site carrière, Mes candidatures) + **5 à 6 actions par ligne** (Modifier, Annuler, Dupliquer, Reprendre…) + filtres | Aucun bouton n'est « le » bouton ; « Mes candidatures » (candidatures internes de la personne) n'a rien à faire dans la gestion des offres |
| Tableau d'une offre (Kanban) | **4 boutons d'en-tête** (Voir la demande, Modifier l'offre, Exporter, Ajouter un candidat) + barre de sélection (Comparer, Refuser la sélection, Tout désélectionner) + **2 à 3 actions par carte** | Les actions de l'offre (modifier, exporter, demande) sont au même niveau que l'action du jour (ajouter un candidat) |
| Fiche candidat | 3 onglets (Candidature, Notes, Historique) + Planifier un entretien, Remplir une grille, Refuser, Enregistrer le lien, Ajouter la note… | « Planifier » et « Remplir une grille » sont deux boutons pour un même sujet (l'entretien) ; « Refuser » est aussi visible que les actions positives |
| Navigation du module | Menu latéral (Recrutement, Onboarding) + **5 onglets** (Offres, Calendrier, Demandes, Statistiques, Vivier) + barre de recherche | L'ordre ne suit pas le travail : quotidien (offres, demandes) et pilotage (statistiques) sont mélangés |

## 2. Principes proposés

1. **Une action principale par écran** (bouton plein), **au plus une secondaire** visible ; le reste va dans un menu « ⋯ Plus d'actions ».
2. **L'action de la carte dépend de l'étape** : la personne ne choisit pas dans une liste de verbes, le bouton dit « ce qu'on fait maintenant ».
3. **Les actions destructrices ou rares** (annuler une offre, refuser, retirer) sont dans « ⋯ », jamais à côté de l'action principale.
4. **L'ordre des onglets suit le travail** : ce qui demande une action d'abord, le pilotage ensuite.
5. **Chaque écran dit où on en est** (une phrase d'état, des compteurs), au lieu de laisser deviner.
6. Aucune fonctionnalité supprimée : tout est déplacé, pas retiré.

## 3. CLA-01 — Navigation du module

```
Menu latéral (RH)      Recrutement   Onboarding

┌ Recrutement ─────────────────────────────────────────────────────────┐
│ [Rechercher un candidat…                                         🔍] │
│                                                                      │
│  Demandes (2)   Offres (7)   Vivier   Statistiques   Calendrier      │
│  ───────────                                                         │
└──────────────────────────────────────────────────────────────────────┘
```

- Ordre : **Demandes · Offres · Vivier · Statistiques · Calendrier** (à traiter → en cours → ressources → pilotage → agenda). Le Calendrier reste un onglet (orientation B).
- Compteurs sur Demandes (à traiter) et Offres (candidatures nouvelles) ; pas de compteur ailleurs.
- **Option réduite** : fusionner « Demandes » dans « Offres » sous forme d'une carte en tête (« 2 demandes de recrutement à traiter [Voir] ») : 4 onglets au lieu de 5.
- Manager : **Mes offres · Demandes · Calendrier** (3 onglets).

## 4. CLA-02 — Liste des offres

```
┌ Offres ──────────────────────────────────────────  [ + Nouvelle offre ] ┐
│ Filtres : Statut [Publiée ▾]  Service [Tous ▾]  Manager [Tous ▾]  ⋯Plus  │
│ ┌──────────────────────────────────────────────────────────────────────┐ │
│ │ Chargé SIRH · IT · CDI          ● Publiée     5 candidats (2 nouveaux)│ │
│ │ Manager : A. FRANCOIS · clôture 15/01                [ Ouvrir ] [ ⋯ ] │ │
│ └──────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────┘
        « ⋯ » de la liste : Modèles de grille · Voir le site carrière
        « ⋯ » d'une ligne : Modifier · Dupliquer · Reprendre · Annuler l'offre
```

- **1 bouton plein** d'en-tête (Nouvelle offre) ; « Modèles de grille » et « Voir le site carrière » passent dans « ⋯ ».
- **« Mes candidatures » retiré** de la gestion des offres : il vit dans « Mon profil » / l'accueil de la personne (candidatures internes).
- **Une ligne = une phrase d'état** (statut, nombre de candidats, nouveaux) + **un bouton « Ouvrir »**. Les 5 actions de ligne passent dans « ⋯ ».

## 5. CLA-03 — Tableau d'une offre (Kanban)

```
┌ ← Offres   Chargé SIRH  ● Publiée   2 nouveaux ───────────────────────┐
│ Demande d'origine : « Chargé SIRH » (A. FRANCOIS)                      │
│                         [ + Ajouter un candidat ]   [ ⋯ ]              │
│ Nouveau (2) │ Présélectionné (1) │ Entretien (1) │ Offre envoyée │ …   │
│ ┌─────────┐ │ ┌───────────────┐  │ ┌───────────┐                       │
│ │ J. Dupont│ │ │ M. Martin     │  │ │ S. Leroy  │                       │
│ │[Trier]   │ │ │[Planifier]    │  │ │[Remplir la │                       │
│ └─────────┘ │ └───────────────┘  │ │ grille]   │                       │
│             │                    │ └───────────┘                       │
└────────────────────────────────────────────────────────────────────────┘
   « ⋯ » de l'offre : Modifier l'offre · Exporter les candidats · Dupliquer
```

- **1 bouton plein** (Ajouter un candidat) ; Modifier l'offre, Exporter et Dupliquer dans « ⋯ ».
- « Voir la demande » devient une **ligne d'information** (« Demande d'origine : … »), pas un bouton d'en-tête.
- **Bouton de carte unique, selon la colonne** : Nouveau → *Trier* ; Présélectionné → *Planifier* ; Entretien planifié → *Remplir la grille* ; Offre envoyée → *Créer le collaborateur*. Le déplacement reste possible (glisser-déposer ou menu de la carte).
- La barre de sélection (Comparer, Refuser la sélection) n'apparaît **que si au moins une carte est cochée** (déjà le cas) ; on retire « Tout désélectionner » au profit d'un « ✕ ».

## 6. CLA-04 — Fiche candidat

```
┌ Marie MARTIN · Chargé SIRH · Présélectionnée ───────────── ✕ ┐
│ Prochaine étape : planifier un entretien                      │
│              [ Planifier un entretien ]            [ ⋯ ]      │
│ Candidature │ Entretiens │ Notes & échanges │ Historique      │
│ ─────────────                                                 │
│ Coordonnées · CV · réponses aux questions                     │
└───────────────────────────────────────────────────────────────┘
        « ⋯ » : Refuser la candidature · Rectifier les coordonnées · Supprimer le CV
```

- **Un bandeau « Prochaine étape »** avec **un seul bouton** selon l'étape.
- **« Entretiens » devient un onglet** : il regroupe *Planifier*, *Remplir la grille* (entretien passé) et la liste des entretiens ; **fin des deux boutons côte à côte**.
- **« Notes » et « échanges »** fusionnés dans un onglet « Notes & échanges » (ils s'affichent déjà ensemble).
- **« Refuser » dans « ⋯ »** (action lourde, avec confirmation et motif), plus de bouton rouge permanent.

## 7. CLA-05 — Demandes de recrutement

```
┌ Demandes ──────────────────────────────────────────────────────────┐
│ À traiter (2)  │  Acceptées  │  Refusées  │  Toutes               │
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ Chargé SIRH · IT · CDI · 1 poste           ◔ En attente        │ │
│ │ Demandé par A. FRANCOIS le 04/12 — « Charge accrue… »           │ │
│ │               [ Accepter ]  [ Refuser ]                         │ │
│ └────────────────────────────────────────────────────────────────┘ │
│ ┌────────────────────────────────────────────────────────────────┐ │
│ │ Data analyst · IT · CDI                     ✓ Acceptée          │ │
│ │ Offre : ⚠ non créée ou non reliée             [ Relier à une offre ] │
│ └────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────┘
```

- **Filtres par statut** (À traiter par défaut), pour ne voir d'abord que ce qui demande une action.
- **Une carte = ce qu'on décide + 2 boutons** ; une fois acceptée : **un seul lien d'état** (« Voir l'offre » / « Compléter l'offre » / « Relier à une offre »), jamais plusieurs.

## 8. CLA-06 — Vocabulaire à unifier

| Aujourd'hui | Proposé | Pourquoi |
|---|---|---|
| Voir la demande / Voir l'offre / Compléter l'offre / Relier à une offre | « Offre : … » (ligne d'état) + **un** lien | un seul chemin par situation |
| Créer le collaborateur (carte) / Onboarding (menu) | « Créer le collaborateur » puis « Ouvrir l'onboarding » | même suite d'actions, mêmes mots |
| Modifier l'offre / Dupliquer / Reprendre / Annuler l'offre | rangés dans « ⋯ », mêmes mots partout | cohérence liste ↔ tableau |

## 9. Ce que cela change (comptage)

| Écran | Boutons visibles aujourd'hui | Boutons visibles proposés |
|---|---|---|
| Liste des offres | 4 + 5 à 6 par ligne | **1** + 1 par ligne (+ « ⋯ ») |
| Tableau d'une offre | 4 + 2 à 3 par carte | **1** + 1 par carte (+ « ⋯ ») |
| Fiche candidat | 4 à 6 | **1** (prochaine étape) (+ « ⋯ ») |
| Demandes | jusqu'à 3 par demande | **2** avant décision, **1** après |
| Onglets | 5 (RH) | 5 (ou 4 en option) mais **ordonnés par le travail** |

Aucune fonctionnalité retirée ; les écrans ne changent pas de rôle (RH, manager) ni de droits.

## 10. Questions à trancher

1. Option réduite : **fusionner « Demandes » dans « Offres »** (carte en tête, 4 onglets) ou garder l'onglet ?
2. « **Mes candidatures** » : l'enlever de la gestion des offres et le garder dans « Mon profil » ?
3. **Bouton de carte unique** selon la colonne : d'accord pour que « Trier / Planifier / Remplir la grille / Créer le collaborateur » remplace les boutons actuels ?
4. **Fiche candidat** : onglet « Entretiens » dédié et « Refuser » dans « ⋯ » ?
5. Ordre des onglets proposé : Demandes · Offres · Vivier · Statistiques · Calendrier ?
