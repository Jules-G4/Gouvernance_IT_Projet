# Plan de recette — Site carrière public (RG-CAR-01 à 21, CT-CAR-01 à 46)

Rédigé par testeur-qa le 27/11/2026. Lot livré : commits `0c1ba4d` à `120322c` (base, règles et services ; pages publiques ; côté RH et manager ; plafond et README), migration `supabase/migrations/20261128000001_site_carriere.sql`, tests `tests/carriere-*.test.ts*`.
Spécification validée : règles `docs/regles/site-carriere.md` (RG-CAR-01 à 21, amendées par D-123), droits et RGPD `docs/rgpd/site-carriere.md` (QRC-01 à 24, CT-CAR-01 à 36), maquette `docs/maquettes/site-carriere.md` (SC-01 à SC-11, M-CAR). Décisions : D-121 (principe), D-122 (validation, dépôt désactivé par défaut), **D-123 (CV obligatoire, décidé le 27/11/2026 pendant la recette)**.

**Statut du plan** : la recette **locale** est faite (`docs/recette/pv-site-carriere-local.md`). La recette **en ligne** n'est **pas faite** : les migrations ne sont pas appliquées à Supabase et l'équipe n'a pas les accès. La fonctionnalité n'est **pas terminée** au sens de CLAUDE.md §8 (conditions 3 et 4 manquantes : déploiement testé sur l'URL publique, validation de l'équipe).

## 0. Ce qui borne ce plan

1. **Code testé** : d'abord `120322c` (CV facultatif, D-122), puis **après D-123** (CV obligatoire) les commits `3835769` et `df5216f` avec la migration `20261128000002_site_carriere_cv_obligatoire.sql` ; les critères D-123 ont été **rejoués en local** sur ce code. **CT-CAR-35 et 36** (suppression du CV seul) et toute voie alternative sans CV sont **« non implémentés, décision de l'équipe en attente »**, pas des échecs.
2. **Base factice.** Les pages ne se rendent pas sans base. Pour observer le serveur web, testeur-qa a utilisé un serveur de simulation (`docs/recette/scripts/carriere-base-factice.mjs`) qui imite 6 fonctions `car_*` et journalise ce qu'il reçoit. **Il ne prouve rien sur Supabase** (politiques RLS, droits des fonctions, stockage, tâche planifiée). La logique SQL est prouvée par les tests automatiques sur PGlite (mêmes migrations, une seule connexion).
3. Les attendus viennent des règles et de la maquette, jamais du résultat de l'application. Quand les agents divergent, **l'avis de rgpd-securite s'applique (D-122)** : « arrêt maladie » refusé, trace anonyme au mois, effacement partiel d'un candidat « Intégré », phrase de doublon toujours affichée (E-02). Le texte des règles n'a pas été aligné sur ces arbitrages (ANO-CAR-12).
4. Le préfixe **CT-CAR** est celui de la spécification rgpd (il n'est pas dans la liste de l'orchestrateur : à confirmer). Les cas **CT-CAR-37 à 46** prolongent la série ; ils sont proposés par testeur-qa et à faire confirmer par rgpd-securite.

## 1. Moyens de test

| Moyen | Contenu | Comment le rejouer |
|---|---|---|
| **Auto** | Tests Vitest lancés par `npm test` : `tests/carriere-regles.test.ts` (37), `carriere-service.test.ts` (28), `carriere-sql.test.ts` (28, PGlite), `carriere-droits.test.tsx` (10), `carriere-ecrans.test.tsx` (16) | `npm test` (151 fichiers, 2 721 tests au 27/11/2026, après D-123) |
| **Local** | Construction et démarrage (`next build`, `next start`), `curl`, Playwright | `node docs/recette/scripts/carriere-base-factice.mjs`, puis `next build` avec `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:9100`, `next start` avec les variables fictives décrites dans l'en-tête du script, puis `carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js` |
| **Code** | Lecture critique du code et de la migration | — |
| **En ligne** | « Impossible en local : à rejouer en ligne après application de la migration » | Section 3 |

Résultats possibles : **OK** · **KO** · **Partiel** (une partie vérifiée, le reste non) · **Non testable en local** (raison donnée) · **Non exécuté** · **Non implémenté, décision en attente** (hors périmètre livré, pas un échec).
Rôles : **V** visiteur anonyme · **RH** RH_ADMIN 1091 · **M** manager rattaché 1002 · **MN** manager non rattaché 1094 · **C** collaborateur 1004. Dans les tableaux, « Auto : SQL, SVC, REG, DRO, ECR » désigne les cinq fichiers `tests/carriere-sql.test.ts`, `-service`, `-regles`, `-droits`, `-ecrans`.

## 2. Comptes et jeu de données

Comptes du README (adresse : initiale, point, nom, `@entreprise.fr`) : 1091 `i.lefevre@entreprise.fr` (RH_ADMIN), 1002 `a.francois@entreprise.fr` (MANAGER rattaché à « Chargé(e) de paie »), 1094 `f.perrin@entreprise.fr` (MANAGER non rattaché), 1004 `c.fontaine@entreprise.fr` (COLLABORATEUR). Visiteur : navigateur sans session, depuis un autre réseau. Candidats **fictifs** seulement : Samir TEST (`samir.test@example.org`), Léa MARCHAND (`lea.marchand@example.org`), téléphones `06 39 98 xx xx`. Aucune vraie donnée, y compris dans les captures.

## 3. Préparation de la recette en ligne (à faire par l'équipe)

1. **Appliquer dans l'ordre** les migrations de `supabase/migrations/` jusqu'à `20261128000001_site_carriere.sql` puis `20261128000002_site_carriere_cv_obligatoire.sql` (texte d'information version 2 : **sans elle, tout dépôt est refusé** car la version 2 n'existe pas en base), **avant** de déployer le code (ANO-CAR-05), puis lancer `supabase/controle-migrations.sql`.
2. **Variables Vercel** (serveur seulement, aucune valeur dans le dépôt) : `CARRIERE_DEPOT_ACTIF=oui`, `CARRIERE_RESPONSABLE`, `CARRIERE_EMAIL_RH`, `CARRIERE_SECRET` (chaîne aléatoire longue), `CRON_SECRET`, et pour la démonstration `CARRIERE_DEMO=oui` avec des valeurs fictives. **Renseigner aussi** `CARRIERE_HEBERGEUR_SITE`, `CARRIERE_HEBERGEUR_BASE`, `CARRIERE_REGION` avant d'ouvrir le dépôt (ANO-CAR-04). Pour un test du dépôt **fermé**, ne pas définir `CARRIERE_DEPOT_ACTIF`.
3. **Séparer** la démonstration et le réel (QRC-02, RG-CAR-21 critère c) : deux bases, deux projets Vercel ou deux jeux de variables.
4. Vérifier dans Vercel que la tâche `/api/cron/carrieres-purge` est planifiée (`10 1 * * *`) et que le secret est envoyé.
5. Jouer chaque série sur ordinateur (1280 px), tablette (768 px) et téléphone (390 px), **depuis un autre réseau et sans être connecté à l'outil d'IA**. Décaler les dates écrites en dur si elles sont passées, en gardant les jours de semaine.

## 4. Critères d'acceptation RG-CAR (69 critères)

Résultat local au 27/11/2026 (après D-123) : **57 OK · 0 KO · 4 partiels · 3 non testables en local · 3 non exécutés · 2 non implémentés (décision en attente)**.

#### RG-CAR-01

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-01-a | « Chargé(e) de paie » Publiée le 14/12/2026 (clôture 29/01/2027) : visible le 15/12/2026 | V | Auto : SQL (lecture publique), SVC, ECR ; local : rendu avec base factice | L'offre figure dans la liste | OK | à rejouer |
| RG-CAR-01-b | Offre devenue « Pourvue » : absente au rechargement | V | Auto : SQL, ECR (« une offre devenue pourvue ou annulée disparaît ») | L'offre n'est plus listée | OK | à rejouer |
| RG-CAR-01-c | Brouillon et Annulée jamais listées | V | Auto : SQL (RG-CAR-04 « même réponse »), ECR | Aucune des deux n'apparaît | OK | à rejouer |

#### RG-CAR-02

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-02-a | Clôture 29/01/2027 : visible le 29/01, invisible le 30/01 ; 1091 la voit « Publiée » avec le badge « Clôture dépassée » | V, RH | Auto : SQL (partie publique) ; badge côté RH : impossible en local : à rejouer en ligne | Visible le 29, invisible le 30 ; badge RH conservé | Partiel | à rejouer |
| RG-CAR-02-b | Clôture prolongée au 12/02/2027 : l'offre redevient visible | V, RH | Auto : SQL | Offre de nouveau listée | OK | à rejouer |

#### RG-CAR-03

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-03-a | Réponse brute d'une fiche publique : intitulé, service, contrat, dates, description, profil, compétences ; ni « FRANCOIS », ni 1002, ni poste de référence, ni nombre de candidatures | V | Auto : SQL, SVC, ECR ; local : réponse d'une base factice qui renvoie en plus manager, id, niveau, nombre : rien ne sort (liste blanche `versListe`) | Aucun champ interne | OK | à rejouer |
| RG-CAR-03-b | Référence publique opaque, jamais l'identifiant interne, pas de références consécutives | V | Auto : SQL (32 hexadécimaux aléatoires, distincts) | Adresse sans id interne | OK | à rejouer |

#### RG-CAR-04

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-04-a | Brouillon et référence inexistante : même message « Cette offre n'est plus disponible. » | V | Auto : SQL, SVC, ECR ; local : référence inexistante, mal formée, avec balises, avec « / » encodé | Même message | OK | à rejouer |
| RG-CAR-04-b | Ancienne adresse d'une offre Pourvue le 23/12/2026 : même message | V | Auto : SQL | Même message | OK | à rejouer |

#### RG-CAR-05

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-05-a | Formulaire : aucun champ date de naissance, photo, nationalité, adresse, situation familiale | V | Local : inspection du HTML du formulaire ; auto : ECR | Champs : nom, prénom, e-mail, téléphone, CV, message, case | OK | — |
| RG-CAR-05-b | E-mail `samir.test` (sans @) : refus sur le champ e-mail, aucune carte | V | Local : Playwright ; auto : REG, SVC | Erreur « Cette adresse e-mail ne semble pas valide… » | OK | — |
| RG-CAR-05-c | E-mail `SAMIR.TEST@Example.org` : carte créée à la date du jour, e-mail enregistré en minuscules | V | Auto : SQL (e-mail en minuscules, date du jour) ; local : envoi accepté | Carte « Nouveau », e-mail en minuscules | OK | à rejouer |

#### RG-CAR-06

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-06-a | CV de 300 Ko : ouvrable depuis la fiche par 1002 et 1091 ; aucune adresse publique ne permet de le télécharger | V, RH, M | Auto : ECR (ouverture en pièce jointe, stockage simulé) ; bucket privé réel : impossible en local : à rejouer en ligne | CV ouvert par adresse temporaire de 60 s | Partiel | à rejouer |
| RG-CAR-06-b | `cv.docx` : refus « Seuls les fichiers PDF sont acceptés (2 Mo au plus). » | V | Local : Playwright (interface) et rejeu direct serveur ; auto : REG, SVC | Refus, rien conservé | OK | — |
| RG-CAR-06-c | PDF de 2,5 Mo : refus, aucun fichier conservé ; 2 097 152 octets pile : accepté | V | Local : Playwright, et envoi direct de 2,5 Mo et de 2 Mo + 1 octet à l'action serveur ; auto : REG | Refus ; 2 Mo pile accepté | OK | — |
| RG-CAR-06-d1 | (D-123) Aucun CV : envoi refusé, erreur sur le champ CV, rien enregistré, saisie conservée | V | Local : Playwright et envoi direct (rejoué après D-123) | Refus « Joignez votre CV au format PDF (2 Mo au plus)… » | OK | — |
| RG-CAR-06-d2 | (D-123) Fichier de 0 octet traité comme absent | V | Local : rejeu direct d'un `cv.pdf` vide | Même refus que l'absence de CV | OK | — |
| RG-CAR-06-d3 | (D-123) Appel direct à l'action sans le champ CV : refusé côté serveur | V | Local : `carriere-contournements.js` | Refus, aucune carte | OK | — |
| RG-CAR-06-d4 | (D-123) `cv.docx` et PDF de 2,5 Mo : refus inchangés, aucune carte | V | Local ; auto : SVC | Mêmes messages qu'avant D-123 | OK | — |

#### RG-CAR-07

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-07-a | Message de 1 001 caractères : refus avec le compte « 1 de trop » | V | Local : Playwright ; auto : REG | « Votre message fait 1 001 caractères : 1 de trop… » | OK | — |
| RG-CAR-07-b | « Je suis malade depuis un an » refusé ; « Je suis en arrêt maladie » : texte de RG-CAR-07 = toléré, maquette E-08 et D-122 = refusé sur le site public | V | Local : Playwright ; auto : REG | Refus « Ce texte ne semble pas lié au poste. » | OK | — |
| RG-CAR-07-c | Message vide : accepté | V | Local ; auto : REG | Candidature acceptée | OK | — |

#### RG-CAR-08

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-08-a | Case non cochée : refus, rien enregistré, message « Pour envoyer votre candidature, cochez la case ci-dessus. » | V | Local : Playwright (formulaire vide) ; auto : SVC | Refus, saisies conservées | OK | — |
| RG-CAR-08-b | Fiche RH : « Information acceptée le 15/12/2026 à 10:15 (texte v1) » | RH | Auto : ECR (fiche avec stockage et base simulés) ; écran réel : impossible en local : à rejouer en ligne | Phrase exacte | Partiel | à rejouer |
| RG-CAR-08-c | Aucune case « vivier » ni « autres offres » | V | Local : inspection du HTML ; auto : REG, ECR | Une seule case | OK | — |
| RG-CAR-08-d | Le texte d'information cite « 2 ans » et aucun nom de manager | V | Auto : REG ; local : HTML du formulaire et des mentions | Conforme | OK | — |
| RG-CAR-08-e | (D-123) Le texte indique que le CV PDF est obligatoire | V | Local : lecture du formulaire | Mention « obligatoire » | OK | — |

#### RG-CAR-09

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-09-a | Formulaire ouvert à 09:50, offre « Pourvue » à 10:00, envoi à 10:05 : refus, ni carte, ni CV, ni historique | V | Auto : SQL, SVC ; deux envois réellement simultanés : impossible en local (PGlite = une seule connexion) : à rejouer en ligne | « Cette offre n'est plus disponible. Votre candidature n'a pas été enregistrée. » | Partiel | à rejouer |
| RG-CAR-09-b | Formulaire ouvert le 29/01/2027, envoi le 30/01/2027 : refus identique | V | Auto : SQL, SVC | Refus identique | OK | à rejouer |

#### RG-CAR-10

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-10-a | E-mail de Léa MARCHAND en majuscules : aucune carte, carte inchangée, message neutre sans date ni source | V | Auto : SQL, SVC | Écran neutre | OK | à rejouer |
| RG-CAR-10-b | Deuxième envoi de Samir TEST avec un autre CV : une seule carte, second CV non conservé | V | Auto : SQL, SVC ; local : doublon rejoué, aucun envoi au stockage | Une carte, un seul CV | OK | à rejouer |
| RG-CAR-10-c | Même e-mail sur une autre offre Publiée : seconde carte | V | Auto : SQL | Seconde carte créée | OK | à rejouer |

#### RG-CAR-11

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-11-a | 6e envoi du même poste dans l'heure : « Trop de demandes. Réessayez dans quelques minutes. », aucune carte | V | Local : Playwright (6 envois, même adresse) ; auto : SQL, SVC | Refus générique | OK | à rejouer |
| RG-CAR-11-b | 4e candidature acceptée du même e-mail en 24 h : refus générique ; acceptée le lendemain | V | Auto : SQL, SVC | Refus générique ; acceptation à J+1 | OK | à rejouer |
| RG-CAR-11-c | Envoi 2 secondes après l'ouverture : refus sans carte | V | Local : Playwright ; auto : REG, SVC | Refus générique | OK | — |
| RG-CAR-11-d | RH 1091 saisit 6 candidatures en une heure : la 6e est acceptée (limites non applicables) | RH | Lecture de code : `car_limite_ip` n'est appelée que par `service.ts` (dépôt public) ; aucun test dédié | 6e acceptée | OK | à rejouer |

#### RG-CAR-12

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-12-a | E-mail de 1004 saisi par un visiteur : carte externe, sans étiquette « Interne », sans lien avec la fiche, écran muet sur l'adresse | V | Auto : SQL, SVC | Carte « Site carrière » | OK | à rejouer |
| RG-CAR-12-b | E-mail de 1004 déjà candidat en interne : message neutre, aucune carte | V | Auto : SQL | Message neutre | OK | à rejouer |

#### RG-CAR-13

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-13-a | Samir TEST le 16/12/2026 : colonne « Nouveau », source « Site carrière », date du jour, historique « Candidature créée par le site carrière … Système (site carrière) » | V, RH | Auto : SQL (carte, historique, journal), ECR (Kanban) | 2 cartes dans « Nouveau », historique conforme | OK | à rejouer |
| RG-CAR-13-b | « Site carrière » absente de la liste des sources de saisie manuelle | RH | Auto : REG | Source absente | OK | — |
| RG-CAR-13-c | 1002 passe la carte en « Présélectionné » : autorisé et tracé avec 1002 comme auteur | M | Aucun test dédié aux cartes « Site carrière » ; mécanique RG-REC-11 inchangée : impossible en local : à rejouer en ligne | Transition tracée | Non exécuté | à rejouer |
| RG-CAR-13-d | 1094 (non rattaché) demande la fiche de Samir TEST : refus | MN | Auto : DRO, SVC (refus neutre, socle RG-REC-08) ; session réelle : impossible en local : à rejouer en ligne | Refus | OK | à rejouer |

#### RG-CAR-14

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-14-a | 1091 et 1002 voient « 1 nouvelle candidature » pour l'offre, sans nom | RH, M | Auto : SVC, SQL, ECR (accueil et liste des offres) | Nombre sans nom | OK | à rejouer |
| RG-CAR-14-b | 1002 ouvre la fiche : son repère disparaît, celui de 1091 reste | RH, M | Auto : SVC, SQL | Repères par personne | OK | à rejouer |
| RG-CAR-14-c | 1094 ou 1004 : aucun signal | MN, C | Auto : SVC, ECR | Aucun signal | OK | à rejouer |
| RG-CAR-14-d | Doublon refusé : aucun signal ; compteur anonyme visible du seul RH_ADMIN (QRC-09) | RH | Auto : SQL, ECR | Aucun signal ; compteur RH | OK | à rejouer |

#### RG-CAR-15

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-15-a | Manager 1002 inactif : carte créée, 1091 seul signalé, page publique inchangée | RH | Aucun test (ni SQL ni service) : impossible en local : à rejouer en ligne ou à ajouter aux tests | Carte créée, 1091 signalé | Non exécuté | à rejouer |
| RG-CAR-15-b | Offre réaffectée à 1094 : il voit la carte avec « Non consultée » | M | Idem | Carte visible, repère présent | Non exécuté | à rejouer |

#### RG-CAR-16

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-16-a | Accusé : offre, date et heure, référence, « 2 ans », « Aucun e-mail de confirmation n'est envoyé. » | V | Local : Playwright ; auto : ECR | Écran complet | OK | — |
| RG-CAR-16-b | Rechargement : l'accusé n'est plus affiché | V | Local : Playwright | Message « Cette page ne s'affiche qu'une seule fois » | OK | — |
| RG-CAR-16-c | Le nom du manager 1002 n'apparaît pas | V | Local : Playwright | Absent | OK | — |

#### RG-CAR-17

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-17-a | Samir TEST refusé le 17/12/2026 : « Conservation jusqu'au 17/12/2028 » | RH | Auto : SQL (J-1, J, J+1) ; fiche : ECR | Date exacte | OK | à rejouer |
| RG-CAR-17-b | Le 18/12/2028 : fiche, CV, message supprimés ; trace anonyme subsiste | Système | Auto : SQL, SVC (date injectée) ; tâche planifiée réelle : impossible en local : à rejouer en ligne | Suppression réelle, trace au mois | OK | à rejouer |
| RG-CAR-17-c | Samir TEST « Entretien planifié » : « Conservation : calculée à la décision » | RH | Lecture de code (PanneauCandidat, ligne `en_cours`) | Phrase exacte | OK | — |
| RG-CAR-17-d | (D-123) Le fichier CV est supprimé avec la carte, aucun orphelin | Système | Auto : SVC, SQL | Fichier et carte supprimés | OK | à rejouer |

#### RG-CAR-18

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-18-a | Samir TEST demande l'effacement : 1091 retrouve par la référence, supprime avec confirmation ; il reste une trace anonyme | RH | Auto : SVC, SQL | Suppression complète | OK | à rejouer |
| RG-CAR-18-b | Même demande reçue d'une autre adresse : rien communiqué ni supprimé | RH | Procédure humaine hors application (courriel de l'équipe RH) | Aucune donnée communiquée | Non testable en local | — |
| RG-CAR-18-c | Julie ROUSSEAU « Intégrée » : action refusée par le serveur | RH | Auto : SQL, SVC | RG-CAR-18 : refus ; QRC-12 A (D-122) : effacement partiel | OK | à rejouer |
| RG-CAR-18-d | 1002 appelle l'action d'effacement : refus | M | Auto : DRO, SVC | Refus neutre, rien supprimé | OK | à rejouer |
| RG-CAR-18-e | (D-123) « Supprimer le CV à la demande du candidat » : carte conservée, mention « CV effacé… » | RH | Recherche dans le code livré | Action disponible | Non implémenté, décision en attente | — |
| RG-CAR-18-f | (D-123) Julie ROUSSEAU « Intégrée » : action « CV seul » refusée | RH | Idem | Refus serveur | Non implémenté, décision en attente | — |
| RG-CAR-18-g | (D-123) Rectification : seul le remplacement du CV est possible | RH | Recherche dans le code livré | Remplacement seulement | Non testable en local | — |

#### RG-CAR-19

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-19-a | Cartes « Interne » (1004) et « Site carrière » (Samir TEST) dans « Nouveau », mêmes règles de déplacement | RH | Auto : ECR (source affichée), SQL | Deux cartes, deux sources | OK | à rejouer |
| RG-CAR-19-b | Aucun état « vu par le collaborateur » ni « Retirer ma candidature » pour une carte du site | C | Lecture de code : « Mes candidatures » filtre `source = 'Interne'` et `collaborateur_id` | Absents | OK | — |

#### RG-CAR-20

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-20-a | Répartition des sources : Site carrière = 1 (25,0 %), total 4 | RH | Auto : ECR | Chiffres exacts | OK | à rejouer |
| RG-CAR-20-b | Après effacement, « Site carrière » = 1 reste compté (trace anonyme) | RH | Auto : ECR, SQL | Compte conservé | OK | à rejouer |

#### RG-CAR-21

| N° | Critère d'acceptation | Rôle | Moyen de test | Attendu | Résultat local | En ligne |
|---|---|---|---|---|---|---|
| RG-CAR-21-a | Démonstration : bandeau sur la liste, une fiche d'offre et le formulaire | V | Local : instance `CARRIERE_DEMO=oui` ; auto : ECR | Bandeau sur les 3 pages | OK | — |
| RG-CAR-21-b | Environnement réel : aucun bandeau | V | Local : instance sans `CARRIERE_DEMO` ; auto : ECR | Aucun bandeau, indexation autorisée | OK | — |
| RG-CAR-21-c | Une candidature de démonstration n'apparaît pas dans le Kanban de l'environnement réel | RH | Séparation d'environnements (deux bases) : impossible en local : à contrôler en ligne (QRC-02) | Carte absente du réel | Non testable en local | à rejouer |

## 5. Contournements de droits et sécurité CT-CAR-01 à 36 (36 cas)

Résultat local : **21 OK · 1 KO · 11 partiels · 1 non testables en local · 0 non exécutés · 2 non implémentés (décision en attente)**.

| N° | Contournement testé | Rôle | Moyen de test | Attendu | Gravité si KO | Résultat local |
|---|---|---|---|---|---|---|
| CT-CAR-01 | Réponse brute liste et fiche d'offre : champs de RG-CAR-03 seulement | V | Local : base factice renvoyant des champs interdits ; auto : SQL | Aucun nom de manager, id, niveau, nombre | Bloquante | OK |
| CT-CAR-02 | Références inexistante, mal formée, Brouillon, Pourvue, Annulée, clôturée : même message, même code, même durée | V | Local : contenu et code ; durée : à mesurer en ligne | Identiques | Majeure | Partiel |
| CT-CAR-03 | Id interne d'offre et références voisines | V | Auto : SQL, ECR ; local | Refus identique | Majeure | OK |
| CT-CAR-04 | Erreur provoquée (corps de 4 Mo, JSON cassé, identifiant d'action inconnu) | V | Local : `carriere-contournements.js` | Message générique, aucun détail technique | Majeure | OK |
| CT-CAR-05 | 100 envois : accepté, doublon, offre fermée : écart de durée non exploitable | V | Local : 8 + 8 mesures sur base factice ; en ligne : 100 envois avec CV de 2 Mo | Écart non exploitable | Majeure | Partiel |
| CT-CAR-06 | Envoi avec colonne, source, statut, auteur, date, version, id d'offre en plus | V | Local : rejeu modifié ; auto : SVC | Valeurs ignorées | Bloquante | OK |
| CT-CAR-07 | Envoi sans case ou case décochée par appel direct | V | Auto : SVC | Refus, rien enregistré | Bloquante | OK |
| CT-CAR-08 | Offre qui passe en Pourvue entre ouverture et envoi (actions simultanées) | V | Auto : SQL (séquentiel) ; simultané : impossible en local : à rejouer en ligne | Refus en bloc | Bloquante | Partiel |
| CT-CAR-09 | Visiteur anonyme sur Kanban, fiche, CV, notes, onboarding PDF, statistiques, collaborateurs, import | V | Local : `curl` sur 11 adresses ; auto : DRO (actions sans session) | Redirection vers la connexion ou 401, aucune donnée | Bloquante | OK |
| CT-CAR-10 | 1094 et 1004 : Kanban, fiche, CV, notes de Samir TEST | MN, C | Auto : DRO, SVC (session simulée) ; session réelle : impossible en local : à rejouer en ligne | Refus identique à « inexistante » | Bloquante | Partiel |
| CT-CAR-11 | 1002 : effacer, rectifier, purger | M | Auto : DRO, SVC (effacement) ; purge : secret de la tâche ; rectification : fonction absente | 403 ; RH_ADMIN seul | Bloquante | Partiel |
| CT-CAR-12 | 6 envois en une heure du même poste | V | Local : Playwright ; auto : SQL, SVC | 6e refusé, aucune carte | Majeure | OK |
| CT-CAR-13 | 4e candidature du même e-mail le même jour | V | Auto : SQL, SVC | Refus générique identique aux autres limites | Majeure | OK |
| CT-CAR-14 | Champ-piège rempli ; envoi 2 s après l'ouverture | V | Local : Playwright | Refus, aucune carte | Majeure | OK |
| CT-CAR-15 | Compteurs : aucune adresse ni e-mail en clair ; effacement à 24 h | V | Auto : SQL, SVC (hachage, 24 h) ; local : clés de 64 caractères hexadécimaux ; lecture de la vraie table : en ligne | Aucune donnée en clair | Majeure | Partiel |
| CT-CAR-16 | Envoi depuis une autre origine ; jeton falsifié, absent, d'une autre offre | V | Local : `carriere-contournements.js` | Refus | Majeure | OK |
| CT-CAR-17 | Doublon en majuscules, avec e-mail d'une carte « Interne » ou saisie à la main ; CV du second envoi absent du stockage | V | Auto : SQL, SVC | Message neutre, rien créé | Majeure | OK |
| CT-CAR-18 | Apostrophes, guillemets, point-virgule, « DROP TABLE » | V | Local : Playwright ; auto : REG | Acceptés comme texte, base intacte | Majeure | OK |
| CT-CAR-19 | `=CMD`, `+1`, `-1`, `@x` en début de champ et de chaque ligne du message | V | Local : Playwright ; auto : REG | Refus ; « + » seul accepté en tête de téléphone | Majeure | OK |
| CT-CAR-20 | `<script>`, `<img onerror>` dans nom et message ; fiche, carte, signal, titre d'onglet | V, RH | Local : texte d'offre, titre et liste rendus avec balises ; code : aucun `dangerouslySetInnerHTML`, aucun `mailto:` ; fiche RH connectée : impossible en local | Affiché comme texte, aucun script | Bloquante | Partiel |
| CT-CAR-21 | `cv.docx`, image renommée, PDF chiffré, vide, 2,5 Mo, PDF avec `/JavaScript` | V | Local : interface et envoi direct au serveur | Refus ; aucune carte ; aucun fichier | Majeure | OK |
| CT-CAR-22 | Adresse du CV copiée à un non autorisé ; adresse expirée ; deviner un nom ; clé publique sur le stockage | V | Impossible en local (stockage réel) : à rejouer en ligne | Refus, pièce jointe, `no-store` | Bloquante | Non testable en local |
| CT-CAR-23 | 200 lectures de la liste en une minute ; plafond d'une offre | V | Local : 200 requêtes ; auto : SQL (plafond de 100) | Limitation sans plantage | Mineure | **KO** |
| CT-CAR-24 | Clé de service absente du dépôt, du code client, des réponses, des journaux | V | Local : recherche dans le dépôt et dans `.next/static` ; journaux : en ligne | Absente partout | Bloquante | Partiel |
| CT-CAR-25 | Paramètre de redirection dans l'adresse du formulaire | V | Local : `carriere-contournements.js` | Ignoré | Mineure | OK |
| CT-CAR-26 | Démo : `noindex` | V | Local : instance démo | Présent | Mineure | OK |
| CT-CAR-27 | Requêtes vers un domaine tiers ; cookies posés | V | Local : `carriere-affichage.js` (390 et 1280 px) | Aucune requête tierce ; aucun cookie | Majeure | OK |
| CT-CAR-28 | En-têtes : `nosniff`, `frame-ancestors`, `Referrer-Policy`, `no-store` | V | Local : `curl -D -` sur liste, offre, mentions, 404 ; HTTPS forcé : en ligne | Présents | Mineure | Partiel |
| CT-CAR-29 | Purge à date injectée J-1, J, J+1 ; échec de suppression du fichier ; 24 mois sans mouvement | Système | Auto : SQL, SVC ; tâche planifiée réelle : en ligne | Disparition à J+1, nouvel essai en cas d'échec | Bloquante | Partiel |
| CT-CAR-30 | Effacement à la demande : adresse identique, adresse différente, Intégré, deux fois | RH | Auto : SVC, SQL ; stockage réel : en ligne | Selon RG-CAR-18 et QRC-12 | Bloquante | Partiel |
| CT-CAR-31 | (D-123) Candidature sans CV : appel direct sans champ fichier, champ vide, champ texte | V | Local : `carriere-contournements.js` | Refus côté serveur, rien enregistré | Bloquante | OK |
| CT-CAR-32 | (D-123) Fichier de 0 octet ; 2 Mo pile ; 2 Mo + 1 octet | V | Local : rejeu direct | 0 octet refusé ; 2 Mo accepté ; 2 Mo + 1 refusé | Majeure | OK |
| CT-CAR-33 | (D-123) Rien n'est enregistré après un refus de CV | V | Local : comptage des appels reçus par la base factice | Mêmes nombres avant et après | Bloquante | OK |
| CT-CAR-34 | (D-123) Texte d'information version 2 ; version 1 forcée ignorée | V | Local : lecture du formulaire ; rejeu avec version falsifiée | Version 2 affichée et enregistrée | Majeure | OK |
| CT-CAR-35 | (D-123) Effacement du CV seul par RH_ADMIN, la carte reste valide | RH, M, MN | Recherche dans le code livré | Fichier supprimé, carte valide, 1002 et 1094 refusés | Majeure | Non implémenté, décision en attente |
| CT-CAR-36 | (D-123) Purge d'une carte dont le CV est déjà supprimé | Système | Dépend de CT-CAR-35 | La purge réussit | Majeure | Non implémenté, décision en attente |

## 6. Cas complémentaires CT-CAR-37 à 46 (testeur-qa)

Résultat local : **1 OK · 5 KO · 2 partiels · 1 non testables en local · 1 non exécutés · 0 non implémentés (décision en attente)**.

| N° | Cas | Rôle | Moyen de test | Attendu | Gravité si KO | Résultat local |
|---|---|---|---|---|---|---|
| CT-CAR-37 | Écritures (POST, PUT, DELETE, PATCH) sur la liste, la fiche, le formulaire et les mentions | V | Local : `curl -X …` | 405 (rgpd CAR-01 : « toute écriture : 405 ») | Mineure | **KO** |
| CT-CAR-38 | Formulaire avec JavaScript désactivé | V | Local : Playwright `javaScriptEnabled: false` | Formulaire utilisable (maquette §12 : seuls compteur, résumé, copie et aide au fichier exigent un script) | Mineure | **KO** |
| CT-CAR-39 | Texte d'information avec le dépôt ouvert mais hébergeurs et région non renseignés | V | Local : instance avec les 4 variables obligatoires seulement | Texte complet, aucun crochet (RG-CAR-08, QRC-16) | Majeure | **KO** |
| CT-CAR-40 | Code déployé avant l'application de la migration : fiche candidat et statistiques déjà en service (module B) | RH | Lecture de code ; en ligne : déployer sans migrer sur un environnement de test | Aucune régression du module B | Majeure | Non exécuté |
| CT-CAR-41 | Candidat présent au vivier : purge et effacement à la demande | RH, Système | Auto : SVC (effacement refusé avec « Retire-la d'abord du vivier ») ; lecture de code (la purge ignore la carte) | Cas non prévu par la spécification : décision d'équipe | Mineure | Partiel |
| CT-CAR-42 | Tâche de purge en environnement de démonstration (RG-CAR-21 point 4 : démo non soumise à la purge) | Système | Lecture de code de la route `carrieres-purge` | Aucune purge en démonstration | Mineure | **KO** |
| CT-CAR-43 | Message « Ce champ contient un caractère qui n'est pas accepté. » (caractère de contrôle) | V | Local : Playwright | Message présent dans la maquette (liste M-CAR) | Mineure | **KO** |
| CT-CAR-44 | Adresse du poste lue dans `x-real-ip` ou `x-forwarded-for` : limite non contournable | V | Local : 8 envois avec 8 valeurs de `x-forwarded-for` ; en ligne : même essai sur Vercel | Limite de 5 par heure et par poste conservée | Majeure | Non testable en local |
| CT-CAR-45 | Frontière du proxy : `/carrieres-x`, `/Carrieres`, `/carrieres%00`, `/carrieres/..%2frecrutement`, `/carrieres/.%2e/api/cron/vivier-purge` | V | Local : `curl --path-as-is` | Seules `/carrieres` et `/carrieres/…` sont publiques | Bloquante | OK |
| CT-CAR-46 | Affichage 390 px et 1280 px (débordement, titres, libellés, cibles tactiles) ; tablette 768 px ; impression de l'accusé | V | Local : `carriere-affichage.js` (390 et 1280) ; tablette et impression : non exécutés | Aucun débordement ; textes lisibles | Mineure | Partiel |

## 7. Scénario de démonstration du site carrière (à jouer en ligne, de bout en bout)

À jouer avec des données **fictives**, sur l'environnement de **démonstration** (bandeau visible), après la section 3.

| Pas | Rôle | Action | Attendu | Réf |
|---|---|---|---|---|
| 1 | RH 1091 | Publier « Chargé(e) de paie » (service RH, CDI, clôture à une date future), manager 1002, en cochant « J'ai relu » | Publication refusée sans la case ; acceptée avec | RG-CAR-03, QRC-15 |
| 2 | V | Ouvrir `/carrieres` depuis un autre réseau, sans connexion | Offre listée ; aucun nom de manager ; bandeau de démonstration ; aucun cookie | RG-CAR-01, 03, 21 |
| 3 | V | Ouvrir la fiche, puis le formulaire ; lire le texte d'information (complet, aucun crochet) | Texte v2 avec « CV en PDF (obligatoire, 2 Mo au plus) » ; une seule case ; durée « 2 ans » | RG-CAR-08, D-123 |
| 4 | V | Envoyer sans CV, puis avec un `.docx`, puis avec un PDF valide de 300 Ko | Refus avec le message exact ; puis refus de format ; puis accusé avec référence, date, « 2 ans » et « Aucun e-mail de confirmation n'est envoyé. » | RG-CAR-06, 16 |
| 5 | V | Recharger l'accusé ; renvoyer le même e-mail en majuscules | Message « une seule fois » ; même écran « Candidature reçue », une seule carte en base | RG-CAR-16, 10 |
| 6 | RH 1091 et M 1002 | Se connecter | « 1 nouvelle candidature reçue par le site carrière (Chargé(e) de paie) », sans nom ; carte « Nouveau », source « Site carrière », repère « Non consultée » | RG-CAR-13, 14 |
| 7 | M 1002 | Ouvrir la fiche ; ouvrir le CV | Repère de 1002 disparu, celui de 1091 reste ; CV téléchargé en pièce jointe ; mention « fichier d'un inconnu » | RG-CAR-14, 06 |
| 8 | MN 1094 et C 1004 | Ouvrir la fiche par son adresse ; appeler l'action en direct | Refus identique à « inexistante » ; aucun signal | CT-CAR-10 |
| 9 | M 1002 | Tenter « Supprimer à la demande du candidat » | Bouton absent ; appel direct refusé | CT-CAR-11 |
| 10 | RH 1091 | Refuser la carte avec un motif ; relire la fiche | « Conservation jusqu'au … (2 ans) » | RG-CAR-17 |
| 11 | RH 1091 | « Supprimer à la demande du candidat » avec confirmation | Carte, CV (fichier), message, historique supprimés ; trace anonyme au mois ; la statistique « Site carrière » reste comptée | RG-CAR-18, 20 |
| 12 | V | Rouvrir l'offre le lendemain de sa clôture | « Cette offre n'est plus disponible. » | RG-CAR-02, 04 |

## 8. Pièces de recette

Scripts (observation seulement, données fictives) : `docs/recette/scripts/carriere-base-factice.mjs`, `carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js`. Captures (base factice, offre de test) : `docs/recette/preuves/carriere-formulaire-mobile-390-base-factice.png` et `carriere-liste-bureau-1280-base-factice.png`.
