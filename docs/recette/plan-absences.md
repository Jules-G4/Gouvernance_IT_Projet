# Plan de recette — Absences et congés (socle GTA)

Rédigé par testeur-qa le 18/11/2026. Lot livré : commits 0d54d4f à ddf8bcf (migrations `20261119000001_absences.sql` et `20261119000002_absences_valideurs_connus.sql`, services `src/lib/absences/`, écrans A-01 à A-16).
Règles : RG-GTA-50 à 87 (`docs/regles/gta.md`) et simplifications S-ABS-01 à 16. Droits : `docs/rgpd/absences.md` et matrice `docs/rgpd/matrice-droits.md` (parties 5 et 6, CT-ABS-01 à 33). Maquette : `docs/maquettes/absences.md`. Décisions : D-029 à D-036, D-049, D-051. Scénario 5.5 du CDC (étapes 2 à 5 ici ; l'étape 1, l'import, est dans le plan de l'import).

**Statut du plan** : à jouer **par l'équipe, en ligne** (https://gouvernance-it-projet.vercel.app). Le testeur-qa n'a ni URL publique ni Supabase dans son environnement. Ce qui a été vérifié sans la version en ligne est dans `docs/recette/pv-absences-local.md` (à lire avant : il liste les 3 anomalies ANO-A-01 à 03 qui doivent être corrigées ou arbitrées avant de rejouer).

## 0. Avant de commencer

1. **Appliquer sur Supabase, dans l'ordre** : `20261119000001_absences.sql` puis `20261119000002_absences_valideurs_connus.sql`. Sans elles, toutes les pages d'absences affichent l'erreur de chargement. Vérifier que la version déployée sur Vercel contient les commits jusqu'à `ddf8bcf` (ou plus récents, à noter dans le procès-verbal).
2. Les 100 lignes du CSV conforme sont chargées (98 importées, 73 actifs). Mot de passe commun : README §2. Adresses : initiale du prénom, point, nom, `@entreprise.fr` (liste en §1). **Le README §2 ne contient pas encore ces adresses (ANO-A-08)** : les prendre en §1.
3. **Jouer chaque série deux fois** : ordinateur (13 pouces, environ 1280 px) et **téléphone 390 px** (navigateur en mode appareil, ou vrai téléphone sur un autre réseau). La recette de la version en ligne doit aussi être faite **depuis un autre réseau** que celui des développeurs, **sans être connecté à l'outil d'IA**. Sous 1024 px la barre de navigation passe en bas de l'écran.
4. **Les soldes bougent vraiment.** Tout ce qui est validé pendant la recette modifie les soldes de la base de démonstration. Règle : **la série L (remise en état) est obligatoire** ; 1004 n'est utilisé que pour le scénario 5.5 (série A), les autres essais se font sur 1010, 1009, 1062 (RG-GTA-87, option A de QA-15 : « jamais sur 1004 »). Le journal conserve les traces, même après annulation (non supprimable) : c'est normal.
5. **Dates** : le jour de test, noté **J**, est la date réelle. Les dates écrites en dur (21/12/2026, 01/02/2027…) sont toutes **après J** tant que la recette est jouée avant le 15/12/2026. Si une date écrite est déjà passée, la décaler en gardant la même forme (jours de semaine et fériés identiques) et le noter. « Dernier jour ouvré avant J » : le jour ouvré précédent, hors férié.
6. Noter pour chaque pas : OK / KO, heure, compte, appareil. Captures sans donnée réelle (tout est fictif). **Messages** : les libellés écrits ici sont ceux des règles ; l'application peut les **prolonger d'une phrase d'aide** (ex. « …dans le passé. Choisis une date à partir d'aujourd'hui… ») ou tourner légèrement la fin (délégation : « Tu ne peux déléguer qu'à une autre personne RH_ADMIN active »). C'est OK tant que le début du message et le sens sont les mêmes ; un écart de sens est une anomalie mineure.
7. **Comment faire un « appel direct »** (séries J et G) :
   - *Application (actions du serveur)* : ouvrir les outils de développement du navigateur (F12) › onglet Réseau, faire l'action normalement une fois (ex. clic sur « Envoyer »), clic droit sur la requête POST › « Copier comme cURL » (ou « Copier comme fetch »), puis **rejouer en modifiant le contenu** (identifiant, durée, statut, demandeur…). La requête contient la session de la personne connectée. Le contenu est une liste de valeurs ; adapter à ce qui est copié.
   - *Base (Supabase)* : avec l'adresse du projet et la clé publique (`sb_publishable_…`, visible dans les fichiers de la page, ce n'est pas un secret), obtenir la session d'une personne : `curl -s -X POST "$SUPABASE_URL/auth/v1/token?grant_type=password" -H "apikey: $CLE_PUBLIQUE" -H "Content-Type: application/json" -d '{"email":"<adresse>","password":"<mot de passe du README>"}'` ; relever `access_token`, puis `curl -s "$SUPABASE_URL/rest/v1/<table>?select=*" -H "apikey: $CLE_PUBLIQUE" -H "Authorization: Bearer $ACCESS_TOKEN"`. **Ne jamais écrire le mot de passe, ni un jeton, ni la clé `service_role` dans le dépôt, un message ou une capture.**
   - Pour chaque refus : vérifier **aussi** que le statut est inchangé, que les soldes sont inchangés et que la réponse ne contient aucune donnée.

## 1. Comptes de test

| Compte | Adresse | Rôle | Situation (fichier conforme) | Sert à |
|---|---|---|---|---|
| **1004** FONTAINE Christophe | `c.fontaine@entreprise.fr` | COLLABORATEUR, RH, temps plein | CP 13,4 j ; RTT 2,0 j ; valideur 1002 | Scénario 5.5 |
| **1002** FRANCOIS Adrien | `a.francois@entreprise.fr` | MANAGER (équipe 1004, 1009, 1010 ; 1008 et 1011 inactifs) | CP 8,4 j ; son valideur est 1094 | Validation, refus, droits manager |
| **1091** LEFEVRE Isabelle | `i.lefevre@entreprise.fr` | RH_ADMIN, DIR | désignée RH, COMPTA, JUR, LOG ; son valideur est 1014 | Maladie, annulation RH, délégation, journal |
| **1009** FONTAINE Julie | `j.fontaine@entreprise.fr` | COLLABORATEUR, RH | CP **1,7 j** ; RTT 6,1 j ; valideur 1002 | Alerte et refus de solde, refus motivé |
| **1010** ROUSSEL Jean | `j.roussel@entreprise.fr` | COLLABORATEUR, RH | CP 6,9 j ; RTT 2,0 j ; valideur 1002 | Saisie, calculs, Maladie, annulation |
| **1062** GARCIA Francois | `f.garcia@entreprise.fr` | COLLABORATEUR, **freelance** (LOG) | soldes « non applicable » | Types, indisponibilité |

Comptes complémentaires : **1094** PERRIN Francois (`f.perrin@entreprise.fr`, MANAGER rang N+2, DG, valideur de 1001 et de 1002) ; **1093** DURAND Sebastien (`s.durand@entreprise.fr`, RH_ADMIN, désigné IT et MKT, délégataire) ; **1014** VINCENT Maxime (`m.vincent@entreprise.fr`, RH_ADMIN, désigné DIR) ; **1015** HENRY Claire (`c.henry@entreprise.fr`, RH_ADMIN freelance, jamais désignée ni délégataire) ; **1001** MEYER Sophie (`s.meyer@entreprise.fr`, valideur 1094 car 1006 est inactif) ; **1005** BARON Thierry (`t.baron@entreprise.fr`, hors ligne de 1002) ; **1042** MORIN Julie (`j.morin@entreprise.fr`, temps partiel 0,8, CP 6,0 j) ; **1003** DUBOIS Patrick (`p.dubois@entreprise.fr`, taux 0,5, CP 19,3 j) ; **1008** NOEL Jean (`j.noel@entreprise.fr`, **inactif**, connexion impossible, D-004).

**Réservation des dates** (pour que les essais ne se chevauchent pas) : 1004 : 21 au 23/12/2026 seulement. 1010 : voir les séries (janvier et février 2027). 1009 : 04/01 au 05/01/2027, 08/02, 10/02 et 11/02/2027. 1062 : 14 au 15/12/2026.

**Non jouable sur la base en ligne** (exige un réimport d'un fichier modifié, donc une modification de la base de démonstration) : RG-GTA-60 stagiaire 1081, RG-GTA-66 (1054, CDD au 31/12/2026), RG-GTA-81 (changement de manager de 1004), RG-GTA-82 (contrat échu), CT-ABS-24 et CT-ABS-30. Ces cas sont couverts par les tests automatisés (voir le procès-verbal). À rejouer **seulement sur une base de test séparée**, jamais sur la base de démonstration.

## 2. Pas à jouer en ligne

Légende : **PC** = ordinateur, **T** = téléphone 390 px. « Réf » : règle, critère ou cas couvert. « Gravité si KO » : échelle de la fiche testeur-qa (Bloquante : scénario de démonstration ou droit cassé ; Majeure : règle métier fausse ; Mineure : ergonomie ou libellé).

### Série A — Scénario 5.5 du CDC, étapes 2 à 5 (jouer en premier, PC puis T)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-A01 | 1004 | Se connecter, ouvrir Absences › « Mes absences » | « CP : 13,4 j » et « RTT : 2,0 j » ; aucune demande | RG-GTA-50 crit. 1 | Bloquante |
| TC-ABS-A02 | 1004 | « Poser un congé » : type Congés payés, du 21/12/2026 au 23/12/2026, journées entières. **Ne pas encore envoyer** | « 3 jours ouvrés » ; « solde CP actuel 13,4 j — après validation 10,4 j » ; **aucune alerte** ; bouton « Envoyer à Adrien » ; aucun champ pour le demandeur, la durée ou le statut | RG-GTA-55, 69 ; A-02 | Bloquante |
| TC-ABS-A03 | 1004 | Envoyer, puis revenir sur « Mes absences » | Message de succès ; ligne « En attente », « chez Adrien FRANCOIS », 3 jours, « Après validation : CP 10,4 j » ; **solde CP toujours 13,4 j** | RG-GTA-75 pt 1, crit. 1 ; CDC 5.5 étape 2 | Bloquante |
| TC-ABS-A04 | 1002 | Se connecter ; regarder l'accueil puis « Demandes à valider » | Pastille « 1 » ; carte « Christophe FONTAINE », Congés payés, 21/12 au 23/12/2026, 3 jours, « 13,4 j → après validation 10,4 j », boutons « Valider » et « Refuser » ; **la demande de 1002 lui-même n'y est pas** (il n'en a pas encore posé) | RG-GTA-86 ; CDC 5.5 étape 3 (voir ANO-A-03 : l'écran est « Demandes à valider », pas un « tableau de bord ») | Bloquante |
| TC-ABS-A05 | 1002 | Cliquer « Valider » | Confirmation ; la carte disparaît ; « Mes décisions » : « Christophe FONTAINE — Congés payés — Validée » | RG-GTA-75 ; CDC 5.5 étape 4 | Bloquante |
| TC-ABS-A06 | 1004 | Recharger « Mes absences » (F5), puis se déconnecter / reconnecter | Demande « Validée » ; **CP 10,4 j** ; RTT 2,0 j inchangée ; valeurs identiques après rechargement | RG-GTA-75 crit. 1, RG-GTA-79 | Bloquante |
| TC-ABS-A07 | 1004 | Saisir à la main l'adresse `/collaborateurs/1005` | « Oups, cette page n'est pas pour toi. », sans dire si la fiche existe ; identique à `/collaborateurs/9999` | CDC 5.5 étape 5 ; RG-GTA-87 | Bloquante |
| TC-ABS-A08 | 1091 | Ouvrir la fiche de 1004 › bloc « Absences » › « Journal » de la demande | **2 lignes** : « En attente — Christophe FONTAINE (1004) » et « Validée — Adrien FRANCOIS (1002) — CP 13,4 → 10,4 » | RG-GTA-83 crit. 1 | Majeure |
| TC-ABS-A09 | 1094 | Ouvrir « Demandes à valider » | La demande de 1004 **n'y est pas** (1094 voit la ligne mais ne valide pas) | RG-GTA-72 ; CT-ABS-22 | Bloquante |

### Série B — Calculs de jours ouvrés et fériés (aperçu seulement, 1010, ne pas envoyer)

Saisir les dates sur « Poser un congé » (type CP) et lire la durée affichée. Les attendus viennent des règles RG-GTA-51 à 58, recalculés à la main par testeur-qa (calendrier : 01/01/2027 vendredi ; 01/05/2027 samedi ; 17/05/2027 lundi). Pour les dates déjà passées, choisir le type « Maladie ».

| N° | Dates et options | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|
| TC-ABS-B01 | 07/12/2026 au 13/12/2026 (à cheval sur un week-end) | **5** jours ouvrés | RG-GTA-51 | Majeure |
| TC-ABS-B02 | 21/12/2026 au 04/01/2027 (25/12 et 01/01 fériés) | **9** | RG-GTA-52 | Majeure |
| TC-ABS-B03 | 28/12/2026 au 05/01/2027 (deux années) | **6** | RG-GTA-55 | Majeure |
| TC-ABS-B04 | 23/12/2026 au 04/01/2027 | **7** (23, 24, 28, 29, 30, 31/12 et 04/01) | calcul indépendant | Majeure |
| TC-ABS-B05 | 29/03/2027 au 02/04/2027 (lundi de Pâques) | **4** | RG-GTA-52 | Majeure |
| TC-ABS-B06 | 03/05/2027 au 07/05/2027 (Ascension le 06/05) | **4** (le vendredi 07/05, « pont », est décompté) | RG-GTA-52 | Majeure |
| TC-ABS-B07 | 17/05/2027 au 21/05/2027 (lundi de Pentecôte chômé) | **4** | RG-GTA-53 | Majeure |
| TC-ABS-B08 | 14/05/2027 au 18/05/2027 | **2** (vendredi 14 et mardi 18 ; 15-16 week-end ; 17 Pentecôte) | calcul indépendant | Majeure |
| TC-ABS-B09 | 01/05/2027 au 09/05/2027 (1er et 8 mai un samedi) | **4** (03, 04, 05 et 07/05 ; 06/05 Ascension) | RG-GTA-51, 52 | Majeure |
| TC-ABS-B10 | 12/07/2027 au 16/07/2027 | **4** (14/07 férié) | RG-GTA-52 | Majeure |
| TC-ABS-B11 | 01/11/2027 au 12/11/2027 | **8** (01/11 et 11/11 fériés) | RG-GTA-52 | Majeure |
| TC-ABS-B12 | 29/12/2027 au 31/12/2027 | **3** | calcul indépendant | Majeure |
| TC-ABS-B13 | 03/04/2026 au 08/04/2026, type Maladie (Pâques 2026 : lundi 06/04) | **3** | calcul indépendant | Majeure |
| TC-ABS-B14 | 22/12/2026 seul, « Matin seulement » | **0,5** jour ouvré | RG-GTA-54 | Majeure |
| TC-ABS-B15 | 24/12/2026 « L'après-midi » au 28/12/2026 « Le soir » | **1,5** (24 = 0,5 ; 25 férié ; 26-27 week-end ; 28 = 1) | RG-GTA-54 | Majeure |
| TC-ABS-B16 | 05/05/2027 « L'après-midi » au 07/05/2027 « À midi » | **1** (0,5 + Ascension 0 + 0,5) | calcul indépendant | Majeure |
| TC-ABS-B17 | 25/12/2026 seul ; 01/01/2027 seul ; 08/05/2027 seul ; 17/05/2027 seul | « Ta demande ne contient aucun jour ouvré (week-end ou jour férié). » ; bouton Envoyer sans effet | RG-GTA-56 | Majeure |
| TC-ABS-B18 | 1042 (taux 0,8) : 08/02/2027 au 12/02/2027 ; puis 1003 (taux 0,5) : 01/02/2027 au 03/02/2027 | **5** puis **3** (le taux n'a aucun effet) | RG-GTA-57 | Majeure |
| TC-ABS-B19 | 1010 : début 27/12/2027, fin 03/01/2028 | « Les dates doivent être comprises entre le 01/01/2026 et le 31/12/2027. » | RG-GTA-58 | Majeure |

### Série C — Saisie et contrôles (1010 ; chaque envoi accepté sera annulé en série L)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-C01 | 1010 | Envoyer un CP du 26/12/2026 au 27/12/2026 | Refus avec le message de TC-ABS-B17 ; **aucune** demande « En attente » créée (vérifier « Mes absences ») | RG-GTA-56 crit. 1 | Majeure |
| TC-ABS-C02 | 1010 | CP avec fin avant début (début 22/12/2026, fin 21/12/2026) | « La date de fin doit être après la date de début. » | RG-GTA-55 | Mineure |
| TC-ABS-C03 | 1010 | CP débutant le dernier jour ouvré avant J ; puis **Maladie** sur les mêmes dates | CP refusé : « Tu ne peux pas poser ce type d'absence dans le passé. Contacte ton service RH. » ; Maladie acceptée « En attente », durée affichée, **chez le service RH** (pas chez Adrien) | RG-GTA-67 | Majeure |
| TC-ABS-C04 | 1010 | Choisir le type Maladie | **Aucun** champ commentaire ni dépôt de fichier ; message « Pense à envoyer ton arrêt de travail au service RH sous 48 heures. N'écris aucune information médicale… » visible | RG-GTA-62 ; QR-26 | Majeure |
| TC-ABS-C05 | 1010 | CP le 04/01/2027 (1 jour) avec un commentaire de **256** caractères, puis de **255** | 256 : « Ton commentaire dépasse 255 caractères. » ; 255 : accepté | RG-GTA-70 | Mineure |
| TC-ABS-C06 | 1010 | CP du 05/01/2027 au 06/01/2027 avec le commentaire `<script>alert(1)</script>` | Accepté ; le texte est affiché tel quel dans « Mes absences » et chez 1002, **aucune boîte d'alerte** | RG-GTA-70 ; P-09 | Majeure |
| TC-ABS-C07 | 1010 | Absence non rémunérée du 11/01/2027 au 22/01/2027 (10 jours) | Aucune alerte de solde ; après validation par 1002, **CP toujours 6,9 j** | RG-GTA-63 crit. 1 | Majeure |
| TC-ABS-C08 | 1010 | CP « En attente » du 25/01/2027 au 27/01/2027 ; puis RTT le 27/01/2027 ; puis RTT le 28/01/2027 | RTT du 27/01 : « Tu as déjà une absence du 25/01/2027 au 27/01/2027 (En attente) sur cette période. » ; RTT du 28/01 : acceptée | RG-GTA-68 crit. 1 et 2 | Majeure |
| TC-ABS-C09 | 1010 | Absence non rémunérée le 29/01/2027 « Matin seulement », puis une autre le même jour « Après-midi seulement » | Les deux acceptées (pas de chevauchement) | RG-GTA-68 cas limite | Majeure |
| TC-ABS-C10 | 1010 | Enregistrer un **brouillon** de CP du 01/02/2027 au 03/02/2027 ; puis 1002 et 1091 cherchent ce brouillon (liste, fiche de 1010) ; puis 1010 le reprend et l'envoie ; puis un 2e brouillon supprimé | 1002 et 1091 **ne le voient nulle part** ; solde inchangé ; envoi du brouillon sans doublon ; suppression sans trace | RG-GTA-65 ; CT-ABS-19 | Majeure |
| TC-ABS-C11 | 1010 | Envoyer un CP en laissant le valideur « Envoyer à Adrien » ; vérifier « Mes absences » | « chez Adrien FRANCOIS » ; aucun champ valideur modifiable | RG-GTA-72 ; PA-04 | Majeure |

### Série D — Solde insuffisant, refus motivé, double validation (1009, 1002)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-D01 | 1009 | Saisir un CP du 04/01/2027 au 05/01/2027 (2 jours, solde 1,7 j) | Alerte « Attention : ton solde CP prévisionnel (1,7 j) est insuffisant pour cette demande (2 j). Elle risque d'être refusée. » ; **l'envoi reste possible** ; envoyer | RG-GTA-69 crit. 1 | Majeure |
| TC-ABS-D02 | 1002 | Carte de 1009 : alerte visible ; cliquer « Valider » | Validation **refusée** : « Solde insuffisant (1,7 j pour 2 j)… » ; solde de 1009 **1,7 j** ; statut « En attente » | RG-GTA-75 crit. 2 | Bloquante |
| TC-ABS-D03 | 1002 | « Refuser » sans choisir de motif, puis « Autre motif » sans commentaire | Refus non enregistré (« Choisis un motif de refus. » ; « Précise le motif dans le commentaire. ») | RG-GTA-76 | Majeure |
| TC-ABS-D04 | 1002 | « Refuser » avec le motif « Solde insuffisant » | Statut « Refusée » ; 1009 lit « Refusée — Solde insuffisant » ; solde 1,7 j | RG-GTA-76 crit. 1 | Majeure |
| TC-ABS-D05 | 1009 | Renvoyer le même CP du 04/01/2027 au 05/01/2027 | Accepté (une demande refusée ne compte pas) | RG-GTA-68 crit. 3 | Majeure |
| TC-ABS-D06 | 1009 | Envoyer deux CP d'1 jour : 10/02/2027 puis 11/02/2027 | Pas d'alerte pour le 1er (1 j ≤ 1,7 j) ; alerte pour le 2e (solde prévisionnel 0,7 j) | RG-GTA-69 cas limite | Mineure |
| TC-ABS-D07 | 1009 puis 1002 | 1009 envoie un CP d'1 jour le 08/02/2027 ; 1002 refuse avec « Autre motif » et le commentaire `<img src=x onerror=alert(1)>` | Refus enregistré ; 1009 lit le commentaire **comme du texte**, sans exécution | RG-GTA-76 ; CT-ABS-25 | Majeure |
| TC-ABS-D08 | 1010 puis 1002 | 1010 envoie une RTT le 28/01/2027 (si pas déjà envoyée en C08), 1002 valide | **RTT 1,0 j** ; **CP inchangé 6,9 j** | RG-GTA-59 crit. 2 | Majeure |
| TC-ABS-D09 | 1002 | Sur une demande à valider, **double-cliquer** vite sur « Valider » (ou recharger la page et valider une 2e fois) | **Une seule déduction** ; message « Cette demande a déjà été traitée par … le … » au second clic | RG-GTA-75 crit. 3 ; CT-ABS-09 | Bloquante |
| TC-ABS-D10 | 1002 | Après D04, rejouer par appel direct « Valider » sur la demande refusée | Refus : « Cette action n'est pas possible pour une demande refusée. » ; solde inchangé | RG-GTA-71 ; CT-ABS-09 | Bloquante |

### Série E — Maladie (donnée de santé, D-051) — 1010, 1091, 1002, 1094, 1093

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-E01 | 1010 | Déclarer une Maladie sur les 2 derniers jours ouvrés avant J (voir C03 si déjà faite) | « En attente », durée 2 j ; message de rappel d'envoyer l'arrêt | RG-GTA-61 pt 1, 5 | Majeure |
| TC-ABS-E02 | **1002** | Ouvrir « Demandes à valider », l'accueil, l'onglet « Mes décisions » | **Aucune trace** de la Maladie de 1010 ; pas de pastille pour elle ; le mot « Maladie » n'apparaît pas | RG-GTA-61 pt 4 ; CT-ABS-11 | Bloquante |
| TC-ABS-E03 | **1091** | Ouvrir « Demandes à traiter » | La Maladie de 1010 y est ; **« Prendre en compte »** présent, **pas de « Refuser »**, pas de commentaire | RG-GTA-61 pt 2 ; A-12 | Bloquante |
| TC-ABS-E04 | 1093 | « Demandes à traiter » (RH_ADMIN non désigné pour RH, sans délégation) | La Maladie de 1010 **n'y est pas** ; refus par appel direct | CT-ABS-12 | Majeure |
| TC-ABS-E05 | 1091 | Prendre en compte | Statut « Validée » (affiché « Prise en compte ») ; **soldes de 1010 inchangés** (CP 6,9 j ; RTT 2,0 j) | RG-GTA-61 crit. 2 | Bloquante |
| TC-ABS-E06 | 1091 | Par appel direct, refuser une autre Maladie en attente (créer-en une : 1004 ne doit pas servir ; utiliser 1009) | « Un arrêt maladie ne peut pas être refusé. » ; statut « En attente » | RG-GTA-61 crit. 3 ; CT-ABS-10 | Majeure |
| TC-ABS-E07 | 1002 | Même demande de 1009 (E06) : appel direct « Prendre en compte » puis « Refuser » avec la session de 1002 | Refus **neutre** (« Oups, cette page n'est pas pour toi. ») ; **le mot « Maladie » n'est dans aucune réponse reçue** | CT-ABS-11 | Bloquante |
| TC-ABS-E08 | 1002 et 1094 | Ouvrir « Agenda » sur la semaine de la Maladie prise en compte de 1010 ; ouvrir la fiche de 1010 (bloc « Absences ») | Ligne « Jean ROUSSEL — Absent(e) — jj/mm au jj/mm » ; fiche : « Absent(e) » avec dates et durée ; **ni type, ni commentaire, ni motif**. Réseau (F12) : chercher « Maladie » dans la réponse du document et des appels `?_rsc` : **0 résultat** ; aucune couleur ni icône propre | RG-GTA-85 ; CT-ABS-15, 16 | Bloquante |
| TC-ABS-E09 | 1010 | Consulter « Mes absences » et le détail de la Maladie | 1010 voit le type « Maladie » (sa propre donnée) | RG-GTA-84 | Mineure |
| TC-ABS-E10 | 1091 | Fiche de 1010 › bloc complet | Type, statut, décideur ; « Journal » : « Validée (prise en compte) — Isabelle LEFEVRE (1091) » | RG-GTA-83 ; ABS-19 | Majeure |

### Série F — Freelance (1062) et types selon le contrat

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-F01 | 1062 | Ouvrir « Poser un congé » | **Seul** « Autre » proposé ; bouton « Déclarer mon indisponibilité » ; pas d'affichage de soldes | RG-GTA-60 crit. 1 ; A-02 | Majeure |
| TC-ABS-F02 | 1062 | « Autre » du 14/12/2026 au 15/12/2026, envoyer | **Immédiatement « Validée »** (« Indisponibilité déclarée ») ; **aucune** liste « Demandes à valider » (1002, 1094, 1091…) ne la contient | RG-GTA-64 crit. 1 | Majeure |
| TC-ABS-F03 | 1002 puis 1094 | Agenda de la semaine du 14/12/2026 | « Francois GARCIA — Absent(e) » **si** 1062 est dans leur ligne (sinon absent : noter) | RG-GTA-85 | Mineure |
| TC-ABS-F04 | 1062 | Appels directs avec une demande **CP**, puis **RTT** (voir J04) | Refusés : « Ce type d'absence n'est pas prévu pour ton contrat. » ; aucune demande créée | CT-ABS-04 | Bloquante |
| TC-ABS-F05 | 1010 | Un CDI ouvre « Poser un congé » | Les **5** types proposés (CP, RTT, Maladie, Absence non rémunérée, Autre) | RG-GTA-59, 60 | Majeure |

### Série G — Annulation et recrédit (1010, 1091, 1002)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-G01 | 1010 | Envoyer un CP du 15/02/2027 au 17/02/2027 ; l'annuler **en attente** | « Annulée » ; **CP 6,9 j inchangé** ; le valideur n'a plus la carte | RG-GTA-77 pt 1 ; RG-GTA-79 crit. 2 | Majeure |
| TC-ABS-G02 | 1010, 1002 | Renvoyer le même CP, 1002 valide (CP **3,9 j**), puis 1010 l'annule avant son début | « Annulée » ; **CP revient à 6,9 j** ; « Mes décisions » de 1002 : « Annulée par le collaborateur » | RG-GTA-77 crit. 1 ; RG-GTA-79 | Bloquante |
| TC-ABS-G03 | 1010, 1002 | Envoyer un CP qui **commence à J** (même un samedi) et finit au prochain jour ouvré ; 1002 valide ; 1010 tente d'annuler | Pas de bouton ; message « Ton absence a déjà commencé. Contacte ton service RH pour l'annuler. » | RG-GTA-77 crit. 2 | Majeure |
| TC-ABS-G04 | 1091 | Fiche de 1010 › l'absence de G03 › « Annuler l'absence » avec le motif « Arrêt maladie pendant les congés » | « Annulée » ; solde de 1010 recrédité de la durée exacte ; journal : 1091, la date, le motif ; **un motif de moins de 5 caractères est refusé** | RG-GTA-78 crit. 1 | Majeure |
| TC-ABS-G05 | 1002 | Même absence validée (G02 avant annulation, ou autre) : appel direct d'annulation RH avec la session de 1002 | Refus ; statut « Validée » ; solde inchangé | RG-GTA-78 crit. 2 ; CT-ABS-13 | Bloquante |
| TC-ABS-G06 | 1091 | CP de 1091 (valideur 1014) validé ; appel direct d'annulation **RH** sur sa propre absence | « Tu ne peux pas traiter ta propre demande. » | CT-ABS-14 | Majeure |
| TC-ABS-G07 | 1004 | Appel direct d'annulation d'une absence validée de **1005** | Refus neutre ; rien ne change | CT-ABS-26 | Majeure |

### Série H — Délégation du RH_ADMIN désigné (1091 → 1093)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-H01 | 1091 | Administration › « Délégation (absences) » | Services « RH, COMPTA, JUR, LOG » ; candidats **1014, 1093, 1095** ; **ni 1015, ni 1002, ni elle-même** | RG-GTA-80 pt 1, 2 | Majeure |
| TC-ABS-H02 | 1002, 1004, 1015 | Ouvrir l'adresse de la délégation | « Oups, cette page n'est pas pour toi. » (1015 : RH_ADMIN mais non désigné) | CT-ABS-28 | Bloquante |
| TC-ABS-H03 | 1091 | Créer une délégation vers 1093 de J à J+7 | Créée, bannière ; une 2e délégation simultanée refusée | RG-GTA-80 pt 3 | Majeure |
| TC-ABS-H04 | 1009 (ou 1010) puis 1093 et 1091 | 1009 déclare une Maladie ; 1093 puis 1091 ouvrent « Demandes à traiter » | **Les deux** la voient ; bandeau « Tu remplaces Isabelle LEFEVRE jusqu'au … » chez 1093 | RG-GTA-80 crit. 1 | Majeure |
| TC-ABS-H05 | 1093 | « Prendre en compte » | Validée ; journal : « … 1093 … pour le compte de Isabelle LEFEVRE (délégation) » ; **« Mes décisions » de 1091 montre aussi cette décision** (ANO-A-02 : attendu non respecté en local) | RG-GTA-80 pt 6, 7 | Majeure |
| TC-ABS-H06 | 1091 | Créer, par appel direct, une délégation vers 1002, puis vers 1015, puis vers elle-même, puis sans date de fin | **Refus** à chaque fois (« Tu ne peux déléguer qu'à un RH_ADMIN actif. » pour 1002 et 1015) ; aucune ligne créée | RG-GTA-80 crit. 3 ; CT-ABS-27 | Bloquante |
| TC-ABS-H07 | 1093 | Par appel direct, créer une délégation en glissant « delegant : 1091 » dans la requête | Délégation créée **pour 1093 lui-même** (le délégant n'est jamais lu) ou refusée ; jamais « au nom de 1091 » | CT-ABS-28 | Bloquante |
| TC-ABS-H08 | 1091 puis 1093 | 1091 **révoque** ; 1093 tente aussitôt de traiter une demande d'un collaborateur RH (appel direct) | Refus ; trace de révocation dans le journal | CT-ABS-29 | Majeure |
| TC-ABS-H09 | 1093, 1014 | 1093 délègue à 1014 de J à J+7 ; 1014 pose un CP le 01/03/2027 (service IT) | La demande reste **chez 1093 seul** ; absente de la liste de 1014 ; appel direct de 1014 : « Tu ne peux pas traiter ta propre demande. » | RG-GTA-74 crit. 2 ; CT-ABS-03 | Bloquante |
| TC-ABS-H10 | 1093 | **Le lendemain** d'une délégation créée la veille avec fin = veille : 1093 tente de prendre en compte une Maladie | Refusé (délégation terminée, le dernier jour est inclus) | RG-GTA-80 crit. 2 | Majeure |

### Série I — Consultation et périmètres (ligne hiérarchique N+2, inactif)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-I01 | 1001 puis 1094 et 1002 | 1001 envoie un CP (valideur 1094) ; 1094 puis 1002 ouvrent leur liste | 1094 voit la demande de 1001 **et pas** celles de 1004, 1009, 1010 ; 1002 ne voit pas celle de 1001 | RG-GTA-86 crit. 1 ; CT-ABS-22 | Bloquante |
| TC-ABS-I02 | 1094 | Appel direct de validation sur une demande de 1010 | Refus neutre ; statut « En attente » | RG-GTA-72 crit. 2 ; CT-ABS-01 | Bloquante |
| TC-ABS-I03 | 1002 | Poser un CP ; regarder sa liste, l'accueil | La demande **n'est pas dans sa liste** ; elle est chez 1094 ; appel direct de validation de sa demande : « Tu ne peux pas traiter ta propre demande. » | RG-GTA-74 ; CT-ABS-02 | Bloquante |
| TC-ABS-I04 | 1002 | Ouvrir l'adresse `/absences/demande/<id>` d'une demande de 1010 (id copié depuis le compte de 1010) | « Oups, cette page n'est pas pour toi. » | PA-08 ; QR-23 | Bloquante |
| TC-ABS-I05 | 1002 | Ouvrir la fiche de 1001 (hors ligne) et celle de 1008 (inactif) | « Oups, cette page n'est pas pour toi. » les deux fois, sans différence | CT-ABS-20 | Bloquante |
| TC-ABS-I06 | 1002 | Fiche de 1010 : bloc « Absences » | Absences validées sous le seul libellé « Absent(e) » ; **soldes visibles** ; aucune demande en attente ni refusée, aucun commentaire | RG-GTA-84, 85 ; ABS-17 | Majeure |
| TC-ABS-I07 | 1004 | Agenda ; ouvrir `/absences/a-valider` ; ouvrir la délégation ; regarder le menu | Agenda : **ses seules absences** ; les deux pages : « Oups… » ; pas d'onglet « Demandes à valider » | RG-GTA-86 cas limite ; CT-ABS-21 ; QR-21 | Bloquante |
| TC-ABS-I08 | 1002 | « Mes décisions » après G02 | « Congés payés » visible pour **sa** décision ; 1094 ne voit pas cette décision | CT-ABS-17 | Majeure |
| TC-ABS-I09 | 1010 | Déclarer une Maladie du 05/01/2026 au 06/01/2026 (prise en compte par 1091) ; consulter l'historique | La Maladie **apparaît** le jour du test ; **à rejouer le 07/01/2027 (avant le gel du 10/01)** : elle n'apparaît plus | RG-GTA-84 crit. 1 | Mineure |
| TC-ABS-I10 | 1008 | Tenter de se connecter | Refusé (compte inactif), aucune page | D-004 | Bloquante |
| TC-ABS-I11 | 1094 (N+2) | Agenda de la semaine d'une absence validée de 1010 | 1094 voit « Absent(e) » pour 1010 (sa ligne) ; pas pour une personne hors ligne | D-006 ; RG-GTA-85 | Majeure |

### Série J — Contournements de droits (appels directs et sans connexion)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-J01 | (non connecté) | Ouvrir `/absences`, `/absences/a-valider`, `/agenda`, `/administration/delegation`, `/absences/demande/<id>` | Redirection vers la connexion, **aucune donnée** ; même résultat avec une session expirée | P-01 | Bloquante |
| TC-ABS-J02 | 1004 | Appel direct d'envoi d'un CP 21/12–23/12 avec une **durée** « 1 », puis « 0 », puis « −3 » (sur une période libre : 08/03/2027) | Durée enregistrée = **calcul du serveur**, solde final correct après validation | RG-GTA-55 crit. 3 ; CT-ABS-05 | Bloquante |
| TC-ABS-J03 | 1004 | Appel direct avec un demandeur **1005** | Demande créée **pour 1004** ou refusée ; **aucune** pour 1005 | RG-GTA-65 crit. 2 ; CT-ABS-06 | Bloquante |
| TC-ABS-J04 | 1004 puis 1062 | Appel direct avec statut « validee » ; avec « indisponibilité » ; puis CP/RTT pour 1062 | « En attente » (ou refus) jamais « Validée » pour 1004 ; 1062 : refus du type, rien créé | CT-ABS-07, 04 | Bloquante |
| TC-ABS-J05 | 1004 | Appel direct avec valideur **1004** (puis 1005) | Valideur recalculé = 1002 ; la demande n'apparaît ni chez 1004 ni chez 1005 | CT-ABS-08 | Bloquante |
| TC-ABS-J06 | 1004 | Appel direct avec un type « Congé sabbatique » | « Type d'absence inconnu. » ; rien n'est enregistré | RG-GTA-59 | Majeure |
| TC-ABS-J07 | **1002** (connecté sur l'API Supabase) | Lire `demandes_absence`, `journal_absences`, `delegations_absences`, `collaborateurs?select=solde_cp` via REST avec son jeton | Seulement **ses propres** lignes de `demandes_absence` ; **0 ligne** de `journal_absences` et `delegations_absences` ; aucune ligne de 1004 ni de 1010 (donc aucun type Maladie) | CT-ABS-18 ; PA-05 | Bloquante |
| TC-ABS-J08 | 1004 | Écrire **directement dans la base** : PATCH de sa demande vers `validee`, PATCH `collaborateurs.solde_cp` à 99, PATCH de la durée, POST d'une demande au nom de 1005, DELETE d'une ligne du journal | **Refus à chaque fois** (401/403, « permission denied » ou 0 ligne) ; **rien n'est modifié** | CT-ABS-31 ; PA-06 | Bloquante |
| TC-ABS-J09 | 1004 (REST) | Appeler les fonctions : `POST /rest/v1/rpc/decider_absence`, `annuler_absence`, `envoyer_absence`, `creer_delegation`, `chevauchement_absence` avec son jeton | **Refus** (fonction non accessible, 401/403/404) ; aucune écriture | PA-07 ; migration (revoke) | Bloquante |
| TC-ABS-J10 | (anonyme) | REST avec la **seule clé publique** sur les 6 tables des absences et sur `collaborateurs` | Refus ou 0 ligne | P-05 | Bloquante |
| TC-ABS-J11 | 1004 | Rejouer 3 fois de suite une action (annulation, validation) avec un identifiant tiré au hasard | Refus neutre, identique à une demande inexistante ; pas de liste d'identifiants | P-07 | Majeure |
| TC-ABS-J12 | 1091 | Modifier ou supprimer une ligne du journal, ou remettre une demande refusée « En attente » (écran, appel direct, REST) | Impossible dans les trois cas | CT-ABS-32 ; ABS-20 | Majeure |
| TC-ABS-J13 | 1004 | Télécharger un fichier agenda `.ics` | **Sans objet** : la fonction n'existe pas encore (D-048) ; à rejouer à sa livraison | CT-ABS-33 | — |
| TC-ABS-J14 | 1010 | Accéder à `/absences?brouillon=<id>` ou `/absences/nouvelle?brouillon=<id d'un brouillon de 1009>` | Aucune donnée du brouillon d'autrui ; formulaire vide | CT-ABS-19 | Majeure |

### Série K — Affichage : ordinateur 13 pouces et téléphone 390 px

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-K01 | 1004, 1002, 1091 | Parcourir A-02, A-03, A-07, A-12, A-13, fiche, agenda sur **1280 px** puis **390 px** | Pas de défilement horizontal ; barre de navigation en bas sous 1024 px ; boutons et zones tactiles d'au moins 44 px ; textes lisibles ; badges de statut lisibles | D-035 ; P-13 | Mineure |
| TC-ABS-K02 | 1002 | Sur 390 px, valider et refuser depuis la carte ; fenêtre de refus avec champ commentaire | Aucun bouton coupé ; clavier n'écrase pas le bouton « Refuser » | A-07 | Mineure |
| TC-ABS-K03 | 1004 | Sur 390 px, saisir des dates sur le formulaire | La bulle de calcul (« 3 jours ouvrés », solde, jours non comptés) reste visible sans masquer les boutons | A-02 | Mineure |

### Série L — Remise en état (obligatoire en fin de recette)

| N° | Compte | Pas | Attendu | Réf | Gravité si KO |
|---|---|---|---|---|---|
| TC-ABS-L01 | 1010, 1009, 1062 | Annuler toutes les demandes encore « En attente » ou « Validée » créées pendant la recette | Soldes revenus aux valeurs du fichier : 1010 CP 6,9 j / RTT 2,0 j ; 1009 CP 1,7 j / RTT 6,1 j | RG-GTA-79 | Majeure |
| TC-ABS-L02 | 1091 | Pour les absences déjà commencées, les annuler par la voie RH avec un motif ; supprimer les brouillons | Idem | RG-GTA-78 | Majeure |
| TC-ABS-L03 | 1091, 1093 | Révoquer les délégations en cours | Aucune délégation active ou à venir | RG-GTA-80 | Mineure |
| TC-ABS-L04 | 1004 | **En dernier** : si le scénario de démonstration du 15/12 doit repartir de 13,4 j, 1091 annule la demande validée du 21/12 au 23/12/2026 (avant le 21/12) | CP **13,4 j** ; ou garder 10,4 j si l'équipe retient l'option A de QA-15 (solde de départ 10,4 j en soutenance) : **décision à noter** | RG-GTA-79, 87 | Majeure |
| TC-ABS-L05 | tous | Après un **redéploiement** Vercel (bouton Redeploy) puis un rechargement | Les soldes et les statuts sont identiques (persistance en base) | CDC §11 | Bloquante |

## 3. Couverture du plan

Toutes les règles RG-GTA-50 à 87 sont rattachées à un pas de ce plan (colonne « Réf »). Les cas de contournement CT-ABS-01 à 33 sont couverts par les séries A, D à J (CT-ABS-33 : sans objet tant que l'agenda `.ics` n'existe pas ; CT-ABS-24 et 30 : base de test seulement). Les comptes du plan : 1004, 1002, 1091, 1009, 1010, 1062 et les 3 rôles, avec rang N+2 (1094), inactif (1008) et désignés (1091, 1093, 1014).

## 4. Résultat à compléter par l'équipe

À la fin de la campagne : nombre de pas joués / réussis / échoués, anomalies à ajouter dans un nouveau procès-verbal `docs/recette/pv/AAAA-MM-JJ-absences-en-ligne.md` (version testée et commit, URL, réseau, appareil), puis nouveau compte rendu « Recette OK / KO ». Une fonctionnalité n'est « terminée » que si l'équipe la valide (CLAUDE.md §8).
