# Charte graphique — jules.

> Référence unique pour toute l'interface. Validée par l'équipe projet le 17/11/2026.
> Elle remplace la direction artistique précédente.
> Maquettes de référence : `docs/maquettes/charte-jules/` (captures PNG, à ouvrir avant de coder un écran).

> **Mise à jour du 19/11/2026 (D-087)** : pour les **tokens et les composants** (palette et statuts, échelle typographique, rayons 10/14/16/20 px avec pilule réservée aux badges, puces et avatars, ombres, espacements, boutons, champs, tableaux, onglets, alertes, panneaux), la référence est **`docs/maquettes/design-system.md`**, qui prévaut sur les valeurs ci-dessous en cas de différence. L'identité « jules. » (terracotta, nom, mascotte) est inchangée. Slogan : *Trouve-toi un Jules. L'assistant RH sur qui compter.*

---

## Palette A « Indigo ardoise » (D-102, 20/11/2026) : prévaut sur la palette « Sauge & corail » ci-dessous

La couleur de travail passe du sauge à l'indigo ardoise (le sauge et le rouge de danger virent au même brun en protanopie et deutéranopie ; le bleu reste distinct). Seules les variables de `src/app/theme.css` ont changé ; le corail de Jules, le vert de succès, le rouge de danger et l'ambre sont inchangés.

| Variable | Valeur | Usage |
|---|---|---|
| `--jules-action` | `#3F4C8C` | Boutons principaux, liens, focus (contour 2 px), onglet actif, cases, **halo « Y aller »** |
| `--jules-action-survol` / `--jules-action-fonce` | `#323E75` / `#27305C` | Survol, pressé |
| `--jules-action-doux` / `--jules-action-doux-texte` | `#E4E8F5` / `#27305C` | Navigation active, bascules enfoncées ; texte dessus (renommées le 20/11/2026 : anciennement `--jules-sauge-doux` et `--jules-sauge-texte`) |
| `--jules-halo` | `var(--jules-action)` | Halo de l'accompagnement (3 px) |

Navigation active : fond `#E4E8F5`, texte `#27305C`, **barre de 3 px** `#3F4C8C` (le fond doux seul n'atteint pas 3:1 contre la crème), `aria-current`. Contrastes mesurés par `docs/recette/scripts/passe-graphique-contrastes-palette.js` (WCAG 2.1) : blanc sur action 8,00:1 (survol 10,09 ; pressé 12,62) ; action sur blanc 8,00, sur crème 7,48, sur surface-2 6,80, sur fond doux 6,54 (focus, composants : seuil 3, tous OK) ; aucun échec. Halo sur les 3 surfaces : 7,48 (crème), 6,80 (surface douce), 8,00 (blanc). Captures avant / après : `docs/recette/preuves/palette-a-avant-*.png` et `palette-a-apres-*.png`. Les lignes « sauge » plus bas sont conservées pour l'historique : lire « action indigo » pour la couleur de travail.

## Palette « Sauge & corail » (D-094, mise à jour du 19/11/2026)

**Cette section prévaut sur les valeurs plus bas** (couleur d'action, fond, encre). Règle : **le corail/terracotta est la couleur de Jules et de l'émotion** (point du logo, avatar, phrase d'accueil, surtitres, pastille « nouveau », panneau de connexion, barre de progression) ; **le vert sauge est la couleur du travail** (boutons, liens, focus, navigation active, cases, onglet actif, graphiques).

| Token | Valeur | Usage |
|---|---|---|
| `--jules-action` | `#4F6B49` | Boutons principaux, liens, focus, onglet actif, cases |
| `--jules-action-survol` / `--jules-action-fonce` | `#405839` / `#2F4429` | Survol / pressé |
| `--jules-action-doux` / `--jules-action-doux-texte` | `#E6ECDC` / `#2F4429` | Navigation active, bascules enfoncées ; texte dessus |
| `--jules-papier` | `#FAF7F0` | Fond de page (crème) |
| `--jules-surface-2` | `#F1ECE2` | Zones douces, survol |
| `--jules-brun` | `#2A2622` | Encre (texte) |
| `--jules-texte-2` | `#62594F` | Texte secondaire |
| `--jules-peche` / `--jules-corail-doux` / `--jules-jaune-chaud` | `#FFE2C8` / `#F4A58A` / `#F6C453` | Aplats seulement (jamais de texte corail doux sur crème ; encre sur jaune) |

Écart avec la recommandation (`docs/produit/jules-experience-2.0.md`) : le sauge proposé `#4A6B5A` avait la **même teinte (149°)** que le vert de succès (147°) ; il est décalé vers l'olive (`#4F6B49`, 109°) et le sauge doux aussi (`#E6ECDC`). Les statuts gardent leurs couleurs, leur icône et leur mot. Pas de mode sombre dans l'application. Contrastes mesurés (formule WCAG 2.1, `docs/recette/scripts/passe-graphique-contrastes-palette.js`) : blanc sur action 5,95:1 (survol 7,86 ; pressé 10,61) ; action sur blanc 5,95, sur crème 5,56, sur surface-2 5,05 ; action-doux-texte sur sauge doux 8,79 ; encre sur crème 14,03 ; texte-2 sur crème 6,41 et sur surface-2 5,83 ; terracotta sur crème 5,03 ; focus sauge sur toutes les surfaces ≥ 4,93 (seuil 3).

## 1. Positionnement

- **Nom du produit** : `jules.` (toujours en minuscules, avec le point final en couleur poudré ou terracotta).
- **Slogan** : *Trouve-toi un Jules. L'assistant RH sur qui compter.* (D-052 ; remplace « Jules s'occupe de l'admin. Toi, des humains. »)
- **Accroches secondaires** : « Dis bonjour à Jules. » · « Jules te rappelle, tu décides. » · « Moins de saisie, plus d'humain. »
- **Promesse** : un SIRH rapide et efficace qui prend en charge les tâches opérationnelles (congés, import, rappels, préparation des entretiens) pour que les RH et les managers gardent leur temps pour la stratégie et les personnes.
- **Inspirations d'usage** : applis du quotidien. Notion (sobriété, blocs), Instagram (stories, avatars ronds), TikTok (feed de cartes courtes), Google Agenda (créneaux, calendrier). **Pas** l'esthétique « logiciel RH d'entreprise » grise et dense.

---

## 2. Couleurs

### 2.1 Palette principale

| Token | Hex | Usage |
|---|---|---|
| `--jules-terracotta` | `#B5472A` | Couleur de marque : boutons principaux, liens, éléments actifs, panneau de connexion |
| `--jules-terracotta-fonce` | `#7A2A14` | Survol / pressé des boutons et liens, texte sur fond poudré |
| `--jules-poudre` | `#F6DDD3` | Fonds d'accent doux, avatar de Jules, badges, bandeaux d'info |
| `--jules-brun` | `#33261F` | Texte principal, fonds sombres (cartes « mise en avant ») |
| `--jules-papier` | `#FBF6F2` | Fond de page de l'application |
| `--jules-blanc` | `#FFFFFF` | Cartes, champs de formulaire, modales |
| `--jules-peche` | `#FFD9C2` | Accent ponctuel (illustrations, compteurs) — usage rare |

### 2.2 Neutres

| Token | Hex | Usage |
|---|---|---|
| `--jules-texte-2` | `#6B5A50` | Texte secondaire, sous-titres |
| `--jules-texte-3` | `#7A6A61` | Légendes, métadonnées, placeholders |
| `--jules-texte-deco` | `#9A8A80` | Décoratif uniquement (jamais pour une info utile : contraste 3,3:1) |
| `--jules-bordure` | `#E2D7D0` | Bordures de champs et de tableaux |
| `--jules-bordure-douce` | `#ECE4DF` | Séparateurs, bordures de cartes |
| `--jules-surface-2` | `#F3EEEA` | Fond de ligne survolée, zone de dépôt, onglets inactifs |

### 2.3 Statuts (toujours couleur **+ texte ou icône**, jamais la couleur seule)

| Statut | Fond | Texte | Exemples |
|---|---|---|---|
| Succès | `#DDF3E6` | `#145C38` | Congé validé, import réussi, intégré |
| Attention | `#FFF0D6` | `#7A4A00` | En attente, solde bas, ligne d'import à corriger |
| Erreur | `#FBE4E0` | `#8A1F12` | Refusé, ligne rejetée, accès refusé |
| Info / IA | `#ECE8F2` | `#3D3359` | Contenu proposé par Jules à relire, aide à la décision |

### 2.4 Contrastes vérifiés (WCAG AA)

- Blanc sur terracotta : 5,4:1 ✅ · Terracotta sur papier : 5,0:1 ✅ · Brun sur papier : 13,6:1 ✅
- `#7A6A61` sur papier : 4,8:1 ✅ · Tous les couples de statuts : > 6,6:1 ✅
- ⚠️ Poudré sur terracotta : 4,15:1 → **uniquement pour du texte ≥ 24 px ou gras ≥ 19 px** (ex. le point du logo).

### 2.5 Tokens prêts à l'emploi

```css
:root {
  --jules-terracotta: #B5472A;
  --jules-terracotta-fonce: #7A2A14;
  --jules-poudre: #F6DDD3;
  --jules-brun: #33261F;
  --jules-papier: #FBF6F2;
  --jules-blanc: #FFFFFF;
  --jules-peche: #FFD9C2;
  --jules-texte-2: #6B5A50;
  --jules-texte-3: #7A6A61;
  --jules-texte-deco: #9A8A80;
  --jules-bordure: #E2D7D0;
  --jules-bordure-douce: #ECE4DF;
  --jules-surface-2: #F3EEEA;
  --jules-succes-fond: #DDF3E6;  --jules-succes-texte: #145C38;
  --jules-attention-fond: #FFF0D6; --jules-attention-texte: #7A4A00;
  --jules-erreur-fond: #FBE4E0;  --jules-erreur-texte: #8A1F12;
  --jules-info-fond: #ECE8F2;    --jules-info-texte: #3D3359;

  --jules-font-titre: 'Bricolage Grotesque', system-ui, sans-serif;
  --jules-font-texte: 'Figtree', system-ui, sans-serif;

  --jules-radius-champ: 12px;
  --jules-radius-carte: 20px;
  --jules-radius-grande-carte: 24px;
  --jules-radius-pilule: 999px;

  --jules-ombre-carte: 0 1px 2px rgba(51, 38, 31, 0.06);
  --jules-ombre-flottante: 0 12px 32px rgba(51, 38, 31, 0.12);
}
```

Si le projet utilise Tailwind, reprendre ces valeurs dans `theme.extend` (couleurs `jules.*`, `fontFamily.titre` / `fontFamily.texte`, `borderRadius`) plutôt que d'utiliser les couleurs par défaut de Tailwind.

---

## 3. Typographie

Deux polices Google Fonts, chargées via `next/font/google` (pas de lien externe bloquant).

| Rôle | Police | Graisse | Taille | Interlignage | Lettrage |
|---|---|---|---|---|---|
| Logo `jules.` | Bricolage Grotesque | 800 | 32 px (app) / 56 px (connexion) | 1 | -1 à -2 px |
| Titre de page (H1) | Bricolage Grotesque | 800 | 34–38 px | 1,05 | -1 px |
| Titre de section (H2) | Bricolage Grotesque | 800 | 22–26 px | 1,15 | -0,5 px |
| Titre de carte (H3) | Bricolage Grotesque | 600–800 | 18–20 px | 1,2 | 0 |
| Texte courant | Figtree | 400 | 15–16 px | 1,5 | 0 |
| Libellés, boutons | Figtree | 500–700 | 14–15 px | 1,2 | 0 |
| Légendes, métadonnées | Figtree | 400 | 12–13 px | 1,4 | 0 |
| Surtitre (eyebrow) | Figtree | 700 | 12–14 px, MAJUSCULES | 1 | +1 px |

Règles :
- Pas de texte de contenu en dessous de 12 px.
- Les chiffres clés (soldes de congés, compteurs) en Bricolage Grotesque 800.
- Pas d'italique, pas de soulignement hors liens.

---

## 4. Formes, espacements, composants

**Grille d'espacement** : multiples de 4 px (4, 8, 12, 16, 20, 24, 32, 40, 56). Marges de page desktop : 40–56 px. Mobile : 16–20 px.

| Composant | Règles |
|---|---|
| **Bouton principal** | Fond terracotta, texte blanc 15 px gras, forme pilule, hauteur 44–52 px. Survol : terracotta foncé. Un seul par écran ou par carte. |
| **Bouton secondaire** | Fond blanc, bordure `--jules-bordure`, texte brun, pilule. |
| **Bouton discret** | Texte terracotta seul, sans fond. |
| **Champ de formulaire** | Fond blanc, bordure 1 px `--jules-bordure`, rayon 12 px, hauteur 48 px, libellé au-dessus (jamais seulement un placeholder). Focus : contour 2 px terracotta. Erreur : bordure + message en `--jules-erreur-texte` sous le champ. |
| **Carte** | Fond blanc, rayon 20 px, bordure `--jules-bordure-douce` ou ombre très légère, padding 20–24 px. |
| **Carte mise en avant** | Fond brun `#33261F`, texte blanc (ex. nouveau candidat dans les rappels). |
| **Badge / pastille de statut** | Pilule, 12–13 px gras, couleurs de statut §2.3. |
| **Avatar** | Rond. Personnes : initiales sur fond poudré, texte terracotta foncé. Jules : `jules-tete-joie.webp`. |
| **Stories** (tableau de bord) | Rangée d'avatars ronds 56–64 px avec anneau terracotta pour « nouveau » — inspiration Instagram. |
| **Bulle de Jules** | Fond blanc, rayon `20px 20px 20px 6px` (pointe en bas à gauche), texte brun 15–16 px. |
| **Tableau** | En-têtes 12–13 px gris `--jules-texte-3`, lignes 56 px, séparateurs `--jules-bordure-douce`, survol `--jules-surface-2`. Pas de grilles lourdes. |
| **Kanban recrutement** | Colonnes sur fond `--jules-surface-2`, cartes blanches rayon 20 px. Colonnes : Nouveau → Présélectionné → Entretien planifié → Offre envoyée → Intégré / Refusé. |
| **Navigation desktop** | Barre latérale claire : logo en haut, liens 15 px, élément actif sur fond poudré + texte terracotta foncé. |
| **Navigation mobile** | Barre en bas, 4 entrées (Accueil, Agenda, Équipe, Moi), icône + libellé, active en terracotta. |
| **Icônes** | Trait 2 px, bouts arrondis, 20–24 px (style Lucide). Pas d'icônes pleines multicolores. |

---

## 5. La mascotte Jules

### 5.1 Fichiers (dans `public/jules/`)

| Fichier | Pose | Où l'utiliser |
|---|---|---|
| `jules-coucou.webp` | Fait coucou | Écran de connexion, premier lancement |
| `jules-presente.webp` | Montre quelque chose de la main | Nouveauté, visite guidée |
| `jules-officiel.webp` | Index levé, classeur rouge | Astuce, conseil, pose de référence |
| `jules-ordi.webp` | Tape sur un ordinateur | Import CSV en cours, calcul |
| `jules-reflechit.webp` | Main au menton | Chargement, recherche, aucun résultat |
| `jules-bravo.webp` | Saute de joie | Succès : congé validé, import réussi |
| `jules-tete-joie.webp` | Tête souriante | Avatar dans les messages, rappels, notifications |
| `jules-tete-oups.webp` | Tête gênée | Erreur, accès refusé (403), page introuvable |

Images détourées (fond transparent), à afficher sur fond clair (papier, blanc ou poudré). Sur fond foncé, un léger liseré peut apparaître : à éviter.

### 5.2 Règles d'utilisation

Jules est **présent sur chaque écran**, mais toujours à un endroit précis et avec une pose qui correspond au moment. Cinq formats, à créer comme composants réutilisables :

| Composant | Format | Où | Pose |
|---|---|---|---|
| `JulesAvatar` | Rond 36–64 px, fond poudré, `jules-tete-joie` | Bulles de message, rappels, stories, en-tête mobile | Tête souriante |
| `JulesHero` | Bandeau poudré rayon 28 px, texte à gauche, Jules en buste à droite (image plus haute que le bandeau, coupée en bas) | Haut du tableau de bord (desktop et mobile) : « Salut Sophie ! » | Coucou |
| `JulesSidebarTip` | Carte poudré en bas de la barre latérale : titre + 1 phrase + Jules en buste coupé en bas | Toutes les pages desktop. Contenu adapté à la page (astuce, nouveauté, rappel de règle) | Astuce / ordi / présente / réfléchit |
| `JulesTipCard` | Carte blanche (ou violette Info/IA si c'est un contenu proposé par l'IA) : Jules en buste dans une arche à gauche + titre + texte + 1 ou 2 boutons | Sous une liste ou un tableau, pour une suggestion de Jules (fins de CDD, nouvelles candidatures) | Astuce / présente |
| `JulesState` | Arche poudré pleine hauteur (`border-radius: 999px 999px 24px 24px`), Jules en pied calé en bas, titre + texte + bouton | Chargement, écran vide, succès, nouveauté, erreur (voir maquette 10) | Réfléchit / ordi / bravo / présente / tête gênée |

Règles :
- **Un seul grand Jules par écran** (Hero, TipCard ou State). L'avatar et la carte de la barre latérale ne comptent pas.
- Technique du **buste** : conteneur `overflow: hidden`, image en position absolue, hauteur ≈ 2 à 2,5 fois celle du conteneur, centrée horizontalement et calée en haut.
- Dans une bulle de calcul (ex. poser un congé), Jules en buste à côté de la bulle, pose ordi : « J'ai fait le calcul… ».
- Ne jamais déformer, recolorer, recadrer le corps, ni ajouter d'accessoire non validé.
- `alt` obligatoire et descriptif (ex. `alt="Jules, la mascotte, qui fait coucou"`).
- **Jules n'apparaît jamais** sur : la grille 9-box, les salaires, les écrans de notation, les données sensibles.
- Poses à venir (non livrées) : « Bonnes vacances » (congés) et « Tout est calme » (écran vide). En attendant, utiliser `jules-ordi.webp` pour les écrans vides et `jules-reflechit.webp` pour le chargement.

### 5.3 Personnalisation (bonus, hors MVP)

Chaque collaborateur pourra choisir un accessoire pour son Jules (bonnet, casque audio, badge « Nouveau », valise, mug, chapeau de fête). Optionnel, désactivable, aucun accessoire lié à la santé, la religion ou la politique, jamais sur les écrans d'erreur ou d'entretien. Ne pas développer sans validation.

---

## 6. Ton et microcopie

- **Tutoiement** partout, phrases courtes, humour léger, jamais sur un sujet sensible.
- Jules **parle à la première personne** dans les bulles et rappels : « Je t'ai préparé la fiche de Tom. »
- Jules **prévient et explique**, il ne décide pas : « Jules te rappelle, tu décides. »

| ✅ Oui | ❌ Non |
|---|---|
| « Hey Sophie, 3 demandes de congés t'attendent. On s'en occupe ? » | « Veuillez traiter les demandes en attente de validation. » |
| « Oups, cette fiche n'est pas pour toi. » | « Erreur 403 : accès non autorisé. » (seul) |
| « Import terminé : 47 lignes ajoutées, 3 à corriger. » | « Traitement effectué avec succès. » |
| « Ton solde : 12 jours de CP. » | « Solde CP disponible : 12,00 j » |

Messages d'erreur : dire **ce qui s'est passé + quoi faire**. Le code technique (403, ligne 12…) peut figurer en petit en dessous.

---

## 7. IA, RGPD et confiance : règles visuelles obligatoires

Ces règles viennent des agents `rgpd-securite` et `rh-metier` et ne sont pas négociables :

1. **Tout contenu proposé par Jules / l'IA** (compte rendu, champs pré-remplis, questions suggérées) est affiché avec le style Info / IA (§2.3) et la mention **« Proposé par Jules — à relire »**. L'humain valide explicitement.
2. Le **pourcentage de correspondance candidat** est toujours libellé **« aide à la décision, c'est toi qui choisis »**. Jamais de classement automatique ni de tri par défaut sur ce score (AI Act : usage à haut risque, supervision humaine).
3. **Jules ne note jamais** : aucune note, étoile ou évaluation générée automatiquement.
4. Mention de conservation des données candidats visible sur la fiche candidat (2 ans, CNIL).
5. La grille **9-box** n'est jamais visible par un profil COLLABORATEUR.
6. Pied de page de démo : « Projet M2 SIRH 2026-2027 · données fictives ».

---

## 8. Écrans de référence

Captures dans `docs/maquettes/charte-jules/` :

| Fichier | Écran | Profil |
|---|---|---|
| `00-identite.png` | Planche d'identité (logo, palette, typo, ton) | — |
| `01-connexion.png` | Connexion : panneau terracotta + Jules coucou, formulaire à droite | Tous |
| `02-tableau-de-bord-manager.png` | Bandeau « Salut Sophie ! » avec Jules, stories équipe, « Jules te rappelle », agenda de la semaine | MANAGER |
| `03-rappels-mobile.png` | Bandeau Jules + fil de rappels type messagerie (390 px) | MANAGER |
| `04-entretien-annuel.png` | Entretien en direct : CR, questions suggérées, grille pré-remplie à relire | MANAGER |
| `05-recrutement.png` | Kanban + fiche candidat, % d'aide à la décision, créneaux | RH_ADMIN |
| `06-import-csv.png` | Dépôt du CSV + rapport d'import | RH_ADMIN |
| `07-collaborateurs.png` | Liste des collaborateurs, filtres, statuts | RH_ADMIN |
| `08-poser-un-conge-mobile.png` | Poser un congé en jours ouvrés, solde (390 px) | COLLABORATEUR |
| `09-acces-refuse.png` | Erreur 403 avec Jules gêné | Tous |
| `10-etats-chargement-vide-succes.png` | Les 4 états avec Jules en grand : chargement, vide, succès, nouveauté | Tous |
| `11` à `13` | Mascotte : fiche, poses, personnalisation | — |

Les maquettes montrent l'intention (hiérarchie, ambiance, composants). Les données, libellés métier et règles de gestion restent ceux du cahier des charges et de `docs/regles/`.

---

## 9. Responsive et accessibilité

- Desktop d'abord pour les écrans RH / manager (≥ 1280 px), mais tout doit rester utilisable à 390 px. Écrans collaborateur (congés) pensés **mobile d'abord**.
- Cibles tactiles ≥ 44 × 44 px.
- Focus clavier toujours visible (contour 2 px terracotta, décalage 2 px).
- Ne jamais transmettre une information par la couleur seule.
- `prefers-reduced-motion` respecté ; animations ≤ 200 ms, sobres (fondu, léger glissement).

## Refonte graphique (D-099, 20/11/2026) : ce qui change dans les jetons
Aucune fonction, aucun droit ni aucune couleur de palette ne change (palette A, corail de Jules, tiroir, bulles, barre latérale inchangés). Valeurs dans `src/app/theme.css`, spécification dans `docs/maquettes/refonte-graphique.md`.
- **Typographie** : Bricolage Grotesque et Figtree chargées en **polices variables** (toutes les graisses, même police, aucun coût). H1 700 de 24 à 30 px, H2 700 de 20 px, titre de carte 17 px 700, sous-titre 15 px 600, boutons, onglets et pastilles 600. Les chiffres clés restent en 800, avec chiffres de même largeur (`tabular-nums`).
- **Surfaces** : bordure de carte `#E4DBCF`, fond d'en-tête de tableau `#F7F4EC` (texte secondaire dessus 6,2:1). Quatre élévations (0 à plat, 1 carte, 2 carte survolée et menus, 3 modale et tiroir), toutes sur l'encre `rgba(42, 38, 34)`.
- **Espacements** : carte 24 / 20 / 16 px et section 32 / 24 / 20 px selon la largeur (≥ 1280, 768 à 1279, < 768).
- **Tableaux** : trois densités (56 tactile, 48 standard, 40 compact), nombres à droite, liens soulignés finement (1 px, 2 px au survol).
- **Icônes à la place des caractères** : `◄ ▸ ⚠ ‹ › ▲ ▼` remplacés par des icônes au trait de 2 px (`Icone.tsx`).
- **Contrastes** : script `docs/recette/scripts/passe-graphique-contrastes-palette.js`, 0 échec (texte ≥ 4,5:1, éléments d'interface ≥ 3:1).
