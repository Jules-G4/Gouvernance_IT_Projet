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
| Recrutement (module B) | ✅ validée (D-081) | ✅ livré | ◐ tests auto, recette QA en cours | ? préversion |
| Entretiens et performance (module C) | Roadmap (D-080) | — | — | — |
| Lots A et B (menu M3, Jules, slogan, widget Agenda, valideur, délégations) | ✅ | ✅ | ◐ locale OK avec réserves, corrections faites | ? préversion |

## Module B — Recrutement (officiel, D-080)

> Spécifiée = règles, droits et maquette rédigés et validés par l équipe (D-081). Code : aucun. Estimations d'ordre de grandeur de l'orchestrateur, à affiner au premier lot.

| Fonction du module B | Spécifiée | Codée | Testée | Déployée |
|---|---|---|---|---|
| Offres d'emploi (RG-REC-01 à 08) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |
| Kanban des candidatures (RG-REC-09 à 16) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |
| Fiche candidat, CV, notes (RG-REC-17 à 22) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |
| Entretiens et calendrier (RG-REC-23 à 27) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |
| Intégré, onboarding, PDF (RG-REC-28 à 34) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |
| Création du collaborateur (D-071, RG-REC-42 à 48) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |
| Statistiques (RG-REC-35 à 39) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |
| Droits, journalisation, jeu de démonstration (RG-REC-40, 41) | ✅ validée | ✅ | ◐ 838 tests auto, 3 majeures corrigées | ? |

- **Avancement global du module B : environ 85 %** (code livré avec 815 tests verts ; reste recette locale, correctifs, recette en ligne, démonstration).
- **Principaux manques** : rien de testé en ligne ; migrations et bucket `cv-candidats` à appliquer ; non fait : alertes d'accueil « n candidatures », modification d'une fiche candidat, export .ics des entretiens (roadmap).
- **Estimation restante** : environ 6 à 10 heures (correctifs de recette, recette en ligne, jeu de démonstration, captures).
