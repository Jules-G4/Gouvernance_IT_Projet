# État des lieux du projet — 19/11/2026

> Demandé par l'Équipe 4 avant toute nouvelle production (recadrage du 19/11/2026, journal entrée 16).
> **Période couverte** : depuis la fusion de la PR n° 3 (import enregistré, charte « jules. », pré-chargement), soit **108 commits** sur `main` et les branches de travail. Deux sessions Claude (deux comptes) ont travaillé en parallèle ; leurs commits sont réunis ici. Les chiffres viennent de l'historique Git et de `docs/decisions.md`.
> Statut des documents : ce qui est « validé » renvoie à une décision D-xxx de l'équipe.

---

## 1. Compte rendu par agent

### rh-metier — règles de gestion

**Produit** : règles du GTA au-delà de l'import ; règles complètes du module B (recrutement) ; récapitulatif des processus par module.

| Lot | Règles | Statut |
|---|---|---|
| Absences et congés | RG-GTA-50 à 87 | Validé (D-051) |
| Liste, fiche, recherche | RG-GTA-44 à 49, 100 à 103 | Validé (D-058, D-059) |
| Corrections d'avertissements, bascule de vue, export Excel | RG-GTA-88 à 99, 104 à 113 | Validé (D-053 à D-063) |
| Tableau de bord manager | RG-GTA-114 à 129 | Validé (D-066) |
| Accueil du collaborateur (fil de rappels) | RG-GTA-130 à 140 | Validé et codé (PR n° 6) |
| Accueil enrichi et export agenda .ics | RG-GTA-141 à 162 | Validé (D-076) — non codé |
| **Module B recrutement** | RG-REC-01 à 41, puis 42 à 48 (conversion du candidat) | **Proposé, non validé** (Q-23, Q-24) |
| Alignements import | RG-GTA-03, 18, 33 (D-045, D-074) | Validé |

**Fichiers modifiés ou créés** (`docs/regles/`, 8 fichiers, environ 3 000 lignes) : `accueil-collaborateur.md`, `accueil-collaborateur-enrichi.md`, `import-csv.md`, `module-b-recrutement.md`, `process-par-module.md`, `rectifications-d053.md`, `simplifications.md`, `tableau-de-bord-manager.md` (et `gta.md` pour les absences).

**Décisions prises avec l'équipe** : D-051 (absences), D-058/D-059 (liste et fiche), D-063, D-066 (tableau de bord), D-071 (la conversion candidat → collaborateur est confirmée par le RH), D-072/D-073/D-074 (anomalies de la recette de l'import), D-075/D-076 (accueil du collaborateur).

**Points ouverts** : Q-23 (module B : règles), Q-24 (conversion candidat → collaborateur), Q-15 (questions des processus : tableau de bord QTB, module B QB, module C QC), Q-04 (9-box), Q-07 (Kanban), Q-08 (freelances et campagnes), Q-10 (plus aucun RH_ADMIN actif). Les règles du **module C (RG-ENT)** ne sont **pas rédigées**.

**Nouvelles questions pour votre arbitrage** : celles du recadrage (messages RH, nom du valideur, délégations, recherche, fusion des écrans) : analyse en cours.

---

### rgpd-securite — droits, données personnelles, sécurité

**Produit** : matrice des droits étendue (parties 10 à 12), analyses par fonctionnalité, registre des traitements agenda, cas de contournement pour la recette.

| Document | Contenu |
|---|---|
| `rectifications-d053.md` | Droits des corrections d'avertissements, vues, export (QD-01 à QD-22) |
| `tableau-de-bord-manager.md` | Droits du tableau de bord (CT-TB-01 à 40) |
| `module-b-recrutement.md` | Droits du module B (PB-01 à 12, RB-01 à 34, CT-RB-01 à 72) |
| `accueil-collaborateur.md`, `export-agenda-ics.md` | Droits de l'accueil enrichi et de l'export .ics (CT-ACC-01 à 18, CT-ICS-01 à 23) |
| `registre-traitement-agenda.md` | Périmètre réduit au fichier .ics, Maladie exclue |
| `matrice-droits.md` | Parties 10, 11 et 12 ajoutées |

**Fichiers modifiés** : 7 fichiers dans `docs/rgpd/`, environ 2 000 lignes.

**Décisions** : D-054 (recommandations acceptées), D-055, D-061, D-067 (liste blanche de colonnes), D-068, D-077 (accueil enrichi : Maladie exclue, plus de type dans les agendas).

**Points ouverts** : **Q-25 (droits du module B, non validés)**. Les droits du module C ne sont pas rédigés. L'audit des droits du code livré (étape « audit après développement ») n'est pas fait.

**Nouvelles questions pour votre arbitrage** : vigilance à demander sur la demande de **nom et rôle du valideur** et de la **RH référente** : conflit possible avec QM-02 / D-051 (pour une maladie, la formule validée est « le service RH »).

---

### ux-ui — parcours, maquettes, libellés

**Produit** : maquettes validées pour la recherche, la liste et la fiche, les corrections, la bascule de vue et l'export, le tableau de bord manager, les absences, l'accueil du collaborateur ; plan de refonte « jules. » ; maquette visuelle cliquable de l'import.

| Maquette | Écrans | Statut |
|---|---|---|
| `plan-refonte-jules.md` | 27 composants, 10 écrans | Validé (D-042) |
| `recherche-collaborateurs.md` | R-11 à R-19 | Validé (D-060) |
| `corrections-vues-export.md` | C-31 à C-44 | Validé (D-062) |
| `tableau-de-bord-manager.md` | TB-01 à TB-13 | Validé (D-068) |
| `absences.md` | A-01 à A-16 | Validé (D-051) |
| `accueil-collaborateur.md` | accueil enrichi | Validé (D-078) — non codé |
| `visuel-import/` | 12 planches cliquables | Livré (sources dans le dépôt) |
| `messages-tutoiement.md` | Lot de messages au tutoiement | **Proposé, non validé** (Q-TU-01 à 05) |

**Fichiers modifiés** : 8 fichiers dans `docs/maquettes/`, environ 3 500 lignes.

**Décisions** : D-042, D-060, D-062, D-068, D-078.

**Points ouverts** : le lot de messages au tutoiement. **Aucune maquette du module B ni du module C.**

**Nouvelles questions pour votre arbitrage** : tout le recadrage UX (menu, agenda, Jules, fusion des écrans, tableaux, slogan) : propositions en cours de production. Sa mission est étendue : il doit justifier chaque nouvel écran.

---

### developpeur — code

**Produit (sur `main`)** :

- **Import** : enregistrement réel des fiches, comptes de connexion, traitement des incohérences (accepter la conversion, corriger, rejeter), pré-chargement par workflow GitHub.
- **Recherche, liste et fiche collaborateur** ; **bascule de vue** (RH / manager / collaborateur) ; **export Excel** ; **corrections d'avertissements** d'un rapport d'import.
- **Absences et congés** complets : saisie, valideur unique, Maladie prise en compte, validation, refus motivé, annulation, délégation, agenda.
- **Tableau de bord manager**.
- **Accueil du collaborateur** : fil « Jules te rappelle » (PR n° 6).
- **Corrections de la recette de l'import** : ANO-001, 003, 004, 005, 006.
- **Robustesse** : message « La base n'est pas à jour » et requête de contrôle des migrations (PR n° 5).

**Fichiers** : environ 109 fichiers dans `src/` (10 000 lignes), 29 fichiers de tests (687 tests, tous verts à la dernière vérification), 8 migrations SQL.

**Décisions** : D-049 (clé serveur), D-050 (pré-chargement), D-064, D-070, D-072, D-073, D-074.

**Points ouverts** : l'**accueil enrichi et l'export .ics** (spécification validée) n'est **pas codé** : le développeur a été arrêté le 19/11 avant d'écrire une ligne, au nom de la règle « aucun code avant validation du recadrage ».

**Incident de la période** : un fichier de style (`globals.css`) a été emporté par erreur dans un commit de documentation et a cassé le déploiement de la branche ; corrigé le jour même.

**Nouvelles questions pour votre arbitrage** : l'**audit technique** des demandes du recadrage est en cours (ce qui est déjà corrigé, effort, risque).

---

### testeur-qa — recette

**Produit** :

| Recette | Ampleur | Résultat |
|---|---|---|
| Import et connexion, ronde 1 (en ligne sans connexion et en local) | 169 cas, 51 CSV piégés | Aucune anomalie bloquante ; 2 majeures (ANO-004, ANO-005), 4 mineures ; **toutes traitées** (D-072 à D-074) |
| Recherche, liste, fiche (en local) | 87 pas | Anomalies ANO-001 à 007, corrigées |
| Absences (en local) | 114 pas | 3 majeures et 6 mineures, corrigées (D-070) |

**Fichiers** : `docs/recette/`, 72 fichiers (dont 51 CSV de test, les plans, les procès-verbaux, `anomalies.md`, la check-list `a-jouer-par-l-equipe.md`).

**Points ouverts** : **la recette en ligne du GTA** (3 rôles, contournements de droits, URL modifiée, appel direct à l'API) **n'a pas été jouée par l'équipe** : elle demande des identifiants que les agents n'ont pas. Le tableau de bord manager et l'accueil du collaborateur n'ont pas encore de procès-verbal de recette ; l'export Excel n'est couvert que par la recette de la recherche et de la liste.

**Nouvelles questions pour votre arbitrage** : le risque que l'équipe a déjà vu pour la base de démonstration : chaque import de test laisse une trace non modifiable. Un second environnement de test serait plus sûr.

---

## 2. Tableau de synthèse

| Sujet | Terminé | En cours | Bloqué | Validation requise |
|---|---|---|---|---|
| Import CSV (code, anomalies de la recette locale) | ✅ | | | Recette en ligne |
| Connexion et rôles | ✅ | | | Recette en ligne |
| Recherche, liste, fiche collaborateur | ✅ | | | Recette en ligne |
| Bascule de vue, export Excel, corrections d'avertissements | ✅ | | | Recette en ligne |
| Absences et congés | ✅ (recette locale faite) | | | Recette en ligne |
| Tableau de bord manager | ✅ (code) | | | Recette (aucun procès-verbal) |
| Accueil du collaborateur, fil de rappels | ✅ (PR n° 6) | | | Recette en ligne |
| Contrôle des migrations et message « base à jour » | ✅ (PR n° 5, contrôle « OK » confirmé) | | | — |
| **Accueil enrichi et export agenda .ics** | Spécification ✅ | | **Code arrêté** (règle « aucun code avant validation du recadrage ») | Confirmer la compatibilité avec le recadrage (agenda, conseils de Jules) |
| **Recadrage UX, Product Owner et corrections demandées** | Rôle de Product Owner créé | **Analyses des 4 agents** | | **Vos arbitrages** |
| Lot de messages au tutoiement | | | | Validation (Q-TU-01 à 05) |
| **Module B recrutement** | Règles et droits écrits | | Mis après le GTA | Q-23, Q-24, Q-25 ; maquette à faire |
| **Module C entretiens et performance** | Processus proposé seulement | | Rien commencé | Règles, droits, maquette à produire |
| Recette en ligne du GTA | | | **À jouer par l'équipe** (identifiants) | Votre validation du GTA |
| Journal de prompts | 16 entrées (champs factuels) | | | **Les 4 champs d'analyse de chaque entrée sont à rédiger par l'équipe** |
| README, rapport de cadrage L1, rapport final L4 | | README tenu à jour | | Rapports à rédiger |
| Fonctions d'IA, stories, Google Agenda niveau 2, chatbot « Poser une question à Jules » | | | Suspendus (roadmap : `docs/roadmap.md`) | Choix de l'équipe |

## 3. Branches et PR

- **Fusionnées dans `main`** : PR n° 4 (socle GTA), n° 5 (contrôle des migrations), n° 6 (accueil du collaborateur).
- **Non fusionnés** (branche `claude/accueil-collaborateur`) : les règles, droits et maquette de l'accueil enrichi, le rôle de Product Owner, la roadmap, les demandes de recadrage, et les analyses en cours.

## 4. Organisation modifiée le 19/11/2026

- **Nouveau rôle : product-owner**, étape 0 du circuit, avant rh-metier (`.claude/agents/product-owner.md`, `CLAUDE.md` §6 et §7).
- **Circuit** : Product Owner → rh-metier → rgpd-securite → ux-ui → validation humaine → developpeur → testeur-qa.
- **Mission d'ux-ui étendue** : expérience inspirée des outils du quotidien, et justification de chaque nouvel écran (`.claude/agents/ux-ui.md`).
- **Règle ajoutée** : aucun code avant la validation humaine, y compris pour une petite correction demandée en phase d'analyse.
- **Roadmap** : « Poser une question à Jules » (chatbot RH sans IA) noté pour plus tard, sans développement (`docs/roadmap.md`).
