# PV de recette locale — Site carrière public (27 et 28/11/2026)

- **Testeur** : testeur-qa (à faire confirmer par un membre de l'équipe) · **Version** : dépôt local, trois passes : `0c1ba4d` à `120322c` (27/11) ; D-123 `3835769` et `df5216f` (27/11) ; **D-124 `6aac164` et `6f343c2` (28/11)**, migrations `20261128000001` à `20261128000004` · **Environnement** : local, **sans Supabase ni URL publique**, avec un serveur de base **factice** pour les essais sur le serveur web.
- **Références** : D-121 à D-124 ; `docs/regles/site-carriere.md` (RG-CAR-01 à 21) ; `docs/rgpd/site-carriere.md` (CT-CAR-01 à 36, QRC-01 à 24) ; `docs/maquettes/site-carriere.md` (M-CAR, SC-01 à SC-11, SC-03b, SC-10a, SC-10b, QU-CAR-27 à 34) ; plan : `docs/recette/plan-site-carriere.md`.
- **Méthode** : (1) `npm run lint` (`tsc --noEmit`), `npm test`, `next build`, `next start` ; (2) lecture critique des routes publiques, des actions serveur, des migrations SQL, du proxy, du contrôle du PDF, de la limite de débit, du jeton, de la purge, des nouvelles fonctions `car_rectifier` et `car_effacer_cv` ; (3) essais d'attaque sans connexion (`curl`, Playwright) et neuf configurations du dépôt ; (4) rapprochement avec les tests automatiques. Les attendus viennent des règles et de la maquette, pas du comportement du code.
- **Limites, à lire avant les chiffres** : (a) **aucune recette en ligne** (migrations non appliquées) ; (b) la **base factice** ne prouve rien sur la RLS, les droits des fonctions, le stockage ni la tâche planifiée : ces points sont prouvés par les tests PGlite ou **à rejouer en ligne** ; (c) aucun écran connecté (RH, manager) n'a pu être rendu : la rectification et la suppression du CV sont prouvées par les tests automatiques (PGlite, services, composants) et non par un écran réel ; (d) les choix par défaut non validés (QU-CAR-27, 28, 31, 33, 34) et le sort des données à la fin du site (QRC-03) sont marqués « décision en attente » ; (e) le PV ne contient que des données fictives (`example.org`, `06 39 98 xx xx`, secrets de test jetables non reproduits).

## 1. Verdict : **Recette locale KO** (0 Bloquante, 3 Majeures ouvertes, 7 Mineures ouvertes)

- **Corrigé et vérifié en local** : ANO-CAR-01 et 02 (D-123, CV obligatoire, texte, message M-CAR-15) ; **ANO-CAR-04** (ouverture du dépôt conditionnée par 7 variables : 9 configurations rejouées, même écran « dépôt non ouvert », aucun crochet, aucun nom de variable) ; la suppression du CV seul et le contact RH (CT-CAR-35, 36, 50, 53) et la rectification (**ANO-CAR-03**) sont **prouvées par les tests automatiques** (181 tests `tests/carriere-*`), pas par un écran réel.
- **Pourquoi toujours KO** : (1) **ANO-CAR-13 (Majeure, nouvelle, décision en attente)** : le serveur du module B laisse un manager rattaché ajouter ou remplacer un CV (fichier ou lien) sur une carte du site, y compris après l'effacement du CV demandé par le candidat, alors que la matrice rgpd (CAR-11) le réserve au RH_ADMIN ; (2) **ANO-CAR-03** rectification : verte en tests mais **pas fermée** (rejeu avec trois vraies sessions et appel direct en ligne) ; (3) **ANO-CAR-05** ordre de déploiement : quatre migrations à appliquer avant le code, sinon la fiche candidat, les statistiques et le dépôt cassent ; (4) la recette en ligne n'est pas faite.
- **Droits côté serveur** : aucun contournement n'a abouti en local. 9 adresses internes redirigent vers la connexion sans session, 401 sur les tâches planifiées ; l'action de dépôt refuse jeton falsifié ou absent, version forcée, champs en trop, autre origine, CV absent ou invalide. **Les droits avec de vraies sessions (1002, 1094, 1004, 1091) et la vraie RLS restent à jouer en ligne.**
- Ni le développeur ni testeur-qa ne déclarent la fonctionnalité terminée : l'équipe doit valider (CLAUDE.md §8, conditions 3 et 4 non réunies).

## 2. Résultats exécutés

| Contrôle | Résultat |
|---|---|
| `npm run lint` | OK. Ce script est `tsc --noEmit` (types seulement) : aucune analyse de style |
| `npm test` | **OK : 153 fichiers, 2 774 tests** (28/11, après D-124). Les 7 fichiers `tests/carriere-*` : 181 tests |
| `next build` | OK |
| Dépôt fermé : 9 configurations (chacune des 7 variables retirée, interrupteur à « non », région faite d'espaces) | **Identiques** : formulaire absent, même texte « Le dépôt de candidature n'est pas ouvert pour le moment. Revenez nous voir un peu plus tard. », mêmes deux liens, aucun crochet, aucun nom de variable (formulaire, mentions) |
| Dépôt ouvert (7 variables) | Formulaire affiché ; mentions légales à 6 sections (7 avec `CARRIERE_DATE_FERMETURE`) ; texte d'information version 3 |
| `carriere-formulaire.js`, après D-124 | Tous les contrôles conformes, dont contact RH sous « CV manquant », aucune erreur avant l'envoi, libellé « Votre CV * », `aria-required`, PDF de 2 Mo accepté, accusé, rechargement, doublon, limite de 5 par heure |
| `carriere-contournements.js`, après D-124 | 27 contrôles, tous conformes (CV absent avant doublon, jetons falsifiés dont version 3 → 1, champs en trop, autre origine, fichiers piégés) |
| `carriere-affichage.js` (390 et 1280 px, première passe) | Aucun débordement, aucun cookie, aucun domaine tiers |

## 3. Synthèse par critère

| Ensemble | Critères | OK | KO | Partiel | Non testable en local | Non exécuté | Non implémenté, décision en attente | Défaut appliqué, décision en attente |
|---|---|---|---|---|---|---|---|---|
| RG-CAR-01 à 21 (avec ajouts D-123) | 69 | 60 | 0 | 4 | 2 | 3 | 0 | 0 |
| CT-CAR-01 à 36 (contournements) | 36 | 23 | 1 | 11 | 1 | 0 | 0 | 0 |
| **Total critères de la spécification** | 105 | 83 | 1 | 15 | 3 | 3 | 0 | 0 |
| Cas complémentaires CT-CAR-37 à 56 (D-124 et testeur-qa) | 20 | 6 | 5 | 4 | 1 | 1 | 0 | 3 |
| Total général | 125 | 89 | 6 | 19 | 4 | 4 | 0 | 3 |

« OK » signifie réussi **en local** (test automatique sur PGlite, composant rendu ou essai local) : **tout critère OK touchant la base, les droits avec session, le stockage ou la tâche planifiée est à reconfirmer en ligne** (colonne « En ligne » du plan).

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
| RG-CAR-06-d1 | OK | Rejoué après D-123 : refus avec « Joignez votre CV au format PDF (2 Mo au plus) pour envoyer votre candidature. », saisie conservée, aucun appel à la base (interface et envoi direct) |
| RG-CAR-06-d2 | OK | Rejoué : un fichier de 0 octet est traité comme absent, même message, aucune carte |
| RG-CAR-06-d3 | OK | Rejoué : envoi direct sans le champ CV refusé côté serveur, aucune carte |
| RG-CAR-06-d4 | OK | Conforme |
| RG-CAR-07-a | OK | Conforme (milliers avec espace) |
| RG-CAR-07-b | OK | Refus dans les deux cas, conforme à E-08 (avis rgpd-securite appliqué, D-122). Le texte de RG-CAR-07 n'a pas été mis à jour : ANO-CAR-12 |
| RG-CAR-07-c | OK | Conforme |
| RG-CAR-08-a | OK | Conforme |
| RG-CAR-08-b | Partiel | Phrase et heure de Paris vérifiées sur composant ; fiche réelle non ouverte |
| RG-CAR-08-c | OK | Une seule case à cocher |
| RG-CAR-08-d | OK | Conforme |
| RG-CAR-08-e | OK | Texte version 2 : « CV en PDF (obligatoire, 2 Mo au plus) » (formulaire et mentions). Les phrases d'explication proposées par rgpd-securite (finalité du CV, voie par l'adresse RH) n'y figurent pas : la maquette ne retenait que la mention « obligatoire » |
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
| RG-CAR-18-e | OK | D-124 : suppression du CV seul (RH_ADMIN) : fichier supprimé d'abord, carte conservée sans CV, historique « CV effacé » sans valeur, journal sans donnée ; échec de suppression = rien ne change ; prouvé par tests PGlite, services et composants (carriere-demandes) ; écran réel : à rejouer en ligne |
| RG-CAR-18-f | OK | D-124 : candidat Intégré : suppression du CV seul refusée côté serveur (même pour le RH_ADMIN), rien ne change ; bouton atteignable avec explication M-CAR-73 |
| RG-CAR-18-g | OK | D-124 : la rectification ne modifie que nom, prénom, e-mail, téléphone (le CV n'est ni touché ni exigé) ; seule la fonction de suppression crée l'état « sans CV » ; remplacement du CV par « Ajouter un CV (PDF) » |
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
| CT-CAR-11 | Partiel | Effacement, rectification (D-124) et suppression du CV refusés à 1002, 1094, 1004 et à un RH en vue manager (auto) ; purge réservée au secret (401 sans) ; appel avec vraie session : à rejouer en ligne |
| CT-CAR-12 | OK | Conforme |
| CT-CAR-13 | OK | Même message « Trop de demandes… » |
| CT-CAR-14 | OK | Même message générique pour les deux |
| CT-CAR-15 | Partiel | Hachage HMAC avec le secret du site ; table réelle non lue |
| CT-CAR-16 | OK | 6 variantes de jeton refusées sans carte ; `Origin` étranger : rejeté par Next.js (HTTP 500 sans détail) ; sans en-tête `Origin` : accepté, le jeton signé protège |
| CT-CAR-17 | OK | Conforme |
| CT-CAR-18 | OK | Accepté comme texte ; appels paramétrés (`rpc`) |
| CT-CAR-19 | OK | Nom, e-mail, téléphone, lignes 2 et 3 du message : refus conformes |
| CT-CAR-20 | Partiel | Balises échappées dans la liste, la fiche publique et le titre d'onglet ; fiche, carte et signal côté RH non ouverts |
| CT-CAR-21 | OK | Rejoué après D-123 : 8 cas sur 8 refusés (docx, image renommée, chiffré, 0 octet = absent, 2,5 Mo, 2 Mo + 1, PDF avec /JavaScript et /OpenAction, faux PDF) ; aucune carte, aucun fichier |
| CT-CAR-22 | Non testable en local | Chemin aléatoire de 192 bits (`randomBytes(24)`), adresse de 60 s en téléchargement forcé (lecture de code) |
| CT-CAR-23 | **KO** | 200 réponses 200, 200 appels à la base : aucune limite ni cache en lecture (ANO-CAR-07). Plafond de 100 par offre : conforme |
| CT-CAR-24 | Partiel | Noms `SUPABASE_SERVICE_ROLE_KEY`, `CARRIERE_SECRET`, `CRON_SECRET` absents de `.next/static` ; aucun motif `sb_secret_` ou `eyJ…` dans le dépôt hors documentation ; aucune variable `NEXT_PUBLIC_` dans le code du site carrière ; journaux de plateforme non lus |
| CT-CAR-25 | OK | Absent du contenu visible et des liens |
| CT-CAR-26 | OK | `noindex, nofollow` sur liste, offre, formulaire, mentions ; réel : `index, follow` |
| CT-CAR-27 | OK | 0 domaine tiers, 0 cookie sur 5 pages × 2 largeurs |
| CT-CAR-28 | Partiel | `nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store` : présents. HSTS non vérifiable en local. Pas de directive `script-src` |
| CT-CAR-29 | Partiel | Logique prouvée ; la tâche `carrieres-purge` répond 401 sans secret ; exécution réelle sur Vercel non vérifiée |
| CT-CAR-30 | Partiel | Suppression, rejeu refusé et Intégré partiel prouvés ; suppression du fichier dans le vrai stockage non vérifiée ; « adresse différente » est une procédure humaine |
| CT-CAR-31 | OK | Rejoué : sans fichier (interface), champ absent (envoi direct) : refus côté serveur, aucune carte ; même réponse pour un e-mail déjà reçu et pour un e-mail neuf (CV contrôlé avant le doublon) |
| CT-CAR-32 | OK | Rejoué : 0 octet refusé comme absent ; 2 097 152 octets acceptés (accusé) ; 2 Mo + 1 octet et 2,5 Mo refusés |
| CT-CAR-33 | OK | Rejoué : après chaque refus de CV (type, taille, contenu, absence, 0 octet) la base factice ne reçoit aucun appel de dépôt et le stockage aucun envoi |
| CT-CAR-34 | OK | Rejoué après D-124 : texte version 3 affiché (formulaire et mentions), carte transmise avec `p_version = 3`, jeton falsifié 3 → 1 et 3 → 9 refusé sans carte ; versions 1 et 2 conservées et immuables, migrations 20261128000002 et 20261128000003 couvertes par les tests. Table réelle : à vérifier en ligne |
| CT-CAR-35 | OK | D-124 : effacement du CV seul : fichier supprimé, carte valide (déplacement, note, rectification du nom, entretien, refus), mention « Aucun CV », 1002 et 1094 refusés, trace sans donnée personnelle ; prouvé par tests automatiques ; écran réel et stockage : à rejouer en ligne |
| CT-CAR-36 | OK | D-124 : purge à date injectée d'une carte dont le CV est déjà supprimé : réussit sans boucle ; correction de coordonnées et effacement du CV ne comptent pas comme « mouvement » (auto) |

### 3.3 CT-CAR-37 à 56 (testeur-qa et D-124)
| N° | Résultat | Constat |
|---|---|---|
| CT-CAR-37 | **KO** | Les quatre méthodes renvoient 200 et la page ; aucun effet de bord observé (ANO-CAR-11) |
| CT-CAR-38 | **KO** | Envoi = rechargement de la page en GET (`?cv=&site_web=`), saisie perdue, aucun appel à la base ; aucune donnée personnelle dans l'adresse (ANO-CAR-06) |
| CT-CAR-39 | OK | Rejoué après D-124 : les 9 cas ferment le dépôt avec le même écran ; aucun crochet sur le formulaire, la fiche d'offre ni les mentions ; aucun nom de variable exposé (ANO-CAR-04 corrigée) |
| CT-CAR-40 | Non exécuté | Non exécuté (quatre migrations désormais) : `fiche.ts` sélectionne les nouvelles colonnes pour toutes les cartes et `statistiques.ts` lève une erreur si `carriere_traces_anonymes` manque (ANO-CAR-05) |
| CT-CAR-41 | Partiel | Comportement prouvé ; la purge reste suspendue tant que la fiche du vivier existe, sans plafond (ANO-CAR-08) |
| CT-CAR-42 | **KO** | La route ne lit pas `CARRIERE_DEMO` (ANO-CAR-09) |
| CT-CAR-43 | **KO** | Message affiché, mais absent de la maquette, côté candidat (vouvoiement) et côté RH (tutoiement, `messages-rh.ts`) : à valider par ux-ui (ANO-CAR-10, point b de D-124) |
| CT-CAR-44 | Non testable en local | Hors plateforme, l'en-tête est modifiable (8 créations). Sur Vercel il est posé par la plateforme (à vérifier en ligne) |
| CT-CAR-45 | OK | Les autres adresses : 307 vers la connexion ou 401 ; `..%2f` est lu comme une référence d'offre (page « Cette offre n'est plus disponible. ») |
| CT-CAR-46 | Partiel | Aucun débordement horizontal, un seul `h1` par page, tous les champs libellés ; 2 cibles de moins de 24 px (case à cocher, un lien). Tablette, impression, contrastes : non exécutés |
| CT-CAR-47 | OK | 9 variantes identiques : « Le dépôt de candidature n'est pas ouvert pour le moment. Revenez nous voir un peu plus tard. » + 2 liens ; l'action serveur répond « indisponible » sans rien écrire (auto) |
| CT-CAR-48 | OK | Fiche d'offre : 0 bouton « Postuler », phrase M-CAR-81 ; mentions : seules les sections complètes subsistent (« Où le site est hébergé » et « Vos données » omises, numérotation continue) |
| CT-CAR-49 | Défaut appliqué, décision en attente | Section affichée seulement si la date est renseignée (« Ce site est ouvert jusqu'au … ») ; le sort des données après cette date n'est pas écrit : décision de l'équipe en attente (QRC-03) ; sans date, aucune mention de fin de site |
| CT-CAR-50 | OK | Lien `mailto:` avec l'adresse de la configuration, texte « Ce site n'accepte pas de candidature sans CV » ; texte v3 : phrases sur le CV obligatoire et la suppression du CV seul ; absent des erreurs de type, taille, illisible (QU-CAR-31 : défaut appliqué) |
| CT-CAR-51 | Partiel | Logique prouvée pour les rôles simulés et pour l'appel sans session (refus « session ») ; rejeu avec vraies sessions et vraie RLS à faire |
| CT-CAR-52 | Défaut appliqué, décision en attente | Tout est prouvé (formules, longueurs, caractères de contrôle, types inattendus, e-mail en minuscules, historique « champs : … »). Choix par défaut appliqués et non validés : doublon d'e-mail refusé (QU-CAR-27), rectification permise pour Refusé et Intégré (QU-CAR-28) |
| CT-CAR-53 | Partiel | Prouvé sur PGlite et services ; suppression dans le vrai stockage non vérifiée |
| CT-CAR-54 | **KO** | Le bouton est masqué au manager, pas l'action : droit contrôlé par `droitSurCarte(…, 'cv_ecriture')`, qui accepte le manager rattaché (carte non finale). Un manager peut donc rajouter un CV ou un lien après l'effacement demandé par le candidat (ANO-CAR-13, décision en attente) |
| CT-CAR-55 | Défaut appliqué, décision en attente | 27 doublon d'e-mail refusé ; 28 rectification permise pour Refusé et Intégré ; 31 contact RH en variante (a) seulement ; 33 bouton « Postuler » remplacé dépôt fermé ; 34 ni case de vérification d'identité ni historique masqué au manager (lignes lisibles du manager rattaché, sans valeur) : tous appliqués par le développeur, en attente de décision |
| CT-CAR-56 | OK | 153 fichiers, 2 774 tests verts ; 7 fichiers `tests/carriere-*` : 181 tests ; le trigger `rec_proteger_candidature` redéfini en migration 4 ne diffère de l'original que par l'exception de rectification |

## 4. Points signalés par le coordinateur (D-124)

| Point | Constat de testeur-qa | Suite |
|---|---|---|
| (a) « Ajouter un CV » masqué seulement à l'écran ; `definirCvFichier` appelable par un manager rattaché | **Confirmé** : `actionFichierCv` et `actionLienCv` passent par `droitSurCarte(…, 'cv_ecriture')`, qui accepte le manager rattaché tant que la carte n'est pas finale ; le test existant `tests/recrutement-fiche.test.ts` (ligne 65) le montre avec un manager. Un manager peut donc remettre un fichier ou un lien sur une carte dont le candidat a fait effacer le CV. La matrice rgpd CAR-11 réserve cette action au RH_ADMIN ; le module B (RG-REC-18) l'ouvre au manager | **ANO-CAR-13 (Majeure), décision en attente** : restreindre ces deux actions au RH_ADMIN pour les cartes « Site carrière », ou accepter le comportement du module B |
| (b) Textes M-CAR-67 non maquettés | Les messages de champ de la rectification sont ceux de M-CAR-67. Seul « Ce champ contient un caractère qui n'est pas accepté. Retire-le. » (caractère de contrôle) n'a aucun libellé de la maquette, côté RH comme côté candidat | Ajouté à **ANO-CAR-10 (Mineure)**, ux-ui à valider |
| (c) « Fin du site » conditionnée à `CARRIERE_DATE_FERMETURE` | **Confirmé** : sans date, la section n'existe pas ; avec date, elle dit seulement « Ce site est ouvert jusqu'au … » et ne dit rien du sort des données | **Décision en attente** (QRC-03, plan après le gel du 10/01/2027). Pas d'anomalie |
| QU-CAR-27, 28, 31, 33, 34 | Appliqués par défaut et prouvés (voir CT-CAR-52, 55) | **Décision en attente** |

## 5. Anomalies (détail dans `docs/recette/anomalies.md`)

| N° | Gravité | Statut | Titre | Étapes de reproduction |
|---|---|---|---|---|
| ANO-CAR-13 | **Majeure** | Ouverte, **décision en attente** | Un manager rattaché peut ajouter ou remplacer le CV (fichier ou lien) d'une carte « Site carrière », même après l'effacement demandé par le candidat | Lire `fiche.ts` (`definirCvFichier`, `definirCvLien`) ; test `recrutement-fiche.test.ts` ligne 65 ; en ligne : avec la session de 1002, appeler `actionFichierCv` sur la carte d'un candidat dont le CV a été supprimé |
| ANO-CAR-03 | **Majeure** | Corrigée (6f343c2), **vérifiée par les tests automatiques, pas fermée** | Rectification du nom, prénom, e-mail, téléphone | Tests `carriere-demandes*.test.ts*` ; en ligne : rectifier avec 1091 ; appel direct avec 1002, 1094, 1004 |
| ANO-CAR-05 | **Majeure** | Ouverte | Migrations non appliquées : fiche candidat et statistiques du module B, dépôt refusé sans la version 3 | Non exécuté (lecture de code), quatre migrations à appliquer avant de déployer |
| ANO-CAR-04 | Majeure | **Corrigée (6aac164), vérifiée en local, fermée le 28/11/2026** | Texte d'information avec « [à renseigner…] » alors que le dépôt est ouvert | Neuf configurations rejouées (section 2) |
| ANO-CAR-01, 02 | Majeures | Corrigées (3835769), vérifiées en local (27/11) | CV obligatoire, texte v2, M-CAR-15 | Voir `anomalies.md` |
| ANO-CAR-06 | Mineure | Ouverte | Formulaire inutilisable sans JavaScript | Playwright `javaScriptEnabled: false` |
| ANO-CAR-07 | Mineure | Ouverte | Ni limite ni cache en lecture | 200 requêtes, 200 appels à la base |
| ANO-CAR-08 | Mineure | Ouverte | Personne au vivier : purge et effacement suspendus | Lecture de `purge.ts` |
| ANO-CAR-09 | Mineure | Ouverte | Purge exécutée aussi en démonstration | Lecture de la route |
| ANO-CAR-10 | Mineure | Ouverte (étendue) | Message « caractère non accepté » absent de la maquette, côtés candidat et RH | Caractère U+0007 dans « Nom » |
| ANO-CAR-11 | Mineure | Ouverte | POST, PUT, DELETE, PATCH sur les pages publiques : 200 au lieu de 405 | `curl -X DELETE …/carrieres` |
| ANO-CAR-12 | Mineure (documentaire) | Ouverte (étendue) | Règles et droits RGPD non alignés sur D-122 et D-124 | Comparer `docs/regles` et `docs/rgpd` à la maquette et au code |

**Totaux ouverts : Bloquante 0 · Majeure 3 (ANO-CAR-03 sous réserve de rejeu en ligne, 05, 13) · Mineure 7 (06 à 12).** Corrigées et vérifiées en local : ANO-CAR-01, 02, 04.

## 6. Observations sans anomalie

1. **Rejet d'une autre origine** : Next.js répond HTTP 500 avec un identifiant (`digest`), rien d'enregistré. Une requête sans en-tête `Origin` (hors navigateur) est acceptée : le jeton signé et les limites protègent ce cas.
2. **Limite par poste** : l'adresse vient de `x-real-ip` puis `x-forwarded-for` ; hors plateforme ces en-têtes sont modifiables (8 envois, 8 cartes). Sur Vercel, la plateforme les pose : à vérifier en ligne (CT-CAR-44).
3. **Durée de réponse** : plancher de 1,2 s ; un dépôt de CV de 2 Mo vers le vrai stockage peut le dépasser (CT-CAR-05 en ligne).
4. **Ordre carte puis fichier** à l'envoi, et **fichier puis carte** à la suppression du CV seul : en cas de course (deux RH, coupure entre les deux étapes), un fichier supprimé pourrait laisser une carte qui annonce encore un CV. Très improbable, sans action requise.
5. **Phrase de doublon** affichée aussi après un envoi accepté (E-02) ; la référence d'un doublon n'est reliée à aucune carte (E-03).
6. **En-têtes** : `frame-ancestors 'none'` est la seule directive CSP (pas de `script-src`). HSTS non vérifiable en local.
7. **Validation de forme** : l'e-mail accepte chevrons et guillemets, le nom et le message acceptent des caractères invisibles ; tout est rendu en texte. Le seul lien `mailto:` du site pointe vers l'adresse de la configuration (jamais une saisie du candidat).
8. **Fonctions SQL SECURITY DEFINER** : `set search_path = public` sans `pg_temp`, sans conséquence (EXECUTE réservé à `service_role`, vérifié par test).
9. **Migrations** : `20261127000002` a été modifiée en D-123 ; `20261128000004` redéfinit `rec_proteger_candidature`, `car_a_purger` et deux contraintes de liste fermée : l'ordre d'application compte, la migration du vivier ayant le même type de contrainte (un test le vérifie).
10. **Page d'erreur de chargement** : HTTP 200 et `index, follow` quand la base est injoignable.
11. **Texte d'information version 3** : il n'inclut pas la phrase d'explication sur la finalité du CV proposée par rgpd-securite (QRC-21) ; la maquette n'a retenu que la mention « obligatoire » et le contact RH.

## 7. Reste à rejouer en ligne (après application des quatre migrations)

1. **Droits avec vraies sessions** : 1002, 1094, 1004, 1091 sur Kanban, fiche, CV, notes, effacement, **rectification et suppression du CV** (CT-CAR-10, 11, 51, 53) ; appels directs avec la session d'un collaborateur ; **ANO-CAR-13** (appel de `actionFichierCv` par 1002).
2. **RLS et clé publique** : lecture, insertion et téléversement avec la clé publique dans le bucket `cv-candidats` et les 5 tables du site (CAR-17) ; adresse de CV expirée, d'un autre CV, chemin deviné (CT-CAR-22).
3. **Stockage réel** : dépôt d'un PDF de 2 Mo ; suppression du fichier à la purge, à l'effacement complet et à la **suppression du CV seul** ; retrait de la carte si le dépôt échoue.
4. **Concurrence** : deux envois simultanés pour la même adresse, offre « Pourvue » pendant un envoi (CT-CAR-08), deux RH qui rectifient ou suppriment en même temps.
5. **Durées de réponse** : 100 envois avec un CV de 2 Mo (CT-CAR-02, 05).
6. **Plateforme** : adresse du poste posée par Vercel, HSTS, journaux sans corps de formulaire, tâche `carrieres-purge` (CT-CAR-24, 28, 29, 44).
7. **Écrans connectés** : badge « Clôture dépassée », signaux, repère « Non consultée », fiche avec message et preuve d'information, **SC-10a, SC-10b et leurs fenêtres de confirmation**, état « Aucun CV », XSS dans la fiche, la carte et l'accueil.
8. **Séparation démonstration et réel**, tablette 768 px, impression de l'accusé, contrastes, clavier et lecteur d'écran sur les nouveaux écrans.
9. **RG-CAR-15** (manager inactif, réaffectation) : aucun test n'existe.
10. **Les 7 variables** dans Vercel et la section « Fin du site » (`CARRIERE_DATE_FERMETURE`) ; texte version 3 dans la table réelle ; `controle-migrations.sql` sans écart.
11. **Décisions en attente à trancher par l'équipe** : QU-CAR-27, 28, 31, 33, 34 ; sort des données à la fin du site (QRC-03) ; ANO-CAR-13 ; ANO-CAR-08 (vivier) ; ANO-CAR-12 (alignement des règles).

## 8. Tests « non rejoués automatiquement »

- `docs/recette/scripts/carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js`, `carriere-base-factice.mjs` : **non lancés par `npm test`** (Vitest ne lit que `tests/` ; ils exigent un serveur démarré). **Proposition à l'orchestrateur** : demander au développeur un script `npm run recette:carriere` (construction, base factice, instance, trois scripts) ou la transposition des rejeux de l'action serveur dans un test Vitest.
- Les neuf configurations du dépôt (section 2) ont été rejouées par un script shell du bac à sable de testeur-qa, non conservé dans le dépôt ; elles sont couvertes en partie par `carriere-ecrans.test.tsx` et `carriere-service.test.ts`.
- Les 13 fichiers `*.test.ts` de `docs/recette/scripts/` listés dans ANO-OUT-01 ne sont toujours pas lancés.
- Seuls les 7 fichiers `tests/carriere-*` (181 tests) sont des vérifications « automatiques » au sens du plan.

## 9. Pièces

Scripts : `docs/recette/scripts/carriere-base-factice.mjs`, `carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js`. Captures (base factice) : `docs/recette/preuves/carriere-formulaire-mobile-390-base-factice.png`, `carriere-liste-bureau-1280-base-factice.png`.
