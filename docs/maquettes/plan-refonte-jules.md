# Plan de refonte « jules. » — écran par écran

> **Auteur** : agent ux-ui — **Création** : 18/11/2026
> **Statut du document** : **Validé (D-042, 18/11/2026)** — vérifié par rgpd-securite (`docs/rgpd/audit-plan-refonte-jules.md`), corrections RJ-01 à RJ-14 intégrées, questions QJ-01 à QJ-18 et QS-01 à QS-08 tranchées (section 7). Rien dans ce plan ne modifie une règle métier, un droit ou la base de données. **Seul point encore « Proposé »** : le lot de messages au tutoiement (`docs/maquettes/messages-tutoiement.md`, QJ-01), soumis à part à l'équipe.
> **Décisions** : D-041 (changement de direction artistique) ; **D-042** (validation du plan) ; **D-043** (fonctions d'IA voulues avant le 10/01/2027, par le circuit complet) ; **D-044** (contenu transmis à Google Agenda) ; **D-045** (taux « 0,8% » lu comme un pourcentage). Travail sur la branche `claude/refonte-charte-jules`, avec une PR.
> **Sources lues** : `docs/charte-graphique.md` (intégralement) ; les 14 captures `docs/maquettes/charte-jules/00` à `13` ; les 8 images `public/jules/*.webp` ; `docs/maquettes/import-csv.md` (maquette validée, D-039) ; `docs/rgpd/matrice-droits.md` ; `docs/decisions.md` (D-001 à D-041, Q-01 à Q-13) ; `docs/cahier-des-charges.md` §5, §7, §8, §11 ; `docs/regles/propositions-rh-metier.md` (NOUV-RH).

---

## 0. En bref

| | |
|---|---|
| **Ce que fait ce plan** | Il dit, pour chaque écran, **à quoi il ressemblera** avec la charte « jules. » (zones, composants, Jules, textes au tutoiement, version téléphone 390 px, accessibilité), et **ce qui est déjà autorisé à être construit**. |
| **Ce qu'il ne fait pas** | Il ne crée **aucune** règle de gestion. Les captures de la charte montrent des fonctionnalités qui n'existent ni dans le CDC ni dans nos spécifications : elles sont **listées à part** (section 2.12) et ne seront pas codées sans passer par le circuit (rh-metier → rgpd-securite → ux-ui → validation). |
| **Volume** | **10 fiches d'écran** couvrant **27 vues** ; **28 composants** (23 communs, dont C-23 ajouté après D-043, + 5 composants mascotte) ; **17 nouveautés** repérées dans les captures ; **16 écarts** avec l'existant validé ; **18 questions** pour l'équipe, **toutes tranchées** (D-042, D-043). |
| **Priorité calendrier** | Thème + composants + **connexion + import + accès refusé + états** d'abord, pour que l'application en ligne du **15/12/2026** porte déjà la charte. Envoi et **gel le 10/01/2027 à 23 h 59**. |
| **Ce qui a été décidé** | Voir section 0.1 : réponses de l'équipe (D-042 à D-045) et intégration des 14 corrections de rgpd-securite (RJ-01 à RJ-14). |

### 0.1 Décisions de l'équipe et corrections intégrées

**Réponses de l'équipe (D-042)** : toutes les recommandations d'ux-ui (QJ-01 à QJ-18) et de rgpd-securite (QS-01 à QS-04) sont retenues, **sauf QJ-11** (fonctions d'IA). Détail question par question en section 7.

**QJ-11 → D-043 : fonctions d'IA.** L'équipe veut voir apparaître, **avant le rendu du 10/01/2027**, les fonctions d'IA des captures : **compte rendu d'entretien, questions suggérées, champs pré-remplis à relire, résumé des CV** (N-09, N-10, N-11, N-13). Les **« notes suggérées » restent exclues** (N-12, charte §7.3 « Jules ne note jamais »). Conséquences pour ce plan :
- La refonte **ne code aucune fonction d'IA**. Elle prévoit seulement : (1) **leurs emplacements** dans les écrans (repérés « Emplacement IA » dans R-04 et R-05, vides tant que la fonction n'est pas validée) ; (2) le **style Info / IA** (violet `#ECE8F2` / `#3D3359`) et la mention **« Proposé par Jules — à relire »**, portés par le composant M-04 variante `ia` et le nouveau composant **C-23 Bloc proposé par l'IA** (section 3.1).
- Chaque fonction passera par le **circuit complet** (rh-metier → rgpd-securite → ux-ui → validation) : supervision humaine (AI Act), choix du fournisseur, données transmises, clé d'API, coût. **Priorité** à fixer par rapport au socle GTA et aux modules (CLAUDE.md : GTA > un module complet > le second module).
- Règle d'interface fixée dès maintenant (RJ-12) : un contenu proposé n'est **jamais enregistré ni soumis** tant que la personne ne l'a pas **accepté ou modifié** ; l'acceptation est **tracée** (qui, quand) ; le serveur refuse la soumission d'un formulaire contenant un champ « proposé » non accepté.

**D-044 : Google Agenda.** Contenu transmis tranché (titre « Absent(e) » pour tous les types, pas d'agenda d'équipe, pas d'invités, sens application → Google seulement) ; le **niveau** (.ics, abonnement, OAuth) reste à choisir. Section 6 mise à jour.

**D-045 : taux « 0,8% ».** Lu comme un pourcentage (0,008), valeur impossible → ligne **en incohérence**. Le message correspondant est adapté dans le lot de tutoiement (`messages-tutoiement.md`, M-IMP-33b) ; la règle RG-GTA-18 est à préciser par rh-metier.

**Corrections de rgpd-securite intégrées** (`docs/rgpd/audit-plan-refonte-jules.md`, A.3) :

| N° | Correction | Où elle est intégrée dans ce plan |
|---|---|---|
| RJ-01 | Aucun état mémorisé par personne en base pendant la refonte | Règle transversale n° 7 ; PX-01, PX-02 ; C-08, C-10 ; R-03 ; R-10 (Nouveauté) ; N-02 ; QJ-10 |
| RJ-02 | Contenu des vues partagées calculé et filtré par le serveur ; « Absent(e) » pour tout type ; propre demande du manager exclue ; recrutement réservé, aucun nom de candidat dans une story | Règle transversale n° 8 ; PX-01, PX-06 ; R-02 ; R-03 ; C-14 |
| RJ-03 | 9-box et potentiel refusés côté serveur pour un COLLABORATEUR, absents de tous les autres canaux | Règle transversale n° 9 ; R-04 ; §2.11 ; C-21 ; grille §5 (CT-JUL-01 à 03) |
| RJ-04 | Recrutement : ordre par date de candidature, vue « Liste » sans score, aucun seuil, comparatif réservé | R-05 ; C-17 ; grille §5 |
| RJ-05 | Entretien : aucune valeur pré-sélectionnée, potentiel et historique des notes sans Jules, 9-box jamais ajustée | R-04 ; §2.11 ; §3.2 ; grille §5 |
| RJ-06 | Jules ne prononce jamais motif, salaire, note, potentiel ou % ; Jules dans la carte bilan seulement (E-06) ; aperçu R-07 sans salaire ni date de naissance | Règle transversale n° 10 ; R-06 (E-06) ; R-07 |
| RJ-07 | Mention de conservation avec dates, séparée de N-09, visible à 390 px | R-05 |
| RJ-08 | Réponses rapides sans jeton ; demandes en attente avec décompte et solde, sans validation groupée, sans bouton sur sa propre demande ; protection contre les actions venues d'une autre page ; double clic | PX-02 ; R-02 ; C-01 ; C-10 ; §8 |
| RJ-09 | Barre du bas : « Agenda » filtré par le serveur (condition) ; « Moi » d'un manager sans potentiel ni 9-box ; pastille « Admin » pour le RH_ADMIN seulement | C-21 |
| RJ-10 | Titres d'onglet génériques ; adresses sans donnée personnelle ni texte de recherche ; noms de fichiers neutres | Règle transversale n° 11 ; R-04 ; R-05 ; §4 étape 1 |
| RJ-11 | Pas de photo : règle de minimisation | C-07 |
| RJ-12 | Validation explicite et tracée de tout contenu proposé par l'IA | Règle transversale n° 3 ; section 0.1 ; M-04 ; C-23 |
| RJ-13 | Encart « Comptes de démo » : ni mot de passe ni adresse e-mail de compte | R-01 |
| RJ-14 | Pied de page « données fictives » visible à 390 px, sur « Accès refusé » et sur les PDF | Règle transversale n° 4 ; R-09 ; §2.11 |

### Légende de la colonne « Statut fonctionnel »

| Code | Signification | Ce que le développeur a le droit de faire |
|---|---|---|
| **(a) Validé** | Écran déjà spécifié et validé par l'équipe (aujourd'hui : l'import CSV et la connexion, D-039). | Changer **uniquement l'habillage** : couleurs, polices, formes, Jules, ton. Ergonomie, contenus, règles, droits, compteurs : **inchangés**. |
| **(b) Coquille** | Fonctionnalité **pas encore spécifiée** par rh-metier et rgpd-securite (absences, tableau de bord, liste et fiche collaborateur, entretiens, recrutement, onboarding, statistiques). | Préparer **la coquille visuelle et les composants** (avec des données d'exemple clairement marquées), **sans** logique métier ni accès aux données. Le contenu passera par le circuit habituel. |
| **(c) Nouveauté** | Élément vu dans une capture de la charte mais **absent du CDC ou contraire à une décision**. | **Rien.** Décision d'équipe d'abord, puis circuit complet si elle est retenue. |
| **(d) Hors périmètre** | Relève d'un module non retenu (A, D, E). | **Rien.** |

---

## 1. Principes d'expérience traduits en règles d'écran

L'équipe a demandé une expérience inspirée des applis du quotidien (D-041). Chaque principe devient une règle vérifiable, avec son garde-fou métier ou d'accessibilité.

| N° | Principe demandé | Règle d'écran | Garde-fou (non négociable) |
|---|---|---|---|
| **PX-01** | **Stories en haut du tableau de bord** (Instagram) | Une rangée d'avatars ronds 56–64 px sous le bandeau Jules, **avant** les rappels. Chaque story = un raccourci vers **une alerte déjà spécifiée** (QJ-09, D-042) : demandes en attente, entretien des 7 prochains jours, puis, quand leurs spécifications seront validées, arrivée prévue et candidatures nouvelles. Anneau terracotta **+ mot « Nouveau »** tant que l'alerte **existe** (état calculé par le serveur à partir des données, **jamais** un « vu / pas vu » mémorisé par personne, RJ-01). La première story est toujours Jules (ouvre le fil de rappels). | Une story **n'expire pas** et ne défile pas toute seule (pas de lecture automatique, WCAG 2.2.2). Contenu **calculé et filtré par le serveur** selon le périmètre (RJ-02). Libellé **« Absent(e) »** pour tout type d'absence (QS-03, D-042) : « Léa absente », jamais « Léa malade » ni « Léa en congé ». Pas de story sur la 9-box, le potentiel, les salaires, les notes (RJ-03). Stories de recrutement : RH_ADMIN et manager **rattaché** à l'offre seulement, **sans aucun nom de candidat** (« 3 nouvelles candidatures ») (RJ-02). |
| **PX-02** | **Rappels en fil de messages**, réponses rapides en un clic | Jules « écrit » chaque rappel dans une bulle (avatar tête souriante, 1re personne, tutoiement). Sous chaque bulle : **1 bouton principal + 1 bouton secondaire au plus** (« Voir les demandes » / « Plus tard »). Le choix de l'utilisateur s'affiche ensuite à droite, en bulle terracotta (écho du bouton, pas de texte libre). | Une réponse rapide **ouvre** ou **reporte** ; elle **ne décide jamais** à la place de l'écran métier : pas de « Valider » un congé sans voir le décompte, le solde et les chevauchements ; pas de « Présélectionner » un candidat depuis le fil (N-03, N-04). L'adresse ouverte ne contient **aucun jeton** ni autorisation particulière : la page d'arrivée refait **tous** les contrôles (rôle, périmètre, statut « En attente », auteur ≠ demandeur, D-031) (RJ-08). « Plus tard » (QJ-10, D-042) : replie le rappel **au plus jusqu'à la prochaine connexion**, compteur maintenu ; pendant la refonte, ce report vit **seulement dans la page ouverte** (rien en base, RJ-01, QS-01) : un rechargement fait réapparaître le rappel. « Plus tard » **ne masque jamais** une alerte non fermable (ex. bannière « Incohérences à traiter », D-040). Pas de champ de saisie libre pour « parler » à Jules (N-05). |
| **PX-03** | **Actions en 1 ou 2 clics**, pas de formulaires longs | Les actions courantes tiennent en **2 clics depuis l'accueil** : ouvrir la demande → Valider. Formulaires découpés en **blocs courts** avec puces de choix (chips) plutôt que listes déroulantes quand il y a ≤ 6 options. Valeurs calculées (durée, solde après validation) affichées **sans saisie**. | Toute action **irréversible** garde sa fenêtre de confirmation déjà validée (import, valider/rejeter une incohérence, D-027, D-036) : on ne la supprime pas pour gagner un clic. Un refus exige toujours son **motif** (CDC §5.3, §7.2). Les champs exigés par le CDC restent présents (ex. commentaire d'une demande d'absence, §5.3) : on les **replie**, on ne les supprime pas. |
| **PX-04** | **Barre de navigation en bas sur mobile** (4 entrées de la charte) | Sous 1024 px : barre fixe en bas, **4 entrées, icône + libellé**, entrée active en terracotta **et** soulignée/grasse. Au-dessus de 1024 px : barre latérale. | Les entrées dépendent du **rôle** et ne montrent **jamais** une rubrique interdite, même grisée (I-01, INC-01). Le RH_ADMIN doit garder l'accès à **Administration** (import, incohérences avec compteur, historiques) et « Se déconnecter » doit rester accessible (rgpd §14). Proposition en section 3 (C-21) et question **QJ-04**. |
| **PX-05** | **Retours immédiats** après chaque action | Après chaque action : **toast** (bulle de Jules) qui dit ce qui s'est passé et la suite (« C'est envoyé ! Statut : En attente. »), ou **JulesState** « succès » pour les fins de parcours (import terminé, congé validé). Animations **≤ 200 ms**, fondu ou léger glissement ; **aucune** animation si l'utilisateur a demandé `prefers-reduced-motion: reduce`. | Le toast n'est **jamais la seule trace** : le résultat est aussi visible dans la page (statut mis à jour). Messages annoncés aux lecteurs d'écran (`role="status"`, erreurs `role="alert"`). Un toast d'erreur **ne disparaît pas tout seul**. Pas de confettis ni de son. |
| **PX-06** | **Calendrier lisible comme un agenda** (Google Agenda) | Vue **semaine** par défaut (lundi → vendredi, colonne du jour mise en avant), vue mois en option. Chaque événement = **créneau coloré + texte complet** : « Léa Durand · Absente · Validée » (vue d'équipe) ; « Congés payés · Validée » (ses propres absences). Statut porté par **trois indices** : couleur, **style de bordure** (pleine = Validée, pointillée = En attente) **et** mot écrit. | **Jamais la couleur seule.** Dans les vues **partagées**, libellé **« Absent(e) »** pour tout type d'absence tant que Q-06 n'est pas tranchée autrement (QS-03, D-042, RJ-02), y compris dans les données d'exemple. Contenu calculé et filtré **par le serveur** selon le périmètre (RJ-02, RJ-09) : COLLABORATEUR = **ses** créneaux (CDC §5.1) ; MANAGER = sa ligne hiérarchique, actifs seulement (D-006, D-024, D-032) ; RH_ADMIN = tout (N-14). Sur téléphone, la vue semaine devient une **liste par jour** (pas de grille illisible à 390 px). |

**Règles transversales d'interface** (s'appliquent à tous les écrans) :

1. **Un seul grand Jules par écran** (Hero, TipCard ou State, charte §5.2) ; l'avatar et la carte de barre latérale ne comptent pas.
2. **Zones sans Jules** (charte §5.2 et §7) : grille 9-box, formulaire d'entretien (écran de notation), salaires, détail d'une incohérence et bloc « salaire / date de naissance » d'une fiche (données sensibles). Sur ces écrans, **aucune** image de Jules, pas même la carte de barre latérale.
3. **Tout contenu proposé par une IA** porte le style Info / IA (violet `#ECE8F2` / `#3D3359`) et la mention « Proposé par Jules — à relire ». Ce style est **réservé** à l'IA : il ne sert pas aux informations ordinaires (bandeaux d'info = poudré) ni aux conversions déterministes de l'import. **Validation explicite** (RJ-12, D-043) : un contenu proposé n'est **jamais enregistré ni soumis** tant que la personne ne l'a pas **accepté** ou **modifié** (boutons « Garder » / « Modifier » / « Effacer ») ; l'acceptation est **tracée** (qui, quand) ; le serveur refuse un formulaire qui contient encore un champ « proposé » non accepté. Pendant la refonte, seuls l'emplacement et le style existent (composant C-23), **sans** appel à une IA.
4. **Pied de page de démonstration** sur chaque écran : « Projet M2 SIRH 2026-2027 · données fictives ». Visible **à 390 px** (au-dessus de la barre du bas, jamais caché par elle), sur la page **« Accès refusé »** et, en petit, en pied des **PDF** (onboarding, entretien signé) (RJ-14).
5. **Données affichées** : celles du CSV fourni et des candidats fictifs de l'équipe. Les noms des captures (Sophie Martin, Tom Lefèvre…) ne sont qu'une illustration.
6. **Points de rupture** (QJ-15, D-042) : **≥ 1024 px** = disposition ordinateur (barre latérale), **< 1024 px** = disposition téléphone (barre du bas, cartes, aucun défilement horizontal de la page). Ce seuil reprend D-035 ; à 1024–1279 px, la barre latérale passe à 200 px et les marges à 24 px. Tablette verticale (768 px) = disposition téléphone ; tablette horizontale (1024 px et plus) = disposition ordinateur (CDC §11).
7. **Aucun état mémorisé par personne en base pendant la refonte** (RJ-01, QS-01, D-042) : pas de story « vue / pas vue », pas de rappel « Traité » ni « Plus tard » enregistré, pas de nouveauté « vue une fois ». Ce qui s'affiche se **déduit des données existantes** (une demande est « En attente » ou non). Ces états passeront par le circuit avec leurs fonctionnalités (table avec règles d'accès, ou stockage dans le navigateur sans aucune donnée personnelle, à décider).
8. **Vues partagées** (stories, rappels, calendrier « Qui est absent », tableau de bord) (RJ-02) : contenu **calculé et filtré par le serveur** selon le périmètre (P-04), jamais envoyé en entier puis trié dans le navigateur ; libellé **« Absent(e) »** pour tout type d'absence (QS-03) ; la **propre demande** d'un manager n'est jamais comptée dans « à valider » (D-031) ; rappels et stories de recrutement réservés au RH_ADMIN et au manager **rattaché** à l'offre, sans nom de candidat dans une story ; le solde d'une personne n'apparaît ni dans le **titre de l'onglet** ni dans une notification.
9. **9-box et potentiel** (RJ-03, QS-02) : la page, le service de données et la lecture en base **refusent** un COLLABORATEUR (« Accès refusé », même par adresse tapée ou appel direct). La 9-box et le potentiel n'apparaissent **nulle part ailleurs** : stories, rappels, recherche, agenda, « Moi », historique des entretiens, **PDF de l'entretien signé**. Une personne évaluée (MANAGER ou RH_ADMIN) **ne voit pas sa propre case** ni son propre potentiel.
10. **Ce que Jules ne dit jamais** (RJ-06) : dans une bulle, un toast, un rappel, une story ou une astuce, Jules ne **prononce** jamais un motif d'absence, un salaire, une note, un potentiel ou un pourcentage.
11. **Titres d'onglet et adresses** (RJ-10) : titres d'onglet **génériques** (« Entretien annuel — jules. », « Candidature — jules. », « Fiche collaborateur — jules. »), **jamais un nom**, même si le titre **dans la page** en contient un ; adresses avec identifiants techniques **non prévisibles** (candidats, entretiens, demandes), sans nom, type d'absence, score ni **texte de recherche** ou filtre sensible ; noms de fichiers téléchargés neutres (`jules-absence-2026-12-22.ics`, `entretien-annuel-2027.pdf`).

---

## 2. Plan écran par écran

### 2.0 Vue d'ensemble

| N° | Écran | Capture | Profils | Statut fonctionnel | Grand Jules (pose exacte, §5.1) | Priorité |
|---|---|---|---|---|---|---|
| R-01 | Connexion (E-01) | `01-connexion.png` | Tous | **(a) Validé** (E-01, D-039) | Arche dans le panneau : `jules-coucou.webp` | 1 — avant le 15/12 |
| R-02 | Accueil / tableau de bord MANAGER (+ variantes RH_ADMIN et COLLABORATEUR) | `02-tableau-de-bord-manager.png` | MANAGER (RH_ADMIN, COLLABORATEUR en variantes) | **(b) Coquille** ; bannières RH_ADMIN (E-02) : **(a) Validé** ; stories : retenues (QJ-09), contenu **(b)** | JulesHero : `jules-coucou.webp` | 2 — coquille avant 15/12 (bannières RH), contenu en S4 |
| R-03 | Rappels (fil de messages) | `03-rappels-mobile.png` | MANAGER (puis tous) | **(b) Coquille** ; « Plus tard » retenu sans base (QJ-10, RJ-01) ; réponses qui décident : **refusées** | Mobile : JulesHero `jules-coucou.webp` ; desktop : aucun (avatars seulement) | 3 — S4 |
| R-04 | Entretien annuel (formulaire) | `04-entretien-annuel.png` | MANAGER, COLLABORATEUR, RH_ADMIN | **(b) Coquille** ; fonctions IA : **emplacements seulement** (D-043), notes suggérées exclues | **Aucun** (écran de notation) | 5 — S6-S7 |
| R-05 | Recrutement : Kanban + fiche candidat | `05-recrutement.png` | RH_ADMIN, MANAGER rattaché | **(b) Coquille** ; % et créneaux envoyés : **refusés** ; questions et résumés de CV : **emplacements seulement** (D-043) | JulesTipCard : `jules-presente.webp` | 4 — S5 |
| R-06 | Import CSV : dépôt, confirmation, en cours, rapport, incohérences (liste, détail, décisions), historiques, badges (E-02 à E-13) | `06-import-csv.png` | RH_ADMIN | **(a) Validé** (D-039) — seul l'habillage change | Selon la vue : `jules-ordi` (en cours), `jules-bravo` (terminé), `jules-tete-oups` (refusé) ; aucun sur le détail d'une incohérence | 1 — avant le 15/12 |
| R-07 | Collaborateurs : liste + fiche | `07-collaborateurs.png` | RH_ADMIN (liste) ; fiche selon le rôle | **(b) Coquille** ; badges E-13 : **(a)** ; carte « fins de CDD » : **(d)** | JulesTipCard `jules-officiel.webp` (liste seulement) ; aucun sur la fiche | 2 — S3 |
| R-08 | Poser un congé (mobile d'abord) | `08-poser-un-conge-mobile.png` | COLLABORATEUR (et MANAGER, RH_ADMIN pour eux-mêmes) | **(b) Coquille** | Buste à côté de la bulle de calcul : `jules-ordi.webp` | 3 — S4 |
| R-09 | Accès refusé (E-12) | `09-acces-refuse.png` | Tous | **(a) Validé** (E-12, P-07) — avec un écart de texte (X-02) | `jules-tete-oups.webp` en grand | 1 — avant le 15/12 |
| R-10 | États : chargement, vide, succès, nouveauté, erreur | `10-etats-chargement-vide-succes.png` | Tous | **(a)** pour les écrans de l'import ; **(b)** ailleurs | JulesState : `jules-reflechit` / `jules-ordi` / `jules-bravo` / `jules-presente` / `jules-tete-oups` | 1 — avant le 15/12 |

Les captures `00-identite.png`, `11-mascotte-fiche.png`, `12-mascotte-poses.png` et `13-mascotte-personnalisation.png` sont des planches de référence (identité, garde-robe, poses, accessoires) : elles ne décrivent pas d'écran. La personnalisation (13) est **hors MVP** (charte §5.3) et n'est pas planifiée.

---

### R-01 — Connexion (E-01)

| Rubrique | Contenu |
|---|---|
| **Capture** | `01-connexion.png` |
| **Profils** | Tous (avant connexion) |
| **Statut fonctionnel** | **(a) Validé** — E-01, messages §10.2 de `import-csv.md`, D-024, D-026 (QR-03, QR-04), D-027 (Q-UX-08), D-038 (30 min). Seul l'habillage change. |
| **Structure (ordinateur)** | Deux zones. **Gauche (480 px, fond terracotta)** : logo `jules.` blanc (le point en poudré, ≥ 24 px) ; arche poudré avec Jules en pied ; bulle de Jules ; slogan en Bricolage 800 ; phrase d'accroche ; pied de page « Projet M2 SIRH 2026-2027 · données fictives ». **Droite (fond papier)** : titre, sous-titre, formulaire (2 champs), phrase « Mot de passe oublié ? », bouton principal, encart poudré « Comptes de démo ». |
| **Composants** | C-02 Champ (e-mail, mot de passe avec bouton « Afficher »), C-01 Bouton principal, C-09 Bulle de Jules, C-12 Bannière (messages d'erreur au-dessus du bouton), encart poudré (C-05 variante). |
| **Jules** | **Un grand Jules** : arche poudré (rayon `999px 999px 24px 24px`) contenant `jules-coucou.webp` en pied, calé en bas. `alt="Jules, la mascotte, qui fait coucou"`. Jules est sur l'arche **poudré**, jamais directement sur le terracotta (charte §5.1 : fond clair). |
| **Microcopie (tutoiement)** | Bulle : « Salut ! Moi c'est Jules. On se connecte ? » · Titre : « Content de te revoir » · Sous-titre : « Connecte-toi pour voir ce que Jules t'a préparé. » · Libellés : « E-mail professionnel », « Mot de passe » · Exemple dans le champ : « prenom.nom@entreprise.fr » (pas de nom de personne ; pas de points « •••• » en exemple dans le champ mot de passe, qui feraient croire qu'il est rempli) · Bouton : « Se connecter » · Texte simple **sans lien** (QJ-03, D-042) : « Mot de passe oublié ? Demande à ton service RH. » · Encart : « Comptes de démo : RH, manager et collaborateur. Les adresses et le mot de passe sont indiqués dans le README. » — **ni mot de passe ni adresse e-mail de compte** affichés dans l'application (RJ-13). |
| **Messages (au tutoiement)** | Lot complet **proposé** dans `docs/maquettes/messages-tutoiement.md` (codes M-CNX-01 à M-CNX-12), à valider par l'équipe (QJ-01). Le message d'échec reste **neutre et identique** pour un e-mail inconnu et un mauvais mot de passe. |
| **Version 390 px** | Bandeau terracotta en haut (hauteur ≈ 220 px) : logo, arche poudré de 120 px avec Jules en **buste** (technique du buste), bulle à droite de l'arche. Slogan (D-052, remplace « Jules s'occupe de l'admin. Toi, des humains. ») : « Trouve-toi un Jules. » en 24 px, suivi de « L'assistant RH sur qui compter. » en 15 px sur une 2e ligne (le slogan complet tient sur 2 lignes à 390 px). Formulaire en dessous, pleine largeur, bouton pleine largeur 52 px. Clavier « e-mail » sur le premier champ. Encart démo et pied de page en bas. |
| **Accessibilité** | Libellés visibles au-dessus des champs ; `autocomplete="username"` / `"current-password"` ; message d'erreur relié au champ et annoncé ; focus placé sur le premier champ en erreur ; bouton « Afficher » avec libellé accessible « Afficher le mot de passe » ; ordre de tabulation : e-mail → mot de passe → Afficher → Se connecter. Le panneau terracotta ne contient **aucun élément cliquable** (le contour de focus terracotta y serait invisible). |
| **Écarts avec l'existant** | X-01 (lien « Mot de passe oublié ? » de la capture → texte sans lien, D-026) ; X-03 (tutoiement des messages validés). |

---

### R-02 — Accueil et tableau de bord MANAGER (+ variantes)

| Rubrique | Contenu |
|---|---|
| **Capture** | `02-tableau-de-bord-manager.png` |
| **Profils** | MANAGER (capture). Variantes : RH_ADMIN (bannières E-02 validées), COLLABORATEUR (alertes « entretien à compléter / à signer », CDC §11). |
| **Statut fonctionnel** | **(b) Coquille** pour tout le contenu manager (CDC §5.4 non encore spécifié) ; bannières RH_ADMIN « Incohérences à traiter » et « Dernier import avec rejets » : **(a) Validé** (E-02, D-027, D-040) ; **stories : retenues** comme simple présentation des alertes déjà spécifiées (QJ-09, D-042), contenu en **(b)** ; recherche « / » : retenue **limitée aux collaborateurs du périmètre** (QJ-16) ; **favoris : non retenus** (QJ-16). |
| **Structure (ordinateur ≥ 1024 px)** | **Barre latérale** (C-20) : logo, recherche, liens, carte JulesSidebarTip en bas. **Contenu** : (1) **JulesHero** « Salut <Prénom> ! » avec date, phrase de synthèse et 2 boutons ; (2) **Stories** ; (3) **« Jules te rappelle »** : 3 rappels au plus, puis « Voir tous les rappels » ; (4) **« Qui est absent cette semaine ? »** (C-14, vue semaine, libellé « Absent(e) ») ; (5) **blocs exigés par le CDC §5.4 absents de la capture**, à ajouter : « Demandes en attente », « Jours d'absence ce mois-ci » (par collaborateur), « Solde moyen de l'équipe (CP et RTT, hors freelances et stagiaires) ». |
| **Liste « Demandes en attente » (RJ-08)** | Chaque ligne montre le **décompte en jours ouvrés** et le **solde après validation**, ou ouvre la demande ; **pas de validation groupée** ; **aucun bouton** Valider / Refuser sur la **propre demande** du manager (et le serveur la refuse, D-031) ; bouton désactivé dès le premier clic (une seule décision) ; « Refuser » ouvre le **motif obligatoire**. |
| **Variante RH_ADMIN** | Les deux bannières validées (C-12) **au-dessus** du JulesHero, même fond, texte au tutoiement selon le lot `messages-tutoiement.md` (M-BAN-xx) ; la bannière « Incohérences à traiter » reste **non fermable** (D-040). |
| **Variante COLLABORATEUR** | JulesHero « Salut <Prénom> ! Ton solde : 12,5 j de CP. » (sa propre donnée ; jamais dans le titre de l'onglet, RJ-02) ; bouton principal « Poser un congé » ; rappels personnels (entretien à compléter, formulaire à signer, demande validée ou refusée). **Pas** de « Qui est absent cette semaine ? » ni de stories d'équipe (sa propre fiche uniquement, CDC §5.1). |
| **Composants** | C-20, C-22, C-21, M-02 JulesHero, C-08 Stories, C-10 Fil de rappels (version liste), C-14 Calendrier semaine, C-16 Tableau, C-12 Bannière, C-06 Badges, C-01 Boutons. |
| **Jules** | **JulesHero** : bandeau poudré rayon 28 px, texte à gauche, `jules-coucou.webp` en buste à droite, coupé en bas. `alt="Jules, la mascotte, qui te fait coucou"`. Story « Jules » : JulesAvatar `jules-tete-joie.webp`. Barre latérale : JulesSidebarTip `jules-officiel.webp` (astuce). |
| **Microcopie** | Hero : « Salut Sophie ! » · « J'ai préparé ta journée : 3 demandes de congés à valider et un entretien jeudi. » (uniquement des éléments **déjà spécifiés** ; « une arrivée lundi » viendra avec l'onboarding) · Bouton principal : **« Voir les demandes (3) »** (et non « Valider les demandes (3) », qui laisse croire à une validation en bloc) · Secondaire : « Poser un congé » · Section : « Jules te rappelle » · Calendrier : « Qui est absent cette semaine ? » · Vide : « Personne n'est absent cette semaine. » · Astuce : « Tape / dans la recherche : je trouve une personne de ton équipe. » (N-15 limitée aux collaborateurs, QJ-16). |
| **Version 390 px** | En-tête mobile (C-22) ; JulesHero compact (Jules en buste 96 px de haut) ; stories en **rangée défilante horizontalement à l'intérieur de son cadre** (la page, elle, ne défile pas en largeur), avec un dégradé et un bouton « Voir tout » ; rappels en fil (R-03) ; calendrier en **liste par jour** (« Lundi 16 — Léa Durand · Absente · Validée ») ; blocs CDC §5.4 en cartes empilées ; barre du bas. |
| **Accessibilité** | Une seule balise de titre principal (« Salut Sophie ! ») ; stories = liste de **boutons** avec libellé complet (« Inès Moreau arrive lundi, nouveau ») ; anneau « nouveau » doublé du mot « Nouveau » ; calendrier navigable au clavier (flèches entre jours) et lisible en tableau par les lecteurs d'écran ; créneau « À valider » : bordure pointillée **et** texte « En attente ». Libellés gris des stories (capture : gris clair `#9A8A80`, 3,3:1) remplacés par `--jules-texte-2`. |
| **Points signalés** | N-01 stories (retenues, QJ-09) ; N-15 recherche limitée aux collaborateurs (QJ-16) ; N-16 favoris non retenus ; X-09 bouton brun « Voir les demandes » → bouton secondaire ; blocs CDC §5.4 manquants dans la capture ; libellé « Absent(e) » dans le calendrier (QS-03) ; la recherche ne met **jamais** le texte tapé dans l'adresse (RJ-10). |

---

### R-03 — Rappels : fil de messages (ordinateur et téléphone)

| Rubrique | Contenu |
|---|---|
| **Capture** | `03-rappels-mobile.png` (téléphone) ; version ordinateur = bloc « Jules te rappelle » de `02` et page dédiée proposée ici. |
| **Profils** | MANAGER (capture) ; même composant pour RH_ADMIN et COLLABORATEUR avec leurs propres rappels. |
| **Statut fonctionnel** | **(b) Coquille.** Le CDC demande des alertes visibles dès la connexion (§11, §7.4, §8.1) : le **fil** est une forme d'affichage de ces alertes. **Quels** rappels, **quand** et **pour qui** : à spécifier avec chaque fonctionnalité (NOUV-RH-05 de rh-metier). Réponse « Plus tard » : retenue (QJ-10), **sans mémorisation en base** pendant la refonte (RJ-01, voir PX-02). Carte candidat avec « Présélectionner » et % : **non retenue** → « Voir la candidature », sans score (N-04, QJ-12). Bulle de réponse libre de l'utilisateur : **non retenue** (N-05). Filtre « À traiter / Traités » : **pas pendant la refonte** (suppose un état mémorisé, RJ-01). |
| **Structure (téléphone, référence)** | (1) **En-tête mobile** : JulesAvatar, `jules.`, sous-titre « Tes rappels du jour », pastille de compteur ; (2) **JulesHero compact** « Bonjour Sophie ! 3 petites choses aujourd'hui, je t'ai tout préparé. » ; (3) séparateur horodaté « Aujourd'hui, 8 h 30 » ; (4) **bulles de Jules** (pointe en bas à gauche), chacune suivie de ses **réponses rapides** (1 principale + 1 secondaire) ; (5) **carte mise en avant brune** pour un événement important ; (6) écho de la réponse de l'utilisateur, à droite, en bulle terracotta ; (7) barre du bas. |
| **Structure (ordinateur)** | Page « Rappels » : colonne centrale de 640 px au plus ; bulles alignées à gauche avec JulesAvatar 36 px ; réponses rapides sous chaque bulle ; filtre « Tous · À traiter · Traités » **reporté** (RJ-01) : un rappel disparaît du fil quand la situation qui l'a créé n'existe plus (demande traitée, entretien passé). Sur l'accueil, le bloc « Jules te rappelle » en montre 3 sous forme de cartes horizontales (capture 02) avec un seul bouton chacune. |
| **Composants** | C-10 Fil + réponses rapides, C-09 Bulle, M-01 JulesAvatar, M-02 JulesHero (téléphone), C-05 Carte mise en avant, C-11 Toast, C-22, C-21. |
| **Jules** | Téléphone : **JulesHero** `jules-coucou.webp` (seul grand Jules). Dans le fil : JulesAvatar `jules-tete-joie.webp` 36 px, **une fois par groupe** de bulles consécutives (`alt="Jules"`, le groupe étant étiqueté « Message de Jules »). Ordinateur : pas de grand Jules sur cette page ; JulesSidebarTip `jules-officiel.webp`. |
| **Microcopie** | « Hey Sophie ! 3 demandes de congés t'attendent. On s'en occupe ? » → [Voir les demandes] [Plus tard] · « Jeudi 10 h : entretien avec Tom Lefèvre. Sa fiche est prête. » → [Ouvrir la fiche] · « Ton entretien annuel est prêt à signer. » → [Lire et signer] · Écho : « Voir les demandes » · Après « Plus tard » : « OK, je te le remets en haut à ta prochaine connexion. » · Fil vide : JulesState « Tout est à jour. Je te préviens dès qu'il y a du nouveau. » |
| **Version 390 px** | C'est la version de référence. Bulles à 85 % de la largeur ; réponses rapides en pilules de 44 px de haut, passant à la ligne si besoin ; aucune bulle ne dépasse en largeur. |
| **Accessibilité** | Le fil est une **liste** (`<ol>`) de messages, pas une zone de discussion « en direct » qui parlerait toute seule ; les nouveaux rappels sont annoncés **une fois** par un résumé (« 3 nouveaux rappels »). Chaque réponse rapide est un vrai bouton dont le libellé dit l'action complète (« Voir les 3 demandes de congés »). Contraste : textes de la carte brune en blanc ou poudré **uniquement** (le terracotta sur brun fait 2,7:1 : interdit). Horodatage en `--jules-texte-3` sur papier (4,8:1). |
| **Points signalés** | N-02 « Plus tard » (QJ-10, sans base, RJ-01) ; N-03 interdiction de décider depuis le fil ; N-04 « Voir la candidature » ; N-05 pas de réponse libre ; N-08 aucun score dans le fil ; rappels de recrutement réservés au RH_ADMIN et au manager rattaché, rappel « demandes à valider » sans la propre demande du manager (RJ-02). |

---

### R-04 — Entretien annuel d'évaluation (formulaire)

| Rubrique | Contenu |
|---|---|
| **Capture** | `04-entretien-annuel.png` |
| **Profils** | MANAGER (évaluateur, sections 1, 2, 3, 5) ; COLLABORATEUR (sections 1 et 4, commentaires, « Vu et pris connaissance ») ; RH_ADMIN (suivi). |
| **Statut fonctionnel** | **(b) Coquille** : module C non spécifié. **Fonctions d'IA voulues avant le 10/01 (D-043)**, chacune par le circuit complet : compte rendu d'entretien (N-09), questions suggérées (N-10), champs pré-remplis / bilan « Proposé par Jules » (N-11). La refonte prévoit **seulement leurs emplacements** (voir ci-dessous), vides et sans appel à une IA. **« Notes suggérées · tu valides »** (N-12) : **exclues** (charte §7.3 « Jules ne note jamais », D-043). |
| **Structure (ordinateur)** | En-tête : avatar initiales, surtitre « Entretien annuel 2027 · <intitulé de poste> », titre **dans la page** « Entretien avec <Prénom Nom> » (titre de l'onglet générique : « Entretien annuel — jules. », RJ-10) ; **indicateur d'étapes** (C-18) avec les **statuts du CDC** : Brouillon → En cours → Soumis → Signé (X-07, QJ-07). **Colonne principale** : 5 cartes de section **sur un même parcours** (CDC §8, critère qualité) : 1 Bilan de l'année (texte manager + texte collaborateur) ; 2 Compétences (issues de `competences_cles`, note 1 à 5 **+ commentaire**) ; 3 Objectifs N+1 (3 à 5 : intitulé, indicateur, échéance, poids) avec **total des poids en direct** ; 4 Souhaits d'évolution (collaborateur — **absente de la capture**, à rétablir) ; 5 Évaluation globale (5 puces). **Colonne droite** (capture : panneau « Jules en direct ») : en coquille, un **récapitulatif** sans IA : progression des sections, total des poids, boutons « Enregistrer le brouillon » et « Soumettre à <Prénom> ». **Emplacements IA** (D-043, vides pendant la refonte) : (1) sous le récapitulatif, un bloc C-23 « Questions proposées par Jules » (N-10) ; (2) dans la section 1, un bloc C-23 « Compte rendu proposé par Jules » (N-09) ; (3) à côté d'un champ de texte, la marque C-23 « Pré-rempli par Jules — à relire » (N-11). Jamais dans les sections 2 (compétences) et 5 (évaluation globale) : **aucune note proposée**. **Aucune valeur pré-sélectionnée** (RJ-05) : les puces de note 1 à 5, l'évaluation globale et le potentiel sont **vides** à l'ouverture. |
| **Composants** | C-05 Cartes, C-02 Champs (zones de texte avec compteur, nombre pour le poids), C-03 Puces (évaluation globale, notes 1 à 5), C-18 Indicateur d'étapes, C-06 Badges de statut, C-13 Fenêtre de confirmation (Soumettre, Finaliser), C-11 Toast. |
| **Jules** | **Aucune image de Jules** : écran de notation (charte §5.2 et fiche 11 « Il ne note pas »). Pas de JulesSidebarTip sur cette page, pas d'avatar dans un panneau (QJ-05, D-042). Les blocs IA futurs (C-23) portent le **texte** « Proposé par Jules — à relire », sans image. Même règle pour la **saisie du potentiel** et l'**historique des 3 derniers entretiens** (comparaison des notes globales, CDC §8.5) (RJ-05). |
| **Microcopie** | Total des poids : « Total : 100 % · c'est bon » (icône coche + texte vert) / « Total : 90 % · il manque 10 % pour arriver à 100 %. » / « Total : 110 % · retire 10 % pour revenir à 100 %. » · Section 5 : « C'est toi qui choisis l'évaluation globale. » · Bouton : « Soumettre à Tom » → confirmation « Une fois soumis, tu ne pourras plus modifier tes évaluations. Tom pourra ajouter ses commentaires. » · Collaborateur : « Vu et pris connaissance » (libellé exact du CDC) · Signé : « Entretien signé le 12/01/2027 : il n'est plus modifiable. » |
| **Version 390 px** | Indicateur d'étapes en version compacte (« Étape 2 sur 4 · En cours ») ; une carte par section, en accordéon ; notes 1 à 5 en 5 puces de 44 px **avec le chiffre écrit** ; objectifs en cartes (intitulé, indicateur, échéance, poids) ; **total des poids collé en bas de l'écran** au-dessus de la barre d'action pendant la saisie de la section 3 ; boutons pleine largeur. |
| **Accessibilité** | Notes : **puces radio** avec le chiffre, jamais seulement des pastilles pleines/vides (la capture montre « ●●●●○ » **et** « 4 / 5 » : garder le texte) ; le total des poids est annoncé (`aria-live="polite"`) à chaque changement ; texte d'erreur relié au groupe d'objectifs ; ce que le collaborateur ne peut pas modifier est affiché **en texte**, pas en champ grisé. |
| **Points signalés** | N-09 à N-11 : emplacements seulement (D-043) ; N-12 exclu ; X-07 statuts du CDC (QJ-07) ; section 4 manquante ; commentaire par compétence manquant ; aucun Jules (QJ-05) ; aucune valeur pré-sélectionnée ; la position 9-box est **déduite** des deux saisies humaines (note globale × potentiel), **jamais ajustée** par l'application (RJ-05) ; le PDF signé remis au collaborateur ne contient **ni potentiel ni case 9-box** (RJ-03). |

---

### R-05 — Recrutement : Kanban + fiche candidat

| Rubrique | Contenu |
|---|---|
| **Capture** | `05-recrutement.png` |
| **Profils** | RH_ADMIN (toutes les offres) ; MANAGER (offres qui lui sont rattachées). COLLABORATEUR : liste des offres actives seulement (CDC §7.1), **pas** de Kanban. |
| **Statut fonctionnel** | **(b) Coquille** : module B non spécifié. **Pourcentage de correspondance** (N-08) : **non retenu** ; on affiche le **comparatif de compétences** du CDC §7.3 dans la fiche seulement, sans score (QJ-12, D-042) ; règle de calcul à spécifier par rh-metier (sans IA). **Résumé des CV** (N-13) et **questions suggérées** pour l'entretien de recrutement (N-10) : **voulus avant le 10/01 (D-043)**, par le circuit complet ; la refonte prévoit seulement leurs **emplacements**. **Créneaux envoyés au candidat** (N-07) : non retenus (formulaire du CDC §7.4). **Prise de notes par Jules pendant l'entretien de recrutement** (N-09) : le compte rendu d'entretien retenu par D-043 vise l'entretien annuel ; son extension au recrutement sera tranchée dans le circuit de N-09. |
| **Structure (ordinateur ≥ 1280 px)** | En-tête de l'offre : surtitre « Service RH · CDI · publiée le 2 novembre · manager : Sophie Martin », titre, **badge de statut** (Brouillon / Publiée / Pourvue / Annulée), sélecteur de vue « Tableau · Liste · Agenda » (C-04). **Barre des étapes** : les 6 colonnes avec leur compteur, toujours visibles (« Nouveau · 3 », « Refusé · 1 »…). **Kanban** : 6 colonnes **toutes visibles** dans l'ordre du CDC : Nouveau → Présélectionné → Entretien planifié → Offre envoyée → Intégré / Refusé. **Ordre des cartes dans une colonne** : **date de candidature**, la plus ancienne en premier (ou ordre choisi à la main), **jamais** un score (RJ-04). **Vue « Liste »** : ni colonne de score ni tri par score, même en option ; **aucun filtre ni refus automatique sous un seuil** (RJ-04). **Fiche candidat** : s'ouvre en **panneau superposé** à droite (480 px) au lieu de rétrécir le tableau (X-08, QJ-14). Sous le Kanban : JulesTipCard. Titre de l'onglet : « Recrutement — jules. » / « Candidature — jules. », jamais le nom du candidat (RJ-10). |
| **Fiche candidat (contenu CDC §7.3, à spécifier)** | Nom, prénom, e-mail, téléphone, source ; CV joint ; compétences déclarées ; comparatif de compétences (« En commun : Paie, Silae, DSN · Manquante : Excel avancé ») avec la mention « Aide à la décision, c'est toi qui choisis », **calculé par le serveur** et visible **seulement** du RH_ADMIN et du manager rattaché à l'offre (RJ-04) ; **emplacement IA** (D-043, vide pendant la refonte) : bloc C-23 « Résumé du CV proposé par Jules — à relire » sous le CV (N-13) ; notes d'entretien horodatées (RH_ADMIN et manager responsable seulement) ; historique des étapes ; boutons « Planifier un entretien » (CDC §7.4 : type, date, heure, durée, interlocuteurs) et « Refuser » (ouvre le motif obligatoire) ; **mention de conservation avec dates** (RJ-07, QS-04) : « Dernier contact : 19/11/2026 · Données conservées 2 ans après le dernier contact : suppression prévue après le 19/11/2028. » — dans un encart **à part**, jamais mélangé à une mention de prise de notes ; aucune purge pendant le projet (QS-04, D-042), la mention s'affiche quand même. |
| **Composants** | C-17 Kanban, C-04 Onglets, C-06 Badges, C-07 Avatars, C-05 Cartes, C-13 Fenêtre de confirmation (motif de refus), C-14 Calendrier (vue « Agenda »), M-04 JulesTipCard, M-03 JulesSidebarTip. |
| **Jules** | **JulesTipCard** blanche (contenu déterministe) : `jules-presente.webp` en buste dans une arche, `alt="Jules, la mascotte, qui te montre quelque chose"`. Texte autorisé sans IA : « 3 nouvelles candidatures cette semaine. Je n'ai rien décidé : c'est toi qui présélectionnes. » [Voir les nouvelles]. JulesSidebarTip `jules-reflechit.webp` : « Je ne trie jamais les candidats à ta place. » Aucun Jules dans la fiche candidat (panneau). |
| **Microcopie** | Colonne vide : « Aucune candidature ici. Glisse une carte ou utilise « Déplacer ». » · Bouton de carte : « Déplacer » → menu « Vers Présélectionné / Entretien planifié / … / Refusé » · Refus : titre « Refuser la candidature de Léna Garcia ? », « Motif du refus * » (liste à définir par rh-metier), « Le motif est obligatoire. Il reste dans l'historique de la candidature. » [Annuler] [Refuser la candidature] · Toast : « Léna Garcia est passée en « Entretien planifié ». » |
| **Version 390 px** | La barre des étapes devient un **sélecteur** (« Étape : Nouveau · 3 ▾ ») ; une seule colonne affichée à la fois, cartes pleine largeur ; **pas de glisser-déposer** sur écran tactile : chaque carte a son bouton « Déplacer » (44 px) ; la fiche candidat s'ouvre en **pleine page** avec « ‹ Retour au tableau » ; la mention de conservation reste **visible en entier** (non repliée, RJ-07). |
| **Accessibilité** | Glisser-déposer **et** bouton « Déplacer » (CDC §7.2, critère « sans formation ») ; déplacement annoncé (« Léna Garcia déplacée dans Présélectionné. Présélectionné : 2 candidatures. ») ; carte sélectionnée = bordure terracotta 2 px **et** `aria-current`, pas seulement la bordure ; compteurs en texte ; « Glisse une carte ici » en `--jules-texte-2` (le `--jules-texte-3` sur `--jules-surface-2` tombe à 4,5:1, limite). |
| **Points signalés** | N-07 et N-08 non retenus ; N-10 et N-13 : emplacements seulement (D-043) ; candidats informés qu'un comparatif de compétences est utilisé (à écrire avec le module B, RJ-04) ; X-08 colonnes cachées par la fiche ; l'ordre des colonnes de la charte §4 est **conforme** au CDC, mais la capture n'affiche ni « Intégré » en entier ni « Refusé » ; le compteur par colonne est présent dans la capture (à garder). |

---

### R-06 — Import CSV (E-02 à E-13 de la maquette validée)

| Rubrique | Contenu |
|---|---|
| **Capture** | `06-import-csv.png` (habillage du dépôt et du rapport). Les autres vues reprennent le même habillage. |
| **Profils** | RH_ADMIN uniquement (menus, bannières, compteurs absents pour les autres rôles, I-01, INC-01). |
| **Statut fonctionnel** | **(a) Validé** (D-039, avec D-026, D-027, D-034 à D-040). **La structure, les compteurs, les colonnes, les filtres, les fenêtres de confirmation, les masquages et les messages de `import-csv.md` restent la référence.** La capture 06 est **une illustration d'ambiance** : plusieurs de ses contenus contredisent la maquette validée (X-04). |
| **Correspondance vue par vue** | voir le tableau ci-dessous. |
| **Composants** | C-19 Zone de dépôt, C-13 Fenêtre de confirmation, C-18 Indicateur d'étapes, C-05 Cartes de compteurs, C-16 Tableau (→ cartes à 390 px), C-03 Puces de filtre, C-02 Listes, C-06 Badges de niveau, C-12 Bannières, M-05 JulesState, M-03 JulesSidebarTip. |
| **Microcopie** | Les messages M-IMP-01 à 68 et M-INC-01 à 16 gardent **leur fond** (ce qui se passe, pourquoi, quoi faire) et leurs codes. Le tutoiement est retenu (QJ-01, D-042) ; le **lot complet** de réécriture est dans `docs/maquettes/messages-tutoiement.md` (statut **Proposé**, à valider par l'équipe). Il inclut l'adaptation D-045 (taux « 0,8% », M-IMP-33b). |
| **Version 390 px** | Reprend exactement les versions téléphone validées (§3.6, §4.6, §6.3, §6.8, §7.2, §8.2, §9.2) : cartes empilées, boutons pleine largeur, filtres en listes déroulantes, « Afficher 25 de plus ». Le menu ☰ devient la barre du bas (X-06, QJ-04). |
| **Accessibilité** | Niveaux toujours en **mot + icône** (`[X]` → icône croix + « Rejet », `[?]` → point d'interrogation + « Incohérence », `[!]` → triangle + « Avertissement », `[i]` → « i » + « Conversion », `[OK]` → coche + « Terminé ») ; cartes de compteurs avec **libellé écrit** (pas seulement la couleur verte/rouge/jaune de la capture) ; tout le reste selon §15 point 11 de `import-csv.md`. |

**Vues de l'import et habillage « jules. »**

| Vue validée | Habillage | Jules (un seul grand) | Barre latérale |
|---|---|---|---|
| **E-02** Bannières d'accueil RH_ADMIN | C-12 : « Incohérences » en style Attention (icône `?` + texte, **non fermable**) ; « Dernier import avec rejets » en style Erreur (fermable, libellé accessible « Fermer l'alerte sur le dernier import ») | (celui de l'accueil) | — |
| **E-03** Dépôt du fichier | Carte blanche ; zone de dépôt en pointillés `--jules-bordure` sur `--jules-surface-2`, icône d'envoi terracotta, **vrai bouton** « Choisir un fichier » ; « Format attendu » repliable ; « Dernier import » en carte | Aucun grand Jules | JulesSidebarTip `jules-ordi.webp` : « Jules vérifie — Chaque import est contrôlé : formats, doublons, managers inconnus. » |
| **E-04** Confirmation | C-13 (fenêtre blanche rayon 24 px, focus sur « Annuler ») ; texte validé | Aucun | inchangée |
| **E-05** Import en cours | **JulesState** « Je m'en occupe… » + indicateur d'étapes (Lecture · Contrôle · Enregistrement) ; bouton « Import en cours… » inactif | `jules-ordi.webp`, `alt="Jules, la mascotte, qui travaille sur son ordinateur"` | inchangée |
| **E-06** Rapport | (1) Carte bilan horizontale (capture 06) : arche + **phrase de bilan validée** ; (2) bloc « Conversions appliquées automatiquement » en bandeau **poudré** (pas violet : ce n'est pas de l'IA) ; (3) **5 cartes de compteurs** : Lignes lues (blanche), Importées (Succès), Rejetées (Erreur), En incohérence (Attention), Avertissements (Attention), chacune avec son lien ; (4) détail des anomalies : puces de filtre + filtre « Raison » + tableau validé (Ligne · Identifiant · Colonne (libellé + nom technique) · Valeur · Raison · Niveau · Ce qui a été fait), 25 par page | Statut Terminé : `jules-bravo.webp` dans l'arche de la carte bilan (`alt="Jules, la mascotte, qui saute de joie"`) ; statut Refusé ou Interrompu : `jules-tete-oups.webp` (`alt="Jules, la mascotte, l'air gêné"`). **Jules reste dans la carte bilan**, en haut, **jamais à côté du tableau des anomalies** (qui peut montrer en clair un salaire ou une date de naissance fautifs, D-026), et sa phrase ne cite **aucune valeur** (RJ-06) | **Masquée** sur le rapport (RJ-06 : Jules dans la carte bilan seulement) |
| **E-07** Incohérences — liste | Onglets C-04 « À traiter (6) · Historique des rejets » ; tableau → cartes ; mention « Concerne ta propre fiche » en badge Info neutre (poudré) + bouton « Consulter » | Liste vide : JulesState `jules-ordi.webp` « Aucune incohérence à traiter. » | inchangée |
| **E-08** Détail d'une incohérence | Encadré « À corriger » en carte bordée Attention ; colonnes en lecture seule en liste de définitions ; boutons « Rejeter la ligne » (secondaire, à gauche) et « Corriger et valider » (principal, à droite), séparés | **Aucun** (données sensibles : salaire, date de naissance) | **Masquée** sur cette vue (zone sans Jules) |
| **E-09** Fenêtres de décision | C-13 ; motif obligatoire (4 choix en puces radio), commentaire avec compteur « 0 / 255 » | Aucun | — |
| **E-10** Historique des rejets | Tableau C-16 en lecture seule ; badges « Rejet automatique », « Rejet manuel », « Validée après correction », « Remplacée » | Vide : JulesState `jules-ordi.webp` « Aucun rejet pour le moment. » | JulesSidebarTip `jules-officiel.webp` : « Cet historique ne peut être ni modifié ni supprimé. » |
| **E-11** Historique des imports | Tableau C-16 ; statuts Terminé / Refusé / Interrompu en badges | Vide : JulesState | idem |
| **E-12** Accès refusé | voir R-09 | `jules-tete-oups.webp` | — |
| **E-13** Badges (liste et fiche) | « Inactif » : badge **neutre** (fond `--jules-surface-2`, texte `--jules-brun`, icône cercle vide « ○ ») au lieu du « fond gris foncé, texte blanc » validé (X-05) ; « Non applicable (freelance) » / « (stagiaire) » en texte `--jules-texte-2` ; « (négatif) » en badge Attention | — | — |

**Tutoiement des messages validés** : le lot complet (connexion, accès refusé, bannières, écran d'import, fenêtres de confirmation, rapport, M-IMP-01 à 68, écran « Incohérences à traiter », M-INC-01 à 16, historiques, badges) est dans **`docs/maquettes/messages-tutoiement.md`**, statut **Proposé**. Règle de réécriture : sens inchangé, mêmes informations (ce qui s'est passé, pourquoi, quoi faire, conséquence), phrases courtes ; aucun humour sur un sujet sensible ; messages de sécurité (connexion, accès refusé) **neutres**. Tant que ce lot n'est pas validé, le développeur garde les textes validés de `import-csv.md`.

---

### R-07 — Collaborateurs : liste + fiche

| Rubrique | Contenu |
|---|---|
| **Capture** | `07-collaborateurs.png` |
| **Profils** | Liste : RH_ADMIN (toute l'entreprise) ; MANAGER : sa ligne hiérarchique (D-006) sous « Équipe » ; COLLABORATEUR : **aucune liste**, seulement « Moi » (sa fiche). |
| **Statut fonctionnel** | **(b) Coquille** (règles de la liste et de la fiche non encore écrites, matrice §4). Badges et mentions E-13 : **(a) Validé**. Carte « J'ai repéré 2 fins de CDD d'ici 30 jours… préparer les rappels pour leurs managers » : **(d) hors périmètre** (alertes contractuelles = module D, §9.2) : **retirée** (N-17, QJ-13, D-042). Carte « Nouveau : filtrer par date de fin de contrat » : **retirée** (QJ-13). |
| **Structure (ordinateur)** | Titre « Collaborateurs » + compteur ; bouton « Importer un fichier CSV » (RH_ADMIN, E-13/§2.1 validé) ; recherche par nom ou prénom (CDC §5.2) ; **puces de filtre** : **Statut (Actifs par défaut / Inactifs / Tous — D-024, absent de la capture, X-10)**, Service, Contrat, Rôle ; tableau paginé (Nom, Poste, Contrat, Ancienneté, + badge « Inactif ») ; **aperçu** à droite au clic sur une ligne (capture) avec « Ouvrir la fiche complète » : nom, poste, service, contrat, ancienneté **seulement**, **jamais de salaire ni de date de naissance** (même page que la JulesTipCard, RJ-06) ; JulesTipCard sous le tableau. Texte de recherche et filtres **hors de l'adresse** (RJ-10). |
| **Fiche (coquille)** | En-tête (avatar initiales, nom, poste, catégorie) ; blocs : Identité (âge **calculé**), Contrat (ancienneté **calculée**, type, dates), Manager (nom + lien, ou « inactif » sans lien selon D-032), Soldes (ou « Non applicable (…) »), Salaire et date de naissance **selon les droits à définir** (matrice §4, question ouverte). **Pas de Jules** sur la fiche. |
| **Composants** | C-02 Recherche, C-03 Puces de filtre, C-16 Tableau, C-05 Carte d'aperçu, C-06 Badges, C-07 Avatars, M-04 JulesTipCard, M-03 JulesSidebarTip. |
| **Jules** | Liste : **JulesTipCard** blanche, `jules-officiel.webp`, `alt="Jules, la mascotte, qui lève l'index pour donner une astuce"`, contenu **non métier** : « Les collaborateurs inactifs sont masqués. Choisis le filtre « Inactifs » pour les voir. » [Afficher les inactifs] [Plus tard]. Fiche : **aucun** Jules (données sensibles). |
| **Microcopie** | « Collaborateurs · 73 actifs » · « Rechercher par nom ou prénom » · Aucun résultat : JulesState `jules-reflechit.webp` « Je ne trouve personne avec « Durnd ». Vérifie l'orthographe ou retire un filtre. » [Retirer les filtres] · Pagination : « 1 à 25 sur 73 · Page suivante ». |
| **Version 390 px** | Recherche pleine largeur ; filtres dans une puce « Filtres (2) » qui ouvre un panneau ; chaque collaborateur en carte (nom, poste, contrat, badge « Inactif » entier, jamais tronqué) ; aperçu remplacé par l'ouverture directe de la fiche. |
| **Accessibilité** | Tableau avec en-têtes de colonnes réels ; ligne cliquable **et** lien sur le nom ; nombre de résultats annoncé après filtrage ; badge « Inactif » en texte. |
| **Points signalés** | N-17 retirée (QJ-13) ; X-10 filtre « Statut » à ajouter ; X-05 badge « Inactif » neutre (QJ-06) ; titre de l'onglet « Fiche collaborateur — jules. » (RJ-10) ; champs sensibles pour le MANAGER (âge, salaire) à trancher avec la spécification de la fiche. |

---

### R-08 — Poser un congé (mobile d'abord)

| Rubrique | Contenu |
|---|---|
| **Capture** | `08-poser-un-conge-mobile.png` |
| **Profils** | COLLABORATEUR (capture) ; MANAGER et RH_ADMIN pour leurs propres absences. |
| **Statut fonctionnel** | **(b) Coquille.** Règles d'absence (types, décompte, fériés, soldes, chevauchement, valideur, freelances D-019, stagiaires D-021) à écrire par rh-metier. Le **décompte affiché avant l'envoi** correspond à NOUV-RH-03 (proposé, non arbitré). |
| **Structure (390 px, référence)** | (1) Titre « Poser un congé » + bouton fermer ; (2) **2 cartes de solde** (CP, RTT) en chiffres Bricolage 800 — ce sont des **informations**, pas des boutons (dans la capture, la carte CP est remplie en terracotta : risque de la prendre pour une sélection, X-11) ; (3) **Type** en puces de choix : libellés du CDC « Congés payés · RTT · Maladie · **Absence non rémunérée** · Autre » (capture : « Sans solde », X-12) ; pour un freelance ou un stagiaire, **seul « Autre »** est proposé (D-019, D-021) ; (4) **calendrier du mois** : sélection début → fin, jours fériés et week-ends marqués ; (5) **Demi-journée** (interrupteur, puis « Matin / Après-midi » et sur quel jour : à spécifier) ; (6) **Commentaire (facultatif)** replié — exigé par le CDC §5.3, absent de la capture ; (7) **bulle de calcul** avec Jules ordi ; (8) bouton principal collé en bas : « Envoyer à <valideur> ». |
| **Structure (ordinateur)** | Fenêtre latérale de 480 px ouverte depuis l'accueil ou « Mes absences », même ordre ; le calendrier montre 2 mois côte à côte. |
| **Composants** | C-05 Cartes de solde, C-03 Puces de choix, C-15 Sélecteur de dates, C-02 Interrupteur et zone de texte, C-09 Bulle de Jules, C-01 Bouton principal, C-11 Toast, C-12 Bannière (solde insuffisant, chevauchement). |
| **Jules** | **Buste** `jules-ordi.webp` dans une arche poudré à gauche de la bulle de calcul (charte §5.2), `alt="Jules, la mascotte, qui fait le calcul sur son ordinateur"`. Seul grand Jules de l'écran. |
| **Microcopie** | Bulle : « J'ai fait le calcul : **3 jours ouvrés**. Le 25 est férié et le 26 est un samedi, je ne les compte pas. Ton solde passera à 9,5 j **quand Sophie aura validé**. » (déduction **à la validation**, CDC §5.3 ; « il te restera » de la capture laisse croire à une déduction immédiate) · Bouton : « Envoyer à Sophie » (le nom vient du serveur : manager, premier manager actif, RH_ADMIN désigné ou délégataire, D-012, D-024, D-029, D-030) · Toast après envoi : « C'est envoyé ! Statut : En attente. Ton solde ne bouge pas tant que Sophie n'a pas validé. » · Solde insuffisant : « Ton solde de CP (2 j) ne suffit pas pour ces 3 jours ouvrés. Réduis la période ou choisis un autre type d'absence. » · Chevauchement : « Tu as déjà une demande du 22 au 23 décembre (En attente). Change tes dates ou annule cette demande. » · Freelance : « En tant que freelance, tu peux poser uniquement des absences de type « Autre ». » |
| **Version 390 px** | Version de référence. Calendrier 7 colonnes de 48 px (≥ 44 px) ; bouton d'envoi collé en bas au-dessus de la zone sûre du téléphone ; la bulle de calcul se met à jour sans déplacer le bouton. |
| **Accessibilité** | Jour férié : **barré + mot « férié »** dans le libellé accessible et en légende sous le calendrier (« 25 : Noël, férié ») ; week-end : texte « samedi, non compté » ; début et fin de période : fond terracotta **+** libellé « début » / « fin » pour les lecteurs d'écran ; jours intermédiaires : fond poudré + « inclus » ; puce de type sélectionnée : fond brun **+** coche ; bulle de calcul annoncée (`aria-live="polite"`) ; navigation au clavier dans le calendrier (flèches, Entrée, Page suivante = mois suivant). |
| **Points signalés** | X-11, X-12 ; commentaire manquant ; statut « Brouillon » du CDC : faut-il un bouton « Enregistrer en brouillon » ? (règle à spécifier) ; règles de demi-journée et de valideur à spécifier. |

---

### R-09 — Accès refusé (E-12)

| Rubrique | Contenu |
|---|---|
| **Capture** | `09-acces-refuse.png` |
| **Profils** | Tous (MANAGER et COLLABORATEUR sur une adresse réservée ; RH_ADMIN devenu inactif ou ayant perdu son rôle). |
| **Statut fonctionnel** | **(a) Validé** (E-12, P-07) : **même page et même texte** quelle que soit l'adresse, sans dire si la ressource existe. La capture contient deux écarts (X-02). |
| **Structure** | Page centrée sur fond papier, **menu de la personne visible** (barre latérale ou barre du bas, validé §11) ; tête de Jules gênée (≈ 180 px) ; titre ; texte ; bouton principal ; pas de mention technique ; pied de page « données fictives » visible (RJ-14). |
| **Composants** | M-05 JulesState (variante « erreur », tête seule), C-01 Bouton principal. |
| **Jules** | `jules-tete-oups.webp`, `alt="Jules, la mascotte, l'air gêné"`. |
| **Microcopie retenue (QJ-02, D-042)** | Titre : « Oups, cette page n'est pas pour toi. » (et non « cette **fiche** » : sur l'adresse d'un rapport d'import, cela révélerait le type de ressource, P-07) · Texte : « Tu n'as pas les droits pour l'afficher. Si tu penses que c'est une erreur, contacte le service RH. » · Bouton : « Retour à mon accueil » · Mention en petit sous le bouton : « Accès refusé » (et non « Erreur 403 · accès vérifié par le serveur », QJ-02). Même texte pour une action refusée par le serveur (toast d'erreur). |
| **Version 390 px** | Tête 120 px, titre 26 px, bouton pleine largeur, barre du bas visible. |
| **Accessibilité** | Titre de page « Accès refusé — jules. » (sans nom ni identifiant) ; focus placé sur le titre à l'arrivée ; contraste du texte secondaire : `--jules-texte-2`. |

---

### R-10 — États : chargement, écran vide, succès, nouveauté, erreur

| Rubrique | Contenu |
|---|---|
| **Capture** | `10-etats-chargement-vide-succes.png` (4 états) ; l'erreur suit `09`. |
| **Profils** | Tous. |
| **Statut fonctionnel** | **(a)** pour les états déjà prévus par l'import (chargement des incohérences, listes vides, import terminé, erreur de chargement, §6.2 de `import-csv.md`) ; **(b)** pour les autres. La carte « Nouveau : l'agenda partagé » de la capture est un **exemple** : l'agenda partagé n'est pas spécifié (N-14). |
| **Structure** | **JulesState** : arche poudré pleine hauteur (`border-radius: 999px 999px 24px 24px`), Jules en pied calé en bas, puis titre, texte, un bouton. En page entière (écran vide, succès de fin de parcours) ou dans une carte (zone d'une page). |

| État | Pose | `alt` | Titre / texte (exemples) | Bouton | Règles |
|---|---|---|---|---|---|
| **Chargement** | `jules-reflechit.webp` | « Jules, la mascotte, qui réfléchit » | « Je cherche… » / « Deux secondes, je rassemble les congés de l'équipe. » | — (barre de progression **indéterminée** si la durée est inconnue ; pas de faux pourcentage) | Affiché seulement après **400 ms** d'attente (évite le clignotement) ; annoncé une fois ; au-delà de 10 s : « C'est plus long que prévu. Ça continue, tu peux rester sur la page. » |
| **Écran vide** | `jules-ordi.webp` (en attendant la pose « Tout est calme », charte §5.2) | « Jules, la mascotte, devant son ordinateur » | « Rien à valider » / « Tout est à jour. Je te préviens dès qu'une demande arrive. » | Action utile (« Voir l'agenda ») | Le texte dit **pourquoi** c'est vide et **quoi faire** ; si un filtre est actif : « Retirer les filtres ». |
| **Succès** | `jules-bravo.webp` | « Jules, la mascotte, qui saute de joie » | « Congé validé ! » / « Léa est prévenue et son solde est à jour. » | « Retour à l'accueil » | Seulement en **fin de parcours** ; pour une action courte, un toast suffit. |
| **Nouveauté** | `jules-presente.webp` | « Jules, la mascotte, qui te montre quelque chose » | « Nouveau : <fonction livrée et validée> » / « Je te montre en 30 secondes ? » | « Me montrer » + « Plus tard » (discret) | Uniquement pour une fonction **réellement livrée**. « Affichée une fois par personne » suppose un état mémorisé : **pas pendant la refonte** (RJ-01) ; d'ici là, la carte n'est pas utilisée, ou affichée sur une période fixe identique pour tous, à décider avec la fonction. |
| **Erreur** | `jules-tete-oups.webp` | « Jules, la mascotte, l'air gêné » | « Oups, ça n'a pas marché. » / ce qui s'est passé + quoi faire (ex. « La liste n'a pas pu être chargée. Vérifie ta connexion, puis recharge la page. Aucune décision n'a été perdue. ») | « Réessayer » | Jamais de code technique seul ; `role="alert"` ; ne disparaît pas toute seule. |

| **Version 390 px** | Arche 200 × 260 px, Jules en pied ; titre 24 px ; bouton pleine largeur. |
|---|---|
| **Accessibilité** | L'image est accompagnée d'un texte qui dit tout : Jules n'est jamais porteur d'une information. Mouvement : aucun « saut » animé de Jules ; avec `prefers-reduced-motion`, aucune animation du tout. |

---

### 2.11 Ce qui n'a pas d'écran de référence (coquille seulement)

| Écran | Rattachement | Statut | Habillage prévu |
|---|---|---|---|
| Liste et détail d'une demande d'absence (Valider / Refuser) | CDC §5.3, §5.4 | (b) | Carte de demande : nom, type, dates, **décompte en jours ouvrés, solde avant / après**, chevauchements ; « Valider » principal, « Refuser » secondaire qui ouvre le **motif obligatoire** |
| Mes absences (historique 12 mois) | CDC §5.3 | (b) | Liste par mois, badges Brouillon / En attente / Validée / Refusée / Annulée |
| Offres d'emploi (liste, création) | CDC §7.1 | (b) | Cartes d'offre, badge de statut, formulaire en blocs courts |
| Fiche d'onboarding + checklist + PDF | CDC §7.5 | (b) | Checklist avec cases et progression « 4 tâches sur 6 » ; PDF au gabarit « document officiel » (NOUV-RH-09), **sans Jules** (QJ-14, D-042), pied de page « Projet M2 SIRH 2026-2027 · données fictives » en petit (RJ-14), nom de fichier neutre (RJ-10) |
| Statistiques de recrutement | CDC §7.6 | (b) | Graphiques sobres ; chaque série avec libellé et valeur écrite, motifs en plus des couleurs |
| Campagnes d'entretiens, suivi, objectifs, historique | CDC §8.1, §8.4, §8.5 | (b) | Tableaux et badges ; relance visuelle via le fil de rappels |
| **Matrice 9-box** | CDC §8.5 | (b) | Grille 3 × 3 avec initiales, filtre par service ; **aucun Jules**, **aucun** lien pour un COLLABORATEUR (pas même grisé) ; page, service et lecture en base **refusés** au COLLABORATEUR (« Accès refusé ») ; la personne évaluée (MANAGER, RH_ADMIN) **ne voit pas sa propre case** (QS-02) ; position **déduite** des saisies humaines, jamais ajustée (RJ-03, RJ-05) |
| Saisie du potentiel ; historique des 3 derniers entretiens | CDC §8.5 | (b) | Écrans de notation : **aucun Jules** ; aucune valeur pré-sélectionnée ; jamais visibles du COLLABORATEUR pour le potentiel (RJ-03, RJ-05) |
| PDF de l'entretien signé | CDC §8.3 | (b) | Gabarit « document officiel signable », **sans Jules** (QJ-14) ; **ni potentiel ni case 9-box** (RJ-03) ; pied de page « données fictives » (RJ-14) ; nom de fichier neutre (RJ-10) |

---

### 2.12 Registre des nouveautés et règles non validées repérées dans les captures

Ces éléments **ne seront pas codés** pendant la refonte. S'il est retenu, chacun passe par le circuit complet (rh-metier → rgpd-securite → ux-ui → validation, CLAUDE.md §7).

**Décisions de l'équipe (D-042, D-043)** :

| N° | Décision |
|---|---|
| N-01 Stories | **Retenues** comme présentation des alertes déjà spécifiées, libellés neutres, sans état mémorisé (QJ-09, QS-01, QS-03) |
| N-02 « Plus tard » | **Retenu** : jusqu'à la prochaine connexion au plus, compteur maintenu, jamais sur une alerte non fermable ; sans base pendant la refonte (QJ-10, RJ-01) |
| N-03 Valider depuis un rappel | **Refusé** : le rappel ouvre la demande |
| N-04 « Présélectionner » depuis le fil | **Refusé** → « Voir la candidature » |
| N-05 Réponse libre à Jules | **Refusée** |
| N-06 Personnalisation de Jules | **Hors MVP** (QJ-18) |
| N-07 Créneaux envoyés au candidat | **Refusés** (formulaire du CDC §7.4) |
| N-08 % de correspondance | **Refusé** : comparatif du CDC dans la fiche, sans score, sans tri (QJ-12) |
| N-09 Compte rendu d'entretien | **Voulu avant le 10/01** (D-043), circuit complet ; emplacement seulement dans la refonte |
| N-10 Questions suggérées | **Voulues avant le 10/01** (D-043), circuit complet ; emplacement seulement |
| N-11 Champs pré-remplis à relire | **Voulus avant le 10/01** (D-043), circuit complet ; emplacement seulement |
| N-12 Notes suggérées | **Exclues** (charte §7.3, D-043) |
| N-13 Résumé des CV | **Voulu avant le 10/01** (D-043), circuit complet ; emplacement seulement |
| N-14 Agenda partagé | Périmètre par rôle, filtré par le serveur (RJ-09) ; contenu à spécifier |
| N-15 Recherche « / » | **Retenue, limitée aux collaborateurs** du périmètre (QJ-16) |
| N-16 Favoris | **Refusés** (QJ-16) |
| N-17 Fins de CDD | **Retirée** (hors périmètre, QJ-13) |

Recommandations initiales d'ux-ui (avant décision), conservées pour l'historique :

| N° | Élément | Capture | Ce qu'il suppose | Recommandation ux-ui |
|---|---|---|---|---|
| **N-01** | **Stories** (« Inès arrive lundi », « Entretien jeudi », « Léa en congé », « 5 nouveaux candidats ») | 02 | Règle : quels événements, pour qui, pendant combien de temps ; droits : un manager voit-il le **type** d'absence (Q-06) ; « arrive lundi » suppose l'onboarding (module B). | Retenir les stories **comme simple présentation des alertes déjà spécifiées**, avec libellés neutres (« absente »). Décision d'équipe + rgpd-securite. |
| **N-02** | Réponse rapide **« Plus tard »** | 02, 03, 07 | Règle de report : jusqu'à quand ? le compteur reste-t-il ? quelles alertes ne peuvent pas être reportées ? | « Plus tard » replie le message **jusqu'à la prochaine connexion**, le compteur reste, jamais pour une alerte non fermable. Décision d'équipe. |
| **N-03** | **Valider un congé en un clic depuis un rappel**, sans voir le décompte | 02 (« Valider les demandes (3) »), 03 | Validation en bloc ou à l'aveugle : contraire à l'esprit du CDC §5.3 (alerte solde, chevauchement). | **Refuser** : le rappel **ouvre** la demande ; on valide depuis la carte de la demande (2 clics). |
| **N-04** | **« Présélectionner » un candidat depuis le fil** | 03 | Décision de recrutement prise hors du Kanban, à côté d'un score : risque « décision automatisée » (AI Act, charte §7.2). | Remplacer par « Voir la candidature ». |
| **N-05** | **Réponse libre à Jules** (« Merci Jules, je regarde ça à midi ») | 03 | Une messagerie ou un assistant conversationnel (saisie libre, IA ?). | Pas de saisie libre : la bulle de droite n'est que l'**écho** du bouton choisi. |
| **N-06** | **Personnalisation de Jules** (accessoires) | 13 | Préférence par collaborateur, stockage, réglage dans le profil. | Hors MVP (charte §5.3) : ne pas développer. |
| **N-07** | **Créneaux proposés et lien envoyé au candidat** (« Choisis un créneau, Léna reçoit le lien ») | 05 | Envoi d'e-mails à un candidat, réservation en ligne, calcul des disponibilités : hors CDC §7.4 (formulaire simple). | Garder le **formulaire du CDC** (type, date, heure, durée, interlocuteurs) ; pas d'envoi. |
| **N-08** | **% de correspondance candidat** (sur les cartes du Kanban, dans la fiche, dans le fil) | 03, 05 | Méthode de calcul (règle rh-metier), affichage encadré (charte §7.2), AI Act. Le CDC §7.3 demande un **comparatif de compétences**, pas un score. | Afficher le **comparatif** (compétences en commun / manquantes) **dans la fiche seulement** ; si un pourcentage est retenu, **jamais sur les cartes du Kanban** ni dans le fil, jamais de tri par ce score. Décision d'équipe + rh-metier + rgpd-securite. |
| **N-09** | **« Jules prend des notes » pendant un entretien** (annuel ou de recrutement), compte rendu horodaté « Jules en direct » | 04, 05 | Captation audio ou saisie automatique, transcription par IA, consentement de la personne, conservation, sous-traitant IA : traitement **à haut risque** (recrutement et évaluation, AI Act annexe III) et lourd techniquement. | **Ne pas retenir** pour le rendu du 10/01 ; à citer comme perspective dans L4. |
| **N-10** | **Questions suggérées** par Jules (entretien annuel, entretien de recrutement) | 04, 05 | IA générative, contenu « à relire », responsabilité. | Option sans IA possible : une **liste fixe de questions-guides** rédigée par rh-metier. Sinon ne pas retenir. |
| **N-11** | **Champs pré-remplis / bilan « Proposé par Jules »** (« J'ai pré-rempli 7 champs ») | 04 | IA à partir de l'échange (dépend de N-09). | Ne pas retenir. |
| **N-12** | **« Notes suggérées · tu valides »** sur les compétences | 04 | **Contraire à la charte §7.3** (« Jules ne note jamais ») et à la fiche 11 (« Il ne note pas »). | **Supprimer** de la maquette. |
| **N-13** | **Résumé automatique des CV** (« J'ai lu les CV et préparé un résumé ») | 05 | IA sur des CV, AI Act (recrutement = haut risque). | Ne pas retenir ; la TipCard annonce seulement le **nombre** de nouvelles candidatures. |
| **N-14** | **« Agenda partagé »** (carte Nouveauté) et vue « Agenda » des offres | 10, 05 | Qui voit les absences de qui ? Un COLLABORATEUR ne voit que sa fiche (CDC §5.1). | Limiter l'agenda à : ses propres absences (tous), son équipe (MANAGER), tout (RH_ADMIN) ; entretiens de recrutement (CDC §7.4). Décision rgpd-securite. |
| **N-15** | **Recherche globale « / »** (« trouve une personne, un congé ou un entretien ») | 02, 04, 05 | Recherche transversale, droits par type de résultat. | Version simple : recherche de **collaborateurs** dans le périmètre (déjà exigée §5.2), raccourci « / » en bonus. |
| **N-16** | **Favoris** dans la barre latérale (« Offre · Chargé(e) de paie », « Campagne entretiens 2027 ») | 02 | Préférences enregistrées par personne. | Ne pas retenir (faible valeur, une table de plus). |
| **N-17** | **Alerte « fins de CDD d'ici 30 jours »** + « préparer les rappels pour leurs managers » + filtre « date de fin de contrat » | 07 | Alertes contractuelles = **module D (§9.2), hors périmètre** (CLAUDE.md §2). | **Hors périmètre** : ne pas retenir. |

---

### 2.13 Registre des écarts avec l'existant validé

| N° | Écart | Où | Ce qui est validé | Proposition |
|---|---|---|---|---|
| **X-01** | Lien « Mot de passe oublié ? » | 01 | Texte **sans lien** (D-026 QR-04, D-027 Q-UX-08) | « Mot de passe oublié ? Demande à ton service RH. » sans lien. |
| **X-02** | « Oups, cette **fiche** n'est pas pour toi » + « **Erreur 403** · accès vérifié par le serveur » | 09 | Texte neutre, identique partout, sans « 403 » (E-12, P-07, §11 de `import-csv.md`) | « Oups, cette page n'est pas pour toi. » ; mention en petit « Accès refusé ». QJ-02. |
| **X-03** | **Tutoiement** (charte §6) | tous | Messages validés au **vouvoiement** (`import-csv.md` §13) | Réécriture au tutoiement, même fond, en un lot (QJ-01 tranchée, D-042) : `messages-tutoiement.md`, **Proposé**. |
| **X-04** | **Contenu de la capture 06** : 3 compteurs au lieu de 5 (pas de « Lignes lues » ni « En incohérence ») ; pas de bloc « Conversions » ; « 01/09/2015 » **rejetée** (D-002 : convertie) ; « Interim » **rejetée** et « manager 1999 inexistant » **importée** (D-025 : ces deux cas vont « en incohérence ») ; colonnes « Ligne · Colonne · Ce qui bloque · Résultat » (validé : 7 colonnes avec Identifiant, libellé RH + nom technique, Valeur, Niveau, Ce qui a été fait) ; bouton **« Télécharger les lignes à corriger »** (D-027 Q-UX-04 : pas de téléchargement en S3) ; menu sans « Incohérences à traiter » ni historiques | 06 | `import-csv.md` §4, §5, D-002, D-025, D-027 | La capture ne sert **que d'ambiance** ; contenu = maquette validée. |
| **X-05** | Badge « **Inactif** » | 07 (absent) / E-13 | « ○ Inactif — fond gris foncé, texte blanc » | Badge **neutre** de la charte (fond `--jules-surface-2`, texte brun, icône ○, mot « Inactif ») : seul le rendu change. QJ-06. |
| **X-06** | **Navigation mobile à 4 entrées** (Accueil, Agenda, Équipe, Moi) | 03 / E-03 à E-11 | Menu ☰ avec rubrique **Administration** et compteur « (6) » pour le RH_ADMIN, « Se déconnecter » toujours dans le menu (§3.6, §9.2) | Barre adaptée au rôle (C-21) ; « Se déconnecter » dans « Moi » ; compteur d'incohérences sur l'entrée « Admin ». QJ-04. |
| **X-07** | **Statuts d'entretien** « 1 Préparé · 2 En cours · 3 Soumis à Tom · 4 Signé » | 04 | CDC §8.2 : **Brouillon / En cours / Soumis / Signé** | Libellés du CDC (le prénom peut figurer à côté : « Soumis — à Tom de commenter »). QJ-07. |
| **X-08** | **Kanban** : la fiche candidat ouverte à droite cache « Intégré » et « Refusé » | 05 | CDC §7.2 : 6 colonnes fixes, compteur par colonne | Fiche en **panneau superposé** + barre des étapes toujours visible. L'**ordre** des colonnes de la charte §4 est conforme au CDC. QJ-14. |
| **X-09** | Bouton **brun plein** « Voir les demandes » | 02 | Charte §4 : 3 variantes de bouton (principal terracotta, secondaire, discret) et **un seul principal par écran** | Bouton **secondaire** ; le brun plein est réservé aux **puces sélectionnées**. |
| **X-10** | Pas de filtre **Statut (Actifs / Inactifs / Tous)** sur la liste | 07 | D-024, `import-csv.md` §12 : filtre par défaut sur « Actifs » | Ajouter la puce « Statut : Actifs ». |
| **X-11** | Carte de solde CP **remplie en terracotta** à côté d'une carte RTT blanche | 08 | — (charte : un seul principal ; information jamais par la couleur seule) | Les deux soldes en cartes identiques (chiffre en terracotta) : ce sont des informations, pas un choix. |
| **X-12** | Type « **Sans solde** » | 08 | CDC §5.3 : « **Absence non rémunérée** » | Libellé du CDC. QJ-08. |
| **X-13** | « Bilan » et « Notes suggérées » en badge **poudré** | 04 | Charte §7.1 : contenu IA en style **Info / IA violet** + « Proposé par Jules — à relire » | N-12 exclu (D-043) ; N-11 voulu (D-043) : **style violet obligatoire** + mention « Proposé par Jules — à relire » (composant C-23). |
| **X-14** | **Jules sur l'écran de notation** (carte d'astuce, avatar du panneau) | 04 | Charte §5.2 : Jules n'apparaît **jamais** sur les écrans de notation | Aucun Jules sur le formulaire d'entretien. QJ-05. |
| **X-15** | Libellés gris clair (stories « Léa en congé », « Nouveaux candidats ») | 02 | Charte §2.2 : `--jules-texte-deco` (3,3:1) **jamais** pour une information | `--jules-texte-2`. |
| **X-16** | Blocs du **tableau de bord manager** exigés par le CDC §5.4 absents (jours d'absence du mois par collaborateur, solde moyen de l'équipe, liste des demandes avec Valider / Refuser) | 02 | CDC §5.4 | À ajouter dans la coquille R-02. |

---

## 3. Composants communs

Tous les composants lisent les **tokens** de la charte (§2.5) depuis **un seul fichier de thème** ; aucune couleur écrite en dur. États communs à tous les éléments interactifs :

- **Survol** : variante foncée (`--jules-terracotta-fonce` pour le principal, `--jules-surface-2` pour le secondaire et les lignes), transition ≤ 150 ms.
- **Focus clavier** : contour **2 px `--jules-terracotta`, décalé de 2 px** (`outline-offset: 2px`), visible au clavier (`:focus-visible`). **Exception** : sur fond brun (carte mise en avant) et sur fond terracotta, le contour passe en **blanc** (le terracotta sur brun fait 2,7:1, sous le minimum de 3:1).
- **Désactivé** : réservé aux actions en cours (« Import en cours… ») ; texte `--jules-texte-3`, fond `--jules-surface-2`, **avec la raison écrite** à côté. On préfère un bouton **actif** qui affiche un message d'erreur (pratique validée §6.4 de `import-csv.md`).
- **Erreur** : bordure et texte `--jules-erreur-texte`, icône, message **sous** le champ, relié par `aria-describedby`.
- **Cible tactile** ≥ 44 × 44 px partout.

**Couples de couleurs autorisés pour du texte** (calculés par ux-ui selon la formule WCAG ; testeur-qa les confirme avec un outil) :

| Texte \ Fond | Papier `#FBF6F2` | Blanc | Poudré `#F6DDD3` | Surface-2 `#F3EEEA` | Brun `#33261F` | Terracotta `#B5472A` |
|---|---|---|---|---|---|---|
| Brun `#33261F` | 13,6 — oui | oui | oui | oui | — | non |
| Texte-2 `#6B5A50` | oui | oui | 5,1 — oui | oui | non | non |
| Texte-3 `#7A6A61` | 4,8 — oui | 5,2 — oui | **4,0 — non** | **4,5 — limite, éviter** | non | non |
| Texte-deco `#9A8A80` | **décor seulement** | décor | décor | décor | non | non |
| Terracotta `#B5472A` | 5,0 — oui | 5,4 — oui | 4,2 — ≥ 24 px ou gras ≥ 19 px | oui (≥ 4,5) | **2,7 — non** | — |
| Terracotta foncé `#7A2A14` | oui | oui | 7,5 — oui | oui | non | non |
| Blanc | non | — | non | non | oui | 5,4 — oui |
| Poudré | non | non | — | non | ≈ 11 — oui | 4,2 — ≥ 24 px ou gras ≥ 19 px |

### 3.1 Les 23 composants communs

| N° | Composant | Rôle | Variantes | États particuliers | Tokens | Accessibilité |
|---|---|---|---|---|---|---|
| **C-01** | **Bouton** | Déclencher une action | **Principal** (terracotta, texte blanc 15 px gras, pilule, 44–52 px ; **un seul par écran ou par carte**) ; **Secondaire** (blanc, bordure `--jules-bordure`, texte brun) ; **Discret** (texte terracotta seul, souligné au survol) ; tailles : normale 48 px, compacte 44 px | Chargement : libellé remplacé (« Envoi… ») + désactivé dès le 1er clic (double envoi ; le serveur garantit de toute façon une seule décision) ; toute action **protégée contre un déclenchement depuis une autre page** (CT-INC-22, RJ-08) ; sur fond brun : principal blanc / texte brun | terracotta, terracotta-fonce, blanc, bordure, brun, radius-pilule | Vrai `<button>` ; libellé = verbe d'action complet ; icône seule interdite sans libellé accessible. Pas de variante « danger » rouge : « Refuser », « Rejeter » sont **secondaires** et toujours confirmés. |
| **C-02** | **Champ de formulaire** | Saisir une valeur | Texte, e-mail, mot de passe (+ « Afficher »), nombre, date, liste déroulante, zone de texte avec compteur « 0 / 255 », recherche (pilule), interrupteur, case, bouton radio | Focus : contour 2 px terracotta ; erreur : bordure + message ; lecture seule = **texte** (pas un champ grisé) | blanc, bordure, radius-champ (12 px), hauteur 48 px | Libellé **au-dessus**, jamais seulement un exemple dans le champ ; « * » **et** « obligatoire » annoncé ; `autocomplete` adapté. |
| **C-03** | **Puce de choix / filtre** (chip) | Choisir parmi ≤ 6 options, filtrer | Choix unique (type d'absence, évaluation globale, note 1-5), choix multiple (filtres), puce-menu (« Service : RH ▾ ») | Sélectionnée : fond **brun** + texte blanc **+ coche** ; non sélectionnée : blanche bordée | brun, blanc, bordure, radius-pilule | Groupe = `radiogroup` ou cases ; état annoncé (« sélectionné ») ; la coche évite la couleur seule. |
| **C-04** | **Onglets / sélecteur segmenté** | Changer de vue | Segmenté (Semaine / Mois ; Tableau / Liste / Agenda), onglets (« À traiter (6) · Historique ») | Actif : fond blanc sur piste `--jules-surface-2`, texte gras | surface-2, blanc, brun | Rôles `tablist`/`tab` ; flèches gauche/droite ; compteur dans le libellé. |
| **C-05** | **Carte** | Regrouper un contenu | **Normale** (blanc, rayon 20 px, bordure `--jules-bordure-douce`, padding 20–24 px) ; **Mise en avant brune** (fond brun, texte blanc ; un événement important à la fois) ; **Compteur** (chiffre Bricolage 800 + libellé, fond de statut) ; **Grande carte** (rayon 24 px) ; **Encart poudré** (info) | Carte cliquable : toute la carte réagit au survol, mais **un seul lien** à l'intérieur (le titre) | blanc, bordure-douce, brun, poudré, radius-carte, ombre-carte | Sur carte brune : textes blancs ou poudrés uniquement, focus blanc. |
| **C-06** | **Badge de statut** | Donner un statut | Succès, Attention, Erreur, Info/IA (**IA seulement**), Neutre (Brouillon, Annulée, Inactif) | — (non interactif) | couples de statut §2.3, surface-2, radius-pilule, 12–13 px gras | **Toujours un mot** + icône ; libellés exacts du CDC (Brouillon / En attente / Validée / Refusée / Annulée ; Nouveau… Refusé ; Brouillon / Publiée / Pourvue / Annulée ; Brouillon / En cours / Soumis / Signé). |
| **C-07** | **Avatar** | Représenter une personne | Personne : **initiales** sur poudré, texte terracotta foncé ; tailles 32 / 40 / 56 / 64 px ; Jules : voir M-01 | — | poudré, terracotta-fonce, radius-pilule | Initiales masquées aux lecteurs d'écran si le nom est écrit à côté ; **pas de photo** : c'est une **règle de minimisation** (RJ-11), pas un simple choix graphique — aucun téléversement de photo n'est prévu. |
| **C-08** | **Stories** | Raccourcis vers les alertes du jour | Story « nouveau » (anneau terracotta 3 px + mot « Nouveau », tant que l'alerte existe), story Jules en premier ; état « vue » (anneau `--jules-bordure`) **reporté** : il suppose une mémorisation par personne (RJ-01) | Focus : contour terracotta autour de l'anneau | terracotta, bordure, poudré | Liste de **boutons** ; libellé complet ; pas d'expiration ni de lecture automatique ; défilement horizontal **dans la rangée seulement**, avec bouton « Voir tout ». |
| **C-09** | **Bulle de Jules** | Faire parler Jules | Bulle de message (blanche, rayon `20px 20px 20px 6px`, 15–16 px brun) ; bulle de calcul (avec buste ordi) ; bulle d'accueil (connexion) ; **écho utilisateur** (terracotta, texte blanc, rayon inversé `20px 20px 6px 20px`, aligné à droite) | — | blanc, brun, terracotta | Texte réel (pas d'image de texte) ; 1re personne, tutoiement. |
| **C-10** | **Fil de messages + réponses rapides** | Afficher les rappels | Fil complet (page Rappels, téléphone) ; liste compacte (3 rappels sur l'accueil desktop) | Nouveau : point terracotta **+** mot « Nouveau » (calculé à partir des données) ; état « Traité » **reporté** (RJ-01) : un rappel disparaît quand sa situation n'existe plus | papier, blanc, terracotta | `<ol>` ; réponses rapides = boutons (1 principal + 1 secondaire au plus) ; nouveaux messages annoncés une fois ; **aucune** réponse qui décide (N-03). |
| **C-11** | **Toast / confirmation** | Retour immédiat après une action | Succès (avatar Jules + coche), Info, Erreur (ne se ferme pas seule) | Apparition en fondu ≤ 200 ms ; reste **au moins 6 s**, se met en pause au survol / focus ; bouton « Fermer » | blanc, ombre-flottante, statuts | `role="status"` (succès, info), `role="alert"` (erreur) ; jamais la seule trace du résultat. |
| **C-12** | **Bannière d'alerte** | Alerte visible dès la connexion (CDC §11) | Attention (non fermable ou fermable), Erreur, Info (poudré) | Bouton « Fermer × » avec libellé accessible complet | statuts, poudré, radius-carte | Rôle d'alerte **sans voler le focus** ; icône + texte ; lien d'action explicite (« Traiter les incohérences »). |
| **C-13** | **Fenêtre de confirmation** | Confirmer une action irréversible | Confirmation simple ; avec motif obligatoire ; avec commentaire facultatif | Ouverture : **focus sur « Annuler »** ; Échap = Annuler ; fond assombri `rgba(51,38,31,0.4)` | blanc, radius-grande-carte, ombre-flottante | Piège du focus dans la fenêtre ; titre = question (« Rejeter la ligne 102 (1101) ? ») ; **plein écran** sous 1024 px. |
| **C-14** | **Calendrier semaine** (agenda) | Voir les absences et entretiens de la semaine | Semaine (5 jours ouvrés, défaut), Mois ; créneau journée / demi-journée / horaire (« 10 h · Entretien Tom ») | Validée : fond plein ; **En attente : bordure pointillée** ; jour courant : en-tête poudré + « aujourd'hui » | statuts, info/IA **non** (créneaux neutres en `--jules-surface-2` et poudré), radius-champ | Chaque créneau = texte complet ; grille lisible comme un tableau ; navigation clavier « semaine précédente / suivante » ; à 390 px : **liste par jour**. |
| **C-15** | **Sélecteur de dates (mois)** | Choisir début et fin d'une absence | Plage (début → fin), date unique | Début / fin : terracotta + libellé ; intervalle : poudré ; férié : barré + « férié » ; week-end : `--jules-texte-3` + « non compté » ; passé : non sélectionnable avec raison | terracotta, poudré, texte-3 | Modèle de grille de dates accessible (flèches, Entrée, Page suivante) ; légende sous la grille. |
| **C-16** | **Tableau** | Lister des données | Normal (lignes 56 px, en-têtes 12–13 px `--jules-texte-3` sur blanc), cliquable, paginé (25 par page) | Survol : `--jules-surface-2` ; ligne sélectionnée : bordure gauche terracotta + `aria-selected` | blanc, bordure-douce, surface-2 | Vrais en-têtes `<th>` ; tri annoncé ; sous 1024 px : **cartes empilées** avec les mêmes informations (aucune colonne supprimée pour gagner de la place, §1 de `import-csv.md`). |
| **C-17** | **Kanban** | Suivre les candidatures | 6 colonnes fixes (CDC) ; barre des étapes avec compteurs ; vue une colonne (téléphone) | Carte en cours de déplacement : ombre flottante ; zone de dépôt : bordure pointillée terracotta + « Dépose ici » | surface-2 (colonnes), blanc (cartes), radius-carte | Glisser-déposer **et** bouton « Déplacer » sur chaque carte ; annonce du déplacement ; « Refusé » ouvre le motif obligatoire ; carte = nom, prénom, date de candidature, source (CDC §7.2) ; **aucun score** sur la carte ; cartes rangées par **date de candidature** (RJ-04). |
| **C-18** | **Indicateur d'étapes** | Montrer l'avancement d'un parcours | Étapes d'import (Lecture · Contrôle · Enregistrement) ; statuts d'entretien (Brouillon → Signé) | Étape faite : coche + succès ; en cours : brun plein ; à venir : neutre | succès, brun, surface-2 | Liste ordonnée ; étape courante `aria-current="step"` ; texte « Étape 2 sur 4 ». |
| **C-19** | **Zone de dépôt de fichier** | Déposer le CSV | Vide, fichier prêt, fichier refusé | Survol avec un fichier : bordure terracotta pointillée | surface-2, bordure, terracotta | **Vrai bouton** « Choisir un fichier » ; sur écran tactile, la zone **est** le bouton. |
| **C-20** | **Navigation desktop** (barre latérale) | Se déplacer | Barre claire 200–220 px : logo, recherche, liens 15 px, JulesSidebarTip en bas, bloc profil + « Se déconnecter » | Actif : fond poudré + texte terracotta foncé **+ gras** ; compteur « (6) » à côté de « Incohérences à traiter » | papier/blanc, poudré, terracotta-fonce | `<nav>` étiquetée ; `aria-current="page"` ; ordre : liens puis astuce ; **les liens dépendent du rôle** (jamais de rubrique grisée). |
| **C-21** | **Navigation mobile** (barre du bas) | Se déplacer sous 1024 px | **4 entrées, icône + libellé**, selon le rôle (proposition ci-dessous) | Active : icône et libellé terracotta + trait au-dessus ; pastille de compteur avec texte | blanc, terracotta, texte-3 | Cibles ≥ 44 px ; libellés toujours visibles ; pastille annoncée (« Admin, 6 incohérences à traiter »). |
| **C-22** | **En-tête mobile** | Identifier l'écran sous 1024 px | Accueil : JulesAvatar + `jules.` + sous-titre + pastille de rappels ; autres pages : « ‹ Retour » + titre de page | — | blanc, bordure-douce | Titre de page = `<h1>` ; bouton retour avec libellé (« Retour à la liste »). |
| **C-23** | **Bloc proposé par l'IA** (ajouté après D-043) | Afficher un contenu proposé par une IA, à relire | Bloc (compte rendu, résumé de CV, liste de questions) ; marque de champ « Pré-rempli par Jules — à relire » | **Proposé** (fond Info / IA violet `#ECE8F2`, texte `#3D3359`, mention « Proposé par Jules — à relire » **toujours affichée, non désactivable**) → **Accepté** ou **Modifié** (fond normal, mention « Relu par <Prénom NOM> le <date> ») → **Effacé** ; **vide** pendant la refonte : aucun appel à une IA | info/IA, blanc, bordure | Boutons « Garder », « Modifier », « Effacer » ; la mention est du **texte** (pas seulement la couleur violette) ; contenu non enregistré ni soumis tant qu'il n'est pas accepté ou modifié, acceptation tracée (RJ-12) ; **interdit** sur une note, une évaluation globale ou un potentiel (charte §7.3) ; aucune image de Jules à l'intérieur. |

**Barre du bas (C-21)** — **retenue (QJ-04, D-042)**, avec les conditions de RJ-09 : (1) l'entrée **« Agenda »** existe pour tous, mais le service derrière elle applique le **périmètre côté serveur** (COLLABORATEUR : ses absences ; MANAGER : sa ligne hiérarchique, actifs seulement, D-006, D-024, D-032 ; RH_ADMIN : tout) — c'est une **condition**, pas une option ; (2) « Moi › mes entretiens » d'un MANAGER ou d'un RH_ADMIN ne montre **ni son potentiel ni sa case 9-box** (QS-02) ; (3) la pastille « Admin, 6 incohérences » est **calculée et envoyée uniquement** à un RH_ADMIN (INC-01).

| Rôle | Entrée 1 | Entrée 2 | Entrée 3 | Entrée 4 |
|---|---|---|---|---|
| COLLABORATEUR | Accueil | Agenda (ses absences) | **Congés** (poser, mes demandes) — pas d'« Équipe » : il ne voit que sa fiche | Moi (ma fiche, mes entretiens, se déconnecter) |
| MANAGER | Accueil | Agenda | Équipe (membres, demandes, entretiens, offres rattachées) | Moi |
| RH_ADMIN | Accueil | Agenda | Équipe (= tous les collaborateurs) | **Admin** (import, incohérences avec compteur, historiques, recrutement, campagnes, statistiques) ; « Moi » accessible par l'avatar de l'en-tête |

### 3.2 Les 5 composants mascotte (charte §5.2)

Règles communes : images de `public/jules/` **jamais modifiées** (ni recadrage du corps, ni recoloration, ni déformation, ni accessoire) ; affichées par le composant d'image de Next.js avec dimensions fixées (pas de saut de mise en page) ; **`alt` obligatoire** (prop requise, sans valeur par défaut vide) ; fond **toujours clair** (papier, blanc ou poudré) ; **technique du buste** : conteneur `overflow: hidden` en position relative, image en position absolue, hauteur ≈ 2 à 2,5 fois celle du conteneur, centrée horizontalement, **calée en haut**.

| N° | Composant | Props attendues | Pose par défaut | Format | Où |
|---|---|---|---|---|---|
| **M-01** | **JulesAvatar** | `taille` (36 / 48 / 56 / 64), `alt` (défaut proposé : « Jules »), `anneau` (`aucun` / `nouveau` / `vu`), `humeur` (`joie` / `oups`) | `jules-tete-joie.webp` (`oups` → `jules-tete-oups.webp`) | Rond, fond poudré | Bulles, rappels, story Jules, en-tête mobile, toasts |
| **M-02** | **JulesHero** | `surtitre?`, `titre`, `texte`, `actions` (1 principal + 1 secondaire au plus), `pose` (défaut `coucou`), `alt` | `jules-coucou.webp` en buste | Bandeau poudré rayon 28 px, texte à gauche, Jules à droite plus haut que le bandeau, coupé en bas ; à 390 px, Jules réduit (96 px visibles) à droite du titre | Haut de l'accueil (desktop et mobile), haut du fil de rappels (mobile) |
| **M-03** | **JulesSidebarTip** | `titre`, `texte` (1 phrase), `pose` (`officiel` / `ordi` / `presente` / `reflechit`), `alt`, `lien?` | `jules-officiel.webp` en buste | Carte poudré en bas de la barre latérale, texte terracotta foncé (7,5:1), Jules coupé en bas | Toutes les pages desktop **sauf les zones sans Jules** ; contenu adapté à la page (astuce, rappel de règle, nouveauté livrée) ; **masqué** sous 1024 px |
| **M-04** | **JulesTipCard** | `titre`, `texte`, `actions` (1 ou 2), `pose` (`officiel` / `presente`), `alt`, `variante` (`blanc` / `ia`) — si `ia` : style violet **et** mention « Proposé par Jules — à relire » **ajoutée automatiquement** (non désactivable) | `jules-officiel.webp` | Carte blanche (ou violette), Jules en buste dans une arche à gauche | Sous une liste ou un tableau, pour une suggestion **déterministe** validée ; variante `ia` réservée aux fonctions d'IA voulues par D-043, **une fois validées par le circuit** (jamais sur un écran de notation, où C-23 s'utilise sans image) |
| **M-05** | **JulesState** | `etat` (`chargement` / `vide` / `succes` / `nouveaute` / `erreur`), `titre`, `texte`, `action?`, `alt`, `pose?` (sinon déduite de l'état), `pleinePage?` | chargement → `reflechit` ; vide → `ordi` ; succès → `bravo` ; nouveauté → `presente` ; erreur → `tete-oups` (tête seule, sans arche) | Arche poudré pleine hauteur (`border-radius: 999px 999px 24px 24px`), Jules **en pied** calé en bas | États de R-10, accès refusé (R-09), import en cours (E-05) |

**Où Jules n'apparaît jamais** (aucun des 5 composants, pas même la carte de barre latérale) : la **grille 9-box** ; les **salaires** (bloc salaire d'une fiche, détail d'une incohérence) ; les **écrans de notation** (formulaire d'entretien annuel, évaluation, potentiel) ; les **données sensibles** (date de naissance, motif d'absence pour maladie) ; les **PDF officiels** (fiche d'onboarding, entretien signé) (QJ-14, D-042) ; la **saisie du potentiel** et l'**historique des notes** (RJ-05). Sur le **rapport d'import** (E-06), Jules reste dans la carte bilan, loin du tableau des anomalies (RJ-06).

---

## 4. Ordre de réalisation proposé pour le développeur

**Règle d'or pendant la refonte** : on ne touche **ni à la logique métier** (calculs, contrôles, moteur d'import `src/lib/import/`), **ni aux droits** (contrôles serveur, règles RLS), **ni à la base** (tables, colonnes, migrations). Un écran refondu doit produire **exactement** les mêmes données et les mêmes refus qu'avant. Travail sur la branche `claude/refonte-charte-jules`, une PR, un commit d'une version qui marche **avant** chaque étape (§3.4 du CDC). Si la refonte prend du retard, **la fonctionnalité passe avant l'habillage** : l'import et la connexion doivent être en ligne le 15/12, même avec un habillage incomplet.

| Étape | Contenu | Dépend de | Cible |
|---|---|---|---|
| **1. Fichier de thème unique** | Un seul fichier (ex. `src/app/globals.css`, ou un fichier `theme.css` importé une fois) : les **tokens** de la charte §2.5 (couleurs, statuts, rayons, ombres) ; polices **Bricolage Grotesque** (titres, 800) et **Figtree** (texte, 400–700) chargées par `next/font/google` dans `src/app/layout.tsx` (pas de lien externe bloquant), exposées en variables `--jules-font-titre` / `--jules-font-texte` ; styles de base (fond papier, texte brun, focus 2 px terracotta décalé 2 px, `prefers-reduced-motion`) ; pied de page de démo (visible à 390 px, RJ-14) ; titre d'onglet générique « <Type de page> — jules. », jamais un nom (RJ-10). Le projet n'utilise pas Tailwind : rester en CSS. | Plan validé (D-042) | 25–27/11 (S2) |
| **2. Composants communs** | Dans l'ordre d'usage : C-01, C-02, C-05, C-06, C-12, C-13, C-11, C-20, C-21, C-22, M-01 à M-05, C-19, C-18, C-16, C-03, C-04 ; puis, pour les modules : C-09, C-10, C-08, C-14, C-15, C-17. Une page interne de démonstration des composants (réservée au développement, non liée dans le menu) aide testeur-qa. | Étape 1 | 30/11 → 4/12 (S3) |
| **3a. Écrans validés, avant le point de suivi** | **R-01 Connexion**, **R-09 Accès refusé**, **R-10 États**, **R-06 Import** (E-02 à E-13, dans l'ordre du parcours : E-03 → E-04 → E-05 → E-06 → E-11 → E-07 → E-08 → E-09 → E-10 → E-02 → E-13). | Étape 2 ; lot `messages-tutoiement.md` validé (QJ-01) — sinon textes validés de `import-csv.md` en attendant | Avant le **8/12**, pour une recette tranquille avant le **15/12** |
| **3b. Coquilles du socle** | R-07 Collaborateurs (liste + fiche), puis R-02 Accueil (3 variantes), R-08 Poser un congé, R-03 Rappels — **habillage seulement**, branché au fur et à mesure que les spécifications sont validées. | Spécifications GTA validées | S3–S4 |
| **3c. Coquilles des modules** | R-05 Recrutement (Kanban + fiche), onboarding ; R-04 Entretien, 9-box ; emplacements IA vides (C-23). | Spécifications B et C validées | S5–S7 |
| **3d. Fonctions d'IA (D-043)** | Hors refonte : chaque fonction (compte rendu, questions suggérées, champs pré-remplis, résumé des CV) suit son propre circuit, sur sa branche. Elle remplit l'emplacement C-23 prévu. | Spécification validée de chaque fonction ; priorité fixée par l'équipe (GTA > un module complet > le second) | À fixer, avant le gel |
| **4. Recette visuelle finale** | Grille de la section 5 sur l'URL publique, les 3 rôles, ordinateur 13 pouces, tablette, téléphone 390 px. | Tout | S8, **avant le 10/01/2027 à 23 h 59** (gel ensuite) |

---

## 5. Grille de vérification pour testeur-qa

**Critères communs**, à cocher pour **chaque** écran, sur l'URL publique, avec les comptes des rôles concernés :

| Code | Critère | Comment vérifier | Gravité si non respecté |
|---|---|---|---|
| V-01 | **Conforme à la capture** de référence (hiérarchie, couleurs, formes, Jules à la bonne place) **et** au contenu validé (aucun écart X-xx non tranché, aucune nouveauté N-xx codée) | Comparaison côte à côte | Mineure (habillage) / **Majeure** si une nouveauté non validée est codée |
| V-02 | **Contrastes** conformes à la charte §2.4 et au tableau des couples (section 3) ; aucun texte utile en `--jules-texte-deco` ; aucun texte terracotta sur brun | Outil de contraste sur chaque couple texte/fond | Majeure |
| V-03 | **Focus clavier visible** : contour 2 px terracotta décalé 2 px (blanc sur fond brun ou terracotta) ; ordre de tabulation logique ; tout est atteignable et utilisable au clavier (dont Kanban, calendrier, fenêtres) | Parcours complet à la touche Tab, Entrée, Échap, flèches | Majeure |
| V-04 | **390 px sans défilement horizontal** de la page (seules la rangée de stories et, entre 1024 et 1279 px, la zone du Kanban défilent dans leur cadre) ; aucune mention tronquée (« Inactif », « valeur masquée ») | Navigateur à 390 px, puis 360 px et 768 px | Majeure |
| V-05 | **Cibles ≥ 44 × 44 px** (boutons, puces, jours du calendrier, entrées de la barre du bas, « Afficher », « Fermer ×  ») | Inspection des dimensions | Majeure |
| V-06 | **Textes alternatifs** : chaque image de Jules a un `alt` descriptif (charte §5.2) ; un seul grand Jules par écran ; **aucun** Jules dans les zones interdites (9-box, salaires, notation, données sensibles, PDF) | Lecteur d'écran ou inspection | Majeure (zone interdite) / Mineure (`alt` imprécis) |
| V-07 | **Jamais la couleur seule** : chaque statut, niveau, créneau, sélection porte un **mot** ou une **icône** en plus ; vérifier en niveaux de gris | Capture en niveaux de gris | Majeure |
| V-08 | **Mouvement** : animations ≤ 200 ms ; aucune animation avec `prefers-reduced-motion: reduce` | Réglage du système | Mineure |
| V-09 | **Droits inchangés** : mêmes menus par rôle qu'avant la refonte ; aucune rubrique interdite visible, même grisée ; pages réservées → « Accès refusé » identique | 3 rôles + adresses saisies à la main | **Bloquante** |
| V-10 | **Textes** : tutoiement selon le lot validé ; vocabulaire et statuts **exacts** du CDC ; messages d'erreur « ce qui se passe + pourquoi + quoi faire » ; pied de page « données fictives » (aussi à 390 px, sur « Accès refusé » et les PDF) | Lecture | Mineure / Majeure si un statut du CDC est renommé |
| V-11 | **Base inchangée** (D-041, RJ-01) : liste des tables et colonnes identique avant / après la refonte ; aucun état mémorisé par personne | Comparaison du schéma (CT-JUL-13) | **Bloquante** |
| V-12 | **Titres d'onglet et adresses** sans nom, type d'absence, score ni texte de recherche ; noms de fichiers neutres (RJ-10) | Historique du navigateur, onglets (CT-JUL-11) | Mineure |
| V-13 | **Vues partagées** : « Absent(e) » pour tout type ; propre demande du manager absente de « à valider » ; aucun nom de candidat dans une story (RJ-02) | 3 rôles (CT-JUL-04, CT-JUL-05) | Majeure (Bloquante pour la propre demande) |
| V-14 | **Réponses rapides** : aucune ne valide, refuse ni présélectionne ; la base reste inchangée après un clic (RJ-08) | CT-JUL-06 | **Bloquante** |

**Points spécifiques par écran** (en plus de V-01 à V-10) :

| Écran | Points à vérifier en plus |
|---|---|
| R-01 Connexion | Aucun lien « Mot de passe oublié » ; ni mot de passe de démo ni adresse de compte dans l'application (RJ-13) ; messages de connexion au bon endroit, **même message** pour e-mail inconnu et mauvais mot de passe ; Jules sur l'arche poudré (pas sur le terracotta) |
| R-02 Accueil | Bannière « Incohérences » non fermable (RH_ADMIN) ; aucune bannière d'import pour MANAGER/COLLABORATEUR ; blocs CDC §5.4 présents ; stories sans motif d'absence (« Absent(e) ») ni nom de candidat ; « Demandes en attente » avec décompte et solde, sans validation groupée, sans bouton sur la propre demande du manager (RJ-08) |
| R-03 Rappels | Aucune réponse rapide qui valide, refuse ou présélectionne ; « Plus tard » sans effet sur les alertes non fermables et sans écriture en base ; fil lisible au lecteur d'écran |
| R-04 Entretien | 5 sections sur un même parcours ; total des poids annoncé en direct ; statuts du CDC ; aucun Jules ; **aucune note, évaluation globale ni potentiel pré-sélectionné** (CT-JUL-09) ; emplacements IA vides et jamais sur une note ; titre d'onglet générique |
| R-05 Recrutement | 6 colonnes visibles avec compteurs à ≥ 1280 px ; bouton « Déplacer » sur chaque carte ; motif exigé pour « Refusé » ; mention de conservation **avec dates** (CT-JUL-10) ; pas de % sur les cartes ni dans la vue « Liste », pas de tri ni de filtre par score ; cartes par date de candidature (CT-JUL-08) |
| R-06 Import | **Compteurs identiques** au PV de l'import (100 / 98 / 2 / 0 / 61 sur 48 lignes / 226 dates / 22 intitulés) ; 5 cartes de compteurs ; masquages (salaire, date de naissance) inchangés ; aucun Jules sur le détail d'une incohérence ; Jules du rapport dans la carte bilan seulement ; tous les M-IMP / M-INC au bon endroit ; « 0,8% » → incohérence avec le message M-IMP-33b (D-045) |
| R-07 Collaborateurs | Filtre Statut « Actifs » par défaut ; badge « Inactif » en texte ; aucune carte « fins de CDD » ; aucun Jules sur la fiche ; aperçu sans salaire ni date de naissance |
| 9-box et potentiel (module C) | CT-JUL-01 (COLLABORATEUR : « Accès refusé » à la page, au service et en base) ; CT-JUL-02 (ni potentiel ni case 9-box dans le PDF signé, « Moi », recherche, stories, rappels, agenda) ; CT-JUL-03 (un MANAGER évalué ne voit pas sa propre case) ; CT-JUL-12 (aucun Jules) — cas détaillés dans `docs/rgpd/audit-plan-refonte-jules.md` A.4 |
| R-08 Poser un congé | Jour férié marqué **en texte** ; types du CDC (« Absence non rémunérée ») ; seul « Autre » pour freelance/stagiaire ; texte « quand X aura validé » ; commentaire disponible |
| R-09 Accès refusé | Même texte pour toutes les adresses refusées ; ni « 403 » ni « fiche » ; menu de la personne visible |
| R-10 États | Bonne pose pour chaque état ; chargement non affiché avant 400 ms ; erreur qui ne disparaît pas seule |

---

## 6. Proposition séparée : liaison avec Google Agenda

> **Fonctionnalité distincte, après la refonte. Rien n'est codé sans accord de l'équipe** (Q-13). Si elle est retenue, elle suit le circuit complet, sur une branche et une PR à part. Ce qui suit décrit l'expérience et les risques ; les règles de gestion (quels événements exactement) relèvent de rh-metier, les droits et données de rgpd-securite.
>
> **Décision D-044 (18/11/2026)** — contenu transmis : titre **« Absent(e) » pour tous les types d'absence** (jamais le motif), **pas d'agenda d'équipe**, **pas d'invités**, synchronisation **de l'application vers Google seulement**. Le **niveau** (.ics, lien d'abonnement, OAuth) reste **à choisir** après précisions (QJ-17). Le tableau 6.1 ci-dessous est corrigé en conséquence ; en cas de doute, l'avis 6.5 et D-044 priment.

### 6.1 Principes communs aux deux niveaux

- **Sens de synchronisation recommandé : application → Google uniquement.** L'application reste la seule source de vérité. Un sens Google → application permettrait de créer ou modifier une absence **hors du circuit de validation** (CDC §5.3) et des contrôles de droits côté serveur (CDC §5.1) ; il créerait aussi des conflits (qui gagne ?). **Non recommandé.**
- **Ce qui est synchronisé** (contenu tranché par D-044 ; niveau à choisir) :

| Événement | Pour qui | Titre de l'événement dans Google | Jamais |
|---|---|---|---|
| Ses propres absences **validées** | Chaque personne | « Absent(e) — jules. » pour **tous** les types (D-044) | Le type d'absence (Maladie, CP, RTT…) ; le commentaire ; le solde |
| Ses entretiens annuels / de parcours **planifiés** | Évaluateur et évalué | « Entretien annuel — jules. » (sans le nom de l'autre personne) | Notes, évaluation, potentiel, contenu du formulaire |
| Entretiens de recrutement **planifiés** où l'on est interlocuteur | MANAGER, RH_ADMIN, collaborateurs interlocuteurs | « Entretien de recrutement — jules. » | **Aucune** donnée du candidat, pas même ses initiales (avis 6.5) |
| ~~Absences de l'équipe~~ | — | **Non retenu (D-044)** : pas d'agenda d'équipe | — |

  Les demandes **En attente**, **Refusées**, **Annulées** et les **Brouillons** ne sont **jamais** envoyées. Description de chaque événement : uniquement un lien vers l'application (« Voir dans jules. »), sans donnée.
- **Selon le rôle** : chacun ne reçoit que ce qu'il voit déjà dans l'application (mêmes périmètres, P-04) ; un **COLLABORATEUR** ne reçoit que ses propres événements. Le flux est recalculé avec le **rôle et le statut relus en base** (P-02) : une personne devenue inactive ne reçoit plus rien.

### 6.2 Niveau 1 — simple : fichier .ics et/ou lien d'abonnement (sans connexion à Google)

**Ce que voit l'utilisateur** :

| Endroit | Élément | Libellés |
|---|---|---|
| Carte d'une absence validée, d'un entretien planifié | Bouton discret | « Ajouter à mon agenda » → télécharge un fichier `.ics` (s'ouvre dans Google Agenda, Outlook, Agenda Apple). Toast : « C'est téléchargé ! Ouvre le fichier pour l'ajouter à ton agenda. Si l'événement change, pense à le mettre à jour : ce fichier ne se met pas à jour tout seul. » |
| Page « Moi » › « Mon agenda » (ou « Agenda » › réglages) | Carte « Abonne ton agenda » avec JulesTipCard `jules-presente` | « Abonne ton agenda Google à jules. : tes congés validés et tes entretiens s'y afficheront tout seuls. » [Créer mon lien d'abonnement] → affiche le lien + [Copier le lien] + mode d'emploi en 3 étapes (Google Agenda › Autres agendas › « + » › « À partir de l'URL ») + avertissement : « Ce lien est personnel : toute personne qui l'a peut voir ces événements. Ne le partage pas. » + [Désactiver le lien] / [Créer un nouveau lien] (l'ancien cesse aussitôt de marcher). |
| Mise à jour | Texte d'aide | « Google met à jour les agendas abonnés **plusieurs fois par jour**, pas instantanément : un congé annulé peut rester visible quelques heures. » |

**Mise à jour et suppression** : fichier `.ics` téléchargé = **photo figée** : une annulation ne le met pas à jour (on peut proposer un second fichier d'annulation, mais Google le gère mal : à documenter comme limite). Lien d'abonnement : le flux est **recalculé à chaque lecture par Google** ; chaque événement a un identifiant stable ; un congé annulé **disparaît** du flux, et donc de Google au rafraîchissement suivant (délai non maîtrisé par nous, souvent de quelques heures à une journée).

**Déconnexion** : « Désactiver le lien » rend le flux vide immédiatement ; l'utilisateur supprime l'abonnement dans Google lui-même (mode d'emploi fourni).

**Effort** : export `.ics` seul : **faible**, environ 1 jour de travail IA + 0,5 jour de recette. Lien d'abonnement : **moyen-faible**, environ 2 jours + 1 jour de recette (jeton, révocation, contrôles de droits, tests de contournement).

**Risques** :
- Le lien d'abonnement est une **exception à P-01** (toute page exige une personne connectée) : Google ne peut pas se connecter. Le lien doit porter un **jeton secret long et imprévisible** (au moins 128 bits), stocké **haché** en base, **révocable**, jamais écrit dans les journaux (P-10), et donner un flux **minimal**. Exception à faire valider par rgpd-securite.
- Lien partagé ou intercepté → fuite des dates d'absence d'une personne (pas du motif). Limiter la casse : contenu minimal, révocation en un clic, durée de vie à décider.
- Domaine : l'URL publique Vercel (`*.vercel.app`) en HTTPS suffit pour un abonnement ; si le domaine change, les abonnements cassent.
- Comptes de démo **partagés** (README) : quiconque se connecte au compte de démo peut créer un lien. Prévoir de désactiver tous les liens au gel, ou limiter la fonction aux comptes non partagés.

### 6.3 Niveau 2 — complet : connexion au compte Google (OAuth)

**Ce que voit l'utilisateur** : « Moi » › « Mon agenda » › [Connecter mon agenda Google] → écran de consentement de Google (« jules. souhaite créer un agenda et y gérer ses propres événements ») → retour dans l'application : « C'est connecté ! J'ai créé l'agenda « jules. » dans ton Google Agenda. » ; ensuite chaque validation ou annulation est poussée **dans la minute**. Réglages : cases « Mes congés validés », « Mes entretiens » ; [Déconnecter mon compte Google] → « Déconnecté. Veux-tu aussi supprimer l'agenda « jules. » de ton Google Agenda ? [Supprimer l'agenda] [Le garder] ».

**Permissions minimales** : un **agenda secondaire créé par l'application**, avec la permission la plus étroite que Google propose pour ce cas (permission limitée aux agendas créés par l'application, de type `calendar.app.created`, à confirmer au moment du développement) ; **jamais** la lecture de l'agenda personnel de l'utilisateur.

**Mise à jour et suppression** : immédiates (l'application modifie ou supprime l'événement qu'elle a créé, retrouvé par son identifiant). Si l'utilisateur a retiré l'accès côté Google, l'application l'affiche : « Ton agenda Google n'est plus connecté. Reconnecte-le pour continuer la synchronisation. »

**Effort** : **fort**, environ 5 à 7 jours de travail IA + 2 jours de recette, **plus** les délais de Google (non maîtrisés).

**Risques** :
- **Validation de l'application par Google** : les permissions d'agenda sont classées « sensibles ». Sans vérification, Google affiche un écran « application non validée » et limite l'usage à une liste de testeurs ; en mode « test », l'autorisation **expire au bout de 7 jours**. La vérification demande un **domaine dont on est propriétaire** (on ne peut pas faire vérifier `*.vercel.app`), une politique de confidentialité publiée et un délai de quelques jours à quelques semaines. **Incompatible avec le 10/01/2027.**
- **Jetons** : jetons de rafraîchissement à stocker **chiffrés côté serveur**, jamais envoyés au navigateur, jamais dans le dépôt ; révocation à la déconnexion ; secrets OAuth en variables d'environnement (CLAUDE.md §11.6).
- **Quotas** de l'API Google Agenda : largement suffisants pour une centaine de comptes, mais il faut gérer les erreurs et les nouvelles tentatives.
- **Comptes réels** : connecter un vrai compte Google d'un membre de l'équipe à des comptes de démo partagés ; prévoir des comptes Google **de test** dédiés.
- **Données transférées** chez un tiers (Google, hors UE) : base légale, information des personnes, registre — section RGPD de L4.

### 6.4 Recommandation de ux-ui (niveau encore à choisir, D-044)

Compte tenu du calendrier (socle GTA + deux modules, point de suivi le 15/12, gel le 10/01/2027) : **niveau 1, export `.ics` seul**, après la refonte et seulement si le socle et un module complet sont terminés ; **lien d'abonnement** en option en S8 si le temps le permet et si rgpd-securite valide l'exception à P-01 ; **niveau 2 non recommandé avant le gel** (validation Google hors délai), à présenter comme **perspective** dans le rapport final L4.

### 6.5 Avis de rgpd-securite

> **Auteur** : agent rgpd-securite — **18/11/2026** — **Statut : Proposé** (à trancher par l'équipe, Q-13). Détail, cas de test et fiche de registre : `docs/rgpd/audit-plan-refonte-jules.md` (partie B) et `docs/rgpd/registre-traitement-agenda.md`.

**En une phrase** : d'accord avec ux-ui. **Niveau 1, export `.ics` seul**, est acceptable sans réserve majeure ; le **lien d'abonnement** est acceptable **sous conditions** (liste ci-dessous) et suppose une **exception écrite au principe P-01**, à consigner dans `decisions.md` ; le **niveau 2 (OAuth)** n'est **pas recommandé** avant le gel du 10/01/2027 (perspective pour le rapport L4).

**1. Consentement et choix de la personne**

| Point | Avis |
|---|---|
| Activation | **Volontaire (opt-in), désactivée par défaut, personne par personne.** Seule la personne connectée peut l'activer **pour elle-même** (identité tirée de la session, P-03) : ni un MANAGER ni un RH_ADMIN ne peut l'activer pour quelqu'un d'autre. |
| Liberté du choix | Refuser ou désactiver n'a **aucune conséquence** : l'application reste la référence, aucun rappel ni aucune obligation ne passe par l'agenda Google. C'est cette absence de conséquence qui rend le choix réellement libre dans une relation de travail. |
| Base légale | Pour un usage de confort, purement personnel et facultatif : le **choix de la personne** (consentement, art. 6.1.a), qu'elle peut **retirer à tout moment** aussi simplement qu'elle l'a donné. À indiquer dans la fiche de registre. |
| Information | Avant d'activer : un encart court dit **ce qui part** chez Google (dates et titres neutres), **ce qui ne part jamais** (motif, solde, notes, identité des candidats), **qui le voit** (toute personne qui a le lien, ou Google), **comment arrêter**. Lien vers la mention d'information complète. |

**2. Données transmises (minimisation)**

| Événement | Titre envoyé (recommandé) | Jamais envoyé |
|---|---|---|
| Ses propres absences **validées** | **« Absent(e) »** pour **tous** les types, sans exception (plus simple, et aucune déduction possible : un « Absent(e) » isolé au milieu de « Congés payés » finirait par signifier « Maladie »). Journée entière ou demi-journée. | Le type (Maladie, Absence non rémunérée, CP, RTT, Autre), le commentaire, le solde, le valideur, le motif de refus. |
| Ses entretiens annuels **planifiés** (évalué et évaluateur) | **« Entretien annuel — jules. »** ; date et heure. Pour l'évaluateur, **pas le nom** de la personne évaluée (au plus ses initiales, si l'équipe le décide). | Notes, évaluation globale, potentiel, objectifs, statut du formulaire, contenu. |
| Entretiens de recrutement **planifiés** (interlocuteurs) | **« Entretien de recrutement — jules. »** (l'intitulé du poste est facultatif). **Aucune** donnée du candidat, pas même ses initiales : c'est une personne extérieure qui n'a pas choisi d'aller chez Google. | Nom, initiales, e-mail, téléphone, CV, source, % ou comparatif, notes d'entretien. |
| Absences de **l'équipe** (option MANAGER) | **Non recommandé.** Ce serait envoyer chez Google les données d'autres personnes qui, elles, n'ont rien choisi. Le manager consulte l'agenda d'équipe **dans l'application**. | — |

Pour tous les événements : **pas de lieu**, **pas d'invités** (ajouter des invités ferait envoyer des e-mails par Google à d'autres personnes), description limitée à « Voir dans jules. » avec un lien vers **l'accueil** de l'application (pas vers l'adresse d'une demande précise). Seuls les statuts **Validée** (absences) et **planifié** (entretiens) sont envoyés. Horizon limité (par exemple de J−30 à J+365). Chacun ne reçoit **que ses propres** événements, recalculés avec le rôle et le statut **relus en base** (P-02, P-04) : une personne devenue inactive reçoit un flux **vide**.

**3. Sens de la synchronisation** : **application → Google uniquement**, comme ux-ui. Lire l'agenda Google de la personne ferait entrer dans l'application des données de sa vie privée (rendez-vous personnels) sans utilité, et créer une absence depuis Google contournerait le circuit de validation et les contrôles serveur.

**4. Arrêter et effacer**

| Niveau | Ce que l'application doit faire |
|---|---|
| `.ics` téléchargé | Le fichier appartient ensuite à la personne : l'application **ne peut pas** l'effacer. Le dire dans le toast et dans la mention d'information. Fichier généré par le serveur avec les mêmes contrôles de droits, **nom neutre** (`jules-absence-2026-12-22.ics`, jamais le nom de la personne ni le type), non gardé en mémoire par le navigateur. |
| Lien d'abonnement | « Désactiver le lien » : le lien **cesse de renvoyer des données** aussitôt (flux vide), puis il est **supprimé** en base ; « Créer un nouveau lien » invalide l'ancien. Un lien désactivé, inconnu ou expiré reçoit **la même réponse neutre** (P-07). Mode d'emploi pour retirer l'abonnement dans Google (l'application ne peut pas le faire à la place de la personne). |
| OAuth (niveau 2) | « Déconnecter » : **révocation de l'autorisation auprès de Google**, **suppression** du jeton en base, proposition de supprimer l'agenda « jules. » créé. Même chose automatiquement si la personne devient inactive. |

**5. Sécurité du lien d'abonnement (niveau 1, option)**

- **Jeton secret** tiré au hasard par un générateur sûr, **au moins 128 bits** (256 recommandés), **aucune donnée personnelle dans l'adresse** (ni identifiant collaborateur, ni e-mail, ni nom) ; affiché **une seule fois** ; stocké **haché** en base ; table protégée par les règles d'accès en base (P-05), jamais lisible depuis le navigateur.
- **Révocable** en un clic ; **durée de vie limitée** (recommandation : 90 jours renouvelables, et **expiration automatique de tous les liens au gel**, puisque les comptes de démo sont partagés via le README) ; révocation automatique si la personne devient inactive.
- HTTPS seulement ; réponse « ne pas indexer » ; limitation du nombre d'appels ; aucune mise en cache partagée.
- **Journaux** : le jeton fait partie de l'adresse, il apparaît donc dans les journaux de requêtes de Vercel ; on ne peut pas l'empêcher : le dire, garder les journaux courts, et ne **jamais** l'écrire dans nos propres traces (P-10). Création et désactivation d'un lien sont **tracées** (qui, quand), sans le jeton.
- Textes du flux **échappés** (un nom contenant un retour à la ligne ne doit pas pouvoir ajouter un champ à l'événement : prolongement de P-09).
- **Exception à P-01** (« toute page exige une personne connectée ») : **acceptable** si elle est limitée à **cette seule adresse**, en lecture seule, avec un flux minimal et toutes les conditions ci-dessus. Elle doit être **décidée par l'équipe** et consignée dans `decisions.md` avant tout code.

**6. Niveau 2 (OAuth)** : si l'équipe le retient malgré tout (après le rendu, ou en perspective) :
- **Permission la plus étroite** : uniquement les agendas créés par l'application (`calendar.app.created`, à confirmer) ; **jamais** la lecture de l'agenda personnel ; pas de demande d'accès au profil ni à l'e-mail Google si ce n'est pas nécessaire.
- **Jetons** chiffrés côté serveur avec une clé gardée dans les variables d'environnement (pas dans la base, pas dans le dépôt), jamais envoyés au navigateur, jamais écrits dans les journaux ; protection de l'aller-retour vers Google contre la falsification (paramètre `state` et PKCE) ; adresses de retour strictement déclarées.
- **Google** devient **destinataire** des données. Avec un compte Google **personnel**, Google est un **responsable de traitement distinct** (ses propres conditions, sur lesquelles l'employeur n'a aucune prise) ; avec un compte d'entreprise (Google Workspace) sous contrat, Google est **sous-traitant** (contrat art. 28). Dans les deux cas, **transfert possible hors de l'Union européenne** (États-Unis) : à mentionner dans le registre et l'information des personnes ; s'appuyer sur la certification de Google au cadre UE–États-Unis (« Data Privacy Framework »), à vérifier au moment de la mise en production.
- **Validation de l'application par Google** : sans elle, écran « application non validée », 100 testeurs au plus, autorisations qui expirent au bout de 7 jours ; la validation exige un domaine à nous et une politique de confidentialité publiée. **Hors délai pour le 10/01/2027.**
- Pendant le projet : uniquement des **comptes Google de test**, jamais le compte personnel d'un membre de l'équipe relié à un compte de démo partagé.

**7. Registre et information** : une fiche de registre est proposée dans `docs/rgpd/registre-traitement-agenda.md` (finalité, base légale, données, destinataires, transfert, durées, sécurité). Une **mention d'information** courte s'affiche avant l'activation, et la section RGPD du rapport final (L4) cite ce traitement.

**8. Recommandation de niveau** : **niveau 1 `.ics`** si le socle et un module complet sont terminés ; **lien d'abonnement** seulement si l'équipe valide l'exception à P-01 et si testeur-qa a joué les cas CT-AGD ; **niveau 2** en perspective du rapport L4. Dans tous les cas : titres neutres, pas de flux d'équipe, aucune donnée de candidat.

---

## 7. Questions pour l'équipe — **toutes tranchées**

### 7.1 Questions d'ux-ui (QJ)

| N° | Question | Recommandation ux-ui | Réponse retenue | Décision |
|---|---|---|---|---|
| **QJ-01** | Les messages **validés** de l'import et de la connexion (au vouvoiement) passent-ils au **tutoiement** de la charte ? | **Oui**, en un seul lot réécrit par ux-ui (même fond, mêmes codes), relu et validé par l'équipe ; messages de sécurité gardés neutres. | ✅ **Tranchée — Oui.** Lot produit : `docs/maquettes/messages-tutoiement.md` (statut **Proposé**, validation du lot à consigner). | D-042 |
| **QJ-02** | Page « Accès refusé » : garder « cette **fiche** » et « **Erreur 403** » de la capture ? | **Non** : « Oups, cette page n'est pas pour toi. » et mention « Accès refusé ». | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-03** | Écran de connexion : lien « Mot de passe oublié ? » de la capture ? | **Non** : texte sans lien (D-026, D-027). | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-04** | **Barre du bas à 4 entrées** adaptée au rôle (tableau C-21) ? | **Oui** : Congés (COLLABORATEUR), Équipe (MANAGER), **Admin** avec compteur (RH_ADMIN) ; « Se déconnecter » dans « Moi ». | ✅ **Tranchée — recommandation retenue**, avec les conditions RJ-09. | D-042 |
| **QJ-05** | **Jules sur le formulaire d'entretien** (capture 04) ? | **Aucun Jules** sur cet écran. | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-06** | Badge « **Inactif** » neutre de la charte ? | **Oui** (même mot, même icône ○). | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-07** | Statuts d'entretien : capture ou **CDC** ? | **CDC** (Brouillon / En cours / Soumis / Signé). | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-08** | « Sans solde » ou « **Absence non rémunérée** » ? | **CDC.** | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-09** | **Stories** (N-01) comme simple raccourci vers les alertes déjà spécifiées ? | **Oui**, libellés neutres. | ✅ **Tranchée — Oui**, sans état mémorisé (QS-01) et « Absent(e) » pour tout type (QS-03). | D-042 |
| **QJ-10** | Réponse rapide « **Plus tard** » (N-02) ? | Report jusqu'à la prochaine connexion, compteur maintenu, impossible sur une alerte non fermable. | ✅ **Tranchée — recommandation retenue** ; pendant la refonte, report **dans la page seulement**, rien en base (RJ-01). | D-042 |
| **QJ-11** | Fonctions **IA** des captures (N-09 à N-13) ? | Ne pas les retenir pour le 10/01 ; « Notes suggérées » à supprimer. | ⚠️ **Tranchée — recommandation écartée.** L'équipe **veut** avant le 10/01 : compte rendu d'entretien, questions suggérées, champs pré-remplis à relire, résumé des CV, **chacun par le circuit complet**. « Notes suggérées » **exclues**. La refonte prévoit seulement les **emplacements** et le style Info/IA « Proposé par Jules — à relire » (C-23, section 0.1). Priorité à fixer. | D-043 |
| **QJ-12** | **% de correspondance** (N-08) ? | Comparatif de compétences du CDC dans la fiche, sans score sur les cartes ni dans le fil. | ✅ **Tranchée — recommandation retenue** (+ RJ-04). | D-042 |
| **QJ-13** | Carte « **fins de CDD** » et filtre date de fin (N-17) ? | **Retirer** (hors périmètre). | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-14** | Fiche candidat en panneau superposé ; **PDF officiels sans Jules** ? | **Oui** aux deux. | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-15** | **Seuil ordinateur / téléphone** ? | **1024 px**, barre latérale réduite entre 1024 et 1279 px. | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-16** | **Recherche « / »** et **Favoris** ? | Recherche limitée aux collaborateurs ; pas de favoris. | ✅ **Tranchée — recommandation retenue.** | D-042 |
| **QJ-17** | **Google Agenda** : quel niveau ? | Niveau 1 (.ics) ; abonnement en option S8 ; niveau 2 en perspective L4. | ✅ **Contenu tranché** (D-044 : « Absent(e) » pour tous, pas d'agenda d'équipe, pas d'invités, sens application → Google). ⏳ **Niveau encore à choisir** après précisions (Q-13). | D-044 |
| **QJ-18** | **Personnalisation de Jules** (N-06) ? | Hors MVP. | ✅ **Tranchée — recommandation retenue.** | D-042 |

### 7.2 Questions de rgpd-securite (QS) qui touchent ce plan

| N° | Réponse retenue | Décision | Où dans le plan |
|---|---|---|---|
| QS-01 | Aucun état mémorisé par personne pendant la refonte | D-042 | Règle transversale n° 7 |
| QS-02 | Une personne évaluée ne voit pas sa propre case 9-box ni son potentiel | D-042 | Règle n° 9 ; §2.11 ; C-21 |
| QS-03 | « Absent(e) » pour tout type dans les vues partagées | D-042 | Règle n° 8 ; PX-01 ; PX-06 |
| QS-04 | Aucune purge des données candidats pendant le projet ; mention de conservation affichée | D-042 | R-05 |
| QS-05, QS-06 | Niveau Google Agenda et exception à P-01 : **à choisir** | — (Q-13) | Section 6 |
| QS-07, QS-08 | « Absent(e) » pour tous les types ; pas de flux d'équipe | D-044 | Section 6 |

---

## 8. Points d'attention pour le développeur

1. **Aucune modification** de `src/lib/import/`, des services serveur, des règles RLS ni du schéma de base pendant la refonte : un écran refondu doit renvoyer exactement les mêmes données et refus.
2. **Les menus et la barre du bas dépendent du rôle relu côté serveur** ; masquer une entrée ne protège rien (P-02, CDC §5.1). Aucune rubrique grisée.
3. **Un seul fichier de thème** ; aucune couleur en dur ; polices par `next/font/google` dans `layout.tsx`.
4. **Images de Jules** : jamais modifiées ; dimensions fixées ; `alt` obligatoire (prop requise) ; jamais sur fond foncé ; jamais dans les zones interdites.
5. **Données d'exemple** dans les coquilles (b) : marquées « exemple » et issues du CSV fictif, jamais branchées sur des tables non spécifiées.
6. **Aucune nouveauté N-xx** codée sans ligne D-xxx dans `decisions.md`.
7. Les anciennes maquettes visuelles `docs/maquettes/visuel-import/*.dc.html` ne sont plus la référence de **style** (D-041) ; leur **contenu** reste celui de `import-csv.md`.
8. **Aucun état par personne** (story vue, rappel traité, « Plus tard », nouveauté vue) écrit en base pendant la refonte (RJ-01) ; « Plus tard » vit dans la page.
9. **Fonctions d'IA (D-043)** : ne rien brancher pendant la refonte. Le composant C-23 existe, vide ; aucune clé d'API, aucun appel à un fournisseur avant la validation de la spécification de chaque fonction.
10. **Adresses et titres** : aucun nom, type d'absence, score ni texte de recherche dans l'adresse ou le titre de l'onglet (RJ-10) ; réponses rapides sans jeton, page d'arrivée qui refait tous les contrôles (RJ-08).
11. **Textes** : tant que le lot `messages-tutoiement.md` n'est pas validé, garder les textes validés de `import-csv.md`. La lecture de « 0,8% » en pourcentage (D-045) est une correction du moteur d'import (hors refonte), avec son test.

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création : principes, 10 fiches d'écran (27 vues), registres des nouveautés (N-01 à N-17) et des écarts (X-01 à X-16), 27 composants, ordre de réalisation, grille de vérification, proposition Google Agenda, 18 questions. Statut « Proposé ». | agent ux-ui |
| 18/11/2026 | Avis de rgpd-securite sur Google Agenda ajouté en §6.5. | agent rgpd-securite |
| 18/11/2026 | **Statut « Validé (D-042) »**. Section 0.1 (décisions D-042 à D-045, tableau d'intégration RJ-01 à RJ-14) ; 14 corrections RJ intégrées dans les règles transversales (n° 3, 4, 7 à 11), PX-01, PX-02, PX-06, R-01 à R-10, §2.11, C-01, C-07, C-08, C-10, C-17, C-21, M-04, §3.2, §4, grille §5 (V-11 à V-14, 9-box) et §8 ; QJ-11 → D-043 : emplacements IA et nouveau composant C-23 « Bloc proposé par l'IA » ; registre N-01 à N-17 complété des décisions ; §6 aligné sur D-044 ; section 7 : questions marquées tranchées (QJ et QS) ; lot de tutoiement déplacé dans `messages-tutoiement.md` (Proposé). | agent ux-ui |
