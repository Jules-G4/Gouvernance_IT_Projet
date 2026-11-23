# Maquette — Onglet « Vivier » de la page Recrutement (RG-VIV-01 à 16)

> **Auteur** : agent ux-ui — **Création** : 20/11/2026 — **Statut** : **Proposée** (étape 3 du circuit). Rien n'est validé avant l'accord de l'équipe, consigné dans `docs/decisions.md`. Aucun code avant.
> **Sources** : `docs/regles/vivier.md` ; `module-b-recrutement.md` (RB-05, RB-08, RB-10, RB-18) ; `design-system.md` et `refonte-graphique.md` avec la **palette A « Indigo ardoise »** (action `#3F4C8C`, fond doux `#E4E8F5`) ; composants réutilisés sans les redessiner : onglets soulignés, tableau, panneau latéral, fenêtre de confirmation C-13, bannière C-12, toast, badge.
> **Identifiants** : écrans **VIV-01 à VIV-06** ; messages **M-VIV-01 à M-VIV-24** (jamais affichés tels quels). Valeurs d'exemple : **1091 Isabelle LEFEVRE** (RH_ADMIN), candidat fictif **Karim BENALI** (refusé le 17/12/2026, offre « Chargé(e) de paie »), **Léa MARCHAND**.

## 0. Principes

1. **Aucun nouveau menu.** « Vivier » est le **4e onglet** de la page Recrutement : Offres · Calendrier · Statistiques · **Vivier**. Il n'existe que pour le RH_ADMIN en **vue RH** ; absent (pas grisé) pour un MANAGER, un COLLABORATEUR ou un RH_ADMIN en vue manager (RG-VIV-02, 16).
2. **Aucun score, aucun classement, aucune suggestion** : ordre alphabétique, pas de colonne « pertinence », pas de mention du vivier sur les offres ni le Kanban (RG-VIV-13).
3. **Information jamais portée par la couleur seule** : badge = icône + mot. Cibles ≥ 44 px, focus visible 2 px indigo, chaque champ avec son libellé.
4. **Pas de Jules** dans les fenêtres et la fiche (données personnelles). Un seul Jules, dans l'onglet (VIV-01).
5. **Tutoiement** pour l'équipe ; les textes d'information au candidat (VIV-03) sont **fixes et formels** (vouvoiement, car ils sont lus ou transmis à la personne). Texte à valider par rgpd-securite.

## 1. Disposition responsive

| Largeur | Liste | Fiche vivier | Fenêtres |
|---|---|---|---|
| **≥ 1024 px** (13 pouces, tablette horizontale) | Tableau, colonnes masquables | Panneau de 480 px à droite | Modale centrée ≤ 560 px |
| **< 1024 px**, dont **390 px** | **Cartes empilées** (une par personne) ; filtres dans un volet « Filtrer » (bouton 48 px) ; onglets défilants | Plein écran, « ‹ Retour au vivier » | Plein écran, bouton principal collé en bas, actions empilées |

Aucun défilement horizontal de la page.

## 2. VIV-01 — Liste du vivier (onglet)

```
Recrutement   [Offres] [Calendrier] [Statistiques] [Vivier]            Vue RH
─────────────────────────────────────────────────────────────────────────────
(i) 2 fiches expirent dans les 30 jours.                  <- bannière Information, nombre seul
(i) 3 fiches purgées ces 30 derniers jours.               <- compteur, jamais de nom
Filtres :  Étiquette [Toutes ▾]  Compétence [______]  Nom ou prénom [______]
           Offre d'origine [Toutes ▾]       [Effacer les filtres]    [Colonnes ▾]
┌───────────┬──────────┬───────────────┬─────────────────────┬───────────────┬──────────────────────┐
│ Nom       │ Prénom   │ Étiquettes    │ Offre d'origine     │ Jusqu'au      │ État                 │
├───────────┼──────────┼───────────────┼─────────────────────┼───────────────┼──────────────────────┤
│ BENALI    │ Karim    │ Paie · Employé│ Chargé(e) de paie   │ 18/12/2028    │ ● Disponible         │
│ MARCHAND  │ Léa      │ RH            │ Chargé(e) de paie   │ 03/01/2027    │ ⚠ Expire bientôt     │
└───────────┴──────────┴───────────────┴─────────────────────┴───────────────┴──────────────────────┘
2 personnes · classées par ordre alphabétique                       [bulle de Jules]
```

- **Colonnes** : Nom, Prénom, Étiquettes, Offre d'origine, Jusqu'au, État. **Nom + Prénom + État non masquables** ; les trois autres se masquent via « Colonnes ▾ » (cases à cocher, choix gardé pour la session). **Ni e-mail ni téléphone** dans la liste, **pas de bouton d'export** (RG-VIV-07).
- **Filtres** combinés par ET ; compétence par égalité exacte sans casse ni accent (aide sous le champ : « Écris le mot exact, par exemple « SIRH ». »). Un filtre actif s'affiche aussi en puce « Étiquette : Paie ✕ ».
- **Badge « Expire bientôt »** (icône sablier + mot, fond Attention) dès 30 jours avant l'expiration ; **État** : « Disponible » (icône coche, Succès) ou « En cours sur l'offre … » (icône flèche, Information).
- **Bulle de Jules** (une phrase, déterministe, toujours la même, sans nom ni nombre d'IA) : « Je ne classe personne : c'est toi qui choisis qui contacter. » (M-VIV-01).
- Une ligne s'ouvre par clic, Entrée ou Espace ; sur mobile, la carte entière est le bouton.

**États**

| État | Affichage |
|---|---|
| Chargement | Trois lignes grises et « Chargement du vivier… » (`role=status`) |
| **Vide** (aucune fiche) | Petit Jules 96 px, titre « Le vivier est vide. », texte « Ajoute une personne depuis la fiche d'un candidat refusé. », bouton « Aller aux offres » (M-VIV-02) |
| Aucun résultat | « Aucune personne ne correspond à ces critères. » + bouton « Effacer les filtres » |
| **Indisponible** | Bannière Erreur : « Le vivier est momentanément indisponible. Tes autres écrans fonctionnent. Réessaie dans un instant ; si cela continue, préviens l'équipe technique. » + bouton « Réessayer » (M-VIV-03). Aucune donnée ancienne affichée |
| Accès refusé (autre rôle, appel direct) | Page « Oups, cette page n'est pas pour toi. » (M-ACC-01), identique que la page existe ou non |

## 3. VIV-02 — Entrer dans le vivier depuis une carte Refusée

Dans la **fiche candidat** (panneau RB-10) d'une carte **Refusée**, RH seulement : bouton secondaire **« Ajouter au vivier »**. Si la personne y est déjà : mention « Dans le vivier jusqu'au 18/12/2028 » (pas de bouton). Carte non Refusée ou Intégrée : rien.

**Fenêtre « Ajouter Karim BENALI au vivier »** (VIV-03)

```
Texte d'information à lire ou transmettre au candidat (non modifiable) :
┌────────────────────────────────────────────────────────────────────────┐
│ [Entreprise fictive] conservera vos nom, prénom, e-mail, téléphone,     │
│ compétences et CV pendant 2 ans, pour vous contacter au sujet de futurs │
│ postes. Vous pouvez retirer votre accord à tout moment, sans motif.     │
│ Aucune décision automatique n'est prise. Vos notes d'entretien et le    │
│ motif de refus ne sont pas conservés dans le vivier.                    │
└────────────────────────────────────────────────────────────────────────┘
Comment l'accord a-t-il été donné ? *   [Choisir ▾]  (Accord par e-mail · par courrier · à l'entretien)
Étiquettes * (1 à 3 : au moins un domaine, au plus un niveau)
  Domaines :  ☐ … (9 cases, libellés des services)      Niveaux : ☐ Employé  ☐ TAM  ☐ Cadre
☐ Le candidat a donné son accord et a reçu cette information.        <- NON cochée par défaut
                                            [Annuler]  [Ajouter au vivier]
```

- Les **12 étiquettes** sont des cases à cocher (liste fermée, aucun champ libre). Compteur en direct : « 2 étiquettes sur 3 ». À la 3e coche, les autres cases restent lisibles mais désactivées avec le texte « 3 étiquettes au plus ».
- La date d'accord n'est **pas saisissable** : sous la case, « La date d'aujourd'hui sera enregistrée, avec ton nom. »
- Focus initial sur « Annuler » ; le bouton « Ajouter au vivier » reste actif, les contrôles se font à l'envoi (pas de bouton grisé sans explication).
- **Erreurs** (sous le champ concerné, icône + texte, et résumé en haut annoncé par le lecteur d'écran) :
  - case non cochée : « Coche la case : sans l'accord du candidat, on ne peut pas le garder dans le vivier. Rien n'a été enregistré. » (M-VIV-04)
  - mode manquant : « Choisis comment l'accord a été donné (e-mail, courrier ou entretien). » (M-VIV-05)
  - aucune étiquette de domaine : « Choisis au moins un domaine pour pouvoir retrouver cette personne. » (M-VIV-06)
  - 4e étiquette ou 2 niveaux : « 3 étiquettes au plus, dont un seul niveau. » (M-VIV-07)
  - doublon : « Cette personne est déjà dans le vivier. » (M-VIV-08)
  - serveur : « L'ajout n'a pas pu être enregistré. Rien n'a été modifié ; réessaie. » (M-VIV-09)
- **Succès** (toast) : « Karim BENALI est dans le vivier jusqu'au 18/12/2028. Sa candidature d'origine n'a pas changé. » (M-VIV-10)

## 4. VIV-04 — Fiche vivier (panneau, plein écran sur mobile)

```
‹ Retour au vivier                                          [Fermer ✕]
KARIM BENALI                                    ● Disponible
Identité       karim.benali@example.org · 06 00 00 00 00 (si renseigné)
Compétences    SIRH · Recrutement                  (lecture seule, copiées à l'entrée)
Étiquettes     [Paie] [Employé]                    [Modifier les étiquettes]
CV             cv-karim-benali.pdf (300 Ko)        [Ouvrir le CV]   (adresse temporaire, ~1 min)
Offre d'origine Chargé(e) de paie (REF…)           (lecture seule)
Consentement   18/12/2026 · Accord par e-mail · enregistré par 1091
Expiration     Dans le vivier jusqu'au 18/12/2028
──────────────────────────────────────────────────────────────────
[Proposer une offre]   [Renouveler le consentement] (si « Expire bientôt »)   [Retirer du vivier]
```

- **Jamais affichés** : motif de refus, commentaire, notes, historique d'entretien, comparatif. **Aucun champ de texte libre.**
- « Ouvrir le CV » : s'ouvre dans un nouvel onglet ; si l'adresse a expiré : « Le lien du CV a expiré. Clique à nouveau sur « Ouvrir le CV ». » (M-VIV-11). Sans CV : « Aucun CV n'a été joint. »
- « Modifier les étiquettes » rouvre la liste des 12 cases (mêmes règles et messages que VIV-03).
- « Renouveler le consentement » : même fenêtre (case + mode, sans le choix des étiquettes) ; succès : « Karim BENALI est gardé jusqu'au 10/12/2030. » (M-VIV-12) ; absent si la fiche est expirée.
- **Retrait** : bouton danger « Retirer du vivier » (visible et accessible, aussi simple que l'ajout) → modale C-13 : titre « Retirer Karim BENALI du vivier ? », texte « **La fiche sera supprimée définitivement.** Sa candidature d'origine reste telle quelle. », boutons « Annuler » (focus initial) et « Retirer du vivier » ; aucun motif demandé. Succès : « La fiche a été supprimée du vivier. » (M-VIV-13) ; échec : « Le retrait n'a pas pu être fait. La fiche est toujours dans le vivier ; réessaie. » (M-VIV-14)
- Fiche « En cours sur l'offre Gestionnaire paie » : le retrait ajoute dans la modale « Sa candidature en cours sur cette offre continue. » (M-VIV-15)

## 5. VIV-05 — Réactiver vers une offre Publiée

« Proposer une offre » ouvre la modale :

```
Proposer une offre à Karim BENALI
Offre * [ Choisir une offre publiée ▾ ]   (seulement les offres Publiées, ordre alphabétique)
Une nouvelle candidature sera créée dans la colonne « Nouveau », avec la source « Vivier ».
Sa candidature d'origine et sa date d'expiration (18/12/2028) ne changent pas.
                               [Annuler]  [Créer la candidature]
```

- Aucune offre Publiée : le sélecteur est remplacé par « Aucune offre n'est publiée en ce moment. Publie d'abord une offre. » (M-VIV-16)
- **Erreurs** : doublon « Karim BENALI a déjà candidaté à cette offre. Choisis une autre offre. » (M-VIV-17) ; offre plus Publiée « Cette offre n'est plus publiée. Choisis-en une autre. » (M-VIV-18) ; consentement expiré « Le consentement a expiré le 18/12/2028 : la fiche ne peut plus être utilisée. » (M-VIV-19) ; avertissement non bloquant offre « Clôture dépassée » (M-VIV-20).
- **Succès** (toast avec lien) : « Candidature créée sur « Gestionnaire paie », colonne « Nouveau ». [Voir le tableau] » ; la fiche passe à « En cours sur l'offre Gestionnaire paie » (M-VIV-21).

## 6. Mobile 390 px (résumé)

Onglets défilants ; bannière et compteur empilés ; filtres derrière « Filtrer (2) » ; cartes : nom en gras, étiquettes en badges, « Jusqu'au 18/12/2028 », état en badge, tout le bloc cliquable (≥ 48 px) ; « Colonnes ▾ » masqué (les cartes montrent tout). Fiche et fenêtres en plein écran, bouton principal collé en bas ; bulle de Jules en bas de la liste.

## 7. Clavier et lecteur d'écran

Ordre de tabulation : onglets → bannières → filtres → « Colonnes » → lignes → fiche. Échap ferme panneau et modales et renvoie le focus au déclencheur ; focus piégé dans les modales. Les bannières et toasts sont annoncés (`role=status`) ; les erreurs de formulaire reliées à leur champ. Les 12 étiquettes sont dans un groupe nommé « Étiquettes (1 à 3) ». Contrastes palette A : texte indigo sur fond doux 4,5:1 minimum ; badges avec mot + icône.

## 8. Questions ouvertes (3 au plus)

- **QMV-01 — Rappel d'expiration.** Où voir « Expire bientôt » ? **Recommandation** : bannière dans l'onglet + badge sur la ligne (pas de pastille sur l'onglet ni sur l'accueil, pour rester sobre). Autre option : pastille « 2 » sur l'onglet.
- **QMV-02 — Vouvoiement du texte d'information.** **Recommandation** : texte fixe vouvoyé (lu au candidat), le reste de l'écran en tutoiement ; rgpd-securite valide le texte final.
- **QMV-03 — Colonnes masquées mémorisées.** **Recommandation** : mémoriser pour la session seulement (aucune donnée de préférence stockée) ; mémorisation durable possible plus tard.

## 9. Points d'attention pour le développeur

Contrôle de vue et de rôle côté serveur pour la liste, la fiche, le CV et le compteur ; aucun e-mail ni téléphone dans la réponse de la liste ; date de consentement fixée par le serveur ; liste des 12 étiquettes fermée ; absence totale de mention du vivier sur offres, Kanban et statistiques ; tableau en cartes sous 1024 px.
