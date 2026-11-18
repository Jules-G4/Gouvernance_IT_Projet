# SIRH — Projet M2 SIRH 2026-2027 (Gouvernance IT)

> Application SIRH conçue par **vibe coding** : socle **GTA** (temps et absences) + **module B — Recrutement (ATS léger, avec onboarding)** + **module C — Entretiens & performance**.
> Données : ~100 collaborateurs **fictifs** issus du CSV fourni. Aucune donnée réelle.
>
> 🚧 _Squelette : les rubriques marquées « À compléter » sont exigées par le CDC (§11 et annexe B) et doivent être remplies avant l'envoi du **10/01/2027 à 23 h 59**._

## 1. Accès à l'application

| Élément | Valeur |
|---|---|
| **URL publique** | _À compléter (ex. https://….vercel.app)_ |
| Version livrée | _Commit / date de l'envoi du 10/01/2027 (application gelée ensuite)_ |

## 2. Comptes de démonstration (un par rôle)

Mot de passe **commun à tous les comptes** (CDC §4) : `_À compléter par l'équipe_`

| Rôle | Compte (email) | Qui est-ce ? | Pour démontrer |
|---|---|---|---|
| RH_ADMIN | _À compléter_ | _id, poste_ | Import CSV, liste complète, offres, campagnes, 9-box |
| MANAGER | _À compléter_ | _id, poste, taille de l'équipe_ | Validation des absences, Kanban, entretiens |
| COLLABORATEUR | _À compléter_ | _id, poste, manager_ | Demande de CP, refus d'accès à la fiche d'un collègue, signature de l'entretien |

## 3. Stack technique

| Brique | Choix |
|---|---|
| Application | Next.js 16 (TypeScript) — décision D-007 |
| Base de données et authentification | Supabase (PostgreSQL + Supabase Auth, règles d'accès RLS sur toutes les tables) — D-007 |
| Hébergement | Vercel — D-007 (pas encore déployé) |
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

### État du développement de l'import (17/11/2026)

- **Fait** : moteur d'import (conversion Windows-1252 / point-virgule / dates JJ/MM/AAAA, contrôles, rejets, lignes en incohérence, avertissements, correction des 14 intitulés, catégorie, statut actif/inactif, réimport sans écraser les soldes, refus si plus aucun RH_ADMIN actif) ; 88 tests automatisés (`npm test`) ; schéma de base `supabase/migrations/` avec RLS.
- **À faire** : écrans (connexion, import, rapport, incohérences, historiques), services serveur protégés, création des comptes, pré-chargement, déploiement.

### Installation pour les développeurs

1. `npm install`, puis `npm test` (tests du moteur, aucune base nécessaire).
2. Copier `.env.example` en `.env.local` et renseigner les valeurs (jamais commitées).
3. Appliquer `supabase/migrations/*.sql` au projet Supabase (éditeur SQL ou `supabase db push`).
4. `npm run dev`.

## 5. Simplifications réglementaires assumées

| Sujet | Simplification | Référence |
|---|---|---|
| Congés payés | Décompte en **jours ouvrés** au lieu de jours ouvrables | C. trav., art. L3141-3 ; CDC §5.3 |
| _À compléter au fil des règles (`docs/regles/simplifications.md`)_ | | |

## 6. Limites connues

- _À compléter (fonctionnalités partielles, anomalies connues non corrigées, écarts au CDC)._
- Deux modules traités au lieu d'un (décision D-001) : _préciser le niveau de couverture de chacun._

## 7. Documentation du projet

| Document | Contenu |
|---|---|
| `docs/cahier-des-charges.md` | Cahier des charges (référence) |
| `docs/decisions.md` | Décisions de l'équipe et questions ouvertes |
| `docs/journal-prompts.md` | Journal de prompts (livrable L3) |
| `docs/regles/` | Règles de gestion RG-GTA, RG-REC, RG-ENT |
| `docs/rgpd/` | Matrice des droits, données sensibles, journalisation |
| `docs/maquettes/` | Parcours et maquettes |
| `docs/recette/` | Plan de recette, procès-verbaux, anomalies |
| `CLAUDE.md` et `.claude/agents/` | Organisation de l'équipe d'agents IA |

## 8. Équipe

| Membre | Rôle (CDC §2.2) |
|---|---|
| _À compléter_ | Product Owner RH |
| _À compléter_ | Prompt lead |
| _À compléter_ | Responsable recette |
| _À compléter_ | Responsable documentation |
