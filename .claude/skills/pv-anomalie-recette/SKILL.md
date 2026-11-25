---
name: pv-anomalie-recette
description: "Gabarits de recette : procès-verbal pv-AAAA-MM-JJ-<fonctionnalite>.md, anomalie ANO-<MODULE>-nn, identifiants de cas de test (familles TC- et CT-), grille de gravité Bloquante / Majeure / Mineure et verdict « Recette OK » / « Recette KO ». À utiliser pour toute campagne de test, toute nouvelle anomalie ou tout changement de statut d'anomalie. Agent : testeur-qa."
---

# Procès-verbal et anomalies de recette

## 1. Identifiants de cas de test

Deux familles coexistent dans `docs/recette/` ; ne renomme jamais un identifiant existant.

| Famille | Sens | Où elle naît |
|---|---|---|
| `CT-<MODULE>-nn` | **Cas de contournement de droits** défini par rgpd-securite (ex. CT-IMP, CT-AUTH, CT-INC, CT-ABS, CT-TB, CT-TBRH, CT-RB, CT-ENT, CT-VIV, CT-FIL, CT-INT, CT-PIN, CT-EXP, CT-AST) ; aussi les cas des plans qui ont adopté cette famille (CT-REC dans `plan-recherche-collaborateurs.md`) | `docs/rgpd/` puis repris tel quel en recette |
| `TC-<MODULE>-nn` | **Cas de test** propre au plan de recette (ex. TC-IMP, TC-AUTH, TC-INC, TC-DRT dans `plan-recette.md` ; TC-ABS dans `plan-absences.md`) | `docs/recette/plan-*.md` |

Règles :
- Pour un nouveau cas, reprends **la famille et le code module déjà utilisés dans le plan que tu complètes**. Un cas de contournement garde le numéro CT donné par rgpd-securite.
- `TC-REC` est interdit (confusion avec CT-REC) : pour la recherche de collaborateurs, utilise `CT-REC`.
- Ne crée aucun nouveau code module sans le signaler dans le compte rendu.
- Chaque cas cite la règle (`RG-xxx-nn`, critère n) ou la ligne de matrice dont vient son attendu.

## 2. Gabarit d'anomalie (dans `docs/recette/anomalies.md`)

```markdown
### ANO-<MODULE>-nn — <titre de l'écart>
- **Date / testeur** : JJ/MM/AAAA · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : URL + commit
- **Rôle / compte** : COLLABORATEUR 1004
- **Étapes** : 1… 2… 3…
- **Attendu** : … (RG-GTA-xx critère n, CDC §x.y)
- **Obtenu** : …
- **Gravité** : Bloquante | Majeure | Mineure
- **Statut** : Ouverte
```

- Code module : celui du module testé (ex. `ANO-FIL-01`), numéro = suivant dans `anomalies.md`. Les anciens codes (`ANO-001`, `ANO-A`, `ANO-PG`…) restent tels quels.
- Statuts : Ouverte → Corrigée (commit) → Vérifiée → Fermée. Seul testeur-qa passe à « Vérifiée » après re-test.

## 3. Grille de gravité

| Gravité | Définition |
|---|---|
| Bloquante | Un scénario de démonstration (CDC §5.5, §7, §8) ou un droit est cassé (donnée hors périmètre lue ou modifiée) |
| Majeure | Une règle métier validée est fausse, ou une exigence obligatoire du §11 n'est pas tenue |
| Mineure | Ergonomie, libellé, affichage sans effet sur une règle ni un droit |

## 4. Gabarit de procès-verbal

Nom : `docs/recette/pv-AAAA-MM-JJ-<fonctionnalite>.md`, à plat (les anciens PV sans date gardent leur nom).

```markdown
# PV de recette : <fonctionnalité>

- **Date / testeur** : JJ/MM/AAAA · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : URL publique + commit (ou « local » : le verdict ne peut alors pas être « Recette OK »)
- **Références** : règles RG-…, matrice §…, maquette …, plan …
- **Méthode** : rôles et comptes fictifs, outils (navigateur, Playwright, curl, `npm test`)

## Verdict : Recette OK | Recette KO
<n> cas joués · <n> réussis · <n> échoués · <n> non joués (raison)
Anomalies ouvertes : <n> bloquantes · <n> majeures · <n> mineures

## 1. Cas joués
| Cas | Règle | Rôle | Attendu (de la règle) | Obtenu | Résultat |

## 2. Contournements de droits (3 rôles, URL modifiée, appel direct)
## 3. Non rejoué automatiquement
## 4. Anomalies ouvertes ou re-testées
```

## 5. Verdict

**Recette OK** seulement si : tous les critères d'acceptation joués et passés ; contournements de droits joués avec les 3 rôles ; testé **sur l'URL publique** ; aucune anomalie bloquante ou majeure ouverte. Sinon **Recette KO**, avec la liste de ce qui manque.

« Recette OK » ne vaut **jamais** « terminé » : c'est l'équipe qui déclare une fonctionnalité terminée (CLAUDE.md §8).

## 6. Vérifications automatiques

`npm test` lit seulement `tests/` (`vitest.config.mts`). Les `*.test.ts` de `docs/recette/scripts/` n'en font pas partie (ANO-OUT-01) : on peut les lancer à part avec `npx vitest run -c docs/recette/scripts/vitest.recette.config.mts`. Avant d'écrire qu'un cas est vérifié automatiquement, vérifie qu'il est réellement exécuté ; sinon range-le dans « Non rejoué automatiquement ».
