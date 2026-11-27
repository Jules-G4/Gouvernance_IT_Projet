# Conformité du socle GTA au cahier des charges §5 — vérification du 27/11/2026

> Vérification factuelle, point par point, faite par lecture du code et des fichiers qui font foi. Ce document ne valide aucune fonctionnalité : la validation reste celle de l'équipe (circuit CLAUDE.md §7 et §8).

## Méthode

- Référence : `docs/cahier-des-charges.md` §5 (et `docs/cahier-des-charges-source.docx`, qui fait foi).
- Règles : `docs/regles/gta.md` (RG-GTA-50 à 87) et `docs/regles/rectifications-d053.md`.
- Contrôles techniques : `npm test` (146 fichiers, 2 591 tests, verts avant et après cette vérification) et `npx tsc --noEmit` (sans erreur).

## §5.1 Authentification et rôles

| Exigence CDC | État constaté | Preuve |
|---|---|---|
| Connexion e-mail + mot de passe | Conforme (Supabase Auth, compte inactif refusé) | README, refonte « jules. » |
| Rôle issu de `profil_acces` | Conforme | `docs/regles/import-csv.md`, D-002 à D-025 |
| RH_ADMIN : tout voir | Conforme | `docs/rgpd/matrice-droits.md` |
| MANAGER : son équipe + sa fiche | Conforme, étendu à toute la ligne hiérarchique (D-006) | D-006, D-032 |
| COLLABORATEUR : sa fiche seule | Conforme ; accès refusé à une autre fiche par la même page d'erreur qu'une fiche inexistante | `src/app/(app)/collaborateurs/[id]/page.tsx` |
| Contrôle côté serveur | Conforme : contrôles dans les actions serveur, pas seulement des boutons masqués | tests de contournement `CT-*` dans `docs/recette/` |

## §5.2 Liste et fiche collaborateur

| Exigence CDC | État constaté | Preuve |
|---|---|---|
| Liste paginée | Conforme (25 lignes par page, D-060) | `src/app/(app)/collaborateurs/ListeClient.tsx` |
| Filtres service, type de contrat, rôle | Service et contrat : conformes. Rôle : à vérifier dans l'écran | `ListeClient.tsx` lignes 89-90 |
| Recherche nom / prénom | Conforme et étendue (poste, e-mail, identifiant ; début des mots ; D-052) | `src/lib/recherche.ts` |
| Clic → fiche complète | Conforme | `collaborateurs/[id]/page.tsx` |
| Ancienneté et âge calculés | À vérifier : je n'ai pas trouvé le calcul dans les fichiers de la fiche | — |
| Manager affiché avec lien | Conforme pour un manager actif ; inactif sans lien (D-032) | `[id]/page.tsx` |

## §5.3 Absences et congés

| Exigence CDC | État constaté | Preuve |
|---|---|---|
| Formulaire : type, dates, demi-journée, commentaire | Conforme (demi-journées début et fin, QA-02) | `docs/regles/gta.md` RG-GTA-54, 65, 70 |
| Durée en jours ouvrés, fériés exclus | Conforme : 11 fériés 2026-2027 écrits dans le code, dates recalculées et vérifiées | `src/lib/absences/calendrier.ts`, RG-GTA-52 |
| Déduction du solde à la validation | Conforme | RG-GTA-75 |
| Workflow soumis → validé ou refusé (motif obligatoire) → solde | Conforme ; motif de refus en liste (QA-14) | RG-GTA-71, 76 |
| Statuts Brouillon, En attente, Validée, Refusée, Annulée | Conformes | `src/lib/absences` |
| Historique 12 derniers mois | Conforme | RG-GTA-84 |
| Alerte de solde insuffisant, chevauchement | Conformes (alerte à la saisie, blocage à la validation, QA-04) | RG-GTA-68, 69 |
| **Maladie : le circuit du CDC permet le refus** | **Écart assumé** : une Maladie ne se refuse jamais, elle est « prise en compte » par le RH désigné (D-051, QA-05). Le code le applique (`src/lib/absences/services.ts`, refus bloqué sauf défense). | RG-GTA-61 |
| Simplification jours ouvrés (et non ouvrables) | Documentée | RG-GTA-50, README §5 |

## §5.4 Tableau de bord manager

| Exigence CDC | État constaté | Preuve |
|---|---|---|
| Vue hebdomadaire « qui est absent cette semaine » | Présente (« Qui est absent » ; D-103, Q-22) | `src/components/tableau-de-bord/TableauDeBordManager.tsx` |
| Jours d'absence par collaborateur sur le mois | À vérifier dans l'écran | RG-GTA-114 à 129 |
| Demandes en attente : Valider / Refuser | Présentes (valider en 2 gestes, D-051) | RG-GTA-86 |
| Solde moyen de l'équipe (CP et RTT) | Présent | `TableauDeBordManager.tsx` |

## §5.5 Scénario de recette minimal

- Scénario couvert par la série A du plan de recette : `docs/recette/plan-absences.md` (« Scénario 5.5 du CDC, étapes 2 à 5 »).
- Étape 1 (import du CSV) : couverte par `docs/recette/pv-import-ronde-1.md` et le plan d'import.
- Exécution en ligne (URL publique) de ce scénario : **non vérifiée dans cette passe**. À faire par testeur-qa avant la soutenance.

## Écarts à documenter (README et rapport final)

1. Maladie jamais refusée (D-051) : écart au CDC §5.3 (déjà en code, à citer dans le README §5).
2. Jours ouvrés au lieu de jours ouvrables (CDC §5.3 déjà prévu comme simplification).
3. Import converti au lieu d'être rejeté (D-002, déjà au README §5).

## Points à vérifier avant le rapport (non tranchés ici)

- Ancienneté et âge calculés sur la fiche (CDC §5.2) : localiser le calcul.
- Filtre « rôle » de la liste (CDC §5.2) : confirmer qu'il existe à l'écran.
- Jours d'absence par collaborateur sur le mois (CDC §5.4) : confirmer à l'écran.
- Exécution du scénario 5.5 sur l'URL publique.

Aucune de ces vérifications n'est une fonctionnalité nouvelle : ce sont des contrôles à faire par testeur-qa.
