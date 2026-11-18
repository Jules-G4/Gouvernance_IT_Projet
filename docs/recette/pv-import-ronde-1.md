# Procès-verbal — Recette de l'import CSV et de la connexion, ronde 1

| Élément | Valeur |
|---|---|
| Date | 18/11/2026 |
| Testeur | testeur-qa (à faire confirmer par un membre de l'équipe) |
| URL testée | https://gouvernance-it-projet.vercel.app |
| Version | branche `main`, commit `1a01be4` (« Merge pull request #3 … refonte-charte-jules ») ; `origin/main` identique |
| Identifiants utilisés | **Aucun** (testeur-qa n'a ni demandé ni reçu de mot de passe). Seule une adresse fictive `personne.inexistante@exemple.invalid` a été saisie pour tester le message d'échec. |
| Plan | `plan-recette.md` · Anomalies : `anomalies.md` · À jouer : `a-jouer-par-l-equipe.md` |
| Ce que ce PV couvre | Ce qu'il est possible de vérifier **sans connexion** sur l'URL publique, le moteur en local, la suite de tests, le build et la lecture du code. **Rien d'authentifié n'a été joué.** |

## 1. Résultats

### 1.1 En ligne, sans connexion (QA-web)

| # | Contrôle | Cas du plan | Résultat | Preuve |
|---|---|---|---|---|
| 1 | 12 adresses protégées (`/`, `/moi`, `/administration`, `/administration/import`, `…/historique`, `…/rapports/<id>`, `/administration/incoherences`, `…/historique`, `…/incoherences/<id>`, `/administration/xyz`, `/dev/composants`, `/collaborateurs`) → **307 vers `/connexion`**, corps de 15 octets (« Redirecting... »), aucune donnée | TC-AUTH-01, TC-DRT-01, 10, 15 (partie sans session) | **OK** | `preuves/controles-sans-connexion.txt` |
| 2 | Appel « action serveur » simulé (POST avec en-tête `Next-Action`) vers l'import et vers une décision d'incohérence, sans session → 307 vers la connexion, rien exécuté, aucune ligne créée | CT-IMP-04 / CT-INC-04 (partie sans session) | **OK** | idem |
| 3 | Méthodes PUT et DELETE sur `/administration/import` sans session → 307 | TC-DRT-33 | **OK** | idem |
| 4 | Cookies forgés (`jules_activite` + faux jeton `sb-x-auth-token`) → toujours renvoyé à la connexion | CT-IMP-10 (esprit) | **OK** | idem |
| 5 | En-têtes de sécurité de la page de connexion : `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `Strict-Transport-Security` (2 ans, includeSubDomains, preload), `Cache-Control: private, no-cache, no-store` ; `<meta name="robots" content="noindex, nofollow">` | TC-AUTH-19 | **OK** | idem |
| 6 | Pas de `Content-Security-Policy` ni de `Permissions-Policy` | — | Observation OBS-02 (non exigé) | idem |
| 7 | Fichiers du dépôt non servis (`/docs/...`, `/supabase/migrations/...`, `/.env`, `/.git/config`, `/api/...`) → 307 ; `/_next/image?url=/etc/passwd` → 400 | CT-IMP-14 | **OK** | commandes `curl` |
| 8 | Aucune clé secrète (`sb_secret_…`, jeton `eyJ…`) dans la page de connexion ni dans ses 9 scripts JavaScript | CT-IMP-14, TC-DRT-16 | **OK** | `controles-sans-connexion.txt` |
| 9 | Noms de variables `SUPABASE_SERVICE_ROLE_KEY` et `DEMO_PASSWORD` présents dans un script public (texte d'un message d'erreur) — **aucune valeur** | CT-IMP-14 (esprit) | **ANO-001 (Mineure)** | idem |
| 10 | Mot de passe de démo : présent **uniquement** dans `README.md` ; 0 occurrence dans les autres fichiers du dépôt (5 branches), 0 dans l'historique git hors README, 0 dans `docs/`, 0 dans les pages et scripts publics (la valeur n'a jamais été affichée ni copiée) | TC-DRT-16, TC-IMP-29.3 | **OK** | commandes `git grep` / `git log -S` (comptages uniquement) |
| 11 | Entrée injectée dans `?motif=<script>…` : non reflétée dans la page | CT-IMP-17 (esprit) | **OK** | `curl` |
| 12 | Message d'échec pour une adresse **inconnue** : « Identifiant ou mot de passe incorrect. Vérifiez votre e-mail professionnel et votre mot de passe. » (même message que pour un mauvais mot de passe d'après le code `seConnecter`) | TC-AUTH-08 | **OK** pour l'adresse inconnue ; mauvais mot de passe d'un vrai compte : À JOUER | `preuves/connexion-390-mauvais.png` |
| 13 | Soumission vide : « Saisissez votre e-mail professionnel. » et « Saisissez votre mot de passe. » ; focus renvoyé sur le champ e-mail | TC-AUTH-09 | **OK** | `preuves/connexion-390-erreur-vide.png` |

### 1.2 Page de connexion (grille V du plan de refonte, Playwright, chromium, `deviceScaleFactor 1`)

| Critère | Résultat | Mesure |
|---|---|---|
| V-01 conformité à `01-connexion.png` | **OK**. Écart voulu X-01 : « Mot de passe oublié ? Contactez le service RH. » en texte simple, sans lien (D-026, QJ-03). Panneau terracotta, arche poudré avec Jules (`jules-coucou`), bulle, slogan, formulaire, encart démo, pied « Projet M2 SIRH 2026-2027 · données fictives » | `preuves/connexion-1280.png`, `connexion-390.png`, `connexion-768.png` |
| V-02 contrastes (13 couples texte/fond mesurés à 390 px, 14 à 1280 px) | **OK** : minimum 4,15:1 pour le **point** du logo « jules. » (28 px gras, donc seuil 3:1 : exception prévue par la charte §2.4) ; autres textes ≥ 4,82:1 (pied de page 13 px : 4,82:1 ; blanc sur terracotta : 5,39:1 ; brun sur papier : 13,61:1 ; encart démo : 7,47:1) | script `connexion-visuel.js` |
| V-03 focus clavier | **OK** : contour plein 2 px terracotta (`rgb(181,71,42)`), décalage 2 px, sur e-mail, mot de passe, « Afficher », « Se connecter ». Ordre : e-mail (focus automatique) → mot de passe → Afficher → Se connecter. Aucun élément cliquable dans le panneau terracotta | `preuves/connexion-390-focus.png` |
| V-04 390 px sans défilement horizontal | **OK** : 0 px de débordement à 390, 768 et 1280 px ; aucune mention tronquée | idem |
| V-05 cibles ≥ 44 px | **OK** : champs 48 px, bouton « Se connecter » 48 px, « Afficher le mot de passe » 87 × 44 px | idem |
| V-06 textes alternatifs | **OK** : une seule image (Jules) avec `alt="Jules, la mascotte, qui fait coucou"`, un seul grand Jules, sur l'arche poudré | idem |
| Accessibilité des champs | **OK** : libellés visibles, `autocomplete="username"` et `"current-password"`, `lang="fr"`, un `h1`, titre d'onglet « Connexion — jules. » | idem |
| V-08 mouvement | Règle `prefers-reduced-motion` présente dans `theme.css` (lecture) ; non testée en navigateur | — |
| V-07, V-09 à V-14 | Sans objet sur la connexion ou à jouer par l'équipe (écrans connectés) | — |

### 1.3 Suite de tests, build, lecture du code

| Contrôle | Résultat |
|---|---|
| `npm test` (vitest) | **92 tests passés / 92** (4 fichiers) |
| `npx tsc --noEmit` | aucune erreur |
| `npx next build` | **réussi** (Next.js 16.4.6) ; 13 routes dont `/administration/import`, `/administration/incoherences/[id]`, `/dev/composants` ; proxy actif |
| Lecture du code : le rôle est relu **en base** à chaque page (`lireSession`, `rhAdminActif`), jamais dans les métadonnées ; chaque action serveur (`lancerImport`, `actionConversion`, `actionValider`, `actionRejeter`) relit « RH_ADMIN actif » **avant** de lire le fichier ou d'utiliser la clé de service | **OK par lecture** (à confirmer par les contournements avec session) |
| Lecture de la migration : RLS activée sur les 7 tables ; aucune politique d'écriture ; `revoke insert, update, delete` ; lecture réservée au RH_ADMIN actif (sauf sa propre fiche) ; triggers d'immuabilité sur les historiques | **OK par lecture** (à confirmer par `scripts/rls-lecture-directe.sh`) |
| `/dev/composants` : `notFound()` si `VERCEL_ENV === "production"` | **OK par lecture** (à confirmer connecté) |
| Pré-chargement : workflow GitHub `workflow_dispatch` seul (aucun déclencheur automatique) ; clé de service et mot de passe en secrets du dépôt | **OK par lecture** |

### 1.4 Moteur d'import en local (QA-local) — vérifie la règle de calcul, pas la version en ligne

Commande : `npx tsx docs/recette/scripts/pieges-csv.ts executer` (sortie : `preuves/moteur-local.txt`). Date de référence 30/11/2026. Les attendus comparés sont ceux de `docs/regles/import-csv.md`.

| Cas | Attendu (règle) | Obtenu par le moteur | Verdict |
|---|---|---|---|
| Remis (Windows-1252) en base vide | 100 / 98 (73 + 25) / 2 / 0 / 61 sur 48 / 226 dates / 22 intitulés ; Windows-1252 et `;` convertis | **identique** | OK |
| Réimport du remis sur base chargée | 98 sans changement, 2 rejets, 61 avertissements | **identique** | OK |
| `A01` sans `email` | refus « colonne obligatoire absente : email » | identique | OK |
| `A02` vide ; `A03` en-tête seul ; `A04` lignes vides ; `A05` PNG ; `A06` zip ; `A08` colonne double ; `A10` 1,2 Mo ; `A11` 5 001 lignes ; `A09` 5 RH_ADMIN → MANAGER | refusés en entier avec un message clair | identique (messages de la maquette) | OK |
| `A07` `.txt` | refusé | **Le moteur l'accepte** ; c'est l'**action serveur** qui refuse l'extension (lecture de `actions.ts`) : à confirmer en ligne | OK sous réserve (TC-DRT-17) |
| `B01` nom vide 1036 | 1036 rejeté, 97 importées | 97 importées, ligne 37 rejetée | OK |
| `B02` `2015-13-01` ; `B03` `31/02/2020` ; `B15` `29/02/2025` | rejet automatique, jamais en incohérence | identique | OK |
| `B04` 2e ligne 1042 | « Identifiant 1042 déjà présent ligne 43 » | identique | OK |
| `B05`, `B06` | e-mail en double / invalide rejetés | identique | OK |
| `B07` `treize` ; `B08` `abc` | « nombre attendu, valeur reçue … » | identique | OK |
| `B09` `=1+1` ; `B10` `+1+1` | rejet « Valeur interdite » | identique | OK |
| `B11` 256 caractères | « Valeur trop longue (256 caractères, maximum 255) » | identique | OK |
| `B12` virgule en moins | « Ligne malformée : 18 champs trouvés, 19 attendus » (l. 50) | identique | OK |
| `B13` fin avant embauche | rejet avec ce motif | identique | OK |
| `B14` `FIN` + `2020-13-01` | **rejet**, 2 anomalies citées | identique | OK |
| `C01` Interim ; `C02` FIN ; `C03` taux 80 ; `C04` salaire 0 ; `C05` manager 9999 ; `C06` `0.8%` ; `C07` `80%` ; `C09` 2 anomalies | incohérence (1 entrée), proposition 0,8 pour 80 et 80 %, **aucune proposition pour `0.8%`** | identique ; base chargée : `existant = true` (fiche inchangée, RG-GTA-34) | OK |
| `C10` taux 80 pour 1024, base vide | 97 / 2 / 1 / **67** avertissements ; 6 subordonnés avertis | 97 / 2 / 1 / **67 sur 53 lignes** | OK |
| `D03` 1091 change son salaire | « Cet import modifie votre propre fiche (1091) » + trace | identique | OK |
| `D04` 1002 → COLLABORATEUR | 5 avertissements sur ses subordonnés directs | 5 (+ « Profil d'accès modifié », M-IMP-54) | OK |
| `D05` boucle 1094 → 1002 | « Boucle hiérarchique détectée » ligne 95 | identique | OK |
| `D06` / `E03` CDD sans fin | importé actif + « CDD sans date de fin de contrat » | identique | OK |
| `E04` solde −2,0 ; `E05` âge < 16 ; `E06` classification inconnue | importés + avertissement | identique | OK |
| Cohérence sur base vide : B03 (1002 rejetée) | (RG-GTA-22) manager rejeté → subordonnés en incohérence | 5 incohérences « Manager 1002 introuvable » | OK (OBS-05) |

Aucune divergence entre les règles et le moteur. Le moteur n'est qu'une partie de la chaîne : la persistance, les écrans et les droits sont à jouer en ligne.

## 2. Ce qui n'a PAS pu être exécuté (et pourquoi)

| Non exécuté | Raison | Qui / comment |
|---|---|---|
| Tout test connecté (connexion de 1091, 1002, 1004, 1006, 1012 ; import ; rapport ; historiques ; incohérences ; accès refusé ; barre du bas) | testeur-qa n'a **aucun identifiant** et n'en demande pas (le mot de passe est dans le README, saisi par l'équipe) | ÉQUIPE : `a-jouer-par-l-equipe.md` |
| Lecture/écriture directes de la base avec la clé publique (7 tables + tables futures, inscription, réinitialisation, changement de mot de passe) | **L'adresse du projet Supabase n'est ni dans le dépôt, ni dans les pages publiques, ni dans l'environnement de la session** ; elle n'a pas pu être retrouvée. La clé publique est bien injectée par le proxy, mais il manque l'hôte | Donner à testeur-qa le nom d'hôte du projet (par exemple `abcd….supabase.co`, **sans** clé ni mot de passe), puis : `SUPABASE_URL=https://… bash docs/recette/scripts/rls-lecture-directe.sh` |
| Critères d'acceptation « fiche de 1001 / liste / filtre Inactifs / solde » | La **liste et la fiche collaborateur ne sont pas livrées** (OBS-01) | après livraison de cette fonctionnalité |
| Critères sur base vide (premier import) | La base en ligne est déjà chargée | Environnement de test (plan §0.3) ; équivalent vérifié en local |
| Journaux Vercel/Supabase, stockage de fichiers, schéma réel de la base | Accès réservés à l'équipe | DEV/ÉQUIPE |
| Affichage 13 pouces et tablette connectés, PDF | Pas d'écran connecté, pas de PDF dans cette fonctionnalité | ronde 2 |

## 3. Compte rendu

| Indicateur | Valeur |
|---|---|
| Cas du plan | 19 connexion (TC-AUTH) + 34 droits (TC-DRT) + 20 incohérences (TC-INC) + 96 critères d'acceptation (TC-IMP) = **169** |
| Joués en ligne par testeur-qa (sans connexion) | **12 réussis en entier** (TC-AUTH-01, 02, 03, 04, 09, 19 ; TC-DRT-01, 10, 16, 33 ; TC-IMP-29.3, 29.4) et **3 réussis en partie** (TC-AUTH-08, TC-AUTH-13, TC-DRT-15 : le reste exige une connexion ou l'hôte Supabase) ; **0 échoué** |
| Vérifiés **en local seulement** (moteur) | **65** critères : OK, mais à rejouer en ligne |
| **À jouer par l'équipe** | **tous les autres** |
| Anomalies ouvertes | **Bloquante : 0 · Majeure : 2 (ANO-004, ANO-005) · Mineure : 4 (ANO-001, 002, 003, 006)** |

### Verdict de la ronde 1 : **Recette KO**

Motifs : (1) la quasi-totalité des critères d'acceptation et **tous les contournements avec une session** n'ont pas été joués en ligne (les droits côté serveur ne sont donc **pas encore validés**) ; (2) deux anomalies **majeures** ouvertes ; (3) la lecture directe de la base n'a pas été testée.
Aucun défaut bloquant n'a été trouvé dans ce qui a pu être contrôlé : les protections sans session fonctionnent, le moteur applique les règles, et le code relit bien le rôle en base. Une fois ANO-004 et ANO-005 traitées (correction ou décision de l'équipe) et la liste `a-jouer-par-l-equipe.md` jouée sans écart, une ronde 2 pourra conclure.
**Rappel** : même avec « Recette OK », c'est l'équipe qui déclare la fonctionnalité terminée (CLAUDE.md §8 : critères vérifiés, droits côté serveur, test en ligne, validation de l'équipe consignée dans `docs/decisions.md`).

## 4. Pièces

- `docs/recette/preuves/controles-sans-connexion.txt` — sortie du script de contrôles sans connexion
- `docs/recette/preuves/connexion-390.png`, `connexion-390-focus.png`, `connexion-390-erreur-vide.png`, `connexion-390-mauvais.png`, `connexion-768.png`, `connexion-1280.png`
- `docs/recette/preuves/moteur-local.txt` — sortie du moteur sur les 51 fichiers piégés (base vide puis base chargée)
- `docs/recette/scripts/` — `controles-sans-connexion.sh`, `connexion-visuel.js`, `pieges-csv.ts`, `rls-lecture-directe.sh`
- `docs/recette/csv-pieges/` — 51 fichiers fictifs + `LISEZ-MOI.md`
