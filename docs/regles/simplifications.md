# Simplifications et écarts assumés — liste consolidée

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Création** : 17/11/2026.
> **Objet** : liste unique des simplifications réglementaires et des écarts au cahier des charges, **à reprendre dans le README et le rapport final (L4)**.
> **Statut** : simplifications de l'import validées par l'équipe le 17/11/2026 (validation de la spécification complète de l'import, D-039). Simplifications des absences (section 2) **proposées** le 18/11/2026, à valider.
> **Mise à jour** : cette liste sera complétée au fil des spécifications suivantes (absences et congés, module B Recrutement, module C Entretiens). La numérotation est stable : une simplification abandonnée garde son numéro.

## 1. Import CSV des collaborateurs (socle GTA)

Source détaillée : `docs/regles/import-csv.md` (section 5).

1. **S-IMP-01 — Fichier hors format converti au lieu d'être rejeté.** Un fichier en Windows-1252, à point-virgule ou avec des dates JJ/MM/AAAA est converti automatiquement et la conversion est signalée. **Écart au CDC §4.2**, qui cite « 01/09/2015 » comme anomalie.
   *Règles* : RG-GTA-05, 06, 10. *Décision* : D-002.
2. **S-IMP-02 — Deux encodages seulement.** Seuls UTF-8 et Windows-1252 sont reconnus ; un texte doublement encodé n'est pas réparé.
   *Règle* : RG-GTA-05. *Référence* : CDC §4.2.
3. **S-IMP-03 — Deux formats de date seulement.** Seuls AAAA-MM-JJ et JJ/MM/AAAA sont reconnus ; le format américain MM/JJ n'est jamais supposé.
   *Règle* : RG-GTA-10. *Décision* : D-002.
4. **S-IMP-04 — Statut actif / inactif calculé à partir des seules dates du contrat**, recalculé chaque jour (pas de démission, licenciement, suspension ni longue maladie).
   *Règle* : RG-GTA-26. *Décisions* : D-004, D-014.
5. **S-IMP-05 — Soldes CP et RTT repris tels quels** pour les salariés, sans recalcul de l'acquisition.
   *Règles* : RG-GTA-17, 18. *Référence* : C. trav., art. L3141-3 (simplifié).
6. **S-IMP-06 — Freelances présents dans le SIRH** avec un manager et un rôle ; leurs soldes du fichier sont ignorés ; ils ne posent que des absences « Autre ».
   *Règle* : RG-GTA-27. *Décisions* : D-008, D-019. *Référence* : C. trav., art. L8221-6.
7. **S-IMP-07 — Aucun contrôle des durées légales** (CDD, stage) ni des exceptions à l'âge minimal d'embauche.
   *Règles* : RG-GTA-20, 21. *Décision* : D-018. *Références* : C. trav., art. L1242-8, L1242-8-1, L4153-1, L6222-1 ; C. éduc., art. L124-5.
8. **S-IMP-08 — Catégorie déduite par une table fixe.** `niveau_classification` reste un texte libre ; la catégorie Employé / TAM / Cadre est déduite d'une table fixe de 9 libellés, sans grille conventionnelle.
   *Règle* : RG-GTA-42. *Décisions* : D-020, D-037. *Référence* : C. trav., art. L1221-19.
9. **S-IMP-09 — Liste fixe de 9 codes service**, non paramétrable dans l'application.
   *Règle* : RG-GTA-15. *Décision* : D-005.
10. **S-IMP-10 — Mot de passe de démo commun**, écrit dans le README seulement, non modifiable.
    *Règle* : RG-GTA-29. *Décision* : D-026. *Référence* : CDC §4.
11. **S-IMP-11 — Contrôle de forme de l'e-mail uniquement** (pas de vérification que l'adresse existe).
    *Règle* : RG-GTA-13. *Décision* : aucune (règle validée globalement, D-039).
12. **S-IMP-12 — Lignes « en incohérence ».** Valeurs inconnues (type de contrat, profil, code service), manager inexistant, taux et salaire impossibles → la ligne attend la **décision manuelle d'un RH_ADMIN**, au lieu du rejet automatique ou de l'avertissement prévus. **Écart au CDC §4.2.**
    *Règles* : RG-GTA-31, 32. *Décisions* : D-016, D-022, D-025, D-028, D-036.
13. **S-IMP-13 — Correction des intitulés de poste mal formés à l'import** par une liste fermée de 14 correspondances (23 lignes → 11 intitulés) ; le fichier conforme n'est pas modifié. **Écart à D-003.**
    *Règle* : RG-GTA-41. *Décision* : D-034.
14. **S-IMP-14 — Stagiaires sans CP ni RTT** ; les congés prévus par la convention de stage sont posés en « Autre », sans solde.
    *Règle* : RG-GTA-43. *Décision* : D-021. *Référence* : C. éduc., art. L124-13 (simplifié).
15. **S-IMP-15 — Incohérences du fichier fictif non contrôlées** (3 PDG, stagiaires managers, durées de contrat, genre des intitulés).
    *Règle* : section 2 de `docs/regles/import-csv.md`. *Décision* : D-018.
16. **S-IMP-16 — 1100 (alternante active) non importée** à cause de son e-mail en double avec 1082.
    *Règle* : RG-GTA-13. *Décision* : D-013.
17. **S-IMP-17 — Limites techniques** : 255 caractères par valeur, 1 Mo et 5 000 lignes par fichier.
    *Règles* : RG-GTA-37, 38. *Décision* : D-026.
18. **S-IMP-18 — Pas de « tout ou rien » à l'enregistrement** : en cas d'erreur technique, l'import est « Interrompu », les écritures déjà faites restent, relancer l'import remet tout d'aplomb (idempotent). *Règle* : RG-GTA-02 (écart), matrice I-03. *Décision* : D-073.
19. **S-IMP-19 — Salaire et date de naissance fautifs masqués dès l'écran de fin d'import** (pas de lecture en clair pour corriger la source). *Règle* : RG-GTA-03 point 6. *Décision* : D-074 (écart ANO-002).

## 2. Absences et congés (socle GTA)

Source détaillée : `docs/regles/gta.md` (section F). **Statut : proposées le 18/11/2026, à valider par l'équipe** (plusieurs dépendent des questions QA-01 à QA-16).

18. **S-ABS-01 — Décompte en jours ouvrés** (lundi-vendredi, hors fériés) au lieu des jours ouvrables ; semaine de 5 jours pour tous. Accepté par le CDC §5.3, à écrire dans le README.
    *Règles* : RG-GTA-51, 55. *Référence* : C. trav., art. L3141-3 (simplifié).
19. **S-ABS-02 — Soldes du fichier réputés en jours ouvrés et figés** : pas d'acquisition de 2,5 jours par mois, pas de période de référence, pas de report ni de jours de fractionnement.
    *Règle* : RG-GTA-50. *Référence* : C. trav., art. L3141-3 et suivants.
20. **S-ABS-03 — Les 11 jours fériés légaux sont tous chômés** (seul le 1er mai l'est obligatoirement) ; jours fériés d'Alsace-Moselle (Vendredi saint, 26 décembre) et d'outre-mer non gérés.
    *Règle* : RG-GTA-52. *Références* : C. trav., art. L3133-1, L3133-3-1, L3133-4, L3134-13.
21. **S-ABS-04 — Lundi de Pentecôte chômé** ; journée de solidarité non gérée (selon QA-01).
    *Règle* : RG-GTA-53. *Référence* : C. trav., art. L3133-7 et suivants.
22. **S-ABS-05 — Temps partiel** : décompte identique au temps plein, sans planning individuel.
    *Règle* : RG-GTA-57. *Référence* : C. trav., art. L3123-5.
23. **S-ABS-06 — Demi-journées** au premier et au dernier jour seulement ; pas de décompte en heures.
    *Règle* : RG-GTA-54. *Référence* : CDC §5.3.
24. **S-ABS-07 — Calendrier limité** du 01/01/2026 au 31/12/2027.
    *Règle* : RG-GTA-58.
25. **S-ABS-08 — Maladie « prise en compte », jamais refusée** (**écart au CDC §5.3**) ; ni indemnités, ni délai de carence, ni subrogation ; maladie pendant les congés non reportée automatiquement.
    *Règle* : RG-GTA-61. *Références* : CDC §5.3 ; CSS, art. R321-2.
26. **S-ABS-09 — Justificatif d'arrêt hors application** (aucun fichier de santé stocké).
    *Règle* : RG-GTA-62. *Références* : RGPD art. 9 ; C. trav., art. L1226-1.
27. **S-ABS-10 — Freelance** : l'absence « Autre » est une indisponibilité déclarée, sans validation (selon QA-09).
    *Règle* : RG-GTA-64. *Décisions* : D-008, D-019. *Référence* : C. trav., art. L8221-6.
28. **S-ABS-11 — CP, RTT, absence non rémunérée et Autre non posables dans le passé** ; pas de régularisation par le RH (selon QA-07).
    *Règle* : RG-GTA-67.
29. **S-ABS-12 — Pas de compteurs pour les congés spéciaux** (posés en « Autre ») ni de règles de prise des congés (période du 1er mai au 31 octobre, ordre des départs, congé principal continu, délai de modification des dates).
    *Règle* : RG-GTA-59. *Références* : C. trav., art. L3141-13, L3141-16, L3141-18.
30. **S-ABS-13 — Annulation totale seulement**, pas d'annulation partielle.
    *Règles* : RG-GTA-77, 78.
31. **S-ABS-14 — Un seul niveau de validation** (valideur unique, pas de double validation).
    *Règle* : RG-GTA-72.
32. **S-ABS-15 — Table « code service → RH_ADMIN désigné » fixe**, non modifiable dans l'application.
    *Règle* : RG-GTA-73. *Décision* : D-029.
33. **S-ABS-16 — Délégation réservée aux RH_ADMIN désignés** et aux absences ; pas de délégation pour les managers (selon QA-13).
    *Règle* : RG-GTA-80. *Décisions* : D-023, D-030.
34. **S-ABS-17 — Pas de saisie d'absence pour le compte d'un autre collaborateur.**
    *Règle* : RG-GTA-65.
35. **S-ABS-18 — Pas de prise de congés au-delà du solde** (anticipation non gérée).
    *Règle* : RG-GTA-75. *Référence* : C. trav., art. L3141-12.
36. **S-ABS-19 — Nom et rôle du valideur affichés au demandeur pour tous les types d'absence sauf Maladie** (« Isabelle LEFEVRE (RH référent·e) »). Pour une **Maladie**, « Envoyé au service RH » **sans nom**, conformément à l'avis de rgpd-securite (aucune donnée de santé rattachée à une personne nommée). Jamais en vue partagée ; un manager voit « Absent(e) » sans type. Le risque R-ABS-03 **ne vaut plus pour la Maladie** ; il reste à citer dans le rapport L4 pour les autres types (les RH désignés du fichier sont des PDG et des DSI).
    *Règle* : RG-GTA-62, 72, 73, 85. *Décision* : D-077, révisée par D-080. *Référence* : RGPD, art. 9 et 5 (minimisation).
37. **S-ABS-20 — Congés posés depuis la vue Collaborateur seulement** (RH et manager compris) ; la délégation est le 4e onglet de « Absences et congés », réservé au RH désigné en vue RH.
38. **S-ABS-21 — Tout le monde au forfait jours (D-149).** Aucun régime d'heures 35 h pour les non-cadres : les soldes et le décompte restent en jours pour tous. Le forfait jours ne vaut légalement que pour les cadres autonomes (C. trav. L3121-58 et s.) ; la distinction Employé / TAM / Cadre (RG-GTA-42) ne sert qu'à la période d'essai du module B. Idée gardée pour plus tard.
39. **S-ABS-22 — Déclaration d'accident du travail à la CPAM hors application (D-168).** L'employeur déclare à la caisse sous 48 h ; l'application ne fait que la prise en compte de l'absence par le RH (circuit de la Maladie, jamais refusée).
40. **S-ABS-23 — Aucune durée légale de congé spécial contrôlée (D-168).** Événement familial, naissance, paternité, proche aidant, deuil d'un enfant, réserve : le valideur apprécie ; aucun plafond n'est vérifié.
41. **S-ABS-24 — Conservation des arrêts : une seule durée, 2 ans après le départ (D-169, RG-GTA-169).** Pas de plafond pendant la présence du salarié ; le référentiel CNIL RH (avril 2026) n'a pas pu être consulté pour confirmer la durée.
    *Règle* : RG-GTA-65, 80, 96, 98. *Décision* : D-077.
42. **S-ABS-25 — Télétravail : ancienneté continue et appréciée au 1er jour de télétravail (D-436, RG-GTA-193).** Changement de contrat sans rupture de l'ancienneté ; l'ancienneté de 3 mois est contrôlée au premier jour de télétravail, pas à la date de la demande. Confirmation écrite de l'accord collectif à fournir par l'agent RH.

## Rectifications D-053 (S-RX)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-RX-01 | Seuls 5 avertissements sont corrigeables, un par un, sans correction « en lot ». | Éviter qu'une retouche de masse contourne le fichier source. |
| S-RX-02 | Une correction manuelle **n'est pas conservée au réimport** (le fichier l'emporte, D-015, D-027). Le rapport d'import n'est jamais réécrit. Il faut aussi corriger le **fichier source**. | Cohérence avec D-027 (avertissements répétés à l'identique). |
| S-RX-03 | Pas de bouton « annuler la correction » : on corrige à nouveau (chaque correction est tracée). | Simplicité. |
| S-RX-04 | Pas de profil « RH + manager » dans le CSV : un RH_ADMIN a une vue manager si sa **hiérarchie** le justifie. Une seule vue active à la fois. | Le profil du CSV est unique. |
| S-RX-05 | Recherche par **début de mot** uniquement, sans tolérance aux fautes, ni par service ni par date ; **2 caractères minimum, 50 maximum** ; e-mail cherchable par le RH_ADMIN seulement ; la recherche mène à la **fiche seule** (pas de dossier ni de liste par poste, D-057). | Prévisible, testable, minimisation. |
| S-RX-06 | Export Excel simple : 6 tableaux, 5 000 lignes, sans mise en forme avancée, **salaire et date de naissance toujours exclus**. *Les candidats, les entretiens et les demandes d'absence ont été ajoutés ensuite par RG-EXP-01 (S-EXP-01 à 05), qui **complète RG-GTA-104 point 2**.* | Minimisation des données personnelles. |

## Tableau de bord manager (S-TB)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-TB-01 | Les jours d'absence (semaine, mois) sont des **jours ouvrés** sur un calendrier **fixe 2026-2027** (11 fériés nationaux, Alsace-Moselle exclue, Pentecôte chômée). | C. trav., art. L3141-3 (ouvrables) ; L3133-1 | RG-GTA-120, 121 |
| S-TB-02 | **Pas de relance** d'une demande non traitée ; seule la date de la plus ancienne est affichée. | — | RG-GTA-118 |
| S-TB-03 | Le solde moyen est une **moyenne simple** des soldes actuels, **sans pondération** par le taux de temps de travail, sans solde prévisionnel, sans N-1. | C. trav., art. L3123-5 (mêmes droits à temps partiel) | RG-GTA-122 |
| S-TB-04 | **Effectif** réduit à un décompte ; pas de taux d'absentéisme, pas de statistiques par service pour le manager. | — | RG-GTA-117 |
| S-TB-05 | **Pas de validation groupée** ; un seul niveau de validation. | — | RG-GTA-119 |
| S-TB-06 | Pas de **mise à jour en direct** : les chiffres changent à l'action ou au rechargement. | — | RG-GTA-126 |
| S-TB-07 | Tableau de bord du **RH_ADMIN** : **remplacé** par six cartes de chiffres agrégés (RG-GTA-127 remplacée par RG-TBRH-01 à 16, D-103 et D-104) ; pas de tableau nominatif ni de filtre par service. | — | RG-TBRH-01 à 16 |

## Liste des collaborateurs (S-LST)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-LST-01 | Tri, filtres et pagination de la liste faits **dans le navigateur** : le serveur envoie les lignes du périmètre (98 au plus) avec les seules colonnes autorisées au rôle (16 pour le RH_ADMIN, 10 pour le manager), jamais salaire ni date de naissance. **Seuil de bascule vers une pagination par le serveur : 500 lignes.** Ne vaut pas pour le tableau de bord (filtre fait par le serveur). Position de rgpd-securite : acceptée sous 6 conditions (D-064, `docs/rgpd/rectifications-d053.md` partie 10). | ~100 collaborateurs fictifs, simplicité, tri et filtres fluides. |

## Module B — Recrutement (S-REC)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-REC-01 | Candidats **uniquement fictifs**, sans portail candidat ni candidature en ligne ; saisie par le RH ou le manager. | CLAUDE.md §11.5 ; CDC §7 | RG-REC-10 |
| S-REC-02 | Liste des sources et liste des motifs de refus **fixes**. | CDC §7.2 | RG-REC-10, 13 |
| S-REC-03 | Pas de dépublication ni de réouverture d'une offre Pourvue ou Annulée. | — | RG-REC-02 |
| S-REC-04 | **Date de publication inscrite automatiquement** au passage en Publiée (le CDC la liste comme champ de création) : écart minime au CDC §7.1. | CDC §7.1 ; QB-18 | RG-REC-03 |
| S-REC-05 | Un seul poste par offre ; deux recrues = deux offres. | QB-04 | RG-REC-04 |
| S-REC-06 | Un seul manager rattaché par offre, sans suppléant ; réaffectation par le RH_ADMIN seulement. | — | RG-REC-06 |
| S-REC-07 | Kanban : **avancée d'une colonne à la fois**, retour d'une colonne, colonnes finales définitives (précision de Q-07). | CDC §7.2 | RG-REC-11 |
| S-REC-08 | Pas de demande de validation de l'embauche par le manager dans l'outil. | QB-03 | RG-REC-12 |
| S-REC-09 | ~~Pas de vivier de candidats~~ **remplacée par S-VIV-01 à S-VIV-08 (D-109, D-110)** : le vivier existe désormais (RH_ADMIN en vue RH seulement, consentement, 2 ans, purge réelle) ; **reste vrai** : une personne = une candidature par offre, la fiche vivier ne fusionne rien. | — | RG-REC-16 ; RG-VIV-01 |
| S-REC-10 | Comparatif de compétences par **égalité exacte** des libellés (sans accents ni casse), sans synonymes ni score. | CDC §7.3 ; D-042 QJ-12 | RG-REC-19 |
| S-REC-11 | **Conservation** : 2 ans à partir du refus, **affichée mais sans purge réelle** pendant le projet ; pas de recueil du consentement à une durée plus longue. Référence : CNIL, référentiel recrutement (2 ans après le dernier contact). | CDC §7.3 ; D-042 QS-04 ; QB-06 | RG-REC-21 |
| S-REC-12 | **Non-discrimination à l'embauche** : champs de la fiche limités par construction (aucun âge, sexe, photo, nationalité, situation familiale, santé) ; consigne d'objectivité affichée ; **contenu des notes et commentaires non contrôlé**. Références : C. trav., art. L1221-6, L1132-1 (simplifiés). | C. trav. | RG-REC-13, 17, 20 |
| S-REC-13 | Candidatures internes non gérées. | QB-11 | RG-REC-22 |
| S-REC-14 | Entretiens : pas de gestion de salles, de disponibilités du candidat ni de report ; avertissement d'absence **à la journée** ; interlocuteur prévenu hors de l'application. | CDC §7.4 ; QB-17 | RG-REC-23, 24 |
| S-REC-15 | « Intégré » **non annulable**, **même après la création du collaborateur** ; désistement après intégration traité par le fichier d'import (fin de contrat = date d'embauche), sans suppression de collaborateur. | QB-16 ; D-071 | RG-REC-28, 48 |
| S-REC-16 | Checklist d'onboarding **fixe** (6 tâches), sans échéances ni rappels automatiques ; **un seul modèle de PDF**. | CDC §7.5 | RG-REC-30, 31, 33 |
| S-REC-17 | **Période d'essai** : durées légales maximales (2, 3, 4 mois) pour le CDI seulement, calculées de l'arrivée au jour précédant le même quantième ; ni durée contractuelle ou conventionnelle plus courte, ni **renouvellement**, ni prise en compte d'un stage préalable ; CDD et alternance « selon le contrat », stage et freelance « sans objet ». Références : C. trav., art. L1221-19, L1242-10, L6222-16 (à revérifier). | C. trav. | RG-REC-32 |
| S-REC-18 | **Abandonnée le 18/11/2026** (D-071 : la création du collaborateur depuis l'onboarding remplace le lien saisi à la main). Le numéro est conservé. Voir S-REC-22 à 25. | D-071 | — |
| S-REC-19 | Statistiques calculées à la demande, **sans export** ni historique des calculs. | S-RX-06 | RG-REC-35 |
| S-REC-20 | Délai de recrutement et recrutements par mois **datés de la décision d'embauche** (« Intégré »), pas de l'arrivée ; délai en jours **calendaires**. | QB-08, QB-10 | RG-REC-36, 39 |
| S-REC-21 | Taux de conversion d'étape à étape uniquement, sans taux global ni coût par recrutement. | QB-09 | RG-REC-37 |
| S-REC-22 | **Conversion candidat → collaborateur confirmée par le RH_ADMIN**, une personne à la fois (pas de conversion en lot) ; le formulaire ne reprend que les colonnes du CSV ; contrôles à la création en **refus immédiat** (et non en « incohérence »). **Écart au CDC §4** qui ne prévoit que l'import pour créer des collaborateurs. | D-071 ; CDC §4 | RG-REC-34, 42, 43 |
| S-REC-23 | **Soldes de départ saisis à la main**, 0,0 par défaut, sans prorata ni calcul d'acquisition. Référence : C. trav., art. L3141-3 (simplifié). | S-ABS-02 ; QB-20 | RG-REC-45 |
| S-REC-24 | Collision d'identifiant avec un futur fichier **détectée** (ligne en incohérence), non évitée ; identifiant = dernier + 1. | D-071 ; QB-19 | RG-REC-44, 47 |
| S-REC-25 | Compte du nouveau collaborateur créé avec le **mot de passe de démonstration commun** ; pas d'invitation par courriel ni de choix du mot de passe (même limite que l'import). | D-026 ; S-IMP-10 | RG-REC-44 |

## Module C — Entretiens et performance (S-ENT, roadmap)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-ENT-01 | Les trois types de campagne existent mais **seul l'annuel** nourrit historique, objectifs et 9-box ; « mi-année » = formulaire annuel sans effet sur la performance ; « parcours professionnel » = formulaire allégé. **État des lieux des 8 ans, signalement des entretiens dus, entretien au retour d'une absence longue : non gérés** (C. trav., art. L6315-1, simplifié). | CDC §8.1 (bonus) ; périmètre minimal D-082 | 11, 16 |
| S-ENT-02 | **Freelances et stagiaires exclus** des campagnes ; alternants inclus. | Évaluer un prestataire est un indice de subordination (C. trav., art. L8221-6) ; D-008, D-021 | 02 |
| S-ENT-03 | Évaluateur = **calcul du valideur d'absence** (le manager direct, ou le suivant actif, ou le RH_ADMIN désigné), et non toujours `id_manager` comme l'écrit le CDC §8.1 ; un évaluateur freelance ou alternant est signalé, pas bloqué (D-018). | 12 actifs ont un manager inactif | 04 |
| S-ENT-04 | Pas de compétences à noter si `competences_cles` est vide ; liste des compétences non modifiable dans l'entretien. | Source CDC | 06 |
| S-ENT-05 | **Aucune réouverture** d'un entretien Soumis ou Signé, aucune correction après signature. Une erreur découverte après la signature est consignée hors application. | « Non modifiable » (CDC §8.3) | 05, 10 |
| S-ENT-06 | Poids **entiers** ; 100 % exactement. | Lisibilité du contrôle | 08 |
| S-ENT-07 | Notification **dans l'interface seulement** (pas de courriel) ; pas de signature électronique qualifiée : la « signature » = deux validations horodatées dans l'application. | CDC §8.3 ; règlement eIDAS non traité | 09 |
| S-ENT-08 | « Complété » = Signé ; une campagne clôturée reste utilisable ; pas de relance par courriel. | Simplicité | 12 |
| S-ENT-09 | Recalcul de l'évaluateur uniquement à l'import ou à l'inactivation ; pas de délégation de l'évaluateur absent. | QA-13 (cohérence GTA) | 14 |
| S-ENT-10 | Comparaison des notes par **valeur ordinale** 1 à 5 (les 5 libellés), sans moyenne ni pondération. | CDC §8.5 | 17 |
| S-ENT-11 | Potentiel : **une valeur**, sans historique des modifications. | QC-09 | 18 |
| S-ENT-12 | 9-box : 5 niveaux ramenés à 3 colonnes (Q-04) ; personnes sans les deux données **non positionnées**. | CDC §8.5 | 19 |
| S-ENT-13 | Population **figée au lancement** ; aucun ajout automatique des arrivants. | Simplicité | 02, 20 |

## Export de 3 listes de plus (S-EXP, RG-EXP-01 à 12, D-099, D-105, D-106)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-EXP-01 | 3 listes figées (demandes d'absence, candidats d'une offre, entretiens d'une campagne), colonnes en liste fermée, pas d'export paramétrable ni de requête libre. | Risque de fuite, recette simple. |
| S-EXP-02 | Candidats et entretiens : un fichier par offre ou par campagne, pas d'export global. | Minimisation, conservation CNIL. |
| S-EXP-03 | Pas de type d'absence, ni d'e-mail ou téléphone de candidat dans les fichiers. | Données de santé et minimisation (RGPD art. 5 et 9). |
| S-EXP-04 | Pas d'export pour le collaborateur. | Il voit ses propres données à l'écran ; moins de fichiers en circulation. |
| S-EXP-05 | CSV neutralisé par apostrophe, pas par analyse du contenu (toute cellule texte). | Reprise de S-RX-06 et RG-GTA-107. |
| S-EXP-06 | Journal des exports conservé 12 mois, purgé au passage d'un export suivant (pas de tâche planifiée). | D-106 N-03 ; simplicité. |
| S-EXP-07 | Les refus comptent dans la limite de 5 exports par 10 minutes ; un nom de liste inconnu compte aussi mais n'est jamais écrit au journal (tableau « inconnu »). | D-106 N-04 ; pas de saisie libre au journal. |
| S-EXP-08 | Mise en oeuvre : l'écran « Demandes d'absence » n'existait pas, il a été ajouté (onglet « Demandes » de « Absences et congés », RH et manager) pour que l'export reprenne ce qui est affiché. Candidats : pas de filtre « Étape » à l'écran, l'export prend toutes les étapes. Entretiens du manager : sélecteur de campagne dans l'onglet « Mon équipe » (pas de page de campagne pour le manager). | Ce qui est exporté = ce qui est affiché (RG-EXP-02). |

## People Insights, « Aide à la lecture » (S-PIN, RG-PIN-01 à 15, D-099, D-107, D-108)

> Règles « Proposée », seuils amendés le 21/11/2026 selon D-108 (avis RGPD retenu par défaut, à confirmer par l'équipe). Détail dans `docs/regles/people-insights.md`.

| N° | Simplification | Pourquoi |
|---|---|---|
| S-PIN-01 | Ancienneté = `date_embauche` jusqu'à J en mois révolus ; ni interruptions de contrat, ni ancienneté conventionnelle (C. trav., art. L1234-1, simplifié). | Le fichier ne contient qu'une date d'embauche. |
| S-PIN-02 | Freelances exclus des 3 indicateurs. | Cohérence avec RG-TBRH-07 et D-008. |
| S-PIN-03 | Rotation : toute fin de contrat est une sortie, sans motif ; effectif moyen = moyenne de deux dates (D0 et J) ; dates lues sur les fiches actuelles, sans historique. | Pas de motif ni d'historique dans le fichier ; aucune définition légale. |
| S-PIN-04 | Absentéisme : jours ouvrés (et non ouvrables), temps partiel non proratisé, mois en cours jusqu'à J (C. trav., art. L3141-3, simplifié). | Cohérence avec RG-GTA-55 et 57. |
| S-PIN-05 | « Équipe » = service (`code_service`), pas équipe hiérarchique. | Même découpage que « Répartition ». |
| S-PIN-06 | Deux seuils fixes : **5** pour l'ancienneté, **10** pour l'absentéisme par service ; regroupement « Autres (effectifs réduits) » ou « Non applicable » sous 10 ; convention de l'équipe, sans fondement légal connu. | Minimisation RGPD (art. 5 §1 c) ; D-108. |
| S-PIN-07 | Aucun export, comparaison, croisement, prédiction ni score. | Hors périmètre ; risque de profilage. |
| S-PIN-08 | Pas de temps réel ni d'historique : recalcul à l'ouverture du bloc. | Aucune donnée stockée. |
| S-PIN-09 | Le total des absences du mois reste **déductible** (carte « Absences » × population visible) malgré l'absence d'effectif sur les lignes ; assumé, à citer dans le rapport L4. | Impossible à empêcher sans retirer la carte ; le RH_ADMIN lit déjà toutes les absences. |
| S-PIN-10 | Rotation : sous 5 sorties ou entrées (1 à 4), ni nombre, ni taux, ni effectif moyen (« moins de 5 ») ; la démonstration du 15/12/2026 n'affiche plus 1,5 %. | Une sortie unique désigne une personne (liste des inactifs visible du RH_ADMIN). |
| S-PIN-11 | Limite de 10 appels par minute, compteur commun avec le tableau de bord RH ; une seule trace par minute en cas de dépassement. | Gêner un balayage automatique. |

## Recherche et filtres des candidatures et du vivier (S-FIL, RG-FIL-01 à 18, D-111, D-112)

> Règles « Proposée » (réponses par défaut de D-111 et D-112, à confirmer). Détail dans `docs/regles/filtre-candidatures.md`. S-VIV-05 est amendée par S-FIL-01.

| N° | Simplification | Pourquoi |
|---|---|---|
| S-FIL-01 | Recherche par mots entiers et débuts de mot ; pas de milieu de mot, de synonymes, de fautes tolérées, de racine, ni de plein texte ; aucun score ni tri par pertinence. | RGPD art. 22 (pas de profilage). |
| S-FIL-02 | La recherche ne porte ni sur les notes, motifs de refus, e-mail, téléphone, ni sur le contenu des CV. | RGPD art. 5, 1, c (minimisation). |
| S-FIL-03 | Mots mémorisés en session seulement ; l'adresse ne contient que des codes ; consigne sur les captures sans contrôle technique. | RGPD art. 5, 1, c ; PB-05. |
| S-FIL-04 | Pas de filtres enregistrés ni partagés ; pas d'opérateurs OU / SAUF. | Simplicité. |
| S-FIL-05 | La ponctuation sépare les mots : « C++ » ou « .NET » ne sont pas cherchables tels quels. | Simplicité. |
| S-FIL-06 | Aucune liste filtrée n'est exportable ; aucun journal des recherches (seuls les refus, en code). | RGPD art. 5, 1, c et e. |
| S-FIL-07 | Mots sensibles dans les compétences : liste fermée de 12 radicaux, filet non exhaustif (« R.Q.T.H. » ou lettres espacées non détectés ; contenu des notes non contrôlé). Refus à la saisie et à la recherche, message neutre. Références de mémoire : RGPD art. 9 ; C. trav., art. L1221-6, L1132-1. | Éviter de stocker et de trier sur des données sensibles. |
| S-FIL-08 | 6 expressions tolérées (mur d'enceinte, enceinte acoustique, arrêt(s) maladie, référent handicap, relations syndicales, santé au travail) ; limite de 30 recherches par minute et par personne, refus compris, compteur simple. | Limiter les faux positifs ; gêner un balayage. |

## Vivier de candidats (D-109, D-110 ; RG-VIV-01 à 16 ; réalisé le 20/11/2026)

| N° | Simplification ou limite | Référence | Règle |
|---|---|---|---|
| S-VIV-01 | Vivier limité à des candidats **Refusés** ; une fiche minimale distincte de la carte ; la purge de la fiche vivier **et de son CV** est réelle, celle des cartes reste informative (S-REC-11). | RGPD art. 5, 1, e ; D-042 QS-04 (dérogation pour la seule fiche) | RG-VIV-01, 03, 11 |
| S-VIV-02 | Aucun accès du manager au vivier, même rattaché ; la réactivation est réservée au RH_ADMIN en vue RH. | RGPD art. 5, 1, c ; RG-REC-08 | RG-VIV-02 |
| S-VIV-03 | Consentement recueilli **hors application** puis enregistré (case, mode, date fixée par le serveur, auteur) ; aucun justificatif ni courriel automatique ; pas de portail candidat ; le mode « Accord à l'entretien » est oral, donc une preuve fragile (à signaler dans le rapport). | RGPD art. 7 et 13 ; V-03 | RG-VIV-04, 10, 12 |
| S-VIV-04 | 12 étiquettes fixes (9 domaines = codes service, 3 niveaux du poste visé), 3 au plus ; pas de compétences ni d'étiquettes libres. | RGPD art. 5, 1, c | RG-VIV-06 |
| S-VIV-05 | Recherche par filtres et égalité exacte ; pas de plein texte, pas de synonymes, pas de tri par pertinence (amendée par S-FIL-01). | RGPD art. 22 | RG-VIV-07 |
| S-VIV-06 | Réactivation = nouvelle candidature sans fusion avec la carte d'origine ; une réactivation ne renouvelle pas le consentement ; case « intérêt confirmé » obligatoire. | V-02 | RG-VIV-08 |
| S-VIV-07 | **CV : copie propre** à la fiche (espace privé « cv-vivier ») et à la carte créée par réactivation ; la copie de la fiche est supprimée seule. Adresse temporaire de 60 secondes, jamais enregistrée. | V-01, V-05 ; D-110 | RG-VIV-14 |
| S-VIV-08 | **Purge** : tâche planifiée quotidienne (01 h UTC, route protégée par `CRON_SECRET`) + purge au passage à l'ouverture de l'onglet et à chaque ajout ; en plus, **toute lecture filtre les fiches expirées** (jour de référence Europe/Paris). Preuve : journal à identifiant opaque, résultats « fiche supprimée / fichier supprimé » ; expiration prouvée par un test à **date injectée** (aucune fiche n'atteint 2 ans avant le gel). Sauvegardes Supabase non traitées (à citer dans le rapport). Ouverture des fiches par le RH prestataire (1015) non journalisée en démonstration (Q-RGPD-VIV-02, production seulement). | V-06 ; Q-RGPD-VIV-01, 02 | RG-VIV-11 |

> Écart à signaler : les exemples des règles parlent d'une étiquette « Paie », qui n'est pas dans la liste fermée de RG-VIV-06 (9 codes service + 3 niveaux). Le développeur a suivi la **liste fermée** ; « Paie » se range sous « Ressources humaines » ou « Comptabilité ». À trancher par l'équipe.

## Recherche et filtres des candidatures (RG-FIL ; D-111, D-112, D-113)

| N° | Simplification | Référence | Règle |
|---|---|---|---|
| S-FIL-01 | Recherche par mots entiers et débuts de mot ; pas de milieu de mot, de synonymes, de fautes tolérées, de racine, ni de plein texte ; jamais de score ni de tri par pertinence. | RGPD art. 22 | RG-FIL-02, 03, 15 |
| S-FIL-02 | La recherche ne porte ni sur les notes, motifs de refus, e-mail, téléphone, ni sur le contenu des CV. | RGPD art. 5, 1, c | RG-FIL-04 |
| S-FIL-03 | Les mots sont mémorisés en session seulement ; l'adresse ne contient que des codes ; la consigne sur les captures est une consigne d'usage, sans contrôle technique. | RGPD art. 5, 1, c ; PB-05 | RG-FIL-11, 18 |
| S-FIL-04 | Pas de filtres enregistrés ni partagés ; pas d'opérateurs OU / SAUF. | — | RG-FIL-06, 11 |
| S-FIL-05 | La ponctuation sépare les mots : « C++ » ou « .NET » ne sont pas cherchables tels quels. | — | RG-FIL-02 |
| S-FIL-06 | Aucune liste filtrée n'est exportable ; aucun journal des recherches réussies. | RGPD art. 5, 1, c et e | RG-FIL-08, 14 |
| S-FIL-07 | Mots sensibles : liste fermée de 12 radicaux, sans casse ni accent ; filet, pas garantie. | RGPD art. 9 et 5, 1, c | RG-FIL-16 |
| S-FIL-08 | 6 expressions tolérées ; limite de 30 recherches par minute et par personne : **compteur à la minute civile** (le code réutilise `consommer_debit`, sans migration), donc une rafale à cheval sur deux minutes peut passer 60 recherches en moins de 60 secondes ; pas de blocage prolongé du compte. | Éviter les faux positifs ; gêner un balayage | RG-FIL-16, 17 |
| S-FIL-09 | **Écart de réalisation** : les étiquettes du vivier se combinent par ET (comme l'écrit le cas limite de RG-VIV-07 et comme le code l'a toujours fait), alors que RG-FIL-06 et 12 écrivent « OU dans un même filtre » ; la fenêtre du filtre le dit. À trancher par l'équipe. | RG-VIV-07 | RG-FIL-12 |
| S-FIL-10 | **Écart de réalisation** : les modifications ultérieures d'une fiche ne sont contrôlées que là où des compétences sont écrites (saisie d'une candidature, entrée au vivier, réactivation) ; il n'existe aucun écran qui modifie les compétences d'une fiche existante, ni import de candidats. L'ajout d'un lien ou d'un fichier CV n'est pas bloqué par un libellé ancien. | RG-FIL-16 point 11 | RG-FIL-16 |
| S-REC-26 | « Futur collaborateur » : état **calculé** (collaborateur issu d'un onboarding, arrivée à venir), pas un profil d'accès du CSV ; aucun accès hors « Mon arrivée » avant l'arrivée. | D-257 | RG-REC-109 |
| S-REC-27 | Accès remis par **deux e-mails** (lien puis code) : réels si un service d'envoi est configuré, sinon **boîte d'envoi de démonstration** lisible du RH_ADMIN (aucun compte d'envoi, D-116) ; DPAE **simulée** (aucune télétransmission) ; **aucune purge** des justificatifs (la DPAE est obligatoire, alertes J-7/J-3/J-1) : un désistement laisse les fichiers jusqu'à action du RH ; alertes limitées aux arrivées des 30 derniers jours. | D-257 ; D-265 ; D-116 | RG-REC-110, 114 |
| S-REC-28 | Pas de **lieu de travail** dans le CSV : non affiché à la personne (ni salaire). | D-257 | RG-REC-111 |
| S-REC-29 | Justificatifs : 4 types fixes, 5 Mo, sans extraction ni analyse ; un seul aller-retour textuel avec le RH, sans messagerie. | D-257 | RG-REC-112, 113 |
| S-REC-30 | Offre de contrat : le SIRH ne connaît ni la rémunération proposée, ni la date d'entrée, ni le lieu de travail : zones à compléter à la main avant envoi ; aucune signature électronique (impression, signature, retour). | D-281 | RG-REC-119 |
| S-REC-31 | Messages au candidat : modèles à copier ou à ouvrir dans la messagerie du RH (lien mailto) ; aucun envoi ni historique d'envoi par l'application (comme les modèles de refus, D-090). **Levée le 05/12/2026 (D-293, RG-REC-126)** : envoi depuis la fiche ; reste vrai pour les modèles de refus. Sans service d'envoi configuré (`COURRIEL_API_CLE`), le courriel est seulement conservé dans la boîte de démonstration, lisible en base. | D-282, D-293 | RG-REC-120, RG-REC-126 |
| S-REC-32 | Échéances d'onboarding **fixes** par tâche (veille ouvrée, jour d'arrivée, J+30, fin d'essai), non paramétrables ; aucune relance automatique (affichage seulement). | D-283 | RG-REC-121 |
| S-REC-33 | Goulots : durées en jours calendaires (pas en jours ouvrés) ; seuil fixe de 3 sorties ; carte non reprise dans l'export des statistiques (à ajouter si l'équipe le souhaite). | D-284 | RG-REC-122 |
| S-REC-34 | CDD : les durées maximales légales (L1242-8) sont signalées par un avertissement, jamais bloquantes (elles dépendent aussi de la convention collective) ; la liste des 13 motifs suit L1242-2 et L1242-3 sans les cas propres à une branche ; pas de calcul de la prime de précarité ni du délai de carence entre deux CDD. | D-327 | RG-REC-139 |
| S-REC-35 | Diffusion externe : JSON-LD (Google for Jobs) et flux XML à plat seulement ; pas de publication directe sur LinkedIn, Indeed ou Welcome to the Jungle (comptes partenaires). | D-328 | RG-CAR-34 à 36 |
| S-REC-36 | Agenda : abonnement ICS en lecture seule (le client actualise quand il veut, parfois après plusieurs heures) ; pas de synchro bidirectionnelle ni de création d'événement chez Google / Microsoft. | D-329 | RG-REC-140 |
| S-REC-37 | Signature simple : pas de certificat, pas d'horodatage qualifié, pas de vérification d'identité ; valeur de preuve limitée à un faisceau d'indices. Un prestataire qualifié serait nécessaire pour un contrat. | D-334 | RG-REC-141 à 145 |
| S-PA-04 | Références du marché : saisies à la main par le RH avec leur source ; aucune donnée externe importée ni inventée. | D-331 | RG-PA-RAP-04 |
| S-ONB-05 | Matériel et départs : listes fixes et cochées à la main ; aucun lien avec un outil de provisioning ni d'annuaire (création et coupure de comptes manuelles). | D-332, D-333 | RG-ONB-MAT-01, RG-OFF-05 |
| S-REC-38 | Le code de confirmation prouve l'accès à l'adresse déclarée dans la candidature, pas l'identité civile ; sans service de courriel configuré (COURRIEL_API_CLE), le code reste dans la boîte d'envoi de démonstration du RH. | D-336 | RG-REC-146 à 149 |
| S-OFF-01 | Préavis : seul le minimum légal est calculé ; la durée de démission (1 mois, 3 mois pour un cadre) est un défaut d'usage, sans la convention collective ni le contrat dans le SIRH. Marqué « à confirmer » à l'écran. | D-402 | RG-OFF-07 |
| S-OFF-02 | Documents de sortie et d'accueil : modèles génériques à faire valider par le juridique ; aucun montant calculé (pas de paie) ; l'attestation France Travail est transmise par la DSN, le SIRH n'en fournit que le récapitulatif. | D-402 | RG-OFF-08, RG-ONB-DOC-01 |

## Agenda commun : réunions (D-693)
- Les planificateurs d'entretien des modules B et C **ne voient pas** les réunions : un entretien peut être posé au même moment qu'une réunion.
- Le conflit de salle ne porte que sur les réunions ; les lieux d'entretien (texte libre) et « Autre lieu » ne sont pas contrôlés.
- Pas de récurrence, de réunion sur plusieurs jours, de contre-proposition d'horaire, d'e-mail ni de synchronisation externe.
