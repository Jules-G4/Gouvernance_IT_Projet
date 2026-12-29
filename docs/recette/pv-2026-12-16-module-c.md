# PV de recette E2E, module C « Entretiens et performance » (lecture seule), 16/12/2026

- **Version testée** : aperçu Vercel du commit `957444c` (branch `claude/amazing-mayer-8dc3sr`), https://gouvernance-it-projet-qyxwqqtec-eloiseschmit-ui.vercel.app, base Supabase de démonstration (la même que la production).
- **Pas la production** : `main` ne contient pas encore le module C à jour (première série sur la production : 11 échecs attendus, non comptés).
- **Commande** : `E2E_BASE_URL=<aperçu> E2E_MOT_DE_PASSE=… E2E_SESSIONS_DIR=… playwright test entretiens-lot0 entretiens-recette-module-c --workers=1`, projets `ecran-13-pouces` (1280 × 800) et `tablette` (iPad paysage).
- **Mode** : LECTURE SEULE (aucune écriture en base, CLAUDE.md §11.7). Aucun clic sur « Relancer ».

## Résultat (série 4 puis rejeu des 4 tests corrigés)

| Fichier | 13 pouces | Tablette | Total |
|---|---|---|---|
| `tests/e2e/entretiens-lot0.spec.ts` | 14 réussis | 14 réussis | 28 réussis |
| `tests/e2e/entretiens-recette-module-c.spec.ts` | 14 réussis | 14 réussis | 28 réussis |
| **Total** | | | **56 réussis, 0 échoué, 0 désactivé** |

## Couverture

- RG-ENT-28 : « Mes entretiens » absent en vue RH et manager ; `?onglet=mes` et onglet inconnu : message clair, aucune donnée (CT-ENT-28, C-08).
- RG-ENT-28, RG-ENT-38 (contournement par l'adresse tapée) : manager et collaborateur sur `?onglet=pilotage`, `succession`, `formulaires`, `campagnes` : onglet indisponible, aucun « À relancer en premier », aucun bouton « Relancer ».
- RG-ENT-29, 30, 31 : cartes de statut cliquables, recherche, colonne « Prochaine étape », cases de la 9-box et « Non positionnés » replié (RH et manager) ; collaborateur sans Talents ni suivi (CT-ENT-32, 33).
- C-08 : aucun lien mort dans les pages du module, pour les 3 rôles.
- RG-ENT-24, D-496 : le Pilotage RH propose « Relancer » ou « Pas encore en retard » à chaque ligne (affichage seulement).
- D-492 à D-494 et D-694, RG-CAL-03 à 05 : calendrier ouvert par le RH et le manager (filtre « Recrutement », « Mon équipe ») ; collaborateur : jamais « Mon équipe » même avec `?equipe=1`, aucun créneau de recrutement.

## Incidents de recette (aucun défaut de l'application)

- Séries 2 et 3 : 22 échecs dus à la protection « Trop de tentatives de connexion » de l'application, déclenchée par la rafale de connexions des tests (19 pages d'erreur sur 22 portent le message). Correction côté tests : réutilisation facultative de la session par rôle (`E2E_SESSIONS_DIR`, `tests/e2e/outils.ts`).
- Tests périmés corrigés : « À réaliser » fusionné dans « Mon équipe » pour le manager (D-439) et masqué pour le RH quand il est vide (décision du 15/12) ; libellé des cartes de statut précédé du nombre ; doublons de texte (`.first()`).
- **Anomalies ouvertes : aucune** (registre `anomalies.md` inchangé).

## Non couvert (hors lecture seule ou à faire)

- Écritures : signature, réponse aux créneaux, relance réelle, programmation, suivi des objectifs, pistes : exigent une base de test (`E2E_ECRITURE=1`), non disponible.
- Recette sur l'URL publique de production après la release `develop` → `main`.
- Matrice des droits (`docs/rgpd/matrice-droits.md`) : lignes agenda commun, relance, pistes à ajouter par le skill rgpd-securite.
- Connexion lente du RH (J13) à mesurer ; 3 tests Vitest de `develop` en échec, hors module C.

## Verdict

**Recette partielle OK** pour le périmètre lecture seule : droits contrôlés côté serveur (URL modifiée), 13 pouces et tablette, 0 anomalie bloquante ou majeure. Le module C n'est pas déclaré « terminé » (CLAUDE.md §8) tant que les scénarios d'écriture et la recette sur la production ne sont pas passés.
