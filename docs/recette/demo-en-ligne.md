# Mise en ligne et parcours de démonstration (1 page)

> À jouer par l'équipe sur la **préversion Vercel** de la branche `claude/wonderful-ride-030mxc` (PR n°4), puis sur l'URL de production après fusion dans `main`. Mot de passe de démonstration : voir le README.

## 1. Préparer (une fois)

1. Supabase › SQL Editor : appliquer **dans l'ordre**, un fichier à la fois, ceux qui manquent (la première, `20261117000001_schema_import`, est déjà appliquée sur le projet) : `20261118000001` · `20261119000001` · `20261119000002` · `20261120000001` à `20261120000004` · **`20261121000001_recrutement`** · **`20261121000002_recrutement_demo`** · **`20261122000001_export_csv`** · **`20261122000002_offre_publiee_champs_obligatoires`** · **`20261123000001_entretiens`** · **`20261123000002_entretiens_demo`** · **`20261123000003_entretiens_lecture_rh_sans_soi`** · **`20261123000004_entretiens_journal_potentiel_sans_soi`** · **`20261124000001_campagnes_modifiables_lots`** (rejouable depuis la correction ANO-D097-01 : un second passage est sans effet). Après le pré-chargement du recrutement, lancer aussi le pré-chargement des **entretiens** (étape du même workflow). « already exists » = déjà appliqué, passer au suivant.
2. Supabase › Storage : le bucket privé **`cv-candidats`** est **requis** (créé par la migration `20261121000001` ; sinon le créer à la main, privé). Sans lui, l'étape des CV fictifs échoue avec le message « bucket cv-candidats introuvable ».
3. GitHub › Actions › **Pré-chargement des données de démo** › Run workflow. Le pré-chargement du recrutement charge aussi de **petits CV fictifs** (PDF « Document fictif — projet pédagogique ») pour Léa MARCHAND et Julie ROUSSEAU ; relançable sans doublon. Karim BENALI (Refusé) et Hugo LEROY (Intégré) n'ont **pas** de CV : leur carte est fermée et la règle du recrutement refuse toute modification.

## 2. Parcours à jouer (ordre conseillé)

| Qui | Parcours | À constater |
|---|---|---|
| **1004** (collaborateur) | Connexion → accueil → poser 3 jours de CP (21 au 23/12/2026) ; poser une Maladie | Solde 13,4 → 10,4 jours après validation ; valideur « Adrien FRANCOIS (manager) » ; Maladie : « service RH » sans nom ; pas de recherche, pas de liste, pas de « Recrutement » |
| **1002** (manager) | Accueil : widget Agenda, alerte « à valider » → valider la demande de 1004 | « Absent(e) » seulement, jamais le type ; tableau de bord de l'équipe ; fiche de 1004 sans salaire ni naissance |
| **1091** (RH) | Imports : importer un fichier → corriger un avertissement → exporter en Excel et en CSV ; Collaborateurs : chercher « fon » | 3 onglets ; fichier .xlsx et .csv (point-virgule) ; 1004 trouvé |
| **1091 / 1002** | Recrutement › offre « Chargé(e) de paie » : Kanban, fiche de Léa, refuser Karim avec motif, planifier un entretien | Pas de saut de colonne ; 1002 ne peut pas passer « Offre envoyée » ; CV de Léa (ou de Julie) ouvert par lien de 60 s (fichier fictif chargé par le pré-chargement) ; pas de CV pour Karim (refusé) |
| **1091** | Passer Julie ROUSSEAU en « Intégré » → onboarding → PDF → « Créer le collaborateur » | Fiche 1101 « Inactif — embauche à venir le 04/01/2027 » ; PDF « Document fictif — projet pédagogique » |
| **1094** (supérieur de 1002), **1004** | Ouvrir `/recrutement` | Offres sans candidats / accès refusé : aucun candidat visible |
| **Tous**, **390 px** | Menu du bas, widget Agenda, Kanban | Rien ne déborde ; pas d'« Agenda » ni d'« Admin » dans la barre du bas |

## 3. Si quelque chose casse

Capture d'écran + rôle + adresse + heure → à envoyer. Anomalies classées Bloquant / Majeur / Mineur (10 au plus à la fois).
