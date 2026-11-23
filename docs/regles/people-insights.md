# Règles de gestion : People Insights (aide à la lecture RH)

> **Auteur** : agent rh-metier (appui du Product Owner RH) ; **première version** : 20/11/2026.
> **Statut du document** : **toutes les règles sont « Proposée »**. Étape 1 du circuit (CLAUDE.md §7). Suite : avis rgpd-securite (profilage), maquette ux-ui, **validation de l'équipe**, puis code.
> **Origine** : chantier 6 de `docs/produit/plan-avant-soutenance.md` (D-099, note 38/50). Date de coupure : **19/12/2026** (non terminé et non recetté = retiré).
> **Sources** : `tableau-de-bord-rh.md` (RG-TBRH-01 à 16, surtout 02, 04, 06, 07, 12, 13, 14) ; `import-csv.md` (RG-GTA-26, actif / inactif) ; `gta.md` (RG-GTA-55, 57) ; `tableau-de-bord-manager.md` (RG-GTA-117, 121, 122, 123) ; D-004, D-008, D-024, D-042, D-051, D-099.
> **Données de référence** : `docs/donnees/collaborateurs.csv` importé le 30/11/2026, consulté le **15/12/2026** : 98 lignes importées (1038 et 1100 rejetées pour e-mail en double), **73 actifs** dont **7 freelances**, donc **66 personnes** dans la population de lecture.
> **Numérotation** : RG-PIN-01 et suivantes. Simplifications : S-PIN-01 et suivantes.
> **Amendement du 21/11/2026 (D-108)** : intègre l'avis `docs/rgpd/people-insights.md` (NC-PIN-01 à 04, QR-PIN-01 à 04) retenu **par défaut, à confirmer par l'équipe**. Règles modifiées : RG-PIN-01, 02, 03, 06, 07, 08, 09, 10, 12, 13, 14, 15. Les chiffres du 15/12/2026 ont été **recalculés** : la démonstration n'affiche **plus** 1,5 % de rotation ni DIR, RH, MKT, COMPTA seuls. Valeurs calculées à la main, **à recompter par testeur-qa**. Toutes les règles restent « Proposée ».

## Ce qu'il faut retenir (pour toute l'équipe)

1. People Insights = **3 chiffres de groupe** qui aident à lire l'entreprise : **ancienneté**, **absentéisme par équipe**, **rotation sur 12 mois**. Ce n'est **pas** de la prédiction : aucun score, aucune alerte sur une personne, aucune décision automatique.
2. Réservé au **RH_ADMIN en Vue RH**. Le **manager n'y a pas accès** (justification en RG-PIN-02).
3. **Aucun écran de plus, aucune entrée de menu** : un **bloc dépliable** en bas du tableau de bord RH, fermé par défaut (RG-PIN-03).
4. **Même population que le tableau de bord RH** : actifs **hors freelances** (66 le 15/12/2026), mêmes jours ouvrés, mêmes arrondis. Seuils (D-108) : **5** pour l'ancienneté, **10** pour l'absentéisme par service, **moins de 5 sorties ou entrées** masquées pour la rotation. Aucun chiffre ne contredit une carte RG-TBRH.
5. **Jamais** de type d'absence (Maladie comprise), de salaire, de potentiel, de 9-box, de nom.
6. Libellé obligatoire : « **Aide à la lecture, pas une décision.** »

## Sommaire des règles

| N° | Objet | Statut |
|---|---|---|
| RG-PIN-01 | Les 3 indicateurs, population de lecture, date de référence | Proposée |
| RG-PIN-02 | Accès : RH_ADMIN en Vue RH, refus du manager | Proposée |
| RG-PIN-03 | Emplacement : bloc dépliable du tableau de bord RH | Proposée (Q-PIN-01) |
| RG-PIN-04 | Ancienneté moyenne | Proposée |
| RG-PIN-05 | Répartition par tranche d'ancienneté | Proposée |
| RG-PIN-06 | Absentéisme par équipe : formule et période | Proposée (Q-PIN-03) |
| RG-PIN-07 | Absentéisme par équipe : seuil de 10, regroupement, sans effectif (D-108) | Proposée (amendée) |
| RG-PIN-08 | Rotation sur 12 mois glissants : formule exacte, masquage sous 5 sorties (D-108) | Proposée (Q-PIN-02 ; amendée) |
| RG-PIN-09 | Entrées et sorties : lecture, masquage sous 5 et contrôle côté serveur (D-108) | Proposée (amendée) |
| RG-PIN-10 | Arrondis, valeurs vides, « Non applicable » | Proposée |
| RG-PIN-11 | Libellé « aide à la lecture » et formulation neutre | Proposée |
| RG-PIN-12 | Ce qui est exclu | Proposée |
| RG-PIN-13 | Cohérence avec RG-TBRH et le tableau de bord manager | Proposée |
| RG-PIN-14 | Calcul par le serveur, données existantes, traçabilité | Proposée |
| RG-PIN-15 | Jeu de référence au 15/12/2026 et démonstration | Proposée |

---

### RG-PIN-01 — Les 3 indicateurs, population de lecture, date de référence
**Statut** : Proposée
**Source** : plan-avant-soutenance chantier 6 ; RG-GTA-26 ; RG-TBRH-03, 07 point 2 ; D-008.
**Règle** :
1. Le bloc contient **3 indicateurs, pas un de plus** : (1) ancienneté (moyenne et répartition par tranche, RG-PIN-04 et 05) ; (2) absentéisme par équipe (RG-PIN-06 et 07) ; (3) rotation sur 12 mois glissants avec entrées et sorties (RG-PIN-08 et 09).
2. **Population de lecture** = personnes **actives à J** (RG-GTA-26) **hors freelances** (pas de CP ni de RTT, D-008). C'est exactement la population de RG-TBRH-07 point 2. Stagiaires et alternants sont **inclus** s'ils sont actifs.
3. **Date de référence J** = date du jour à Paris, lue sur l'**horloge du serveur** à chaque affichage (RG-TBRH-03). Rien n'est mémorisé. **J n'est jamais un paramètre** (D-108) : toute date, période, mois, année, service ou type envoyé par l'appelant est **ignoré**, sinon la différence entre deux jours révélerait les absences de la veille d'une petite équipe.
4. **Aucun sélecteur de période**, aucune comparaison avec une période précédente.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Freelance actif (ex. 1015, 1030) : jamais compté, ni au numérateur ni au dénominateur d'un des 3 indicateurs.
- Personne avec « Embauche à venir » : inactive, donc hors population.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** elle voit 3 indicateurs **et** la mention « 66 personnes prises en compte (freelances non comptés) ».
- **Étant donné** le même état, **quand** elle compare avec la carte « Effectifs » (73 actifs), **alors** l'écart de 7 est expliqué par la mention « freelances non comptés ».
- **Étant donné** 1091 en Vue RH le 15/12/2026, **quand** elle appelle l'absentéisme avec en plus `date=2026-12-01`, `mois=11` ou `service=IT`, **alors** ces paramètres sont ignorés, les chiffres sont ceux du 15/12/2026 (horloge du serveur) **et** rien n'est écrit au journal.
**Simplification assumée** : S-PIN-02 (freelances exclus).

### RG-PIN-02 — Accès : RH_ADMIN en Vue RH, refus du manager
**Statut** : Proposée
**Source** : RG-TBRH-01 ; RG-GTA-98 ; RG-GTA-122 point 8 ; CDC §5.1 (droits côté serveur) ; D-024.
**Règle** :
1. Seul un **RH_ADMIN en Vue RH** obtient les chiffres. Le serveur **refuse** toute lecture à un MANAGER, à un COLLABORATEUR et à un RH_ADMIN en Vue manager ou collaborateur : « Oups, cette page n'est pas pour toi. », sans aucun chiffre. Un appel sans vue précisée vaut « collaborateur » (refusé).
2. **Le manager n'a pas accès, même sur sa ligne, même avec un seuil de 5.** Raisons : (a) le tableau de bord manager exclut déjà tout taux d'absentéisme et tout effectif détaillé (RG-GTA-117, RG-TBRH-14 point 6) ; (b) la rotation repose sur des **sorties** : le manager ne voit pas les inactifs (D-024), ce chiffre lui apprendrait des informations qu'il n'a pas le droit de voir ; (c) les équipes d'un manager comptent presque toutes moins de 5 personnes (RG-GTA-128 : 2 à 4), donc le seuil masquerait presque tout ; (d) un indicateur d'équipe donné à un manager invite à comparer des managers, ce qui sort de l'« aide à la lecture » ; (e) un écran de moins.
3. Chaque **refus** est journalisé : **auteur, date et heure du serveur, bloc visé** (ancienneté, absentéisme, rotation ou « inconnu ») et **code de motif neutre**. **Jamais** de paramètre reçu (texte de l'adresse, corps, en-tête), de chiffre, de nom ni du mot « Maladie » (D-108, NC-PIN-04). L'ouverture du bloc par le RH n'est pas tracée.
4. **Tous les refus sont identiques** (rôle, vue, vue absente ou inventée, bloc inexistant, donnée exclue) : même code, même message « Oups, cette page n'est pas pour toi. », même forme, aucun chiffre. La personne non connectée est renvoyée à la connexion, sans donnée. Le RH_ADMIN qui passe en Vue manager perd l'accès **immédiatement**, sans reconnexion.
5. **Limite de débit (D-108)** : **10 appels par minute** et par personne pour ce bloc, avec un **compteur commun** avec le tableau de bord RH (les appels du bloc comptent aussi dans le compteur du tableau de bord, RG-TBRH-15). Une ouverture du bloc = 3 appels (un par indicateur), donc 3 ouvertures par minute au plus. Au-delà : refus neutre, aucun chiffre, **une seule trace par minute** (auteur, date, code « limite »). Q-PIN-04 : confirmer cette lecture du compteur commun.
**Rôles concernés** : RH_ADMIN (Vue RH) ; refus pour MANAGER et COLLABORATEUR.
**Cas limites** :
- 1015 (RH_ADMIN freelance) : même droit que 1091, car le droit vient du profil d'accès ; elle n'est pas comptée dans les chiffres.
- 1094 (MANAGER, 67 personnes dans sa ligne) : refusé.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre sa Vue RH le 15/12/2026, **alors** le bloc est disponible.
- **Étant donné** 1091 en « Vue manager », **quand** elle appelle directement l'ancienneté, l'absentéisme ou la rotation, **alors** elle reçoit « Oups, cette page n'est pas pour toi. » **et** aucun chiffre.
- **Étant donné** 1094 (MANAGER), **quand** il appelle directement le bloc, **alors** il est refusé, **sans** aucun chiffre, **et** un refus est tracé (auteur 1094, date, bloc visé, code neutre).
- **Étant donné** 1091 sans vue précisée, puis avec une vue « rh2 » inventée, **et** 1094 et 1004 pour l'absentéisme, **quand** chacun appelle le bloc, **alors** les 4 refus ont le même code, le même message « Oups, cette page n'est pas pour toi. » et la même forme.
- **Étant donné** 1004 qui appelle le bloc avec le paramètre `<img src=x onerror=alert(1)>`, **quand** 1091 lit le journal, **alors** la trace contient auteur 1004, date, bloc, code neutre **et ni ce texte ni aucun paramètre**.
- **Étant donné** 1091 en Vue RH, **quand** elle fait 4 ouvertures du bloc (12 appels) en une minute, **alors** le 11e appel est refusé sans chiffre **et** une seule trace « limite » est écrite pour cette minute.
**Simplification assumée** : aucune (choix de minimisation à valoriser en soutenance).

### RG-PIN-03 — Emplacement : bloc dépliable du tableau de bord RH
**Statut** : Proposée
**Validation** : non validée (question Q-PIN-01)
**Source** : plan-avant-soutenance (« moins d'écrans ») ; RG-TBRH-02 et 13.
**Règle** (option A recommandée) :
1. People Insights est un **bloc dépliable** placé **sous les 6 cartes** du tableau de bord RH, **fermé par défaut**, intitulé « Aide à la lecture » (le nom commercial « People Insights » reste interne). **Aucune page, aucune entrée de menu**.
2. Le bloc **n'est pas une 7e carte** : le plafond de 6 cartes de RG-TBRH-02 vise les cartes.
3. Les chiffres ne sont **demandés au serveur qu'à l'ouverture** du bloc.
4. **Dépendance** : le bloc suit le sort du tableau de bord RH. Si celui-ci est retiré (coupure du 19/12/2026), le bloc l'est aussi, et cette règle est abandonnée.
5. **Amendement explicite à RG-TBRH-13 point 9 et S-TBRH-02** : l'interdiction du taux d'absence par service et de l'ancienneté vise les **6 cartes**. Ce bloc en est la **seule exception**, soumise au seuil de 10 pour l'absentéisme (RG-PIN-07), au seuil de 5 pour l'ancienneté et au masquage sous 5 sorties pour la rotation (RG-PIN-08), et à l'accord de l'équipe. Les notes d'amendement correspondantes figurent dans `tableau-de-bord-rh.md` (RG-TBRH-02 et RG-TBRH-13 point 9).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Tableau de bord indisponible pour erreur technique : le bloc est indisponible aussi, sans bloquer l'accueil.
- Bloc ouvert puis page rechargée : il redevient fermé (rien n'est mémorisé, D-042).
**Critères d'acceptation** :
- **Étant donné** 1091 en Vue RH le 15/12/2026, **quand** elle ouvre son tableau de bord, **alors** elle voit 6 cartes **et** un bloc « Aide à la lecture » fermé **et** aucune entrée de menu supplémentaire.
- **Étant donné** le bloc fermé, **quand** on inspecte les échanges avec le serveur, **alors** aucun chiffre d'ancienneté, d'absentéisme ou de rotation n'a été reçu.
**Simplification assumée** : S-PIN-08.

### RG-PIN-04 — Ancienneté moyenne
**Statut** : Proposée
**Source** : CDC §4.1 (`date_embauche`) ; RG-GTA-26 ; C. trav., art. L1234-1 (ancienneté de services continus, **notion simplifiée**).
**Règle** :
1. **Ancienneté d'une personne** = nombre de **mois révolus** entre `date_embauche` et J = (année de J − année d'embauche) × 12 + (mois de J − mois d'embauche), **moins 1** si le quantième de J est inférieur à celui de l'embauche.
2. **Ancienneté moyenne** = (somme des mois révolus de la population ÷ effectif de la population ÷ 12), en **années**, arrondie à **0,1 an** (RG-PIN-10).
3. Aucune ancienneté **individuelle**, aucun minimum ni maximum, aucune médiane, aucun découpage par service : **un seul chiffre global**.
4. Effectif de la population **inférieur à 5** : « Effectif trop réduit pour être détaillé. »
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Embauche le jour J : 0 mois, comptée (active, RG-GTA-26).
- Embauche à une date plus tardive dans le mois que J (ex. 20/12/2025 au 15/12/2026) : 11 mois et non 12.
- Interruptions de contrat ou ancienneté conventionnelle : ignorées (S-PIN-01).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** l'ancienneté moyenne vaut **10,5 ans** (somme 8 293 mois ÷ 66 = 125,7 mois ÷ 12 = 10,47).
- **Étant donné** 1033 (embauche 2006-01-01), **quand** le calcul est fait le 15/12/2026, **alors** son ancienneté est 251 mois (20 ans et 11 mois) **et** elle n'est affichée nulle part.
- **Étant donné** 1075 (embauche 2020-11-01), **quand** le calcul est fait le 15/12/2026, **alors** 73 mois.
**Simplification assumée** : S-PIN-01.

### RG-PIN-05 — Répartition par tranche d'ancienneté
**Statut** : Proposée
**Source** : RG-PIN-04 ; RG-TBRH-06 (seuil de 5) ; RG-TBRH-05.
**Règle** :
1. Quatre tranches, définies sur les mois révolus de RG-PIN-04 : « **Moins de 5 ans** » (moins de 60 mois) ; « **5 à moins de 10 ans** » (60 à 119) ; « **10 à moins de 15 ans** » (120 à 179) ; « **15 ans et plus** » (180 et plus).
2. Affichage : nombre et pourcentage de la population (arrondi à 0,1 %, RG-PIN-10). Tranche à 0 : non affichée.
3. **Seuil d'anonymat de RG-TBRH-06 appliqué tel quel** : une tranche de 1 à 4 personnes est regroupée dans « Autres (effectifs réduits) » (avec fusion si le regroupement reste sous 5) ; le serveur n'envoie jamais le détail d'une petite tranche.
4. **Pas de croisement** (tranche × service, tranche × contrat).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Pile à 60 mois : tranche « 5 à moins de 10 ans ».
- Regroupement : l'ordre des tranches n'est plus respecté dans « Autres » (S-PIN-06).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** elle lit « Moins de 5 ans » **15** (22,7 %), « 5 à moins de 10 ans » **20** (30,3 %), « 10 à moins de 15 ans » **16** (24,2 %), « 15 ans et plus » **15** (22,7 %) ; total 66.
- **Étant donné** une copie où la `date_embauche` de 1092 vaut 2021-12-15, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** 1092 compte 60 mois : « Moins de 5 ans » **15**, « 5 à moins de 10 ans » **20**.
- **Étant donné** une copie où la `date_embauche` de 1092 vaut 2021-12-16, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** 1092 compte 59 mois : « Moins de 5 ans » **16**, « 5 à moins de 10 ans » **19**.
- **Étant donné** une copie où 3 personnes de la tranche « 15 ans et plus » ont une `date_fin_contrat` au 2026-12-01 (il en reste 12), puis une copie où 11 des 15 sont sorties (il en reste 4), **quand** 1091 ouvre le bloc, **alors** dans le second cas la tranche n'est pas affichée seule, elle est dans « Autres (effectifs réduits) » d'au moins 5 personnes, **et** la réponse du serveur ne contient pas « 4 ».
**Simplification assumée** : S-PIN-06.

### RG-PIN-06 — Absentéisme par équipe : formule et période
**Statut** : Proposée
**Validation** : non validée (question Q-PIN-03)
**Source** : RG-TBRH-07 ; RG-GTA-51, 52, 54, 55, 57 ; D-042, D-051.
**Règle** :
1. **Équipe = service** (`code_service`, codes autorisés de D-005), comme la carte « Répartition ». Pas d'équipe hiérarchique (S-PIN-05). Les équipes **affichables** et le regroupement sont définis en RG-PIN-07 (seuil de 10) ; une équipe regroupée est calculée **comme un seul ensemble** (jours d'absence et jours théoriques additionnés).
2. **Absentéisme d'une équipe** = **jours d'absence pour 100 jours ouvrés** = (jours d'absence de l'équipe ÷ jours ouvrés théoriques de l'équipe) × 100, où :
   - **jours d'absence** = somme, sur les personnes de l'équipe (population de lecture, RG-PIN-01), des jours ouvrés d'absences **« Validée »** (ou **Maladie « Prise en compte »**) compris entre le **1er du mois et J inclus**, avec la pondération de RG-GTA-55 (0 pour week-end ou férié, 1 par jour, 0,5 par demi-journée) ; **tous types confondus** ;
   - **jours ouvrés théoriques** = (nombre de jours ouvrés du 1er du mois à J, RG-GTA-55) × (effectif de l'équipe).
3. **C'est le même calcul que le taux de la carte « Absences »** (RG-TBRH-07), restreint à une équipe : même fonction serveur, même population, même période. Le nombre de « jours pour 100 jours ouvrés » est donc **le même nombre** que le « % » de la carte.
4. Seules les absences validées comptent ; une absence validée puis annulée ne compte plus. Temps partiel **non proratisé** (RG-GTA-57).
5. Résultat arrondi à **0,1** (RG-PIN-10). Jours ouvrés écoulés = 0 : « Non applicable ».
6. **Le type d'absence n'est jamais lu ni affiché** ; aucune variante « hors maladie ».
7. **Le serveur ne renvoie que la valeur** (D-108, NC-PIN-03) : **ni jours d'absence (numérateur), ni jours théoriques (dénominateur), ni effectif** de l'équipe. Les calculs intermédiaires restent dans le serveur.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Le 15/12/2026 : 11 jours ouvrés écoulés (01 au 04, 07 au 11, 14 et 15/12) ; le 23/12/2026 : 17.
- Absence à cheval sur deux mois : seuls les jours du mois en cours, jusqu'à J, comptent.
- Demi-journée : 0,5 jour comptabilisé.
- Freelance (ex. 1030 avec une indisponibilité « Autre ») : hors population, non comptée.
- Absence « En attente » ou « Refusée » : non comptée.
- Le 02/01/2027 (samedi, aucun jour ouvré écoulé en janvier) : « Non applicable ».
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, un CP de 1004 (RH) validé du 21/12/2026 au 23/12/2026 (3 jours) et une RTT de 1010 (RH) validée le 18/12/2026 (1 jour), **quand** 1091 ouvre le bloc le 23/12/2026, **alors** « Autres (effectifs réduits) » (30 personnes, RH comprise) affiche **0,8** jour d'absence pour 100 jours ouvrés (4 ÷ (17 × 30) = 0,78) **et** IT, LOG et VENTES **0,0** ; **la réponse du serveur ne contient ni « RH », ni « 4 », ni « 510 », ni « 30 »**.
- **Étant donné** une Maladie de 1004 prise en compte les 14/12/2026 et 15/12/2026, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** « Autres (effectifs réduits) » affiche **0,6** (2 ÷ (11 × 30) = 0,61) **et** la carte « Absences » affiche 0,3 % (2 ÷ (11 × 66)), **et** le mot « Maladie » n'apparaît ni à l'écran ni dans la réponse du serveur, **et** celle-ci ne contient ni jours d'absence, ni jours théoriques, ni effectif.
- **Étant donné** 3 jours d'absence validés pour des personnes du service IT (12 personnes), **quand** 1091 ouvre le bloc le 15/12/2026, **alors** IT affiche **2,3** (3 ÷ (11 × 12) = 2,27).
- **Étant donné** le fichier conforme importé sans aucune absence, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** chaque ligne affichée (IT, LOG, VENTES, Autres) affiche **0,0** (et non « Non applicable »).
- **Étant donné** un CP de 1004 « En attente » du 21/12/2026 au 23/12/2026, **quand** 1091 ouvre le bloc le 23/12/2026, **alors** RH affiche 0,0.
**Simplification assumée** : S-PIN-04, S-PIN-05.

### RG-PIN-07 — Absentéisme par équipe : seuil de 10, regroupement, sans effectif
**Statut** : Proposée
**Validation** : non validée (amendée le 21/11/2026, D-108 ; NC-PIN-02 et 03)
**Source** : RG-TBRH-06 (seuil de 5, **relevé à 10 pour l'absentéisme seulement**) ; RG-GTA-122 point 8 ; RGPD art. 5 §1 c ; D-108 ; avis `docs/rgpd/people-insights.md`.
**Règle** :
1. Le **seuil de 10** s'applique à l'**effectif de la population de lecture** de chaque équipe (freelances non comptés) : une équipe de **1 à 9 personnes** n'est jamais affichée seule ; elle est regroupée dans « **Autres (effectifs réduits)** ». Si le regroupement reste **sous 10**, il est **fusionné** avec la plus petite équipe d'au moins 10 (RG-TBRH-06 point 2, seuil relevé). **Le seuil de 5 reste valable pour l'ancienneté** (RG-PIN-04 et 05).
2. **Aucune équipe de 10 ou plus** et regroupement total sous 10 (population de lecture inférieure à 10, ou aucune équipe assez grande pour recevoir la fusion) : « **Non applicable** », aucun découpage.
3. Le serveur n'envoie **jamais** le détail d'une équipe regroupée, ni son code, ni son effectif.
4. **Affichage** : une ligne par équipe affichable : **code du service et valeur seulement**. **L'effectif n'est plus affiché** (D-108, NC-PIN-03). Tri **alphabétique** du code, « Autres » en dernier. **Aucun classement par valeur, aucune couleur d'alerte, aucun seuil « bon / mauvais »**.
5. **Réponse du serveur** : pour chaque ligne, uniquement le code (ou « Autres ») et la valeur arrondie. **Ni effectif, ni numérateur (jours d'absence), ni dénominateur (jours théoriques).**
6. Pas de ligne « Toute l'entreprise » : le chiffre global reste celui de la carte « Absences ». **Limite reconnue** (S-PIN-09) : le total des absences du mois reste **déductible** par recoupement de la carte « Absences » et de la population visible dans les tranches ; cela n'ouvre aucun droit au RH_ADMIN, qui lit déjà toutes les absences. À citer dans le rapport L4.
7. Aucune équipe hiérarchique, aucun découpage croisé.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Une équipe de **exactement 10** est affichée seule ; 9 est regroupée.
- Une équipe passe sous 10 après une sortie : elle disparaît dans « Autres » dès l'affichage suivant.
- Regroupement de 30 personnes (15/12/2026) : valeur calculée sur l'ensemble des 30, pas de moyenne de valeurs d'équipes.
- Fusion : l'équipe de 10 ou plus absorbée n'apparaît plus seule ; « Autres » regroupe alors plus de 10 personnes.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** elle lit **4 lignes** : IT, LOG, VENTES, puis « Autres (effectifs réduits) » (30 personnes, DIR 5 + MKT 7 + RH 7 + COMPTA 6 + ACHAT 3 + JUR 2) **et** aucune ligne ne porte d'effectif **et** DIR, MKT, RH, COMPTA, ACHAT et JUR n'apparaissent jamais séparément.
- **Étant donné** le même état, **quand** on inspecte la réponse du serveur, **alors** elle ne contient ni « DIR », ni « MKT », ni « RH », ni « COMPTA », ni « ACHAT », ni « JUR », ni aucun des nombres 12, 11, 13, 30, 66 pour l'absentéisme.
- **Étant donné** une copie réduite aux actifs hors freelances de IT (12), ACHAT (3) et JUR (2), **quand** 1091 ouvre le bloc le 15/12/2026, **alors** le regroupement ACHAT + JUR (5) est sous 10 : il est fusionné avec IT, **et** une seule ligne « Autres (effectifs réduits) » est affichée, **et** la réponse ne contient ni « IT », ni « ACHAT », ni « JUR ».
- **Étant donné** une copie ne comportant que 8 actifs hors freelances, **quand** 1091 ouvre le bloc, **alors** « Non applicable » **et** aucun découpage n'est renvoyé.
- **Étant donné** une copie où 3 personnes de VENTES (13) ont une `date_fin_contrat` au 2026-12-01 (10 restent), **quand** 1091 ouvre le bloc le 15/12/2026, **alors** VENTES (10) est encore affichée seule ; **si** une 4e personne part (9 restent), **alors** VENTES est dans « Autres ».
**Simplification assumée** : S-PIN-06, S-PIN-09.

### RG-PIN-08 — Rotation sur 12 mois glissants : formule exacte
**Statut** : Proposée
**Validation** : non validée (question Q-PIN-02)
**Source** : RG-GTA-26 ; RG-TBRH-04 points 2 et 3 ; D-004, D-024. Aucune définition légale : formule usuelle simplifiée.
**Règle** :
1. **D0** = J moins 12 mois (même quantième ; si ce jour n'existe pas, dernier jour du mois). La **fenêtre** couvre les jours **après D0, jusqu'à J inclus**.
2. **Entrées** = personnes de la population dont `date_embauche` est comprise entre **D0 + 1 jour** et **J** inclus (comme RG-TBRH-04 : embauchée le jour J = entrée).
3. **Sorties** = personnes de la population dont `date_fin_contrat` est comprise entre **D0** et **J − 1** inclus (comme RG-TBRH-04 : le jour J, la personne est encore active). **Toute fin de contrat compte** (CDD, stage, alternance, CDI), sans motif : le fichier n'en contient pas (S-PIN-03).
4. **E1** = effectif de la population actif à J. **E0** = effectif de la même population qui aurait été actif à **D0** (RG-GTA-26 appliquée à D0 : `date_embauche` ≤ D0 et `date_fin_contrat` vide ou ≥ D0).
5. **Effectif moyen** = (E0 + E1) ÷ 2.
6. **Taux de rotation sur 12 mois** = **Sorties ÷ Effectif moyen × 100**, arrondi à **0,1 %** (RG-PIN-10).
7. Effectif moyen **inférieur à 5** ou nul : « Non applicable ». **Aucun découpage** (par service, contrat ou manager) : un seul chiffre global.
8. **Masquage sous 5 sorties ou sous 5 entrées (D-108, NC-PIN-01 ; aligné sur le code le 22/11/2026, ANO-PIN-01)** : avec **1 à 4 sorties**, le taux **n'est ni calculé pour l'affichage ni envoyé** ; l'écran affiche « **Moins de 5 sorties sur la période, non détaillé.** ». Le serveur ne renvoie alors **ni le nombre de sorties, ni le taux, ni l'effectif moyen, ni E0, ni E1**. **Il en va de même avec 1 à 4 entrées** : l'effectif moyen et le taux sont masqués aussi (« Moins de 5 entrées »), car l'effectif moyen (E0 + E1) ÷ 2 rapproché de E1 affiché permettrait de retrouver le nombre exact d'entrées, et, avec un taux visible, celui des sorties masquées. **L'effectif moyen et le taux ne sont donc affichés que si les entrées ET les sorties valent 0 ou 5 et plus.** Avec **0 sortie** (et 0 ou 5 et plus entrées), il affiche « 0 sortie » et « 0,0 % » (aucune personne n'est désignée). **À partir de 5 sorties et de 5 entrées** (ou 0), nombre, effectif moyen et taux sont affichés. Les entrées suivent la même règle de masquage (RG-PIN-09).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Personne entrée **et** sortie dans la fenêtre : comptée dans les deux.
- **Exactement 5 sorties** : affichées (seuil « moins de 5 » = 1 à 4).
- `date_fin_contrat` = D0 : sortie comptée ; = J : pas encore sortie.
- 12 mois qui glissent : le 28/03/2027, 1081 (fin le 28/03/2026) est encore une sortie ; le 29/03/2027, elle sort de la fenêtre (hors calendrier du projet : test unitaire seulement).
- Les dates viennent de la fiche actuelle : aucun historique de mouvements n'est conservé ; une personne purgée ou non importée n'existe pas ici (limite, S-PIN-03).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** (calcul interne du serveur : D0 = 15/12/2025, E0 = 67, E1 = 66, 1 sortie : 1081, stagiaire dont la fin de stage est le 28/03/2026) l'écran affiche « **Moins de 5 sorties sur la période, non détaillé.** » **sans taux**, **et** la réponse du serveur ne contient ni « 1,5 », ni « 66,5 », ni le nombre de sorties, ni E0 ni E1.
- **Étant donné** une copie où la `date_fin_contrat` de 1004 vaut 2026-12-10, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** 2 sorties (1081 et 1004) : même message « Moins de 5 sorties », sans taux ; **le 10/12/2026**, 1004 est encore active : 1 sortie, même message.
- **Étant donné** une copie où 1101 (CDI, service IT) est ajoutée avec `date_embauche` 2026-02-02, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** 1 entrée et 1 sortie : « Moins de 5 entrées » et « Moins de 5 sorties », sans taux.
- **Étant donné** une copie où 1033, 1075 et deux autres actifs embauchés avant le 15/12/2025 ont une `date_fin_contrat` au 2026-06-30 (avec 1081, cela fait **5 sorties**), **quand** 1091 ouvre le bloc le 15/12/2026, **alors** E0 = 67, E1 = 62, entrées 0, sorties **5**, effectif moyen **64,5** et rotation **7,8 %** (5 ÷ 64,5 = 7,75), **et** le contrôle interne 62 = 67 + 0 − 5 réussit.
- **Étant donné** une copie où la fin de contrat de 1081 est effacée et où personne d'autre n'est sorti, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** 0 sortie et rotation **0,0 %**.
- **Étant donné** la copie à **5 sorties** ci-dessus **plus** 1101 (CDI, service IT, `date_embauche` 2026-02-02, soit **1 entrée**), **quand** 1091 ouvre le bloc le 15/12/2026, **alors** elle lit « Moins de 5 entrées » et « 5 » sorties, **sans effectif moyen ni taux** (le 7,8 % n'apparaît plus) ; et la réponse du serveur ne contient ni « 64,5 », ni « 7,8 », ni le nombre exact d'entrées.
- **Étant donné** une copie à **5 entrées et 5 sorties** (5 embauches datées entre le 16/12/2025 et le 15/12/2026, 5 fins de contrat), **quand** 1091 ouvre le bloc, **alors** nombre d'entrées, nombre de sorties, effectif moyen (62 d'après le jeu de test de recette) et rotation (8,1 %) sont affichés.
**Simplification assumée** : S-PIN-03, S-PIN-10.

### RG-PIN-09 — Entrées et sorties : lecture, masquage sous 5 et contrôle côté serveur
**Statut** : Proposée
**Validation** : non validée (amendée le 21/11/2026, D-108 ; NC-PIN-01)
**Source** : RG-PIN-08 ; RG-TBRH-04 ; RG-TBRH-14 ; avis `docs/rgpd/people-insights.md`.
**Règle** :
1. Le bloc affiche, avec la rotation, **entrées, sorties et effectif moyen** sur les 12 mois, avec leur période en toutes lettres (« du 16/12/2025 au 15/12/2026 »), **seulement quand ils ne désignent personne** : **entrées ou sorties de 1 à 4** = « Moins de 5 entrées » / « Moins de 5 sorties », **sans nombre** ; **0** = « 0 » ; **5 ou plus** = nombre exact. **L'effectif moyen et le taux ne sont affichés que si les entrées ET les sorties sont à 0 ou à 5 et plus** (RG-PIN-08 point 8, aligné sur le code le 22/11/2026, ANO-PIN-01). **Aucun nom, aucune date individuelle.**
2. **Contrôle de cohérence** : E1 = E0 + entrées − sorties (même population), **calculé et vérifié côté serveur (test automatique), sans jamais être envoyé** à l'écran. Sinon, anomalie à corriger.
3. **Pas de doublon avec la carte « Effectifs »** : celle-ci affiche entrées et sorties **du mois** ; ce bloc, **les 12 mois**. Les deux libellés portent leur période. Les entrées et sorties du mois sont **incluses** dans celles des 12 mois.
4. Une sortie de la carte « Effectifs » (RG-TBRH-04, tous contrats, freelances compris) et une sortie d'ici (hors freelances) peuvent différer d'un freelance ; l'écran dit « freelances non comptés ».
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : sortie d'un freelance : comptée sur la carte « Effectifs » du mois, pas dans ce bloc.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 lit la carte « Effectifs » le 15/12/2026 (entrées 0, sorties 0 en décembre 2026) et le bloc, **alors** le bloc affiche « 0 » entrée et « Moins de 5 sorties » (la sortie de 1081 date de mars 2026), **sans** nombre exact ni taux : les deux écrans restent cohérents.
- **Étant donné** le fichier conforme importé, **quand** le test automatique du serveur vérifie 66 = 67 + 0 − 1, **alors** il réussit **et** aucun de ces trois nombres n'est dans la réponse.
- **Étant donné** la copie à 5 sorties de RG-PIN-08, **quand** 1091 ouvre le bloc, **alors** elle lit « 0 » entrée, « 5 » sorties, effectif moyen 64,5 et rotation 7,8 %.
- **Étant donné** la même copie à laquelle on ajoute 1101 (embauche le 02/02/2026, 1 entrée), **quand** 1091 ouvre le bloc, **alors** elle lit « Moins de 5 entrées », « 5 » sorties, **sans** effectif moyen ni taux (ANO-PIN-01).
**Simplification assumée** : aucune.

### RG-PIN-10 — Arrondis, valeurs vides, « Non applicable »
**Statut** : Proposée
**Source** : RG-TBRH-12 ; RG-GTA-122 point 2.
**Règle** :
1. Calcul sur des entiers (mois, demi-journées), **arrondi à l'écart de zéro** pour la moitié (7,05 → 7,1).

| Indicateur | Arrondi | Exemple |
|---|---|---|
| Ancienneté moyenne | 0,1 an | 10,47 → **10,5 ans** |
| Part d'une tranche | 0,1 % | 15 ÷ 66 = 22,727 → **22,7 %** |
| Absentéisme | 0,1 jour pour 100 jours ouvrés | 4 ÷ 510 = 0,784 → **0,8** |
| Rotation (à partir de 5 sorties) | 0,1 % | 5 ÷ 64,5 = 7,75 → **7,8 %** |
| Effectif moyen (à partir de 5 sorties) | 0,5 (moitié de somme entière) | (67 + 62) ÷ 2 = **64,5** |

2. **Jamais de division par zéro** : dénominateur nul = « Non applicable ».
3. **0 réel** (aucune absence) affiché « 0,0 », différent de « Non applicable » (rien à mesurer).
4. **Erreur technique** sur un indicateur : « Cet indicateur est momentanément indisponible. » sans bloquer les deux autres.
5. Somme des pourcentages à 99,9 % ou 100,1 % : acceptée (22,7 + 30,3 + 24,2 + 22,7 = 99,9).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : 0,05 → 0,1 ; 0,04 → 0,0.
**Critères d'acceptation** :
- **Étant donné** 4 jours d'absence sur 510 jours théoriques (17 jours ouvrés × 30 personnes), **quand** le bloc est calculé, **alors** il affiche « 0,8 ».
- **Étant donné** une panne de l'indicateur de rotation seul, **quand** 1091 ouvre le bloc, **alors** l'ancienneté et l'absentéisme s'affichent **et** la rotation affiche « Cet indicateur est momentanément indisponible. »
**Simplification assumée** : aucune.

### RG-PIN-11 — Libellé « aide à la lecture » et formulation neutre
**Statut** : Proposée
**Source** : RGPD art. 4 §4 (profilage) et art. 22 (décision automatisée) ; plan-avant-soutenance chantier 6.
**Règle** :
1. En tête du bloc, **toujours visible**, la phrase : « **Aide à la lecture, pas une décision.** Ces chiffres décrivent des groupes, jamais une personne. »
2. Les libellés sont **descriptifs et neutres** : « Ancienneté moyenne », « Jours d'absence pour 100 jours ouvrés », « Rotation sur 12 mois (toutes fins de contrat) ». Interdits : « risque », « alerte », « à surveiller », « préoccupant », « bon », « mauvais », « talent », « fidélité », « départ probable ».
3. Aucune **couleur d'alerte** ni flèche de tendance. Les nombres sont donnés avec leur définition courte (infobulle).
4. Rien dans le bloc ne déclenche une action (pas de bouton « contacter », pas de lien nominatif).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : bloc imprimé ou capturé : la phrase fait partie du bloc (pas de masquage).
**Critères d'acceptation** :
- **Étant donné** 1091 qui ouvre le bloc le 15/12/2026, **quand** il s'affiche, **alors** la phrase « Aide à la lecture, pas une décision. » est visible **sans** clic supplémentaire.
- **Étant donné** la réponse du serveur et le texte de l'écran, **quand** on cherche les mots « risque », « alerte », « probable », « surveiller », **alors** aucun n'apparaît.
**Simplification assumée** : aucune.

### RG-PIN-12 — Ce qui est exclu
**Statut** : Proposée
**Source** : RG-TBRH-13 ; RG-GTA-123 ; RG-ENT-18, 19, 26 ; RGPD art. 5 §1 c, art. 9 ; D-042, D-051.
**Règle** : le bloc **ne contient jamais**, et le serveur **ne renvoie jamais** :
1. **Prédiction** de départ, d'absence ou de performance ; **score de risque de départ** ou score individuel de toute nature ;
2. **Comparaison, classement ou liste de personnes** ; aucun nom, matricule, e-mail ;
3. **Salaire** (individuel, moyen ou masse salariale) ;
4. **Potentiel**, **9-box**, résultat d'entretien, évaluation ;
5. **Type d'absence**, notamment la **Maladie**, et tout indice indirect (« hors maladie », « dont arrêt ») ;
6. **Âge**, date de naissance, genre, niveau de formation, compétences ;
7. **Motif de départ** ; **décision automatisée** ; **alerte nominative** ou relance ;
8. **Découpages croisés** et découpage de la rotation ; **effectif, jours d'absence et jours théoriques** des lignes d'absentéisme ; **nombre exact de sorties ou d'entrées sous 5**, taux et effectif moyen correspondants ; **export** des chiffres ; comparaison avec une période précédente ;
9. **Seuil de bon ou de mauvais** et indicateur de « climat social » interprété.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : un appel direct qui réclame une donnée exclue (« rotation par service », « absentéisme de 1004 ») reçoit « Oups, cette page n'est pas pour toi. » sans donnée.
**Critères d'acceptation** :
- **Étant donné** 1091 en Vue RH, **quand** on inspecte la réponse du serveur du bloc, **alors** elle ne contient aucun nom, identifiant de collaborateur, salaire, solde, type d'absence, potentiel, position 9-box, âge ni motif.
- **Étant donné** 1091, **quand** elle appelle directement « rotation par service », **alors** elle est refusée **et** n'obtient aucune donnée.
**Simplification assumée** : S-PIN-07.

### RG-PIN-13 — Cohérence avec RG-TBRH et le tableau de bord manager
**Statut** : Proposée
**Source** : RG-TBRH-04, 05, 07, 14 ; RG-GTA-114 à 126.
**Règle** :
1. **Aucun chiffre contradictoire** : mêmes définitions que le tableau de bord RH pour « actif » (RG-GTA-26), jour ouvré (RG-GTA-55), population hors freelances (RG-TBRH-07), seuil de 5 (RG-TBRH-06), arrondi (RG-TBRH-12), date de référence (RG-TBRH-03).
2. **Absentéisme** : le nombre total de jours d'absence de toutes les équipes (regroupées comprises) est **égal** à celui de la carte « Absences » ; les deux utilisent **la même fonction du serveur**. Cette égalité est vérifiée par un **test automatique côté serveur** : ces jours ne sont **pas** envoyés dans la réponse du bloc (D-108).
3. **Pas de doublon** : le bloc ne reprend ni le nombre d'actifs, ni la répartition par service ou contrat, ni les entrées et sorties du mois, ni le taux global d'absence (RG-PIN-07 point 6, RG-PIN-09 point 3).
4. **Tableau de bord manager** (RG-GTA-114 à 126) : **inchangé**, il ne reçoit aucun de ces trois indicateurs. « Mes tâches » n'en reprend aucun.
5. **Effectifs** : toute différence avec une carte (73 contre 66) est expliquée à l'écran par « freelances non comptés ». Les lignes d'absentéisme n'affichant plus d'effectif (RG-PIN-07), aucune différence de service n'est visible.
6. **Amendement signalé** : RG-TBRH-02 (plafond de 6 cartes) et RG-TBRH-13 point 9 / S-TBRH-02 sont **précisés** par RG-PIN-03 point 5.
**Rôles concernés** : RH_ADMIN.
**Cas limites** : une validation de demande modifie l'absentéisme au prochain affichage seulement.
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 prise en compte les 14/12/2026 et 15/12/2026, **quand** 1091 lit la carte « Absences » (0,3 %) et le bloc (« Autres » 0,6 ; IT, LOG, VENTES 0,0), **alors** les deux reposent sur les mêmes 2 jours d'absence (test automatique du serveur : 2 = 2) **et** aucune ne mentionne la Maladie.
- **Étant donné** le fichier conforme importé, **quand** 1091 lit le bloc, **alors** le nombre « 66 » est cohérent avec RG-TBRH-07 (population 66) et, **dans un test automatique du serveur seulement**, la somme des équipes (12 + 11 + 13 + 30) vaut 66 ; la réponse ne contient pas ces effectifs.
**Simplification assumée** : aucune.

### RG-PIN-14 — Calcul par le serveur, données existantes, traçabilité
**Statut** : Proposée
**Source** : RG-TBRH-15 ; CDC §5.1 ; D-042.
**Règle** :
1. Tout est **calculé par le serveur** à l'ouverture du bloc, avec les droits de la personne connectée ; rien dans le navigateur.
2. **Aucune donnée nouvelle, aucune migration, aucun cumul stocké** : `date_embauche`, `date_fin_contrat`, `type_contrat`, `code_service` (fiche collaborateur) ; absences validées et calendrier des fériés (RG-GTA-55).
3. Le serveur renvoie **uniquement** : l'ancienneté moyenne, les tranches (nombre, part), les équipes (code ou « Autres » et **valeur seulement**, sans effectif, numérateur ni dénominateur), puis entrées, sorties, effectif moyen et rotation **seulement quand RG-PIN-08 et 09 les autorisent** (0 ou 5 et plus ; sinon l'indication « moins de 5 »). **Aucune donnée individuelle, aucune liste.**
4. **Journalisation** : l'ouverture du bloc n'est pas tracée ; les **refus** le sont, **sans aucun paramètre reçu** (RG-PIN-02 points 3 et 4). Les journaux de l'hébergeur et de la base ne contiennent ni nom ni valeur calculée.
5. **Mise à jour** à l'ouverture ou au rechargement, pas en temps réel (S-PIN-08).
6. **Date de référence** : toujours l'horloge du serveur, jamais un paramètre (RG-PIN-01 point 3). **Limite de débit** : RG-PIN-02 point 5.
**Rôles concernés** : système ; RH_ADMIN.
**Cas limites** : base vide (avant import) : « Aucune donnée. », bloc non bloquant.
**Critères d'acceptation** :
- **Étant donné** 1091 qui ouvre le bloc, **quand** on inspecte les accès aux données, **alors** aucune table nouvelle n'est lue ni écrite.
- **Étant donné** 1004 qui appelle directement le bloc, **quand** le serveur répond, **alors** un refus est tracé (auteur 1004, sans paramètre) **et** aucun chiffre n'est renvoyé.
- **Étant donné** 1091 qui ouvre le bloc le 15/12/2026, **quand** on inspecte la réponse d'absentéisme, **alors** chaque ligne ne contient que « IT », « LOG », « VENTES » ou « Autres » et une valeur ; aucun autre champ numérique.
**Simplification assumée** : S-PIN-08, S-PIN-11.

### RG-PIN-15 — Jeu de référence au 15/12/2026 et démonstration
**Statut** : Proposée
**Source** : RG-TBRH-16 ; fichier `docs/donnees/collaborateurs.csv`.
**Règle** : sur le fichier conforme importé le 30/11/2026 et consulté le 15/12/2026, **calculé à la main** (aucun outil de calcul disponible pour cette rédaction ; **à recompter par testeur-qa**, ANO possible si écart) :

| Élément | Valeur attendue |
|---|---|
| Population de lecture | **66** (73 actifs − 7 freelances : 1015, 1030, 1034, 1049, 1051, 1062, 1096) |
| Dont CDI / Alternance | 59 / 7 (Stage et CDD : tous échus, D-004) |
| Somme des mois révolus | **8 293** ; moyenne 125,65 mois = **10,5 ans** |
| Tranches | Moins de 5 ans **15** (22,7 %) ; 5 à moins de 10 ans **20** (30,3 %) ; 10 à moins de 15 ans **16** (24,2 %) ; 15 ans et plus **15** (22,7 %) |
| Équipes (hors freelances), calcul interne | DIR 5 · IT 12 · LOG 11 · MKT 7 · RH 7 · COMPTA 6 · VENTES 13 · ACHAT 3 · JUR 2 (total 66) |
| Équipes **affichées** (seuil de 10) | **IT, LOG, VENTES**, puis **« Autres (effectifs réduits) »** (DIR + MKT + RH + COMPTA + ACHAT + JUR = 30, **non affiché**) ; aucun effectif à l'écran |
| Absentéisme (aucune absence saisie) | **0,0** sur chacune des 4 lignes |
| Rotation 12 mois (calcul interne : D0 = 15/12/2025 ; E0 = 67 ; E1 = 66 ; 0 entrée ; 1 sortie, 1081) | **Affichage : « 0 » entrée ; « Moins de 5 sorties sur la période, non détaillé. » ; aucun taux, aucun effectif moyen** (le 1,5 % n'apparaît plus) |

**Valeurs de démonstration avec absences injectées** (proposition, à confirmer par l'équipe ; absences saisies à la main et validées pour la soutenance, population de 66, 11 jours ouvrés écoulés au 15/12/2026) :

| Service | Absences injectées (jours ouvrés validés, tous types) | Calcul | Affiché |
|---|---|---|---|
| IT (12) | 3 jours (par exemple 3 jours de CP validés pour une personne du service IT) | 3 ÷ (11 × 12) = 2,27 | **2,3** |
| LOG (11) | 2 jours (une Maladie de 2 jours prise en compte) | 2 ÷ (11 × 11) = 1,65 | **1,7** |
| VENTES (13) | 4 jours | 4 ÷ (11 × 13) = 2,80 | **2,8** |
| Autres (30) | 2 jours (1004, RH, Maladie les 14 et 15/12/2026) | 2 ÷ (11 × 30) = 0,61 | **0,6** |

Le total (3 + 2 + 4 + 2 = 11 jours) donne **1,5 %** sur la carte « Absences » (11 ÷ (11 × 66) = 1,52 %). **Attention** : ce 1,5 % est celui de la carte « Absences », sans lien avec l'ancien 1,5 % de rotation, qui n'est plus affiché. Les identifiants des personnes d'IT, LOG et VENTES sont à relever dans le fichier par l'équipe (non fixés ici).

Démonstration en 3 temps (soutenance du 13/01/2027) : (a) 1091 déplie « Aide à la lecture » : 3 indicateurs et la phrase « Aide à la lecture, pas une décision. » ; (b) une Maladie est déclarée dans LOG ou IT et prise en compte par 1091 : la ligne passe de 0,0 à 1,7 (LOG) **sans** le mot « Maladie » et **sans** effectif ; **la démonstration ne se fait plus sur RH** (7 personnes, regroupée dans « Autres ») ; (c) la rotation affiche « Moins de 5 sorties », sans taux : message de protection à commenter ; une équipe qui passe sous 10 disparaît dans « Autres (effectifs réduits) ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- 1100 (ACHAT, alternante, e-mail en double) n'est pas importée : ACHAT vaut 3 en interne (hors freelance 1096), pas 4.
- Le 13/01/2027 : D0 = 13/01/2026 ; E0 = 67 (1081 encore active à cette date) ; 1 sortie : même message « Moins de 5 sorties », sans taux.
- Compter sur les 100 lignes donne 74 actifs, pas 73 : piège de recomptage de RG-TBRH-16.
- Sans absence saisie, les valeurs 0,0 sont affichées sur 4 lignes (et non « Non applicable »).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 déplie le bloc le 15/12/2026, **alors** elle lit : ancienneté moyenne **10,5 ans** ; tranches **15 / 20 / 16 / 15** ; absentéisme **IT 0,0, LOG 0,0, VENTES 0,0, Autres 0,0** (aucun effectif) ; entrées « 0 » ; sorties « Moins de 5 sorties sur la période, non détaillé. » ; **ni taux ni effectif moyen** ; et la réponse du serveur ne contient ni « 1,5 » ni « 66,5 ».
- **Étant donné** le même état le 13/01/2027, **quand** 1091 déplie le bloc, **alors** elle lit encore « Moins de 5 sorties » (sortie de 1081 dans la fenêtre du 14/01/2026 au 13/01/2027), sans taux.
- **Étant donné** les absences injectées du tableau (IT 3 jours, LOG 2, VENTES 4, 1004 2 jours), **quand** 1091 déplie le bloc le 15/12/2026, **alors** elle lit IT **2,3**, LOG **1,7**, VENTES **2,8**, Autres **0,6** ; **et** la carte « Absences » affiche 1,5 %.
- **Étant donné** (ANO-PIN-02, **cas d'entrées de 1 à 4**) une copie où 1101 (CDI, service IT) est ajoutée avec `date_embauche` 2026-02-02 et où 4 actifs ont une fin de contrat au 2026-06-30 (avec 1081 : **5 sorties**), **quand** 1091 ouvre le bloc le 15/12/2026, **alors** elle lit « Moins de 5 entrées », « 5 » sorties, **ni effectif moyen ni taux** (le 7,8 % de la copie à 5 sorties disparaît dès qu'une entrée existe).
- **Étant donné** (ANO-PIN-02, **seuil exact**) une copie à **4 entrées** puis à **5 entrées** (embauches entre le 16/12/2025 et le 15/12/2026) avec 0 sortie après effacement de la fin de contrat de 1081, **quand** 1091 ouvre le bloc, **alors** à 4 entrées elle lit « Moins de 5 entrées » sans taux ; à 5 entrées elle lit « 5 » entrées, l'effectif moyen et « 0,0 % ».
- **Étant donné** (ANO-PIN-02, **démonstration du 13/01/2027**) le fichier conforme, **quand** 1091 ouvre le bloc, **alors** « 0 » entrée et « Moins de 5 sorties », comme le 15/12/2026 : le cas « entrées de 1 à 4 » se joue **sur une copie de test**, pas sur le jeu de la soutenance. Les contrôles CT-PIN-11, 16 et 23 sont à **rejouer par testeur-qa** sur ces copies.
**Simplification assumée** : aucune.

---

## Simplifications assumées (S-PIN-xx)

| N° | Simplification | Pourquoi | Référence |
|---|---|---|---|
| S-PIN-01 | Ancienneté = `date_embauche` jusqu'à J en mois révolus ; ni interruptions de contrat, ni ancienneté conventionnelle, ni reprise d'ancienneté | Le fichier ne contient qu'une date d'embauche | C. trav., art. L1234-1 (simplifié) |
| S-PIN-02 | Freelances exclus des 3 indicateurs (pas des salariés, ni CP ni RTT) | Cohérence avec RG-TBRH-07 et D-008 | RG-TBRH-07 |
| S-PIN-03 | Rotation : toute fin de contrat est une sortie (fin de CDD, de stage, d'alternance comprises), sans motif ; effectif moyen = moyenne de deux dates (D0 et J) ; dates lues sur les fiches actuelles, sans historique | Le fichier n'a ni motif de départ ni historique ; formule usuelle, aucune définition légale | RG-PIN-08 |
| S-PIN-04 | Absentéisme : jours ouvrés (et non ouvrables), population constante au jour J, temps partiel non proratisé, mois en cours jusqu'à J | Cohérence avec RG-GTA-55 et 57 | C. trav., art. L3141-3 (simplifié) ; S-TBRH-04 |
| S-PIN-05 | « Équipe » = service (`code_service`), pas équipe hiérarchique | Même découpage que « Répartition » ; les équipes hiérarchiques ont presque toutes moins de 5 personnes | RG-GTA-128 |
| S-PIN-06 | Deux seuils fixes (D-108) : **5** pour l'ancienneté, **10** pour l'absentéisme par service ; les tranches et équipes regroupées perdent leur ordre. Le seuil de 10 est une convention de l'équipe, **sans fondement légal ni règle CNIL chiffrée connue** | Minimisation RGPD ; réutilisation de RG-TBRH-06 relevée | RGPD art. 5 §1 c |
| S-PIN-07 | Aucun export, comparaison, croisement, prédiction ni score | Hors périmètre ; risque de profilage | RG-PIN-12 |
| S-PIN-08 | Pas de temps réel ni d'historique de tendance : recalcul à l'ouverture du bloc | Pas d'infrastructure dédiée ; pas de donnée stockée | S-TBRH-06 |
| S-PIN-09 | Le **total des absences du mois reste déductible** (carte « Absences » × population visible dans les tranches) malgré l'absence d'effectif sur les lignes ; assumé, car le RH_ADMIN lit déjà toutes les absences. À citer dans le rapport L4 | Impossible de l'empêcher sans retirer la carte « Absences » | D-108 ; RG-PIN-07 point 6 |
| S-PIN-10 | Rotation : sous **5 sorties ou entrées** (1 à 4), ni nombre, ni taux, ni effectif moyen ; « moins de 5 » seulement ; 0 est affiché | Une sortie unique + liste des inactifs = personne nommée | D-108 ; RG-PIN-08 point 8 ; RGPD art. 5 §1 c |
| S-PIN-11 | Limite de **10 appels par minute** (3 appels par ouverture), compteur commun avec le tableau de bord RH, une seule trace par minute en cas de dépassement | Gêner un balayage automatique sans bloquer l'usage normal | D-108 ; RG-PIN-02 point 5 |

---

## Questions ouvertes pour l'équipe (3)

**Q-PIN-01 — Emplacement.** Option A : **bloc dépliable** sous les 6 cartes du tableau de bord RH, sans menu (RG-PIN-03). Option B : page propre atteinte par un lien du tableau de bord, sans menu. Option C : entrée de menu dédiée. **Recommandation : A.** C'est l'option qui compte le moins d'écrans et de clics, et elle évite une entrée de plus dans un menu déjà chargé. La contrepartie est de **préciser RG-TBRH-02 et RG-TBRH-13 point 9**, et le bloc disparaît si le tableau de bord RH est retiré le 19/12/2026. Si l'équipe veut garder les deux indépendants, choisir B.

**Q-PIN-02 — Définition des sorties de la rotation.** Option A : **toute fin de contrat** compte (CDI, CDD, stage, alternance), avec libellé « toutes fins de contrat ». Option B : seulement les fins de CDI. **Recommandation : A.** Le fichier ne donne pas de motif de départ, donc on ne sait pas distinguer un départ voulu d'une fin de contrat prévue ; B afficherait 0,0 % le 15/12/2026 (la seule sortie est un stage). A reste honnête si le libellé le dit.

**Q-PIN-03 — Période de l'absentéisme par équipe.** Option A : **mois civil jusqu'à aujourd'hui**, comme la carte « Absences » (RG-PIN-06). Option B : 12 mois glissants. **Recommandation : A**, pour garantir qu'aucun chiffre ne contredise la carte. Limite à dire en soutenance : un mois sur une équipe de 5 à 7 personnes varie beaucoup, et le chiffre vaut 0,0 tant qu'aucune absence n'est saisie.

---

**Q-PIN-04 — Compteur de débit commun (D-108).** Option A : les appels du bloc comptent aussi dans le plafond de 30 du tableau de bord RH, et le bloc seul est plafonné à 10 (lecture retenue, RG-PIN-02 point 5). Option B : un seul plafond de 10 par minute pour tout le tableau de bord RH. **Recommandation : A**, qui ne gêne pas l'usage normal du tableau de bord. À confirmer.

**Q-PIN-05 — Confirmation de D-108.** L'avis RGPD est appliqué « par défaut, à confirmer » : l'équipe valide-t-elle les seuils de 10 et de « moins de 5 » et la démonstration sur IT, LOG ou VENTES ? Sinon, option du repli de l'avis : seuil « strictement supérieur à 5 ».

---

## Points à transmettre

- **rgpd-securite** : avis rendu (`docs/rgpd/people-insights.md`) et intégré par D-108. À vérifier à la relecture : lecture du compteur commun (Q-PIN-04), tests CT-PIN-09 à 19 sur les nouvelles valeurs (CT-PIN-14 : message « Moins de 5 sorties » ; CT-PIN-15 : copie à 5 sorties = 7,8 %), CT-PIN-10 sur le seuil de 10.
- **ux-ui** : texte exact de la phrase d'aide à la lecture, infobulles de définition, messages « Effectif trop réduit pour être détaillé. », « Moins de 5 sorties sur la période, non détaillé. » et « Non applicable », message du refus pour dépassement de débit, libellé « freelances non comptés », lignes d'absentéisme **sans effectif**, bloc fermé par défaut, aucune couleur d'alerte.
- **Consolidation** : S-PIN-01 à 11 reprises dans `docs/regles/simplifications.md`.
