---
name: audit-acces-rgpd
description: "Checklist d'audit des droits d'accès et du RGPD d'une fonctionnalité développée (matrice des droits, RLS Supabase, clé de service jamais côté navigateur, contrôle côté serveur de chaque route et action, mots de passe hachés, journalisation des actions sensibles), avec le gabarit des failles Bloquante / Majeure / Mineure, leur correction et leur cas de test. À utiliser pour tout audit après développement ou pour compléter la matrice des droits d'une nouvelle fonctionnalité. Agent : rgpd-securite."
---

# Audit des accès et du RGPD

## 1. Sources

- Matrice et principes communs P-01 à P-10, définitions des gravités : `docs/rgpd/matrice-droits.md`.
- Fichier RGPD du module concerné : voir `docs/INDEX.md` §2.
- Règles de la fonctionnalité : voir `docs/INDEX.md` §1.
- Code : routes `src/app/**/route.ts`, actions `src/app/**/actions.ts`, contextes serveur et `src/lib/supabase/admin.ts` (voir `docs/INDEX.md` §5), migrations `supabase/migrations/`.

## 2. Checklist (une ligne de résultat par point)

| N° | Point vérifié | Comment |
|---|---|---|
| A1 | Chaque ligne de la matrice pour cette fonctionnalité a un contrôle serveur correspondant | Relier chaque action de la matrice à une fonction serveur ; une action sans fonction = à signaler |
| A2 | Chaque route et chaque action serveur relit **en base** l'identité, le rôle, le statut actif et la vue (P-01 à P-03) | Chercher l'appel au contexte serveur **avant** toute lecture ou écriture |
| A3 | Le périmètre (ligne hiérarchique D-006, offre rattachée, entretien évalué ou évaluateur) est **calculé côté serveur**, jamais pris dans un paramètre du navigateur (P-04) | Suivre chaque identifiant reçu : est-il recoupé avec la base ? |
| A4 | RLS activée sur **toutes** les tables, y compris techniques (P-05) | Lire les migrations ; `tests/rls-authenticated.test.ts` |
| A5 | Clé de service : lue seulement côté serveur, jamais préfixée `NEXT_PUBLIC_`, jamais dans le dépôt, utilisée **après** le contrôle de droit (P-06, D-049) | Chercher `adminServeur(`, `admin(` et l'ordre des appels |
| A6 | Refus neutre, sans donnée, sans révéler l'existence de la ressource (P-07) | Comparer « n'existe pas » et « interdit » |
| A7 | Mots de passe hachés (Supabase Auth), inscription libre désactivée (P-08) | Configuration et code de création de compte |
| A8 | Valeurs affichées comme du texte, y compris dans les PDF et exports (P-09) | Recherche d'injection HTML, formules de tableur |
| A9 | Aucune donnée personnelle dans les journaux techniques (P-10) | `console.*`, messages d'erreur |
| A10 | Actions sensibles tracées : qui, quoi, quand, ancienne et nouvelle valeur (CDC §11) | Tables de journal et fonctions qui y écrivent |
| A11 | Données sensibles : salaire, date de naissance, motif « Maladie », notes d'entretien de recrutement, évaluations, potentiel, 9-box, formulaire signé | Vérifier chacune contre la matrice ; 9-box et évaluations jamais visibles d'un COLLABORATEUR (§8.5) |
| A12 | Durées de conservation affichées et appliquées (candidats : 2 ans, CNIL) | Règles et code de purge |

## 3. Gabarit d'une faille

```markdown
#### F-<MODULE>-nn — <titre en une phrase non technique>
- **Gravité** : Bloquante | Majeure | Mineure (définitions de `matrice-droits.md`)
- **Où** : `chemin/du/fichier.ts` (fonction) — ou « configuration Supabase »
- **Ce qui se passe** : une phrase compréhensible par l'équipe.
- **Principe ou ligne de la matrice non respecté** : P-0x / ligne « … »
- **Correction attendue** : ce que le développeur doit garantir (sans écrire le code).
- **Cas de test pour testeur-qa** : CT-<MODULE>-nn — étant donné …, quand …, alors « Accès refusé. » et aucune donnée.
```

## 4. Où écrire

Ajouter une section **« Audit du JJ/MM/AAAA »** à la fin du fichier RGPD existant du module (`docs/rgpd/<module>.md`), sans rien effacer. Nouveau fichier seulement si le module n'en a pas. Jamais de sous-dossier.

## 5. Compte rendu

Nombre de points conformes / non conformes ; failles par gravité ; questions pour l'équipe (avec recommandation) ; cas CT à transmettre à testeur-qa.
