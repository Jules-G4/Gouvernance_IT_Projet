# Tri du journal de prompts (D-127)

> Document interne, **à ne pas rendre**. Il explique comment `docs/journal-prompts-rendu.md` (version à rendre) est tiré de `docs/journal-prompts.md` (journal source, complet, jamais réécrit).

## Règle de tri

- **Retenue** : prompt qui montre une décision, un arbitrage métier, une correction de l'IA, une évolution de méthode, ou une erreur **suivie de sa correction**.
- **Écartée** : bruit (micro-validation sans contenu, doublon d'une entrée retenue, échange purement technique sans décision).
- Les erreurs corrigées sont **gardées volontairement** : CDC §12, « un journal rédigé a posteriori pour la forme est détectable (absence d'erreurs et de dérives) » et noté **0/4**. La grille évalue « analyse critique présente, progression visible de la qualité des prompts ».
- Les entrées retenues sont copiées **mot pour mot** ; seule la numérotation change.

## Correspondance

| Rendu | Source | Titre | Verdict | Raison |
|---|---|---|---|---|
| 01 | 01 | Mise en place de l'équipe d'agents IA dans le dépôt | Retenue | Point de départ de la méthode (cadrage, rôles, circuit) |
| 02 | 02 | Arbitrage des ambiguïtés du cahier des charges | Retenue | Lecture critique du CDC (deux modules, encodage du CSV) |
| 03 | 03 | Validation de la stack et lancement du circuit de l'import | Retenue | Bonne pratique : « ne modifie aucun fichier avant mon accord » |
| 04 | 04 | Arbitrage par le PO RH des propositions de rh-metier | Retenue | Correction métier de l'IA (RH désigné et non n'importe quel RH_ADMIN) |
| — | 05 | Fin de l'arbitrage Q-01 à Q-03 | Écartée | Micro-validations (« option A », « ok ») ; décisions reprises par 04 et 07 |
| — | 06 | Validation des recommandations restantes | Écartée | Micro-validation |
| 05 | 07 | Arbitrage de Q-05 et exigence mobile | Retenue | Ajout d'une exigence (affichage mobile) absente des propositions de l'IA |
| — | 08 | Validation des 14 nouveaux points | Écartée | « recommandations retenues » : aucune analyse |
| — | 09 | Validation de la spécification de l'import | Écartée | « ok pour tout » : aucune analyse |
| 06 | 10 | Nouvelle direction artistique « jules. » | Retenue | Prompt structuré avec références, changement de direction |
| 07 | 11 | Arbitrage du plan de refonte, de l'IA, de l'agenda | Retenue | Choix sur l'usage de l'IA dans le produit avant le rendu |
| — | 12 | Choix du niveau Google Agenda | Écartée | Choix mineur, reporté |
| — | 13 | Clé serveur, pré-chargement et prévisualisations | Écartée | Incident technique de connexion, repris et tranché dans 14 |
| 08 | 14 | Validation de la spécification des absences | Retenue | Validation humaine d'une spécification GTA centrale |
| 09 | 15 | Reprise après le travail de l'autre compte | Retenue | Erreur corrigée : migration non appliquée, reprise du fil entre deux sessions |
| 10 | 16 | Rectifications du premier rendu | Retenue | Critique détaillée du premier rendu (14 corrections) |
| 11 | 17 | Priorité du jour : GTA, corrections et fiches de poste | Retenue | **Contre-exemple assumé** : prompt vague, à comparer aux prompts structurés de 20 et 21 (progression) |
| 12 | 18 | Conversion du candidat en collaborateur | Retenue | Contestation argumentée d'une recommandation de l'IA |
| — | 19 | Reprise après limite d'usage | Écartée | Prompt dupliqué, récapitulatif ; la création du Product Owner est reprise par 20 |
| 13 | 20 | Recadrage produit, priorité absolue | Retenue | Recadrage stratégique (moins d'écrans, notation /50) |
| 14 | 21 | Changement de phase : passage en livraison | Retenue | Pilotage du rythme et du format des comptes rendus |
| 15 | 22 | Arbitrages de livraison | Retenue | Arbitrages de périmètre et de priorités |
| 16 | 23 | Validation du module B | Retenue | Validation humaine d'un module complet |
| 17 | 24 | Priorité à la validation en ligne | Retenue | Gestion d'un blocage (accès Supabase) |
| 18 | 25 | Revue produit et UX avant validation en ligne | Retenue | Revue critique de 7 irritants, sans nouvelle fonctionnalité |
| — | 26 | Passage aux skills, recette E2E et tri du journal | **À arbitrer par l'équipe** | Changement de méthode important ; le prompt contient la demande de tri initiale, à juger par l'équipe |
| — | 27 | Workflow git : branch develop et nommage feature/fix/chore | **À arbitrer par l'équipe** | Correction de méthode après un retour externe (consultante) ; bon candidat pour atteindre 20 entrées |

## Écart aux exigences du CDC §12 (au 29/11/2026)

| Exigence | État du rendu | Action |
|---|---|---|
| ≥ 20 entrées | **18** | Ajouter au moins 2 entrées significatives (les prochaines sessions, ou l'entrée 26) |
| ≥ 2 entrées par semaine de développement | Toutes datées S1 (17 au 19/11) | Journaliser au moins 2 prompts par semaine en S2 à S8 |
| ≥ 4 entrées par membre (champ « Auteur ») | Entrées 1 à 15 signées « Équipe 4 » ou « à préciser » ; membres 2 et 3 : 0 | Préciser l'auteur réel de chaque entrée ; chaque membre doit avoir écrit au moins 4 prompts |
| Analyse critique présente | **Les 4 champs humains sont vides partout** | L'équipe rédige « Problèmes identifiés », « Prompt affiné », « Résultat final », « Apprentissage » |

Le rendu sera régénéré à partir du journal source avant l'envoi du 10/01/2027, avec la même règle de tri.

## Tri des entrées 26 à 66 (VALIDÉ par l'équipe le 02/12/2026, D-192)

> Proposition préparée par la session principale, d'après les titres et les « Résultat brut » des entrées, puis **validée telle quelle par l'équipe le 02/12/2026** (D-192). Même règle de tri que ci-dessus. Les entrées retenues sont reprises dans `journal-prompts-rendu.md` : source 26, 27, 28, 30, 31, 33, 36, 43, 53, 55, 59, 61, 62, 63, 64, 65 = rendu 19 à 34, dans cet ordre. Les entrées 26 et 27 n'ont toujours pas d'auteur (à préciser avant le rendu). Le journal sera encore complété : Marie-Lou SIMON va envoyer d'autres prompts de correction du GTA.

| Source | Titre | Auteur | Verdict | Raison |
|---|---|---|---|---|
| 26 | Passage aux skills, recette E2E et tri du jour | à préciser | Retenue | Changement de méthode important |
| 27 | Workflow git : branch develop | à préciser | Retenue | Correction de méthode après un retour externe |
| 28 | Revue du module C | Elsa PAYAN | Retenue | Revue critique, propositions P1 à P6 à décider |
| 29 | Contrôle des migrations en lecture seule | Elsa PAYAN | Écartée | Échange technique (HTTP 401), repris par l'entrée 30 |
| 30 | Correction du script de contrôle, build, déploiement | Elsa PAYAN | Retenue | **Erreur suivie d'une correction** (contrôle des contraintes) |
| 31 | Page carrière inaccessible : diagnostic | Elsa PAYAN | Retenue | **Erreur diagnostiquée** : code absent de `develop` et de `main` |
| 32 | Préparation de la recette en ligne du site carrière | Elsa PAYAN | Écartée | Préparatif sans décision |
| 33 | Recrutement : retours de recette du 01/12 | Elsa PAYAN | Retenue | Questions posées avant le code, réponses de l'équipe |
| 34, 35 | Accueil : lots 1 à 3 | Elsa PAYAN | Écartée | Retouches d'affichage en série |
| 36 | Tableaux de bord : couleurs et filtres | Elsa PAYAN | Retenue | Règle validée après mise en ligne (D-144) |
| 37 à 42 | Accueil manager, demandes, stories, retouches | Elsa PAYAN | Écartée | Retouches d'affichage, doublons entre elles |
| 43 | Tableau de bord RH : tuiles inutiles | Elsa PAYAN | Retenue | Interprétation de l'IA d'une consigne vague, règle proposée puis arbitrée (D-155) |
| 44 à 52 | Effectifs, offres, Kanban, site carrière, fiche | Elsa PAYAN | Écartée | Retouches d'interface et de libellés |
| 53 | Fiche : volets cassés | Elsa PAYAN | Retenue | **Erreur non vue par les tests** de la livraison précédente, puis corrigée |
| 54 | Fiche, paramètres, états vides | Elsa PAYAN | Écartée | Retouches |
| 55 | Offres suggérées : exclure celles que le manager recrute | Elsa PAYAN | Retenue | Règle métier ajoutée avec test (D-173) |
| 56 à 58, 60 | Fiche candidat, Kanban, matching, tri | Elsa PAYAN | Écartée | Retouches d'interface (le matching est repris par 59 et 61) |
| 59 | Recette de la preview | Elsa PAYAN | Retenue | Retour de recette suivi de corrections (D-180) |
| 61 | Matching sur le CV, tri en trois volets | Elsa PAYAN | Retenue | Changement de principe : matching sur le CV (D-188, D-189) |
| 62 | Correction du GTA : cadrage | Marie-Lou SIMON | Retenue | Cadrage d'une recette rédigée par une autre personne, sans perdre l'existant |
| 63 | Régime de temps de travail | Marie-Lou SIMON | Retenue | Arbitrage métier : forfait jours pour tous, idée gardée pour plus tard |
| 64 | Chantiers GTA, arbitrages RH, migrations | Marie-Lou SIMON | Retenue | Arbitrages RH et règles de conservation (2 ans après le départ) |
| 65 | Télétravail, réserve, paternité | Marie-Lou SIMON | Retenue | Décisions sur le télétravail et mise de côté des repos compensateurs |
| 66 | Deux onglets, release, Supabase et Vercel | Marie-Lou SIMON | Écartée | Pilotage opérationnel (fusions, migrations), peu d'analyse |

### Effet sur les exigences du §12 (rendu au 02/12/2026)

| Exigence | Avant | Après |
|---|---|---|
| ≥ 20 entrées | 18 | **34** (18 + 16) |
| ≥ 2 entrées par semaine de développement | S1 seulement | S1 : 18, S2 (24 au 30/11) : 5, S3 (01 au 07/12) : 11 |
| ≥ 4 entrées par membre | Éloïse SCHMIT 9, Elsa PAYAN 9, Marie-Lou SIMON 0 | Éloïse SCHMIT 9, Elsa PAYAN 19, **Marie-Lou SIMON 4** (+ 2 entrées sans auteur) |
| Erreurs suivies d'une correction gardées | entrées 09, 11 | + 30, 31, 53, 59 |

Reste à faire par l'équipe : l'auteur des entrées 26 et 27, et **les quatre champs d'analyse à rédiger à la main** (« Problèmes identifiés », « Prompt affiné », « Résultat final », « Apprentissage ») : ils sont vides partout, et c'est eux que le jury note.

## Ajout du 16/12/2026 : retours GTA de Marie-Lou (demandé par Éloïse SCHMIT)

Entrées copiées **mot pour mot** du journal source, seule la numérotation change : source 112, 113, 115, 116 = rendu 35 à 38. La source 114 (navigation ajoutée par ChatGPT, Elsa PAYAN) n'est pas reprise.

| Rendu | Source | Titre | Date | Auteur indiqué |
|---|---|---|---|---|
| 35 | 112 | GTA, deuxième vague de retours de Marie-Lou | 14/12 | Marie-Lou SIMON (retours transmis par Elsa PAYAN) |
| 36 | 113 | GTA, quatrième vague et récapitulatif de la réglementation | 14/12 | Marie-Lou SIMON (auteur précisé par Elsa le 15/12) |
| 37 | 115 | GTA, cinquième vague (Mes absences en un seul écran) | 15/12 | Marie-Lou SIMON (auteur confirmé par Elsa) |
| 38 | 116 | GTA, sixième vague (panneau fusionné, légende, menu « Autre motif ») | 15/12 | Marie-Lou SIMON (retours transmis par Elsa PAYAN) |

Effet : 38 entrées ; Marie-Lou SIMON 8 ; semaine du 14/12 couverte. **Restent à traiter** : aucune entrée du 07 au 13/12 ; les 2 entrées du 29/11 sans auteur ; qui a réellement envoyé les prompts de Marie-Lou (Éloïse le 02/12, Elsa les 14 et 15/12).

## Ajout du 16/12/2026 : prompts d'Éloïse SCHMIT du 14 au 16/12 (module Entretiens et performance)

Source : entrées 117 à 128 de la branch `claude/amazing-mayer-8dc3sr` (session « Entretiens et performances »), pas encore dans `develop`. Copiées **mot pour mot**, seule la numérotation change : source 117, 118, 121, 122, 125, 127, 128 = rendu 39 à 45.

| Rendu | Source | Titre | Date | Raison |
|---|---|---|---|---|
| 39 | 117 | Renommage de l'onglet, plan de succession réservé à la RH | 14/12 | Arbitrage de vocabulaire et de droits |
| 40 | 118 | Échecs de déploiement Vercel, migrations Supabase | 14/12 | Incident de déploiement et consigne de méthode |
| 41 | 121 | Onglet « À réaliser » de la RH, doublon dans Talents | 15/12 | Critique d'un écran jugé peu explicite |
| 42 | 122 | Outils d'évolution, fausses formations, tutorat | 15/12 | Questionnement du périmètre vis-à-vis du CDC |
| 43 | 125 | Ne plus demander d'autorisation inutile | 14/12 | Correction d'un comportement de l'IA |
| 44 | 127 | Questions ouvertes au skill rh-metier, réponses « A, A, A, A » | 14/12 | Arbitrages métier |
| 45 | 128 | Parcours professionnel, annuel et mi-année : cohérence avec le CDC | 14/12 | Contrôle de cohérence avec le CDC §8 |

Écartées : 119 (relance), 120 et 126 (retouches visuelles sur captures), 123 et 124 (validations courtes).

**Attention** : les numéros 117 à 119 de cette branch sont déjà pris dans `develop` par des entrées d'Elsa PAYAN (mails candidats, People analytics). Renuméroter à la fusion du journal source ; le rendu n'est pas concerné.
