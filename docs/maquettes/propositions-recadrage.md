# Propositions UX/UI — recadrage du 19/11/2026 (points 3, 4, 5, 7, 8, 9)

> **Auteur** : agent ux-ui — **Création** : 19/11/2026
> **Statut** : **Proposé, à arbitrer par l'équipe.** Aucun code, aucune maquette finale, aucune règle métier créée. Rien ici n'est validé tant que l'équipe n'a pas répondu (arbitrages en section 13) et que l'orchestrateur ne l'a pas consigné dans `docs/decisions.md`.
> **Sources lues** : `docs/product-owner/demandes-recadrage-2026-11-19.md` (points 1 à 10), `docs/charte-graphique.md`, `docs/maquettes/plan-refonte-jules.md` (début : principes PX-01 à 06, règles transversales, R-01 à R-04), `docs/maquettes/absences.md` (début), les captures `docs/maquettes/charte-jules/`, `docs/decisions.md` (D-041, D-042, D-048, D-052 à D-078 : lues par extraits, certaines lignes très longues n'ont pu être relues en entier), et le code réel : `src/components/coquille/navigation.ts`, `Coquille.tsx`, `SelecteurVue.tsx`, `src/app/(app)/**/page.tsx`, `src/lib/libelles.ts`, `src/lib/absences/ecrans.ts` et `messages.ts`, `FormulairePose.tsx`.
> **Limites de ma lecture** (à lire avant de s'appuyer sur un chiffre) : je n'ai pas ouvert l'application en ligne ; je n'ai pas relu `import-csv.md`, `corrections-vues-export.md`, `recherche-collaborateurs.md`, `tableau-de-bord-manager.md` ni `accueil-collaborateur.md` en entier ; je n'ai pas ouvert `TableauInteractif.tsx`, `HistoriqueRejetsClient.tsx` ni `TableauDeBordManager.tsx`. Les mentions « à vérifier » le signalent. Les nombres de clics sont **estimés d'après le code**, pas mesurés.
> **Vocabulaire** : tutoiement dans l'interface (charte §6) ; « collaborateur », « demande d'absence », « RH_ADMIN » (rôle) et « Vue RH / Vue manager / Vue collaborateur » (D-053 b) comme dans l'application.

---

## 0. En bref

| | |
|---|---|
| **Constat** | Une partie des demandes est **déjà faite** : entrée « Moi » retirée du menu (D-052), historiques réunis en onglets (page « Suivi des imports »), tableaux interactifs (colonnes, largeur, filtres) et export Excel, recherche depuis l'accueil, slogan sur la connexion. Il reste surtout : texte de la vue, barre latérale réglable, Jules hors de la barre, widget Agenda, regroupement du menu, tiroirs à la place de pages, points Absences. |
| **Idée directrice** | Trois gestes « d'applis du quotidien » : (1) un bouton **« + Nouveau »** en haut de la barre (comme « Écrire » dans Gmail) pour les 2 actions de création (poser un congé, importer un fichier) ; (2) des **tiroirs latéraux** (comme Notion, Slack) pour tout ce qui est un « détail » ou une « décision » : demande d'absence, incohérence, rapport d'import, jour de l'agenda ; (3) un **menu court de 3 à 4 entrées** par rôle, un **menu de profil** unique sous l'avatar. |
| **Effet attendu** | Pages distinctes : **de ≈ 18 à ≈ 9** (section 12). Entrées de menu du RH_ADMIN : **de 6 ou 7 à 4**. Importer un fichier : **1 clic d'accès depuis n'importe quel écran** (au lieu de 1 depuis le menu). Traiter une incohérence : **de 4–5 clics et 2 changements de page à 3 clics et 0 changement de page**. |
| **Contraintes qui restent non négociables** | Droits relus côté serveur (un tiroir n'est pas une autorisation) ; 9-box jamais visible d'un COLLABORATEUR ; « Absent(e) » pour tout type d'absence dans les vues partagées ; aucune donnée sensible dans l'adresse ; aucune zone Jules sur les données sensibles (incohérences, Maladie, salaire) ; aucun état mémorisé **en base** par personne (RJ-01) ; accessibilité (clavier, libellés, jamais la couleur seule). |
| **Calendrier** | Application en ligne attendue le **15/12/2026** (socle GTA) ; gel le **10/01/2027 à 23 h 59**. Un recadrage large de la navigation touche **tous** les écrans : voir la proposition d'ordre en section 13 (arbitrage A-01). |

### 0.1 Tableau de synthèse : « déjà corrigé ? », effort, recommandation

Légende effort UX : **S** = quelques heures de maquette/libellés ; **M** = une journée d'écrans à rediscuter ; **L** = plusieurs écrans à redessiner et à re-valider.

| Point de la demande | Déjà corrigé ? (preuve) | Effort UX | Recommandation |
|---|---|---|---|
| 4 — Supprimer le texte « Une vue ne te donne jamais plus de droits… » | **Non.** Présent dans `libelles.ts` (`VUE.aide`) et affiché par `SelecteurVue.tsx` (dernier élément du menu de changement de vue). | S | Supprimer, sans remplacement (section 9). |
| 4 — Barre latérale réductible / agrandissable / repliable | **Non.** Largeur fixe (200 px de 1024 à 1279 px). | M | 3 états + poignée, mémorisation locale (section 4). |
| 4 — Regrouper Collaborateurs / Import / Suivi | **Partiellement.** « Suivi des imports » réunit déjà 3 écrans en onglets ; mais le menu RH garde 3 entrées séparées (Collaborateurs, Import, Suivi) + Délégation. | M | Proposition B + bouton « + Nouveau » (section 3). |
| 4 — Aucun « Agenda » dans le menu | **Non.** Entrée « Agenda » dans le menu latéral **et** dans la barre du bas ; page `/agenda`. | M | Widget d'accueil + tiroir « semaine » (section 5). |
| 4/8 — « Moi » fusionné avec le profil | **Oui pour l'entrée de menu** (D-052 : plus d'entrée « Moi », le bloc nom + rôle mène à `/moi`). **Reste** : la page `/moi` (identité + déconnexion, très mince) et le sélecteur de vue sont deux accès séparés. | S | Un seul menu de profil sous l'avatar (section 3.5). |
| 5 — Jules hors de la barre latérale | **Non.** `JulesSidebarTip` + `astucePour()` dans `Coquille.tsx`. | M | Déplacer vers cartes, écrans vides, accueil, confirmations (section 6). |
| 5 — « Poser une question à Jules » (futur) | **Rien à faire** (note de roadmap, aucun développement). | S | Garder une place réservée dans le menu de profil / l'accueil, sans bouton actif. Voir section 6.4. |
| 6 — Commentaire facultatif qui ne se referme pas | **Non.** `FormulairePose.tsx` : `setCommentaireOuvert(true)` seulement ; aucun bouton pour refermer. | S | Bascule ouvrir/fermer (section 10.1). |
| 6 — Reformuler « La RH risque de refuser » | **Non.** Message actuel (`messages.ts`) : « …Elle risque d'être refusée. » (le libellé exact « La RH risque de refuser » n'apparaît pas tel quel dans le code, mais le même problème de ton existe). | S | 4 formulations neutres (section 10.2). |
| 6 — Valideur « Prénom Nom + rôle » ; « envoyé à Marie Dupont (RH référente) » | **Non.** `envoyerA` n'affiche que le prénom, ou « Envoyer au service RH ». | M | Voir section 10.3 (**conflit possible avec QM-02/D-051 pour la Maladie**). |
| 6 — Délégations dans « Gestion des absences » | **Non.** Entrée « Délégation (absences) » dans le groupe « Administration » du menu RH. | M | Section 10.4. |
| 6 — RH qui pose son congé depuis la Vue collaborateur | **À vérifier.** Le menu de la Vue RH contient « Absences et congés » ; je n'ai pas vérifié si « Poser un congé » est accessible depuis la Vue RH. | M | Section 10.5 (règle à faire confirmer côté serveur par rh-metier et rgpd-securite). |
| 7 — Recherche partielle (identifiant, nom, prénom, poste, e-mail ; plus de numéro de ligne) | **Oui en grande partie** (D-055, D-056, D-060 ; libellés `RECHERCHE` : nom, prénom, poste, identifiant, e-mail pour le RH). | — | Hors liste demandée ; pas de proposition. |
| 7 — Avertissements corrigeables par le RH | **Oui** (D-053 a, D-062, D-063 ; page `rapports/[id]/corriger/[anomalieId]`). | — | Intégrer au tiroir de la section 7. |
| 7 — Supprimer le bloc « dernier rapport » | **Non retrouvé sous ce nom** dans le code. Candidats : bannière d'accueil « Dernier import avec rejets » (`BanniereRejets`), ou bloc en tête de l'écran d'import (maquettes `visuel-import/`). **Question A-09.** | S | Section 7.4. |
| 7 — Aide au format en tableau | **Partiellement.** Question repliable « Tu te demandes comment avoir des données fiables ? » et tableau déjà en place (4 colonnes : Colonne / Obligatoire ? / Format / Exemple). La demande est un tableau **à 3 colonnes** | S | Tableau complet fourni en section 7.5. |
| 7 — Fusion Historique des imports / rejets / incohérences | **Partiellement.** Déjà une seule page à 3 onglets (`/administration/suivi-imports`). Reste 3 pages de détail à part. | M–L | Section 7.1 à 7.3. |
| 8 — Recherche globale depuis l'accueil | **Oui** (`BarreRecherche` sur l'accueil RH et manager, D-056/D-057/D-060). | — | Garder ; elle devient un champ « Chercher » toujours présent dans l'en-tête (section 3.6). |
| 8 — Tableaux personnalisables | **Largement oui** (`TABLEAU` : colonnes, filtres, redimensionnement, rétablir ; D-052 point 8). **À vérifier** : mémorisation, tablette, quels tableaux. | M | Section 8. |
| 8 — Export Excel et CSV des grands tableaux | **Partiellement** (`BoutonExport`, export Excel de la liste, D-053 d). **À vérifier** : CSV, et les tableaux d'import. | S–M | Section 8.3. |
| 8 — Typographie « Valeur en cause » | **Non vérifié visuellement.** La colonne existe (`libelles.ts`, `export-import.ts`). | S | Règle de style en section 8.4. |
| 9 — Nouveau slogan | **Oui sur la connexion et la charte** (D-052). **Non sur l'accueil.** | S | 5 intégrations proposées (section 11). |

---

## 1. (a) Inventaire de la navigation et des écrans actuels

### 1.1 Menu actuel par rôle et par vue

Source : `src/components/coquille/navigation.ts`. Le menu suit la **vue active** (`roleNav`) : un RH_ADMIN en Vue manager voit le menu manager ; en Vue collaborateur, le menu collaborateur. Le sélecteur de vue n'apparaît que si la personne a au moins 2 vues.

**Barre latérale (≥ 1024 px)** — chaque ligne ci-dessous est une entrée ; la carte de conseil de Jules, le bloc profil et « Se déconnecter » s'ajoutent en bas.

| Vue / rôle | Entrées | Nombre |
|---|---|---|
| **COLLABORATEUR** (ou Vue collaborateur) | Accueil · Absences et congés · Agenda | **3** |
| **MANAGER** (ou Vue manager) | Accueil · Absences et congés (pastille « à valider ») · Agenda · Équipe | **4** |
| **RH_ADMIN, Vue RH** | Accueil · Absences et congés (pastille) · Agenda · Collaborateurs · *groupe « Administration » :* Import des collaborateurs · Suivi des imports (pastille incohérences) · Délégation (absences) *(seulement si RH_ADMIN désigné)* | **6** (7 si désigné) |
| + sur toutes les vues | Sélecteur de vue (si ≥ 2 vues) · bloc nom + rôle (mène à `/moi`) · Se déconnecter · carte de conseil de Jules | — |

**Barre du bas (< 1024 px, téléphone et tablette verticale)** : Accueil · Agenda · Congés · Équipe/Collaborateurs · **Admin** (RH_ADMIN) → **3, 4 ou 5 entrées** ; « Admin » ouvre une page-menu `/administration` (Import · Suivi des imports · Délégation) : **un clic de plus** sur téléphone pour atteindre l'import. La charte prévoyait 4 entrées (Accueil, Agenda, Équipe, Moi) : l'application en compte 5 pour le RH_ADMIN.

### 1.2 Écrans (pages distinctes) actuels

Source : fichiers `src/app/(app)/**/page.tsx`. (« redirection ? » = fichier non ouvert, probablement une simple redirection vers le suivi.)

| # | Page | Qui | Rôle de la page |
|---|---|---|---|
| 1 | Accueil `/` | Tous (3 variantes : RH, manager = tableau de bord, collaborateur) | Hero, bannières, recherche, rappels |
| 2 | Absences et congés `/absences` (« Mes absences ») | Tous | Soldes, demandes, brouillons, historique |
| 3 | Poser un congé `/absences/nouvelle` | Tous | Formulaire |
| 4 | Détail d'une demande `/absences/demande/[id]` | Tous | Statut, annulation |
| 5 | Demandes à valider `/absences/a-valider` | Manager, RH | Valider / Refuser |
| 6 | Mes décisions `/absences/mes-decisions` | Manager, RH | Relecture |
| 7 | Agenda `/agenda` | Tous | Semaine |
| 8 | Collaborateurs / Équipe `/collaborateurs` | RH, manager | Liste + recherche |
| 9 | Fiche collaborateur `/collaborateurs/[id]` | RH, manager (ligne), soi | Profil |
| 10 | Moi `/moi` | Tous | Identité + déconnexion |
| 11 | Administration `/administration` | RH | Page-menu (surtout utile sur téléphone) |
| 12 | Import des collaborateurs `/administration/import` | RH | Dépôt, confirmation, en cours (3 états dans 1 page) |
| 13 | Suivi des imports `/administration/suivi-imports` | RH | 3 onglets : Incohérences · Historique des imports · Historique des rejets |
| 14 | Rapport d'import `/administration/import/rapports/[id]` | RH | Synthèse + anomalies |
| 15 | Correction d'un avertissement `/…/rapports/[id]/corriger/[anomalieId]` | RH | Formulaire de correction |
| 16 | Détail d'une incohérence `/administration/incoherences/[id]` | RH | Décision (valider / rejeter) |
| 17 | Délégation `/administration/delegation` | RH désigné | Créer, voir, révoquer |
| 18–20 | `/administration/incoherences` (liste), `/administration/incoherences/historique`, `/administration/import/historique` | RH | **redirection ? (à vérifier)** vers les onglets du suivi |
| — | Connexion, Accès refusé, 404, erreur, chargement | Tous | Pages techniques, hors décompte |

**Total : 17 pages utiles distinctes (+ 3 adresses probablement redirigées).** Pour un RH_ADMIN, **15** d'entre elles lui sont accessibles.

### 1.3 Clics des 5 tâches principales (aujourd'hui, estimés d'après le code)

On compte chaque clic ou toucher jusqu'à l'action finale, saisie de texte exclue. « Pages » = nombre de changements de page.

| Tâche | Parcours actuel | Clics | Pages |
|---|---|---|---|
| **Poser un congé** (collaborateur) | Accueil → « Poser un congé » (bouton du Hero) → type (déjà pré-choisi si CP) → 1er jour → dernier jour → « Envoyer à Adrien » | **4 à 5** | 1 |
| **Poser un congé** (RH_ADMIN) | Idem, **mais** depuis la Vue RH la demande part du menu RH : à clarifier (point 6 de la demande) | 4 à 5 (+ 2 si bascule de vue, + rechargement complet de la page) | 1 (+1 rechargement) |
| **Valider une demande** (manager) | Accueil → bannière « Voir les demandes (n) » → page « À valider » → « Valider » (→ confirmation éventuelle) | **2 à 3** | 1 (2 si on compte l'accueil) |
| **Importer un fichier** (RH) | Menu « Import des collaborateurs » → « Choisir un fichier » → « Lancer l'import » → « Confirmer » | **4** (5 sur téléphone : « Admin » d'abord) | 1 |
| **Trouver un collaborateur** (RH, manager) | Accueil : taper dans « Chercher un collaborateur » → clic sur le résultat (**1 clic**, hors saisie). Depuis un autre écran : retour accueil (1) + 1 = **2** ; par la liste : menu « Collaborateurs » → filtre → ligne = **3** | **1 à 3** | 1 |
| **Traiter une incohérence** (RH) | Bannière « Traiter les incohérences » → onglet liste → clic sur la ligne → **page de détail** → décision (Valider/Rejeter) → fenêtre de confirmation | **4 à 5** | **2** (suivi, puis détail) |

**Points de friction à retenir** : (1) l'import et le suivi demandent d'aller dans un groupe « Administration » (caché derrière « Admin » sur téléphone) ; (2) traiter une incohérence oblige à quitter la liste ; (3) le RH qui pose son congé doit connaître le jeu des vues ; (4) l'Agenda est une destination alors qu'il est consulté « en passant » ; (5) Jules occupe de la place dans la barre sans servir la tâche en cours.

---

## 2. Principes appliqués aux propositions (inspirations)

| Inspiration | Ce qu'on en reprend | Où |
|---|---|---|
| **Gmail** | Bouton « + Nouveau » en haut de la barre ; liste + volet de lecture ; compteur sur l'entrée | Section 3 (« + Nouveau »), 7 |
| **Slack** | Barre réductible en rail d'icônes ; menu de profil sous l'avatar avec le « statut » (ici : la vue) | Sections 3.5, 4 |
| **Notion** | Tiroir « ouvrir en panneau latéral » ; tableaux avec colonnes réglables | Sections 7, 8 |
| **Google Agenda** | Bande semaine, clic sur un jour = volet de détail | Section 5 |
| **Instagram / LinkedIn** | Pastilles et avatars ronds, cartes interactives (déjà : stories) | Sections 5, 6 |
| **Canva** | Actions contextuelles apparaissant au survol/sélection d'une carte | Section 7 (actions sur la ligne) |

**Règle de justification des écrans** (demande du point 3) : chaque section qui propose un écran ou un panneau contient un tableau « Justification des écrans ».

---

## 3. (b) Menu : au moins 3 propositions de regroupement

Objet : regrouper **« Collaborateurs »**, **« Import des collaborateurs »** et **« Suivi des collaborateurs »** (nom de la demande ; dans l'application : « Suivi des imports »), **sans entrée « Agenda »** et avec **« Moi » fusionné au profil**.

Les entrées COLLABORATEUR et MANAGER sont identiques dans les 4 propositions (sauf mention) : le regroupement concerne la **Vue RH**.

### 3.1 Proposition A — « Collaborateurs » unique à 3 onglets

```
┌─ Barre latérale (RH, Vue RH) ──┐      Contenu : page Collaborateurs
│ jules.                         │      ┌────────────────────────────────────────────┐
│ [+ Nouveau ▾]                  │      │ Collaborateurs                             │
│ ────────────────               │      │ [ Liste ] [ Importer ] [ Suivi des imports (3) ] │
│ ⌂ Accueil                      │      │ ────────────────────────────────────────── │
│ ▤ Absences            (2)      │      │ (contenu de l'onglet choisi)               │
│ ☺ Collaborateurs      (3)      │      └────────────────────────────────────────────┘
│ ────────────────               │
│ (avatar) Sophie MEYER ▾        │
└────────────────────────────────┘
```

| | |
|---|---|
| **Entrées RH** | Accueil · Absences · Collaborateurs = **3** (+ « + Nouveau » et menu de profil) |
| **Avantages** | Un seul endroit pour « tout ce qui concerne les personnes » ; le menu devient très court ; l'idée de la demande (« je suspecte qu'ils peuvent être regroupés ») est suivie à la lettre. |
| **Inconvénients** | L'import (acte rare et lourd) se mélange à la liste (acte quotidien) ; la pastille « incohérences » est cachée dans l'onglet si l'on n'ouvre pas la page (mitigé : bannière d'accueil existante) ; **le manager n'a pas ces onglets** : la page est différente selon la vue. |
| **Impact RH** | Importer : 2 clics (Collaborateurs → onglet Importer) au lieu de 1 aujourd'hui, mais 1 avec « + Nouveau ». |
| **Impact manager** | Aucun changement : « Équipe » = liste seule, sans onglets. |
| **Impact collaborateur** | Aucun. |
| **Impact par vue** | Vue manager / collaborateur d'un RH : la page n'affiche pas les onglets RH (le serveur les refuse de toute façon). |

### 3.2 Proposition B — « Collaborateurs » = liste, avec « Importer » en action et « Suivi » en alerte (recommandée)

```
┌─ Barre latérale (RH, Vue RH) ──┐      Contenu : Collaborateurs
│ jules.                         │      ┌────────────────────────────────────────────┐
│ [+ Nouveau ▾]                  │      │ Collaborateurs (96)   [⬆ Importer un fichier] │
│   ▸ Poser un congé             │      │ ┌ ⚠ 3 lignes d'import attendent une décision ┐│
│   ▸ Importer un fichier        │      │ │   [Traiter]            (ouvre le tiroir)   ││
│ ────────────────               │      │ └────────────────────────────────────────────┘│
│ ⌂ Accueil                      │      │ [Chercher…]   [Colonnes] [Filtres] [Exporter ▾]│
│ ▤ Absences            (2)      │      │  Identifiant · Nom · Prénom · Poste · …     │
│ ☺ Collaborateurs      (3)      │      └────────────────────────────────────────────┘
│ ────────────────               │      Tiroir à droite (au clic sur « Importer »
│ (avatar) Sophie MEYER ▾        │      ou « Traiter » ou « Historique ») : voir section 7
└────────────────────────────────┘
```

| | |
|---|---|
| **Entrées RH** | Accueil · Absences · Collaborateurs = **3** (+ « + Nouveau », menu de profil) |
| **Avantages** | L'import devient **une action sur la liste** (logique : on importe *des collaborateurs*) ; le suivi n'est plus une destination mais un **état** (bannière + pastille + tiroir) : on y va seulement s'il y a quelque chose à faire ; mêmes entrées pour RH et manager (« Collaborateurs » / « Équipe ») ; supprime la page-menu « Admin » sur téléphone. |
| **Inconvénients** | Le tiroir doit être très soigné (il porte 3 anciennes pages) ; l'historique complet (rare) est un lien secondaire « Historique des imports » dans le tiroir, moins découvrable. |
| **Impact RH** | Importer : « + Nouveau » → « Importer un fichier » = **2 clics** depuis n'importe où, puis le tiroir ; traiter une incohérence : **3 clics, 0 changement de page** (section 7). |
| **Impact manager** | Aucun (pas d'import ni de suivi). Il reste « Équipe ». |
| **Impact collaborateur** | Aucun. |
| **Impact par vue** | En Vue manager d'un RH, la bannière et le bouton « Importer » disparaissent (alertes d'import = Vue RH, C-41 b). |

### 3.3 Proposition C — Une entrée « Données RH » séparée de « Collaborateurs »

```
┌─ Barre latérale (RH, Vue RH) ──┐
│ ⌂ Accueil                      │      « Collaborateurs » = liste seule (personnes)
│ ▤ Absences            (2)      │      « Import & suivi »  = une page à 2 volets :
│ ☺ Collaborateurs               │         [ Importer ]   [ À traiter (3) | Historique ]
│ ⬆ Import & suivi       (3)     │
│ ────────────────               │
│ (avatar) Sophie MEYER ▾        │
└────────────────────────────────┘
```

| | |
|---|---|
| **Entrées RH** | Accueil · Absences · Collaborateurs · Import & suivi = **4** |
| **Avantages** | Sépare nettement « les personnes » (quotidien) et « les fichiers » (ponctuel) ; la pastille d'alerte reste visible dans le menu ; proche de l'existant : peu de rupture pour l'équipe. |
| **Inconvénients** | Garde une entrée « technique » (« Import & suivi ») dans un menu qu'on voulait épuré ; n'obéit qu'à moitié à « regrouper Collaborateurs / Import / Suivi » ; sur téléphone, 4 entrées + Accueil = 4 ou 5 icônes, limite basse de la barre. |
| **Impact RH** | Importer : 1 clic (menu) ; incohérence : 3 clics avec tiroir. |
| **Impact manager / collaborateur** | Aucun. |
| **Impact par vue** | Entrée visible seulement en Vue RH. |

### 3.4 Proposition D — Rail d'icônes façon Slack, 4 « espaces »

```
┌──┐  ┌──────────────────┐
│⌂ │  │ Personnes        │   Rail (72 px) = Accueil · Personnes · Absences · Données (RH)
│☺ │  │  ▸ Liste         │   Clic sur « Personnes » = volet de 2e niveau (240 px) :
│▤ │  │  ▸ Importer      │   Liste · Importer · Suivi (3).
│⬆ │  │  ▸ Suivi (3)     │   Le volet se replie quand on ne s'en sert pas.
└──┘  └──────────────────┘
```

| | |
|---|---|
| **Entrées RH** | **4** icônes + un volet de 2e niveau (3 sous-entrées) = 7 « choix » au total, mais jamais affichés tous ensemble |
| **Avantages** | Très « Slack » ; gagne beaucoup de largeur en rail ; extensible (modules B et C y entreront sans allonger le menu). |
| **Inconvénients** | **Deux niveaux** de navigation = plus de clics et moins d'évidence pour un public non technique ; demande beaucoup de travail (L) ; mal adapté à la barre du bas du téléphone ; en contradiction avec « le moins de clics possible ». |
| **Impact** | RH : importer 2 clics ; manager : 1 espace « Personnes » seul ; collaborateur : rail à 2 icônes (Accueil, Absences) : pauvre. |

### 3.5 Comparatif et recommandation

| Critère | A (3 onglets) | **B (liste + action + alerte)** | C (Import & suivi) | D (rail 2 niveaux) |
|---|---|---|---|---|
| Entrées RH | 3 | **3** | 4 | 4 + sous-niveau |
| Clics « importer » (depuis un autre écran) | 3 (menu, onglet, bouton) | **2** (« + Nouveau », « Importer un fichier ») | 2 | 3 |
| Clics « traiter une incohérence » | 4 | **3** | 3–4 | 4 |
| Cohérence avec l'espace manager | moyenne | **forte** | forte | faible |
| Effort UX | M | **M** | S | L |
| Risque pour le 15/12 | moyen | **moyen** (dépend du tiroir) | faible | élevé |

**Recommandation : B**, avec le bouton « + Nouveau ». Repli possible : **C** si l'équipe veut garder une entrée visible pour l'import avant le 15/12 (c'est le plus proche de l'existant).

#### Décisions annexes communes à toutes les propositions

**Bouton « + Nouveau »** (en haut de la barre, comme « Écrire » dans Gmail) :

| Vue | Contenu du menu « + Nouveau » |
|---|---|
| Collaborateur | Poser un congé |
| Manager | Poser un congé |
| RH_ADMIN, Vue RH | Importer un fichier *(« Poser un congé » **absent** : le RH pose son congé en Vue collaborateur, point 6)* |
| Mobile | Même bouton rond « + » en bas à droite, au-dessus de la barre du bas (comme Google Agenda) |

**Menu de profil unique (fusion « Moi »)** : un seul accès = l'avatar + nom + rôle (bas de la barre ; en-tête sur téléphone). Au clic, un petit menu s'ouvre :

```
┌──────────────────────────────┐
│ (SM) Sophie MEYER            │
│      Gestionnaire paie · RH  │
│ ──────────────────────────── │
│ Mon profil                   │  ← ouvre la fiche en tiroir (ou /collaborateurs/1002)
│ Vue active : Vue RH       ▸  │  ← liste des vues (si ≥ 2), remplace le sélecteur de la barre
│ Poser une question à Jules   │  ← réservé, non affiché tant que non développé (section 6.4)
│ ──────────────────────────── │
│ Se déconnecter               │
└──────────────────────────────┘
```

Effets : la page `/moi` disparaît (**−1 écran**) ; le sélecteur de vue quitte le haut de la barre (**−1 bloc**) ; sur téléphone, la bande « sélecteur de vue » au-dessus de la barre du bas disparaît. **Attention** : la fiche « Mon profil » doit rester celle de `/collaborateurs/[id]` (droits de la matrice inchangés) ; la fiche d'un RH_ADMIN contient salaire et date de naissance (données sensibles, zone sans Jules).

**Recherche** : champ « Chercher un collaborateur » placé dans l'**en-tête**, toujours visible pour le RH et le manager (déjà sur l'accueil) ; raccourci « / » (déjà prévu R-02, N-15). Jamais le texte tapé dans l'adresse (RJ-10).

#### Justification des écrans (section 3)

| Écran / panneau | Pourquoi nécessaire | Pourquoi pas fusionnable | Clics de la tâche principale |
|---|---|---|---|
| Menu « + Nouveau » (petit menu) | Rend les 2 actions de création accessibles de partout, sans changer de page | N'est pas un écran : remplace les entrées « Import » et le bouton de la page « Poser un congé » | Importer : 2 ; poser un congé : 2 + saisie |
| Menu de profil (popover) | Un seul accès au profil, à la vue et à la déconnexion (demande point 8) | Remplace `/moi` et le sélecteur de vue : fusion déjà faite | Changer de vue : 2 (avatar, vue) ; se déconnecter : 2 |
| Page « Collaborateurs » (B) | Liste + recherche, usage quotidien | Reste la seule page « personnes » ; l'import et le suivi y entrent en tiroir | Trouver un collaborateur : 1 (depuis l'en-tête) |

---

## 4. (c) Barre latérale réductible, agrandissable, repliable

### 4.1 Comportement proposé

Trois **états**, un seul réglage de largeur :

```
ÉTENDUE (défaut ≥ 1280 px)     RÉDUITE (rail)           REPLIÉE (cachée)
┌────────────────────┐         ┌────┐                   ┌─┐
│ jules.             │         │ j. │                   │☰│  ← bouton « Afficher le menu »
│ [+ Nouveau]        │         │ ＋ │                   └─┘
│ ⌂ Accueil          │ ◂ ▸     │ ⌂  │  ◂ ▸             Le contenu occupe toute la largeur.
│ ▤ Absences     (2) │         │ ▤② │                   Clic ou touche « [ » : le menu revient
│ ☺ Collaborateurs   │         │ ☺  │                   par-dessus le contenu (tiroir),
│ (SM) Sophie MEYER  │         │(SM)│                   puis se referme au clic ailleurs.
└────────────────────┘         └────┘
  largeur 200–320 px             72 px
```

| Geste | Résultat |
|---|---|
| Bouton « ‹ Réduire » en bas de la barre | Étendue → réduite (rail d'icônes, libellés en info-bulle au survol **et** au focus clavier, pastilles conservées) |
| Bouton « › Agrandir » | Réduite → étendue |
| **Poignée** sur le bord droit (glisser) | Règle la largeur entre 200 et 320 px (étendue). Sous 200 px : bascule en rail. |
| Poignée au **clavier** | Elle prend le focus ; flèches gauche/droite = ±16 px ; Entrée = alterner étendue/réduite. Libellé : « Largeur du menu : flèches gauche et droite pour réduire ou agrandir » (même formule que les colonnes de tableau). |
| Bouton ☰ (état replié) ou touche « [ » | Replier / rouvrir |
| Double-clic sur la poignée | Retour à la largeur par défaut |

**Mémorisation locale, sans base** : une préférence d'affichage (`mode` : étendue / réduite / repliée ; `largeur` en px) rangée **dans le navigateur de la personne** (stockage local). Aucune donnée personnelle, rien en base (conforme à RJ-01/QS-01 qui interdisent un état *par personne en base*). Conséquences à annoncer à l'équipe : (1) la préférence est **propre à l'appareil et au navigateur** (pas retrouvée sur un autre poste ni sur téléphone) ; (2) elle est perdue si le navigateur est vidé ; (3) **à décider avec rgpd-securite** : l'effacer ou non à la déconnexion (poste partagé). Recommandation : **la garder** (c'est une préférence d'interface, sans donnée) ; **les clés de stockage ne contiennent ni nom ni identifiant**.

**Écrans et tablettes**
- **≥ 1024 px** : comportement ci-dessus. Entre 1024 et 1279 px (tablette horizontale, 13 pouces serré) : **réduite par défaut** si aucune préférence n'est enregistrée.
- **< 1024 px** (téléphone, tablette verticale) : **pas de barre latérale** (décision D-035) ; la barre du bas reste. Les réglages ne s'y appliquent pas. Le menu de profil s'ouvre en **feuille plein écran** depuis l'avatar de l'en-tête.
- Animations ≤ 200 ms, aucune si `prefers-reduced-motion`.
- Les **pastilles** (demandes à valider, incohérences) restent visibles en rail (petit rond avec le nombre, doublé du texte pour lecteur d'écran).

**Points d'attention développeur** : (1) éviter le « saut » d'affichage au chargement (la largeur mémorisée ne doit pas apparaître après coup) ; (2) en rail, chaque icône a un libellé accessible ; (3) le lien d'évitement « Aller au contenu » reste le premier élément ; (4) ne pas mémoriser la préférence côté serveur pendant le recadrage.

| | |
|---|---|
| Déjà corrigé ? | **Non** |
| Effort | **M** |
| Recommandation | Oui, avec 3 états et poignée ; départ par la **réduction en rail** (utile à 13 pouces) avant la poignée glissante si le temps manque. |

#### Justification des écrans (section 4)

| Écran / panneau | Pourquoi nécessaire | Pourquoi pas fusionnable | Clics de la tâche principale |
|---|---|---|---|
| Barre latérale réglable | Demande explicite ; gagne de la place sur 13 pouces | Même composant que l'existant (aucun écran ajouté) | Réduire : 1 ; replier : 1 ; régler la largeur : 1 glissement |

---

## 5. (d) Widget Agenda sur l'accueil (sans entrée de menu)

### 5.0 Cadre

- **Ce qui est déjà décidé** : D-044 (contenu transmis à Google : titre « Absent(e) » pour tous les types, pas d'invités, sens application → Google) ; **D-048** : bouton « Ajouter à mon agenda » = téléchargement d'un fichier `.ics` (congé validé, entretien planifié), **sans connexion à Google, sans lien d'abonnement**. Le **niveau supérieur** (abonnement ou connexion OAuth) n'est **pas décidé**.
- **Droits** (inchangés, PX-06, RJ-02) : le COLLABORATEUR voit **ses** événements ; le MANAGER **sa ligne hiérarchique, actifs seulement** ; le RH_ADMIN **tout** (à confirmer par le plan N-14). « **Absent(e)** » pour tout type d'absence d'autrui ; calcul **par le serveur**. Absences **validées** seulement (RG-GTA-85), donc les « En attente » n'y figurent pas, sauf les **propres** demandes de la personne (si l'équipe le veut : question A-06).
- **Disparaît** : l'entrée « Agenda » du menu latéral et de la barre du bas ; la page `/agenda` devient un **tiroir « Semaine complète »** ouvert depuis le widget (−1 page).
- **Sur l'accueil Collaborateur** : seulement **ses** événements (§5.1 du CDC) ; pas de « Qui est absent ».

### 5.1 Variante 1 — « Cette semaine » : bande de 5 jours (recommandée sur ordinateur)

```
┌─ Cette semaine ────────────────────  [‹] 14–18 déc. [›]  [Aujourd'hui] ─┐
│  LUN 14     MAR 15      MER 16     JEU 17     VEN 18                    │
│   ───        ●●          ●          ───        ●                        │
│            Absent(e)×2   Absent(e)             Absent(e)                │
│  (clic sur un jour → tiroir à droite avec la liste du jour)             │
│ ─────────────────────────────────────────────────────────────────────── │
│ [⬇ Ajouter à mon agenda]            Synchroniser avec Google Agenda (bientôt) │
└─────────────────────────────────────────────────────────────────────────┘
Tiroir (clic sur MAR 15) :
┌ Mardi 15 décembre ───────── [✕] ┐
│ Léa DURAND · Absent(e)          │  Fiche ›   (manager/RH, jamais le type)
│ Tom LEFEBVRE · Absent(e)        │
│ [⬇ Ajouter à mon agenda] (pour ses propres événements)│
└─────────────────────────────────┘
```

| | |
|---|---|
| Avantages | Se lit d'un coup d'œil (« qui est absent cette semaine ? ») ; proche de Google Agenda ; le détail n'ouvre qu'un tiroir, pas une page. |
| Inconvénients | Les pastilles sont un résumé : il faut cliquer pour les noms ; sur téléphone, 5 colonnes sont trop serrées (voir variante 2). |
| Mobile | Remplacée par la variante 2 (liste par jour), comme le prévoit PX-06. |

### 5.2 Variante 2 — « Aujourd'hui et à venir » : liste de 5 lignes (recommandée sur téléphone)

```
┌─ À venir ───────────────────────────────────────────────┐
│ Aujourd'hui · mar. 15 déc.                              │
│   Léa DURAND · Absent(e)                                │
│   Tom LEFEBVRE · Absent(e)                              │
│ Demain · mer. 16 déc.                                   │
│   Mes congés payés · Validée            [⬇ Ajouter]     │
│ Jeu. 17 déc.   Personne n'est absent.                   │
│ [Voir la semaine complète ›]   Synchroniser avec Google Agenda (bientôt) │
└─────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| Avantages | Lisible partout (tablette, téléphone) ; **un bouton « Ajouter » par événement** personnel ; aucune grille. |
| Inconvénients | Moins « calendrier » ; demande un plafond (5 lignes puis « Voir la semaine complète » qui ouvre le tiroir). |

### 5.3 Variante 3 — Mini-mois + liste du jour (tablette horizontale et grands écrans)

```
┌─ Décembre 2026 ─────────────┐  ┌─ Mardi 15 ──────────────────┐
│ L  M  M  J  V  S  D         │  │ Léa DURAND · Absent(e)      │
│ 14 15• 16• 17 18• ·  ·      │  │ Mes congés : aucun          │
│ 21 22 23 24 25f ...         │  │ [⬇ Ajouter à mon agenda]    │
└─────────────────────────────┘  └─────────────────────────────┘
(• = au moins un événement ; f = férié, mot « férié » dans la liste du jour, jamais la couleur seule)
```

| | |
|---|---|
| Avantages | Vue mensuelle sans page ; repère des jours fériés (calendrier existant). |
| Inconvénients | Prend de la hauteur sur l'accueil ; double lecture (grille + liste) ; effort L. |

### 5.4 Lien vers la future synchronisation Google Agenda et bouton « Ajouter à mon agenda »

| Élément | Proposition |
|---|---|
| **« Ajouter à mon agenda »** (déjà validé, D-048) | Bouton secondaire présent **sur chaque événement personnel** (congé validé, plus tard entretien planifié) et dans le tiroir du jour. Télécharge un `.ics`, nom neutre (`jules-absence-2026-12-22.ics`, RJ-10). **Jamais** proposé pour l'absence d'un autre (le contenu « Absent(e) » d'autrui n'est pas à exporter : à confirmer, question A-06). |
| **Lien « Synchroniser avec Google Agenda »** | **Texte discret en pied du widget**, marqué « bientôt » : **pas un bouton qui promet** une fonction absente. Au clic : une petite fenêtre « Bientôt : tes congés validés et tes entretiens apparaîtront dans ton Google Agenda sans rien télécharger. Pour l'instant, utilise « Ajouter à mon agenda ». » + bouton « Compris ». Aucune collecte, aucun envoi. |
| **Pas** de rubrique grisée | La règle « jamais de rubrique grisée » (navigation) vise les rubriques interdites par le rôle ; ici c'est une **fonction future**, on évite quand même le grisé : lien texte + fenêtre explicative. |
| **Niveau de la synchronisation** | **À choisir plus tard** : abonnement (lien privé en lecture) ou connexion Google (OAuth). Il relève du circuit complet (rgpd-securite : lien privé = jeton, données transmises, durée). **Aucun choix demandé maintenant.** |

### 5.5 Recommandation et effort

| | |
|---|---|
| Déjà corrigé ? | **Non** (entrée de menu et page `/agenda` en place ; pas de widget) |
| Effort | **M** (V1 + V2) ; **L** (V3 en plus) |
| Recommandation | **V1 sur ordinateur, V2 sur téléphone et tablette verticale** ; V3 abandonnée pour l'instant. Page `/agenda` remplacée par le tiroir « Semaine complète » (même contenu, mêmes droits). |

#### Justification des écrans (section 5)

| Écran / panneau | Pourquoi nécessaire | Pourquoi pas fusionnable | Clics de la tâche principale |
|---|---|---|---|
| Widget Agenda (accueil) | Voir qui est absent / mes congés sans quitter l'accueil | Fait partie de l'accueil, pas un écran | Voir la semaine : **0** (visible dès la connexion) |
| Tiroir « jour » / « semaine complète » | Détail des noms et navigation de semaine | Remplace la page `/agenda` ; un tiroir évite de quitter l'accueil | Voir un jour : 1 ; ajouter à mon agenda : 2 |
| Fenêtre « Bientôt : synchronisation » | Informer sans promettre | Petite fenêtre, supprimable dès que la fonction existe | 1 |

---

## 6. (e) Les conseils de Jules hors de la barre latérale

### 6.1 Principes (charte §5.2 et plan, règles transversales 1, 2, 10)

- On **supprime** la carte `JulesSidebarTip` (et la fonction `astucePour()` qui choisit le conseil selon la page).
- **Un seul grand Jules par écran** (Hero, TipCard ou State). Les petits avatars (toast, bulle) ne comptent pas.
- **Jamais de Jules** sur : détail d'une incohérence, données de santé (Maladie), 9-box, salaire, écran de notation.
- Jules **ne prononce jamais** un motif, une note, un salaire, un pourcentage.
- Les textes gardent le **tutoiement** et la 1re personne.

### 6.2 Où va chaque conseil actuel

Source : `ASTUCES` dans `libelles.ts`.

| Conseil actuel (titre : texte) | Nouvel emplacement | Format (charte §5.2) | Pose |
|---|---|---|---|
| Import — « Jules vérifie : Chaque import est contrôlé : formats, doublons, managers inconnus. » | **Carte sous la zone de dépôt** du tiroir d'import (une seule fois) | `JulesTipCard` | `jules-ordi` |
| Historiques — « Rien ne s'efface : Cet historique ne peut être ni modifié ni supprimé. » | **Phrase d'introduction** de l'onglet Historique (texte seul, sans image) | Texte `--jules-texte-2` | — |
| Incohérences — « Tu décides : Une valeur inconnue n'est jamais gardée telle quelle… » | **Texte seul** en tête du tiroir de décision (**zone sans Jules**, donnée sensible) | Texte | — (**aucun Jules**) |
| Accueil — « Bienvenue : Je te prépare les rappels du jour… » | **Hero** de l'accueil (déjà : « Salut Sophie ! ») | `JulesHero` | `jules-coucou` |
| Absences — « Jours ouvrés : Je compte en jours ouvrés… » | **Bulle de calcul** du formulaire de pose (déjà prévue : « J'ai fait le calcul… ») ; et un texte court dans l'état vide de « Mes demandes » | Bulle + `JulesState` | `jules-ordi` |
| Refus — « Un refus, un motif : Un refus demande toujours un motif… » | **Texte seul** dans la fenêtre « Refuser » (jamais d'image : la liste du RH peut contenir une Maladie) | Texte | — |
| Délégation — « Pense à révoquer… » | **Confirmation** après création d'une délégation (toast) | Toast avec avatar | `jules-tete-joie` |
| Moi — « Ton espace : Ta fiche, tes congés et tes entretiens arriveront ici. » | **Supprimé** (la page `/moi` disparaît) | — | — |

### 6.3 Les 4 emplacements demandés, avec exemples de textes

| Emplacement | Quand | Exemple de texte (tutoiement) | Pose |
|---|---|---|---|
| **Cartes** (`JulesTipCard`, sous une liste ou un tableau, **max. 1**, repliable) | Une suggestion utile et **calculée**, jamais décorative | Liste des collaborateurs : « Je peux cacher des colonnes à ta place : clique sur « Colonnes ». » · Mes demandes : « Une demande en attente peut être annulée à tout moment. » | `jules-officiel` / `jules-presente` |
| **Écrans vides** (`JulesState`) | Rien à afficher | « Aucune demande en attente. Tout est à jour. » · « Personne n'est absent cette semaine. » · « Aucun résultat. Tu peux chercher par le début d'un nom, d'un prénom ou d'un poste. » | `jules-reflechit` (recherche) ; `jules-ordi` (vide, en attendant « Tout est calme ») |
| **Accueil** (`JulesHero`) | Chaque connexion | « Salut Sophie ! J'ai préparé ta journée : 3 demandes à valider. » + la **seule** phrase du jour (alertes déjà spécifiées uniquement) | `jules-coucou` |
| **Confirmations d'actions** (toast ou `JulesState`) | Après envoi, validation, import | « C'est envoyé ! Ta demande est En attente chez Adrien. » · « Import terminé : 47 lignes ajoutées, 3 à corriger. » · « C'est noté : la demande de Léa est validée. » | Toast : `jules-tete-joie` ; fin d'import : `jules-bravo` |

Règles de **pose** : **toast** en bas à droite (en bas au centre sur téléphone), 6 secondes, **jamais la seule trace** (le statut apparaît aussi dans la page, PX-05) ; un toast d'**erreur** ne disparaît pas seul ; **pas** de Jules dans la confirmation d'une action sur une demande de Maladie ni d'une décision d'incohérence (texte seul).

### 6.4 Évolution future : « Poser une question à Jules » (roadmap, aucun développement)

À noter uniquement. **Emplacement réservé** (non affiché tant que non développé) : dernière ligne du menu de profil et bouton rond « ? » en bas à droite de l'accueil. Jules deviendra un chatbot **sans IA** (réponses aux questions fréquentes, guidage vers une action). Le futur point d'entrée est cohérent avec le tiroir (panneau à droite). Il relèvera du circuit complet.

| | |
|---|---|
| Déjà corrigé ? | **Non** |
| Effort | **M** (supprimer la carte et la fonction `astucePour()`, créer 8 emplacements de texte) |
| Recommandation | Oui ; commencer par **supprimer** la carte (gain immédiat de place), puis poser les 4 emplacements dans l'ordre : confirmations, écrans vides, accueil, cartes. |

#### Justification des écrans (section 6)

| Écran / panneau | Pourquoi nécessaire | Pourquoi pas fusionnable | Clics de la tâche principale |
|---|---|---|---|
| Toast de confirmation | Dire ce qui s'est passé et la suite (PX-05) | N'est pas un écran | 0 (apparaît seul) |
| Cartes et écrans vides | Conseil au bon moment | Composants dans des pages existantes | 0 |

---

## 7. (f) Fusion « Historique des imports », « Historique des rejets » et « Incohérences à traiter »

### 7.0 État actuel et ce qui reste à fusionner

- **Déjà fait (D-052 point 4)** : une page `/administration/suivi-imports` à **3 onglets** (Incohérences (n) · Historique des imports · Historique des rejets).
- **Reste** : 3 écrans de détail qui sortent de la page : **rapport d'import** (`rapports/[id]`), **correction d'un avertissement** (`…/corriger/[anomalieId]`), **détail d'une incohérence** (`incoherences/[id]`) ; plus la page « Import » (dépôt) et la page-menu « Admin ». Soit **6 pages** pour un seul sujet.
- **Contraintes de données** (D-026, D-055, D-074) : l'historique des imports et des rejets **ne contiennent pas de données personnelles** (recherche sur l'identifiant seulement) ; seule la liste des incohérences montre nom, prénom, poste, e-mail (RH_ADMIN) ; **salaire et date de naissance fautifs sont masqués** (« valeur masquée ») ; une incohérence concernant **sa propre fiche** doit être traitée par un autre RH_ADMIN (D-031-like : bannière « dont n lignes concernent votre propre fiche »). Une fusion **ne doit pas** mélanger ces niveaux de données dans une même ligne.

### 7.1 Proposition F1 — « Page unique à 3 onglets » + tiroirs de détail

```
Collaborateurs ▸ (tiroir ou page) « Imports »
┌───────────────────────────────────────────────────────────────────────┐
│ Imports  [⬆ Importer un fichier]                                        │
│ [ À traiter (3) ] [ Imports ] [ Lignes rejetées ]      [Colonnes][Exporter ▾]│
│ ┌──────────────────────────────────────────┬────────────────────────┐ │
│ │ ligne · identifiant · type · raison       │ TIROIR : détail de la  │ │
│ │ ▸ 37 · 1042 · valeur inconnue (service)   │ ligne sélectionnée +   │ │
│ │   …                                       │ décision (sans quitter)│ │
│ └──────────────────────────────────────────┴────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| Principe | On garde les 3 onglets (ce que l'équipe a déjà validé) mais les 3 pages de détail **deviennent un tiroir** à droite. |
| Avantages | Peu de rupture ; chaque onglet garde sa logique (données différentes) ; le tiroir évite les changements de page. |
| Inconvénients | Reste 3 listes à comprendre ; la distinction « rejet » / « incohérence » / « import » reste une notion à apprendre. |
| Clics « traiter une incohérence » | Bannière (ou « Traiter ») → ligne → **Décision** → Confirmer = **3 clics après la bannière, 0 changement de page** (avant : 4–5 et 2 pages). |

### 7.2 Proposition F2 — « Vue unique filtrable » (un journal)

```
┌ Journal des imports ──────────────────────────────── [⬆ Importer] [Exporter ▾] ┐
│ Afficher : (•) Tout  ( ) À traiter (3)  ( ) Lignes rejetées  ( ) Imports        │
│ Import : [tous ▾]   Identifiant : [__]   Statut : [à traiter ▾]                │
│ ┌───────┬──────────┬──────────────┬───────────────────────┬──────────────────┐ │
│ │ Date  │ Import   │ Type         │ Ligne · colonne · raison │ Statut         │ │
│ │ 15/12 │ imp_0007 │ ⚠ À traiter   │ 37 · service · inconnu   │ En attente     │ │
│ │ 15/12 │ imp_0007 │ ✕ Rejetée     │ 52 · nom · vide          │ Non importée   │ │
│ │ 15/12 │ imp_0007 │ ⓘ Import      │ 96 lues · 93 importées   │ Terminé        │ │
│ └───────┴──────────┴──────────────┴───────────────────────┴──────────────────┘ │
│ Clic sur une ligne → tiroir (rapport, correction ou décision selon le type)    │
└─────────────────────────────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| Principe | Une seule table avec une colonne « Type » et des filtres en puces. |
| Avantages | **1 seul écran** ; la RH répond à une seule question : « qu'est-ce qui s'est passé avec mes fichiers ? » ; tri chronologique naturel. |
| Inconvénients | **Mélange de niveaux de données** : une ligne d'import (sans donnée personnelle), une ligne rejetée (sans donnée personnelle), une incohérence (**avec** nom, prénom…) : colonnes très différentes → tableau « creux » ; risque de fuite visuelle si on affiche les noms partout ; export plus délicat (que contient le fichier ?) ; recherche à re-spécifier (D-055 donne un périmètre de recherche différent par écran). Il faudrait **l'accord de rgpd-securite**. |
| Clics « traiter une incohérence » | Filtre « À traiter » (1, ou préfiltré) → ligne → Décision → Confirmer = 3 à 4 ; 0 changement de page. |

### 7.3 Proposition F3 — « Pas d'historique à part » : tiroir d'import à 2 volets (recommandée)

L'**import** est un tiroir (ou une page) avec **2 volets** et un **seul** point d'entrée ; les 3 historiques deviennent 2 notions : **« À traiter »** (incohérences + avertissements, ce que la RH *doit* faire) et **« Historique »** (imports + rejets, ce qu'elle *consulte*).

```
Tiroir « Importer des collaborateurs »  (ouvert par « Importer un fichier », « Traiter » ou la bannière)
┌────────────────────────────────────────────────────────────────┐
│ Importer des collaborateurs                               [✕]  │
│ [ Importer ]   [ À traiter (3) ]   [ Historique ]               │
│ ──────────────────────────────────────────────────────────────  │
│ Volet « Importer » : zone de dépôt, « Lancer l'import »,        │
│   ▸ Tu te demandes comment avoir des données fiables ? (tableau) │
│ Volet « À traiter » : incohérences et avertissements ; clic sur  │
│   une ligne = DÉCISION dans le même tiroir (2e niveau, bouton ‹ Retour) │
│ Volet « Historique » : filtre Tous / Imports / Rejets ; clic =  │
│   rapport (synthèse + tableau « ligne · colonne · valeur en cause · raison · conséquence ») │
└────────────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| Principe | 1 tiroir large (640 px sur ordinateur, plein écran sur téléphone), 3 volets. L'historique des imports et des rejets partagent le même volet avec un filtre, car ce sont deux vues du même objet (un import et ses lignes rejetées). |
| Avantages | **0 changement de page** pour tout le parcours (dépôt → rapport → correction → décision) ; **respecte la séparation des niveaux de données** (le volet « Historique » n'affiche jamais de nom ; seul « À traiter » en affiche) ; les alertes (bannière, pastille) ouvrent **directement** le bon volet. |
| Inconvénients | Un tiroir qui porte beaucoup : demande une vraie maquette finale ; l'adresse directe vers un rapport (partage, favori) disparaît (mitigé : on peut garder une adresse profonde `?import=…` sans donnée personnelle) ; **sur téléphone**, un tiroir plein écran revient à une page. |
| Clics après (« traiter une incohérence ») | « Traiter » (bannière) → ligne → Décision → Confirmer = **3 clics, 0 page** |

### 7.4 Comparatif avant/après et recommandation

| Tâche | **Avant** (clics · pages) | F1 | F2 | **F3** |
|---|---|---|---|---|
| Traiter une incohérence | 4–5 · 2 | 3–4 · 0 | 3–4 · 0 | **3 · 0** |
| Corriger un avertissement | menu Suivi → onglet → rapport → ligne → page « corriger » → enregistrer = **5 · 3** | 4 · 0 | 4 · 0 | **3 · 0** (« Historique » → import → ligne → corriger dans le volet) |
| Lire le rapport du dernier import | menu → onglet → import = **3 · 2** | 3 · 0 | 2 · 0 | **2 · 0** |
| Consulter l'historique des rejets | menu → onglet = **2 · 1** | 2 | 2 | **2** |
| Pages pour le sujet (hors dépôt) | **6** | 1 + tiroir | 1 + tiroir | **0** (tout en tiroir) |
| Effort UX | — | M | M–L | **L** |
| Risque RGPD (mélange de données) | — | faible | **élevé** | faible |

**Recommandation : F3** si l'équipe accepte le tiroir large ; **F1** en repli (c'est l'existant + tiroirs : le plus sûr pour le 15/12).

**« Dernier rapport » (point 7)** : suppression recommandée dans tous les cas. Le rapport le plus récent est **la première ligne de « Historique »** (un clic). **Question A-09** : quel bloc exactement ? (a) la bannière d'accueil « Dernier import avec rejets… Voir le rapport » (je recommande de la **conserver** : c'est l'alerte exigée dès la connexion, CDC §11, D-027 Q-UX-06) ; (b) un bloc « Dernier rapport » en tête de l'écran d'import (à supprimer).

#### Justification des écrans (section 7)

| Écran / panneau | Pourquoi nécessaire | Pourquoi pas fusionnable | Clics de la tâche principale |
|---|---|---|---|
| Tiroir « Importer des collaborateurs » (F3) | Un seul lieu pour déposer, suivre, corriger, décider | Remplace **6 pages** (import, suivi, rapport, correction, incohérence, page « Admin ») : c'est la fusion | Importer : 4 → **3 après le « + Nouveau »** (« Importer un fichier » → « Choisir un fichier » → « Lancer » → « Confirmer » : 4 clics, dont 2 pour atteindre le tiroir depuis n'importe où) |
| Volet « À traiter » | Décisions à prendre | Données personnelles (nom, e-mail) : ne se mélangent pas à l'historique (sans donnée personnelle, D-026) | Traiter : 3 |
| Volet « Historique » | Consulter | Sans donnée personnelle ; filtre Imports / Rejets | Lire un rapport : 2 |
| Niveau 2 du tiroir « Décision » | Décider sans quitter la liste | **Zone sans Jules**, valeurs masquées : séparé visuellement du reste | Décision : 1 clic après l'ouverture |

### 7.5 Aide au format : « Tu te demandes comment avoir des données fiables ? »

Emplacement : **sous le titre du volet « Importer »** (ou de la page d'import), question **repliable** (bloc `Repliable`, `<details>`), le tableau s'ouvre en 1 clic. **Déjà en place** en 4 colonnes ; la demande est un tableau **| Donnée | Format attendu | Exemple |**. Mon tableau ci-dessous reprend **exactement** les 19 colonnes de `IMPORT.formatColonnes` (code) et leurs formats ; le nom **exact** de la colonne du fichier est donné en second, entre parenthèses, car la première ligne du fichier doit porter ces noms ; « obligatoire » est indiqué dans la première colonne pour garder 3 colonnes.

> **Tu te demandes comment avoir des données fiables ?**
> Voici ce que j'attends dans ton fichier. Les colonnes peuvent être dans n'importe quel ordre ; la première ligne porte le nom des colonnes (entre parenthèses ci-dessous). Une valeur inconnue (type de contrat, service, profil) ne bloque pas l'import : la ligne attend ta décision.

| Donnée | Format attendu | Exemple |
|---|---|---|
| Identifiant du collaborateur (`id_collaborateur`) — **obligatoire** | Nombre entier, unique dans le fichier | `1001` |
| Nom (`nom`) — **obligatoire** | Texte | `MEYER` |
| Prénom (`prenom`) — **obligatoire** | Texte | `Sophie` |
| Adresse e-mail (`email`) — **obligatoire** | Adresse e-mail, unique dans le fichier | `s.meyer@entreprise.fr` |
| Date de naissance (`date_naissance`) — **obligatoire** | AAAA-MM-JJ (JJ/MM/AAAA accepté et converti) | `1981-11-24` |
| Date d'embauche (`date_embauche`) — **obligatoire** | AAAA-MM-JJ (JJ/MM/AAAA accepté et converti) | `2022-02-01` |
| Type de contrat (`type_contrat`) — **obligatoire** | CDI, CDD, Alternance, Stage ou Freelance | `CDI` |
| Service (`code_service`) — **obligatoire** | RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR ou ACHAT | `RH` |
| Intitulé du poste (`intitule_poste`) — **obligatoire** | Texte | `Gestionnaire paie` |
| Niveau de classification (`niveau_classification`) — **obligatoire** | Texte | `Employé N3` |
| Salaire brut mensuel (`salaire_brut_mensuel`) — **obligatoire** | Nombre, point pour les décimales | `2151.01` |
| Taux de temps de travail (`taux_temps_travail`) — **obligatoire** | Nombre entre 0 et 1 (0.8 = 80 %) | `0.8` |
| Solde de congés payés (`solde_cp`) — **obligatoire** | Nombre (repris uniquement à la création du collaborateur) | `8.4` |
| Solde de RTT (`solde_rtt`) — **obligatoire** | Nombre (repris uniquement à la création du collaborateur) | `0.7` |
| Identifiant du manager (`id_manager`) — colonne obligatoire, valeur facultative | Identifiant d'un autre collaborateur ; vide s'il n'y a pas de manager | `1006` |
| Profil d'accès (`profil_acces`) — **obligatoire** | RH_ADMIN, MANAGER ou COLLABORATEUR | `COLLABORATEUR` |
| Niveau de formation (`niveau_formation`) — facultatif | Texte | `Bac+3` |
| Compétences clés (`competences_cles`) — facultatif | Texte, compétences séparées par `\|` | `SIRH\|Recrutement` |
| Date de fin de contrat (`date_fin_contrat`) — facultatif | AAAA-MM-JJ ; attendue pour un CDD | `2027-06-30` |

**Règles de lecture sous le tableau** (reprises de `IMPORT.format`) : séparateur virgule (le point-virgule d'Excel est accepté et converti) · accents : UTF-8 ou Excel Windows (converti) · aucune valeur ne doit commencer par `=`, `+`, `-` ou `@`, 255 caractères au plus.

**Choix de mise en forme** : tableau lisible à 13 pouces sans défilement horizontal ; sur téléphone, **chaque ligne devient une carte** (Donnée en titre, Format puis Exemple dessous) ; l'exemple en police à chasse fixe (voir règle section 8.4) ; en-têtes à 12–13 px `--jules-texte-3`. **Écart avec l'existant** : le tableau actuel garde la colonne « Obligatoire ? » à part (4 colonnes). Je propose de la **fondre** dans la première colonne (demande en 3 colonnes) ; si l'équipe préfère la voir en colonne, c'est un retour à l'existant. **Attention** : « 0.8 = 80 % » et l'incohérence « 0,8% » sont déjà traitées (D-045).

| | |
|---|---|
| Déjà corrigé ? | **Fusion en onglets : oui. Tiroir : non. Suppression « dernier rapport » : non retrouvé (question A-09). Tableau d'aide : partiellement (4 colonnes, déjà complet).** |
| Effort | **L** (F3) ; **M** (F1) ; **S** (tableau d'aide) |
| Recommandation | F3 (ou F1 en repli) ; tableau d'aide en 3 colonnes comme ci-dessus. |

---

## 8. (g) Tableaux personnalisables, exports, typographie de « Valeur en cause »

### 8.1 Ce qui existe déjà (à vérifier tableau par tableau)

`TABLEAU` (`libelles.ts`) et `TableauInteractif.tsx` : afficher/masquer des colonnes (« Colonnes »), filtres par colonne « début de mot », redimensionnement au **clavier** (« flèches gauche et droite »), « Rétablir l'affichage », pagination. **À vérifier** : (1) quels tableaux l'utilisent (liste des collaborateurs, historiques, incohérences, demandes à valider, bannière ?) ; (2) si la largeur est mémorisée ; (3) le comportement tactile.

### 8.2 Variantes « façon Notion / Airtable »

| Variante | Ce que ça apporte | Limites |
|---|---|---|
| **T1 — Menu « Colonnes » + poignée de colonne** (existant, à compléter) | Cocher/décocher ; glisser le bord d'un en-tête ; « Rétablir » ; mémoire dans le navigateur | Simple ; pas de réordonnancement. À **ne pas** proposer sur téléphone (glisser un bord n'y est pas fiable) |
| **T2 — Panneau « Personnaliser » en tiroir** | Liste des colonnes avec cases à cocher **et** glisser-déposer pour l'ordre (+ boutons ↑ ↓ pour le clavier et la tablette) ; préréglages de densité **Compact / Standard / Large** | Plus de travail (M–L) ; utile sur tablette où la poignée est difficile |
| **T3 — « Vues enregistrées » nommées** (« Mon équipe IT », « CDD à renouveler ») | Très « Notion » | **Demande de stocker les vues** : en navigateur = non partagées, perdues ; **en base = état mémorisé par personne**, interdit pendant la refonte (RJ-01) → **non recommandé maintenant** |

**Limites communes à annoncer** :
- **Masquer une colonne n'est pas un droit** : le serveur ne renvoie jamais une colonne interdite (salaire, date de naissance pour un manager) ; « afficher » ne peut pas révéler plus que le rôle (D-067 : liste blanche de colonnes, testée).
- **Colonne d'identification toujours visible** (identifiant ou nom) : on ne peut pas tout masquer (« au moins une colonne reste affichée » est déjà un libellé).
- **Mémorisation locale seulement** (même mécanisme que la barre latérale, section 4) : préférence d'affichage, **sans donnée de la liste** (D-067 : « rien de la liste conservé après déconnexion » vise les **données**, pas les préférences ; **à faire reconfirmer par rgpd-securite**). Clé de stockage **par tableau**, sans identifiant de personne.
- **Tablette** : pas de redimensionnement tactile ; offrir T2 (panneau) ou, à défaut, les 3 densités.
- **Accessibilité** : en-têtes réellement des en-têtes de colonne ; les contrôles « Colonnes » et « Exporter » atteignables au clavier ; l'état « 12 lignes sur 87 » annoncé.

### 8.3 Export Excel et CSV

- **Bouton unique « Exporter ▾ »** avec 2 choix : « Excel (.xlsx) » et « CSV ». Placé à droite de la barre d'outils du tableau, à côté de « Colonnes » et « Filtres ».
- **Ce qui est exporté** : par défaut **ce qui est affiché** (filtres actifs et colonnes visibles) ; l'état est écrit sous le bouton (« 12 lignes sur 87 ») ; case « Exporter toutes les colonnes autorisées » (**question A-07**).
- **Garde-fous déjà exigés** : calcul **côté serveur** (D-067) ; seulement la liste blanche de colonnes ; **aucun inactif** envoyé à un manager ; valeurs commençant par `=`, `+`, `-`, `@` neutralisées (déjà exigé à l'import) ; **nom de fichier neutre** (`jules-collaborateurs-2026-12-15.xlsx`, jamais un nom ni un filtre sensible, RJ-10).
- **CSV** : UTF-8 avec marque d'ordre des octets et séparateur adapté à Excel en français (`;`) — **question A-08** (virgule ou point-virgule).
- **Tableaux d'import** : l'export **ne contient aucune donnée personnelle** pour l'historique des imports et des rejets (D-026) ; seule la liste des incohérences porte noms et e-mails (RH_ADMIN).
- **Quels tableaux** : tous les « grands » : collaborateurs/équipe, historique des imports, historique des rejets, incohérences, demandes d'absence (RH), journal d'annulation. **Pas** l'agenda ni le tableau de bord (D-067).

### 8.4 Typographie de la colonne « Valeur en cause » (règle de style)

Problème : cette colonne mélange des valeurs de nature très différente (nombres, dates mal formées, textes longs, vides, valeurs masquées) et prend la police et la graisse de la cellule voisine : l'œil ne distingue pas ce qui est **le contenu fautif** de ce qui est **le commentaire**.

| Règle | Valeur proposée |
|---|---|
| **Police** | **À chasse fixe** (famille système : `ui-monospace, "SF Mono", Consolas, monospace`, **aucune police à charger**) pour la valeur : chaque caractère est visible (espaces, zéro/lettre O, virgule/point). Le reste du tableau reste en Figtree. |
| **Taille** | **13 px** (jamais sous 12 px, charte §3). |
| **Graisse** | **500** (jamais en gras : le gras est réservé aux en-têtes et aux titres de lignes). |
| **Couleur** | Texte principal brun ; **pas de rouge** (l'erreur est portée par la colonne « Raison » et un badge, jamais la couleur seule). |
| **Fond** | Léger fond `--jules-surface-2`, rayon 8 px, marge intérieure 2 × 6 px, pour délimiter la valeur (visible même avec des espaces en début ou en fin). |
| **Alignement** | À **gauche** pour toutes les valeurs, y compris numériques (ce sont des chaînes fautives, pas des nombres à comparer). |
| **Troncature** | 40 caractères visibles, fin remplacée par « … » (ellipse en fin, jamais au milieu) ; **info-bulle** avec la valeur complète au survol et au focus ; clic ouvre la valeur complète dans le tiroir de détail. Une seule ligne (pas de retour à la ligne dans le tableau). |
| **Valeur vide** | Mot « (vide) » en **police normale**, `--jules-texte-3`, **sans fond** (différent d'une valeur textuelle). |
| **Valeur masquée** (salaire, date de naissance, D-074) | « valeur masquée » en police normale, `--jules-texte-3`, avec un petit cadenas + texte alternatif ; jamais de points « •••• » isolés (confusion avec une valeur saisie). |
| **Espaces et guillemets** | Valeurs comportant des espaces de début/fin : entourées de guillemets « … » pour les rendre visibles. |
| **Export** | La valeur est exportée **brute**, sans mise en forme ni troncature. |

| | |
|---|---|
| Déjà corrigé ? | Tableaux interactifs et export de la liste : **largement oui** ; typographie : **non vérifié** ; export CSV et export des tableaux d'import : **à vérifier** |
| Effort | **S** (typographie) ; **M** (variante T2) ; **S–M** (compléter l'export) |
| Recommandation | T1 + préréglages de densité (T2 allégé) ; pas de T3 (vues en base) ; règle typographique ci-dessus ; export sur tous les grands tableaux. |

#### Justification des écrans (section 8)

| Écran / panneau | Pourquoi nécessaire | Pourquoi pas fusionnable | Clics de la tâche principale |
|---|---|---|---|
| Menu « Exporter ▾ » | Réclamé (point 8), usage RH courant | Petit menu dans la barre d'outils, aucun écran | Exporter : 2 clics (menu, format) |
| Panneau « Personnaliser » (T2, option) | Tablette : pas de glisser fiable | Même composant que « Colonnes » en plus riche | Masquer une colonne : 2 clics |

---

## 9. (i) Suppression du texte « Une vue ne te donne jamais plus de droits… »

| Question | Réponse |
|---|---|
| **Où apparaît-il ?** | **Un seul endroit** dans le code : constante `VUE.aide` (`src/lib/libelles.ts`, ligne 751), affichée par `SelecteurVue.tsx` comme **dernier élément du menu de changement de vue** (ordinateur : menu déroulant ; téléphone : feuille de la bande de vue). Il figure aussi dans la maquette `corrections-vues-export.md` (code M-VUE-12, à retrouver) et les plans de test associés. |
| **Faut-il un remplaçant ?** | **Non** : chaque vue est **déjà expliquée** juste au-dessus (`VUE.explications` : « Toute l'entreprise : import, absences à valider. » / « Ton équipe : demandes à valider, absences. » / « Seulement tes propres informations. »). Le texte supprimé répétait ce que ces lignes disent, avec un ton de règle de droit. |
| **Cas où on pourrait garder une phrase** | Quand la personne **change de vue** (toast déjà prévu « Tu es passé(e) en Vue collaborateur. », M-VUE-06) ou **en Vue collaborateur** (phrase existante : « Tu es en Vue collaborateur : tu vois seulement ta fiche. », M-VUE-11). Les deux **suffisent**. |
| **À mettre à jour** | `libelles.ts` (constante), `SelecteurVue.tsx` (l'élément), `corrections-vues-export.md` (M-VUE-12), tests/recette des textes de vue. |
| Déjà corrigé ? | **Non** |
| Effort | **S** |
| Recommandation | Supprimer sans remplacement. Au passage, le menu de profil (section 3) intègre le choix de vue : une ligne d'explication par vue y reste, pas de phrase de principe. |

---

## 10. (j) Points UX du module Absences

### 10.1 Commentaire facultatif qui s'ouvre mais ne se referme pas

**Constat confirmé dans le code** (`FormulairePose.tsx` : état `commentaireOuvert`, un seul bouton `setCommentaireOuvert(true)` « ▸ Ajouter un commentaire (facultatif) »). Une fois ouvert, aucun moyen de le refermer.

**Comportement attendu (bascule)** :

```
Fermé :                                       Ouvert :
[▸ Ajouter un commentaire (facultatif)]       [▾ Masquer le commentaire]
                                              ┌────────────────────────────────┐
                                              │ Commentaire (facultatif)       │
                                              │ [________________________]  0/255│
                                              │ Facultatif. N'écris aucune information médicale. │
                                              └────────────────────────────────┘
```

| Cas | Comportement |
|---|---|
| Clic sur le bouton | Alterne ouvert / fermé ; `aria-expanded` et `aria-controls` ; le focus reste sur le bouton |
| On referme **avec du texte saisi** | Le texte est **conservé** (non effacé) ; le bouton devient « ▸ Commentaire ajouté — modifier » avec un repère (point + mot « ajouté », jamais la couleur seule). Rien n'est perdu par un clic malheureux. |
| On referme **sans texte** | Retour à « ▸ Ajouter un commentaire (facultatif) » |
| Envoi | Le texte conservé est **envoyé** même si le champ est replié (le résumé « Commentaire ajouté » le montre) |
| Maladie | Pas de champ (H-22, QR-26) : le bouton n'existe pas, texte « Pas de commentaire pour un arrêt : n'écris aucune information médicale ici. » (existant) |
| Brouillon avec commentaire | Ouvert d'office à la reprise (comportement actuel conservé) |

| | |
|---|---|
| Déjà corrigé ? | **Non** |
| Effort | **S** |
| Recommandation | Bascule + conservation du texte (option « effacer à la fermeture » écartée : perte de saisie). |

### 10.2 Reformulation neutre du message sur le solde

**Constat** : le message actuel (`messages.ts`, solde prévisionnel insuffisant) dit : « Attention : ton solde CP prévisionnel (2 j) est insuffisant pour cette demande (3 j). **Elle risque d'être refusée.** Tu peux réduire la période, choisir un autre type, ou l'envoyer quand même. » Le libellé exact « La RH risque de refuser » n'existe pas dans le code, mais « risque d'être refusée » a le même défaut : il **annonce une décision à la place du valideur** et laisse entendre qu'elle est défavorable. Principe retenu : **dire le fait** (le solde), **rappeler que la décision revient à la personne qui valide**, **proposer les 3 actions**, sans prédire.

**Contrainte métier à respecter** (hypothèse H-04 de `absences.md`) : alerte à la saisie, **contrôle à la validation** (le serveur revérifie le solde, code `solde_insuffisant`/`refuser_solde`). Les formulations ne doivent pas affirmer plus que la règle : je n'invente pas de conséquence ; **question A-05 à rh-metier** : que dit-on exactement des conséquences à la validation ?

| # | Formulation proposée | Remarque |
|---|---|---|
| **N1** | « Ton solde de CP prévisionnel (2 j) est inférieur à la durée demandée (3 j ouvrés). La décision revient à la personne qui valide. Tu peux réduire la période, choisir un autre type, ou envoyer ta demande telle quelle. » | Fait + rôle du valideur + 3 actions. Ton neutre. |
| **N2** *(recommandée)* | « Ton solde de CP prévisionnel (2 j) ne couvre pas cette demande (3 j ouvrés). Le solde sera revérifié au moment de la décision. Tu peux ajuster tes dates, changer de type, ou l'envoyer quand même. » | Ne prédit rien ; reste vrai quelle que soit la règle de validation ; verbe actif pour la personne. |
| **N3** | « Information : ton solde de CP prévisionnel (2 j) est plus court que la durée demandée (3 j ouvrés). Tu peux ajuster ta demande avant de l'envoyer. » | Court ; ne rappelle pas qu'on peut envoyer quand même (le bouton le dit). |
| **N4** | « Il te manque 1 j de CP prévisionnel pour cette demande (3 j ouvrés demandés, 2 j disponibles). Tu peux réduire la période, choisir un autre type, ou l'envoyer quand même. » | Chiffre le manque ; concret ; très lisible. |

Le message de la **décision** (`soldeInsuffisantValidation`, côté valideur) est à relire dans le même esprit (autre message, non reformulé ici : **à faire au même moment**). Style : bandeau « Information » (poudré) plutôt que « Attention » (jaune) si l'équipe veut un ton moins alarmant ; le pictogramme et le mot « Information » portent l'info, pas la couleur.

| | |
|---|---|
| Déjà corrigé ? | **Non** |
| Effort | **S** |
| Recommandation | **N2** ; bandeau « Information ». |

### 10.3 Valideur : « Prénom Nom + rôle » et « envoyé à Marie Dupont (RH référente) »

**Aujourd'hui** : le bouton dit « Envoyer à Adrien » (prénom seul) ; la demande est « chez Adrien FRANCOIS » (badge En attente) ; sans manager actif : « Envoyer au service RH » (`envoyerA`, `libelles` de `ecrans.ts`).

**Ce que « rôle » veut dire** : les exemples de la demande (« Marie Dupont Responsable RH », « Thomas Martin Manager Commercial ») ressemblent à l'**intitulé de poste** du fichier (`intitule_poste`), pas au profil technique (RH_ADMIN, MANAGER). **Question A-02** : on affiche l'intitulé de poste ? (recommandé : c'est lisible pour un non-informaticien ; un RH_ADMIN affiche son intitulé réel).

**Mises en forme proposées** (Prénom + Nom en casse normale, « Marie Dupont », pas « DUPONT » ; rôle après un séparateur) :

```
Formulaire de pose (bouton)       [ Envoyer à Thomas Martin · Manager Commercial ]
                                  (téléphone : « Envoyer à Thomas Martin » + ligne dessous : « Manager Commercial »)

Aide sous le bouton               Ta demande sera examinée par Thomas Martin, Manager Commercial.

Cas « pas de manager » (RH)       Ta demande est envoyée à Marie Dupont (RH référente).

Confirmation (toast)              C'est envoyé ! Ta demande est En attente chez Thomas Martin (Manager Commercial).

Mes demandes (badge)              [◷ En attente]  chez Thomas Martin · Manager Commercial

Détail de la demande              Qui valide : Marie Dupont, Responsable RH
                                  Décision de : Thomas Martin, Manager Commercial — le 17/12/2026

Délégation (remplaçant)           Thomas Martin · Manager Commercial (remplace Adrien Francois jusqu'au 05/01/2027)
```

**« RH référente »** : le texte « envoyé à Marie Dupont (RH référente) » = la personne RH_ADMIN **désignée pour le service** (hypothèse H-10 : table « code service → RH_ADMIN désigné ») ou, en repli (H-12), la personne RH_ADMIN **réellement affectée** ; la demande dit « **ou le nom de la personne réellement affectée** » : il faut donc que le serveur renvoie **le nom de la personne réelle** (et non du désigné théorique) quand une délégation est en cours (le remplaçant). Libellé : « (RH référente) » pour le désigné ; « (remplace Marie Dupont, RH référente) » pour le délégataire.

**⚠ Conflit possible avec QM-02 / D-051 pour une Maladie** : à ma lecture de la maquette `absences.md` (H-05, A-12 « La santé reste chez le RH »), une **Maladie** est prise en compte par le RH_ADMIN désigné et reste **chez le service RH** ; la ligne **QM-02 / D-051** de `decisions.md` (que je n'ai pas pu relire en entier) cadre, à ma connaissance, l'affichage du destinataire d'une Maladie. Je n'invente pas la règle ; **je signale le risque** : nommer « Marie Dupont (RH référente) » sur une demande de Maladie **révèle à celui qui regarde l'écran de la personne (collègue de bureau, tablette partagée) qu'une demande sensible est en cours** ; et le nom d'un valideur est lui-même une information (qui est la RH du service). Deux options à arbitrer (**A-03**) :
- **Option 1 (prudente, recommandée)** : pour une **Maladie**, garder **« envoyé au service RH »** (sans nom), comme aujourd'hui ; pour tous les autres types, nom + rôle.
- **Option 2** : nom partout, y compris Maladie, **seulement dans la vue de la personne concernée**, jamais dans le fil de rappels, ni la bannière, ni l'agenda, ni le `.ics`, ni un toast (qui sont des vues partagées ou plus exposées).

**Autres points d'attention** (à confirmer par rgpd-securite) : (1) afficher l'intitulé de poste du valideur au demandeur est une donnée de la fiche à exposer **minimalement** (ligne de la matrice des droits) ; (2) ne jamais mettre nom et rôle dans le titre de l'onglet ni l'adresse ; (3) **« Marie Dupont » n'est pas dans le fichier fictif** : l'exemple de la demande est illustratif, les noms réels viendront du CSV (règle « aucune donnée réelle »).

| | |
|---|---|
| Déjà corrigé ? | **Non** |
| Effort | **M** (3 écrans + toast + détail ; donnée de rôle à renvoyer par le serveur) |
| Recommandation | Nom + intitulé de poste partout, avec **Option 1** pour la Maladie en attendant l'arbitrage sur QM-02/D-051. |

### 10.4 « Gestion des absences » : Poser un congé · Mes demandes · Solde · Délégations

**Aujourd'hui** : page « Mes absences » (soldes + demandes + brouillons), page « Poser un congé » séparée, « À valider » et « Mes décisions » en onglets (manager, RH), « Détail d'une demande » en page, et **Délégation** dans « Administration ».

**Proposition** : une page **« Gestion des absences »** (entrée de menu « Absences ») :

```
┌ Gestion des absences ────────────────────────────────────  [+ Poser un congé] ┐
│  ┌ Solde ─────────────────────────┐                                            │
│  │ CP 13,4 j       RTT 2,0 j      │   (cartes : toujours visibles, = « Solde ») │
│  └────────────────────────────────┘                                            │
│  [ Mes demandes ]  [ À valider (3) ]  [ Mes décisions ]  [ Délégations ]       │
│  ─────────────────────────────────────────────────────────────────────────── │
│   (contenu de l'onglet)  Clic sur une demande → tiroir « Détail »               │
└─────────────────────────────────────────────────────────────────────────────────┘
Clic sur « + Poser un congé » → tiroir latéral 480 px (plein écran sur téléphone),
  c'est le « fenêtre latérale de 480 px » déjà prévue (absences.md §1).
```

| Zone | Qui la voit | Remarque |
|---|---|---|
| Bouton « + Poser un congé » | Tous, **sauf RH en Vue RH** (10.5) | Remplace la page `/absences/nouvelle` (**−1 page**) |
| Cartes « Solde » (CP, RTT ; « Non applicable » freelance/stagiaire) | Tous | Remplace le bloc « soldes » de « Mes absences » |
| Onglet « Mes demandes » | Tous | À venir et en cours, brouillons, historique 12 mois ; **détail en tiroir** (**−1 page**) |
| Onglet « À valider (n) » | Manager, RH_ADMIN valideur ou délégataire | Pastille dans l'onglet **et** dans l'entrée de menu |
| Onglet « Mes décisions » | Manager, RH_ADMIN | Déjà existant |
| Onglet « Délégations » | **RH_ADMIN désigné** (en Vue RH) | Remplace l'entrée « Délégation (absences) » du groupe « Administration » (**−1 page, −1 entrée de menu**) |

**Questions** : (1) la **demande** dit « Poser un congé · Mes demandes · Solde · Délégations » ; je garde aussi « À valider » et « Mes décisions » car sans elles le manager n'a plus d'endroit où valider (**confirmer, A-04**) ; (2) l'onglet « Délégations » est **réservé au RH_ADMIN désigné** : il n'y a **pas** de délégation pour les managers (H-13) ; il ne doit **pas** apparaître grisé aux autres ; (3) en **Vue RH**, « Mes demandes » et « Solde » ont-ils un sens ? Voir 10.5.

### 10.5 Un RH qui pose son congé depuis la Vue collaborateur

La demande : une personne RH **pose** son congé depuis sa **Vue collaborateur**, jamais depuis la Vue RH.

| Situation | Comportement proposé |
|---|---|
| **Vue RH** : « Gestion des absences » | Pas de bouton « + Poser un congé ». À la place, une carte d'information (texte, pas de Jules) : « Pour poser tes propres congés, passe en Vue collaborateur. » + bouton « Passer en Vue collaborateur » (même action que le menu de profil ; confirmation si un formulaire est modifié, comportement existant M-VUE-07). |
| **Vue RH** : « + Nouveau » | Ne propose que « Importer un fichier » |
| **Vue collaborateur d'un RH** | Menu collaborateur habituel : « Absences » avec « + Poser un congé », « Mes demandes », « Solde ». La demande part chez son valideur habituel (manager, sinon RH référente, règles existantes) |
| **Mes demandes** d'un RH | Accessibles en Vue collaborateur ; **en Vue RH**, l'onglet « À valider » ne contient **jamais sa propre demande** (D-031, déjà appliqué) |
| **Côté serveur** | La règle « un RH ne crée pas ses propres demandes depuis la Vue RH » doit être **contrôlée sur le serveur** (adresse directe, appel direct), pas seulement par un bouton masqué (§5.1 du CDC, CLAUDE.md §3). **À confirmer par rh-metier (règle) et rgpd-securite (droit)** : question **A-04 bis** |
| Après bascule | La bascule recharge la page sur l'accueil de la nouvelle vue (QC-06) : le RH perd le contexte (il doit rouvrir « + Poser un congé ») ; mitigation : le toast « Tu es passé(e) en Vue collaborateur. » propose « Poser un congé » (1 clic) |

| | |
|---|---|
| Déjà corrigé ? | **À vérifier** (je n'ai pas contrôlé si la Vue RH permet de poser) |
| Effort | **M** |
| Recommandation | Comme ci-dessus. Clics pour un RH qui pose un congé : avatar → Vue collaborateur (2) → « + Nouveau » → Poser un congé (2) → dates et envoi (3) = **7** (contre « 4–5 » pour un collaborateur) : c'est le **prix de la règle** demandée ; si l'équipe juge ce coût trop élevé, alternative : « + Nouveau » en Vue RH propose « Poser mon congé (passe en Vue collaborateur) » (−1 clic). |

#### Justification des écrans (section 10)

| Écran / panneau | Pourquoi nécessaire | Pourquoi pas fusionnable | Clics de la tâche principale |
|---|---|---|---|
| Page « Gestion des absences » (4 onglets) | Un seul lieu pour tout ce qui concerne l'absence | Regroupe 4 pages existantes (Mes absences, À valider, Mes décisions, Délégation) | Voir ses demandes : 1 (entrée de menu) |
| Tiroir « Poser un congé » | Formulaire court (2 gestes) sans changer de page | Remplace `/absences/nouvelle` ; la bulle de calcul de Jules reste à côté | Poser un congé : 1 (bouton) + saisie (2 dates) + 1 (envoyer) = **4** |
| Tiroir « Détail d'une demande » | Statut, décideur, annulation | Remplace `/absences/demande/[id]` | Annuler : 2 (ligne, Annuler) |
| Onglet « Délégations » | Créer, voir, révoquer | Réservé au RH_ADMIN désigné : un onglet visible seulement par lui | Déléguer : 2 (onglet, créer) + dates |

---

## 11. (h) Slogan « Trouve-toi un Jules. L'assistant RH sur qui compter. »

**Ce qui est en place** : slogan déjà adopté dans la **charte** (§1) et le **plan** (D-052) pour la **connexion** (24 px « Trouve-toi un Jules. » + 15 px « L'assistant RH sur qui compter. » à 390 px). **À vérifier en ligne** : présence effective à la connexion. **Accueil** : aucun slogan aujourd'hui (Hero « Salut Prénom ! »).

Règle : le slogan **n'est jamais** dans le titre de l'onglet (RJ-10 : titres génériques) ; il ne pousse pas le contenu utile (alertes) vers le bas ; il ne remplace pas le pied de page « Projet M2 SIRH 2026-2027 · données fictives » (RJ-14).

### 11.1 Intégration 1 — Connexion : panneau terracotta (grand slogan)

```
┌───────────────────────────┬──────────────────────────────┐
│ jules.                    │ Content de te revoir          │
│  (arche + Jules coucou)   │ [E-mail professionnel      ]  │
│  « Salut ! Moi c'est Jules »│ [Mot de passe            ]  │
│                           │ [ Se connecter ]              │
│  Trouve-toi un Jules.     │                               │
│  L'assistant RH sur       │                               │
│  qui compter.             │                               │
└───────────────────────────┴──────────────────────────────┘
```
Titre en Bricolage 800 (ligne 1), ligne 2 en 15–18 px poudré ≥ 19 px gras (contraste poudré sur terracotta, charte §2.4). **Existant** : à conserver. Effort S.

### 11.2 Intégration 2 — Accueil : signature sous le Hero

```
┌ JulesHero ─────────────────────────────────────────────────────┐
│ Salut Sophie !                                       (Jules)    │
│ J'ai préparé ta journée : 3 demandes à valider.                │
│ [Voir les demandes (3)] [Poser un congé]                       │
│ ─────────────────────────────────────────────────────────────  │
│ Trouve-toi un Jules. L'assistant RH sur qui compter.           │  ← 13 px, --jules-texte-3
└────────────────────────────────────────────────────────────────┘
```
Avantage : présence constante, discrète, **n'occupe pas** de hauteur utile. Inconvénient : se « lit » mal si répété à chaque connexion (voir intégration 5). Effort S.

### 11.3 Intégration 3 — Sous le logo de la barre latérale (étendue)

```
┌────────────────────┐
│ jules.             │
│ L'assistant RH sur │   ← 12 px ; masqué en rail et replié
│ qui compter.       │
│ [+ Nouveau]        │
```
Avantage : le produit se présente toujours ; **bénéfice de la barre réductible** (disparaît en rail). Inconvénient : la ligne 1 (« Trouve-toi un Jules. ») est un **appel**, il perd son sens dans un menu : on ne garde que la ligne 2. Effort S.

### 11.4 Intégration 4 — Carte de bienvenue (première fois / écran vide)

```
┌─ JulesState (arche) ────────────────────────────────────────────┐
│ (Jules coucou)   Trouve-toi un Jules.                           │
│                  L'assistant RH sur qui compter.                │
│                  Rien à traiter pour l'instant : je te préviens │
│                  dès qu'il y a du nouveau.                      │
└─────────────────────────────────────────────────────────────────┘
```
Utilisation : **accueil sans alerte** (tout est à jour), ce qui évite toute répétition quand il y a du travail. **Aucun état mémorisé** nécessaire (la carte s'affiche selon les **données**, pas selon « déjà vu »). Inconvénient : visible seulement les jours calmes. Effort S.

### 11.5 Intégration 5 — Pied de page / signature de l'application

```
────────────────────────────────────────────────────────────
Trouve-toi un Jules. · Projet M2 SIRH 2026-2027 · données fictives
```
Avantage : ne gêne rien ; **s'ajoute** au pied de page obligatoire (RJ-14). Inconvénient : peu vu. Effort S.

### 11.6 Intégration 6 — En-tête mobile (accueil)

```
┌──────────────────────────────┐
│ (Jules) jules.         (SM)  │
│ L'assistant RH sur qui compter │  ← 12 px, sous le logo, accueil seulement
└──────────────────────────────┘
```
Effort S.

### 11.7 Recommandation

| Écran | Choix |
|---|---|
| Connexion | **1** (grand, existant) |
| Accueil ordinateur | **4** les jours calmes + **5** (pied) ; **2** en option si l'équipe veut une présence constante |
| Barre latérale | **3** (ligne 2 seulement) |
| Accueil téléphone | **6** |

| | |
|---|---|
| Déjà corrigé ? | **Connexion : oui (D-052, à vérifier en ligne). Accueil : non.** |
| Effort | **S** |

---

## 12. Bilan : écrans avant / après et justification de l'ensemble

### 12.1 Nombre de pages distinctes (Vue RH, parcours complet)

| Avant (17 pages) | Après (≈ 9 pages) | Devient |
|---|---|---|
| Accueil | Accueil (avec widget Agenda) | — |
| Mes absences · Poser un congé · Détail d'une demande · À valider · Mes décisions · Délégation (6) | **Gestion des absences** (1 page, 4 onglets) | Poser un congé et Détail = **tiroirs** ; Délégation = **onglet** |
| Agenda | — | **Widget + tiroir** |
| Collaborateurs · Fiche (2) | Collaborateurs · Fiche (2) | Inchangé |
| Moi | — | **Menu de profil** |
| Administration · Import · Suivi · Rapport · Correction · Incohérence (6) | — | **Tiroir « Importer des collaborateurs »** (F3) |
| Connexion, Accès refusé… | idem | — |

**Pages restantes** : Accueil, Gestion des absences, Collaborateurs, Fiche collaborateur (4 pages), plus connexion et pages techniques ; **plus** 5 tiroirs et 2 menus (profil, « + Nouveau »). Réalistement ≈ 9 si l'on garde des adresses profondes pour les tiroirs. (Nombre exact à confirmer à la maquette finale.)

### 12.2 Clics des 5 tâches (avant → après, propositions recommandées)

| Tâche | Avant | Après |
|---|---|---|
| Poser un congé (collaborateur) | 4–5 clics, 1 page | **4** (« + Nouveau » ou bouton) : tiroir, **0 page** |
| Valider une demande (manager) | 2–3, 1 page | **2** (bannière → tiroir de la demande → Valider) : **0 page** si on valide dans le tiroir ; décompte et solde visibles (règle PX-03/RJ-08 conservée) |
| Importer un fichier (RH) | 4 (5 sur téléphone) | **4** mais **depuis n'importe quel écran** ; 0 page ; téléphone : même nombre |
| Trouver un collaborateur | 1–3 | **1** (champ de l'en-tête présent partout) |
| Traiter une incohérence | 4–5, 2 pages | **3**, 0 page |

### 12.3 Impacts transverses

- **Responsive** : tiroirs = **plein écran** sous 1024 px ; barre du bas : 3 à 4 entrées (Accueil, Absences, Collaborateurs/Équipe, + bouton « + »).
- **Accessibilité** : un tiroir est un **dialogue** (focus piégé, Échap, retour du focus à l'élément d'origine, titre annoncé) ; la page derrière n'est pas lue en arrière-plan.
- **Droits** : aucun tiroir ne contourne un contrôle ; chaque contenu de tiroir est **lu côté serveur** avec les mêmes vérifications que la page qu'il remplace ; adresses profondes sans donnée personnelle (RJ-10).
- **Calendrier** : tout cela touche la **navigation, donc tous les écrans** ; voir arbitrage A-01.

---

## 13. Arbitrages dont l'équipe a besoin

| N° | Question | Mon avis |
|---|---|---|
| **A-01** | **Quand** engager ce recadrage ? Le 15/12 demande « application en ligne avec import et connexion ». Le menu et le tiroir d'import changent l'écran que l'on montrera. | Livrer **d'abord** les gains **sans risque** (texte de la vue supprimé, Jules hors de la barre, commentaire, messages neutres, slogan, tableau d'aide, typographie : tout en **S**) ; réserver le menu (B), les tiroirs (F3) et « Gestion des absences » à **après le 15/12**, ou à une seule fusion avant. |
| **A-02** | « Rôle » du valideur = **intitulé de poste** (« Responsable RH ») ou profil (RH_ADMIN) ? | Intitulé de poste. |
| **A-03** | Maladie : nom du valideur affiché ou « service RH » (**conflit possible QM-02/D-051**) ? | Option 1 : « service RH » pour la Maladie. |
| **A-04** | « Gestion des absences » garde-t-elle « À valider » et « Mes décisions » en plus des 4 rubriques demandées ? Et le RH désigné voit-il « Délégations » en Vue RH ? | Oui aux deux. |
| **A-04 bis** | Faire interdire côté serveur la création d'une demande par un RH en Vue RH (rh-metier, rgpd-securite). | Oui : sinon la règle n'est qu'un bouton masqué. |
| **A-05** | Que dit-on, sur le solde insuffisant, de ce qui se passe à la validation ? (rh-metier) | N2 : « le solde sera revérifié au moment de la décision ». |
| **A-06** | Widget Agenda : (a) montrer ses demandes « En attente » à soi ? (b) « Ajouter à mon agenda » seulement pour **ses** événements ? | (a) oui, bordure pointillée + mot « En attente » ; (b) oui. |
| **A-07** | Export : seulement les colonnes **affichées** ou toutes les colonnes **autorisées** ? | Affichées, avec une case pour tout exporter. |
| **A-08** | CSV : séparateur virgule ou point-virgule (Excel français) ? | Point-virgule, UTF-8 avec marque d'ordre des octets. |
| **A-09** | « Dernier rapport » : quel bloc supprimer exactement (bannière d'accueil ou bloc en tête de l'import) ? | Bannière : **à conserver** ; supprimer le bloc de l'écran d'import. |
| **A-10** | Mémoriser dans le navigateur : largeur de la barre, colonnes et largeurs des tableaux : on **garde** ou on **efface** à la déconnexion ? (rgpd-securite) | Garder (préférence sans donnée). |
| **A-11** | Choix du **menu** : A, **B**, C ou D ? | **B** (C en repli). |
| **A-12** | Choix de la **fusion des imports** : F1, F2 ou **F3** ? | **F3** (F1 en repli ; F2 écartée : risque RGPD). |
| **A-13** | Choix du **widget Agenda** : V1 (ordinateur) + V2 (téléphone) ? Lien « bientôt » en texte avec fenêtre explicative ? | Oui. |
| **A-14** | Où poser le **slogan** sur l'accueil (2, 4, 5, 3, 6) ? | 4 + 5 (+ 3 ligne 2 seulement). |

### 13.1 Mes 5 recommandations phares

1. **Un menu court + « + Nouveau » + menu de profil** : 3 entrées par rôle (4 en repli), « Importer » et « Poser un congé » à 2 clics de n'importe où, « Moi » et sélecteur de vue réunis sous l'avatar.
2. **Des tiroirs à la place de pages** (détail d'une demande, décision d'une incohérence, rapport d'import, jour de l'agenda) : 17 pages → ≈ 9 ; « traiter une incohérence » passe de 4–5 clics et 2 pages à 3 clics et 0 page.
3. **Widget Agenda sur l'accueil** (bande de 5 jours sur ordinateur, liste sur téléphone) + « Ajouter à mon agenda » par événement + lien « bientôt » pour Google Agenda, **sans** entrée de menu.
4. **Jules sort de la barre latérale** : confirmations (toast), écrans vides, Hero, cartes ; **jamais** sur incohérences, Maladie, 9-box, salaire.
5. **Lots rapides et sans risque en premier** (texte supprimé, commentaire à bascule, messages neutres, tableau d'aide à 3 colonnes, typographie de « Valeur en cause », slogan) ; les refontes de structure **après** le 15/12.

### 13.2 Points d'attention pour le développeur (après validation)

- Aucun code tant que l'équipe n'a pas arbitré (règle posée par l'équipe, CLAUDE.md §7).
- Les tiroirs sont des **dialogues accessibles** (focus, Échap, titre) ; contenu **toujours lu côté serveur** ; adresses profondes **sans donnée personnelle**.
- Préférences d'affichage en **stockage local** seulement (largeur de barre, colonnes) ; **rien en base** (RJ-01).
- « Absent(e) » pour tout type d'absence dans le widget Agenda ; le type n'est jamais envoyé pour autrui (déjà vrai côté serveur).
- Supprimer proprement : `JulesSidebarTip` et `astucePour()` (ou la rendre inoffensive), constante `VUE.aide`, entrée « Agenda » (menu et barre du bas), page `/moi`, page `/administration` (page-menu), entrées « Import », « Suivi », « Délégation » du menu.
- Mettre à jour les maquettes existantes touchées (`corrections-vues-export.md`, `absences.md`, `import-csv.md`, `plan-refonte-jules.md`) **après** validation, pas avant.
