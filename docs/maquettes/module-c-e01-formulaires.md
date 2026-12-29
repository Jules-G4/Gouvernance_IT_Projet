# Maquette E-01 — Formulaires par famille de postes (14/12/2026) — Proposée

Respecte `docs/charte-graphique.md` et `docs/maquettes/design-system.md`. Rien de nouveau dans la barre latérale : tout vit dans **Entretiens**.

## Écran 1 — Onglet « Formulaires » (RH, vue RH seulement)
- Onglets RH : **Campagnes · Formulaires · À réaliser · Talents** (le collaborateur et le manager ne voient pas « Formulaires »).
- `EnTetePage` « Entretiens ». Bouton « Nouveau modèle ». Filtres « Famille » et « Type » (sélecteurs).
- Tableau (défilant sur tablette) : Nom · Famille · Type · Questions · Objectifs types · Utilisé par N campagnes · Statut (pastille + texte « Actif » / « Inactif »). Menu « ⋯ » par ligne : Ouvrir, Dupliquer, Désactiver.
- Vide : « Aucun modèle pour ce filtre. » + bouton « Nouveau modèle ».

## Écran 2 — Page d'un modèle
- Titre = nom du modèle, retour « Formulaires ». Bannière si utilisé : « Ce modèle est utilisé par une campagne lancée : duplique-le pour le modifier. »
- Bloc « Socle du CDC » : 5 sections en liste grisée avec cadenas et texte « Section obligatoire du CDC, non modifiable ».
- Bloc « Bloc métier » : (a) Compétences métier (liste, ajouter, renommer, retirer, monter, descendre) ; (b) Objectifs types (intitulé, indicateur) ; (c) Questions complémentaires. Boutons « Enregistrer », « Voir comme le manager » (aperçu en lecture seule).
- Messages : « Ce nom existe déjà dans cette famille. » · « 8 compétences au plus. » · « Modèle enregistré. »

## Campagne : étape « Formulaires »
Dans « Nouvelle campagne », sous la population : résumé « 13 entretiens : 13 avec le modèle VENTES annuel » ; si plusieurs familles, tableau Famille → modèle (sélecteur par ligne). Message bloquant si une famille n'a aucun modèle actif.

## Panneau de l'entretien
- Section 2 : compétences du CSV puis du modèle, chaque note avec son libellé de niveau (livré en C-12).
- Section 3 : bouton « Choisir dans les objectifs types » ouvrant une liste cochable, puis « Ajouter » ; « Ajouter un objectif libre » reste.
- Section 4 (collaborateur, E-01b) : « Ce que je souhaite » (sélecteur), « Horizon » (sélecteur), « Poste ou famille visés » (liste avec recherche), « Compétences à développer », « Commentaire ».

## Sélecteurs stables pour les tests E2E
Onglet « Formulaires » ; bouton « Nouveau modèle » ; en-têtes de colonnes ci-dessus ; menu « Actions du modèle <nom> » ; bannière « Ce modèle est utilisé… » ; bouton « Choisir dans les objectifs types ».

## Responsive
13 pouces : tableau complet. Tablette : tableau défilant, page modèle en une colonne, pas de glisser-déposer (boutons « Monter » et « Descendre »).
