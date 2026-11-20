# PV de recette locale — tiroir de Jules, palette A, accueil v2, barre latérale (D-100, D-101, D-102)

- **Date / testeur** : 20/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, commits `08ce669` à `fbb7f38` (HEAD). **Pas d'URL publique** : recette locale uniquement. Le critère « testé en ligne » n'est donc pas atteint.
- **Méthode** : `npm run lint`, `npm test`, `npm run build` sur le dépôt ; lecture du code ; copie hors dépôt du HEAD (proxy retiré, actions serveur de l'assistant remplacées par des appels du vrai service avec un contexte fictif, page d'exemple `/demo` qui monte la vraie coquille et le vrai accueil) ; Chromium/Playwright à 390, 768, 1280 px (tactile émulé sous 1024 px) ; appels directs du vrai service par script. Données fictives. Les attendus viennent de `docs/rgpd/module-c-et-assistant.md` (CT-AST-16 à 29), `docs/maquettes/tiroir-jules.md` et `accueil-todo-v2.md`.
- **Limite** : aucun écran réel connecté n'a pu être rendu (pas de base). Les droits des pages et le changement de vue réel (`actionChangerVue`) ne sont donc vérifiés que par lecture du code et par les tests existants.

## Verdict : **Recette KO** (2 anomalies majeures ouvertes, 3 mineures ; rien de bloquant)

## 1. Lint, tests, build
- `lint` (tsc) : 0 erreur. `test` : **100 fichiers, 1636 tests, tous verts**. `build` : OK.
- Non-régression : aucun fichier de test supprimé (+31 tests, 1486 → 1517). Des assertions anciennes de la carte « À faire maintenant » (plafond 3 lignes, « et 4 autres », « 1 action demande ton attention ») ont été **réécrites** pour D-102 (2 groupes, 5 par groupe) : changement de règle voulu, remplacé par des tests v2 équivalents (`accueil-v2.test.tsx`), pas un affaiblissement. Aucune migration (`supabase/` inchangé) ; `src/lib/assistant/` : +117 lignes (fiches, fil, service), aucune règle de droit assouplie à la lecture.

## 2. CT-AST-16 à 29 (navigateur + script + code)
| CT | Résultat | Preuve |
|---|---|---|
| 16 poste partagé | OK | changement de jeton puis focus : clés du tiroir supprimées, tiroir fermé, fil absent après rechargement |
| 17 expiration, compte inactif | OK (code) | `/deconnexion` (expiration, inactif) et le proxy mènent à `/connexion`, qui purge (`PurgeALaConnexion`) ; `GardeInactivite` purge ; cookie de jeton supprimé ; jeton absent = purge |
| 18 deux comptes | OK | jeton différent = purge avant affichage |
| 19 changement de vue | OK | RH → vue Collaborateur : aucune clé, aucune question RH. Le vrai sélecteur purge puis recharge entièrement la page (code) |
| 20 falsification | OK avec réserve | `<img onerror>`, code inconnu, texte, JSON cassé, date piégée : rien ne s'exécute, clé effacée. Réserve (ANO-QA-05) |
| 21 / 22 / 23 | OK | stockage = codes et dates seulement ; ni nom saisi ni solde ; après rechargement « Réponse non conservée » ; question de salaire : refus, `memoire: null` |
| 24 expiration 30 jours | OK | entrée à J-31 supprimée, J-30 gardée ; 10 au plus (tests) |
| 25 Tout effacer | OK | clés vides dans l'onglet et dans un second onglet ; confirmation affichée |
| 26 paramètre `?jules=` | OK avec écart | valeurs inconnues ou piégées (`x"]`, `<script>`) : aucun halo, aucun message, paramètre retiré ; écart ANO-QA-03 |
| 27 rejeu par code | OK | code hors rôle, code inventé, `&id=1042`, objet avec id : réponse neutre identique ; rafale de 100 : 60 réponses puis 40 « limite » ; manager en vue Collaborateur refusé sur un code de vue Manager |
| 28 journal serveur | OK | lignes `{code, role, vue, resultat}` uniquement ; aucun texte, nom, solde, paramètre |
| 29 mention et bouton | OK | « Ton historique reste sur cet appareil », « 30 jours », « Tout effacer » visibles |

## 3. Accueil v2 (rendu, 3 rôles et RH en vue manager et collaborateur)
- **Ordre** identique dans les 5 contextes : Bonjour, phrase, état du jour, barre « Demande à Jules », « Mes tâches » (À faire, En cours). 7 actions : 5 lignes + « et 2 autres ». Aucun débordement horizontal.
- États vide (« Tout est à jour ») et panne (message d'erreur, pas de « à jour ») : OK. Aucune donnée sensible dans les tâches (textes et libellés relus : nombres et dates seulement, pas de type d'absence).
- **Cohérence état / tâches : ÉCHEC** quand une source est en panne et qu'une autre ne renvoie que des informations (ANO-QA-01, capture `accueil-v2-retest-mixte-collab-1280.png`).

| Rôle / vue | Ordre | Plafond 5 | Vide / panne | Source en panne + infos seules |
|---|---|---|---|---|
| RH | OK | OK | OK | KO |
| Manager | OK | OK | OK | KO |
| Collaborateur | OK | OK | OK | KO |
| RH en vue Manager | OK | OK | OK | KO |
| RH en vue Collaborateur | OK | OK | OK | KO |

## 4. « Y aller » (5 chemins)
| Chemin | 1280 | 768 / 390 |
|---|---|---|
| Créer une offre (RH) | OK : halo, « Ici », « étape 1 sur 2 », tiroir fermé, étape suivante demandée avec `?jules=creer-offre-2` | OK |
| Poser un congé (collaborateur) | OK | OK |
| Onboarding (RH) | OK | OK |
| Valider (manager) | OK (halo sur la page d'arrivée par adresse ; pas de bandeau, une étape) | idem |
| Importer (RH) | OK | **KO** : message « Tu n'y as peut-être pas accès » (ANO-QA-02) |

Étape 2 par adresse : halo présent pour les 4 repères testés. Mouvement réduit : animation `none`, contour de 3 px maintenu ; Échap retire le halo. Manager sur « créer une offre » : « Y aller » non proposé (conforme à la matrice).

## 5. Palette A
- Script de contraste relancé : **0 échec** (action/blanc 8,0 ; lien/crème 7,5 ; focus ≥ 6,5 ; navigation active 10,3 ; corail sur crème 5,03 ; statuts 6,3 à 9,6). Halo et étiquette : indigo/blanc 8,0.
- Aucun vert ou sauge en couleur d'action : plus aucun ancien code couleur ; seuls les statuts « succès » restent verts. Reste des noms et commentaires « sauge » (ANO-QA-04).

## 6. Barre latérale et 7. Rendu
- 256 → 72 → 0 px à la flèche gauche de la poignée, retour par flèche droite, bouton Entrée, « Masquer le menu » ; état conservé au rechargement ; focus de la poignée visible (2 px indigo). Aucun débordement à 390/768/1280 ; en tactile (390 et 768), aucune cible interactive sous 44 px ; focus visible sur 14 tabulations (la barre de question montre son contour sur son cadre).
- Captures : `accueil-v2-retest-rh-1280.png`, `accueil-v2-retest-manager-390.png`, `accueil-v2-retest-mixte-collab-1280.png`, `accueil-v2-retest-yaller-rh-1280.png`, `accueil-v2-retest-yaller-collab-390.png`.

## Anomalies
- **ANO-QA-01 — Majeure — « Tout est à jour » affiché alors qu'une source est en panne.** Collaborateur : source entretiens en panne, une demande en attente (information) : carte `lignes`, `etatDuJour` renvoie `a_jour` (`accueil-phrases.ts`, `composerCarte` oublie la panne dès qu'une ligne existe). Attendu : jamais « Tout est à jour » (RG-GTA-137). Même effet pour les 3 rôles. Aucun test ne couvre ce cas.
- **ANO-QA-02 — Majeure — « Y aller » vers Importer inopérant sous 1024 px.** La barre du bas (`entreesBas`) n'a pas d'entrée « Imports » ; la cible est introuvable et la bulle dit à tort que l'accès manque (M-JUL-33). Attendu : halo ou consigne adaptée au téléphone.
- **ANO-QA-03 — Mineure — CT-AST-26.** Un collaborateur arrivant avec `?jules=creer-offre-1` voit halo et bandeau « Clique sur « Recrutement » » sur « Offres ouvertes » ; l'attendu est « aucun halo » pour un chemin d'un autre rôle, et le libellé diffère du menu.
- **ANO-QA-04 — Mineure — dette de nommage.** Variables `--jules-sauge-*`, commentaires « vert/sauge » et script de contraste intitulé « Sauge & corail » à renommer (aucun effet visible).
- **ANO-QA-05 — Mineure — fil restauré.** Pour un code valide, un texte falsifié du stockage de session est affiché tel quel sous « Jules » (en texte inerte, aucune exécution). Souhaitable : recalculer le texte depuis la fiche.

Bilan : 2 majeures, 3 mineures, 0 bloquante. Cas joués : environ 70 (14 CT, 5 contextes × 4 états, 6 chemins × 3 tailles, 4 repères d'adresse, 9 mesures de barre et cibles) ; échecs : 3 groupes (ANO-QA-01, 02, 03).

## Reste à voir à l'œil en ligne
URL publique et déploiement ; vrai changement de vue, vraie déconnexion, expiration réelle à 30 min ; étape 2 « Y aller » sur les vraies pages (créer une offre, onboarding) ; vrai « Demandes à valider » ; contenu réel de l'accueil v2 avec les comptes de démo ; rendu sur 13 pouces et vraie tablette tactile ; lecteur d'écran ; cookie `jules_jeton` en HTTPS (`secure`) ; accueil du manager avec le tableau replié.

## Corrections (développeur, 20/11/2026, 08:20 → 08:27 UTC) : à re-tester par testeur-qa
Un commit par anomalie ; lint, tests (1636 → 1645, aucun affaibli) et build verts à chaque étape.
| Anomalie | Correction | Test |
|---|---|---|
| ANO-QA-01 | `composerCarte` marque la carte « panne » dès qu'une source échoue ; `etatDuJour` renvoie « panne » (jamais « à jour ») si seules des informations restent ; message « Je n'arrive pas à tout lire pour l'instant » au-dessus des autres lignes | `accueil-v2.test.tsx` |
| ANO-QA-02 | Sous 1024 px, « Y aller » vers Importer vise « Collaborateurs » (dans la barre du bas du RH) avec la consigne « Sur téléphone, ouvre « Collaborateurs », puis choisis « Imports » » ; plus de faux message d'accès | `jules-accompagnement.test.tsx` |
| ANO-QA-03 | Le serveur envoie la liste des chemins permis au rôle et à la vue (`cheminsAutorises`) ; un chemin hors liste, par l'adresse ou par « Y aller », est ignoré : ni halo, ni bandeau, ni fermeture du tiroir | `jules-accompagnement.test.tsx` |
| ANO-QA-04 | `--jules-sauge-doux` et `--jules-sauge-texte` renommées `--jules-action-doux` et `--jules-action-doux-texte` (CSS, scripts, charte, design system) ; commentaires corrigés ; script de contraste : 0 échec | tests existants + script |
| ANO-QA-05 | Le fil de l'onglet ne conserve plus que des codes ; au rechargement le serveur recalcule le texte des fiches valides (`restaurerFilAction`), tout texte écrit à la main dans le stockage est ignoré et effacé ; code sensible, hors rôle ou inconnu : ignoré | `jules-memoire.test.ts`, `jules-memoire-serveur.test.ts` |
Écart assumé : les tests de lecture du fil (CT-AST-20 et 22) attendaient un texte conservé ; ils attendent désormais des codes seuls (protection plus stricte).
