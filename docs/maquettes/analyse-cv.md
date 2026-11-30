# Maquette — Analyse automatique des CV et correspondance avec l'offre (ACV-01 à ACV-07)

Auteur : skill ux-ui. Date : 30/11/2026. Statut : **proposée**, à valider avec la spécification (étape 4).
Sources : RG-REC-54 à 61, RG-FIL-19 à 22 ; avis `docs/rgpd/analyse-cv.md` ; composant commun `docs/maquettes/filtre-candidatures.md` ; design system (Carte, Badge, Banniere, Panneau). **Aucun nouvel écran** : tout s'ajoute aux écrans FIL-01 (Kanban d'une offre), FIL-02 (onglet « Candidatures »), FIL-03 (onglet « Vivier »), à la fiche candidat et au formulaire du site carrière.
Ton : tutoiement à l'intérieur de l'application (`messages-tutoiement.md`), vouvoiement côté candidat (site carrière). Jules : n'apparaît pas dans ces zones de travail.

## 1. Carte du Kanban (FIL-01) — badge de correspondance

```
┌──────────────────────────────────┐
│ Samir TEST              [ 67 % ] │   ← Badge « info », texte « 67 % »
│ 28/11/2026 · Site carrière       │      nom accessible : « Correspondance avec l'offre : 67 % »
└──────────────────────────────────┘
┌──────────────────────────────────┐
│ Léa MARCHAND      [ Non calculé ]│   ← Badge « inactif » (gris), jamais rouge
│ 23/11/2026 · LinkedIn            │      info-bulle : « CV en lien : non analysé. »
└──────────────────────────────────┘
```

- Le badge est **neutre** (même couleur pour 10 % et 90 %) : la couleur ne doit pas suggérer « bon » ou « mauvais » candidat (RG-REC-59). Pas d'étoile, pas de barre de progression colorée.
- Tablette et 390 px : le badge passe sous le nom, aligné à gauche.

## 2. Composant de filtres (FIL-01, FIL-02) — filtre et tri

```
[ 🔍 Cherche un nom, une compétence ou un mot du CV, par ex. : GPEC paie ]   (M-ACV-01)
  Offre ▾   Étape ▾   Source ▾   Date ▾   Correspondance ▾      Tri : Date de candidature ▾
  [gpec ✕] [50 % et plus ✕]                                        Tout effacer
  « 1 candidature sur 3 »
  ⓘ 1 candidature non calculée n'est pas filtrée.  [Afficher]       (M-ACV-04)
```

- **Correspondance ▾** : popover à boutons radio : « Toutes » (défaut), « 25 % et plus », « 50 % et plus », « 75 % et plus ». Pastille : « 50 % et plus ✕ ».
- **Tri ▾** : ajout de l'option « Correspondance (décroissante) ». Le tri par défaut ne change pas. Les « Non calculé » sont en fin de liste.
- Ligne M-ACV-04 : visible seulement si un seuil est choisi et qu'au moins une candidature est « Non calculé » ; « Afficher » ajoute ces candidatures à la liste (pastille « + non calculées ✕ »).
- Aide sous la barre, inchangée : « 2 lettres au moins par mot, 5 mots au plus. »

## 3. Résultat trouvé dans le CV (FIL-01, FIL-02, FIL-03)

```
┌───────────────────────────────────────────────────────────────┐
│ Samir TEST                                          [ 67 % ]  │
│ Gestionnaire paie · Nouveau                                    │
│ Trouvé dans le CV : « …mise en place de la **GPEC** et suivi   │
│ des entretiens professionnels dans un service de 40… »         │
│ [Ouvrir le CV]                                                 │
└───────────────────────────────────────────────────────────────┘
```

- Mention **« Trouvé dans le CV »** + extrait de 160 caractères au plus, mot trouvé en **gras** (et non seulement en couleur), points de suspension aux coupures. Texte toujours affiché comme du texte (aucune mise en forme venue du CV).
- Si le mot est trouvé dans le nom ou une compétence saisie **et** dans le CV : une seule carte, avec la mention.
- **Ouvrir le CV** : même lien sécurisé qu'aujourd'hui (téléchargement).

## 4. Fiche candidat — bloc « Correspondance avec l'offre »

Remplace le bloc « Comparatif des compétences » (RG-REC-19). Placé sous l'en-tête de la fiche, avant le CV et les notes.

```
┌─ Correspondance avec l'offre ─────────────────────────────────────┐
│  67 %   4 compétences de l'offre trouvées dans le CV sur 6         │
│                                                                    │
│  Trouvées    Communication · SIRH · Recrutement · Paie             │
│  Manquantes  GPEC · Gestion admin RH                               │
│                                                                    │
│  ⓘ Aide à la lecture : ne remplace pas l'examen du CV.            │
│    Aucune décision n'est prise automatiquement.          (M-ACV-02)│
│  ▸ Comment c'est calculé ?                                         │
└────────────────────────────────────────────────────────────────────┘
```

- « Comment c'est calculé ? » (dépliant, fermé par défaut) : « Les compétences de l'offre et celles des collaborateurs qui occupent ce poste sont cherchées, mot pour mot, dans le texte du CV. Chaque compétence compte une fois. Les synonymes et les abréviations ne sont pas reconnus. » (M-ACV-03)
- Les compétences saisies à la main, s'il y en a, restent dans leur bloc habituel « Compétences déclarées », sous celui-ci.
- Puces trouvées et manquantes : **même style**, distinguées par le titre de ligne (pas de vert ni de rouge).

### États du bloc

| État | Affichage | Message |
|---|---|---|
| Calculé | Pourcentage + listes | — |
| 0 % | « 0 % — aucune des 6 compétences de l'offre n'a été trouvée dans le CV » + listes | — |
| Pas de CV | « Non calculé » | « Pas de CV : rien à analyser. » (M-ACV-05) |
| CV en lien | « Non calculé » | « CV en lien : non analysé. Ouvre le lien pour le lire. » (M-ACV-06) |
| CV sans texte lisible | « Non calculé » | « Ce CV ne contient pas de texte lisible (par exemple un document scanné). Ouvre-le pour le lire. » (M-ACV-07) |
| Offre sans mot-clé | « Non calculé » | « L'offre n'a pas de compétence et le poste n'a pas de titulaire actif : rien à comparer. Ajoute des compétences à l'offre pour obtenir une correspondance. » (M-ACV-08, lien « Modifier l'offre » pour le RH_ADMIN seulement) |
| Analyse en cours (juste après l'ajout d'un CV) | « Analyse du CV en cours… » | se met à jour au prochain affichage (M-ACV-09) |

## 5. Vivier (FIL-03, RH_ADMIN) — « Comparer à l'offre »

```
[ 🔍 Cherche un nom, une étiquette ou un mot du CV ]
  Étiquettes ▾   Date d'entrée ▾   Comparer à l'offre ▾   Correspondance ▾     Tri : Nom (A à Z) ▾
```

- **Comparer à l'offre ▾** : liste des offres « Publiée » et « Brouillon ». Sans choix : aucun pourcentage, et le filtre « Correspondance » est désactivé avec l'aide « Choisis d'abord une offre à comparer. » (M-ACV-10).
- Avec une offre choisie : badge « 33 % » sur chaque fiche, même filtre et même tri qu'en section 2 ; pastille « Comparée à : Gestionnaire paie ✕ ».

## 6. Site carrière — texte d'information version 4 (formulaire et mentions légales)

Seule la fin du paragraphe « **Qui les voit** » change (texte de l'avis RGPD, au vouvoiement) :

> **Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. Votre CV est lu automatiquement pour repérer les compétences demandées par l'offre : le service RH voit un pourcentage de correspondance et la liste des compétences repérées. C'est une aide à la lecture : chaque candidature est examinée par une personne, et **aucune décision n'est prise automatiquement**. Vous pouvez demander quelles compétences ont été repérées dans votre CV.

Aucun autre changement d'écran côté candidat. Le candidat ne voit jamais son pourcentage.

## 7. Messages (à ajouter aux libellés)

| Code | Texte |
|---|---|
| M-ACV-01 | « Cherche un nom, une compétence ou un mot du CV, par ex. : GPEC paie » |
| M-ACV-02 | « Aide à la lecture : ne remplace pas l'examen du CV. Aucune décision n'est prise automatiquement. » |
| M-ACV-03 | Explication « Comment c'est calculé ? » (section 4) |
| M-ACV-04 | « N candidature(s) non calculée(s) n'est (ne sont) pas filtrée(s). » + bouton « Afficher » |
| M-ACV-05 à 09 | États du bloc (section 4) |
| M-ACV-10 | « Choisis d'abord une offre à comparer. » |
| M-ACV-11 | Mot sensible recherché : message existant de RG-FIL-16, inchangé |

## 8. Questions pour l'équipe

1. Badge neutre (même couleur quel que soit le pourcentage) : **recommandé** pour ne pas transformer l'aide en verdict ; une couleur par tranche serait plus « lisible » mais suggère un jugement.
2. Seuils du filtre (25, 50, 75 %) : à confirmer (Q-CV-02 des règles).

## 9. Pour le développement et les tests E2E

Sélecteurs stables : nom accessible du badge « Correspondance avec l'offre : 67 % » ; bouton « Correspondance » ; options « 25 % et plus », « 50 % et plus », « 75 % et plus » ; option de tri « Correspondance (décroissante) » ; titre de bloc « Correspondance avec l'offre » ; libellés de ligne « Trouvées », « Manquantes » ; mention « Trouvé dans le CV » ; bouton « Afficher » (M-ACV-04) ; liste « Comparer à l'offre ».
