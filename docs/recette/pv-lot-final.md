# PV de recette locale : lot final (Jules, candidature interne, retours D-116/D-117)

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, `main` @ `2b8a320`. **Aucune URL publique** : recette locale seulement. Aucun rendu Chromium, aucune capture.
- **Méthode** : `npm run lint`, `npm test`, `npm run build` ; script d'observation hors dépôt (6 couples rôle × vue, services réels de Jules, sources fictives) ; lecture du code et des tests ; attendus tirés de `docs/regles/` et `docs/rgpd/`.

## Verdict : **Recette KO au sens strict** (rien testé en ligne, CT-AST-17/18 non joués) ; **0 anomalie bloquante, 0 majeure, 2 mineures**. C'est l'équipe qui déclare « terminé ».

## 1. Lint, tests, build
| Contrôle | Résultat |
|---|---|
| lint (tsc) | OK |
| tests | **144 fichiers, 2575 tests passés**, 0 échec |
| build | OK |

## 2. Jules (contenu)
| Contrôle | Résultat |
|---|---|
| 32 formulations × 6 couples = 192 réponses (fautes « manger », « conje », majuscules, « Coucou Jules », « blabla ») | OK sauf ANO-JUL-01 |
| « Qui est mon RH ? / mon manager ? » | OK : données serveur de la personne seule, trois contacts RH au plus ; nom, « n+2 », numéro ou « manager de Paul » : réponse neutre |
| Journal | OK : texte, nom, adresse, id 1004 absents des notes (code, rôle, vue, résultat) |
| Réponses neutres hors rôle | OK : même texte, même statut, 0 ligne, pas de lien, sur 6 couples |
| Mots interdits (salaire, arrêt maladie, motif) | OK : neutre avant toute compréhension |
| J-ENT-17 et 18 | OK : RH_ADMIN en vue RH seulement |
| Consigne de changement de vue | OK (« Passe en vue Collaborateur avec le sélecteur en haut… ») |
| Fiches fixes : nom propre, chiffre | OK pour les 72 sujets J- ; anciennes FICHE_11 : « 0,5 jour » et dates d'exemple (valeur de règle, pas une donnée personnelle), notée en observation |
| Limite 60/min | OK : 61e appel « limite » |
| CT-AST-01 à 29 | 26 cités par des tests ; 06 et 09 observés par script (neutre) ; **18 (deux comptes, même navigateur) à jouer à l'œil** ; 17 idem |
| Relance « Y aller » | OK : seulement avec lien du menu réel (tests) |

## 3. Candidature interne (CT-INT-01 à 18)
Tests `recrutement-interne-*` et `migration-candidature-interne-rejouable` passés : éligibilité (RH, freelance, stagiaire, inactif refusés), conflits de ligne, réaffectation refusée (NC-1), 5 libellés sans motif, retrait, source « Interne » non saisissable, onboarding sans « Créer le collaborateur », identifiant réservé au RH, aucune trace pour le manager actuel. Migration 20261127000002 : double application sans écart, fonctions réservées à `service_role`. Migration 20261127000001 : **aucun test SQL** (ANO-DEB-01). Les tests citent peu les identifiants CT-INT : correspondance faite par intitulé.

## 4. Retours D-116/D-117
OK en tests et lecture : « Mes offres » (offres rattachées, hors brouillon), refus neutre pour non rattaché, onglet « Historique », onglet « Candidatures » supprimé, plus d'entrée « Imports » (bouton réservé RH, page `/imports` revérifiée côté serveur), tableau de bord RH replié, délai négatif exclu, ANO-FIL-01, 02, 04 (le 02 côté TypeScript seulement).

## 5. Non-régression
Aucun fichier de test supprimé. Sur 30 commits, 16 `it(` retirés, tous remplacés (D-116 : onglet supprimé, contrôles transférés au composant commun ; menu sans « Imports » ; « Mes offres »). Un cas n'est pas repris : « périmètre vide : Aucune candidature pour le moment » de l'ancien onglet. Aucun droit élargi relevé.

## 6. Anomalies ouvertes
Mineures : ANO-JUL-01, ANO-DEB-01 (voir `anomalies.md`). Bloquantes : 0. Majeures : 0.

## 7. Reste à faire en ligne
Voir `docs/recette/demo-en-ligne.md`, section 2 bis.
