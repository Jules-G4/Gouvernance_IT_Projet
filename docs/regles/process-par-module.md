# Les processus RH, module par module — document de relecture pour l'équipe

> **Auteur** : agent rh-metier (appui du Product Owner RH, Équipe 4) — **Rédigé le** : 18/11/2026.
> **À quoi sert ce document** : te permettre de **relire et valider les processus RH** sans lire les règles détaillées. Il ne remplace pas les règles : il les résume et renvoie vers elles.
> **Sources** : `docs/cahier-des-charges.md` (§4, §5, §7, §8, annexe C), `docs/decisions.md` (D-001 à D-048, Q-01 à Q-14), `docs/regles/import-csv.md`, `docs/regles/gta.md`, `docs/regles/propositions-rh-metier.md`, `docs/rgpd/matrice-droits.md`, `docs/donnees/collaborateurs.csv` (fictif).
> **Ce document ne valide rien** : seule l'équipe valide, et chaque validation est consignée dans `docs/decisions.md` par l'orchestrateur.

---

## Comment lire ce document

### Les trois étiquettes

| Étiquette | Ce qu'elle veut dire | Qui peut la changer |
|---|---|---|
| **[VALIDÉ D-xxx]** | L'équipe l'a décidé ; la décision est dans `docs/decisions.md`. | Seulement une nouvelle décision de l'équipe. |
| **[PROPOSÉ]** | rh-metier le propose ; c'est écrit dans une règle ou dans le registre, mais l'équipe ne l'a pas encore validé. | L'équipe, en validant, modifiant ou refusant. |
| **[À DÉCIDER]** | Personne n'a encore tranché. Une question fermée est posée, avec la recommandation de rh-metier. | L'équipe. |

### Les acteurs

| Acteur | Qui est-ce | Exemple dans le fichier fictif |
|---|---|---|
| **RH_ADMIN** | Service RH, accès complet | 1091 Isabelle LEFEVRE (compte de démo) |
| **MANAGER** | Encadrant ; voit toute sa ligne hiérarchique (D-006) | 1002 Adrien FRANCOIS (compte de démo) |
| **COLLABORATEUR** | Salarié ; voit sa propre fiche | 1004 Christophe FONTAINE (compte de démo) |
| **Candidat** (module B) | Personne **extérieure, fictive**, créée par l'équipe. **Elle n'a pas de compte** : c'est le RH_ADMIN ou le manager qui saisit ce qui la concerne. | « Léa TESTARD », candidate fictive à inventer |
| **L'application** | Ce que le système fait seul (calcul, contrôle, blocage) | — |

### Trois principes qui valent partout

1. **Les droits sont contrôlés par le serveur**, pas seulement en cachant des boutons (CDC §5.1, matrice P-01 à P-09) **[VALIDÉ D-039]**.
2. **Personne ne valide sa propre demande ni n'évalue son propre entretien** (D-031) **[VALIDÉ D-031]**.
3. **Les personnes dont le contrat est échu (inactives)** ne se connectent plus, sont exclues des statistiques, tableaux de bord et campagnes, et leur équipe remonte au premier manager actif au-dessus d'elles (1094 pour 12 personnes) **[VALIDÉ D-024]**.

### Vue d'ensemble

| Bloc | Où en est-on ? | Prochaine étape |
|---|---|---|
| 1a. Import des collaborateurs | **Validé** (D-039), en développement | Recette par testeur-qa |
| 1b. Comptes et connexion | **Validé** (D-039, D-024, D-026, D-038) | Recette par testeur-qa |
| 1c. Absences et congés | **Proposé** : RG-GTA-50 à 87, 16 questions (QA-01 à QA-16) | **Validation par l'équipe avant le lundi 07/12/2026** |
| 1d. Tableau de bord manager | Prévu par le CDC (§5.4), **non spécifié** (seule la liste « Demandes à valider » est rédigée) | Règles à rédiger avec les absences |
| 2. Module B — Recrutement et onboarding | **Processus proposé, règles RG-REC à rédiger** | Rédaction des RG-REC après les absences |
| 3. Module C — Entretiens et performance | **Processus proposé, règles RG-ENT à rédiger** | Rédaction des RG-ENT après le module B |

---

# 1. SOCLE GTA (obligatoire, 6 points sur 20)

## 1a. Import des collaborateurs — **[VALIDÉ D-039]**

> Règles détaillées : `docs/regles/import-csv.md` (RG-GTA-01 à 43, toutes validées le 17/11/2026). Décisions : D-002 à D-005, D-013 à D-018, D-020 à D-022, D-024 à D-028, D-034, D-036 à D-040, D-045.

### Schéma du processus

```
 RH_ADMIN                         APPLICATION                                   RÉSULTAT
 ────────                         ───────────                                   ────────
 1. Ouvre l'écran d'import  ──►  Vérifie : RH_ADMIN actif ? sinon « accès refusé »
 2. Dépose le fichier       ──►  3. Contrôle le FICHIER ENTIER ─────────────────► Fichier refusé
    et confirme                     (taille, colonnes, zéro RH_ADMIN)               (rien n'est importé)
                                 4. CONVERTIT automatiquement
                                    (encodage, séparateur, dates, intitulés)
                                 5. Contrôle CHAQUE LIGNE ─┬─► Importée (± avertissement)
                                                           ├─► Rejetée automatiquement
                                                           └─► « En incohérence » ──┐
 6. Lit le rapport d'import ◄──  Affiche le rapport (compteurs, 25 par page)        │
 7. Traite les incohérences ◄──────────────────────────────────────────────────────┘
    (corrige → valide, ou rejette avec motif)
                                 8. Crée les comptes, calcule la catégorie,
                                    recalcule chaque jour actif / inactif
```

### Étapes : qui fait quoi

| # | Qui | Ce qui se passe | Ce qui est bloqué ou contrôlé | Étiquette |
|---|---|---|---|---|
| 1 | RH_ADMIN | Ouvre l'écran d'import. La base est déjà pré-chargée avec le fichier conforme. | Un MANAGER ou un COLLABORATEUR qui tape l'adresse est refusé par le serveur. | [VALIDÉ D-039] |
| 2 | RH_ADMIN | Dépose le fichier ; une **fenêtre de confirmation** s'affiche avant l'import. | Pas de mode « contrôler sans importer ». | [VALIDÉ D-027] |
| 3 | Application | Contrôle le fichier entier. | **Fichier entier refusé** si : vide ou illisible, colonne obligatoire absente, plus de **1 Mo** ou de **5 000 lignes**, ou import qui laisserait **zéro RH_ADMIN actif**. | [VALIDÉ D-026] |
| 4 | Application | **Convertit** un fichier hors format au lieu de le rejeter : Windows-1252 → UTF-8, `;` → `,`, JJ/MM/AAAA → AAAA-MM-JJ. Corrige les **intitulés mal formés** (« Directeurtrice… ») avec une liste fermée de 14 correspondances. Tout est signalé dans le rapport. | Écart assumé au §4.2 (qui rejetait « 01/09/2015 »), à justifier dans le README. | [VALIDÉ D-002, D-034] |
| 5a | Application | **Rejette automatiquement** la ligne : valeur obligatoire vide, date invalide (2015-13-01, 31/02/2020), identifiant ou e-mail en double, valeur commençant par `=`, `+`, `-`, `@` (colonnes de texte), valeur de plus de 255 caractères, nombre illisible. | Les autres lignes sont importées. | [VALIDÉ D-013, D-025, D-026, D-037] |
| 5b | Application | Met la ligne **« en incohérence »** (en attente d'un humain) : code service hors des 9 codes, type de contrat ou profil inconnu, manager inexistant, taux de temps de travail hors de ]0 ; 1] (dont « 80 », « 80% », « 0,8% »), salaire ≤ 0. | La personne n'a ni fiche visible ni compte tant que la ligne attend. | [VALIDÉ D-016, D-022, D-025, D-028, D-045] |
| 5c | Application | Importe la ligne avec un **avertissement** : sans manager, manager inactif, freelance ou stagiaire (soldes ignorés), solde négatif, CDD sans date de fin, contrat échu (importé inactif). | Non bloquant. | [VALIDÉ D-004, D-008, D-017, D-021] |
| 6 | RH_ADMIN | Lit le **rapport** : lues / importées / rejetées / en incohérence / avertissements, avec ligne, colonne et raison ; filtre « Raison » ; 25 anomalies par page ; libellé RH + nom technique de la colonne. Salaire et date de naissance fautifs **masqués (« valeur masquée ») partout, y compris à l'écran de fin d'import** (D-074). | Pas de téléchargement du rapport en S3. | [VALIDÉ D-026, D-027] |
| 7 | **Tout RH_ADMIN actif** | Traite l'écran **« Incohérences à traiter »** : corrige la colonne en cause puis **valide**, ou **rejette** avec un motif choisi dans une liste (commentaire facultatif, 255 caractères). Il peut accepter la conversion proposée « 80 → 0,8 » et l'annuler (« Changer ») tant que la ligne n'est pas validée. | Un RH_ADMIN **ne traite pas sa propre ligne**. Une valeur inconnue n'est **jamais validée telle quelle**. Bannière **non fermable** tant qu'il reste des lignes en attente. Salaire et date de naissance masqués par défaut (bouton « Afficher »). | [VALIDÉ D-036, D-038, D-040] |
| 8 | Application | Crée **un compte par ligne importée** (identifiant = e-mail) ; calcule la **catégorie** (Employé / TAM / Cadre) ; recalcule **chaque jour** le statut actif / inactif. | Aucun compte pour une ligne rejetée ou en attente. | [VALIDÉ D-014, D-020, D-037] |
| 9 | RH_ADMIN | **Réimporte** plus tard : mise à jour par identifiant. | Les **soldes déjà en base ne sont jamais écrasés** ; rien n'est supprimé ; les avertissements sont répétés à l'identique. | [VALIDÉ D-015, D-027] |

### Règles clés à retenir

- **Résultat attendu sur le fichier remis** : 100 lignes lues, **98 importées** (73 actives, 25 inactives), **2 rejetées** (1038 et 1100, e-mails en double), 0 en incohérence, **61 avertissements**. [VALIDÉ D-013, D-039]
- **Catégorie** : Employé N1 à N3 → Employé ; TAM N1 à N3 → TAM ; Cadre, Cadre confirmé, Cadre dirigeant → Cadre (27 / 32 / 39). Elle servira à la période d'essai du module B. [VALIDÉ D-037]
- **Traçabilité** : chaque import est enregistré (date, auteur, compteurs, empreinte du fichier) ; le fichier lui-même **n'est pas conservé** ; un historique des rejets est tenu. [VALIDÉ D-026, D-033]
- **Incohérences du fichier fictif non contrôlées** (3 PDG, stagiaires managers, CDD de plus de 18 mois…) : citées dans les limites du README. [VALIDÉ D-018]

> **Ce qui reste à décider (import)**
> - **Q-10 — Plus aucun RH_ADMIN actif sans import** : si le contrat d'un RH_ADMIN arrive à échéance, l'application peut se retrouver sans RH_ADMIN, sans qu'aucun import ne l'ait causé. Non bloquant aujourd'hui (5 RH_ADMIN actifs sans date de fin). **Recommandation** : à traiter avec les absences, par la question QA-12 (repli : tout RH_ADMIN actif peut traiter), et citer le cas comme limite.
> - **Message d'import RG-GTA-23** (« Aucun manager : traité par le RH_ADMIN désigné pour le service… ») : il pourra citer un nom dès que la table « code service → RH_ADMIN désigné » sera validée (QA-10, ci-dessous en 1c).
> - **RG-GTA-18** : la précision « 0,8 % = 0,008, donc incohérence » est décidée (D-045) ; le texte de la règle reste à mettre à jour par rh-metier.

---

## 1b. Comptes et connexion — **[VALIDÉ D-039]**

> Règles : RG-GTA-26 et RG-GTA-29 (`docs/regles/import-csv.md`) ; droits : `docs/rgpd/matrice-droits.md` §2. Décisions : D-024, D-026, D-027, D-033, D-038, D-042, D-047.

### Schéma du processus

```
 PERSONNE                        APPLICATION                                     RÉSULTAT
 ────────                        ───────────                                     ────────
 1. Saisit e-mail +        ──►   2. Vérifie le mot de passe ───── faux ──────►  « Identifiant ou mot de passe incorrect. »
    mot de passe de démo         3. Relit le statut en base ───── inactif ───►  « Ton compte est inactif. Contacte le service RH. »
                                 4. Ouvre la session avec le rôle du fichier
 5. Navigue                ──►   6. À CHAQUE action : relit rôle et statut ───►  Accès refusé si hors périmètre
                                 7. 30 min sans action ────────────────────►     Déconnexion automatique
```

### Étapes : qui fait quoi

| # | Qui | Ce qui se passe | Ce qui est bloqué ou contrôlé | Étiquette |
|---|---|---|---|---|
| 1 | Tous | Connexion par **e-mail + mot de passe de démonstration commun**. Le mot de passe est écrit **dans le README seulement**, jamais dans le code ni ailleurs. | Inscription libre désactivée : seul l'import crée des comptes. | [VALIDÉ D-026, D-047] |
| 2 | Application | E-mail inconnu **ou** mot de passe faux → **le même message**, pour ne pas révéler qu'un compte existe. | — | [VALIDÉ D-039] |
| 3 | Application | Compte d'une personne **inactive** (ex. 1006, CDD échu) → connexion refusée. Réactivé automatiquement si la personne redevient active. | Le message n'apparaît qu'après un mot de passe juste. | [VALIDÉ D-024] |
| 4 | Application | Le rôle vient de `profil_acces` : RH_ADMIN, MANAGER ou COLLABORATEUR. | — | [VALIDÉ CDC §5.1] |
| 6 | Application | Rôle et statut **relus à chaque action** : un changement de rôle par réimport s'applique tout de suite ; une session d'une personne devenue inactive est coupée. | Page d'un autre collaborateur ouverte par un COLLABORATEUR → **« Oups, cette page n'est pas pour toi. »** (sans « 403 »). | [VALIDÉ D-039, D-042] |
| 7 | Application | **Déconnexion automatique après 30 minutes** sans action. | — | [VALIDÉ D-038] |
| — | Tous | « Mot de passe oublié » et changement de mot de passe **désactivés** ; phrase « Mot de passe oublié ? Contacte le service RH. », sans lien. | — | [VALIDÉ D-026, D-027, D-042] |

### Règles clés à retenir

- **5 RH_ADMIN actifs** dans le fichier : 1014, 1015 (freelance, conservé comme RH_ADMIN et signalé comme risque), 1091, 1093, 1095. La DRH 1012 est inactive (stage échu). [VALIDÉ D-033]
- **Comptes de démonstration** proposés : RH_ADMIN 1091, MANAGER 1002, COLLABORATEUR 1004. [PROPOSÉ, RG-GTA-87 ; retenu dans son principe par D-046 point 3]

> **Ce qui reste à décider (comptes et connexion)**
> - **Messages au tutoiement** : les messages validés (« Votre compte est inactif. Contactez le service RH. ») doivent être réécrits au tutoiement **en un seul lot à valider** (D-042, QJ-01). À faire valider avec ux-ui.
> - **Liste et fiche collaborateur (CDC §5.2)** : prévues par le CDC (liste paginée pour le RH_ADMIN, filtres service / contrat / rôle, recherche, fiche complète avec âge et ancienneté calculés, lien vers le manager), **pas encore rédigées en règles**. Numéros **RG-GTA-44 à 49 (rédigées, `rectifications-d053.md` partie E) ; réservés**. Points déjà validés qui s'y appliquent : un manager voit le **nom** d'un manager inactif avec la mention « inactif », **sans lien** (D-032) ; solde négatif visible des trois rôles (D-017) ; filtre « Statut » sur « Actifs » par défaut (D-024). **Recommandation** : rédiger RG-GTA-44 à 49 dans la foulée des absences, car le scénario 5.5 (étape 5) en dépend.
> - **Q-10** : voir 1a.

---

## 1c. Absences et congés — **[PROPOSÉ]** (à valider avant le lundi 07/12/2026)

> Règles détaillées : `docs/regles/gta.md` (RG-GTA-50 à 87, toutes « Proposée »). Questions : QA-01 à QA-16 (section G de ce fichier), **non tranchées**. Décisions déjà prises qui s'appliquent : D-008, D-012, D-019, D-021, D-023, D-024, D-029, D-030, D-031, D-032, D-042 (QS-03), D-046.

### Schéma du processus

```
 COLLABORATEUR (ou manager / RH pour lui-même)        APPLICATION                          VALIDEUR UNIQUE
 ─────────────────────────────────────────────        ───────────                          ───────────────
 1. Remplit le formulaire  ─────────────────────►  2. Calcule la durée (jours ouvrés)
    (type, dates, demi-journée, commentaire)          et affiche le solde après validation
    ├─ « Enregistrer en brouillon » (visible de lui seul)
    └─ « Envoyer »  ────────────────────────────►  3. Contrôles bloquants (dates, contrat,
                                                      passé, chevauchement, type autorisé)
                                                   4. Alerte NON bloquante si solde insuffisant
                                                   5. Statut « En attente » — SOLDE INCHANGÉ
                                                   6. Calcule LE valideur ─────────────────►  7. Voit la demande dans
                                                                                                 « Demandes à valider »
                                                   9. Revérifie tout, DÉDUIT le solde  ◄────── 8. « Valider » (ou « Refuser »
                                                      Statut « Validée »                          + motif obligatoire)
 10. Peut annuler (avant le début) ─────────────►  11. Recrédite exactement le solde déduit
     ou demander au RH (après le début)
                                                   12. Vues partagées : « Absent(e) » seulement
```

### Étapes : qui fait quoi

| # | Qui | Ce qui se passe | Ce qui est bloqué ou contrôlé | Étiquette |
|---|---|---|---|---|
| 1 | Chacun, **pour lui-même** | Formulaire : type, date de début, date de fin, demi-journée (premier et dernier jour seulement), commentaire facultatif (255 caractères, « N'indique aucune information médicale »). Brouillon possible. | L'identité vient de la session : impossible de poser pour quelqu'un d'autre. Pas de saisie par le RH pour autrui. | [PROPOSÉ RG-GTA-54, 65, 70] |
| 2 | Application | Calcule la durée en **jours ouvrés** (lundi au vendredi, hors 11 jours fériés) et affiche : « 3 jours ouvrés — solde CP actuel 13,4 j — après validation 10,4 j ». | La durée enregistrée est celle **du serveur**, pas celle du navigateur. | [PROPOSÉ RG-GTA-51 à 55, 69] |
| 3 | Application | Contrôles **bloquants**, dans l'ordre : champs obligatoires ; fin après début ; dates entre le 01/01/2026 et le 31/12/2027 ; type autorisé pour le contrat ; période dans le contrat ; pas dans le passé (sauf Maladie) ; au moins un jour ouvré ; **pas de chevauchement** avec une absence en attente ou validée. | Message clair à chaque blocage. | [PROPOSÉ RG-GTA-56, 58, 60, 65 à 68] |
| 4 | Application | Si le solde prévisionnel (solde − autres demandes en attente) est insuffisant : **alerte non bloquante**. | L'envoi reste possible (le CDC parle d'« alerte »). | [PROPOSÉ RG-GTA-69, QA-04] |
| 5 | Application | Statut **« En attente »**. **Aucun solde ne bouge à la saisie.** | — | [VALIDÉ CDC §5.3] |
| 6 | Application | Calcule **un seul valideur** : le manager direct actif ; sinon le premier manager actif au-dessus (1001 → 1094, car 1006 est inactif) ; sinon le **RH_ADMIN désigné pour le code service**. Les autres managers de la ligne **voient** mais **ne valident pas**. | 1094 voit la demande de 1004 mais ne peut pas la valider : c'est 1002. | [PROPOSÉ RG-GTA-72] ; RH_ADMIN désigné par code service [VALIDÉ D-012, D-029] |
| 7 | Valideur (ou son délégataire) | Voit la demande dans **« Demandes à valider »**, avec le solde actuel et après validation et l'éventuelle alerte. | Il ne voit **jamais ses propres** demandes dans cette liste. | [PROPOSÉ RG-GTA-86] ; [VALIDÉ D-031] |
| 8 | Valideur | **Valide**, ou **refuse avec un motif obligatoire** (liste courte + commentaire). | Maladie : bouton « Prendre en compte », **pas de refus**. | [PROPOSÉ RG-GTA-61, 76] ; motif obligatoire [VALIDÉ CDC §5.3] |
| 9 | Application | Revérifie (bon valideur, toujours en attente, pas de chevauchement), **déduit le solde CP ou RTT** et enregistre la durée décomptée. | **Validation refusée si le solde est insuffisant** (aucun solde négatif créé par l'application). Double clic : déduction une seule fois. | [PROPOSÉ RG-GTA-75] ; déduction à la validation [VALIDÉ CDC §5.3] |
| 10 | Auteur / RH_ADMIN | L'auteur annule une demande en attente à tout moment, une absence validée **avant son début**. Après le début, seul un **RH_ADMIN** peut annuler, avec motif. | Un MANAGER ne peut pas annuler une absence validée. | [PROPOSÉ RG-GTA-77, 78, QA-08] |
| 11 | Application | **Recrédite exactement** la durée déduite à la validation. | Pas d'annulation partielle. | [PROPOSÉ RG-GTA-79] |
| 12 | Application | Dans toutes les vues partagées (qui est absent, tableau de bord, calendrier, agenda) : **« Absent(e) »**, jamais le type ni le motif. | Seules les absences validées y figurent. | [VALIDÉ D-042 QS-03, D-044] |
| — | Application | Tout changement de statut est **tracé** (date, auteur, solde avant / après, motif, « pour le compte de » en cas de délégation). | Journal non modifiable. | [PROPOSÉ RG-GTA-83] |

### Règles clés à retenir

| Sujet | Règle | Étiquette |
|---|---|---|
| Unité | Soldes du fichier **réputés en jours ouvrés**, au dixième (« 13,4 j ») ; pas d'acquisition mensuelle. Simplification de l'art. L3141-3 (jours **ouvrables**), autorisée par le CDC §5.3. | [PROPOSÉ RG-GTA-50] |
| Jours fériés | Les **11 fêtes légales** (C. trav., art. L3133-1), toutes chômées, écrites en dur pour 2026-2027. Alsace-Moselle et outre-mer non gérés (simplification). | [PROPOSÉ RG-GTA-52] |
| Exemples de calcul | Du lundi 21/12/2026 au lundi 04/01/2027 = **9 jours ouvrés** (25/12 et 01/01 exclus) ; du lundi 03/05/2027 au vendredi 07/05/2027 = **4 jours** (Ascension exclue). | [PROPOSÉ RG-GTA-52] |
| Types | **CP et RTT** déduisent un solde ; **Maladie, Absence non rémunérée, Autre** ne déduisent rien. | [VALIDÉ CDC §5.3] |
| Freelances | Type **« Autre » seulement**, ni CP ni RTT. | [VALIDÉ D-008, D-019] |
| Stagiaires | Type **« Autre » seulement** (congés de la convention de stage, C. éduc., art. L124-13). | [VALIDÉ D-021] |
| Sans manager | Absences traitées par le **RH_ADMIN désigné pour leur code service**, qui peut **déléguer à un RH_ADMIN actif**. | [VALIDÉ D-012, D-023, D-029, D-030] |
| Délégation | Créée par le désigné, dates de début et de fin obligatoires, une seule à la fois, absences seulement, révocable, tracée. | [PROPOSÉ RG-GTA-80] |
| Changement de manager | Le valideur est **recalculé** à chaque affichage : une demande en attente suit le nouveau valideur. | [PROPOSÉ RG-GTA-81] |
| Contrat échu | Les demandes en attente d'une personne devenue inactive passent **« Annulée »** automatiquement. | [PROPOSÉ RG-GTA-82] |
| Historique | 12 derniers mois, par collaborateur. | [PROPOSÉ RG-GTA-84] ; [VALIDÉ CDC §5.3] |
| Scénario 5.5 | 1004 (13,4 j de CP) pose du lundi 21/12/2026 au mercredi 23/12/2026 → 3 jours ouvrés, « En attente », solde 13,4 j → 1002 valide → **10,4 j** → 1004 tente d'ouvrir la fiche de 1005 → refusé. | [PROPOSÉ RG-GTA-87] |

> **Ce qui reste à décider (absences) — 16 questions, à trancher avant le lundi 07/12/2026**
>
> | N° | Question | Recommandation de rh-metier | Pourquoi, en une ligne |
> |---|---|---|---|
> | QA-01 | Lundi de Pentecôte | **A. Férié chômé**, non décompté | Une seule règle pour les 11 fériés ; la journée de solidarité n'est plus fixée d'office ce jour-là (art. L3133-11, simplifié). |
> | QA-02 | Demi-journées | **A. Premier et dernier jour seulement** | Couvre le CDC, calcul simple et testable. |
> | QA-03 | Temps partiel (13 actifs à 0,8 ou 0,5) | **A. Même décompte qu'un temps plein** | Mêmes droits à congés (art. L3123-5) ; aucun planning dans le fichier ; une proratisation n'a pas de base légale. |
> | QA-04 | Solde insuffisant | **A. Alerte à la saisie, blocage à la validation** | Respecte le mot « alerte » du CDC sans jamais créer de solde négatif. |
> | QA-05 | Maladie : qui la prend en compte ? (répond aussi à **Q-06**) | **B. Le RH_ADMIN désigné** ; le manager ne voit que « Absent(e) » | Donnée de santé réservée au RH (minimisation) ; argument fort en soutenance. |
> | QA-06 | Justificatif d'arrêt | **A. Aucun fichier** ; message « envoie ton arrêt au RH sous 48 h » | Aucune donnée de santé stockée. |
> | QA-07 | Demande dans le passé | **A. Interdite, sauf Maladie** | Un arrêt se déclare souvent après coup ; pas de régularisation incontrôlée. |
> | QA-08 | Annulation d'une absence validée | **A. L'auteur avant le début ; un RH_ADMIN ensuite, avec motif ; recrédit** | Statuts du CDC inchangés, recrédit clair. |
> | QA-09 | Freelance, type « Autre » | **A. Indisponibilité déclarée**, validée automatiquement | Refuser l'absence d'un prestataire est un indice de subordination (art. L8221-6). |
> | QA-10 | Table « code service → RH_ADMIN désigné » | **A. Table croisée** : DIR → 1014 ; IT, MKT → 1093 ; RH, COMPTA, JUR, LOG → 1091 ; VENTES, ACHAT → 1095 ; 1015 exclu | Aucune demande ne revient à son auteur ; 1091 (compte de démo) couvre le service RH. |
> | QA-11 | 1015 (freelance RH_ADMIN) délégataire ? | **A. Non** | Cohérent avec le risque signalé en D-033. |
> | QA-12 | Plus de RH_ADMIN désigné actif | **A. Tout RH_ADMIN actif autre que le demandeur peut traiter**, avec une bannière | Continuité ; règle aussi Q-10. |
> | QA-13 | Délégation pour les managers | **A. Non** (limite documentée) | Non demandé par le CDC. |
> | QA-14 | Motif de refus | **A. Liste courte + commentaire** | Même logique que les incohérences d'import (D-036). |
> | QA-15 | Solde de 1004 en soutenance | **A. On garde l'état réel** et on répète sur 1009 et 1010 | Aucune fonction nouvelle à développer. |
> | QA-16 | Manager actif mais de profil COLLABORATEUR | **A. On remonte au premier valideur possible** | Même logique que pour un manager inactif ; aucun cas dans le fichier. |
>
> Une réponse « ok pour les recommandations » est possible, mais chaque option retenue doit être **lue** : QA-05, QA-09 et QA-10 engagent des choix RH visibles en soutenance.

---

## 1d. Tableau de bord manager — prévu par le CDC, **non spécifié**

> Source : CDC §5.4. Seule la liste « Demandes à valider » est rédigée (RG-GTA-86, proposée). Le reste est à spécifier. Les numéros des règles du tableau de bord seront pris **après RG-GTA-113** (RG-GTA-114 et suivants). **Règles RG-GTA-114 à 129 rédigées dans `docs/regles/tableau-de-bord-manager.md`.**

### Ce que le CDC prévoit (4 éléments)

| # | Élément du CDC §5.4 | Ce qui est déjà acquis | Étiquette |
|---|---|---|---|
| 1 | **« Qui est absent cette semaine ? »** (vue hebdomadaire) | Affichage « Absent(e) » pour tous les types ; absences validées seulement. | [VALIDÉ D-042 QS-03] ; [PROPOSÉ RG-GTA-85] |
| 2 | **Nombre de jours d'absence par collaborateur sur le mois en cours** | Tous types additionnés sans les distinguer. | [PROPOSÉ RG-GTA-85, cas limite] |
| 3 | **Demandes en attente** avec boutons Valider / Refuser | Liste des demandes dont on est **le valideur**, pas celles de toute la ligne. | [PROPOSÉ RG-GTA-86] |
| 4 | **Solde moyen de l'équipe** (CP et RTT) | Freelances exclus [VALIDÉ D-008, RG-GTA-27] ; inactifs exclus [VALIDÉ D-024] ; soldes négatifs visibles du manager [VALIDÉ D-017]. | — |

### Schéma du processus (proposé)

```
 MANAGER                         APPLICATION
 ───────                         ───────────
 1. Se connecte            ──►   2. Calcule son « équipe » (périmètre à décider, QTB-01)
                                 3. Affiche 4 blocs :
                                    ┌ Qui est absent cette semaine ? (« Absent(e) »)
                                    ├ Jours d'absence du mois, par personne
                                    ├ Demandes à valider (Valider / Refuser)
                                    └ Solde moyen CP et RTT
 4. Valide ou refuse       ──►   5. Même circuit que 1c (étapes 8 à 9)
```

Exemple chiffré (fichier remis, aucune absence encore validée), si l'équipe de 1002 = les personnes dont il est valideur (1004, 1009, 1010) : solde moyen CP = (13,4 + 1,7 + 6,9) / 3 = **7,3 j** ; solde moyen RTT = (2,0 + 6,1 + 2,0) / 3 = **3,4 j**.

> **Ce qui reste à décider (tableau de bord)**
>
> | N° | Question | Options | Recommandation |
> |---|---|---|---|
> | QTB-01 | « Équipe » du tableau de bord (INC-RH-15) | A. Par défaut les personnes dont il est **valideur**, avec un filtre « Toute ma ligne hiérarchique » ; B. Toute la ligne d'office (1094 verrait presque toute l'entreprise) ; C. Subordonnés directs seulement | **A** : lisible pour 1094, cohérent avec RG-GTA-86, D-006 respectée grâce au filtre |
> | QTB-02 | Qui entre dans le **solde moyen** | A. Salariés **actifs** titulaires de CP/RTT (CDI, CDD, alternance), **sans** le manager lui-même, moyenne simple au dixième ; B. Idem, manager compris | **A** : le manager pilote son équipe, pas son propre solde ; freelances et stagiaires exclus (D-008, D-021) |
> | QTB-03 | **Jours d'absence du mois** | A. Absences **validées**, tous types, seulement les jours ouvrés **compris dans le mois en cours** (une absence du 28/12/2026 au 05/01/2027 compte 4 j en décembre, 2 j en janvier) ; B. Absences commencées dans le mois, durée entière | **A** : juste et explicable |
> | QTB-04 | Le **RH_ADMIN** a-t-il un tableau de bord ? | A. Oui, mêmes blocs sur toute l'entreprise avec un filtre par service ; B. Non (le CDC parle d'un tableau de bord **manager**) | **A** si le temps le permet, sinon **B** et limite documentée |
> | QTB-05 | Relance d'une demande non traitée (MAN-RH-06) | A. Pas de relance (limite) ; B. Badge « en attente depuis plus de 5 jours ouvrés » | **A** pour le 15/12, **B** en S8 si le temps le permet |

---

# 2. MODULE B — Recrutement (ATS léger) avec onboarding

> **Statut : processus proposé, règles RG-REC à rédiger** (`docs/regles/recrutement.md`, préfixe RG-REC, D-009).
> Sources : CDC §7 en entier ; D-001, D-010, D-034, D-041, D-042, D-043, D-046 (points 3 et 5), D-048 ; registre `propositions-rh-metier.md` (INC-RH-08, INC-RH-09, MAN-RH-01, 14, 15, 16, 20, NOUV-RH-05, 06, 08, 09, 10).

### Ce qui est déjà validé pour ce module

| Sujet | Décision |
|---|---|
| Le module B est retenu, **avec l'onboarding** du §7.5 | [VALIDÉ D-001, D-010] |
| **Comparatif** du CDC affiché **sans score** sur les cartes du Kanban et **sans tri par score** | [VALIDÉ D-042 QJ-12] |
| Fiche candidat en **panneau superposé** ; **PDF officiels sans la mascotte** Jules | [VALIDÉ D-042 QJ-14] |
| **Aucune purge** des données candidats pendant le projet ; **mention de conservation affichée** | [VALIDÉ D-042 QS-04] |
| **Fonctions d'IA voulues avant le 10/01/2027** (résumé des CV, questions suggérées…), chacune via le circuit complet, avec la mention « Proposé par Jules — à relire » ; **jamais de note suggérée** | [VALIDÉ D-043] (périmètre et priorité à préciser) |
| Onboarding fiabilisé : **période d'essai calculée pour le CDI seulement**, **offre « Pourvue » reliée au Kanban**, **modèle PDF commun** | [VALIDÉ D-046 point 5] (principe ; le détail est à rédiger en RG-REC) |
| Données de démo : **offre de démonstration appuyée sur le poste « Gestionnaire paie »** | [VALIDÉ D-046 point 3] |
| Bouton « Ajouter à mon agenda » (.ics) pour un **entretien planifié** | [VALIDÉ D-048] (après la refonte et les absences) |
| Intitulés de poste corrigés à l'import (utile au comparatif) | [VALIDÉ D-034] |

### Schéma du processus de bout en bout

```
 RH_ADMIN            MANAGER rattaché          CANDIDAT (fictif, sans compte)       APPLICATION
 ────────            ────────────────          ──────────────────────────────       ───────────
 1. Crée l'offre (Brouillon)
 2. Publie l'offre ───────────────────────────────────────────────────────────────► Offre « Publiée », visible de tous
                                               3. Postule (hors application)
 4. Saisit la candidature ────────────────────────────────────────────────────────► Carte « Nouveau » + date
                                                                                       de conservation affichée
 5. ─────────────── déplacent la carte dans le Kanban ──────────────────────────────► Historique horodaté
                     Nouveau → Présélectionné → Entretien planifié → Offre envoyée
 6. ── consultent la fiche candidat + comparatif de compétences (sans score) ──────►
 7. ── planifient l'entretien (type, date, heure, durée, interlocuteurs) ──────────► Calendrier + rappel 7 jours
                                               8. Passe l'entretien
 9. ── écrivent les notes d'entretien (visibles RH_ADMIN + manager rattaché) ─────►
 10. DÉCISION :
     ├─ Refus ───── motif OBLIGATOIRE ────────────────────────────────────────────► Carte « Refusé » ; conservation 2 ans
     └─ Embauche ── carte « Intégré » ─────────────────────────────────────────────► 11. Fiche d'onboarding générée
                                                                                     12. Offre « Pourvue »
                     13. Coche la checklist d'onboarding ────────────────────────────► Avancement
 14. Exporte la fiche d'onboarding en PDF ────────────────────────────────────────► PDF « document officiel »
 15. Consulte les statistiques ───────────────────────────────────────────────────► Délai, conversion, sources, volume
```

### Étapes : qui fait quoi

| # | Étape | Qui | Ce que fait l'application | Ce qui est bloqué ou contrôlé | Étiquette |
|---|---|---|---|---|---|
| 1 | **Créer l'offre** | RH_ADMIN (manager : voir QB-01) | Champs du CDC : intitulé, service, type de contrat, niveau de classification cible, dates de publication et de clôture, description, profil recherché, compétences souhaitées ; **manager rattaché** obligatoire. | Service parmi les 9 codes (D-005) ; manager rattaché = MANAGER **actif**. | Champs [VALIDÉ CDC §7.1] ; contrôles [PROPOSÉ] |
| 1 bis | Niveau de classification cible | RH_ADMIN | Choisi dans la **liste fermée des 9 libellés** du fichier (Employé N1 à Cadre dirigeant) ; l'application en déduit la **catégorie** (Employé / TAM / Cadre). | Texte libre interdit, pour que la période d'essai soit calculable. | [PROPOSÉ INC-RH-08], découle de D-046 point 5 |
| 1 ter | **Poste de référence** pour le comparatif | RH_ADMIN | Choisi parmi les intitulés existants (corrigés par D-034). Démo : offre « Chargé(e) de paie », poste de référence **« Gestionnaire paie »** (seule titulaire : **1001**), service RH, rattachée à **1002**. | Si aucun collaborateur actif n'occupe le poste : « Aucun collaborateur actif n'occupe ce poste : comparatif impossible. » | [PROPOSÉ INC-RH-09] ; appui sur « Gestionnaire paie » [VALIDÉ D-046 point 3] |
| 2 | **Publier** | RH_ADMIN | Statuts : **Brouillon → Publiée → Pourvue** ou **Annulée**. Les offres **publiées** sont visibles de **tous les rôles**. | Une offre Pourvue ou Annulée ne reçoit plus de candidature. | Statuts et visibilité [VALIDÉ CDC §7.1] ; transitions [PROPOSÉ] |
| 3-4 | **Saisir la candidature** | RH_ADMIN (manager : QB-02) | Fiche candidat : nom, prénom, e-mail, téléphone, **source** (LinkedIn, Indeed, candidature spontanée, cooptation…), CV (PDF ou lien), compétences déclarées. Carte créée en colonne **« Nouveau »** avec la date de candidature. Affiche la **date de fin de conservation**. | Candidats **fictifs uniquement** (CLAUDE.md §11.5). | Contenu [VALIDÉ CDC §7.2, §7.3] ; mention de conservation [VALIDÉ D-042 QS-04] |
| 5 | **Faire avancer la candidature (Kanban)** | RH_ADMIN et manager rattaché (QB-03) | Colonnes fixes : **Nouveau → Présélectionné → Entretien planifié → Offre envoyée → Intégré / Refusé**. Glisser-déposer, ou boutons à défaut. Chaque mouvement est **horodaté** avec son auteur. | Transitions autorisées et retours en arrière : **Q-07** (ci-dessous). Un manager ne voit que les offres qui lui sont rattachées. | Colonnes et historique [VALIDÉ CDC §7.2] ; transitions [À DÉCIDER Q-07] |
| 6 | **Consulter la fiche candidat** | RH_ADMIN, manager rattaché | Panneau superposé ; historique complet des étapes avec dates ; **comparatif automatique** des compétences du candidat avec les `competences_cles` des titulaires du poste de référence (communes / manquantes), **sans score** sur la carte. | Un COLLABORATEUR n'a pas accès aux candidats. | [VALIDÉ CDC §7.3, D-042] |
| 7 | **Planifier un entretien** | RH_ADMIN, manager rattaché | Bouton « Planifier un entretien » : type (téléphonique, visio, présentiel), date, heure, durée, **interlocuteurs choisis parmi les collaborateurs actifs**. Calendrier hebdomadaire ou mensuel ; **rappel des entretiens des 7 prochains jours** dans le tableau de bord. Export .ics possible plus tard. | Avertissement (non bloquant) si un interlocuteur a une **absence validée** ce jour-là (lien GTA ↔ module). | [VALIDÉ CDC §7.4, D-048] ; avertissement [PROPOSÉ NOUV-RH-06] |
| 8-9 | **Noter l'entretien** | RH_ADMIN, manager rattaché | Notes d'entretien **horodatées**. | Visibles **uniquement** du RH_ADMIN et du **manager responsable** de l'offre (contrôle serveur). Pas de note chiffrée générée par l'IA. | [VALIDÉ CDC §7.3, D-043] |
| 10a | **Refuser** | RH_ADMIN, manager rattaché | Passage en « Refusé » avec **motif obligatoire** choisi dans une liste, dont « Désistement du candidat ». | Refus impossible sans motif (contrôle serveur). Point de départ des **2 ans de conservation** (QB-06). | Motif obligatoire [VALIDÉ CDC §7.2] ; liste de motifs [PROPOSÉ MAN-RH-15] |
| 10b | **Embaucher** | Voir QB-03 | Passage en **« Intégré »** ; saisie de la **date d'arrivée** prévue. | Un seul « Intégré » par offre si l'offre porte sur **un poste** (QB-04). | [VALIDÉ CDC §7.2, §7.5] ; date d'arrivée [PROPOSÉ] |
| 11 | **Générer la fiche d'onboarding** | Application | **Automatique** au passage en « Intégré ». Contenu du CDC : **accueil RH, remise du matériel, accès informatiques, présentation de l'équipe, formation d'intégration, fin de période d'essai**. | — | [VALIDÉ CDC §7.5] |
| 11 bis | **Fin de période d'essai** | Application | **CDI** : date d'arrivée + 2 mois (Employé), 3 mois (TAM) ou 4 mois (Cadre), moins un jour, avec la mention « durée maximale légale ; la durée réelle est celle du contrat ; renouvellement hors périmètre ». Exemple : arrivée le lundi 04/01/2027 → Employé **03/03/2027**, TAM **03/04/2027**, Cadre **03/05/2027**. **CDD** : « Selon le contrat (art. L1242-10), non calculée ». **Stage, freelance** : « Sans objet ». | Pas de calcul pour les autres contrats. C. trav., art. L1221-19 (**simplifié**). | Principe [VALIDÉ D-046 point 5] ; détail [PROPOSÉ INC-RH-08] |
| 12 | **Offre « Pourvue »** | Application | Passage **automatique** de l'offre à « Pourvue » quand le nombre d'« Intégré » atteint le nombre de postes. | Les cartes restantes sont à clore (refus motivé). | Principe [VALIDÉ D-046 point 5] ; détail [PROPOSÉ MAN-RH-14, QB-04, QB-05] |
| 13 | **Suivre l'intégration** | **Manager rattaché** | Coche la **checklist** au fur et à mesure ; date et auteur de chaque case. | Qui coche les tâches RH (accueil RH) : QB-07. | Checklist par le manager [VALIDÉ CDC §7.5] |
| 14 | **Exporter le PDF d'onboarding** | RH_ADMIN, manager rattaché | PDF sur le **modèle commun « document officiel »** : en-tête de l'entreprise fictive, mention « Document fictif — projet pédagogique », date d'édition, pagination, zones de signature ; **sans Jules**. Doit être **utilisable le jour J** (critère du CDC). | — | [VALIDÉ CDC §7.5, D-042 QJ-14, D-046 point 5] |
| 15 | **Statistiques** | RH_ADMIN | **Délai moyen de recrutement** (publication → intégration) par poste et par service ; **taux de conversion** par étape ; **répartition des sources** ; **nombre de recrutements par mois** sur l'année en cours. Tableau de bord RH : offres actives, candidatures reçues par offre. | Définitions de calcul : QB-08 à QB-10. | Indicateurs [VALIDÉ CDC §7.1, §7.6] ; définitions [À DÉCIDER] |

### Règles clés à retenir

- Le **candidat n'a pas de compte** : tout ce qui le concerne est saisi par le RH_ADMIN ou le manager. Le CDC ne prévoit ni portail candidat ni candidature en ligne. [VALIDÉ CDC §7]
- **Conservation** : 2 ans pour un candidat non retenu (recommandation de la CNIL), affichée sur la fiche ; aucune purge pendant le projet. [VALIDÉ CDC §7.3, D-042 QS-04]
- **Scénario de démonstration du CDC** : (1) le RH_ADMIN publie « Chargé(e) de paie » rattachée à un MANAGER ; (2) trois candidats, l'un jusqu'à « Entretien planifié » avec un entretien au calendrier ; (3) un refus avec motif exigé ; (4) un « Intégré » → fiche d'onboarding générée et exportée en PDF. [VALIDÉ CDC §7]
- **Lien candidat → collaborateur** : un candidat intégré **ne devient pas** automatiquement collaborateur (il faudrait l'ajouter au CSV et réimporter). La « pré-fiche » automatique est un « plus », à ne lancer que si les deux modules sont finis ; sinon, limite documentée. [PROPOSÉ MAN-RH-01, NOUV-RH-08]

> **Ce qui reste à décider (module B)**
>
> | N° | Question | Options | Recommandation de rh-metier |
> |---|---|---|---|
> | **Q-07** | **Kanban** : « Refusé » accessible depuis toutes les colonnes ? Retour en arrière permis ? | A. « Refusé » accessible depuis **toute colonne active** ; retour en arrière **d'une colonne**, tracé ; « Intégré » et « Refusé » **définitifs** ; B. Avancée strictement colonne par colonne, sans retour ; C. Déplacement libre | **A** : reflète la réalité (un candidat peut être écarté à tout moment, une présélection peut être revue), sans brouiller les statistiques |
> | QB-01 | Qui **crée et publie** une offre ? | A. RH_ADMIN seul ; B. RH_ADMIN, et le MANAGER pour son service (en brouillon, publiée par le RH) | **A** : le scénario du CDC fait publier le RH_ADMIN ; plus simple à sécuriser |
> | QB-02 | Qui **saisit** un candidat ? | A. RH_ADMIN seul ; B. RH_ADMIN et manager rattaché | **B** : le CDC veut éviter les pertes d'information entre RH et managers |
> | QB-03 | Qui **déplace** les cartes et prononce **« Intégré »** ? | A. RH_ADMIN et manager rattaché pour toutes les colonnes ; B. Idem, mais « Offre envoyée » et « Intégré » réservés au RH_ADMIN | **B** : la décision d'embauche engage l'entreprise ; le manager reste autonome sur le reste (« utilisable sans formation par un MANAGER ») |
> | QB-04 | **Nombre de postes** par offre | A. Toujours 1 ; B. Champ « nombre de postes » (1 par défaut) | **A** : suffit au CDC et à la démo |
> | QB-05 | **Date de clôture dépassée** | A. L'offre reste « Publiée » avec un badge « Clôture dépassée » ; B. Passage automatique en « Annulée » | **A** : on ne perd pas des candidatures en cours |
> | QB-06 | **Point de départ des 2 ans** de conservation | A. Date du passage en « Refusé » ; B. Date du dernier mouvement ou de la dernière note | **A** : une date simple et visible ; candidat intégré : conservation non applicable (à confirmer avec rgpd-securite) |
> | QB-07 | **Qui coche quoi** dans l'onboarding (MAN-RH-20) | A. Le manager coche tout (lecture stricte du CDC) ; B. Le RH_ADMIN coche « accueil RH », le manager le reste | **B** : réaliste et cohérent avec le contenu du §7.5 |
> | QB-08 | **Délai de recrutement** | A. Date de publication → date du passage en « Intégré », en jours calendaires ; B. Publication → date d'arrivée | **A** : les deux dates existent toujours dans l'application |
> | QB-09 | **Taux de conversion** par étape | A. Candidats **ayant atteint** l'étape suivante ÷ candidats ayant atteint l'étape, d'après l'historique ; B. Photographie des colonnes à l'instant T | **A** : c'est la définition RH usuelle ; B fausse le taux dès qu'un candidat avance |
> | QB-10 | **Recrutements par mois « sur l'année en cours »** | A. Année civile en cours **avec un sélecteur d'année** (2026 / 2027) ; B. 12 derniers mois glissants (écart au CDC) | **A** : en soutenance (13/01/2027) l'année 2027 sera presque vide ; le sélecteur montre 2026 sans s'écarter du CDC |
> | QB-11 | **Candidat interne** (un collaborateur qui postule) | A. Non géré (limite) ; B. Fiche candidat reliée à la fiche collaborateur | **A** : hors CDC, risque de mélanger les droits |
>
> Fonctions d'IA du module B (résumé de CV, questions d'entretien suggérées) : périmètre et priorité à fixer par l'équipe (D-043), **après** le module complet sans IA.

---

# 3. MODULE C — Entretiens et performance

> **Statut : processus proposé, règles RG-ENT à rédiger** (`docs/regles/entretiens.md`, préfixe RG-ENT, D-009, D-011).
> Sources : CDC §8 en entier ; D-001, D-006, D-023, D-024, D-029, D-031, D-042 (QS-02), D-043, D-046 (points 3 et 4), D-048 ; registre (INC-RH-02, 04, 06, 07, 10, 11 ; MAN-RH-03, 13, 17, 18, 19 ; NOUV-RH-01, 07, 09, 14).
> Questions ouvertes liées : **Q-04** (9-box) et **Q-08** (freelances). **Q-07** concerne le Kanban du **module B** : elle est traitée en partie 2.

### Ce qui est déjà validé pour ce module

| Sujet | Décision |
|---|---|
| Le module C est retenu (« Entretiens & performance ») | [VALIDÉ D-001, D-010] |
| **Collaborateurs sans manager** : entretien conduit par le **RH_ADMIN désigné pour leur code service** | [VALIDÉ D-023, D-029] |
| **Inactifs exclus des campagnes** | [VALIDÉ D-024] |
| **Personne n'évalue son propre entretien** | [VALIDÉ D-031] |
| **9-box jamais visible d'un COLLABORATEUR** ; un **MANAGER ne voit pas sa propre case** | [VALIDÉ CDC §8.5, D-042 QS-02] |
| **Entretien de parcours professionnel sans évaluation** et **signature = prise de connaissance** | [VALIDÉ D-046 point 4] (principe ; détail à rédiger en RG-ENT) |
| Données de démo : **entretiens déjà signés** pré-chargés | [VALIDÉ D-046 point 3] |
| IA : compte rendu d'entretien, questions suggérées, champs pré-remplis **à relire** ; **jamais de note suggérée** | [VALIDÉ D-043] (périmètre et priorité à préciser) |
| PDF officiels sans la mascotte | [VALIDÉ D-042 QJ-14] |
| Bouton .ics pour un entretien planifié | [VALIDÉ D-048] |

### Deux entretiens à ne pas confondre

| | **Entretien annuel d'évaluation** | **Entretien de parcours professionnel** |
|---|---|---|
| Base | Pratique d'entreprise, **non obligatoire** (CDC §8, repère réglementaire) | **Obligatoire** : C. trav., art. L6315-1, issu de la loi n° 2025-989 du 24/10/2025 : dans l'année suivant l'embauche, puis **tous les 4 ans** ; **état des lieux récapitulatif tous les 8 ans** |
| Objet | Bilan de l'année, compétences notées, objectifs, **évaluation globale** | Perspectives d'évolution : qualifications, emploi, **formation**, souhaits de mobilité. **Ne porte pas sur l'évaluation du travail.** |
| Formulaire | **Complet**, 5 sections (CDC §8.2) | **Allégé** : bilan du parcours (sans note), souhaits d'évolution et formation, « actions de formation envisagées » ; **pas** de notes, d'objectifs ni d'évaluation globale |
| Alimente l'historique des notes et la 9-box ? | **Oui** (dernier entretien annuel **signé**) | **Non**, jamais |
| Étiquette | [VALIDÉ CDC §8.2] | Principe [VALIDÉ D-046 point 4] ; formulaire allégé [PROPOSÉ INC-RH-06] |
| Simplification | — | État des lieux des 8 ans **non géré** ; « entretien dû » calculé de façon simplifiée (QC-05) ; entretien au retour d'une absence longue non géré |

Le type **« mi-année »** (CDC §8.1) est un point d'étape de l'entretien annuel : son formulaire est à décider (QC-04).

### Schéma du processus

```
 RH_ADMIN                  MANAGER (évaluateur)            COLLABORATEUR (évalué)          APPLICATION
 ────────                  ────────────────────            ──────────────────────          ───────────
 1. Crée la campagne (nom, type, dates, population)
 2. Lance ───────────────────────────────────────────────────────────────────────────────► 3. Génère 1 entretien par personne
                                                                                              de la population, avec SON évaluateur
                                                                                              (figé à la génération) — statut Brouillon
                           4. Prépare / remplit         4'. Remplit ses sections
                              (sections 1, 2, 3, 5)         (1 et 4) ─────────────────────► « En cours »
                           5. Soumet ──────────────────────────────────────────────────────► Contrôle : 3 à 5 objectifs,
                                                                                              poids = 100 % → « Soumis »
                                                         6. Lit, commente, coche
                                                            « J'ai pris connaissance »
                           7. Clique « Finalisé » ─────────────────────────────────────────► « SIGNÉ » : plus rien n'est
                                                                                              modifiable ; PDF officiel
                           8. ── suivent les objectifs dans l'année (statut, commentaire) ──► Historique des mises à jour
 9. Suit la campagne (% complétés, retardataires) ─────────────────────────────────────────► Relance visuelle des managers
 10. Saisit le potentiel (1 à 3) ──────────────────────────────────────────────────────────► 11. Matrice 9-box
                                                                                              (jamais pour un COLLABORATEUR)
```

### Étapes : qui fait quoi

| # | Étape | Qui | Ce que fait l'application | Ce qui est bloqué ou contrôlé | Étiquette |
|---|---|---|---|---|---|
| 1 | **Créer la campagne** | RH_ADMIN | Nom (ex. « Entretien annuel 2027 »), **type** (annuel d'évaluation / parcours professionnel / mi-année), dates de début et de clôture, **population** (tous / par service / par type de contrat). | Clôture après début. | [VALIDÉ CDC §8.1] |
| 2-3 | **Générer les entretiens** | Application | **Un entretien par collaborateur** de la population, statut **Brouillon**. | **Inactifs exclus** [VALIDÉ D-024] ; freelances : **Q-08** ; stagiaires : QC-03. | [VALIDÉ CDC §8.1] |
| 3 bis | **Désigner l'évaluateur** | Application | Le CDC dit « son `id_manager` ». Or **12 actifs** ont un manager inactif. Proposition : **même calcul que le valideur des absences** (manager direct actif, sinon premier manager actif au-dessus, sinon RH_ADMIN désigné du code service), **figé à la génération**. | L'évaluateur n'est **jamais l'évalué** (D-031). Les autres managers de la ligne **voient** l'entretien mais ne l'évaluent pas. | Sans manager [VALIDÉ D-023, D-029] ; calcul [PROPOSÉ INC-RH-02, QC-01] |
| 3 ter | Bonus « parcours professionnel dû » | Application | Signale les personnes dont l'entretien est **dû** (1re année d'ancienneté ou dernier entretien de plus de 4 ans). | Calcul simplifié : QC-05. | [VALIDÉ CDC §8.1, bonus] ; calcul [À DÉCIDER] |
| 4 | **Remplir** | Manager (sections 1, 2, 3, 5) ; collaborateur (sections 1 et 4) | Formulaire annuel : **(1)** bilan de l'année, texte des deux ; **(2)** compétences issues de `competences_cles`, **note de 1 à 5** + commentaire ; **(3)** **3 à 5 objectifs** (indicateur, échéance, **poids en %**) ; **(4)** souhaits d'évolution (mobilité, formation, poste) ; **(5)** évaluation globale (**Insuffisant / À améliorer / Atteint / Dépasse les attentes / Exceptionnel**). Passage de **Brouillon** à **En cours** dès la première saisie. Enregistrement à tout moment sans contrôle bloquant. | Chacun n'écrit **que dans ses sections** (contrôle serveur). Le collaborateur ne voit pas les évaluations avant la soumission (QC-06). | Contenu et rédacteurs [VALIDÉ CDC §8.2] ; « En cours » [PROPOSÉ INC-RH-10] |
| 5 | **Soumettre** | Manager | Contrôles **à la soumission** : **3 à 5 objectifs** ; chaque poids > 0 ; **somme des poids = 100 % exactement** ; toutes les compétences notées ; évaluation globale choisie. Statut **Soumis** ; **notification dans l'interface** au collaborateur. | Exemples : 3 objectifs à 33 / 33 / 33 = 99 % → **bloqué** (« La somme des poids fait 99 % : elle doit faire 100 %. ») ; 34 / 33 / 33 → accepté ; 6 objectifs → bloqué. | Poids = 100 %, 3 à 5 objectifs [VALIDÉ CDC §8.2] ; ordre et messages [PROPOSÉ] |
| 6 | **Prendre connaissance** | Collaborateur | Lit l'entretien, **ajoute ses commentaires**, peut indiquer son **accord ou désaccord** (facultatif), puis coche **« J'ai pris connaissance de cet entretien »** (et non « Je valide »). | Il **ne peut pas modifier** les évaluations du manager. | Commentaires et « Vu et pris connaissance » [VALIDÉ CDC §8.3] ; prise de connaissance ≠ accord [VALIDÉ D-046 point 4] ; libellés [PROPOSÉ INC-RH-10] |
| 7 | **Finaliser** | Manager | Clique **« Finalisé »** après la prise de connaissance → **Signé**. | **Plus aucune modification**, par personne, y compris par un appel direct au serveur. | [VALIDÉ CDC §8.3] ; ordre des deux validations [PROPOSÉ INC-RH-10, QC-07] |
| 7 bis | **PDF signé** | Manager, collaborateur, RH_ADMIN | Export PDF sur le **modèle commun « document officiel signable »** (en-tête, mention « Document fictif », date, deux blocs de signature avec date de prise de connaissance et de finalisation), **sans Jules**. | — | [VALIDÉ CDC §8.3, D-042 QJ-14] ; modèle commun [VALIDÉ D-046 point 5] |
| 8 | **Suivre les objectifs** | Manager et collaborateur | Depuis la fiche collaborateur : objectifs du **dernier entretien signé** ; pour chacun : statut (**Non démarré / En cours / Atteint / Non atteint**), commentaire, date de mise à jour ; **historique** des mises à jour. Tableau de bord manager : synthèse des objectifs de l'équipe par statut. | Le texte et le poids d'un objectif signé ne changent plus ; seuls statut et commentaire évoluent. Sort des anciens objectifs : QC-08. | [VALIDÉ CDC §8.4] ; non-modification du texte [PROPOSÉ] |
| 9 | **Piloter la campagne** | RH_ADMIN | **% d'entretiens complétés** (= signés), **liste des retardataires** (non signés), **relance visuelle** dans l'interface des managers concernés. | — | [VALIDÉ CDC §8.1] ; « complété = signé » [PROPOSÉ] |
| 10 | **Saisir le potentiel** | RH_ADMIN | Potentiel de **1 à 3** par collaborateur. | Seul le RH_ADMIN le saisit (contrôle serveur). Historisé ou non : QC-09. | [VALIDÉ CDC §8.5] |
| 11 | **Matrice 9-box** | RH_ADMIN (MANAGER : QC-10) | Axe X = **performance** (évaluation globale du **dernier entretien annuel signé**, 5 niveaux ramenés à 3 : **Q-04**) ; axe Y = **potentiel** (1 à 3). Initiales ou prénoms dans chaque case ; **filtre par service**. Historique : **3 derniers entretiens** par collaborateur avec comparaison des notes globales. | **Jamais accessible à un COLLABORATEUR** (écran et serveur) ; **un manager ne voit pas sa propre case**. Les entretiens de parcours professionnel n'y entrent jamais. | [VALIDÉ CDC §8.5, D-042 QS-02] ; correspondance [À DÉCIDER Q-04] |

### Règles clés à retenir

- **Scénario de démonstration du CDC** : (1) le RH_ADMIN lance « Entretien annuel 2027 » pour le service **VENTES** ; (2) un manager remplit un entretien, la somme des poids est contrôlée ; (3) le collaborateur commente et prend connaissance, le formulaire passe « Signé » et n'est plus modifiable ; (4) le RH_ADMIN affiche la 9-box, un COLLABORATEUR n'y a pas accès. [VALIDÉ CDC §8]
- **Population VENTES dans le fichier** : **15 actifs** (1042 à 1048, 1049, 1051, 1052, 1055 à 1058, 1060), dont **2 freelances** (1049, 1051). Si Q-08 les exclut : **13 entretiens**. Évaluateurs : **1043** (1048, 1052, 1055, 1057, 1060), **1044** (1056, 1058), **1046** (1042, 1045, 1047) ; 1043, 1044 et 1046 sont évalués par **1094**. [PROPOSÉ, à confirmer avec Q-08]
- **Démo crédible** : sans historique, la 9-box et les « 3 derniers entretiens » sont vides ; d'où les **entretiens signés pré-chargés** [VALIDÉ D-046 point 3], à préparer pour quelques personnes de VENTES.
- **Risques à citer en soutenance** : 1096 (freelance, MANAGER) évaluerait 1099 ; 1021 et 1065 (alternants, MANAGER) évaluent des salariés. Pas de règle nouvelle proposée (D-018), mais à signaler. [PROPOSÉ INC-RH-04, INC-RH-05]

> **Ce qui reste à décider (module C)**
>
> | N° | Question | Options | Recommandation de rh-metier |
> |---|---|---|---|
> | **Q-04** | **9-box** : 5 niveaux d'évaluation → 3 colonnes de performance | A. Insuffisant + À améliorer → **faible** ; Atteint → **moyen** ; Dépasse + Exceptionnel → **fort** ; B. Insuffisant → faible ; À améliorer + Atteint → moyen ; Dépasse + Exceptionnel → fort | **A** : « Atteint » = la performance attendue, au centre ; lecture symétrique |
> | **Q-08** | **Freelances** dans les campagnes | A. **Exclus** comme évalués (et signalés s'ils sont évaluateurs) ; B. Inclus | **A** : évaluer un prestataire est un indice de subordination (C. trav., art. L8221-6, simplifié) ; cohérent avec D-008 et D-019 |
> | QC-01 | Évaluateur quand le manager direct est inactif (INC-RH-02) | A. **Même calcul que le valideur des absences**, figé à la génération ; B. Choisi à la main par le RH_ADMIN | **A** : une seule règle à expliquer et à tester ; 1094 évalue en plus les 12 personnes remontées |
> | QC-02 | Changement de manager pendant la campagne (MAN-RH-03) | A. Entretien non signé **réattribué** au nouvel évaluateur, tracé ; B. L'ancien évaluateur garde l'entretien | **A** : l'ancien manager n'a plus la personne dans sa ligne |
> | QC-03 | Stagiaires et alternants dans les campagnes | A. Alternants **inclus** (salariés), stagiaires **exclus** (non salariés) ; B. Tous inclus | **A** : cohérent avec D-021 ; aucun stagiaire actif dans le fichier |
> | QC-04 | Formulaire **« mi-année »** | A. Même formulaire que l'annuel, mais **n'alimente ni l'historique des notes ni la 9-box** ; B. Formulaire allégé : bilan + point sur les objectifs, sans note | **A** : aucun formulaire de plus à développer ; seul l'annuel compte pour la performance |
> | QC-05 | « Parcours professionnel dû » (bonus, INC-RH-07) | A. Dû si ancienneté **< 1 an**, ou si aucun entretien de parcours enregistré et que l'on est dans l'année d'un **multiple de 4 ans** d'ancienneté ; B. Tous ceux sans entretien enregistré ; C. Bonus non traité | **A** : liste crédible ; B afficherait presque tout le monde « en retard » (aucun historique au démarrage) |
> | QC-06 | Le collaborateur voit-il les évaluations **avant** la soumission ? | A. **Non**, seulement après « Soumis » ; B. Oui, en lecture | **A** : le manager finit sa rédaction avant de la partager (CDC §8.3 : notification à la soumission) |
> | QC-07 | Ordre des deux validations (INC-RH-10) | A. **Prise de connaissance d'abord**, puis « Finalisé » ; B. Dans n'importe quel ordre | **A** : le manager finalise en connaissant les commentaires |
> | QC-08 | Objectifs de l'entretien précédent (MAN-RH-18) | A. **Clôturés** à la signature du nouvel entretien annuel (dernier statut figé) ; B. Repris automatiquement | **A** : le CDC suit les objectifs « du dernier entretien » |
> | QC-09 | Potentiel : historisé ? | A. Une seule valeur, **date et auteur** de la dernière saisie ; B. Historique complet | **A** : suffit à la 9-box, effort faible |
> | QC-10 | Un MANAGER voit-il la 9-box de sa ligne ? (MAN-RH-19) | A. **Oui**, limitée à sa ligne hiérarchique, sans sa propre case ; B. Non, RH_ADMIN seulement | **A** : le CDC parle de « confidentiel RH / management » ; D-042 QS-02 suppose qu'un manager y a accès |
> | QC-11 | Entretien d'une personne devenue inactive en cours de campagne | A. Clos « Non réalisé — départ », exclu du % de complétion ; B. Reste retardataire | **A** : taux de complétion juste |
>
> Fonctions d'IA du module C (compte rendu, questions suggérées, champs pré-remplis) : périmètre et priorité à fixer par l'équipe (D-043), **après** le module complet sans IA. Jamais de note proposée par l'IA.

---

# Les dates

| Date | Événement | Ce que cela implique pour les processus |
|---|---|---|
| ~~Vendredi 20/11/2026~~ | E-mail de l'équipe et des modules | **Fait** (D-001 : e-mail envoyé, confirmé le 18/11/2026). |
| **Lundi 07/12/2026** | Début du développement des absences (S4) | **Les règles des absences (RG-GTA-50 à 87) et les questions QA-01 à QA-16 doivent être validées avant cette date**, avec les droits (rgpd-securite) et la maquette (ux-ui). Idéalement aussi le tableau de bord manager (QTB-01 à 05). |
| **Mardi 15/12/2026, après-midi** | **Point de suivi unique** (15 min, non noté) | Application **en ligne** avec au minimum l'import et la connexion ; viser le **scénario 5.5 joué de bout en bout** ; module choisi ; brouillon du rapport de cadrage (L1) ; liste de questions précises. |
| **Dimanche 10/01/2027, 23 h 59** | **Envoi de L1 + L2 + L3 + L4** (un seul e-mail) | Pénalité de −1 point par jour de retard. **Gel de l'application** dès l'envoi : plus aucune modification. |
| Mercredi 13/01/2027 | Soutenance (30 min) | Démo live : scénario 5.5 puis scénarios des modules B et C. |

# Ordre recommandé de spécification

La règle de priorité est fixée : **GTA > un module complet > le second module** (D-001, CLAUDE.md §2). Mieux vaut une fonctionnalité qui marche et respecte le métier que trois bancales (CDC §1.2).

| Ordre | Quoi | Échéance recommandée de validation | Pourquoi |
|---|---|---|---|
| 1 | **Absences et congés** (QA-01 à QA-16) | **Avant le lundi 07/12/2026** | Socle obligatoire (6 pts) ; prérequis à toute démo ; scénario 5.5 au 15/12. |
| 2 | **Liste et fiche collaborateur** (RG-GTA-44 à 49) et **tableau de bord manager** (QTB-01 à 05) | Avant le 07/12/2026 si possible, sinon le **vendredi 11/12/2026** | Étapes 3 et 5 du scénario 5.5 ; fin du socle GTA. |
| 3 | **Module B — Recrutement et onboarding** (Q-07, QB-01 à QB-11) | Offres et Kanban : **vendredi 11/12/2026** ; onboarding, PDF et statistiques : **vendredi 18/12/2026** | Le planning démarre B en S4 (offres) et S5 (Kanban) ; le PDF d'onboarding est le premier PDF exigé (§11). |
| 4 | **Module C — Entretiens et performance** (Q-04, Q-08, QC-01 à QC-11) | **Vendredi 18/12/2026** au plus tard | Développement prévu en S6-S7 (19/12 → 03/01) ; le point réglementaire (loi de 2025) est attendu du jury. |
| 5 | **Fonctions d'IA** (D-043) et **agenda .ics** (D-048) | Après les modules complets | « Plus » : ne doivent pas retarder le socle ni un module. |

Si le planning dérape, la recommandation est de **réduire le second module** (par exemple : module C sans 9-box ni bonus « dû », ou module B sans statistiques avancées) plutôt que de bâcler le socle GTA.

Rappel du circuit : la rédaction des règles d'une fonctionnalité suivante avant que la précédente n'atteigne la recette (étape 6) suppose une **demande explicite de l'équipe** (CLAUDE.md §7), comme cela a été fait pour les absences (D-046).
