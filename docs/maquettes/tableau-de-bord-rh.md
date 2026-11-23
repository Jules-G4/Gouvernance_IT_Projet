# Maquette : Tableau de bord RH (« Où en est l'entreprise ? »)

> **ux-ui, 20/11/2026.** Étape 3 du circuit. Règles : `docs/regles/tableau-de-bord-rh.md` (RG-TBRH-01 à 16, toutes « Proposées »). Palette A (D-102) et jetons de `refonte-graphique.md` / `design-system.md`. Tutoiement partout. Aucune règle nouvelle : tout libellé ci-dessous affiche une donnée déjà définie. À valider par l'équipe avant tout code.

## 1. Emplacement (décision et justification)

**Un bloc sur l'accueil de la Vue RH, sous « Mes tâches ». Ni onglet, ni entrée de menu, ni nouvel écran.**

| Option | Verdict | Pourquoi |
|---|---|---|
| Nouvel écran de menu | Rejetée | Principe du PO : un écran de moins. Un clic de plus pour un coup d'œil. |
| Onglet « Tâches / Chiffres » sur l'accueil | Rejetée | L'onglet masque l'un des deux ; la personne qui ouvre l'accueil ne verrait que la moitié de l'information et il faudrait mémoriser l'onglet (rien n'est mémorisé, D-042). |
| **Bloc sous « Mes tâches »** | **Retenue** | Ordre de lecture naturel : d'abord « ce que je dois faire », puis « où en est-on ». Une seule page, aucun clic, défilement simple. |

Ordre de l'accueil RH : salutation, état du jour, barre « Demande à Jules », **Mes tâches**, **Où en est l'entreprise ?** (ce bloc), puis les cartes de contexte existantes. Visible **uniquement en Vue RH** (RG-TBRH-01) ; en vue manager ou collaborateur, le bloc n'existe pas (pas de bloc grisé, pas de message).

**Lien visuel avec « Mes tâches »** : même largeur de contenu, même H2 (Bricolage 700, 20 px) et même espacement de section (32 / 24 / 20). Distinction : Mes tâches porte des **boutons d'action** (verbes) ; les cartes sont **sans bouton d'action**, fond blanc, filet de tête neutre (pas le filet indigo « À faire maintenant », réservé aux tâches). Une phrase de liaison sous le titre : « Mes tâches te dit quoi faire. Ici, tu vois où en est l'entreprise. » Aucun chiffre d'action n'est répété (RG-TBRH-14) : pas de « demandes en attente », pas de « candidatures Nouveau » en chiffre isolé.

## 2. Grille des 6 cartes (ordre figé, RG-TBRH-02)

Écart entre cartes 16 ; padding de carte 24 (≥ 1280) / 20 (768-1279) / 16 (390) ; rayon 14 ; bordure `--jules-bordure-carte` ; élévation 1 ; **pas de survol animé** (cartes non cliquables).

```
BUREAU 13 pouces (≥ 1024) : 3 colonnes x 2 lignes, hauteur égale par ligne
+----------------+----------------+----------------+
| 1 Effectifs    | 2 Répartition  | 3 Absences     |
+----------------+----------------+----------------+
| 4 Recrutement  | 5 Entretiens   | 6 Onboarding   |
+----------------+----------------+----------------+
TABLETTE (768-1023) : 2 colonnes x 3 lignes   [1][2] / [3][4] / [5][6]
390 px : 1 colonne, 6 cartes empilées dans le même ordre, pleine largeur
```

Si un module est retiré (RG-TBRH-02), sa carte disparaît et la grille se recompose sans trou, sans message. La carte « Répartition » (2 barres) peut avoir une hauteur supérieure : en 3 colonnes, elle s'étire seule, les cartes voisines restent alignées en haut.

## 3. Anatomie d'une carte

1. **Titre** (Figtree 700, 17 px) + repère de période en pastille neutre à droite : « Décembre 2026 » (flux), « Aujourd'hui » (stock), « Depuis l'origine ».
2. **Chiffre principal** (Bricolage 32 px, `tabular-nums`) + une légende de 13 px dessous.
3. **Au plus 2 lignes de détail** (14 px), en texte.
4. **Mini-graphique** (cartes 2, 4 seulement ; cartes 5 et 6 : une jauge simple) : **barres horizontales** : libellé à gauche, barre pleine d'un seul ton indigo sur piste `surface-2`, **valeur en texte à droite** (« 7 · 9,6 % »). Jamais de légende de couleurs : une seule teinte, l'information est dans le libellé et la valeur. La barre « Autres (effectifs réduits) » est en **hachures** (motif + libellé, pas une autre couleur). Chaque graphique est précédé d'un résumé lisible par lecteur d'écran (voir §7).
5. Pas de bouton d'action. Un lien tertiaire « Voir le détail » ouvre l'écran existant avec ses propres droits (liste des collaborateurs, absences, recrutement, campagnes, onboarding) ; **aucun lien nominatif** (RG-TBRH-13).

## 4. Contenu de chaque carte

| # | Carte, période | Chiffre principal | Détail (2 lignes max) | Graphique | Libellés |
|---|---|---|---|---|---|
| 1 | **Effectifs**, « Aujourd'hui » | **73** « personnes actives » | « Entrées : 0 · Sorties : 0 » avec la mention « Décembre 2026 » | Aucun (pas de pseudo-courbe) | M-TBRH-10 |
| 2 | **Répartition**, « Aujourd'hui » | **n** « services représentés » | Deux sous-titres « Par service » et « Par type de contrat » | **2 groupes de barres** : ex. « RH · 7 · 9,6 % », « Freelance · 7 · 9,6 % » ; modalités à 0 absentes | M-TBRH-20 |
| 3 | **Absences**, « Décembre 2026 » | **0,0 %** « taux d'absence du mois » | « Absents aujourd'hui : 0 » (ou « Jour non ouvré ») | Aucun. Jamais de type, jamais de « dont maladie » | M-TBRH-30 |
| 4 | **Recrutement**, « Aujourd'hui » | **2** « offres ouvertes » | « Délai moyen : 8,0 jours (1 offre) » ou « — » | **Barres** : Nouveau, Présélectionné, Entretien planifié, Offre envoyée ; total « candidats en cours » | M-TBRH-40 |
| 5 | **Entretiens**, « En cours » | **15 %** « d'entretiens signés » | « 1 campagne suivie » ; « 11 entretiens en retard » (icône triangle + mot) | **Jauge** : une barre pleine largeur remplie à 15 %, valeur écrite | M-TBRH-50 |
| 6 | **Onboarding**, « Aujourd'hui » | **1** « fiche en cours » | « Avancement moyen : 50 % » | **Jauge** idem | M-TBRH-60 |

Valeurs d'exemple : jeu de référence du 15/12/2026 (RG-TBRH-16). Non-applicable et zéro sont distincts : « 0,0 % » (rien d'absent) ≠ « Non applicable » (rien à mesurer, RG-TBRH-12).

## 5. États (chaque carte est indépendante)

| État | Rendu | ID |
|---|---|---|
| **Chargement** | 6 cartes en squelette neutre (titre réel, chiffre en barre grise), `aria-busy="true"` ; chaque carte se remplit dès que sa donnée arrive, sans attendre les autres | M-TBRH-70 |
| **Vide (module sans donnée)** | Titre + une ligne discrète 14 px, sans chiffre « 0 » factice : « Aucune offre ouverte. » / « Aucune campagne en cours. » / « Aucun onboarding en cours. » | M-TBRH-71 |
| **Base vide (avant import)** | Cartes 1 à 3 : « Aucune donnée pour l'instant. Importe d'abord le fichier des collaborateurs. » avec lien « Importer » ; le bloc reste affiché | M-TBRH-72 |
| **Carte indisponible** | Bannière d'erreur **dans la carte** (icône + mot) : « Cette carte est momentanément indisponible. » + bouton tertiaire « Réessayer » ; les 5 autres cartes restent affichées | M-TBRH-73 |
| **Module retiré** | Carte non affichée, aucun message | RG-TBRH-12 |
| **Taux non applicable** | « Non applicable » à la place du chiffre + légende « Pas assez de jours ou de personnes pour calculer. » | M-TBRH-31 |
| **Effectif réduit (Répartition)** | La modalité de 1 à 4 personnes n'est jamais seule : elle est fusionnée dans la ligne **« Autres (effectifs réduits) »** (barres hachurées, valeur écrite). Une info-bulle accessible (bouton « i » 44 px, texte lisible aussi au clavier) : « Pour protéger les personnes, les groupes de moins de 5 personnes sont regroupés. » | M-TBRH-21 |
| **Total inférieur à 5** | À la place des barres : « Effectif trop réduit pour être détaillé. » | M-TBRH-22 |

Le serveur envoie déjà la ligne regroupée (RG-TBRH-06 pt 5) : l'écran n'a rien à cacher.

## 6. Bulle de Jules (une phrase, déterministe)

Une seule bulle sous le titre du bloc (avatar 32 px, pas de grand Jules : zone de travail, V10). Phrase choisie par **règle fixe**, première condition vraie, **sans IA, sans donnée sensible** : jamais de nom, jamais de type d'absence, jamais de personne identifiable ; elle ne cite aucun chiffre d'action déjà présent dans « Mes tâches ».

| Priorité | Condition (valeurs de l'écran) | Phrase | ID |
|---|---|---|---|
| 1 | Entretiens en retard > 0 | « Des entretiens dépassent la date de clôture : tu les retrouves dans Mes tâches. » | M-TBRH-80 |
| 2 | Une répartition contient « Autres (effectifs réduits) » | « Les petits groupes sont regroupés pour protéger les personnes. » | M-TBRH-81 |
| 3 | Fiches d'onboarding en cours > 0 | « Des arrivées sont en cours : l'avancement est dans la carte Onboarding. » | M-TBRH-82 |
| 4 | Offres ouvertes > 0 | « Des offres sont ouvertes : regarde où en sont les candidatures. » | M-TBRH-83 |
| 5 | Sinon | « Tout est calme ce mois-ci : {n} personnes actives. » ({n} = actifs, déjà affiché) | M-TBRH-84 |

Un lecteur d'écran lit la bulle en `role="status"` à l'ouverture seulement ; pas d'animation sous `prefers-reduced-motion`.

## 7. Accessibilité et responsive

- Chaque carte est une région `<section aria-labelledby>` ; le bloc est une région « Où en est l'entreprise ? ». Ordre de tabulation : bulle, puis carte 1 à 6 (liens « Voir le détail » et boutons « i », « Réessayer » uniquement).
- **Barres** : `role="img"` n'est pas utilisé ; le graphique est une **liste** (`<ul>`) dont chaque ligne contient le libellé et la valeur en **texte** visible. Un résumé écrit précède : « Répartition par service : RH 7 (9,6 %), … ». Contraste barre/piste ≥ 3:1 (indigo `#3F4C8C` sur `surface-2`), texte ≥ 4,5:1 ; hachures pour « Autres ».
- **Jamais la couleur seule** : le retard = icône triangle + mot ; l'erreur = icône + mot ; l'indisponibilité idem.
- Cibles tactiles ≥ 44 px ; zoom 200 % sans scroll horizontal ; aucun défilement horizontal à 390 px ; focus 2 px indigo.
- Tablette : 2 colonnes, libellés de barres sur 2 lignes si besoin, valeur toujours visible à droite.
- Sur 390 px, le chiffre principal reste 32 px ; les barres passent en pile (libellé au-dessus, barre et valeur dessous).

## 8. Libellés (tutoiement) : résumé des ID

| ID | Libellé |
|---|---|
| M-TBRH-01 | Titre du bloc : « Où en est l'entreprise ? » ; liaison : « Mes tâches te dit quoi faire. Ici, tu vois où en est l'entreprise. » |
| M-TBRH-02 | Pastilles de période : « Décembre 2026 », « Aujourd'hui », « Depuis l'origine », « En cours » |
| M-TBRH-03 | Lien : « Voir le détail » (nom accessible : « Voir le détail, {carte} ») |
| M-TBRH-10 | « {n} personnes actives » ; « Entrées : {n} · Sorties : {n} » |
| M-TBRH-20 | « {n} services représentés » ; « Par service » ; « Par type de contrat » ; « {part} · {n} · {x,x} % » |
| M-TBRH-30 | « Taux d'absence du mois » ; « Absents aujourd'hui : {n} » ; « Jour non ouvré » |
| M-TBRH-40 | « {n} offres ouvertes » ; « {n} candidats en cours » ; « Délai moyen : {x,x} jours » ; « — » |
| M-TBRH-50 | « {n} % d'entretiens signés » ; « {n} campagne(s) suivie(s) » ; « {n} entretien(s) en retard » |
| M-TBRH-60 | « {n} fiche(s) en cours » ; « Avancement moyen : {n} % » |
| M-TBRH-21, 22, 31 | Voir §5 |
| M-TBRH-70 à 73 | États de chargement, vide, base vide, indisponible (§5) |
| M-TBRH-80 à 84 | Phrases de Jules (§6) |
| M-TBRH-90 | Refus (autre vue ou rôle) : « Oups, cette page n'est pas pour toi. » (RG-TBRH-01) |

## 9. Questions ouvertes (3)

1. **Lien « Voir le détail » sur chaque carte.** Il ajoute un accès aux écrans existants mais ouvre la porte à la dérive vers des listes nominatives. Recommandation : le garder (une seule destination par carte, écrans déjà protégés), sans filtre pré-rempli.
2. **Bulle de Jules : 5 phrases fixes.** Elle rappelle que « Mes tâches » contient les retards, mais sans chiffre. Recommandation : accepter ; sinon la supprimer, le bloc fonctionne sans.
3. **Hachures pour « Autres (effectifs réduits) ».** Elles ajoutent un motif à tester en recette (lisibilité en niveaux de gris). Recommandation : les garder, car la couleur seule est interdite ; repli possible : barre unie et icône « i » dans le libellé.

**Pour le développeur.** Réutiliser `Carte`, `Badge` neutre, `EtatVide` discret, `Banniere` (indisponibilité) ; aucune nouvelle couleur ni rayon en dur ; barres en CSS pur (largeur en pourcentage via classe ou variable, pas de `style` de mise en forme hors une propriété personnalisée) ; chaque carte appelle sa propre fonction serveur (RG-TBRH-12 pt 5) ; aucun chiffre n'est calculé dans le navigateur ; le bloc est absent du DOM hors Vue RH.
