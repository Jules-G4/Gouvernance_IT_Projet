# PV de recette locale : campagnes modifiables et annulables, potentiel en lot, relance, non positionnés (RG-ENT-21 à 26, D-097, D-098)

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, commits `c4c127e` à `5ea2129` (HEAD). Sans Supabase ni URL publique. Migration `20261124000001` appliquée sur la base embarquée PGlite avec toutes les migrations du dépôt et le CSV fictif.
- **Méthode** : `npm run lint`, `npm test`, `npx next build` ; relecture du diff et du SQL ; **71 cas rejoués par mes soins** (script hors dépôt, appel direct aux services et aux fonctions SQL, attendus tirés de RG-ENT-21 à 26 et CT-ENT-26 à 43, jamais du résultat de l'application) ; rendu Chromium 390, 768, 1280 px sur copie hors dépôt de HEAD (vrais composants et vraie feuille de style, actions serveur remplacées par des bouchons). Données fictives.
- **Non couvert** : URL publique, base Supabase réelle, authentification réelle (le contexte de rôle et de vue est fourni aux services comme le fait `avecCtx`), envoi réel des relances à l'écran de l'évaluateur.

## Verdict : **Recette locale OK, sous réserve de la recette en ligne** (0 bloquante, 0 majeure, 4 mineures ouvertes). Ce n'est pas « Recette OK » au sens du CDC : l'URL publique n'est pas testée. C'est l'équipe qui déclare la fonctionnalité terminée.

## 1. Outils
| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | réussi |
| `npm test` | 90 fichiers, **1 519 tests verts** (1 406 à la recette précédente) |
| `npx next build` | réussi |
| Mon script de recette (services, 68 cas) + SQL/RLS (3 cas) | **71 / 71 réussis** |

## 2. Résultats par règle et par rôle
Rôles et vues joués à chaque fois : RH_ADMIN en vue RH (1091, 1095), RH en vue Manager, RH en vue Collaborateur, manager de la ligne (1046), manager N+2 (1094), manager 1043, manager hors ligne (1044), collaborateur (1042, 1052). Refus attendu pour tous sauf RH en vue RH.

| Règle / CT | Cas joués | Résultat |
|---|---|---|
| **RG-ENT-21** modification (CT-26, 27, 28, 29) | Brouillon : nom, dates, type, population (5 modifications). Ouverte sans entretien commencé : nom et clôture seuls, début, type et population refusés (`ENT_MODIF_INTERDITE`). Clôturée : clôture future la rouvre ; ramenée avant aujourd'hui refusée ; nom déjà pris refusé (casse ignorée) ; clôture avant début refusée. Entretien signé : ligne SQL identique après changement de clôture. Annulée : toute modification refusée, y compris `update` SQL direct. 7 profils/vues : `refuse`, base inchangée. Entrées hostiles (nom de 101 caractères, 2015-13-01, 2027-02-31, type inconnu, null, objet, nombre) : refus | OK |
| **RG-ENT-22** suppression (CT-26 à 30) | Permise : brouillon vide, lancée tout brouillon, clôturée tout brouillon (13 entretiens supprimés). Refusée avec « Un entretien est commencé : annulez la campagne. » si un entretien est en cours ou signé. `delete` SQL direct des campagnes et des entretiens : refusé. Confirmation absente, falsifiée (12, 13,5, tableau, chaîne) : `ENT_CONFIRMATION`, rien supprimé. 7 profils/vues : refus | OK |
| **RG-ENT-22** annulation (CT-29 à 33) | Motif hors liste, vide, null, avec espace, accentué, injection SQL, nombre, objet : refus. Complément de 201 caractères refusé, 200 acceptés. Confirmation falsifiée ou absente refusée. Brouillon non annulable. Campagne clôturée annulable. Signé intact (ligne SQL, PDF, fiche identiques avant et après). Brouillons, en cours et soumis passent « Annulé ». Annulés en lecture seule : aucune écriture ni transition (soumettre, vu, finaliser) par l'évaluateur, l'évalué ou le RH ; `update` SQL refusé. Masque RG-ENT-06 conservé (l'évalué ne lit pas le bilan de l'évaluateur d'un entretien annulé). Hors pourcentage (100 % sur 1 signé), hors retardataires, hors « à traiter », « à lire », hors « À faire maintenant », hors notification « prêt à lire ». Motif et complément absents de la fiche, des listes, des compteurs, de l'accueil, du PDF, de la vue manager et du journal (le journal garde le code du motif et le nombre). Irréversible : réannulation, suppression, lancement, relance, modification refusés ; remise à « lancée » en SQL refusée. 7 profils/vues : refus | OK |
| **RG-ENT-23** lot (CT-34 à 38) | Critère de la règle : 1048 (2), 1052 (3), 1095 (3, soi), 1099 (4) : 2 enregistrés, rapport « Tu ne peux pas saisir ton propre potentiel » et « Valeur comprise entre 1 et 3 ». Rien n'est enregistré avant la confirmation. Freelances 1049 et 1051, inactifs 1006, 1053, 1054, doublon, valeurs 0, 4, 1,5, « 2 », null : refusés avec motif ; valeurs 1 et 3 acceptées. Valeur identique : « inchangé », date et auteur de la saisie conservés. 50 lignes acceptées ; 51, vide, null, objet, toutes valeurs nulles : refus entier ; 51 à la confirmation après un récapitulatif de 50 : refusé. Données falsifiées du navigateur (ancienne valeur, périmètre, rôle) ignorées. 7 profils/vues : refus à la préparation **et** à la confirmation | OK |
| **RG-ENT-23** jeton (CT-36, 37) | Jeton inconnu, vide, null, numérique, injection, autre RH, lot modifié (valeur changée, ligne ajoutée) : refus et jeton resté utilisable ; expiré : `ENT_LOT_EXPIRE` ; rejeu : `ENT_LOT_REJOUE` ; **double clic simultané** : une réussite, un refus, 2 lignes de trace seulement | OK |
| **Trace du lot** (CT-38, D-098) | Une ligne par personne : auteur, identifiant du lot, nature (`renseigne`, `modifie`, `inchange`), aucune valeur 1 à 3 ; le RH ne lit pas la ligne qui le concerne (RLS, testé avec le rôle `authenticated`) | OK |
| **RG-ENT-24** relance (CT-41) | Une relance par évaluateur avec son nombre (comparé à un `count` SQL) ; seconde le même jour : 0 envoyée, N « déjà » ; le lendemain : nouvelle relance. Campagne ouverte : refus `ENT_PAS_EN_RETARD`. Campagne annulée : refus et plus d'affichage. L'évaluateur lit campagne et nombre, aucun nom ; carte « À faire maintenant » alimentée ; collaborateur et évaluateur en vue Collaborateur : rien. 7 profils/vues et identifiant invalide : refus | OK |
| **RG-ENT-25** non positionnés (CT-39, 40) | RH en VENTES : 1047 présent, freelances 1049 et 1051 absents ; stagiaires, freelances et inactifs absents de l'ensemble. Manager 1046 : sa ligne, sans lui, sans 1043, **aucune clé ni valeur de potentiel** dans la réponse, saisie nulle ; 1044 ne voit rien de la ligne de 1046 ; 1094 (N+2) voit toute sa ligne. Tri, filtre ou colonne visant le potentiel refusés côté serveur sous 7 formes (chaîne, objet, tableau, casse différente, imbriqué) ; tri sur le nom, filtre sur le service, colonnes sans potentiel acceptés. RH 1095 : sa ligne « non communiqué », sans potentiel, non cochable, absente de la saisie. Collaborateur, manager en vue Collaborateur, RH en vue Collaborateur : refus total. RH en vue Manager : sans potentiel ni lot | OK |
| **RG-ENT-26 / CT-43** | 1052 après un potentiel saisi en lot : grille, saisie, listes, compteurs, accueil, relances : aucun mot « potentiel », « 9-box » ni « positionné », refus de l'appel direct | OK |
| **CT-42** débit | Rafale de 100 suppressions : 10 traitées, 90 « trop de demandes » ; l'annulation partage le même quota (`campagne_action`, 10 par minute) ; 12 préparations de lot : 2 limitées ; rafale de 100 confirmations : 90 limitées. Limiteur indisponible : refus (lecture du code et test du développeur) | OK |

## 3. Migration 20261124000001 (relecture du SQL et exécution)
| Contrôle | Résultat |
|---|---|
| Ordre | immédiatement après `20261123000004` ; le fichier suivant n'existe pas ; `controle-migrations.sql` mis à jour (colonnes, tables, politiques, fonctions, 3 contrôles de contenu) |
| Application sur une base **déjà remplie** (campagne lancée, 13 entretiens) | aucune perte, campagne toujours « lancée », entretiens inchangés |
| RLS | activée sur `lots_potentiel` (aucune politique : 0 ligne lue, y compris par le RH) et `relances_evaluateurs` (lecture par l'évaluateur concerné et par le RH ; collaborateur et autre manager : 0 ligne) ; `anon` : accès refusé ; insertion par `authenticated` : refusée |
| Fonctions sensibles (10) | `has_function_privilege` faux pour `anon` et `authenticated`, aucun droit « public » dans les ACL, `execute` accordé à `service_role` ; appel direct `ent_annuler_campagne` et `ent_saisir_potentiel_lot` en `authenticated` : permission refusée |
| Garde-fous en base | campagne annulée figée (même clé de service), entretien annulé figé, suppression seulement via `ent_supprimer_campagne` et seulement pour des brouillons, journal : événements et `lot_id` ajoutés, politique du journal qui masque au RH ce qui le concerne |
| **Idempotence** | non rejouable : un second passage échoue sur la première instruction (« column annulee_le … already exists »). Même convention que les migrations précédentes (1 seule en `if not exists`) et Supabase n'applique qu'une fois : voir ANO-D097-01 |

## 4. Rendu Chromium (pages d'exemple, 3 largeurs, 0 débordement horizontal partout)
| Point | Résultat | Preuve |
|---|---|---|
| Suivi de campagne : blocs, barre, cartes des évaluateurs, bouton « Relancer les évaluateurs » (campagne clôturée en retard), tableau | lisible à 390, 768 et 1280 px | `lots-retest-suivi-1280.png` |
| Annulation : bouton rouge, formulaire, motif en liste fermée (4 motifs), complément limité à 200 (attribut `maxlength`), bouton de confirmation **désactivé tant qu'aucun motif** n'est choisi, texte « Aucune notification n'est envoyée » | OK | `lots-retest-annulation-390.png` |
| Campagne annulée : aucune action de campagne affichée, bannière et statuts « Annulé » | OK | `lots-retest-suivi-annulee-768.png` |
| Talent RH : tableau des non positionnés (colonnes masquables 7/9, filtres), cases de lot, propre ligne grisée et non cochable « Non communiqué », panneau « Saisie du potentiel en lot » (2 / 50), 5 cases dont 1 désactivée | OK | `lots-retest-talent-rh-1280.png` |
| Talent manager : aucune colonne Potentiel, aucune case de lot, aucun panneau de lot | OK | `lots-retest-talent-manager-390.png` |
| **Retours visuels** : « Annuler l'offre » en rouge (fond rgb(138,31,18), texte blanc) ; **titres h1, h2, h3 tous en brun rgb(42,38,34)** sur suivi, Talent, campagnes et offres, à 3 largeurs ; Talent en tableau ; refonte du suivi `0e2b7f5` | OK | `lots-retest-offres-1280.png` |

## 5. Retest des 4 mineures du PV D-096
| Anomalie | État constaté |
|---|---|
| ANO-D096-01 (bascule par heure vers par mois sans conversion) | **toujours ouverte** : `CreationCollaborateurClient.tsx` non modifié depuis la recette D-096 |
| ANO-D096-02 (bandeau et bloc « Demander à Jules » de même fond) | **toujours ouverte** : aucun composant d'accueil modifié ; à juger à l'œil par l'équipe |
| ANO-D096-03 (refus de `suiviCampagne` non testé) | **Corrigée** : `tests/entretiens-campagnes-lots-services.test.ts` joue le refus pour 1043, 1042 et RH en vue Manager ; je l'ai rejoué pour 7 profils et 5 identifiants invalides. Statut proposé : Vérifiée |
| ANO-D096-04 (libellé de test inversé, `ecrans-accueil-par-vue`) | **toujours ouverte** : fichier de test inchangé depuis la recette D-096 |

## 6. Non-régression
- **Aucun test supprimé ni affaibli** : 0 fichier supprimé ; 2 assertions modifiées dans `ecrans-entretiens.test.tsx`, uniquement pour ajouter les nouveaux champs aux données d'exemple ; 3 fichiers de tests ajoutés (+912 lignes).
- **Aucune fuite** du potentiel, de la 9-box ou de la maladie : réponses du manager sans clé `potentiel`, vue Collaborateur sans aucune mention, journal sans valeur, motif et complément jamais hors de la page RH, relances en nombres seuls.
- Import CSV, absences et recrutement : aucun fichier modifié hors `OffresClient.tsx` et son CSS (couleurs).

## 7. Anomalies (4 mineures, 0 bloquante, 0 majeure)
| # | Gravité | Constat | Statut |
|---|---|---|---|
| ANO-D097-01 | Mineure | La migration `20261124000001` n'est pas rejouable (colonnes, tables, déclencheur créés sans `if not exists`). Sans effet si Supabase l'applique une seule fois ; une reprise à la main après un échec partiel dans l'éditeur SQL demanderait un nettoyage. Vérifier en ligne que la migration est enregistrée comme appliquée. | Ouverte |
| ANO-D096-01 | Mineure | voir §5 | Ouverte |
| ANO-D096-02 | Mineure | voir §5 | Ouverte |
| ANO-D096-04 | Mineure | voir §5 | Ouverte |

Observations, sans anomalie : le quota de 10 par minute de la suppression et de l'annulation est partagé et compte aussi les tentatives refusées (voulu par l'avis RGPD, à connaître pour la démonstration) ; le manager voit « Potentiel manquant » sur une ligne, ce qui est la définition même du tableau (RG-ENT-25) ; la ligne du RH n'est affichée que si son entretien signé manque.

## 8. Reste à voir à l'œil, en ligne
- Appliquer et vérifier la migration `20261124000001` sur Supabase ; rejouer sur l'URL publique : modification d'une campagne lancée, suppression d'une campagne sans entretien commencé, annulation avec un entretien signé et un en cours, puis lecture par 1048, 1042 et 1046 (statut « Annulé », pas de motif).
- Lot de potentiel à 50 lignes avec la vraie base : temps de réponse, rapport des refus, double clic sur « Confirmer », expiration du jeton après 15 minutes.
- Relance : clic sur « Relancer les évaluateurs » (message de réussite non capturé dans mon rendu), puis lecture de la bannière chez l'évaluateur et dans « À faire maintenant » ; deuxième clic le même jour.
- Page Talent avec les vrais comptes : manager sans colonne Potentiel ni case de lot, RH avec sa propre ligne « Non communiqué », collaborateur refusé en tapant l'adresse à la main ; colonnes masquables et filtres sur tablette.
- Couleurs sur les vraies pages Recrutement (« Annuler l'offre » rouge, titres bruns) ; accueil des 3 rôles (bandeau et bloc « Demander à Jules », ANO-D096-02).
- Dernier jour de modification fixé par D-097 : 03/01/2027 ; gel le 10/01/2027 à 23 h 59.

## Corrections (20/11/2026, developpeur)

Les mineures ouvertes ont été corrigées, sans règle ni droit modifié et sans test affaibli. En attente de re-test par testeur-qa.

| # | Correction | Preuve |
|---|---|---|
| ANO-D097-01 | Migration `20261124000001` rendue rejouable (colonnes, tables, index, contraintes, déclencheurs et politiques recréés sans erreur). Commit `02d0dda`. | `tests/migration-campagnes-lots-rejouable.test.ts` : double application sur base remplie (campagne lancée, lot), structure, droits des fonctions et données identiques ; le test échoue sur l'ancienne version (« column annulee_le already exists ») |
| ANO-D096-01 | Corrigée dans le PV D-096 (section Corrections) | `tests/recrutement-bascule-salaire.test.ts` |
| ANO-D096-02 | Corrigée dans le PV D-096 (section Corrections) | `tests/accueil-fonds-differents-css.test.ts` |
| ANO-D096-03 | Déjà corrigée (retest du PV : Vérifiée), test de refus de `suiviCampagne` présent | `tests/entretiens-campagnes-lots-services.test.ts` |
| ANO-D096-04 | Corrigée dans le PV D-096 (section Corrections) | `tests/ecrans-accueil-par-vue.test.tsx` |

Contrôles : lint réussi, 93 fichiers et 1 526 tests verts (1 519 avant), build réussi.

