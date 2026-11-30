# Module C — Entretiens et performance : revue de l'orchestrateur (27/11/2026)

> **Statut : Proposée — prêt pour revue.** Ce document ne valide rien, ne modifie aucune règle et ne tranche aucune décision. Les choix sont proposés à l'équipe (PO RH). Source des règles : `docs/regles/module-c-entretiens.md` (RG-ENT-01 à 26, statut « Proposée »).

---

## 1. Ce qui a été lu et vérifié

| Point | Constat | Référence |
|---|---|---|
| Index de la documentation | **`docs/INDEX.md` n'existe pas** dans le dépôt. Lecture faite directement dans les fichiers désignés par CLAUDE.md. | `docs/` |
| Périmètre du CDC | §8.1 à 8.5 : campagnes, formulaire en 5 sections, double validation et signature, objectifs, historique et 9-box. Accès 9-box refusé aux collaborateurs. | `docs/cahier-des-charges.md` §8 |
| Règles métier | RG-ENT-01 à 26, toutes au statut **« Proposée »**. Aucune n'est validée par l'équipe. | `docs/regles/module-c-entretiens.md` |
| Questions bloquantes | **Q-04** (correspondance 5 niveaux → 3 colonnes de la 9-box) et **Q-08** (freelances dans les campagnes) sont **ouvertes** dans le registre, sans mention « Tranchée ». | `docs/decisions.md`, lignes Q-04 et Q-08 |
| Questions importantes | **QC-01** (évaluateur quand le manager est inactif) et **QC-10** (un manager voit-il la 9-box de sa ligne) sont ouvertes. | `docs/regles/module-c-entretiens.md` §6 |
| Maquette | **Aucune maquette du module C** dans `docs/maquettes/` (le circuit exige l'étape 3). | `docs/maquettes/` |
| Code existant | Un module est déjà codé : `src/lib/entretiens/` (campagnes, talents, PDF, export, règles) et une vingtaine de fichiers de tests. Les freelances sont exclus des évaluateurs et des évalués dans `src/lib/entretiens/regles.ts` et `src/lib/entretiens/talents.ts`. | `src/lib/entretiens/` |
| Tests | `npm test` (vitest) : **2591 tests verts avant** toute modification. Après : voir §5. | — |

### Contradictions dans le registre des décisions

Le registre ne dit pas clairement si le module C est en roadmap ou déjà développé :

- **D-080** (18/11) : module C « entièrement en roadmap ».
- **D-082** (19/11) : « ni UX, ni développement, ni recette avant validation en ligne » ; seul rh-metier prépare le socle.
- **D-085** (19/11) : module C codé, « recette locale » faite, 2 majeures et 5 mineures « toutes corrigées », 1015 tests verts à l'époque.
- **D-097** (19/11) : nouvelles demandes sur le module C acceptées « par exception à D-092 ».

**Écart au circuit (CLAUDE.md §7)** : le code du module C existe, mais l'étape 4 (validation humaine de la spécification) n'est **pas consignée** pour le module C. Les règles RG-ENT sont encore « Proposée ».
→ **Décision à prendre par l'équipe** : valider rétroactivement la spécification RG-ENT (en tranchant Q-04 et Q-08), ou geler le module C jusqu'à cette validation. Ce n'est pas à l'orchestrateur de trancher.

---

## 2. Vérification de la base légale (loi de 2025)

Recherche effectuée le 27/11/2026 sur les textes publics.

| Affirmation des règles | Vérification | Action |
|---|---|---|
| L'entretien professionnel est remplacé par l'**entretien de parcours professionnel**, codifié à **C. trav. art. L6315-1**, issu de la **loi n° 2025-989 du 24/10/2025**. | **Confirmé** : sources [code.travail.gouv.fr, article L6315-1](https://code.travail.gouv.fr/code-du-travail/l6315-1) et [fiche du ministère du Travail (févr. 2026)](https://travail-emploi.gouv.fr/sites/travail-emploi/files/2026-02/qr-entretien-professionnel.pdf). | Aucune. |
| L'entretien **ne porte jamais sur l'évaluation du travail**. | **Confirmé** (commentaire de l'article, même source). | Écart avec **CDC §8.2** (notes de 1 à 5 et évaluation globale) : déjà décidé par **D-046 point 4**. À citer dans le README et le rapport L4 comme écart explicite. |
| Bilan récapitulatif **tous les 8 ans**. | **Confirmé**. | Déjà noté « non géré » dans RG-ENT (S-ENT). |
| Information du salarié à l'embauche, entretien au cours de la **première année**. | **Confirmé**. | Voir proposition P1. |
| Périodicité « **tous les 4 ans** » (`docs/regles/process-par-module.md`, ligne 390). | **Non confirmée** par les extraits consultés. | **À vérifier** sur le texte officiel avant le jury. |
| Version applicable. | Légifrance indique une modification par la **loi n° 2025-1403 du 30/12/2025 (art. 99)**, version consultée datée du 06/08/2026. Les règles ne citent que la loi de 2025-989. | Citer les deux textes, et vérifier la version en vigueur à la date de la soutenance. |
| Entrée en vigueur. | Applicable depuis le **26/10/2025**, et au **01/10/2026** lorsqu'un accord collectif fixe la périodicité. | À préciser dans la règle : quelle entreprise, quelle date. |

> Ce tableau est une aide de lecture, pas un avis juridique. Le texte officiel fait foi.

---

## 3. Propositions pour un module C plus complet

Chaque idée est une **proposition**. Elle suit le circuit complet (rh-metier → rgpd-securite → ux-ui → validation) avant tout code.

| N° | Idée | Pourquoi | Ce que l'équipe doit trancher |
|---|---|---|---|
| **P1** | **Alerte « entretien de parcours dû »** passée du bonus à une alerte de conformité : première année d'ancienneté, puis périodicité légale. | La loi de 2025 rend l'entretien obligatoire, ce n'est plus un bonus. | Reconsidérer **QC-05** (aujourd'hui option C, « bonus non traité »). **Recommandation : option A, révisée selon la périodicité vérifiée (§2).** |
| **P2** | **Objectifs : contrôle de qualité non bloquant** à la soumission (indicateur, échéance et poids renseignés, objectif mesurable). | CDC §8.2 exige indicateur, échéance et poids. Des objectifs vagues font un entretien inutile. | Avertissement seulement, ou blocage ? **Recommandation : avertissement.** |
| **P3** | **Calibrage après campagne** : vue RH de la répartition des évaluations par service, pour repérer les écarts de notation entre managers. | Repère de qualité fréquent dans les outils de talent. Améliore l'équité. | Seuil minimal d'effectif (5, comme RG-TBRH) et accès réservé au RH_ADMIN. |
| **P4** | **Préparation du collaborateur** : rappel à J-7 et objectifs de l'année précédente affichés avant son bilan. | Le collaborateur écrit ses sections 1 et 4 sans préparation. | Rappel par Jules (fil de rappels) ou par notification dans l'application seulement ? |
| **P5** | **Réouverture encadrée d'un entretien signé** (erreur matérielle) : motif obligatoire, nouvelle version tracée, ancienne version conservée. | Aujourd'hui, un entretien signé ne peut plus être modifié, même pour une erreur de saisie. | Accepter une réouverture, ou la refuser par principe (CDC §8.3). **Recommandation : refuser la modification, et proposer une « nouvelle version » liée à l'original.** |
| **P6** | **Fonctions d'IA** (compte rendu, questions suggérées, champs pré-remplis) : décidées par D-043, mais **après le module complet**. | Valorise l'usage de l'IA. Aucune note proposée par l'IA (charte : « Jules ne note jamais »). | Mention « Proposé par Jules — à relire », supervision humaine, fournisseur, données transmises : tout passe par le circuit complet. |

---

## 4. Décisions à consigner (l'orchestrateur ne tranche pas)

| Sujet | Options | Recommandation de l'orchestrateur |
|---|---|---|
| **Statut du module C** (D-080 / D-082 / D-085) | A. Valider rétroactivement la spécification. B. Geler le module C jusqu'à validation. | Décision d'équipe. Le registre doit dire un seul statut. |
| **Q-04** : 5 niveaux → 3 colonnes de la 9-box | A. Insuffisant et À améliorer → faible ; Atteint → moyen ; Dépasse et Exceptionnel → fort. B. Insuffisant → faible ; À améliorer et Atteint → moyen ; Dépasse et Exceptionnel → fort. | **A**, déjà recommandée par rh-metier. Le code doit être vérifié sur cette correspondance avant toute démo (non vérifiée en détail ici). |
| **Q-08** : freelances dans les campagnes | A. Exclus comme évalués. B. Inclus. | **A**, recommandée par rh-metier. **Le code applique déjà A** : la décision est à consigner. |
| **QC-01** : évaluateur quand le manager direct est inactif | A. Même calcul que le valideur d'absences, figé à la génération. B. Choix manuel par le RH_ADMIN. | **A**, recommandée. Le code applique un calcul de ce type (`regles.ts`). |
| **QC-10** : un manager voit-il la 9-box de sa ligne ? | A. Oui, sans sa propre case. B. Non, RH_ADMIN seulement. | **A**, recommandée. À confirmer, car le CDC dit « confidentiel RH / management ». |
| **QC-05** : entretien de parcours dû | Voir P1. | Reconsidérer (P1). |
| **Écart au CDC §8.2** (notes et évaluation globale dans un entretien de parcours) | A. Écart décidé (D-046), à citer dans le README et L4. B. Revenir au CDC. | **A**, puisque la loi l'impose. |
| **Périodicité légale** (`process-par-module.md`, ligne 390) | À vérifier sur le texte officiel. | Vérifier avant le 18/12/2026. |
| **Maquette du module C** | Aucune à ce jour. | Produire la maquette (ux-ui) avant tout nouveau développement, comme le demande le circuit. |
| **Confirmations en attente** (D-097 : Q-ENT-A, B, C ; D-098 : corrections RGPD) | Réponses par défaut « à confirmer ». | Confirmer ou corriger. |

---

## 5. Vérifications et état

- **Chemins cités** : à vérifier (voir la ligne de contrôle en fin de document).
- **`npm test` avant** : 2591 tests verts.
- **`npm test` après** : identique attendu, car aucun code ni test n'a été modifié (seuls ce document et le journal changent).
- **Code modifié** : aucun. Le circuit interdit tout développement sans spécification validée (CLAUDE.md §7, étape 4 ; D-082).
- **Commit et push** : non effectués. La demande ne précise pas la consigne (la case n'est pas remplie) ; sans instruction explicite, aucun commit n'est créé.

## 6. Ce qu'il reste à faire après la décision de l'équipe

1. Consigner le statut du module C et les réponses à Q-04, Q-08, QC-01, QC-05 et QC-10 dans `docs/decisions.md`.
2. Vérifier la périodicité légale sur le texte officiel, puis mettre à jour `docs/regles/module-c-entretiens.md` et `docs/regles/process-par-module.md`.
3. Produire la maquette du module C (ux-ui), puis l'audit RGPD des propositions retenues (rgpd-securite).
4. Vérifier la correspondance 9-box dans le code avant la démo.

---

*Préparé par l'orchestrateur à partir des fichiers du dépôt à la date du 27/11/2026. Ce document ne constitue pas une décision.*
