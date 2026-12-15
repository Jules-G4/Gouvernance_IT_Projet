# Module C — point d'étape du 15/12/2026

Demande d'Éloïse SCHMIT (15/12/2026) : « un point d'étape sur le module C, voir ce qu'on a mis de côté et réfléchir à d'autres chantiers intéressants ». Document de pilotage : aucune règle n'est créée ici ; chaque chantier proposé passe par le circuit (product-owner → rh-metier → rgpd-securite → ux-ui → validation) avant tout code.

Repères : gel de l'application le **10/01/2027 à 23 h 59** ; soutenance le **13/01/2027**. Il reste **26 jours** avant le gel.

## 1. Ce qui est fait et chargé en prod (Supabase)

| Bloc | État | Remarque |
|---|---|---|
| Campagnes, formulaire, soumission, signature, PDF signé | Fait, recetté | RG-ENT-01 à 22 |
| Formulaires par famille de poste (E-01a) | Fait | 9 familles + générique |
| Objectifs mesurables : chiffre, étapes, qualitatif ; % validé ; historique (E-02) | Fait | Visuel refondu (carte + frise « Historique ») |
| Préparation de l'entretien (E-08) | Fait | PDF refondu : 1 page par entretien, à cocher |
| Plan de succession (E-04) | Fait | **6 postes clés, 14 décisions chargées** (D-474) |
| 9-box et potentiel (RG-ENT-31) | Fait | Au moins 4 personnes par case ; 8 potentiels manquants posés (D-477) |
| Entretien de parcours professionnel | Fait | Campagne 2026 chargée : 24 signés, 22 en cours, 35 à faire (D-477) |
| Mi-année | Fait | Étendue à tous : 40 signés, 42 ouverts (D-477) |
| Créneaux d'entretien : proposer, accepter, refuser avec motif (RG-ENT-71) | Fait, **pas encore déployé** | Quota Vercel atteint |
| Agenda « Programmer l'entretien », conflits avec absences et rendez-vous (RG-ENT-72) | Fait, **pas encore déployé** | RG-ENT-72 reste « Proposée » |
| Historique démo 2025 et 2026, textes cohérents avec le poste (RG-ENT-69) | Fait | 130 entretiens réécrits |
| Cloche : liens vers l'objectif ou l'étape de l'entretien | Fait, pas déployé | |

## 2. Ce qui a été mis de côté (et pourquoi)

| Sujet | Où | Raison | Proposition |
|---|---|---|---|
| Mode de mesure des objectifs types par nature de poste, aligner 1048, 1052, 1055 sur le modèle Ventes (Q-ENT-16a/16b, D-472) | `module-c-entretiens.md` | Attend « A, A » d'Éloïse | **À trancher aujourd'hui** (30 min de code) |
| Tutorat / mise en relation (Q-ENT-13) | idem | « En tête, si on a le temps » | Forme minimale A : suggestion à la RH dans Succession ; après recette |
| Départs dans la succession (Q-ENT-14) | idem | idem | A : badge « départ prévu » issu de la date de fin de contrat, sans nouvelle donnée |
| Onglet « Dispositifs » modifiable par la RH (RG-ENT-57) | idem | Chantier de table + CRUD | Seulement si le temps le permet |
| Pistes de formation fictives (Q-ENT-12) | idem | **Refusé** (module A hors périmètre) | Ne pas rouvrir |
| Jules : FAQ module C | assistant | Seulement avec un « oui » explicite | À proposer après la recette |
| Agenda Google OAuth et e-mail d'invitation `.ics` | mémoire d'équipe | Mis de côté le 01/12 | Après gel, ou jamais |
| Bilan des 8 ans du parcours (A7) | RG-ENT-27 | Hors périmètre | À citer dans les limites connues |
| Parcours : historique signé 2022 à 2025 | Q-ENT-18b | Non chargé (une seule campagne 2026) | Optionnel, faible valeur |

## 3. Dettes à solder avant le gel

1. **Déploiement** : un seul déploiement dès que le quota Vercel se libère (~13 h 10) ; `origin/develop` ne compile plus (`src/lib/assistant/intentions.ts`, ligne de type dupliquée, hors module C) : à corriger par l'équipe concernée avant.
2. **Recette E2E Playwright** : à écrire et lancer sur l'URL publique (13 pouces et tablette) pour créneaux, agenda, parcours, mi-année, succession. Aucun test E2E du module C depuis `entretiens-lot0` et `entretiens-formulaires`.
3. **Docs** : maquettes (`docs/maquettes/module-c-e02-e08-objectifs-preparation.md` : carte d'objectif, frise, agenda), matrice des droits (motif de refus lisible par l'évaluateur seulement ; agenda croisé), PV de recette.
4. **Tests manquants** : rendu de `ProgrammerEntretien`, `lundiDe` et `joursOuvresDeLaSemaine`, liens de cloche avec identifiant ; ajout de 1091 au test de l'historique ; la suite complète n'a pas été relancée depuis les derniers changements (8 tests d'accueil déjà en échec sur `main`, hors module C).
5. **Purge de démonstration** : `succ_purger_demo` existe ; prévoir une purge équivalente pour mi-année et parcours avant la soutenance (jeu de démo à réinitialiser, décision de l'équipe).
6. **Journal de prompts (L3)** : entrées de cette session à compléter par Éloïse (problèmes, prompt affiné, résultat final, apprentissage). Conserver les liens des conversations.

## 4. Chantiers intéressants à ajouter (à challenger par le product-owner)

Classés par valeur pour la soutenance et risque (RGPD, hors CDC, charge).

| # | Idée | Valeur | Risque | Taille |
|---|---|---|---|---|
| 1 | **Cockpit RH « Entretiens »** : une page de pilotage avec taux de réalisation par campagne et service, retards, entretiens sans créneau, objectifs en retard. Réutilise les données déjà chargées | Très forte (le jury voit tout d'un coup) | Faible | Moyenne |
| 2 | **Rappels automatiques** : relance J-7 et J-1 d'un entretien programmé et d'une clôture de campagne dans la cloche (pas d'e-mail) | Forte | Faible | Petite |
| 3 | **Calibration des évaluations** : vue RH qui compare la répartition des notes par manager (écarts de sévérité), sans nom d'évalué | Forte (métier) | Moyen (sensible, accès RH seulement) | Moyenne |
| 4 | **Synthèse d'équipe du manager** : une page « Mon équipe » avec, par personne, prochain entretien, objectifs en retard, dernier parcours (sans potentiel pour respecter RG-ENT-26) | Forte | Faible | Moyenne |
| 5 | **Export PDF du plan de succession** (vue RH) : exigé par le CDC (au moins un PDF lié au module), propre pour la soutenance | Moyenne | Faible | Petite |
| 6 | **Tutorat minimal (Q-ENT-13 A)** et **badge départ prévu (Q-ENT-14 A)** | Moyenne | Faible | Petite |
| 7 | **Objectifs en cascade** : un manager décline un objectif de son propre entretien vers l'équipe | Forte mais hors CDC | Moyen (écart au CDC, validation requise) | Grosse : à écarter avant le gel |

**Recommandation** : 1 (cockpit), 2 (rappels), 5 (PDF succession) puis 4 si le temps le permet. Écarter 7. Ce sont des changements de périmètre ou des nouveaux écrans : validation humaine obligatoire avant tout développement (CLAUDE.md §7).

## 5. Points à trancher par Éloïse

1. Q-ENT-16a/16b : « A, A » pour aligner les mesures d'objectifs ?
2. Quels chantiers du §4 lancer, dans quel ordre ?
3. Faut-il une purge de la démo mi-année et parcours avant la soutenance (et qui l'exécute) ?
