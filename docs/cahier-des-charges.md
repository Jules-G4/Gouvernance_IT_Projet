> **Note de conversion** — Ce fichier est la conversion en Markdown du document officiel `CDC_SIRH_M2-2026-2027.docx` (remis le 17/11/2026), conservé à côté : `docs/cahier-des-charges-source.docx`. Le contenu n’a pas été modifié ; seuls les encadrés ont été mis en forme de citations. **En cas de doute, le .docx fait foi.** Les écarts décidés par l’équipe sont consignés dans `docs/decisions.md`, pas dans ce fichier.

**MASTER 2 SIRH · PROJET ANNUEL 2026–2027**

**Cahier des Charges**

*Concevoir un SIRH spécialisé par Vibe Coding*

| **DURÉE** | **ÉQUIPES** | **DONNÉES** | **SOUTENANCE** |
|---|---|---|---|
| **8 semaines** | **3 à 4 étudiants** | **CSV fourni** | **13 janvier 2027** |

**EN UNE PHRASE**

Par équipes de 3 à 4, vous pilotez un assistant d’IA générative pour livrer, en 8 semaines, une application SIRH en ligne qui exploite un jeu de 100 collaborateurs fictifs : un **socle commun GTA** (temps et absences) et **un module métier spécialisé** au choix parmi cinq (Formation, Recrutement, Entretiens, Administration du personnel, Paie).

| **Jalon**                              | **Date**                                | **Livrable**                              |
|----------------------------------------|-----------------------------------------|-------------------------------------------|
| Lancement du projet                    | **Semaine du 16 novembre 2026**         | Constitution des équipes, choix du module |
| Point de suivi (unique)                | **Mardi 15 décembre 2026 — après-midi** | Avancement + questions                    |
| Envoi de tous les livrables par e-mail | **Dimanche 10 janvier 2027 — 23 h 59**  | L1 + L2 + L3 + L4                         |
| Soutenances                            | **Mercredi 13 janvier 2027**            | L5                                        |

*Document remis aux étudiants le 17 novembre 2026*

# Sommaire

**1.** Contexte & objectifs pédagogiques

**2.** Organisation du projet

**3.** Le vibe coding : définition, outils & bonnes pratiques

**4.** Le jeu de données CSV

**5.** Socle commun obligatoire — GTA

**6.** Module A — Gestion de la formation

**7.** Module B — Recrutement (ATS léger)

**8.** Module C — Entretiens & performance

**9.** Module D — Administration du personnel

**10.** Module E — Paie (simulation)

**11.** Exigences techniques & non fonctionnelles

**12.** Journal de prompts

**13.** Livrables & notation

**14.** Calendrier — 8 semaines

**15.** Soutenance du 13 janvier 2027

**A** Annexe A — Prompts de démarrage recommandés

**B** Annexe B — Check-list d’envoi des livrables

**C** Annexe C — Repères réglementaires & glossaire

# 1. Contexte & objectifs pédagogiques

Ce projet vous demande de **concevoir et faire développer un SIRH fonctionnel spécialisé** en pilotant un outil d’intelligence artificielle générative — pratique appelée **vibe coding**. Vous n’avez pas besoin de savoir programmer. Vous devez en revanche maîtriser votre domaine RH pour évaluer, corriger et guider ce que l’IA produit.

Le projet simule une situation professionnelle réelle : un **chef de projet SIRH** qui pilote un assistant IA pour livrer un outil fonctionnel à la DRH ou à la DSI, en respectant un cahier des charges, des délais et des règles métier.

## 1.1 Compétences évaluées

| **\#** | **Compétence**                                                                                   | **Comment elle est observée**                                                   |
|--------|--------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------|
| C1     | Traduire un besoin RH métier en spécifications exploitables par une IA (prompting fonctionnel)   | Qualité et progression des prompts dans le journal ; rapport de cadrage         |
| C2     | Importer et exploiter un jeu de données réel (CSV de collaborateurs)                             | Import fonctionnel, gestion des erreurs, données utilisées dans tous les écrans |
| C3     | Évaluer et critiquer le code produit : détecter les dérives, valider la cohérence métier, itérer | Rubrique « Problèmes identifiés » du journal ; tests de recette                 |
| C4     | Documenter une démarche de co-construction humain-IA reproductible en entreprise                 | Rapport final, README, soutenance                                               |
| C5     | Conduire un projet en équipe dans un délai contraint                                             | Respect des jalons, répartition des rôles, démonstration finale                 |

## 1.2 Ce que le projet n’est pas

- Un cours de programmation : personne ne vous demandera d’écrire du code à la main ni de l’expliquer ligne par ligne.

- Un concours de fonctionnalités : **une fonctionnalité qui marche et respecte le métier vaut mieux que trois fonctionnalités bancales**.

- Un logiciel conforme à la réglementation : les règles légales sont simplifiées et signalées comme telles (notamment en paie).

> **IMPORTANT — LA VALEUR AJOUTÉE, C’EST VOUS**
>
> L’IA génère le code. **Vous validez le métier.** Un projet où l’IA a tout produit sans analyse critique sera pénalisé. Votre valeur ajoutée réside dans la lecture critique, la reformulation des prompts et la validation fonctionnelle.

# 2. Organisation du projet

## 2.1 Équipes & attribution des modules

- Équipes de **3 à 4 étudiants**, constituées en semaine 1 (S1) et communiquées par e-mail à l’enseignant avant le vendredi 20 novembre 2026, avec le module choisi.

- Chaque équipe implémente **le socle GTA** (obligatoire) **et un seul module spécialisé** (A à E).

- Attribution des modules : **premier arrivé, premier servi**, avec au maximum deux équipes par module afin de garantir la diversité des soutenances.

- Un changement de module n’est plus possible après le point de suivi du 15 décembre 2026.

## 2.2 Rôles recommandés dans l’équipe

Les rôles ne sont pas exclusifs : tout le monde prompte et teste. Ils clarifient simplement qui est responsable de quoi.

| **Rôle**                  | **Responsabilités principales**                                                                      | **Livrable porté**         |
|---------------------------|------------------------------------------------------------------------------------------------------|----------------------------|
| Product Owner RH          | Garant des règles métier ; priorise les fonctionnalités ; tranche les questions fonctionnelles       | Rapport de cadrage (L1)    |
| Prompt lead               | Structure les prompts, maintient le « prompt de contexte » commun, gère l’outil IA et le déploiement | Application (L2)           |
| Responsable recette       | Rédige et exécute les scénarios de test avec les 3 rôles ; tient la liste des anomalies              | Plan de recette (dans L4)  |
| Responsable documentation | Tient le journal de prompts au fil de l’eau ; consolide le rapport final                             | Journal (L3), rapport (L4) |

## 2.3 Encadrement & point de suivi unique

Le projet est mené **en autonomie**. Il ne comporte **qu’un seul point de suivi** avec l’enseignant :

| **Élément**     | **Modalité**                                                                                                                                   |
|-----------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| **Date**        | **Mardi 15 décembre 2026, après-midi** (horaire de passage communiqué par e-mail)                                                              |
| **Format**      | 15 minutes par équipe : 5 min de démonstration de l’état actuel, 10 min de questions et de conseils                                            |
| **À présenter** | Socle GTA en cours (au minimum l’import CSV et la connexion), module choisi, premières dérives IA rencontrées, brouillon du rapport de cadrage |
| **Évaluation**  | Non noté : ce point sert à corriger la trajectoire avant la dernière ligne droite                                                              |

> **PRÉPAREZ CE RENDEZ-VOUS**
>
> C’est la **seule occasion** de faire valider vos choix avant la soutenance. Venez avec une application en ligne (même incomplète) et une liste de questions précises. Une équipe absente au point de suivi ne bénéficie d’aucun autre créneau.

- En dehors du point de suivi, les questions sont posées **par e-mail**. Toute question fonctionnelle est d’abord tranchée par le Product Owner RH de l’équipe ; la décision prise est consignée dans le rapport.

- Les difficultés bloquantes (outil inaccessible, déploiement impossible, membre absent) doivent être **signalées par e-mail dès qu’elles surviennent**, et non le jour de la soutenance.

# 3. Le vibe coding : définition, outils & bonnes pratiques

Le vibe coding consiste à **décrire un comportement souhaité à un assistant IA et à itérer** jusqu’à obtenir une application exploitable, sans écrire soi-même le code. Le rôle humain se déplace de l’écriture du code vers la spécification, le test et la décision.

## 3.1 Outils autorisés : quelques idées de solutions

Il existe trois grandes familles d’outils, souvent **complémentaires** : un assistant conversationnel pour réfléchir et rédiger les spécifications, un générateur d’applications pour produire et déployer l’application, et éventuellement un éditeur de code assisté pour les équipes plus techniques. Les offres évoluent vite : **vérifiez les quotas gratuits et les offres étudiantes** avant de choisir.

### Famille 1 — Assistants conversationnels (réfléchir, spécifier, relire, déboguer)

| **Outil**                     | **Éditeur**         | **Intérêt pour le projet**                                                                                                        |
|-------------------------------|---------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| **Claude**                    | Anthropic           | Prompts longs et complexes, rédaction de règles métier, relecture critique du code, artefacts interactifs pour maquetter un écran |
| **ChatGPT**                   | OpenAI              | Génération et explication de code, analyse de messages d’erreur, création du jeu de données de test                               |
| **Gemini**                    | Google              | Très long contexte : utile pour coller tout le code de l’application et demander une revue d’ensemble                             |
| **Mistral Vibe (ex-Le Chat)** | Mistral AI (France) | Alternative européenne, mode « code » pour les tâches de développement                                                            |
| **Microsoft Copilot**         | Microsoft           | Souvent accessible via le compte de l’établissement (Microsoft 365)                                                               |

### Famille 2 — Générateurs d’applications (recommandés pour des profils non-développeurs)

Vous décrivez l’application en langage naturel ; l’outil génère le code, la base de données et propose une **mise en ligne en un clic**. C’est le point de départ le plus simple pour ce projet.

| **Outil**                         | **Points forts**                                                                                                                                 | **À savoir**                                                                                       |
|-----------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| **Lovable**                       | Le plus accessible aux non-développeurs ; base de données et authentification via Supabase intégrées ; publication en un clic                    | Crédits gratuits quotidiens limités : répartissez l’usage dans l’équipe                            |
| **Bolt.new**                      | Environnement de développement complet dans le navigateur ; hébergement inclus ; offre gratuite généreuse                                        | Interface un peu plus technique                                                                    |
| **Google AI Studio (mode Build)** | Génère une application complète avec Gemini ; intégration Firebase (base de données Firestore + authentification) ; déploiement sur Google Cloud | L’authentification par défaut repose sur les comptes Google : prévoir l’email + mot de passe exigé |
| **Replit Agent**                  | Agent qui planifie, code, teste et héberge ; base de données intégrée                                                                            | Quotas gratuits limités                                                                            |
| **v0 (Vercel)**                   | Excellente qualité d’interface ; déploiement natif sur Vercel                                                                                    | Orienté interface : la partie données demande plus de prompts                                      |
| **Base44**                        | Applications métier avec base de données, rôles et authentification intégrés                                                                     | Hébergement propriétaire : export du code plus limité                                              |

### Famille 3 — Éditeurs et agents de code (équipes à l’aise avec un environnement de développement)

| **Outil**                        | **Usage**                                                                                       | **À savoir**                                                     |
|----------------------------------|-------------------------------------------------------------------------------------------------|------------------------------------------------------------------|
| **Cursor**                       | Éditeur de code avec IA intégrée : modifications sur plusieurs fichiers à partir d’une consigne | Nécessite d’installer un environnement local                     |
| **GitHub Copilot**               | Assistant IA dans VS Code ; mode agent                                                          | Accès gratuit pour les étudiants vérifiés via GitHub Education   |
| **Claude Code / OpenAI Codex**   | Agents de code capables de construire et modifier une application à partir d’instructions       | Abonnement payant en général ; à réserver aux profils techniques |
| **Google Antigravity, Windsurf** | Éditeurs « agentiques » : l’agent planifie et exécute les tâches                                | Courbe d’apprentissage plus forte                                |

### Briques complémentaires (non IA, souvent proposées par les outils ci-dessus)

| **Besoin**                             | **Solutions courantes**                                                         |
|----------------------------------------|---------------------------------------------------------------------------------|
| **Base de données & authentification** | Supabase, Firebase, SQLite                                                      |
| **Hébergement / URL publique**         | Vercel, Netlify, Render, Railway, ou l’hébergement intégré du générateur        |
| **Sauvegarde & versions**              | GitHub (la plupart des générateurs permettent d’y exporter le projet)           |
| **Génération de PDF**                  | Bibliothèques jsPDF ou pdfmake, ou impression navigateur « Enregistrer en PDF » |

### Trois combinaisons qui fonctionnent bien

| **Parcours**              | **Combinaison**                                                                                                                            | **Pour qui ?**                                  |
|---------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------|
| **A — 100 % sans code**   | Claude ou ChatGPT pour rédiger les spécifications et les prompts → Lovable ou Bolt.new pour générer et publier → Supabase pour les données | Équipe sans aucune expérience de développement  |
| **B — Écosystème Google** | Gemini pour spécifier → Google AI Studio (mode Build) → Firebase pour les données et la connexion                                          | Équipe déjà à l’aise avec les outils Google     |
| **C — Profil technique**  | Cursor ou GitHub Copilot → application Next.js + SQLite ou Supabase → GitHub + Vercel                                                      | Au moins un membre habitué à un éditeur de code |

> **CONSEIL**
>
> Choisissez **un générateur principal** dès la semaine 1 et tenez-vous-y : changer d’outil en cours de projet oblige presque toujours à tout reconstruire. Utilisez en revanche librement plusieurs assistants conversationnels pour comparer les réponses et relire le code.

Tout outil d’IA peut être utilisé **à condition d’être déclaré dans le journal de prompts** (outil et, si possible, modèle utilisé).

## 3.2 Le prompt métier

> **BON PROMPT**
>
> « Je travaille sur un SIRH pour une PME de 100 salariés. J’ai un fichier CSV avec les colonnes suivantes : id_collaborateur, nom, prenom, code_service, type_contrat, solde_cp. Je veux une page qui affiche la liste des collaborateurs filtrée par service, avec leur solde de congés. Quand je clique sur un nom, j’accède à sa fiche détaillée. »

> **MAUVAIS PROMPT**
>
> « Fais-moi une appli RH avec une liste d’employés »

La différence : le bon prompt **ancre la demande dans le contexte métier réel** (entreprise, données disponibles, comportements attendus). Plus votre prompt est précis et métier, plus le code produit sera pertinent et moins vous aurez à corriger.

## 3.3 Anatomie d’un prompt efficace

| **Élément**           | **Question à se poser**                             | **Exemple**                                                             |
|-----------------------|-----------------------------------------------------|-------------------------------------------------------------------------|
| Contexte              | Quelle entreprise, quelle application existe déjà ? | « Mon SIRH est une app Next.js avec SQLite, déjà déployée sur Vercel… » |
| Données               | Quelles colonnes, quels formats ?                   | « date_embauche au format YYYY-MM-DD »                                  |
| Utilisateur           | Quel rôle voit l’écran ?                            | « Seul un MANAGER voit les demandes de son équipe »                     |
| Comportement          | Que se passe-t-il quand… ?                          | « Si le solde est insuffisant, afficher une alerte et bloquer l’envoi » |
| Règle métier          | Quel calcul, quel seuil ?                           | « Durée en jours ouvrés, hors samedi, dimanche et jours fériés »        |
| Critère d’acceptation | Comment saurai-je que c’est bon ?                   | « Je dois pouvoir tester avec le compte s.martin@ent.fr »               |

## 3.4 Bonnes pratiques de travail

1.  **Une fonctionnalité par prompt.** Les demandes « tout-en-un » produisent du code fragile et difficile à corriger.

2.  **Maintenez un prompt de contexte** (stack, structure des données, rôles) que vous recollez au début de chaque nouvelle conversation.

3.  **Versionnez** : sauvegardez une version fonctionnelle (GitHub, export du projet) avant chaque modification importante, pour pouvoir revenir en arrière.

4.  **Testez systématiquement avec les trois rôles** (RH_ADMIN, MANAGER, COLLABORATEUR) après chaque évolution.

5.  **Quand l’IA tourne en rond** (même erreur trois fois), changez d’angle : décrivez le symptôme observé plutôt que la solution, ou repartez d’une version saine.

6.  **N’utilisez jamais de données personnelles réelles** : seul le CSV fictif fourni est autorisé, y compris dans les prompts.

# 4. Le jeu de données CSV

L’enseignant fournit à chaque équipe un fichier CSV généré par IA représentant **80 à 120 collaborateurs fictifs** d’une entreprise de taille intermédiaire. Ce fichier est la colonne vertébrale de votre application : votre SIRH doit l’importer, l’afficher et le manipuler.

| **Encodage** | **Séparateur** | **En-têtes** | **Volume**   | **Mot de passe de démo**                                                 |
|--------------|----------------|--------------|--------------|--------------------------------------------------------------------------|
| UTF-8        | Virgule ( , )  | Ligne 1      | ≈ 100 lignes | Commun à tous les comptes, défini par l’équipe et indiqué dans le README |

## 4.1 Schéma complet des colonnes

| **Colonne**           | **Type** | **Valeurs / format**                       | **Description**                                        | **Statut** |
|-----------------------|----------|--------------------------------------------|--------------------------------------------------------|------------|
| id_collaborateur      | Entier   | 1001, 1042…                                | Identifiant unique. Clé primaire de toutes les tables. | **REQ**    |
| nom                   | Texte    | MARTIN, DUBOIS                             | Nom de famille en majuscules.                          | **REQ**    |
| prenom                | Texte    | Sophie, Marc                               | Prénom.                                                | **REQ**    |
| email                 | Texte    | s.martin@ent.fr                            | Email professionnel (sert d’identifiant de connexion). | **REQ**    |
| date_naissance        | Date     | YYYY-MM-DD                                 | Ex. : 1988-04-23                                       | **REQ**    |
| date_embauche         | Date     | YYYY-MM-DD                                 | Ex. : 2015-09-01                                       | **REQ**    |
| type_contrat          | Enum     | CDI / CDD / Alternance / Stage / Freelance | Type de contrat de travail.                            | **REQ**    |
| code_service          | Texte    | RH, IT, COMPTA, VENTES, LOG                | Code du département.                                   | **REQ**    |
| intitule_poste        | Texte    | Chargée de recrutement                     | Libellé du poste occupé.                               | **REQ**    |
| niveau_classification | Texte    | TAM N2, Cadre, Employé N3                  | Niveau conventionnel.                                  | **REQ**    |
| salaire_brut_mensuel  | Décimal  | 3200.00                                    | En euros, deux décimales.                              | **REQ**    |
| taux_temps_travail    | Décimal  | 1.0 = 100 %, 0.8 = 80 %                    | Proportion du temps plein.                             | **REQ**    |
| solde_cp              | Décimal  | 12.5                                       | Solde de congés payés en jours.                        | **REQ**    |
| solde_rtt             | Décimal  | 3.0                                        | Solde de RTT en jours.                                 | **REQ**    |
| id_manager            | Entier   | 1010 (vide si DG)                          | id_collaborateur du manager direct.                    | **REQ**    |
| profil_acces          | Enum     | RH_ADMIN / MANAGER / COLLABORATEUR         | Rôle dans l’application.                               | **REQ**    |
| niveau_formation      | Texte    | Bac+5, Bac+3                               | Dernier diplôme obtenu.                                | **OPT**    |
| competences_cles      | Texte    | Excel\|SIRH\|Paie                          | Compétences séparées par « \| ».                       | **OPT**    |
| date_fin_contrat      | Date     | YYYY-MM-DD ou vide                         | Renseignée pour CDD et stages uniquement.              | **OPT**    |

## 4.2 Règles de validation à l’import

L’import doit appliquer au minimum les contrôles suivants. Chaque anomalie est **affichée à l’utilisateur** avec le numéro de ligne, la colonne et la raison.

| **Contrôle**                    | **Exemple d’anomalie**                                    | **Comportement attendu**                          |
|---------------------------------|-----------------------------------------------------------|---------------------------------------------------|
| Colonnes obligatoires présentes | Colonne « email » absente de l’en-tête                    | Import refusé, message explicite                  |
| Valeur obligatoire renseignée   | Ligne 37 : nom vide                                       | Ligne rejetée, les autres importées               |
| Format de date valide           | 2015-13-01, 01/09/2015                                    | Ligne rejetée avec la valeur fautive              |
| Valeurs d’énumération           | type_contrat = « Interim »                                | Ligne rejetée, valeurs autorisées rappelées       |
| Unicité                         | Deux lignes avec id_collaborateur = 1042 ou le même email | Seconde occurrence rejetée                        |
| Cohérence hiérarchique          | id_manager = 9999 (inexistant)                            | Avertissement, collaborateur importé sans manager |
| Cohérence contractuelle         | CDD sans date_fin_contrat                                 | Avertissement (non bloquant)                      |
| Encodage                        | Accents mal affichés (Ã©)                                 | Lecture forcée en UTF-8                           |

> **CONTRAINTE D’IMPORT OBLIGATOIRE**
>
> Votre application **DOIT** permettre d’importer le CSV via l’interface (bouton d’import ou chargement au démarrage). Elle doit gérer les erreurs — lignes malformées, valeurs manquantes, dates invalides — et les afficher de façon compréhensible. Un **rapport d’import** (lignes importées / rejetées / avertissements) est attendu.

# 5. Socle commun obligatoire — GTA

Toutes les équipes implémentent le module **GTA (Gestion des Temps & Activités)**. Ce socle représente **6 points sur 20** et constitue un **prérequis à toute démonstration** en soutenance.

## 5.1 Authentification & rôles

L’application propose un système de connexion (email + mot de passe). Le rôle de chaque utilisateur est défini par la colonne **profil_acces** du CSV.

| **Rôle**          | **Droits d’accès**                                                                                    | **Données visibles**         |
|-------------------|-------------------------------------------------------------------------------------------------------|------------------------------|
| **RH_ADMIN**      | Accès complet : tous les collaborateurs, toutes les saisies, toutes les statistiques, import CSV      | Toute l’entreprise           |
| **MANAGER**       | Visualise son équipe (collaborateurs dont il est id_manager). Valide ou refuse les demandes d’absence | Son équipe + sa propre fiche |
| **COLLABORATEUR** | Visualise sa propre fiche. Saisit ses demandes d’absence. Consulte ses soldes                         | Sa propre fiche uniquement   |

> **POINT DE VIGILANCE**
>
> Le contrôle des droits doit être effectif **côté serveur**, pas seulement en masquant des boutons : un COLLABORATEUR qui saisit l’adresse d’une autre fiche dans son navigateur ne doit pas pouvoir la consulter. Testez-le explicitement.

## 5.2 Liste & fiche collaborateur

- Affichage paginé de tous les collaborateurs (rôle RH_ADMIN).

- Filtres : par service (code_service), par type de contrat, par rôle.

- Barre de recherche par nom / prénom.

- Clic sur un collaborateur → fiche individuelle complète.

- La fiche affiche tous les champs du CSV de façon lisible (ancienneté et âge **calculés**).

- Le manager direct est affiché avec son nom (résolu via id_manager), avec lien vers sa fiche.

## 5.3 Gestion des absences & congés

- Formulaire de déclaration : type (CP, RTT, Maladie, Absence non rémunérée, Autre), date de début, date de fin, demi-journée éventuelle, commentaire.

- Calcul automatique de la durée en **jours ouvrés** (hors week-ends et jours fériés français).

- Déduction automatique du solde CP ou RTT correspondant **à la validation** (et non à la saisie).

- Workflow : COLLABORATEUR soumet → MANAGER valide ou refuse (motif obligatoire si refus) → solde mis à jour.

- Statuts de la demande : Brouillon / En attente / Validée / Refusée / Annulée.

- Historique des absences par collaborateur (12 derniers mois).

- Alerte si le solde est insuffisant pour la demande ; détection des chevauchements avec une absence existante.

> **SIMPLIFICATION ASSUMÉE**
>
> En droit français, les congés payés s’acquièrent à raison de 2,5 jours **ouvrables** par mois (C. trav., art. L3141-3). Pour ce projet, le décompte en **jours ouvrés** est accepté, à condition d’être indiqué dans le README et le rapport.

## 5.4 Tableau de bord manager

- Vue hebdomadaire des absences de l’équipe (« qui est absent cette semaine ? »).

- Indicateur : nombre de jours d’absence par collaborateur sur le mois en cours.

- Demandes en attente de validation : liste avec boutons **Valider / Refuser**.

- Solde moyen de l’équipe (CP et RTT).

## 5.5 Scénario de recette minimal (à démontrer en soutenance)

| **\#** | **Action**                                             | **Résultat attendu**                                     |
|--------|--------------------------------------------------------|----------------------------------------------------------|
| 1      | RH_ADMIN importe le CSV fourni                         | Rapport d’import affiché ; liste paginée visible         |
| 2      | Un COLLABORATEUR se connecte et pose 3 jours de CP     | Durée calculée ; demande « En attente » ; solde inchangé |
| 3      | Son MANAGER se connecte                                | La demande apparaît dans son tableau de bord             |
| 4      | Le MANAGER valide                                      | Solde CP du collaborateur diminué de 3 jours             |
| 5      | Le COLLABORATEUR tente d’ouvrir la fiche d’un collègue | Accès refusé                                             |

# 6. Module A — Gestion de la formation

> **CONTEXTE MÉTIER — MODULE A**
>
> La DRH veut piloter le plan de développement des compétences, suivre les obligations légales de formation et produire le bilan formation annuel sans Excel.
>
> **Colonnes CSV exploitées :** niveau_formation, competences_cles, code_service, intitule_poste, type_contrat
>
> **Niveau de difficulté estimé :** Intermédiaire

## 6.1 Catalogue de formations

L’administrateur RH crée et gère un catalogue de formations internes et externes.

- Fiche formation : intitulé, objectifs pédagogiques, durée (heures), coût unitaire, organisme, modalité (présentiel / distanciel / mixte), domaine (Informatique, Sécurité, Management, Juridique, Technique métier…).

- Statut : Planifiée / En cours / Terminée / Annulée.

- Chaque formation peut avoir plusieurs **sessions**, chacune avec une date, un lieu et un nombre de places limité.

- Recherche et filtrage du catalogue par domaine, modalité, organisme, durée.

- Liste exportable au format CSV.

## 6.2 Plan de formation & inscriptions

- Un collaborateur ou son manager soumet une demande d’inscription à une session.

- Validation en deux étapes : **Manager valide → RH confirme**.

- Motif obligatoire en cas de refus.

- Contrôle automatique des places disponibles ; liste d’attente si la session est complète (bonus).

- Liste des inscriptions confirmées par formation et par session.

- Annulation possible avec motif, jusqu’à 7 jours avant la session.

## 6.3 Suivi des habilitations obligatoires

Certaines formations sont obligatoires (SST, CACES, habilitation électrique, sensibilisation RGPD…). Le module gère leur suivi et leur renouvellement.

- Paramétrage : nom, durée de validité (mois), population concernée (par service ou poste).

- Pour chaque collaborateur concerné : date d’obtention, **date d’expiration calculée automatiquement**.

- Tableau de bord filtrable par service, habilitation et statut : **Valide** (vert) / **À renouveler sous 3 mois** (orange) / **Expirée** (rouge).

- Alertes affichées dès la connexion : habilitations expirant dans les 90 prochains jours.

- RH_ADMIN voit toutes les habilitations ; MANAGER uniquement celles de son équipe.

## 6.4 Bilan formation annuel

- Indicateurs de l’année : nombre de formations, heures totales, budget engagé, **taux d’accès à la formation** (% de collaborateurs ayant suivi au moins une formation).

- Répartitions par domaine, par service et par type de contrat (graphiques).

- Export PDF du bilan (rapport de 1 à 2 pages).

## 6.5 Historique individuel de formation

- Depuis la fiche collaborateur : historique de toutes les formations suivies (date, durée, organisme, domaine, coût).

- Total d’heures de formation sur les 3 dernières années.

- Comparaison avec competences_cles pour identifier les **écarts de compétences**.

### Scénario de démonstration attendu

| **\#** | **Étape de démonstration**                                                                                           |
|--------|----------------------------------------------------------------------------------------------------------------------|
| 1      | Le RH_ADMIN crée une formation « Excel avancé » avec une session de 8 places.                                        |
| 2      | Un COLLABORATEUR demande à s’inscrire ; son MANAGER valide ; le RH confirme ; le nombre de places restantes diminue. |
| 3      | Le MANAGER se connecte et voit l’alerte d’une habilitation SST expirant dans moins de 90 jours.                      |
| 4      | Le RH_ADMIN génère le bilan annuel en PDF.                                                                           |

> **CRITÈRE DE QUALITÉ ATTENDU**
>
> Le bilan PDF doit être lisible par un DRH sans reformatage. Les alertes d’habilitation doivent être visibles dès la connexion pour les rôles MANAGER et RH_ADMIN.

# 7. Module B — Recrutement (ATS léger)

> **CONTEXTE MÉTIER — MODULE B**
>
> La RH veut centraliser les candidatures, piloter le processus de la publication de l’offre à l’intégration, et éviter les pertes d’information entre la RH et les managers.
>
> **Colonnes CSV exploitées :** intitule_poste, code_service, niveau_classification, competences_cles, id_manager
>
> **Niveau de difficulté estimé :** Intermédiaire à avancé (Kanban)

## 7.1 Gestion des offres d’emploi

- Création d’une offre : intitulé, service, type de contrat, niveau de classification cible, dates de publication et de clôture, description du poste, profil recherché, compétences souhaitées.

- Statut : Brouillon / Publiée / Pourvue / Annulée.

- Chaque offre est rattachée à un MANAGER qui suit les candidatures.

- Liste des offres actives visible par tous les rôles.

- Tableau de bord RH : offres actives, candidatures reçues par offre.

## 7.2 Pipeline candidats (Kanban)

Le cœur du module est un **tableau Kanban** représentant l’avancement des candidatures pour une offre donnée.

- Colonnes fixes : **Nouveau → Présélectionné → Entretien planifié → Offre envoyée → Intégré / Refusé**.

- Chaque carte affiche : nom, prénom, date de candidature, source (LinkedIn, Indeed, candidature spontanée, cooptation…).

- Glisser-déposer entre colonnes (ou boutons de déplacement à défaut).

- Motif de refus obligatoire lors du passage en colonne Refusé.

- Historique horodaté des mouvements pour chaque candidat.

## 7.3 Fiche candidat

- Informations : nom, prénom, email, téléphone, source.

- CV joint (upload PDF ou lien URL).

- Compétences déclarées (liste libre).

- **Comparatif automatique** entre les compétences du candidat et les competences_cles des collaborateurs occupant le poste cible.

- Notes d’entretien horodatées, visibles uniquement par RH_ADMIN et le MANAGER responsable.

- Historique complet des étapes franchies avec dates.

> **DONNÉES DES CANDIDATS**
>
> Les candidats sont des personnes fictives créées par l’équipe. Prévoyez néanmoins une **durée de conservation** affichée (par ex. 2 ans pour un candidat non retenu, durée recommandée par la CNIL) : ce détail est valorisé en soutenance.

## 7.4 Planification des entretiens

- Bouton « Planifier un entretien » depuis la fiche candidat.

- Formulaire : type (téléphonique, visio, présentiel), date, heure, durée, interlocuteur(s) choisis parmi les collaborateurs du CSV.

- Calendrier hebdomadaire ou mensuel des entretiens.

- Rappel dans le tableau de bord : entretiens des 7 prochains jours.

## 7.5 Onboarding & intégration

- Passage en statut Intégré → **génération automatique d’une fiche d’onboarding**.

- Contenu : accueil RH, remise du matériel, accès informatiques, présentation de l’équipe, formation d’intégration, fin de période d’essai.

- Checklist d’intégration que le MANAGER coche au fur et à mesure.

- Export PDF de la fiche d’onboarding.

## 7.6 Statistiques de recrutement

- Délai moyen de recrutement (publication → intégration) par poste et par service.

- Taux de conversion par étape du Kanban.

- Répartition des sources de candidature.

- Nombre de recrutements par mois sur l’année en cours.

### Scénario de démonstration attendu

| **\#** | **Étape de démonstration**                                                                                      |
|--------|-----------------------------------------------------------------------------------------------------------------|
| 1      | Le RH_ADMIN publie une offre « Chargé(e) de paie » rattachée à un MANAGER.                                      |
| 2      | Trois candidats sont ajoutés ; l’un est déplacé jusqu’à « Entretien planifié » avec un entretien au calendrier. |
| 3      | Un candidat est refusé : le motif est exigé.                                                                    |
| 4      | Un candidat passe en « Intégré » : la fiche d’onboarding est générée et exportée en PDF.                        |

> **CRITÈRE DE QUALITÉ ATTENDU**
>
> Le Kanban doit être utilisable sans formation par un MANAGER. La fiche d’onboarding exportée en PDF doit être directement utilisable le jour J.

# 8. Module C — Entretiens & performance

> **CONTEXTE MÉTIER — MODULE C**
>
> La DRH veut digitaliser la campagne d’entretiens, garantir que tous les collaborateurs en bénéficient, et disposer d’un outil de pilotage de la performance sans Excel ni papier.
>
> **Colonnes CSV exploitées :** id_collaborateur, id_manager, niveau_classification, competences_cles, date_embauche
>
> **Niveau de difficulté estimé :** Intermédiaire à avancé (workflow)

> **REPÈRE RÉGLEMENTAIRE**
>
> Depuis le 26 octobre 2025, l’entretien professionnel est remplacé par l’**entretien de parcours professionnel** : dans l’année suivant l’embauche, puis **tous les 4 ans**, avec un état des lieux récapitulatif **tous les 8 ans** (C. trav., art. L6315-1, issu de la loi n° 2025-989 du 24 octobre 2025). L’entretien annuel d’évaluation, lui, n’est pas obligatoire mais reste une pratique répandue.

## 8.1 Campagnes d’entretiens

- Le RH_ADMIN crée une campagne : nom (ex. « Entretien annuel 2027 »), type (**annuel d’évaluation / parcours professionnel / mi-année**), dates de début et de clôture, population (tous / par service / par type de contrat).

- Génération automatique de la liste des entretiens : un par collaborateur de la population cible, avec son id_manager comme évaluateur.

- Pour une campagne « parcours professionnel » : signalement des collaborateurs dont l’entretien est dû (1re année d’ancienneté ou dernier entretien de plus de 4 ans) — bonus.

- Tableau de bord de suivi : % d’entretiens complétés, liste des retardataires.

- Relance visuelle dans l’interface des MANAGERs concernés.

## 8.2 Formulaire d’entretien

Le formulaire est rempli par le MANAGER (évaluateur) et complété par le COLLABORATEUR.

| **Section**              | **Contenu**                                                                       | **Rédacteur** |
|--------------------------|-----------------------------------------------------------------------------------|---------------|
| 1 — Bilan de l’année     | Texte libre manager + texte libre collaborateur                                   | Les deux      |
| 2 — Compétences          | Compétences issues de competences_cles + note de 1 à 5 + commentaire              | Manager       |
| 3 — Objectifs N+1        | 3 à 5 objectifs : indicateur, échéance, poids en % (**somme = 100 %**, contrôlée) | Manager       |
| 4 — Souhaits d’évolution | Mobilité, formation souhaitée, évolution de poste                                 | Collaborateur |
| 5 — Évaluation globale   | Insuffisant / À améliorer / Atteint / Dépasse les attentes / Exceptionnel         | Manager       |

- Statut du formulaire : Brouillon / En cours / Soumis / Signé.

## 8.3 Workflow de validation & signature

- Le MANAGER remplit puis soumet → le COLLABORATEUR reçoit une notification dans l’interface.

- Le COLLABORATEUR ajoute ses commentaires, sans pouvoir modifier les évaluations du manager.

- Double validation : « Vu et pris connaissance » par le collaborateur + « Finalisé » par le manager.

- Une fois les deux validations effectuées, le formulaire passe en **Signé** et devient non modifiable.

- Export PDF du formulaire signé.

## 8.4 Suivi des objectifs en cours d’année

- Depuis la fiche collaborateur : objectifs fixés lors du dernier entretien.

- Pour chaque objectif : statut (Non démarré / En cours / Atteint / Non atteint), commentaire, date de mise à jour.

- MANAGER et COLLABORATEUR peuvent mettre à jour le statut ; historique des mises à jour.

- Tableau de bord MANAGER : synthèse des objectifs de l’équipe par statut.

## 8.5 Historique & matrice 9-box

- Accès aux 3 derniers entretiens par collaborateur avec comparaison des notes globales.

- Matrice 9-box : axe X = performance (note globale), axe Y = potentiel (défini par le RH_ADMIN, échelle de 1 à 3).

- Affichage des initiales ou prénoms dans chaque case ; filtre par service.

- **Non accessible aux COLLABORATEURs** (confidentiel RH / management).

### Scénario de démonstration attendu

| **\#** | **Étape de démonstration**                                                                          |
|--------|-----------------------------------------------------------------------------------------------------|
| 1      | Le RH_ADMIN lance la campagne « Entretien annuel 2027 » pour le service VENTES.                     |
| 2      | Un MANAGER remplit l’entretien d’un collaborateur ; la somme des poids des objectifs est contrôlée. |
| 3      | Le COLLABORATEUR commente et valide ; le formulaire passe en « Signé » et devient non modifiable.   |
| 4      | Le RH_ADMIN affiche la matrice 9-box ; un COLLABORATEUR n’y a pas accès.                            |

> **CRITÈRE DE QUALITÉ ATTENDU**
>
> Un MANAGER doit pouvoir compléter un entretien complet sans quitter l’interface. L’export PDF doit avoir la forme d’un document officiel signable.

# 9. Module D — Administration du personnel

> **CONTEXTE MÉTIER — MODULE D**
>
> La RH veut dématérialiser les dossiers salariés, automatiser les alertes contractuelles et produire des documents administratifs sans saisie répétitive.
>
> **Colonnes CSV exploitées :** l’ensemble des colonnes, notamment date_fin_contrat, date_embauche, id_manager, type_contrat, niveau_classification
>
> **Niveau de difficulté estimé :** Intermédiaire

## 9.1 Dossier salarié & GED

- Dossier numérique complet par collaborateur, affichant toutes les informations du CSV de façon structurée.

- Onglet Documents : upload de fichiers (contrat, avenants, attestations, justificatifs) avec type et date.

- Documents listés par catégorie avec date d’ajout et nom du fichier.

- Ajout réservé à RH_ADMIN et au MANAGER (pour son équipe) ; le COLLABORATEUR consulte ses propres documents.

## 9.2 Alertes & échéances contractuelles

C’est la **fonctionnalité centrale** du module : l’application calcule et affiche automatiquement des alertes à partir des dates du CSV.

| **Alerte**                                     | **Règle de calcul**                                                                      | **Seuils**           |
|------------------------------------------------|------------------------------------------------------------------------------------------|----------------------|
| Fin de CDD ou de stage                         | date_fin_contrat                                                                         | J-60, J-30, J-15     |
| Fin de période d’essai (CDI)                   | date_embauche + 2 mois (employé), 3 mois (TAM), 4 mois (cadre) — C. trav., art. L1221-19 | J-15, J-7            |
| Anniversaire d’ancienneté                      | date_embauche                                                                            | 1, 5, 10, 15, 20 ans |
| Entretien de parcours professionnel dû (bonus) | 1re année puis tous les 4 ans                                                            | J-60                 |

- Centre de notifications : toutes les alertes actives, filtrables par type et par urgence (**rouge \< 15 j**, **orange \< 30 j**, **vert \< 60 j**).

- Un MANAGER ne voit que les alertes de son équipe ; le RH_ADMIN voit toutes les alertes.

## 9.3 Génération de documents types

- Attestation d’emploi (PDF) pré-remplie avec les données du CSV.

- Attestation de salaire, avec salaire_brut_mensuel.

- Avenant au contrat (modèle) pré-rempli : nom, poste, service.

- Lettre de convocation à entretien préalable à sanction disciplinaire (modèle pré-rempli, cf. C. trav., art. L1332-2).

- Archivage automatique des documents générés dans le dossier du salarié.

## 9.4 Organigramme dynamique

- Hiérarchie construite à partir de la relation id_manager → id_collaborateur.

- Affichage en arbre ou en tableau imbriqué ; chaque nœud affiche prénom, nom, intitule_poste, code_service.

- Clic sur un nœud → fiche du collaborateur ; filtre par service.

## 9.5 Tableau de bord effectifs & RH analytics

- Effectif total et répartition par type de contrat.

- Pyramide des âges (tranches de 5 ans) et répartition par service.

- Ancienneté moyenne par service et par niveau de classification.

- Taux de contrats précaires (CDD + Stage + Alternance) sur le total.

- Export PDF du tableau de bord.

## 9.6 Suivi des visites médicales

- Par collaborateur : date de la dernière visite (saisie manuelle), type (embauche / périodique / reprise), prochaine échéance calculée — **5 ans maximum** pour la visite d’information et de prévention périodique (C. trav., art. R4624-16).

- Tableau de bord des visites à planifier dans les 90 jours ; export de la liste pour le service de prévention et de santé au travail.

### Scénario de démonstration attendu

| **\#** | **Étape de démonstration**                                                                          |
|--------|-----------------------------------------------------------------------------------------------------|
| 1      | Le RH_ADMIN se connecte : les alertes rouges (fin de CDD sous 15 jours) apparaissent immédiatement. |
| 2      | Il génère une attestation d’emploi en PDF, qui est archivée dans le dossier.                        |
| 3      | L’organigramme est affiché puis filtré sur le service IT ; un clic ouvre une fiche.                 |
| 4      | Un MANAGER ne voit que les alertes de son équipe.                                                   |

> **CRITÈRE DE QUALITÉ ATTENDU**
>
> Les alertes doivent être visibles dès la connexion avec un code couleur clair. L’organigramme doit rester lisible pour une entreprise de 100 personnes.

# 10. Module E — Paie (simulation)

> **CONTEXTE MÉTIER — MODULE E**
>
> La RH veut simuler des bulletins simplifiés, préparer les variables mensuelles et suivre l’évolution de la masse salariale sans logiciel de paie complet.
>
> **Colonnes CSV exploitées :** salaire_brut_mensuel, taux_temps_travail, type_contrat, code_service, niveau_classification, date_embauche
>
> **Niveau de difficulté estimé :** Avancé (calculs)

> **ATTENTION — SIMPLIFICATION RÉGLEMENTAIRE**
>
> Il s’agit d’une **simulation pédagogique**. Les cotisations sont forfaitaires et non conformes à la législation. L’objectif est de reproduire la **structure** d’un bulletin, pas de produire un logiciel de paie. Chaque bulletin généré doit porter la mention « Document fictif — simulation pédagogique ».

## 10.1 Paramétrage des éléments de paie

- Taux de cotisations forfaitaires configurables : part salariale (≈ 22 % du brut) et part patronale (≈ 42 % du brut).

- Éléments fixes : titre-restaurant (valeur faciale, part employeur), mutuelle (part salariale mensuelle).

- Éléments variables récurrents : prime d’ancienneté (par paliers d’années), indemnité de transport forfaitaire.

- Paramétrage global (identique pour tous les collaborateurs dans cette version).

## 10.2 Préparation des variables mensuelles

- Le RH_ADMIN ouvre une période de paie (mois + année).

- Saisie par collaborateur : heures supplémentaires (nombre + taux), prime ponctuelle (montant + libellé), jours d’absence non rémunérée.

- Saisie en tableau : une ligne par collaborateur, une colonne par variable.

- Import des absences non rémunérées depuis le module GTA.

- Statut de la période : En cours / Validée (clôturée, non modifiable).

## 10.3 Calcul du bulletin simplifié

| **Rubrique**               | **Formule**                                                                        |
|----------------------------|------------------------------------------------------------------------------------|
| **Salaire de base**        | salaire_brut_mensuel × taux_temps_travail                                          |
| **Absence non rémunérée**  | − (salaire de base ÷ 21,67) × nombre de jours (convention simplifiée à documenter) |
| **Brut total**             | Salaire de base + éléments variables − absences                                    |
| **Cotisations salariales** | Brut total × taux salarial paramétré                                               |
| **Net à payer**            | Brut total − cotisations salariales − mutuelle − part salariale titres-restaurant  |
| **Coût employeur**         | Brut total + cotisations patronales + part employeur titres-restaurant             |

## 10.4 Génération du bulletin PDF

- Un bulletin simplifié par collaborateur : en-tête (entreprise fictive, période, collaborateur, emploi, classification), tableau des rubriques (libellé, base, taux, montant), **net à payer en gras**, mentions simplifiées.

- Archivage dans le dossier du collaborateur ; consultation des 12 derniers bulletins par le COLLABORATEUR.

## 10.5 Analyse de la masse salariale

- Tableau de bord mensuel : masse salariale brute, coût employeur total, répartition par service.

- Évolution sur 12 mois (histogramme) ; comparaison mois N / N-1 avec variation en %.

- Salaire moyen par service et par niveau de classification.

- Export CSV de la masse salariale du mois (pour la comptabilité).

## 10.6 Historique individuel

- Depuis la fiche collaborateur : 12 derniers bulletins (date, brut, net), courbe d’évolution du net, téléchargement de tout bulletin archivé.

### Scénario de démonstration attendu

| **\#** | **Étape de démonstration**                                                                                         |
|--------|--------------------------------------------------------------------------------------------------------------------|
| 1      | Le RH_ADMIN paramètre les taux et ouvre la période « décembre 2026 ».                                              |
| 2      | Il saisit des heures supplémentaires et une prime pour deux collaborateurs.                                        |
| 3      | Il valide la période : les bulletins sont générés ; l’un est ouvert en PDF.                                        |
| 4      | Le COLLABORATEUR concerné retrouve son bulletin dans son espace ; le tableau de bord affiche la variation N / N-1. |

> **CRITÈRE DE QUALITÉ ATTENDU**
>
> Un bulletin généré doit être structuré et lisible comme un vrai bulletin, même si les montants sont simulés. L’export CSV de la masse salariale doit être directement exploitable par un comptable.

# 11. Exigences techniques & non fonctionnelles

Ces exigences sont conçues pour des profils non-développeurs. **La stack technique est libre.** Les exigences obligatoires ci-dessous sont les seules contraintes non négociables.

| **Priorité**    | **Exigence**         | **Détail**                                                                                                              |
|-----------------|----------------------|-------------------------------------------------------------------------------------------------------------------------|
| **OBLIGATOIRE** | Authentification     | Connexion email + mot de passe. 3 rôles (RH_ADMIN, MANAGER, COLLABORATEUR) avec vues différenciées et droits contrôlés. |
| **OBLIGATOIRE** | Import CSV           | Interface d’import du fichier fourni, validation des données, rapport d’erreurs lisible (cf. 4.2).                      |
| **OBLIGATOIRE** | Persistance          | Base de données (SQLite acceptable). Les saisies survivent au rechargement de la page et au redémarrage.                |
| **OBLIGATOIRE** | Déploiement en ligne | URL publique accessible le 13 janvier 2027. Vercel, Netlify, Railway ou Render recommandés.                             |
| **OBLIGATOIRE** | Export PDF           | Au moins un export PDF pertinent lié au module choisi.                                                                  |
| **OBLIGATOIRE** | Interface responsive | Lisible sur écran 13 pouces et sur tablette.                                                                            |
| **OBLIGATOIRE** | README               | URL, comptes de démonstration (un par rôle), stack, procédure d’import, limites connues.                                |
| **RECOMMANDÉ**  | Alertes visuelles    | Bannières ou badges signalant les échéances importantes dès la connexion.                                               |
| **RECOMMANDÉ**  | Graphiques           | Au moins un graphique illustrant une donnée RH clé.                                                                     |
| **RECOMMANDÉ**  | Journalisation       | Historique des actions sensibles (validation, refus, modification de salaire) avec auteur et date.                      |
| **BONUS**       | Sécurité             | Mots de passe hachés, aucune clé d’API ni secret dans le code partagé.                                                  |
| **BONUS**       | Accessibilité        | Contrastes suffisants, navigation au clavier, libellés de formulaires.                                                  |

> **Ajout de l'équipe (D-463, hors texte officiel)** : le CDC ne détaille pas la cybersécurité (§11 : « Sécurité », exigence BONUS : mots de passe hachés, aucun secret dans le code). L'équipe s'impose en plus les exigences **SEC-01 à SEC-22** de `docs/rgpd/cybersecurite.md` (contrôle d'accès serveur et RLS, authentification et sessions, secrets, validation des entrées, XSS / CSRF / injection, en-têtes HTTP, limitation des tentatives, journalisation, RGPD, sauvegarde, dépendances), avec le relevé de l'existant et les écarts à traiter. Ce n'est pas un écart au CDC (exigence supplémentaire), mais le texte `.docx` officiel fait foi.

> **PROTECTION DES DONNÉES**
>
> Même fictives, les données manipulées ont la forme de données personnelles. Le rapport final doit comporter une courte section indiquant **quelles mesures seraient nécessaires en production** (base légale, durées de conservation, habilitations, hébergement) au regard du RGPD.

# 12. Journal de prompts

Le journal de prompts est un **livrable noté (4 points sur 20)**. Il documente votre démarche de vibe coding et constitue la preuve de votre travail. Format libre (Notion, Google Docs, PDF, Markdown), **structure imposée**.

> **VOLUME ATTENDU**
>
> - **Minimum 20 entrées** sur l’ensemble du projet, réparties sur toute la durée (au moins 2 par semaine de développement).
>
> - Chaque membre de l’équipe doit être l’auteur d’au moins 4 entrées (champ « Auteur »).

## 12.1 Structure d’une entrée

| **Champ**                | **Ce qui est attendu**                                              |
|--------------------------|---------------------------------------------------------------------|
| **Date, auteur & outil** | Ex. : 24/11/2026 · Léa · Claude (modèle utilisé précisé)            |
| **Objectif**             | Ce que vous vouliez obtenir, en une phrase.                         |
| **Prompt initial**       | Le prompt exact, mot pour mot, tel qu’envoyé à l’IA.                |
| **Résultat brut**        | Résumé ou extrait de ce qui a été produit (inutile de tout copier). |
| **Problèmes identifiés** | Ce qui n’allait pas : fonctionnel, métier, ergonomique, sécurité.   |
| **Prompt affiné**        | Le prompt corrigé avec les précisions métier ajoutées.              |
| **Résultat final**       | Solution retenue ; modifications manuelles éventuelles.             |
| **Apprentissage**        | Ce que cette session vous a appris sur le prompting.                |

> **INTÉGRITÉ ACADÉMIQUE**
>
> Un journal rédigé a posteriori pour la forme est détectable (incohérence des dates, absence d’erreurs et de dérives). Les projets avec un journal factice seront notés **0 sur ce critère**. Conservez les liens ou captures des conversations : ils peuvent être demandés.

# 13. Livrables & notation

## 13.1 Livrables attendus

> **MODALITÉ UNIQUE D’ENVOI**
>
> **Tous les livrables (L1 à L4) sont envoyés par e-mail à l’enseignant, en un seul envoi par équipe, au plus tard le dimanche 10 janvier 2027 à 23 h 59.** Aucun dépôt intermédiaire n’est demandé. Le rapport de cadrage (L1) doit être rédigé en début de projet ; son brouillon sert de support au point de suivi du 15 décembre.

| **\#** | **Livrable**         | **Échéance**                 | **Format**                        | **Contenu**                                                                                                                   |
|--------|----------------------|------------------------------|-----------------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| **L1** | Rapport de cadrage   | **Dim. 10/01/2027, 23 h 59** | PDF, 5–10 p., par e-mail          | Équipe et rôles, module choisi + justification métier, maquettes des écrans, architecture cible, planning.                    |
| **L2** | Application déployée | **Dim. 10/01/2027, 23 h 59** | URL publique + README, par e-mail | SIRH fonctionnel en ligne avec données CSV pré-chargées et comptes de démo.                                                   |
| **L3** | Journal de prompts   | **Dim. 10/01/2027, 23 h 59** | PDF ou lien partagé, par e-mail   | ≥ 20 entrées structurées couvrant toutes les phases.                                                                          |
| **L4** | Rapport final        | **Dim. 10/01/2027, 23 h 59** | PDF, 15–25 p., par e-mail         | Architecture, modèle de données, plan de recette, bilan honnête du vibe coding, analyse critique de l’IA, RGPD, perspectives. |
| **L5** | Soutenance           | **Mer. 13/01/2027**          | 30 min / équipe, sur place        | Démo live (10 min) + bilan vibe coding (10 min) + questions du jury (10 min).                                                 |

### Format de l’e-mail d’envoi

| **Élément**          | **Consigne**                                                                                  |
|----------------------|-----------------------------------------------------------------------------------------------|
| **Expéditeur**       | Un seul membre de l’équipe, les autres membres en copie                                       |
| **Objet**            | \[M2 SIRH 2026-2027\] Équipe N — Module X — Livrables                                         |
| **Corps du message** | Noms des membres, module choisi, URL de l’application, comptes de démonstration (un par rôle) |
| **Pièces jointes**   | L1, L3 et L4 en PDF ; au-delà de 10 Mo, lien de partage (Drive, OneDrive…) ouvert en lecture  |
| **Preuve d’envoi**   | L’horodatage de l’e-mail fait foi ; conservez l’e-mail envoyé                                 |

## 13.2 Grille de notation

| **Critère**                               | **Pts** | **Ce qui est évalué**                                                                   |
|-------------------------------------------|---------|-----------------------------------------------------------------------------------------|
| Qualité fonctionnelle — Socle GTA         | **6**   | Import CSV, liste / fiche collaborateur, absences, rôles, tableau de bord manager.      |
| Qualité fonctionnelle — Module spécialisé | **6**   | Couverture des fonctionnalités spécifiées, cohérence métier, exploitation du CSV.       |
| Journal de prompts                        | **4**   | ≥ 20 entrées, analyse critique présente, progression visible de la qualité des prompts. |
| Ergonomie & UX métier RH                  | **2**   | Interface intuitive, vocabulaire RH correct, retours utilisateur clairs.                |
| Rapport final                             | **1**   | Clarté de l’architecture, bilan honnête, analyse critique des limites de l’IA.          |
| Soutenance orale                          | **1**   | Démo convaincante, réponses du jury sur les choix fonctionnels.                         |
| **TOTAL**                                 | **20**  |                                                                                         |

## 13.3 Repères de niveau (fonctionnalités)

| **Niveau**      | **Socle GTA (sur 6)**                                       | **Module spécialisé (sur 6)**                                                           |
|-----------------|-------------------------------------------------------------|-----------------------------------------------------------------------------------------|
| **Insuffisant** | 0–2 : import ou rôles non fonctionnels                      | 0–2 : moins de la moitié des sous-sections couvertes                                    |
| **Acceptable**  | 3–4 : parcours complet avec anomalies mineures              | 3–4 : sous-sections principales couvertes, règles métier partielles                     |
| **Maîtrisé**    | 5–6 : scénario de recette 5.5 sans erreur, droits contrôlés | 5–6 : scénario de démonstration complet, règles métier exactes, critère qualité atteint |

## 13.4 Pénalités

| **Pénalité**      | **Motif**                                                                        |
|-------------------|----------------------------------------------------------------------------------|
| **− 3 pts**       | Application non déployée en ligne au moment de la soutenance                     |
| **− 2 pts**       | Import CSV non fonctionnel                                                       |
| **− 2 pts**       | Journal de prompts absent ou rédigé a posteriori                                 |
| **− 1 pt**        | Aucune gestion des rôles utilisateurs                                            |
| **− 1 pt / jour** | Envoi après le dimanche 10 janvier 2027, 23 h 59 (par jour calendaire de retard) |

# 14. Calendrier — 8 semaines

Les dates ci-dessous sont celles de l’édition 2026–2027. Le projet se déroule en autonomie, avec **un seul point de suivi**. Les activités par semaine sont des **repères recommandés** ; seules trois dates sont fixes : le **point de suivi du 15 décembre**, l’**envoi des livrables le 10 janvier** et la **soutenance du 13 janvier**.

| **Sem.**  | **Période**                 | **Jalon**                                 | **Activités**                                                                                                                                                  |
|-----------|-----------------------------|-------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **S1**    | 16 → 20 nov. 2026           | Lancement                                 | Constitution des équipes, choix du module, prise en main des outils, premiers prompts exploratoires, import CSV de test.                                       |
| **S2**    | 23 → 27 nov. 2026           | Cadrage                                   | Rédaction du rapport de cadrage (L1) : maquettes, architecture, répartition des rôles. Premiers prototypes IA.                                                 |
| **S3**    | 30 nov. → 4 déc. 2026       | Développement                             | Socle GTA : import CSV, authentification, liste et fiche collaborateur. Premier déploiement en ligne.                                                          |
| **S4**    | 7 → 11 déc. 2026            | Développement                             | GTA : absences, congés, tableau de bord manager. Démarrage du module spécialisé.                                                                               |
| **S5**    | 14 → 18 déc. 2026           | **◆ Suivi — mar. 15/12 après-midi**       | Point de suivi unique : démo de l’état actuel, validation des choix, conseils pour la finalisation.                                                            |
| **S6–S7** | 19 déc. 2026 → 3 janv. 2027 | Intersession                              | Vacances de fin d’année : aucun jalon. Avancement du module spécialisé en autonomie, selon l’organisation de l’équipe.                                         |
| **S8**    | 4 → 10 janv. 2027           | **◆ Envoi L1 à L4 — dim. 10/01, 23 h 59** | Connexion GTA ↔ module, exports PDF, tests avec les 3 rôles, correction des anomalies, finalisation des documents. **Envoi de tous les livrables par e-mail.** |
| **—**     | Mer. 13 janv. 2027          | **◆ L5 — Soutenance**                     | **Soutenances le mercredi 13 janvier 2027.**                                                                                                                   |

> **GEL DE L’APPLICATION APRÈS L’ENVOI**
>
> L’application doit rester **dans l’état envoyé le dimanche 10 janvier 2027 à 23 h 59** : aucune modification n’est autorisée entre l’envoi et la soutenance. Une modification de dernière minute est la première cause de démonstration ratée : l’application présentée doit être exactement celle qui a été déposée.

# 15. Soutenance du 13 janvier 2027

| **Élément**          | **Modalité**                                                                              |
|----------------------|-------------------------------------------------------------------------------------------|
| **Date**             | **Mercredi 13 janvier 2027**                                                              |
| **Durée**            | 30 minutes par équipe (présentation 20 min + questions 10 min)                            |
| **Ordre de passage** | Tiré au sort et communiqué aux équipes au plus tard le lundi 11 janvier 2027 (par e-mail) |
| **Présence**         | Tous les membres de l’équipe sont présents et prennent la parole                          |
| **Jury**             | Enseignant responsable + un intervenant RH ou SIRH (professionnel ou enseignant)          |
| **Matériel**         | Ordinateur de l’équipe + adaptateur HDMI / USB-C ; connexion internet de l’établissement  |

## 15.1 Déroulé

| **Temps**   | **Séquence**      | **Contenu attendu**                                                                                                                                     |
|-------------|-------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------|
| 0 → 10 min  | Démo live         | Scénario de recette GTA (5.5) puis scénario du module, en changeant de rôle à l’écran.                                                                  |
| 10 → 20 min | Bilan vibe coding | Deux ou trois exemples de prompts avant/après, dérives rencontrées et comment vous les avez corrigées, limites de l’IA, ce que vous referiez autrement. |
| 20 → 30 min | Questions du jury | Choix fonctionnels, règles métier, sécurité et droits, lecture critique du code produit.                                                                |

## 15.2 Check-list de la veille

- L’URL publique fonctionne depuis un autre réseau (partage de connexion 4G, par exemple).

- Les comptes de démonstration des 3 rôles sont testés et notés dans le README.

- Les données de démonstration sont pré-chargées (pas d’import en direct comme seule option).

- **Plan B** : une vidéo de démonstration de 3 à 5 minutes est prête hors ligne en cas de panne réseau ou d’hébergeur.

- Le support de présentation est exporté en PDF.

> **EN CAS D’INDISPONIBILITÉ DE L’APPLICATION**
>
> La vidéo de secours permet de présenter le travail, mais **ne lève pas la pénalité de − 3 points** si l’application n’est pas accessible en ligne au moment de la soutenance, sauf panne avérée de l’hébergeur.

# Annexe A — Prompts de démarrage recommandés

Ces prompts sont donnés à titre d’exemple pour démarrer. Adaptez-les à votre contexte réel et consignez-les dans votre journal.

### A.1 Prompt de démarrage général (à envoyer en premier)

> *Je travaille sur un projet de SIRH pour un cours de Master 2. Je dois créer une application web qui gère les ressources humaines d’une entreprise fictive de 100 collaborateurs. J’ai un fichier CSV avec les colonnes suivantes : id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat (CDI/CDD/Alternance/Stage/Freelance), code_service, intitule_poste, niveau_classification, salaire_brut_mensuel, taux_temps_travail, solde_cp, solde_rtt, id_manager, profil_acces (RH_ADMIN/MANAGER/COLLABORATEUR). L’application doit avoir un système de connexion avec 3 rôles différents. Je veux commencer par l’interface d’import du CSV et l’affichage de la liste des collaborateurs avec des filtres par service et par type de contrat. Propose-moi une architecture simple adaptée à quelqu’un qui ne sait pas coder, avec des outils comme Bolt.new ou v0, et explique-moi comment la déployer en ligne.*

### A.2 Prompt de module — exemple Formation (habilitations)

> *Sur mon application SIRH, j’ai déjà une liste de collaborateurs importée depuis un CSV. Je veux ajouter un module de suivi des habilitations obligatoires (SST, CACES, habilitation électrique). Pour chaque habilitation, je dois pouvoir définir un nom, une durée de validité en mois et la population concernée (par code_service). Pour chaque collaborateur concerné, je saisis la date d’obtention et l’application calcule la date d’expiration. Je veux un tableau de bord qui affiche les habilitations expirées en rouge, celles expirant dans 3 mois en orange et les valides en vert. Génère le code en utilisant la même stack que mon application actuelle.*

### A.3 Prompt de vérification des droits

> *Voici comment mon application gère les rôles RH_ADMIN, MANAGER et COLLABORATEUR : \[coller le code ou décrire\]. Vérifie qu’un COLLABORATEUR ne peut pas accéder aux données d’un autre collaborateur, même en modifiant l’URL ou en appelant directement l’API. Liste les failles éventuelles et propose les corrections, en m’expliquant chacune en termes non techniques.*

### A.4 Prompt de débogage

> *Mon import CSV ne fonctionne pas correctement : les accents (é, è, à, ç) s’affichent comme des caractères bizarres. Voici le code actuel qui gère l’import : \[coller le code\]. Explique-moi l’origine du problème d’encodage UTF-8 et donne-moi la correction.*

# Annexe B — Check-list d’envoi des livrables (dimanche 10 janvier 2027, 23 h 59)

| **✓** | **Élément**             | **Vérification**                                                                            |
|-------|-------------------------|---------------------------------------------------------------------------------------------|
| ☐     | URL publique            | Accessible sans connexion préalable à l’outil IA, depuis un autre réseau                    |
| ☐     | README                  | URL, comptes de démo (1 par rôle), stack, import, limites connues, simplifications assumées |
| ☐     | Données                 | CSV fourni pré-chargé ; données de démonstration du module créées                           |
| ☐     | Rôles                   | Les 3 rôles testés ; un COLLABORATEUR ne voit que sa fiche                                  |
| ☐     | Export PDF              | Au moins un PDF lié au module, lisible sans reformatage                                     |
| ☐     | Rapport de cadrage (L1) | PDF de 5 à 10 pages, maquettes et rôles à jour                                              |
| ☐     | Journal (L3)            | ≥ 20 entrées datées, ≥ 4 par membre, structure respectée                                    |
| ☐     | Rapport (L4)            | 15–25 pages : architecture, modèle de données, recette, bilan critique, RGPD                |
| ☐     | Nommage                 | M2SIRH_2627_Equipe\[N\]\_\[Module\]\_L1.pdf, …\_L3.pdf, …\_L4.pdf                           |
| ☐     | E-mail                  | Objet normé, membres en copie, URL + comptes de démo dans le corps du message               |
| ☐     | Plan B                  | Vidéo de démonstration hors ligne prête pour le 13 janvier                                  |

# Annexe C — Repères réglementaires & glossaire

## C.1 Repères réglementaires utilisés dans ce cahier des charges

Ces références sont fournies pour vous aider à écrire des règles métier justes. Elles sont **simplifiées** dans le cadre du projet ; vérifiez toujours la version en vigueur sur Légifrance.

| **Sujet**                           | **Règle (simplifiée)**                                                                 | **Référence**                                          |
|-------------------------------------|----------------------------------------------------------------------------------------|--------------------------------------------------------|
| Congés payés                        | 2,5 jours ouvrables acquis par mois de travail effectif                                | C. trav., art. L3141-3                                 |
| Période d’essai (CDI)               | 2 mois (ouvriers, employés), 3 mois (agents de maîtrise, techniciens), 4 mois (cadres) | C. trav., art. L1221-19                                |
| Entretien de parcours professionnel | Dans l’année suivant l’embauche, puis tous les 4 ans ; état des lieux tous les 8 ans   | C. trav., art. L6315-1 (loi n° 2025-989 du 24/10/2025) |
| Visite médicale périodique          | Périodicité maximale de 5 ans (suivi individuel « simple »)                            | C. trav., art. R4624-16                                |
| Procédure disciplinaire             | Convocation à entretien préalable avant toute sanction (hors avertissement)            | C. trav., art. L1332-2                                 |
| Bulletin de paie                    | Mentions obligatoires du bulletin                                                      | C. trav., art. R3243-1                                 |
| Données candidats                   | Conservation recommandée de 2 ans après le dernier contact                             | CNIL — référentiel recrutement                         |

**Pour vérifier :** [Code du travail sur Légifrance](https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006072050/)

**Données personnelles en RH :** [CNIL — Recrutement et gestion du personnel](https://www.cnil.fr/fr/travail-et-donnees-personnelles)

## C.2 Glossaire

| **Terme**                    | **Définition**                                                                                                                                   |
|------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| **ATS**                      | Applicant Tracking System : logiciel de suivi des candidatures.                                                                                  |
| **GED**                      | Gestion électronique des documents.                                                                                                              |
| **GTA**                      | Gestion des temps et des activités : absences, congés, plannings.                                                                                |
| **Jours ouvrés / ouvrables** | Ouvrés : jours travaillés dans l’entreprise (en général lundi–vendredi). Ouvrables : tous les jours sauf le dimanche et les jours fériés chômés. |
| **Kanban**                   | Tableau en colonnes représentant les étapes d’un processus ; chaque carte avance d’une colonne à l’autre.                                        |
| **Matrice 9-box**            | Grille 3 × 3 croisant performance et potentiel, utilisée en revue des talents.                                                                   |
| **README**                   | Fichier de présentation d’un projet logiciel : accès, installation, comptes de test, limites.                                                    |
| **SIRH**                     | Système d’information de ressources humaines.                                                                                                    |
| **Vibe coding**              | Développement d’une application en décrivant le comportement voulu à une IA, sans écrire le code soi-même.                                       |

***Bonne chance à toutes les équipes.***
