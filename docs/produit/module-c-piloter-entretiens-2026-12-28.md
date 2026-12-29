# Challenge produit : lot « Piloter les entretiens en cours » (module C, 28/12/2026)

Demande : Éloïse SCHMIT, reprise du chantier après une semaine de pause (« faire état de ce qui manque, lance les prochaines étapes, respecter le cahier des charges »).
Sources : `docs/produit/inspirations-process-performance-2026-12-18.md` §2 (inspiration de rangement seulement), RG-ENT-24, 28, 29, 60, 73, 74, CDC §8.1 à §8.5, recette externe du 15/12 (J16), code de `src/components/entretiens/`.
Cadre : le CDC prime. Gel de l'application le 10/01/2027 à 23 h 59 (13 jours restants) : le lot doit tenir en **une semaine de développement**, recette comprise.

## 1. Constats sur l'existant (vérifiés dans le code et les règles)

| Idée | Existe déjà ? | Conséquence |
|---|---|---|
| Relancer les évaluateurs en retard (RH) | Oui : RG-ENT-24 et 60, `RelancerEvaluateurs.tsx` | À réutiliser comme modèle |
| Cockpit RH | Oui : RG-ENT-73, onglet « Pilotage » | Accueille « Débloquer » sans nouvel onglet |
| Rappels d'entretien dans la cloche (7 jours) | Oui : RG-ENT-74 | Étendre à J-3 de préparation et à la signature |
| Export des entretiens d'une campagne (manager et RH) | Oui : `ExportEquipe.tsx`, RG-EXP-07 | L'idée 6 est **déjà couverte** pour le suivi de campagne |
| Enregistrement automatique du formulaire | **Non** : aucun minuteur dans `PanneauEntretien.tsx` ni `FormulaireEditeur.tsx` | À développer, avec précaution (voir §4) |
| Reprendre la main avant signature | **Non** | Nouvelle règle |
| Réaffecter l'évaluateur (J16) | **Non** : constaté en recette, « nouvelle règle » | Nouvelle règle |
| Rappel à la personne qui n'a pas signé | **Non** | Nouvelle règle, calquée sur RG-ENT-24 |

## 2. Évaluation par proposition

### P1. Débloquer un entretien (RH_ADMIN) : réaffecter l'évaluateur, avancer ou reculer d'une étape avec motif
- **Valeur** : très forte. Sans elle, un entretien rattaché à un manager inactif ou parti est bloqué pour toujours (J16). C'est le cas limite le plus probable en démo.
- **Simplicité / clics** : 3 clics depuis le Pilotage (ligne en retard ou sans évaluateur actif → « Débloquer » → motif → confirmer). Action par lot : reportée (non indispensable, ajoute un écran de sélection).
- **Fusion** : dans la ligne de l'entretien du Pilotage et du suivi de campagne. **Aucun écran, aucun onglet.**
- **CDC** : compatible (§8.1 suivi des campagnes) ; la réaffectation est un ajout, pas une contradiction. Jamais après « Signé » (§8.3).
- **Verdict** : Go.

### P2. « Reprendre la main » (manager, avant signature)
- **Valeur** : moyenne à forte. Corrige une coquille après « Soumettre » avant que la personne ne signe.
- **Risque CDC** : §8.3 définit Soumis → Vu et pris connaissance → Finalisé → Signé. Rouvrir un entretien déjà vu par la personne efface une validation : à limiter aux entretiens **sans « Vu »**, sinon c'est un écart au CDC (déclencheur de validation humaine).
- **Fusion** : un bouton dans le panneau de l'entretien existant. Aucun écran.
- **Verdict** : Go avec réserves (seulement tant que la personne n'a pas pris connaissance ; motif tracé ; question à trancher Q-PIL-01).

### P3. Rappel de signature (manager → personne) et P4. Rappel de préparation J-3
- **Valeur** : forte pour la complétion des campagnes (indicateur de pilotage RG-ENT-73), coût faible : on réutilise la cloche et « À faire maintenant ».
- **Clics** : 1 clic pour le manager (« Rappeler »), 0 pour J-3 (automatique à l'ouverture de la cloche, calculé côté serveur comme RG-ENT-74).
- **Garde-fous** : dans l'application seulement (pas d'e-mail, RGPD), une fois par jour et par entretien ; message sans note ni donnée d'évaluation.
- **Verdict** : Go. J-3 en priorité (aucune action humaine, aucune écriture).

### P5. Enregistrement automatique toutes les 2 minutes
- **Valeur** : forte (aucune perte de saisie en soutenance, confort « Google Docs »), mais **risque technique** : l'enregistrement passe aujourd'hui Brouillon → En cours et peut déclencher des traces et notifications.
- **Condition** : enregistrement silencieux d'un brouillon de saisie, sans changement de statut, sans notification, sans écrasement d'une version plus récente (conflit à gérer).
- **Verdict** : Go avec réserves : à n'engager qu'après P1, P3 et P4, et seulement si une règle claire est validée (Q-PIL-03).

### P6. Rapports exportables pour le manager
- **Constat** : l'export du suivi de campagne existe (RG-EXP-07, `ExportEquipe.tsx`). Reste le suivi des objectifs de l'équipe (CDC §8.4 : « synthèse des objectifs de l'équipe par statut » existe déjà dans `ObjectifsEquipe.tsx`).
- **Verdict** : No go pour un nouveau rapport. Seul ajout éventuel : une colonne « objectifs atteints / total » dans l'export existant (étape ultérieure, faible coût).

## 3. Note du lot (P1 + P2 + P3 + P4 + P5, sans P6)

| Critère | Note /5 | Justification |
|---|---|---|
| Réduction des clics | 4 | Actions dans les écrans existants, 1 à 3 clics |
| Simplicité | 4 | Aucun nouvel écran ; boutons contextuels et motif court |
| Valeur utilisateur | 5 | Débloque un cas bloquant (J16) et évite la perte de saisie |
| Respect du CDC | 3 | §8.3 : réaffecter et rouvrir sont des ajouts ; la signature reste intouchable. Réserve sur « reprendre la main » |
| Respect RGPD | 4 | Traces (qui, quand, motif), rappels sans donnée d'évaluation, pas d'e-mail |
| Compatibilité mobile | 4 | Boutons et motifs courts ; panneau déjà responsive |
| Cohérence avec Jules | 4 | Conseils dans les cartes (« À faire maintenant »), cloche existante |
| Cohérence avec le reste du produit | 4 | Même modèle que RG-ENT-24, 60, 73, 74 |
| Modernité | 3 | Enregistrement automatique attendu d'un SaaS moderne |
| Impact soutenance jury | 4 | Démontre la robustesse du workflow (cas limite géré, historique tracé) |
| **Total** | **39 / 50** | |

**Verdict : Go** (≥ 35/50), avec réserves sur P2 et P5.

## 4. Écrans ajoutés, fusionnés, supprimés

- **Ajoutés : 0.** Pas d'onglet de plus dans la navigation.
- **Fusionnés** : « Débloquer » dans les lignes du Pilotage et du suivi de campagne ; « Reprendre la main » et « Rappeler » dans le panneau de l'entretien ; rappel J-3 dans la cloche et « À faire maintenant ».
- **Supprimés : 0.**
- **Reportés** : action par lot (P1), rapport d'objectifs séparé (P6).

## 5. Arbitrages à trancher par Éloïse (recommandations en premier)

| Question | Options | Recommandation |
|---|---|---|
| **Q-PIL-01** « Reprendre la main » | A : seulement avant « Vu et pris connaissance » · B : jusqu'à la signature, en effaçant le « Vu » · C : ne pas faire | **A** (reste fidèle à §8.3 : la validation de la personne n'est jamais effacée) |
| **Q-PIL-02** Réaffecter l'évaluateur (RH) | A : réaffecter à un autre manager ou RH du périmètre, entretien et saisies conservés, motif obligatoire, jamais après Signé · B : réaffecter et repartir de zéro | **A** |
| **Q-PIL-02b** Avancer ou reculer d'une étape (RH) | A : non retenu (la réaffectation suffit) · B : retenu avec motif | **A** (moins de risques de contourner la double validation du CDC) |
| **Q-PIL-03** Enregistrement automatique | A : brouillon silencieux toutes les 2 min, sans changement de statut · B : pas d'enregistrement automatique, avertissement avant de quitter la page · C : ne pas faire | **A** si le temps le permet, sinon **B** |
| **Q-PIL-04** Rappel de signature | A : bouton manager, une fois par jour par entretien, dans l'application · B : rappel automatique sans action du manager | **A** |
| **Q-PIL-05** Rappel J-3 | A : dans la cloche, 3 jours avant le créneau accepté si l'auto-évaluation n'est pas faite · B : ne pas faire | **A** |

Ordre de réalisation conseillé avant le gel : **P4 (J-3) → P1 (réaffectation) → P3 (rappel de signature) → P2 → P5**.

## 6. Points à transmettre

**À `rh-metier`** (règles nouvelles, déclencheur de validation humaine) :
- RG-ENT-89 : réaffecter l'évaluateur (RH seule, vue RH, motif obligatoire, jamais après Signé ni vers la personne évaluée elle-même (RG-ENT-26), nouvel évaluateur dans le périmètre actif), effet sur la prochaine étape (RG-ENT-29) et sur les rappels (RG-ENT-74).
- RG-ENT-90 : reprendre la main (statut Soumis sans « Vu » seulement), conservation des saisies, motif tracé, notification à la personne évaluée.
- RG-ENT-91 : rappel de signature (une fois par jour et par entretien, dans l'application).
- RG-ENT-92 : rappel de préparation J-3 (cas limites : entretien planifié à moins de 3 jours, auto-évaluation déjà faite, week-end et jours fériés).
- RG-ENT-93 : enregistrement automatique (conflit entre deux onglets, perte de connexion, aucun changement de statut).
- Cas limites à écrire : manager inactif et sans successeur, évaluateur parti de l'entreprise (contrat échu), campagne clôturée, entretien annulé.

**À `rgpd-securite`** : droits par rôle (RH seule pour réaffecter, manager seulement sur ses entretiens), journal sans contenu d'évaluation (motifs en liste fermée plus commentaire borné, comme RG-ENT-83), cloche sans note ni donnée de santé, contournements à tester (URL modifiée, appel direct, entretien déjà Signé).

**À `ux-ui`** : libellés (« Débloquer », « Reprendre la main », « Rappeler à signer »), motif sous forme de liste fermée, états vides et confirmations, placement dans le Pilotage et dans le panneau de l'entretien, messages d'erreur utiles, indication discrète « Enregistré à 10 h 42 » pour l'enregistrement automatique.

**Pour `qa-e2e`** : un E2E par rôle sur la version en ligne ; les écritures (réaffectation, rappel) seulement avec `E2E_ECRITURE=1` sur une base de test, jamais sur la production.
