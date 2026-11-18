# Tableau d'avancement unique

> Mis à jour à chaque compte-rendu (D-079). ✅ fait · ◐ en partie · ⬜ non fait · ? non vérifié d'ici (pas d'accès à Vercel ni à Supabase).
> **Déployée** : l'URL de production suit `main` ; le travail récent est sur la branche `claude/wonderful-ride-030mxc` (PR n°4, préversion Vercel), **non fusionné dans `main`**.

| Fonction | Spécifiée | Codée | Testée | Déployée |
|---|---|---|---|---|
| Connexion et rôles | ✅ | ✅ | ◐ locale + recette ronde 1 ; en ligne à jouer | ? (`main` : version ancienne) |
| Import CSV | ✅ | ✅ | ◐ locale + recette ronde 1 ; en ligne à jouer | ? |
| Gestion des collaborateurs (liste, fiche, recherche) | ✅ | ✅ | ◐ locale ; en ligne à jouer | ? préversion |
| Corrections (avertissements, vues, export Excel) | ✅ | ✅ | ⬜ recette locale non faite | ? préversion |
| Absences et congés | ✅ | ✅ | ◐ locale ; en ligne à jouer (114 pas) | ? préversion |
| Tableau de bord manager | ✅ | ✅ | ⬜ | ? préversion |
| Accueil collaborateur (soldes, demandes) | ◐ | ◐ | ⬜ | ? |
| Tableau de bord RH | ⬜ (reporté, roadmap) | ⬜ | ⬜ | ⬜ |
| Recrutement (module B) | ✅ validée (D-081) | ⬜ démarre après lots A et B | ⬜ | ⬜ |
| Entretiens et performance (module C) | Roadmap (D-080) | — | — | — |
| Navigation simplifiée M3, Jules hors menus, widget Agenda | ✅ (D-076, D-078) | ⬜ en cours | ⬜ | ⬜ |

## Module B — Recrutement (officiel, D-080)

> Spécifiée = règles, droits et maquette rédigés et validés par l équipe (D-081). Code : aucun. Estimations d'ordre de grandeur de l'orchestrateur, à affiner au premier lot.

| Fonction du module B | Spécifiée | Codée | Testée | Déployée |
|---|---|---|---|---|
| Offres d'emploi (RG-REC-01 à 08) | ✅ rédigée | ⬜ | ⬜ | ⬜ |
| Kanban des candidatures (RG-REC-09 à 16) | ✅ rédigée | ⬜ | ⬜ | ⬜ |
| Fiche candidat, CV, notes (RG-REC-17 à 22) | ✅ rédigée | ⬜ | ⬜ | ⬜ |
| Entretiens et calendrier (RG-REC-23 à 27) | ✅ rédigée | ⬜ | ⬜ | ⬜ |
| Intégré, onboarding, PDF (RG-REC-28 à 34) | ✅ rédigée | ⬜ | ⬜ | ⬜ |
| Création du collaborateur (D-071, RG-REC-42 à 48) | ✅ rédigée | ⬜ | ⬜ | ⬜ |
| Statistiques (RG-REC-35 à 39) | ✅ rédigée | ⬜ | ⬜ | ⬜ |
| Droits, journalisation, jeu de démonstration (RG-REC-40, 41) | ✅ rédigée | ⬜ | ⬜ | ⬜ |

- **Avancement global du module B : environ 15 %** (spécification rédigée, 0 % de code).
- **Principaux manques** : toute la base de données et le code ; stockage des CV (nouvelle brique Supabase) ; génération du PDF d'onboarding (bibliothèque à choisir) ; validation de la spécification par l'équipe ; revérification juridique des durées de conservation.
- **Estimation restante** : environ **55 à 75 heures de développeur** + 8 à 10 h de recette, soit un volume proche de celui des absences, après les lots A, B et C (environ 40 h).
