# Maquette : site carrière public (écrans SC-01 à SC-11, plus SC-03b, SC-10a et SC-10b ajoutés par D-124)

> **Auteur** : agent ux-ui, 27/11/2026. **Statut** : proposée, à valider par l'équipe (étape 4 du circuit). **Aucune règle nouvelle** : tout vient de `docs/regles/site-carriere.md` (RG-CAR-01 à 21, Q-CAR-01 à 10) et de `docs/rgpd/site-carriere.md` (matrice CAR-01 à 18, texte d'information v1, QRC-01 à 20, CT-CAR-01 à 30). Quand les deux avis divergent, **l'avis de rgpd-securite est retenu par défaut, sans trancher** : voir la section « Écarts constatés ». Origine : décision D-121 (site carrière public, vraies offres, vraies données de candidats).
> Style : charte « jules. », palette A (action indigo `#3F4C8C`, fond doux `#E4E8F5`, texte sur fond doux `#27305C`), tokens et composants de `design-system.md` (Bouton, Champ, Case, Carte, Badge, Banniere, EtatVide). Messages `M-CAR-xx` (ils ne s'affichent pas). **Vouvoiement** côté candidat (justifié en section 1). Les mots entre crochets `[ ]` dans un texte sont des **informations à fournir par l'équipe** avant toute mise en ligne (QRC-01, QRC-16) : jamais inventées ici.
> Toutes les personnes, adresses et références des exemples sont **fictives** (`@example.org`, « Samir TEST »).
> **Amendement D-124 (agent ux-ui, 28/11/2026, statut : proposé, à valider par l'équipe)** : (1) le RH_ADMIN peut **rectifier** nom, prénom, e-mail et téléphone (écran **SC-10a**) ; (2) le dépôt ne s'ouvre que si hébergeur du site, hébergeur de la base et région sont renseignés : **un candidat ne voit donc jamais de crochet** (les crochets de ce document ne sont que des repères pour l'équipe), et un dépôt fermé pour ce motif affiche le **même écran** que tout dépôt fermé (**SC-03b**) ; (3) action RH **« Supprimer le CV à la demande du candidat »** (écran **SC-10b**) ; (4) **candidat sans CV** : aucune voie de candidature alternative, mais un **contact RH** (l'adresse RH configurée) dans le texte d'information (SC-03, SC-07) et près du message « CV manquant » (M-CAR-15). Nouveaux messages : **M-CAR-65 à M-CAR-82** (sections 11.5 et 11.6). Nouveaux écarts : E-18 à E-21. Nouvelles questions : QU-CAR-27 à QU-CAR-35. Les règles et les droits ne sont pas modifiés ici.

| Écran | Qui | Règles |
|---|---|---|
| SC-01 Liste des offres (recherche, deux filtres) | Visiteur, sans connexion | RG-CAR-01, 02, 03, 12 |
| SC-02 Détail d'une offre | Visiteur | RG-CAR-02, 03 |
| SC-03 Formulaire de candidature (+ texte d'information) | Visiteur | RG-CAR-05 à 08, 11, 12 |
| SC-04 Accusé de réception (envoi reçu, doublon neutre) | Visiteur | RG-CAR-10, 16 |
| SC-05 Envoi refusé : offre fermée, trop de demandes, problème | Visiteur | RG-CAR-09, 11 |
| SC-06 Offre introuvable ou fermée | Visiteur | RG-CAR-04 |
| SC-07 Mentions légales et confidentialité | Visiteur | QRC-14, RG-CAR-08, 18 |
| SC-08 Bandeau de démonstration | Visiteur (environnement de démo) | RG-CAR-21 |
| SC-09 Signal « nouvelle candidature » : accueil, onglet Offres, Kanban | RH_ADMIN, manager rattaché | RG-CAR-13, 14, 15 |
| SC-10 Fiche candidat « Site carrière » | RH_ADMIN, manager rattaché | RG-CAR-06, 08, 13, 16, 17 |
| SC-11 Publication d'une offre : « Ces textes seront publics » | RH_ADMIN | RG-CAR-03, QRC-15 |
| **SC-03b** Dépôt de candidature non ouvert (même écran pour tous les motifs) | Visiteur | D-124 (2), RG-CAR-08, QRC-16 |
| **SC-10a** Rectifier les coordonnées (panneau) | RH_ADMIN seulement | RG-CAR-18 point 5, D-124 (1) |
| **SC-10b** Supprimer le CV à la demande du candidat, état « Aucun CV » | RH_ADMIN (action) ; manager rattaché (lecture de l'état) | RG-CAR-18 point 10, D-124 (3), CT-CAR-35, 36 |

---

## 1. Principes de conception

| Choix | Décision | Pourquoi |
|---|---|---|
| **Une vitrine, pas l'application** | Pas de barre latérale, pas de menu, pas de rôle. En-tête simple + contenu + pied de page. | Le visiteur n'est pas un utilisateur du SIRH : il doit comprendre en 5 secondes qu'il est sur un site carrière. |
| **Vouvoiement** | « Vous » partout côté candidat. Le tutoiement reste interne (charte §6, `messages-tutoiement.md`). | Le candidat est un inconnu, en situation de demande ; c'est l'usage des sites carrière français ; les textes de rh-metier (« Pour envoyer votre candidature… ») et de rgpd-securite (texte d'information v1) sont **déjà au vouvoiement** : un texte juridique ne se tutoie pas. Un tutoiement serait perçu comme familier, voire déplacé, par un candidat de 50 ans comme de 20 ans. |
| **Jules absent côté candidat** | Aucune mascotte, aucune bulle, aucun conseil de Jules sur les 11 écrans. Seul un mot « jules. » en texte, discret, dans le pied de page (QU-CAR-03). | (1) Jules est l'assistant des collaborateurs, il ne parle pas à un inconnu au nom de l'employeur. (2) Page qui collecte des données personnelles réelles : la charte interdit déjà Jules sur les données sensibles. (3) Crédibilité : un vrai site carrière est sobre ; une mascotte ferait « démonstration » et pourrait faire douter du sérieux du traitement des données. (4) Jules ne promet rien, or l'accusé ne doit rien promettre (RG-CAR-16 point 5). |
| **Sobriété visuelle** | Fond crème `--jules-papier`, cartes blanches, un seul bouton primaire indigo par écran, titres Bricolage Grotesque, texte Figtree 16 px. Pas de photo, pas d'illustration. | Cohérence avec « jules. » sans l'esthétique « applicatif dense ». |
| **Aucune donnée interne** | Liste blanche des champs publics (RG-CAR-03) : intitulé, service (libellé), type de contrat, dates de publication et de clôture, description, profil, compétences. **Jamais** : manager, niveau de classification (Q-CAR-08 A), nombre de candidatures, poste de référence, identifiants. | Minimisation et D-006. |
| **Aucun traceur, aucun service tiers** | Pas de bandeau cookies (il n'y a aucun cookie de suivi), pas d'outil de mesure, pas de police chargée depuis un autre site, pas de bouton de réseau social. | rgpd-securite 6.1 (CT-CAR-27). |
| **Texte d'information à plat** | Le texte d'information est **affiché en entier sur la page du formulaire**, sans zone qui défile à l'intérieur ni menu replié. | RG-CAR-08 point 1 (« lisible sans défilement dans une autre page ») ; la preuve d'information serait fragile si le texte était caché. |
| **Rien n'est conservé avant l'envoi** | Pas de brouillon enregistré, pas de sauvegarde automatique dans le navigateur. Les valeurs saisies restent **à l'écran** en cas d'erreur. | RG-CAR-05 point 5, minimisation. |
| **Responsive** | Deux dispositions : **ordinateur ≥ 1024 px**, **téléphone et tablette < 1024 px** (D-035 : bascule à 1024 px). Contenu max 1120 px (liste) ou 720 px (formulaire, accusé, mentions) centré. **Aucun défilement horizontal** jusqu'à 320 px de large (titres et adresses qui passent à la ligne). Tablette 768 à 1023 px : disposition téléphone, contenu centré (680 px). | D-035 ; CDC §11. |

### Cadre commun des pages publiques (ordinateur)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ (bandeau de démonstration, SC-08, en démo seulement, au-dessus de tout)        │
├──────────────────────────────────────────────────────────────────────────────┤
│ [Nom de l'organisation]  ·  Carrières                         (rien à droite)  │  ← en-tête 72 px, fond blanc
├──────────────────────────────────────────────────────────────────────────────┤
│                              (contenu de l'écran)                              │
├──────────────────────────────────────────────────────────────────────────────┤
│ Mentions légales et confidentialité        [Nom de l'organisation]     jules.   │  ← pied de page, fond doux
│ (démo seulement) Projet M2 SIRH 2026-2027 · données fictives                   │
└──────────────────────────────────────────────────────────────────────────────┘
```

Téléphone : l'en-tête garde le seul nom (48 px), le pied de page passe en 3 lignes empilées, le lien « Mentions légales et confidentialité » est un bouton texte de 44 px de haut. Le **lien d'évitement** « Aller au contenu » est le premier élément au clavier.

---

## 2. Parcours

### 2.1 Visiteur (candidat externe, sans connexion, sans compte)

1. Il ouvre l'adresse du site carrière. Il arrive sur **SC-01** : la liste des offres ouvertes. (Démo : le bandeau SC-08 est en haut.)
2. Il peut chercher un mot ou filtrer par **service** et **type de contrat**, puis cliquer sur **« Afficher les offres »**.
3. Il ouvre une offre : **SC-02** (description, profil, compétences, dates).
4. Il clique sur **« Postuler à cette offre »** : **SC-03**. Il remplit nom, prénom, e-mail, (téléphone), **CV en PDF (obligatoire, D-123)**, (message), lit le texte d'information, coche **« J'ai pris connaissance de ces informations. »**, puis **« Envoyer ma candidature »**.
5. Selon le résultat :
   - envoi accepté ou doublon : **SC-04** « Candidature reçue » (même page dans les deux cas, voir écart E-02) ;
   - offre devenue indisponible, trop de demandes, problème technique : **SC-05** (rien n'est enregistré) ;
   - champ à corriger : il reste sur SC-03, avec les valeurs conservées.
6. À tout moment : **SC-07** « Mentions légales et confidentialité » depuis le pied de page. Une adresse d'offre ancienne ou fausse mène à **SC-06**.

Il ne se connecte jamais, ne suit pas son dossier en ligne, ne reçoit aucun e-mail (RG-CAR-16, D-116).

### 2.2 RH_ADMIN (ex. 1091) : retrouver la candidature reçue

1. **Connexion** : l'accueil affiche, avec les autres alertes, une bannière « À faire » : **« 1 nouvelle candidature reçue par le site carrière : Chargé(e) de paie. »** (SC-09, nombre et intitulé d'offre, **jamais de nom**). Bouton **« Voir la candidature »**.
2. Menu **Admin › Recrutement › Offres** : l'onglet **« Offres »** porte un compteur ; la ligne de l'offre porte le repère **« 1 nouvelle candidature »**.
3. Il ouvre le Kanban de l'offre : la colonne **« Nouveau »** contient la carte avec la source **« Site carrière »** et le repère **« Non consultée »**.
4. Il clique sur le nom : fiche en panneau (**SC-10**) : identité, e-mail, téléphone, message, CV, preuve d'information, référence de candidature, durée de conservation. Son repère disparaît (celui du manager reste : chacun son repère, RG-CAR-14 point 2).
5. Il traite ensuite la carte comme n'importe quelle autre (déplacer, refuser avec motif, noter : écrans du module B, inchangés).
6. Pour une demande d'un candidat (accès, rectification, effacement) : il retrouve la carte par la **référence** (SC-10), puis, dans le bloc « Demandes du candidat » de la fiche (section 10.2) : **« Rectifier les coordonnées »** (SC-10a), **« Supprimer le CV à la demande du candidat »** (SC-10b) ou « Supprimer à la demande du candidat » (effacement complet : écran du module B à ajouter par le développeur selon RG-CAR-18, hors de cette maquette).

### 2.3 MANAGER rattaché à l'offre (ex. 1002)

1. **Connexion** : même bannière sur l'accueil, **limitée à ses offres** : « 1 nouvelle candidature reçue par le site carrière : Chargé(e) de paie. »
2. **Recrutement › Mes offres** : repère « 1 nouvelle candidature » sur la ligne de son offre.
3. Kanban : même carte « Site carrière », mêmes déplacements que ses droits permettent (colonnes « Offre envoyée » et « Intégré » en lecture, comme dans le module B).
4. Fiche (SC-10) : **sans** la référence de candidature (visible du seul RH_ADMIN) et **sans** l'action d'effacement. Son repère disparaît à l'ouverture.
5. Offre dont le manager est devenu inactif : seul le RH_ADMIN est signalé ; le nouveau manager, après réaffectation, voit les cartes reçues avec le repère « Non consultée » (RG-CAR-15).

### 2.4 Les autres rôles

MANAGER non rattaché et COLLABORATEUR : **aucun signal, aucun lien, aucune carte** (réponse identique à « inexistante » côté serveur). Un collaborateur qui veut postuler passe par « Offres ouvertes » de son espace (candidature interne, `candidature-interne.md`), pas par ce site. La 9-box n'est évidemment pas concernée.

---

## 3. SC-01 Liste des offres

### 3.1 Ordinateur (≥ 1024 px)

```
[ bandeau de démonstration en démo ]
┌ [Nom de l'organisation] · Carrières ──────────────────────────────────────────────────────┐

   Nos offres d'emploi                                                      (H1, 32 px)
   3 offres ouvertes

   ┌ Rechercher une offre ──────────────────────────────────────────────────────────────┐
   │ Mot recherché            Service                    Type de contrat                   │
   │ [ intitulé…        ]     [ Tous les services  ▾ ]   [ Tous les contrats  ▾ ]         │
   │                                                          [ Afficher les offres ]      │
   └────────────────────────────────────────────────────────────────────────────────────┘
   ⓘ Vous êtes salarié ? Postulez depuis votre espace, onglet Offres ouvertes.

   ┌────────────────────────────────────────────────────────────────────────────────────┐
   │ Chargé(e) de paie                                                                    │  ← titre de carte 18 px 700
   │ [Ressources humaines]  [CDI]                                                         │  ← badges Neutre
   │ Publiée le 14/12/2026 · Candidature possible jusqu'au 29/01/2027 inclus              │
   │                                                              [ Voir l'offre ]        │  ← secondaire
   └────────────────────────────────────────────────────────────────────────────────────┘
   ┌ Gestionnaire formation … (même carte) ──────────────────────────────────────────────┐
   └────────────────────────────────────────────────────────────────────────────────────┘
   ┌ Assistant(e) RH … ──────────────────────────────────────────────────────────────────┘
```

- **Tri fixe** : date de publication décroissante, puis intitulé (RG-CAR-01 point 1). Aucun contrôle de tri.
- Les cartes ne montrent **que** : intitulé, service, contrat, date de publication, date limite. Pas d'extrait de description (la liste reste courte et lisible), pas de niveau, pas de manager, pas de nombre de candidats.
- **Un seul bouton primaire** par écran : ici aucun (les « Voir l'offre » sont secondaires, car la liste n'a pas d'action principale unique) ; « Afficher les offres » est le primaire du bloc de recherche.
- Toute la carte est cliquable, mais le **lien réel** est le titre (nom accessible : « Chargé(e) de paie, service Ressources humaines, CDI ») ; le bouton « Voir l'offre » a un nom accessible complet : « Voir l'offre Chargé(e) de paie ».
- La phrase « Vous êtes salarié ? … » est l'**information générale** de RG-CAR-12 point 3 (elle ne dépend d'aucune adresse saisie).
- Le **nombre d'offres** en sous-titre est le nombre d'offres **affichées** (après filtre), ce n'est pas une donnée interne.

### 3.2 Téléphone (390 px) et tablette

```
┌──────────────────────────────┐
│ ⚠ Démonstration : offres et  │  (démo)
│ candidatures fictives. …     │
├──────────────────────────────┤
│ [Nom de l'organisation]      │
│ Carrières                    │
├──────────────────────────────┤
│ Nos offres d'emploi          │
│ 3 offres ouvertes            │
│                              │
│ ▸ Rechercher et filtrer      │  ← <details>, fermé ; résumé :
│   Aucun filtre               │     « Rechercher et filtrer · 2 filtres »
│                              │
│ ⓘ Vous êtes salarié ?        │
│ Postulez depuis votre        │
│ espace, onglet Offres        │
│ ouvertes.                    │
│                              │
│ ┌──────────────────────────┐ │
│ │ Chargé(e) de paie        │ │
│ │ [Ressources humaines]    │ │
│ │ [CDI]                    │ │
│ │ Publiée le 14/12/2026    │ │
│ │ Jusqu'au 29/01/2027      │ │
│ │ inclus                   │ │
│ │ [ Voir l'offre ]  (48px) │ │
│ └──────────────────────────┘ │
│ ┌ … autre offre ───────────┐ │
├──────────────────────────────┤
│ Mentions légales et          │
│ confidentialité              │
│ [Nom de l'organisation]      │
│ jules.                       │
└──────────────────────────────┘
```

Rubrique ouverte : les champs s'empilent (mot recherché, service, contrat, bouton pleine largeur « Afficher les offres »). Tablette ≥ 600 px : les deux listes déroulantes se placent côte à côte. Aucun défilement horizontal : les badges passent à la ligne.

### 3.3 Fonctionnement de la recherche et des filtres (simple, sans donnée interne)

- **Mot recherché** : porte sur l'**intitulé** de l'offre seulement (tolère majuscules et accents). Pas de recherche dans les descriptions, pas de suggestions.
- **Service** : liste des libellés des services **qui ont au moins une offre ouverte** (« Tous les services » par défaut). Jamais la liste complète de l'entreprise, jamais un code.
- **Type de contrat** : liste des types **présents dans les offres ouvertes** (CDI, CDD, Stage, Alternance, Freelance selon les offres ; « Tous les contrats » par défaut).
- **Aucun autre filtre** (pas de lieu, de niveau, de salaire, de date).
- Le filtre s'applique **au clic sur « Afficher les offres »** (ou Entrée dans le champ), **jamais au changement d'une liste** : changer le contenu d'une page à l'insu de l'utilisateur clavier ou lecteur d'écran est une barrière d'accessibilité.
- Après application : le focus reste sur le bouton ; le nombre est annoncé (zone `aria-live="polite"`) : M-CAR-05.
- Lien **« Effacer la recherche et les filtres »** visible dès qu'un critère est actif.
- Le mot recherché n'est **jamais** écrit dans l'adresse de la page ni conservé (texte libre saisi par un inconnu) ; les deux filtres (valeurs d'une liste fermée) peuvent l'être (QU-CAR-04).

### 3.4 États de SC-01

| État | Rendu | Message |
|---|---|---|
| **Chargement** | 3 cartes « squelette » ; `aria-busy="true"` ; la liste est produite par le serveur, donc lisible dès l'ouverture sans attendre un script | « Chargement des offres… » (texte caché pour lecteur d'écran) |
| **Aucune offre ouverte** | Carte `EtatVide` discrète (pastille ronde 48 px avec icône « mallette » au trait, **pas de Jules**), pas de filtres | M-CAR-03 |
| **Aucun résultat** (filtre actif) | Même carte, bouton secondaire « Effacer la recherche et les filtres » | M-CAR-04 |
| **Erreur de chargement** | Bannière Erreur (icône + texte), bouton « Recharger la page » ; aucun détail technique | M-CAR-06 |
| **Offre passée en Pourvue pendant la lecture** | La liste ne change qu'au rechargement ; si le visiteur ouvre l'offre, il arrive sur SC-06 | (RG-CAR-01 point 4) |

---

## 4. SC-02 Détail d'une offre

### 4.1 Ordinateur

```
   ‹ Toutes les offres                                                            (lien, 44 px)

   Chargé(e) de paie                                                              (H1)
   [Ressources humaines]  [CDI]
   Publiée le 14/12/2026 · Candidature possible jusqu'au 29/01/2027 inclus

   ┌ colonne principale (≈ 700 px) ─────────────────────────┐ ┌ colonne latérale (320 px) ┐
   │ Description du poste                       (H2)         │ │ ┌───────────────────────┐ │
   │ Texte de l'offre, paragraphes conservés…                │ │ │ Postuler à cette offre│ │ ← primaire
   │                                                         │ │ │ Service : Ressources  │ │
   │ Profil recherché                           (H2)         │ │ │ humaines              │ │
   │ Texte…                                                  │ │ │ Contrat : CDI         │ │
   │                                                         │ │ │ Date limite :         │ │
   │ Compétences souhaitées                     (H2)         │ │ │ 29/01/2027 inclus     │ │
   │ • Paie  • SIRH  • DSN                                   │ │ └───────────────────────┘ │
   │                                                         │ │  (colonne qui reste       │
   │ [ Postuler à cette offre ]   (rappel en fin de page)    │ │   visible au défilement)  │
   └─────────────────────────────────────────────────────────┘ └───────────────────────────┘
```

### 4.2 Téléphone

```
┌──────────────────────────────┐
│ ‹ Toutes les offres          │
│ Chargé(e) de paie            │
│ [Ressources humaines] [CDI]  │
│ Publiée le 14/12/2026        │
│ Candidature possible         │
│ jusqu'au 29/01/2027 inclus   │
│ [ Postuler à cette offre ]   │  ← 48 px, pleine largeur
│                              │
│ Description du poste         │
│ …                            │
│ Profil recherché             │
│ …                            │
│ Compétences souhaitées       │
│ • Paie  • SIRH  • DSN        │
│ [ Postuler à cette offre ]   │  ← rappel en fin de page
└──────────────────────────────┘
```

- Les textes de l'offre sont du **texte simple** : les retours à la ligne sont respectés, aucune mise en forme (gras, lien, liste) n'est interprétée (RG-CAR-03 point 4). Les compétences sont des puces de texte.
- **Jamais affiché** : niveau (« Employé N3 »), manager, poste de référence, nombre de candidats (RG-CAR-03).
- Pas de bouton de partage ni de réseaux sociaux (QU-CAR-10) : l'adresse du navigateur suffit.
- Le bouton « Postuler » est un **lien** vers SC-03 (adresse de l'offre + formulaire) : aucun appel serveur à l'ouverture, hormis le contrôle « offre ouverte ». Si l'offre s'est fermée entre-temps : SC-06.
- États : chargement (squelette de titre et de 3 paragraphes) ; erreur de chargement : bannière M-CAR-06 + lien « Toutes les offres » ; offre inconnue, fermée ou clôturée : **SC-06**.

---

## 5. SC-03 Formulaire de candidature

### 5.1 Ordinateur (colonne centrée de 720 px)

```
   ‹ Revenir à l'offre

   Postuler : Chargé(e) de paie                                                   (H1)
   [Ressources humaines] [CDI] · Candidature possible jusqu'au 29/01/2027 inclus
   Les champs marqués d'une étoile (*) sont obligatoires.                         (14 px)

   ┌ (si erreurs) ─────────────────────────────────────────────────────────────────────┐
   │ ✖ Votre candidature n'a pas été envoyée : 3 champs sont à corriger.   (role=alert)  │
   │   • Adresse e-mail  • Votre CV (joignez-le au format PDF…)  • Cochez la case…       │
   └───────────────────────────────────────────────────────────────────────────────────┘

   ┌ 1. Vos coordonnées ───────────────────────────────────────────────────────────────┐
   │ Nom *                                  Prénom *                                      │
   │ [ TEST                       ]         [ Samir                         ]             │
   │ Adresse e-mail *                                                                     │
   │ [ samir.test                                                             ]           │
   │ ✖ Cette adresse e-mail ne semble pas valide. Elle doit ressembler à                 │
   │   prenom.nom@exemple.fr.                                                             │
   │ Utilisez une adresse que vous consultez : c'est avec elle que vous pourrez          │
   │ faire valoir vos droits sur vos données.                                             │
   │ Téléphone (facultatif)                                                               │
   │ [                                                                        ]           │
   │ Chiffres, espaces, points ou tirets. Le + est accepté au début (exemple : 06 00 00 00 00). │
   └───────────────────────────────────────────────────────────────────────────────────┘
   ┌ 2. Votre CV ──────────────────────────────────────────────────────────────────────┐
   │ Votre CV *                                                                           │
   │ [ Choisir un fichier PDF ]   Aucun fichier choisi                                    │
   │ ✖ Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature.      │
   │   Vous ne pouvez pas déposer de CV ? Ce site n'accepte pas de candidature sans CV.   │   ← M-CAR-80 (D-124)
   │   Pour toute question, écrivez à [adresse e-mail RH].                                │
   │ Obligatoire. Un seul fichier PDF, 2 Mo au plus. N'y joignez ni photo ni pièce        │
   │ d'identité.                                                                          │
   └───────────────────────────────────────────────────────────────────────────────────┘
   ┌ 3. Votre message (facultatif) ────────────────────────────────────────────────────┐
   │ Parlez de votre intérêt pour le poste. N'indiquez aucune information de santé,       │
   │ familiale, religieuse, politique ou syndicale.                                       │
   │ [ zone de texte, 6 lignes ≥ 120 px                                       ]           │
   │                                                              0 / 1 000 caractères   │
   └───────────────────────────────────────────────────────────────────────────────────┘
   ┌ 4. Avant d'envoyer votre candidature ─────────────────────────────────────────────┐
   │ (en démo : encart « Démonstration » M-CAR-30, puis…)                                 │
   │ Texte d'information v2 EN ENTIER (section 8), sans zone qui défile                   │
   │ ☐ J'ai pris connaissance de ces informations. *                                      │
   │ ✖ Pour envoyer votre candidature, cochez la case ci-dessus.                          │
   └───────────────────────────────────────────────────────────────────────────────────┘
   (démo : rappel du bandeau SC-08 juste au-dessus du bouton)
   Vous ne créez pas de compte. Aucun e-mail de confirmation n'est envoyé : un accusé
   s'affiche à l'écran après l'envoi.

   [ Envoyer ma candidature ]   Annuler et revenir à l'offre                  (primaire + tertiaire)
```

Champ-piège (honeypot) : un champ **invisible** dans la page, voir section 9.

### 5.2 Téléphone (390 px)

```
┌──────────────────────────────┐
│ ‹ Revenir à l'offre          │
│ Postuler : Chargé(e) de paie │
│ [Ressources humaines] [CDI]  │
│ Les champs avec * sont       │
│ obligatoires.                │
│                              │
│ 1. Vos coordonnées           │
│ Nom *                        │
│ [                          ] │
│ Prénom *                     │
│ [                          ] │
│ Adresse e-mail *             │
│ [                          ] │
│ Utilisez une adresse que     │
│ vous consultez : …           │
│ Téléphone (facultatif)       │
│ [                          ] │
│ 2. Votre CV                  │
│ Votre CV *                   │
│ [ Choisir un fichier PDF ]   │
│ Aucun fichier choisi         │
│ Obligatoire. PDF, 2 Mo au    │
│ plus.                        │
│ (si erreur) ✖ Joignez votre  │
│ CV au format PDF (2 Mo au    │
│ plus) pour envoyer votre     │
│ candidature.                 │
│ 3. Votre message (facultatif)│
│ [ zone                     ] │
│              0 / 1 000       │
│ 4. Avant d'envoyer …         │
│ (texte d'information v2,     │
│  en entier, à plat)          │
│ ☐ J'ai pris connaissance de  │
│   ces informations. *        │
│ [ Envoyer ma candidature ]   │  ← 48 px, pleine largeur
│ Annuler et revenir à l'offre │
└──────────────────────────────┘
```

Champs 16 px (pas de zoom automatique sur téléphone), clavier adapté (`type="email"` pour l'e-mail, `type="tel"` pour le téléphone), cible de la case 44 px, le libellé de la case est cliquable.

### 5.3 Comportement

| Sujet | Règle d'écran |
|---|---|
| **Rappel de l'offre** | Intitulé, service, contrat et date limite en tête (RG-CAR-05 point 6) ; lien « Revenir à l'offre ». |
| **Contrôle** | Au clic sur « Envoyer ma candidature » (pas à chaque lettre tapée). Chaque erreur est affichée **sous son champ** avec une icône ✖ et un texte ; un résumé en haut les liste, chaque ligne étant un lien vers le champ. Le focus passe au **résumé**. Le serveur refait tous les contrôles : l'écran ne protège rien à lui seul. |
| **Valeurs conservées** | Tout ce qui a été saisi reste. Le **fichier PDF** reste choisi si l'erreur vient d'un autre champ **et que la page n'est pas rechargée** (contrôle sur la page). **Un navigateur ne peut pas remplir un champ « fichier » à la place du candidat** : si la page est reconstruite par le serveur (contrôle refusé côté serveur, JavaScript indisponible, bandeau SC-05 b ou c), le champ CV revient **vide**, est signalé en erreur **avec le message M-CAR-15 (variante b)** et le résumé le liste ; le candidat doit **rechoisir** son fichier (les autres champs restent remplis). Si le fichier est refusé (type, poids, illisible), il est retiré et M-CAR-21 à 24 le disent. Sans CV, la candidature n'est **jamais** envoyée (M-CAR-15 variante a). |
| **CV obligatoire** | Champ marqué « * » comme nom, prénom, e-mail et case, `aria-required="true"`, rappelé par M-CAR-10 et par le mot « Obligatoire » dans l'aide. Aucune erreur n'apparaît avant le clic sur « Envoyer ma candidature » (pas de message à l'ouverture, ni quand le visiteur retire son fichier). Le bouton « Retirer le fichier » vide le champ ; l'erreur n'apparaît qu'au prochain envoi. |
| **Envoi en cours** | Bouton désactivé « Envoi en cours… » (`aria-busy`), annonce « Envoi en cours » : un double clic ne crée qu'une candidature. |
| **Fichier choisi** | Sous le bouton : « Fichier choisi : cv.pdf (300 Ko). » + bouton texte « Retirer le fichier » (cible 44 px). Le nom affiché est seulement celui de l'ordinateur du candidat (il n'est pas conservé côté serveur, RG-CAR-06 point 6). |
| **Compteur du message** | « 0 / 1 000 caractères », annoncé en `aria-live="polite"` **seulement** au franchissement de 900 et de 1 000 caractères (pas à chaque frappe). |
| **Annuler** | Retour à l'offre sans enregistrer. Si des champs sont remplis : pas de fenêtre de confirmation (rien n'a été conservé, aucune perte de donnée enregistrée). |
| **Espace d'écriture** | Zone de message redimensionnable en hauteur seulement, jamais plus large que la colonne. |

### 5.4 États de SC-03

| État | Rendu | Message |
|---|---|---|
| Ouverture | Formulaire vide ; si l'offre n'est plus ouverte, **SC-06** | |
| Chargement | Squelette du titre ; formulaire affiché dès que possible | |
| Erreurs de champ | Résumé + messages sous chaque champ | M-CAR-10 à M-CAR-26 (dont **M-CAR-15 : CV manquant**) |
| CV manquant ou à rechoisir | Champ CV en erreur (✖ + texte + bordure), ligne dans le résumé, focus sur le résumé. **D-124** : en variante (a) seulement, une ligne de **contact RH** sous le message d'erreur (M-CAR-80), reliée au champ ; pas dans le résumé (voir QU-CAR-31) | M-CAR-15 (a) ou (b) + M-CAR-80 |
| Dépôt non ouvert | Écran SC-03b (section 5.5), à la place du formulaire | M-CAR-81, M-CAR-82 |
| Envoi refusé en bloc | Voir SC-05 | M-CAR-40 à M-CAR-42 |
| Succès | SC-04 | |

### 5.5 SC-03b Dépôt de candidature non ouvert (D-124 point 2)

**Quand** le dépôt est fermé, quel qu'en soit le motif : interrupteur du dépôt éteint, **ou** responsable du traitement, adresse RH, hébergeur du site, hébergeur de la base ou région non renseignés. Le texte d'information ne peut donc **jamais** s'afficher avec un crochet à compléter : le formulaire ne s'ouvre pas tant que tout n'est pas renseigné.

**Un seul écran pour tous les motifs.** Le candidat ne peut pas savoir *pourquoi* le dépôt est fermé, ni si la configuration est incomplète :

```
   Postuler : Chargé(e) de paie                                                   (H1)
   ┌ ⚠ ───────────────────────────────────────────────────────────────────────────┐
   │ Le dépôt de candidature n'est pas ouvert pour le moment.                       │   ← M-CAR-81
   │ Revenez nous voir un peu plus tard.                                            │
   └───────────────────────────────────────────────────────────────────────────────┘
   [ Revenir à l'offre ]   Voir les offres ouvertes
```

- Bannière **Attention** (⚠ + texte), `role="status"` à l'ouverture de la page. Même disposition sur téléphone (boutons pleine largeur, 48 px).
- **Si le dépôt se ferme entre l'ouverture du formulaire et l'envoi** : même écran, avec la phrase de plus **M-CAR-82** (« Votre candidature n'a pas été enregistrée. »), `role="alert"`. Rien n'est conservé, les saisies ne sont pas gardées (aucun brouillon, section 1).
- **Aucun message, aucun titre, aucune durée de réponse** ne distingue les motifs. Ne sont **jamais** écrits : « hébergeur », « région », « configuration », « information manquante », « interrupteur », ni le nom d'un réglage.
- Pas d'adresse de contact sur cet écran : le candidat n'a rien à demander tant que le dépôt est fermé.
- Les pages de lecture (liste, détail d'une offre) restent affichées ; sur le détail, le bouton « Postuler à cette offre » est remplacé par la phrase M-CAR-81 (question QU-CAR-33). Les mentions légales (SC-07) n'affichent jamais de crochet au public (question QU-CAR-32).
- Jules est absent (comme sur tous les écrans publics).

---

## 6. SC-04 Accusé de réception

Même page pour un envoi accepté et pour un doublon (E-02). Elle n'est affichée **qu'une seule fois**, juste après l'envoi ; elle n'est pas mise en cache (`no-store`).

### 6.1 Ordinateur (colonne de 720 px) et téléphone

```
   ✔ Candidature reçue                                                            (H1, icône Succès)

   Nous avons bien reçu votre envoi pour l'offre « Chargé(e) de paie »
   le 16/12/2026 à 09:10.

   Si une candidature existe déjà pour cette offre avec cette adresse, elle est
   conservée et aucune nouvelle candidature n'a été créée.

   ┌ Votre référence ───────────────────────────────────────────────┐
   │ K7QM-4D9X-ZT2B                         [ Copier ]  [ Imprimer ] │   ← exemple fictif, Bricolage 800 24 px
   │ Elle vous servira si vous écrivez au service RH.                 │
   └─────────────────────────────────────────────────────────────────┘

   ⓘ Aucun e-mail de confirmation n'est envoyé. Conservez cette page ou notez la référence.
   Il n'y a pas de suivi en ligne de votre candidature.

   Combien de temps vos données sont conservées
   Si votre candidature n'aboutit pas, vos données sont supprimées 2 ans après la décision.
   Si elle reste sans réponse, elles sont supprimées 2 ans après le dernier mouvement.

   Vos droits
   Pour consulter, corriger ou faire supprimer vos données, écrivez à [adresse e-mail RH]
   depuis l'adresse utilisée dans votre candidature, en indiquant votre référence.
   Si elle est introuvable, indiquez votre nom, votre prénom, l'offre et la date d'envoi.
   Réponse sous un mois. Mentions légales et confidentialité

   [ Voir les autres offres ]
```

Sur téléphone : mêmes blocs empilés, boutons « Copier » et « Imprimer » côte à côte puis empilés sous 360 px, « Voir les autres offres » pleine largeur.

- **Le CV, le message et le contenu saisi ne sont pas rappelés** ; ni le nom du manager, ni l'état du Kanban (RG-CAR-16 point 2).
- Titre et première phrase sont **vrais dans les deux cas** : « envoi reçu » (et non « candidature enregistrée »), pour qu'aucun mot ne distingue une création d'un doublon (écart E-02).
- **Copier** : copie la référence (annonce « Référence copiée »). **Imprimer** : ouvre l'impression du navigateur ; une feuille de style d'impression ne garde que le titre, l'offre, la date, la référence et les droits (QU-CAR-08).
- Le texte « 2 ans / dernier mouvement » reprend le texte d'information v2 (écart E-05).
- **Page rechargée ou rouverte plus tard** : le serveur ne remontre pas l'accusé, message **M-CAR-34** avec lien « Voir les offres ».
- État de chargement : bouton d'envoi du formulaire déjà en « Envoi en cours » ; si la réponse n'arrive pas (coupure), le visiteur reste sur SC-03 avec M-CAR-42 (rien ne dit si la carte existe : un nouvel envoi donnera la même page, RG-CAR-16 cas limite).

---

## 7. SC-05 Envoi refusé et SC-06 Offre introuvable ou fermée

### 7.1 SC-05 : trois situations, trois messages, **rien n'est enregistré**

**a) Offre fermée entre l'ouverture du formulaire et l'envoi** (page complète, RG-CAR-09) :

```
   ⚠ Cette offre n'est plus disponible.
   Votre candidature n'a pas été enregistrée.
   [ Voir les autres offres ]
```

**b) Trop de demandes** (limite d'envois, champ-piège, envoi trop rapide : **même message** pour toutes, RG-CAR-11 point 2) : bannière Erreur **au-dessus du formulaire SC-03**, valeurs conservées (le fichier CV à rechoisir si la page est reconstruite, voir SC-03 « Valeurs conservées ») :

```
   ✖ Trop de demandes. Réessayez dans quelques minutes.
```

**c) Problème technique** (échec du dépôt du CV, coupure) : bannière Erreur au-dessus du formulaire, valeurs conservées **sauf le fichier CV si la page est reconstruite** (le champ CV est alors vide, en erreur avec M-CAR-15 variante b : le candidat rechoisit son PDF, un envoi sans CV étant refusé) :

```
   ✖ Un problème est survenu, votre candidature n'a pas été enregistrée. Réessayez.     [ Réessayer ]
```

Aucun message ne cite la cause exacte (jamais « votre adresse est limitée », « champ piège », « base de données »). Téléphone : mêmes bannières, bouton « Réessayer » pleine largeur. Le message (a) est celui de M-CAR-40 ; (b) M-CAR-41 ; (c) M-CAR-42.

### 7.2 SC-06 Offre introuvable ou fermée (RG-CAR-04)

**Réponse unique** pour : référence inexistante ou mal formée, offre en Brouillon, Pourvue, Annulée, clôture dépassée. **La page ne doit rien révéler** sur l'existence passée de l'offre : aucune explication du type « elle a été pourvue » n'est donnée.

```
   (icône information au trait)
   Cette offre n'est plus disponible.
   [ Voir les offres ouvertes ]
```

- Pas de Jules « tête gênée » : la charte l'autorise sur les pages introuvables, mais on le retire ici (QU-CAR-03).
- Même rendu sur téléphone (texte centré, bouton pleine largeur).
- Même titre de page, même contenu, même habillage dans tous les cas.

---

## 8. SC-07 Mentions légales et confidentialité (QRC-14)

Accessible depuis le **pied de page de toutes les pages publiques** et par un lien du formulaire (« Mentions légales et confidentialité (s'ouvre dans un nouvel onglet) », pour ne pas perdre les saisies).

### 8.1 Ordinateur

```
   Mentions légales et confidentialité                                            (H1)
   Texte d'information, version 2 · en vigueur depuis le [date]

   ┌ Sur cette page (sticky, 240 px) ┐  ┌ contenu (≈ 640 px) ──────────────────────────────┐
   │ 1. Qui publie ce site           │  │ 1. Qui publie ce site                              │
   │ 2. Où le site est hébergé       │  │ [raison sociale], [adresse], [contact RH]          │
   │ 3. Vos données de candidature   │  │ 2. Où le site est hébergé  …                       │
   │ 4. Vos droits                   │  │ 3. Vos données de candidature (texte v2)           │
   │ 5. Cookies et suivi             │  │ 4. Vos droits                                      │
   │ 6. Les données techniques       │  │ 5. Cookies et suivi                                │
   │ 7. Fin du site                  │  │ 6. Les données techniques                          │
   └─────────────────────────────────┘  │ 7. Fin du site                                     │
```

Téléphone : le sommaire passe **en haut**, sous forme de liste de liens (cibles 44 px), puis les sections à la suite. Les titres sont des H2 ; chaque lien du sommaire va à l'ancre de sa section. Pas de volet qui se replie.

### 8.2 Contenu (libellés exacts)

| Section | Contenu |
|---|---|
| **1. Qui publie ce site** | « Ce site est édité par [raison sociale de l'organisation réelle, QRC-01], [adresse]. Contact : [adresse e-mail RH de l'organisation]. Directeur de la publication : [nom]. » |
| **2. Où le site est hébergé** | « Le site est hébergé par [hébergeur du site]. Les données de candidature et les CV sont conservés chez [hébergeur de la base et des fichiers], dans la région suivante : [région, QRC-16]. » |
| **3. Vos données de candidature** | Le **texte d'information v2** de la section 8.3, **mot pour mot** le même que sur le formulaire. |
| **4. Vos droits** | « Vous pouvez accéder à vos données, les faire corriger, les faire supprimer ou vous opposer à leur conservation. Écrivez à [adresse e-mail RH] depuis l'adresse utilisée dans votre candidature, en indiquant votre référence (ou, à défaut, votre nom, votre prénom, l'offre et la date d'envoi). Nous répondons sous un mois. Vous pouvez demander la suppression de votre CV seul (voir M-CAR-79). Vous pouvez aussi saisir la CNIL (cnil.fr). » **D-124** : la section 3 (texte d'information) reprend aussi M-CAR-78 (contact RH pour qui ne peut pas déposer de CV). Si une information légale manque, aucun crochet n'est montré au public (QU-CAR-32). |
| **5. Cookies et suivi** | « Ce site n'utilise aucun cookie de suivi, aucun outil de mesure d'audience et aucun service d'un autre site. [Si un cookie technique est posé : le lister ici (à vérifier par le développeur et rgpd-securite).] » |
| **6. Les données techniques** | Proposition de rédaction, **à faire valider par rgpd-securite** (écart E-10) : « Pour protéger le formulaire contre les envois en masse, nous gardons au plus 24 heures un code illisible calculé à partir de votre connexion et de votre adresse e-mail. Il ne permet pas de vous reconnaître et n'est jamais relié à votre candidature. » |
| **7. Fin du site** | « Ce site est ouvert jusqu'au [date de fermeture, QRC-03]. À cette date, les données de candidature [seront supprimées / continueront d'être traitées par [responsable après projet]]. » (texte exact selon la décision de l'équipe) |

### 8.3 Texte d'information, version 2 (repris de `docs/rgpd/site-carriere.md` 3.1, amendé par D-123, puis par D-124 : deux phrases ajoutées, QU-CAR-29)

> **Amendement D-124** : deux phrases sont ajoutées, **en gras ci-dessous** : le **contact RH** pour le candidat qui ne peut pas déposer de CV (M-CAR-78, dans « Ce que nous recevons ») et la **possibilité de demander la suppression du seul CV** avec sa conséquence (M-CAR-79, dans « Vos droits »). L'adresse RH est **l'adresse configurée** : jamais une adresse inventée. Comme le dépôt ne s'ouvre qu'avec toutes les informations (SC-03b), aucun crochet n'apparaît chez un candidat. Un texte modifié après sa création en base est une **nouvelle version** (QU-CAR-29).

> **Changement par rapport à la version 1** : une seule mention, « CV en PDF (facultatif) » devient « **CV en PDF (obligatoire)** ». D-123 prévoit la version 2 si la formulation change ; rien n'étant en ligne, il n'y a pas d'ancienne version à conserver côté candidats. **Texte à confirmer par rgpd-securite** (QU-CAR-26) : la source `docs/rgpd/site-carriere.md` n'est pas modifiée ici.

C'est **ce texte qui s'affiche en entier sur SC-03**, au-dessus de la case, sous le titre **« Avant d'envoyer votre candidature »**. Chaque paragraphe commence par un mot-clé en gras.

> **Qui est responsable de vos données** : [raison sociale de l'organisation réelle]. Contact pour toute question : [adresse e-mail RH de l'organisation].
> **Pourquoi** : examiner votre candidature **à cette offre** et organiser le recrutement. Vous demandez vous-même cet examen.
> **Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), **CV en PDF (obligatoire)**. Merci de **ne pas** y indiquer de photo, d'âge, d'informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l'examen de votre candidature. **Le CV est obligatoire : ce site ne propose pas d'autre façon de candidater. Si vous ne pouvez pas déposer de CV, ou pour toute question sur ce point, vous pouvez écrire à [adresse e-mail RH]. Ce message ne remplace pas une candidature.**
> **Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. Aucune décision n'est prise automatiquement : pas de score, pas de tri automatique.
> **Qui les héberge** : [hébergeur du site] et [hébergeur de la base et des fichiers], situés [région].
> **Combien de temps** : si votre candidature n'aboutit pas, vos données sont **supprimées 2 ans après la décision**. Si elle reste sans réponse, 2 ans après le dernier mouvement. Elles sont supprimées plus tôt à votre demande.
> **Vos droits** : accès, rectification, effacement, opposition : écrivez à [adresse RH] **depuis l'adresse utilisée dans votre candidature**, en indiquant votre référence. Réponse **sous un mois**. **Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen.** Vous pouvez aussi saisir la CNIL (cnil.fr).
> **Ce que nous ne faisons pas** : aucun e-mail de confirmation (accusé à l'écran seulement), aucun cookie de suivi, aucune publicité, aucune transmission à d'autres entreprises.
> **Votre case à cocher** sert uniquement à noter que vous avez lu ce texte. Si vous ne la cochez pas, vous ne pouvez pas envoyer ; cela n'a aucune autre conséquence.
> Si vous êtes salarié, vous pouvez aussi postuler depuis votre espace : votre manager actuel n'y est pas prévenu. Par ce site, **le responsable de l'offre peut voir votre nom**.

Remarques de mise en page : « l'entreprise » devient le responsable réel (QRC-01) ; le texte ne cite **aucun nom de manager** ; le dernier paragraphe est à la fin du texte. Le libellé du dernier paragraphe, « Si vous êtes salarié de l'entreprise » dans la source rgpd, est écrit ici « Si vous êtes salarié » tant que le nom de l'organisation n'est pas connu. En **démonstration**, une phrase s'ajoute **avant** le texte (M-CAR-30).

---

## 9. SC-08 Bandeau de démonstration

Présent **uniquement** si l'environnement est la démonstration (réglage de l'environnement, Q-CAR-07 A) ; **absent** en environnement réel (critère RG-CAR-21).

```
┌────────────────────────────────────────────────────────────────────────────┐
│ ⚠ Démonstration : offres et candidatures fictives. N'envoyez aucune donnée réelle. │   fond Attention #FFF0D6, texte #7A4A00
└────────────────────────────────────────────────────────────────────────────┘
```

- Texte **exact** de RG-CAR-21 : « Démonstration : offres et candidatures fictives. N'envoyez aucune donnée réelle. »
- Visible sur **toutes** les pages publiques : SC-01, 02, 03, 04, 05, 06 et 07 (défaut bloquant à la recette s'il manque une page). Au-dessus de l'en-tête, pleine largeur, 100 % du texte visible (jamais tronqué : passe sur 2 ou 3 lignes sur téléphone).
- **Non fermable** (pas de bouton « Fermer ») ; **non sticky** sur téléphone (il prendrait trop de place), mais **répété** sur SC-03 juste au-dessus du bouton « Envoyer ma candidature ».
- Icône + mot « Démonstration » : l'information ne repose pas sur la couleur seule. Contraste texte/fond 6,7:1.
- Le pied de page ajoute en démo la mention de la charte §7.6 : « Projet M2 SIRH 2026-2027 · données fictives ».
- Sur SC-03 en démo, avant le texte d'information : M-CAR-30.

---

## 10. Côté RH_ADMIN et manager rattaché

### 10.1 SC-09 Le signal « nouvelle candidature »

**Accueil, ordinateur (RH_ADMIN)** : même style que la bannière « À faire » du module B (`module-b-recrutement.md` §3.2), `role="status"`, jamais un nom.

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ ⓘ À faire : 1 nouvelle candidature reçue par le site carrière (Chargé(e) de paie).     │
│                                                              [ Voir la candidature ]  │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

**Accueil, téléphone (manager)** : carte « À faire » empilée avec la même phrase, bouton « Voir la candidature » pleine largeur, nombre seulement dans les « stories » (« Candidatures : 1 »), jamais le nom (D-066 QTR-02).

**Onglet « Offres » et ligne de l'offre** :

```
Recrutement                                              
[ Offres · 1 nouvelle ]  [ Calendrier ]  [ Statistiques ]
┌────────────────────────────────────────────────────────────────────────────┐
│ Chargé(e) de paie     ✔ Publiée   · 4 candidats    ● 1 nouvelle candidature  │
└────────────────────────────────────────────────────────────────────────────┘
```

Le manager voit le même repère sur **Mes offres**, **seulement** sur ses offres.

**Kanban de l'offre** :

```
Nouveau · 2
┌───────────────────────────────────────┐
│ TEST Samir        [Site carrière]     │  ← source en pastille texte (Information)
│ Candidature du 16/12/2026             │
│ ● Non consultée                       │  ← repère : icône + mot, pas la couleur seule
│ [ Déplacer vers ▾ ]                   │
└───────────────────────────────────────┘
```

- La carte reste **identique aux autres** (nom, prénom, date, source, glisser-déposer **et** « Déplacer vers ») ; seules s'ajoutent la source « Site carrière » et le repère.
- Le repère de **chaque personne** disparaît quand **elle** ouvre la fiche ; il est calculé côté serveur.
- Le signal ne donne que **l'intitulé et le nombre** (« 3 nouvelles candidatures pour Chargé(e) de paie »), jamais le nom, ni l'e-mail.
- **Doublon refusé, envoi refusé, limite atteinte : aucun signal** (RG-CAR-14 point 5). Exception à valider : un **compteur anonyme de doublons écartés**, visible du **RH_ADMIN seulement**, sur la ligne de l'offre : « 2 envois écartés comme doublons » (proposition rgpd-securite QRC-09, voir écart E-04).
- Alerte de plafond (QRC-17, si retenue) : bannière Attention pour le RH_ADMIN « Cette offre a reçu un nombre inhabituel de candidatures aujourd'hui. Les nouveaux envois sont refusés jusqu'à demain. » (texte à valider).
- Aucun signal pour MANAGER non rattaché ni COLLABORATEUR.
- **Pas de nouvelle apparition de Jules** : la carte astuce du Kanban (module B, RI-04) reste telle quelle ; on n'ajoute rien.

États : chargement du bloc d'accueil = squelette (le reste de l'accueil s'affiche) ; erreur du bloc = texte + « Réessayer » ; aucune nouvelle candidature = pas de bannière.

### 10.2 SC-10 Fiche candidat « Site carrière » (panneau, onglet Candidature)

```
┌ TEST Samir ───────────────────────────────────────────────────────── [Fermer] ┐
│ Chargé(e) de paie · Nouveau · Source : Site carrière · Candidature du 16/12/2026  │
│ ─ Coordonnées ─                                                                   │
│ E-mail : samir.test@example.org       Téléphone : +33 6 39 98 12 34 (si renseigné)│
│ ─ Message du candidat ─                                                           │
│ « … » (texte brut, 6 lignes puis « Lire la suite »)                               │
│ ─ CV ─                                                                            │
│ CV de Samir TEST    [ Ouvrir le CV ]                                              │
│ ⚠ Ce fichier vient d'un inconnu : ouvrez-le avec un lecteur à jour.               │
│ ─ Information du candidat ─                                                       │
│ Information acceptée le 16/12/2026 à 09:10 (texte v2)                             │
│ Référence de candidature : K7QM-4D9X-ZT2B      (RH_ADMIN seulement)               │
│ Conservation : calculée à la décision (2 ans après un refus)                      │
└────────────────────────────────────────────────────────────────────────────────┘
```

- Le **manager rattaché** voit la même fiche **sans** la ligne « Référence de candidature ».
- Message et coordonnées sont rendus **comme du texte** (jamais interprétés). Le nom du fichier d'origine n'est jamais affiché (libellé neutre « CV de [prénom nom] »).
- Conservation : « Conservation jusqu'au 17/12/2028 » après un refus ; « Conservation : calculée à la décision » tant que la candidature est en cours (RG-CAR-17).
- Historique, onglet « Historique » : première ligne « Candidature créée par le site carrière : Nouveau, 16/12/2026 09:10, auteur : Système (site carrière) ».
- Téléphone : le panneau passe en plein écran, les blocs s'empilent, « Ouvrir le CV » pleine largeur.
- **Candidat intégré** (écart E-13) : la mention de conservation suit la décision finale de l'équipe ; la maquette affiche « Conservation : voir la fiche d'onboarding » en attendant.

### 10.2 bis Fiche « Site carrière » : le bloc « Demandes du candidat » (D-124)

Tout en bas de la fiche SC-10 (après « Information du candidat »), **RH_ADMIN seulement**. Le manager rattaché ne voit **ni ce bloc, ni ses boutons** (pas même grisés) ; un appel direct est refusé par le serveur (M-CAR-72, M-CAR-77). Tutoiement. Jules est absent (données de candidat réelles).

```
┌ TEST Samir ───────────────────────────────────────────────────────── [Fermer] ┐
│ … (fiche SC-10 inchangée : coordonnées, message, CV, information du candidat) …   │
│ ─ CV ─                                                                            │
│ CV de Samir TEST    [ Ouvrir le CV ]                                              │
│ ─ Demandes du candidat (RH_ADMIN) ─                                               │
│ À utiliser seulement après une demande écrite reçue depuis l'adresse e-mail de la │
│ candidature (référence ou, à défaut, nom, prénom, offre et date).                 │
│ [ Rectifier les coordonnées ]  [ Supprimer le CV à la demande du candidat ]       │
│ [ Supprimer à la demande du candidat ]  ← effacement complet, déjà prévu          │
│                                          (RG-CAR-18 point 6), non détaillé ici    │
└────────────────────────────────────────────────────────────────────────────────┘
```

- « Rectifier les coordonnées » : bouton **secondaire**. « Supprimer le CV… » et « Supprimer à la demande… » : bouton **tertiaire danger** (pas de gros bouton rouge sur la fiche : la confirmation en fenêtre fait le travail, design-system « Danger toujours précédé d'une confirmation »).
- **Téléphone** : les trois boutons s'empilent, pleine largeur, 48 px, dans cet ordre : rectifier, supprimer le CV, supprimer la candidature.
- Le bloc est **le même pour un candidat Refusé** (ses données sont conservées jusqu'à la purge : les droits s'exercent encore). Pour un candidat **Intégré**, voir SC-10b (suppression du CV impossible) et QU-CAR-28 (rectification).

### 10.2 ter SC-10a Rectifier les coordonnées (D-124 point 1, RG-CAR-18 point 5)

**Qui** : RH_ADMIN seulement (contrôle serveur). **Quoi** : nom, prénom, adresse e-mail, téléphone d'une candidature « Site carrière ». **Pas** le CV (aucun champ « CV » ici : le CV ne peut pas être « retiré » par une rectification), pas le message, pas la date, pas la source.

**Forme** : le formulaire **remplace le contenu du panneau de la fiche** (même panneau de 560 px, titre H2 « Rectifier les coordonnées de Samir TEST », lien « ‹ Retour à la fiche »). Pas un second panneau par-dessus le premier : un seul calque, le retour est évident, plus simple au clavier et sur tablette.

Ordinateur (champs préremplis avec les valeurs actuelles, **un champ par ligne, libellé au-dessus**) :

```
┌ Rectifier les coordonnées de Samir TEST ──────────────────────── [Fermer] ┐
│ ‹ Retour à la fiche                                                         │
│ ⓘ Corrige ces coordonnées seulement à la demande du candidat, reçue depuis  │
│   l'adresse e-mail de sa candidature. Les anciennes valeurs ne sont pas     │
│   conservées.                                                               │
│                                                                             │
│ ┌ (si erreurs) ──────────────────────────────────────────────────────────┐ │
│ │ ✖ Les corrections n'ont pas été enregistrées : 1 champ est à corriger.   │ │
│ │   • Adresse e-mail                                       (role="alert")  │ │
│ └──────────────────────────────────────────────────────────────────────┘ │
│ Nom *                                                                       │
│ [ TEST                                                           ]          │
│ Prénom *                                                                    │
│ [ Samir                                                          ]          │
│ Adresse e-mail *                                                            │
│ [ samir.test                                                     ]          │
│ ✖ Cette adresse e-mail ne semble pas valide. Elle doit ressembler à         │
│   prenom.nom@exemple.fr.                                                    │
│ Le candidat devra écrire depuis cette adresse pour ses prochaines demandes. │
│ Téléphone (facultatif)                                                      │
│ [ +33 6 39 98 12 34                                              ]          │
│ Chiffres, espaces, points ou tirets. Le + est accepté au début.             │
│                                                                             │
│ [ Enregistrer les corrections ]    Annuler                                  │
└─────────────────────────────────────────────────────────────────────────┘
```

Téléphone (390 px) : panneau **plein écran**, mêmes blocs empilés, champs 16 px (pas de zoom automatique), `type="email"` et `type="tel"`, bouton « Enregistrer les corrections » pleine largeur 48 px, « Annuler » dessous en tertiaire ; la barre d'actions reste visible au bas de l'écran quand le clavier est ouvert.

**Parcours**
1. Dans la fiche, clic sur « Rectifier les coordonnées » : le panneau montre le formulaire, **valeurs actuelles préremplies**, focus sur le titre puis le premier champ.
2. Les **contrôles sont identiques à ceux du formulaire public** (RG-CAR-05 + D-026) et refaits par le serveur : nom et prénom 1 à 100 caractères, espaces de début et de fin supprimés ; e-mail de forme valide, 254 caractères au plus, enregistré en minuscules ; téléphone facultatif (chiffres, espaces, points, tirets, « + » au début, 20 caractères au plus) ; refus d'un texte qui commence par `=`, `+`, `-` ou `@` (le « + » reste permis au début du téléphone). **Les messages sont les mêmes, au tutoiement** (M-CAR-67). Le téléphone peut être **vidé** (rectification valide) ; nom, prénom et e-mail ne le peuvent pas.
3. Clic sur « Enregistrer les corrections » : contrôle ; erreurs sous chaque champ + résumé en haut, focus sur le résumé (comme SC-03). Si **rien n'a changé** : message M-CAR-68, rien n'est enregistré, pas de fenêtre.
4. Si tout est valide : **fenêtre de confirmation** (modale ≤ 560 px, plein écran sur téléphone), car les anciennes valeurs ne sont pas conservées :

```
   ┌ Corriger les coordonnées de Samir TEST ? ─────────────────────────────────┐
   │ Adresse e-mail : samir.test@example.org  →  samir.test2@example.org          │
   │ Téléphone : +33 6 39 98 12 34  →  (vide)                                      │
   │ Les anciennes valeurs ne seront pas conservées. Le candidat devra écrire      │
   │ depuis sa nouvelle adresse e-mail pour ses prochaines demandes.               │  ← seulement si l'e-mail change
   │ [ Enregistrer les corrections ]      [ Revenir au formulaire ]                │
   └────────────────────────────────────────────────────────────────────────┘
```
   Seuls les champs **modifiés** sont listés. Bouton primaire (pas danger : rien n'est supprimé). Échap = « Revenir au formulaire ».
5. Après confirmation : le panneau revient sur la **fiche**, mise à jour, avec une bannière **Succès** persistante en haut (M-CAR-71, `role="status"`, bouton « Fermer »), et le focus sur cette bannière. Le Kanban affiche le nouveau nom au prochain affichage.
6. **Journal et historique** : le journal technique reçoit « Rectification : date, auteur, identifiant opaque de la carte, **noms des champs modifiés seulement** » : **aucune valeur** (ni ancien ni nouveau nom, e-mail, téléphone). L'onglet « Historique » de la carte (nominatif, supprimé avec la carte) ajoute « Coordonnées corrigées (champs : adresse e-mail, téléphone) », date et heure, auteur ; **jamais les valeurs**.

| État | Rendu | Message |
|---|---|---|
| Ouverture | Formulaire prérempli, aucune erreur | M-CAR-66 |
| Enregistrement en cours | Bouton désactivé « Enregistrement en cours… » (`aria-busy`), annonce « Enregistrement en cours » ; un double clic ne fait qu'une correction | M-CAR-66 |
| Erreur de champ | ✖ + texte sous le champ, bordure, résumé en haut | M-CAR-67, M-CAR-68 |
| Adresse déjà prise sur la même offre | Erreur sous le champ e-mail (sous réserve de QU-CAR-27) | M-CAR-69 |
| Succès | Retour à la fiche + bannière Succès | M-CAR-71 |
| Candidature disparue (purge, effacement par un collègue) | Bannière Erreur dans le panneau, rien n'est modifié ; bouton « Fermer » | M-CAR-72 |
| Droit refusé (appel direct par un autre rôle) | Même texte, sans détail | M-CAR-72 |
| Problème technique | Bannière Erreur, **valeurs saisies conservées** à l'écran, bouton « Réessayer » | M-CAR-72 |
| Candidat **Refusé** | Action possible, identique (données conservées jusqu'à la purge) | — |
| Candidat **Intégré** | Action possible **avec une ligne d'information** au-dessus du formulaire (« Cette correction ne modifie pas la fiche du collaborateur… », M-CAR-72), sous réserve de QU-CAR-28 | M-CAR-72 |

### 10.2 quater SC-10b Supprimer le CV à la demande du candidat (D-124 point 3, RG-CAR-18 point 10)

**Qui** : RH_ADMIN seulement. **Effet** : le fichier est supprimé définitivement ; la carte et ses autres données restent, **dans un état valide** (pas de suppression en cascade, pas de blocage du Kanban ni des entretiens). L'obligation du CV ne vaut qu'au dépôt (RG-CAR-06) ; elle ne s'applique jamais à la vie de la carte.

**a) Le bouton** : « Supprimer le CV à la demande du candidat », dans le bloc « Demandes du candidat », visible **seulement si la carte a un CV** et n'est pas Intégré.

**b) La fenêtre de confirmation** (modale ≤ 560 px ; plein écran sur téléphone avec actions empilées ; le focus est placé sur **« Annuler »**, action sûre) :

```
   ┌ Supprimer le CV de Samir TEST ? ─────────────────────────────────────────┐
   │ À faire seulement si le candidat l'a demandé par écrit, depuis l'adresse    │
   │ e-mail de sa candidature.                                                   │
   │                                                                             │
   │ Ce qui va se passer :                                                       │
   │  • le fichier du CV est supprimé définitivement : personne ne pourra le     │
   │    rouvrir ni le récupérer ;                                                │
   │  • la candidature reste dans le Kanban, avec le nom, l'e-mail, le           │
   │    téléphone et le message ;                                                │
   │  • sans CV, tu peux continuer à la traiter ; le service RH peut aussi ne    │
   │    pas poursuivre son examen : dis-le au candidat dans ta réponse ;         │
   │  • une ligne est ajoutée à l'historique (date et auteur, rien d'autre).     │
   │                                                                             │
   │ [ Annuler ]                       [ Supprimer le CV ]  ← bouton Danger      │
   └────────────────────────────────────────────────────────────────────────┘
```

**c) Après la suppression** : la fiche se recharge avec une bannière Succès (M-CAR-76) et la section CV prend l'état **« Aucun CV »** :

```
│ ─ CV ─                                                                           │
│ Aucun CV                                                                         │
│ CV effacé à la demande du candidat, 20/12/2026.                                  │
│ La candidature n'est pas bloquée : tu peux la déplacer, la refuser et            │
│ planifier un entretien comme d'habitude.                                         │
│ [ Ajouter un CV (PDF) ]   ← RH_ADMIN seulement, écran « remplacer le CV » du     │
│                             module B (RG-REC-18), mêmes contrôles qu'au dépôt   │
```

- Le bouton « Ouvrir le CV » **disparaît**, ainsi que l'avertissement « Ce fichier vient d'un inconnu… » (plus de fichier). La date est celle du jour de la suppression ; **aucun motif ni donnée personnelle** n'est écrit.
- Le **manager rattaché** voit le même état « Aucun CV » et la même date, **sans** le bouton « Ajouter un CV (PDF) » ni les boutons du bloc « Demandes du candidat ».
- **Aucune action ne crée un « sans CV » ailleurs** : le formulaire SC-10a n'a pas de champ CV, et il n'existe aucun bouton « Retirer le CV » (RG-CAR-18 cas limite). Après suppression, **seul le dépôt d'un nouveau PDF** est proposé.
- La carte sans CV reste modifiable : la rectification du nom (SC-10a) **ne demande jamais de nouveau CV** (CT-CAR-35).
- **Journal** : « Effacement du CV à la demande : date, auteur, identifiant opaque de la carte, résultat (fichier supprimé / échec) », **sans nom ni nom de fichier**. L'historique de la carte : « CV effacé à la demande du candidat », date, auteur.

**d) Candidat Intégré : action désactivée, avec explication visible** (jamais un simple bouton grisé muet) :

```
│ ─ Demandes du candidat (RH_ADMIN) ─                                              │
│ [ Rectifier les coordonnées ]                                                    │
│ [ Supprimer le CV à la demande du candidat ]   ← désactivé (aria-disabled)       │
│ ⓘ Impossible : cette candidature est au statut « Intégré ». Ses données ont     │
│   été reprises dans le dossier du salarié. Pour une demande de suppression,     │
│   suis la procédure du dossier du salarié.                        (M-CAR-73)     │
```

- Le bouton garde sa place, reste **atteignable au clavier** (`aria-disabled="true"`, pas `disabled`), est relié à l'explication par `aria-describedby`, et un clic ou « Entrée » n'ouvre **aucune** fenêtre : le focus va sur l'explication. L'explication est **toujours écrite** sous le bouton (jamais dans une info-bulle seule).
- Le serveur **refuse** de toute façon (M-CAR-77) : le grisé n'est pas la protection.
- Candidat **Refusé** : action possible comme pour les autres.

| État | Rendu | Message |
|---|---|---|
| Ouverture de la fenêtre | Focus sur « Annuler » | M-CAR-74 |
| Suppression en cours | Bouton « Suppression en cours… » désactivé (`aria-busy`) ; la fenêtre ne se ferme pas | M-CAR-74 |
| Succès | Fenêtre fermée, bannière Succès, section « Aucun CV », focus sur la bannière | M-CAR-75, M-CAR-76 |
| CV déjà supprimé (un collègue a agi avant) | Fenêtre fermée, bannière Information, rien n'est modifié | M-CAR-77 |
| Carte disparue | Bannière Erreur | M-CAR-77 |
| Intégré | Bouton désactivé + explication ; serveur : refus | M-CAR-73, M-CAR-77 |
| Droit refusé | Texte sans détail | M-CAR-77 |
| Problème technique (échec de suppression du fichier) | Bannière Erreur ; **la section CV reste inchangée** (« Ouvrir le CV » toujours là) ; « Réessayer » | M-CAR-77 |

### 10.3 SC-11 Publication d'une offre : textes publics (RG-CAR-03, QRC-15)

Dans le formulaire de l'offre (module B, RB-04), au-dessus des champs « Description », « Profil recherché » et « Compétences » :

```
ⓘ Ces textes seront publics sur le site carrière. N'y écris aucun nom de personne, aucun numéro, aucune information interne.
```

À la publication, avant « Publier » : case obligatoire (QRC-15 A, retenue par défaut) :

```
☐ J'ai relu : aucun nom de personne, aucun numéro, aucune donnée interne.
✖ (si non cochée) Pour publier, coche d'abord cette case : les textes de l'offre seront lisibles par tout le monde.
```

Écran interne, **tutoiement**. Le niveau de classification et le manager rattaché ne sont pas repris dans la page publique ; un petit rappel « Public : service, type de contrat, dates, description, profil, compétences. Interne : niveau, manager, poste de référence. » est à côté des champs concernés.

---

## 11. Libellés et messages exacts

Les messages viennent d'une **liste unique** (jamais écrits en dur dans les écrans). Vouvoiement. Aucun jargon (« erreur 403 », « null », « payload », « serveur », « base de données »).

### 11.1 Pages et boutons

| Code | Où | Texte |
|---|---|---|
| M-CAR-01 | En-tête | « [Nom de l'organisation] · Carrières » |
| M-CAR-02 | Titre de SC-01 / sous-titre | « Nos offres d'emploi » / « 3 offres ouvertes » (« 1 offre ouverte ») |
| M-CAR-03 | SC-01 aucune offre | « Aucune offre ouverte pour le moment. » + « Revenez nous voir un peu plus tard. » |
| M-CAR-04 | SC-01 aucun résultat | « Aucune offre ne correspond à votre recherche. » + bouton « Effacer la recherche et les filtres » |
| M-CAR-05 | Annonce après filtre | « 3 offres correspondent à votre recherche. » / « 1 offre correspond à votre recherche. » |
| M-CAR-06 | SC-01, SC-02 erreur de chargement | « Cette page ne s'affiche pas pour le moment. Rechargez la page. Si le problème continue, réessayez un peu plus tard. » + « Recharger la page » |
| M-CAR-07 | SC-01 salariés | « Vous êtes salarié ? Postulez depuis votre espace, onglet Offres ouvertes. » |
| M-CAR-08 | Champs de recherche | « Mot recherché » ; « Service » (« Tous les services ») ; « Type de contrat » (« Tous les contrats ») ; bouton « Afficher les offres » |
| M-CAR-09 | Carte d'offre / détail | « Publiée le 14/12/2026 » ; « Candidature possible jusqu'au 29/01/2027 inclus » ; « Voir l'offre » ; « Toutes les offres » ; « Postuler à cette offre » ; sections « Description du poste », « Profil recherché », « Compétences souhaitées » |

### 11.2 Formulaire : libellés, aides, erreurs de champ

| Code | Champ | Libellé / aide / erreur |
|---|---|---|
| — | Titres de section | « 1. Vos coordonnées », « 2. Votre CV », « 3. Votre message (facultatif) », « 4. Avant d'envoyer votre candidature » |
| M-CAR-10 | Rappel | « Les champs marqués d'une étoile (*) sont obligatoires. » |
| M-CAR-11 | Nom, Prénom | Libellés « Nom * », « Prénom * » ; vide : « Indiquez votre nom. » / « Indiquez votre prénom. » ; trop long : « Votre nom fait 101 caractères : 1 de trop. Raccourcissez-le (100 au plus). » |
| M-CAR-12 | E-mail | Libellé « Adresse e-mail * » ; aide : « Utilisez une adresse que vous consultez : c'est avec elle que vous pourrez faire valoir vos droits sur vos données. » ; vide : « Indiquez votre adresse e-mail. » ; format : « Cette adresse e-mail ne semble pas valide. Elle doit ressembler à prenom.nom@exemple.fr. » ; trop longue : « Cette adresse e-mail est trop longue (254 caractères au plus). » |
| M-CAR-13 | Téléphone | Libellé « Téléphone (facultatif) » ; aide : « Chiffres, espaces, points ou tirets. Le + est accepté au début (exemple : 06 00 00 00 00). » ; erreur : « Ce numéro ne semble pas valide. Utilisez des chiffres, des espaces, des points ou des tirets (20 caractères au plus). » |
| M-CAR-14 | Début interdit (`=`, `+`, `-`, `@`) | « Ce texte ne peut pas commencer par ce signe. Retirez-le. » ; dans le message, avec la ligne : « La ligne 3 de votre message commence par un signe qui n'est pas accepté (= + - @). Retirez-le. » |
| M-CAR-15 | **CV : manquant (D-123)** | **(a) Aucun fichier à l'envoi** : « Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature. » Même texte dans le résumé M-CAR-28, ligne « Votre CV », lien vers le champ. Annonce : le résumé est lu en `role="alert"` ; le champ porte `aria-invalid="true"` et le message est relié par `aria-describedby` (lu après le libellé « Votre CV, obligatoire »). **(b) Page reconstruite, fichier à rechoisir** : « Votre CV n'a pas été conservé. Choisissez-le à nouveau : il est obligatoire pour envoyer votre candidature. » (le navigateur ne peut pas le remettre dans le champ). **D-124** : sous la variante (a), la ligne de contact **M-CAR-80** (adresse RH configurée). |
| M-CAR-20 | CV : libellé / aide | « Votre CV * » (obligatoire, D-123) ; bouton « Choisir un fichier PDF » ; « Aucun fichier choisi » ; aide : « Obligatoire. Un seul fichier PDF, 2 Mo au plus. N'y joignez ni photo ni pièce d'identité. » ; après choix : « Fichier choisi : cv.pdf (300 Ko). » ; bouton « Retirer le fichier » |
| M-CAR-21 | CV : mauvais type | « Seuls les fichiers PDF sont acceptés (2 Mo au plus). » |
| M-CAR-22 | CV : trop lourd | « Ce fichier fait 2,5 Mo : c'est trop lourd. Choisissez un PDF de 2 Mo au plus. » |
| M-CAR-23 | CV : illisible, vide, protégé, refusé | « Ce fichier ne peut pas être lu. Choisissez un autre PDF, sans mot de passe. » ; si le fichier est retiré après un refus : « Votre CV n'a pas été conservé. Choisissez-le à nouveau : il est obligatoire pour envoyer votre candidature. » (même texte que M-CAR-15 variante b) |
| M-CAR-24 | CV : contenu refusé (QRC-10 A, texte dépendant de la décision) | « Ce fichier ne peut pas être accepté. Enregistrez votre CV à nouveau en PDF simple, puis réessayez. » |
| M-CAR-25 | Message : libellé / consigne | « Votre message (facultatif) » ; « Parlez de votre intérêt pour le poste. N'indiquez aucune information de santé, familiale, religieuse, politique ou syndicale. » ; compteur « 0 / 1 000 caractères » |
| M-CAR-26 | Message : trop long / mot sensible | « Votre message fait 1 012 caractères : 12 de trop. Raccourcissez-le (1 000 au plus). » ; « Ce texte ne semble pas lié au poste. Reformulez votre message ou laissez ce champ vide. » |
| M-CAR-27 | Case | Libellé « J'ai pris connaissance de ces informations. * » (voir E-01) ; erreur : « Pour envoyer votre candidature, cochez la case ci-dessus. » |
| M-CAR-28 | Résumé d'erreurs | « Votre candidature n'a pas été envoyée : 2 champs sont à corriger. » (« 1 champ est à corriger. ») |
| M-CAR-29 | Sous le bouton | « Vous ne créez pas de compte. Aucun e-mail de confirmation n'est envoyé : un accusé s'affiche à l'écran après l'envoi. » |
| M-CAR-30 | Démo, avant le texte d'information | « Environnement de démonstration : aucune vraie candidature n'est examinée. Le texte ci-dessous montre ce que verrait un vrai candidat. » |
| — | Boutons | « Envoyer ma candidature » ; « Envoi en cours… » ; « Annuler et revenir à l'offre » ; « Revenir à l'offre » |

### 11.3 Accusé, refus, introuvable

| Code | Où | Texte |
|---|---|---|
| M-CAR-31 | SC-04 titre et phrase | « Candidature reçue » ; « Nous avons bien reçu votre envoi pour l'offre « Chargé(e) de paie » le 16/12/2026 à 09:10. » |
| M-CAR-32 | SC-04 doublon neutre (affiché **dans tous les cas**, voir E-02) | « Si une candidature existe déjà pour cette offre avec cette adresse, elle est conservée et aucune nouvelle candidature n'a été créée. » |
| M-CAR-33 | SC-04 référence, durée, droits | « Votre référence » ; « Elle vous servira si vous écrivez au service RH. » ; « Aucun e-mail de confirmation n'est envoyé. Conservez cette page ou notez la référence. » ; « Il n'y a pas de suivi en ligne de votre candidature. » ; « Combien de temps vos données sont conservées : si votre candidature n'aboutit pas, vos données sont supprimées 2 ans après la décision. Si elle reste sans réponse, elles sont supprimées 2 ans après le dernier mouvement. » ; « Vos droits : pour consulter, corriger ou faire supprimer vos données, écrivez à [adresse e-mail RH] depuis l'adresse utilisée dans votre candidature, en indiquant votre référence. Si elle est introuvable, indiquez votre nom, votre prénom, l'offre et la date d'envoi. Réponse sous un mois. » ; boutons « Copier », « Imprimer », « Voir les autres offres » ; annonce « Référence copiée » |
| M-CAR-34 | SC-04 page rechargée | « Cette page ne s'affiche qu'une seule fois, juste après l'envoi. Si vous avez envoyé votre candidature, elle est bien enregistrée. Pour toute question, écrivez à [adresse e-mail RH] en indiquant votre nom, votre prénom, l'offre et la date d'envoi. » + « Voir les offres ouvertes » |
| M-CAR-40 | SC-05 offre fermée à l'envoi | « Cette offre n'est plus disponible. Votre candidature n'a pas été enregistrée. » + « Voir les autres offres » |
| M-CAR-41 | SC-05 limite de débit, champ-piège, envoi trop rapide (**un seul message**) | « Trop de demandes. Réessayez dans quelques minutes. » |
| M-CAR-42 | SC-05 problème technique | « Un problème est survenu, votre candidature n'a pas été enregistrée. Réessayez. » + « Réessayer » |
| M-CAR-43 | SC-06 (cas unique) | « Cette offre n'est plus disponible. » + « Voir les offres ouvertes » |
| M-CAR-44 | Page inconnue du site (autre qu'une offre) | « Cette page n'existe pas. » + « Voir les offres ouvertes » |

### 11.4 Mentions, bandeau, pied de page, côté RH (tutoiement)

| Code | Où | Texte |
|---|---|---|
| M-CAR-50 | Pied de page | « Mentions légales et confidentialité » ; « Projet M2 SIRH 2026-2027 · données fictives » (démo seulement) |
| M-CAR-51 | Bandeau SC-08 | « Démonstration : offres et candidatures fictives. N'envoyez aucune donnée réelle. » |
| M-CAR-52 | SC-07 titre | « Mentions légales et confidentialité » ; « Texte d'information, version 2 · en vigueur depuis le [date] » ; « Sur cette page » |
| M-CAR-60 | Accueil RH / manager | « À faire : 1 nouvelle candidature reçue par le site carrière (Chargé(e) de paie). » (pluriel : « 3 nouvelles candidatures reçues par le site carrière (Chargé(e) de paie). ») ; « Voir la candidature » |
| M-CAR-61 | Offres, carte | « 1 nouvelle candidature » ; source « Site carrière » ; repère « Non consultée » |
| M-CAR-62 | Fiche | « Information acceptée le 16/12/2026 à 09:10 (texte v2) » ; « Référence de candidature : … » ; « Conservation jusqu'au 17/12/2028 » ; « Conservation : calculée à la décision (2 ans après un refus) » ; « Ce fichier vient d'un inconnu : ouvrez-le avec un lecteur à jour. » ; historique « Candidature créée par le site carrière » (auteur : Système (site carrière)) |
| M-CAR-63 | SC-11 | « Ces textes seront publics sur le site carrière. N'y écris aucun nom de personne, aucun numéro, aucune information interne. » ; case « J'ai relu : aucun nom de personne, aucun numéro, aucune donnée interne. » ; « Pour publier, coche d'abord cette case : les textes de l'offre seront lisibles par tout le monde. » |
| M-CAR-64 | Compteur de doublons (proposition) | « 2 envois écartés comme doublons » |

### 11.5 Droits du candidat : actions du RH_ADMIN (D-124, tutoiement, écrans internes)

Mêmes règles que le reste du document : liste unique, aucun jargon. Les noms et valeurs entre crochets ou les exemples (« Samir TEST ») sont remplacés par ceux de la fiche ouverte ; **aucune valeur n'est écrite dans le journal**.

| Code | Où | Texte |
|---|---|---|
| M-CAR-65 | SC-10, bloc | Titre « Demandes du candidat » ; consigne « À utiliser seulement après une demande écrite reçue depuis l'adresse e-mail de la candidature (référence ou, à défaut, nom, prénom, offre et date). » ; boutons « Rectifier les coordonnées », « Supprimer le CV à la demande du candidat », « Supprimer à la demande du candidat » |
| M-CAR-66 | SC-10a, panneau | Titre « Rectifier les coordonnées de Samir TEST » ; « ‹ Retour à la fiche » ; consigne « Corrige ces coordonnées seulement à la demande du candidat, reçue depuis l'adresse e-mail de sa candidature. Les anciennes valeurs ne sont pas conservées. » ; libellés « Nom * », « Prénom * », « Adresse e-mail * », « Téléphone (facultatif) » ; aide e-mail « Le candidat devra écrire depuis cette adresse pour ses prochaines demandes. » ; aide téléphone « Chiffres, espaces, points ou tirets. Le + est accepté au début. » ; boutons « Enregistrer les corrections », « Annuler » ; en cours « Enregistrement en cours… » |
| M-CAR-67 | SC-10a, erreurs de champ (mêmes contrôles que M-CAR-11 à 14) | Nom ou prénom vide : « Indique le nom du candidat. » / « Indique le prénom du candidat. » ; trop long : « Ce nom fait 101 caractères : 1 de trop. Raccourcis-le (100 au plus). » ; e-mail vide : « Indique l'adresse e-mail du candidat. » ; format : « Cette adresse e-mail ne semble pas valide. Elle doit ressembler à prenom.nom@exemple.fr. » ; trop longue : « Cette adresse e-mail est trop longue (254 caractères au plus). » ; téléphone : « Ce numéro ne semble pas valide. Utilise des chiffres, des espaces, des points ou des tirets (20 caractères au plus). Le + est accepté au début. » ; début interdit : « Ce texte ne peut pas commencer par ce signe (= + - @). Retire-le. » |
| M-CAR-68 | SC-10a, résumé et « rien n'a changé » | « Les corrections n'ont pas été enregistrées : 2 champs sont à corriger. » (« 1 champ est à corriger. ») ; « Tu n'as modifié aucune valeur. Rien n'a été enregistré. » |
| M-CAR-69 | SC-10a, e-mail déjà utilisé sur la même offre (sous réserve de QU-CAR-27) | « Une autre candidature de cette offre utilise déjà cette adresse e-mail. Vérifie l'adresse indiquée par le candidat : une offre ne reçoit qu'une candidature par adresse. » |
| M-CAR-70 | SC-10a, fenêtre de confirmation | Titre « Corriger les coordonnées de Samir TEST ? » ; une ligne par champ modifié « Adresse e-mail : ancienne valeur → nouvelle valeur » ; « Les anciennes valeurs ne seront pas conservées. » ; si l'e-mail change : « Le candidat devra écrire depuis sa nouvelle adresse e-mail pour ses prochaines demandes. » ; boutons « Enregistrer les corrections », « Revenir au formulaire » |
| M-CAR-71 | SC-10a, succès et historique | Bannière : « Les coordonnées de Samir TEST ont été corrigées (adresse e-mail, téléphone). » ; historique : « Coordonnées corrigées (champs : adresse e-mail, téléphone) » (jamais les valeurs) |
| M-CAR-72 | SC-10a, refus et problèmes | Candidature disparue : « Cette candidature n'existe plus (suppression ou purge). Rien n'a été modifié. » ; droit refusé : « Tu n'as pas accès à cette action. Seul le service RH peut corriger les coordonnées d'un candidat. » ; problème : « Un problème est survenu : les corrections n'ont pas été enregistrées. Ce que tu as saisi est conservé. Réessaie ; si le problème continue, préviens l'équipe technique. » + « Réessayer » ; candidat Intégré (QU-CAR-28) : « Cette candidature est au statut « Intégré » : la correction ne modifie pas la fiche du collaborateur déjà créée. Corrige-la aussi dans le dossier du salarié. » |
| M-CAR-73 | SC-10b, bouton désactivé (candidat Intégré) | « Impossible : cette candidature est au statut « Intégré ». Ses données ont été reprises dans le dossier du salarié. Pour une demande de suppression, suis la procédure du dossier du salarié. » |
| M-CAR-74 | SC-10b, fenêtre de confirmation | Titre « Supprimer le CV de Samir TEST ? » ; « À faire seulement si le candidat l'a demandé par écrit, depuis l'adresse e-mail de sa candidature. » ; « Ce qui va se passer : » ; « le fichier du CV est supprimé définitivement : personne ne pourra le rouvrir ni le récupérer ; » ; « la candidature reste dans le Kanban, avec le nom, l'e-mail, le téléphone et le message ; » ; « sans CV, tu peux continuer à la traiter ; le service RH peut aussi ne pas poursuivre son examen : dis-le au candidat dans ta réponse ; » ; « une ligne est ajoutée à l'historique (date et auteur, rien d'autre). » ; boutons « Annuler », « Supprimer le CV » ; en cours « Suppression en cours… » |
| M-CAR-75 | SC-10b, état « Aucun CV » | « Aucun CV » ; « CV effacé à la demande du candidat, 20/12/2026. » ; RH_ADMIN : « La candidature n'est pas bloquée : tu peux la déplacer, la refuser et planifier un entretien comme d'habitude. » ; bouton RH_ADMIN « Ajouter un CV (PDF) » |
| M-CAR-76 | SC-10b, succès et historique | Bannière : « Le CV de Samir TEST a été supprimé définitivement. La candidature reste dans le Kanban. » ; historique : « CV effacé à la demande du candidat » |
| M-CAR-77 | SC-10b, refus et problèmes | Déjà supprimé : « Le CV de cette candidature a déjà été supprimé. Rien n'a été modifié. » ; candidature disparue : « Cette candidature n'existe plus (suppression ou purge). Rien n'a été modifié. » ; Intégré (serveur) : texte de M-CAR-73 ; droit refusé : « Tu n'as pas accès à cette action. Seul le service RH peut traiter les demandes d'un candidat. » ; problème : « Le CV n'a pas pu être supprimé. La fiche n'a pas changé. Réessaie ; si le problème continue, préviens l'équipe technique. » + « Réessayer » |

### 11.6 Contact RH et dépôt fermé (D-124, **vouvoiement**, côté candidat)

L'adresse RH est **l'adresse configurée** (la même partout) ; elle est écrite en entier, cliquable (lien « écrire un e-mail »), jamais remplacée par une adresse par défaut ni inventée. Le dépôt ne s'ouvrant que si cette adresse existe, un candidat ne voit jamais « [adresse e-mail RH] » : les crochets ci-dessous ne sont que le repère de la maquette.

| Code | Où | Texte |
|---|---|---|
| M-CAR-78 | Texte d'information (SC-03 et SC-07 section 3), fin du paragraphe « Ce que nous recevons » | « Le CV est obligatoire : ce site ne propose pas d'autre façon de candidater. Si vous ne pouvez pas déposer de CV, ou pour toute question sur ce point, vous pouvez écrire à [adresse e-mail RH]. Ce message ne remplace pas une candidature. » |
| M-CAR-79 | Texte d'information, fin du paragraphe « Vos droits » (et SC-07 section 4) | « Vous pouvez demander la suppression de votre CV seul : votre candidature est alors conservée, mais sans CV le service RH peut ne pas poursuivre son examen. » |
| M-CAR-80 | SC-03, **sous** le message M-CAR-15 variante (a) (CV manquant), relié au champ ; absent du résumé d'erreurs | « Vous ne pouvez pas déposer de CV ? Ce site n'accepte pas de candidature sans CV. Pour toute question, écrivez à [adresse e-mail RH]. » |
| M-CAR-81 | SC-03b (dépôt non ouvert, pour **tous** les motifs) ; aussi à la place du bouton « Postuler à cette offre » de SC-02 (QU-CAR-33) | « Le dépôt de candidature n'est pas ouvert pour le moment. Revenez nous voir un peu plus tard. » + « Revenir à l'offre » ; « Voir les offres ouvertes » |
| M-CAR-82 | SC-03b quand le dépôt se ferme **pendant** l'envoi | « Le dépôt de candidature n'est pas ouvert pour le moment. Votre candidature n'a pas été enregistrée. Revenez nous voir un peu plus tard. » |

---

## 12. Accessibilité (CDC §11, bonus)

| Sujet | Exigence |
|---|---|
| **Structure** | `lang="fr"` ; un seul H1 par page ; repères `header`, `main`, `footer` ; **lien d'évitement** « Aller au contenu » en premier ; titres de page uniques (« Postuler : Chargé(e) de paie · [Nom de l'organisation] »). |
| **Clavier** | Tout se fait au clavier : recherche, filtres, ouverture d'une offre, formulaire, copie de la référence. Ordre de tabulation = ordre visuel. Focus visible : contour **2 px indigo `#3F4C8C`**, décalage 2 px (blanc sur fond sombre), jamais supprimé. Cibles ≥ 44 px (48 px pour les boutons de formulaire sur téléphone). |
| **Champs** | Chaque champ a un `<label>` **visible** au-dessus (jamais un simple texte grisé), les champs obligatoires portent « * » **et** `aria-required="true"` ; `autocomplete` : `family-name`, `given-name`, `email`, `tel`. Les aides sont reliées par `aria-describedby`. |
| **Erreurs** | Résumé en haut en `role="alert"` (annoncé tout de suite), focus déplacé dessus ; chaque ligne du résumé est un lien vers le champ ; chaque champ en erreur porte `aria-invalid="true"` et son message est relié par `aria-describedby`. Une erreur = **icône ✖ + texte** + bordure (jamais la couleur seule). Messages en français clair, qui disent le problème et quoi faire. |
| **Compteur** | Annoncé en `aria-live="polite"` seulement à 900 et 1 000 caractères, pas à chaque frappe. |
| **Choix de fichier** | `<input type="file" accept="application/pdf" required aria-required="true">` natif, libellé visible « Votre CV * » ; après choix, annonce `role="status"` « Fichier choisi : cv.pdf (300 Ko). » ; erreurs reliées au champ. |
| **Case** | `<input type="checkbox">` natif, libellé cliquable, `aria-required` ; l'erreur est reliée à la case. |
| **Filtres** | Zone `role="search"` ; filtre appliqué **au clic** (pas au changement) ; nombre de résultats annoncé (`aria-live="polite"`). |
| **Champ-piège (honeypot)** | Placé dans un conteneur `aria-hidden="true"` **et** sorti de l'écran (position hors page, pas `display:none`), `tabindex="-1"`, `autocomplete="off"`, **sans libellé visible ni libellé trompeur** : ni lecteur d'écran ni clavier n'y accèdent, un humain ne le voit pas. Aucun message ne le mentionne. |
| **Contrastes** | Texte courant brun sur crème 13,6:1 ; texte secondaire `#6B5A50` sur blanc 6,6:1 ; blanc sur indigo 8,00:1 ; lien indigo sur crème 7,48:1 ; bandeau Attention 6,7:1 ; erreur `#8A1F12` sur `#FBE4E0` 7,6:1 ; bordure de champ `#8C7C72` sur blanc 4,0:1 (≥ 3 pour un élément d'interface). |
| **Information jamais portée par la couleur** | Erreur = ✖ + texte ; succès = ✔ + texte ; démo = ⚠ + « Démonstration » ; repère « Non consultée » = ● + mot ; source « Site carrière » = mot. |
| **Zoom et reflow** | Lisible à 200 % et à 400 % de zoom (équivalent 320 px de large) sans défilement horizontal ; aucune hauteur fixe de texte. |
| **Mouvement** | Aucune animation obligatoire ; `prefers-reduced-motion` respecté ; pas de chargement automatique qui change la page. |
| **Délai** | Aucun délai pour remplir (hors QU-CAR-16) ; aucune déconnexion (il n'y a pas de session). |
| **Impression** | L'accusé a une feuille de style d'impression lisible en noir et blanc. |

### 12.1 Nouveaux écrans (D-124) : SC-03b, ligne de contact, SC-10a, SC-10b

| Sujet | Exigence |
|---|---|
| **Écran « dépôt non ouvert » (SC-03b)** | Un seul H1 (« Postuler : … ») ; bannière Attention = icône ⚠ + texte (jamais la couleur seule), `role="status"` à l'ouverture, `role="alert"` pour M-CAR-82 ; boutons natifs, cibles 44 px (48 px sur téléphone) ; mêmes messages lus de la même façon pour tous les motifs. |
| **Ligne de contact RH (M-CAR-80)** | Texte relié au champ CV par `aria-describedby` (lu après l'erreur) ; l'adresse est un **vrai lien** `mailto:` dont le texte est l'adresse complète (pas « cliquez ici ») ; contraste lien 7,48:1 ; cible ≥ 44 px de haut ; visible aussi à 200 % et 400 % de zoom, l'adresse passe à la ligne sans défilement horizontal. |
| **Panneau SC-10a** | Titre H2 qui reçoit le focus à l'ouverture ; `role="dialog"` `aria-modal="true"` nommé par ce titre ; **focus piégé** dans le panneau, Échap = « Annuler », focus rendu au bouton « Rectifier les coordonnées » à la fermeture ; chaque champ a son `<label>` visible au-dessus, `aria-required` pour les trois obligatoires ; aides et erreurs reliées par `aria-describedby`, erreurs `aria-invalid` avec ✖ + texte + bordure ; résumé en `role="alert"` avec liens vers les champs ; `autocomplete="off"` sur les quatre champs (la personne qui remplit est la gestionnaire RH, pas le candidat : le navigateur ne doit pas y mettre ses propres coordonnées). |
| **Fenêtres de confirmation** | `role="alertdialog"`, titre = nom accessible, texte de consigne = description ; focus piégé ; focus initial sur l'action sûre (« Revenir au formulaire » ou « Annuler ») ; Échap = action sûre ; sous 1024 px plein écran, actions empilées, ordre : action principale puis action sûre (comme à l'écran) ; la suppression est un bouton Danger **avec le mot « Supprimer »** (jamais une couleur seule ni une icône seule). |
| **Anciennes → nouvelles valeurs** | Écrites en texte (« ancienne valeur → nouvelle valeur »), pas seulement une flèche ; lues par un lecteur d'écran comme « ancienne valeur, nouvelle valeur ». |
| **Bouton désactivé pour un candidat Intégré** | `aria-disabled="true"` (reste focalisable), explication **visible** reliée par `aria-describedby`, jamais en infobulle seule ; contraste du texte d'explication ≥ 4,5:1 ; le bouton désactivé n'est pas distingué par la seule couleur (texte + icône ⓘ). |
| **Messages de résultat** | Succès : bannière persistante `role="status"` avec ✔ + texte, focus déplacé dessus (pas de message qui disparaît seul) ; erreur : ✖ + texte, `role="alert"`. |
| **État « Aucun CV »** | Texte « Aucun CV » en titre de section (pas une icône) ; l'absence du bouton « Ouvrir le CV » est annoncée par ce texte ; le bouton « Ajouter un CV (PDF) » est un bouton natif avec libellé visible. |
| **Téléphone et tablette** | Panneaux et fenêtres plein écran sous 1024 px ; barre d'actions toujours visible au-dessus du clavier ; aucune action n'est réservée au glisser ou au survol. |

---

## 13. Écarts constatés entre rh-metier et rgpd-securite (qui touchent l'écran)

Règle appliquée : **l'avis de rgpd-securite est affiché par défaut dans la maquette**, sans trancher. L'équipe tranche (et l'orchestrateur consigne dans `docs/decisions.md`).

| N° | Sujet | rh-metier (`regles/site-carriere.md`) | rgpd-securite (`rgpd/site-carriere.md`) | Ce que la maquette affiche (par défaut) |
|---|---|---|---|---|
| **E-01** | **Libellé de la case** | RG-CAR-08 point 2 : « J'ai pris connaissance de ces informations **et j'accepte que ma candidature soit traitée dans ce cadre**. » | QRC-07 A : « J'ai pris connaissance de ces informations. » (la base légale n'est pas le consentement, pas de promesse de retrait) | « J'ai pris connaissance de ces informations. » Le dernier paragraphe du texte v1 dit à quoi sert la case. |
| **E-02** | **Doublon neutre** : l'écran du doublon est « le même que celui d'un envoi accepté, sauf cette phrase » (RG-CAR-10 point 3) | Une page qui contient la phrase seulement pour les doublons **permet de deviner** qu'une adresse a déjà candidaté, ce que la règle veut éviter | §4.2 : aucune différence de réponse selon que l'e-mail existe ; CT-CAR-05 : même durée | **Page identique** dans les deux cas : titre « Candidature reçue », « Nous avons bien reçu votre envoi… » et la phrase M-CAR-32 **toujours** affichée. |
| **E-03** | **Référence en cas de doublon** | RG-CAR-16 point 1 : l'accusé affiche une référence aléatoire, « enregistrée sur la carte » ; en cas de doublon, aucune carte n'est créée (RG-CAR-10 point 4) | Même page dans les deux cas | La page affiche **une référence aussi** pour le doublon, qui n'est reliée à aucune carte. Le texte prévoit donc : « Si elle est introuvable, indiquez votre nom, votre prénom, l'offre et la date d'envoi. » (RG-CAR-18). **À confirmer** : accepter qu'une référence ne retrouve rien dans ce cas. |
| **E-04** | **Signal et compteur de doublons** | RG-CAR-14 point 5 : **aucun signal** pour un doublon refusé | QRC-09 A : un **compteur anonyme** de doublons refusés, visible du RH, contre le squat d'adresse | Compteur « 2 envois écartés comme doublons », RH_ADMIN seulement, sans adresse ni nom (M-CAR-64). À valider. |
| **E-05** | **Durée annoncée** | RG-CAR-08, RG-CAR-16 : « 2 ans après la fin de la candidature » | Texte v1 : 2 ans après la décision **et** 2 ans après le dernier mouvement si elle reste sans réponse (24 mois, RG-CAR-17 point 5) | Les deux phrases (texte d'information et accusé). |
| **E-06** | **Contenu du texte d'information** | RG-CAR-08 point 1 : liste (a) à (h), responsable « l'entreprise », contact RH | Texte v1 plus complet : hébergeurs, région, CNIL, « responsable de l'offre peut voir votre nom », « aucun cookie », case ; **responsable à nommer (QRC-01)** | Texte v1 de rgpd-securite (section 8.3), avec crochets à remplir. |
| **E-07** | **Champ-piège rempli** | RG-CAR-11 : « refusé sans explication » | §6.1 : répondre le **message générique** (un refus silencieux apprendrait au robot) | Même message M-CAR-41 « Trop de demandes… » pour toutes les limites. |
| **E-08** | **« Je suis en arrêt maladie »** | RG-CAR-07 critère 2 : toléré (exception de RG-FIL-16) | Proposer de **refuser** (donnée de santé, art. 9) | Refusé avec M-CAR-26 « Ce texte ne semble pas lié au poste. Reformulez votre message ou laissez ce champ vide. » |
| **E-09** | **Formules `=+-@`** | RG-CAR-05 point 3 : en première position du texte | Étendre au début de **chaque ligne** du message | Message M-CAR-14 avec le numéro de ligne. |
| **E-10** | **Compteurs anti-abus dans l'information** | RG-CAR-11 point 3 : « aucune donnée de candidature » | §6.4 exige une mention dans le texte d'information, mais le texte v1 de §3.1 **ne la contient pas** (désaccord interne à rgpd-securite) | Mention proposée dans la seule page SC-07 (section 6), sans changer la version du texte du formulaire. À faire valider. |
| **E-11** | **Changement « immédiat » de la liste** | RG-CAR-01 point 4 : immédiat | QRC-19 : cache de 60 s au plus | Pas de différence d'écran, mais un visiteur peut voir 60 s une offre déjà fermée : il atteint SC-06 ou SC-05 a). |
| **E-12** | **Recherche et filtres sur la liste** | S-CAR-01 : « pas de recherche, de filtre ni de pagination » | (rien) | **Écart avec la demande de cette mission** : la maquette ajoute une recherche par intitulé et deux filtres (service, contrat), sans donnée interne. S-CAR-01 est à amender si l'équipe accepte (QU-CAR-04). |
| **E-13** | **Candidat intégré** : conservation | RG-CAR-17 point 4 : non purgé | §8 : purge à 2 ans après l'arrivée (QRB-05 B) | La fiche SC-10 n'affiche pas de date pour un intégré tant que la décision n'est pas prise. |
| **E-14** | **Page « Mentions légales et confidentialité »** | **Absente** des règles | QRC-14 A : à ajouter | Écran SC-07 dessiné. |
| **E-15** | **Case « J'ai relu » à la publication d'une offre** | RG-CAR-03 : simple avertissement | QRC-15 A : case bloquante | Avertissement **et** case bloquante (SC-11). |
| **E-17** | **CV obligatoire (D-123)** | RG-CAR-06 et Q-CAR-04 (CV facultatif, retenu par D-122) | Contre-point D-123 : minimisation, le CV est une donnée de plus ; à confirmer | **D-123 prévaut** (décision d'équipe plus récente) : CV obligatoire, M-CAR-15, texte d'information v2. Les textes sources de `docs/regles/` et `docs/rgpd/` ne sont pas modifiés ici : à aligner par rh-metier et rgpd-securite. |
| **E-16** | **Mot « Nouveau » à deux sens** | RG-CAR-14 point 1 : repère « Nouveau » sur la ligne et la carte | (rien) | Colonne « Nouveau » et repère « Nouveau » sur la même carte se confondraient : la maquette écrit « **Non consultée** » (voir QU-CAR-17). |
| **E-18** | **Libellé de l'état « sans CV »** (D-124) | RG-CAR-18 point 10 : « CV effacé à la demande du candidat, JJ/MM/AAAA » | §8.5 : « CV supprimé le [date] » | Le libellé de **rh-metier** (« CV effacé à la demande du candidat, 20/12/2026 »), parce que D-124 renvoie à RG-CAR-18 point 10 et que les deux textes disent la même chose ; aucun motif, aucune donnée personnelle dans les deux. Les critères CT-CAR-35 sont à relire avec ce libellé. |
| **E-19** | **Suppression du CV d'un candidat Intégré** | RG-CAR-18 point 10 : **impossible** | §8.5 point 6 : « reste possible (QRC-12 A) » | **D-124 prévaut** (décision d'équipe) : bouton désactivé avec explication, refus côté serveur (M-CAR-73). §8.5 point 6 est à aligner par rgpd-securite. |
| **E-20** | **Candidat sans CV : voie alternative** | RG-CAR-18 / option A de rh-metier (retenue par D-124) : **aucune** voie alternative, contact seulement | QRC-22 A et texte 3.1 : « écrivez à [adresse RH] », voie alternative et CV très court accepté | **D-124 prévaut** : M-CAR-78 écrit que le site ne propose pas d'autre façon de candidater et que le message « ne remplace pas une candidature ». Pas de promesse de réponse ni de délai. Le risque d'exclusion de QRC-22 reste à écrire au rapport (QU-CAR-30). |
| **E-21** | **Dépôt fermé : écran non maquetté** | (rien) | (rien : interrupteur « désactivé par défaut », D-122) | L'application affiche déjà un écran « dépôt non ouvert » que **la maquette ne décrivait pas** : SC-03b le décrit. Le texte actuel de l'application (« … Votre candidature n'a pas été enregistrée. ») est gardé pour l'**envoi** (M-CAR-82) ; pour l'**ouverture** de la page, la phrase « n'a pas été enregistrée » est retirée (M-CAR-81), car aucune candidature n'a encore été envoyée (QU-CAR-33). |

---

## 14. Questions pour l'équipe (QU-CAR-xx)

Chaque question donne une recommandation. **Aucune n'est décidée.** Les premières conditionnent la mise en ligne.

| N° | Question | Recommandation |
|---|---|---|
| **QU-CAR-01** | **Vouvoiement** côté candidat (tutoiement interne inchangé) : l'équipe le valide-t-elle ? | **Oui, vouvoiement** (inconnus, texte juridique, usage du marché ; justifié en section 1). |
| **QU-CAR-02** | **Qui est le responsable réel** (raison sociale, adresse RH réelle relevée chaque semaine, hébergeurs, région) ? Les crochets de SC-03, SC-04, SC-07 en dépendent. | À fournir **avant toute mise en ligne** (QRC-01, QRC-16, **bloquant**). La maquette ne les invente pas. |
| **QU-CAR-03** | **Jules côté candidat** : absent partout ? Et le mot « jules. » en pied de page ? Et en-tête = nom de l'organisation ou marque « jules. » ? | Jules **absent** des 11 écrans (même sur « offre introuvable ») ; en-tête = **nom de l'organisation**, « jules. » en simple texte discret en pied de page. |
| **QU-CAR-04** | **Recherche et filtres** : recherche par intitulé + filtres service et contrat (E-12) ; faut-il écrire les deux filtres dans l'adresse de la page (partage d'une liste filtrée) ? | **Oui** pour la recherche et les deux filtres (peu d'offres) ; filtres dans l'adresse **oui**, mot recherché **non** ; amender S-CAR-01. |
| **QU-CAR-05** | **Texte d'information** : affiché **en entier à plat** sur le formulaire (environ une page d'écran sur ordinateur, plus sur téléphone) ou replié ? | **À plat** (preuve d'information, RG-CAR-08). |
| **QU-CAR-06** | **Libellé de la case** (E-01, QRC-07) | « J'ai pris connaissance de ces informations. » |
| **QU-CAR-07** | **Écran identique pour accepté et doublon, avec référence aussi en cas de doublon** (E-02, E-03) | Page **identique** ; faire confirmer par rh-metier que la référence d'un doublon ne retrouve rien. |
| **QU-CAR-08** | **Boutons « Copier » la référence et « Imprimer »** sur l'accusé (la page ne s'affiche qu'une fois) | **Oui** : aucune donnée n'est transmise, c'est du confort. |
| **QU-CAR-09** | **Page de l'accusé rechargée** : message M-CAR-34 (« Cette page ne s'affiche qu'une seule fois… ») | **Oui**, avec rappel de l'adresse de contact. |
| **QU-CAR-10** | **Liens de partage d'une offre** (boutons LinkedIn, X, copier le lien) | **Non en V1** : les boutons de réseaux sociaux chargent des traceurs (contraire à CT-CAR-27) ; l'adresse du navigateur suffit. Un simple bouton « Copier le lien » sans service tiers est possible plus tard. |
| **QU-CAR-11** | **Aperçu sur les réseaux sociaux** (titre, image à l'envoi du lien) | **Non en V1** : un aperçu reste en mémoire chez le réseau après la fermeture de l'offre (voir QRC-20) ; titre et description simples dans la page seulement. |
| **QU-CAR-12** | **Multilingue** | **Non en V1** : français seulement, aucun contenu à traduire n'est fourni. |
| **QU-CAR-13** | **Alerte d'offre, abonnement, espace candidat, suivi de dossier** | **Non** : exigeraient un compte, un e-mail d'envoi, des données de plus (hors périmètre, D-092, D-116). |
| **QU-CAR-14** | **Candidature spontanée** (sans offre) | **Non** : le formulaire est toujours lié à une offre (RG-CAR-05 point 6) ; la source « Candidature spontanée » reste une saisie du RH. |
| **QU-CAR-15** | **Mise en forme des textes d'offre** (gras, listes, liens) | **Texte simple**, retours à la ligne conservés (RG-CAR-03 point 4). |
| **QU-CAR-16** | **Durée de validité d'un formulaire laissé ouvert** (jeton signé, rgpd 1 ligne CAR-03) : quelle durée, et que dit l'écran ? | Aucune durée imposée au candidat, hors fermeture de l'offre (SC-05 a) ; si un délai technique existe : « Cette page est restée ouverte trop longtemps. Rechargez-la ; vos réponses sont conservées. » (non décidé). |
| **QU-CAR-17** | **Repère de la carte** : « Non consultée » au lieu de « Nouveau » (E-16) | **Oui**. |
| **QU-CAR-18** | **Bannière d'accueil** « nouvelle candidature reçue par le site carrière » : RG-CAR-14 cite l'onglet Offres, pas l'accueil ; l'ajouter (nombre et intitulé d'offre, jamais de nom) ? | **Oui**, c'est l'alerte dès la connexion du CDC §11 ; à confirmer par rh-metier. |
| **QU-CAR-19** | **Aperçu de la page publique avant publication** côté RH | **Non en V1** (nouvelle fonction, D-092) ; la case « J'ai relu » (SC-11) suffit. |
| **QU-CAR-20** | **Compteur de doublons côté RH** (E-04, QRC-09) et **alerte de plafond** (QRC-17) | **Oui**, nombre seulement, RH_ADMIN seulement. |
| **QU-CAR-21** | **Message sur un CV au contenu actif refusé** (QRC-10) | M-CAR-24, générique, sans dire pourquoi. À confirmer selon la décision QRC-10. |
| **QU-CAR-22** | **Date de fermeture du site et sort des données réelles** (QRC-03) : où l'écrire ? | Dans la section 7 de SC-07 et, si l'équipe le décide, dans le texte d'information (nouvelle version). |
| **QU-CAR-23** | **Que dire au candidat sur la suite ?** (aucune promesse de réponse n'est écrite) | **Rien promettre** : « Il n'y a pas de suivi en ligne de votre candidature. » Toute phrase du type « nous vous répondrons sous 15 jours » serait une règle métier à créer (rh-metier). |
| **QU-CAR-24** | **Date limite affichée** : « Candidature possible jusqu'au 29/01/2027 inclus » (RG-CAR-02 : visible le jour de la clôture) | **Oui**, « inclus » évite le doute. |
| **QU-CAR-26** | **CV obligatoire (D-123)** : (1) le texte d'information passe-t-il bien en **version 2** avec « CV en PDF (obligatoire) » (à confirmer par rgpd-securite, minimisation) ? (2) message M-CAR-15 : formulation validée ? (3) le fichier ne pouvant pas être pré-rempli, accepter que le candidat doive **rechoisir son CV** si la page est reconstruite par le serveur ? | (1) **Oui, v2** ; (2) **Oui** : « Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature. » ; (3) **Oui**, avec M-CAR-15 variante b. À valider par l'équipe. |
| **QU-CAR-25** | **Phrase « Vous êtes salarié ? »** (RG-CAR-12 point 3, facultative) : sur la liste uniquement ou aussi sur le formulaire (le texte v1 la reprend en fin) ? | **Sur la liste et dans le texte du formulaire** (déjà dedans). |
| **QU-CAR-27** | **Rectification de l'e-mail : doublon.** Si le RH saisit une adresse déjà utilisée par une autre candidature **de la même offre**, que se passe-t-il ? RG-CAR-10 (une candidature par adresse et par offre) ne parle que du dépôt. (M-CAR-69) | **Refuser** avec M-CAR-69 : sinon la rectification contournerait la règle des doublons. Le RH voit déjà toutes les cartes, aucune fuite. À confirmer par rh-metier (règle à compléter). |
| **QU-CAR-28** | **Rectification d'un candidat Refusé ou Intégré** : autorisée ? RG-CAR-18 point 5 ne l'exclut pas. Pour un Intégré, la fiche du collaborateur n'est pas modifiée par la correction de la carte. | **Refusé : oui** (données conservées jusqu'à la purge, le droit de rectification demeure). **Intégré : oui, avec la ligne d'information M-CAR-72** (corriger aussi le dossier du salarié). À confirmer par rh-metier. |
| **QU-CAR-29** | **Version du texte d'information** : D-124 ajoute deux phrases (M-CAR-78, M-CAR-79). La version 2 existe déjà en base (migration du 28/11/2026) et les versions sont **immuables**. | **Créer une version 3** (la version 2 reste liée aux seules cartes fictives de test) ; à confirmer par rgpd-securite (QRC-23). Aucun vrai candidat n'a vu la version 2. |
| **QU-CAR-30** | **Formulation du contact RH (M-CAR-78, M-CAR-80)** : accord de l'équipe et de rh-metier sur « Ce message ne remplace pas une candidature » ? Ajouter « Un CV d'une page suffit » (QRC-22 A, ne crée aucune voie alternative) ? Le risque d'exclusion des candidats sans CV est-il écrit au rapport (QRC-22 B, assumé) ? | Formulation **telle quelle** (elle ne promet rien) ; **oui** à « Un CV d'une page suffit. », ajouté après « CV obligatoire » (n'importe quel PDF non vide est déjà accepté) ; **oui** au rapport L4. |
| **QU-CAR-31** | **Contact RH près de « CV manquant »** : seulement pour la variante (a) (aucun fichier à l'envoi), pas pour la variante (b) (« Votre CV n'a pas été conservé. Choisissez-le à nouveau », la personne a un CV) ? | **(a) seulement** : en (b) la ligne « Vous ne pouvez pas déposer de CV ? » serait un contresens. |
| **QU-CAR-32** | **Mentions légales (SC-07) quand une information légale manque** (hébergeur, région) : D-124 vise le texte d'information, pas SC-07, qui reste accessible dépôt fermé. | **Aucun crochet jamais montré au public** : une section dont une valeur manque est **omise** (avec son entrée au sommaire) jusqu'à ouverture du dépôt. À valider ; l'équipe technique voit ce qui manque dans la configuration, pas le public. |
| **QU-CAR-33** | **Dépôt fermé, pages de lecture** : sur SC-02, remplacer le bouton « Postuler à cette offre » par la phrase M-CAR-81 (évite une impasse au clic) ? Et retirer « Votre candidature n'a pas été enregistrée » de la page d'**ouverture** (E-21) ? | **Oui** aux deux : même phrase pour tous les motifs, rien de la configuration n'est dévoilé. |
| **QU-CAR-34** | **Garde-fous des actions RH** : (1) case à cocher « J'ai vérifié que la demande vient de l'adresse de la candidature » dans les fenêtres ? (2) les lignes « Coordonnées corrigées » et « CV effacé… » de l'**historique de la carte** sont-elles lisibles aussi par le manager rattaché ? | (1) **Non** : un texte de rappel suffit, une case de plus alourdit sans prouver (même logique que QRC-21 B) ; (2) **Oui**, même visibilité que les autres lignes de l'historique, sans valeur ni motif. |
| **QU-CAR-35** | **Information du RH_ADMIN quand le dépôt est fermé** (D-124 point 2) : un candidat qui écrit « je ne peux pas postuler » ne trouvera pas la cause côté RH. Ajouter une bannière Attention pour le RH_ADMIN seulement, dans l'onglet « Offres » ? | **Oui, très courte, jamais côté public** : « Le site carrière n'accepte pas de candidatures pour le moment. Demande à l'équipe technique de vérifier son ouverture. » (sans nommer la valeur manquante). Nouvelle fonction minime : à décider (D-092). |

---

## 15. Points d'attention pour le développeur

- **Messages** : une liste unique (M-CAR-xx), jamais écrits en dur dans les écrans. Aucun détail technique (nom de table, pile d'erreur, version) dans un message public.
- **Mêmes réponses** : SC-06 pour toutes les offres fermées ou inconnues, SC-04 pour accepté et doublon, M-CAR-41 pour toutes les limites (même code HTTP, même habillage ; même durée de réponse : CT-CAR-02 et 05).
- **Aucun tiers** : polices servies par le site lui-même (pas de lien vers un autre domaine), aucun script d'analyse, aucun cookie de suivi ; `noindex` en démo ; `Cache-Control: no-store` sur SC-04 et les erreurs ; `Referrer-Policy: no-referrer`.
- **Aucune sauvegarde locale** des saisies (ni stockage du navigateur, ni cookie). Le fichier PDF ne passe pas par une adresse de dépôt remise au navigateur : il part avec le formulaire (rgpd-securite §5).
- **Liste et détail rendus par le serveur** : lisibles sans script ; seuls le compteur de caractères, le résumé d'erreurs, le bouton Copier et l'aide au choix du fichier ont besoin d'un script.
- **Champ-piège** : conteneur `aria-hidden`, hors écran, jamais `display:none`, jamais de libellé qui le décrit.
- **Responsive** : bascule à **1024 px** ; tester à 320, 390, 768, 1024 et 1280 px, et à 400 % de zoom ; aucun défilement horizontal.
- **Bandeau de démo** : réglage de l'environnement ; vérifié sur les 7 pages publiques par le testeur-qa.
- Les repères « Non consultée » sont calculés **par personne côté serveur** ; le compteur d'accueil ne contient **aucun nom**.
- **D-124 : ouverture du dépôt** : la condition inclut désormais l'hébergeur du site, l'hébergeur de la base et la région, en plus du responsable, de l'adresse RH et de l'interrupteur. **Un seul écran, un seul code de réponse, une seule durée** pour tous les motifs de fermeture (SC-03b) ; aucun texte public ne cite la configuration. Le texte d'information et SC-07 n'affichent **jamais** de valeur par défaut ni de crochet.
- **D-124 : contact RH** : toujours l'adresse configurée, lue au même endroit pour SC-03, SC-04, SC-07 et M-CAR-80 ; jamais d'adresse écrite en dur ni de repli.
- **D-124 : rectification (SC-10a)** : mêmes fonctions de contrôle que le dépôt public (une seule source des règles), autre jeu de messages (tutoiement) ; refaire tous les contrôles côté serveur ; refuser tout autre rôle que RH_ADMIN ; **aucune valeur** dans le journal (noms de champ seulement) ni dans l'historique ; contrôle du doublon d'e-mail sur la même offre (QU-CAR-27) ; l'e-mail reste enregistré en minuscules ; ne jamais exiger de CV.
- **D-124 : suppression du CV (SC-10b)** : supprimer le **fichier d'abord**, n'afficher « Aucun CV » et ne noter la date **qu'après** confirmation de la suppression ; en cas d'échec, la fiche reste inchangée et l'action peut être rejouée ; refuser côté serveur pour un candidat Intégré ; **aucun contrôle d'obligation du CV** sur une carte déjà sans CV (rectification, déplacement, entretien, purge : CT-CAR-35 et 36) ; le manager ne reçoit ni bouton ni donnée de plus que l'état « Aucun CV ».
- Cette maquette ne modifie ni règles, ni droits, ni code : toute évolution d'écran liée à un écart (E-01 à E-21) attend la décision de l'équipe.
