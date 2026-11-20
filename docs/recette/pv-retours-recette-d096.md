# PV de recette locale : corrections des retours d'Elsa PAYAN (D-096)

- **Date / testeur** : 19/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, commit `5e0fcbc` (corrections `bfbfdd4` à `fd4c226` et avancement). Sans Supabase ni URL publique.
- **Non couvert** : les commits suivants (`c4c127e` à `65a8382`, dont la refonte visuelle du suivi de campagne `0e2b7f5` et les couleurs de Recrutement `926469c`) n'ont pas été retestés ; la capture du suivi de campagne ci-jointe montre l'état de `5e0fcbc`.
- **Méthode** : `npm run lint`, `npm test`, `npx next build` ; lecture du code et du diff `bfbfdd4~1..5e0fcbc` ; rendu Chromium 390, 768, 1280 px sur copie hors dépôt du commit (vrais composants, vraie feuille de style, actions serveur remplacées par des bouchons, pages d'exemple `/demo-accueil`, `/demo-onb`, `/demo-suivi`, `/demo-boutons`) ; services serveur appelés directement sur la base embarquée PGlite. Données fictives. Scripts : `docs/recette/scripts/retest-retours-d096.js`, `docs/recette/scripts/retours-d096-droits-suivi.test.ts`.

## Verdict : **Recette locale OK, sous réserve de la recette en ligne** (0 bloquante, 0 majeure, 4 mineures). Ce n'est pas « Recette OK » au sens du CDC : l'URL publique n'est pas testée. C'est l'équipe qui déclare la fonctionnalité terminée.

## 1. Outils
| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | réussi |
| `npm test` | 87 fichiers, **1 406 tests verts** |
| `next build` | réussi (route `/recrutement/onboarding` présente) |
| Script de droits du suivi de campagne (PGlite) | 8 tests verts |

## 2. Résultats par point
| # | Contrôle | Résultat | Preuve |
|---|---|---|---|
| 1 | **Page `/entretiens/campagnes/<id>`** : RH_ADMIN en vue RH : page affichée, sans mot « potentiel » ni « 9-box » dans le résultat | OK | script PGlite |
| 1 | Refus serveur : manager de la ligne (1046), manager N+2 (1094), manager hors ligne (1043), collaborateur (1047), RH en vue manager, RH en vue collaborateur : `refuse` pour tous (le droit est « RH_ADMIN en vue RH seulement », RG-ENT-01 à 04 ; la page affiche « accès refusé ») | OK | script PGlite |
| 1 | Appel direct avec identifiant invalide, inexistant, injection, `null`, nombre : refus neutre | OK | script PGlite |
| 1 | Aucun bouton, champ ni formulaire (0 `button`, 0 `form/input`) ; lien « ‹ Retour aux campagnes » vers `/entretiens?onglet=campagnes` ; groupes À faire / En cours / Signés | OK | `retours-retest-suivi-campagne-390.png` |
| 2 | **Accueil, 3 rôles x 3 largeurs** (9 rendus) : aucun des mots Importer, Nouvelle offre, Lancer une campagne, Voir les incohérences, Voir toutes, « tape », Agenda, M2 SIRH, « données fictives » ; 0 puce, 0 lien dans le bloc d'aide ; champ « Demander à Jules » visible ; carte « À faire maintenant » inchangée (2 lignes) ; état du jour affiché ; 0 débordement horizontal | OK | `retours-retest-accueil-manager-1280.png`, `retours-retest-accueil-rh-390.png` |
| 2 | Question non comprise : **un seul exemple** (« Tu peux par exemple demander : » + 1 ligne) | OK | rendu 390 px |
| 2 | Agenda : `WidgetAgenda` n'est plus monté dans `page.tsx` ni dans `AccueilCopilote` (le fichier reste, inutilisé) | OK | lecture du code |
| 2 | Bandeau Jules et bloc « Demander à Jules » : même fond rose, la différenciation visuelle est faible | Mineure (ANO-D096-02) | capture manager 1280 |
| 3 | **Boutons** (3 barres x 390/768/1280) : hauteur 44 px partout ; écart 12 px ; à 768 et 1280, une seule ligne, centres et bords alignés ; ligne champ + bouton alignée sur le bas à 768 et 1280 ; à 390, les boutons se partagent la largeur, aucun débordement | OK | `retours-retest-boutons-390.png`, `retours-retest-boutons-1280.png` |
| 3 | À 390 px, avec un champ de la page d'exemple, le champ n'occupe que les deux tiers de la largeur alors que le bouton occupe toute la ligne : à regarder sur les vraies pages | À voir à l'œil | `retours-retest-boutons-390.png` |
| 4 | **« M2 SIRH »** : plus aucun texte affiché dans `src/` ni `public/` (reste un commentaire de code et le titre du README) ; page de connexion, pied et description de la page nettoyés | OK | grep |
| 5 | **Onglet Onboarding** : affiché pour RH et manager en vue manager, masqué pour le collaborateur. RH : tous les onboardings. Manager rattaché : ses offres ; manager non rattaché : liste vide ; collaborateur et RH en vue manager : refus. Le droit est relu par offre en base (`accesCandidats`), même contrôle que la fiche | OK | tests `recrutement-onboarding` (3 nouveaux), lecture du code |
| 5 | Appel direct : `listeOnboardings` refuse hors RH et manager en vue manager, et journalise le refus (`onboarding_liste`) | OK | lecture du code et tests |
| 6 | **Coche de checklist** : la coche et le compteur passent à « 2 tâches sur 6 · 33 % » en moins de 50 ms (le serveur répond après 900 ms) ; affichage « Enregistrement… » | OK | script Playwright |
| 6 | Retour arrière en cas d'échec : la case n'est pas conservée, message « Oups, ça n'a pas marché : rien n'a été modifié », compteur revenu à sa valeur | OK | `retours-retest-coche-echec-390.png` |
| 6 | Pas de double envoi : un clic sur la même case pendant l'enregistrement est ignoré (1 seul appel serveur) ; la case garde l'état coché | OK | compteur d'appels du bouchon |
| 6 | État cohérent après rechargement : l'état affiché est celui du serveur (case 2 cochée, case 3 non cochée) | OK | script Playwright |
| 6 | Lecture du code : `surcharge` retirée au retour de la fiche serveur, sauf cases en attente ; `routeur.refresh()` en arrière-plan ; le serveur contrôle toujours le droit à chaque cochage (`cocherTache`) | OK | `OnboardingClient.tsx` |
| 7 | **Salaire** : attendus tirés de RG-REC-49 à 51, jamais de l'application. SMIC temps plein 31/05/2026 = 1 823,03 ; 01/06/2026 = 1 867,02 ; arrivée 04/01/2027 = 1 867,02 (dernière ligne) | OK | script `tsx` ponctuel |
| 7 | CDI et CDD : 1 800,00 refusé ; 1 867,02 accepté (égalité) ; 1 867,01 refusé ; CDD 1 867,01 refusé | OK | idem |
| 7 | Temps partiel : plancher 0,5 = 933,51 (933,50 refusé, 933,51 accepté) ; 0,8 = 1 493,62 (1 493,61 refusé, 1 493,62 accepté) | OK | idem |
| 7 | Taux horaire : 12,50 x 0,8 = 1 516,67 ; 12,31 x 1 = 1 867,02 (accepté) ; 12,30 x 1 = 1 865,50 (refusé) ; 12,00 x 1 = 1 820,00 (refusé) ; 12,505 refusé (3 décimales) | OK | idem |
| 7 | Stage, Alternance, Freelance : 1 030,08 accepté sans message de SMIC | OK | idem |
| 7 | Dates 31/05/2026 (1 823,03 accepté, 1 823,02 refusé) et 01/06/2026 (1 823,03 refusé) | OK | idem |
| 7 | Appel direct : le serveur recalcule la conversion (mode « heure » à 12,00 refusé, mode inconnu traité comme mensuel) ; création refusée avant tout enregistrement | OK | `controlerCreation`, tests |
| 7 | Journal : `tracerRefus` n'enregistre que le code d'action `collaborateur_creation_smic`, l'offre et la carte ; aucun montant | OK | `onboarding.ts`, `contexte.ts` |
| 7 | Import inchangé : aucun fichier de `src/lib/import` modifié depuis `bfbfdd4~1` | OK | `git diff` |
| 7 | Bascule « par heure » vers « par mois » : la valeur saisie n'est pas convertie (12,5 devient 12,5 € par mois), alors que RG-REC-51 prévoit que la valeur convertie reste proposée | Mineure (ANO-D096-01) | `CreationCollaborateurClient.tsx` |

## 3. Non-régression
- **Aucun test supprimé** : aucun fichier de test supprimé (`git diff --diff-filter=D` vide). Les assertions retirées sont celles de l'ancien bloc d'aide (puces, « tape / », 4 boutons d'action, lien « Voir toutes »), remplacées par des assertions inverses (`not.toContain`) : ce n'est pas un affaiblissement.
- **Aucune migration** : aucun fichier de `supabase/` modifié.
- **Aucun droit élargi** : la page de suivi de campagne et l'onglet Onboarding reprennent les contrôles existants ; `listeOnboardings` est plus restrictif que nécessaire (RH ou manager en vue manager, droit par offre). Le droit de `suiviCampagne` n'a pas changé (RH en vue RH).

## 4. Anomalies (4 mineures)
| # | Gravité | Constat | Correction proposée |
|---|---|---|---|
| ANO-D096-01 | Mineure | Création du collaborateur : le passage de « Par heure » à « Par mois » conserve le nombre saisi tel quel au lieu de proposer la valeur convertie (RG-REC-51, cas limite « Bascule du mode horaire au mode mensuel »). Le message de SMIC s'affiche, le serveur reste sûr. | Convertir la valeur lors du changement de mode, ou retirer le cas limite de la règle. |
| ANO-D096-02 | Mineure | Accueil : le bandeau de Jules et le bloc « Demander à Jules » ont le même fond rose ; l'objectif « blocs mieux différenciés » est atteint pour « À faire maintenant » et le contexte, moins pour ces deux blocs. | À valider à l'œil par l'équipe ; sinon changer le fond de l'un des deux. |
| ANO-D096-03 | Mineure | Aucun test du dépôt n'appelle `suiviCampagne` avec un manager, un collaborateur ou un identifiant invalide (seul le cas RH est testé) ; `listeCampagnes` et `creerCampagne` ont leur refus testé. | Reprendre `docs/recette/scripts/retours-d096-droits-suivi.test.ts` dans `tests/` (décision du développeur). |
| ANO-D096-04 | Mineure | Test `ecrans-accueil-par-vue` : le titre « 1002 : recherche de personnes et de pages… » décrit l'inverse de ce que le test vérifie maintenant (absence de « Chercher une personne ou une page »). | Corriger le libellé du test. |

## 5. Reste à voir à l'œil, en ligne
- Accueil des 3 rôles sur l'URL publique, avec les vraies données : lisibilité de « Demander à Jules », différence entre bandeau, bloc d'aide, « À faire maintenant » et contexte ; question non comprise avec un seul exemple.
- Boutons à 390 px sur les vraies pages (formulaires d'absence, d'offre, de campagne) : champ + bouton, boutons qui passent à la ligne.
- Coche d'onboarding avec la vraie base : temps réel de réponse, retour arrière en coupant la connexion, persistance après rechargement et après redéploiement.
- Création du collaborateur : saisie par heure, phrase de conversion, message de SMIC avec les vraies dates d'arrivée ; valeur du SMIC au 01/06/2026 (12,31 €) à reconfirmer par l'équipe (QB-25).
- Onglet Onboarding avec les comptes de démo : 1091, un manager rattaché (1002), un manager non rattaché, un collaborateur (adresse tapée à la main) ; page de suivi de campagne avec la refonte `0e2b7f5`.
- Plus de texte « M2 SIRH » à l'écran (connexion, pied de page, titre de l'onglet du navigateur).

## Corrections (20/11/2026, developpeur)

Les mineures ouvertes ont été corrigées, sans règle ni droit modifié et sans test affaibli. En attente de re-test par testeur-qa.

| # | Correction | Preuve |
|---|---|---|
| ANO-D096-01 | La bascule « Par heure » vers « Par mois » convertit la valeur saisie (12,50 à 0,8 devient 1516,67 ; saisie ou taux invalide : laissée telle quelle). Le sens « par mois » vers « par heure » n'est pas converti, la règle ne le prévoit pas. | `tests/recrutement-bascule-salaire.test.ts` (4 tests, RG-REC-51) |
| ANO-D096-02 | Le bloc « Demander à Jules » passe en fond sauge doux avec filet sauge ; le bandeau garde le fond poudre. À juger à l'œil par l'équipe. | `tests/accueil-fonds-differents-css.test.ts` |
| ANO-D096-03 | Déjà corrigée (retest du PV D-097 : Vérifiée) : refus de `suiviCampagne` testé pour 1043, 1042 et RH en vue Manager | `tests/entretiens-campagnes-lots-services.test.ts` |
| ANO-D096-04 | Titre du test reformulé pour décrire ce qu'il vérifie (absence de « Chercher une personne ou une page »), assertions inchangées | `tests/ecrans-accueil-par-vue.test.tsx` |

