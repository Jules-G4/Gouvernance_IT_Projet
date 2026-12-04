# PV de recette — Dossier d'arrivée et onboarding (D-264, D-265)

Date : 04/12/2026 · Cible : URL publique de production · Mode : **lecture seule** (`E2E_ECRITURE` non défini) · Formats : 13 pouces et tablette.
Spec : `tests/e2e/onboarding-arrivee-droits.spec.ts` — **14/14 verts** (7 scénarios × 2 formats).

| Scénario | Résultat |
|---|---|
| Anonyme : `/mon-arrivee` et `/recrutement/onboarding` redirigent vers la connexion | OK |
| `/activer/<jeton inconnu>` : page publique (200), `Referrer-Policy: no-referrer`, `Cache-Control: no-store`, aucun détail technique affiché | OK |
| MANAGER : liste d'onboarding refusée (D-248) | OK |
| COLLABORATEUR actif : liste d'onboarding refusée ; `/mon-arrivee` ne s'affiche pas | OK |
| RH_ADMIN : liste d'onboarding accessible | OK |

## Non couvert (écriture requise, base de test absente)
Lien réutilisé / expiré, 5 codes erronés, dépôt de justificatif, DPAE, parcours du futur collaborateur : couverts en Vitest/PGlite (`tests/onboarding-*.test.ts`), à rejouer en E2E sur une base de test avec `E2E_ECRITURE=1`.

## Suite complète (constat, non lié à l'onboarding)
80 verts, 12 échecs sur des specs antérieures : CT-CAR-10 (offre « Responsable paie » introuvable dans la liste), CT-CAR-37 (ANO-CAR-11, anomalie connue ouverte), D-140 (filtre « Publiée », statistiques : libellés/filtres changés depuis D-158/D-159), `socle-droits` tablette (fiche équipe / fiche RH). À trier par l'équipe : spec obsolète ou régression.

## Triage de CT-CAR-10 (constat du 04/12/2026)
Le manager 1094 (non rattaché) n'est **pas refusé** sur `/recrutement/offres/<id>` d'une offre publiée de 1002 : il voit la **fiche de l'offre** (titre, statut, contrat, description, profil, compétences, manager de l'offre), **sans Kanban, sans candidature, sans note** (le RH, lui, voit les colonnes). Aucune donnée de candidat n'est exposée, mais la règle écrite (RG-REC-07/08 : « le serveur refuse ») et la spec ne sont plus alignées sur le comportement. **Question pour l'équipe** : la lecture de la fiche d'une offre publiée par tout manager est-elle voulue (alors amender la règle et la spec) ou faut-il rétablir le refus (anomalie mineure) ?
