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
