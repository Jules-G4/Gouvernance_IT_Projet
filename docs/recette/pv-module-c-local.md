# PV de recette locale — Module C Entretiens et performance (19/11/2026)

- **Testeur** : testeur-qa (à faire confirmer par un membre de l'équipe) · **Version** : dépôt local, commits `71e7402` à `fded39e` (+ `54ada60`, règles seulement) ; lint et tests rejoués sur HEAD `2224d6b` (assistant Talent & Performance inclus). **Environnement** : local, **sans Supabase ni URL publique**.
- **Références** : D-084 ; `docs/regles/module-c-entretiens.md` (RG-ENT-01 à 20, S-ENT) ; `docs/rgpd/module-c-et-assistant.md` (CT-ENT-01 à 25, majeures C1 à C5) ; CDC §8 ; README.
- **Méthode** : (1) `lint`, `test`, `build` sur une copie propre du commit (`git archive`, hors dépôt) ; (2) rapprochement des tests (PGlite avec les vraies migrations, services réels) avec les RG-ENT et CT-ENT ; (3) relecture du SQL et des services pour les contournements, puis **8 cas supplémentaires exécutés** (`docs/recette/scripts/module-c-contournements.test.ts`, lancés par `vitest.recette.config.mts`) ; (4) `curl` sans session sur l'application construite ; (5) captures Playwright d'écrans **d'exemple** (données fictives) rendus par les vrais composants dans une copie hors dépôt, car aucun écran connecté ne se rend sans base. Les attendus viennent des règles, pas du code.
- **Limites** : aucun écran réel connecté (panneau d'entretien non capturé, il charge ses données par le serveur) ; rien joué en ligne ; les captures montrent les composants avec des données d'exemple, pas la base.

## 1. Verdict : **Recette locale KO** (0 Bloquante, 2 Majeures, 5 Mineures)

- `lint` OK · `test` **986/986** (54 fichiers) sur le commit testé, **1002/1002** (55 fichiers) sur HEAD · `build` OK (routes `/entretiens` et `/entretiens/[id]/pdf`). 102 tests ciblent le module C (SQL 33, services 25, règles 11, démo 7, écrans 10, assistant 16).
- Mes 8 cas supplémentaires : **5 réussis, 3 échoués** (ANO-C1, C2, C3).
- Droits côté serveur : **aucun contournement n'a abouti par l'application** (services). Deux fuites subsistent **en appel direct à l'API de la base** par un RH_ADMIN sur lui-même (ANO-C1, C2). Règle du plan : « KO » tant qu'une Majeure reste ouverte. Si l'équipe juge qu'un droit RGPD cassé est Bloquant, ces deux anomalies le deviennent (gravité à confirmer).
- Sans connexion : `/entretiens`, `/entretiens?onglet=talents`, `/entretiens/<id>/pdf` et une action serveur forgée répondent **307 vers `/connexion`**.

## 2. Couverture par fonction

Légende : **Dépôt** = tests existants ; **QA** = mes cas ; « non » = aucun test.

| Fonction | RG-ENT / CT-ENT | Couverture | Résultat |
|---|---|---|---|
| **Campagnes** : création, doublon de nom, clôture avant début, population, 13 entretiens VENTES (sans 1049, 1051, 1050, 1053, 1054, 1059), double lancement refusé, suivi (8 % = 1/13, retardataires), manager ou collaborateur refusé | 01 à 04, 12 ; CT-ENT-15, 21, 22 | Dépôt : SQL, services, règles | OK |
| **Entretien** : statuts sans retour, qui remplit quoi, notes 1 à 5, 33/33/33 refusé (99 %), 40/30/30 soumis, 2 ou 6 objectifs, « Finalisé » avant « Vu » refusé, signé figé même en direct, PDF (signé seulement, deux dates, mention fictive, sans potentiel) | 05 à 10 ; CT-ENT-05 à 10, 16, 18, 19 | Dépôt : SQL (triggers et contraintes), services, PDF | OK. Voir ANO-C3 (saisie non numérique), ANO-C4 (PDF) |
| **Parcours professionnel et mi-année** | 11, 16 | Dépôt : pas de note ni d'objectif, section refusée, mi-année sans effet sur objectifs et 9-box. Non testé : parcours signé sans effet sur la case | Partielle |
| **Objectifs** : suivi par l'évalué et l'évaluateur d'origine, historique, objectifs figés, clôture par un nouvel annuel, synthèse de ligne | 15 ; CT-ENT-17, 18 ; C1 | Dépôt : SQL et services (1094, 1043, 1091 refusés ; 1046 accepté) | OK |
| **Historique et fiche** : 3 derniers annuels signés avec flèches, aucun potentiel ni case | 17 ; CT-ENT-04 ; C3 | Dépôt : règles, services, démo (2025, 2026) | OK |
| **Talents** : potentiel RH seul (1 à 3, jamais le sien), 9-box (3 colonnes, non positionnés), manager = ligne sans sa case, collaborateur et RH en vue Collaborateur refusés | 18, 19 ; CT-ENT-03, 11 à 14 ; C2 | Dépôt : SQL, services ; QA : RH en vue Manager sans sa case (OK) | OK côté services. **ANO-C2** côté base |
| **Évaluateur** : valideur d'absence, freelance remplacé (1099 par le RH désigné ACHAT), recalcul après changement de manager (non signé seulement), évalué inactif en « Non réalisé — départ » | 04, 14 ; CT-ENT-25 | Dépôt : SQL, services. Non testé : point 4 de RG-ENT-14 (évaluateur devenu évalué) | Partielle |
| **Arrivant converti** | 20 ; CT-ENT-23 | Dépôt : non. **QA : OK** (campagne lancée inchangée, nouvelle campagne +1). Aucune lecture du recrutement dans `src/lib/entretiens` | OK |
| **Journal et traçabilité** : événements sans texte libre ni note, immuable | CT-ENT-20 ; C4 | Dépôt : SQL | OK, sauf **ANO-C2** |
| **Base** : RLS sur les 8 tables, aucune écriture directe, **toutes les fonctions `ent_*` non exécutables par public, anon, authenticated** (QA-C-01 sur le catalogue), `service_role` seul | CT-ENT-02 ; C1 à C5 | Dépôt : partielle ; QA : complète | OK. **ANO-C1** sur la lecture RH |
| **Tableaux par rôle et accueil** : bannières « Votre entretien est prêt à lire », « Entretiens à traiter : n (dont n en retard) », « Objectifs en retard » ; onglets RH (4), manager (4), collaborateur (1) ; **menu : une seule entrée « Entretiens »** (barre latérale et barre basse, 3 rôles, confirmé sur les captures) | 09, 12, 15 | Dépôt : rendu des onglets et du menu. Bannières par rôle et « 2 à traiter » pour 1044 : non testées au rendu | Partielle |
| **Démonstration CDC §8** (1091 lance 13 entretiens, 1046 remplit et soumet, 1042 commente et valide, signé, PDF, 9-box 1091 oui / 1042 refus) | scénario §5 des règles | Dépôt : services bout en bout, plus pré-chargement (2025 et 2026 signés, potentiels) | OK en local |
| **Assistant** (talents, objectifs en retard, entretiens à réaliser, campagnes incomplètes) | CT-AST-07, 08, 11 | Dépôt : 16 tests, refus neutres, soi-même exclu | OK |

### Contournements demandés

| Contournement | Résultat |
|---|---|
| Collaborateur sur l'entretien d'un tiers (adresse ou appel direct, lecture et écriture) | Refus neutre, rien lu ni écrit (dépôt ; QA-C-05 rejoué) |
| Collaborateur ou RH sur sa propre 9-box ou son propre potentiel | Refusé par les services. **Fuite en base** : lecture directe de ses propres lignes d'entretien et du journal (ANO-C1, C2) |
| Manager qui crée une campagne | Refusé, base inchangée |
| Manager de la ligne qui écrit sur un objectif d'un autre | Refusé (1094, 1043, RH) |
| « Finalisé » avant « Vu » ; retour de Soumis à En cours | Refusé (service et contrainte SQL) |
| Modification d'un entretien signé | Refusée, même avec la clé de service (trigger) |
| Évaluations visibles avant « Soumis » | Masquées par le service ; lecture directe refusée à 1042 ; **non masquées au RH évalué** (ANO-C1) |
| Potentiel ou 9-box dans le PDF, l'historique, les listes, l'assistant | Absents (PDF extrait en texte, tests, relecture) |
| Vue forgée, rôle ou auteur dans la requête | Aucune action n'accepte rôle, vue, auteur ou statut ; champs forgés (statut, évaluateur, vu_le, potentiel) ignorés (QA-C-05) |
| RH en vue Collaborateur | Campagnes, 9-box, entretien d'un tiers refusés. Limite : en appel direct à la base, la RLS ne connaît pas la vue |
| Texte libre dans le journal | Absent. Le commentaire d'objectif est conservé dans `historique_objectifs` (lisible par la ligne, par conception RG-ENT-15) |
| Fonctions SQL `ent_*` | Révoquées pour public, anon, authenticated (QA-C-01) |
| Freelance évaluateur | Remplacé par le RH désigné. Écart de texte : ANO-C6 |
| Évaluateur recalculé après changement de manager | OK, non signé seulement ; signé garde son évaluateur |
| Poids ≠ 100 % | Refusé à la soumission, aussi par le trigger en direct |

## 3. Anomalies (7 : 0 Bloquante, 2 Majeures, 5 Mineures)

| N° | Gravité | Constat | Correction proposée (développeur) |
|---|---|---|---|
| ANO-C1 | **Majeure** | RG-ENT-06 et C2 : un RH_ADMIN **évalué** (ex. 1091, évaluateur 1014) lit en appel direct à la base, avec sa session, le bilan et l'évaluation globale de son évaluateur **avant « Soumis »** (policies `entretiens_lecture_rh`, `competences_lecture_rh`, `objectifs_lecture_rh` sans exclusion de soi). Test QA-C-02 échoué. | Ajouter `id_evalue <> moi_actif()` aux trois policies RH (jointure sur `entretiens` pour compétences et objectifs). |
| ANO-C2 | **Majeure** | C2 : le potentiel d'un RH saisi par un autre RH (1095 pour 1091) est lisible par lui dans `journal_entretiens` (`nouvelle_valeur`, `detail = 'collaborateur 1091'`), alors que la table `potentiels` l'exclut. Test QA-C-02 échoué. | Exclure de la policy `journal_entretiens_lecture_rh` les lignes `potentiel_saisi` dont la cible est soi (ou ne plus stocker la valeur lisible). |
| ANO-C3 | Mineure | RG-ENT-07 : une évaluation ou une note non numérique (« abc ») devient `NaN`, donc `null` à l'envoi : la valeur déjà saisie est **effacée sans message** au lieu d'être refusée (`nettoyerSaisie`). Atteignable par appel forgé seulement. | Refuser tout non-entier avec `ENT_NOTE_HORS_BORNES` avant l'appel SQL. |
| ANO-C4 | Mineure | PDF signé (RG-ENT-10) : les intertitres « Évaluateur » et « Personne évaluée » sont **barrés** par le trait du titre ; le titre « Signatures » reste seul en bas de la page 1 ; un mot très long sans espace dépasse la marge (capture `module-c-pdf-entretien-signe.png`). | Décaler le trait des titres de la section 1, forcer le saut de page avant « Signatures », couper les mots longs dans `couper()`. |
| ANO-C5 | Mineure | 390 px : l'onglet Talents (RH) déborde de **113 px** (tableau « Saisir le potentiel » hors du conteneur défilant) et, côté manager, de 100 px ; le bouton « Ouvrir » des listes est coupé au bord droit. | Placer le tableau dans le conteneur `defilant` et réduire les colonnes en mobile. |
| ANO-C6 | Mineure | RG-ENT-04 et S-ENT-03 disent « évaluateur freelance : avertissement visible, pas de blocage » ; le code, le README et le test **remplacent** le freelance par le RH désigné. Écart non consigné dans `docs/decisions.md`. | Aligner RG-ENT-04 et S-ENT-03 sur le code et consigner la décision (rh-metier, équipe). |
| ANO-C7 | Mineure | Tests du dépôt : `expect(nb(1095,"potentiels")).toBe(nb(1095,"potentiels"))` est une tautologie ; RG-ENT-20, RG-ENT-14 point 4, parcours signé sans effet sur la case 9-box, bannières d'accueil par rôle et CT-ENT-24 ne sont pas testés. | Remplacer l'assertion ; reprendre mes cas QA-C-04 et ajouter les quatre autres. |

Aucune anomalie n'est ajoutée à `docs/recette/anomalies.md` (consigne : un seul fichier écrit).

## 4. Reste à jouer **en ligne** (rien n'a été joué sur l'URL publique)

Prérequis : migrations `20261123000001` et `20261123000002` appliquées, pré-chargement « entretiens » lancé, ANO-C1 et C2 corrigées puis re-testées. README : tableau des comptes de démo encore « À compléter ».

- **1091 (RH_ADMIN)** : crée et lance « Entretien annuel 2027 » (VENTES, 04/01 au 31/03/2027) : 13 entretiens, évaluateurs 1043, 1044, 1046, 1094 ; suivi en %, retardataires ; 9-box filtrée VENTES (1052 forte et 3, 1048 au centre, 1047 non positionné) ; saisie du potentiel ; vue Collaborateur : refus. Lecture directe de **ses propres** lignes (ANO-C1, C2) avec la session réelle (script `rls-lecture-directe.sh`).
- **1002 (MANAGER, autre ligne)** : aucune donnée de VENTES ; onglet « À réaliser » vide ; refus sur un entretien de VENTES par adresse et par appel direct.
- **1004 (COLLABORATEUR)** : « Mon entretien » ; notification ; commentaire, « Vu et pris connaissance » ; refus sur l'entretien d'un tiers, sur `/entretiens?onglet=talents`, sur le PDF d'un autre ; menu à une seule entrée.
- **1048 (COLLABORATEUR, talent pré-chargé, évalué par 1043)** : historique 2025 « Atteint », 2026 « Dépasse les attentes ↑ » ; objectifs en retard ; ni case ni potentiel visibles, ni dans le PDF ; après signature de 2027 « Atteint » : 3 lignes (↓).
- **Parcours de démonstration en ligne avec 1046 puis 1042 (si les comptes réels l'exigent, à confirmer)** : 33/33/33 refusé, 40/30/30 soumis, « Finalisé » avant « Vu » refusé, signature, modification refusée, PDF lisible sans reformatage (ANO-C4), affichage 13 pouces et tablette (ANO-C5), persistance après rechargement et après redéploiement.

## 5. Preuves

Captures dans `docs/recette/preuves/` (données d'exemple fictives, composants réels) : `module-c-rh-campagnes-*`, `module-c-rh-talents-*`, `module-c-manager-a_realiser-*`, `module-c-manager-talents-*`, `module-c-collab-mes-*` en `-390.png` et `-bureau-1280.png` ; `module-c-pdf-entretien-signe.png`. Scripts : `docs/recette/scripts/module-c-contournements.test.ts`, `vitest.recette.config.mts`, `module-c-captures.js`, `module-c-pdf.ts`. Même avec « Recette OK », c'est l'équipe qui déclare la fonctionnalité terminée.
