# Maquette — Recherche et filtres des candidatures et du vivier (RG-FIL-01 à 15)

> **Statut** : proposée, à valider par l'équipe. **Auteur** : ux-ui, 20/11/2026. **Palette A « Indigo ardoise »** (D-102 : action `#3F4C8C`, fond doux `#E4E8F5`, focus = couleur d'action, bordure de champ `#8C7C72`) ; composants du `design-system.md` (puces, onglets, bannières). Tutoiement partout.
> **Identifiants** : écrans **FIL-01 à FIL-04** ; messages **M-FIL-01 à M-FIL-16** (jamais affichés tels quels). Exemples fictifs : 1091 Isabelle LEFEVRE (RH_ADMIN), manager 1002, Léa MARCHAND, Karim BENALI, Julie ROUSSEAU.

## 0. Principe : un seul geste

Une barre, quatre boutons de filtre, rien d'autre. **Pas de bouton « Appliquer »** : chaque choix met la liste à jour tout de suite. Aucun score, aucun tri par pertinence, aucun filtre pré-rempli (RG-FIL-05, 13).

## 1. Le composant commun (barre + filtres + pastilles)

```
[ 🔍 Cherche un nom ou une compétence, par ex. : Excel paie      ]   (M-FIL-01)
  Offre ▾   Étape ▾   Source ▾   Date de candidature ▾     Tri : Nom (A à Z) ▾
  [excel ✕] [Nouveau ✕] [Source : Autre ✕]            Tout effacer
  « 2 candidatures sur 4 »  (zone de statut, annoncée)
```

- **Champ** : libellé visible « Rechercher » (pas seulement le texte d'exemple, qui disparaît à la saisie). Aide sous le champ, toujours visible : « 2 lettres au moins par mot, 5 mots au plus. » (M-FIL-02). Une croix « Effacer la recherche » apparaît dès qu'il y a du texte.
- **Saisie** : la liste se met à jour après une courte pause ; **Entrée** transforme les mots saisis en **pastilles** (un mot = une pastille) et vide le champ, pour en ajouter d'autres.
- **Filtres** : chaque bouton ouvre un **popover** avec cases à cocher (Offre, Étape, Source ; OU entre cases) ou deux champs « Du » / « Au » (Date). Le choix s'applique à chaque case cochée ; le popover se ferme avec Échap ou un clic à côté. Le bouton affiche le nombre de choix : « Étape (2) ».
- **Pastilles** : une par mot, étape, source, offre, et une pour la période (« Du 16/12/2026 au 17/12/2026 »). Texte + croix ; l'information n'est jamais portée par la couleur seule. Nom accessible : « Retirer le filtre Nouveau » (M-FIL-03).
- **Tout effacer** : lien-bouton, visible **seulement** si un filtre est actif ; retire tout, garde le tri, remet le focus dans le champ.
- **Compteur** : « 4 candidatures » sans filtre ; « 2 candidatures sur 4 » avec filtre ; « 0 candidature sur 4 », « 1 personne sur 2 » (vivier). Zone `role="status"` annoncée à chaque changement (M-FIL-04).
- **Erreurs de saisie** (la liste précédente reste affichée, message sous le champ, icône + texte) : « Saisis au moins 2 lettres par mot. » (M-FIL-05) ; « 5 mots au plus. Retire un mot pour continuer. » (M-FIL-06) ; « La date de début doit précéder la date de fin. » (M-FIL-07).
- **Chargement** : la liste garde l'ancien contenu, le compteur affiche « Recherche en cours… ». **Erreur serveur** : bannière « La recherche n'a pas pu aboutir. Rien n'a été modifié ; réessaie. » + « Réessayer » (M-FIL-08).

## 2. FIL-01 — Kanban d'une offre (RH et manager rattaché)

- Au-dessus des 6 colonnes : barre + **Source** + **Date** seulement (pas d'Offre ni d'Étape, RG-FIL-07).
- Les 6 colonnes restent toutes affichées ; les cartes non retenues sont masquées. **En-tête de colonne** : « Entretien planifié · 1 sur 1 », « Refusé · 0 sur 1 » avec filtre actif ; « Refusé · 1 » sans filtre. L'annonce vocale dit « 1 sur 1 candidature ».
- **Carte déplacée qui ne correspond plus au filtre** (glisser ou bouton) : elle **reste visible** jusqu'au rechargement, avec une étiquette **« Ne correspond plus au filtre »** (icône + texte, fond Information) et un toast : « Léa MARCHAND est passée en « Offre envoyée ». Elle ne correspond plus à ton filtre ; elle reste affichée jusqu'à l'actualisation. » + bouton « Actualiser la liste » (M-FIL-09). Au rechargement ou clic sur « Actualiser », elle disparaît et les compteurs de colonnes sont recalculés. Déplacements, motif de refus et boutons inchangés.
- **Aucun filtre ne retient de carte** : chaque colonne « 0 sur m », et au centre l'état vide (§6).
- Offre Pourvue ou Annulée : barre et filtres actifs, cartes en lecture seule.

## 3. FIL-02 — Onglet « Candidatures » (RH_ADMIN et MANAGER)

- Nouvel onglet de la page Recrutement, à côté d'« Offres » (pas de nouvelle entrée de menu). Pour le manager : seulement ses offres, le filtre Offre ne propose qu'elles.
- **Tableau** : Nom · Prénom · Offre · Étape (puce texte) · Date de candidature · Source. **Ni e-mail, ni téléphone, ni compétences.** Toute la ligne est cliquable (et focusable) et ouvre la fiche en panneau.
- Tri : « Nom (A à Z) » (défaut) ou « Date de candidature » (croissante / décroissante). Aucun bouton d'export ; pas de score ni de rang.
- Manager sans offre : « Aucune candidature pour le moment. » (M-FIL-10).
- Mobile : lignes en cartes empilées (nom, offre, étape, date).

## 4. FIL-03 — Onglet « Vivier » (RH_ADMIN seul)

- Même composant. Barre : « Cherche un nom ou une compétence, par ex. : Excel paie ». Filtres : **Étiquette**, **Offre d'origine** ; tri « Nom (A à Z) » ou « Date d'entrée ». Compteur « 1 personne sur 2 ».
- Les étiquettes de la fiche ne sont **pas** cherchées par la barre : sous le champ, aide « Pour chercher par domaine, utilise le filtre Étiquette. » (M-FIL-11).
- Jamais visible du manager ni du collaborateur (ni onglet ni lien).

## 5. FIL-04 — Mobile 390 px

- **Barre pleine largeur** en haut, toujours visible. À sa droite, un bouton **« Filtres (2) »** (le nombre de filtres actifs) ouvre un **tiroir** plein écran par le bas : sections Offre, Étape, Source, Date (cases de 44 px au moins), bouton principal **« Voir 2 candidatures »** (M-FIL-12) et lien « Tout effacer ». Fermeture : croix, Échap ou geste vers le bas.
- Les pastilles défilent sur une ligne (retour à la ligne autorisé) sous la barre ; le compteur est sous les pastilles.
- Kanban mobile : une colonne à la fois (comme M-REC), l'en-tête garde « n sur m ». Tablette : popovers comme sur ordinateur.

## 6. État vide utile

> **Aucune candidature ne correspond à ces critères.** (M-FIL-13)
> Essaie d'enlever un filtre : [excel ✕] [Source : Indeed ✕] ou **[Tout effacer]**.
> Astuce : « excel » trouve aussi « Microsoft Excel ». (M-FIL-14)

Vivier : « Aucune personne ne correspond à ces critères. » (M-FIL-15). Périmètre vide (M = 0) : « Aucune candidature pour le moment. », sans bouton d'effacement. Accès refusé (offre non autorisée dans l'adresse) : « Oups, cette page n'est pas pour toi. » (M-FIL-16).

## 7. Clavier et lecteur d'écran

- Ordre de tabulation : champ, 4 boutons de filtre, tri, pastilles (chacune focusable, Entrée ou Suppr retire), Tout effacer, résultats. Popover : ouvert à Entrée ou Espace, flèches et Espace pour cocher, Échap ferme et rend le focus au bouton. Raccourci « / » met le focus dans la barre.
- Retirer une pastille : le focus passe à la pastille suivante, sinon au champ. Après « Tout effacer » : annonce « Filtres effacés, 4 candidatures ».
- Focus visible 3 px indigo ; contrastes AA ; état des filtres dit en texte, pas par la couleur.

## Questions pour l'équipe

1. Ajouter des raccourcis de date (« 7 derniers jours », « Ce mois-ci ») ? Plus facile, mais c'est un ajout non prévu par RG-FIL-06.
2. Les mots deviennent pastilles à Entrée (proposé) ou seulement le texte reste dans le champ ?
3. Rappel : Q-FIL-01 à 03 de rh-metier restent à trancher ; la recherche interne doit être validée par rgpd-securite (QRB-12, PB-05).

## Points d'attention pour le développeur

Les mots ne vont jamais dans l'adresse ni le titre d'onglet (RG-FIL-11). La zone de compteur doit exister dès le chargement pour être annoncée. Le serveur limite au périmètre avant d'appliquer les critères.
