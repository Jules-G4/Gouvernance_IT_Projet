# SIRH — Projet M2 SIRH 2026-2027 (Gouvernance IT)
 
> Application SIRH conçue par **vibe coding** : socle **GTA** (temps et absences) + **module B — Recrutement (ATS léger, avec onboarding)** + **module C — Entretiens & performance**.
> Données : ~100 collaborateurs **fictifs** issus du CSV fourni. Aucune donnée réelle.
>
> 🚧 _Squelette : les rubriques marquées « À compléter » sont exigées par le CDC (§11 et annexe B) et doivent être remplies avant l'envoi du **10/01/2027 à 23 h 59**._
 
## 1. Accès à l'application
 
| Élément | Valeur |
|---|---|
| **URL publique** | https://gouvernance-it-projet.vercel.app |
| Version livrée | _Commit / date de l'envoi du 10/01/2027 (application gelée ensuite)_ |
 
## 2. Comptes de démonstration (un par rôle)
 
Mot de passe **commun à tous les comptes** (CDC §4) : `Demo-SIRH-2026!G4`
 
| Rôle | Compte (email) | Qui est-ce ? | Pour démontrer |
|---|---|---|---|
| RH_ADMIN | _À compléter_ | _id, poste_ | Import CSV, liste complète, offres, campagnes, 9-box |
| MANAGER | _À compléter_ | _id, poste, taille de l'équipe_ | Validation des absences, Kanban, entretiens |
| COLLABORATEUR | _À compléter_ | _id, poste, manager_ | Demande de CP, refus d'accès à la fiche d'un collègue, signature de l'entretien |
 
> Les comptes sont créés uniquement par l'application : l'inscription libre et la confirmation par e-mail sont désactivées dans Supabase.
 
## 3. Stack technique
 
| Brique | Choix |
|---|---|
| Application | Next.js 16 (TypeScript) — décision D-007 |
| Base de données et authentification | Supabase (PostgreSQL + Supabase Auth, règles d'accès RLS sur toutes les tables) — D-007 |
| Hébergement | Vercel — D-007 (déployé le 18/11/2026, branche `main`) |
| Génération de PDF | _À compléter_ |
| Outils d'IA utilisés | Claude Code (orchestrateur + 5 sous-agents, voir `CLAUDE.md`) ; _autres outils à compléter_ |
 
> SQLite a été écarté : sur Vercel, il ne conserve pas les données, alors que la persistance est obligatoire (CDC §11).
 
## 4. Procédure d'import du CSV
 
1. Se connecter avec le compte **RH_ADMIN**.
2. _À compléter : menu → bouton d'import → choix du fichier._
3. Lire le **rapport d'import** : lignes importées, lignes rejetées (ligne · colonne · valeur · raison), avertissements, conversions automatiques.
**Format attendu** (CDC §4) : UTF-8, séparateur virgule, en-têtes en ligne 1, dates AAAA-MM-JJ.
**Conversion automatique** (décision D-002) : un fichier en Windows-1252, avec le séparateur `;` ou des dates JJ/MM/AAAA, est **converti** au lieu d'être rejeté, et chaque conversion est signalée dans le rapport.
 
Fichiers fournis :
- `docs/donnees/collaborateurs.csv` : version conforme (données **pré-chargées** sur la version en ligne).
- `docs/donnees/collaborateurs_original_cp1252.csv` : fichier remis d'origine, utile pour tester la conversion.
### État du développement (18/11/2026)
 
- **Fait** : moteur d'import (conversion Windows-1252 / point-virgule / dates JJ/MM/AAAA, contrôles, rejets, lignes en incohérence, avertissements, correction des 14 intitulés, catégorie, statut actif/inactif, réimport sans écraser les soldes, refus si plus aucun RH_ADMIN actif) ; 88 tests automatisés (`npm test`) ; schéma de base `supabase/migrations/` avec RLS, **appliqué sur le projet Supabase** ; **déploiement Vercel en place** (variables d'environnement configurées).
- **Refonte « jules. » (branche `claude/refonte-charte-jules`, 18/11/2026)** : thème unique (`src/app/theme.css`), composants communs et mascotte, fichier unique des libellés (`src/lib/libelles.ts`) ; écrans connexion (Supabase Auth, compte inactif refusé, déconnexion après 30 min sans action, aucun lien « mot de passe oublié »), « Accès refusé », états (chargement, vide, succès, erreur), accueil avec bannières RH_ADMIN, import (dépôt, contrôle immédiat, confirmation, en cours), rapport rouvert depuis l'historique, historique des imports, liste et détail (lecture seule) des incohérences, historique des rejets, badges E-13. Taux saisi avec « % » lu comme un pourcentage (D-045). 89 tests.
- **Limites connues (à lever)** : l'**enregistrement** d'un import et les **décisions** sur les incohérences ne sont pas encore branchés (la base refuse toute écriture directe d'un utilisateur connecté ; il faut l'accès d'écriture côté serveur, clé `SUPABASE_SERVICE_ROLE_KEY` dans Vercel uniquement). Le dépôt d'un fichier s'arrête après les contrôles de type et de taille, sans rien écrire ni simuler. Les **comptes de démonstration** et le **pré-chargement** des 98 collaborateurs ne sont pas encore créés : aucune connexion n'est donc possible pour l'instant. Messages encore au vouvoiement (lot au tutoiement à valider, QJ-01).
- Page interne `/dev/composants` (connexion exigée, absente de la production) : galerie des composants pour la recette visuelle.
- **À faire** : enregistrement de l'import et décisions sur les incohérences, création des comptes, pré-chargement.
### Installation pour les développeurs
 
1. `npm install`, puis `npm test` (tests du moteur, aucune base nécessaire).
2. Copier `.env.example` en `.env.local` et renseigner les valeurs (jamais commitées) :
   - `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase (`https://<id>.supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` : clé publique (`sb_publishable_…`)
   - `SUPABASE_SERVICE_ROLE_KEY` : clé secrète (`sb_secret_…`), **à ne jamais partager**
   - `DEMO_PASSWORD` : mot de passe commun des comptes de démonstration
