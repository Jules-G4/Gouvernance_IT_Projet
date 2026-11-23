# Maquette : exporter 3 listes de plus (demandes d'absence, candidats d'une offre, entretiens d'une campagne)

> **Auteur** : ux-ui, 20/11/2026. **Statut : Proposée** (étape 3 ; rien n'est codé avant la validation de l'équipe, à consigner dans `docs/decisions.md`).
> **Sources** : RG-EXP-01 à 12 (`docs/regles/export-tableaux.md`, D-099) ; C-42 à C-44 et M-EXP-01 à 16 (`corrections-vues-export.md`) ; composant `src/components/ui/BoutonExport.tsx` et `EXPORT` de `src/lib/libelles.ts`.
> **Principe** : on **réutilise tel quel** le bouton, la fenêtre et les états des 6 exports existants. Seuls changent : l'emplacement, la phrase de confidentialité de la liste et le texte de la liste vide. Tout est au tutoiement.

## 1. Où mettre le bouton « Exporter »

Même composant, même style (bouton **secondaire**, icône « télécharger », jamais le bouton principal), **en haut à droite de la liste, sur la ligne des filtres**. Le libellé est celui du code actuel : **« Exporter »**. La maquette C-42 disait « Exporter en Excel » ; comme la fenêtre propose maintenant CSV **et** Excel, on garde **« Exporter »** partout, y compris sur les 6 listes existantes (alignement du libellé de C-42, à valider).

| Liste | Écran hôte | RH_ADMIN (Vue RH) | MANAGER (Vue manager) | COLLABORATEUR |
|---|---|---|---|---|
| Demandes d'absence | « Demandes d'absence », à droite des filtres (statut, période) | oui | oui (absences validées de son équipe) | **aucun bouton, pas même grisé** |
| Candidats d'une offre | Fiche de l'offre : liste ou Kanban, à droite du filtre « Étape » | oui | oui, **seulement ses offres** | aucun bouton |
| Entretiens d'une campagne | Liste de la campagne, à droite du filtre « Statut » | oui | oui (sa ligne, sans lui) | aucun bouton |

```
Ordinateur (>= 1024 px)
| Demandes d'absence      Statut : [v Tous]  Période : [v 12 mois]     [ Exporter ] |
| Offre « Chargé(e) de paie » · 3 candidatures   Étape : [v Toutes]    [ Exporter ] |
| Campagne VENTES · 13 entretiens   Statut : [v Tous]                  [ Exporter ] |
```

- Un RH_ADMIN en Vue manager voit le bouton du manager ; en Vue collaborateur, aucun (RG-EXP-01 pt 4).
- Un manager qui n'est pas rattaché à une offre ne voit pas cette offre : donc pas de bouton.
- L'export reprend **ce qui est affiché** (filtres, recherche, tri, toutes les pages). La fenêtre le dit.

## 2. Menu CSV / Excel

**Recommandation : pas de menu déroulant sur le bouton.** On garde le choix déjà présent dans la fenêtre (deux boutons radio « Excel (.xlsx) » par défaut, « CSV (.csv, séparateur point-virgule) »). Avantage : un seul clic pour ouvrir, le choix est lu avec l'avertissement, et c'est identique aux 6 exports livrés. Au clavier : flèches haut/bas entre les deux choix. Si CSV est coché, la mention existante s'affiche (« Document confidentiel — données personnelles. Ne pas diffuser. »).

## 3. Fenêtre d'avertissement (une phrase propre à chaque liste)

Structure identique à C-43 : titre, « Tu vas exporter N lignes, toutes pages comprises. », colonnes, filtres, format, encadré « Attention » (M-EXP-10), phrase propre, nom du fichier (`sirh_absences_…`, `sirh_candidats_…`, `sirh_entretiens_…`, RG-EXP-12), boutons « Annuler » (focus initial) puis « Exporter ».

```
| Exporter : demandes d'absence                              [×] |
| Tu vas exporter 14 lignes, toutes pages comprises.             |
| Colonnes : Nom, Prénom, Absent(e), Début, Fin, Matin/après-midi|
| Format :  (•) Excel (.xlsx)   ( ) CSV                          |
| [!] Ce fichier contient des données personnelles. Ne le        |
|     transmets pas par e-mail et supprime-le dès que tu n'en    |
|     as plus besoin.                                            |
| Le type d'absence n'est jamais exporté.   <- phrase propre     |
| Fichier : sirh_absences_2026-12-15_14h30.xlsx                  |
|                                    [ Annuler ]  [ Exporter ]   |
```

| Liste | Phrase propre (nouvelle) | Complément selon le rôle |
|---|---|---|
| Demandes d'absence | **M-EXP-17** « Le type d'absence (congé, RTT, maladie…), les commentaires et les motifs de refus ne sont jamais exportés. » | Manager : + M-EXP-14 « Ta liste ne contient que les colonnes courantes. » et M-EXP-21 « Tu n'y vois que les absences validées de ton équipe. » |
| Candidats d'une offre | **M-EXP-18** « Le fichier ne contient ni e-mail, ni téléphone, ni CV, ni notes, ni motif de refus : tu retrouves ces informations dans l'application. » | aucun |
| Entretiens d'une campagne | **M-EXP-19** « Le fichier indique seulement où en est chaque entretien. Il ne contient jamais le contenu : ni notes, ni objectifs, ni potentiel, ni 9-box. » | Manager : + « Ta propre ligne n'y figure pas. » (M-EXP-22) |

Note : M-EXP-11 (« Le salaire et la date de naissance ne sont jamais exportés. ») s'ajoute aussi aux trois fenêtres. Le nom de l'offre ou de la campagne est dans le titre de la **page**, jamais dans le nom du fichier.

## 4. États (identiques à C-44, textes nouveaux seulement quand nécessaire)

| État | Rendu | Message |
|---|---|---|
| Liste en chargement | Bouton désactivé, « Je charge la liste… » visible | existant |
| En préparation | Bouton « Je prépare ton fichier… » + roue ; après 5 s « Ça prend plus de temps que prévu… » | M-EXP-08, 09 |
| Succès | Fenêtre fermée, notification 8 s : **M-EXP-23** « C'est prêt : 14 lignes exportées dans `sirh_absences_2026-12-15_14h30.xlsx`. » (téléphone : « … dans tes téléchargements. ») ; le focus revient sur « Exporter ». Remplace M-EXP-07 pour ces trois listes (le nombre de lignes s'ajoute) | M-EXP-23 |
| Liste vide | Bouton désactivé (`aria-disabled`) **et** texte à côté : M-EXP-02. Sur une offre sans candidature : **M-EXP-20** « Aucune candidature à exporter pour cette offre. » ; campagne sans entretien visible : « Aucun entretien à exporter pour cette campagne. » (M-EXP-20) | M-EXP-02, 20 |
| Plus de 5 000 lignes | Fenêtre bloquée, seul bouton « Fermer » | M-EXP-01 |
| 6e export en 10 minutes | Encadré info dans la fenêtre, « Fermer » ; le bouton de la page reste actif ; le compteur est partagé avec les 6 autres listes | M-EXP-03 (+ M-EXP-24 : « Ce compteur compte tous tes exports, pas seulement cette liste. ») |
| Refus (droits, vue changée, offre ou campagne non accessible) | Notification d'erreur qui reste affichée. Pour une offre ou une campagne inconnue ou non rattachée, **même texte neutre** : « Oups, cette page n'est pas pour toi. » (M-ACC-05), sans dire si elle existe | M-ACC-05, M-VUE-02 |
| Colonne interdite (appel anormal) | Encadré d'erreur, « Fermer », rien n'est exporté | M-EXP-04 |
| Erreur de connexion | Encadré avec « Réessayer » | M-EXP-06 |
| Session expirée | Retour à la connexion | M-CNX-07 |

## 5. Réutilisation pour le développeur

- **Même composant** `BoutonExport` : ajouter 3 valeurs de `tableau` (`absences`, `candidats`, `entretiens`) et leurs `avertissements` (M-EXP-11, 14, 17 à 22). Ajouter à `EXPORT` : `confidentielAbsences`, `confidentielCandidats`, `confidentielEntretiens`, `videCandidats`, `videEntretiens`, `pretAvecNombre(n, nom)`.
- Le composant **n'envoie pas** les lignes : l'offre ou la campagne passe par un identifiant interne (comme `rapportId`) que le serveur revérifie. Pas de texte de recherche dans le fichier, le nom du fichier ou le journal (RG-EXP-02, 10, 12).
- La fenêtre actuelle affiche `EXPORT.contenu(n, colonnes)` : pour le manager sur les absences, les colonnes affichées doivent être exactement celles de RG-EXP-04, pas celles de l'écran si elles diffèrent (le serveur refuse toute autre colonne).

## 6. Accessibilité et mobile 390 px

- Bouton avec libellé accessible complet : « Exporter les demandes d'absence », « Exporter les candidats de l'offre », « Exporter les entretiens de la campagne ». Atteignable au clavier, ordre : filtres puis bouton.
- Fenêtre : rôle « boîte de dialogue », titre lu en premier, focus piégé, Échap ferme, focus initial sur « Annuler ». Les états sont annoncés (`role="status"`, erreurs en `role="alert"`). L'avertissement porte une icône **et** le mot « Attention » ; aucune information par la seule couleur.
- Contrastes de la charte ; zones cliquables >= 44 px ; choix CSV / Excel et boutons >= 48 px sur téléphone.
- **390 px** : bouton **pleine largeur sous la liste (ou sous le Kanban), avant la pagination**, 48 px de haut ; sur le Kanban en colonnes défilantes, le bouton est dans l'en-tête de l'offre, pas dans une colonne. Fenêtre plein écran, boutons empilés (« Exporter » puis « Annuler »), nom du fichier sur 2 lignes sans coupure de mot. Aucun défilement horizontal de la page.

## 7. Catalogue des nouveaux messages

| N° | Message |
|---|---|
| M-EXP-17 | Le type d'absence (congé, RTT, maladie…), les commentaires et les motifs de refus ne sont jamais exportés. |
| M-EXP-18 | Le fichier ne contient ni e-mail, ni téléphone, ni CV, ni notes, ni motif de refus : tu retrouves ces informations dans l'application. |
| M-EXP-19 | Le fichier indique seulement où en est chaque entretien. Il ne contient jamais le contenu : ni notes, ni objectifs, ni potentiel, ni 9-box. |
| M-EXP-20 | Aucune candidature à exporter pour cette offre. / Aucun entretien à exporter pour cette campagne. |
| M-EXP-21 | Tu n'y vois que les absences validées de ton équipe. |
| M-EXP-22 | Ta propre ligne n'y figure pas. |
| M-EXP-23 | C'est prêt : N lignes exportées dans `<nom du fichier>`. |
| M-EXP-24 | Ce compteur compte tous tes exports, pas seulement cette liste. |

**Choix à valider** : (1) libellé « Exporter » seul sur les 9 listes ; (2) choix CSV / Excel dans la fenêtre plutôt qu'un menu ; (3) M-EXP-23 avec le nombre de lignes à la place de M-EXP-07 sur les 3 nouvelles listes.
