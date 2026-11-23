---
name: jours-ouvres-fr
description: "Calcul de la durée d'une absence en jours ouvrés français (week-ends, 11 jours fériés 2026-2027 dont Pâques, Ascension et Pentecôte mobiles, demi-journées, bornes du calendrier) et cas limites à tester. À utiliser pour coder ou modifier ce calcul, écrire ou jouer ses cas de test, ou vérifier une durée ou un solde affiché. Agents : developpeur, testeur-qa."
---

# Jours ouvrés et jours fériés : procédure

## 1. Ce qui fait foi

| Quoi | Fichier |
|---|---|
| Règles (définition, liste des fériés, Pentecôte, demi-journées, formule, bornes, temps partiel) | `docs/regles/gta.md`, RG-GTA-50 à 58 |
| Effet sur les soldes (déduction à la validation, recrédit) | `docs/regles/gta.md`, RG-GTA-59, 69, 75, 79 |
| Simplifications à citer (jours ouvrés au lieu d'ouvrables, Alsace-Moselle, solidarité) | `docs/regles/simplifications.md` §2 (S-ABS-01 à 07) |
| Code du calcul (fonctions pures) | `src/lib/absences/calendrier.ts` (`JOURS_FERIES`, `estJourOuvre`, `calculerDuree`, `feriesMobiles`, `seChevauchent`) |
| Tests existants | `tests/absences-calendrier.test.ts`, `tests/absences-regles.test.ts` |
| Plan de recette | `docs/recette/plan-absences.md` (cas TC-ABS) |

La liste des fériés est **écrite** dans le code et recoupée par un test avec le calcul de Pâques. Si la règle et le code divergent, la règle validée gagne : ouvre une anomalie (testeur-qa) ou arrête-toi et signale (developpeur).

## 2. Checklist de calcul

1. Dates au format AAAA-MM-JJ, calcul sans dépendre du fuseau horaire.
2. Bornes : début ≥ 01/01/2026, fin ≤ 31/12/2027 (RG-GTA-58).
3. Pour chaque jour de début à fin **incluses** : 0 si samedi, dimanche ou férié ; sinon 1 ; 0,5 pour la demi-journée de début ou de fin (RG-GTA-54, 55).
4. Durée 0 → envoi bloqué (RG-GTA-56).
5. `taux_temps_travail` sans effet (RG-GTA-57).
6. La durée est **calculée par le serveur** ; une durée envoyée par le navigateur est ignorée.
7. Le solde ne bouge qu'à la validation (déduction) ou à l'annulation d'une absence validée (recrédit).

## 3. Cas limites à couvrir au minimum

Chaque cas reprend un critère d'acceptation de `gta.md` ; recopie l'attendu depuis la règle, jamais depuis l'application.

| Cas | Règle |
|---|---|
| Lundi au dimanche d'une semaine sans férié | RG-GTA-51 |
| Fin d'année : 25/12/2026 et 01/01/2027 (vendredis) | RG-GTA-52 |
| Lundi de Pâques 29/03/2027 ; Ascension 06/05/2027 ; pont du 07/05/2027 | RG-GTA-52 |
| 01/05/2027 et 08/05/2027 (samedis) : rien à retirer | RG-GTA-51 |
| Lundi de Pentecôte 17/05/2027 | RG-GTA-53 |
| Demi-journée de début, de fin, demande d'un seul jour | RG-GTA-54 |
| Demande à cheval sur deux années | RG-GTA-55 |
| Demande qui ne contient que des week-ends ou fériés | RG-GTA-56 |
| Temps partiel (même durée qu'un temps plein) | RG-GTA-57 |
| Hors bornes 2026-2027 | RG-GTA-58 |
| Solde insuffisant (alerte non bloquante), chevauchement, annulation et recrédit | RG-GTA-69, 68, 77 à 79 |

## 4. Pour chaque agent

- **developpeur** : chaque nouveau cas = un test dans `tests/`, commentaire `// RG-GTA-xx` ; ne jamais modifier la liste des fériés sans règle validée.
- **testeur-qa** : jouer les cas en ligne avec des comptes fictifs du plan ; noter la durée affichée **et** le solde avant et après validation.
