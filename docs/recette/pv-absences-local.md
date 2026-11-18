# Procès-verbal partiel — Absences et congés (vérifications locales)

- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : dépôt local, branche `claude/wonderful-ride-030mxc`, lot commits 0d54d4f à ddf8bcf (dernier : ddf8bcf). Au moment de la relecture, le dépôt avançait en parallèle (HEAD e83b08b, lot « recherche ») ; **aucun fichier des absences n'a changé** entre ddf8bcf et HEAD (`git diff ddf8bcf HEAD -- src/lib/absences supabase tests/absences* src/app/(app)/absences src/components/absences` : vide).
- **Aucune URL publique ni Supabase dans cet environnement** : rien n'a été vérifié en ligne.
- **Nature** : relecture des règles, des droits, des tests et du code serveur ; exécution des tests ; 12 calculs de dates faits à la main ; 8 sondes jouées contre les services (script jetable hors du dépôt). **Aucune correction du code.**
- **Plan associé** : `docs/recette/plan-absences.md`

## 1. Résultats des commandes

| Commande | Résultat |
|---|---|
| `npm run lint` (`tsc --noEmit`) | OK, aucune erreur |
| `npm test` (vitest) | OK : **15 fichiers, 408 tests réussis**, 0 échec |
| `npm run build` (Next.js 16) | OK : routes `/absences`, `/absences/a-valider`, `/absences/demande/[id]`, `/absences/mes-decisions`, `/absences/nouvelle`, `/administration/delegation`, `/agenda` compilées (dynamiques) |

Réserve : les services sont testés avec un dépôt **en mémoire** (`tests/aides-absences.ts`) ; les fonctions SQL sont testées à part sur une vraie base PostgreSQL embarquée (`tests/absences-sql.test.ts`). Le code qui parle à Supabase (`src/lib/absences/adaptateurs.ts`), les politiques de sécurité de ligne (RLS) **jouées avec de vrais rôles** et les droits d'exécution des fonctions ne sont **pas** exercés : seulement relus (§5) ; à vérifier en ligne.

## 2. Scénario 5.5 du CDC

| Étape | Vérifié localement ? | Résultat |
|---|---|---|
| 1. RH_ADMIN importe le CSV, rapport, liste paginée | Hors lot (import) | voir le plan de l'import |
| 2. 1004 pose 3 jours de CP (21 au 23/12/2026) : durée, « En attente », solde inchangé | Oui, `absences-services` (scénario 5.5), `ecrans-absences` (A-03) | « 3 jours ouvrés », « En attente », solde 13,4 j inchangé |
| 3. Son manager se connecte : la demande apparaît | Oui (liste « Demandes à valider ») | **Écart : ce n'est pas un « tableau de bord »**, qui n'existe pas encore (ANO-A-03) |
| 4. Le manager valide : solde diminué de 3 jours | Oui, jusqu'en base embarquée (`absences-sql`) | 13,4 → 10,4 ; **une seule déduction** au double « Valider » |
| 5. 1004 ouvre la fiche d'un collègue : accès refusé | Oui (`collaborateurs-acces`) | refus neutre |
| Variante soutenance (01 au 03/02/2027, 10,4 → 7,4) | Oui | conforme |

Le scénario est donc **joué de bout en bout au niveau des services et de la base embarquée**, pas sur l'application déployée.

## 3. Calculs de jours ouvrés et fériés : 12 cas indépendants

Les attendus ont été calculés **à la main, avant** de lire les résultats, à partir de RG-GTA-51 à 57 (jours fériés 2026-2027 de RG-GTA-52 ; Pâques 2026 = 05/04 ; Pâques 2027 = 28/03). Puis ils ont été comparés à `calculerDuree` (script jetable).

| # | Période | Attendu (calcul à la main) | Obtenu | Verdict |
|---|---|---|---|---|
| 1 | 01/02/2027 au 03/02/2027 | 3 | 3 | OK |
| 2 | 14/05/2027 au 18/05/2027 (Pentecôte chômée le lundi 17) | 2 | 2 | OK |
| 3 | 05/05/2027 après-midi au 07/05/2027 à midi (Ascension le 06) | 0,5 + 0 + 0,5 = 1 | 1 | OK |
| 4 | 23/12/2026 au 04/01/2027 (25/12 et 01/01 fériés, 2 week-ends) | 7 | 7 | OK |
| 5 | 03/04/2026 au 08/04/2026 (lundi de Pâques 06/04/2026) | 3 | 3 | OK |
| 6 | 17/05/2027 seul (lundi de Pentecôte) | 0 (envoi bloqué, RG-GTA-56) | 0 | OK |
| 7 | 01/05/2027 au 09/05/2027 (samedis fériés, Ascension) | 4 | 4 | OK |
| 8 | 29/12/2027 au 31/12/2027 | 3 | 3 | OK |
| 9 | 22/12/2026, matin seulement | 0,5 | 0,5 | OK |
| 10 | 24/12/2026 après-midi au 28/12/2026 soir | 1,5 | 1,5 | OK |
| 11 | 25/12/2026 seul (vendredi férié) | 0 | 0 | OK |
| 12 | 07/05/2027, après-midi seulement | 0,5 | 0,5 | OK |

Chevauchement : matin + après-midi du même jour = pas de chevauchement (OK) ; un seul samedi/dimanche en commun = pas de chevauchement (OK). Temps partiel : 1042 (0,8) du 08 au 12/02/2027 = 5 j, solde 6,0 → 1,0 ; 1003 (0,5) du 01 au 03/02/2027 = 3 j : couverts par les tests (RG-GTA-57). Liste des fériés recoupée avec Pâques, Ascension (+39 j) et Pentecôte (+50 j) : OK, 22 jours dans la base et dans le code, identiques. **Aucune anomalie de calcul.**

## 4. Couverture des critères d'acceptation RG-GTA-50 à 87 (38 règles)

« Couvert » = un test vérifie le critère (service, écran rendu ou base embarquée). « Partiel » = une partie seulement. « Non couvert » = aucun test ; à jouer en ligne.

| Règle | État | Remarque |
|---|---|---|
| RG-GTA-50 soldes | Partiel | 13,4 j et 2,0 j testés ; « identiques le 01/12 et le 04/01 » non testé (rien ne bouge sans absence) |
| RG-GTA-51, 52, 53, 54, 55, 57, 58 | Couvert | `absences-calendrier`, `absences-regles` (les 5 critères de RG-GTA-52, Pentecôte, demi-journées, temps partiel) |
| RG-GTA-56 aucun jour ouvré | Partiel | message testé ; « aucune demande « En attente » créée » vérifié au niveau règle, pas au niveau service |
| RG-GTA-59 à 61, 63, 64 | Couvert | services + SQL (Maladie, freelance, ANR, RTT) |
| **RG-GTA-62 justificatif** | **Non couvert** | aucun test du message « Pense à envoyer ton arrêt de travail… » ni de l'absence de champ de dépôt de fichier (relu dans `FormulairePose.tsx` : présent, aucun `input file`) |
| RG-GTA-65 à 70 | Couvert | ordre des contrôles, brouillon, chevauchement, alerte, commentaire 255/256 |
| RG-GTA-71, 72, 73, 74, 75, 76 | Couvert | `absences-valideur`, services, SQL (double clic : une déduction) |
| RG-GTA-77, 78, 79 | Couvert | annulation avant/jour du début, RH avec motif, recrédit exact |
| **RG-GTA-80 délégation** | **Partiel** | points 1 à 6 couverts ; **point 7 (« visible dans l'historique du désigné ») non respecté : ANO-A-02** |
| RG-GTA-81 | Couvert | CT-ABS-24 et 1002 devenu inactif |
| **RG-GTA-82 personne devenue inactive** | **Partiel** | testé quand 1046 ouvre sa liste ; **échoue quand le RH consulte la demande : ANO-A-01** |
| RG-GTA-83, 84, 85, 86, 87 | Couvert | journal à 2 lignes, historique 12 mois, « Absent(e) », listes, scénario 5.5 |

Bilan : 33 règles couvertes, 4 partielles (50, 56, 80, 82), 1 non couverte (62).

## 5. Couverture des cas de contournement CT-ABS-01 à 33

| CT-ABS | État | Où |
|---|---|---|
| 01, 02, 03, 04, 05, 06, 07, 08, 09, 10, 11, 12, 13, 14, 16, 17, 19, 21, 22, 23, 25, 26, 27, 28, 29, 30 | Couvert (27 cas) | `absences-services` (chaque test cite le CT) ; CT-ABS-24 et 30 jouent un réimport simulé |
| 15 | Partiel | « Absent(e) » testé dans l'agenda et la fiche ; le tableau de bord, le calendrier, les stories et les rappels n'existent pas encore (autres lots) |
| 20 | Partiel | refus du détail d'une demande testé ; le refus de la fiche/historique de 1005, 1001, 1008 relève de `collaborateurs-acces` |
| 32 | Partiel | journal immuable et statuts définitifs testés en SQL ; « remettre une demande refusée en attente » testé ; pas de test d'écran |
| **18, 31** | **Non couvert** | la RLS n'est testée que **structurellement** (6 tables, RLS active, seulement des politiques SELECT, 2 politiques sur les demandes). Aucun test avec le rôle `authenticated` ni avec la clé publique : à jouer en ligne (TC-ABS-J07 à J10) |
| 33 | Sans objet | `.ics` non livré (D-048) |

Bilan : 27 couverts, 3 partiels (15, 20, 32), 2 non couverts localement (18, 31), 1 sans objet (33).

## 6. Relecture du code serveur (`src/lib/absences/`, actions, migrations `2026111900*`)

| Point demandé | Conclusion | Preuve |
|---|---|---|
| Maladie visible d'un manager | **Pas de fuite relevée.** Liste « à valider » : `Maladie` filtrée si profil ≠ RH_ADMIN (double garde) ; la Maladie n'a pour valideur que le RH désigné ; agenda, fiche (« partage ») et « Mes décisions » renvoient « Absent(e) » ou filtrent le type ; `valideesDans` charge le type mais la forme `CreneauPartage` ne le contient pas ; refus neutre sans le mot « Maladie ». RLS : aucune politique de lecture d'un manager. **Réserve** : un RH_ADMIN en « vue manager » voit et traite la Maladie (ANO-A-04, mineure) | `services.ts` l. 611-669, 687-785, 886-953 ; sonde V1 ; migration l. 498-503 |
| Validation hors périmètre ou par un non-valideur | Refusé : `droitDeTraiter` recalcule le valideur à chaque action ; refus neutre, trace « pas valideur » ; seul un ancien valideur connu reçoit « Tu n'es plus le valideur » | `valideur.ts`, `services.ts` l. 705-715 |
| Validation de sa propre demande, y compris en délégataire | Refusé d'abord (`propre_demande`) et **aussi en base** (`decider_absence`) | `valideur.ts` l. 122-126 ; migration l. 304 |
| Double validation (une seule déduction) | **Conforme** : verrou de ligne `for update`, statut relu, solde déduit dans la même opération ; test SQL | migration l. 302-310, 342-352 |
| Annulation | Auteur : seulement avant le début, vérifié par le serveur **et** la base ; RH : rôle RH_ADMIN en vue RH, jamais sa propre absence ; manager : refusé ; recrédit = `duree_decomptee` enregistrée à la validation | `services.ts` l. 521-575 ; migration l. 374-431 |
| Solde modifiable par appel direct | **Non** : `revoke insert, update, delete` pour `authenticated` sur toutes les tables ; soldes dans `collaborateurs`, écrits seulement par `decider_absence` / `annuler_absence` ; le navigateur n'envoie ni durée, ni solde, ni demandeur, ni statut (sonde V2 : champs ajoutés ignorés) | migration l. 510-513 ; `actions.ts` |
| RLS permissive | **Non relevée** : RLS activée dès la création, `anon` sans droit, lecture « soi » ou RH_ADMIN actif, aucune écriture. Réserves : `TRUNCATE`, `REFERENCES`, `TRIGGER` ne sont pas retirés à `authenticated` (non exposés par l'API REST) ; **à confirmer en ligne** (J07 à J10) | migration l. 486-513 |
| Fonctions de base exposées sans contrôle d'identité | Les 7 fonctions `security definer` sont **révoquées** de `public`, `anon`, `authenticated` et réservées à `service_role` ; elles ne vérifient pas l'identité elles-mêmes (contrôle fait par le serveur avant l'appel, D-049). **À confirmer en ligne** par J09 (appel REST avec un jeton) : si la révocation n'a pas pris, c'est **bloquant** | migration l. 515-529 |
| Délégation à 1015 | Refusée à trois niveaux : liste des candidats, `JAMAIS_DELEGATAIRE`, `droitDeTraiter` ; la table des désignés interdit 1015 (`check`) | `valideur.ts`, migration l. 56 ; test CT-ABS-27 |
| Brouillons | Lisibles de l'auteur seul (RLS + service) | CT-ABS-19, test `peutLireDemande` |
| Journal | Non modifiable ni supprimable (déclencheur), même avec la clé de service ; lecture RH_ADMIN seulement ; le commentaire n'est jamais copié | migration l. 146-147, 507 |
| Actions serveur | Aucune ne reçoit le demandeur, le rôle, la vue, la durée, le valideur ou le statut ; contexte relu (session, actif, vue) | `actions.ts`, `adaptateurs.ts` |

Écarts de défense en profondeur (voir anomalies) : le journal accepte des « tentatives refusées » en nombre illimité (ANO-A-06) ; `absencesDeLaFiche` ne revérifie pas le périmètre (ANO-A-07) ; l'enregistrement des « valideurs connus » est hors de l'opération atomique (limite déjà écrite dans le README).

## 7. Anomalies

Échelle : Bloquante = un scénario de démonstration ou un droit est cassé ; Majeure = une règle métier est fausse ; Mineure = ergonomie, libellé, défense en profondeur ou documentation.

### ANO-A-01 — Une demande d'une personne devenue inactive reste « En attente » tant qu'aucun valideur n'ouvre sa liste
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf
- **Rôle / compte** : RH_ADMIN 1091 (consultation) ; copie du fichier où 1054 (CDD) a `date_fin_contrat` = 2026-12-31 ; demande de 1054 « Absence non rémunérée » du 28 au 30/12/2026, jamais traitée
- **Étapes** : 1. 1054 envoie la demande le 15/12/2026. 2. Le 01/01/2027, 1091 ouvre le détail de la demande (ou la fiche de 1054), **sans que 1046 ni personne d'autre n'ait ouvert « Demandes à valider »**.
- **Attendu** : « Annulée » avec « Contrat échu le 31/12/2026 » (RG-GTA-82, critère d'acceptation) ; la demande n'apparaît plus chez 1046.
- **Obtenu** (sonde S1 sur les services) : statut **« En attente »**. L'annulation automatique n'est déclenchée que dans `demandesAValider` (`balayerInactifs`), jamais à la lecture du détail, de « Mes absences », de la fiche ni de l'agenda. Le test existant ne passe que parce qu'il ouvre d'abord la liste de 1046.
- **Gravité** : **Majeure** (règle RG-GTA-82 fausse tant qu'aucun valideur ne passe)
- **Statut** : Ouverte

### ANO-A-02 — « Mes décisions » du RH_ADMIN désigné ne montre pas ce que son délégataire a traité pour son compte
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf
- **Rôle / compte** : RH_ADMIN 1091 (délégant) et 1093 (délégataire)
- **Étapes** : 1. 1091 délègue à 1093 du 21/12/2026 au 03/01/2027. 2. 1004 déclare une Maladie le 22/12/2026. 3. 1093 la prend en compte. 4. 1091 ouvre « Mes décisions ».
- **Attendu** : la décision y figure (« une demande traitée par délégation est visible dans l'historique du désigné », RG-GTA-80 point 7 ; maquette A-11 : « y compris par délégation »).
- **Obtenu** (sonde S2) : **0 ligne** chez 1091. `decisionsDe` filtre sur `decide_par = auteur` seulement ; `decide_pour_compte_de` n'est jamais interrogé pour le délégant. Le journal RH reste correct (« pour le compte de »).
- **Gravité** : **Majeure** (règle RG-GTA-80 point 7)
- **Statut** : Ouverte

### ANO-A-03 — Scénario 5.5 étape 3 : la demande apparaît dans « Demandes à valider », pas dans un « tableau de bord »
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf (README : « pas de tableau de bord manager… autres lots »)
- **Rôle / compte** : MANAGER 1002
- **Étapes** : 1. 1004 envoie un CP. 2. 1002 se connecte et cherche son tableau de bord (CDC §5.4).
- **Attendu** : « La demande apparaît dans son tableau de bord » (CDC §5.5 étape 3 ; §5.4 : liste des demandes en attente avec Valider / Refuser).
- **Obtenu** : la demande apparaît bien, avec les deux boutons, dans l'onglet « Demandes à valider » et une pastille sur l'accueil ; il n'existe aucun écran nommé ni conçu comme tableau de bord (spécification validée D-066 à D-068, développement non livré).
- **Gravité** : **Majeure** à ce stade (écart au CDC, fonction livrée sous un autre écran). **Devient Bloquante** si, le 15/12/2026, le tableau de bord n'est pas livré **et** que l'équipe ne retient pas « Demandes à valider » comme équivalent : décision à consigner.
- **Statut** : Ouverte, en attente du lot « tableau de bord manager »

### ANO-A-04 — Un RH_ADMIN en « vue manager » voit le type Maladie et peut la prendre en compte
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf
- **Rôle / compte** : RH_ADMIN 1091 en vue « manager » ; Maladie de 1004
- **Étapes** : 1. 1004 déclare une Maladie. 2. 1091 passe en vue manager et ouvre « Demandes à traiter ».
- **Attendu** : la vue ne peut que **réduire** les droits (RG-GTA-98 point 1) ; en vue manager, la Maladie ne devrait pas apparaître avec son type (D-051).
- **Obtenu** (sonde V1) : la carte « Maladie » s'affiche et la prise en compte réussit (le contrôle utilise le profil, pas la vue). Aucun manager n'est concerné : la personne est RH_ADMIN et a le droit.
- **Gravité** : **Mineure**, à trancher par rh-metier / rgpd-securite (question ouverte : la vue manager d'un RH_ADMIN doit-elle masquer la Maladie ?)
- **Statut** : Ouverte (question)

### ANO-A-05 — Un brouillon peut porter un type interdit par le contrat (CP pour un freelance)
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf
- **Rôle / compte** : freelance 1062
- **Étapes** : 1. Appel direct « enregistrer en brouillon » avec le type CP. 2. Lire « Mes absences ».
- **Attendu** : CT-ABS-04 : « les deux appels sont refusés ; aucune demande créée ». **Mais** RG-GTA-65 point 2 : le brouillon n'a « aucun contrôle sauf le format des dates » : les deux textes se contredisent.
- **Obtenu** (sonde S3) : brouillon CP créé ; l'envoi est bien refusé ensuite. Aucun solde touché, aucun valideur sollicité.
- **Gravité** : **Mineure** (incohérence de spécification ; aucun effet métier)
- **Statut** : Ouverte (question à rh-metier : un brouillon peut-il porter un type non autorisé ?)

### ANO-A-06 — Le journal accepte un nombre illimité de « tentatives refusées » écrites par n'importe quel connecté
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf
- **Rôle / compte** : COLLABORATEUR 1004 (ou tout compte)
- **Étapes** : 1. Rejouer 50 fois l'appel de décision avec des identifiants de demande inventés.
- **Attendu** : trace utile à la recette, sans pouvoir remplir le journal (non modifiable, non supprimable, conservé 3 ans, RGPD § 6.3).
- **Obtenu** (sonde S4) : 50 lignes écrites, aucune limite de débit (la limite existe pour la recherche, pas ici) ; l'identifiant inventé est aussi écrit dans `demande_id`.
- **Gravité** : **Mineure** (robustesse et volume du journal ; suggestion : ne tracer que si la demande existe, ou limiter le débit)
- **Statut** : Ouverte

### ANO-A-07 — `absencesDeLaFiche` ne revérifie pas le périmètre de la ligne hiérarchique
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf
- **Rôle / compte** : MANAGER 1002 ; cible 1001 (hors de sa ligne)
- **Étapes** : appeler la fonction directement (sonde S5), hors de la page de la fiche.
- **Attendu** : défense en profondeur : refus ou null hors périmètre.
- **Obtenu** : un bloc « partage » (dates des absences validées, soldes passés en paramètre) est renvoyé. **Aucun type n'est jamais renvoyé** et, dans l'application, la page appelle d'abord `lireFiche` (refus neutre) : **pas de fuite exploitable aujourd'hui**.
- **Gravité** : **Mineure**
- **Statut** : Ouverte

### ANO-A-08 — README §2 : les comptes de démonstration ne sont pas renseignés
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : README du dépôt
- **Étapes** : lire README §2 « Comptes de démonstration ».
- **Attendu** : un compte par rôle (adresse, qui est-ce, pour démontrer quoi), exigé par le CDC §11 et annexe B ; le scénario 5.5 s'appuie sur 1091, 1002 et 1004.
- **Obtenu** : le mot de passe est écrit, mais le tableau contient encore « _À compléter_ » pour les trois rôles.
- **Gravité** : **Mineure** aujourd'hui ; à corriger avant l'envoi du 10/01/2027
- **Statut** : Ouverte

### ANO-A-09 — Tests manquants (RG-GTA-62, RLS avec de vrais rôles, écrans A-04 à A-16)
- **Date / testeur** : 18/11/2026 · testeur-qa (à faire confirmer par un membre de l'équipe)
- **Version testée** : local, ddf8bcf
- **Constat** : RG-GTA-62 (message et absence de champ fichier) sans test ; CT-ABS-18 et CT-ABS-31 sans test avec le rôle `authenticated` (seule la structure de la RLS est vérifiée) ; RG-GTA-56 (« aucune demande créée ») et RG-GTA-50 (stabilité du solde) partiels ; 10 tests d'écran seulement pour A-01 à A-16.
- **Attendu** : chaque critère d'acceptation avec au moins un test, ou un pas en ligne dans le plan (fait : TC-ABS-C04, J07 à J10).
- **Gravité** : **Mineure**
- **Statut** : Ouverte (à traiter par le développeur après les anomalies majeures)

### Récapitulatif des anomalies

| Gravité | Nombre | Numéros |
|---|---|---|
| Bloquante | 0 | — (ANO-A-03 le devient si le tableau de bord n'est pas livré le 15/12) |
| Majeure | 3 | ANO-A-01, ANO-A-02, ANO-A-03 |
| Mineure | 6 | ANO-A-04 à ANO-A-09 |

## 8. Reste à vérifier en ligne (non vérifiable ici)

1. **Application des deux migrations** sur Supabase, dans l'ordre ; déploiement du commit ddf8bcf ou plus récent sur l'URL publique.
2. **Droits de la base avec de vrais jetons** (TC-ABS-J07 à J10) : lecture directe par un manager (CT-ABS-18), écritures directes d'un collaborateur (CT-ABS-31), **appel des 7 fonctions** par `authenticated` et `anon`, absence de diffusion en temps réel des tables d'absences.
3. **Scénario 5.5 complet sur l'URL publique**, avec les trois comptes et sur ordinateur et 390 px (série A), depuis un autre réseau, sans connexion préalable à l'outil d'IA.
4. **Persistance** après rechargement et après redéploiement (TC-ABS-A06, L05).
5. **Contournements par appel direct de l'application** (actions du serveur : série J) et pages sans connexion (J01).
6. **Affichage** 13 pouces et 390 px (série K).
7. Cas exigeant un réimport modifié (RG-GTA-60 stagiaire, 66, 81, 82 ; CT-ABS-24 et 30) : sur une base de test seulement.
8. CT-ABS-33 (fichier `.ics`) et le tableau de bord (CT-ABS-15 complet) : à la livraison de ces lots.
9. Passage par le message d'erreur des pages quand la migration manque (ANO éventuelle à noter en ligne).

## 9. Compte rendu

- **Cas vérifiés localement** : 12 calculs indépendants (12 réussis) ; 38 règles examinées (33 couvertes, 4 partielles, 1 non couverte) ; 33 cas de contournement examinés (27 couverts, 3 partiels, 2 non couverts localement, 1 sans objet) ; 408 tests automatisés (408 réussis) ; 8 sondes (6 confirmant un écart : ANO-A-01, 02, 04, 05, 06, 07 ; 2 conformes : champs injectés ignorés, entrées mal typées refusées) ; 1 scénario 5.5 joué au niveau services et base embarquée.
- **Plan en ligne** : 114 pas à jouer par l'équipe (séries A à L).
- **Anomalies ouvertes** : 0 bloquante, **3 majeures** (ANO-A-01, 02, 03), 6 mineures.
- **Verdict : Recette KO** (provisoire). Raisons : 3 anomalies majeures ouvertes ; **aucune vérification en ligne** ; droits de la base (RLS, fonctions) relus mais pas éprouvés avec de vrais jetons. Aucune faille de droits n'a été relevée dans le code. Ce n'est **pas** une déclaration « terminé » : seule l'équipe peut la prononcer (CLAUDE.md §8), après correction par le développeur, nouveau test par testeur-qa et recette en ligne.
