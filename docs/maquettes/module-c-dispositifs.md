# Maquette — Module « Dispositifs et pistes » (module C)

> **Statut : ABANDONNÉE le 28/12/2026 (D-673), conservée comme trace ; ne pas coder.** Seules les pistes sous la section 4 de l'entretien (RG-ENT-55, 56, 68) existent. Ancien statut : proposition ux-ui du 16/12/2026, rien n'est codé. Origine : Éloïse SCHMIT : « créer un module avec les possibilités d'outils selon l'entretien pro… ça fait tas de le faire apparaître en dessous directement… chaque interface doit être claire, fluide, épurée ». Règles : `docs/regles/module-c-entretiens.md`, section « Module Dispositifs et pistes » (RG-ENT-76 à 80, hypothèses A de Q-DISP-01 à 06, **toutes Proposées**). Existant conservé : RG-ENT-55, 56, 68 ; aucun nouveau calcul de piste, aucune synthèse RH (hors lot). Nouvel écran et changement de parcours = **validation humaine** avant le code (CLAUDE.md §7).
> Lu avant conception : `docs/charte-graphique.md`, `docs/maquettes/design-system.md` (palette A indigo, statuts toujours couleur + mot, tokens `--jules-*`), `docs/maquettes/messages-tutoiement.md`.

## 1. Ce qui ne va pas aujourd'hui

Sous les souhaits (section 4 de l'entretien), `PistesSouhaits` empile : pistes retenues en cartes avec menu de suivi, puis « Voir des pistes pour y arriver (N) » avec des cartes qui contiennent chacune une phrase, un « Pourquoi cette piste ? » et deux boutons. Dans un formulaire déjà long, c'est **un second écran collé sous le premier**. Et la personne n'a **aucun endroit** pour suivre ses pistes une fois l'entretien signé, ni pour comprendre ce qu'est un dispositif.

**Principe retenu** : l'entretien reste un formulaire ; les dispositifs vivent dans **une page à eux**, atteignable en un clic depuis l'entretien et depuis les onglets.

## 2. Deux emplacements possibles

| | **A. Onglet « Dispositifs » dans Entretiens et performance** | **B. Entrée de menu « Outils & dispositifs »** |
|---|---|---|
| Clics depuis l'accueil | 2 (Entretiens → Dispositifs) ; 1 depuis l'entretien (lien « Voir mes pistes ») | 1 depuis le menu ; 1 depuis l'entretien |
| Écrans ajoutés | 1 onglet (catalogue + Mes pistes dans le même écran) | 1 entrée de menu + 2 pages |
| Cohérence | Même famille que « Mes entretiens », « Talents » : même barre d'onglets, mêmes composants | Entrée de menu de plus : le menu est déjà chargé |
| Risque | RH : passe de 6 à 7 onglets (voir question U-03) | Objectif −20 à 30 % d'écrans non tenu ; un 3e « module » à recetter avant le gel du 10/01/2027 |
| Soutenance | Montre un **parcours** (souhait → piste → suivi), pas une page de plus | Plus visible, mais moins lié à l'entretien |

**Recommandation : A.** Un seul nouvel onglet, aucune entrée de menu, et le lien depuis l'entretien garantit qu'on ne perd pas le fil.

## 3. Parcours par rôle

**COLLABORATEUR (vue Collaborateur seulement, comme « Mes entretiens », RG-ENT-28)**
1. Il remplit son souhait en section 4. Sous le souhait, **une seule ligne** : « 3 pistes pour ton souhait · **Voir mes pistes** ».
2. Le lien ouvre une **fenêtre** (même composant que l'aperçu du manager) avec les pistes à retenir (voir 6) : il ne quitte pas l'entretien (CDC §8 : entretien complet sans quitter l'interface).
3. Plus tard, l'onglet **Dispositifs** → pastilles **Mes pistes | Catalogue**. Il passe une piste de « À lancer » à « En cours » en un clic, même après la signature.

**MANAGER (évaluateur)**
1. Dans l'entretien : la même ligne « 3 pistes pour son souhait · **Voir les pistes** » ; la fenêtre lui permet de **retenir ou retirer** une piste pendant la discussion (RG-ENT-56) mais **pas de changer le suivi** (réservé à la personne).
2. Onglet **Dispositifs** : catalogue seul (pas de « Mes pistes », comme « Mes entretiens » n'existe pas en vue Manager).

**RH_ADMIN (vue RH)**
1. Onglet **Dispositifs** : catalogue en lecture (l'édition reste RG-ENT-57, non codée).
2. Dans un entretien : lecture des pistes retenues (ligne compacte, sans l'écart de compétences).

## 4. Écran « Dispositifs »

```
Entretiens et performance
[ Mes entretiens ] [ Dispositifs ]                       ← onglets (pastille segmentée existante)

Dispositifs                                              ← H2
Les aides et parcours possibles pour avancer dans ton métier.   ← 1 phrase, légende

( Mes pistes · 2 )  ( Catalogue · 13 )                   ← Puces (composant existant), « Mes pistes » seulement en vue Collaborateur

… contenu de la pastille …
```
- Pastille par défaut : **Mes pistes** si la personne a au moins une piste retenue, sinon **Catalogue**.
- Manager et RH : pas de pastilles, directement le catalogue.

## 5. Catalogue (13 fiches, lisible par tous)

```
[ Chercher un dispositif…           ]                    ← Champ type="search", insensible aux accents

┌ Compte personnel de formation (CPF) ┐ ┌ VAE ┐ ┌ Bilan de compétences ┐     ← grille de cartes
│ Financer une formation certifiante  │
│ avec les droits acquis.             │
│ [Dispositif officiel]               │                  ← Badge info ; « Dispositif interne » en Badge neutre, jamais la couleur seule
│                          Voir la fiche ▾ │
└──────────────────────────────────────┘
```
**Une carte = un titre, une phrase, un badge.** La fiche complète s'ouvre **dans la carte** (déplie, `details`), jamais dans une nouvelle page :

```
Compte personnel de formation (CPF)
  À quoi ça sert      Financer une formation certifiante avec tes droits acquis.
  Pour qui            Tout salarié, à son initiative.
  Conditions          • …  • …  (3 lignes au plus)
  Comment faire       1. … 2. … 3. …
  [ Ouvrir le site officiel ↗ ]      Informations générales, à vérifier auprès de l'organisme. Vérifié le 16/12/2026.
```
- **4 blocs courts** (RG-ENT-76) ; un seul lien externe (nouvelle fenêtre, `rel="noopener noreferrer"`, libellé « Ouvrir le site officiel »). Dispositif interne : à la place du lien, « Dispositif interne : conditions à définir avec la RH. » (aucun lien mort).
- Mentions de prudence en légende : « Informations générales, à vérifier auprès de l'organisme » (RG-ENT-79).
- Dispositif de **mobilité interne** : lien interne « Voir les offres ouvertes » (`/recrutement/offres`).
- Aucune fiche n'affiche de montant ni de droit personnel.

## 6. « Mes pistes » (vue Collaborateur)

Trois groupes, **un seul à la fois à l'écran sur mobile**, trois colonnes sur 13 pouces :

```
À lancer · 1            En cours · 1               Fait · 0
┌──────────────┐        ┌──────────────┐           (« Rien ici pour l'instant »)
│ Tutorat      │        │ CPF          │
│ Entretien annuel 2026│ │ Entretien annuel 2026   │
│ Mis à jour le 04/01/2027│                          │
│ ( À lancer | En cours | Fait )   ← 3 boutons radio, un clic │
│ Voir la fiche                                      │
└──────────────┘        └──────────────┘
```
- **Suivi = 3 boutons radio** (groupe `role="radiogroup"` avec libellé « Suivi de CPF ») plutôt qu'une liste déroulante : un clic au lieu de deux, état visible. L'état courant est **lu** (mot + coche), pas seulement coloré.
- Le changement est enregistré **tout de suite** avec « Enregistré » en `aria-live="polite"` ; en cas d'échec, le bouton revient à l'état précédent et un message dit quoi faire.
- Après la signature, le suivi reste modifiable ; légende discrète : « Ton entretien signé n'est pas modifié : seul ton suivi évolue. » (RG-ENT-78).
- Sous les trois groupes : **« Idées pour ton souhait »** (≤ 4 cartes, **repliées par défaut** comme aujourd'hui, D-459) : nom, « Pourquoi cette piste ? » en une ligne, bouton **« Retenir »** actif **seulement si l'entretien d'origine est encore ouvert** ; sinon texte « À aborder à ton prochain entretien » (RG-ENT-56 inchangée : voir question U-01).

**États**
| État | Affichage |
|---|---|
| Aucun souhait enregistré | `EtatVide` : « Aucune piste pour l'instant » / « Dis ce que tu souhaites lors de ton prochain entretien : Jules te proposera des pistes ici. » + lien « Voir le catalogue ». *(Seule mention de Jules.)* |
| Souhait « Je ne m'exprime pas » | « Tu n'as pas choisi de souhait. Tu peux quand même explorer le catalogue. » |
| Chargement | squelette de 3 cartes (texte « Chargement de tes pistes… ») |
| Erreur de lecture | Bannière : « Oups, tes pistes ne se sont pas chargées. Recharge la page ; si ça continue, préviens la RH. » |
| Suivi enregistré | « Enregistré. » (discret, 3 s) |
| Entretien annulé | les pistes de cet entretien ne sont plus listées (RG-ENT-78) |

## 7. Dans l'entretien (section 4) : remplacer le bloc par une ligne

| Qui | Ligne sous les souhaits | Au clic |
|---|---|---|
| COLLABORATEUR | « 3 pistes pour ton souhait · Voir mes pistes » (ou « 2 retenues · 2 proposées ») | Fenêtre avec pistes retenues (suivi + Retirer) et pistes proposées (« Pourquoi cette piste ? », Retenir) |
| MANAGER évaluateur | « 3 pistes pour son souhait · Voir les pistes » | Même fenêtre ; Retenir/Retirer oui, suivi en lecture (badge) |
| RH_ADMIN | « Pistes retenues : CPF, Tutorat » (texte, pas de lien d'action) | — |
| Aucune piste ni souhait | **rien** (aucune ligne vide) | — |

La fenêtre réutilise le composant d'aperçu (fermeture par Échap, clic extérieur et bouton « Fermer »). Après « Vu et pris connaissance », elle est en lecture seule (sauf le suivi de la personne).

## 8. Libellés et messages (tutoiement)

| Où | Libellé |
|---|---|
| Onglet | « Dispositifs » |
| Pastilles | « Mes pistes (n) », « Catalogue (13) » |
| Recherche | « Chercher un dispositif… » ; aucun résultat : « Aucun dispositif ne correspond. Essaie un autre mot, par exemple « formation » ou « mobilité ». » |
| Suivi | « À lancer », « En cours », « Fait » |
| Badges | « Dispositif officiel », « Dispositif interne » |
| Retenir | « Retenir » / « Piste retenue » ; Retirer : « Retirer » |
| Refus de retenir (entretien signé) | « Cet entretien est signé : tu ne peux plus retenir de piste. Parles-en à ton prochain entretien. » |
| Accès refusé (URL d'un tiers) | `AccesRefuse` : « Cette page n'est pas pour toi. Tu peux consulter tes propres pistes et le catalogue. » |
| Erreur d'enregistrement | « Oups, ton suivi n'a pas été enregistré. Vérifie ta connexion, puis réessaie. » |

## 9. Responsive

- **13 pouces** : catalogue en 3 colonnes de cartes ; Mes pistes en 3 colonnes de suivi.
- **Tablette** : catalogue en 2 colonnes ; Mes pistes en 3 groupes empilés (une carte par ligne).
- **Mobile** : 1 colonne ; la recherche reste en haut, les groupes de suivi en pastilles (« À lancer (1) » …) qui affichent un groupe à la fois.
- Cibles tactiles ≥ 44 px ; aucune largeur fixe en pixels (tokens `--jules-esp-*`).

## 10. Accessibilité

- Statut du suivi et type de dispositif : **toujours un mot** (+ icône), jamais la couleur seule.
- Cartes dépliables : `details/summary` natifs (clavier : Entrée / Espace). Fenêtre : focus piégé, retour du focus sur le lien d'origine, `aria-labelledby`.
- Groupe radio : flèches du clavier, libellé « Suivi de <dispositif> ».
- Lien externe : « Ouvrir le site officiel (nouvelle fenêtre) » dans l'étiquette accessible.

## 11. Sélecteurs stables pour les tests E2E

- Onglet : lien « Dispositifs » dans `nav[aria-label="Entretiens"]` (à confirmer avec `OngletsEntretiens`) ; titre `heading level 2 « Dispositifs »`.
- Pastilles : `button` ou lien « Mes pistes » / « Catalogue » avec `aria-pressed`.
- Recherche : `searchbox « Chercher un dispositif »`.
- Fiches : `region` par carte `aria-label="Fiche CPF"` ; bouton « Voir la fiche » ; lien « Ouvrir le site officiel ».
- Suivi : `radiogroup « Suivi de CPF »` avec radios « À lancer », « En cours », « Fait » ; message `status « Enregistré. »`.
- Entretien : lien « Voir mes pistes » / « Voir les pistes » ; fenêtre `dialog « Pistes pour tes souhaits »` ; boutons « Retenir », « Retirer », « Fermer ».
- Rôles : un manager ne voit **jamais** « Mes pistes » ni le radiogroup de suivi ; un collaborateur ne voit **jamais** la 9-box ni un potentiel sur ces pages.

## 12. Fichiers du module C à modifier (au moment du code, après validation)

- `src/lib/entretiens/onglets.ts` : ajouter `"dispositifs"` (tous rôles ; « Mes pistes » seulement vue Collaborateur).
- `src/components/entretiens/OngletsEntretiens.tsx` : nouvel `OngletId` et libellé.
- `src/app/(app)/entretiens/page.tsx` : branche `onglet === "dispositifs"` (lecture serveur des pistes de la personne, droits relus).
- Nouveaux composants : `CatalogueDispositifs.tsx`, `MesPistes.tsx`, `FenetrePistes.tsx` ; styles dans `entretiens.module.css` (tokens uniquement).
- `src/components/entretiens/PistesSouhaits.tsx` : devient le contenu de `FenetrePistes` ; `PanneauEntretien.tsx` : remplacer le bloc par la ligne (7).
- `src/lib/entretiens/dispositifs.ts` : enrichir les 13 fiches (usage, public, conditions, démarche, date de vérification, type officiel/interne).
- Pas de fichier hors module C ; aucune modification de la navigation générale.

## 13. Questions pour l'équipe

- **U-01 — Retenir hors entretien ouvert ?** Aujourd'hui on ne retient qu'avant « Vu et pris connaissance » (RG-ENT-56). Dans « Mes pistes », les « Idées pour ton souhait » issues d'un entretien déjà signé : **A.** lecture seule, « À aborder à ton prochain entretien » (recommandé, aucune règle nouvelle) ; B. permettre de retenir hors entretien (**nouvelle règle**, à instruire par rh-metier).
- **U-02 — Retenir/Retirer dans l'entretien** : **A.** via la fenêtre « Voir les pistes » (recommandé : l'évaluateur en a besoin pendant la discussion) ; B. seulement dans « Mes pistes » (l'évaluateur ne pourrait plus retenir).
- **U-03 — Onglets de la RH** : elle passe à 7 onglets avec « Dispositifs ». **A.** accepter (recommandé : un seul clic de plus, catalogue en lecture) ; B. ne donner le catalogue qu'au collaborateur et au manager et le retirer à la RH (la RH l'éditera plus tard avec RG-ENT-57).
- **U-04 — Recherche** dans le catalogue : **A.** oui, simple recherche par nom (recommandé, 13 fiches seulement) ; B. pas de recherche, liste seule.
- **U-05 — Libellé de l'onglet** : « Dispositifs » (recommandé, terme du CDC et du code) ou « Boîte à outils » (terme de la demande d'origine).
