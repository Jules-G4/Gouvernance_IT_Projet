# Mise en ligne et parcours de démonstration (1 page)

> À jouer par l'équipe sur la **préversion Vercel** de la branche `claude/wonderful-ride-030mxc` (PR n°4), puis sur l'URL de production après fusion dans `main`. Mot de passe de démonstration : voir le README.

## 1. Préparer (une fois)

1. Supabase › SQL Editor : appliquer **dans cet ordre exact**, un fichier à la fois (contenu de `supabase/migrations/<nom>.sql`). Sur le projet actuel, la n° 1 est déjà appliquée ; « already exists » = déjà appliqué, passer à la suivante. **18 fichiers au total** (mis à jour le 20/11/2026, commit `e0861ea` ; rejeu mesuré par testeur-qa sur une base de test) :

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
| 18 | **`20261125000001_journal_exports_conservation`** (nouvelle : journal des exports conservé 12 mois, purge réservée au serveur) | oui |

   Ensuite : ouvrir `supabase/controle-migrations.sql`, le coller dans l'éditeur, lire la première ligne : « OK » attendu (il vérifie les 18 migrations). Les migrations n° 10 et 14 créent seulement les fonctions de démo : les données sont écrites par l'étape suivante (n° 3).
2. Supabase › Storage : vérifier le bucket privé **`cv-candidats`**.
3. GitHub › Actions › **Pré-chargement des données de démo** › Run workflow (3 étapes dans l'ordre : collaborateurs, recrutement, entretiens ; à lancer **après** les 18 migrations).

## 2. Parcours à jouer (ordre conseillé)

| Qui | Parcours | À constater |
|---|---|---|
| **1004** (collaborateur) | Connexion → accueil → poser 3 jours de CP (21 au 23/12/2026) ; poser une Maladie | Solde 13,4 → 10,4 jours après validation ; valideur « Adrien FRANCOIS (manager) » ; Maladie : « service RH » sans nom ; pas de recherche, pas de liste, pas de « Recrutement » |
| **1002** (manager) | Accueil : widget Agenda, alerte « à valider » → valider la demande de 1004 | « Absent(e) » seulement, jamais le type ; tableau de bord de l'équipe ; fiche de 1004 sans salaire ni naissance |
| **1091** (RH) | Imports : importer un fichier → corriger un avertissement → exporter en Excel et en CSV ; Collaborateurs : chercher « fon » | 3 onglets ; fichier .xlsx et .csv (point-virgule) ; 1004 trouvé |
| **1091 / 1002** | Recrutement › offre « Chargé(e) de paie » : Kanban, fiche de Léa, refuser Karim avec motif, planifier un entretien | Pas de saut de colonne ; 1002 ne peut pas passer « Offre envoyée » ; CV ouvert par lien de 60 s |
| **1091** | Passer Julie ROUSSEAU en « Intégré » → onboarding → PDF → « Créer le collaborateur » | Fiche 1101 « Inactif — embauche à venir le 04/01/2027 » ; PDF « Document fictif — projet pédagogique » |
| **1094** (supérieur de 1002), **1004** | Ouvrir `/recrutement` | Offres sans candidats / accès refusé : aucun candidat visible |
| **Tous**, **390 px** | Menu du bas, widget Agenda, Kanban | Rien ne déborde ; pas d'« Agenda » ni d'« Admin » dans la barre du bas |

## 3. Si quelque chose casse

Capture d'écran + rôle + adresse + heure → à envoyer. Anomalies classées Bloquant / Majeur / Mineur (10 au plus à la fois).
