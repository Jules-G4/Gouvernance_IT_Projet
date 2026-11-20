# Règles de gestion : People Insights (aide à la lecture RH)

> **Auteur** : agent rh-metier (appui du Product Owner RH) ; **première version** : 20/11/2026.
> **Statut du document** : **toutes les règles sont « Proposée »**. Étape 1 du circuit (CLAUDE.md §7). Suite : avis rgpd-securite (profilage), maquette ux-ui, **validation de l'équipe**, puis code.
> **Origine** : chantier 6 de `docs/produit/plan-avant-soutenance.md` (D-099, note 38/50). Date de coupure : **19/12/2026** (non terminé et non recetté = retiré).
> **Sources** : `tableau-de-bord-rh.md` (RG-TBRH-01 à 16, surtout 02, 04, 06, 07, 12, 13, 14) ; `import-csv.md` (RG-GTA-26, actif / inactif) ; `gta.md` (RG-GTA-55, 57) ; `tableau-de-bord-manager.md` (RG-GTA-117, 121, 122, 123) ; D-004, D-008, D-024, D-042, D-051, D-099.
> **Données de référence** : `docs/donnees/collaborateurs.csv` importé le 30/11/2026, consulté le **15/12/2026** : 98 lignes importées (1038 et 1100 rejetées pour e-mail en double), **73 actifs** dont **7 freelances**, donc **66 personnes** dans la population de lecture.
> **Numérotation** : RG-PIN-01 et suivantes. Simplifications : S-PIN-01 et suivantes.

## Ce qu'il faut retenir (pour toute l'équipe)

1. People Insights = **3 chiffres de groupe** qui aident à lire l'entreprise : **ancienneté**, **absentéisme par équipe**, **rotation sur 12 mois**. Ce n'est **pas** de la prédiction : aucun score, aucune alerte sur une personne, aucune décision automatique.
2. Réservé au **RH_ADMIN en Vue RH**. Le **manager n'y a pas accès** (justification en RG-PIN-02).
3. **Aucun écran de plus, aucune entrée de menu** : un **bloc dépliable** en bas du tableau de bord RH, fermé par défaut (RG-PIN-03).
4. **Même population que le tableau de bord RH** : actifs **hors freelances** (66 le 15/12/2026), mêmes jours ouvrés, même seuil de **5**, mêmes arrondis. Aucun chiffre ne contredit une carte RG-TBRH.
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
| RG-PIN-07 | Absentéisme par équipe : seuil de 5, regroupement, affichage | Proposée |
| RG-PIN-08 | Rotation sur 12 mois glissants : formule exacte | Proposée (Q-PIN-02) |
| RG-PIN-09 | Entrées et sorties du fichier : lecture et contrôle | Proposée |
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
3. **Date de référence J** = date du jour à Paris, à chaque affichage (RG-TBRH-03). Rien n'est mémorisé.
4. **Aucun sélecteur de période**, aucune comparaison avec une période précédente.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Freelance actif (ex. 1015, 1030) : jamais compté, ni au numérateur ni au dénominateur d'un des 3 indicateurs.
- Personne avec « Embauche à venir » : inactive, donc hors population.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** elle voit 3 indicateurs **et** la mention « 66 personnes prises en compte (freelances non comptés) ».
- **Étant donné** le même état, **quand** elle compare avec la carte « Effectifs » (73 actifs), **alors** l'écart de 7 est expliqué par la mention « freelances non comptés ».
**Simplification assumée** : S-PIN-02 (freelances exclus).

### RG-PIN-02 — Accès : RH_ADMIN en Vue RH, refus du manager
**Statut** : Proposée
**Source** : RG-TBRH-01 ; RG-GTA-98 ; RG-GTA-122 point 8 ; CDC §5.1 (droits côté serveur) ; D-024.
**Règle** :
1. Seul un **RH_ADMIN en Vue RH** obtient les chiffres. Le serveur **refuse** toute lecture à un MANAGER, à un COLLABORATEUR et à un RH_ADMIN en Vue manager ou collaborateur : « Oups, cette page n'est pas pour toi. », sans aucun chiffre. Un appel sans vue précisée vaut « collaborateur » (refusé).
2. **Le manager n'a pas accès, même sur sa ligne, même avec un seuil de 5.** Raisons : (a) le tableau de bord manager exclut déjà tout taux d'absentéisme et tout effectif détaillé (RG-GTA-117, RG-TBRH-14 point 6) ; (b) la rotation repose sur des **sorties** : le manager ne voit pas les inactifs (D-024), ce chiffre lui apprendrait des informations qu'il n'a pas le droit de voir ; (c) les équipes d'un manager comptent presque toutes moins de 5 personnes (RG-GTA-128 : 2 à 4), donc le seuil masquerait presque tout ; (d) un indicateur d'équipe donné à un manager invite à comparer des managers, ce qui sort de l'« aide à la lecture » ; (e) un écran de moins.
3. Chaque **refus** est journalisé (qui, quand, motif), sans les chiffres demandés (RG-TBRH-15 point 4). L'ouverture du bloc par le RH n'est pas tracée.
**Rôles concernés** : RH_ADMIN (Vue RH) ; refus pour MANAGER et COLLABORATEUR.
**Cas limites** :
- 1015 (RH_ADMIN freelance) : même droit que 1091, car le droit vient du profil d'accès ; elle n'est pas comptée dans les chiffres.
- 1094 (MANAGER, 67 personnes dans sa ligne) : refusé.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre sa Vue RH le 15/12/2026, **alors** le bloc est disponible.
- **Étant donné** 1091 en « Vue manager », **quand** elle appelle directement l'ancienneté, l'absentéisme ou la rotation, **alors** elle reçoit « Oups, cette page n'est pas pour toi. » **et** aucun chiffre.
- **Étant donné** 1094 (MANAGER), **quand** il appelle directement le bloc, **alors** il est refusé, **sans** aucun chiffre, **et** un refus est tracé (auteur 1094, date, motif).
**Simplification assumée** : aucune (choix de minimisation à valoriser en soutenance).

### RG-PIN-03 — Emplacement : bloc dépliable du tableau de bord RH
**Statut** : Proposée (question Q-PIN-01)
**Source** : plan-avant-soutenance (« moins d'écrans ») ; RG-TBRH-02 et 13.
**Règle** (option A recommandée) :
1. People Insights est un **bloc dépliable** placé **sous les 6 cartes** du tableau de bord RH, **fermé par défaut**, intitulé « Aide à la lecture » (le nom commercial « People Insights » reste interne). **Aucune page, aucune entrée de menu**.
2. Le bloc **n'est pas une 7e carte** : le plafond de 6 cartes de RG-TBRH-02 vise les cartes.
3. Les chiffres ne sont **demandés au serveur qu'à l'ouverture** du bloc.
4. **Dépendance** : le bloc suit le sort du tableau de bord RH. Si celui-ci est retiré (coupure du 19/12/2026), le bloc l'est aussi, et cette règle est abandonnée.
5. **Amendement explicite à RG-TBRH-13 point 9 et S-TBRH-02** : l'interdiction du taux d'absence par service et de l'ancienneté vise les **6 cartes**. Ce bloc en est la **seule exception**, soumise au seuil de 5 (RG-PIN-07) et à l'accord de l'équipe.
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
**Statut** : Proposée (question Q-PIN-03)
**Source** : RG-TBRH-07 ; RG-GTA-51, 52, 54, 55, 57 ; D-042, D-051.
**Règle** :
1. **Équipe = service** (`code_service`, codes autorisés de D-005), comme la carte « Répartition ». Pas d'équipe hiérarchique (S-PIN-05).
2. **Absentéisme d'une équipe** = **jours d'absence pour 100 jours ouvrés** = (jours d'absence de l'équipe ÷ jours ouvrés théoriques de l'équipe) × 100, où :
   - **jours d'absence** = somme, sur les personnes de l'équipe (population de lecture, RG-PIN-01), des jours ouvrés d'absences **« Validée »** (ou **Maladie « Prise en compte »**) compris entre le **1er du mois et J inclus**, avec la pondération de RG-GTA-55 (0 pour week-end ou férié, 1 par jour, 0,5 par demi-journée) ; **tous types confondus** ;
   - **jours ouvrés théoriques** = (nombre de jours ouvrés du 1er du mois à J, RG-GTA-55) × (effectif de l'équipe).
3. **C'est le même calcul que le taux de la carte « Absences »** (RG-TBRH-07), restreint à une équipe : même fonction serveur, même population, même période. Le nombre de « jours pour 100 jours ouvrés » est donc **le même nombre** que le « % » de la carte.
4. Seules les absences validées comptent ; une absence validée puis annulée ne compte plus. Temps partiel **non proratisé** (RG-GTA-57).
5. Résultat arrondi à **0,1** (RG-PIN-10). Jours ouvrés écoulés = 0 : « Non applicable ».
6. **Le type d'absence n'est jamais lu ni affiché** ; aucune variante « hors maladie ».
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Le 15/12/2026 : 11 jours ouvrés écoulés (01 au 04, 07 au 11, 14 et 15/12) ; le 23/12/2026 : 17.
- Absence à cheval sur deux mois : seuls les jours du mois en cours, jusqu'à J, comptent.
- Demi-journée : 0,5 jour comptabilisé.
- Freelance (ex. 1030 avec une indisponibilité « Autre ») : hors population, non comptée.
- Absence « En attente » ou « Refusée » : non comptée.
- Le 02/01/2027 (samedi, aucun jour ouvré écoulé en janvier) : « Non applicable ».
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, un CP de 1004 (RH) validé du 21/12/2026 au 23/12/2026 (3 jours) et une RTT de 1010 (RH) validée le 18/12/2026 (1 jour), **quand** 1091 ouvre le bloc le 23/12/2026, **alors** RH affiche **3,4** jours d'absence pour 100 jours ouvrés (4 ÷ (17 × 7) = 3,36) **et** toutes les autres équipes **0,0**.
- **Étant donné** une Maladie de 1004 prise en compte les 14/12/2026 et 15/12/2026, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** RH affiche **2,6** (2 ÷ (11 × 7) = 2,60) **et** la carte « Absences » affiche 0,3 % (2 ÷ (11 × 66)), **et** le mot « Maladie » n'apparaît ni à l'écran ni dans la réponse du serveur.
- **Étant donné** le fichier conforme importé sans aucune absence, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** chaque équipe affiche **0,0** (et non « Non applicable »).
- **Étant donné** un CP de 1004 « En attente » du 21/12/2026 au 23/12/2026, **quand** 1091 ouvre le bloc le 23/12/2026, **alors** RH affiche 0,0.
**Simplification assumée** : S-PIN-04, S-PIN-05.

### RG-PIN-07 — Absentéisme par équipe : seuil de 5, regroupement, affichage
**Statut** : Proposée
**Source** : RG-TBRH-06 ; RG-GTA-122 point 8 ; RGPD art. 5 §1 c.
**Règle** :
1. Le **seuil de 5** de RG-TBRH-06 s'applique à l'**effectif de la population de lecture** de chaque équipe (freelances non comptés) : une équipe de **1 à 4 personnes** n'est jamais affichée seule ; elle est regroupée dans « **Autres (effectifs réduits)** », avec **fusion** avec la plus petite équipe d'au moins 5 si le regroupement reste sous 5 (RG-TBRH-06 point 2).
2. Total de la population inférieur à 5 : « Effectif trop réduit pour être détaillé. »
3. Le serveur n'envoie **jamais** le détail d'une équipe regroupée, ni son code.
4. **Affichage** : une ligne par équipe : code du service, effectif entre parenthèses, valeur. Tri **alphabétique** du code, « Autres » en dernier. **Aucun classement par valeur, aucune couleur d'alerte, aucun seuil « bon / mauvais »**.
5. Pas de ligne « Toute l'entreprise » : le chiffre global reste celui de la carte « Absences » (pas de doublon).
6. Aucune équipe hiérarchique, aucun découpage croisé.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- L'effectif d'une équipe ici (hors freelances) peut différer de celui de la carte « Répartition » (avec freelances) : COMPTA 6 contre 7 ; l'écran le précise (« freelances non comptés »).
- Une équipe passe sous 5 après une sortie : elle disparaît dans « Autres » dès l'affichage suivant.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** elle lit : DIR (5), IT (12), LOG (11), MKT (7), RH (7), COMPTA (6), VENTES (13), puis « Autres (effectifs réduits) » (5 = ACHAT 3 + JUR 2) ; **et** ACHAT et JUR n'apparaissent jamais séparément.
- **Étant donné** une copie où 1099 (ACHAT) a une `date_fin_contrat` au 2026-12-01, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** ACHAT (2) + JUR (2) = 4 est fusionné avec DIR (5) : « Autres (effectifs réduits) » de **9** personnes, **et** la réponse du serveur ne contient ni « DIR », ni « ACHAT », ni « JUR ».
- **Étant donné** une copie ne comportant que 4 actifs hors freelances, **quand** 1091 ouvre le bloc, **alors** « Effectif trop réduit pour être détaillé. » **et** aucun découpage n'est renvoyé.
**Simplification assumée** : S-PIN-06.

### RG-PIN-08 — Rotation sur 12 mois glissants : formule exacte
**Statut** : Proposée (question Q-PIN-02)
**Source** : RG-GTA-26 ; RG-TBRH-04 points 2 et 3 ; D-004, D-024. Aucune définition légale : formule usuelle simplifiée.
**Règle** :
1. **D0** = J moins 12 mois (même quantième ; si ce jour n'existe pas, dernier jour du mois). La **fenêtre** couvre les jours **après D0, jusqu'à J inclus**.
2. **Entrées** = personnes de la population dont `date_embauche` est comprise entre **D0 + 1 jour** et **J** inclus (comme RG-TBRH-04 : embauchée le jour J = entrée).
3. **Sorties** = personnes de la population dont `date_fin_contrat` est comprise entre **D0** et **J − 1** inclus (comme RG-TBRH-04 : le jour J, la personne est encore active). **Toute fin de contrat compte** (CDD, stage, alternance, CDI), sans motif : le fichier n'en contient pas (S-PIN-03).
4. **E1** = effectif de la population actif à J. **E0** = effectif de la même population qui aurait été actif à **D0** (RG-GTA-26 appliquée à D0 : `date_embauche` ≤ D0 et `date_fin_contrat` vide ou ≥ D0).
5. **Effectif moyen** = (E0 + E1) ÷ 2.
6. **Taux de rotation sur 12 mois** = **Sorties ÷ Effectif moyen × 100**, arrondi à **0,1 %** (RG-PIN-10).
7. Effectif moyen **inférieur à 5** ou nul : « Non applicable ». **Aucun découpage** (par service, contrat ou manager) : un seul chiffre global.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Personne entrée **et** sortie dans la fenêtre : comptée dans les deux.
- `date_fin_contrat` = D0 : sortie comptée ; = J : pas encore sortie.
- 12 mois qui glissent : le 28/03/2027, 1081 (fin le 28/03/2026) est encore une sortie ; le 29/03/2027, elle sort de la fenêtre (hors calendrier du projet : test unitaire seulement).
- Les dates viennent de la fiche actuelle : aucun historique de mouvements n'est conservé ; une personne purgée ou non importée n'existe pas ici (limite, S-PIN-03).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** D0 = 15/12/2025, E0 = **67** (66 actifs + 1081, stagiaire dont la fin de stage est le 28/03/2026), E1 = **66**, entrées **0**, sorties **1** (1081), effectif moyen **66,5** et rotation **1,5 %** (1 ÷ 66,5 = 1,50 %).
- **Étant donné** une copie où la `date_fin_contrat` de 1004 vaut 2026-12-10, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** E1 = 65, sorties **2** (1081 et 1004), effectif moyen **66,0** et rotation **3,0 %** (2 ÷ 66 = 3,03 %) ; **le 10/12/2026**, 1004 est encore active : sorties 1.
- **Étant donné** une copie où 1101 (CDI, service IT) est ajoutée avec `date_embauche` 2026-02-02, **quand** 1091 ouvre le bloc le 15/12/2026, **alors** entrées **1**, sorties **1**, E0 = 67, E1 = 67, rotation **1,5 %** (1 ÷ 67 = 1,49 %).
**Simplification assumée** : S-PIN-03.

### RG-PIN-09 — Entrées et sorties du fichier : lecture et contrôle
**Statut** : Proposée
**Source** : RG-PIN-08 ; RG-TBRH-04 ; RG-TBRH-14.
**Règle** :
1. Le bloc affiche, avec la rotation, **trois nombres** : entrées, sorties et effectif moyen sur les 12 mois, avec leur période en toutes lettres (« du 16/12/2025 au 15/12/2026 »). **Aucun nom, aucune date individuelle.**
2. **Contrôle de cohérence** : E1 = E0 + entrées − sorties (même population). Sinon, anomalie à corriger (test automatique).
3. **Pas de doublon avec la carte « Effectifs »** : celle-ci affiche entrées et sorties **du mois** ; ce bloc, **les 12 mois**. Les deux libellés portent leur période. Les entrées et sorties du mois sont **incluses** dans celles des 12 mois.
4. Une sortie de la carte « Effectifs » (RG-TBRH-04, tous contrats, freelances compris) et une sortie d'ici (hors freelances) peuvent différer d'un freelance ; l'écran dit « freelances non comptés ».
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : sortie d'un freelance : comptée sur la carte « Effectifs » du mois, pas dans ce bloc.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 lit la carte « Effectifs » le 15/12/2026 (entrées 0, sorties 0 en décembre 2026) et le bloc (sorties 1 sur 12 mois), **alors** les deux sont cohérents : la sortie de 1081 date de mars 2026.
- **Étant donné** le fichier conforme importé, **quand** le test automatique vérifie 66 = 67 + 0 − 1, **alors** il réussit.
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
| Absentéisme | 0,1 jour pour 100 jours ouvrés | 4 ÷ 119 = 3,36 → **3,4** |
| Rotation | 0,1 % | 1 ÷ 66,5 = 1,504 → **1,5 %** |
| Effectif moyen | 0,5 (moitié de somme entière) | (67 + 66) ÷ 2 = **66,5** |

2. **Jamais de division par zéro** : dénominateur nul = « Non applicable ».
3. **0 réel** (aucune absence) affiché « 0,0 », différent de « Non applicable » (rien à mesurer).
4. **Erreur technique** sur un indicateur : « Cet indicateur est momentanément indisponible. » sans bloquer les deux autres.
5. Somme des pourcentages à 99,9 % ou 100,1 % : acceptée (22,7 + 30,3 + 24,2 + 22,7 = 99,9).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : 0,05 → 0,1 ; 0,04 → 0,0.
**Critères d'acceptation** :
- **Étant donné** 4 jours d'absence sur 119 jours théoriques, **quand** le bloc est calculé, **alors** il affiche « 3,4 ».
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
8. **Découpages croisés** et découpage de la rotation ; **export** des chiffres ; comparaison avec une période précédente ;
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
2. **Absentéisme** : le nombre total de jours d'absence de toutes les équipes (regroupées comprises) est **égal** à celui de la carte « Absences » ; les deux utilisent **la même fonction du serveur**.
3. **Pas de doublon** : le bloc ne reprend ni le nombre d'actifs, ni la répartition par service ou contrat, ni les entrées et sorties du mois, ni le taux global d'absence (RG-PIN-07 point 5, RG-PIN-09 point 3).
4. **Tableau de bord manager** (RG-GTA-114 à 126) : **inchangé**, il ne reçoit aucun de ces trois indicateurs. « Mes tâches » n'en reprend aucun.
5. **Effectifs** : toute différence avec une carte (73 contre 66, COMPTA 7 contre 6) est expliquée à l'écran par « freelances non comptés ».
6. **Amendement signalé** : RG-TBRH-02 (plafond de 6 cartes) et RG-TBRH-13 point 9 / S-TBRH-02 sont **précisés** par RG-PIN-03 point 5.
**Rôles concernés** : RH_ADMIN.
**Cas limites** : une validation de demande modifie l'absentéisme au prochain affichage seulement.
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 prise en compte les 14/12/2026 et 15/12/2026, **quand** 1091 lit la carte « Absences » (0,3 %) et le bloc (RH 2,6 ; autres équipes 0,0), **alors** les deux reposent sur les mêmes 2 jours d'absence **et** aucune ne mentionne la Maladie.
- **Étant donné** le fichier conforme importé, **quand** 1091 lit le bloc, **alors** le nombre « 66 » est cohérent avec RG-TBRH-07 (population 66) et la somme des équipes affichées (7 + 12 + 6 + 13 + 11 + 7 + 5 + 5) vaut 66.
**Simplification assumée** : aucune.

### RG-PIN-14 — Calcul par le serveur, données existantes, traçabilité
**Statut** : Proposée
**Source** : RG-TBRH-15 ; CDC §5.1 ; D-042.
**Règle** :
1. Tout est **calculé par le serveur** à l'ouverture du bloc, avec les droits de la personne connectée ; rien dans le navigateur.
2. **Aucune donnée nouvelle, aucune migration, aucun cumul stocké** : `date_embauche`, `date_fin_contrat`, `type_contrat`, `code_service` (fiche collaborateur) ; absences validées et calendrier des fériés (RG-GTA-55).
3. Le serveur renvoie **uniquement** : l'ancienneté moyenne, les tranches (nombre, part), les équipes (code ou « Autres », effectif, valeur), entrées, sorties, effectif moyen, rotation. **Aucune donnée individuelle, aucune liste.**
4. **Journalisation** : l'ouverture du bloc n'est pas tracée ; les **refus** le sont (RG-PIN-02).
5. **Mise à jour** à l'ouverture ou au rechargement, pas en temps réel (S-PIN-08).
**Rôles concernés** : système ; RH_ADMIN.
**Cas limites** : base vide (avant import) : « Aucune donnée. », bloc non bloquant.
**Critères d'acceptation** :
- **Étant donné** 1091 qui ouvre le bloc, **quand** on inspecte les accès aux données, **alors** aucune table nouvelle n'est lue ni écrite.
- **Étant donné** 1004 qui appelle directement le bloc, **quand** le serveur répond, **alors** un refus est tracé (auteur 1004) **et** aucun chiffre n'est renvoyé.
**Simplification assumée** : S-PIN-08.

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
| Équipes (hors freelances) | DIR 5 · IT 12 · LOG 11 · MKT 7 · RH 7 · COMPTA 6 · VENTES 13 · Autres (ACHAT 3 + JUR 2) 5 |
| Absentéisme (aucune absence saisie) | **0,0** pour chaque équipe |
| Rotation 12 mois | D0 = 15/12/2025 ; E0 = 67 ; E1 = 66 ; entrées 0 ; sorties 1 (1081) ; effectif moyen 66,5 ; **1,5 %** |

Démonstration en 3 temps (soutenance du 13/01/2027) : (a) 1091 déplie « Aide à la lecture » : 3 indicateurs et la phrase « Aide à la lecture, pas une décision. » ; (b) 1004 déclare une Maladie, 1091 la prend en compte : RH passe à 2,6 **sans** le mot « Maladie » ; (c) une équipe passe sous 5 : elle disparaît dans « Autres (effectifs réduits) ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- 1100 (ACHAT, alternante, e-mail en double) n'est pas importée : ACHAT vaut 3 ici (hors freelance 1096), pas 4.
- Le 13/01/2027 : D0 = 13/01/2026 ; E0 = 67 (1081 encore active à cette date) ; rotation **1,5 %** également.
- Compter sur les 100 lignes donne 74 actifs, pas 73 : piège de recomptage de RG-TBRH-16.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 déplie le bloc le 15/12/2026, **alors** elle lit : ancienneté moyenne **10,5 ans** ; tranches **15 / 20 / 16 / 15** ; équipes **DIR 5, IT 12, LOG 11, MKT 7, RH 7, COMPTA 6, VENTES 13, Autres 5** ; absentéisme **0,0** partout ; entrées **0**, sorties **1**, effectif moyen **66,5**, rotation **1,5 %**.
- **Étant donné** le même état le 13/01/2027, **quand** 1091 déplie le bloc, **alors** la rotation vaut **1,5 %** (sortie de 1081 dans la fenêtre du 14/01/2026 au 13/01/2027).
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
| S-PIN-06 | Seuil unique et fixe de 5 ; les tranches regroupées perdent leur ordre ; un groupe de 5 à 6 personnes reste lisible par recoupement avec l'équipe concernée | Minimisation RGPD ; réutilisation de RG-TBRH-06 | RGPD art. 5 §1 c |
| S-PIN-07 | Aucun export, comparaison, croisement, prédiction ni score | Hors périmètre ; risque de profilage | RG-PIN-12 |
| S-PIN-08 | Pas de temps réel ni d'historique de tendance : recalcul à l'ouverture du bloc | Pas d'infrastructure dédiée ; pas de donnée stockée | S-TBRH-06 |

---

## Questions ouvertes pour l'équipe (3)

**Q-PIN-01 — Emplacement.** Option A : **bloc dépliable** sous les 6 cartes du tableau de bord RH, sans menu (RG-PIN-03). Option B : page propre atteinte par un lien du tableau de bord, sans menu. Option C : entrée de menu dédiée. **Recommandation : A.** C'est l'option qui compte le moins d'écrans et de clics, et elle évite une entrée de plus dans un menu déjà chargé. La contrepartie est de **préciser RG-TBRH-02 et RG-TBRH-13 point 9**, et le bloc disparaît si le tableau de bord RH est retiré le 19/12/2026. Si l'équipe veut garder les deux indépendants, choisir B.

**Q-PIN-02 — Définition des sorties de la rotation.** Option A : **toute fin de contrat** compte (CDI, CDD, stage, alternance), avec libellé « toutes fins de contrat ». Option B : seulement les fins de CDI. **Recommandation : A.** Le fichier ne donne pas de motif de départ, donc on ne sait pas distinguer un départ voulu d'une fin de contrat prévue ; B afficherait 0,0 % le 15/12/2026 (la seule sortie est un stage). A reste honnête si le libellé le dit.

**Q-PIN-03 — Période de l'absentéisme par équipe.** Option A : **mois civil jusqu'à aujourd'hui**, comme la carte « Absences » (RG-PIN-06). Option B : 12 mois glissants. **Recommandation : A**, pour garantir qu'aucun chiffre ne contredise la carte. Limite à dire en soutenance : un mois sur une équipe de 5 à 7 personnes varie beaucoup, et le chiffre vaut 0,0 tant qu'aucune absence n'est saisie.

---

## Points à transmettre

- **rgpd-securite** : avis sur le risque de **profilage** (art. 4 §4, art. 22), le seuil de 5 pour DIR (5 personnes, recoupement possible), l'absence d'accès manager, la fusion « Autres » côté serveur et le fait que la rotation s'appuie sur des fiches d'inactifs visibles du seul RH_ADMIN (D-024).
- **ux-ui** : texte exact de la phrase d'aide à la lecture, infobulles de définition, message « Effectif trop réduit pour être détaillé. », libellé « freelances non comptés », bloc fermé par défaut, aucune couleur d'alerte.
- **Consolidation** : reprendre S-PIN-01 à 08 dans `docs/regles/simplifications.md` (non modifié ici).
