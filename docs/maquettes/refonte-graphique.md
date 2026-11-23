# Refonte graphique : jetons et 5 écrans clés (chantier 2)

> Cadre : D-099, D-100, D-102. **Aucune fonction, aucun droit, aucun parcours ne change.** Palette A indigo (`#3F4C8C`), corail de Jules, tiroir, bulles et barre latérale à 3 états : inchangés. Polices conservées (Bricolage Grotesque pour H1/H2 et chiffres, Figtree pour le reste). Les valeurs ci-dessous **complètent** `src/app/theme.css` ; les contrastes marqués « calculé » suivent WCAG 2.1, les autres sont à mesurer avec `docs/recette/scripts/passe-graphique-contrastes-palette.js`. Libellés en tutoiement.
> Écrans : accueil (`src/app/(app)/page.tsx`, `accueil.module.css`), liste (`ListeClient.tsx`), fiche (`FicheClient.tsx`), Kanban (`KanbanClient.tsx`, `recrutement.module.css`), absences (`absences.module.css`).

## 1. Diagnostic : 6 défauts visuels relevés dans le code

| # | Défaut | Preuve dans le code |
|---|---|---|
| D1 | **Hiérarchie plate** : titres de carte, sous-titres et corps se ressemblent. Sur la fiche, le titre de bloc (`.blocFiche h2`) et les sous-titres (`h3`) font tous **18 px 700** ; H1 et H2 sont en Bricolage **800** très lourd à côté d'un corps à 400. Sur l'accueil, trois styles de titre de section (« À faire » 22 px indigo, contexte 18 px gris, `.widget h2` 18 px brun). | `theme.css` h1/h2/h3 ; `accueil.module.css` l. 75, 78, 2 ; `blocFiche h2` ; `.ligne h3` |
| D2 | **Cartes qui ne se détachent pas** : bordure `#ECE4DF` sur fond `#FAF7F0` (≈ 1,1:1) + ombre à 6 %. Trois traitements différents de « carte » sur la seule page d'accueil (filet gauche 6 px, fond doux, fond gris `surface-2` bordé). Dans le Kanban, carte blanche sur colonne `#F1ECE2` sans ombre (≈ 1,15:1). | `ui.module.css` `.carte` ; `accueil.module.css` l. 74, 77 ; `recrutement.module.css` l. 25, 29 |
| D3 | **Fiche : l'absence est une phrase collée** : type · période · durée · badge · motif · commentaire · lien « Journal » · bouton « Annuler l'absence » dans un `<li>` de texte continu. Retour en `<p>` avec le caractère « ◄ ». Les soldes sont une phrase, pas des chiffres. | `FicheClient.tsx` l. 96-108, 135 |
| D4 | **Tableau sans repères** : en-tête sans fond, nombres (soldes CP/RTT, taux) non alignés, tous les liens de nom soulignés en pleine épaisseur, boutons de la barre d'outils tous de même poids (secondaire blanc bordé), bouton « Afficher » en secondaire dans le flux de texte. | `ui.module.css` `.tableau th`, `.barreTableau`, `a` ; `ListeClient.tsx` |
| D5 | **Kanban lourd et répétitif** : chaque carte porte un bouton `discret` pour le nom **et** un bouton secondaire « Déplacer » (44 px) → carte de ≈ 150 px. Chaque colonne vide affiche un `EtatVide` complet (icône + titre 18 px) dans 250 px, et le tableau entier en affiche un second quand il n'y a aucune candidature. Compteur = Badge neutre dans un `h3` en `justify-content: space-between`. | `KanbanClient.tsx` l. 90, 114-126 ; `.colonne`, `.carte` |
| D6 | **États du calendrier et icônes** : jours inclus en poudre `#F6DDD3` sur blanc (**1,30:1**, calculé, sous les 3:1 d'un indicateur d'état) et bornes en indigo doux : deux teintes sans lien logique ; caractères typographiques à la place d'icônes (`◄`, `▸` du repliable, `⚠` en `content:` CSS, flèches de tri) → tailles et alignements variables. | `absences.module.css` l. 61-62 ; `ui.module.css` l. 303 ; `accueil.module.css` l. 106 |

## 2. Jetons à ajuster

Principe : **moins de gras, plus d'air, des surfaces qui se détachent par l'ombre et non par la couleur**. Toutes les ombres passent à la base d'encre `rgba(42,38,34,…)` (les valeurs actuelles `51,38,31` correspondent à l'ancien brun).

| Domaine | Aujourd'hui | Cible |
|---|---|---|
| H1 | Bricolage 800, `clamp(26,4vw,32)`, lh 1,1 | Bricolage **700**, `clamp(24px, 3vw, 30px)`, lh 1,15, lettrage −0,02 em |
| H2 (section de page) | Bricolage 800, 22 px | Bricolage **700**, **20 px**, lh 1,25 |
| Titre de carte (nouveau `--jules-t-carte`) | 18 px 700 partout | Figtree 700, **17 px**, lh 1,3 ; sous-titre interne : 15 px 600 (`--jules-t-action`) |
| Corps / secondaire / légende | 16 / 14 / 13 | inchangés ; interlignes **1,5 / 1,45 / 1,4** |
| Boutons, onglets, badges | 700 | **600** (badge 13 px 600) |
| Chiffres | Bricolage 800 32 px | inchangés + `font-variant-numeric: tabular-nums` sur tableaux et soldes |
| Espacements | carte 20 (16 < 1024) ; sections 32 | carte **24** (≥ 1280) / **20** (768-1279) / **16** (390) ; section **32 / 24 / 20** ; dans une carte, écart titre → contenu **12** |
| Rayons | 10 / 14 / 16 / 20 | **inchangés** (la pilule reste réservée aux badges, puces, avatars ; la grande barre de Jules, déjà en pilule, est tolérée comme exception unique) |
| Bordure de carte | `#ECE4DF` | nouveau `--jules-bordure-carte: #E4DBCF` (décoratif : l'information n'en dépend pas) |
| Fond d'en-tête de tableau | blanc | nouveau `--jules-surface-entete: #F7F4EC` ; `texte-2` dessus **6,2:1** (calculé) |
| Élévation 0 / 1 / 2 / 3 | carte `0 1px 2px .06` ; menu ; flottante | 0 : à plat (page, colonnes) · 1 : carte `0 1px 2px rgba(42,38,34,.06), 0 1px 3px rgba(42,38,34,.04)` · 2 : carte cliquable survolée, menu, toast `0 4px 12px rgba(42,38,34,.10)` · 3 : modale, tiroir `0 12px 32px rgba(42,38,34,.16)` |
| Survol | variable selon composant | ligne de tableau et carte cliquable : fond `surface-2` + élévation 2 ; bouton : fond `action-survol` (primaire), `surface-2` (secondaire) ; durée 150 ms inchangée |
| Focus | 2 px action, décalage 2 | **inchangé**, partout (action sur blanc 8,0:1, sur crème 7,5:1) |
| Désactivé | fond `surface-2`, texte `texte-2` | inchangé (5,8:1) + curseur interdit + jamais seul porteur du sens (le motif est écrit) |
| Densité de tableau | 48 px / compact 40 | **trois pas** : confortable **56** (tactile), standard **48**, compact **40** ; en-tête 40 ; première colonne 600 ; nombres alignés à droite |
| Liens dans le texte et les tableaux | soulignés 1 px | soulignement fin au repos (1 px, décalage 3 px), 2 px au survol. Le soulignement reste obligatoire : indigo/encre ne font que 1,9:1 entre eux (calculé) |
| Contrastes à respecter | | texte ≥ 4,5:1 ; icônes, bordures de champ, indicateurs d'état ≥ 3:1 |

## 3. Composants communs à refaire

| Composant | Rendu cible |
|---|---|
| **Bouton** | 44 px, rayon 10, 600. Un primaire par zone ; secondaire = blanc + bordure `bordure-champ` + **icône 16 px à gauche** quand l'action est connue (Exporter, Filtrer, Ajouter) ; tertiaire = texte indigo sans bordure. Dans un tableau à la souris : 36 px. Plus aucun bouton secondaire inséré au milieu d'une phrase : il passe dans une colonne « Actions » ou à droite de la ligne. |
| **Carte** | Blanc, rayon 14, bordure `bordure-carte`, élévation 1, padding 24/20/16. **Une seule variante d'accent** : filet indigo de 4 px à gauche pour « À faire maintenant » ; fin du fond `surface-2` bordé sur le contexte (fond blanc + titre `texte-2`). Titre 17 px, filet de séparation 1 px sous l'en-tête si la carte a des actions. |
| **Tableau** | Cadre blanc rayon 14, en-tête sticky sur `surface-entete`, ligne 48 px, séparateur `bordure-douce`, survol `surface-2`, ligne active (focus clavier) `action-doux`. Nombres à droite, tabulaires. Colonne « Actions » à droite, boutons icône 44 px avec `aria-label`. Sous 1024 px : cartes empilées (inchangé). |
| **Pastille de statut** | Pilule, 13 px 600, padding 2 × 10, **icône 16 px + mot** (jamais la couleur seule), couleurs de statut inchangées. Point de couleur supprimé. Pastille « toi » en poudre inchangée. |
| **Onglets** | Soulignés, 44 px, 15 px 600 `texte-2`, actif encre + barre 3 px indigo ; bord de défilement conservé. Compteur éventuel en Badge neutre à droite du mot. |
| **En-tête de page** (nouveau composant, remplace `.entete`, `.enteteListe`, `.enteteFiche`, `.entre`) | Ligne unique : fil d'Ariane ou lien de retour avec **icône flèche** (plus de « ◄ ») ; H1 ; sous-titre `texte-2` 14 px ; actions à droite (jamais plus de 1 primaire + 2 secondaires), qui passent sous le titre à 390 px, pleine largeur. |
| **État vide** | Icône 24 px `texte-2` dans une pastille ronde `surface-2` 48 px, titre 17 px 700, **une** phrase en `texte-2` ≤ 60 caractères, 1 bouton éventuel. Variante **« discrète »** (colonne, cellule) : une seule ligne de 14 px `texte-2` avec petite icône, sans titre. |
| **Champ** | Inchangé (48 px, bordure 4,0:1) ; libellé 14 px 600, aide 13 px sous le champ, erreur avec icône et mot ; écart libellé → champ 8, champ → champ 16 ; une grille 2 colonnes dès 768 px. |

## 4. Changements par écran (5 au maximum, aucune fonction nouvelle)

**Accueil**
1. Un seul style de titre de section (H2 20 px) pour « À faire maintenant », « Mes tâches », contexte ; fin des trois tailles.
2. Cartes alignées sur le composant Carte (élévation 1) : le fond gris du contexte disparaît, le filet de 4 px ne reste que sur « À faire maintenant ».
3. Lignes de tâche : icône 20 px dans une pastille ronde `surface-2`, texte 15 px, thème en 13 px `texte-2` sous le texte, action tertiaire à droite ; `⚠` remplacé par l'icône « attention ».
4. Grande barre de Jules : bordure 2 px → 1 px `bordure-champ` + élévation 2, focus inchangé ; bouton d'envoi en rayon 10 dans la barre.
5. Espacement : section 32 / 24 / 20 ; bascule « Mes tâches » en onglets soulignés du composant commun (même famille qu'ailleurs).

**Liste des collaborateurs**
1. En-tête de page commun : H1 « Collaborateurs » + compteur en Badge neutre (au lieu de « · 100 actifs » dans le H1) ; « Importer » à droite.
2. Barre d'outils : recherche large à gauche, puis « Colonnes », « Filtres », « Exporter » en secondaires **avec icône** ; compteur de résultats à droite en 13 px.
3. Tableau : en-tête sur `surface-entete`, ligne 48 px, soldes CP/RTT alignés à droite et tabulaires, nom en 600.
4. Statut en pastille avec icône + mot (Actif / Inactif) au lieu du texte brut « Actif ».
5. Pagination : « Précédent / Suivant » avec icônes, zone cliquable 44 px, « 1-25 sur 100 » en 14 px `texte-2`.

**Fiche collaborateur**
1. En-tête de page commun : lien de retour avec icône ; avatar 64 px, H1, sous-titre « poste · service » ; matricule et pastille d'état sur une 2ᵉ ligne en 13 px.
2. Carte « Absences » : lignes à colonnes (type, période, durée, pastille de statut) comme un mini-tableau ; motif de refus en 13 px sous la ligne ; « Journal » en tertiaire et « Annuler l'absence » en bouton secondaire dans la colonne Actions.
3. Soldes CP et RTT en deux chiffres clés (Bricolage 32 px, libellé 13 px dessous) en tête de carte, au lieu d'une phrase.
4. Valeurs sensibles : « ••••• » + bouton icône « œil » 44 px avec `aria-label` « Afficher la date de naissance » (texte inchangé), au lieu d'un bouton secondaire dans la ligne.
5. Grille 2 colonnes dès 1024 px avec gouttière 16 et titre de carte 17 px ; une colonne en dessous.

**Kanban de recrutement**
1. Colonne : fond `surface-2`, en-tête « Nouveau  3 » (mot en 15 px 600, compteur en Badge neutre à droite), rayon 14, largeur 280 px, défilement horizontal avec accroche.
2. Carte : élévation 1 + bordure `bordure-carte`, nom en 600 (lien-titre entier cliquable), 2 lignes `meta` en 13 px, padding 12 ; hauteur ≈ 96 px.
3. « Déplacer » devient un bouton icône 44 px (`aria-label` « Déplacer Prénom Nom ») en haut à droite de la carte ; le menu s'ouvre en menu flottant (élévation 2), pas dans la carte. Le glisser-déposer reste.
4. Colonne vide : état vide discret d'une ligne (« Aucune candidature ») ; l'état vide plein n'apparaît plus en plus quand toutes les colonnes sont vides (une seule fois, en haut).
5. Survol de dépôt : bordure 2 px **pleine** indigo + fond `action-doux` (au lieu du pointillé sur fond neutre), annonce vocale inchangée.

**Absences et congés**
1. Soldes : deux cartes compteur CP / RTT avec chiffre 32 px, « jours ouvrés » en 13 px, fond blanc ; l'alerte « solde bas » garde sa couleur **+ icône + mot**.
2. Calendrier : jour inclus = fond `action-doux` + trait bas 3 px indigo (≥ 3:1) ; bornes = fond indigo plein, texte blanc (8,0:1) ; poudre supprimé ; week-end en `texte-2` ; férié barré + mot « férié » en `title` et en légende.
3. Légende du calendrier : 4 pastilles (aujourd'hui, période, férié, indisponible) avec forme **et** libellé, 13 px.
4. Liste des demandes : lignes à colonnes (période, type, durée, pastille de statut), cartes empilées sous 1024 px ; « Annuler » en tertiaire danger avec confirmation inchangée.
5. Formulaire : une colonne 640 px max, barre d'envoi collante en bas sur mobile (inchangé), durée calculée en jours ouvrés dans une carte `action-doux` sous les dates.

## 5. Exclus

Animations lourdes (rien au-delà de fondu/ombre ≤ 200 ms ; `prefers-reduced-motion` respecté) ; thème sombre (déjà exclu, charte) ; nouvelle police ou police payante ; refonte des illustrations de Jules ; changement de la palette A, du corail, du tiroir, des bulles, de la barre latérale ; nouvelle icône pleine multicolore (bibliothèque `Icone.tsx`, trait 2 px, à étendre seulement par des glyphes de même style) ; toute nouvelle fonction, colonne, bouton ou menu ; changement des libellés métier du CDC.

## 6. Critères d'acceptation vérifiables

| # | Critère | Méthode |
|---|---|---|
| R1 | Texte ≥ 4,5:1 ; icônes, bordures de champ, états du calendrier et du Kanban ≥ 3:1 sur les 5 écrans | script de contrastes + capture |
| R2 | Aucune couleur, rayon ni taille en dur hors `theme.css` ; nouveaux jetons nommés `--jules-*` | recherche dans `src/**/*.css` |
| R3 | Cibles tactiles ≥ 44 × 44 px (tableaux : 36 px autorisé seulement `pointer: fine` ≥ 1024 px) | inspection à 390 et 768 px |
| R4 | Aucun défilement horizontal de la page à **390, 768 et 1280 px** sur les 5 écrans (le Kanban défile **dans** son cadre) | émulation, 3 largeurs |
| R5 | Cohérence : même hauteur de bouton, même rayon, même titre de carte (17 px), même en-tête de page, même pastille sur les 5 écrans | comparaison côte à côte |
| R6 | Aucune information portée par la couleur seule (test en niveaux de gris : statuts, jours du calendrier, solde bas) | capture grisée |
| R7 | Clavier : ordre logique, focus visible, « Déplacer » et calendrier utilisables sans souris | passage clavier |
| R8 | Aucune régression : mêmes parcours, mêmes droits ; 9-box absente pour COLLABORATEUR ; libellés du CDC inchangés | rejouer la recette (3 rôles) |
| R9 | Aucun caractère décoratif (`◄ ▸ ⚠`) remplaçant une icône ; icônes `currentColor` | recherche + inspection |

## 7. Questions ouvertes

1. **Graisse Figtree 600/700 : police variable ?** Si `layout.tsx` ne charge que des graisses fixes, 600 n'existe pas. *Recommandation* : charger Figtree en variable (même police, aucun coût de licence) ; sinon rester à 700 pour les boutons et 600 → 700 pour les libellés.
2. **Soldes en deux chiffres sur la fiche : visibles par le manager ?** Le texte actuel affiche déjà les soldes dans la fiche ; la matrice des droits décide. *Recommandation* : ne rien changer aux droits, reprendre exactement les mêmes données sous forme de chiffres et confirmer avec `rgpd-securite`.
3. **Grande barre de Jules en pilule** : exception à la règle « pilule réservée aux badges ». *Recommandation* : la conserver telle quelle (signature de l'accueil, validée D-102) et l'écrire comme exception unique dans le design system.
