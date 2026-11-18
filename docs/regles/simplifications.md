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

## Rectifications D-053 (S-RX)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-RX-01 | Seuls 5 avertissements sont corrigeables, un par un, sans correction « en lot ». | Éviter qu'une retouche de masse contourne le fichier source. |
| S-RX-02 | Une correction manuelle **n'est pas conservée au réimport** (le fichier l'emporte, D-015, D-027). Le rapport d'import n'est jamais réécrit. Il faut aussi corriger le **fichier source**. | Cohérence avec D-027 (avertissements répétés à l'identique). |
| S-RX-03 | Pas de bouton « annuler la correction » : on corrige à nouveau (chaque correction est tracée). | Simplicité. |
| S-RX-04 | Pas de profil « RH + manager » dans le CSV : un RH_ADMIN a une vue manager si sa **hiérarchie** le justifie. Une seule vue active à la fois. | Le profil du CSV est unique. |
| S-RX-05 | Recherche par **début de mot** uniquement, sans tolérance aux fautes, ni par service ni par date ; **2 caractères minimum, 50 maximum** ; e-mail cherchable par le RH_ADMIN seulement ; la recherche mène à la **fiche seule** (pas de dossier ni de liste par poste, D-057). | Prévisible, testable, minimisation. |
| S-RX-06 | Export Excel simple : 6 tableaux, 5 000 lignes, sans mise en forme avancée, **salaire et date de naissance toujours exclus**, aucun export des candidats ni des entretiens. | Minimisation des données personnelles. |

## Tableau de bord manager (S-TB)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-TB-01 | Les jours d'absence (semaine, mois) sont des **jours ouvrés** sur un calendrier **fixe 2026-2027** (11 fériés nationaux, Alsace-Moselle exclue, Pentecôte chômée). | C. trav., art. L3141-3 (ouvrables) ; L3133-1 | RG-GTA-120, 121 |
| S-TB-02 | **Pas de relance** d'une demande non traitée ; seule la date de la plus ancienne est affichée. | — | RG-GTA-118 |
| S-TB-03 | Le solde moyen est une **moyenne simple** des soldes actuels, **sans pondération** par le taux de temps de travail, sans solde prévisionnel, sans N-1. | C. trav., art. L3123-5 (mêmes droits à temps partiel) | RG-GTA-122 |
| S-TB-04 | **Effectif** réduit à un décompte ; pas de taux d'absentéisme, pas de statistiques par service pour le manager. | — | RG-GTA-117 |
| S-TB-05 | **Pas de validation groupée** ; un seul niveau de validation. | — | RG-GTA-119 |
| S-TB-06 | Pas de **mise à jour en direct** : les chiffres changent à l'action ou au rechargement. | — | RG-GTA-126 |
| S-TB-07 | Tableau de bord du **RH_ADMIN** limité ou absent (selon QTB-04). | — | RG-GTA-127 |

## Liste des collaborateurs (S-LST)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-LST-01 | Tri, filtres et pagination de la liste faits **dans le navigateur** : le serveur envoie les lignes du périmètre (98 au plus) avec les seules colonnes autorisées au rôle (16 pour le RH_ADMIN, 10 pour le manager), jamais salaire ni date de naissance. **Seuil de bascule vers une pagination par le serveur : 500 lignes.** Ne vaut pas pour le tableau de bord (filtre fait par le serveur). Position de rgpd-securite : acceptée sous 6 conditions (D-064, `docs/rgpd/rectifications-d053.md` partie 10). | ~100 collaborateurs fictifs, simplicité, tri et filtres fluides. |
