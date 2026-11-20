# Accueil v2 : couleur de travail, barre Jules et to-do (retour d'Elsa PAYAN)

Aucune règle métier nouvelle : tout vient de données déjà lues par l'accueil (`AFaireMaintenant`, `resumeAccueil`, import, entretiens, recrutement). Complète `accueil-copilote.md` (qui reste la référence pour les blocs non cités ici). Tutoiement partout.

## A. Changer la couleur d'action

**Problème.** Sauge `#4F6B49` (olive, 109°) et danger `#8A1F12` sont deux foncés de même luminosité : en protanopie ou deutéranopie, les deux virent au brun-jaune. Le vert de succès `#145C38` se rapproche aussi. Le bleu, lui, est préservé par ces deux daltonismes : une couleur d'action bleue reste distincte du vert (succès), du rouge (danger), de l'ambre (attente) et du corail (Jules).

Contrastes calculés à la main (formule WCAG, précision ± 0,1). Texte : 4,5:1 minimum ; composants (focus, contour, icône) : 3:1.

| Variable | A. Indigo ardoise (recommandée) | B. Bleu pétrole | C. Graphite ardoise |
|---|---|---|---|
| Action (boutons) | `#3F4C8C` | `#1F5F6B` | `#34404F` |
| Action survolée | `#323E75` | `#184C56` | `#27313E` |
| Pressé | `#27305C` | `#103A42` | `#1B232D` |
| Action douce (fond) | `#E4E8F5` | `#DDEEF0` | `#E7EAEE` |
| Texte sur fond doux | `#27305C` | `#103A42` | `#1B232D` |
| Lien | `#3F4C8C` | `#1F5F6B` | `#34404F` |
| Focus (contour 2 px) | `#3F4C8C` | `#1F5F6B` | `#34404F` |
| Navigation active | fond `#E4E8F5`, texte `#27305C`, **barre de 3 px** `#3F4C8C` | idem avec `#DDEEF0`, `#103A42`, `#1F5F6B` | idem avec `#E7EAEE`, `#1B232D`, `#34404F` |
| Blanc sur action | 8,0:1 | 7,2:1 | 10,5:1 |
| Blanc sur survol | 10,1:1 | 9,5:1 | 13,1:1 |
| Action sur crème `#FAF7F0` (lien, focus) | 7,5:1 | 6,8:1 | 9,9:1 |
| Action sur fond doux | 6,5:1 | 6,0:1 | 8,7:1 |
| Texte sur fond doux | 10,3:1 | 10,3:1 | 13,0:1 |
| Fond doux contre crème | 1,1:1 (d'où la barre ou le contour) | idem | idem |

Tout passe 4,5:1 (texte) et 3:1 (composants). Le fond doux seul n'atteint pas 3:1 contre la crème : la navigation active ne repose donc **jamais** sur lui seul (barre + gras + `aria-current`).

**Daltonisme (raisonnement, à confirmer avec un simulateur type Color Oracle sur les captures).**
- A : bleu-violet profond. Reste bleu en protanopie et deutéranopie, donc loin du vert, du rouge (devenus bruns) et de l'ambre. Réserve : à 25° de l'information (`#1B4668`, 205°) et de l'IA (`#3D3359`, 260°). Écart levé par la forme : l'action est un **aplat plein avec texte blanc**, l'information et l'IA sont des **fonds pâles avec icône et mot**.
- B : sûr côté rouge/vert, mais à 15° de l'information (205°) : confusion bouton / bandeau d'information plus probable. Moins bien que A.
- C : aucune confusion de teinte, mais le bouton principal ressemble au texte (encre) : la hiérarchie « où cliquer » faiblit.

**Recommandation : A (indigo ardoise).** Sobre, sérieux pour un outil RH, plus proche de ton idée d'ardoise/indigo, et la plus éloignée du duo rouge/vert. B est la seconde option si l'équipe préfère un ton plus chaud.

**À changer dans `src/app/theme.css` (lignes 23 à 29), rien d'autre dans le fichier** : `--jules-action`, `--jules-action-survol`, `--jules-action-fonce`, `--jules-sauge-doux`, `--jules-sauge-texte` + les commentaires des lignes 23-25 et 139 (« terracotta » devient la couleur d'action). Le lien (ligne 129) et le focus (ligne 142) lisent déjà `--jules-action` : rien à toucher. Aucune couleur sauge écrite en dur dans `src` (vérifié). Les variables gardent leur nom « sauge » : trompeur après le changement. Recommandation : les renommer ensuite en `--jules-action-doux` et `--jules-action-doux-texte` (13 usages, 8 fichiers, mécanique) ; sinon les laisser, avec un commentaire.

**Halo « Y aller ».** Il n'existe pas encore dans `src` : on le crée avec la nouvelle couleur. Variable à ajouter : `--jules-halo` = anneau plein de 3 px couleur d'action + diffusion `rgba(63, 76, 140, 0.30)` (A). Sur crème et blanc il fait 7,5:1 et 8,0:1. À mesurer sur la navigation (fond doux) et le tiroir. Le halo n'est jamais seul : la bulle de Jules dit quoi faire ; l'anneau reste fixe si `prefers-reduced-motion`.

| ID | Libellé |
|---|---|
| M-ACC-01 | Palette de travail : indigo ardoise, à valider par l'équipe |

## B. Accueil : structure

```
Bonjour Camille                                      [Jules]
Belle journée pour avancer. Voici où tu en es.
[coche] Tout est à jour            (ou : 4 tâches t'attendent)

   +----------------------------------------------------+
   | (loupe)  Demande n'importe quoi à Jules...    (->) |   grande barre, centrée
   +----------------------------------------------------+
   Par exemple : combien de jours de congés me reste-t-il ?

MES TÂCHES                       [ Par urgence | Par thème ]
À faire (3)
 [icône] Valider 2 demandes d'absence   Depuis le 12 nov.  [Valider]
 [icône] Rédiger l'entretien de Léa      Avant le 30 nov.  [Rédiger]
En cours (2)
 [icône] Campagne ouverte : 5 sur 9 signés                 [Suivre]
```

Ordre des blocs : salutation, phrase de Jules, état du jour, barre, tâches, puis agenda et cartes de contexte (inchangés).

**Barre Jules : tiroir ou chat plein centre ? Recommandation : le tiroir** (`tiroir-jules.md`), ouvert **directement en mode chat**, la question déjà envoyée. Pourquoi : (1) il existe, donc aucune nouvelle page ; (2) la to-do reste visible derrière ; (3) quand Jules propose « Y aller », la page cible s'ouvre avec le halo, ce qu'un chat plein centre empêcherait (il remplace la page) ; (4) sur téléphone, le tiroir passe déjà en plein écran. La barre n'est qu'une **porte d'entrée** : elle ne cherche pas de personne (la recherche des personnes reste la barre fine du haut, absente pour le collaborateur, règle R-11). Elle est donc visible pour les 3 rôles.

| ID | Libellé / comportement |
|---|---|
| M-ACC-02 | Titre : « Bonjour {prénom} » ; phrase de Jules : « Belle journée pour avancer. Voici où tu en es. » (variantes de `accueil-copilote.md` §8 conservées) |
| M-ACC-03 | État : « Tout est à jour » / « {n} tâches t'attendent » / « 1 tâche t'attend » (icône + mot) |
| M-ACC-04 | Barre : libellé « Demande à Jules » ; indice « Demande n'importe quoi à Jules… » ; bouton « Envoyer » ; Entrée ouvre le tiroir en chat |
| M-ACC-05 | Exemple sous la barre : une fiche existante du rôle (puces de `fiches.ts`) |
| M-ACC-06 | Barre vide + Entrée : le tiroir s'ouvre sans question, avec les exemples |

## C. Bloc « Mes tâches »

**Règles d'affichage (pas de saisie manuelle : liste calculée).**
- Deux groupes. **À faire** : une action de toi est attendue (décider, rédiger, publier, corriger). **En cours** : c'est lancé, tu suis ou tu attends quelqu'un ; rien n'est bloqué par toi.
- Chaque ligne : icône (pleine = à faire, contour = en cours), intitulé court, échéance en toutes lettres ou chiffre (« 2 demandes »), un bouton d'action (verbe), étiquette de thème. Le bouton ouvre la page cible ; si la cible a un chemin accompagné (`tiroir-jules.md` §3), il arrive avec le **halo « Y aller »** sur le bon bouton. Un seul bouton par ligne.
- Regroupement par thème (bascule « Par urgence / Par thème », par défaut urgence) : Absences, Entretiens, Recrutement, Données. Retard : icône triangle + mot « En retard ».
- 5 lignes par groupe, puis « et {n} autres » avec lien. Tri : en retard, échéance proche, puis le reste.
- Une tâche qu'un rôle ne peut pas faire n'apparaît pas (le serveur filtre par vue, comme aujourd'hui).

**Tâches types.**

| Rôle | À faire | En cours |
|---|---|---|
| RH_ADMIN | Corriger l'import : « Le dernier import a rejeté {n} lignes » [Corriger] ; Valider les demandes d'absence {n} ; Publier une offre en brouillon [Publier] ; Entretien à rédiger (évaluateur) ; Candidat à relancer [Relancer] | Campagne ouverte : {n} sur {m} signés [Suivre] ; Onboarding en cours : {n} arrivées [Voir] ; Offres ouvertes : {n} candidatures à étudier |
| MANAGER | Valider {n} demandes (plus ancienne : {date}) [Valider] ; Rédiger l'entretien de {prénom} [Rédiger] ; Étudier {n} candidatures de ton offre [Étudier] ; Signer un entretien [Signer] | Entretiens de ton équipe : {n} sur {m} signés [Suivre] ; Onboarding d'une arrivée dans ton équipe ; Demande envoyée en attente |
| COLLABORATEUR | Compléter ton entretien [Compléter] ; Signer ton entretien [Signer] ; Lire la réponse à ta demande [Lire] ; Compléter ta fiche d'onboarding si une arrivée t'est rattachée | Demande d'absence « En attente » : {dates} ; Entretien « Soumis », en attente de la signature de {évaluateur} ; Ta prochaine absence : dans {n} jours |

Aucune tâche du collaborateur ne mentionne le type « Maladie », la 9-box, le potentiel ou le nom d'une autre personne. Les tâches dont la donnée n'existe pas encore (par exemple « candidat à relancer ») sont **retirées** de la liste plutôt qu'inventées.

| ID | Libellé |
|---|---|
| M-ACC-10 | Titre du bloc : « Mes tâches » ; groupes : « À faire » et « En cours » ; bascule : « Par urgence » / « Par thème » |
| M-ACC-11 | Chiffre : « {n} demandes à valider », « Avant le {date} », « Depuis le {date} » |
| M-ACC-12 | Boutons : « Valider », « Rédiger », « Compléter », « Signer », « Corriger », « Publier », « Relancer », « Suivre », « Voir » |
| M-ACC-13 | Retard : « En retard » (icône triangle + mot) |
| M-ACC-14 | Trop de lignes : « et {n} autres » ; lien « Voir toutes mes tâches » |
| M-ACC-15 | Groupe vide : « Rien à faire pour l'instant » (À faire) / « Rien en cours » (En cours) |
| M-ACC-16 | **État vide global** : coche, « Tout est à jour. Rien ne t'attend aujourd'hui. » + Jules « tout calme » |
| M-ACC-17 | Source en panne : « Je n'arrive pas à tout lire pour l'instant. Réessaie dans un instant. [Réessayer] » (jamais un faux « Tout est à jour ») |
| M-ACC-18 | Lecteur d'écran : région « Mes tâches », deux listes nommées, le nombre est annoncé en `role="status"` après une action |

**Responsive.** 13 pouces : barre centrée 640 px, tâches sur une colonne de 800 px max. Tablette : barre pleine largeur moins marges, bouton d'action à droite de la ligne, cibles 44 px. Téléphone 390 px : l'intitulé passe sur deux lignes, le bouton sous l'intitulé en pleine largeur, groupes repliables (« À faire » ouvert).

## D. Variantes futures (non construites)

**Micro-célébration à la complétion d'une tâche (M-ACC-90).** Quand une tâche disparaît de « À faire » parce qu'elle vient d'être faite : coche qui se remplit, ligne qui se replie en 200 ms, message « C'est fait. Il t'en reste {n}. » ; à la **dernière** tâche, 12 à 16 confettis sobres (carrés et ronds de 6 px, couleurs : indigo, corail doux, jaune chaud, poudre) pendant 800 ms, une seule fois par tâche, jamais au chargement de la page. Avec `prefers-reduced-motion` : aucun confetti ni mouvement, seulement la coche et le message. Jamais après un refus ni sur une donnée sensible. Annonce `aria-live="polite"`. Jules : pose « bravo ».

## E. Questions ouvertes (3)

1. **Limite de lignes.** La règle RG-GTA-137 plafonne « À faire maintenant » à 3 lignes ; la v2 passe à 5 par groupe. Recommandation : accepter (la liste est plus utile et reste calculée) ; rh-metier met la règle à jour.
2. **Tiroir ou chat plein centre.** Recommandation : tiroir en mode chat (section B). À confirmer.
3. **Échéances des tâches « Candidat à relancer » et « Entretien à rédiger ».** Aucun délai n'est fixé dans les règles : on n'affiche une échéance que si une date existe déjà (fin de campagne, date d'entretien) ; sinon, seul « Depuis le {date} ». Recommandation : ne pas inventer de délai de relance sans décision de rh-metier.

**Pour le développeur.** Fichiers : `theme.css`, `accueil.module.css` (blocs `.aide`, `.faire`), `accueil-faire-maintenant.ts` (composer deux groupes, total réel), tests `accueil-faire-maintenant*` à adapter sans affaiblir les assertions de droits. Vérifier les contrastes du halo sur les 3 surfaces et le tiroir.
