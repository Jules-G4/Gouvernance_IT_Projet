# Règles de gestion — Tableau de bord manager (socle GTA, CDC §5.4)

> **Auteur** : agent rh-metier (appui du Product Owner RH, Équipe 4) — **Première version** : 18/11/2026.
> **Statut du document** : **toutes les règles sont « Proposée »**. Étape 1 du circuit (CLAUDE.md §7) ; lancement : D-065. Les étapes suivantes : droits (rgpd-securite), maquette (ux-ui), puis **validation de l'équipe** (étape 4) avant tout code.
> **Sources** : CDC §5.1, §5.4, §5.5, §11 ; `docs/regles/process-par-module.md` §1d (QTB-01 à 05) ; `docs/regles/gta.md` (RG-GTA-50 à 87, surtout 55, 58, 69, 71, 72, 75, 76, 81, 82, 85, 86, 87) ; `docs/regles/import-csv.md` (RG-GTA-24 à 27, 43) ; `docs/regles/rectifications-d053.md` (RG-GTA-95 à 99, 104 à 109) ; décisions D-006, D-008, D-012, D-014, D-017, D-024, D-031, D-032, D-042, D-044, D-051, D-059 à D-065 ; maquette absences A-05 (`docs/maquettes/absences.md` §6) ; matrice des droits TB-01 à TB-06.
> **Données** : `docs/donnees/collaborateurs.csv` (fictif), fichier importé le 30/11/2026 (98 lignes importées, **73 actifs**). Les équipes citées ont été **recomptées ligne par ligne** le 18/11/2026.
> **Numérotation** : RG-GTA-114 et suivantes. Un numéro n'est jamais réutilisé.

## Ce qu'il faut retenir (pour toute l'équipe)

1. Le tableau de bord est **l'accueil de la « Vue manager »** : 4 blocs du CDC (demandes à valider, absents de la semaine, jours d'absence du mois, solde moyen) + un petit bloc « effectif » et des alertes visibles **sans clic**.
2. **Qui est dans l'équipe** : les personnes **actives** de la ligne hiérarchique du manager (D-006), **sans lui-même**, sans aucun inactif. La ligne complète est le **plafond** ; l'affichage par défaut est discuté (QTB-01).
3. **Valider** est plus étroit que **voir** : la liste « Demandes à valider » ne contient que les demandes dont le manager est **le valideur** (RG-GTA-86), jamais celles de toute sa ligne.
4. **Santé** : le tableau de bord n'affiche **jamais** « Maladie » ni aucun type : « Absent(e) » pour tous (D-042, D-051). Ce n'est pas qu'un masquage à l'écran : le serveur ne l'envoie pas.
5. **Jours d'absence du mois** : on compte seulement les jours ouvrés **compris dans le mois**, absences **validées** uniquement.
6. **Solde moyen** : salariés actifs titulaires de CP/RTT (CDI, CDD, alternance), freelances et stagiaires exclus, **manager exclu**, moyenne simple au dixième.
7. Pas de relance automatique en 2026 (QTB-05, option A recommandée).

## Sommaire des règles

| N° | Objet | Statut |
|---|---|---|
| RG-GTA-114 | Accès au tableau de bord et vue manager | Proposée |
| RG-GTA-115 | Périmètre : plafond « ligne hiérarchique » et filtre d'affichage | Proposée (QTB-01) |
| RG-GTA-116 | Composition de l'équipe affichée (actifs, sans le manager, managers inactifs) | Proposée (QTB-07) |
| RG-GTA-117 | Effectif de l'équipe | Proposée |
| RG-GTA-118 | Alertes visibles dès la connexion | Proposée (QTB-05, QTB-08) |
| RG-GTA-119 | Bloc « Demandes à valider » | Proposée |
| RG-GTA-120 | Bloc « Qui est absent cette semaine ? » | Proposée (QTB-09, QTR-01) |
| RG-GTA-121 | Bloc « Jours d'absence du mois » | Proposée (QTB-03, QTB-06) |
| RG-GTA-122 | Bloc « Solde moyen de l'équipe » (CP et RTT) | Proposée (QTB-02, QTR-03) |
| RG-GTA-123 | Données de santé et indices indirects : jamais affichés | Proposée (QTR-02) |
| RG-GTA-124 | Équipe vide et blocs sans donnée | Proposée |
| RG-GTA-125 | Export des tableaux « absents de la semaine » et « jours d'absence du mois » | Proposée |
| RG-GTA-126 | Calcul par le serveur, date de référence et cohérence entre blocs | Proposée |
| RG-GTA-127 | Tableau de bord du RH_ADMIN (conditionnel) | **Remplacée** par RG-TBRH-01 à 16 (D-103, D-104) |
| RG-GTA-128 | Équipes réelles du fichier remis (jeu de référence des tests) | Proposée |
| RG-GTA-129 | Démonstration : étapes 3 et 4 du scénario 5.5 vues du tableau de bord | Proposée |

Vocabulaire :
- **Ligne hiérarchique** de M : ses subordonnés **directs et indirects**, en **traversant** les managers inactifs (D-006, D-032).
- **Équipe de valideur** de M : les personnes dont M est le **valideur ordinaire** (RG-GTA-72 : manager direct actif, sinon premier manager actif au-dessus ; la prise en compte d'une Maladie par le RH désigné n'est pas comptée ici).
- **Date de référence** : la date du jour à Paris. **Semaine** : du lundi au dimanche. **Mois** : mois civil.

---

### RG-GTA-114 — Accès au tableau de bord et vue manager
**Statut** : Proposée
**Source** : CDC §5.1, §5.4 ; D-006 ; RG-GTA-95, 96, 97, 98 ; matrice TB-01 à TB-06.
**Règle** :
1. Le tableau de bord est l'**écran d'accueil de la « Vue manager »**. Il est réservé aux personnes qui ont cette vue (RG-GTA-95) : tout **MANAGER** actif, et tout **RH_ADMIN** qui a au moins un subordonné actif.
2. Un MANAGER arrive dessus à la connexion (RG-GTA-97) ; un RH_ADMIN y accède par le sélecteur de vue.
3. Le serveur **refuse** toute lecture du tableau de bord (ou d'un de ses blocs) à une personne sans cette vue, ou dont la vue active n'est pas « manager » (RG-GTA-98) : « Oups, cette page n'est pas pour toi. » Aucune donnée n'est renvoyée.
4. Aucun bloc ne s'affiche en « Vue collaborateur » ni en « Vue RH » (la vue RH est traitée par RG-TBRH-01 à 16, qui remplacent RG-GTA-127).
**Rôles concernés** : MANAGER, RH_ADMIN (si vue manager).
**Cas limites** :
- Appel direct d'un bloc sans préciser la vue : traité comme la vue collaborateur, donc refusé (RG-GTA-98).
- 1002 en « Vue collaborateur » : plus de liste « Demandes à valider », mais son propre solde (CP 8,4 j).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1002 (MANAGER) se connecte le 15/12/2026, **alors** il arrive sur le tableau de bord de la « Vue manager ».
- **Étant donné** 1004 (COLLABORATEUR), **quand** il ouvre l'adresse du tableau de bord ou appelle directement le service d'un des blocs, **alors** il reçoit « Oups, cette page n'est pas pour toi. » **et** aucune donnée n'est renvoyée.
- **Étant donné** 1091 (RH_ADMIN sans subordonné), **quand** elle regarde son sélecteur de vue, **alors** il propose « Vue RH » et « Vue collaborateur » **et pas** « Vue manager » ; **quand** elle appelle directement le tableau de bord manager, **alors** elle est refusée.
**Simplification assumée** : aucune.

### RG-GTA-115 — Périmètre : plafond « ligne hiérarchique » et filtre d'affichage
**Statut** : Proposée
**Validation** : non validée (question QTB-01, option A recommandée)
**Source** : D-006 (voir toute la ligne, valider seulement ce dont on est valideur) ; RG-GTA-72, 86, 96, 98 ; INC-RH-15.
**Règle** :
1. **Plafond (non négociable)** : les blocs « absents de la semaine », « jours d'absence du mois », « solde moyen » et « effectif » ne portent **jamais** sur une personne **hors de la ligne hiérarchique** du manager. Le serveur recalcule la ligne à chaque demande.
2. **Filtre d'affichage** à deux valeurs : **« Mes équipes »** (personnes dont il est valideur ordinaire) et **« Toute ma ligne hiérarchique »**. Valeur par défaut : **« Mes équipes »** (option A de QTB-01 ; l'option B inverserait seulement le défaut).
3. Le filtre **ne change pas** le bloc « Demandes à valider » : il porte toujours sur les demandes dont la personne est valideur (RG-GTA-119).
4. Le filtre est **remis à sa valeur par défaut** à chaque connexion (rien n'est mémorisé, D-042 QJ-10).
5. Pour un manager sans remontée (tous sauf 1094 dans le fichier remis), « Mes équipes » et « Toute ma ligne » donnent **le même résultat** : le sélecteur n'est alors **pas proposé**.
6. **Réponse identique** (alignement rgpd-securite, P-07) : l'appel direct qui vise une personne **hors de la ligne** et celui qui vise une personne **inexistante** reçoivent **exactement la même réponse** (même message « Oups, cette page n'est pas pour toi. », même code, même contenu), pour qu'on ne puisse pas deviner qui existe.
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager).
**Cas limites** :
- 1094 : « Mes équipes » = **27** personnes (15 subordonnés directs actifs + 12 remontés) ; « Toute ma ligne » = **67** personnes.
- Un appel direct qui réclame un périmètre « toute l'entreprise » ou l'identifiant d'une personne hors ligne est refusé : « Oups, cette page n'est pas pour toi. »
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** 1094 ouvre son tableau de bord le 15/12/2026, **alors** l'effectif affiche **27** avec « Mes équipes » **et** **67** après un clic sur « Toute ma ligne hiérarchique ».
- **Étant donné** le même import, **quand** 1002 ouvre son tableau de bord, **alors** l'effectif vaut **3** (1004, 1009, 1010) **et** aucun sélecteur de périmètre n'est proposé.
- **Étant donné** 1002, **quand** il appelle directement le bloc « jours d'absence du mois » en demandant la personne 1001 (hors de sa ligne), **alors** la réponse est refusée **et** ne contient aucune donnée de 1001.
- **Étant donné** le même import, **quand** 1002 appelle directement le bloc « jours d'absence du mois » une fois avec 1001 (existant, hors de sa ligne) et une fois avec 9999 (inexistant), **alors** les deux réponses sont strictement identiques (« Oups, cette page n'est pas pour toi. », même code) **et** ne contiennent aucune donnée.
**Simplification assumée** : aucune.

### RG-GTA-116 — Composition de l'équipe affichée
**Statut** : Proposée
**Validation** : non validée (question QTB-07 sur le manager lui-même)
**Source** : D-004, D-014, D-024, D-031, D-032 ; RG-GTA-24, 26, 82.
**Règle** : une personne figure dans les blocs si et seulement si, à la date de référence :
1. elle est **dans le périmètre** de RG-GTA-115 ;
2. elle est **active** (RG-GTA-26 : `date_embauche` ≤ J et `date_fin_contrat` vide ou ≥ J). Ce contrôle est fait **à l'affichage**, pas seulement par le recalcul quotidien ;
3. elle n'est **pas le manager lui-même** (un manager fait partie de son périmètre de visibilité, D-006, mais pas de ses indicateurs d'équipe : ses absences et son solde sont dans « Mes absences »).
**Managers inactifs** : un manager inactif n'a pas de tableau de bord (compte désactivé). Ses subordonnés actifs **remontent** au premier manager actif au-dessus (D-024), qui les voit dans sa ligne **et** comme équipe de valideur. Le nom d'un manager inactif n'apparaît jamais dans le tableau de bord (D-032).
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager).
**Cas limites** :
- `date_fin_contrat` = jour J : la personne est encore affichée le jour J, plus le lendemain.
- Personne au contrat « Embauche à venir » : absente.
- Demande « En attente » d'une personne devenue inactive : déjà « Annulée » par le système (RG-GTA-82), donc absente de la liste.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1002 ouvre son tableau de bord le 15/12/2026, **alors** 1008 et 1011 (contrats échus) n'apparaissent dans **aucun** bloc **et** l'effectif est 3, pas 5.
- **Étant donné** le même import, **quand** 1094 ouvre « Toute ma ligne », **alors** 1001 et 1003 (managés par 1006, inactif) y figurent **et** le nom « Camille MEYER » (1006) n'apparaît nulle part.
- **Étant donné** une copie du fichier où la `date_fin_contrat` de 1002 vaut 2026-12-31, importée, **quand** 1094 ouvre « Mes équipes » le 04/01/2027, **alors** l'effectif vaut **29** (14 directs actifs + 12 remontés + 1004, 1009, 1010 remontés) **et** « Toute ma ligne » vaut **66** ; **quand** 1002 tente de se connecter, **alors** « Votre compte est inactif. Contactez le service RH. ».
- **Étant donné** une copie où la `date_fin_contrat` de 1010 vaut 2026-12-16 et un RTT validé de 1010 le lundi 14/12/2026, **quand** 1002 ouvre « Qui est absent cette semaine ? » le 16/12/2026, **alors** 1010 y figure ; **le 17/12/2026**, **alors** 1010 n'y figure plus.
**Simplification assumée** : aucune.

### RG-GTA-117 — Effectif de l'équipe
**Statut** : Proposée
**Source** : demande de l'équipe (D-065) ; CDC §5.4 (contexte du solde moyen) ; RG-GTA-27, 43.
**Règle** : un petit bloc affiche, pour le périmètre actif (RG-GTA-115) :
1. le **nombre de personnes** de l'équipe (RG-GTA-116) : « 3 personnes » ;
2. la précision « dont n salarié(s) pris en compte dans les soldes » : actifs en CDI, CDD ou alternance. Les **freelances** et **stagiaires** sont comptés dans l'effectif mais pas dans les soldes. Ce nombre est le **dénominateur du solde moyen** (RG-GTA-122) : les deux ne peuvent pas différer.
Aucun autre chiffre (pas de taux d'absentéisme, pas de pyramide des âges).
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager).
**Cas limites** :
- Équipe sans aucun salarié (que des freelances) : « 2 personnes dont 0 salarié » ; le solde moyen est « Non applicable » (RG-GTA-122).
- Le manager n'est pas compté (RG-GTA-116).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1044 ouvre son tableau de bord le 15/12/2026, **alors** l'effectif affiche **4 personnes** dont **2 salariés** (1049 et 1051 sont freelances ; 1050 et 1053 sont inactifs).
- **Étant donné** le même import, **quand** 1021 ouvre son tableau de bord, **alors** l'effectif affiche **2 personnes** dont **1 salarié** (1030 freelance ; 1017 et 1019 inactifs).
**Simplification assumée** : effectif limité à un décompte (S-TB-04).

### RG-GTA-118 — Alertes visibles dès la connexion
**Statut** : Proposée
**Validation** : non validée (questions QTB-05 et QTB-08)
**Source** : CDC §5.3 (« alerte si le solde est insuffisant »), §5.4 ; D-017 ; D-042 (QJ-09 : les stories et rappels reprennent seulement des alertes déjà spécifiées) ; RG-GTA-69, 85, 86 ; TB-05.
**Règle** : sans aucun clic, le haut du tableau de bord affiche **au plus trois alertes**, toutes **calculées par le serveur** :
1. **Demandes en attente** (D-091 : ce texte devient la **ligne 1 de la carte « À faire maintenant »**, RG-GTA-141, et n'est plus répété dans le bloc Alertes ; texte, nombre et date inchangés) : « n demande(s) d'absence attend(ent) ta décision. La plus ancienne a été envoyée le JJ/MM/AAAA. » (date d'**envoi**). Absente si n = 0. Le nombre est **celui de la liste** (RG-GTA-119), jamais plus (pas de demande de Maladie, pas la propre demande du manager).
2. **Solde insuffisant** : sur la carte de chaque demande concernée, l'alerte de RG-GTA-69 (non bloquante pour l'envoi ; elle annonce que la validation sera refusée, RG-GTA-75).
3. **Solde négatif dans l'équipe** (D-017) : une ligne par personne et par type, « Solde négatif : Prénom NOM, CP −2,0 j » (option A de QTB-08).
Aucune **relance** automatique et aucun badge « en attente depuis plus de n jours » (option A de QTB-05, limite documentée). Les alertes n'enregistrent **aucun état par personne** (« lu / non lu », D-042).
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager).
**Cas limites** :
- La story et le rappel de l'accueil reprennent **le même nombre** que la bannière et la liste, **sans nom ni solde** (RG-GTA-123, point 7) : l'alerte nominative de solde négatif reste dans le tableau de bord.
- La personne en solde négatif est un freelance : aucun solde, donc aucune alerte (« Non applicable »).
- Alertes sur l'entretien (module C) ou les candidatures (module B) : **hors socle GTA**, ajoutées avec ces modules.
**Critères d'acceptation** :
- **Étant donné** un CP « En attente » de 1004 (lundi 21/12/2026 au mercredi 23/12/2026) envoyé le 14/12/2026 et un CP « En attente » de 1009 (lundi 04/01/2027 au mardi 05/01/2027) envoyé le 15/12/2026, **quand** 1002 se connecte le 15/12/2026, **alors** il lit « 2 demandes d'absence attendent ta décision. La plus ancienne a été envoyée le 14/12/2026. » **et** la carte de 1009 porte l'alerte « Solde CP 1,7 j : insuffisant (−0,3 j) ».
- **Étant donné** une copie du fichier où le `solde_cp` de 1010 vaut `-2.0` (D-017), importée, **quand** 1002 se connecte, **alors** il lit « Solde négatif : Jean ROUSSEL, CP −2,0 j ».
- **Étant donné** que 1002 a envoyé lui-même un CP « En attente », **quand** il ouvre son tableau de bord, **alors** cette demande n'est ni dans la bannière ni dans le compteur (D-031).
- **Étant donné** les mêmes 2 demandes (D-091), **quand** 1002 se connecte le 15/12/2026 en vue manager, **alors** la phrase « 2 demandes d'absence attendent ta décision. La plus ancienne a été envoyée le 14/12/2026. » est la ligne 1 de la carte « À faire maintenant » et n'apparaît **pas** une seconde fois dans le bloc Alertes ; les soldes négatifs nominatifs y restent.
**Simplification assumée** : pas de relance des demandes non traitées (S-TB-02).

### RG-GTA-119 — Bloc « Demandes à valider »
**Statut** : Proposée
**Source** : CDC §5.4 (liste avec boutons Valider / Refuser), §5.5 étape 3 ; RG-GTA-61, 71, 72, 74, 75, 76, 81, 82, 86 ; D-031, D-051.
**Règle** :
1. Le bloc **est** la liste de RG-GTA-86 : demandes **« En attente »** dont le manager est le **valideur** (ou délégataire, RG-GTA-80), **jamais les siennes**, triées par date de début.
2. Chaque carte affiche : nom et prénom, type (CP, RTT, Absence non rémunérée, Autre), dates et demi-journées, durée en jours ouvrés, solde actuel et solde après validation, alerte de solde insuffisant, commentaire, boutons **« Valider »** et **« Refuser »**. « Refuser » demande un motif (RG-GTA-76).
3. **Aucune demande de Maladie** n'y figure (prise en compte par le RH désigné, D-051). Un manager ne voit donc jamais ce type, même à l'état « En attente ».
4. Le périmètre de la liste est **indépendant du filtre** de RG-GTA-115 : 1094 ne voit pas les demandes de toute sa ligne.
5. Après « Valider » ou « Refuser » : la carte disparaît, le compteur baisse de 1, et les blocs « absents », « jours d'absence » et « solde moyen » sont recalculés (RG-GTA-126). Pas de case à cocher ni de « Tout valider ».
6. Le serveur contrôle chaque action (valideur, statut, solde) : le bouton n'est qu'un confort (RG-GTA-75, 98).
**Rôles concernés** : MANAGER (valideur), RH_ADMIN (dans sa vue manager : demandes de sa ligne dont il est valideur).
**Cas limites** :
- Demande dont le valideur a changé (RG-GTA-81) : elle quitte la liste de l'ancien valideur ; son bouton, resté affiché, donne « Tu n'es plus le valideur de cette demande. »
- Demande en attente d'une personne devenue inactive : « Annulée » automatiquement, absente de la liste (RG-GTA-82).
- Demande dont la durée dépasse le solde : le bouton « Valider » reste affiché mais la validation sera refusée avec le message de RG-GTA-75.
- Liste vide : « Aucune demande à valider pour le moment. »
**Critères d'acceptation** :
- **Étant donné** un CP « En attente » de 1004 et un CP « En attente » de 1001, **quand** 1094 ouvre son tableau de bord, **alors** il voit la carte de 1001 **et pas** celle de 1004 ; **quand** 1002 ouvre le sien, **alors** il voit celle de 1004 **et pas** celle de 1001.
- **Étant donné** une Maladie de 1004 déclarée pour le mardi 22/12/2026 (« En attente »), **quand** 1002 ouvre son tableau de bord, **alors** elle n'apparaît pas **et** le compteur est inchangé ; **quand** 1091 (RH désigné) ouvre sa « Vue RH », **alors** elle y est.
- **Étant donné** un CP « En attente » de 1004 de 3 jours (solde 13,4 j), **quand** 1002 clique sur « Valider », **alors** la carte disparaît, le compteur passe de 1 à 0 **et** le solde CP de 1004 vaut 10,4 j.
- **Étant donné** un CP « En attente » de 1009 du 04/01/2027 au 05/01/2027 (solde 1,7 j), **quand** 1002 clique sur « Refuser » **sans** choisir de motif, **alors** le refus n'est pas enregistré et la carte reste.
**Simplification assumée** : un seul niveau de validation ; pas de validation groupée (S-TB-05).

### RG-GTA-120 — Bloc « Qui est absent cette semaine ? »
**Statut** : Proposée
**Validation** : non validée (questions QTB-09 et QTR-01)
**Source** : CDC §5.4 (vue hebdomadaire) ; D-042 (QS-03), D-044, D-051 ; RG-GTA-51, 52, 55, 58, 84, 85 ; TB-01 ; `docs/rgpd/tableau-de-bord-manager.md` §3.2 (D-2, D-6), §3.5.
**Règle** :
1. Le bloc liste, pour la **semaine affichée** (lundi au dimanche ; **semaine en cours** par défaut), les absences **« Validée »** des personnes de l'équipe (RG-GTA-116) qui ont **au moins un jour ouvré** (poids > 0, RG-GTA-55) dans cette semaine. Une absence qui ne couvre que le week-end n'apparaît pas. **Même sélection que le total** de RG-GTA-121 : la liste et le total partent de **la même sélection d'absences validées**, calculée une seule fois ; le total n'est **jamais** obtenu par soustraction d'un type ni d'une liste à l'autre (sinon l'écart révélerait un arrêt maladie).
2. Chaque ligne : « Prénom NOM — **Absent(e)** — JJ/MM au JJ/MM », avec « matin » ou « après-midi » pour une demi-journée, selon RG-GTA-85. Les dates sont **celles de l'absence entière** (une absence à cheval sur deux semaines apparaît dans les deux).
3. **Une ligne par absence** ; tri par date de début puis par nom.
4. **Seules les absences validées** y figurent : « En attente », « Refusée », « Annulée » et « Brouillon » en sont exclues. Une absence validée puis annulée disparaît.
5. Le manager peut passer à la semaine **précédente ou suivante**, entre le 01/01/2026 et le 31/12/2027 (RG-GTA-58), **sans remonter à plus de 12 mois** avant la date de référence (QTR-01, option A recommandée, comme l'historique d'un membre de la ligne, RG-GTA-84) : la plus ancienne semaine consultable est celle qui contient la date du jour moins 12 mois. Au-delà, le bouton est inactif et le serveur **refuse** l'appel direct (« Oups, cette page n'est pas pour toi. »). Le futur reste limité par le 31/12/2027.
6. Le type (CP, RTT, Maladie…), le commentaire, le valideur, le statut, la date de saisie et l'identifiant de la demande ne sont **ni affichés ni envoyés** (RG-GTA-123).
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager). Pas de calendrier d'équipe pour un COLLABORATEUR (QR-21).
**Cas limites** :
- Navigation vers le passé : le 13/01/2027, la plus ancienne semaine consultable est celle du lundi 12/01/2026 (elle contient le 13/01/2026, soit le 13/01/2027 moins 12 mois).
- Le 15/12/2026, la limite de 12 mois (15/12/2025) est antérieure au 01/01/2026 : c'est la borne du calendrier (RG-GTA-58) qui s'applique, la limite des 12 mois n'a pas d'effet avant janvier 2027.
- Absence du vendredi 18/12/2026 au lundi 21/12/2026 : affichée en semaine du 14/12 (vendredi) **et** du 21/12 (lundi).
- Absence du samedi 19/12/2026 au dimanche 20/12/2026 : refusée à la saisie (RG-GTA-56), donc n'existe pas.
- Absence du 28/12/2026 au 05/01/2027 : affichée en semaines du 28/12/2026 **et** du 04/01/2027, avec les dates 28/12 au 05/01.
- Demi-journée : CP du jeudi 24/12/2026 « après-midi » au lundi 28/12/2026 : « Absent(e) — 24/12 après-midi au 28/12 ».
- Freelance 1030 avec une indisponibilité « Autre » validée automatiquement (RG-GTA-64) : « Absent(e) », comme les autres.
- Deux absences de la même personne dans la semaine : deux lignes.
- Aucune absence : « Personne n'est absent(e) cette semaine. »
**Critères d'acceptation** :
- **Étant donné** une RTT de 1010 validée par 1002 pour le vendredi 18/12/2026, **quand** 1002 ouvre le tableau de bord le mardi 15/12/2026, **alors** il lit « Jean ROUSSEL — Absent(e) — 18/12 » dans la semaine du 14/12 **et** le mot « RTT » n'apparaît nulle part.
- **Étant donné** une Maladie de 1004 prise en compte du lundi 14/12/2026 au mardi 15/12/2026, **quand** 1002 ouvre le bloc le 14/12/2026, **alors** il lit « Christophe FONTAINE — Absent(e) — 14/12 au 15/12 » **et** le mot « Maladie » n'apparaît ni à l'écran ni dans la réponse du serveur.
- **Étant donné** un CP de 1004 du 21/12/2026 au 23/12/2026 « En attente », **quand** 1002 passe à la semaine du 21/12, **alors** 1004 n'y figure pas ; **après** « Valider », **alors** il y figure avec « Absent(e) — 21/12 au 23/12 ».
- **Étant donné** ce CP validé puis annulé par 1004 le vendredi 18/12/2026 (RG-GTA-77), **quand** 1002 rouvre la semaine du 21/12, **alors** 1004 n'y figure plus.
- **Étant donné** 1094 avec « Mes équipes », **quand** il ouvre la semaine du 14/12/2026, **alors** il ne voit pas Jean ROUSSEL (1010, équipe de 1002) ; **avec** « Toute ma ligne hiérarchique », **alors** il le voit.
- **Étant donné** une Maladie de 1004 prise en compte du lundi 14/12/2026 au mardi 15/12/2026 (2 j), **quand** 1002 ouvre le 14/12/2026 « Qui est absent cette semaine ? » **et** « Jours d'absence en décembre », **alors** 1004 figure dans la liste **et** son total inclut ces 2 j : la liste et le total reposent sur la même sélection, aucun des deux n'est calculé en retirant la Maladie de l'autre.
- **Étant donné** que nous sommes le 13/01/2027, **quand** 1002 recule semaine après semaine, **alors** la semaine du 12/01/2026 est la dernière affichée ; **quand** il demande directement la semaine du 05/01/2026, **alors** le serveur refuse (« Oups, cette page n'est pas pour toi. ») **et** n'envoie aucune absence.
**Simplification assumée** : navigation passée limitée à 12 mois (QTR-01) ; pas de planning individuel ni d'heures ; semaine en jours ouvrés du calendrier fixe 2026-2027 (S-TB-01).

### RG-GTA-121 — Bloc « Jours d'absence du mois »
**Statut** : Proposée
**Validation** : non validée (questions QTB-03 et QTB-06)
**Source** : CDC §5.4 (« nombre de jours d'absence par collaborateur sur le mois en cours ») ; RG-GTA-51, 52, 54, 55, 85 ; TB-02.
**Règle** :
1. Pour chaque personne de l'équipe (RG-GTA-116), le bloc affiche le **nombre de jours d'absence du mois civil en cours**, **tous types additionnés sans les distinguer**, en jours ouvrés au dixième : « 3 j », « 1,5 j », « 0 j ».
2. **Seules** les absences **« Validée »** comptent.
3. **Seuls les jours compris dans le mois** comptent (option A de QTB-03) : pour chaque jour J du mois couvert par l'absence, on applique la **pondération de RG-GTA-55** (0 pour week-end ou férié, 1 sinon, 0,5 pour la demi-journée de début ou de fin). Le mois **entier** est compté, jours passés **et à venir** (option A de QTB-06).
4. Une personne **sans absence** reste listée avec « 0 j » ; tri par nom puis prénom.
5. Seul le **total** est envoyé par le serveur ; aucun détail par type ni par absence (RG-GTA-123).
6. Une absence validée **annulée** (recrédit, RG-GTA-79) ne compte plus.
7. **Même sélection que la liste** de RG-GTA-120 : le total d'une personne est calculé à partir des **mêmes absences validées** que la liste des absents, **sans** retirer ni ajouter de type (pas de « total hors Maladie »). Une personne qui figure dans la liste du mois avec une absence validée a donc un total supérieur à 0 j si cette absence contient un jour ouvré du mois.
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager).
**Cas limites** :
- Absence à cheval sur deux mois : du lundi 28/12/2026 au mardi 05/01/2027 (6 j au total) = **4 j en décembre**, **2 j en janvier** (01/01 férié).
- Jour férié dans le mois (vendredi 25/12/2026) : 0.
- Demi-journées : CP du jeudi 24/12/2026 « après-midi » au lundi 28/12/2026 « soir » : **1,5 j** en décembre (24/12 = 0,5 ; 28/12 = 1).
- Deux absences validées dans le mois : on additionne.
- Collaborateur à temps partiel (1042, taux 0,8) : même décompte qu'un temps plein (RG-GTA-57).
- Calendrier des fériés corrigé après la validation : le bloc **recalcule** avec le calendrier courant (la « durée décomptée » enregistrée pour le solde n'est pas modifiée).
**Critères d'acceptation** :
- **Étant donné** une RTT validée de 1010 le vendredi 18/12/2026, **quand** 1002 ouvre le tableau de bord le 15/12/2026, **alors** il lit « Jours d'absence en décembre : Christophe FONTAINE 0 j, Julie FONTAINE 0 j, Jean ROUSSEL 1 j ».
- **Étant donné** ce même état, **quand** 1002 valide le CP de 1004 du lundi 21/12/2026 au mercredi 23/12/2026, **alors** la ligne de 1004 passe à **3 j**.
- **Étant donné** une absence validée de 1004 du lundi 28/12/2026 au mardi 05/01/2027, **quand** 1002 ouvre le bloc le 29/12/2026, **alors** 1004 affiche **4 j** ; **quand** il l'ouvre le 05/01/2027, **alors** 1004 affiche **2 j**.
- **Étant donné** une Maladie de 1004 du lundi 14/12/2026 au mardi 15/12/2026 et un CP du 21/12/2026 au 23/12/2026, tous deux validés, **quand** 1002 ouvre le bloc en décembre, **alors** 1004 affiche **5 j** **et** rien n'indique la part de la Maladie.
- **Étant donné** un CP de 1004 « En attente » ou « Refusée » en décembre, **quand** 1002 ouvre le bloc, **alors** ces jours ne sont pas comptés.
- **Étant donné** une Maladie de 1004 prise en compte du lundi 14/12/2026 au mardi 15/12/2026, **quand** 1002 ouvre le 14/12/2026 la liste des absents de la semaine **et** le total de décembre, **alors** 1004 est dans la liste « Absent(e) — 14/12 au 15/12 » **et** son total est 2 j (jamais 0 j avec 1004 dans la liste, ni 2 j avec 1004 absent de la liste).
**Simplification assumée** : décompte en jours ouvrés (pas ouvrables) et calendrier fixe 2026-2027 (S-TB-01) ; pas de comparaison avec le mois précédent.

### RG-GTA-122 — Bloc « Solde moyen de l'équipe » (CP et RTT)
**Statut** : Proposée
**Validation** : non validée (questions QTB-02 et QTR-03)
**Source** : CDC §5.4 ; D-008, D-017, D-021, D-024 ; RG-GTA-27, 43, 50, 57 ; TB-04.
**Règle** :
1. **Population** : les personnes de l'équipe (RG-GTA-116) qui sont **salariées titulaires de CP/RTT** : contrats CDI, CDD et Alternance. Sont **exclus** : freelances (« Non applicable (freelance) »), stagiaires (« Non applicable (stagiaire) »), inactifs, et le **manager lui-même** (option A de QTB-02).
2. **Calcul** : moyenne **simple**, séparément pour CP et pour RTT, des soldes **actuels** de la base. Calculée en **dixièmes de jour entiers**, puis **arrondie au dixième le plus proche, la moitié étant arrondie à l'écart de zéro** (7,05 → 7,1 ; −0,05 → −0,1).
3. Un **solde négatif** est compris dans la moyenne avec son signe (D-017).
4. Les demandes **en attente** ne comptent pas (le solde ne bouge qu'à la validation, RG-GTA-75) ; une validation ou un recrédit modifie la moyenne à l'affichage suivant.
5. **Affichage** : « CP 7,3 j · RTT 3,4 j », avec « (3 salariés ; freelances et stagiaires non comptés) ».
6. Si la population est **vide**, on affiche « Non applicable », **jamais** « 0,0 j ».
7. Le serveur n'envoie que les **deux moyennes** et le nombre de salariés, pas les soldes individuels (déjà visibles sur les fiches, D-017).
8. **Aucun seuil de taille d'équipe** (QTR-03, option A recommandée) : la moyenne est affichée même pour 1 ou 2 salariés, car elle ne révèle rien que le manager ne voit déjà sur les fiches (D-017). De même, **aucun plafond** n'est appliqué à l'affichage des jours d'absence (pas de « 10 j ou plus »). Tout futur indicateur d'équipe qui ne serait pas déjà visible nominativement exigerait un seuil et l'avis de rgpd-securite.
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager).
**Cas limites** :
- Les 13 personnes actives à temps partiel ont toutes un RTT de 0,0 : elles comptent normalement (pas de proratisation, RG-GTA-57).
- Une équipe d'**un seul salarié** : la moyenne est le solde de cette personne (le manager y a déjà droit, D-017).
- Alternants : comptés (CP et RTT existent), leur RTT de 0,0 aussi.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1002 ouvre le tableau de bord le 15/12/2026, **alors** il lit « CP 7,3 j · RTT 3,4 j (3 salariés) » (CP : (13,4 + 1,7 + 6,9) / 3 = 7,33 ; RTT : (2,0 + 6,1 + 2,0) / 3 = 3,37).
- **Étant donné** ce même état, **quand** 1002 valide le CP de 1004 du 21/12/2026 au 23/12/2026 (solde 13,4 → 10,4), **alors** la moyenne CP passe à **6,3 j** ((10,4 + 1,7 + 6,9) / 3 = 6,33) **et** la moyenne RTT reste 3,4 j.
- **Étant donné** le fichier importé, **quand** 1044 ouvre le tableau de bord, **alors** il lit « CP 7,1 j · RTT 4,0 j (2 salariés) » (1056 : 8,3 et 7,9 ; 1058 : 5,8 et 0,0 ; moyennes 7,05 et 3,95 arrondies vers le haut ; 1049 et 1051 freelances exclus).
- **Étant donné** le fichier importé, **quand** 1016 ouvre le tableau de bord, **alors** il lit « CP 13,4 j · RTT 4,3 j (2 salariés) » (1013 : 9,0 et 6,7 ; 1029 : 17,8 et 1,9).
- **Étant donné** le fichier importé, **quand** 1094 ouvre le tableau de bord avec « Mes équipes » (27 personnes dont 2 freelances : 1096 et 1034), **alors** il lit « CP 9,9 j · RTT 3,2 j (25 salariés) » (246,5 / 25 = 9,86 ; 81,0 / 25 = 3,24).
- **Étant donné** une copie du fichier où le `solde_cp` de 1010 vaut `-2.0`, **quand** 1002 ouvre le tableau de bord, **alors** la moyenne CP vaut **4,4 j** ((13,4 + 1,7 − 2,0) / 3 = 4,37).
- **Étant donné** une copie du fichier où la `date_fin_contrat` de 1028 vaut 2026-11-30 (seul salarié actif de 1021, 1030 étant freelance), **quand** 1021 ouvre le tableau de bord le 15/12/2026, **alors** il lit « Solde moyen : Non applicable » **et** pas « 0,0 j ».
- **Étant donné** le fichier importé, **quand** 1077 (équipe d'une seule personne : 1085) ouvre son tableau de bord, **alors** la moyenne est affichée (1 salarié), **pas** « Non applicable », et aucun seuil de taille n'est appliqué.
- **Étant donné** une absence validée de 1004 de 15 jours ouvrés en décembre 2026, **quand** 1002 ouvre « Jours d'absence en décembre », **alors** 1004 affiche la valeur exacte « 15 j » et non « 10 j ou plus ».
**Simplification assumée** : moyenne simple non pondérée par le taux de temps de travail ; soldes réputés en jours ouvrés (S-TB-03).

### RG-GTA-123 — Données de santé et indices indirects : jamais affichés
**Modification du 01/12/2026 (D-151)** : les points 1, 2 et 4 sont **remplacés** pour le TYPE de l'absence, désormais affiché au manager (voir RG-GTA-164). Restent en vigueur : le point 3 (une Maladie « En attente » n'est jamais dans « Demandes à valider »), le point 6 (aucun statut, valideur, identifiant de demande ni date de saisie) et le point 7 (stories et rappels : nombres seulement).
**Statut** : Proposée
**Validation** : non validée (question QTR-02)
**Source** : D-042 (QS-03, QJ-09), D-044, D-051 (Q-06 tranchée) ; `docs/rgpd/tableau-de-bord-manager.md` §3.2 (D-1, D-3), §3.5, R-TB-07 ; RGPD art. 5 §1 c et art. 9 ; `docs/rgpd/absences.md` §3.2 ; RG-GTA-61, 85 ; TB-01, TB-02, TB-05, TB-06.
**Règle** : dans **tout** le tableau de bord (blocs, alertes, stories, rappels, export), pour un manager comme pour un RH_ADMIN en vue manager :
1. une absence s'affiche **« Absent(e) »**, quel que soit son type ; **jamais** le type, le commentaire, le motif de refus ou d'annulation, ni le justificatif ;
2. **aucune** couleur, icône, tri, filtre ou compteur ne distingue un type d'un autre ; pas de compteur « dont maladie » ;
3. une demande de **Maladie** n'est **jamais** dans « Demandes à valider » ni dans les compteurs du manager, même « En attente » ;
4. ces libellés sont **fabriqués par le serveur** : la réponse ne contient **aucun champ « type »** ni code caché (pas seulement un affichage masqué) ;
5. un manager qui tente de prendre en compte ou de refuser une Maladie par appel direct reçoit le message neutre « Oups, cette page n'est pas pour toi. » (et non « Un arrêt maladie ne peut pas être refusé ») ;
6. **champs jamais envoyés** : dans les réponses des blocs « absents de la semaine » et « jours d'absence du mois » (et des exports), le serveur n'envoie **aucune date de saisie, aucun identifiant de demande, aucun statut, aucun valideur**, en plus du type, du commentaire et du motif (ils permettraient de deviner par élimination qu'une absence jamais validée est une maladie) ; chaque ligne ne contient que : nom, prénom, libellé « Absent(e) », dates de début et de fin, matin / après-midi (absents) ou total de jours (mois) ;
7. **stories, rappels et notifications** (QTR-02, option A recommandée) : **nombres seulement**, jamais de **nom** ni de **solde** (pas de « Solde négatif : Jean ROUSSEL »), jamais la liste des absents ; le détail n'est visible que dans le tableau de bord, après connexion (une notification peut s'afficher sur un écran verrouillé). Même règle pour le titre de l'onglet et les exports.
**Ce que le manager voit malgré tout** : le **nombre de jours d'absence du mois** tous types confondus (CDC §5.4) et les dates d'absence. C'est le besoin d'organisation (savoir que la personne est absente et jusqu'à quand), pas le motif.
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager).
**Cas limites** :
- Absence de type Maladie « Prise en compte » : même libellé et même apparence qu'un CP validé.
- L'absence d'un freelance (« Autre » validée automatiquement) : « Absent(e) ».
- Un RH_ADMIN voit le type dans sa **Vue RH** (journal, fiche), jamais dans sa vue manager.
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 du 14/12/2026 au 15/12/2026 prise en compte par 1091, **quand** 1002 ouvre son tableau de bord le 14/12/2026 **et** qu'on inspecte la réponse du serveur, **alors** on lit « Absent(e) », aucun champ « type » n'existe, et le mot « Maladie » n'apparaît nulle part.
- **Étant donné** la même situation, **quand** 1002 consulte « Jours d'absence en décembre », **alors** 1004 affiche 2 j **sans** aucune mention du type.
- **Étant donné** une Maladie de 1004 « En attente », **quand** 1002 appelle directement le service de prise en compte, **alors** il reçoit « Oups, cette page n'est pas pour toi. » **et** la demande reste « En attente ».
- **Étant donné** une Maladie de 1004 prise en compte le 16/12/2026 pour le lundi 14/12/2026 (déclarée après coup) et un CP de 1009 validé, **quand** 1002 ouvre « Qui est absent cette semaine ? » et « Jours d'absence en décembre » et qu'on inspecte la réponse du serveur, **alors** chaque ligne ne contient que nom, prénom, « Absent(e) », dates (ou total de jours) **et** aucun champ de date de saisie, d'identifiant de demande, de statut ni de valideur n'existe.
- **Étant donné** une copie du fichier où le `solde_cp` de 1010 vaut `-2.0` et 2 demandes en attente chez 1002, **quand** 1002 reçoit la story ou le rappel de l'accueil, **alors** il lit « 2 demandes à traiter » **et** ni « Jean ROUSSEL » ni « −2,0 j » n'apparaissent dans la story, le rappel, la notification, le titre de l'onglet ou l'export ; l'alerte nominative reste visible dans le tableau de bord seulement.
**Simplification assumée** : aucune (c'est un choix de protection des données, à valoriser en soutenance).

### RG-GTA-124 — Équipe vide et blocs sans donnée
**Statut** : Proposée
**Source** : RG-GTA-95 (point 3) ; D-024 ; RG-GTA-26.
**Règle** :
1. Un **MANAGER** dont la ligne ne contient **aucune personne active** garde sa vue manager (RG-GTA-95) ; l'écran affiche seulement « Aucun collaborateur dans ton équipe pour le moment. », **sans** blocs à zéro ni moyenne.
2. Un **RH_ADMIN** sans subordonné actif n'a **pas** de vue manager (RG-GTA-95) : le tableau de bord n'existe pas pour lui.
3. Équipe non vide mais **bloc sans donnée** : « Aucune demande à valider pour le moment. » ; « Personne n'est absent(e) cette semaine. » ; « Non applicable » pour le solde moyen (RG-GTA-122).
**Rôles concernés** : MANAGER, RH_ADMIN.
**Cas limites** :
- L'équipe se vide en cours de session (dernière personne qui devient inactive) : au prochain affichage, message de l'équipe vide (RG-GTA-99).
- Une personne en vue manager, sans équipe mais avec des demandes en attente : impossible, car une demande « En attente » d'un inactif est annulée (RG-GTA-82).
**Critères d'acceptation** :
- **Étant donné** une copie du fichier où la `date_fin_contrat` de 1099 (seul subordonné de 1096) vaut 2026-10-31, importée le 30/11/2026, **quand** 1096 se connecte, **alors** sa « Vue manager » est proposée **et** affiche « Aucun collaborateur dans ton équipe pour le moment. » sans autre bloc.
- **Étant donné** le fichier conforme importé, **quand** 1002 ouvre son tableau de bord un jour sans absence validée dans la semaine, **alors** le bloc affiche « Personne n'est absent(e) cette semaine. ».
**Simplification assumée** : aucune.

### RG-GTA-125 — Export des tableaux « absents de la semaine » et « jours d'absence du mois »
**Statut** : Proposée
**Source** : D-053 (d), D-059 ; RG-GTA-104 à 109 (en particulier 104, 105, 106, 108, 109).
**Règle** : les blocs « Qui est absent cette semaine ? » et « Jours d'absence du mois » portent chacun un bouton « Exporter en Excel », **sans variante** par rapport à RG-GTA-104 à 109 :
1. L'export reprend **la semaine ou le mois affiché** et le **périmètre** choisi (RG-GTA-115), avec le contenu **recalculé par le serveur** au moment de l'export.
2. **Colonnes** : absents de la semaine = nom, prénom, « Absent(e) », date de début, date de fin, matin / après-midi ; jours d'absence = nom, prénom, nombre de jours. **Jamais** de type, de motif, de commentaire (RG-GTA-123).
3. Le tableau « jours d'absence » exporte aussi les personnes à **0 j** (comme à l'écran).
4. Les blocs « Demandes à valider », « Solde moyen » et « Effectif » **ne sont pas exportables** (RG-GTA-104).
5. Noms de fichier : `sirh_absents-semaine_AAAA-MM-JJ_HHhMM.xlsx` et `sirh_jours-absence-mois_AAAA-MM-JJ_HHhMM.xlsx` ; chaque export réussi ou refusé est tracé (RG-GTA-108, 109).
**Rôles concernés** : MANAGER, RH_ADMIN (vue manager). Pas pour le COLLABORATEUR.
**Cas limites** :
- Tableau vide : bouton inactif ; appel direct refusé « Aucune ligne à exporter » (RG-GTA-104).
- Export en « Vue collaborateur » : pas de bouton, appel direct refusé.
**Critères d'acceptation** :
- **Étant donné** 1002 en vue manager le 15/12/2026 à 09 h 05 avec la semaine du 14/12 affichée, **quand** il exporte « Jours d'absence du mois », **alors** le fichier `sirh_jours-absence-mois_2026-12-15_09h05.xlsx` contient l'en-tête et **3** lignes (1004 : 0 ; 1009 : 0 ; 1010 : 1 si la RTT du 18/12 est validée) **et** aucune colonne « type ».
- **Étant donné** une Maladie de 1004 prise en compte du 14/12/2026 au 15/12/2026, **quand** 1002 exporte « Qui est absent cette semaine ? » le 14/12/2026, **alors** la ligne « FONTAINE Christophe — Absent(e) — 14/12/2026 — 15/12/2026 » existe **et** « Maladie » n'apparaît dans aucune cellule.
- **Étant donné** 1004 (COLLABORATEUR), **quand** il appelle directement l'export du tableau de bord, **alors** il est refusé et aucun fichier n'est fourni.
**Simplification assumée** : 2 tableaux exportables seulement (S-RX-06 de RG-GTA-104).

### RG-GTA-126 — Calcul par le serveur, date de référence et cohérence entre blocs
**Statut** : Proposée
**Source** : CDC §5.1 (droits côté serveur) ; D-014 ; D-042 (QJ-10) ; RG-GTA-26, 55, 98, 99 ; TB-06.
**Règle** :
1. **Tout** est calculé par le serveur, avec les droits de la personne connectée, à **chaque affichage** et après chaque action (Valider, Refuser). Aucun bloc n'est calculé dans le navigateur, aucune table d'absence n'est lue directement par le manager.
2. **Date de référence** = date du jour à Paris, appliquée à la fois au statut actif/inactif, à la semaine et au mois en cours.
3. **Cohérence** : le compteur de la bannière, celui du menu, celui des stories ou rappels et la longueur de la liste « Demandes à valider » sont **le même nombre**. Une personne absente de l'effectif est absente de **tous** les autres blocs.
4. Pas de mise à jour « en direct » : les chiffres se mettent à jour à l'action de la personne ou au rechargement de la page.
5. Rien n'est mémorisé d'une session à l'autre (périmètre, semaine affichée, D-042 QJ-10).
**Rôles concernés** : système ; MANAGER, RH_ADMIN.
**Cas limites** :
- Le manager garde sa page ouverte au passage minuit : les chiffres ne changent qu'au rechargement.
- Une validation faite par un autre valideur (délégation, RG-GTA-80) : la carte disparaît au prochain affichage, avec « Cette demande a déjà été traitée par … le … » si le manager clique entre-temps.
**Critères d'acceptation** :
- **Étant donné** 2 demandes en attente chez 1002 (1004 et 1009), **quand** il ouvre son tableau de bord, **alors** la bannière, le menu « Absences et congés (2) » et la liste indiquent tous **2**.
- **Étant donné** le même état, **quand** 1002 valide la demande de 1004, **alors** bannière, menu et liste indiquent **1** sans recharger l'application.
- **Étant donné** 1002 qui envoie un appel direct au service d'un bloc en glissant un identifiant de personne qui n'est pas dans sa ligne (1031), **quand** le serveur répond, **alors** il refuse et n'envoie aucune donnée de 1031.
**Simplification assumée** : pas de temps réel (S-TB-06).

### RG-GTA-127 — Tableau de bord du RH_ADMIN (conditionnel)
**Statut** : Remplacée
**Validation** : 21/11/2026
**Remplacement** : par la suite RG-TBRH-01 à 16 (`docs/regles/tableau-de-bord-rh.md`, décisions D-103 et D-104, Q-TBRH-03 option A). Il n'y a **pas** de tableau nominatif filtrable par service pour le RH_ADMIN : la Vue RH affiche six cartes de chiffres agrégés (seuil d'anonymat de 5, aucun type d'absence, aucun export), dans le bloc « Où en est l'entreprise ? » de l'accueil. Le texte ci-dessous est conservé pour mémoire et **ne s'applique plus**. Ancien statut : Proposée (conditionnelle à QTB-04).
**Source** : CDC §5.4 (titre : « tableau de bord manager ») ; RG-GTA-95, 96 ; TB-01 à TB-04.
**Règle** (option A) : la **Vue RH** d'un RH_ADMIN affiche les mêmes blocs que RG-GTA-119 à 122, sur **toute l'entreprise active** (73 personnes dans le fichier remis) avec un **filtre par service**, sans les inactifs (D-024). « Demandes à valider » = celles dont il est valideur au titre de RH désigné ou délégué (RG-GTA-73, 80) ou de manager direct. Toutes les règles de **santé** (RG-GTA-123) s'appliquent **de la même façon** : un RH_ADMIN voit le type d'une absence dans le journal et la fiche, pas dans ces blocs. La Maladie y est prise en compte depuis « Demandes à valider ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Option B : pas de tableau de bord RH ; le RH_ADMIN se sert de la liste des collaborateurs et du journal ; limite à écrire dans le README.
- Solde moyen de toute l'entreprise : mêmes exclusions que RG-GTA-122 (freelances, stagiaires, inactifs), **et** le RH_ADMIN lui-même n'est pas exclu (il n'a pas de « manager » dans ce périmètre) : à confirmer avec QTB-04.
**Critères d'acceptation** (option A) :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre sa « Vue RH » le 15/12/2026, **alors** l'effectif affiche **73 personnes** ; **quand** elle filtre le service « RH », **alors** il affiche **7**.
- **Étant donné** une Maladie de 1004 « En attente », **quand** 1091 ouvre sa « Vue RH », **alors** la carte de cette demande est dans « Demandes à valider » avec « Prendre en compte » **et** pas de bouton « Refuser ».
**Simplification assumée** : aucune si option A ; limite documentée si option B (S-TB-07).

### RG-GTA-128 — Équipes réelles du fichier remis (jeu de référence des tests)
**Statut** : Proposée
**Source** : `docs/donnees/collaborateurs.csv` ; RG-GTA-24, 26, 72 ; D-013 (1038 et 1100 non importées).
**Règle** : sur le fichier conforme importé le 30/11/2026 et consulté le 15/12/2026, les tableaux de bord des **15 managers actifs** (profil MANAGER) ont les effectifs suivants. Les personnes **inactives** (contrat échu), non importées ou **freelances** sont signalées. **Seul 1094 a une ligne plus large que son équipe directe** (les autres subordonnés ne managent personne).

| Manager | Équipe active (effectif) | Exclus ou particularités | Salariés pour les soldes |
|---|---|---|---|
| **1002** FRANCOIS Adrien (RH) | 1004, 1009, 1010 (**3**) | 1008, 1011 inactifs ; valideur de ces 3 | 3 |
| **1016** DAVID Valérie (IT) | 1013, 1029 (**2**) | 1026 inactif | 2 |
| **1021** MORIN Emmanuel (IT, alternant) | 1028, 1030 (**2**) | 1030 freelance ; 1017, 1019 inactifs | 1 |
| **1024** LACROIX Nicolas (IT, temps partiel) | 1018, 1020, 1022, 1023, 1025 (**5**) | 1027 inactif | 5 |
| **1039** MORIN Fabrice (COMPTA) | 1032, 1033, 1037 (**3**) | 1040 inactif ; 1038 non importée | 3 |
| **1043** GARCIA Alice (VENTES) | 1048, 1052, 1055, 1057, 1060 (**5**) | 1041 inactif | 5 |
| **1044** BLANC Pierre (VENTES, temps partiel) | 1049, 1051, 1056, 1058 (**4**) | 1049, 1051 freelances ; 1050, 1053 inactifs | 2 |
| **1046** BERTRAND Olivier (VENTES) | 1042, 1045, 1047 (**3**) | 1054, 1059 inactifs | 3 |
| **1064** NOEL Marie (LOG) | 1062, 1068, 1070 (**3**) | 1062 freelance | 2 |
| **1065** LAMBERT Sophie (LOG, alternante) | 1067, 1073, 1075 (**3**) | 1063 inactif | 3 |
| **1076** LECOMTE Pierre (MKT) | 1079, 1080, 1083, 1084 (**4**) | 1081, 1082 inactifs | 4 |
| **1077** DURAND Camille (MKT) | 1085 (**1**) | 1078 inactif | 1 |
| **1096** MATHIEU Maxime (ACHAT, **freelance**) | 1099 (**1**) | valideur de 1099 (risque signalé, RG-GTA-72) | 1 |
| **1098** MULLER Emmanuel (ACHAT) | 1097 (**1**) | 1100 non importée (e-mail en double) | 1 |
| **1094** PERRIN Francois (DIR) | « Mes équipes » **27** ; « Toute ma ligne » **67** | 27 = 15 directs actifs (dont 1096 freelance) + 12 remontés (dont 1034 freelance) ; remontés via 1006 (1001, 1003), 1007 (1005), 1035 (1031, 1034, 1036), 1061 (1069, 1071, 1072, 1074), 1089 (1088, 1090) ; les 40 autres de la ligne sont les équipes des 14 autres managers directs | **25** (équipe) ; **61** (ligne : 6 freelances exclus) |

Les 5 managers **inactifs** (1006, 1007, 1035, 1061, 1089) n'ont pas de tableau de bord ; les 5 RH_ADMIN actifs (1014, 1015, 1091, 1093, 1095) n'ont **aucun subordonné** : pas de vue manager (RG-GTA-95). Vérification : 15 + 12 + 40 = 67 ; 73 actifs − 6 personnes hors ligne de 1094 (1091, 1093, 1095, 1014, 1015, et 1094 lui-même) = 67.
**Rôles concernés** : testeur-qa, développeur (données de test).
**Cas limites** :
- 1030 et 1099 : un freelance ou un salarié managé par un freelance ou un alternant ; le tableau de bord de 1021 et de 1096 doit fonctionner normalement.
- Un RH_ADMIN en vue manager n'existe pas dans le fichier : le tester sur une copie (voir RG-GTA-95).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** chacun des 15 managers ouvre son tableau de bord le 15/12/2026, **alors** son effectif correspond au tableau ci-dessus.
- **Étant donné** le même import, **quand** 1098 ouvre son tableau de bord, **alors** 1100 n'apparaît pas (non importée) **et** l'effectif vaut 1.
**Simplification assumée** : aucune.

### RG-GTA-129 — Démonstration : étapes 3 et 4 du scénario 5.5 vues du tableau de bord
**Statut** : Proposée
**Source** : CDC §5.5 (étapes 3 et 4) ; RG-GTA-75, 87 ; D-046 (3).
**Règle** : dans le déroulé de RG-GTA-87 :
1. **Étape 3** : dès que 1004 a envoyé son CP, 1002 se connecte et voit **sur son tableau de bord**, sans clic, la carte « Christophe FONTAINE · Congés payés · lun. 21/12 → mer. 23/12/2026 · 3 jours ouvrés · Solde CP 13,4 j → 10,4 j après validation » avec les boutons « Refuser » et « Valider », et la bannière avec le nombre de demandes.
2. **Étape 4** : après « Valider », le solde de 1004 vaut 10,4 j, la carte disparaît, et 1004 apparaît **« Absent(e) » du 21/12 au 23/12** dans la semaine du 21/12 ainsi que « 3 j » dans « Jours d'absence en décembre ».
3. **Soutenance du 13/01/2027** : même scénario avec un CP du lundi 01/02/2027 au mercredi 03/02/2027, et les données préparées (1010 : RTT validée le vendredi 15/01/2027 ; 1009 : CP « En attente » du lundi 08/02/2027 au mardi 09/02/2027 avec alerte de solde insuffisant).
**Rôles concernés** : MANAGER (1002), COLLABORATEUR (1004), testeur-qa.
**Cas limites** :
- Si le CP 21–23/12/2026 est conservé pour la soutenance (option A de QA-15), le solde de départ est 10,4 j, et la moyenne CP de l'équipe de 1002 est 6,3 j avant le nouveau CP, puis 5,3 j après sa validation ((7,4 + 1,7 + 6,9) / 3 = 5,33).
**Critères d'acceptation** :
- **Étant donné** 1004 qui envoie un CP du lundi 21/12/2026 au mercredi 23/12/2026, **quand** 1002 se connecte le 15/12/2026, **alors** la carte de 1004 est visible sur son tableau de bord avec « 3 jours ouvrés » et « 13,4 j → 10,4 j ».
- **Étant donné** cette demande, **quand** 1002 clique sur « Valider », **alors** le solde de 1004 vaut 10,4 j **et** la ligne de 1004 dans « Jours d'absence en décembre » vaut 3 j.
- **Étant donné** le 13/01/2027, 1010 avec une RTT validée le vendredi 15/01/2027, **quand** 1002 ouvre le tableau de bord le 13/01/2027, **alors** il lit « Jean ROUSSEL — Absent(e) — 15/01 » **et** « Jours d'absence en janvier : Jean ROUSSEL 1 j ».
**Simplification assumée** : aucune.

---

## Questions à trancher par l'équipe

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QTB-01** | **Périmètre par défaut** des blocs absents, jours d'absence, solde moyen, effectif (le plafond reste la ligne complète, D-006) | A. Par défaut **« Mes équipes »** (personnes dont il est valideur) avec un filtre « Toute ma ligne hiérarchique » ; B. **Toute la ligne d'office** (1094 verrait 67 personnes, donc 67 lignes de « jours d'absence ») ; C. Subordonnés **directs** seulement | **A**. Lisible pour 1094 (27 au lieu de 67), cohérent avec la liste « Demandes à valider », et D-006 est respecté puisque la ligne entière reste à un clic. Coût de B : même règle avec un défaut différent, sans effet sur les tests autres que l'effectif de 1094. **Seul 1094 est concerné** dans le fichier remis. |
| **QTB-02** | **Qui entre dans le solde moyen** | A. Salariés actifs CDI, CDD, alternance, **sans le manager**, moyenne simple au dixième ; B. Idem, manager compris | **A**. Le manager pilote son équipe, pas son propre solde ; freelances et stagiaires exclus (D-008, D-021). Décide aussi de RG-GTA-117. |
| **QTB-03** | **Jours d'absence du mois** : quels jours compter | A. Seulement les jours ouvrés **dans le mois** (28/12/2026 → 05/01/2027 : 4 j en décembre, 2 j en janvier) ; B. Les absences **commencées** dans le mois, durée entière (6 j en décembre, 0 en janvier) | **A**. Juste et explicable ; B gonfle décembre et masque janvier. |
| **QTB-04** | Le **RH_ADMIN** a-t-il un tableau de bord ? | A. Oui, mêmes blocs sur toute l'entreprise avec filtre par service (RG-GTA-127) ; B. Non (le CDC dit « tableau de bord manager ») | **A si le temps le permet après le 11/12/2026, sinon B** avec limite documentée. Le CDC ne l'exige pas ; la priorité est le tableau du manager (GTA > module). |
| **QTB-05** | **Relance** d'une demande non traitée | A. Pas de relance ; B. Badge « en attente depuis plus de 5 jours ouvrés » | **A** pour le 15/12, **B** en S8 si le temps le permet. |
| **QTB-06** (nouvelle) | « Mois en cours » : **tout le mois** ou **jusqu'à aujourd'hui** ? | A. Mois entier, jours passés et à venir (« planning du mois ») ; B. Du 1er du mois jusqu'à la date du jour (« absences déjà prises ») | **A**. Le CDC demande un indicateur « sur le mois en cours » pour piloter l'équipe, donc les absences à venir comptent ; le libellé « Jours d'absence en décembre » le dit. |
| **QTB-07** (nouvelle) | Le **manager** figure-t-il dans les blocs absents, jours d'absence et effectif ? | A. Non, seulement dans ses propres écrans (« Mes absences ») ; B. Oui, comme membre de sa ligne (D-006) | **A**. Cohérent avec QTB-02 ; il connaît ses propres absences ; évite de mélanger équipe et manager dans un bloc. |
| **QTB-08** (nouvelle) | **Solde négatif** (D-017) : comment le montrer dans le tableau de bord ? | A. Une ligne d'alerte **nominative** (« Solde négatif : Jean ROUSSEL, CP −2,0 j ») en haut ; B. Seulement dans la moyenne et sur la fiche | **A**. D-017 demande la visibilité dans le tableau de bord ; une alerte est plus utile qu'une moyenne ; le manager a déjà accès à cette valeur. |
| **QTB-09** (nouvelle) | **Vue « Mois » en calendrier** (le bouton « Semaine / Mois » de la maquette A-05) et navigation entre mois | A. Seulement la **semaine** + l'indicateur « Jours d'absence du mois » exigés par le CDC (mois en cours seulement) ; B. Ajouter une vue calendrier du mois, mêmes données et mêmes règles que RG-GTA-120 | **A** pour le 15/12 ; **B** en S8 si le temps le permet. Le CDC n'exige que la vue hebdomadaire ; le calendrier mensuel est du confort. |
| **QTR-01** (rgpd-securite) | **Navigation vers le passé** dans « Qui est absent cette semaine ? » | A. Limitée à **12 mois** (RG-GTA-120) ; B. Jusqu'au 01/01/2026 | **A** : pas d'utilité de pilotage à reconstituer plus d'un an d'absences. Sans effet avant janvier 2027. |
| **QTR-02** (rgpd-securite) | **Stories, rappels, notifications** : nom ou solde ? | A. **Nombres seulement** (RG-GTA-123) ; B. Mêmes alertes que le tableau de bord | **A** : une notification s'affiche sur un écran verrouillé. |
| **QTR-03** (rgpd-securite) | **Seuil de taille d'équipe** ou plafond d'affichage | A. Aucun (RG-GTA-122) ; B. Seuil de 3 salariés pour le solde moyen | **A** : B ne protège rien (soldes déjà visibles) et supprimerait l'indicateur pour 7 managers sur 15. |

## Simplifications assumées (à reprendre dans `simplifications.md`, le README et le rapport)

| N° | Simplification | Article de référence | Règles |
|---|---|---|---|
| S-TB-01 | Les jours d'absence (semaine, mois) sont des **jours ouvrés** sur un calendrier **fixe 2026-2027** (11 fériés nationaux, Alsace-Moselle exclue, Pentecôte chômée). | C. trav., art. L3141-3 (ouvrables) ; L3133-1 | RG-GTA-120, 121 |
| S-TB-02 | **Pas de relance** d'une demande non traitée ; seule la date de la plus ancienne est affichée. | — | RG-GTA-118 |
| S-TB-03 | Le solde moyen est une **moyenne simple** des soldes actuels, **sans pondération** par le taux de temps de travail, sans solde prévisionnel, sans N-1. | C. trav., art. L3123-5 (mêmes droits à temps partiel) | RG-GTA-122 |
| S-TB-04 | **Effectif** réduit à un décompte ; pas de taux d'absentéisme, pas de statistiques par service pour le manager. | — | RG-GTA-117 |
| S-TB-05 | **Pas de validation groupée** ; un seul niveau de validation. | — | RG-GTA-119 |
| S-TB-06 | Pas de **mise à jour en direct** : les chiffres changent à l'action ou au rechargement. | — | RG-GTA-126 |
| S-TB-07 | Tableau de bord du **RH_ADMIN** limité ou absent (selon QTB-04). | — | RG-GTA-127 |

## Points à transmettre

**À rgpd-securite** (compléter TB-01 à TB-06 de la matrice, partie 6) :
1. Confirmer le **périmètre** de lecture : plafond = ligne hiérarchique, jamais d'inactif, jamais le manager lui-même dans les indicateurs (QTB-07), et le test d'appel direct avec l'identifiant d'une personne hors ligne (RG-GTA-115, 126).
2. **Jours d'absence du mois** : le total par personne inclut les Maladies (CDC §5.4). Un total élevé peut laisser deviner un arrêt : accepter ce risque résiduel ou limiter (par exemple plafonner l'affichage) ? À écrire dans la section RGPD.
3. **Solde moyen** sur une équipe d'**une seule personne** (1021, 1077, 1096, 1098) : la moyenne égale son solde ; acceptable puisque le manager voit déjà le solde (D-017) ?
4. **Alerte « solde négatif »** nominative (QTB-08) : donnée déjà visible du manager (D-017), à confirmer.
5. **Export** : revérifier que les 2 tableaux du tableau de bord n'ont aucune colonne de type et que le périmètre est celui de la vue active (RG-GTA-125).

**À ux-ui** (maquette A-05 à compléter) :
1. Messages proposés (tutoiement, à valider) : « Aucun collaborateur dans ton équipe pour le moment. » ; « Aucune demande à valider pour le moment. » ; « Personne n'est absent(e) cette semaine. » ; « Solde moyen : non applicable. » ; « Solde négatif : Prénom NOM, CP −2,0 j » ; « Oups, cette page n'est pas pour toi. ».
2. Bloc **effectif** (nouveau, RG-GTA-117) et filtre **« Mes équipes / Toute ma ligne »** (RG-GTA-115), absents de la maquette actuelle ; le filtre n'est **pas proposé** si les deux périmètres sont identiques.
3. « Jours d'absence » pour 1094 : jusqu'à 67 lignes en « Toute ma ligne » ; prévoir pagination ou défilement sur téléphone (D-035).
4. Le bouton « Semaine / Mois » de la maquette dépend de QTB-09.
5. **Même apparence pour tous les types** d'absence (couleur, icône) dans les absents et les stories.

**À l'orchestrateur** : consigner QTB-01 à QTB-09 dans `docs/decisions.md` (questions ouvertes) ; mettre à jour `process-par-module.md` §1d pour renvoyer vers ce fichier ; ajouter S-TB-01 à S-TB-07 dans `simplifications.md`.
