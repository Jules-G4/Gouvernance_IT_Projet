# Tableau d'avancement unique

> Mis à jour à chaque compte-rendu (D-079). ✅ fait · ◐ en partie · ⬜ non fait · ? non vérifié d'ici (pas d'accès à Vercel ni à Supabase).
> **Déployée** : l'URL de production suit `main` ; le travail récent est sur la branche `claude/wonderful-ride-030mxc` ; **PR n°7 ouverte vers `main`** (V1 gelée, D-089) ; la PR n°4 a été fusionnée le 18/11. Migrations, bucket `cv-candidats` et pré-chargement : **bloqués côté accès Supabase** (D-084) ; l'avancement n'en dépend plus.
> Tests automatiques : **1056 verts** (lint et build verts) au 19/11/2026.

| Fonction | Spécifiée | Codée | Testée | Déployée |
|---|---|---|---|---|
| Connexion et rôles | ✅ | ✅ | ◐ locale + recette ronde 1 | ? |
| Import CSV | ✅ | ✅ | ◐ locale + recette ronde 1 | ? |
| Gestion des collaborateurs (liste, fiche, recherche) | ✅ | ✅ | ◐ locale | ? |
| Corrections, vues, exports Excel et CSV | ✅ | ✅ | ◐ locale | ? |
| Absences et congés | ✅ | ✅ | ◐ locale (114 pas à jouer en ligne) | ? |
| Tableau de bord manager, widget Agenda | ✅ | ✅ | ◐ locale | ? |
| Menu M3, Jules hors menus, slogan, passe UX | ✅ | ✅ | ✅ locale OK (0 bloquante, 0 majeure) | ? |
| Recrutement (module B) | ✅ | ✅ | ◐ locale | ? |
| Talent & Performance (module C) | ✅ | ✅ | ◐ recette locale : 7 anomalies corrigées, à re-tester ; en ligne à jouer | ? |
| Assistant RH sans IA (GTA, Recrutement, Talent) | ✅ | ✅ | ◐ 40 tests dédiés | ? |
| Tableau de bord RH | ⬜ roadmap | ⬜ | ⬜ | ⬜ |
| Passe graphique globale (design system, D-087) | ✅ `design-system.md` | ✅ lots 1 à 6 | ◐ recette visuelle : 8 anomalies corrigées, à re-tester ; captures d'exemple | ? |

## Module C — avancement ≈ 92 %

Restent : recette locale de testeur-qa (en cours), corrections éventuelles, recette en ligne (migrations `20261123000001` et `20261123000002`, pré-chargement des entretiens), captures. Estimation : 4 à 8 heures.

## Roadmap

Voir `docs/produit/roadmap.md`.
