# Contexte commun des agents (à lire en premier, ~2 minutes)

> But : éviter de réexplorer le dépôt à chaque tâche (c'est le premier poste de consommation de tokens). Lis ce fichier, puis seulement ce qui est nécessaire.

## Projet
SIRH « Jules » (Master 2 SIRH 2026-2027), données fictives. Next.js (TypeScript) + Supabase (Postgres, RLS, Auth, Storage) + Vercel. Référence : `docs/cahier-des-charges.md`. Rôles : RH_ADMIN, MANAGER, COLLABORATEUR ; **vue active** (rh / manager / collaborateur) qui plafonne les droits ; contrôle **côté serveur** toujours (rôle + statut + vue) avant toute lecture ; périmètre manager = toute sa ligne (D-006).

## Où lire
- Décisions : `docs/decisions-index.md` (une ligne chacune), puis `grep -n "^| D-0NN" docs/decisions.md` pour une seule ligne. **Ne lis pas decisions.md en entier.**
- Règles : `docs/regles/` (un fichier par module : gta, module-b-recrutement, module-c-entretiens, tableau-de-bord-rh, people-insights, vivier, filtre-candidatures, candidature-interne, export-tableaux, jules-contenu-*). Droits : `docs/rgpd/` (+ `matrice-droits.md`). Maquettes : `docs/maquettes/` (+ `design-system.md`). Recette : `docs/recette/` (+ `demo-en-ligne.md`, `anomalies.md`). Produit : `docs/produit/` (+ `avancement.md`).
- Utilise `grep` sur l'identifiant (RG-xxx, CT-xxx, M-xxx) plutôt que de lire un fichier entier.

## Code (repères)
`src/lib/<module>/` services et règles ; `src/app/(app)/` pages et actions serveur ; `src/components/` interface ; `src/app/theme.css` jetons ; `src/lib/libelles.ts` textes ; `src/lib/assistant/` Jules ; `supabase/migrations/` (21 fichiers, ne jamais modifier une migration existante : en ajouter une, idempotente, RLS, test de double application) ; tests dans `tests/` (vitest, PGlite embarqué).

## Commandes
`npm run lint` · `npm test` (~2 600 tests, plusieurs minutes : lance seulement les fichiers concernés pendant le travail, la suite complète avant le commit final) · `npm run build` · `git pull --rebase --autostash` puis `git push`. Branche : `claude/wonderful-ride-030mxc`.

## Conventions
Tutoiement dans l'interface (messages aux candidats externes en vouvoiement). Couleur jamais seule (icône + texte). Cibles tactiles 44 px. Palette A (indigo), corail réservé à Jules, vert = succès, rouge = danger, ambre = attente. Aucun test supprimé ni affaibli. Aucune donnée réelle, aucun secret dans le dépôt. Journal sans texte libre ni valeur sensible.

## Économie de tokens (obligatoire)
1. Lis ce fichier et l'index, pas les gros documents en entier ; ouvre par plages de lignes (offset/limit) ou grep.
2. N'écris que ce qui est demandé ; pas de captures ni de PV détaillé si la consigne ne le demande pas.
3. Compte rendu final : respecte le nombre de lignes demandé, en langage non technique, sans recopier les documents.
4. Ne relance pas la suite de tests complète à chaque petite modification.
5. Si tu écris dans ton dossier (règles, droits, maquettes, recette, produit), tu peux mettre à jour les fichiers de suivi de ce dossier (simplifications, matrice, anomalies, avancement) sans attendre l'orchestrateur ; `docs/decisions.md` reste réservé à l'orchestrateur.
