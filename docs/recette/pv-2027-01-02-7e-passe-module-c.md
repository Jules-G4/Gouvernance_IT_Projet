# PV de recette : 7e passe du module C (02/01/2027)

Contrôle externe par IA de recette, production (`gouvernance-it-projet.vercel.app`, release du 02/01/2027), 13 pouces (1280 × 900) et tablette (768 × 1024), trois rôles, **avec écriture** (D-723). Aucune signature posée. Rapport reçu d'Éloïse SCHMIT (PDF, 13 pages).

## Verdict : **Recette OK avec réserves. Pas de « 100 % vert » déclarable.**

Les parcours de bout en bout fonctionnent. Le manager est notifié à chaque avancée de la personne évaluée (RG-ENT-101 à 103 vérifiées sur Julie FONTAINE et Jean ROUSSEL). Les deux points d'objectifs (notification du manager, accès au refus) sont corrigés par RG-ENT-104 (D-724) ; aucune n'est un défaut de droit ou de donnée.

| Critère | 4e passe | 6e passe | 7e passe |
|---|---|---|---|
| Clarté | 8,8 | 8,9 | 9,1 |
| Épure | 8,3 | 8,4 | 8,5 |
| Cohérence | 8,0 | 8,0 | 8,2 |
| Élégance | 7,9 | 8,0 | 8,1 |

## 1. Corrections de la 6e passe

- A4 (motif de réouverture), A5 (espacement des filtres, 8 px), A7 (cartes du parcours), A10 (icône Périmètre) : **OK**.
- A6 (tableau de campagne) : déclaré KO, aucune ombre relevée (943 / 975 px). Le dégradé existait mais restait trop discret : renforcé (ANO-ENT7-04).

## 2. Règles du jour (D-722)

RG-ENT-101 (créneau choisi, préparation faite, Vu : le manager reçoit une ligne sans contenu), RG-ENT-102 (« étape X sur 6 », carte après Vu) et RG-ENT-103 (réouverture : étapes 1 à 3 conservées, date conservée, étape « Rédaction — À toi ») : **OK**. Aucune notification de contenu, aucune ligne en double, aucune ligne pour la RH.

## 3. Anomalies (11 entrées, voir `docs/recette/anomalies.md`, ANO-ENT7-01 à 11)

| Statut | Anomalies |
|---|---|
| **Corrigées** (visuel, à revérifier sur l'aperçu) | 04 ombre du tableau ; 07 libellés de l'historique des objectifs ; 08 PDF : colonne « Indicateur » ; 09 PDF : cadres de signature ; 10 Pilotage à 768 px ; 11 champs à 768 px et sous-titres de l'étape Rédaction |
| **Corrigées** (RG-ENT-104, D-724, à revérifier sur l'aperçu) | 01 notification du manager ; 02 refus avec motif et valeur proposée dans Mon équipe |
| **Non retenue** | 03 statut d'objectif changé par le collaborateur : conforme au CDC §8.4 et à RG-ENT-15 (seule la formulation de RG-ENT-41 est à clarifier) |
| **Corrigées sur demande d'Éloïse** | 05 suffixe « (À faire) » de l'historique (« Reçue » pour un jour passé) ; 06 avertissement avant de quitter avec une saisie non enregistrée ; les préférences de style (ANO-ENT7-12) |

## 4. Constats sur les objectifs d'un entretien signé (à ne pas lire comme des anomalies)

Possible : mettre à jour l'avancement (validation par le manager), changer le statut, consulter l'historique. **Impossible** : marquer un objectif obsolète, ajouter un objectif après signature, corriger un objectif signé. Conforme au CDC §8.3 (un entretien signé n'est plus modifiable). À présenter comme limite connue ou comme évolution possible (ajustement daté et historisé, sans modifier l'entretien signé), à instruire par `rh-metier` seulement sur demande de l'équipe.

## 5. Tests automatiques

- `tsc --noEmit` : vert. Vitest `tests/entretiens` et `tests/ecrans` : 643 tests verts (nouveau fichier `tests/entretiens-7e-passe-rendus.test.ts`).
- E2E Playwright : **non lancé** (quota Vercel) ; rendu des corrections **non vérifié sur l'application** (l'ombre du tableau l'a été sur une page de test reprenant la même structure).

## 6. Non testé par la recette

Signature et ce qui la suit (interdite), refus d'une mise à jour d'objectif (commande non trouvée), réouverture chez une personne qui n'a pas encore lu son entretien (notification absente : à confirmer), téléchargement des exports.

## 7. Réserves

- L'entretien annuel 2027 de Christophe FONTAINE est verrouillé (Vu fait), avec les textes de test des passes précédentes (D-723).
- Les corrections de la section 3 ne sont **pas en production** tant que la PR n'est pas fusionnée puis publiée.

## Suite : 8ᵉ passe (02/01/2027, 17 h 45)
Voir `docs/recette/anomalies.md`, section « 8e passe du module C ». Corrigées : ANO-ENT8-01, 05, 07 et les préférences de style courantes. Ouvertes : ANO-ENT8-02 (à revérifier), ANO-ENT8-04 (décision d'Éloïse, écart CDC §8.4). Laissée : ANO-ENT8-03 (règle).
