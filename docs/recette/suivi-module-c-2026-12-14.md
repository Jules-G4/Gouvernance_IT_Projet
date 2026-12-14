# Module C — tableau de suivi par ID (14/12/2026, fin de soirée)

> Statuts du prompt initial : **À faire · En cours · En test · Terminé**. « Terminé » exige (CLAUDE.md §8) le déploiement, la suite E2E sur l'URL publique et la fusion sur `main` par un membre de l'équipe : **aucun ID n'est donc « Terminé »**. « En test » = codé, tests Vitest/PGlite verts (3921 tests, 359 fichiers), à recetter en ligne par l'équipe. Branch `claude/amazing-mayer-8dc3sr` (PR #423 vers `main`, non fusionnée).

## Corrections (partie A)

| ID | Sujet | Statut | Remarques |
|---|---|---|---|
| C-01, C-14 | Onglet « Mes entretiens » hors vue Collaborateur | En test | Lot 0, RG-ENT-28 ; refus serveur |
| C-02 | Recherche RH | En test | Recherche dans le suivi (Q1 option B) |
| C-03 | Suivi de campagne | En test | Prochaine étape, sans action, pastilles |
| C-04 | Relance des évaluateurs | En test | Sélection d'évaluateurs (RG-ENT-60, migration 160) |
| C-05 | Données de démo 9-box | En test | Migration 60 ; démo souhaits/postes clés/pistes : migration 170 (à jouer sur base de test d'abord) |
| C-06 | Reconduire une campagne | En test | RG-ENT-59 ; calendrier annuel imposé non verrouillé |
| C-07, C-09 | Modifier/annuler ; fiche « Compétences et talent » | En test | Déjà présents, non cassés |
| C-08 | Vérification des liens | En cours | Test E2E écrit, **non exécuté** (Playwright absent de l'environnement) |
| C-11 | Prochaine étape et pastilles côté manager | En test | `ListeEntretiens.tsx` |
| C-12 | Formulaire (sommaire, niveaux 1 à 5, « ce qui manque ») | En test | RG-ENT-32 |
| C-10, C-13, C-16 | Accueil, phrase d'étape, doublon d'offre | Hors module C | Retirés par consigne d'Éloïse (autres modules), à signaler aux équipes concernées |
| C-15 | Carte « Mes entretiens » du collaborateur | À faire | Carte d'action et date limite |
| — | Jules : 4 questions module C | À faire | Seulement avec un « oui » explicite d'Éloïse (module Jules) |
| — | Charte (pastilles, rouge destructif) | En cours | Appliquée sur les écrans touchés ce soir ; passe complète à faire |

## Évolutions (partie B)

| ID | Sujet | Statut | Règles / décisions | Remarques |
|---|---|---|---|---|
| E-01a | Formulaires par famille de postes | En test | RG-ENT-33 à 38, 47 ; D-430 | 10 modèles de départ |
| E-01b | Souhaits structurés | En test | RG-ENT-39, 48 ; D-431, D-442 | Champs progressifs |
| E-01c | Mi-année en point d'étape | En test | RG-ENT-58 (remplace RG-ENT-16) ; D-447 ; migration 150 | |
| E-02a | Objectifs mesurables et % | En test | RG-ENT-40, 41, 43, 45, 46 ; D-433 | « Atteint » à confirmer par le manager : à vérifier (100 % ne passe pas automatiquement) |
| E-02b | Objectifs de l'équipe (manager) | En test | RG-ENT-42 ; D-446 | Tâche « N mises à jour » sur l'accueil non ajoutée (autre module) |
| E-03 | Boîte à outils / pistes | En test | RG-ENT-49, 55 à 57 ; D-443, D-445 ; migration 140 | Catalogue en dur ; onglet « Dispositifs » RH (RG-ENT-57) non codé ; contenus et liens à revérifier |
| E-04 | Plan de succession (RH seule) | En test | RG-ENT-50 à 54 ; D-444 ; migration 130 | N+2 = non, seuil « prêt » 60 % : à confirmer. Audit rgpd-securite formel non rédigé |
| E-05 | Créneaux d'entretien | En test | RG-ENT-62 ; D-452 ; migration 180 | Pas d'API Google Agenda ; pas de proposition en masse |
| E-06 | Entretiens professionnels dus | En test | RG-ENT-27 ; D-428 | Action « Créer une campagne avec ces personnes » à vérifier en ligne |
| E-07 | Auto-évaluation | À faire (spec) | — | Écart au CDC §8.2 : réponse d'Éloïse attendue (option A recommandée) |
| E-08 | Kit de préparation | En test | RG-ENT-44 ; D-449 | Récapitulatif PDF équipe « Préparer mes entretiens » non codé |
| E-09 | Équité des évaluations | En test | RG-ENT-61 ; D-451 | RH seule, seuil 5, écart 0,75 |
| RG-SUG-06 | Matching offres ↔ souhaits (module B, demandé) | En test | D-443 | |

## Migrations à appliquer par Éloïse (dans l'ordre, base de test d'abord)

`20261214000120` (ajout de compétence) → `130` (succession) → `140` (pistes) → `150` (mi-année) → `160` (relance sélective) → `170` (démo fictive) → `180` (créneaux), puis `supabase/controle-migrations.sql`. Dossier : `supabase/migrations/`.

## Reste à faire / en spec

E-07 ; C-15 ; onglet « Dispositifs » RH ; colonne « Pistes retenues » (manager) et « Mes pistes retenues » (collaborateur) ; récapitulatif PDF équipe ; calendrier annuel imposé ; postes clés présélectionnés pour la RH ; FAQ Jules ; passe charte ; E2E exécutés sur l'URL publique en 13 pouces et tablette ; PV de recette ; README (URL, comptes, limites) ; audit RGPD formel ; entrées du journal de prompts (prompts mot pour mot, à reprendre de la conversation ; les champs d'analyse restent à compléter par l'équipe).

## Écart de méthode à connaître

Le prompt initial demandait une branch et une PR **par lot vers `develop`** ; tout est resté sur une seule branch (`claude/amazing-mayer-8dc3sr`, imposée à la session) avec une PR vers `main`. Aucune fusion n'a été faite : l'équipe décide.
