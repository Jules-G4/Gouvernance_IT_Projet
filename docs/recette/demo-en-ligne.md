# Mise en ligne et parcours de démonstration (1 page)

> À jouer par l'équipe sur la **préversion Vercel** de la branche `claude/wonderful-ride-030mxc` (PR n°4), puis sur l'URL de production après fusion dans `main`. Mot de passe de démonstration : voir le README.

## 1. Préparer (une fois)

1. Supabase › SQL Editor : appliquer **dans cet ordre exact**, un fichier à la fois (contenu de `supabase/migrations/<nom>.sql`). Sur le projet actuel, la n° 1 est déjà appliquée ; « already exists » = déjà appliqué, passer à la suivante. **21 fichiers au total** (relus dans `supabase/migrations/` le 20/11/2026, commit `2b8a320` ; rejeu mesuré par testeur-qa sur une base de test) :

| N° | Nom du fichier (sans `.sql`) | Rejouable (mesuré sur une base de test) |
|---|---|---|
| 1 | `20261117000001_schema_import` | non (« already exists » sans gravité) |
| 2 | `20261118000001_vues_recherche_journal` | non (« already exists » sans gravité) |
| 3 | `20261119000001_absences` | non (« already exists » sans gravité) |
| 4 | `20261119000002_absences_valideurs_connus` | non (« already exists » sans gravité) |
| 5 | `20261120000001_journal_liste_refusee` | oui |
| 6 | `20261120000002_corrections_avertissements` | non (« already exists » sans gravité) |
| 7 | `20261120000003_export_excel` (journal des exports et compteur de débit) | non (« already exists » sans gravité) |
| 8 | `20261120000004_absences_corrections_recette` | oui |
| 9 | `20261121000001_recrutement` | non (« already exists » sans gravité) |
| 10 | `20261121000002_recrutement_demo` | oui |
| 11 | `20261122000001_export_csv` | oui |
| 12 | `20261122000002_offre_publiee_champs_obligatoires` | oui |
| 13 | `20261123000001_entretiens` | non (« already exists » sans gravité) |
| 14 | `20261123000002_entretiens_demo` | oui |
| 15 | `20261123000003_entretiens_lecture_rh_sans_soi` | oui |
| 16 | `20261123000004_entretiens_journal_potentiel_sans_soi` | oui |
| 17 | `20261124000001_campagnes_modifiables_lots` | oui |
| 18 | `20261125000001_journal_exports_conservation` (journal des exports conservé 12 mois, purge réservée au serveur) | oui |
| 19 | `20261126000001_vivier` (nouvelle : 3 tables du vivier avec protection par ligne, 10 fonctions réservées à la clé de service, espace de stockage privé `cv-vivier`) | oui (rejouée 2 fois de suite sur une base de test, structure, droits et données identiques ; le bloc `storage.buckets` n'est exécuté que si Supabase Storage est présent, donc **pas mesuré sur une base de test**) |
| 20 | **`20261127000001_debit_glissant`** (nouvelle : fonction `consommer_debit_glissant`, limite de recherche sur 60 s glissantes, réservée à la clé de service) | oui (`create or replace`). **Aucun test SQL dans le dépôt** : non mesuré. **À appliquer avant d'utiliser la barre de recherche du Kanban et du vivier : sans elle, toute recherche est refusée par prudence** |
| 21 | **`20261127000002_candidature_interne`** (nouvelle : colonnes `collaborateur_id` et `message_interne`, source « Interne », index unique par offre, 2 fonctions réservées à la clé de service) | oui (rejouée 2 fois sur une base de test : structure, données et droits identiques) |

   Ensuite : ouvrir `supabase/controle-migrations.sql`, le coller dans l'éditeur, lire la première ligne : « OK » attendu (il vérifie les 21 migrations ; **il ne contrôle pas l'espace de stockage `cv-vivier`**, voir l'étape 2). Les migrations n° 10 et 14 créent seulement les fonctions de démo : les données sont écrites par l'étape suivante (n° 3).
2. Supabase › Storage : vérifier les deux buckets **privés** (« Public bucket » désactivé) : **`cv-candidats`** et **`cv-vivier`** (créé par la migration n° 19, comme `cv-candidats` par la n° 9 ; limite 2 Mo, type `application/pdf`). Si `cv-vivier` est absent ou public : le créer ou le passer en privé **avant** d'utiliser le vivier.
2 bis. Vercel › Settings › Environment Variables : ajouter **`CRON_SECRET`** (longue chaîne aléatoire, jamais dans le dépôt ni dans une capture), pour **Production et Preview**, puis redéployer. Vercel l'envoie tout seul à la tâche quotidienne `/api/cron/vivier-purge` (01 h UTC, `vercel.json`). Contrôle : `curl -i https://<url>/api/cron/vivier-purge` **sans** en-tête doit répondre **401** sans corps ; sans la variable, la purge se fait quand même à l'ouverture de l'onglet Vivier et à chaque ajout (filtre à la lecture dans tous les cas).
3. GitHub › Actions › **Pré-chargement des données de démo** › Run workflow (3 étapes dans l'ordre : collaborateurs, recrutement, entretiens ; à lancer **après** les 21 migrations). Le pré-chargement du recrutement charge aussi de **petits CV fictifs** (PDF « Document fictif — projet pédagogique ») pour Léa MARCHAND et Julie ROUSSEAU ; relançable sans doublon. Karim BENALI (Refusé) et Hugo LEROY (Intégré) n'ont **pas** de CV : leur carte est fermée et la règle du recrutement refuse toute modification. Sans le bucket `cv-candidats`, l'étape des CV échoue avec « bucket cv-candidats introuvable ».

## 2. Parcours à jouer (ordre conseillé)

| Qui | Parcours | À constater |
|---|---|---|
| **1004** (collaborateur) | Connexion → accueil → poser 3 jours de CP (21 au 23/12/2026) ; poser une Maladie | Solde 13,4 → 10,4 jours après validation ; valideur « Adrien FRANCOIS (manager) » ; Maladie : « service RH » sans nom ; pas de recherche, pas de liste, pas de « Recrutement » |
| **1002** (manager) | Accueil : widget Agenda, alerte « à valider » → valider la demande de 1004 | « Absent(e) » seulement, jamais le type ; tableau de bord de l'équipe ; fiche de 1004 sans salaire ni naissance |
| **1091** (RH) | Imports : importer un fichier → corriger un avertissement → exporter en Excel et en CSV ; Collaborateurs : chercher « fon » | 3 onglets ; fichier .xlsx et .csv (point-virgule) ; 1004 trouvé |
| **1091 / 1002** | Recrutement › offre « Chargé(e) de paie » : Kanban, fiche de Léa, refuser Karim avec motif, planifier un entretien | Pas de saut de colonne ; 1002 ne peut pas passer « Offre envoyée » ; CV de Léa (ou de Julie) ouvert par lien de 60 s (fichier fictif chargé par le pré-chargement) ; pas de CV pour Karim (refusé) |
| **1091** | Passer Julie ROUSSEAU en « Intégré » → onboarding → PDF → « Créer le collaborateur » | Fiche 1101 « Inactif — embauche à venir le 04/01/2027 » ; PDF « Document fictif — projet pédagogique » |
| **1094** (supérieur de 1002), **1004** | Ouvrir `/recrutement` | Offres sans candidats / accès refusé : aucun candidat visible |
| **1091** (RH, vue RH) | Recrutement › offre « Chargé(e) de paie » › fiche de Karim (Refusé) › « Ajouter au vivier » : lire le texte, choisir un mode, 1 à 3 étiquettes, cocher l'accord ; onglet **Vivier** ; ouvrir la fiche et le CV (nouvel onglet) ; « Proposer une offre » (case « intérêt confirmé ») ; « Retirer du vivier » | Expiration = date du jour + 2 ans ; liste sans e-mail ni téléphone ; nouvelle carte « Nouveau », source « Vivier », sur l'offre choisie ; après retrait, fiche et CV disparus, carte d'origine intacte |
| **1002**, **1094**, **1004**, **1091 en vue manager** | Ouvrir `/recrutement/vivier` et `/recrutement/vivier/cv/<id>` ; onglet « Vivier » | Onglet absent ; « Oups, cette page n'est pas pour toi. » identique, aucune donnée, aucun nombre |
| **Tous**, **390 px** | Menu du bas, widget Agenda, Kanban, onglet Vivier (cartes), fenêtre de consentement (12 cases) | Rien ne déborde ; pas d'« Agenda » ni d'« Admin » dans la barre du bas |

## 2 bis. À regarder à l'œil en ligne (non mesuré en local)

1. Jules : « Coucou Jules », « Qui est mon RH ? », « Qui est mon manager ? » avec 1004, 1002, 1091 (vue RH, Manager, Collaborateur) ; un nom ou un numéro dans la question donne « Je n'ai pas cette information pour toi. » ; « Y aller » et « Tu veux que je te montre ? » ; CT-AST-17 (onglet resté ouvert) et CT-AST-18 (deux comptes, même navigateur).
2. Candidature interne avec 1004 en vue Collaborateur : « Postuler », avertissement de ligne, « Mes candidatures » (5 libellés), retrait ; carte « Interne » dans le Kanban de 1091 ; onboarding sans « Créer le collaborateur » ; 1002 manager actuel : rien.
3. Manager 1002 : entrée « Mes offres » (ses offres seulement), motif de refus d'absence, onglet « Historique » ; RH : plus d'onglet « Candidatures », plus d'entrée « Imports » (bouton « Importer » dans Collaborateurs, absent pour 1002).
4. Tableau de bord RH replié, anneaux (légende lisible), « Voir le détail » puis bandeau « Filtre appliqué » ; barre de recherche du Kanban (« / », mot refusé sans pastille).
5. `curl -i .../api/cron/vivier-purge` sans en-tête : 401.

## 3. Si quelque chose casse

Capture d'écran + rôle + adresse + heure → à envoyer. Anomalies classées Bloquant / Majeur / Mineur (10 au plus à la fois).
