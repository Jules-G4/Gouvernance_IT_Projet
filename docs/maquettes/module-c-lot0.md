# Module C — lot 0 : maquette textuelle (14/12/2026)

> **Statut : Proposée.** Aucun nouvel écran. Règles : RG-ENT-28 à 31. Responsive : 13 pouces et tablette. L'état est toujours dit en mots **et** en icône, jamais par la couleur seule.

## 1. Onglets (C-01, C-14)

| Vue | Onglets |
|---|---|
| RH | Campagnes · À réaliser · Talents |
| Manager | À réaliser · Mon équipe · Talents |
| Collaborateur | Mes entretiens |

Onglet interdit ou inconnu (`?onglet=…`) : page « Accès refusé » avec la phrase **« Cet onglet n'existe pas dans ta vue actuelle. »** et, si l'onglet existe dans une autre vue, **« Ton propre entretien se consulte en vue Collaborateur. Change de vue avec le sélecteur en haut à gauche. »** Bouton « Retour aux entretiens ».

## 2. Suivi de campagne (RH) — C-02, C-03

```
← Retour aux campagnes
Entretien annuel 2027                              [Actions ▾]
Annuel d'évaluation · du 04/01 au 31/03/2027 · Service VENTES
Lecture seule : les managers mènent ces entretiens.

[ Brouillon 4 ] [ En cours 5 ] [ Soumis 2 ] [ Signé 2 ] [ En retard 1 ]   ← cartes cliquables
(avancement : 15 % — 2 signés sur 13)

🔍 Chercher une personne (nom, matricule, service, évaluateur)

Collaborateur | Service | Évaluateur | Statut | Prochaine étape | Dernière action
1042 · …      | VENTES  | 1046 …     | ● En cours (orange) | Le manager remplit | il y a 9 jours  ⚠ Sans action depuis 9 jours
        └ frise au clic : Brouillon 04/01 → En cours 06/01 → Soumis – → Vu – → Signé –
```

- Cartes colorées avec nombre + libellé ; carte active soulignée ; clic = filtre ; second clic = enlève le filtre.
- Pastilles : Brouillon **gris**, En cours **orange**, Soumis **bleu**, Signé **vert**, En retard **rouge**, chacune avec icône et libellé.
- Colonne « Prochaine étape » filtrable : lecture « qui relancer ».
- Tablette : colonnes Service et Dernière action masquables (composant de tableau existant).
- États : vide « Aucun entretien dans cette campagne. » ; aucun résultat « Aucun résultat. Essaie le début d'un nom, d'un matricule ou d'un service. » ; chargement : squelette du tableau.
- Ligne de la personne connectée : statut seul, sans lien, mention « (toi) ».

## 3. À réaliser et Mon équipe (manager) — C-11

Mêmes pastilles et même colonne « Prochaine étape » par ligne ; barre de recherche étendue à l'évaluateur et au matricule. Le manager remplit toujours l'entretien dans le panneau latéral, sans quitter la page.

## 4. Talents — C-05

```
Grille 9-box   [Service ▾]
… intro, compteur « 28 collaborateurs positionnés sur 85 » …
[grille 3×3 : chaque case = nombre + initiales, cliquable]
▸ Personnes de la case « Performance forte · Potentiel fort » (3)   ← s'ouvre au clic
   Prénom NOM — service — [Voir la fiche]
▸ Non positionnés (57)   [Raison : toutes ▾]                         ← replié par défaut
Saisir le potentiel …   [Valider tout]
```

- Case vide : « Personne dans cette case ». Case active : bord épais + texte « sélectionnée ».
- Jamais de lien ni de page Talents pour un collaborateur.

## Libellés

Prochaine étape : « Le manager doit commencer » · « Le manager remplit » · « Le collaborateur doit prendre connaissance » · « Le manager doit finaliser » · « Terminé ». Statuts : Brouillon · En cours · Soumis · Signé.

## Sélecteurs E2E stables

`role="tab"` « Campagnes », « À réaliser », « Talents », « Mes entretiens » ; `role="searchbox"` « Chercher une personne » ; boutons « Brouillon », « En cours », « Soumis », « Signé », « En retard » (cartes filtre, `aria-pressed`) ; colonne « Prochaine étape » ; `<details>` « Non positionnés » ; cases de la grille avec `aria-label` « {performance}, {potentiel} : N personne(s) ».

## Questions pour l'équipe

1. Le texte « Le manager … » quand l'évaluateur est un RH_ADMIN : garder tel quel ou « L'évaluateur » ? (recommandation : « L'évaluateur » dans ce cas seulement).
2. « Sans action » : seuil de 7 jours OK ?
