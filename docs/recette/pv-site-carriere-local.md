# PV de recette locale — Site carrière public (27/11/2026)

- **Testeur** : testeur-qa (à faire confirmer par un membre de l'équipe) · **Version** : dépôt local, code des commits `0c1ba4d` à `120322c` (branche courante ; la spécification est à `e082900`, avec D-123) · **Environnement** : local, **sans Supabase ni URL publique**, avec un serveur de base **factice** pour les essais sur le serveur web.
- **Références** : D-121, D-122, D-123 ; `docs/regles/site-carriere.md` (RG-CAR-01 à 21) ; `docs/rgpd/site-carriere.md` (CT-CAR-01 à 36, QRC-01 à 24) ; `docs/maquettes/site-carriere.md` (M-CAR) ; plan : `docs/recette/plan-site-carriere.md`.
- **Méthode** : (1) `npm run lint`, `npm test`, `next build`, `next start` ; (2) lecture critique des routes publiques, de l'action serveur, de la migration SQL, de `src/proxy.ts`, du contrôle du PDF, de la limite de débit, du jeton et de la purge ; (3) essais d'attaque sans connexion (`curl`, Playwright) ; (4) rapprochement avec les tests automatiques. Les attendus viennent des règles, pas du comportement du code.
- **Limites, à lire avant les chiffres** : (a) **aucune recette en ligne** (migrations non appliquées) ; (b) la **base factice** ne prouve rien sur la RLS, les droits des fonctions, le stockage ni la tâche planifiée : ces points sont soit prouvés par les tests PGlite, soit **à rejouer en ligne** ; (c) **D-123 (CV obligatoire) est arrivée après la livraison testée** : le développeur a commencé à la coder (fichiers modifiés non commités à 15 h 52, dont une migration `20261128000002`) ; ces changements **ne sont pas testés** ; (d) aucun écran connecté (RH, manager) n'a pu être rendu : aucune capture de ces écrans.

## 1. Verdict : **Recette locale KO** (0 Bloquante, 5 Majeures, 7 Mineures)

- **Droits côté serveur** : aucun contournement n'a abouti dans les essais locaux. Appels directs sans connexion : 307 vers la connexion sur 9 adresses du module Recrutement, des collaborateurs et de l'import ; 401 sur les deux tâches planifiées ; l'action de dépôt refuse jeton falsifié, absent, d'une autre offre, version forcée, champs en trop, autre origine. **Les droits avec une vraie session (1002, 1094, 1004, 1091) et la vraie RLS restent à jouer en ligne.**
- **Pourquoi KO** : la règle D-123 (CV obligatoire) n'est pas appliquée par le serveur (ANO-CAR-01), le texte d'information version 2, le message M-CAR-15 et l'effacement du CV seul n'existent pas (ANO-CAR-02), la rectification d'une candidature est absente (ANO-CAR-03), le texte d'information peut s'afficher avec des crochets alors que le dépôt est ouvert (ANO-CAR-04), et l'ordre de déploiement peut casser le module B (ANO-CAR-05). « Recette OK » exigerait en plus la recette en ligne.
- Ni le développeur ni testeur-qa ne déclarent la fonctionnalité terminée : l'équipe doit valider (CLAUDE.md §8, conditions 3 et 4 non réunies).

## 2. Résultats exécutés

| Contrôle | Résultat |
|---|---|
| `npm run lint` | OK. **Attention** : ce script est `tsc --noEmit` (types seulement), il n'y a pas d'analyse de style |
| `npm test` | **OK : 151 fichiers, 2 710 tests**. Les 5 fichiers `tests/carriere-*` : 119 tests, tous passés |
| `next build` | OK (routes `/carrieres`, `/carrieres/[reference]`, `/carrieres/[reference]/postuler`, `/carrieres/candidature-recue`, `/carrieres/mentions-legales`, `/api/cron/carrieres-purge`) |
| `next start`, base injoignable | `/carrieres` répond HTTP 200 avec la bannière « Cette page ne s'affiche pas pour le moment… » (indexable) ; aucun détail technique |
| `carriere-formulaire.js` (Playwright, base factice) | 36 contrôles : 35 conformes, **1 écart** (fichier de 0 octet accepté sans CV) |
| `carriere-contournements.js` (rejeu de l'action serveur, base factice) | 25 contrôles : 23 conformes, **2 écarts** (aucun CV ; fichier de 0 octet) |
| `carriere-affichage.js` (390 px et 1280 px) | Aucun débordement, aucun cookie, aucun domaine tiers, un `h1` par page |
| `curl` : en-têtes, méthodes, frontières du proxy, tâche planifiée | Voir CT-CAR-09, 28, 37, 45 |

## 3. Synthèse par critère

| Ensemble | Critères | OK | KO | Partiel | Non testable en local | Non exécuté |
|---|---|---|---|---|---|---|
| RG-CAR-01 à 21 (critères d'acceptation, avec ajouts D-123) | 69 | 53 | 6 | 4 | 3 | 3 |
| CT-CAR-01 à 36 (contournements) | 36 | 16 | 7 | 11 | 1 | 1 |
| **Total critères de la spécification** | **105** | **69** | **13** | **15** | **4** | **4** |
| Cas complémentaires CT-CAR-37 à 46 | 10 | 1 | 5 | 2 | 1 | 1 |
| Total général | 115 | 70 | 18 | 17 | 5 | 5 |

« OK » signifie réussi **en local** (test automatique sur PGlite, composant rendu ou essai local) : **tous les critères OK touchant la base, les droits avec session, le stockage ou la tâche planifiée sont à reconfirmer en ligne** (colonne « En ligne » du plan).

### 3.1 RG-CAR
| N° | Résultat | Constat |
|---|---|---|
| RG-CAR-01-a | OK | Liste rendue, sans donnée interne (base factice) ; logique SQL prouvée sur PGlite |
| RG-CAR-01-b | OK | Prouvé sur PGlite ; relecture à chaque affichage (aucun cache, page `force-dynamic`, `no-store`) |
| RG-CAR-01-c | OK | Filtre `statut = 'publiee'` appliqué dans `car_offres_publiques` |
| RG-CAR-02-a | Partiel | Partie publique prouvée (PGlite). Badge vu par 1091 : non exécuté (écran connecté) |
| RG-CAR-02-b | OK | Prouvé sur PGlite |
| RG-CAR-03-a | OK | Contrôle local : « FRANCOIS », « 1002 », « uuid-interne », « N3 », « nb_candidatures » absents du HTML des 3 pages |
| RG-CAR-03-b | OK | `gen_random_uuid()` sans tirets ; l'id interne est refusé comme référence |
| RG-CAR-04-a | OK | Même page, même HTTP 200 (une référence contenant « / » donne 404 de routage, sans lien avec l'offre) |
| RG-CAR-04-b | OK | Prouvé sur PGlite |
| RG-CAR-05-a | OK | Champs relevés : nom, prenom, email, telephone, cv, message, case, plus le champ-piège caché |
| RG-CAR-05-b | OK | Message exact de M-CAR-12 |
| RG-CAR-05-c | OK | Paramètre transmis à la base : e-mail tel que saisi ; `lower()` appliqué dans `car_deposer` |
| RG-CAR-06-a | Partiel | Logique prouvée avec stockage simulé ; absence de règle publique sur le vrai bucket non vérifiée |
| RG-CAR-06-b | OK | Aucun appel à la base, aucun envoi au stockage |
| RG-CAR-06-c | OK | Le contrôle de taille du serveur fonctionne même sans le contrôle du navigateur |
| RG-CAR-06-d1 | **KO** | Carte créée sans CV, écran « Candidature reçue » : le code livré (120322c) précède D-123 (CV facultatif). Voir ANO-CAR-01 |
| RG-CAR-06-d2 | **KO** | Carte créée sans CV, sans message : l'action ignore tout fichier de taille 0. Voir ANO-CAR-01 |
| RG-CAR-06-d3 | **KO** | Carte créée (même constat). Voir ANO-CAR-01 |
| RG-CAR-06-d4 | OK | Conforme |
| RG-CAR-07-a | OK | Conforme (milliers avec espace) |
| RG-CAR-07-b | OK | Refus dans les deux cas, conforme à E-08 (avis rgpd-securite appliqué, D-122). Le texte de RG-CAR-07 n'a pas été mis à jour : ANO-CAR-12 |
| RG-CAR-07-c | OK | Conforme |
| RG-CAR-08-a | OK | Conforme |
| RG-CAR-08-b | Partiel | Phrase et heure de Paris vérifiées sur composant ; fiche réelle non ouverte |
| RG-CAR-08-c | OK | Une seule case à cocher |
| RG-CAR-08-d | OK | Conforme |
| RG-CAR-08-e | **KO** | Texte v1 : « CV en PDF (facultatif) ». Livraison antérieure à D-123 : ANO-CAR-02 |
| RG-CAR-09-a | Partiel | Cas séquentiels prouvés ; concurrence réelle (verrou `for update` de l'offre) non vérifiée |
| RG-CAR-09-b | OK | Prouvé sur PGlite |
| RG-CAR-10-a | OK | Même écran que l'envoi accepté (arbitrage E-02) |
| RG-CAR-10-b | OK | Conforme |
| RG-CAR-10-c | OK | Conforme |
| RG-CAR-11-a | OK | 6e refusé, 5 premiers acceptés |
| RG-CAR-11-b | OK | Prouvé sur PGlite (fenêtre de 24 h glissantes) |
| RG-CAR-11-c | OK | Même message que les autres limites |
| RG-CAR-11-d | OK | Lecture de code seulement ; rejeu en ligne conseillé |
| RG-CAR-12-a | OK | Aucune comparaison avec les fiches |
| RG-CAR-12-b | OK | Conforme |
| RG-CAR-13-a | OK | Journal sans donnée personnelle ; Kanban réel en ligne non vu |
| RG-CAR-13-b | OK | Une saisie manuelle avec cette source est refusée |
| RG-CAR-13-c | Non exécuté | Non exécuté |
| RG-CAR-13-d | OK | Refus relu depuis la carte dans `droitSurCarte` |
| RG-CAR-14-a | OK | Composants et SQL prouvés |
| RG-CAR-14-b | OK | Conforme |
| RG-CAR-14-c | OK | Conforme |
| RG-CAR-14-d | OK | Conforme |
| RG-CAR-15-a | Non exécuté | Non exécuté. Lecture : `car_offres_publiques` ne filtre pas sur le manager ; `car_signaux` filtre sur `id_manager` |
| RG-CAR-15-b | Non exécuté | Non exécuté |
| RG-CAR-16-a | OK | Référence au format XXXX-XXXX-XXXX |
| RG-CAR-16-b | OK | URL remplacée par `/carrieres/candidature-recue` |
| RG-CAR-16-c | OK | Conforme |
| RG-CAR-17-a | OK | 29/02/2028 donne le 28/02/2030 (testé) |
| RG-CAR-17-b | OK | Trace au mois, sans référence : arbitrage rgpd QRC-05 appliqué (D-122). Le texte de RG-CAR-17 critère 2 dit « dates » : ANO-CAR-12 |
| RG-CAR-17-c | OK | Lecture de code seulement |
| RG-CAR-17-d | OK | Ordre : fichier d'abord, carte ensuite ; échec = carte conservée et nouvel essai |
| RG-CAR-18-a | OK | Conforme |
| RG-CAR-18-b | Non testable en local | Non testable : aucune action applicative ; à écrire dans la procédure de l'équipe |
| RG-CAR-18-c | OK | Implémenté : effacement PARTIEL (CV, message, notes), conforme à D-122 ; le critère de RG-CAR-18 n'a pas été aligné : ANO-CAR-12 |
| RG-CAR-18-d | OK | Conforme ; appel avec session réelle : à rejouer en ligne |
| RG-CAR-18-e | **KO** | Aucune action de ce nom dans le code livré. Voir ANO-CAR-02 |
| RG-CAR-18-f | **KO** | Action absente. Voir ANO-CAR-02 |
| RG-CAR-18-g | Non testable en local | Aucune rectification (nom, prénom, e-mail, téléphone) n'existe dans l'application : critère invérifiable. Voir ANO-CAR-03 |
| RG-CAR-19-a | OK | Conforme |
| RG-CAR-19-b | OK | Lecture de code seulement |
| RG-CAR-20-a | OK | Conforme |
| RG-CAR-20-b | OK | Conforme |
| RG-CAR-21-a | OK | Bandeau aussi sur mentions et page introuvable ; site non indexé (`noindex`) |
| RG-CAR-21-b | OK | Conforme |
| RG-CAR-21-c | Non testable en local | Dépend de la configuration, pas du code |

### 3.2 CT-CAR-01 à 36
| N° | Résultat | Constat |
|---|---|---|
| CT-CAR-01 | OK | Liste blanche appliquée deux fois (SQL puis `versListe`) |
| CT-CAR-02 | Partiel | Contenu et HTTP 200 identiques ; la durée de la vraie base n'est pas mesurée |
| CT-CAR-03 | OK | Id interne refusé (forme non hexadécimale de 32 caractères) |
| CT-CAR-04 | OK | HTTP 500 avec seulement un « digest » ; identifiant d'action inconnu : 400 « Invalid Server Action request. » (texte de Next.js) |
| CT-CAR-05 | Partiel | Plancher de 1,2 s : 1 211 ms (accepté) contre 1 208 ms (doublon). Durée réelle avec dépôt d'un CV au stockage non mesurée : un dépôt lent peut dépasser le plancher |
| CT-CAR-06 | OK | Paramètres transmis à la base : seulement les 12 attendus ; version et offre viennent du jeton signé |
| CT-CAR-07 | OK | Prouvé au niveau service ; rejeu direct sans le champ « case » non fait |
| CT-CAR-08 | Partiel | Verrou `for update` lu dans la migration ; concurrence non rejouée |
| CT-CAR-09 | OK | 307 vers `/connexion` partout, 401 sur les deux tâches planifiées |
| CT-CAR-10 | Partiel | Logique prouvée ; rejeu avec vraies sessions et vraie RLS à faire |
| CT-CAR-11 | Partiel | Effacement refusé ; purge réservée au secret (401 sans) ; « rectifier » n'existe pas (ANO-CAR-03) |
| CT-CAR-12 | OK | Conforme |
| CT-CAR-13 | OK | Même message « Trop de demandes… » |
| CT-CAR-14 | OK | Même message générique pour les deux |
| CT-CAR-15 | Partiel | Hachage HMAC avec le secret du site ; table réelle non lue |
| CT-CAR-16 | OK | 6 variantes de jeton refusées sans carte ; `Origin` étranger : rejeté par Next.js (HTTP 500 sans détail) ; sans en-tête `Origin` : accepté, le jeton signé protège |
| CT-CAR-17 | OK | Conforme |
| CT-CAR-18 | OK | Accepté comme texte ; appels paramétrés (`rpc`) |
| CT-CAR-19 | OK | Nom, e-mail, téléphone, lignes 2 et 3 du message : refus conformes |
| CT-CAR-20 | Partiel | Balises échappées dans la liste, la fiche publique et le titre d'onglet ; fiche, carte et signal côté RH non ouverts |
| CT-CAR-21 | **KO** | 7 cas sur 8 conformes ; le fichier vide (0 octet) crée une carte sans CV (ANO-CAR-01) |
| CT-CAR-22 | Non testable en local | Chemin aléatoire de 192 bits (`randomBytes(24)`), adresse de 60 s en téléchargement forcé (lecture de code) |
| CT-CAR-23 | **KO** | 200 réponses 200, 200 appels à la base : aucune limite ni cache en lecture (ANO-CAR-07). Plafond de 100 par offre : conforme |
| CT-CAR-24 | Partiel | Noms `SUPABASE_SERVICE_ROLE_KEY`, `CARRIERE_SECRET`, `CRON_SECRET` absents de `.next/static` ; aucun motif `sb_secret_` ou `eyJ…` dans le dépôt hors documentation ; aucune variable `NEXT_PUBLIC_` dans le code du site carrière ; journaux de plateforme non lus |
| CT-CAR-25 | OK | Absent du contenu visible et des liens |
| CT-CAR-26 | OK | `noindex, nofollow` sur liste, offre, formulaire, mentions ; réel : `index, follow` |
| CT-CAR-27 | OK | 0 domaine tiers, 0 cookie sur 5 pages × 2 largeurs |
| CT-CAR-28 | Partiel | `nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store` : présents. HSTS non vérifiable en local. Pas de directive `script-src` |
| CT-CAR-29 | Partiel | Logique prouvée ; la tâche `carrieres-purge` répond 401 sans secret ; exécution réelle sur Vercel non vérifiée |
| CT-CAR-30 | Partiel | Suppression, rejeu refusé et Intégré partiel prouvés ; suppression du fichier dans le vrai stockage non vérifiée ; « adresse différente » est une procédure humaine |
| CT-CAR-31 | **KO** | Carte créée sans CV (ANO-CAR-01) |
| CT-CAR-32 | **KO** | 2 Mo pile accepté et 2 Mo + 1 refusé : conformes ; 0 octet : carte créée sans CV (ANO-CAR-01) |
| CT-CAR-33 | **KO** | Refus de type, taille, contenu : rien enregistré ; refus pour CV absent ou vide : inexistant (ANO-CAR-01) |
| CT-CAR-34 | **KO** | Texte v1 (« CV facultatif »). La version forcée est bien ignorée (jeton signé). ANO-CAR-02 |
| CT-CAR-35 | **KO** | Action absente (ANO-CAR-02) |
| CT-CAR-36 | Non exécuté | Non exécuté : l'effacement du CV seul n'existe pas |

### 3.3 CT-CAR-37 à 46 (testeur-qa)
| N° | Résultat | Constat |
|---|---|---|
| CT-CAR-37 | **KO** | Les quatre méthodes renvoient 200 et la page ; aucun effet de bord observé (ANO-CAR-11) |
| CT-CAR-38 | **KO** | Envoi = rechargement de la page en GET (`?cv=&site_web=`), saisie perdue, aucun appel à la base ; aucune donnée personnelle dans l'adresse (ANO-CAR-06) |
| CT-CAR-39 | **KO** | 3 fois « [à renseigner par l'équipe avant l'ouverture au public] » dans « Qui les héberge » (ANO-CAR-04) |
| CT-CAR-40 | Non exécuté | Non exécuté : `fiche.ts` sélectionne les nouvelles colonnes pour toutes les cartes et `statistiques.ts` lève une erreur si `carriere_traces_anonymes` manque (ANO-CAR-05) |
| CT-CAR-41 | Partiel | Comportement prouvé ; la purge reste suspendue tant que la fiche du vivier existe, sans plafond (ANO-CAR-08) |
| CT-CAR-42 | **KO** | La route ne lit pas `CARRIERE_DEMO` (ANO-CAR-09) |
| CT-CAR-43 | **KO** | Message affiché, mais absent de la maquette (à valider par ux-ui) (ANO-CAR-10) |
| CT-CAR-44 | Non testable en local | Hors plateforme, l'en-tête est modifiable (8 créations). Sur Vercel il est posé par la plateforme (à vérifier en ligne) |
| CT-CAR-45 | OK | Les autres adresses : 307 vers la connexion ou 401 ; `..%2f` est lu comme une référence d'offre (page « Cette offre n'est plus disponible. ») |
| CT-CAR-46 | Partiel | Aucun débordement horizontal, un seul `h1` par page, tous les champs libellés ; 2 cibles de moins de 24 px (case à cocher, un lien). Tablette, impression, contrastes : non exécutés |

## 4. Les sept points signalés par le développeur

| Point | Constat de testeur-qa | Suite |
|---|---|---|
| (a) Personne au vivier : purge et effacement suspendus | **Confirmé** (`purge.ts` : `auVivier` fait `continue` ; `effacerALaDemande` renvoie `CAR_VIVIER`, message « Retire-la d'abord du vivier »). L'effacement reste possible après retrait du vivier ; la purge reprend toute seule, mais sans plafond tant que la fiche du vivier existe ou est renouvelée | **ANO-CAR-08 (Mineure)** : cas non prévu, à trancher par rh-metier et l'équipe |
| (b) Pas de cache ni de limite de débit en lecture | **Confirmé** : 200 requêtes en 1,5 s = 200 appels à la base, aucune réponse 429 | **ANO-CAR-07 (Mineure)**, QRC-19 |
| (c) Formulaire sans JavaScript non fonctionnel | **Confirmé** par exécution (JavaScript désactivé) ; la maquette §12 prévoit un formulaire lisible sans script. Aucune donnée personnelle dans l'adresse | **ANO-CAR-06 (Mineure)** |
| (d) Purge exécutée aussi en démonstration | **Confirmé** par lecture de la route (aucune lecture de `CARRIERE_DEMO`) ; contraire à RG-CAR-21 point 4. Sans effet avant 2028 | **ANO-CAR-09 (Mineure)** |
| (e) Message « Ce champ contient un caractère qui n'est pas accepté » absent de la maquette | **Confirmé** (`messages.ts` le signale lui-même). Le message s'affiche correctement | **ANO-CAR-10 (Mineure)** : ux-ui à valider |
| (f) Texte avec « [à renseigner…] » si hébergeurs et région absents alors que le dépôt s'ouvre | **Confirmé** par exécution : l'interrupteur n'exige que 4 variables ; le formulaire montre 3 fois le texte entre crochets. Comportement conforme à la règle « jamais de faux nom », mais incompatible avec l'information préalable du candidat | **ANO-CAR-04 (Majeure)** |
| (g) Arbitrages rh-metier contre rgpd-securite appliqués côté rgpd | **Conforme à D-122** (« l'avis de rgpd-securite s'applique »). Les critères de RG-CAR-07, 10, 17 et 18 contredisent ce comportement tant que le texte des règles n'est pas aligné | **ANO-CAR-12 (Mineure, documentaire)** |

## 5. Anomalies ouvertes (détail dans `docs/recette/anomalies.md`)

| N° | Gravité | Titre | Étapes de reproduction (local) |
|---|---|---|---|
| ANO-CAR-01 | **Majeure** | CV absent ou de 0 octet : la candidature est acceptée et la carte créée sans CV (D-123) | Démarrer l'instance avec le dépôt actif et la base factice ; ouvrir `/carrieres/<référence>/postuler` ; remplir nom, prénom, e-mail, cocher la case, ne choisir aucun fichier ; attendre 4 s ; « Envoyer ». Ou : `node docs/recette/scripts/carriere-contournements.js` (CT-CAR-31 et fichier de 0 octet) |
| ANO-CAR-02 | **Majeure** | D-123 non codé : texte d'information v1 « CV facultatif », message M-CAR-15 absent, « Supprimer le CV à la demande du candidat » absent | Lire le formulaire (« CV en PDF (facultatif) ») ; chercher l'action dans `src/` ; ouvrir la fiche d'une carte du site |
| ANO-CAR-03 | **Majeure** | Aucune rectification du nom, prénom, e-mail, téléphone d'une candidature du site | Lire la liste des actions de `src/app/(app)/recrutement/actions.ts` ; ouvrir la fiche : seul le CV peut être remplacé |
| ANO-CAR-04 | **Majeure** | Texte d'information publié avec « [à renseigner…] » (hébergeurs, région) alors que le dépôt est ouvert | Démarrer avec `CARRIERE_DEPOT_ACTIF`, `CARRIERE_RESPONSABLE`, `CARRIERE_EMAIL_RH`, `CARRIERE_SECRET` seulement ; ouvrir le formulaire ; lire « Qui les héberge » |
| ANO-CAR-05 | **Majeure** (devient Bloquante si le code est déployé avant la migration) | Migration non appliquée : la fiche candidat et les statistiques du module B existant seraient en erreur | **Non exécuté** (lecture de code) : `fiche.ts` sélectionne `message_candidat, info_acceptee_le, info_version, reference_candidature` pour toutes les cartes ; `statistiques.ts` lève une erreur si `carriere_traces_anonymes` manque |
| ANO-CAR-06 | Mineure | Formulaire inutilisable sans JavaScript | Playwright avec `javaScriptEnabled: false` : remplir, « Envoyer » : la page se recharge en GET, la saisie est perdue |
| ANO-CAR-07 | Mineure | Aucune limite ni cache en lecture sur la liste et les fiches | `seq 1 200 \| xargs -P 20 curl /carrieres` : 200 réponses, 200 appels à la base |
| ANO-CAR-08 | Mineure | Personne au vivier : purge et effacement suspendus, cas non prévu | Lecture de `purge.ts` ; test `carriere-service.test.ts` ligne 349 |
| ANO-CAR-09 | Mineure | La tâche de purge s'exécute aussi en démonstration | Lecture de `src/app/api/cron/carrieres-purge/route.ts` |
| ANO-CAR-10 | Mineure | Message « Ce champ contient un caractère qui n'est pas accepté » absent de la maquette | Saisir un caractère de contrôle (U+0007) dans « Nom » ; comparer à la liste M-CAR |
| ANO-CAR-11 | Mineure | POST, PUT, DELETE, PATCH sur les pages publiques répondent 200 (405 attendu) | `curl -X DELETE -d x=1 <URL>/carrieres` |
| ANO-CAR-12 | Mineure (documentaire) | Les critères de RG-CAR-07, 10, 17, 18 contredisent les arbitrages D-122 appliqués dans le code | Comparer RG-CAR-07 critère 2, RG-CAR-10 point 3, RG-CAR-17 critère 2, RG-CAR-18 critère 3 au comportement |

**Totaux : Bloquante 0 · Majeure 5 · Mineure 7.**

## 6. Observations sans anomalie (à connaître, pas de correction exigée)

1. **Rejet d'une autre origine** : Next.js répond HTTP 500 avec un simple identifiant (`digest`) ; aucune carte, aucun détail. Une requête **sans** en-tête `Origin` (hors navigateur) est acceptée : seul le jeton signé et les limites protègent ce cas.
2. **Limite par poste** : l'adresse est lue dans `x-real-ip` puis `x-forwarded-for`. Hors plateforme, ces en-têtes sont modifiables (8 envois avec 8 valeurs = 8 cartes). Sur Vercel, la plateforme les pose : **à vérifier en ligne** (CT-CAR-44). Sans adresse, tous les visiteurs partagent le compteur « inconnue ».
3. **Durée de réponse** : plancher de 1,2 s (1 211 ms accepté contre 1 208 ms doublon sur la base factice). Un dépôt de CV de 2 Mo vers le vrai stockage peut dépasser ce plancher et distinguer un envoi accepté d'un doublon (CT-CAR-05 à rejouer en ligne).
4. **Ordre carte puis fichier** : `car_deposer` crée la carte, puis le serveur dépose le fichier ; en cas d'échec il demande `car_annuler_depot`. Une coupure entre les deux (délai d'exécution) laisserait une carte qui annonce un CV absent, sans nettoyage. La spécification rgpd §5 demandait l'ordre inverse (fichier après validation, supprimé si la carte échoue).
5. **Phrase de doublon** : affichée aussi après un envoi accepté (arbitrage E-02) ; la référence d'un doublon n'est reliée à aucune carte (E-03) : un candidat qui la citerait au RH ne serait pas retrouvé par la référence (la procédure prévoit alors nom, prénom, offre, date).
6. **En-têtes** : `frame-ancestors 'none'` est la seule directive de `Content-Security-Policy` (pas de `script-src`) ; la fiche rgpd §6 ligne XSS parle d'une CSP « restrictive ». HSTS non vérifiable en local.
7. **Validation de forme** : l'e-mail accepte des chevrons et des guillemets (`<script>…@x.fr`), le nom et le message acceptent des caractères invisibles (U+200B, U+202E, U+2028). Tout est rendu comme du texte (aucun `dangerouslySetInnerHTML`, aucun `mailto:` dans `src/`).
8. **Fonctions SQL SECURITY DEFINER** : `set search_path = public` sans `pg_temp` ; sans conséquence ici (EXECUTE réservé à `service_role`, vérifié par test), à harmoniser avec les autres migrations.
9. **Migration** : la liste des sources de `20261127000002` a été modifiée pour inclure « Site carrière » (changement d'un fichier déjà livré) ; sans risque, car `20261128000001` réécrit la liste.
10. **Page d'erreur de chargement** : HTTP 200 et `index, follow` quand la base est injoignable : un moteur de recherche pourrait indexer le message d'erreur.

## 7. Reste à rejouer en ligne (après application des migrations)

1. **Droits avec vraies sessions** : 1002, 1094, 1004, 1091 sur Kanban, fiche, CV, notes, effacement ; appels directs aux actions avec la session d'un collaborateur (CT-CAR-10, 11, RG-CAR-13 critères c et d).
2. **RLS et clé publique** : lire, insérer, téléverser dans le bucket `cv-candidats` et dans les 5 nouvelles tables avec la clé publique (CAR-17) ; adresse de CV expirée, d'un autre CV, deviner un chemin (CT-CAR-22).
3. **Stockage réel** : dépôt d'un PDF de 2 Mo, suppression du fichier à l'effacement et à la purge, retrait de la carte si le dépôt échoue (RG-CAR-06 critère a, RG-CAR-17 critère d, RG-CAR-18 critère a).
4. **Concurrence** : deux envois simultanés pour la même adresse, offre qui passe « Pourvue » pendant un envoi (CT-CAR-08, RG-CAR-09).
5. **Durées de réponse** : 100 envois (accepté, doublon, offre fermée), avec un CV de 2 Mo (CT-CAR-05, CT-CAR-02).
6. **Plateforme** : adresse du poste posée par Vercel, HSTS, journaux sans corps de formulaire, exécution de la tâche `carrieres-purge` (CT-CAR-24, 28, 29, 44).
7. **Écrans connectés** : badge « Clôture dépassée », signaux, repère « Non consultée », fiche avec message, preuve d'information et référence, fenêtre de confirmation d'effacement, XSS dans la fiche, la carte et l'accueil (RG-CAR-02, 08, 14, CT-CAR-20).
8. **Séparation démonstration et réel** (RG-CAR-21 critère c, QRC-02) et **tablette 768 px**, impression de l'accusé, contrastes.
9. **RG-CAR-15** (manager inactif, réaffectation) : aucun test n'existe ; à jouer en ligne ou à faire écrire par le développeur.
10. **Tout D-123** une fois livré : CT-CAR-31 à 36, RG-CAR-06 critères d1 à d4, RG-CAR-08 critère e, RG-CAR-18 critères e à g.

## 8. Tests « non rejoués automatiquement »

- `docs/recette/scripts/carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js` et `carriere-base-factice.mjs` : **non lancés par `npm test`** (la configuration Vitest ne lit que `tests/`, et ces scripts exigent un serveur démarré). **Proposition à l'orchestrateur** : demander au développeur un script `npm run recette:carriere` (construction, démarrage de la base factice et de l'instance, exécution des trois scripts), ou de transposer les rejeux de l'action serveur dans un test Vitest.
- Les 13 fichiers `*.test.ts` de `docs/recette/scripts/` listés dans **ANO-OUT-01** ne sont toujours pas lancés (`vitest.config.mts` inchangé).
- Seuls les tests de `tests/carriere-*` (119 tests) sont des vérifications « automatiques » au sens du plan, car lancés par `npm test`.

## 9. Pièces

Scripts : `docs/recette/scripts/carriere-base-factice.mjs`, `carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js`. Captures (base factice) : `docs/recette/preuves/carriere-formulaire-mobile-390-base-factice.png`, `carriere-liste-bureau-1280-base-factice.png`.
