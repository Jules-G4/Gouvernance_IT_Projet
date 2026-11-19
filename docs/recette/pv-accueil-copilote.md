# PV de recette locale : accueil copilote et Jules Experience 2.0 niveau 1 (D-094, D-095)

- **Date / testeur** : 19/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, commits `08ce669` à `cff9d60`. Sans Supabase ni URL publique (injoignable).
- **Méthode** : `npm run lint`, `npm test`, `npx next build` ; lecture du code et du diff `9def167..HEAD` ; rendu Chromium 390, 768, 1280 px (tactile émulé sous 1024 px) sur copie hors dépôt du HEAD, avec les vrais composants, la vraie feuille de style et la page d'exemple `/demo-accueil` (méthode de `docs/recette/scripts/passe-graphique-accueil-copilote.js`). Données fictives.

## Verdict : **Recette locale OK, sous réserve de la recette en ligne** (aucune anomalie bloquante ou majeure ; 9 mineures). Ce n'est pas « Recette OK » au sens du CDC : il manque le test sur l'URL publique. C'est l'équipe qui déclare la fonctionnalité terminée.

## 1. Outils
| Contrôle | Résultat |
|---|---|
| `npm run lint` (tsc) | réussi |
| `npm test` | 86 fichiers, **1 387 tests verts** |
| `next build` | réussi |

## 2. Résultat par rôle et par vue
Compte 1091 (RH), 1002 (manager), 1004 (collaborateur), 1094, 1048 : couverts par les tests de rôle x vue (`ecrans-accueil-par-vue`, `accueil-copilote-*`), la lecture du code (la vue active est relue côté serveur dans `page.tsx` et `chargerCarte`) et le rendu. Les comptes 1094 et 1048 n'ont pas de page d'exemple dédiée : cas équivalents aux trois profils types, à regarder en ligne.

| Contrôle | RH | Manager | Collaborateur | RH ou manager en vue collaborateur |
|---|---|---|---|---|
| Ordre : barre fine, Bonjour + phrase de Jules, état du jour, « Comment puis-je t'aider ? », « À faire maintenant », agenda et contexte | OK | OK | OK (sans barre) | OK (sans barre, mention de la vue) |
| État du jour avec icône et mot ; jamais « Tout est à jour » en cas de panne | OK | OK (tableau en panne = « Je n'arrive pas à tout lire ») | OK | OK |
| Actions directes propres à la vue ; aucun lien vers une page interdite | OK (4, dont l'onglet Campagnes) | OK (4) | OK (4) | OK (actions du collaborateur, ni `/imports` ni `/absences/a-valider`) |
| Question inline : même action serveur que `/assistant` (limite 60/min, refus neutre, journal sans texte libre ; `lib/assistant` non modifié) ; réponse sur place, focus sur la réponse | OK | OK | OK (rendu : réponse et lien `/absences`) | OK |
| Progression : deux chiffres, rien si la lecture échoue | OK (63 %-style : « n entretiens signés sur m ») | OK | OK (« étape n sur 4 ») | OK |
| Phrases déterministes (jour de l'année, heure de Paris, rendu serveur), pas de santé, 9-box ni potentiel ; nombres côté RH et manager seulement | OK | OK | OK (aucun nombre sauf le solde existant) | OK |
| Tableau manager replié, chiffres identiques, liens de semaine et de périmètre ouvrent le tableau | n.a. | OK (test dédié + rendu) | n.a. | RH en vue manager : OK |

Transverse :
- **Visite guidée** : Échap ferme, « Passer » fonctionne, non réaffichée après fermeture, relançable par « Revoir la visite », `localStorage` bloqué (proposée et passée en un clic), focus piégé dans la boîte, clé `visite-vue` = « 1 » (aucune donnée personnelle) : **OK**.
- **Tutoiement** : recherche de tout vouvoiement dans `src/` : restent seulement les modèles de refus aux candidats (autorisé) et **2 résidus** dans les messages d'import (ANO-AC-02).
- Slogan en pied (`Coquille` > `PiedDePage`) : OK. Aucun « (0) » dans la navigation (`compteur > 0`). `/assistant` avec Jules et bulle d'accueil : OK.
- **Accessibilité mesurée** (27 rendus) : un seul `h1` « Bonjour {prénom} », régions nommées, `role=status`, focus visible sur 40 tabulations, ordre clavier = ordre visuel (menu, barre, question, actions, première ligne), **0 contraste sous le seuil**, **0 débordement horizontal**, cibles tactiles ≥ 44 px sauf ANO-AC-05 (≥ 24 px partout).
- Non rejoué sur la page d'exemple : le raccourci « / » (dépend de la vraie route `/`, couvert par les tests existants).

## 3. Non-régression
Depuis `9def167` : aucun test supprimé ; modifications de tests = textes (Salut vers Bonjour, vous vers tu) et ajouts ; les assertions de droits (pas de recherche de personnes, pas d'import ni de validation pour le collaborateur) sont conservées ; `vitest.config.mts` : seuls les délais d'attente sont allongés (30 s) pour des tests de base embarquée, sans affaiblir une assertion. Aucun fichier de `supabase/`, `docs/regles/`, `docs/rgpd/` ni de droits modifié. `src/lib/import` : messages seulement.

## 4. Anomalies (toutes Mineures, détail dans ce PV)
| # | Gravité | Constat | Correction proposée |
|---|---|---|---|
| ANO-AC-01 | Mineure | L'état du jour compte les lignes d'information : un collaborateur dont la seule ligne est « ta demande est en attente » voit « 1 action demande ton attention » (conforme à la lettre de la spec §3, trompeur) | Compter seulement les lignes sans `information`, ou dire « 1 point à voir » ; décision de l'équipe |
| ANO-AC-02 | Mineure | Vouvoiement résiduel : `src/lib/import/ligne.ts:128` « renseignez », `src/lib/import/moteur.ts:507` « donnez » | Passer à « renseigne », « donne » (et adapter les tests) |
| ANO-AC-03 | Mineure | Pas de lien d'évitement « Aller à l'essentiel » (libellé défini, jamais utilisé) | Ajouter le lien en tête de la coquille |
| ANO-AC-04 | Mineure | Dernière carte de la visite : « Passer la visite » disparaît (seul « C'est parti » ; Échap fonctionne) | Garder « Passer » visible sur les 3 cartes (spec §9) |
| ANO-AC-05 | Mineure | Lien « Voir qui est absent ces jours-là » du tableau manager : 38 px de haut au tactile (390 et 768) | Porter la cible à 44 px |
| ANO-AC-06 | Mineure | Phrase manager « Rien à décider ce matin » affichée l'après-midi | Dire « Rien à décider pour l'instant » |
| ANO-AC-07 | Mineure | Phrase collaborateur « Ta prochaine absence commence dans n jours » (spec §2) non implémentée | Implémenter ou la retirer de la spec |
| ANO-AC-08 | Mineure | Jules à 190 à 215 px de haut à 768 px (spec : 120 px) | Plafonner à 120 px en tablette |
| ANO-AC-09 | Mineure | RH : la phrase dit « ta décision », la ligne de la carte « ta correction » pour les mêmes lignes d'import | Aligner les deux libellés |

Aucune anomalie bloquante ni majeure ouverte.

## 5. Captures (8)
`docs/recette/preuves/accueil-copilote-retest-` : `collab-390`, `collab-panne-390`, `collab-rien-390`, `manager-390`, `manager-ouvert-1280`, `rh-768`, `rh-1280`, `visite-390` (.png). Les captures montrent le bouton de l'outil de développement Next.js (rond « N ») et la barre de navigation mobile fixe qui masque une puce : artefacts de la copie de test.

## 6. Reste à contrôler à l'œil en ligne
1. Les trois comptes réels (1091, 1002, 1004, 1094, 1048) sur l'URL publique : phrase, état du jour et carte cohérents avec les vraies données.
2. Raccourci « / » et ordre de focus sur la vraie page.
3. Visite guidée au premier passage sur un navigateur neuf, puis après rechargement.
4. Question inline : réponse neutre hors rôle, message de limite après 60 questions.
5. Rendu 13 pouces et tablette réels : taille de Jules, repli du tableau manager, chiffres du tableau identiques à l'ancienne page.
6. Aucun écart d'hydratation dans la console du navigateur ; poses de Jules (« bravo » sur « Tout est à jour »).

## 7. Corrections (lot du 19/11/2026)

| # | Statut | Correction |
|---|---|---|
| ANO-AC-01 | Corrigée | L'état du jour ne compte que les vraies actions ; une carte faite seulement de lignes d'information affiche « Tout est à jour ». Test ajouté. |
| ANO-AC-02 | Corrigée | « renseigne » et « donne » dans les messages d'import (aucun test n'avait besoin de changer). |
| ANO-AC-03 | Non faite | Lien d'évitement : à décider (nouvelle fonction). |
| ANO-AC-04 | Corrigée | « Passer la visite » reste visible sur la dernière carte. |
| ANO-AC-05 | Corrigée | Le lien « Voir qui est absent ces jours-là » prend la cible de 44 px au tactile. |
| ANO-AC-06 | Corrigée | « Rien à décider pour l'instant. » |
| ANO-AC-07 | Non faite | Phrase « prochaine absence » : à coder ou à retirer de la spec (décision de l'équipe). |
| ANO-AC-08 | Corrigée (à voir à l'œil) | Jules plafonné à 120 px de haut en tablette (une ligne de CSS). |
| ANO-AC-09 | Corrigée | La phrase RH dit « ta correction », comme la ligne de la carte. |

À re-tester par testeur-qa, y compris en ligne.
