# PV de recette locale : filtres et recherche par mots (D-111, D-112, D-113)

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, dépôt au commit `dbbdea1` (filtres : `f4b72d9`, `efa61c1`, `19ed6a9`). **Aucune URL publique.**
- **Périmètre (consigne D-116)** : Kanban d'une offre et vivier. L'onglet « Candidatures » est en cours de suppression : **non recetté**. Constat : **il est encore accessible** dans le commit testé (route `/recrutement/candidatures` et onglet dans `OngletsRecrutement.tsx`) ; les contrôles serveur de la recherche « toutes candidatures » (`actionRechercheCandidatures`) ont été joués avant la consigne et passent, à rejouer seulement si l'onglet est conservé.
- **Références** : `docs/regles/filtre-candidatures.md` (RG-FIL-01 à 18), `docs/rgpd/filtre-candidatures.md` (CT-FIL-01 à 24), `docs/maquettes/filtre-candidatures.md`.
- **Méthode** : lint, tests, build ; script `docs/recette/scripts/filtres-recette.test.ts` (104 cas, base PGlite avec les migrations du dépôt, actions et services appelés directement, attendus tirés des règles) ; `filtres-minutage.js` (4 cas) ; `filtres-rendu.js` (Chromium 390/768/1280 px, copie hors dépôt, actions remplacées par un bouchon qui applique les vraies fonctions de lecture des mots, pages d'exemple, données fictives).

## Verdict : **Recette KO (locale)** : 1 majeure ouverte. Rien testé en ligne. C'est l'équipe qui déclare la fonctionnalité terminée.

Anomalies ouvertes : **0 bloquante, 1 majeure, 4 mineures.** Contrôles bloquants CT-FIL-01, 02, 03, 04, 06, 10, 20 : **réussis**.

## 1. Lint, tests, build
`npm run lint` : 0 erreur. `npm test` : **132 fichiers, 2238 tests passés**. `npm run build` : OK. Mon script : **104 cas sur 104 réussis** (5 échecs initiaux = erreurs de **mon** script : « ÉÀÇ » fait 3 lettres, « d » d'« enceinte » fait 1 lettre, date de candidature future pour la base, compteurs trop larges, nom d'offre contenant « vivier »).

## 2. Droits (CT-FIL-01 à 08, 10)
6 profils (RH vue RH, 1094, 1002, 1004, 1091 vue manager, 1091 vue collaborateur) × 9 appels directs (recherche, offre interdite, inconnue, mixte, Kanban de chaque offre, vivier avec et sans mot) : résultats conformes à RG-FIL-01.
- 1002 : 3 candidatures ; « paie » = Léa et Julie, total 3 (« 2 sur 3 ») ; « samir » et « test » : 0 ; Samir absent de toute réponse. 1094 : Samir seul. 1094 sur l'offre de 1002 : refus ; vivier fermé à 1002 et 1094.
- 1004, 1091 vue manager, 1091 vue collaborateur : `{statut:"refuse"}` partout, aucun nom ni nombre. Non connecté : `session`. Inactif : `session` (**simulé** par le contexte).
- **Offre hors périmètre = inexistante = forme invalide = mixte = type faux** : 8 formes, **réponse identique à l'octet** (`{"statut":"refuse"}`), traces de journal identiques, sans identifiant ni nom ; idem Kanban et page de l'offre.
- **Périmètre avant critères** : offre interdite + mot sensible, étape fausse, date fausse, mot court ou tri faux : toujours le refus, jamais un message de critère. Collaborateur avec mot sensible : refus simple.
- Vivier avec Karim et Léa : la recherche de 1002 ne renvoie aucune fiche vivier ni identifiant de fiche ; `listeVivier` refusé à 1002 avec ou sans critères.
- Réponses : aucune clé e-mail, téléphone, note, motif, CV, score, rang, compétences (lignes : 9 clés exactement).

## 3. Recherche (CT-FIL-09, 13, 20, 21)
Joués et conformes : mots entiers et débuts de mot (« excel » → Léa, Julie, Samir ; « cel », « exel », « recruter » → 0 ; « recruteme », « NEGOCIA », « neg »), casse et accents, ET (« PAIE sirh » → Léa), ordre indifférent, espaces multiples, 2 lettres minimum (« p », « é », « C++ » refusés), **5 mots acceptés, 6 refusés, doublons comptés une fois, 50 caractères acceptés, 51 et 500 refusés**, tris (nom, date croissante et décroissante, ordres exacts de RG-FIL-05), dates (bornes incluses, inversées, 2026-13-45, 31/02), étapes OU, source hors liste, tri « pertinence » refusé. **Zones jamais cherchées** : « example », e-mail entier, « 0639 », « 98 00 01 », « insuffisantes », « secrete », « entretien », « cv karim » → 0. « lea.marc » → Léa (par nom et prénom). **Injection** : `%`, `'; DROP TABLE…`, `<script>`, `null`, emoji, unicode, types faux (nombre, objet, tableau mixte) : jamais d'erreur serveur, jamais de résultat hors périmètre, aucune table modifiée. Kanban : « excel » retient Léa et Julie sur 3 ; étapes refusées. Aucun score, rang ou suggestion dans le Kanban ouvert.

## 4. Mots sensibles (RG-FIL-16, CT-FIL-16 à 18)
- **Saisie** (RH et manager 1002) : 31 libellés refusés (Handicapé, HANDICAPÉ, handicape, RQTH, Enceinte, enceintes, Syndicat CGT, syndicaliste, Maladie, malades, Santé, Santé-Pharma, Grossesse, Religion, Ethnie, Origine, « Relations syndicales, syndicat CGT », mot au milieu de 50 caractères…) ; **15 acceptés** (Mur d'enceinte, Enceinte acoustique, arrêts maladie, Référent handicap, Relations syndicales, Santé au travail, Syndic de copropriété, Maladresse, Santander, Originalité, Religare…). Rien créé par les refus. Message sans le mot ; la position n'apparaît que s'il y a plusieurs libellés (« … Vérifie la compétence n° 2. »).
- **Recherche** (candidatures, Kanban, vivier ; RH et manager) : « handicap », « enceinte », « syndicat », « paie handicap », « santé »… refusés en entier, même message, aucune liste. « syndic », « maladresse », « santander », « original », « religare » : acceptés. Expressions tolérées acceptées à la barre.
- **Entrée au vivier** avec « Maladie » déjà en base : `FIL_A_REFORMULER`, rien supprimé, 0 fiche créée. **Réactivation** avec « Syndicat » en base : refusée.
- **Journal** : 4 lignes `mot_exclu:recherche` ou `mot_exclu:saisie` pour 4 refus ; aucun mot, libellé ni nom. Non détectés « R.Q.T.H. » et « h a n d i c a p » : acceptés, comme écrit (S-FIL-07).
- Limite assumée : « mur d'enceinte » ne se tape pas à la barre (« d » fait 1 lettre).

## 5. Adresse, journaux, mémoire, débit (CT-FIL-11, 12, 19, 24)
- Chromium : adresse = codes seulement (`?e=nouveau`, `?t=COMPTA`), **aucun mot** dans l'adresse, les en-têtes, le `Referer`, les cookies, le stockage local ; titre d'onglet fixe (« Vivier », « Offre d'emploi »). Les mots sont dans le **corps** de 7 requêtes POST. Mots conservés au rechargement (sessionStorage, avec identifiant et vue), effacés par « Tout effacer ». Purge à la déconnexion, au changement de vue et à la connexion : **appel de `purgerNavigateur` vérifié par lecture et par les tests du dépôt, non rejoué en navigateur réel**.
- Journal : recherches réussies (candidatures, Kanban, vivier) = **0 ligne**, aucun mot dans `journal_recrutement` ni `journal_acces`.
- **Débit** : 100 appels de 1091 → 30 acceptés, 70 refusés, message « Trop de recherches, réessaie dans un instant. », **une seule ligne `recherche:debit`** ; 20 valides + 5 mots sensibles + 5 offres interdites + 1 → refusée ; collaborateur : refus comptés ; deux managers = deux compteurs ; 1091 vue RH + vue manager = même compteur ; Kanban + vivier + candidatures partagent le compteur ; appel sans critère non compté (RG-FIL-17 point 1) ; reprise après la fenêtre.

## 6. Rendu Chromium (390 / 768 / 1280 px ; pages d'exemple du vivier et du Kanban)
Débordement horizontal : **0** partout. Popover (768, 1280) : `aria-expanded`, 12 cases, **Échap ferme et rend le focus au bouton**. Tiroir (390) : 14 cases, aucune cible sous 44 px (hors champs de date à 21 px mesurés sur l'ancienne page de test, non reproduits sur le vivier), « Voir 0 personne », Échap rend le focus au bouton « Filtres (2) ». Pastilles et « Tout effacer » (apparaît avec un filtre, disparaît ensuite, focus sur le champ). Kanban : « excel » → « 1 sur 1 », « 0 sur 1 » (Refusé), « 0 sur 0 » ; filtre sans résultat → « 0 sur m » dans chaque colonne, compteur « 0 candidature sur 3 », état vide avec « Tout effacer » ; **Offre et Étape absents** ; à 390 px un seul bouton « Filtres ». Vivier : « 1 personne sur 2 » pour « sirh excel », aide « utilise le filtre Étiquette ». Consigne « Ne partage pas de capture d'écran » et aide « 2 lettres au moins… » visibles. Captures (fictives) : `docs/recette/preuves/filtres-retest-popover-1280.png`, `filtres-retest-tiroir-390.png`, `filtres-retest-kanban-1280.png`, `filtres-retest-vide-768.png`.

## 7. Anomalies

### ANO-FIL-01 — Entrée tapée aussitôt après un mot sensible crée la pastille ; ensuite toute recherche reste refusée
- **Version / rôle** : local `dbbdea1` · RH 1091 en vue RH (même composant sur le Kanban et le vivier).
- **Étapes** : 1. Dans la barre, taper « handicap » puis Entrée **sans attendre** (moins de 300 ms, comme une personne). 2. Taper « paie » puis Entrée.
- **Attendu** : RG-FIL-16 point 8 : « aucune pastille créée », liste précédente conservée.
- **Obtenu** : pastille « handicap » créée et gardée en session ; le message neutre reste ; « paie » n'est pas ajouté ; la personne est bloquée jusqu'à retrait de la pastille. Avec une pause de 900 ms avant Entrée : correct. Cause : `entree()` ne connaît pas encore la réponse du serveur (envoi différé de 300 ms). Script : `docs/recette/scripts/filtres-minutage.js`. Aucune fuite de donnée de candidat.
- **Gravité** : **Majeure** · **Statut** : Ouverte

### ANO-FIL-02 — Limite à la minute civile et non à 60 secondes glissantes
- **Attendu** : RG-FIL-17 point 2 (60 s glissantes). **Obtenu** : `date_trunc('minute', now())` : 30 appels à 12:00:59 puis 30 à 12:01:00 passent (60 en 2 s). **Gravité** : **Mineure** (écart d'implémentation assumé par le développeur, risque faible) ; à corriger ou à acter dans la règle. **Statut** : Ouverte

### ANO-FIL-03 — Onglet « Candidatures » encore accessible
- Au commit testé, route et onglet existent (D-116 en cours). **Gravité** : **Mineure** (à vérifier après le commit de suppression : adresse directe `/recrutement/candidatures` et `actionRechercheCandidatures` doivent disparaître ou rester contrôlés). **Statut** : Ouverte

### ANO-FIL-04 — « / » ne met pas le focus dans la barre de filtres
- **Attendu** : maquette §7 (« / » met le focus dans la barre). **Obtenu** : « / » reste le raccourci global vers la recherche de l'accueil (qui ne renvoie aucun candidat, RG-FIL-13 respecté). **Gravité** : **Mineure** (écart à la maquette, pas à une règle). **Statut** : Ouverte

### ANO-FIL-05 — Contrôle unique du stock de compétences sensibles absent
- **Attendu** : RG-FIL-16 point 11 (f) : comptage informé au RH_ADMIN. **Obtenu** : aucun script ni écran. Le point 11 (c) (« fiche non enregistrable ») est sans objet : aucune modification de candidature n'existe. **Gravité** : **Mineure** (jeu fictif sans cas). **Statut** : Ouverte

## 8. Jugement des 5 écarts du développeur
| Écart | Jugement |
|---|---|
| (a) Étiquettes du vivier en ET | **Pas une anomalie du code** : conforme à RG-VIV-07 (« Deux filtres d'étiquettes → ET ») et à l'écran (« Une personne doit avoir toutes les étiquettes cochées »). **RG-FIL-12 se contredit** (« OU … comme RG-VIV-07 ») : à corriger par rh-metier. Joué : COMPTA + RH = 0. |
| (b) Tutoiement | **Pas une anomalie** (décision de l'équipe) : corriger la **règle** RG-FIL-16 à 18 (« Vérifiez », « Indiquez », « réessayez »). Textes vus : « Vérifie la compétence n° 2. », « réessaie ». |
| (c) Minute civile | **Anomalie mineure** ANO-FIL-02. |
| (d) Raccourci « / » | **Anomalie mineure** ANO-FIL-04 (maquette). |
| (e) Carte déplacée non jouée | **Pas une anomalie** : le Kanban ne propose que mots, source et date, qui ne changent pas quand on déplace une carte : le cas « ne correspond plus » ne peut pas se produire (code atteignable seulement si une autre personne modifie la fiche). RG-FIL-07 point 3 à nuancer. Non jouée en navigateur. Observation : chaque déplacement sous filtre relance une recherche, donc compte pour 1 des 30. |

## 9. Non-régression
- **Aucun test supprimé ni affaibli** : `tests/` = 914 lignes ajoutées, 10 retirées sur 2 fichiers. Les **4 contrôles du vivier réécrits** sont justifiés par RG-FIL-15 (D-111) : égalité exacte de « compétence » remplacée par la barre à débuts de mot (« SIR » passe de `[]` à Benali + Marchand, **et** « IRH » milieu de mot → `[]` ajouté), « nom contient » remplacé par « lea » via la barre, texte du compteur et libellé « Effacer les filtres » → « Tout effacer ». Aucune assertion de droit ou de confidentialité retirée.
- **Kanban** : seuls retraits dans `KanbanClient.tsx` = signature, import et compteurs de colonne remplacés par « n sur m » ; déplacements, refus, saisie inchangés. **Statistiques** : aucun fichier modifié. Bouton « Exporter » du Kanban (existant) : exporte **toute** l'offre, sans tenir compte du filtre (remarque pour RG-FIL-14 point 3, non testé en profondeur).

## 10. Reste à voir à l'œil en ligne
URL publique : journaux Vercel sans aucun mot (corps POST) ; purge des mots à la déconnexion, à la connexion et au changement de vue avec de vraies sessions ; inactif réel (D-004) ; fonction SQL du débit sur Supabase réel ; tiroir tactile sur vrai téléphone et Kanban à 6 colonnes (défilement horizontal à 1280 px) ; absence de l'onglet Candidatures après D-116 ; relecture des captures (noms fictifs seulement, RG-FIL-18).

## 10. Corrections (développeur, 22/11/2026)
| Anomalie | Correction | Test |
|---|---|---|
| **ANO-FIL-01** (majeure) | Entrée n'ajoute plus de pastille tout de suite : si le serveur n'a pas encore répondu, la recherche est envoyée aussitôt et la pastille n'est créée **qu'après un verdict favorable**. Un mot refusé (sensible, trop court…) ne crée **aucune pastille**, **rien n'est mémorisé** en session, le texte reste dans le champ et la recherche suivante n'est plus bloquée. Règle de décision isolée dans `src/lib/recrutement/filtre-entree.ts`. | `tests/filtre-entree.test.ts` (5 cas) |
| **ANO-FIL-02** | Limite de 30 recherches sur **60 secondes glissantes** (fonction `consommer_debit_glissant`, **migration `20261127000001`** : seule migration de ce lot, à appliquer en base Supabase, contrôle `controle-migrations.sql` mis à jour). Les autres limiteurs ne changent pas. | `tests/filtre-services.test.ts` (30 appels à cheval sur deux minutes civiles refusés ; appels vieux de 61 s non comptés ; même compteur sur le Kanban) |
| **ANO-FIL-03** | L'onglet « Candidatures » est supprimé (D-116 D) : page, tableau et entrée d'onglet retirés, `/recrutement/candidatures` n'existe plus. L'action serveur `actionRechercheCandidatures` et le service `rechercherCandidatures` sont **conservés avec tous leurs contrôles de droit, de débit et de mots sensibles** (la recette scriptée les appelle) ; aucun écran ne les appelle. Les contrôles d'interface (barre unique, pastilles, consigne de capture, compteur) sont transférés sur le composant commun utilisé par le Kanban et le vivier. | `tests/filtre-ecrans.test.tsx`, `tests/filtre-services.test.ts` |
| **ANO-FIL-04** | « / » met le curseur dans la barre de filtres de la page de recrutement (Kanban, vivier) ; ailleurs, comportement inchangé (recherche de l'accueil). Sans effet dans un champ de saisie. | `tests/filtre-entree.test.ts` |
| ANO-FIL-05 | Non traitée (mineure, hors lot). | |

**Bouton « Exporter » du Kanban (documenté, non modifié)** : il exporte **toutes** les candidatures de l'offre, **sans tenir compte du filtre actif** (recherche, source, date). Comportement existant conservé à la demande de l'équipe ; l'écran ne dit pas que le filtre est ignoré. À trancher par rh-metier pour RG-FIL-14 point 3 (exporter la liste affichée ou l'offre entière, avec un libellé explicite).
