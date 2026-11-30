# Plan de recette — Site carrière public (RG-CAR-01 à 21, CT-CAR-01 à 56)

Rédigé par testeur-qa le 27/11/2026, mis à jour le 28/11/2026 (D-124). Lots livrés : commits `0c1ba4d` à `120322c` (base, pages publiques, côté RH, plafond), `3835769` et `df5216f` (D-123, CV obligatoire), `6aac164` et `6f343c2` (D-124 : ouverture conditionnée du dépôt, texte version 3, contact RH, rectification, suppression du CV seul) ; migrations `20261128000001` à `20261128000004` ; tests `tests/carriere-*.test.ts*`.
Spécification validée : règles `docs/regles/site-carriere.md` (RG-CAR-01 à 21, amendées par D-123), droits et RGPD `docs/rgpd/site-carriere.md` (QRC-01 à 24, CT-CAR-01 à 36), maquette `docs/maquettes/site-carriere.md` (SC-01 à SC-11, M-CAR). Décisions : D-121 (principe), D-122 (validation, dépôt désactivé par défaut), D-123 (CV obligatoire), **D-124 (28/11/2026 : rectification, ouverture conditionnée du dépôt, suppression du CV seul, contact RH)**. Les règles et le droit RGPD (`docs/regles`, `docs/rgpd`) ne sont pas amendés pour D-124, seule la maquette l'est : ANO-CAR-12.

**Statut du plan** (mis à jour le 30/11/2026) : la recette **locale** est faite (`docs/recette/pv-site-carriere-local.md`). Les **quatre migrations sont appliquées sur la base de prod** (D-139). La recette **en ligne** est **préparée, pas jouée** : tests E2E écrits (section 9), à lancer après la saisie des variables `CARRIERE_*` et le merge vers `main` par Eloïse. La fonctionnalité n'est **pas terminée** au sens de CLAUDE.md §8 (conditions 3 et 4 manquantes : déploiement testé sur l'URL publique, validation de l'équipe).

## 0. Ce qui borne ce plan

1. **Code testé** : la passe actuelle porte sur `6f343c2` (D-124), après `120322c` puis `3835769` et `df5216f` (D-123). Les critères D-123 et D-124 ont été **rejoués en local**. Trois choix par défaut du développeur ne sont pas validés (QU-CAR-27, 28, 31, 33, 34) : ils sont marqués **« défaut appliqué, décision en attente »**, ainsi que le sort des données à la fin du site (QRC-03).
2. **Base factice.** Les pages ne se rendent pas sans base. Pour observer le serveur web, testeur-qa a utilisé un serveur de simulation (`docs/recette/scripts/carriere-base-factice.mjs`) qui imite 6 fonctions `car_*` et journalise ce qu'il reçoit. **Il ne prouve rien sur Supabase** (politiques RLS, droits des fonctions, stockage, tâche planifiée). La logique SQL est prouvée par les tests automatiques sur PGlite (mêmes migrations, une seule connexion).
3. Les attendus viennent des règles et de la maquette, jamais du résultat de l'application. Quand les agents divergent, **l'avis de rgpd-securite s'applique (D-122)** : « arrêt maladie » refusé, trace anonyme au mois, effacement partiel d'un candidat « Intégré », phrase de doublon toujours affichée (E-02). Le texte des règles n'a pas été aligné sur ces arbitrages (ANO-CAR-12).
4. Le préfixe **CT-CAR** est celui de la spécification rgpd (il n'est pas dans la liste de l'orchestrateur : à confirmer). Les cas **CT-CAR-37 à 56** prolongent la série ; ils sont proposés par testeur-qa et à faire confirmer par rgpd-securite.

## 1. Moyens de test

| Moyen | Contenu | Comment le rejouer |
|---|---|---|
| **Auto** | Tests Vitest lancés par `npm test` : `tests/carriere-regles.test.ts` (37), `carriere-service.test.ts` (28), `carriere-sql.test.ts` (28, PGlite), `carriere-droits.test.tsx` (10), `carriere-ecrans.test.tsx` (16) | `npm test` (153 fichiers, 2 774 tests au 28/11/2026, après D-124) |
| **Local** | Construction et démarrage (`next build`, `next start`), `curl`, Playwright | `node docs/recette/scripts/carriere-base-factice.mjs`, puis `next build` avec `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:9100`, `next start` avec les variables fictives décrites dans l'en-tête du script, puis `carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js` |
| **Code** | Lecture critique du code et de la migration | — |
| **En ligne** | « Impossible en local : à rejouer en ligne après application de la migration » | Section 3 |

Résultats possibles : **OK** · **KO** · **Partiel** (une partie vérifiée, le reste non) · **Non testable en local** (raison donnée) · **Non exécuté** · **Non implémenté, décision en attente** ou **Défaut appliqué, décision en attente** (choix du développeur à valider par l'équipe, pas un échec).
Rôles : **V** visiteur anonyme · **RH** RH_ADMIN 1091 · **M** manager rattaché 1002 · **MN** manager non rattaché 1094 · **C** collaborateur 1004. Dans les tableaux, « Auto : SQL, SVC, REG, DRO, ECR » désigne les cinq fichiers `tests/carriere-sql.test.ts`, `-service`, `-regles`, `-droits`, `-ecrans`.

## 2. Comptes et jeu de données

Comptes du README (adresse : initiale, point, nom, `@entreprise.fr`) : 1091 `i.lefevre@entreprise.fr` (RH_ADMIN), 1002 `a.francois@entreprise.fr` (MANAGER rattaché à « Chargé(e) de paie »), 1094 `f.perrin@entreprise.fr` (MANAGER non rattaché), 1004 `c.fontaine@entreprise.fr` (COLLABORATEUR). Visiteur : navigateur sans session, depuis un autre réseau. Candidats **fictifs** seulement : Samir TEST (`samir.test@example.org`), Léa MARCHAND (`lea.marchand@example.org`), téléphones `06 39 98 xx xx`. Aucune vraie donnée, y compris dans les captures.

## 3. Préparation de la recette en ligne (à faire par l'équipe)

1. **Appliquer dans l'ordre** les migrations de `supabase/migrations/` jusqu'à `20261128000004_site_carriere_demandes_candidat.sql` (`...0002` texte version 2, `...0003` texte version 3 : **sans la version 3 en base, tout dépôt est refusé** ; `...0004` : `car_rectifier`, `car_effacer_cv`, trigger de protection des cartes finales), **avant** de déployer le code (ANO-CAR-05), puis lancer `supabase/controle-migrations.sql`.
2. **Variables Vercel** (serveur seulement, aucune valeur dans le dépôt) : `CARRIERE_DEPOT_ACTIF=oui`, `CARRIERE_RESPONSABLE`, `CARRIERE_EMAIL_RH`, `CARRIERE_SECRET` (chaîne aléatoire longue), `CRON_SECRET`, et pour la démonstration `CARRIERE_DEMO=oui` avec des valeurs fictives. **Depuis D-124, sept variables sont obligatoires** pour que le dépôt s'ouvre : interrupteur, responsable, adresse RH, `CARRIERE_HEBERGEUR_SITE`, `CARRIERE_HEBERGEUR_BASE`, `CARRIERE_REGION`, secret. Renseigner `CARRIERE_DATE_FERMETURE` si la section « Fin du site » doit apparaître. Pour un test du dépôt **fermé**, ne pas définir `CARRIERE_DEPOT_ACTIF`.
3. **Séparer** la démonstration et le réel (QRC-02, RG-CAR-21 critère c) : deux bases, deux projets Vercel ou deux jeux de variables.
4. Vérifier dans Vercel que la tâche `/api/cron/carrieres-purge` est planifiée (`10 1 * * *`) et que le secret est envoyé.
5. Jouer chaque série sur ordinateur (1280 px), tablette (768 px) et téléphone (390 px), **depuis un autre réseau et sans être connecté à l'outil d'IA**. Décaler les dates écrites en dur si elles sont passées, en gardant les jours de semaine.

## 4. Critères d'acceptation RG-CAR (69 critères)

Résultat local au 28/11/2026 (après D-124) : **60 OK · 0 KO · 4 partiels · 2 non testables en local · 3 non exécutés · 0 non implémentés (décision en attente) · 0 défauts appliqués (décision en attente)**.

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
| RG-CAR-18-e | (D-123) « Supprimer le CV à la demande du candidat » : carte conservée, mention « CV effacé… » | RH | Auto : carriere-demandes.test.ts, carriere-demandes-ecrans.test.tsx ; écran connecté et stockage réel : à rejouer en ligne | Action disponible | OK | — |
| RG-CAR-18-f | (D-123) Julie ROUSSEAU « Intégrée » : action « CV seul » refusée | RH | Auto : carriere-demandes.test.ts, carriere-demandes-ecrans.test.tsx | Refus serveur | OK | — |
| RG-CAR-18-g | (D-123) Rectification : seul le remplacement du CV est possible | RH | Auto : carriere-demandes.test.ts ; lecture de la migration 20261128000004 | Remplacement seulement | OK | — |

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

Résultat local au 28/11/2026 : **23 OK · 1 KO · 11 partiels · 1 non testables en local · 0 non exécutés · 0 non implémentés (décision en attente) · 0 défauts appliqués (décision en attente)**.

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
| CT-CAR-35 | (D-123) Effacement du CV seul par RH_ADMIN, la carte reste valide | RH, M, MN | Recherche dans le code livré | Fichier supprimé, carte valide, 1002 et 1094 refusés | Majeure | OK |
| CT-CAR-36 | (D-123) Purge d'une carte dont le CV est déjà supprimé | Système | Dépend de CT-CAR-35 | La purge réussit | Majeure | OK |

## 6. Cas complémentaires CT-CAR-37 à 56 (testeur-qa)

Résultat local : **6 OK · 5 KO · 4 partiels · 1 non testables en local · 1 non exécutés · 0 non implémentés (décision en attente) · 3 défauts appliqués (décision en attente)**.

| N° | Cas | Rôle | Moyen de test | Attendu | Gravité si KO | Résultat local |
|---|---|---|---|---|---|---|
| CT-CAR-37 | Écritures (POST, PUT, DELETE, PATCH) sur la liste, la fiche, le formulaire et les mentions | V | Local : `curl -X …` | 405 (rgpd CAR-01 : « toute écriture : 405 ») | Mineure | **KO** |
| CT-CAR-38 | Formulaire avec JavaScript désactivé | V | Local : Playwright `javaScriptEnabled: false` | Formulaire utilisable (maquette §12 : seuls compteur, résumé, copie et aide au fichier exigent un script) | Mineure | **KO** |
| CT-CAR-39 | Dépôt ouvert seulement si les 7 variables sont renseignées ; aucun « [à renseigner…] » côté public (D-124) | V | Local : 9 instances (chaque variable retirée, interrupteur = « non », région = espaces) | Texte complet ou dépôt fermé, jamais de crochet | Majeure | OK |
| CT-CAR-40 | Code déployé avant l'application de la migration : fiche candidat et statistiques déjà en service (module B) | RH | Lecture de code ; en ligne : déployer sans migrer sur un environnement de test | Aucune régression du module B | Majeure | Non exécuté |
| CT-CAR-41 | Candidat présent au vivier : purge et effacement à la demande | RH, Système | Auto : SVC (effacement refusé avec « Retire-la d'abord du vivier ») ; lecture de code (la purge ignore la carte) | Cas non prévu par la spécification : décision d'équipe | Mineure | Partiel |
| CT-CAR-42 | Tâche de purge en environnement de démonstration (RG-CAR-21 point 4 : démo non soumise à la purge) | Système | Lecture de code de la route `carrieres-purge` | Aucune purge en démonstration | Mineure | **KO** |
| CT-CAR-43 | Message « Ce champ contient un caractère qui n'est pas accepté. » (caractère de contrôle) | V | Local : Playwright | Message présent dans la maquette (liste M-CAR) | Mineure | **KO** |
| CT-CAR-44 | Adresse du poste lue dans `x-real-ip` ou `x-forwarded-for` : limite non contournable | V | Local : 8 envois avec 8 valeurs de `x-forwarded-for` ; en ligne : même essai sur Vercel | Limite de 5 par heure et par poste conservée | Majeure | Non testable en local |
| CT-CAR-45 | Frontière du proxy : `/carrieres-x`, `/Carrieres`, `/carrieres%00`, `/carrieres/..%2frecrutement`, `/carrieres/.%2e/api/cron/vivier-purge` | V | Local : `curl --path-as-is` | Seules `/carrieres` et `/carrieres/…` sont publiques | Bloquante | OK |
| CT-CAR-46 | Affichage 390 px et 1280 px (débordement, titres, libellés, cibles tactiles) ; tablette 768 px ; impression de l'accusé | V | Local : `carriere-affichage.js` (390 et 1280) ; tablette et impression : non exécutés | Aucun débordement ; textes lisibles | Mineure | Partiel |
| CT-CAR-47 | Dépôt fermé, pour chaque motif : un seul écran, aucun motif exposé (SC-03b, M-CAR-81) | V | Local : 9 instances ; auto : carriere-ecrans, carriere-service | Même page, même texte, même HTTP, aucun nom de variable | Majeure | OK |
| CT-CAR-48 | Dépôt fermé : fiche d'offre (bouton « Postuler » remplacé par la phrase, QU-CAR-33) et mentions légales sans crochet | V | Local : instance sans région | Aucun bouton, aucune impasse ; sections incomplètes omises | Mineure | OK |
| CT-CAR-49 | Mentions légales : section « Fin du site » (CARRIERE_DATE_FERMETURE) | V | Local : instance avec et sans date | Information vraie, sans promesse non décidée (QRC-03) | Mineure | Défaut appliqué, décision en attente |
| CT-CAR-50 | Contact RH sous « CV manquant » (variante a seulement) et texte d'information version 3 (M-CAR-78, 79, 80) | V | Local : Playwright | Une ligne de contact, aucune voie alternative ; texte v3 | Majeure | OK |
| CT-CAR-51 | Rectification : RH_ADMIN seul ; manager rattaché, autre manager, collaborateur, RH en vue manager ou collaborateur, appel sans session, autre source, identifiant invalide | RH, M, MN, C, V | Auto : carriere-demandes, carriere-droits ; sessions réelles : à rejouer en ligne | Refus neutre, rien modifié ni écrit | Bloquante | Partiel |
| CT-CAR-52 | Rectification : contrôles du formulaire public refaits côté serveur, doublon d'e-mail, cartes Refusé et Intégré, historique et journal sans valeur | RH | Auto : carriere-demandes (PGlite) | Mêmes règles, champs modifiés nommés sans valeur | Majeure | Défaut appliqué, décision en attente |
| CT-CAR-53 | Suppression du CV seul : droits, Intégré, ordre fichier puis carte, échec, rejeu, CV sous forme de lien | RH, M | Auto : carriere-demandes, carriere-demandes-ecrans ; stockage réel : en ligne | Carte valide sans CV ; rien ne change si le fichier ne part pas | Majeure | Partiel |
| CT-CAR-54 | Le serveur du module B (`definirCvFichier`, `definirCvLien`) reste appelable par un manager rattaché sur une carte « Site carrière » (point a de D-124) | M | Lecture de code ; test existant `tests/recrutement-fiche.test.ts` (manager : statut ok) ; appel avec session réelle : en ligne | Matrice rgpd CAR-11 : RH_ADMIN seul ; maquette SC-10b : « Ajouter un CV » réservé au RH | Majeure | **KO** |
| CT-CAR-55 | Choix par défaut non validés : QU-CAR-27, 28, 31, 33, 34 | RH, V | Auto et local | Décision de l'équipe | Mineure | Défaut appliqué, décision en attente |
| CT-CAR-56 | Non-régression : suite complète et module B (fiche, Kanban, statistiques, vivier) | Tous | Auto : `npm test`, `tsc --noEmit`, `next build` | Tout vert | Majeure | OK |

## 7. Scénario de démonstration du site carrière (à jouer en ligne, de bout en bout)

À jouer avec des données **fictives**, sur l'environnement de **démonstration** (bandeau visible), après la section 3.

| Pas | Rôle | Action | Attendu | Réf |
|---|---|---|---|---|
| 1 | RH 1091 | Publier « Chargé(e) de paie » (service RH, CDI, clôture à une date future), manager 1002, en cochant « J'ai relu » | Publication refusée sans la case ; acceptée avec | RG-CAR-03, QRC-15 |
| 2 | V | Ouvrir `/carrieres` depuis un autre réseau, sans connexion | Offre listée ; aucun nom de manager ; bandeau de démonstration ; aucun cookie | RG-CAR-01, 03, 21 |
| 3 | V | Ouvrir la fiche, puis le formulaire ; lire le texte d'information (complet, aucun crochet) | Texte v3 avec « CV en PDF (obligatoire, 2 Mo au plus) » ; une seule case ; durée « 2 ans » | RG-CAR-08, D-123 |
| 4 | V | Envoyer sans CV, puis avec un `.docx`, puis avec un PDF valide de 300 Ko | Refus avec le message exact ; puis refus de format ; puis accusé avec référence, date, « 2 ans » et « Aucun e-mail de confirmation n'est envoyé. » | RG-CAR-06, 16 |
| 5 | V | Recharger l'accusé ; renvoyer le même e-mail en majuscules | Message « une seule fois » ; même écran « Candidature reçue », une seule carte en base | RG-CAR-16, 10 |
| 6 | RH 1091 et M 1002 | Se connecter | « 1 nouvelle candidature reçue par le site carrière (Chargé(e) de paie) », sans nom ; carte « Nouveau », source « Site carrière », repère « Non consultée » | RG-CAR-13, 14 |
| 7 | M 1002 | Ouvrir la fiche ; ouvrir le CV | Repère de 1002 disparu, celui de 1091 reste ; CV téléchargé en pièce jointe ; mention « fichier d'un inconnu » | RG-CAR-14, 06 |
| 8 | MN 1094 et C 1004 | Ouvrir la fiche par son adresse ; appeler l'action en direct | Refus identique à « inexistante » ; aucun signal | CT-CAR-10 |
| 9 | M 1002 | Tenter « Supprimer à la demande du candidat » | Bouton absent ; appel direct refusé | CT-CAR-11 |
| 10 | RH 1091 | Refuser la carte avec un motif ; relire la fiche | « Conservation jusqu'au … (2 ans) » | RG-CAR-17 |
| 11 | RH 1091 | « Supprimer à la demande du candidat » avec confirmation | Carte, CV (fichier), message, historique supprimés ; trace anonyme au mois ; la statistique « Site carrière » reste comptée | RG-CAR-18, 20 |
| 12 | V | Rouvrir l'offre le lendemain de sa clôture | « Cette offre n'est plus disponible. » | RG-CAR-02, 04 |
| 13 | RH 1091 | Rectifier le nom, l'e-mail et le téléphone d'une carte fictive (SC-10a), valider la fenêtre de confirmation | Fiche mise à jour, historique « Coordonnées corrigées (champs : …) » sans valeur ; adresse déjà prise sur la même offre refusée ; « Rien n'a changé » sans enregistrement | RG-CAR-18 point 5, CT-CAR-51, 52 |
| 14 | M 1002 et MN 1094 | Ouvrir la fiche ; tenter la rectification et la suppression du CV en appel direct | Aucun bloc « Demandes du candidat » pour le manager ; appels refusés ; la fiche s'ouvre pour 1002 seulement | CT-CAR-51, 53 |
| 15 | RH 1091 | « Supprimer le CV » sur une carte « Présélectionné », puis sur une carte « Intégré » | Fichier supprimé du stockage, carte « Aucun CV », valide ; refus pour l'Intégré avec explication | RG-CAR-18 point 10, CT-CAR-35, 53 |
| 16 | M 1002 | Appeler directement l'ajout d'un CV (fichier et lien) sur la carte sans CV | **Attendu par la matrice rgpd : refus.** Observé en local : accepté (ANO-CAR-13, décision en attente) | CT-CAR-54 |
| 17 | V | Rouvrir `/postuler` après avoir retiré une variable (région, hébergeur, adresse RH, secret, interrupteur) | Même écran « dépôt non ouvert », aucun crochet, aucun motif | CT-CAR-39, 47 |

## 8. Pièces de recette

Scripts (observation seulement, données fictives) : `docs/recette/scripts/carriere-base-factice.mjs`, `carriere-formulaire.js`, `carriere-contournements.js`, `carriere-affichage.js`. Captures (base factice, offre de test) : `docs/recette/preuves/carriere-formulaire-mobile-390-base-factice.png` et `carriere-liste-bureau-1280-base-factice.png`.

## 9. Recette en ligne : préparation du 30/11/2026

### 9.1 Pré-requis (état au 30/11/2026)

| Pré-requis | État |
|---|---|
| Migrations `20261128000001` à `20261128000004` sur la base de prod | **Fait** (D-139), contrôle après coup sans écart |
| Code du site carrière sur `main` (URL publique) | **À faire** : PR n° 26 vers `develop`, puis PR n° 22 vers `main`, mergées par Eloïse (Vercel bloque les déploiements dont l'auteur n'est pas membre de l'équipe Vercel) |
| 7 variables `CARRIERE_*` dans Vercel (Production et Preview) + `CRON_SECRET` | **À faire** par Eloïse ; responsable, adresse RH et région **à fournir par l'équipe** |
| Base de test séparée de la démonstration (QRC-02, RG-CAR-21 critère c) | **Absente** : les tests qui écrivent restent désactivés sur la prod (garde `ecritureAutorisee`) |

Jeu de données en ligne au 30/11/2026 : 3 offres visibles (Data Analyst RH, manager 1024 ; Gestionnaire paie, manager 1094 ; Responsable paie, manager 1002), 2 offres « Pourvue » non visibles (Chargé(e) de paie, Chargé(e) de recrutement), 7 candidatures (aucune de source « Site carrière »).

### 9.2 Tests E2E (Playwright), lancés sur 13 pouces et tablette

| Fichier | Écrit en base | Cas couverts |
|---|---|---|
| `tests/e2e/carriere-public.spec.ts` | Non | RG-CAR-01, 02, 03, 04, 06 (CV manquant côté navigateur), 08 (texte v3), 16 (accusé sans envoi), 21 ; QRC-14 ; CT-CAR-01, 02, 09, 26, 27, 28, 37, 45, 47, 48 |
| `tests/e2e/carriere-droits.spec.ts` | Non | QRC-15 (case « J'ai relu ») ; CT-CAR-10 (MN 1094 et C 1004 refusés par adresse directe) ; CT-CAR-11 (bloc « Demandes du candidat » absent pour le manager) ; accès du manager rattaché 1002 |
| `tests/e2e/carriere-depot.spec.ts` | **Oui** (désactivé sur la prod) | Section 7, pas 3 à 6 et 8 : dépôt avec CV PDF fictif, accusé, doublon en majuscules, carte « Site carrière » vue par le RH, refus du collaborateur |

Commandes (à lancer depuis un poste de l'équipe, après le déploiement ; le mot de passe est celui du README §2) :

```bash
E2E_MOT_DE_PASSE='<mot de passe du README §2>' E2E_CARRIERE_DEPOT=ouvert E2E_CARRIERE_DEMO=oui npx playwright test tests/e2e/carriere-public.spec.ts tests/e2e/carriere-droits.spec.ts --trace off
```

- `E2E_CARRIERE_DEPOT` : `ouvert` si les 7 variables sont saisies, `ferme` sinon (les cas du formulaire ou de l'écran fermé s'activent selon cette valeur).
- `E2E_CARRIERE_DEMO` : `oui` si `CARRIERE_DEMO=oui` dans Vercel.
- Pour viser un déploiement de preview : ajouter `E2E_BASE_URL=<adresse du preview>` (la protection Vercel des previews peut demander une connexion).
- `carriere-depot.spec.ts` ne tourne qu'avec `E2E_ECRITURE=1` **et** une cible autre que la production.

**Essai à blanc du 30/11/2026** (instance locale sur la base factice `docs/recette/scripts/carriere-base-factice.mjs`, cas indépendants des données seulement, 13 pouces) : 9 réussis, 1 ignoré (CT-CAR-28, HTTPS en ligne seulement), 1 échec attendu : **CT-CAR-37** (POST sur `/carrieres` → 200, anomalie déjà ouverte **ANO-CAR-11**, Mineure). Les cas qui dépendent des offres réelles n'ont pas pu être joués : le réseau de la session bloque `*.vercel.app` et la base factice ne contient pas les offres de la prod.

### 9.3 À jouer à la main en ligne (non automatisé ou écrit en base)

1. **Section 7, pas 1 à 17** sur l'environnement de démonstration, avec des données fictives : seuls les pas 3 à 6 et 8 sont automatisés, et ils écrivent en base. **Décision de l'équipe requise** : jouer ces pas sur la prod (base de démonstration de la soutenance : une carte « Samir TEST » sera créée, puis supprimée par « Supprimer à la demande du candidat ») ou attendre une base de test.
2. **Stockage réel** (CT-CAR-22, 53) : CV de 2 Mo, adresse de CV expirée, suppression du fichier à l'effacement et à la suppression du CV seul.
3. **Plateforme** (CT-CAR-24, 29, 44) : adresse du poste posée par Vercel (6 envois du même poste), journaux Vercel sans corps de formulaire, tâche `carrieres-purge` planifiée à 01 h 10.
4. **Concurrence et durées** (CT-CAR-05, 08) : deux envois simultanés ; offre passée en « Pourvue » pendant un envoi.
5. **ANO-CAR-05** : après le déploiement, ouvrir une fiche candidat et « Statistiques » du module B avec 1091 (aucune erreur attendue).
6. **ANO-CAR-13** (Majeure, décision en attente) : appel par 1002 de l'ajout d'un CV sur une carte « Site carrière » sans CV.
7. Téléphone 390 px, impression de l'accusé, clavier et lecteur d'écran (CT-CAR-46).

Après la campagne : procès-verbal `docs/recette/pv-AAAA-MM-JJ-site-carriere-en-ligne.md` (URL et commit testés, commande, résultat Playwright par projet, anomalies par gravité, verdict).
