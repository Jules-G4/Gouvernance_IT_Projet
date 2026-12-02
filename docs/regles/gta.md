# Règles de gestion — Absences et congés (socle GTA)

> **Auteur** : agent rh-metier (appui du Product Owner RH, Équipe 4) — **Première version** : 18/11/2026.
> **Statut du document** : **toutes les règles sont « Proposée »**. Étape 1 du circuit (CLAUDE.md §7). L'équipe doit les relire et les valider **avant le lundi 07/12/2026** (début du développement des absences, S4), pour une démonstration au point de suivi du **mardi 15/12/2026**.
> **Sources** : CDC §5.1, §5.3, §5.4, §5.5, §11, annexe C ; décisions D-004, D-006, D-008, D-012, D-014, D-017, D-019, D-021, D-023, D-024, D-029, D-030, D-031, D-032, D-036, D-042 (QS-03), D-044, D-046 ; règles d'import `docs/regles/import-csv.md` (RG-GTA-01 à 43, validées D-039) ; `docs/rgpd/matrice-droits.md` §1 et §5 ; registre `docs/regles/propositions-rh-metier.md` (INC-RH-01, 03, 12, 13, 15, 16 ; MAN-RH-03, 04, 05, 07, 08, 09, 10 ; NOUV-RH-01, 02, 03).
> **Données** : `docs/donnees/collaborateurs.csv` (fictif), vérifié ligne par ligne le 18/11/2026.
> **Numérotation** : RG-GTA-50 et suivantes (RG-GTA-01 à 43 = import). Les numéros 44 à 49 sont **réservés** (liste et fiche collaborateur, à venir). Un numéro n'est jamais réutilisé.

## Ce qu'il faut retenir (pour toute l'équipe)

1. **On compte en jours ouvrés** : du lundi au vendredi, hors les **11 jours fériés** nationaux. Les soldes du fichier sont **réputés exprimés en jours ouvrés**. C'est une simplification de l'art. L3141-3 (jours ouvrables), autorisée par le CDC §5.3, à écrire dans le README.
2. **Lundi de Pentecôte : férié chômé** (recommandation), Alsace-Moselle non gérée.
3. **Demi-journées** : seulement le premier jour (« à partir de l'après-midi ») et le dernier jour (« jusqu'à midi »).
4. **Temps partiel** : même décompte qu'un temps plein (pas de proratisation).
5. **Types** : CP et RTT déduisent un solde **à la validation** ; Maladie, Absence non rémunérée et Autre ne déduisent rien. **Maladie** = « prise en compte », **jamais refusée**. Freelances et stagiaires : type « Autre » seulement.
6. **Un seul valideur par collaborateur** (calculé par le serveur) : le manager direct actif, sinon le premier manager actif au-dessus, sinon le **RH_ADMIN désigné pour son code service** (table proposée en RG-GTA-73). Personne ne valide sa propre demande.
7. **Annulation** : une absence validée annulée **recrédite** exactement ce qui avait été déduit.
8. **Vues partagées** (qui est absent, tableau de bord, stories, calendrier) : « **Absent(e)** » pour tous les types.
9. **Scénario 5.5** : 1004 (13,4 j de CP) pose 3 jours, 1002 valide, solde 10,4 j (RG-GTA-87).

## Sommaire des règles

| N° | Objet | Statut |
|---|---|---|
| **A. Calcul de la durée** | | |
| RG-GTA-50 | Unité des soldes : jours ouvrés, au dixième | Proposée |
| RG-GTA-51 | Définition du jour ouvré | Proposée |
| RG-GTA-52 | Calendrier des jours fériés 2026-2027 | Proposée |
| RG-GTA-53 | Lundi de Pentecôte | Proposée |
| RG-GTA-54 | Demi-journées | Proposée |
| RG-GTA-55 | Formule de calcul de la durée | Proposée |
| RG-GTA-56 | Demande sans aucun jour ouvré | Proposée |
| RG-GTA-57 | Temps partiel | Proposée |
| RG-GTA-58 | Bornes du calendrier (2026-2027) | Proposée |
| **B. Types d'absence** | | |
| RG-GTA-59 | Les 5 types et leur effet sur les soldes | Proposée |
| RG-GTA-60 | Types autorisés selon le contrat | Proposée |
| RG-GTA-61 | Maladie : prise en compte, jamais refusée | Proposée |
| RG-GTA-62 | Maladie : justificatif | Proposée |
| RG-GTA-63 | Absence non rémunérée et Autre | Proposée |
| RG-GTA-64 | Freelance : absence « Autre » | Proposée |
| **C. Saisie et contrôles** | | |
| RG-GTA-65 | Formulaire, brouillon et ordre des contrôles | Proposée |
| RG-GTA-66 | Absence hors de la période du contrat | Proposée |
| RG-GTA-67 | Demande dans le passé | Proposée |
| RG-GTA-68 | Chevauchement | Proposée |
| RG-GTA-69 | Solde insuffisant : alerte à la saisie et solde prévisionnel | Proposée |
| RG-GTA-70 | Commentaire | Proposée |
| **D. Circuit de validation** | | |
| RG-GTA-71 | Statuts et transitions | Proposée |
| RG-GTA-72 | Valideur unique : calcul | Proposée |
| RG-GTA-73 | Table « code service → RH_ADMIN désigné » | Proposée |
| RG-GTA-74 | Auto-validation interdite | Proposée |
| RG-GTA-75 | Validation et déduction du solde | Proposée |
| RG-GTA-76 | Refus : motif obligatoire | Proposée |
| RG-GTA-77 | Annulation par le collaborateur | Proposée |
| RG-GTA-78 | Annulation d'une absence validée par un RH_ADMIN | Proposée |
| RG-GTA-79 | Recrédit du solde | Proposée |
| RG-GTA-80 | Délégation du RH_ADMIN désigné | Proposée |
| RG-GTA-81 | Changement de valideur pendant qu'une demande attend | Proposée |
| RG-GTA-82 | Demandes en attente d'une personne devenue inactive | Proposée |
| RG-GTA-83 | Traçabilité des actions sur les absences | Proposée |
| **E. Consultation et démonstration** | | |
| RG-GTA-84 | Historique des 12 derniers mois | Proposée |
| RG-GTA-85 | Vues partagées : « Absent(e) » | Proposée |
| RG-GTA-86 | Liste « Demandes à valider » | Proposée |
| RG-GTA-87 | Données et déroulé de la démonstration (scénario 5.5) | Proposée |

---

## A. Calcul de la durée

### RG-GTA-50 — Unité des soldes : jours ouvrés, au dixième
**Statut** : Proposée
**Source** : CDC §4.1 (`solde_cp`, `solde_rtt` « en jours »), §5.3 (décompte en jours ouvrés) ; INC-RH-12 ; D-046 (1) ; C. trav., art. L3141-3 (simplifié).
**Règle** :
1. Les soldes `solde_cp` et `solde_rtt` du fichier sont **réputés exprimés en jours ouvrés** (même unité que le décompte des absences, RG-GTA-55).
2. Un solde est affiché avec **une décimale** et l'unité « j » : « 13,4 j ». Les durées d'absence sont des multiples de 0,5 j.
3. Les soldes **ne bougent que** par une validation (déduction, RG-GTA-75) ou une annulation d'absence validée (recrédit, RG-GTA-79). Aucune acquisition mensuelle (2,5 j par mois), aucune période de référence, aucun report automatique.
4. Freelances et stagiaires : « Non applicable » (RG-GTA-27, 43).
**Rôles concernés** : tous (affichage) ; système (calcul).
**Cas limites** :
- 13,4 − 3 = 10,4 j ; 1,7 − 0,5 = 1,2 j : aucun arrondi n'est nécessaire.
- Solde négatif importé (D-017) : affiché « −2,0 j » en rouge pour le RH_ADMIN, le manager et le collaborateur.
- Changement de mois ou d'année : le solde ne change pas tout seul.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1004 ouvre sa page « Mes absences » le 01/12/2026, **alors** il lit « CP : 13,4 j » et « RTT : 2,0 j ».
- **Étant donné** 1004 sans aucune absence validée, **quand** il consulte son solde le 01/12/2026 puis le 04/01/2027, **alors** les deux soldes affichés sont identiques (13,4 j et 2,0 j).
**Simplification assumée** : soldes en jours ouvrés, figés hors absences ; pas d'acquisition (art. L3141-3), pas de période de référence du 1er juin au 31 mai, pas de report ni de jours de fractionnement (S-ABS-01, S-ABS-02).

### RG-GTA-51 — Définition du jour ouvré
**Statut** : Proposée
**Source** : CDC §5.3 (« hors week-ends et jours fériés français ») ; annexe C.2 (glossaire).
**Règle** : un **jour ouvré** est un jour du **lundi au vendredi** qui **n'est pas** un jour férié de la liste RG-GTA-52. Le samedi et le dimanche ne sont jamais ouvrés. La règle est la même pour tous les collaborateurs (pas de planning individuel).
**Rôles concernés** : système.
**Cas limites** :
- Jour férié tombant un samedi (01/05/2027, 08/05/2027) ou un dimanche (15/08/2027) : rien à retirer, ce jour n'était déjà pas ouvré.
- Collaborateur qui travaillerait le samedi : non géré.
**Critères d'acceptation** :
- **Étant donné** une demande de 1004 du lundi 07/12/2026 au dimanche 13/12/2026, **quand** la durée est calculée, **alors** elle vaut **5 jours ouvrés**.
**Simplification assumée** : semaine de 5 jours du lundi au vendredi pour tous (S-ABS-01).

### RG-GTA-52 — Calendrier des jours fériés 2026-2027
**Statut** : Proposée
**Source** : CDC §5.3 ; C. trav., art. L3133-1 (liste des 11 fêtes légales), L3133-4 (1er mai chômé), L3133-3-1 (chômage des autres jours fixé par accord) ; NOUV-RH-02.
**Règle** : les jours fériés retenus sont les **11 fêtes légales** de l'art. L3133-1, **toutes chômées** dans l'entreprise. Ils sont **écrits dans l'application** (liste fixe), pas calculés à la volée :

| Jour férié | 2026 | 2027 |
|---|---|---|
| Jour de l'an | jeudi 01/01/2026 | vendredi 01/01/2027 |
| Lundi de Pâques | lundi 06/04/2026 | lundi 29/03/2027 |
| Fête du travail | vendredi 01/05/2026 | samedi 01/05/2027 |
| Victoire 1945 | vendredi 08/05/2026 | samedi 08/05/2027 |
| Ascension | jeudi 14/05/2026 | jeudi 06/05/2027 |
| Lundi de Pentecôte (RG-GTA-53) | lundi 25/05/2026 | lundi 17/05/2027 |
| Fête nationale | mardi 14/07/2026 | mercredi 14/07/2027 |
| Assomption | samedi 15/08/2026 | dimanche 15/08/2027 |
| Toussaint | dimanche 01/11/2026 | lundi 01/11/2027 |
| Armistice 1918 | mercredi 11/11/2026 | jeudi 11/11/2027 |
| Noël | vendredi 25/12/2026 | samedi 25/12/2027 |

Jours fériés tombant **un jour de semaine** (ceux qui changent un calcul) : **2026** : 01/01, 06/04, 01/05, 08/05, 14/05, 25/05, 14/07, 11/11, 25/12 (9 jours) ; **2027** : 01/01, 29/03, 06/05, 17/05, 14/07, 01/11, 11/11 (7 jours).
Dates mobiles vérifiées : Pâques 2026 = dimanche 05/04/2026 ; Pâques 2027 = dimanche 28/03/2027 ; Ascension = Pâques + 39 jours ; lundi de Pentecôte = Pâques + 50 jours.
**Rôles concernés** : système.
**Cas limites** :
- **Alsace-Moselle** (Vendredi saint et 26 décembre, C. trav., art. L3134-13, à revérifier sur Légifrance) : **non gérés** ; le vendredi 26/03/2027 et le samedi 26/12/2026 sont traités comme des jours ordinaires.
- Jours fériés d'outre-mer (abolition de l'esclavage) : non gérés.
- Ponts (ex. vendredi 07/05/2027, entre l'Ascension et le week-end) : jour ouvré, décompté.
**Critères d'acceptation** :
- **Étant donné** une demande du lundi 21/12/2026 au lundi 04/01/2027, **quand** la durée est calculée, **alors** elle vaut **9 jours ouvrés** (25/12/2026 et 01/01/2027 exclus).
- **Étant donné** une demande du lundi 03/05/2027 au vendredi 07/05/2027, **quand** la durée est calculée, **alors** elle vaut **4 jours ouvrés** (Ascension 06/05 exclue).
- **Étant donné** une demande du lundi 29/03/2027 au vendredi 02/04/2027, **alors** la durée vaut **4 jours ouvrés** (lundi de Pâques exclu).
- **Étant donné** une demande du lundi 01/11/2027 au vendredi 12/11/2027, **alors** la durée vaut **8 jours ouvrés** (01/11 et 11/11 exclus).
- **Étant donné** une demande du lundi 12/07/2027 au vendredi 16/07/2027, **alors** la durée vaut **4 jours ouvrés**.
**Simplification assumée** : les 11 jours fériés sont tous chômés (seul le 1er mai l'est obligatoirement, art. L3133-4) ; Alsace-Moselle et outre-mer non gérés (S-ABS-03).

### RG-GTA-53 — Lundi de Pentecôte
**Statut** : Proposée
**Validation** : non validée (question QA-01)
**Source** : C. trav., art. L3133-1, L3133-7 et suivants (journée de solidarité) ; MAN-RH-10.
**Règle** (option A recommandée) : le lundi de Pentecôte (25/05/2026, 17/05/2027) est un **jour férié chômé** comme les autres : il n'est **pas décompté** d'une absence. La journée de solidarité est réputée accomplie selon d'autres modalités (par exemple 7 heures réparties dans l'année), **non gérées** par l'application.
**Pourquoi** : depuis 2008, la journée de solidarité n'est plus fixée d'office au lundi de Pentecôte ; ses modalités relèvent d'un accord ou, à défaut, de l'employeur (art. L3133-11). Le traiter comme un férié ordinaire donne **une seule règle** pour 11 jours, facile à tester et à expliquer.
**Rôles concernés** : système.
**Cas limites** :
- Option B (si l'équipe la choisit) : le lundi de Pentecôte devient un **jour ouvré** (journée de solidarité travaillée) et il est décompté d'un CP posé ce jour-là.
**Critères d'acceptation** :
- **Étant donné** l'option A, **quand** 1004 pose du lundi 17/05/2027 au vendredi 21/05/2027, **alors** la durée vaut **4 jours ouvrés**.
- **Étant donné** l'option A, **quand** 1004 pose uniquement le lundi 17/05/2027, **alors** la demande est bloquée par RG-GTA-56 (aucun jour ouvré).
**Simplification assumée** : journée de solidarité non gérée (S-ABS-04).

### RG-GTA-54 — Demi-journées
**Statut** : Proposée
**Validation** : non validée (question QA-02)
**Source** : CDC §5.3 (« demi-journée éventuelle ») ; MAN-RH-10.
**Règle** (option A recommandée) :
1. Le formulaire propose une demi-journée **seulement au premier et au dernier jour** :
   - **Début** : « Le matin (journée entière) » [par défaut] ou « L'après-midi ».
   - **Fin** : « Le soir (journée entière) » [par défaut] ou « À midi ».
2. Demande d'**un seul jour** (début = fin) : choix unique « Journée entière » / « Matin seulement » / « Après-midi seulement ».
3. Une demi-journée vaut **0,5 j** ; elle n'est comptée que si le jour concerné est ouvré.
**Rôles concernés** : COLLABORATEUR, MANAGER, RH_ADMIN (saisie de leurs propres absences).
**Cas limites** :
- Début « l'après-midi » un samedi : le samedi compte 0 de toute façon ; aucune erreur.
- Plusieurs jours avec une demi-journée au milieu (ex. mercredi après-midi seulement, en milieu de semaine) : impossible en une demande ; faire deux demandes.
- Les demi-journées s'appliquent à tous les types, Maladie comprise.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il pose un CP le mardi 22/12/2026 « Matin seulement », **alors** la durée vaut **0,5 jour ouvré**.
- **Étant donné** 1004, **quand** il pose du jeudi 24/12/2026 « L'après-midi » au lundi 28/12/2026 « Le soir », **alors** la durée vaut **1,5 jour ouvré** (24/12 = 0,5 ; 25/12 férié ; 26 et 27 week-end ; 28/12 = 1).
**Simplification assumée** : pas de demi-journée en milieu de période ; pas de décompte en heures (S-ABS-06).

### RG-GTA-55 — Formule de calcul de la durée
**Statut** : Proposée
**Source** : CDC §5.3 (« calcul automatique de la durée en jours ouvrés »).
**Règle** :
- Durée = somme, pour chaque jour **J** de la date de début à la date de fin **incluses**, d'un poids :
  - poids = **0** si J est un samedi, un dimanche ou un jour férié (RG-GTA-52, 53) ;
  - sinon poids = **1**, sauf : J = date de début avec « L'après-midi » → **0,5** ; J = date de fin avec « À midi » → **0,5** ; demande d'un seul jour « Matin seulement » ou « Après-midi seulement » → **0,5**.
- La durée est calculée **par le serveur** (le navigateur peut afficher un aperçu, mais c'est le calcul du serveur qui est enregistré).
- La durée calculée est **enregistrée avec la demande** à l'envoi, puis **recalculée et enregistrée à la validation** : c'est la « durée décomptée » qui sert au recrédit (RG-GTA-79).
- La durée est affichée avant l'envoi : « 3 jours ouvrés ».
**Rôles concernés** : système ; tous (affichage).
**Cas limites** :
- Date de fin antérieure à la date de début → bloquant : « La date de fin doit être après la date de début. »
- Demande à cheval sur deux années (du 28/12/2026 au 05/01/2027) → calcul normal : 28, 29, 30, 31/12, 04, 05/01 = **6 jours ouvrés** (01/01 férié).
- Demande qui ne contient que des week-ends ou jours fériés → RG-GTA-56.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il saisit du lundi 21/12/2026 au mercredi 23/12/2026, journées entières, **alors** l'écran affiche « 3 jours ouvrés » **et** la demande enregistrée porte une durée de 3.
- **Étant donné** 1004, **quand** il saisit du lundi 28/12/2026 au mardi 05/01/2027, **alors** la durée vaut 6 jours ouvrés.
- **Étant donné** un appel direct au service d'enregistrement avec une durée « 1 » envoyée par le navigateur pour la période du 21/12/2026 au 23/12/2026, **quand** la demande est enregistrée, **alors** la durée enregistrée est 3 (la valeur envoyée par le navigateur est ignorée).
**Simplification assumée** : aucune (en plus de RG-GTA-51 à 54).

### RG-GTA-56 — Demande sans aucun jour ouvré
**Statut** : Proposée
**Source** : CDC §5.3.
**Règle** : une demande dont la durée calculée vaut **0** ne peut pas être envoyée : « Ta demande ne contient aucun jour ouvré (week-end ou jour férié). » Elle peut rester en brouillon.
**Rôles concernés** : tous.
**Cas limites** :
- Vendredi 25/12/2026 seul → 0 → bloquée.
- Du samedi 26/12/2026 au dimanche 27/12/2026 → 0 → bloquée.
- Type Maladie un week-end → bloquée aussi (un arrêt de travail qui ne couvre que le week-end n'a pas d'effet sur le temps de travail dans ce modèle).
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il tente d'envoyer un CP du samedi 26/12/2026 au dimanche 27/12/2026, **alors** l'envoi est refusé avec ce message **et** aucune demande « En attente » n'est créée.
**Simplification assumée** : aucune.

### RG-GTA-57 — Temps partiel
**Statut** : Proposée
**Validation** : non validée (question QA-03)
**Source** : CDC §4.1 (`taux_temps_travail`) ; C. trav., art. L3123-5 (le salarié à temps partiel a les mêmes droits que le salarié à temps plein, dont les congés payés) ; MAN-RH-09.
**Règle** (option A recommandée) : le décompte d'une absence d'un collaborateur à temps partiel (taux 0,8 ou 0,5) est **identique** à celui d'un temps plein : **tous les jours ouvrés** de la période sont décomptés, y compris ceux où il ne travaille pas habituellement. `taux_temps_travail` **n'a aucun effet** sur le calcul.
**Pourquoi** : (1) un salarié à temps partiel acquiert les mêmes congés qu'un temps plein (art. L3123-5) ; le décompte « du premier jour où il aurait dû travailler jusqu'à la veille de la reprise », jours non travaillés compris, est la méthode admise par la jurisprudence ; (2) le fichier ne contient **aucun planning** (on ne sait pas quel jour 1042 ne travaille pas) ; une proratisation (5 j × 0,8 = 4 j) n'a pas de base légale.
**Rôles concernés** : système.
**Cas limites** :
- Collaborateur à 80 % qui pose un seul jour qui serait son jour non travaillé : décompté 1 j (le système ne connaît pas son planning). À citer comme limite.
- Dans le fichier, **18 personnes** ont un taux de 0,8 ou 0,5, dont **13 actives** : 1003, 1024, 1036, 1042, 1044, 1048, 1060, 1069, 1073, 1075, 1079, 1084, 1085. Elles ont **toutes un solde RTT de 0,0** : une demande de RTT déclenchera l'alerte de solde (RG-GTA-69).
**Critères d'acceptation** :
- **Étant donné** 1042 (taux 0,8 ; CP 6,0 j ; valideur 1046), **quand** elle pose du lundi 08/02/2027 au vendredi 12/02/2027, **alors** la durée affichée est **5 jours ouvrés** **et**, après validation par 1046, son solde CP vaut **1,0 j**.
- **Étant donné** 1003 (taux 0,5 ; CP 19,3 j), **quand** il pose du lundi 01/02/2027 au mercredi 03/02/2027, **alors** la durée est **3 jours ouvrés**, comme pour 1004 (taux 1,0) sur la même période.
**Simplification assumée** : pas de planning individuel ; décompte identique au temps plein (S-ABS-05).

### RG-GTA-58 — Bornes du calendrier (2026-2027)
**Statut** : Proposée
**Source** : RG-GTA-52 (liste fixe) ; CDC §14 (projet jusqu'au 13/01/2027).
**Règle** : la date de début doit être **au plus tôt le 01/01/2026** et la date de fin **au plus tard le 31/12/2027**, seule période pour laquelle les jours fériés sont chargés. Sinon : « Les dates doivent être comprises entre le 01/01/2026 et le 31/12/2027. »
**Rôles concernés** : tous.
**Cas limites** :
- Demande du 27/12/2027 au 03/01/2028 → bloquée (faire une demande jusqu'au 31/12/2027).
- Prolonger au-delà de 2027 = ajouter les jours fériés suivants dans la liste (évolution, hors projet).
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il tente d'envoyer un CP du lundi 27/12/2027 au lundi 03/01/2028, **alors** l'envoi est refusé avec ce message.
**Simplification assumée** : calendrier limité à 2026-2027 (S-ABS-07).

---

## B. Types d'absence

### RG-GTA-59 — Les 5 types et leur effet sur les soldes
**Statut** : Proposée
**Source** : CDC §5.3 (type : CP, RTT, Maladie, Absence non rémunérée, Autre ; déduction du solde CP ou RTT à la validation).
**Règle** :

| Type (libellé affiché) | Solde touché à la validation | Peut être refusé ? | Qui traite (RG-GTA-72) |
|---|---|---|---|
| **Congés payés (CP)** | `solde_cp` − durée | Oui (motif obligatoire) | Valideur unique |
| **RTT** | `solde_rtt` − durée | Oui (motif obligatoire) | Valideur unique |
| **Maladie** | Aucun | **Non** (« prise en compte », RG-GTA-61) | Selon QA-05 |
| **Absence non rémunérée** | Aucun | Oui (motif obligatoire) | Valideur unique |
| **Autre** | Aucun | Oui (motif obligatoire), sauf freelance (RG-GTA-64) | Valideur unique |

Aucun autre type n'est proposé (congé maternité, paternité, événements familiaux, formation… se posent en « Autre » avec un commentaire, sans compteur).
**Rôles concernés** : tous (saisie de leurs propres absences).
**Cas limites** :
- Un appel direct au service avec un type inconnu (« Congé sabbatique ») → refus : « Type d'absence inconnu. »
**Critères d'acceptation** :
- **Étant donné** 1004 (CP 13,4 ; RTT 2,0), **quand** une absence « Absence non rémunérée » de 2 jours est validée par 1002, **alors** ses soldes restent CP 13,4 j et RTT 2,0 j.
- **Étant donné** 1004, **quand** une RTT d'un jour (vendredi 08/01/2027) est validée par 1002, **alors** son solde RTT passe à **1,0 j** et son solde CP reste 13,4 j.
**Simplification assumée** : pas de compteurs pour les congés spéciaux (S-ABS-12).

### RG-GTA-60 — Types autorisés selon le contrat
**Statut** : Proposée
**Source** : D-008, D-019 (freelances), D-021 (stagiaires) ; RG-GTA-27, 43.
**Règle** :

| `type_contrat` | Types proposés |
|---|---|
| CDI, CDD, Alternance | Les 5 types |
| Freelance | **Autre** uniquement (D-019) |
| Stage | **Autre** uniquement (D-021 ; congés de la convention de stage, C. éduc., art. L124-13) |

Le formulaire ne propose que les types autorisés, **et** le serveur refuse tout autre type : « Ce type d'absence n'est pas prévu pour ton contrat. »
**Rôles concernés** : tous.
**Cas limites** :
- Alternants (1018, 1021, 1032, 1045, 1058, 1065, 1067) : salariés, donc CP et RTT ; leur solde RTT est 0,0 dans le fichier.
- Aucun stagiaire actif dans le fichier : tester sur une copie (1081 avec `date_fin_contrat` = 2027-03-28).
- Un freelance qui passe en CDI par réimport : les 5 types deviennent disponibles (son solde du fichier est alors chargé, RG-GTA-27).
**Critères d'acceptation** :
- **Étant donné** 1062 (freelance) connecté, **quand** il ouvre le formulaire, **alors** seul le type « Autre » est proposé ; **et quand** un appel direct au service envoie le type « CP » pour 1062, **alors** la demande est refusée **et** rien n'est enregistré.
- **Étant donné** une copie du fichier où la `date_fin_contrat` de 1081 (stagiaire) vaut 2027-03-28, importée, **quand** 1081 ouvre le formulaire, **alors** seul le type « Autre » est proposé.
**Simplification assumée** : pas de suivi d'un nombre de jours de congés de stage (S-IMP-14).

### RG-GTA-61 — Maladie : prise en compte, jamais refusée
**Statut** : Proposée
**Validation** : non validée (question QA-05 sur la personne qui prend en compte)
**Source** : CDC §5.3 (workflow) ; INC-RH-16 ; D-046 (1) ; Q-06 et D-042 (QS-03). **Écart au §5.3** (« MANAGER valide ou refuse ») à documenter.
**Règle** :
1. Le collaborateur déclare son arrêt avec le type **Maladie** ; la demande passe « En attente ».
2. Elle est **prise en compte** (statut « Validée », bouton et libellé « Prendre en compte ») ; **aucun bouton « Refuser »** n'existe pour ce type, et le serveur refuse tout refus : « Un arrêt maladie ne peut pas être refusé. »
3. Aucun solde n'est déduit.
4. **Qui prend en compte** — option B recommandée (QA-05) : le **RH_ADMIN désigné pour le code service** du collaborateur (RG-GTA-73), ou son délégataire ; le manager ne voit **jamais** le type « Maladie », seulement « Absent(e) » (RG-GTA-85). Option A : le valideur unique (RG-GTA-72), qui voit alors le type dans sa liste « Demandes à valider ».
5. Une demande Maladie peut être **antérieure** à la date du jour (RG-GTA-67).
**Modification décidée le 01/12/2026 (D-151)** : la prise en compte reste au RH désigné, mais le **manager voit désormais le type « Maladie »** (RG-GTA-164) ; la **pièce jointe** n'est lisible que du RH (RG-GTA-166). Les passages ci-dessus qui parlent de « jamais le type » et d'« Absent(e) » (point 4, RG-GTA-85, 98) sont **remplacés** par RG-GTA-164 une fois le code livré.
**Rôles concernés** : COLLABORATEUR, MANAGER, RH_ADMIN (déclaration) ; RH_ADMIN désigné (prise en compte, option B).
**Cas limites** :
- Maladie qui chevauche des CP déjà validés → bloquée par RG-GTA-68 ; le collaborateur contacte le RH, qui annule les CP (RG-GTA-78) ; ensuite la maladie peut être déclarée. Le report des CP pour maladie pendant les congés n'est pas calculé automatiquement.
- Maladie du RH_ADMIN désigné lui-même : il ne la prend pas en compte (RG-GTA-74), elle va au désigné de son propre service (RG-GTA-73).
- Prolongation d'arrêt : une nouvelle demande Maladie qui commence le lendemain de la précédente.
**Critères d'acceptation** (option B) :
- **Étant donné** 1004 (service RH) connecté le mercredi 09/12/2026, **quand** il déclare une Maladie du lundi 07/12/2026 au mardi 08/12/2026, **alors** la demande est « En attente » avec une durée de 2 jours **et** elle apparaît dans « Demandes à valider » de **1091** (désigné RH) **et non** dans celle de 1002.
- **Étant donné** cette demande, **quand** 1091 clique sur « Prendre en compte », **alors** le statut devient « Validée » (affiché « Prise en compte ») **et** les soldes de 1004 restent CP 13,4 j et RTT 2,0 j.
- **Étant donné** cette demande en attente, **quand** un appel direct au service de refus est envoyé par 1091, **alors** il est refusé avec « Un arrêt maladie ne peut pas être refusé ».
**Simplification assumée** : pas de calcul des indemnités, du délai de carence ni de la subrogation ; maladie pendant les congés non gérée automatiquement (S-ABS-08).

### RG-GTA-62 — Maladie : justificatif
**Statut** : Proposée
**Validation** : non validée (question QA-06)
**Source** : CSS, art. R321-2 et C. trav., art. L1226-1 (transmission de l'arrêt de travail dans les 48 heures, simplifié) ; minimisation des données de santé (RGPD, art. 9).
**Règle** (option A recommandée) : l'application **ne reçoit aucun fichier** (pas d'arrêt de travail scanné). À l'envoi d'une demande Maladie, le message suivant s'affiche : « Pense à envoyer ton arrêt de travail au service RH sous 48 heures. N'écris aucune information médicale dans le commentaire. »
Complément (D-077) : le **message de justificatif ci-dessus ne change pas** (« service RH » = destinataire du justificatif papier, hors application). Complément (D-080, qui révise D-077 conformément à l'avis de rgpd-securite) : pour une **Maladie**, le demandeur voit, dans l'encart du formulaire et dans sa liste, « **Envoyé au service RH** » **sans aucun nom** (RG-GTA-72 point 8). L'encart ajoute : « Ton manager verra seulement « Absent(e) ». » Aucun nom de valideur n'est affiché pour la Maladie, ni au demandeur, ni au manager, ni en vue partagée.
**Rôles concernés** : tous (déclaration).
**Cas limites** :
- Le RH_ADMIN prend en compte l'arrêt même si le justificatif n'est pas encore arrivé (le suivi du justificatif se fait hors application).
- Le RH désigné est le demandeur (1091 déclare une Maladie) : l'affichage reste « Envoyé au service RH » (aucun nom) ; le traitement revient à son valideur (1014), jamais à elle-même.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il choisit le type Maladie, **alors** le formulaire n'offre **aucun** champ de dépôt de fichier **et** le message ci-dessus s'affiche à l'envoi.
- **Étant donné** 1004 (service RH), **quand** il ouvre le formulaire Maladie, **alors** l'encart indique « Envoyé au service RH. Ton manager verra seulement « Absent(e) ». » **sans** « Isabelle LEFEVRE » ; **quand** 1002 ouvre « Qui est absent cette semaine ? » après la prise en compte, **alors** il lit « Absent(e) » **sans** « Isabelle LEFEVRE » ni « Maladie ».
**Simplification assumée** : justificatif hors application (S-ABS-09) ; aucun nom de valideur pour la Maladie, conformément à l'avis de rgpd-securite (D-080, S-ABS-19).

### RG-GTA-63 — Absence non rémunérée et Autre
**Statut** : Proposée
**Source** : CDC §5.3.
**Règle** : ces deux types suivent le **circuit normal** (envoi → valideur unique → Validée ou Refusée avec motif) et ne déduisent **aucun** solde. Aucune alerte de solde ne s'affiche pour eux. L'effet sur la paie (retenue) n'est pas géré (module E hors périmètre).
**Rôles concernés** : COLLABORATEUR (saisie), valideur unique.
**Cas limites** :
- « Autre » utilisé par un stagiaire pour un congé de sa convention : même circuit, sans compteur.
**Critères d'acceptation** :
- **Étant donné** 1010 (CP 6,9 j ; valideur 1002), **quand** il pose « Absence non rémunérée » du lundi 11/01/2027 au vendredi 22/01/2027 (10 jours), **alors** aucune alerte de solde n'apparaît **et**, après validation par 1002, son solde CP reste 6,9 j.
**Simplification assumée** : pas de lien avec la paie.

### RG-GTA-64 — Freelance : absence « Autre »
**Statut** : Proposée
**Validation** : non validée (question QA-09)
**Source** : D-008, D-019 ; C. trav., art. L8221-6 (présomption de non-salariat ; le pouvoir d'autoriser ou de refuser des congés est un indice de subordination) ; INC-RH-04.
**Règle** (option A recommandée) : pour un freelance, une absence « Autre » est une **déclaration d'indisponibilité**, pas une demande d'autorisation : à l'envoi, elle passe **directement « Validée »**, sans valideur, sans refus possible, avec la mention « Indisponibilité déclarée ». Elle apparaît « Absent(e) » dans les vues partagées.
**Rôles concernés** : freelance (déclaration) ; MANAGER et RH_ADMIN (lecture).
**Cas limites** :
- Les contrôles de saisie s'appliquent quand même (chevauchement, dates, bornes, période du contrat).
- Option B (circuit normal) : le manager pourrait refuser l'indisponibilité d'un prestataire, ce qui est un risque de requalification à citer en soutenance.
**Critères d'acceptation** (option A) :
- **Étant donné** 1062 (freelance, LOG) connecté le 01/12/2026, **quand** il envoie « Autre » du lundi 14/12/2026 au mardi 15/12/2026, **alors** la demande est immédiatement « Validée » (« Indisponibilité déclarée ») **et** elle n'apparaît dans aucune liste « Demandes à valider ».
**Simplification assumée** : S-ABS-10.

---

## C. Saisie et contrôles

### RG-GTA-65 — Formulaire, brouillon et ordre des contrôles
**Statut** : Proposée
**Source** : CDC §5.3 (formulaire ; statut Brouillon).
**Règle** :
1. Champs : **type** (obligatoire, RG-GTA-60), **date de début** et **date de fin** (obligatoires), **demi-journée** (RG-GTA-54), **commentaire** (facultatif, RG-GTA-70).
2. **Enregistrer en brouillon** : aucun contrôle sauf le format des dates ; le brouillon n'est visible **que par son auteur** ; il peut être modifié, envoyé ou **supprimé** (sans trace).
3. **Envoyer** : le serveur applique les contrôles **bloquants** dans cet ordre et affiche le premier message rencontré : (a) champs obligatoires ; (b) fin ≥ début (RG-GTA-55) ; (c) bornes 2026-2027 (RG-GTA-58) ; (d) type autorisé (RG-GTA-60) ; (e) période dans le contrat (RG-GTA-66) ; (f) date dans le passé (RG-GTA-67) ; (g) durée > 0 (RG-GTA-56) ; (h) chevauchement (RG-GTA-68). Puis l'**alerte non bloquante** de solde (RG-GTA-69).
4. Une demande envoyée (« En attente ») **n'est plus modifiable** : pour changer les dates, le collaborateur l'annule (RG-GTA-77) et en crée une nouvelle.
5. Chacun ne saisit que **ses propres** absences ; l'identité vient de la session (P-03), jamais d'un identifiant envoyé par le navigateur.
6. (D-077) **On pose ses congés depuis la vue Collaborateur seulement** (RG-GTA-96, 98). En vue RH ou manager, le bouton « Poser un congé » n'existe pas et le serveur refuse de préparer, d'enregistrer en brouillon ou d'envoyer une demande (« Oups, cette page n'est pas pour toi. »). À la place : « Pour poser ton propre congé, passe en Vue collaborateur. » avec un lien de bascule (RG-GTA-97).
**Rôles concernés** : COLLABORATEUR, MANAGER, RH_ADMIN (pour eux-mêmes, en vue collaborateur).
**Cas limites** :
- Appel direct à la page ou au service de pose en vue RH ou manager, ou sans vue précisée (traitée comme collaborateur, RG-GTA-98) : refus pour les vues RH et manager ; accepté pour la vue collaborateur.
- Brouillon commencé en vue collaborateur puis bascule vers la vue RH : conservé, retrouvé au retour en vue collaborateur.
- Saisie pour le compte d'un autre (arrêt reçu par courrier) : **non prévue** (MAN-RH-12, hors top 5) ; à citer comme limite.
- Brouillon dont les dates sont dépassées : reste en brouillon ; l'envoi suivra RG-GTA-67.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il enregistre un brouillon de CP du 21/12/2026 au 23/12/2026, **alors** 1002 ne le voit nulle part **et** le solde de 1004 est inchangé.
- **Étant donné** 1004 connecté, **quand** un appel direct au service d'envoi contient l'identifiant 1005, **alors** la demande est créée **pour 1004** (identifiant de session) ou refusée, **jamais** pour 1005.
- **Étant donné** 1091 en « Vue RH », **quand** elle ouvre l'accueil, **alors** aucun bouton « Poser un congé » n'apparaît mais la ligne « Pour poser ton propre congé, passe en Vue collaborateur. » ; **quand** elle appelle directement l'envoi d'un CP du lundi 21/12/2026 au mardi 22/12/2026 en vue RH, **alors** il est refusé ; **quand** elle bascule en « Vue collaborateur » et l'envoie, **alors** la demande est « En attente » chez **1014**.
**Simplification assumée** : pas de saisie pour autrui (S-ABS-17) ; pose réservée à la vue collaborateur (S-ABS-20).

### RG-GTA-66 — Absence hors de la période du contrat
**Statut** : Proposée
**Source** : MAN-RH-08 ; RG-GTA-26 (dates du contrat).
**Règle** : une demande est **bloquée** si sa date de début est **antérieure à `date_embauche`** ou si sa date de fin est **postérieure à `date_fin_contrat`** (quand elle est renseignée) : « Ta demande dépasse la période de ton contrat (fin le 31/12/2026). »
**Rôles concernés** : tous.
**Cas limites** :
- Fin d'absence = `date_fin_contrat` → acceptée.
- Contrat raccourci par un réimport **après** la validation d'une absence → l'absence validée reste telle quelle (historique) ; aucun recrédit automatique.
- Dans le fichier, aucun actif n'a de date de fin (les 73 actifs sont CDI, alternants, freelances) : tester sur une copie.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier où la `date_fin_contrat` de 1054 (CDD, valideur 1046) vaut 2026-12-31, importée, **quand** 1054 tente d'envoyer une Absence non rémunérée du lundi 28/12/2026 au mardi 05/01/2027, **alors** l'envoi est refusé avec « Ta demande dépasse la période de ton contrat (fin le 31/12/2026) » ; **et** du 28/12/2026 au 31/12/2026, elle est acceptée (4 jours ouvrés).
**Simplification assumée** : aucune.

### RG-GTA-67 — Demande dans le passé
**Statut** : Proposée
**Validation** : non validée (question QA-07)
**Source** : CDC §5.3 (silence) ; INC-RH-16.
**Règle** (option A recommandée) :
- **CP, RTT, Absence non rémunérée, Autre** : la date de début doit être **égale ou postérieure à la date du jour**. Sinon : « Tu ne peux pas poser ce type d'absence dans le passé. Contacte ton service RH. »
- **Maladie** : la date de début peut être **antérieure** à la date du jour, sans autre limite que RG-GTA-58 et RG-GTA-66 (un arrêt se déclare souvent après coup).
**Rôles concernés** : tous.
**Cas limites** :
- Début aujourd'hui → accepté.
- Demande en attente dont la date de début est dépassée sans réponse : elle reste « En attente » et peut toujours être validée ou refusée (le valideur régularise).
**Critères d'acceptation** :
- **Étant donné** 1004 connecté le mercredi 09/12/2026, **quand** il envoie un CP du lundi 07/12/2026 au mardi 08/12/2026, **alors** l'envoi est refusé avec ce message ; **et quand** il envoie une Maladie sur les mêmes dates, **alors** elle est acceptée (« En attente »).
**Simplification assumée** : régularisation d'un CP passé par le RH non prévue (S-ABS-11).

### RG-GTA-68 — Chevauchement
**Statut** : Proposée
**Source** : CDC §5.3 (« détection des chevauchements avec une absence existante »).
**Règle** : une demande est **bloquée à l'envoi** si au moins **un jour** de sa période (en tenant compte des demi-journées) est déjà couvert par une autre absence du **même collaborateur** au statut **« En attente » ou « Validée »**, quel que soit le type : « Tu as déjà une absence du 21/12/2026 au 23/12/2026 (En attente) sur cette période. » Les absences « Brouillon », « Refusée » et « Annulée » ne comptent pas.
Le contrôle est **refait à la validation** (deux demandes envoyées presque en même temps).
**Rôles concernés** : tous.
**Cas limites** :
- Matin et après-midi du même jour dans deux demandes : **pas** de chevauchement (22/12/2026 « Matin seulement » + 22/12/2026 « Après-midi seulement » → accepté).
- Chevauchement sur un seul jour non ouvré (samedi) : pas de chevauchement réel ; accepté.
- Maladie pendant des CP validés : bloquée (voir RG-GTA-61).
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP « En attente » du lundi 21/12/2026 au mercredi 23/12/2026, **quand** il envoie une RTT le mercredi 23/12/2026, **alors** l'envoi est refusé avec le message de chevauchement.
- **Étant donné** la même situation, **quand** il envoie une RTT le jeudi 24/12/2026, **alors** elle est acceptée.
- **Étant donné** 1004 avec un CP refusé du 21/12/2026 au 23/12/2026, **quand** il renvoie un CP sur les mêmes dates, **alors** il est accepté.
**Simplification assumée** : aucune.

### RG-GTA-69 — Solde insuffisant : alerte à la saisie et solde prévisionnel
**Statut** : Proposée
**Validation** : non validée (question QA-04)
**Source** : CDC §5.3 (« alerte si le solde est insuffisant ») ; NOUV-RH-03.
**Règle** (option A recommandée) :
1. Pour CP et RTT uniquement, le **solde prévisionnel** = solde actuel − somme des durées des **autres** demandes du même type « En attente ».
2. Avant l'envoi, l'écran affiche : « 3 jours ouvrés — solde CP actuel 13,4 j — après validation 10,4 j ».
3. Si la durée **dépasse** le solde prévisionnel → **alerte non bloquante**, au **ton neutre** (D-077 / analyse-metier point 7 : le blocage vient de la règle de solde, pas d'une personne) : « Attention : ton solde CP prévisionnel (1,7 j) est inférieur à la durée demandée (2 j). Tu peux envoyer ta demande quand même : elle ne pourra être validée que si ton solde le permet. Tu peux aussi réduire la période ou choisir un autre type. » L'envoi reste possible (le CDC parle d'« alerte »). Aucune mention de « la RH » ni d'un refus probable.
4. Pour le valideur, dans « Demandes à valider » (RG-GTA-86) : « Solde insuffisant (1,7 j pour 2 j) : la demande ne peut pas être validée en l'état. Tu peux la refuser avec le motif « Solde insuffisant ». »
5. Le blocage a lieu **à la validation** (RG-GTA-75, point 3).
**Rôles concernés** : COLLABORATEUR (saisie) ; valideur (liste).
**Cas limites** :
- Durée = solde → pas d'alerte (le solde tombera à 0,0).
- Solde négatif importé (D-017) → toute demande CP déclenche l'alerte.
- Deux demandes en attente de 1009 (CP 1,7) : 1 j puis 1 j → pas d'alerte pour la 1re (1 ≤ 1,7), alerte pour la 2e (1 > 0,7).
**Critères d'acceptation** :
- **Étant donné** 1009 (CP 1,7 j), **quand** elle saisit un CP du lundi 04/01/2027 au mardi 05/01/2027, **alors** l'alerte s'affiche avec « 1,7 j » et « 2 j » **et** elle peut quand même envoyer la demande ; **et** le texte ne contient ni « risque d'être refusée » ni « la RH ».
- **Étant donné** cette demande en attente, **quand** 1002 ouvre « Demandes à valider », **alors** il lit « Solde insuffisant (1,7 j pour 2 j) : la demande ne peut pas être validée en l'état. » avec le motif de refus « Solde insuffisant » proposé.
- **Étant donné** 1004 (CP 13,4 j) sans autre demande, **quand** il saisit 3 jours de CP, **alors** aucune alerte ne s'affiche **et** l'écran indique « après validation 10,4 j ».
**Simplification assumée** : aucune.

### RG-GTA-70 — Commentaire
**Statut** : Proposée
**Source** : CDC §5.3 (champ « commentaire ») ; minimisation (point à confirmer par rgpd-securite).
**Règle** : commentaire **facultatif**, **255 caractères** au maximum, affiché comme du texte (jamais interprété). Aide sous le champ : « Facultatif. N'indique aucune information médicale. » Visible par l'auteur, son valideur et les RH_ADMIN ; **jamais** dans les vues partagées (RG-GTA-85).
**Rôles concernés** : tous.
**Cas limites** :
- 256 caractères → « Ton commentaire dépasse 255 caractères. »
- Commentaire contenant `<script>` → affiché tel quel, sans exécution.
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il envoie un CP avec un commentaire de 256 caractères, **alors** l'envoi est refusé avec ce message ; avec 255 caractères, il est accepté.
**Simplification assumée** : aucune.

---

## D. Circuit de validation

### RG-GTA-71 — Statuts et transitions
**Statut** : Proposée
**Source** : CDC §5.3 (Brouillon / En attente / Validée / Refusée / Annulée).
**Règle** : seules les transitions suivantes sont permises, **contrôlées par le serveur** :

| De | Vers | Qui | Règle |
|---|---|---|---|
| (nouveau) | Brouillon | L'auteur | RG-GTA-65 |
| Brouillon | En attente | L'auteur (« Envoyer ») | RG-GTA-65 |
| Brouillon | (supprimé) | L'auteur | RG-GTA-65 |
| Brouillon | Validée | Système, freelance « Autre » (option A) | RG-GTA-64 |
| En attente | Validée | Valideur unique ou délégataire (« Valider » ; « Prendre en compte » pour Maladie) | RG-GTA-72, 75, 61 |
| En attente | Refusée | Valideur unique ou délégataire, motif obligatoire, **sauf Maladie** | RG-GTA-76 |
| En attente | Annulée | L'auteur, à tout moment ; ou le système (personne devenue inactive) | RG-GTA-77, 82 |
| Validée | Annulée | L'auteur si l'absence n'a pas commencé ; un RH_ADMIN (motif obligatoire) | RG-GTA-77, 78 |

« Refusée » et « Annulée » sont **définitifs**. Aucun retour en arrière (une absence validée ne redevient pas « En attente »).
**Rôles concernés** : tous.
**Cas limites** :
- Un appel direct tentant « Refusée → Validée » → refusé : « Cette action n'est pas possible pour une demande refusée. »
**Critères d'acceptation** :
- **Étant donné** un CP de 1004 « Refusé » par 1002, **quand** 1002 appelle directement le service de validation pour cette demande, **alors** l'action est refusée **et** le solde reste inchangé.
**Simplification assumée** : aucune.

### RG-GTA-72 — Valideur unique : calcul
**Statut** : Proposée
**Source** : CDC §5.1, §5.3 ; D-006 (voir ≠ valider), D-012, D-024, D-029, D-031, D-032 ; RG-GTA-24, 25, 35 ; INC-RH-01 ; D-046 (1).
**Règle** : pour chaque demande d'un collaborateur **C**, le serveur calcule **un seul valideur** au moment de chaque affichage et de chaque action :
1. **M** = le manager direct de C (`id_manager`).
2. Tant que M existe en base **et** n'est pas « valideur possible », remonter à son propre manager. Un **valideur possible** est **actif** (RG-GTA-26) **et** a le profil **MANAGER ou RH_ADMIN**. La remontée **traverse** les managers inactifs (D-024, D-032) et ceux qui ont le profil COLLABORATEUR (RG-GTA-25, voir QA-16).
3. Le premier valideur possible trouvé est **le valideur**.
4. Si C n'a pas de manager, si la chaîne s'arrête sans valideur possible, ou si un maillon est une ligne **en incohérence** (RG-GTA-35) → le valideur est le **RH_ADMIN désigné pour le code service de C** (RG-GTA-73).
5. Exception Maladie (option B de QA-05) : toujours le RH_ADMIN désigné du code service de C.
6. Le valideur **ne peut jamais être C** (RG-GTA-74).
7. Les autres managers de la ligne hiérarchique **voient** l'absence une fois validée (vues partagées, D-006) mais **ne peuvent pas** la valider ni la refuser.
8. **Affichage du valideur au demandeur (D-077 révisée par D-080)** : pour une **Maladie**, le demandeur lit « **Envoyé au service RH** » **sans aucun nom** ni rôle (conforme à l'avis de rgpd-securite). Pour **tous les autres types**, le **demandeur** voit, pour **ses propres** demandes, « prénom NOM (rôle) » du valideur, le rôle étant le **rôle exercé dans l'application** (pas le poste du CSV) : « Adrien FRANCOIS (manager) » ou « Isabelle LEFEVRE (RH référent·e) » (écriture neutre : aucune donnée de genre dans le CSV). Libellés : bouton « Envoyer à Adrien FRANCOIS » ; « Ton solde ne bouge pas tant qu'Adrien FRANCOIS (manager) n'a pas validé. » ; « C'est envoyé à Adrien FRANCOIS ! » ; liste « chez Adrien FRANCOIS (manager) ». Le poste du CSV n'apparaît que dans le détail d'une demande. Le **RH désigné** n'est nommé que lorsqu'il est le valideur d'une absence **autre que Maladie** (sans manager, chaîne sans valideur possible). **Repli** (plusieurs RH possibles, QA-12) ou aucun valideur : « le service RH ». Un manager **inactif** traversé n'est **jamais** nommé (D-032) ; 1015 n'est jamais nommé. En délégation, on affiche le **désigné** ; le délégataire n'est nommé qu'au moment où il décide (RG-GTA-83). Le nom suit le recalcul (RG-GTA-81).
9. **Jamais en vue partagée** : le nom et le rôle du valideur ne figurent ni dans « Qui est absent cette semaine ? », ni dans les indicateurs, l'agenda, les stories, les rappels, le fichier `.ics`, ni dans les écrans d'un manager qui n'est pas le valideur (RG-GTA-85). Un manager voit une absence de sa ligne comme « Absent(e) » **sans type**.
**Rôles concernés** : système ; MANAGER, RH_ADMIN (valideurs) ; tous les demandeurs (lecture du nom).
**Cas réels du fichier (importé le 30/11/2026)** :

| Collaborateur | Chaîne | Valideur |
|---|---|---|
| 1004 (RH) | 1002 actif, MANAGER | **1002** |
| 1001, 1003 (RH) | 1006 inactif → 1094 | **1094** |
| 1005 (RH) | 1007 inactif → 1094 | **1094** |
| 1069, 1071, 1072, 1074 (LOG) | 1061 inactif → 1094 | **1094** |
| 1031, 1034, 1036 (COMPTA) | 1035 inactif → 1094 | **1094** |
| 1088, 1090 (JUR) | 1089 inactif → 1094 | **1094** |
| 1030 (IT, freelance) | 1021 (alternant, MANAGER, actif) | 1021 (sans objet si option A de QA-09) |
| 1099 (ACHAT) | 1096 (freelance, MANAGER, actif) | **1096** (risque signalé, INC-RH-04) |
| 1002 (RH) | 1094 | **1094** |
| 1094, 1091, 1093, 1095 (DIR) ; 1014 (IT) | sans manager | RH_ADMIN désigné (RG-GTA-73) |

Au total, **12** collaborateurs actifs remontent à 1094 (liste de RG-GTA-24).
**Cas limites** :
- 1094 voit les demandes de 1004 (sa ligne hiérarchique) mais ne peut pas les valider ; c'est 1002.
- Manager actif mais lui-même absent (en congé) : il reste valideur ; ses demandes attendent son retour (pas de délégation pour les managers, QA-13).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1004 envoie un CP, **alors** la demande apparaît dans « Demandes à valider » de **1002** et de personne d'autre.
- **Étant donné** la même demande en attente, **quand** 1094 appelle directement le service de validation, **alors** il reçoit « Tu n'es pas le valideur de cette demande. » **et** le statut reste « En attente ».
- **Étant donné** 1001, **quand** elle envoie un CP, **alors** la demande apparaît chez **1094** (1006 étant inactif) **et** la fiche de 1001 indique « Manager : Camille MEYER — inactif ».
- **Étant donné** une copie du fichier où le `profil_acces` de 1002 vaut COLLABORATEUR, importée, **quand** 1004 envoie un CP, **alors** la demande apparaît chez 1094 (option A de QA-16).
- **Étant donné** 1004 qui prépare un CP, **quand** il consulte l'écran, **alors** le bouton indique « Envoyer à Adrien FRANCOIS » **et** sa liste affiche « chez Adrien FRANCOIS (manager) » après l'envoi.
- **Étant donné** 1004 qui déclare une Maladie du lundi 07/12/2026 au mardi 08/12/2026, **quand** il consulte sa liste, **alors** il lit « Envoyé au service RH » **sans** « Isabelle LEFEVRE » ; **quand** 1094 (même ligne, non valideur) ouvre « Qui est absent cette semaine ? » après la prise en compte, **alors** il lit « Absent(e) » **sans** nom de valideur ni « Maladie » (écran et réponse du serveur).
- **Étant donné** 1094 qui envoie un CP, **quand** il consulte sa liste, **alors** il lit « chez Maxime VINCENT (RH référent·e) » (DIR → 1014).
- **Étant donné** une copie où 1002 est inactif et 1004 envoie un CP, **quand** il consulte sa liste, **alors** il lit le nom du **nouveau** valideur (1094) et **jamais** celui de 1002.
**Simplification assumée** : un seul niveau de validation (pas de double validation N+1 / N+2) ; nom du valideur affiché au demandeur pour tous les types **sauf Maladie** (« Envoyé au service RH », D-080, S-ABS-19).

### RG-GTA-73 — Table « code service → RH_ADMIN désigné »
**Statut** : Proposée
**Validation** : non validée (question QA-10)
**Source** : D-012, D-023, D-029, D-030, D-031, D-033 ; INC-RH-03, INC-RH-04, INC-RH-13 ; RG-GTA-23 (message d'import).
**Constat** : 5 RH_ADMIN actifs : 1014 (DSI, IT, CDI), 1015 (DSI, IT, **freelance**), 1091, 1093, 1095 (PDG, DIR, CDI). Collaborateurs actifs **sans manager** : 1014, 1015 (IT) ; 1091, 1093, 1094, 1095 (DIR). 1012 (DRH, RH) est inactif.
**Règle** (option A recommandée, « table croisée ») :

| Code service | RH_ADMIN désigné | Actifs du service | Actifs sans manager concernés | Pourquoi |
|---|---|---|---|---|
| **DIR** | **1014** (Maxime VINCENT) | 5 | 1091, 1093, 1094, 1095 | Seul RH_ADMIN salarié **hors** DIR : aucun PDG ne traite sa propre demande |
| **IT** | **1093** (Sebastien DURAND) | 14 | 1014, 1015 | 1014 ne traite pas sa propre demande |
| **MKT** | **1093** | 7 | — | Répartition de la charge |
| **RH** | **1091** (Isabelle LEFEVRE) | 7 | — | Compte de démo RH_ADMIN (scénario Maladie) |
| **COMPTA** | **1091** | 7 | — | |
| **JUR** | **1091** | 2 | — | |
| **LOG** | **1091** | 12 | — | |
| **VENTES** | **1095** (Francois FRANCOIS) | 15 | — | |
| **ACHAT** | **1095** | 4 | — | |

Charge (en nombre d'actifs couverts, utile si la Maladie leur est confiée, QA-05) : 1091 → 28 ; 1093 → 21 ; 1095 → 19 ; 1014 → 5. Total 73.
1. **1015 (freelance) n'est désigné pour aucun service** (INC-RH-04, D-033 : risque de requalification).
2. Avec cette table, **aucun RH_ADMIN n'est désigné pour son propre service** quand il est sans manager : aucune demande ne revient à son auteur, sans suppléant permanent.
3. La table est **fixe**, écrite dans l'application (comme les 9 codes, RG-GTA-15) ; la modifier = une décision D-xxx puis une évolution du développeur.
4. (D-077, révisée par D-080) Le désigné est **nommé au demandeur** avec le rôle « RH référent·e » pour les absences **autres que Maladie** (RG-GTA-72 point 8) ; pour une Maladie, « Envoyé au service RH » sans nom. L'étiquette est une fonction applicative de la table fixe, pas un titre. Risque R-ABS-03 (ne vaut plus pour la Maladie) à citer dans le rapport L4 : dans le fichier fictif, les RH désignés (1091, 1093, 1095, 1014) sont des PDG et des DSI. Le message d'import de RG-GTA-23 peut aussi citer le nom : « Aucun manager : absences et entretiens traités par le RH_ADMIN désigné pour le service DIR (Maxime VINCENT, 1014) » (INC-RH-13).
5. **Repli** si le désigné n'est plus RH_ADMIN actif (Q-10, MAN-RH-05) : voir QA-12 (recommandation : tout RH_ADMIN actif autre que le demandeur, avec une bannière d'alerte).
**Option B** (INC-RH-03 initiale) : IT → 1014 ; DIR → 1091 ; les 7 autres → 1093 ; elle oblige 1014 et 1091 à avoir un **suppléant permanent** pour leurs propres demandes (D-023, MAN-RH-04).
**Rôles concernés** : RH_ADMIN désignés ; collaborateurs sans manager.
**Cas limites** :
- Un collaborateur dont le manager est en incohérence (RG-GTA-35), par exemple un commercial : traité par 1095 (VENTES).
- Réimport qui ferait passer 1014 en MANAGER : DIR n'a plus de désigné actif → repli QA-12 et bannière.
**Critères d'acceptation** (option A) :
- **Étant donné** le fichier conforme importé, **quand** 1094 envoie un CP, **alors** la demande apparaît dans « Demandes à valider » de **1014**.
- **Étant donné** la même situation, **quand** 1091 envoie un CP, **alors** la demande apparaît chez **1014** ; **quand** 1014 envoie un CP, **alors** elle apparaît chez **1093**.
- **Étant donné** la même situation, **quand** on consulte la table, **alors** 1015 n'y figure pas.
- **Étant donné** la même situation, **quand** 1091 envoie un CP, **alors** elle lit « chez Maxime VINCENT (RH référent·e) » et **jamais** son propre nom.
**Simplification assumée** : table fixe, non modifiable dans l'application (S-ABS-15).

### RG-GTA-74 — Auto-validation interdite
**Statut** : Proposée
**Validation** : non validée (application de D-031, validée)
**Source** : D-031 ; matrice des droits P-12.
**Règle** : personne ne valide, ne prend en compte, ne refuse ni n'annule (au titre de RH_ADMIN, RG-GTA-78) **sa propre** demande, ni en tant que valideur, ni en tant que délégataire. Le bouton est absent **et** le serveur refuse : « Tu ne peux pas traiter ta propre demande. » Une demande n'apparaît **jamais** dans la liste « Demandes à valider » de son auteur.
**Rôles concernés** : tous.
**Cas limites** :
- 1014 est délégataire de 1093 (désigné IT) et pose lui-même un CP (IT) → la demande reste chez 1093 seul.
- Un manager fait partie de sa propre ligne hiérarchique (D-006) : ses demandes vont à **son** valideur, jamais à lui-même.
**Critères d'acceptation** :
- **Étant donné** 1002 connecté, **quand** il envoie un CP puis appelle directement le service de validation pour cette demande, **alors** l'action est refusée **et** la demande reste « En attente » chez 1094.
- **Étant donné** que 1093 a délégué à 1014 du lundi 21/12/2026 au vendredi 01/01/2027, **quand** 1014 envoie un CP le 21/12/2026, **alors** la demande n'apparaît pas dans sa liste « Demandes à valider » **et** un appel direct de 1014 pour la valider est refusé.
**Simplification assumée** : aucune.

### RG-GTA-75 — Validation et déduction du solde
**Statut** : Proposée
**Source** : CDC §5.3 (déduction « à la validation et non à la saisie »), §5.5 étapes 2 et 4.
**Règle** :
1. À l'envoi, **aucun** solde ne bouge.
2. Quand le valideur (ou son délégataire) clique sur « Valider », le serveur vérifie, **dans une même opération** : la personne est bien le valideur (RG-GTA-72, 80) ; la demande est toujours « En attente » ; pas de chevauchement (RG-GTA-68) ; la durée recalculée (RG-GTA-55).
3. Pour **CP ou RTT** : si la durée **dépasse le solde actuel**, la validation est **refusée** (option A de QA-04) : « Solde insuffisant (1,7 j pour 2 j) : tu peux refuser la demande avec le motif « Solde insuffisant ». » Sinon, le solde est diminué de la durée et la **durée décomptée** est enregistrée avec l'absence.
4. Statut → « Validée » ; date, heure et auteur enregistrés (RG-GTA-83).
**Rôles concernés** : valideur ; COLLABORATEUR (voit son solde mis à jour).
**Cas limites** :
- Deux personnes valident en même temps (ancien et nouveau valideur, ou désigné et délégataire) → la première action enregistrée l'emporte ; l'autre reçoit « Cette demande a déjà été traitée par … le … ». Le solde n'est déduit **qu'une fois**.
- Durée = solde → validée ; solde 0,0 j.
**Critères d'acceptation** :
- **Étant donné** 1004 (CP 13,4 j) avec un CP « En attente » du 21/12/2026 au 23/12/2026, **quand** 1004 consulte son solde, **alors** il lit encore **13,4 j** ; **quand** 1002 valide, **alors** le solde de 1004 vaut **10,4 j** **et** le statut est « Validée ».
- **Étant donné** 1009 (CP 1,7 j) avec un CP « En attente » de 2 jours, **quand** 1002 clique sur « Valider », **alors** la validation est refusée avec le message de solde insuffisant **et** le solde reste 1,7 j.
- **Étant donné** une demande validée, **quand** le valideur renvoie la même validation (double clic, rechargement), **alors** le solde n'est déduit qu'une seule fois.
**Simplification assumée** : pas de prise de congés par anticipation au-delà du solde (art. L3141-12 permet la prise dès l'embauche, non géré).

### RG-GTA-76 — Refus : motif obligatoire
**Statut** : Proposée
**Validation** : non validée (question QA-14)
**Source** : CDC §5.3 (« motif obligatoire si refus ») ; D-036 point 6 (même principe pour les incohérences).
**Règle** (option A recommandée) : pour refuser, le valideur choisit un **motif dans une liste courte** — « Nécessités de service », « Solde insuffisant », « Période déjà très demandée dans l'équipe », « Autre motif » — et peut ajouter un **commentaire** de 255 caractères au maximum, **obligatoire** si « Autre motif ». Le motif et le commentaire sont visibles par le collaborateur. Aucun solde ne bouge. Le refus n'existe pas pour Maladie (RG-GTA-61) ni pour l'indisponibilité d'un freelance (RG-GTA-64).
**Rôles concernés** : valideur ; COLLABORATEUR (lecture du motif).
**Cas limites** :
- Refus sans motif (appel direct) → refusé : « Choisis un motif de refus. »
- « Autre motif » sans commentaire → « Précise le motif dans le commentaire. »
**Critères d'acceptation** :
- **Étant donné** 1009 avec un CP « En attente », **quand** 1002 clique sur « Refuser » sans motif, **alors** le refus n'est pas enregistré ; **quand** il choisit « Solde insuffisant », **alors** le statut devient « Refusée » **et** 1009 lit « Refusée — Solde insuffisant ».
**Simplification assumée** : aucune.

### RG-GTA-77 — Annulation par le collaborateur
**Statut** : Proposée
**Validation** : non validée (question QA-08)
**Source** : CDC §5.3 (statut « Annulée ») ; MAN-RH-07 ; D-046 (1).
**Règle** (option A recommandée) :
1. Une demande **« En attente »** peut être annulée par son auteur **à tout moment** → « Annulée » ; aucun solde ne bouge.
2. Une absence **« Validée »** peut être annulée par son auteur **seulement si sa date de début est strictement postérieure à la date du jour** → « Annulée » ; le solde est **recrédité** (RG-GTA-79) ; le valideur en est informé (la demande apparaît « Annulée par le collaborateur » dans son historique de décisions).
3. Une absence validée **commencée ou passée** ne peut être annulée que par un RH_ADMIN (RG-GTA-78) : « Ton absence a déjà commencé. Contacte ton service RH pour l'annuler. »
4. Pas d'annulation partielle (raccourcir une absence = annuler puis reposer).
**Rôles concernés** : COLLABORATEUR (et tout auteur).
**Cas limites** :
- Annulation la veille du début → permise.
- Annulation le jour du début → refusée (déjà commencée).
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP validé du lundi 21/12/2026 au mercredi 23/12/2026 (solde 10,4 j), **quand** il l'annule le vendredi 18/12/2026, **alors** le statut est « Annulée » **et** son solde CP revient à **13,4 j**.
- **Étant donné** la même absence, **quand** il tente de l'annuler le lundi 21/12/2026, **alors** l'action est refusée avec le message du point 3.
**Simplification assumée** : pas d'annulation partielle (S-ABS-13).

### RG-GTA-78 — Annulation d'une absence validée par un RH_ADMIN
**Statut** : Proposée
**Validation** : non validée (question QA-08)
**Source** : CDC §5.1 (RH_ADMIN : « toutes les saisies ») ; MAN-RH-07.
**Règle** (option A recommandée) : un **RH_ADMIN actif** peut annuler **toute** absence « Validée » d'un autre collaborateur, même commencée ou passée, avec un **motif obligatoire** (texte de 5 à 255 caractères, ex. « Arrêt maladie pendant les congés »). Le solde est recrédité (RG-GTA-79). Il ne peut pas annuler **sa propre** absence par ce moyen (RG-GTA-74). Un MANAGER ne peut pas annuler une absence validée.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Annulation d'une Maladie prise en compte → aucun solde à recréditer.
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP validé du 21/12/2026 au 23/12/2026 (solde 10,4 j), **quand** 1091 l'annule le 22/12/2026 avec le motif « Arrêt maladie pendant les congés », **alors** le statut est « Annulée », le solde de 1004 revient à 13,4 j **et** le journal indique 1091, la date et le motif.
- **Étant donné** 1002 (MANAGER), **quand** il appelle directement le service d'annulation pour cette absence, **alors** l'action est refusée.
**Simplification assumée** : aucune.

### RG-GTA-79 — Recrédit du solde
**Statut** : Proposée
**Source** : MAN-RH-07 ; RG-GTA-75.
**Règle** : quand une absence **CP ou RTT « Validée »** passe « Annulée », le solde du même type est augmenté **exactement de la durée décomptée enregistrée à la validation** (et non d'une durée recalculée). Aucun recrédit pour les autres types ni pour une demande qui n'était pas validée.
**Rôles concernés** : système.
**Cas limites** :
- Le calendrier des jours fériés est corrigé entre la validation et l'annulation : on recrédite la durée **enregistrée**.
- Un réimport intervenu entre-temps n'a pas écrasé le solde (D-015) : le recrédit s'ajoute au solde en base.
**Critères d'acceptation** :
- **Étant donné** 1004 avec une RTT validée le vendredi 08/01/2027 (solde RTT 1,0 j), **quand** il l'annule le mardi 05/01/2027, **alors** son solde RTT vaut **2,0 j**.
- **Étant donné** 1004 avec un CP « En attente » de 3 j (solde 13,4 j), **quand** il l'annule, **alors** le solde reste 13,4 j.
**Simplification assumée** : aucune.

### RG-GTA-80 — Délégation du RH_ADMIN désigné
**Statut** : Proposée
**Validation** : non validée (questions QA-11 et QA-13)
**Source** : D-023, D-030, D-031 ; MAN-RH-04 ; D-046 (2) ; matrice des droits §5.
**Règle** :
1. **Qui** : seul un RH_ADMIN **désigné** (RG-GTA-73) crée une délégation, pour lui-même (pas pour un autre).
2. **À qui** : un **RH_ADMIN actif** autre que lui-même (D-030) ; **1015 exclu** (option A de QA-11).
3. **Durée** : date de début et date de fin **obligatoires** (fin ≥ début, fin ≤ 31/12/2027). Pas de délégation sans fin. **Une seule** délégation active ou à venir par désigné à la fois ; il peut la **révoquer** à tout moment.
4. **Effet** : pendant la période, le délégataire peut valider, prendre en compte et refuser **toutes** les demandes dont le désigné est valideur ; le désigné **garde** aussi ce pouvoir (premier qui agit, RG-GTA-75). La délégation porte sur les **absences** seulement (les entretiens relèvent des règles RG-ENT).
5. **Contrôles à chaque action** : le délégataire est relu en base (actif, RH_ADMIN) ; s'il ne l'est plus, la délégation est sans effet. Pas de sous-délégation. Jamais d'auto-validation (RG-GTA-74).
6. **Trace** : création, révocation et chaque décision prise par délégation (« validé par 1093 pour le compte de 1091, délégation du 21/12/2026 au 03/01/2027 »).
7. Une demande traitée par délégation est visible dans l'historique du désigné.
8. **Emplacement (D-077)** : la gestion de la délégation est le **4e onglet « Délégation »** de « Absences et congés » (après Mes absences, À traiter, Mes décisions), visible **seulement** par un RH désigné **en vue RH** (1014, 1091, 1093, 1095). Plus d'entrée dans « Administration » ; l'ancienne adresse redirige vers l'onglet. Droits inchangés : le serveur exige RH_ADMIN, vue RH et désigné (RG-GTA-98).
**Rôles concernés** : RH_ADMIN désignés (1014, 1091, 1093, 1095 selon RG-GTA-73) ; délégataires.
**Cas limites** :
- Désigné en **vue collaborateur** ou manager : l'onglet n'existe pas ; message d'aide « Passe en Vue RH pour gérer ta délégation. » (pas de page d'erreur) ; appel direct au service de création → refusé.
- Le délégataire voit la bannière « Tu remplaces … » sur l'accueil ; il ne voit pas l'onglet « Délégation » du désigné.
- Délégation créée par 1095 au profit de 1015 → refusée (option A).
- Délégation qui se termine alors qu'une demande est en attente → la demande revient au seul désigné.
- Le désigné devient inactif pendant la délégation → repli QA-12 (la délégation tombe avec lui).
- Délégation par un MANAGER (non désigné) → non prévue (QA-13).
**Critères d'acceptation** :
- **Étant donné** 1091 (désigné RH) qui délègue à 1093 du lundi 21/12/2026 au dimanche 03/01/2027, **quand** 1004 (sans autre absence ce jour-là) déclare une Maladie le mardi 22/12/2026, **alors** 1093 **et** 1091 la voient dans « Demandes à valider » ; **quand** 1093 la prend en compte, **alors** le journal indique « par 1093 pour le compte de 1091 ».
- **Étant donné** la même délégation, **quand** 1093 tente de prendre en compte une Maladie de 1004 le lundi 04/01/2027, **alors** l'action est refusée (délégation terminée).
- **Étant donné** 1091, **quand** il tente de créer une délégation au profit de 1002 (MANAGER), **alors** elle est refusée : « Tu ne peux déléguer qu'à un RH_ADMIN actif. »
- **Étant donné** 1091 en « Vue RH » sur « Absences et congés », **quand** elle regarde les onglets, **alors** elle voit 4 onglets dont « Délégation » **et** « Administration » n'a plus d'entrée « Délégation » ; **quand** elle passe en « Vue collaborateur », **alors** l'onglet disparaît ; **quand** 1002 (MANAGER) ouvre directement l'ancienne adresse, **alors** « Oups, cette page n'est pas pour toi. »
**Simplification assumée** : délégation réservée aux RH_ADMIN désignés et aux absences (S-ABS-16).

### RG-GTA-81 — Changement de valideur pendant qu'une demande attend
**Statut** : Proposée
**Source** : MAN-RH-03 ; D-014, D-015, D-024 ; D-046 (2).
**Règle** : le valideur n'est **pas figé** dans la demande : il est **recalculé** (RG-GTA-72) à chaque affichage et à chaque action. Quand le valideur change (réimport qui modifie `id_manager` ou `profil_acces`, manager qui devient inactif, validation d'une ligne en incohérence), toute demande **« En attente »** passe **automatiquement** chez le nouveau valideur ; l'ancien ne la voit plus dans sa liste et **ne peut plus** la traiter. Les demandes **déjà validées ou refusées** ne changent pas (le journal garde le valideur réel).
**Rôles concernés** : système ; anciens et nouveaux valideurs.
**Cas limites** :
- L'ancien valideur avait la page ouverte et clique « Valider » après le changement → « Tu n'es plus le valideur de cette demande. »
- Le collaborateur change de code service (réimport) et n'a pas de manager → le désigné du nouveau service prend la main.
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP « En attente » (valideur 1002), **quand** le RH_ADMIN réimporte une copie du fichier où l'`id_manager` de 1004 vaut 1016, **alors** la demande apparaît chez **1016** et plus chez 1002 **et** un appel direct de 1002 pour la valider est refusé.
- **Étant donné** une copie du fichier où la `date_fin_contrat` de 1002 vaut 2026-12-31, importée, et un CP de 1004 « En attente », **quand** on consulte « Demandes à valider » le lundi 04/01/2027, **alors** la demande est chez **1094**.
**Simplification assumée** : aucune.

### RG-GTA-82 — Demandes en attente d'une personne devenue inactive
**Statut** : Proposée
**Source** : MAN-RH-08 ; D-014, D-024 ; RG-GTA-26.
**Règle** : quand un collaborateur devient **inactif** (recalcul quotidien), ses demandes **« En attente »** passent **« Annulée »** automatiquement, avec l'auteur « Système » et le motif « Contrat échu le JJ/MM/AAAA ». Ses brouillons sont conservés mais inaccessibles (compte désactivé). Ses absences validées restent dans l'historique (visible du RH_ADMIN seul, D-024).
**Rôles concernés** : système ; RH_ADMIN (lecture).
**Cas limites** :
- Le collaborateur redevient actif (réimport qui prolonge le contrat) → les demandes annulées ne reviennent pas.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier où la `date_fin_contrat` de 1054 vaut 2026-12-31, importée, et une Absence non rémunérée de 1054 « En attente » du 28/12/2026 au 30/12/2026 jamais traitée, **quand** le RH_ADMIN consulte cette demande le 01/01/2027, **alors** elle est « Annulée » avec « Contrat échu le 31/12/2026 » **et** elle n'apparaît plus chez 1046.
**Simplification assumée** : aucune.

### RG-GTA-83 — Traçabilité des actions sur les absences
**Statut** : Proposée
**Source** : CDC §11 (journalisation recommandée : « validation, refus… avec auteur et date ») ; D-031 ; matrice des droits §5.
**Règle** : chaque changement de statut est enregistré, **non modifiable** : date et heure, auteur (session, ou « Système »), ancien et nouveau statut, durée décomptée, solde avant et après (CP/RTT), motif de refus ou d'annulation, et le cas échéant « pour le compte de 10xx (délégation) ». La création, la révocation et la fin d'une délégation sont tracées aussi. Le journal complet est consultable par les RH_ADMIN ; l'intéressé voit l'historique de **ses** demandes (dates, statuts, motif de refus).
**Rôles concernés** : RH_ADMIN (lecture du journal) ; tous (leurs propres demandes).
**Cas limites** :
- Recrédit après annulation → une ligne de journal « solde CP 10,4 → 13,4 ».
**Critères d'acceptation** :
- **Étant donné** le scénario 5.5 joué le 15/12/2026, **quand** 1091 consulte le journal de la demande de 1004, **alors** il voit 2 lignes : « En attente — 1004 » et « Validée — 1002 — CP 13,4 → 10,4 ».
**Simplification assumée** : aucune (conservation : à fixer par rgpd-securite).

---

## E. Consultation et démonstration

### RG-GTA-84 — Historique des 12 derniers mois
**Statut** : Proposée
**Source** : CDC §5.3 (« historique des absences par collaborateur, 12 derniers mois »).
**Règle** : l'historique d'un collaborateur liste ses demandes (tous statuts sauf Brouillon) dont la **date de fin** est **postérieure ou égale à la date du jour moins 12 mois**, ainsi que toutes les demandes à venir, triées de la plus récente à la plus ancienne. Chaque ligne : type, dates, demi-journées, durée, statut, motif de refus. Le collaborateur voit le sien ; le RH_ADMIN voit celui de tous. Le **manager** voit, dans la fiche d'un membre de sa ligne, « Absent(e) » avec les dates **sans type** (RG-GTA-85, D-077) ; il ne voit jamais le valideur.
**Rôles concernés** : COLLABORATEUR, RH_ADMIN ; MANAGER (« Absent(e) » seulement).
**Cas limites** :
- Absence qui finit exactement à J − 12 mois → affichée.
- Absence à cheval sur la limite → affichée (c'est la date de fin qui compte).
**Critères d'acceptation** :
- **Étant donné** 1004 avec une Maladie prise en compte du lundi 05/01/2026 au mardi 06/01/2026, **quand** il consulte son historique le 15/12/2026, **alors** elle apparaît ; **quand** il le consulte le jeudi 07/01/2027, **alors** elle n'apparaît plus.
- **Étant donné** 1004 connecté, **quand** il appelle directement l'historique de 1005, **alors** l'accès est refusé (« Oups, cette page n'est pas pour toi. »).
**Simplification assumée** : aucune.

### RG-GTA-85 — Vues partagées : « Absent(e) »
**Modification du 01/12/2026 (D-151)** : dans l'agenda, le tableau de bord (absents de la semaine, prochaines absences), la fiche du collaborateur et les exports, le manager voit **le type de l'absence** à la place de « Absent(e) » (Maladie comprise) ; il ne voit jamais le commentaire, le motif de refus, la pièce jointe ni les champs médicaux. Les stories, rappels et le fichier `.ics` ne changent pas. Les critères ci-dessous sont à lire avec cette modification.
**Statut** : Proposée
**Validation** : non validée (application de D-042, QS-03, validée)
**Source** : D-042 (QS-03), D-044 ; audit RJ-02 ; Q-06.
**Règle** : dans toutes les **vues partagées** — « Qui est absent cette semaine ? » (§5.4), indicateurs du tableau de bord, stories, rappels, calendrier d'équipe, agenda — une absence s'affiche **« Absent(e) »**, avec les dates et la mention « matin » / « après-midi » le cas échéant, **quel que soit son type** (le manager voit donc « Absent(e) » **sans type**, D-077). On n'y affiche **jamais** : le type, le commentaire, le solde, **le nom ou le rôle du valideur** (visible du seul demandeur, RG-GTA-72 point 8), le motif de refus. Seules les absences **« Validée »** y figurent.
**Rôles concernés** : MANAGER, COLLABORATEUR, RH_ADMIN (dans ces vues).
**Cas limites** :
- Le valideur voit le type dans sa propre liste « Demandes à valider » (RG-GTA-86), qui n'est pas une vue partagée (sauf Maladie, option B de QA-05).
- Le nombre de jours d'absence du mois (§5.4) additionne tous les types sans les distinguer.
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 prise en compte du lundi 14/12/2026 au mardi 15/12/2026, **quand** 1002 ouvre « Qui est absent cette semaine ? » le 14/12/2026, **alors** il lit « Christophe FONTAINE — Absent(e) — 14/12 au 15/12 » **et** le mot « Maladie » n'apparaît nulle part (écran ni réponse du serveur) **ni** le nom du RH qui a pris l'arrêt en compte (Isabelle LEFEVRE).
**Simplification assumée** : aucune.

### RG-GTA-86 — Liste « Demandes à valider »
**Statut** : Proposée
**Source** : CDC §5.4 (« demandes en attente de validation : liste avec boutons Valider / Refuser »), §5.5 étape 3 ; INC-RH-15.
**Règle** : la liste d'une personne connectée contient les demandes « En attente » dont elle est le **valideur** (RG-GTA-72) ou le **délégataire** (RG-GTA-80), **jamais les siennes**, triées par date de début. Chaque ligne : nom et prénom, type (sauf Maladie si option B de QA-05, où seul le RH_ADMIN désigné la voit), dates, durée, solde actuel et après validation (CP/RTT), alerte de solde insuffisant (RG-GTA-69), commentaire, mention « par délégation de 10xx ». Boutons « Valider » (« Prendre en compte » pour Maladie) et « Refuser » (sauf Maladie). La liste est calculée **par le serveur**.
**Rôles concernés** : MANAGER, RH_ADMIN.
**Cas limites** :
- Un COLLABORATEUR qui appelle directement ce service → liste vide ou accès refusé.
- 1094 : sa liste contient les demandes de ses subordonnés directs et des 12 remontés, **pas** celles de toute sa ligne.
**Critères d'acceptation** :
- **Étant donné** un CP « En attente » de 1004 et un CP « En attente » de 1001, **quand** 1094 ouvre sa liste, **alors** il voit la demande de 1001 **et pas** celle de 1004 ; **quand** 1002 ouvre la sienne, **alors** il voit celle de 1004 **et pas** celle de 1001.
**Simplification assumée** : les autres indicateurs du §5.4 (solde moyen, jours d'absence du mois, périmètre « équipe ») seront précisés avec la spécification du tableau de bord.

### RG-GTA-87 — Données et déroulé de la démonstration (scénario 5.5)
**Statut** : Proposée
**Validation** : non validée (question QA-15)
**Source** : CDC §5.5, §15.2 (données pré-chargées) ; NOUV-RH-01 ; D-046 (3).
**Comptes de démonstration** (mot de passe : README seulement, D-047) :

| Rôle | Compte | Identité | Données utiles |
|---|---|---|---|
| RH_ADMIN | **1091** `i.lefevre@entreprise.fr` | Isabelle LEFEVRE, PDG, DIR | Désignée RH, COMPTA, JUR, LOG (RG-GTA-73) ; ses demandes vont à 1014 |
| MANAGER | **1002** `a.francois@entreprise.fr` | Adrien FRANCOIS, Responsable formation, RH | Valideur de 1004, 1009, 1010 (1008, 1011 inactifs) ; CP 8,4 j ; ses demandes vont à 1094 |
| COLLABORATEUR | **1004** `c.fontaine@entreprise.fr` | Christophe FONTAINE, Chargé de recrutement, RH, temps plein | **CP 13,4 j ; RTT 2,0 j** ; valideur 1002 |

**Déroulé au point de suivi (mardi 15/12/2026)** :

| # | Action | Résultat attendu (valeurs) |
|---|---|---|
| 1 | 1091 importe le fichier remis | Rapport : 100 lues, 98 importées, 2 rejetées, 61 avertissements ; liste paginée |
| 2 | 1004 pose un CP du **lundi 21/12/2026 au mercredi 23/12/2026** | « 3 jours ouvrés » ; « après validation 10,4 j » ; statut « En attente » ; solde **13,4 j** inchangé |
| 3 | 1002 se connecte | La demande de Christophe FONTAINE est dans « Demandes à valider » |
| 4 | 1002 valide | Solde CP de 1004 = **10,4 j** |
| 5 | 1004 ouvre l'adresse de la fiche de 1005 | « Oups, cette page n'est pas pour toi. » (accès refusé par le serveur) |

**Déroulé en soutenance (mercredi 13/01/2027)** : même scénario avec un CP du **lundi 01/02/2027 au mercredi 03/02/2027** (3 jours ouvrés). Si l'étape 4 du 15/12 a été conservée, le solde de départ est **10,4 j** et le solde final **7,4 j** (option A de QA-15).
**Données préparées par l'équipe, via l'application** (circuit normal, la veille de chaque démonstration, pour que les soldes restent cohérents) :
- **1010** (RTT 2,0 j) : RTT validée par 1002 le vendredi 18/12/2026 (pour le 15/12), puis le vendredi 15/01/2027 (pour le 13/01) → visible « Absent(e) » dans « Qui est absent cette semaine ? ».
- **1009** (CP 1,7 j) : CP « En attente » du lundi 04/01/2027 au mardi 05/01/2027 (pour le 15/12), puis du lundi 08/02/2027 au mardi 09/02/2027 (pour le 13/01) → montre l'**alerte de solde insuffisant** et le **refus motivé**.
- **Répétitions** : sur 1010 et 1009, jamais sur 1004 (option A de QA-15).
**Rôles concernés** : équipe ; testeur-qa (recette du scénario sur l'URL publique).
**Critères d'acceptation** :
- **Étant donné** la base de démonstration le 15/12/2026, **quand** le scénario ci-dessus est joué sur l'URL publique, **alors** chaque résultat attendu est obtenu, valeurs comprises.
- **Étant donné** la base de démonstration le 15/12/2026, **quand** 1002 ouvre sa liste avant l'étape 2, **alors** il y voit la demande de 1009 avec l'alerte « solde insuffisant ».
**Simplification assumée** : aucune.

---

## F. Simplifications assumées (absences)

Reprises dans `docs/regles/simplifications.md` (section 2), pour le README et le rapport final.

| # | Simplification ou écart | Référence | Règles |
|---|---|---|---|
| S-ABS-01 | Décompte en **jours ouvrés** (lundi-vendredi) au lieu des jours ouvrables ; semaine de 5 jours pour tous. Accepté par le CDC §5.3. | C. trav., art. L3141-3 | RG-GTA-51, 55 |
| S-ABS-02 | Soldes du fichier **réputés en jours ouvrés** et figés : pas d'acquisition mensuelle, pas de période de référence, pas de report ni de fractionnement. | art. L3141-3 et suivants | RG-GTA-50 |
| S-ABS-03 | Les **11 jours fériés** sont tous chômés ; Alsace-Moselle (Vendredi saint, 26/12) et outre-mer non gérés. | art. L3133-1, L3133-3-1, L3133-4, L3134-13 | RG-GTA-52 |
| S-ABS-04 | **Lundi de Pentecôte** chômé ; journée de solidarité non gérée. | art. L3133-7 et suivants | RG-GTA-53 |
| S-ABS-05 | **Temps partiel** : décompte identique au temps plein, sans planning. | art. L3123-5 | RG-GTA-57 |
| S-ABS-06 | **Demi-journées** au premier et au dernier jour seulement ; pas de décompte en heures. | CDC §5.3 | RG-GTA-54 |
| S-ABS-07 | Calendrier limité au **01/01/2026 – 31/12/2027**. | — | RG-GTA-58 |
| S-ABS-08 | **Maladie** : prise en compte sans refus (**écart au §5.3**) ; ni indemnités, ni carence, ni subrogation ; maladie pendant les congés non reportée automatiquement. | CDC §5.3 ; CSS, art. R321-2 | RG-GTA-61 |
| S-ABS-09 | **Justificatif** d'arrêt hors application (aucun fichier de santé stocké). | RGPD art. 9 ; C. trav., art. L1226-1 | RG-GTA-62 |
| S-ABS-10 | **Freelance** : « Autre » = indisponibilité déclarée, sans validation (si option A de QA-09). | art. L8221-6 | RG-GTA-64 |
| S-ABS-11 | CP, RTT, ANR, Autre **non posables dans le passé** ; pas de régularisation par le RH. | — | RG-GTA-67 |
| S-ABS-12 | Pas de compteurs pour les congés spéciaux (naissance, événements familiaux…), posés en « Autre ». Ni règles de prise des congés : période du 1er mai au 31 octobre, ordre des départs, congé principal continu, délai de modification des dates. | art. L3141-13, L3141-16, L3141-18 | RG-GTA-59 |
| S-ABS-13 | **Annulation totale** seulement (pas d'annulation partielle). | — | RG-GTA-77, 78 |
| S-ABS-14 | **Un seul niveau de validation** (pas de double validation N+1 / N+2). | CDC §5.3 | RG-GTA-72 |
| S-ABS-15 | Table « code service → RH_ADMIN désigné » **fixe**, non modifiable dans l'application. | D-029 | RG-GTA-73 |
| S-ABS-16 | **Délégation** réservée aux RH_ADMIN désignés et aux absences ; pas de délégation pour les managers. | D-023, D-030 | RG-GTA-80 |
| S-ABS-17 | Pas de **saisie pour le compte d'un autre** collaborateur. | MAN-RH-12 | RG-GTA-65 |
| S-ABS-18 | Pas de prise de congés **au-delà du solde** (anticipation). | art. L3141-12 | RG-GTA-75 |
| S-ABS-19 | **Nom et rôle du valideur affichés au demandeur pour tous les types sauf Maladie** (« Envoyé au service RH », sans nom) ; jamais en vue partagée. Risque R-ABS-03 écarté pour la Maladie. | D-077 révisée par D-080 ; RGPD art. 9 | RG-GTA-62, 72, 85 |
| S-ABS-20 | **Congés posés depuis la vue Collaborateur seulement** (RH et manager y compris). | D-077 | RG-GTA-65, 96, 98 |

---

## G. Questions à trancher par l'équipe (avant le 07/12/2026)

| N° | Question | Options | Recommandation de rh-metier |
|---|---|---|---|
| **QA-01** | Lundi de Pentecôte | A. Férié chômé, non décompté ; B. Jour travaillé (journée de solidarité), décompté | **A** : une seule règle pour les 11 fériés ; la loi ne fixe plus la solidarité au lundi de Pentecôte |
| **QA-02** | Demi-journées | A. Au premier et au dernier jour seulement ; B. Sur n'importe quel jour (formulaire jour par jour) ; C. Aucune (écart au CDC) | **A** : couvre le CDC (« demi-journée éventuelle »), calcul simple et testable |
| **QA-03** | Temps partiel | A. Décompte identique au temps plein ; B. Durée × taux (5 j × 0,8 = 4 j) ; C. Selon un planning à créer | **A** : conforme à l'art. L3123-5 et à la jurisprudence ; B n'a pas de base légale ; C sort du périmètre |
| **QA-04** | Solde insuffisant | A. Alerte à la saisie, blocage à la validation ; B. Blocage dès la saisie ; C. Alerte seulement, le solde peut devenir négatif | **A** : respecte le mot « alerte » du CDC et ne crée jamais de solde négatif |
| **QA-05** | Maladie : qui prend en compte, et le manager voit-il le type ? (répond aussi à **Q-06**) | A. Le valideur unique, qui voit « Maladie » dans sa liste ; B. Le RH_ADMIN désigné du service, le manager ne voit que « Absent(e) » ; C. Circuit du CDC (refus possible) | **B** : donnée de santé réservée au RH (minimisation) ; cohérent avec QS-03 et la proposition de rgpd-securite ; argument fort en soutenance |
| **QA-06** | Justificatif d'arrêt | A. Aucun fichier, message « envoie ton arrêt au RH sous 48 h » ; B. Dépôt du justificatif dans l'application | **A** : pas de stockage de données de santé, effort nul |
| **QA-07** | Demande dans le passé | A. Interdite sauf Maladie ; B. Permise pour tous ; C. Permise jusqu'à 30 jours en arrière | **A** : évite les régularisations incontrôlées, tout en permettant de déclarer un arrêt après coup |
| **QA-08** | Annulation d'une absence validée | A. Le collaborateur avant le début ; un RH_ADMIN à tout moment, avec motif ; recrédit ; B. Le collaborateur demande l'annulation et le valideur l'accepte (nouveau statut) ; C. Aucune annulation après validation | **A** : statuts du CDC inchangés, recrédit clair, le RH garde la main sur les cas passés |
| **QA-09** | Freelance, type « Autre » | A. Indisponibilité déclarée, validée automatiquement ; B. Circuit normal (le manager peut refuser) | **A** : évite un indice de subordination (art. L8221-6) ; une condition simple |
| **QA-10** | Table « code service → RH_ADMIN désigné » | A. Table croisée de RG-GTA-73 (DIR → 1014 ; IT, MKT → 1093 ; RH, COMPTA, JUR, LOG → 1091 ; VENTES, ACHAT → 1095) ; B. Table d'INC-RH-03 (IT → 1014 ; DIR → 1091 ; autres → 1093) avec suppléants permanents ; C. Autre table fournie par l'équipe | **A** : aucune demande ne revient à son auteur, donc pas de suppléant permanent ; 1015 exclu ; 1091 (compte de démo) couvre le service RH |
| **QA-11** | 1015 (freelance RH_ADMIN) peut-il être délégataire ? | A. Non, exclu ; B. Oui (lecture littérale de D-030) | **A** : cohérent avec D-033 (risque signalé) |
| **QA-12** | Repli si le RH_ADMIN désigné n'est plus RH_ADMIN actif (Q-10) | A. Tout RH_ADMIN actif autre que le demandeur peut traiter, avec une bannière « Aucun désigné actif pour DIR » ; B. Demandes bloquées et bannière jusqu'à une correction | **A** : continuité ; cas absent du fichier, n'entre pas en conflit avec D-012 dans le cas normal |
| **QA-13** | Délégation pour les managers | A. Non (limite documentée) ; B. Oui, mêmes règles qu'en RG-GTA-80 | **A** : non demandé par le CDC ni par les décisions ; à citer comme limite |
| **QA-14** | Motif de refus | A. Liste courte + commentaire (obligatoire si « Autre motif ») ; B. Texte libre obligatoire | **A** : même logique que D-036, statistiques possibles |
| **QA-15** | Solde de 1004 en soutenance | A. On garde l'état réel (départ 10,4 j après le 15/12) et on répète sur 1009 et 1010 ; B. Remise à zéro technique de la base par le développeur avant le 13/01 | **A** : aucune fonction nouvelle ; B possible en secours, mais un réimport ne remet pas les soldes (D-015) |
| **QA-16** | Manager direct actif mais de profil COLLABORATEUR (RG-GTA-25) | A. On remonte au premier valideur possible au-dessus ; B. Demande traitée par le RH_ADMIN désigné | **A** : même logique que pour un manager inactif (D-024) ; aucun cas dans le fichier |

---

## H. Points transmis aux autres agents

**À rgpd-securite** (matrice §5 et §6) :
1. Q-06 / QA-05 : type « Maladie » visible du seul RH_ADMIN désigné (et délégataire) et de l'intéressé ; contrôle serveur ; le mot « Maladie » absent de toute réponse destinée au manager (pas seulement masqué à l'écran).
2. Ce que le manager voit dans l'historique d'un membre de sa ligne (RG-GTA-84) : type ou « Absent(e) » ?
3. Commentaire libre (RG-GTA-70) : risque de données de santé ; affichage en texte seul.
4. Délégation (RG-GTA-80) : relecture du délégataire à chaque action, trace « pour le compte de », pas d'auto-validation.
5. Journal des absences (RG-GTA-83) : accès RH_ADMIN, durée de conservation à proposer.
6. Contournements à tester : validation par un manager de la ligne qui n'est pas le valideur (1094 sur 1004), auto-validation (1002, 1014 délégataire), type CP forcé pour un freelance (1062), durée forcée par le navigateur, identifiant d'auteur forcé (1005), refus d'une Maladie, annulation par un MANAGER.
7. 1096 (freelance MANAGER) valide les absences de 1099 : risque à citer, comme 1015 (D-033).

**À ux-ui** (messages à tutoyer, D-042) :
1. Aperçu avant envoi : « 3 jours ouvrés — solde CP actuel 13,4 j — après validation 10,4 j » ; alerte de solde insuffisant (non bloquante).
2. Messages bloquants de RG-GTA-55, 56, 58, 60, 66, 67, 68, 70, 74, 75, 77, 81 (texte proposé dans chaque règle).
3. Demi-journées : libellés « Le matin / L'après-midi » au début, « Le soir / À midi » à la fin, « Journée entière / Matin seulement / Après-midi seulement » pour un jour.
4. Maladie : bouton « Prendre en compte » sans « Refuser » ; message « Pense à envoyer ton arrêt de travail au service RH sous 48 heures. N'écris aucune information médicale dans le commentaire. »
5. Freelance : « Indisponibilité déclarée ».
6. Refus : liste de motifs ; annulation par le RH : motif obligatoire.
7. Écran de délégation (RH_ADMIN désigné) : délégataire, dates, révocation, mention « par délégation de 10xx » dans les listes.
8. Vues partagées : « Absent(e) » uniquement.
9. Maquette mobile (D-035) du formulaire et de la liste « Demandes à valider ».

---

## I. Retours de recette GTA du 01/12/2026 (Proposées, aucune validée)

> Source : onglet « Suivi - 01/12/2026 GTA » (Marie-Lou), D-149, Q-GTA-01 à 06, challenge produit `docs/produit/gta-retours-recette-2026-12-01.md`. Tout le monde est au forfait jours (D-149, S-ABS-21) : aucune règle d'heures. **Aucun article de loi cité de mémoire ici n'est repris comme règle** : les durées légales des congés spéciaux sont à confirmer avant écriture (questions QGR).

### RG-GTA-160 — Vue du calendrier de « Mes absences » : semaine, mois, année
**Statut** : Proposée
**Validation** : non validée (questions QGR-01, Q-GTA-03)
**Source** : document de suivi du 01/12/2026 (« vue semaine, vue mois par défaut, vue année ») ; D-149.
**Règle** : le collaborateur choisit l'affichage de **ses propres absences** : **Mois** (par défaut), **Semaine** (lundi au dimanche) ou **Année** (12 mois en petit). Changer de vue ne change **aucune donnée** ni aucun droit ; jours fériés et week-ends restent grisés (D-149). La vue Année est en lecture : on y repère les jours, la saisie d'une plage se fait en vue Mois ou Semaine.
**Rôles concernés** : COLLABORATEUR (ses absences), et chaque rôle dans sa propre vue Collaborateur.
**Cas limites** :
- Semaine à cheval sur deux mois (lundi 28/12/2026 au dimanche 03/01/2027) → les 7 jours s'affichent ensemble, 01/01/2027 grisé (férié).
- Absence « En attente » ou « Brouillon » → même repère qu'en vue Mois.
**Critères d'acceptation** :
- **Étant donné** 1004 sur « Mes absences » le 01/12/2026, **quand** il ouvre la page, **alors** la vue est « Mois » ; **quand** il choisit « Année », **alors** les 12 mois de 2026 s'affichent avec ses seules absences ; **et** les absences d'une autre personne n'apparaissent jamais.
**Simplification assumée** : pas d'horaires journaliers (aucun suivi d'heures, D-149).

### RG-GTA-161 — Solde à une date
**Statut** : Proposée
**Validation** : **reportée le 01/12/2026** (« on verra plus tard », note de mémoire du projet) ; ne pas coder sans nouvel accord. Limite à rappeler : la date ne filtre que les demandes en attente (QGR-02).
**Source** : document de suivi (« sélectionner la date, par défaut au 31 décembre, prendre en compte ou non les demandes d'absence ») ; RG-GTA-69, RG-GTA-75.
**Règle** (option A recommandée) : le collaborateur choisit une date (par défaut le **31/12 de l'année en cours**) et une case « Inclure mes demandes en attente ». Le solde affiché = **solde actuel** − (si la case est cochée) **jours des demandes en attente de ce type dont les jours tombent au plus tard à cette date**. Les absences **validées** sont déjà déduites du solde actuel (déduction à la validation, RG-GTA-75). **Aucune acquisition de droits futurs n'est calculée** (le fichier ne contient que des soldes) ; l'écran le dit : « Droits acquis après aujourd'hui non inclus ».
**Rôles concernés** : COLLABORATEUR (ses soldes). Freelances et stagiaires : pas de solde.
**Cas limites** :
- Date antérieure à aujourd'hui → la date minimale est aujourd'hui.
- Demande en attente à cheval sur la date → seuls les jours jusqu'à la date comptent.
**Critères d'acceptation** :
- **Étant donné** 1004 (CP 13,4 j) avec une demande de CP « En attente » de 3 jours ouvrés entre le 14/12 et le 16/12/2026, **quand** il lit son solde au 31/12/2026 case cochée, **alors** il lit « CP : 10,4 j » ; **case décochée**, **alors** « CP : 13,4 j » ; **et** la mention « Droits acquis après aujourd'hui non inclus » est visible.
**Simplification assumée** : pas de projection d'acquisition (S-ABS-22 à créer à la validation).

### RG-GTA-162 — Menu « Type » : les plus utilisés d'abord
**Statut** : Proposée
**Validation** : non validée (question QGR-03)
**Source** : document de suivi (« proposer par défaut les absences les plus utilisées, limiter les clics »).
**Règle** : le menu « Type » du formulaire de demande présente d'abord **Congés payés, RTT, Maladie** (CP présélectionné, comme aujourd'hui), puis un groupe **« Autres motifs »** avec les types de RG-GTA-163 autorisés pour le contrat. Un freelance ou un stagiaire ne voit que son type unique (RG-GTA-60).
**Rôles concernés** : COLLABORATEUR.
**Critères d'acceptation** :
- **Étant donné** 1004 (CDI), **quand** il ouvre le formulaire, **alors** CP est présélectionné et les motifs de RG-GTA-163 sont sous « Autres motifs ».

### RG-GTA-163 — Dix types d'absence supplémentaires
**Statut** : Proposée
**Validation** : non validée (questions QGR-03 à QGR-06, Q-GTA-01)
**Source** : document de suivi (liste de types) filtré par le challenge produit ; Code du travail (durées légales **à confirmer par l'agent RH**).
**Règle** : sont ajoutés, **sans déduction de solde** (comme « Absence non rémunérée », RG-GTA-59) et **sans durée maximale contrôlée** (le valideur apprécie) : Accident du travail / de trajet · Congé naissance ou adoption · Congé paternité · Congé pour événement familial · Congé de proche aidant · Deuil d'un enfant · Journée école (alternant) · Congé révision (alternant) · Réserve militaire, police nationale ou sapeur-pompier · Heures syndicales. **Journée école** et **Congé révision** sont réservés au contrat **Alternance** ; les autres sont proposés aux CDI, CDD et alternants ; freelances et stagiaires gardent « Autre » seul. Circuit, justificatif et chevauchement : comme les types existants (RG-GTA-65, 68), la date dans le passé suit RG-GTA-67 (QGR-07).
**Rôles concernés** : COLLABORATEUR (saisie), MANAGER ou RH (validation, RG-GTA-81).
**Cas limites** :
- Période de contrat dépassée (CDD, alternance) → RG-GTA-66 inchangée.
- Demi-journées → mêmes règles de décompte en jours ouvrés (RG-GTA-55).
**Critères d'acceptation** :
- **Étant donné** 1004 (CDI), **quand** il ouvre « Autres motifs », **alors** il ne voit pas « Journée école » ; **étant donné** 1018 (alternant), **alors** il la voit.
- **Étant donné** 1004 (CP 13,4 j), **quand** une demande « Congé pour événement familial » de 3 jours est validée par 1002, **alors** ses soldes restent CP 13,4 j et RTT 2,0 j.
**Simplification assumée** : aucun plafond ni durée légale contrôlé (par exemple 15 jours par an pour la réserve, 4 jours de paternité accolés) ; les ~30 autres types du document sont écartés (hors paie, hors décompte d'heures).

### RG-GTA-164 — Le manager voit le type de l'absence, jamais la pièce jointe
**Statut** : Proposée
**Validation** : décision de l'équipe donnée en session le 01/12/2026 (D-151) ; **remplace** la version précédente (masquage de 4 types) et **modifie** RG-GTA-61 point 4, RG-GTA-85 et RG-GTA-98 (« Absent(e) » pour la Maladie). Application au code : à livrer.
**Source** : document de suivi ; D-151 ; RGPD art. 9.
**Règle** : le **manager voit le type** de toute absence de sa ligne hiérarchique (D-006), **Maladie comprise**, dans « Demandes à valider » (pour celles qui lui sont adressées), les plannings, le calendrier d'équipe et le tableau de bord. Il **ne voit jamais** : la **pièce jointe** d'un arrêt, ni les champs de RG-GTA-165 (prolongation, date d'effet, sortie autorisée). Le circuit de **prise en compte de la Maladie reste au RH désigné** (RG-GTA-61, RG-GTA-73). Les autres nouveaux types suivent le circuit normal du manager ; **Accident du travail / de trajet** suit celui de la Maladie (QGR-06, à confirmer).
**Rôles concernés** : MANAGER (voit le type), RH_ADMIN (voit tout), COLLABORATEUR (le sien).
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 prise en compte par 1091, **quand** 1002 ouvre le planning de son équipe, **alors** il lit « Maladie » ; **et** aucune réponse du serveur à son attention ne contient la pièce jointe ni les champs de RG-GTA-165.
**Risque à citer au rapport RGPD** : la cause d'une absence (santé, mandat syndical) est une donnée sensible ; la divulguer au manager est un choix de l'équipe (D-151), pas une exigence légale. Mesure : la pièce jointe et les détails médicaux restent au RH seul.

### RG-GTA-165 — Arrêt maladie : trois champs obligatoires
**Statut** : Proposée
**Validation** : arbitrage D-150 validé le 01/12/2026 ; mise en œuvre livrée (migration `20261201000013`) ; sens exact de « date d'effet » et de « sortie autorisée » encore à confirmer par l'agent RH (QGR-08)
**Source** : document de suivi (« Prolongation Oui/Non, Date d'effet, Sortie autorisée ») ; RG-GTA-59 (Maladie jamais refusée).
**Règle** : une demande de type Maladie comporte **Prolongation (Oui / Non)**, **Date d'effet** (date de l'arrêt ou de sa prolongation) et **Sortie autorisée (Oui / Non)**, tous trois obligatoires. Ces champs ne sont visibles que de la personne et du RH désigné (donnée de santé), jamais du manager. Aucun commentaire n'est autorisé sur une Maladie (QR-26).
**Rôles concernés** : COLLABORATEUR (saisie), RH_ADMIN (lecture).
**Cas limites** :
- Date d'effet postérieure à la date de début → refus : « La date d'effet ne peut pas être après le début de l'arrêt. » (à confirmer par QGR-08).
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il envoie une Maladie du 07/12/2026 au 09/12/2026 sans choisir Prolongation, **alors** l'envoi est refusé et le champ manquant est nommé ; **avec** les trois champs, **alors** la demande passe « En attente » et 1002 ne voit aucun de ces champs.

### RG-GTA-166 — Arrêt maladie : pièce jointe vérifiée par le RH
**Statut** : Proposée
**Validation** : décision de l'équipe du 01/12/2026 (D-151) ; **remplace** la version « aucune pièce jointe ». **Mise en œuvre livrée** (migration `20261201000014`, espace de fichiers privé « arrets-maladie ») : dépôt depuis le détail de la demande, pas depuis le formulaire d'envoi ; taille 5 Mo et conservation à confirmer (QGR-14) ; la vérification est tracée par la date et l'identifiant du RH dans la demande (pas dans `journal_absences`).
**Source** : document de suivi (« pièce jointe obligatoire sous 48 h ») ; RG-GTA-62 ; D-151.
**Règle** : le collaborateur **dépose son arrêt** (PDF ou image, taille limitée) avec la demande Maladie, ou **sous 48 heures** après l'envoi. Le fichier est **lisible du seul RH désigné** (et son délégataire), jamais du manager. Le RH le **vérifie** puis marque « Justificatif vérifié ». **48 heures** après l'envoi sans dépôt ou sans vérification, une ligne « Arrêt à vérifier » apparaît dans **les tâches du RH** ; **le manager ne reçoit aucun rappel**. Durée de conservation du fichier : à fixer (QGR-14).
**Rôles concernés** : COLLABORATEUR (dépôt, lecture du sien), RH_ADMIN désigné (lecture, vérification).
**Cas limites** :
- Fichier trop lourd ou format refusé → message explicite, la demande n'est pas bloquée.
- Dépôt après le délai de 48 h → accepté, la ligne « Arrêt à vérifier » disparaît à la vérification.
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 envoyée le lundi 07/12/2026 à 10 h sans fichier, **quand** 1091 ouvre son accueil le mercredi 09/12/2026 à 11 h, **alors** il lit « Arrêt à vérifier » ; **et** 1002 n'a aucune ligne correspondante ; **et** un appel direct de 1002 au fichier est refusé.
**Simplification assumée** : pas de lecture optique ni de contrôle du contenu du fichier.

### RG-GTA-167 — Saisie dans le passé par le RH
**Statut** : Proposée
**Validation** : arbitrage D-150 validé le 01/12/2026 et mise en œuvre demandée en session (D-152) avec **N = 2 ans en hypothèse** (QGR-09, à confirmer par l'agente RH : une seule constante `ANNEES_RETROACTIVITE_RH` à changer) ; écran : action sur la fiche du collaborateur, fenêtre existante (QGR-10, option A). Livré : migration `20261201000015`, fonction `regulariser_absence`. Limites : journée entière seulement ; jamais une Maladie ; le calendrier de l'application ne gère que 2026-2027, donc la limite effective est le 01/01/2026
**Source** : document de suivi (« que le RH peut poser jusqu'à 2 ans en arrière ? demander à la RH ») ; RG-GTA-67 ; S-ABS-11.
**Règle** (conditionnelle) : le **RH désigné** peut **régulariser** une absence **passée** d'un collaborateur, jusqu'à **N années** en arrière (N = **à confirmer** par l'agent RH, 2 proposé) ; le collaborateur ne le peut jamais (RG-GTA-67 inchangée). La régularisation est tracée (qui, quand, motif obligatoire) et suit le circuit de solde de RG-GTA-75.
**Rôles concernés** : RH_ADMIN seul.
**Cas limites** :
- Début avant la limite de N années → refus.
- Régularisation d'une période déjà couverte → chevauchement refusé (RG-GTA-68).
**Critères d'acceptation** :
- **Étant donné** 1091 (RH) le 01/12/2026, **quand** il régularise un CP de 2 jours pour 1004 le 05/10/2026 (valeur de N = 2), **alors** l'absence est « Validée », le solde de 1004 diminue de 2 jours et la trace porte le nom de 1091 ; **avec** une date du 05/10/2023, **alors** refus.
**Simplification assumée** : nécessite un **nouvel écran ou une action sur la fiche** (déclencheur de validation humaine, parcours à définir par ux-ui).

### Questions à l'agent RH et à l'équipe (QGR)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| QGR-01 | Vue Année en lecture seule ? | A. Oui ; B. Saisie possible | **A** (simple, accessible) |
| QGR-02 | « Solde à une date » : le fichier n'a pas d'acquisition mensuelle. | A. Solde actuel − demandes en attente jusqu'à la date, avec mention ; B. Modéliser l'acquisition des CP et RTT (nouvelle règle lourde) | **A** : B est hors délai et inventerait une règle |
| QGR-03 | Liste des 10 types et leur ordre | A. Liste du challenge produit ; B. autre liste de l'agent RH | **A**, sous réserve de l'agent RH |
| QGR-04 | Durées légales (événement familial, paternité, deuil, aidant) : les afficher à titre indicatif ? | A. Non, aucune durée affichée ni contrôlée ; B. Texte d'aide non bloquant | **A** (ne pas citer de durée de mémoire) |
| QGR-05 | Types sensibles : le manager voit-il le type ? | **Tranchée le 01/12/2026 (D-151)** : le manager voit le type de tous les motifs, jamais la pièce jointe | — |
| QGR-06 | Accident du travail : même circuit que Maladie (« prise en compte », jamais refusé) ? | A. Oui ; B. Validation normale | **A** si l'agent RH confirme |
| QGR-07 | Les nouveaux types suivent RG-GTA-67 (début non passé) sauf Maladie et Accident ? | A. Oui ; B. Début passé permis pour tous | **A** |
| QGR-08 | Arrêt maladie : 184 jours (plafond d'anomalie), délai de 48 h, signification de « Date d'effet » et de « Sortie autorisée » ? | À l'agent RH ; recommandation : pas de plafond codé, rappel au RH seul | à confirmer |
| QGR-09 | Rétroactivité RH : durée N (2 ans ?) | À l'agent RH | N = 2 en attente de réponse |
| QGR-13 | Qui valide les types autres que la Maladie et l'accident du travail (deuil d'un enfant, proche aidant, heures syndicales, etc.) ? | A. Le manager comme pour un CP ; B. Le RH | **A** (le manager voit désormais le type) |
| QGR-14 | Durée de conservation du fichier d'arrêt et taille maximale | À l'agent RH et rgpd-securite | à proposer : 3 ans max, 5 Mo (hypothèse à valider) |
| QGR-10 | La saisie RH d'une absence passée passe par quel écran ? | A. Action sur la fiche du collaborateur ; B. Nouvel écran | **A** |

### Points transmis

- **rgpd-securite** : RG-GTA-164 (types sensibles), 165 (champs de santé), 166 (pas de pièce jointe, rappel au RH seul), 167 (trace de la régularisation) ; matrice des droits à mettre à jour.
- **ux-ui** : bascule Semaine / Mois / Année, bloc « Solde au [date] » avec mention, menu groupé, trois champs de la Maladie, ligne « Arrêt à vérifier ».
- **qa-e2e** : critères des RG-GTA-160 à 167, dont l'absence de fuite vers 1002 (type, champs de santé, rappel) par appel direct.


### Décisions de l'équipe du 01/12/2026 sur la section J (D-168)

- **QGR-08a** : délai de 48 h **conservé** comme règle de l'entreprise.
- **QGR-08b** : le plafond de **184 jours** est une règle **décidée par l'équipe** : voir RG-GTA-168.
- **QGR-04a** : réserve : recommandation acceptée (aucun plafond codé ; « 15 jours » corrigé en 10 jours ouvrés dans la documentation).
- **QGR-14** : les arrêts **restent conservés** dans le « coffre-fort » du collaborateur (espace privé lisible de la personne et du RH) ; **aucune suppression à la vérification** ; la durée de conservation sera fixée avec le référentiel CNIL.
- **QGR-06** : **accident du travail = circuit de la Maladie** (RG-GTA-61), codé (migration `20261201000016`) ; il n'a ni champs d'arrêt ni pièce jointe.
- **QGR-13, QGR-09, QGR-04b, QGR-04c** : recommandations acceptées (manager valide deuil, proche aidant et heures syndicales ; rétroactivité 2 ans ; aucune durée légale contrôlée).

### RG-GTA-168 — Arrêt maladie de plus de 184 jours : anomalie
**Statut** : Proposée
**Validation** : règle décidée par l'équipe le 01/12/2026 (D-168) ; aucune règle légale à 184 jours (la règle voisine de la Sécurité sociale est 360 indemnités journalières sur 3 ans) : c'est un **choix de l'entreprise**.
**Source** : document de suivi de Marie-Lou (« jusqu'à 184 jours sinon anomalie ») ; D-168.
**Règle** : un **arrêt** est la chaîne de demandes Maladie (En attente ou Validée) dont chacune commence au plus tard le lendemain de la fin de la précédente (prolongations). Quand sa durée dépasse **184 jours calendaires**, une **anomalie** est signalée au **RH désigné** : bandeau sur le détail de la demande et ligne dans ses tâches (« N arrêts maladie dépassent 184 jours continus : anomalie à traiter », sans nom ni type). La demande **n'est jamais refusée ni bloquée** (un arrêt ne se refuse pas, RG-GTA-61). Le manager et le collaborateur ne voient pas l'anomalie.
**Rôles concernés** : RH_ADMIN désigné (signalement) ; aucun autre.
**Cas limites** :
- Un jour d'écart entre deux arrêts coupe la chaîne (ex. 30/06 puis 02/07 : deux arrêts).
- Exactement 184 jours : pas d'anomalie ; 185 jours : anomalie.
- Seuls les arrêts **en cours** (fin à aujourd'hui ou plus tard) sont signalés dans les tâches ; le détail d'une demande ancienne affiche l'anomalie de sa chaîne.
**Critères d'acceptation** :
- **Étant donné** 1004 avec trois arrêts qui se suivent du 01/06/2026 au 20/12/2026 (203 jours), **quand** 1091 ouvre son accueil le 09/12/2026, **alors** il lit « 1 arrêt maladie dépasse 184 jours continus : anomalie à traiter » **et** 1002 n'a aucune ligne.
**Simplification assumée** : jours calendaires ; pas de lien avec les indemnités journalières ni les affections de longue durée.


### RG-GTA-169 — Conservation des arrêts maladie : 2 ans après le départ du collaborateur
**Statut** : Proposée
**Validation** : décision de l'équipe du 01/12/2026 (D-169), après **avis de rh-metier** ci-dessous ; durée à confirmer avec le référentiel CNIL (QGR-14). Le référentiel CNIL de durées de conservation RH (avril 2026) n'a pas pu être lu : **aucune durée officielle n'est citée**.
**Source** : RGPD art. 5 §1 e (limitation de la conservation) et art. 9 (données de santé) ; CNIL, référentiel « gestion des ressources humaines » (2019) : le motif d'un arrêt se limite à « accident du travail » ou « maladie professionnelle » dans la gestion des déclarations ; D-151 ; RG-GTA-166.
**Règle** : le **fichier d'arrêt** (pièce jointe, RG-GTA-166) et les **trois champs de l'arrêt** (RG-GTA-165) sont **supprimés définitivement 2 ans après la date de départ du collaborateur** (`date_fin_contrat`), par une tâche planifiée quotidienne. La **demande d'absence** elle-même (type, dates, durée, statut) est conservée ; la date et l'auteur de la vérification restent comme trace. Un collaborateur **sans date de fin de contrat** (toujours dans l'entreprise) n'est **jamais** concerné par cette règle. La suppression du fichier passe **avant** celle de la base ; si le fichier ne part pas, rien n'est effacé et le passage suivant recommence.
**Rôles concernés** : système (tâche planifiée) ; aucun rôle ne la déclenche à la main.
**Cas limites** :
- CDD ou stage terminé : la date de fin est celle du contrat (1066, stage terminé le 28/06/2023 → suppression possible dès le 29/06/2025).
- Départ annulé ou contrat prolongé (date de fin repoussée ou effacée à un réimport) : la suppression ne se déclenche pas tant que la nouvelle date + 2 ans n'est pas passée.
- Le jour même du 2e anniversaire du départ : pas de suppression ; elle commence le lendemain.
- Collaborateur sans date de fin (1004, CDI) : aucun fichier supprimé, quelle que soit l'ancienneté de l'arrêt.
- Échec de suppression du fichier : la demande garde son fichier, le bilan compte un échec, nouvel essai le lendemain.
**Critères d'acceptation** :
- **Étant donné** 1081 (stage terminé le 28/03/2026) avec un arrêt déposé, **quand** la tâche s'exécute le 15/12/2026, **alors** le fichier est conservé ; **et quand** elle s'exécute le 29/03/2028, **alors** le fichier et les trois champs sont supprimés et la demande d'absence existe toujours.
- **Étant donné** 1066 (stage terminé le 28/06/2023) avec un arrêt déposé, **quand** la tâche s'exécute le 15/12/2026, **alors** le fichier est supprimé.
- **Étant donné** 1004 (sans date de fin) avec un arrêt déposé en 2026, **quand** la tâche s'exécute le 15/12/2030, **alors** le fichier est conservé.
**Simplification assumée** : une seule durée pour tous les arrêts ; pas de plafond pendant la présence du salarié (voir l'avis).

**Avis de rh-metier (à lire avant de valider)**
1. **« Pas des données trop sensibles »** : un arrêt maladie relève des **données de santé**, catégorie particulière du RGPD (art. 9), même si le **volet 3 destiné à l'employeur ne porte pas le motif médical**. Il faut donc demander au collaborateur de déposer **le volet 3** (sans motif) et jamais le volet médical ; c'est un point à écrire dans le message de dépôt.
2. **La proposition est défendable comme plafond de fin de relation** (la même durée que le reste du dossier du collaborateur, et plus courte que beaucoup de durées de prescription). Elle est **trop longue pendant la présence du salarié** : un salarié de 15 ans d'ancienneté verrait conservés des justificatifs vieux de 15 ans, ce qui ne se justifie plus au regard de la finalité (vérifier l'arrêt, maintien de salaire, preuve en cas de litige). Le droit ne fixe aucune durée précise ; la CNIL demande une durée **justifiée par la finalité**.
3. **Recommandation (option B, écartée par l'équipe le 01/12/2026)** : ajouter un **plafond pendant l'emploi** (par exemple 3 ans après la fin de l'arrêt, repère à confirmer : je ne l'ai pas vérifié en ligne) en plus des « 2 ans après le départ ». La règle de l'équipe (option A, codée) reste la plus simple à soutenir en soutenance.
4. **Réponse de l'équipe (01/12/2026)** : option A, **pas de plafond pendant la présence du salarié**, seulement 2 ans après le départ (codé).

---

## K. Réserve, paternité, télétravail, repos compensateurs (rh-metier, 02/12/2026) : Proposées, rien n'est validé

> Demande de l'équipe du 02/12/2026 après les retours de Marie-Lou. Sources en ligne vérifiées le 02/12/2026 ; **les numéros d'articles varient selon les sources** : à revérifier sur Légifrance avant le rapport. Les numéros RG-GTA-170 à 173 sont déjà pris ailleurs dans le registre : cette section commence à **RG-GTA-174**. Challenge produit : `docs/produit/teletravail-et-repos-compensateurs-2026-12-02.md`.

### RG-GTA-174 — Réserve : plafond de 10 jours ouvrés par année civile (alerte, non bloquant)
**Statut** : Proposée
**Validation** : demande de l'équipe du 02/12/2026 (« à mettre en place ») ; le chiffre de **10 jours** remplace le « 15 jours » du document de suivi (QGR-04a, section J) ; police nationale et sapeurs-pompiers non vérifiés.
**Source** : Code de la défense, art. L4221-4 (réserve opérationnelle : autorisation d'absence de plein droit de **10 jours ouvrés par année civile**, loi n° 2023-703 du 1er août 2023, selon la [DREETS Normandie](https://normandie.dreets.gouv.fr/Vous-etes-employeur-et-vous-avez-des-collaborateurs-reservistes)) ; **refus de l'employeur motivé et notifié sous 15 jours** ; un accord peut étendre ce plafond.
**Règle** : pour le type « Réserve militaire, police ou sapeur-pompier » (`RESERVE`), le serveur additionne les jours ouvrés des demandes **En attente et Validées** de la personne dans l'**année civile** du premier jour de la demande. Si le total, **demande comprise, dépasse 10 jours ouvrés**, une **alerte non bloquante** s'affiche au demandeur (« Au-delà de 10 jours par an, l'accord de ton employeur est nécessaire ») et au valideur (même texte, avec le total). Le valideur décide : il peut valider (accord de l'entreprise) ou refuser avec un motif.
**Rôles concernés** : COLLABORATEUR (alerte à la saisie), MANAGER (alerte à la validation).
**Cas limites** :
- Demande à cheval sur deux années civiles : chaque jour ouvré compte dans **son** année ; l'alerte porte sur l'année où le plafond est dépassé.
- Demande annulée ou refusée : ne compte plus.
- Demi-journées : comptées 0,5.
- Un seul type pour les trois réserves : le plafond est **cumulé** (hypothèse prudente, QRT-01).
**Critères d'acceptation** :
- **Étant donné** 1004 avec une Réserve **Validée** de 8 jours ouvrés en 2026, **quand** il demande 3 jours ouvrés de Réserve du 14/12 au 16/12/2026, **alors** une alerte « 11 jours ouvrés cette année, au-delà de 10 » s'affiche **et** la demande reste envoyable.
- **Étant donné** la même personne avec 8 jours, **quand** elle demande 2 jours, **alors** aucune alerte (total 10).
**Simplification assumée** : plafond cumulé pour les trois réserves ; pas de contrôle de la durée d'une activité précise.

### RG-GTA-175 — Congé de paternité non accolé au congé de naissance : anomalie
**Statut** : Proposée
**Validation** : demande de l'équipe du 02/12/2026 (« oui à faire ») ; document de Marie-Lou : « 4 jours de congé de paternité doivent être accolés au congé naissance/adoption, doit créer une anomalie automatique ».
**Source** : Code du travail, congé de naissance de 3 jours puis **4 premiers jours de paternité pris immédiatement après**, soit 7 jours d'absence continue (voir [info.gouv.fr](https://www.info.gouv.fr/actualite/conge-de-paternite-et-d-accueil-de-l-enfant-regles-demarches-et-evolutions-recentes), [justice.fr](https://www.justice.fr/fiche/conge-paternite-accueil-enfant-salarie-secteur-prive)) ; article exact (L1225-35 ?) **non vérifié**.
**Règle** : une demande « Congé paternité » (`PATERNITE`, En attente ou Validée) est **accolée** si elle commence **le premier jour ouvré qui suit** la fin d'une demande « Congé naissance ou adoption » (`NAISSANCE_ADOPTION`, En attente ou Validée) de la **même personne** (week-ends et jours fériés entre les deux ne comptent pas). Si **aucune** demande de naissance n'est accolée, le serveur signale au **RH désigné** l'**anomalie** « Congé paternité non accolé au congé de naissance » : ligne dans ses tâches (« N congés de paternité non accolés au congé de naissance ») et bandeau sur le détail de la demande. **Rien n'est refusé ni bloqué.** Le manager et la personne ne voient pas l'anomalie.
**Rôles concernés** : RH_ADMIN désigné (signalement).
**Cas limites** :
- Les 21 jours facultatifs de paternité, pris plus tard : seule la **première** demande de paternité de la personne est contrôlée (les suivantes ne sont pas des « 4 jours obligatoires »).
- Naissance déclarée **après** la paternité (saisie dans le désordre) : l'anomalie disparaît dès que la demande de naissance accolée existe.
- Les deux demandes se chevauchent : refus habituel de chevauchement (RG-GTA-68).
- Demande de naissance annulée : l'anomalie réapparaît.
**Critères d'acceptation** :
- **Étant donné** 1004 avec une naissance du lundi 07/12 au mercredi 09/12/2026 et une paternité du jeudi 10/12 au lundi 14/12/2026, **quand** 1091 ouvre son accueil, **alors** aucune anomalie.
- **Étant donné** la même naissance et une paternité du lundi 04/01 au jeudi 07/01/2027, **alors** 1091 lit « 1 congé de paternité non accolé au congé de naissance » **et** 1002 n'a aucune ligne.
**Simplification assumée** : le droit parle de « jours calendaires » pour la paternité et de « jours ouvrables » pour la naissance ; l'application raisonne en jours ouvrés (S-ABS-01).

### RG-GTA-176 — Télétravail : éligibilité (ancienneté 3 mois) et plafond de 25 jours par trimestre
**Statut** : Proposée
**Validation** : règles de l'**accord collectif de l'entreprise** rapportées par Marie-Lou (« 3 mois d'ancienneté minimum pour tous les types de contrat, accord du manager et du pôle RH, maximum 25 jours par trimestre ») ; lancement du chantier demandé par l'équipe le 02/12/2026 ; non validée (questions QTR-02 à 05).
**Source** : Code du travail, art. L1222-9 : le **Code ne fixe ni ancienneté ni nombre de jours** ; l'accord collectif ou la charte les fixent, et l'employeur qui refuse à un salarié d'un poste éligible doit **motiver sa réponse** (version en vigueur depuis 2023, selon [Légifrance](https://www.legifrance.gouv.fr/codes/id/LEGIARTI000025558060/2026-08-06) et [justice.fr](https://www.justice.fr/fiche/teletravail-secteur-prive)). Les règles ci-dessous sont donc des **choix de l'entreprise**.
**Règle** : « Télétravail » est un type de demande (groupe « Autres motifs »), **sans effet sur les soldes**. À l'envoi, le serveur refuse (**bloquant**, message qui dit quoi faire) :
1. **Ancienneté** : si le premier jour demandé est **avant** `date_embauche` + 3 mois (la date anniversaire du 3e mois, jour compris) → « Le télétravail est ouvert après 3 mois d'ancienneté : tu pourras en demander à partir du JJ/MM/AAAA ». Tous les contrats **sauf freelance** (QTR-04).
2. **Plafond** : si, avec cette demande, la personne dépasse **25 jours ouvrés** de télétravail (demandes **En attente et Validées**) dans le **trimestre civil** concerné → « Tu as déjà N jours de télétravail ce trimestre, le maximum est 25 ».
3. Jours comptés : jours ouvrés de la demande (week-ends et fériés exclus), demi-journées 0,5 ; pas de passé (RG-GTA-67).
**Rôles concernés** : COLLABORATEUR (demande, vue collaborateur), manager et RH (accord, RG-GTA-177).
**Cas limites** :
- Demande à cheval sur deux trimestres : chaque jour compte dans **son** trimestre ; le blocage s'applique au trimestre qui dépasse.
- Ancienneté atteinte **en cours de période** : la demande est refusée en bloc si son **premier** jour est avant l'éligibilité (la personne refait une demande à partir de la bonne date).
- Annulation d'un jour validé : le jour est recrédité dans le quota du trimestre (RG-GTA-77).
- Jour férié ou week-end dans la période : non compté.
- Stagiaire et alternant : éligibles comme les autres contrats (« tous les types de contrat »).
**Critères d'acceptation** :
- **Étant donné** 1081 (stagiaire, embauchée le 13/11/2025), **quand** elle demande du télétravail le lundi 12/01/2026 (moins de 3 mois), **alors** refus avec la date « à partir du 13/02/2026 ».
- **Étant donné** 1004 avec 24 jours de télétravail Validés au 4e trimestre 2026, **quand** il en demande 2 de plus entre le 14/12 et le 15/12/2026, **alors** refus (total 26) ; avec 1 jour, accepté (total 25).
**Simplification assumée** : pas de jours fixes récurrents, pas de télétravail par demi-journée au planning, pas de statistiques.

### RG-GTA-177 — Télétravail : double accord, manager puis RH
**Statut** : Proposée
**Validation** : non validée (questions QTR-02, QTR-03).
**Source** : accord collectif de l'entreprise (rapporté par Marie-Lou) ; art. L1222-9 (refus motivé).
**Règle** : une demande de télétravail est **En attente** jusqu'à **deux accords successifs** :
1. **Accord du manager** (valideur habituel, RG-GTA-72) : il enregistre son accord ; la demande **reste En attente** et passe dans « Demandes à valider » du **RH désigné** du service du demandeur (RG-GTA-73) ;
2. **Accord du RH désigné** : la demande devient **Validée**.
Un **refus** à l'une des deux étapes met la demande à « Refusée » avec le **motif obligatoire** (liste de RG-GTA-76, texte libre si « Autre motif ») : l'employeur doit motiver son refus (L1222-9). Pas de délégation entre les deux étapes ; **la même personne ne donne jamais les deux accords** ; jamais pour soi (D-031).
**Rôles concernés** : MANAGER (1er accord), RH_ADMIN désigné (2e accord), COLLABORATEUR (demande, annulation).
**Cas limites** :
- Manager sans valideur actif ou collaborateur sans manager : le RH désigné donne les **deux accords** dans la même liste (QTR-03).
- Annulation par le demandeur avant le 2e accord : possible (RG-GTA-77) ; le quota est libéré.
- Le manager change entre les deux accords : le 1er accord reste valable, la demande n'est pas rejouée.
- Une demande Validée dont le premier jour est passé ne s'annule plus par le demandeur seul (RG-GTA-77).
**Critères d'acceptation** :
- **Étant donné** une demande de télétravail de 1004 du 14/12 au 15/12/2026, **quand** 1002 donne son accord, **alors** elle reste « En attente » et apparaît chez 1091 ; **quand** 1091 donne le sien, **alors** elle est « Validée » et aucun solde ne bouge.
- **Étant donné** la même demande accordée par 1002, **quand** 1091 refuse avec « Nécessités de service », **alors** elle est « Refusée » et 1004 lit le motif.
**Simplification assumée** : deux accords sur une même demande plutôt que deux demandes ; pas de délai de réponse imposé.

### RG-GTA-178 — Repos compensateurs de nuit et d'astreinte : structure (le barème reste à fournir)
**Statut** : Proposée
**Validation** : demande de l'équipe du 02/12/2026 (« faut le faire ») ; **barème inconnu : non codable** (questions QRC-01 à 04).
**Source** : Code du travail, art. L3122-6 : le travailleur de nuit bénéficie de **contreparties sous forme de repos compensateur** et, le cas échéant, d'une compensation salariale ; le **seuil** d'heures qui fait un « travailleur de nuit » et le **barème** relèvent de l'accord collectif ([Légifrance](https://www.legifrance.gouv.fr/codes/id/LEGIARTI000006902509/2026-08-06), [juritravail](https://www.juritravail.com/Actualite/travail-de-nuit/Id/218811)) ; astreinte : art. L3121-9, **contrepartie financière ou en repos**, modalités fixées par accord d'entreprise ou de branche (L3121-11), sinon par l'employeur après avis du CSE (L3121-12) ([code.travail.gouv.fr](https://code.travail.gouv.fr/code-du-travail/l3121-9), [legisocial](https://www.legisocial.fr/contrat-de-travail/execution-contrat-travail/questions-reponses-astreintes.html)). **Aucun chiffre légal** : c'est un **choix de l'entreprise ou de la convention**.
**Règle (structure seulement)** :
1. Un **manager** (de la ligne) ou un **RH désigné** **déclare**, depuis la fiche du collaborateur, un **événement** : « nuit travaillée » (date) ou « astreinte » (période) ou « intervention sur astreinte » (date). **Jamais pour soi-même.**
2. Le serveur **crédite** un solde **« Repos compensateur » en jours**, selon le **barème de l'entreprise** (valeur fournie en QRC-01 à 03) ; le crédit et l'événement sont **tracés** (auteur, date, motif, solde avant et après).
3. Un type « Repos compensateur » se pose comme un CP : il **déduit** ce solde à la validation, jamais en dessous de 0 (RG-GTA-69, 75).
4. Un événement déclaré par erreur s'annule par le RH, avec **motif obligatoire**, et débite le crédit correspondant.
**Rôles concernés** : MANAGER (déclaration pour sa ligne), RH_ADMIN désigné (déclaration, annulation), COLLABORATEUR (consulte son solde et pose son repos).
**Cas limites** :
- Solde déjà consommé quand l'événement est annulé : l'annulation est refusée avec un message (le RH ajuste par régularisation).
- Collaborateur sans solde de départ : le solde « Repos compensateur » vaut 0, pas « non applicable ».
- Freelance et stagiaire : pas de solde (comme CP et RTT, D-008).
- Date limite d'utilisation du solde : **inconnue** (QRC-03) ; sans réponse, pas de limite.
**Critères d'acceptation** (valeurs du barème à compléter) :
- **Étant donné** 1002 (manager de 1004) qui déclare une nuit travaillée de 1004 le 10/12/2026, **quand** le barème est fixé à X jours, **alors** le solde « Repos compensateur » de 1004 passe de 0 à X **et** le journal porte le nom de 1002.
- **Étant donné** 1004 qui déclare une nuit pour lui-même, **alors** refus.
**Simplification assumée** : aucun horaire, aucune heure : un événement = un crédit en jours (forfait jours, D-149) ; pas de majoration, pas de paie.

### Questions à trancher (QRT = réserve, paternité, télétravail ; QRC = repos compensateurs)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| QRT-01 | Plafond de la réserve : un seul total pour militaire, police et sapeur-pompier ? | A. Oui (cumul) ; B. Un plafond par réserve | **A** (un seul type) |
| QRT-02 | Télétravail : accord du manager puis du RH, **dans cet ordre** ? | A. Oui ; B. RH puis manager ; C. Les deux en parallèle | **A** |
| QRT-03 | Sans manager valideur actif : le RH donne les deux accords ? | A. Oui ; B. Demande impossible | **A** |
| QRT-04 | Freelances exclus du télétravail ? | A. Oui ; B. Inclus | **A** (pas de lien de subordination) |
| QRT-05 | Quota de 25 jours : trimestre civil (janvier-mars, etc.) ? | A. Oui ; B. Trimestre glissant | **A** (plus simple à expliquer) |
| **QRC-01** | **Barème d'une nuit travaillée** (21 h 30 - 6 h 30) : combien de jours de repos ? | À fournir (accord d'entreprise ou convention) | **à fournir** |
| **QRC-02** | **Barème d'une astreinte** (par jour ou par semaine) et d'une **intervention** | À fournir | **à fournir** |
| QRC-03 | Date limite d'utilisation du solde « Repos compensateur » ? | A. Aucune ; B. 12 mois ; C. fin d'année | **A** tant que rien n'est fourni |
| QRC-04 | Qui déclare : manager de la ligne, RH désigné, ou les deux ? | A. Les deux ; B. RH seul | **A** (jamais pour soi) |

### Points transmis

- **rgpd-securite** : le télétravail n'est pas sensible ; un repos compensateur révèle un travail de nuit ou d'astreinte (donnée d'organisation visible du manager, D-151) ; trace de chaque crédit ; les anomalies de paternité et de réserve ne sont visibles que du RH désigné.
- **ux-ui** : menu « Autres motifs » (télétravail et repos compensateur), message « Ton télétravail est envoyé à ton manager, puis au service RH », carte « Repos compensateur », fenêtre de déclaration sur la fiche, alertes de la réserve.
- **qa-e2e** : critères des RG-GTA-174 à 178 ; contournements : un collaborateur donne son propre accord, un manager hors ligne déclare une nuit, un RH donne les deux accords sans y avoir droit.

---

## L. Tri des types d'absence : menu à deux onglets (rh-metier, 02/12/2026) : Proposé, rien n'est validé

> Demande de l'équipe : « les trier pour faciliter le visuel, un onglet principal et un onglet particulier ». Contraintes : forfait jours pour tous (D-149) ; paie, CET, heures et temps compensateurs hors périmètre (D-186) ; repos compensateurs de nuit et d'astreinte mis de côté (02/12/2026) ; **aucun type ne touche un solde sauf CP et RTT** ; aucune durée légale contrôlée (S-ABS-23). **Aucun chiffre de durée n'est donné ici.**

### RG-GTA-179 — Menu des types : deux onglets, « Courants » et « Situations particulières »
**Statut** : Validée
**Validation** : 02/12/2026, « OK pour tout, code le tri » (réponses QL-01 à QL-06 : recommandations A) ; D-187.
**Source** : document de suivi de Marie-Lou (liste de types, « limiter les clics ») ; RG-GTA-162 (puces puis « Autres motifs », livrée).
**Règle** : le choix du type du formulaire « Faire une demande d'absence » se fait dans **deux onglets** (un seul écran, pas de page de plus) :
- **Courants** (ouvert par défaut, **5 choix**) : **Congés payés** (présélectionné), **RTT**, **Maladie**, **Télétravail**, **Absence non rémunérée**.
- **Situations particulières** (liste groupée par famille, un seul choix à faire) :
  - **Famille** : Naissance ou adoption · Paternité · Événement familial · Proche aidant · Deuil d'un enfant · Congé pathologique avant maternité ;
  - **Santé et accident** : Accident du travail ou de trajet ;
  - **Engagement** : Réserve militaire, police ou sapeur-pompier · Mécénat de compétences · Association · Don du sang ou autre congé exceptionnel ;
  - **Représentation** : Heures syndicales · Réunion des instances représentatives · Délégation (crédit d'heures, bon de délégation, fonction syndicale) ;
  - **Alternance** (alternants seulement) : Journée école · Congé révision.
Le serveur filtre toujours la liste selon le contrat (RG-GTA-60, 163) ; un freelance ou un stagiaire ne voit que « Autre ». Une famille vide pour le contrat n'est pas affichée. L'onglet « Situations particulières » n'est pas affiché si la personne n'a aucun type dedans.
**Rôles concernés** : COLLABORATEUR.
**Cas limites** :
- Brouillon repris d'un type particulier : l'onglet « Situations particulières » s'ouvre sur ce type.
- Alternante (1018) : voit la famille « Alternance » ; un CDI (1004) ne la voit pas.
- Freelance (1062) : ni onglet ni famille, seulement « Autre ».
**Critères d'acceptation** :
- **Étant donné** 1004 (CDI), **quand** il ouvre le formulaire, **alors** l'onglet « Courants » est affiché avec Congés payés présélectionné **et** « Situations particulières » liste les familles Famille, Santé et accident, Engagement, Représentation **sans** Alternance.
- **Étant donné** 1018 (alternant), **alors** la famille Alternance apparaît avec Journée école et Congé révision.
**Simplification assumée** : aucune.

### RG-GTA-180 — Types ajoutés (motifs simples), fusions et types écartés
**Statut** : Validée
**Validation** : 02/12/2026, « OK pour tout, code le tri » (QL-02, QL-04, QL-05 : recommandations A) ; D-187.
**Source** : liste de types du document de Marie-Lou ; D-186 (paie, CET, heures hors périmètre) ; S-ABS-23.
**Règle** :
**1. À AJOUTER (6 types, motifs simples)** : même circuit que les types existants (valideur unique, RG-GTA-72), **aucun solde touché**, aucune durée contrôlée.

| Type | Famille | Justificatif attendu | Qui valide | Vu du manager (D-151) | Donnée sensible |
|---|---|---|---|---|---|
| Congé pathologique avant maternité | Famille | Certificat médical (non stocké, hors application) | **Option RH** (QL-05) | Oui, le type | **Oui** : santé et grossesse |
| Mécénat de compétences | Engagement | Convention avec l'organisme (hors application) | Manager | Oui | Non |
| Association | Engagement | Aucun dans l'application | Manager | Oui | Possible (appartenance associative) |
| Don du sang ou autre congé exceptionnel | Engagement | Aucun dans l'application | Manager | Oui | Possible (santé : don) |
| Réunion des instances représentatives | Représentation | Convocation (hors application) | Manager | Oui | **Oui** : mandat syndical ou de représentation |
| Délégation (crédit d'heures, bon de délégation, fonction syndicale) | Représentation | Bon de délégation (hors application) | Manager | Oui | **Oui** : mandat syndical |

**2. À FUSIONNER** (aucun type de plus) :
- **Congé paternité supplémentaire** → dans **Paternité** : les jours facultatifs sont déjà couverts ; le mécanisme « par CET » est écarté (voir 3).
- **Délai de route (naissance)** → dans **Naissance ou adoption** : la personne indique le délai dans ses dates ; le valideur apprécie.
- **Crédit d'heures de délégation, bon de délégation valorisé, congé supplémentaire de fonction syndicale** → dans **Délégation** (un seul type : en forfait jours, tout se compte en jours).

**3. À ÉCARTER** (simplifications à ajouter à `simplifications.md`) :
| Type du document | Raison |
|---|---|
| Absence CET compte courant, Absences CET événements familiaux, Paternité CET compte courant | Compte épargne-temps : un **solde à gérer**, c'est de la paie et des droits acquis (D-183) |
| Repos compensateur férié, Temps compensateur crédit d'heure, Temps compensateur dépassement programmé | Décompte d'**heures** et soldes de repos : hors périmètre en forfait jours |
| Repos travail de nuit, Repos compensateur astreinte | **Mis de côté** par l'équipe le 02/12/2026 (barème inconnu, RG-GTA-178) |
| Période d'astreinte, Intervention sur astreinte | Ce **ne sont pas des absences** : événements posés par le manager ou le RH, sans lien avec les demandes de la personne (voir RG-GTA-178, mise de côté) |
| Absence temps partiel | **Dérivée du taux de temps de travail** (`taux_temps_travail`) : l'application ne gère pas de planning ; ce n'est pas une demande |
| Congé annuel N+1 | Demande une **acquisition anticipée** que l'application ne calcule pas (soldes figés issus du fichier) |
**Rôles concernés** : COLLABORATEUR (demande), MANAGER (validation et vue du type), RH_ADMIN.
**Cas limites** :
- Les 6 nouveaux types ne sont pas **refusables par erreur** : un refus doit avoir un motif (RG-GTA-76) ; aucune durée n'est contrôlée (S-ABS-23).
- Types sensibles (santé, mandat syndical, appartenance associative) visibles du manager **par le type seulement** (D-151) : risque RGPD déjà assumé, à citer au rapport.
**Critères d'acceptation** :
- **Étant donné** 1004 qui demande « Délégation » du 14/12 au 15/12/2026, **quand** 1002 valide, **alors** l'absence est « Validée » **et** ses soldes CP 13,4 j et RTT 2,0 j ne bougent pas.
- **Étant donné** la liste de types d'un CDI, **alors** elle ne contient aucun des types écartés (CET, temps compensateur, astreinte, congé annuel N+1, temps partiel).
**Simplification assumée** : le tri écarte la gestion des heures, du CET et des astreintes ; les durées légales ne sont pas contrôlées.

### Questions à trancher (QL)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| QL-01 | Contenu de l'onglet « Courants » | A. CP, RTT, Maladie, Télétravail, Absence non rémunérée ; B. sans Absence non rémunérée (4 choix) | **A** (5 choix tiennent sur une ligne) |
| QL-02 | Fusions (paternité supplémentaire, délai de route, délégation) | A. Oui ; B. Un type par ligne du document | **A** (6 types de moins) |
| QL-03 | Libellé du second onglet | A. « Situations particulières » ; B. « Autres motifs » (comme aujourd'hui) | **A** (plus parlant) |
| QL-04 | Les 6 types ajoutés : valider la liste, ou en retirer (Association, Don du sang) | A. Les 6 ; B. Seulement 4 | **A** |
| QL-05 | Congé pathologique avant maternité : pris en compte par le **RH** (comme l'accident du travail) ou validé par le **manager** ? | A. RH (donnée de santé, de droit) ; B. Manager | **A** (cohérent avec la Maladie, D-168) ; ajoute une ligne au référentiel et une migration |
| QL-06 | Les types sensibles (mandat, santé) restent visibles du manager par leur type (D-151) | A. Oui (cohérent) ; B. Masquer les types syndicaux | **A** tant que D-151 tient ; à citer au rapport RGPD |

### Points transmis

- **rgpd-securite** : trois types portent un risque d'appartenance syndicale ou de santé visible du manager (D-151) ; pas de pièce jointe pour eux.
- **ux-ui** : deux onglets (composant `Onglets` ou puces), familles repliables ou titres de groupe, présélection de CP, onglet particulier ouvert si le brouillon porte un type particulier, 44 px minimum en tablette.
- **qa-e2e** : critères des RG-GTA-179 et 180, dont l'absence des types écartés et la filtrage par contrat (1004, 1018, 1062).
