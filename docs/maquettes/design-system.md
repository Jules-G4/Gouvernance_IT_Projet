# Design system jules. — passe graphique globale (19/11/2026)

> Harmonisation **visuelle** uniquement : aucun parcours, menu, règle ni fonctionnalité ne change. D-076 à D-085 inchangées. Gains d'accessibilité conservés. Les tokens ci-dessous **remplacent ou complètent** `src/app/theme.css` ; les noms `--jules-*` existants restent valables (alias) pour ne rien casser. Contrastes calculés selon WCAG 2.1 (luminance relative), seuils : texte 4,5:1 ; grand texte et éléments d'interface 3:1.

## 1. État des lieux

Les couleurs sont déjà centralisées (seulement 2 valeurs en dur hors thème). Les vraies incohérences sont **structurelles** : composants recopiés par module, tailles et rayons écrits en px.

| # | Constat | Où | Gravité |
|---|---|---|---|
| E1 | Bordure de champ `#E2D7D0` : **1,41:1** sur blanc (WCAG 1.4.11 exige 3:1) | tous les champs, `select`, cases | Accessibilité |
| E2 | `--jules-texte-3` `#7A6A61` sur `surface-2` : **4,49:1** (< 4,5) ; 3 niveaux de gris de texte pour 2 usages | colonnes Kanban, survol de tableau, légendes | Accessibilité |
| E3 | Champs, libellés, zones de texte **recopiés** (`.champ .libelle .choix .zone`) au lieu de `Champ` | `recrutement.module.css`, `entretiens` (via `s.choix`) | Doublon |
| E4 | **Assistant** : `<input>` et `<button>` natifs sans classe, pas de `Champ`/`Bouton`/`Carte` | `assistant/QuestionJules.tsx` | Incohérence forte |
| E5 | Deux familles d'onglets : pastille segmentée (`ui`) et soulignés 3 px (`recrutement`) | `Onglets`, `.onglets/.onglet` | Doublon |
| E6 | Deux « fenêtres » : `.fenetre` (rayon 24, z 50, centrée) et `.panneau` (papier, z 40, latéral, largeur 560/760 inline) | `ui`, `recrutement`, `PanneauEntretien` | Doublon |
| E7 | Trois tableaux : `Tableau` (lignes 56 px, 15 px), `.tableauSimple` (padding 8 px, sans cartes mobiles), `.defilant` (nowrap + colonne collante) | `ui`, `recrutement`, `entretiens` | Doublon |
| E8 | Alertes maison au lieu de `Banniere` : `.erreurs`, `.avertissement`, `.bandeauFictif`, `.droitsChanges` + `.boutonCompris`, `.erreurLigne`, `.erreurBloc` | recrutement, coquille, absences, collaborateurs, tdb | Doublon |
| E9 | Badges maison : `.compte` (Kanban), `.pastille`, `.jeton`, `.pastilleVue`, pastille de la barre du bas | recrutement, entretiens, coquille | Doublon |
| E10 | Rayons en px : 4, 6, 8, 12, 20, 24, 28, 999 (cartes Kanban 12, cartes 20, jour de calendrier 12, créneau 8, barres 6). 120 tailles de police en px dans 11 fichiers (11, 12, 13, 14, 15, 16, 18, 24, 32, 36 px) | tous | Cohérence |
| E11 | Ombre en dur `0 6px 18px rgba(51,38,31,.14)` ; repli `#6b5a50` | `coquille` (menu vue), `ui` (`.fleche`) | Couleur en dur |
| E12 | 29 `style={{…}}` : largeurs `auto`/`flex:1` des `select`/`input`, `fontSize: 32`, `margin: 0` | `ObjectifsBloc`, `PanneauEntretien`, `TalentsClient`, `statistiques`, `CampagnesClient`, `ImportClient`… | Dérive |
| E13 | Boutons maison : `.boutonLien`, `.boutonAfficher`, `.boutonBarre`, `.boutonCompris`, `.deconnexion`, `.bascule`, `.carteNom`, `.onglet` (4 hauteurs/rayons différents : 12, 44 pilule, 999) | collaborateurs, ui, coquille, recrutement | Doublon |
| E14 | Jules très présent dans les zones de travail (Hero 168 px, astuce latérale, TipCard, arche 300 px) | accueil, pages | Encombrement |
| E15 | Titres : H1 36 px Bricolage 800 partout, H3 Bricolage dans les cartes de travail : ton « grand public » sur écrans denses | global | Sobriété |

## 2. Design system cible

### 2.1 Couleurs (variables CSS) et contrastes

Palette principale conservée (identité) ; **secondaire** = brun d'encre + poudre ; ajout d'un **bleu d'information** distinct du violet réservé à l'IA.

> **Palette A « Indigo ardoise » (D-102, 20/11/2026) : prévaut sur la palette « Sauge & corail » ci-dessous.** `--jules-action` `#3F4C8C` (survol `#323E75`, pressé `#27305C`), fond doux `--jules-action-doux` `#E4E8F5`, texte sur fond doux `#27305C`, navigation active avec barre de 3 px, `--jules-halo` = couleur d'action ; détail et contrastes dans `docs/charte-graphique.md`. Là où le texte suivant dit « sauge », lire « indigo ».
>
> **Palette « Sauge & corail » (D-094, 19/11/2026) : remplacée pour la couleur d'action, voir ci-dessus.** `--jules-action` `#4F6B49` (survol `#405839`, pressé `#2F4429`) remplace le terracotta pour boutons, liens, focus, onglet actif et cases ; `--jules-action-doux` `#E6ECDC` + `--jules-action-doux-texte` `#2F4429` remplacent le poudre pour la navigation active et les bascules enfoncées ; le terracotta devient la couleur de Jules et de l'émotion (logo, avatar, phrase d'accueil, surtitre, « nouveau »). Fond `#FAF7F0`, encre `#2A2622`, texte secondaire `#62594F`, surface douce `#F1ECE2`, pêche `#FFE2C8` ; aplats `--jules-corail-doux` `#F4A58A` et `--jules-jaune-chaud` `#F6C453`. Contrastes : voir `docs/charte-graphique.md`. Là où ce tableau et les lignes de composants ci-dessous disent « terracotta » pour une action, lire « action » (sauge).

| Token | Valeur | Rôle |
|---|---|---|
| `--jules-terracotta` | `#B5472A` | Principale : bouton primaire, liens, focus, élément actif |
| `--jules-terracotta-survol` (nouveau) | `#9C3B20` | Survol primaire |
| `--jules-terracotta-fonce` | `#7A2A14` | Pressé ; texte sur poudre |
| `--jules-poudre` | `#F6DDD3` | Secondaire doux : nav active, accent, avatar |
| `--jules-brun` | `#33261F` | Secondaire : texte, chip actif, bouton « fort » |
| `--jules-papier` / `--jules-blanc` | `#FBF6F2` / `#FFFFFF` | Fond de page / surfaces |
| `--jules-surface-2` | `#F3EEEA` | Colonnes, survol, zone de dépôt |
| `--jules-texte-2` | `#6B5A50` | **Seul** texte secondaire (légendes, aide, placeholder, en-têtes). `texte-3` devient alias de `texte-2` |
| `--jules-texte-deco` | `#9A8A80` | Décoratif seulement (jamais d'information) |
| `--jules-bordure-champ` (nouveau) | `#8C7C72` | Contour des champs, cases, boutons secondaires |
| `--jules-bordure` / `--jules-bordure-douce` | `#E2D7D0` / `#ECE4DF` | Séparateurs, bordures de cartes (décoratives) |
| `--jules-danger` / `--jules-danger-survol` (nouveau) | `#8A1F12` / `#6E170C` | Fond du bouton danger |

| Statut | Fond | Texte | Contraste texte/fond | Usage (mot ou icône obligatoire) |
|---|---|---|---|---|
| Succès | `#DDF3E6` | `#145C38` | 6,9:1 | Validée, importé, intégré |
| Attention | `#FFF0D6` | `#7A4A00` | 6,7:1 | En attente, à corriger, solde bas |
| Erreur | `#FBE4E0` | `#8A1F12` | 7,6:1 | Refusée, rejetée, accès refusé |
| Information (nouveau) | `#E3EEF8` | `#1B4668` | 8,4:1 | Info générale, aide |
| IA (inchangé) | `#ECE8F2` | `#3D3359` | 9,6:1 | « Proposé par Jules — à relire » uniquement |
| Neutre | `#F3EEEA` | `#33261F` | 12,7:1 | Brouillon, annulée, catégorie |
| Inactif (nouveau) | `#ECEAE8` | `#5C534D` | 6,3:1 | Collaborateur sorti, offre clôturée, désactivé |

Autres couples vérifiés :

| Couple | Ratio | Verdict |
|---|---|---|
| Blanc sur terracotta / survol / foncé | 5,4 / 6,9 / 9,7 | AA |
| Terracotta sur blanc / papier / surface-2 | 5,4 / 5,0 / 4,7 | AA texte |
| Terracotta sur poudre | 4,15 | **Interdit pour du texte** : utiliser `terracotta-fonce` (7,5) |
| Brun sur blanc / papier / poudre / surface-2 | 14,6 / 13,6 / 11,3 / 12,7 | AAA |
| `texte-2` sur blanc / papier / surface-2 / poudre | 6,6 / 6,1 / 5,7 / 5,1 | AA |
| Blanc sur brun ; blanc sur `danger` / `danger-survol` | 14,6 ; 9,2 / 11,7 | AAA |
| `bordure-champ` sur blanc / papier / surface-2 | 4,0 / 3,7 / 3,5 | AA non-texte (≥ 3) |
| Contour de focus terracotta sur blanc / papier / poudre | 5,4 / 5,0 / 4,15 | ≥ 3 |
| Contour de focus blanc sur brun ou terracotta | 14,6 / 5,4 | ≥ 3 |
| `texte-deco` sur blanc | 3,3 | Décoratif uniquement |

### 2.2 Typographie, rayons, ombres, espacements, densité, focus, icônes

| Domaine | Valeurs cibles |
|---|---|
| Polices | Titres et chiffres clés : Bricolage Grotesque 800 (H1, H2, chiffres). **H3 et titres de carte : Figtree 700** (sobriété). Texte : Figtree |
| Échelle (tokens `--jules-t-*`) | `t-xs` 12 (min) · `t-sm` 13 (légende) · `t-md` 14 (tableau, libellé, bouton) · `t-base` 16 (corps, champs : 16 pour éviter le zoom mobile) · `t-lg` 18 (H3) · `t-xl` 22 (H2) · `t-2xl` clamp(26–32) (H1, au lieu de 36) · `t-chiffre` 32 |
| Rayons | `--jules-radius-champ` **10** (champs, boutons, cartes Kanban, jours de calendrier) · `--jules-radius-carte` **14** · `--jules-radius-grande-carte` **16** (modale, panneau) · `--jules-radius-bandeau` **20** (Hero) · `--jules-radius-pilule` 999 (badges, puces, avatars uniquement). Interdits : 4, 6, 8, 12, 24, 28 en dur |
| Ombres | `--jules-ombre-carte` `0 1px 2px rgba(51,38,31,.06)` · `--jules-ombre-menu` (nouveau) `0 4px 12px rgba(51,38,31,.10)` (menus, toast) · `--jules-ombre-flottante` `0 12px 32px rgba(51,38,31,.16)` (modale, panneau) |
| Espacements | Échelle 4 existante + `--jules-esp-12: 48px`. Marges de page : 32 (≥ 1280), 24 (tablette), 16 (390 px). Écart entre cartes 16 ; padding de carte 20 (16 sous 1024) |
| Densité des tableaux | Ligne **48 px** (au lieu de 56), en-tête 40 px, texte 14 px, option « compact » 40 px. Sous 1024 px : cartes empilées (inchangé) |
| Focus | Contour 2 px terracotta, décalage 2 px, partout, sans exception (blanc sur fonds sombres). Aucun `outline:none` sans remplaçant |
| Icônes | **Garder `Icone.tsx`** (trait 2 px, bouts arrondis). Tailles : 16 (dans badge/bouton compact), 20 (défaut), 24 (nav mobile). Ajout éventuel de glyphes Lucide (plus, recherche, corbeille, flèche bas) sans changer le principe. Toujours `currentColor` |
| Jules dans les zones de travail | Hero d'accueil 168 → **112 px** (bureau) / 96 (mobile) ; astuce latérale repliée en une ligne + avatar 32 px ; pas de TipCard ni d'arche dans tableaux, formulaires, Kanban, entretiens, 9-box ; grand Jules réservé aux états vides, succès, erreur, connexion |

## 3. Spécification des composants

États communs : **repos · survol · focus · désactivé · erreur**. Cible tactile ≥ 44 px (36 px autorisé seulement `@media (pointer:fine)` dans un tableau).

| Composant | Taille / forme | Repos | Survol | Focus | Désactivé | Erreur | Usage |
|---|---|---|---|---|---|---|---|
| Bouton **primaire** | h 44 (48 en pleine largeur mobile), rayon 10, 14–15 px 700, padding 0 20 | fond terracotta, texte blanc | `terracotta-survol` ; pressé `terracotta-fonce` | contour standard | fond `surface-2`, texte `texte-2`, pas de curseur | — | 1 seul par écran ou carte |
| **Secondaire** | idem, bordure 1 px `bordure-champ` | fond blanc, texte brun | fond `surface-2` | standard | idem | — | actions alternatives |
| **Tertiaire** | idem sans bordure ni fond, texte terracotta, padding 0 8 | texte terracotta | `terracotta-survol` + souligné | standard | texte `texte-2` | — | Annuler, liens d'action |
| **Danger** | idem, fond `danger`, texte blanc | — | `danger-survol` | standard (décalage 2) | comme primaire | — | Refuser, Supprimer, Annuler ; toujours précédé d'une confirmation |
| Bouton icône | 44 × 44, rayon 10, bordure `bordure-champ` | blanc | `surface-2` | standard | idem | — | Fermer, basculer ; `aria-label` obligatoire |
| **Champ / liste / zone** | h 48 (zone ≥ 120), rayon 10, 16 px, bordure 1 px `bordure-champ`, libellé 14 px 600 au-dessus | blanc | bordure `brun` | contour 2 px terracotta | fond `surface-2`, texte `texte-2` | bordure `erreur-texte` + icône + message 14 px sous le champ | Libellé toujours visible ; `*` + mention « obligatoire » |
| **Case / radio / interrupteur** | boîte 22 px, zone cliquable 44, `accent-color` terracotta, bordure `bordure-champ` | | | standard | opacité non utilisée : `texte-2` | message sous le groupe | Libellé cliquable |
| **Tableau** | cadre blanc, rayon 14, bordure `bordure-douce` ; en-tête 40 px 13 px 600 `texte-2` ; ligne 48 px 14 px | séparateur `bordure-douce` | ligne `surface-2` | ligne cliquable : contour interne | ligne inactive : texte `texte-2` + badge Inactif | ligne rejetée : badge Erreur + texte | Un seul composant `Tableau` (+ `TableauInteractif`) |
| **Carte** | blanc, rayon 14, bordure `bordure-douce`, `ombre-carte`, padding 20 ; titre Figtree 700 18 | | si cliquable : bordure `bordure-champ` | standard | | | Variante « brune » : 1 par écran ; poudre : aide |
| **Badge / statut** | pilule, 13 px 700, padding 2 × 10, icône 16 facultative + **mot toujours** | couleurs §2.1 | non interactif | — | — | — | Statuts du CDC exacts ; `compte` Kanban = Badge neutre |
| **Modale** (confirmation, ≤ 560) | rayon 16, `ombre-flottante`, voile `rgba(51,38,31,.4)`, z 50 | | | focus piégé, retour au déclencheur | | | Sous 1024 px : plein écran, actions empilées |
| **Panneau latéral** | même coque que la modale : droite, 560 (760 pour entretien), fond blanc, z 50, ferme par Échap | | | idem | | | Fiche candidat, entretien |
| **Onglets** | **soulignés** : h 44, texte 15 px 600 `texte-2`, actif brun + barre 3 px terracotta | | texte brun | standard | | | Une seule famille ; défilables à 390 px |
| **Puces de filtre** | pilule h 44, bordure `bordure-champ` | blanc | `surface-2` | standard | | | Actif : fond brun, texte blanc + coche |
| **Alerte / bannière** | rayon 14, padding 16 × 20, icône + titre + texte ; couleurs de statut §2.1 ; bouton « Fermer » 44 | | | | | | **Remplace** `.erreurs`, `.avertissement`, `.bandeauFictif`, `.droitsChanges` |
| **Toast** | rayon 14, `ombre-menu`, bordure de statut + icône | | | | | | Disparaît seulement après action ou 8 s ; annoncé (`role=status`) |
| **État vide** | centré, icône 24 ou petit Jules 96, titre 18, phrase unique, 1 bouton | | | | | | Dans une carte, hauteur ≤ 240 ; plein écran seulement pour page entière |

## 4. Table de correspondance et lots

| Module | Ancien style | Nouveau token / composant |
|---|---|---|
| Global | `--jules-texte-3` ; `--jules-bordure` sur champs ; `border-radius` 4/6/8/12/24/28 px | `texte-2` ; `bordure-champ` ; `radius-champ/carte/grande-carte` |
| Global | `font-size: 11…36px` en dur ; `style={{fontSize:32}}` | `--jules-t-*`, classe `.chiffre` |
| `coquille` | `box-shadow: 0 6px 18px…` ; `.droitsChanges/.boutonCompris` ; `.deconnexion`, `.bascule` | `ombre-menu` ; `Banniere` + `Bouton` ; Bouton secondaire / bouton icône |
| `ui` | `.tableau td height 56`, `.puce`, `.onglets` pastille, repli `#6b5a50` | ligne 48 ; puces §3 ; onglets soulignés ; supprimer le repli |
| GTA (`absences`, `collaborateurs`, `tdb`, `accueil`) | `.erreurLigne`, `.erreurBloc`, `.alerte`, `.boutonLien`, `.boutonAfficher`, `.vide` | `Banniere` ; tertiaire ; `EtatVide` |
| Recrutement | `.champ .libelle .choix .zone` ; `.onglets/.onglet` ; `.voile/.panneau` ; `.tableauSimple` ; `.erreurs .avertissement .bandeauFictif` ; `.compte`, `.pastille`, `.carte` (12) | `Champ` ; `Onglets` ; coque modale/panneau ; `Tableau` ; `Banniere` ; `Badge` neutre ; carte Kanban rayon 10 |
| Talent & Performance | `s.choix` + `style={{width:'auto'}}` / `flex:1` ; `.jeton` ; `.case` ; `.defilant` (nowrap) ; `.ligneObjectif` | `Champ` avec variantes `auto` / `plein` (propriété, plus de style en ligne) ; Badge neutre ; cases 9-box rayon 10 ; `Tableau` |
| Assistant | `<input>` et `<button>` natifs, titre seul | `Champ` + `Bouton` primaire dans une `Carte` ; réponse en `Bulle` ; pas de Hero |
| Jules | Hero 168, astuce 120, arche 300 | tailles §2.2 ; interdit dans les zones de travail |

| Lot | Contenu | Livrable |
|---|---|---|
| L-A | **Tokens** : ajouter les nouveaux, aligner rayons/ombres/échelle dans `theme.css`, alias `texte-3`→`texte-2` | un seul fichier modifié |
| L-B | **Composants de base** (`ui`) : Bouton (danger), Champ (variantes), Badge (inactif, info), Onglets, Banniere, Modale/Panneau commun, EtatVide | `ui.module.css`, `base.tsx` |
| L-C | **Tableaux et formulaires** : un seul `Tableau`, tous les champs via `Champ`, suppression des `style={{…}}` | recrutement, entretiens, assistant |
| L-D | **Harmonisation par module** : table ci-dessus, GTA puis Recrutement puis Talent & Performance puis Assistant ; suppression du CSS mort | 4 lots |
| L-E | **Responsive** : 390 px, tablette 768–1023, bureau ≥ 1280 ; marges, onglets défilables, panneaux plein écran | vérification manuelle |
| L-F | **Accessibilité** : focus, contrastes (§2.1), cibles 44, lecteur d'écran sur modales | passage testeur-qa |

## 5. Critères de vérification visuelle (testeur-qa)

| # | Critère | Méthode |
|---|---|---|
| V1 | Aucune couleur hexadécimale ni `rgba` hors `theme.css` ; aucun `border-radius`/`font-size` en px hors thème | recherche dans `src/**/*.css` |
| V2 | Aucun `style={{…}}` de mise en forme (largeur, taille, marge) | recherche dans `src/**/*.tsx` |
| V3 | Un seul style de bouton primaire, secondaire, danger : même hauteur, rayon, police sur GTA, Recrutement, Entretiens, Assistant | comparer 4 écrans |
| V4 | Tous les champs : bordure visible (≥ 3:1), libellé au-dessus, focus 2 px terracotta, message d'erreur avec icône | clavier + capture |
| V5 | Tableaux : lignes 48 px, mêmes en-têtes ; à 390 px, cartes empilées avec libellés | 3 largeurs |
| V6 | Statuts : un mot ou une icône avec chaque couleur ; libellés identiques au CDC ; test en niveaux de gris | capture grisée |
| V7 | Contrastes de §2.1 respectés sur 5 écrans types (outil de contrôle de contraste) | mesure |
| V8 | Navigation clavier complète : ordre logique, focus jamais perdu, modale piégée, Échap ferme | clavier seul |
| V9 | Une seule famille d'onglets, une seule coque de modale/panneau, une seule alerte | inspection |
| V10 | Jules absent des tableaux, formulaires, Kanban, entretiens et 9-box ; Hero ≤ 112 px hors boutons d'action (amendé le 19/11/2026 : un bouton de 44 px dépasse forcément 112 px) | 5 écrans |
| V11 | Aucun scroll horizontal de page à 390 px ; cibles tactiles ≥ 44 px ; 13 pouces et tablette lisibles | émulation |
| V12 | Aucune régression fonctionnelle : mêmes parcours, mêmes droits, 9-box invisible au COLLABORATEUR | rejouer la recette |

## Refonte graphique (D-099) : composants communs ajoutés et exception unique
- **En-tête de page commun** (`EnTetePage`) : lien de retour avec icône, H1, compteur en pastille neutre hors du H1, sous-titre, 2e ligne en 13 px, actions à droite (sous le titre à 390 px). Remplace `.entete`, `.enteteListe`, `.enteteFiche`, `.entre` sur les écrans refondus.
- **Carte** : bordure `--jules-bordure-carte`, élévation 1, une seule variante d'accent (filet indigo de 4 px, « À faire maintenant »), variante « doux » pour une durée calculée. **Bouton** : tertiaire (`discret`) et tertiaire danger (`discretDanger`), bouton icône 44 px nommé (`BoutonIcone`). **Tableau** : `ColonneTableau.nombre`, en-tête teinté, trois densités. **État vide** : pastille ronde de 48 px, ou variante discrète d'une ligne. **Onglets** : compteur en pastille neutre.
- **Calendrier** : jour inclus = fond doux + trait bas de 3 px indigo ; bornes = indigo plein, texte blanc ; légende à 4 états avec forme et libellé.
- **Exception unique à « la pilule est réservée aux badges, puces et avatars »** : la **grande barre « Demande à Jules » de l'accueil** (signature de l'accueil, D-102), bordure 1 px, élévation 2, bouton d'envoi en rayon 10. La pastille ronde d'icône d'une tâche est assimilée à un avatar. Test : `tests/refonte-graphique-css.test.ts`.
