# Tableau d'avancement unique

> Mis à jour à chaque compte-rendu (D-079). ✅ fait · ◐ en partie · ⬜ non fait · ? non vérifié d'ici (pas d'accès à Vercel ni à Supabase).
> **Déployée** : l'URL de production suit `main` ; le travail récent est sur la branche `claude/wonderful-ride-030mxc` ; **PR n°7 ouverte vers `main`** (V1 gelée, D-089) ; la PR n°4 a été fusionnée le 18/11. Migrations, bucket `cv-candidats` et pré-chargement : **bloqués côté accès Supabase** (D-084) ; l'avancement n'en dépend plus.
> Tests automatiques : **1123 verts avant la carte « À faire maintenant », 1285 après** (lint et build verts) au 19/11/2026.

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
| Palier 1 (D-090 : « Offres ouvertes », raccourci « / » et Ctrl+K, barre du bas RH à 5 entrées, « Tout est à jour », vocabulaire « Entretiens », passe 390 px) | ✅ `quick-wins-et-innovation.md` Q2 à Q7 | ✅ 6 étapes, 6 commits ; temps réel (horloge `date -u`) : 13:32 → 13:33, 13:33 → 13:36, 13:36 → 13:37, 13:37 → 13:39, 13:39 → 13:40, 13:40 → 13:50, soit environ 18 min contre 10 h estimées | ◐ tests 1059 → 1075 ; passe visuelle sur pages d'exemple (12 captures `palier1-*.png`) ; contrôle à l'œil sur l'URL publique à faire par l'équipe | ? |
| Priorité 2 (D-090 : 4 mineures du Palier 1, recherche dans les listes d'entretiens, fiche Talent allégée, liste nominative à la clôture d'une offre, campagnes préremplies, modèles de refus à copier) | ✅ `quick-wins-et-innovation.md` V1, V5 à V8 | ✅ 6 étapes, 5 commits sur 6 (étape 0 groupée avec les mineures) ; temps réel (`date -u`) : étape 0 13:51 → 13:54 (3 min), étape 1 13:54 → 13:55 (1 min), étape 2 13:55 → 13:58 (3 min), étape 3 13:58 → 14:00 (2 min), étape 4 14:00 → 14:02 (2 min), étape 5 14:02 → 14:03 (2 min), soit environ 13 min ; « prochain entretien attendu » non fait : aucune règle écrite | ◐ tests 1075 → 1121 ; aucune migration ; contrôle à l'œil à 390 px et sur l'URL publique à faire par l'équipe | ? |
| Carte « À faire maintenant » (D-091 : socle, collaborateur avec fusion du fil « Jules te rappelle », manager, RH, tests rôle × vue × cas, passe visuelle 390, 768 et 1280 px) | ✅ `a-faire-maintenant.md` | ✅ 5 étapes, 4 commits de code + 1 de tests et preuves ; temps réel (`date -u`) : étape 1 15:29 → 15:35, étape 2 15:35 → 15:39, étape 3 15:39 → 15:42, étape 4 15:42 → 15:45, étape 5 15:45 → 15:49, soit environ 20 min contre 15,5 h estimées ; extensions (brouillon, campagne en retard, présélectionné sans entretien) : non faites | ◐ tests 1123 → 1285 ; 9 captures `nba-*.png` ; contrôle à l'œil sur l'URL publique à faire par l'équipe | ? |
| Jules Experience 2.0, niveau 1 (D-094) | ✅ `jules-experience-2.0.md` section K | ✅ 6 étapes. (1) Tutoiement total connexion, import, session, 21:26 à 21:31 UTC (5 min) ; modèles de refus aux candidats conservés au vouvoiement. (2) Slogan en pied de toutes les pages, 21:31 à 21:32 (2 min). (3) Compteurs à zéro silencieux et déconnexion discrète, 21:32 à 21:33 (1 min). (4) /assistant : Jules et bulle d'accueil, 21:33 à 21:34 (1 min). (5) et (6) Éléments bruts et textes provisoires, 21:34 à 21:37 (3 min) : rien dans le code, texte provisoire retiré | ◐ tests 1318 puis 1321 verts ; build bloqué par un travail d'accueil non commité d'un autre lot | ? |
| Accueil copilote (D-094, D-095 : « Bonjour », phrase de Jules, état du jour, « Comment puis-je t'aider ? », visite guidée, tableau manager replié, progression, passe visuelle 390, 768 et 1280 px) | ✅ `accueil-copilote.md` | ✅ 6 étapes, 6 commits ; temps réel (`date -u`) : étape 1 21:28 → 21:38, étape 2 21:38 → 21:40, étape 3 21:40 → 21:43, étape 4 21:43 → 21:44, étape 5 21:44 → 21:46, étape 6 21:46 → 21:54 ; aucune migration, aucune règle ni aucun droit modifié | ◐ tests 1307 → 1387 ; 12 captures `accueil-copilote-*.png` (pages d'exemple, vrais composants) ; contrôle à l'œil sur l'URL publique à faire par l'équipe ; non faits : « Ta prochaine absence », lien « Aller à l'essentiel », pose « tout calme » | ? |
| Corrections de l'accueil copilote (ANO-AC-01, 02, 04, 05, 06, 08, 09) et palette « Sauge & corail » (D-094) | ✅ `jules-experience-2.0.md` direction 1 | ✅ 2 lots. Lot 1 : 7 anomalies corrigées, 03 et 07 laissées, 22:01:00 à 22:02:42 UTC (2 min). Lot 2 : variables de `theme.css` et références de couleur dans 5 feuilles de style, captures avant/après, 22:02:45 à 22:09:00 UTC (6 min) | ◐ à re-tester par testeur-qa ; contrastes mesurés OK, à voir à l'œil en ligne | ? |
| Retours de recette de la V1 (19/11/2026, 5 points ; point 6 salaire à l'embauche : non fait, en attente de la règle de rh-metier) | ✅ demande de l'équipe | ✅ 5 commits. Temps réel (`date -u`) : (1) page « Suivi de campagne » à part 22:15 → 22:17 ; (2) accueil allégé et blocs différenciés, Jules plus visible, un seul exemple, agenda masqué (roadmap) 22:17 → 22:20 ; (4) texte « Projet M2 SIRH… » retiré 22:20 → 22:21 ; (5) liste des onboardings dans Recrutement + coche instantanée 22:21 → 22:24 ; (3) barres d'actions alignées 22:24 → 22:26 ; soit environ 11 min. Mesure de la coche (base simulée à 40 ms par aller-retour) : avant, coche visible après l'enregistrement (4 attentes en série, 204 ms) puis le rechargement complet de la page (243 ms), soit ~450 ms de case grisée ; après, coche visible tout de suite (0 ms d'attente), enregistrement en arrière-plan 163 ms, rechargement 163 ms. Aucune migration, aucun droit modifié | ◐ tests 1388 → 1399 ; aucun test supprimé ; contrôle à l'œil sur l'URL publique (390, 768, 1280 px) à faire par l'équipe | ? |

## Module C — avancement ≈ 92 %

Restent : recette locale de testeur-qa (en cours), corrections éventuelles, recette en ligne (migrations `20261123000001` et `20261123000002`, pré-chargement des entretiens), captures. Estimation : 4 à 8 heures.

## Roadmap

Voir `docs/produit/roadmap.md`.
