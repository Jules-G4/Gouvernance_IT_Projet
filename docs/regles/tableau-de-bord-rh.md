# Règles de gestion : Tableau de bord RH (Vue RH du RH_ADMIN)

> **Auteur** : agent rh-metier (appui du Product Owner RH) ; **première version** : 20/11/2026.
> **Statut du document** : **toutes les règles sont « Proposée »**. Étape 1 du circuit (CLAUDE.md §7). Suite : droits (rgpd-securite), maquette (ux-ui), puis **validation de l'équipe** avant tout code.
> **Origine** : chantier 4 de `docs/produit/plan-avant-soutenance.md` (D-099) ; point U9 de `docs/produit/revue-recette-utilisateur.md` (« qu'est-ce qui m'attend ? »). Date de coupure du plan : **19/12/2026** (non terminé et non recetté = retiré).
> **Sources** : `tableau-de-bord-manager.md` (RG-GTA-114 à 129, surtout 121, 122, 123, 126, 127) ; `gta.md` (RG-GTA-26, 55, 57, 98) ; `accueil-collaborateur.md` (RG-GTA-141, bloc « Mes tâches ») ; `module-b-recrutement.md` (RG-REC-14, 28, 30, 31, 35 à 37) ; `module-c-entretiens.md` (RG-ENT-05, 12) ; décisions D-005, D-024, D-042, D-051.
> **Données de référence** : `docs/donnees/collaborateurs.csv` importé le 30/11/2026, consulté le 15/12/2026 : 98 lignes importées, **73 actifs** dont **7 freelances** (et aucun stagiaire actif), **8 lignes Alternance** dont **7 actives importées** (recompté le 20/11/2026, RG-TBRH-16), **12 lignes de service « RH »** dont **7 actives** (RG-GTA-127). Le service de 1091 est « DIR ».
> **Numérotation** : RG-TBRH-01 et suivantes (suite propre à ce tableau de bord). Simplifications : S-TBRH-01 et suivantes.

## Ce qu'il faut retenir (pour toute l'équipe)

1. Le tableau de bord RH est une **photo agrégée** de l'entreprise : des **chiffres**, jamais des personnes. Il répond à « où en est-on ? ». La liste des choses à faire (« qu'est-ce qui m'attend ? ») reste dans **« Mes tâches »** de l'accueil : les deux ne se répètent pas.
2. **6 cartes**, pas une de plus : Effectifs ; Répartition ; Absences ; Recrutement ; Entretiens ; Onboarding.
3. **Période par défaut** : le **mois civil en cours** pour les flux (entrées, sorties, absences), **aujourd'hui** pour les stocks (actifs, absents, candidats). Aucun sélecteur, aucune comparaison N-1.
4. **Santé** : jamais de type d'absence. Les absences sont comptées **tous types confondus** (Maladie comprise), sans aucune mention.
5. **Seuil d'anonymat de 5** pour tout découpage de **collaborateurs** (service, contrat) : une part de moins de 5 personnes n'est jamais affichée seule.
6. **Aucune donnée nouvelle**, aucune migration : tout est recalculé à partir des données déjà spécifiées.
7. Cette suite **remplace** RG-GTA-127 (tableau de bord RH conditionnel) : voir la question Q-TBRH-03.

## Sommaire des règles

| N° | Objet | Statut |
|---|---|---|
| RG-TBRH-01 | Accès : RH_ADMIN, vue RH active, refus côté serveur | Proposée |
| RG-TBRH-02 | Les 6 cartes : liste, ordre, justification, plafond | Proposée |
| RG-TBRH-03 | Date de référence, période par défaut, rien n'est mémorisé | Proposée |
| RG-TBRH-04 | Carte « Effectifs » : actifs, entrées, sorties | Proposée |
| RG-TBRH-05 | Carte « Répartition » : par service et par type de contrat | Proposée |
| RG-TBRH-06 | Seuil d'anonymat (moins de 5 personnes) | Proposée |
| RG-TBRH-07 | Carte « Absences » : taux d'absence du mois | Proposée (Q-TBRH-01) |
| RG-TBRH-08 | Carte « Absences » : absents aujourd'hui et santé | Proposée |
| RG-TBRH-09 | Carte « Recrutement » : offres ouvertes, candidats par étape, délai moyen | Proposée (Q-TBRH-02) |
| RG-TBRH-10 | Carte « Entretiens » : avancement des campagnes | Proposée |
| RG-TBRH-11 | Carte « Onboarding » : fiches en cours et avancement | Proposée |
| RG-TBRH-12 | Arrondis, valeurs vides, module non disponible | Proposée |
| RG-TBRH-13 | Ce qui est exclu | Proposée |
| RG-TBRH-14 | Cohérence avec « Mes tâches » et le tableau de bord manager | Proposée |
| RG-TBRH-15 | Calcul par le serveur, données existantes, traçabilité | Proposée |
| RG-TBRH-16 | Jeu de référence et démonstration | Proposée |

---

### RG-TBRH-01 — Accès : RH_ADMIN, vue RH active, refus côté serveur
**Statut** : Proposée
**Source** : CDC §5.1 ; RG-GTA-95, 98 ; RG-REC-35 point 1 ; D-099.
**Règle** :
1. Le tableau de bord RH est l'**accueil de la « Vue RH »** d'un RH_ADMIN. Il n'existe qu'**en Vue RH active**.
2. Le serveur **refuse** toute lecture (page ou chiffre d'une carte) à un MANAGER, à un COLLABORATEUR, et à un RH_ADMIN dont la vue active est « manager » ou « collaborateur » : « Oups, cette page n'est pas pour toi. » Aucun chiffre n'est renvoyé.
3. Un appel qui ne précise pas la vue est traité comme « collaborateur » (donc refusé, RG-GTA-98).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- 1015 (RH_ADMIN, freelance) : même droit que 1091, car le droit vient du profil d'accès.
- 1094 (MANAGER) : aucun accès, même s'il voit 67 personnes dans sa ligne.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 se connecte en Vue RH le 15/12/2026, **alors** elle voit le tableau de bord RH.
- **Étant donné** 1091 passée en « Vue manager » (si elle a des subordonnés) ou « Vue collaborateur », **quand** elle appelle directement un chiffre du tableau de bord RH, **alors** elle reçoit « Oups, cette page n'est pas pour toi. » **et** aucun chiffre.
- **Étant donné** 1002 (MANAGER), **quand** il appelle directement le tableau de bord RH, **alors** il est refusé **et** n'obtient aucun chiffre.
**Simplification assumée** : aucune.

### RG-TBRH-02 — Les 6 cartes : liste, ordre, justification, plafond
**Statut** : Proposée
> **Note d'amendement du 21/11/2026 (D-108)** : le plafond de 6 cartes vise les cartes ; le bloc dépliable « Aide à la lecture » (`people-insights.md`, RG-PIN-03) n'est pas une 7e carte. Son seuil d'anonymat pour l'absentéisme par service est de **10** (et non 5) ; sa limite de débit (10 appels par minute) partage le compteur du tableau de bord RH. Voir aussi RG-TBRH-13 point 9.
**Source** : plan-avant-soutenance, chantier 4 (« 6 indicateurs en cartes ») ; U9 ; CDC §7.6 (statistiques) ; §8.1 (suivi de campagne).
**Règle** : le tableau de bord affiche **au plus 6 cartes**, dans cet ordre figé, chacune avec **un chiffre principal** et **au plus 2 lignes de détail** :

| Ordre | Carte | Chiffre principal | Pourquoi elle est retenue |
|---|---|---|---|
| 1 | Effectifs | Personnes actives aujourd'hui | Le chiffre de base de toute décision RH ; avec entrées et sorties du mois |
| 2 | Répartition | Par service et par type de contrat | Montre la structure, avec le seuil d'anonymat comme démonstration RGPD |
| 3 | Absences | Taux d'absence du mois | Seul indicateur de climat social exigé par le socle GTA, sans type |
| 4 | Recrutement | Offres ouvertes | Reprend les statistiques du CDC §7.6 (offres, candidats par étape, délai moyen) |
| 5 | Entretiens | % d'entretiens signés | Reprend le suivi de campagne du CDC §8.1 |
| 6 | Onboarding | Fiches en cours | Dernier maillon du module B, avancement visible |

Écartées de la liste des cartes (voir RG-TBRH-13 et 14) : « demandes d'absence en attente » (c'est une tâche, donc dans « Mes tâches ») ; « absents aujourd'hui » (détail de la carte 3).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Module B ou C retiré du périmètre (date de coupure) : sa carte n'est **pas affichée** (RG-TBRH-12) ; on n'affiche jamais « 0 » à sa place.
- Aucune carte « vide » n'est supprimée tant que son module existe : elle affiche son message neutre.
**Critères d'acceptation** :
- **Étant donné** les modules B et C disponibles, **quand** 1091 ouvre sa Vue RH, **alors** elle voit 6 cartes exactement, dans l'ordre Effectifs, Répartition, Absences, Recrutement, Entretiens, Onboarding.
- **Étant donné** le module C retiré, **quand** 1091 ouvre sa Vue RH, **alors** elle voit 5 cartes **et** aucune mention « Entretiens ».
**Simplification assumée** : S-TBRH-01 (6 cartes fixes, non paramétrables).

### RG-TBRH-03 — Date de référence, période par défaut, rien n'est mémorisé
**Statut** : Proposée
**Source** : RG-GTA-126 (date du jour à Paris) ; D-042 (rien de mémorisé).
**Règle** :
1. **Date de référence J** = date du jour à Paris, à chaque affichage.
2. Période par défaut : **mois civil de J** pour les **flux** (entrées, sorties, taux d'absence) ; **J** pour les **stocks** (actifs, absents aujourd'hui, candidats par étape, fiches en cours) ; **depuis l'origine** pour le délai moyen de recrutement et l'avancement des campagnes en cours.
3. **Aucun sélecteur de période**, aucun mois précédent, aucune comparaison avec l'année précédente (RG-TBRH-13).
4. Mise à jour à l'ouverture ou au rechargement de la page, pas en temps réel (S-TBRH-06).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Le 01/01/2027 (férié, vendredi) : le mois est janvier 2027 ; les flux repartent de zéro.
- Page laissée ouverte au passage de minuit : les chiffres ne changent qu'au rechargement.
**Critères d'acceptation** :
- **Étant donné** la date du 15/12/2026, **quand** 1091 ouvre le tableau de bord, **alors** les flux portent sur « décembre 2026 » (01/12 au 15/12) **et** le libellé de la période est affiché sur les cartes concernées.
- **Étant donné** la date du 04/01/2027, **quand** elle le rouvre, **alors** les flux portent sur « janvier 2027 » **et** aucun chiffre de décembre n'est repris.
**Simplification assumée** : S-TBRH-06.

### RG-TBRH-04 — Carte « Effectifs » : actifs, entrées, sorties
**Statut** : Proposée
**Source** : RG-GTA-24, 26 ; D-004, D-024 ; RG-GTA-127 (73 personnes) ; RG-REC-35 point 6.
**Règle** :
1. **Chiffre principal : actifs** = personnes (tous profils, tous types de contrat, freelances compris) dont `date_embauche` ≤ J et (`date_fin_contrat` vide ou ≥ J) (RG-GTA-26).
2. **Entrées du mois** = personnes dont `date_embauche` est comprise entre le 1er du mois et J (inclus). Une embauche **à venir** n'est pas comptée avant son jour d'arrivée.
3. **Sorties du mois** = personnes dont `date_fin_contrat` est comprise entre le 1er du mois et **J − 1** (inclus). Le jour J, la personne est encore active (RG-GTA-116), donc pas encore sortie.
4. Présentation : « 73 personnes actives » ; « Entrées : n · Sorties : n (décembre 2026) ». Pas de solde net, pas de taux de rotation.
5. Aucun nom n'est affiché.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Dans le fichier remis, aucune embauche ni fin de contrat n'a lieu en décembre 2026 : entrées 0 et sorties 0 (les derniers contrats échus s'arrêtent en mars 2026).
- Personne embauchée et sortie dans le même mois : comptée dans les deux.
- Collaborateur créé depuis le module B (RG-REC-44) avec une arrivée à venir : comptée en entrée **à partir du jour d'arrivée**.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le tableau de bord le 15/12/2026, **alors** la carte affiche **73** actifs, entrées **0**, sorties **0**.
- **Étant donné** une copie où la `date_fin_contrat` de 1004 vaut 2026-12-10, importée, **quand** 1091 ouvre le tableau de bord le 15/12/2026, **alors** actifs **72** et sorties **1** ; **le 10/12/2026**, **alors** actifs 73 et sorties 0 (la personne est encore active le jour de sa fin de contrat).
- **Étant donné** 1101 créée le 22/12/2026 avec une arrivée le 04/01/2027, **quand** 1091 ouvre le tableau de bord le 23/12/2026, **alors** 1101 n'est pas comptée ; **le 04/01/2027**, **alors** les entrées de janvier 2027 valent **1** et les actifs **74**.
**Simplification assumée** : décompte simple, sans taux de rotation (S-TBRH-02).

### RG-TBRH-05 — Carte « Répartition » : par service et par type de contrat
**Statut** : Proposée
**Source** : RG-GTA-24 ; D-005 (codes service autorisés) ; RG-TBRH-06.
**Règle** :
1. Deux découpages des **actifs à J**, affichés en barres avec nombres et pourcentages :
   - par **service** (`code_service`, codes autorisés de D-005) ;
   - par **type de contrat** (CDI, CDD, Alternance, Stage, Freelance).
2. **Pourcentage** = part ÷ total des actifs, arrondi à **0,1 %** (RG-TBRH-12). Les modalités à 0 personne ne sont pas affichées.
3. Le **seuil d'anonymat** de RG-TBRH-06 s'applique **à chaque découpage**.
4. Un découpage **croisé** (service × contrat) est **interdit**.
5. Chiffre principal de la carte : le nombre de services représentés ; aucun nom d'individu.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Service « RH » : 7 actifs, supérieur au seuil, affiché seul.
- Service ou contrat à 0 actif : non affiché (le Stage n'apparaît pas le 15/12/2026).
- Somme des pourcentages à 99,9 % ou 100,1 % : acceptée (arrondis).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre la carte le 15/12/2026, **alors** le service RH affiche **7** (9,6 %), **Freelance 7** (9,6 %) **et** la somme des services vaut 73.
- **Étant donné** que la carte est affichée, **quand** 1091 cherche un croisement « service × contrat », **alors** il n'existe pas **et** l'appel direct est refusé.
**Simplification assumée** : S-TBRH-03 (pas de croisement ni de filtre).

### RG-TBRH-06 — Seuil d'anonymat (moins de 5 personnes)
**Statut** : Proposée
**Source** : plan-avant-soutenance chantier 4 (seuil d'agrégation minimum 5) ; RGPD art. 5 §1 c (minimisation) ; RG-GTA-122 point 8 (seuil requis pour tout indicateur non déjà nominatif) ; D-042.
**Règle** : le seuil **S = 5 personnes** s'applique à **tout découpage de collaborateurs** (RG-TBRH-05 et tout découpage futur).
1. Une modalité dont l'effectif est de **1 à 4** n'est **jamais affichée seule** : elle est **regroupée** avec les autres modalités trop petites dans une ligne « Autres (effectifs réduits) ».
2. Si ce regroupement contient lui-même **moins de 5** personnes, il est **fusionné avec la plus petite modalité restante** (≥ 5) pour atteindre au moins 5 ; le libellé reste « Autres (effectifs réduits) ».
3. Si le **total** à découper est **inférieur à 5**, le découpage n'est pas affiché : « Effectif trop réduit pour être détaillé. »
4. Une modalité à **0** n'est pas une modalité (pas de seuil).
5. Le **serveur** applique le regroupement : la réponse ne contient **jamais** le détail des petites modalités (pas un simple masquage à l'écran).
6. Le **total** des actifs (RG-TBRH-04) n'est pas un découpage : pas de seuil.
7. Les **indicateurs globaux** (taux d'absence, délai moyen) ne sont pas des découpages. Le seuil porte seulement sur le **nombre de personnes sur lequel ils s'appuient** pour le taux d'absence (RG-TBRH-07 point 5).
**Rôles concernés** : RH_ADMIN (Vue RH) ; système.
**Cas limites** :
- Deux modalités à 2 et 1 personne : regroupées = 3 (< 5), donc fusion avec la plus petite modalité de 5 ou plus (point 2).
- Une seule petite modalité de 3 : regroupée avec la plus petite modalité ≥ 5, sinon la différence avec le total la révélerait.
- Découpage de 4 personnes au total : message du point 3.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier où 3 actifs du service RH (1004, 1009, 1010) ont une `date_fin_contrat` au 2026-12-01 (il reste **4** actifs en RH), **quand** 1091 ouvre la carte le 15/12/2026, **alors** le service RH n'est **pas** affiché seul **et** est inclus dans « Autres (effectifs réduits) » dont l'effectif est au moins 5 (par fusion, point 2), **et** la réponse du serveur ne contient pas « RH : 4 ».
- **Étant donné** une copie ne comportant que 4 actifs, **quand** 1091 ouvre la carte, **alors** elle lit « Effectif trop réduit pour être détaillé. » **et** aucun découpage n'est renvoyé.
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre la carte, **alors** le service RH (7) est affiché seul.
**Simplification assumée** : seuil unique de 5, fixe (S-TBRH-03).

### RG-TBRH-07 — Carte « Absences » : taux d'absence du mois
**Statut** : Proposée
**Validation** : non validée (question Q-TBRH-01)
**Source** : RG-GTA-51, 52, 54, 55, 57, 121 ; CDC §5.3 ; D-042, D-051.
**Règle** :
1. **Taux d'absence du mois** = **jours d'absence** ÷ **jours ouvrés théoriques**, en pourcentage.
   - **Jours d'absence** = somme, sur les personnes de la population (point 2), des jours **ouvrés** d'absences **« Validée »** (ou « Prise en compte » pour la Maladie) compris **entre le 1er du mois et J** (inclus), avec la pondération de RG-GTA-55 (0 pour week-end et férié, 1 pour un jour, 0,5 pour une demi-journée). **Tous types confondus**, sans distinction.
   - **Jours ouvrés théoriques** = **(nombre de jours ouvrés du 1er du mois à J, RG-GTA-55) × (nombre de personnes de la population)**.
2. **Population** = actifs à J **hors freelances** (pas de CP ni de RTT, D-008). Le temps partiel n'est **pas proratisé** (RG-GTA-57 : même décompte).
3. Seules les absences **validées** comptent (« En attente », « Refusée », « Annulée », « Brouillon » exclues). Une absence validée puis annulée ne compte plus.
4. **Calcul** : en demi-journées entières, pourcentage arrondi à **0,1 %**, la moitié arrondie à l'écart de zéro (RG-TBRH-12).
5. **Seuil** : si la population compte **moins de 5 personnes**, le taux est remplacé par « Non applicable » (RG-TBRH-06 point 7).
6. Si le nombre de jours ouvrés écoulés vaut **0**, le taux est « Non applicable » (jamais « 0 % »).
7. Aucun taux **par service**, par contrat ou par personne (RG-TBRH-13).
8. Rien n'indique la part de la Maladie : même règle que RG-GTA-123 (le serveur n'envoie que le taux).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Le 15/12/2026, jours ouvrés écoulés du mois = **11** (01 au 04, 07 au 11, 14 et 15/12).
- Absence qui commence avant J et se termine après : seuls les jours ≤ J comptent.
- Absence sur un jour férié (25/12/2026) : 0.
- Demi-journée : 0,5 jour comptabilisé.
- Le 02/01/2027 (samedi) : aucun jour ouvré écoulé en janvier (01/01 férié) : « Non applicable ».
- Personne ayant quitté la population au cours du mois : n'est pas dans la population à J, ses jours d'absence du début de mois ne sont pas comptés (S-TBRH-04).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé (population : 73 actifs moins 7 freelances = **66**), un CP de 1004 validé du 21/12/2026 au 23/12/2026 (3 jours) et une RTT de 1010 validée le 18/12/2026 (1 jour), **quand** 1091 ouvre la carte le 23/12/2026 (17 jours ouvrés écoulés : 4 + 5 + 5 + 3), **alors** le taux vaut 4 ÷ (17 × 66) = 4 ÷ 1 122 = **0,4 %**.
- **Étant donné** le même état le 15/12/2026 (11 jours ouvrés écoulés, aucune absence validée), **quand** elle ouvre la carte, **alors** le taux vaut **0,0 %** (et non « Non applicable »).
- **Étant donné** une Maladie de 1004 prise en compte les 14/12/2026 et 15/12/2026, **quand** 1091 ouvre la carte le 15/12/2026, **alors** ces 2 jours sont comptés dans le taux (2 ÷ (11 × 66) = 0,3 %) **et** le mot « Maladie » n'apparaît ni à l'écran ni dans la réponse du serveur.
- **Étant donné** un CP de 1004 « En attente » du 21/12/2026 au 23/12/2026, **quand** 1091 ouvre la carte le 23/12/2026, **alors** ces jours ne sont pas comptés.
- **Étant donné** le 02/01/2027, **quand** 1091 ouvre la carte, **alors** elle lit « Non applicable ».
**Simplification assumée** : S-TBRH-04 (population constante au jour J, temps partiel non proratisé, jours ouvrés et non ouvrables).

### RG-TBRH-08 — Carte « Absences » : absents aujourd'hui et santé
**Statut** : Proposée
**Source** : RG-GTA-120, 123 ; D-042, D-044, D-051 ; RGPD art. 9.
**Règle** :
1. La carte « Absences » porte, en plus du taux, une ligne **« Absents aujourd'hui : n »**.
2. **n** = nombre de **personnes** actives (hors freelances, comme la population de RG-TBRH-07) ayant, au jour J, **au moins une demi-journée** d'absence « Validée » (ou Maladie « Prise en compte ») sur un **jour ouvré**. Une personne comptée une seule fois.
3. Si J n'est **pas un jour ouvré** (week-end, férié), la ligne affiche « Jour non ouvré » au lieu de « 0 ».
4. **Aucun nom**, aucun type, aucun commentaire, aucune couleur par type, aucun compteur « dont maladie » (RG-GTA-123 points 1 à 4).
5. Le serveur n'envoie que **les deux nombres** (taux et n) ; aucun identifiant de demande, statut, valideur ni date de saisie (RG-GTA-123 point 6).
6. Aucun lien nominatif depuis la carte (RG-TBRH-13).
7. Les **demandes en attente** n'y figurent pas (RG-TBRH-14).
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Deux absences le même jour pour la même personne : comptée une fois.
- Freelance 1030 avec une indisponibilité « Autre » : non comptée (hors population).
- 25/12/2026 (férié) : « Jour non ouvré ».
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 prise en compte du 14/12/2026 au 15/12/2026 et une RTT validée de 1010 le 18/12/2026, **quand** 1091 ouvre la carte le 15/12/2026, **alors** « Absents aujourd'hui : **1** » **et** la réponse du serveur ne contient ni nom, ni « Maladie », ni « RTT », ni champ de type.
- **Étant donné** le même état, **quand** 1091 ouvre la carte le 18/12/2026, **alors** « Absents aujourd'hui : **1** » (1010).
- **Étant donné** le 25/12/2026, **quand** 1091 ouvre la carte, **alors** elle lit « Jour non ouvré ».
**Simplification assumée** : aucune (choix de protection des données, à valoriser en soutenance).

### RG-TBRH-09 — Carte « Recrutement » : offres ouvertes, candidats par étape, délai moyen
**Statut** : Proposée
**Validation** : non validée (question Q-TBRH-02)
**Source** : CDC §7.6 ; RG-REC-02, 14, 35, 36, 37 ; D-024.
**Règle** :
1. **Chiffre principal : offres ouvertes** = offres au statut **« Publiée »** (RG-REC-02) à J. Les offres Brouillon, Pourvue et Annulée ne comptent pas.
2. **Candidats par étape** = nombre de cartes **actuellement** dans chacune des colonnes **Nouveau, Présélectionné, Entretien planifié, Offre envoyée**, sur les offres « Publiées » (cartes des colonnes Refusé et Intégré exclues). Le **total** « candidats en cours » est la somme.
3. **Délai moyen de recrutement** = moyenne des délais des offres **Pourvues**, **formule exacte de RG-REC-36** (jours calendaires entre publication et passage en « Intégré »), au **0,1 jour** ; « — » si aucune offre Pourvue ; mention « 1 offre » si une seule.
4. Aucun nom de candidat, aucune source, aucun motif de refus, aucune note ; ni export, ni découpage par poste ou service (ils restent dans les statistiques de RG-REC-36 à 39).
5. Le seuil de RG-TBRH-06 **ne s'applique pas** aux étapes (ordonnées, portant sur des candidats fictifs, pas sur des collaborateurs) : option A de Q-TBRH-02.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Aucune offre Publiée : « Aucune offre ouverte. », sans étapes à 0.
- Offre Publiée sans candidature : comptée dans les offres ouvertes, 0 candidat.
- Candidat revenu en arrière : compté dans sa colonne actuelle seulement (contrairement au taux de conversion, RG-REC-37).
- Pas de taux de conversion sur la carte (reste dans les statistiques).
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » Publiée avec Léa (Entretien planifié) et Karim (Nouveau), et une offre Publiée sans candidature, **quand** 1091 ouvre la carte le 20/12/2026, **alors** offres ouvertes **2**, Nouveau **1**, Entretien planifié **1**, total **2**.
- **Étant donné** « Chargé(e) de paie » publiée le 14/12/2026 et Julie « Intégrée » le 22/12/2026, **quand** 1091 ouvre la carte le 05/01/2027, **alors** le délai moyen affiché vaut **8,0 jours (1 offre)** **et** l'offre n'est plus comptée dans les offres ouvertes ni les étapes.
- **Étant donné** aucune offre Pourvue, **quand** elle ouvre la carte, **alors** le délai moyen est « — ».
**Simplification assumée** : S-TBRH-05 (délai global seulement, non découpé).

### RG-TBRH-10 — Carte « Entretiens » : avancement des campagnes
**Statut** : Proposée
**Source** : CDC §8.1 ; RG-ENT-05, 12.
**Règle** :
1. **Campagne suivie** = campagne non annulée qui contient au moins **un entretien non « Signé »** (hors « Non réalisé — départ »).
2. **Chiffre principal : % d'entretiens signés** sur l'ensemble des campagnes suivies = **entretiens « Signé » ÷ entretiens des campagnes suivies** (hors « Non réalisé — départ », comme RG-ENT-12), **pourcentage entier arrondi à l'unité la plus proche**.
3. Deux lignes de détail : « n campagne(s) suivie(s) » et « n entretien(s) en retard » (non « Signé » après la **date de clôture** de sa campagne, RG-ENT-12).
4. **Aucun** nom, évaluateur, statut individuel, note, objectif, potentiel ou 9-box. Aucun découpage par statut ni par manager.
5. Aucune campagne suivie : « Aucune campagne en cours. »
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Campagne sans entretien « Signé » : 0 %.
- Campagne clôturée mais non terminée : reste suivie tant qu'un entretien n'est pas « Signé ».
- Entretien « Non réalisé — départ » : exclu du numérateur et du dénominateur.
**Critères d'acceptation** :
- **Étant donné** la campagne VENTES (13 entretiens dont 2 « Signé »), **quand** 1091 ouvre la carte, **alors** elle lit **15 %** (2 ÷ 13 = 15,4 %), **1** campagne suivie.
- **Étant donné** la date du 01/04/2027 et une date de clôture au 31/03/2027, **quand** 1091 ouvre la carte, **alors** « 11 entretiens en retard » (13 − 2).
- **Étant donné** que tous les entretiens de la campagne VENTES sont « Signé », **quand** 1091 ouvre la carte, **alors** elle lit « Aucune campagne en cours. » (la campagne n'est plus suivie).
**Simplification assumée** : S-TBRH-05 (chiffre global, sans découpage par campagne).

### RG-TBRH-11 — Carte « Onboarding » : fiches en cours et avancement
**Statut** : Proposée
**Source** : RG-REC-30, 31, 32 ; CDC §7.5.
**Règle** :
1. **Fiche en cours** = fiche d'onboarding dont les tâches **applicables** (6, ou 5 si la tâche 6 est « Sans objet ») ne sont **pas toutes cochées**.
2. **Chiffre principal : nombre de fiches en cours** à J.
3. Une ligne de détail : **avancement moyen** = moyenne simple des avancements (RG-REC-31 point 3) des fiches en cours, pourcentage entier arrondi à l'unité.
4. Aucun nom de nouvel arrivant, aucun nom de manager, aucune date d'essai.
5. Aucune fiche en cours : « Aucun onboarding en cours. »
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** :
- Fiche dont toutes les tâches applicables sont cochées : n'est plus « en cours ».
- Décochage d'une tâche d'une fiche terminée : la fiche redevient en cours au prochain affichage.
- Fiche d'un candidat dont la fiche collaborateur n'est pas créée : comptée (la création ne modifie pas l'onboarding, RG-REC-30).
**Critères d'acceptation** :
- **Étant donné** la fiche de Julie (aucune tâche cochée, créée le 22/12/2026), **quand** 1091 ouvre la carte le 23/12/2026, **alors** **1** fiche en cours **et** avancement moyen **0 %**.
- **Étant donné** « Accueil RH » cochée par 1091 puis « Remise du matériel » et « Accès informatiques » par 1002 (3 tâches sur 6), **quand** elle ouvre la carte, **alors** avancement moyen **50 %**.
- **Étant donné** les 6 tâches cochées, **quand** elle ouvre la carte, **alors** « Aucun onboarding en cours. »
**Simplification assumée** : S-TBRH-05.

### RG-TBRH-12 — Arrondis, valeurs vides, module non disponible
**Statut** : Proposée
**Source** : RG-GTA-122 point 2 ; RG-REC-36, 37 ; RG-ENT-12 ; RG-REC-31.
**Règle** :
1. **Arrondi** : calcul sur des entiers (demi-journées, dixièmes), arrondi à l'écart de zéro pour la moitié.

| Indicateur | Arrondi | Exemple |
|---|---|---|
| Taux d'absence, répartition en % | 0,1 % | 4 ÷ 1 122 = 0,36 % → **0,4 %** |
| Délai moyen | 0,1 jour | 8 jours → « 8,0 jours » |
| % entretiens signés | unité (entier) | 2 ÷ 13 → **15 %** |
| Avancement moyen onboarding | unité (entier) | 1 tâche sur 6 → **17 %** |

2. **Jamais de division par zéro** : dénominateur nul = « Non applicable » (taux, pourcentages) ou « — » (délai).
3. **0 réel** (aucune absence) est affiché « 0 », **différent** de « Non applicable » (rien à mesurer).
4. **Module non disponible** (B ou C retiré ou non recetté) : carte non affichée, aucun message d'erreur à l'utilisateur ; l'équipe consigne le retrait (plan avant soutenance).
5. **Erreur technique** sur une carte : message « Cette carte est momentanément indisponible. », **sans** bloquer les 5 autres.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : somme des pourcentages ≠ 100 % (arrondi) : acceptée (99,9 % ou 100,1 %).
**Critères d'acceptation** :
- **Étant donné** 4 jours d'absence sur 1 122 jours théoriques, **quand** la carte est calculée, **alors** elle affiche « 0,4 % ».
- **Étant donné** une panne du calcul de la carte « Entretiens » seule, **quand** 1091 ouvre le tableau de bord, **alors** les 5 autres cartes s'affichent **et** la carte « Entretiens » affiche « Cette carte est momentanément indisponible. »
**Simplification assumée** : aucune.

### RG-TBRH-13 — Ce qui est exclu
**Statut** : Proposée
**Source** : plan-avant-soutenance chantier 4 ; RG-GTA-123 ; RG-ENT-18, 19, 26 ; RG-REC-35 point 4 ; D-042, D-051.
**Règle** : le tableau de bord RH **ne contient jamais** :
1. **Comparaison N-1** ou évolution (« +5 % vs 2025 ») ;
2. **Requêtes libres**, filtres sur mesure, constructeur de rapport ;
3. **Données individuelles** : aucun nom, matricule, solde, salaire, note, motif, compétence ; aucun lien nominatif depuis une carte ; aucune liste de personnes (les listes restent dans leurs écrans existants, avec leurs droits) ;
4. **Potentiel** (axe Y) et **9-box** ; aucune évaluation individuelle ;
5. **Salaires individuels** ; **aucune masse salariale** ni moyenne de salaire (hors périmètre) ;
6. **Type d'absence**, notamment la Maladie ; aucun indice indirect (RG-GTA-123) ;
7. **Soldes de congés** (moyenne ou autre) : c'est l'objet du tableau de bord manager ;
8. **Export** des cartes (aucun fichier) ;
9. **Découpages croisés** et découpage du taux d'absence par service ; *(Note d'amendement du 21/11/2026, D-108 : exception unique, le bloc « Aide à la lecture » de `people-insights.md` (RG-PIN-03 point 5, RG-PIN-07) affiche l'absentéisme par service **seulement pour les services de 10 personnes ou plus**, les autres étant regroupés, sans effectif ni numérateur. Les 6 cartes restent soumises à cette interdiction.)*
10. **Alertes nominatives** et relances.
Le serveur **ne renvoie pas** ces données : ce n'est pas qu'un masquage à l'écran.
**Rôles concernés** : RH_ADMIN (Vue RH).
**Cas limites** : un appel direct qui réclame un chiffre exclu (par exemple « absents par service ») reçoit « Oups, cette page n'est pas pour toi. » sans donnée.
**Critères d'acceptation** :
- **Étant donné** 1091 en Vue RH, **quand** on inspecte la réponse du serveur du tableau de bord, **alors** elle ne contient aucun nom, aucun identifiant de collaborateur, aucun salaire, aucun solde, aucun champ de type d'absence, de potentiel ou de position 9-box.
- **Étant donné** 1091, **quand** elle appelle directement « taux d'absence par service », **alors** elle est refusée **et** n'obtient aucune donnée.
**Simplification assumée** : S-TBRH-07 (aucune comparaison, requête libre ni export).

### RG-TBRH-14 — Cohérence avec « Mes tâches » et le tableau de bord manager
**Statut** : Proposée
**Source** : RG-GTA-141 (Mes tâches, ligne RH_ADMIN) ; RG-GTA-118, 126 ; U9.
**Règle** :
1. **Partage des rôles** : « Mes tâches » dit **ce que 1091 doit faire** (import à corriger, demandes à décider, entretiens à traiter, candidatures « Nouveau »). Le tableau de bord dit **où en est l'entreprise**. **Aucun** chiffre d'action n'est répété à l'identique des deux côtés, sans quoi il y aurait deux sources à maintenir.
2. Les **demandes d'absence en attente** n'ont **pas de carte** : elles restent dans « Mes tâches » et dans l'écran des absences. La carte « Absences » n'en parle pas (RG-TBRH-08 point 7).
3. Quand un même concept apparaît des deux côtés (ex. candidats en « Nouveau »), il **provient de la même fonction du serveur** : même nombre, au même instant.
4. **Tableau de bord manager** (RG-GTA-114 à 126) : inchangé. Les deux n'ont **pas le même périmètre** : le manager voit son équipe ; le RH voit l'entreprise. La valeur « actifs » du RH (73) est la somme des périmètres, jamais un recalcul différent : même définition de « actif » (RG-GTA-26).
5. **Définitions communes** : jour ouvré et pondération (RG-GTA-55), actif (RG-GTA-26), absence « Absent(e) » sans type (RG-GTA-123), arrondi à l'écart de zéro (RG-GTA-122).
6. Le tableau de bord manager **ne montre pas** les entrées, sorties, répartitions ni taux d'absence de l'entreprise.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Un RH_ADMIN avec subordonnés change de vue : il retrouve ses blocs de manager, pas le tableau de bord RH (RG-TBRH-01).
- Une validation de demande dans « Mes tâches » modifie le taux d'absence au prochain affichage seulement.
**Critères d'acceptation** :
- **Étant donné** 2 demandes en attente chez 1002 et 1091 en Vue RH, **quand** elle ouvre son accueil, **alors** les demandes sont dans « Mes tâches » **et** aucune carte du tableau de bord ne porte ce nombre.
- **Étant donné** 1004 absent le 15/12/2026 (Maladie prise en compte), **quand** 1091 ouvre le tableau de bord RH et 1002 le sien, **alors** 1091 lit « Absents aujourd'hui : 1 » et 1002 lit 1004 « Absent(e) » : même fait, même vocabulaire, aucune mention de la Maladie des deux côtés.
- **Étant donné** le fichier conforme importé, **quand** 1091 lit « 73 actifs », **alors** ce nombre est cohérent avec RG-GTA-127 (73 personnes) et la Vue RH de la liste des collaborateurs.
**Simplification assumée** : aucune.

### RG-TBRH-15 — Calcul par le serveur, données existantes, traçabilité
**Statut** : Proposée
**Source** : RG-GTA-126 ; CDC §5.1 (droits côté serveur) ; D-042.
**Règle** :
1. **Tout est calculé par le serveur**, à chaque affichage, avec les droits de la personne connectée. Aucune carte n'est calculée dans le navigateur.
2. **Aucune donnée nouvelle** : les chiffres sont recalculés à partir de ce qui existe déjà. Aucun cumul n'est stocké.

| Chiffre | Données utilisées (déjà spécifiées) |
|---|---|
| Actifs, entrées, sorties, répartition | fiche collaborateur : `date_embauche`, `date_fin_contrat`, `type_contrat`, `code_service` |
| Taux d'absence, absents aujourd'hui | absences (statut, dates, demi-journées, calendrier des fériés) ; `type_contrat` ; population ci-dessus |
| Offres, candidats par étape | offres (statut) ; cartes du Kanban (colonne actuelle) |
| Délai moyen | offres Pourvues : date de publication, date de passage en « Intégré » (RG-REC-28) |
| Entretiens | entretiens (statut), campagne (date de clôture) |
| Onboarding | fiches et tâches d'onboarding (cochées ou non, « Sans objet ») |

3. Si un champ nécessaire n'existait pas dans le modèle (par exemple la date de passage en « Intégré »), c'est un **écart à signaler à l'équipe** avant tout développement : aucune migration n'est prévue par cette suite.
4. **Journalisation** : l'ouverture du tableau de bord n'est pas tracée ; chaque **refus d'accès** (RG-TBRH-01) l'est (qui, quand, motif).
5. Aucun état de lecture n'est enregistré par personne (D-042).
**Rôles concernés** : système ; RH_ADMIN.
**Cas limites** : base vide (avant import) : cartes « Aucune donnée » ; le tableau de bord n'est pas bloqué.
**Critères d'acceptation** :
- **Étant donné** 1091 qui ouvre le tableau de bord, **quand** on inspecte les accès aux données, **alors** aucune table nouvelle n'est lue ni écrite.
- **Étant donné** 1004 qui appelle directement le tableau de bord RH le 15/12/2026, **quand** le serveur répond, **alors** un refus est tracé (auteur 1004, date, motif) **et** aucun chiffre n'est renvoyé.
**Simplification assumée** : aucune.

### RG-TBRH-16 — Jeu de référence et démonstration
**Statut** : Proposée
**Source** : RG-GTA-127, 128 ; scénario du CDC §5.5 ; démonstration du module B (RG-REC-41).
**Règle** :
1. Jeu de référence (fichier conforme importé le 30/11/2026, consulté le 15/12/2026) : **100 lignes lues, 98 importées** (1038 et 1100 rejetées pour e-mail en double ; **1100, active, du service ACHAT, est donc écartée**) ; actifs **73** ; freelances **7** ; population du taux d'absence **66** ; service RH **7** ; entrées **0** ; sorties **0** ; **11** jours ouvrés écoulés.
2. Répartitions **recomptées indépendamment par testeur-qa le 20/11/2026 (PV `docs/recette/pv-tableau-de-bord-rh.md`, § 3) sur les 73 actifs** :

| Par service | Nombre | Part |
|---|---|---|
| VENTES | 15 | 20,5 % |
| IT | 14 | 19,2 % |
| LOG | 12 | 16,4 % |
| COMPTA | 7 | 9,6 % |
| MKT | 7 | 9,6 % |
| RH | 7 | 9,6 % |
| DIR | 5 | 6,8 % |
| Autres (effectifs réduits) = ACHAT 4 + JUR 2 | 6 | 8,2 % |

| Par type de contrat | Nombre | Part |
|---|---|---|
| CDI | 59 | 80,8 % |
| Alternance | 7 | 9,6 % |
| Freelance | 7 | 9,6 % |

   Total : 73 dans chaque tableau. Aucun CDD ni Stage actif (19 CDD et 7 Stage dans le fichier, tous échus donc inactifs, D-004). La carte affiche « **7 services représentés** » (la ligne regroupée n'est pas comptée). Alternance : 8 lignes dans le fichier, **7 actives importées**. **Piège de recomptage** : compter les actifs sur les 100 lignes donne 74, pas 73.
3. Démonstration en 4 temps (soutenance du 13/01/2027) : (a) 1091 ouvre sa Vue RH : 6 cartes ; (b) un petit service passe sous 5 personnes : il disparaît dans « Autres (effectifs réduits) » ; (c) 1004 déclare une Maladie, 1091 la prend en compte : le taux bouge **sans** que le mot « Maladie » apparaisse ; (d) retour à « Mes tâches » : même fait, sans doublon.
**Rôles concernés** : RH_ADMIN.
**Cas limites** : le 13/01/2027, janvier 2027 compte **8** jours ouvrés écoulés (01/01 férié ; du 04 au 08 et du 11 au 13).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre le tableau de bord le 15/12/2026, **alors** elle lit actifs 73, entrées 0, sorties 0, service RH 7, Absents aujourd'hui 0 et taux d'absence 0,0 % (population 66).
- **Étant donné** le même fichier, **quand** 1091 ouvre la carte « Répartition » le 15/12/2026, **alors** elle lit VENTES 15, IT 14, LOG 12, COMPTA 7, MKT 7, RH 7, DIR 5, « Autres (effectifs réduits) » 6 (ACHAT 4 et JUR 2 ne sont jamais affichés séparément), **et** CDI 59, Alternance 7, Freelance 7, **et** « 7 services représentés ».
- **Étant donné** 1100 (ACHAT, active, e-mail en double), **quand** on compte les services, **alors** ACHAT vaut 4 et non 5, car la ligne de 1100 n'est pas importée.
**Anomalie ANO-TBRH-01** : les chiffres ci-dessus répondent à l'anomalie (documentation, mineure). Le code était juste. Statut à passer à « Corrigée » (puis « Vérifiée » par testeur-qa).
**Simplification assumée** : aucune.

---

## Simplifications assumées (S-TBRH-xx)

| N° | Simplification | Pourquoi | Référence |
|---|---|---|---|
| S-TBRH-01 | 6 cartes fixes, ni choix ni ordre personnalisable | Lisibilité, effort de recette, démo maîtrisée | Plan chantier 4 |
| S-TBRH-02 | Effectifs en simple décompte : pas de taux de rotation, d'ancienneté, de pyramide des âges | Hors CDC §5.4 ; risque de profilage | RG-GTA-117 (S-TB-04) |
| S-TBRH-03 | Seuil d'anonymat unique et fixe de 5 ; pas de croisement ni de filtre | Minimisation RGPD ; recette simple | RGPD art. 5 §1 c |
| S-TBRH-04 | Taux d'absence : jours ouvrés (et non ouvrables), population constante au jour J, temps partiel non proratisé, mois en cours jusqu'à J | Cohérence avec RG-GTA-55 et 57 | C. trav., art. L3141-3 (simplifié) |
| S-TBRH-05 | Indicateurs recrutement, entretiens, onboarding globaux, sans découpage ni historique | Ils restent détaillés dans leurs écrans propres | RG-REC-36 à 39 ; RG-ENT-12 |
| S-TBRH-06 | Pas de temps réel : mise à jour au chargement | Pas d'infrastructure dédiée | RG-GTA-126 (S-TB-06) |
| S-TBRH-07 | Aucun export, aucune comparaison N-1, aucune requête libre | Hors CDC ; risque de fuite | RG-TBRH-13 |

---

## Questions ouvertes pour l'équipe (3)

**Q-TBRH-01 — Période du taux d'absence.** Option A : du 1er du mois à **aujourd'hui** (réalisé). Option B : mois **entier**, avec les absences futures déjà validées (comme le bloc manager, RG-GTA-121). **Recommandation : A.** Un taux est un constat, B mélange du réel et du prévisionnel et serait vite faux ; en contrepartie le chiffre diffère du bloc manager (à expliquer en soutenance).

**Q-TBRH-02 — Seuil d'anonymat sur les candidats par étape.** Option A : **pas de seuil** (candidats fictifs, déjà visibles dans le Kanban du RH). Option B : appliquer le seuil de 5 (total seul si moins de 5). **Recommandation : A**, car le but est de protéger les **collaborateurs** ; B cacherait presque tout en démonstration.

**Q-TBRH-03 — Sort de RG-GTA-127** (tableau de bord RH conditionnel, qui reprenait les blocs du manager sur toute l'entreprise). Option A : **remplacée** par cette suite (RG-GTA-127 abandonnée). Option B : conservée en plus. **Recommandation : A** : un seul tableau de bord RH, plus sobre et sans données nominatives.
