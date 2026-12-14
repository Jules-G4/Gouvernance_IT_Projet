# Architecture du SIRH « Jules »

> Carte du code pour un développeur ou un LLM qui arrive sur le dépôt. À lire avant de modifier le code.
> Stack : Next.js 16 (App Router, TypeScript strict, React 19) · Supabase (PostgreSQL, Auth, RLS, Storage) · Vercel (hébergement, tâche planifiée) · Vitest (unitaires) · Playwright (E2E).

## 1. Principe : contrôle côté serveur, en couches

Toute donnée personnelle passe par une chaîne fixe. Le navigateur n'envoie que **ses choix** ; identité, rôle, vue, périmètre, durées, soldes et statuts sont **toujours relus ou recalculés sur le serveur**.

```
Navigateur (composant client)
  │  envoie uniquement les choix (type, dates, motif…)
  ▼
src/app/(app)/<domaine>/actions.ts     « use server » : récupère le contexte, appelle un service, mappe les erreurs
  ▼
src/lib/<domaine>/adaptateurs.ts       SERVEUR UNIQUEMENT : session, rôle relu en base, client Supabase, dépôt de données
  ▼
src/lib/<domaine>/services.ts          contrôles dans un ordre fixe, puis lecture/écriture. Sans Next.js ni Supabase (injection) → testable
  ▼
src/lib/<domaine>/regles.ts            calculs métier purs (jours ouvrés, soldes, poids des objectifs…), testés unitairement
  ▼
Supabase : fonctions SQL (statut + solde + trace en une seule opération) + RLS sur toutes les tables (défense en profondeur)
```

Ordre des contrôles d'un service (ex. `src/lib/absences/services.ts`) : 1. personne connectée et **active**, rôle lu en base ; 2. structure de l'organisation chargée ; 3. droit recalculé (valideur, ligne hiérarchique, vue) ; 4. sinon **refus neutre** (ne dit pas si la ressource existe) ; 5. seulement ensuite, lecture ou écriture.

## 2. Arborescence utile

| Chemin | Rôle |
|---|---|
| `src/proxy.ts` | Exécuté avant chaque page : rafraîchit la session, renvoie un visiteur non connecté vers `/connexion`, déconnecte après 30 min d'inactivité. Ne décide **pas** du rôle. |
| `src/lib/session.ts` | `lireSession()`, `rhAdminActif()` : rôle et statut actif relus dans la table des collaborateurs à chaque demande. |
| `src/lib/refus.ts` | Garde des pages réservées au RH_ADMIN (`rhAdminOuRefus`). |
| `src/lib/supabase/serveur.ts` | Client avec la session de la personne : **toutes les lectures**, RLS appliquée. |
| `src/lib/supabase/admin.ts` | Client clé de service. **Uniquement après** les contrôles du service. Jamais dans le navigateur. |
| `src/lib/libelles*.ts` | **Tous les textes de l'interface** (tutoiement, D-094). Un texte affiché vient d'ici, pas d'un composant. |
| `src/app/(app)/…` | Pages connectées (coquille `layout.tsx`). Une page = garde serveur → service → composant. |
| `src/app/connexion`, `src/app/deconnexion` | Seules pages publiques. |
| `src/app/api/cron/vivier-purge` | Tâche planifiée Vercel (`vercel.json`), protégée par `CRON_SECRET`. |
| `src/components/<domaine>/` | Composants d'affichage. **Aucune règle métier** ici. |
| `src/components/ui/` | Composants communs (`base.tsx` : `Bouton`, `Champ`, `Carte`… ; `TableauInteractif`). |
| `supabase/migrations/` | Schéma, RLS, fonctions SQL, données de démo. Idempotentes, à appliquer dans l'ordre. |
| `supabase/controle-migrations.sql` | Contrôle en lecture seule : la base est-elle à jour ? (procédure dans le README) |
| `scripts/precharger*.ts` | Pré-chargement des données de démo (workflow GitHub Actions manuel). |
| `tests/*.test.ts(x)` | Vitest : règles, services (avec le CSV fictif), fonctions SQL sur une base embarquée (PGlite). |
| `tests/e2e/*.spec.ts` | Playwright : parcours réels dans le navigateur (skill `qa-e2e`). |

## 3. Domaines

| Domaine | `src/lib/…` | Pages `src/app/(app)/…` | Règles | Droits |
|---|---|---|---|---|
| Import CSV | `import/` (`moteur.ts` = contrôles et conversions) | `imports`, `administration/import` | `docs/regles/import-csv.md` (RG-GTA) | `docs/rgpd/import-csv.md` |
| Collaborateurs | `collaborateurs/` (`acces.ts` = périmètre) | `collaborateurs`, `collaborateurs/[id]` | `docs/regles/gta.md` | `docs/rgpd/matrice-droits.md` |
| Absences et congés | `absences/` (`calendrier.ts` = jours ouvrés et fériés, `valideur.ts`) | `absences/*` | `docs/regles/gta.md` | `docs/rgpd/absences.md` |
| Tableau de bord manager | `tableau-de-bord/` | `tableau-de-bord` | `docs/regles/tableau-de-bord-manager.md` | `docs/rgpd/tableau-de-bord-manager.md` |
| Recrutement (module B) | `recrutement/` (offres, candidats, onboarding, PDF, vivier, candidature interne) | `recrutement/*` | `docs/regles/module-b-recrutement.md` (RG-REC), `vivier.md`, `candidature-interne.md` | `docs/rgpd/module-b-recrutement.md` |
| Entretiens (module C) | `entretiens/` (campagnes, entretien, objectifs, signature, talents/9-box, PDF) | `entretiens/*` | `docs/regles/module-c-entretiens.md` (RG-ENT) | `docs/rgpd/module-c-et-assistant.md` |
| Assistant Jules | `assistant/` (intentions par mots-clés, **sans IA générative**) | `assistant`, tiroir dans la coquille | `docs/regles/jules-contenu-process.md` | `docs/rgpd/module-c-et-assistant.md` |
| Pilotage RH | `tableau-de-bord-rh/`, `people-insights/` | `tableau-de-bord-rh`, `people-insights` | `tableau-de-bord-rh.md`, `people-insights.md` | `people-insights.md` ; tableau de bord RH dans `matrice-droits.md` |
| Exports | `export/` (CSV, XLSX maison) ; PDF dans `recrutement/pdf.ts`, `entretiens/pdf.ts` | `export/actions.ts`, routes `…/pdf/route.ts` | `export-tableaux.md` | `export-tableaux.md` |

## 4. Conventions (obligatoires pour toute modification)

1. **Une règle métier = une fonction pure** dans `regles.ts` (ou un fichier dédié du domaine), avec un test Vitest qui cite la règle (`// RG-GTA-07`). Jamais de calcul métier dans un composant ou une page.
2. **En-tête de fichier** : un commentaire qui dit le rôle du fichier et les règles ou décisions couvertes (`RG-xx`, `D-xxx`). C'est ce qui permet à un LLM de retrouver la spécification depuis le code.
3. **Aucune donnée d'identité venant du navigateur** : une action serveur reçoit des choix, jamais un identifiant de personne qui déciderait d'un droit.
4. **Écritures sensibles en une seule opération SQL** (statut + solde + trace dans une fonction de base), appelée par le client de service après les contrôles.
5. **Toute nouvelle table** : RLS activée dans la migration, objets ajoutés à `supabase/controle-migrations.sql`.
6. **Textes** dans `src/lib/libelles*.ts` ; refus toujours via `AccesRefuse` (même page pour toute ressource refusée).
7. **Tests** : `npm test` (unitaires) et `npm run lint` (`tsc --noEmit`) verts avant chaque commit ; `npm run test:e2e` sur la version en ligne avant de déclarer une fonctionnalité terminée.
8. **Secrets** : uniquement en variables d'environnement (`.env.example` liste les noms, sans valeur).

### Écrans jumeaux (D-414)

Deux écrans qui répondent au même besoin (liste d'arrivées / de départs, offres / candidats…) ont **la même structure et les mêmes composants** : `EnTetePage`, onglets, `ListeATraiter` (titre « À faire », repliable), barre de recherche + statut + « Filtrer » (`filtreListe`, filtre porté par l'URL), `Tableau` (en-tête commun), `Badge` pour les statuts, `<progress>` pour l'avancement, `EtatVide`. Aucune liste en `<ul>` maison ni carte isolée pour une liste de personnes. Modèle de référence : `src/app/(app)/onboarding/page.tsx`. Un nouvel écran copie le modèle avant d'inventer.

## 5. Commandes

```bash
npm ci
```

```bash
npm test
```

```bash
npm run lint
```

```bash
E2E_MOT_DE_PASSE='<mot de passe du README>' npm run test:e2e
```

Variables d'environnement : voir `.env.example` (Supabase URL et clé publique, clé de service serveur, mot de passe de démo, `CRON_SECRET`).
