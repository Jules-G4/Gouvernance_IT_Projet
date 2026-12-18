# Calendrier commun aux modules — challenge produit (15/12/2026)

Demande d'Éloïse SCHMIT (15/12/2026) : « un chantier pour mettre en place un calendrier commun aux modules, on n'a pas de choses concrètes ». Skill **product-owner** appliqué (étape 0 du circuit). Aucun code, aucune règle créée : en attente de validation humaine (nouvel écran, changement de périmètre, touche aux autres modules).

## 1. Constat (état du code au 15/12/2026)

| Existant | Où | Limite |
|---|---|---|
| Widget « Agenda » de l'accueil : qui est absent cette semaine, `.ics` par absence (D-044, D-048, D-078) | `src/components/accueil/WidgetAgenda.tsx`, service `agenda` (GTA) | **Absences seulement** ; `/agenda` redirige vers l'accueil |
| Calendrier des absences et planning d'équipe | `src/components/absences/Calendrier*.tsx`, `PlanningEquipe.tsx` | Propre au module GTA |
| Événements personnels et calendrier des entretiens de recrutement (D-203) | `src/lib/recrutement/evenements-calendrier*.ts`, table `evenements_calendrier` | Propre au module B, vue RH ou manager seulement |
| Agenda « Programmer l'entretien » croisant absences, autres entretiens et événements (RG-ENT-72) | `src/components/entretiens/ProgrammerEntretien.tsx` | Propre au module C ; lit déjà les trois sources |
| Onboarding : jalons, fin de période d'essai | module B | Aucune vue calendrier |

Conclusion : **trois calendriers partiels qui ne se parlent pas**, et aucune vue unique « ma semaine » ou « ce mois ». C'est le manque concret que le jury verra : l'application a des dates partout (absences, entretiens, clôtures de campagne, onboarding) mais pas d'endroit où les lire ensemble.

## 2. Principe : un besoin utilisateur = une expérience

Besoin : **« qu'est-ce qui m'attend cette semaine et ce mois, tous modules confondus, et puis-je le mettre dans mon agenda ? »**

Proposition : **une seule page « Calendrier »** (`/calendrier`), accessible depuis le widget Agenda de l'accueil (lien « Voir tout le calendrier ») et depuis la cloche, **sans nouvel élément de menu** (on remplace l'ancienne redirection `/agenda`). Vues semaine et mois, filtres par module (puces : Absences, Entretiens, Recrutement, Onboarding), pastille de couleur **et** icône (jamais la couleur seule), export `.ics` d'un événement.

### Contenu par module et par rôle (lecture seule, périmètre calculé côté serveur)

| Source | COLLABORATEUR | MANAGER | RH_ADMIN |
|---|---|---|---|
| Absences validées (GTA) | Les siennes | Sa ligne en « Absent(e) » sans type (RG-GTA-85) | Entreprise, « Absent(e) » |
| Entretiens module C (créneau accepté, clôture de campagne, objectifs à échéance) | Les siens | Ceux de sa ligne qu'il conduit + ses propres | Suivi des campagnes ; jamais le contenu |
| Recrutement (entretiens candidats, événements personnels) | Rien | Offres qui lui sont rattachées + ses événements | Tout, mêmes règles que D-203 |
| Onboarding (jalons, fin de période d'essai) | Sa propre arrivée | Ses nouveaux arrivants | Tous |
| Jours fériés (RG-GTA-52) | Oui | Oui | Oui |

Jamais d'information sensible : pas de motif d'absence, pas de note d'entretien, pas de potentiel, pas de donnée candidat au-delà de ce que la fiche offre déjà.

## 3. Écrans

- **Ajoutés** : 1 (`/calendrier`).
- **Fusionnés / supprimés** : la redirection `/agenda` disparaît ; le widget d'accueil reste (il devient l'aperçu de la semaine).
- **Non touchés** : les calendriers propres à chaque module restent tels quels (aucune régression pour les autres équipes).
- Pourquoi pas fusionné avec un écran existant : le widget d'accueil est un aperçu d'une semaine et d'une seule source ; une vue mois multi-sources y est impossible sans le surcharger (D-078 le veut simple).

## 4. Note /50 (variante recommandée A)

| Critère | /5 |
|---|---|
| Réduction des clics | 4 |
| Simplicité | 4 |
| Valeur utilisateur | 5 |
| Respect du CDC (§11 : alertes visibles, responsive) | 4 |
| Respect RGPD (périmètres serveur, « Absent(e) » seul) | 4 |
| Compatibilité mobile (liste groupée par jour, comme le widget) | 4 |
| Cohérence avec Jules | 4 |
| Cohérence avec le reste du produit | 4 |
| Modernité (Google Agenda, Outlook) | 5 |
| Impact soutenance | 5 |
| **Total** | **43 / 50 : Go** |

Variantes : **B** (enrichir seulement le widget de l'accueil : bandeau semaine multi-sources) 36/50, Go mais ne règle pas la vue mois ; **C** (calendrier du module C seul) 27/50, Go avec réserves : ne répond pas au « commun aux modules ».

## 5. Architecture proposée (pour ne rien écraser chez les autres)

Un **registre de sources** : `src/lib/calendrier-commun/` contient le type `EvenementCommun` (id, module, titre, début, fin, lien, périmètre) et une liste de **fournisseurs**. Chaque module expose une fonction `evenements(ctx, du, au)` qui renvoie ses événements déjà filtrés par ses propres règles de droits.
- Le module C fournit les siens (créneaux, clôtures, échéances d'objectifs) : code à moi, sans conflit.
- Pour GTA, recrutement et onboarding, j'écris des **adaptateurs en lecture seule** qui appellent les services existants **sans les modifier** ; si un service n'expose pas la bonne donnée, la demande remonte à l'équipe concernée plutôt que d'éditer son fichier.
- Pas de nouvelle table, pas de migration : le calendrier **lit** ; l'écriture reste dans chaque module (sauf éventuelle création d'événement personnel, lot 2, qui réutilise `evenements_calendrier`).

## 6. Plan en lots (à valider)

1. **Lot 1** (≈ 1 journée) : type + registre, fournisseurs module C et absences, page `/calendrier` (semaine + mois, filtres, `.ics`), responsive 13 pouces et tablette, tests Vitest (droits des 3 rôles, périmètre, URL modifiée), règle `RG-CAL-xx` à créer **après décision** de l'équipe (nouveau préfixe, donc décision requise).
2. **Lot 2** : fournisseurs recrutement et onboarding, création d'événement personnel depuis le calendrier, lien « Programmer l'entretien » vers l'agenda de RG-ENT-72.
3. **Lot 3 (si temps)** : rappels dans la cloche (J-1) et abonnement `.ics` (écarté en D-048 : à ne pas rouvrir sans décision).

## 7. Points à trancher par l'équipe (validation humaine obligatoire)

1. **Go sur la variante A** (nouvelle page `/calendrier`, lecture seule, lots 1 puis 2) ?
2. **Nouveau préfixe `RG-CAL`** (D-xxx à consigner, CLAUDE.md : un préfixe ne se crée qu'après décision) ou rattacher les règles à RG-GTA ?
3. **Coordination** : qui parmi les autres étudiantes valide que j'ajoute des adaptateurs en lecture seule sur les services GTA, recrutement et onboarding (aucune modification de leurs fichiers) ?
4. Les jours fériés et l'onboarding sont-ils indispensables au lot 1 ? (Recommandation : fériés oui, onboarding lot 2.)

## 8. À transmettre

- **rh-metier** : règles de périmètre par source, définition de « créneau », « échéance », « clôture » à afficher.
- **rgpd-securite** : ligne de matrice « Calendrier commun » ; cas de contournement : collaborateur qui force `?module=recrutement`, manager hors ligne, paramètre `du`/`au` hors bornes 2026-2027.
- **ux-ui** : maquette semaine, mois, mobile ; états vide, chargement, erreur ; libellés tutoyés.
- **qa-e2e** : 3 rôles, 13 pouces et tablette, URL modifiée.

## 9. Complément d'Éloïse (15/12/2026) : un agenda à part, auquel les modules se branchent

« La GTA est à part : il faudrait créer un **agenda à part**, puis on y connecte ce qu'on veut des différents modules. C'est un chantier à part : voir comment on le met en place (Google Calendar, Microsoft, Teams, etc.) ou si on crée notre agenda. »

Ce cadrage **confirme et précise** la variante A : l'agenda est un **module autonome** (propriétaire de ses événements), et GTA, recrutement, module C et onboarding sont de simples **fournisseurs** qui y publient. Aucun module n'est modifié pour lire l'agenda des autres.

### 9.1 Les quatre options

| | Option | Avantages | Limites |
|---|---|---|---|
| **A** | **Notre agenda** (table d'événements propre + registre de fournisseurs + export `.ics`) | Aucune dépendance externe ; démo maîtrisée ; droits contrôlés par nous (RLS, 3 rôles) ; déjà posé en partie (D-048 `.ics`, `evenements_calendrier`, agenda RG-ENT-72) | Pas de synchronisation bidirectionnelle ; il faut le construire |
| **B** | **Google Calendar** (OAuth, API Calendar) | Connu de tous ; notes déjà écrites : `docs/produit/google-agenda-niveau-3.md`, RG-GTA-142 à 148 (statut Proposée, branch `claude/affectionate-pasteur-jp7sd4`) | Écran de consentement OAuth, mode test limité à quelques comptes, jetons à stocker (secret), D-116 l'a mis en « second temps » faute de compte |
| **C** | **Microsoft 365 / Outlook + Teams** (Graph API ; réunion Teams créée avec l'événement) | Réunion visio native pour les entretiens à distance | Inscription d'application Azure, tenant et licences nécessaires, mêmes enjeux de jetons ; aucun compte Microsoft d'équipe aujourd'hui |
| **D** | **Hybride (recommandée)** : A comme source de vérité, un champ **« adresse ou lien visio »** libre (Teams, Meet, salle), l'export `.ics` pour tout agenda, et **connecteurs B et C en second temps** si l'équipe le rouvre | Livre vite la valeur visible, sans risque RGPD ni secret ; les connecteurs viennent se brancher sur le même registre | Pas de « bouton Teams » automatique avant le connecteur C |

### 9.2 Pourquoi D

1. **Gel le 10/01/2027** : B et C demandent des comptes, des secrets et une recette que l'équipe ne peut pas garantir ; A livre en un lot.
2. **RGPD et droits** : sur A, le périmètre est calculé côté serveur avec nos règles (« Absent(e) » seul pour la GTA) ; une synchronisation vers un agenda externe sortirait des données hors de notre contrôle (D-044 : contenu minimal, jamais le motif).
3. **Rejouable en soutenance** : les données fictives s'affichent sans connexion tierce.
4. **Réversibilité** : le registre de fournisseurs est le même quelle que soit la suite ; Google ou Microsoft viennent après sans toucher aux modules.

### 9.3 Découpage proposé de ce chantier

| Lot | Contenu | Dépend de |
|---|---|---|
| **L1** | Module Agenda : type `EvenementAgenda`, registre de fournisseurs, page `/calendrier` (semaine, mois, filtres), fournisseurs **module C** et **GTA** (lecture seule, adaptateur) | Décisions 1 à 3 du §7 |
| **L2** | Événements propres à l'agenda (réunion, rappel) + lien visio libre ; fournisseurs recrutement et onboarding ; « Programmer l'entretien » publie dans l'agenda | L1 |
| **L3** | Export `.ics` de la semaine et du mois (pas d'abonnement, D-048) ; rappels dans la cloche | L2 |
| **L4 (second temps, D-116)** | Connecteur Google (OAuth niveau 3) et/ou Microsoft Graph + Teams | Comptes de test, validation équipe, secrets en variables d'environnement |

### 9.4 À trancher en plus du §7

5. Option **D** retenue (agenda propre d'abord, connecteurs en second temps) ?
6. Faut-il **réouvrir D-116** pour le seul lot L4 si l'équipe veut une démo Google ou Teams avant le gel ? (Recommandation : non ; documenter la piste dans les limites connues du rapport.)
7. Qui possède le module Agenda (autre équipe que moi) afin que l'ajout des adaptateurs GTA se fasse sans conflit ?
