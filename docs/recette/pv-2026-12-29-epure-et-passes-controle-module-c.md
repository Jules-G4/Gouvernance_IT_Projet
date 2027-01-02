# PV de recette : épure du module C et quatre passes de contrôle (29/12/2026)

Décisions : D-698 (épure), D-699 (créneaux dans la cloche), D-700 (finitions), D-701 (Talents), D-703 (corrections des passes 2 à 4). Aucune règle ni droit modifié.

## Verdict : **Recette OK avec réserves. Pas de « 100 % vert » déclarable.**

Aucun défaut bloquant ou majeur ouvert sur le module C. Tout est en production (PR 501 et 514). Réserves en section 5.

## 1. Contrôle externe par IA de recette (4 passes, lecture seule, production)

| Passe | Anomalies | Corrigées | Notes (clarté / épure / cohérence / élégance) |
|---|---|---|---|
| 1 | 12 (A1 à A12) | 12 | 7,5 / 7,5 / 6,5 / 7,5 |
| 2 | 5 reproductibles (N1 à N5) | 4 (N3 faible laissée ; N4 « à la date prévu » : texte de données de démo) | 8,0 / 7,5 / 7,0 / 7,5 |
| 3 | 2 (N6, N7, faibles) | 2 | 8,5 / 8,0 / 7,7 / 7,8 |
| 4 | 5 (A1 à A5) | 4 (A5 visite guidée de l'accueil : hors module C) | 8,8 / 8,3 / 8,0 / 7,9 |

Comptes : RH_ADMIN, MANAGER, COLLABORATEUR. Tailles : 1280 × 900 et 768 × 1024.

## 2. Tests automatiques

- Vitest module C (`tests/ecrans`, `tests/entretiens`) : 640 tests verts ; `tsc` et lint sans erreur sur le périmètre.
- E2E Playwright, base de production, lecture seule (`E2E_ECRITURE` non défini), 5 fichiers `entretiens-*`, un worker :
  - 13 pouces : 46 réussis, 9 échoués.
  - Tablette : 46 réussis, 9 échoués.
- Les échecs se répartissent ainsi :
  - **Refus de connexion passagers** (redirection vers `/connexion`) : 6 en 13 pouces, 8 en tablette. Chaque test concerné repasse relancé seul. Cause non diagnostiquée (limite de connexions probable).
  - **Tests périmés après l'épure** : 3 en 13 pouces, 1 en tablette. Mis à jour (titre « Talents », « Non positionnés » côté RH renvoyé vers « Potentiel », sélecteurs Service et Évaluateur, textes présents deux fois, phrase retirée avec le bloc « Comment c'est calculé ? »).
- Aucun échec n'a révélé un défaut de l'application.

## 3. Droits (contrôlés côté serveur)

Contournements par URL vérifiés par les E2E qui ont passé : Formulaires, Talents (sous-onglets Potentiel et Départs), Campagnes, Suivi, onglet `mes` en vue de gestion, pour manager et collaborateur. Manager : aucune case cliquable de la matrice des départs ni nom ; 9-box limitée à son équipe. Collaborateur : aucune trace de Talents.
Non rejoué en entier dans le dernier run : les tests de droits touchés par un refus de connexion (relancés seuls, passés).

## 4. Non-régression observée (passe 4)

Accueils des trois rôles, cloche (340 px à 1280, 314 à 340 px à 768), navigation : identiques à la passe 3.

## 5. Réserves et points ouverts

1. Aucun run E2E complet entièrement vert d'un seul tenant (refus de connexion passagers).
2. Point 10 (ligne de cloche pour créneaux proposés ou refusés, D-699) : **non testable en ligne** faute d'entretien avec créneaux ; couvert seulement par Vitest.
3. Sous-onglet Potentiel : contrôlé par l'IA de recette à la passe 4 (compteur, boutons du lot), pas de saisie réelle (lecture seule).
4. A5 : la visite guidée de l'accueil recouvre « Prochaine action » à la première connexion (accueil, hors module C).
5. N3 : recouvrement de 85 px sous la barre d'actions du panneau, gravité faible, ombre en signal.
6. N4 « à la date prévu » : **corrigé et mesuré en production**. Les 150 commentaires en base disent bien « prévue » ; le champ de commentaire du suivi d'objectif (Mes objectifs) coupait le dernier caractère à 1280 px (227 px de large pour 231 px de texte). Il fait 287 px pour 287 px de texte à 1280 px et 374 px pour 374 px à 768 px après la release.
7. Des messages de la page sont présents deux fois dans le HTML (zone d'annonce ou composant partagé), à vérifier hors module C.
8. Les 20 échecs hors module C du run complet (Onboarding, People analytics, navigation, socle) n'ont pas été rejoués.

## 5 bis. Déploiement

- Release `develop` vers `main` du 29/12/2026 : PR 501 (épure, Talents, corrections des passes 2 et 3).
- Corrections des passes 3 et 4, tests E2E mis à jour et PV : PR 509 vers `develop`, puis release PR 514 vers `main` (commit `befd3f04`), build de production prêt le 29/12/2026. Rien d'autre n'était dans cette release.
- Mesure en production après la release (lecture seule, compte collaborateur) : largeur du champ de commentaire du suivi d'objectif égale à celle du texte, à 1280 px comme à 768 px.
- Reste à faire : cinquième passe de l'IA de contrôle sur la production (prompt préparé), à lancer après cette release.
