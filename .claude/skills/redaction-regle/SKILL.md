---
name: redaction-regle
description: "Gabarit et checklist pour rédiger ou modifier une règle de gestion numérotée (RG-GTA, RG-REC, RG-ENT, RG-FIL, RG-TBRH, RG-VIV, RG-INT, RG-PIN, RG-EXP) dans docs/regles/ : champs obligatoires, quatre statuts, numérotation stable, critères « Étant donné / Quand / Alors » avec valeurs réelles, citation de l'article de loi, simplification assumée. À utiliser à chaque création, modification, remplacement ou abandon de règle. Agent : rh-metier."
---

# Rédiger une règle de gestion

## 1. Avant d'écrire

- [ ] Le préfixe existe dans `docs/INDEX.md` §1 (sinon : ne pas l'inventer, le signaler).
- [ ] Le fichier qui fait foi pour ce thème est celui de `docs/INDEX.md` §1 ; on n'en crée pas de nouveau sans accord de l'équipe.
- [ ] Le numéro est le **suivant libre** du préfixe, vérifié dans **tous** les fichiers de `docs/regles/` (les RG-GTA sont réparties dans cinq fichiers). Un numéro n'est jamais réutilisé, jamais renuméroté : les tests y font référence.
- [ ] La règle découle du CDC, d'une décision `D-xxx` ou de la loi. Sinon ce n'est pas une règle : c'est une **question fermée** (2 ou 3 options + recommandation argumentée) à proposer dans le compte rendu.

## 2. Gabarit (à recopier tel quel)

```markdown
### RG-XXX-nn — Titre court
**Statut** : Proposée
**Validation** : non validée (question Q-xx)
**Remplacement** : (seulement si Remplacée) RG-XXX-mm ou fichier, depuis le JJ/MM/AAAA
**Source** : CDC §x.y ; C. trav., art. Lxxxx-x (simplifié) ; décision D-xxx
**Règle** : énoncé précis, non ambigu, avec la formule s'il y a un calcul.
**Rôles concernés** : COLLABORATEUR (saisie), MANAGER (validation)…
**Cas limites** :
- cas → comportement attendu
**Critères d'acceptation** :
- **Étant donné** …, **quand** …, **alors** … **et** …
**Simplification assumée** : … (article de référence : …) — ou « aucune ».
```

## 3. Les quatre statuts (D-120)

| Statut | Quand |
|---|---|
| Proposée | Rédigée par rh-metier, pas encore validée. **Toute nouvelle règle commence ici.** |
| Validée | Seulement après une décision de l'équipe consignée dans `docs/decisions.md`. rh-metier ne l'écrit jamais de lui-même. |
| Remplacée | Une autre règle ou un autre fichier la remplace : remplir **Remplacement** (règle et date). |
| Abandonnée | Supprimée sans remplacement ; elle garde son numéro. |

Rien d'autre sur la ligne **Statut** : ni décision, ni date, ni « par l'équipe ». Ces informations vont sur la ligne **Validation**.

## 4. Checklist de qualité

- [ ] **Une règle = une seule chose vérifiable.** Deux comportements testables séparément = deux règles.
- [ ] Au moins un critère d'acceptation, avec des **valeurs concrètes** : dates réelles du calendrier 2026-2027, identifiants du CSV fictif (ex. 1004, 1091), soldes réels.
- [ ] Cas limites obligatoires pour tout calcul (bornes, zéro, négatif, chevauchement, inactif, sans manager).
- [ ] Chaque article cité est vérifié sur Légifrance (ou la CNIL) ; s'il est simplifié, le mot « simplifié » figure dans **Source** et la simplification est ajoutée à `docs/regles/simplifications.md` (numéro suivant, jamais réutilisé).
- [ ] Le droit d'accès n'est pas décidé dans la règle : il est renvoyé à rgpd-securite (matrice).
- [ ] Aucune donnée réelle.

## 5. Compte rendu attendu

Règles créées ou modifiées (numéros) ; simplifications ajoutées ; questions à trancher par l'équipe ; points à transmettre à rgpd-securite (données sensibles, droits) et à ux-ui (messages, alertes) ; décisions à consigner par l'orchestrateur.
