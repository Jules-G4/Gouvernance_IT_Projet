# Module C — Ligne « (toi) » du bloc « Entretiens de parcours à prévoir » (maquette, 16/12/2026)

**Demande** : Éloïse SCHMIT, 16/12/2026 (« oui faut le refaire »). **Statut** : Proposée, **rien n'est codé** ; choix A, B ou C à valider par l'équipe (changement d'un parcours déjà validé, D-428). **Périmètre** : `ParcoursDus.tsx` et `entretiens.module.css` seulement, module C. Aucune règle nouvelle : RG-ENT-27 (qui est « due ») et RG-ENT-28 (mon propre entretien se remplit seulement en vue Collaborateur) sont inchangées.

## Le problème (vue RH, onglet Campagnes)

Quand la RH connectée est elle-même « due », sa ligne affiche son nom suivi d'un petit « (toi) » gris, **sans lien et sans explication**. On ne comprend pas pourquoi elle n'est pas cliquable comme les autres, ni où faire son entretien. Seule une phrase générale, au-dessus du tableau, le dit (« Ton propre entretien se remplira en vue Collaborateur »).

```
▾ Entretiens de parcours à prévoir  [4]  [2 en retard]
  Pour les lancer, crée une campagne « Parcours professionnel » ci-dessous. Ton propre entretien se remplira en vue Collaborateur.
  Collaborateur     Service  Pourquoi                         Dernier parcours  Échéance
  Prénom Nom        VENTES   1re année d'ancienneté           Aucun             14/03/2027
  Prénom Nom (toi)  RH       Aucun parcours depuis l'embauche Aucun             02/01/2022  En retard   ← ligne morte
```

## Option A — La ligne explique elle-même (recommandée)

La ligne reste dans le tableau (elle est comptée), mais elle est **identifiée et expliquée** : pastille « Toi » avec icône, texte d'aide sous le nom, et phrase générale supprimée.

```
Prénom Nom  [● Toi]
Ton entretien se remplit en vue Collaborateur (menu « Vue », en bas à gauche).
```

- Pastille `Badge` « Toi » avec icône personne (information jamais portée par la couleur seule).
- Aide en `meta` (gris lisible, 4,5:1 minimum), sous le nom, pas de lien (RG-ENT-28).
- Le renvoi à la vue reprend le libellé exact du sélecteur de vue (`VUE.collaborateur`).
- Avantage : un seul endroit à lire, aucun nouvel élément. Limite : le tableau reste un peu plus haut pour une ligne.

## Option B — Encart « Ton propre entretien » au-dessus du tableau

La ligne quitte le tableau et passe dans un encart (carte `Carte` indigo clair) placé avant la liste ; le compteur du bloc reste N (toi comprise).

```
┌ Ton entretien de parcours est à prévoir ─────────────┐
│ Aucun parcours depuis l'embauche · échéance 02/01/2022 · En retard │
│ Il se remplit en vue Collaborateur.                   │
└───────────────────────────────────────────────────────┘
Collaborateur … (les autres personnes, toutes cliquables)
```

- Avantage : le tableau ne contient que des lignes cliquables ; la RH voit son cas d'abord. Limite : un élément de plus, deux zones à lire.

## Option C — Ligne retirée du tableau, signalée en une phrase

La ligne disparaît du tableau ; le compteur n'est plus que celui des **autres** personnes, et une phrase le dit : « Tu es aussi concerné(e) : ton entretien se remplit en vue Collaborateur. »

- Avantage : le plus épuré. Limite : le compteur ne correspond plus à la liste complète (à justifier dans RG-ENT-27 : « comptée ou non »), donc **effet sur une règle validée** : à éviter.

## Comparaison

| Critère | A | B | C |
|---|---|---|---|
| Clics et zones à lire | 1 zone | 2 zones | 1 zone |
| Règle RG-ENT-27 inchangée (compteur complet) | Oui | Oui | **Non** |
| Fichiers touchés | `ParcoursDus.tsx`, css | idem | idem + service |
| Lisibilité tablette | Bonne | Bonne | Très bonne |

**Recommandation : A.** Plus simple, sans nouvelle zone, sans toucher au compteur.

## États, libellés, accessibilité (valables pour A et B)

- Libellés tutoyés : « Toi » ; « Ton entretien se remplit en vue Collaborateur. » ; en retard : mot « En retard » **et** icône, jamais la couleur seule.
- Mobile et tablette : l'aide passe sous le nom (pas de colonne en plus) ; le tableau garde son défilement horizontal existant.
- RH seule dans la liste : phrase générale supprimée, l'aide de la ligne suffit. Liste vide : message existant inchangé.
- Clavier : aucune action nouvelle (pas de lien) ; la pastille a un texte, pas seulement une icône (`aria-hidden` sur l'icône).

## Sélecteurs E2E stables

`details` « Entretiens de parcours à prévoir » ; ligne de la RH : texte « Toi » et « Ton entretien se remplit en vue Collaborateur » ; **aucun lien** `/collaborateurs/<son id>` dans cette ligne ; pour 1002 et 1004 : bloc absent (refus serveur, RG-ENT-27).

## Fichiers à modifier après validation

`src/components/entretiens/ParcoursDus.tsx` (ligne « toi », phrase générale) et `src/components/entretiens/entretiens.module.css` (aide et pastille). Pas de service, pas de SQL, pas de migration.

## Question pour l'équipe

Option **A**, **B** ou **C** ? (recommandation : A.)
