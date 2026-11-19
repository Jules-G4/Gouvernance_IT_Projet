# PV de recette locale — Module B Recrutement (18/11/2026)

- **Testeur** : testeur-qa (à faire confirmer par un membre de l'équipe) · **Version** : dépôt local, HEAD `c71e34b` (commits `6b08684` à `c71e34b`) · **Environnement** : local, **sans Supabase ni URL publique**.
- **Références** : D-071, D-080, D-081 ; `docs/regles/module-b-recrutement.md` (RG-REC-01 à 48) ; `docs/rgpd/module-b-recrutement.md` (CT-RB-01 à 72) ; CDC §7.6.
- **Méthode** : (1) `lint`, `test`, `build` ; (2) lecture des tests et rapprochement avec les RG-REC et les CT-RB ; (3) relecture du code serveur et de la migration SQL pour les contournements ; (4) appels `curl` sans session sur l'application construite (`next start`). Les attendus viennent des règles, pas du comportement du code.
- **Limite** : aucun écran connecté ne se rend sans base (toutes les pages redirigent vers `/connexion`). **Aucune capture 390 px ou bureau n'a donc été jointe** pour le module B ; rien n'a été ajouté dans `docs/recette/preuves/`. Les anomalies 1 à 3 reposent sur la lecture du code, sans exécution.

## 1. Verdict : **Recette locale KO** (2 anomalies Majeures ; 0 Bloquante)

- `lint` OK · `test` **815/815** (39 fichiers) · `build` OK (routes `/recrutement/*` présentes).
- Droits côté serveur : **aucun contournement n'a abouti à la lecture**. Chaque lecture et chaque écriture remonte à l'offre de la ressource (`droitSurOffre`, `droitSurCarte`, `charger`) avant la clé de service. 1094, 1004, un manager non rattaché et un RH en vue manager ou collaborateur reçoivent le refus neutre. Un appel sans session renvoie 307 vers `/connexion` sur toutes les pages du module, sur `/recrutement/cv/[id]` et sur `/recrutement/onboarding/[id]/pdf`.
- Même sans anomalie bloquante, la règle du plan impose « KO » tant qu'une anomalie Majeure reste ouverte. Rien n'a été joué en ligne.

## 2. Couverture

### 2.1 Spécifiée / Codée / Testée par fonction

Légende : **S** = spécifiée (RG-REC) ; **C** = codée ; **T** = testée. SQL = base en mémoire PGlite avec les vraies migrations ; Services = services réels avec base simulée ; Règles = fonctions pures. « UI non » = aucun test de rendu ni de clic.

| Fonction | RG-REC | S | C | T | Détail de la couverture |
|---|---|---|---|---|---|
| Offres : création, brouillon, publication, annulation, rattachement | 01 à 06 | oui | oui | partielle | SQL et Règles OK. Services : seul le refus de droit avant la base est testé (`recrutement-droits`). **Chemin de succès de `enregistrerOffre`, `publierOffre` et `annulerOffre` non testé au niveau service.** UI non. |
| Liste et fiche d'offre par rôle (liste blanche) | 07 | oui | oui | non | `listeOffres` et `ficheOffre` ne sont appelées par aucun test. |
| Accès par offre (ligne hiérarchique exclue) | 08 | oui | oui | oui | Règles, Services et RLS (présence seulement). Voir la section 3. |
| Kanban : saisie, déplacements, sauts, rôles | 09 à 12 | oui | oui | oui | SQL (sauts, recul, réservé RH, concurrence) et Services. UI non (glisser-déposer, boutons équivalents, 390 px). |
| Motif de refus, historique figé | 13, 14 | oui | oui | oui | SQL. |
| Clôture automatique à l'annulation ou à « Intégré » | 15 | oui | oui | oui | SQL. |
| Doublon d'e-mail par offre | 16 | oui | oui | oui | SQL. |
| Fiche candidat, CV (PDF privé, lien, adresse de 60 s), comparatif, conservation | 17 à 19, 21, 22 | oui | oui | partielle | Services et Règles. Le stockage réel, l'adresse signée et la suppression de l'ancien fichier ne sont pas rejouables sans Supabase. |
| Notes d'entretien (table séparée, immuables) | 20 | oui | oui | oui | SQL et Services. |
| Entretiens, calendrier, rappel J+6, avertissement d'absence sans type | 23 à 27 | oui | oui | partielle | SQL et Services. Le test « jour férié » est vide (anomalie 9). UI non. |
| « Intégré », onboarding à 6 tâches, période d'essai, correction d'arrivée | 28 à 32 | oui | oui | oui | SQL, Services, Règles. |
| PDF d'onboarding (sans Jules, sans e-mail ni téléphone) | 33 | oui | oui | oui | Services : contenu, droits, trace sans donnée de candidat. Lisibilité visuelle non vérifiée. |
| Créer le collaborateur (compte, fiche, atomicité) | 34, 42 à 48 | oui | oui | partielle | SQL et Services avec la couche de comptes simulée. Voir anomalie 8. |
| Statistiques (offres actives, délai, conversion, sources, mois) | 35 à 39 | oui | oui | oui | Règles et Services, chiffres du scénario (8 jours ; 100,0 / 66,7 / 50,0 / 100,0 %). |
| Journal sans donnée de candidat | 40 | oui | oui | oui | SQL et Services (le texte de note n'est jamais dans le journal). |
| Jeu de démonstration pré-chargé | 41 | oui | oui | oui | SQL : 3 offres, 4 candidats, idempotent. |
| « Embauche à venir » visible dans la liste et la fiche | 44 | oui | **non** | non | Anomalie 1. |

### 2.2 Les CT-RB sont-ils couverts ?

- Les tests citent RG-REC et CT-RB dans leurs titres, mais **il n'existe pas de table CT-RB → test**. J'ai rapproché les familles de la partie 14 du document RGPD.
- **Couverts par un test automatique** : accès par offre (14.2), Kanban (14.3), notes (14.4), entretiens (14.6), onboarding et PDF (14.7), statistiques (14.8), création du collaborateur (CT-RB-53 à 70, avec comptes simulés), fonctions fermées et RLS activée (14.9).
- **Non rejouables en local, à jouer en ligne** : CV et espace privé (14.5, fichier réel, adresse expirée après 60 s), en-têtes et cache (14.10), journal réel de la base, **comportement réel des politiques RLS** pour un utilisateur connecté (anomalie 4), CT-RB-71 (page tierce, GET, autre origine) et CT-RB-72 (deux créations simultanées).

### 2.3 Scénario CDC §7.6 de bout en bout par les tests

**Non jouable en une seule fois.** Chaque étape est couverte séparément : publication, saisie, avancée de Léa jusqu'à « Entretien planifié » avec un entretien, refus de Karim avec motif, Julie « Intégrée » avec onboarding, création de 1101, statistiques. Aucun test n'enchaîne le parcours, et aucun test ne rend un écran (Kanban, panneau, fiche d'onboarding, formulaire de création) ni ne produit le PDF à partir de ce parcours (anomalie 3). Les chiffres des statistiques et le PDF sont vérifiés sur des jeux construits à la main.

## 3. Contournements de droits relus dans le code serveur

| Contournement | Résultat |
|---|---|
| Kanban, fiche, notes, CV, calendrier, statistiques par 1094 (supérieur de 1002), 1004, manager non rattaché, RH en vue manager ou collaborateur | **Refus neutre** : `accesCandidats` exige le profil, la vue et `id_manager` égal à l'utilisateur ; une offre en brouillon n'est jamais ouverte à un manager. |
| URL modifiée ou identifiant quelconque | `idOpaque` puis refus neutre, trace sans donnée de candidat. |
| Identifiants mélangés entre deux offres (carte de B avec offre de A) | La carte est toujours rattachée à **sa** offre ; l'offre fournie n'est jamais crue. Entretien, note et onboarding passent par leur carte. La base refuse en plus une note rattachée à l'entretien d'une autre carte. |
| Saut de colonne, retour multiple, sortie d'« Intégré » ou « Refusé » | Refusés par `rec_deplacer` (verrou de ligne, colonne de départ comparée). |
| Motif de refus absent, inventé ou « Poste pourvu ou offre annulée » | Refusé avant la base et dans la base ; le motif automatique est réservé à la clôture. |
| Manager vers « Offre envoyée » ou « Intégré » ; réservé RH | Le rôle vient du serveur (`p_est_rh`) ; refus tracé. |
| Création du collaborateur par 1002, 1094, 1004, RH en vue manager, 1015, 1093 | Contrôle `charger` + `peutCreer` (profil et statut actif relus en base) **avant** tout appel de comptes ; 1015 exclu. |
| Double création, doublon de collaborateur, concurrence | Verrou `pg_advisory_xact_lock`, `id_collaborateur` unique, retour `REC_DEJA_CREE` ; le compte créé en trop est supprimé. |
| Atomicité | Le compte est supprimé si la fiche échoue, y compris quand la fonction SQL lève une erreur (branche `catch`, **non testée**). |
| RLS et fonctions | 8 tables avec RLS ; aucune écriture pour `authenticated` ; fonctions `rec_*` fermées à public, anon et authenticated (test sur les droits réels). `rec_est_manager_de` ouverte à `authenticated` volontairement. |
| Données de candidat dans le journal | Aucune : détails limités à des codes ; le texte des notes n'est jamais copié ; PDF sans e-mail ni téléphone. |
| Injection dans les champs texte | Aucun HTML injecté (pas de `dangerouslySetInnerHTML`) ; formules refusées au début de champ (`= + - @`) ; PostgREST paramétré ; nom de fichier du PDF nettoyé. |
| Sans connexion | 307 vers `/connexion` sur toutes les pages, le CV et le PDF (vérifié par `curl`). |

## 4. Anomalies (10 au plus, les plus graves d'abord)

| N° | Gravité | Anomalie | Correction proposée (une ligne) |
|---|---|---|---|
| 1 | **Majeure** | « Embauche à venir » n'est affichée nulle part. La fiche collaborateur et la liste RH montrent « Inactif » seul pour 1101 ; RG-REC-44 et le critère de RG-REC-34 exigent « Inactif — Embauche à venir le 04/01/2027 ». Le composant `BadgeStatutCollaborateur` (motif `a_venir`) n'est utilisé que sur `/dev/composants`. La liste ne casse pas (la personne est seulement exclue par défaut, visible avec « inclure les inactifs »), mais l'effet n'est pas testé. | Passer le motif `a_venir` et la date d'embauche à `FicheClient` et à la ligne de recherche RH, et ajouter un test avec une embauche future. |
| 2 | **Majeure** | Une offre **Publiée** peut être modifiée sans champ obligatoire : `enregistrerOffre` ne contrôle que la forme et `rec_enregistrer_offre` ne contrôle rien à la mise à jour. Le manager, la description ou les compétences peuvent être effacés (RG-REC-01 point 2, RG-REC-06 point 1) ; avec `id_manager` vide, le manager perd son Kanban. | Appeler `champsManquantsPublication` et le contrôle du manager actif quand le statut est `publiee`, côté service **et** dans `rec_enregistrer_offre`. |
| 3 | **Majeure** | Le scénario §7.6 n'est joué par aucun test de bout en bout, et aucun écran du module n'est testé (Kanban, panneau candidat, onboarding, création, calendrier). Le scénario de démonstration reste non prouvé avant la recette en ligne. | Ajouter un test qui enchaîne publication, 3 candidats, entretien, refus, « Intégré », PDF, création de 1101 et statistiques, plus des tests de rendu des écrans. |
| 4 | Mineure | Les politiques RLS ne sont testées que par leur présence, jamais en prenant le rôle `authenticated` (par exemple lecture d'une candidature par 1094 ou par 1004 en accès direct à la base). | Ajouter un test PGlite qui bascule vers `authenticated` avec une session de chaque rôle et vérifie 0 ligne lue ; le rejouer sur Supabase. |
| 5 | Mineure | `avecCtx` est exportée depuis le fichier `"use server"` : le framework peut la traiter comme une action appelable. Le risque est faible (argument fonction non sérialisable) mais c'est une surface inutile. | Sortir `avecCtx` dans un fichier sans `"use server"`. |
| 6 | Mineure | Dans `creerCollaborateur`, le contrôle d'e-mail utilise `ilike`, donc `_` et `%` valent joker, et `EMAIL_FORME` les accepte : faux refus « e-mail déjà utilisé » (par exemple `a_b@…`). La base refait le contrôle exact. | Comparer en égalité sur `lower(email)`, ou échapper `%` et `_`. |
| 7 | Mineure | `definirCvFichier` : si `rec_definir_cv` lève une erreur après le téléversement, le PDF reste orphelin dans l'espace privé (donnée de candidat sans référence ni purge). | Encadrer l'appel par `try/catch` et supprimer le fichier téléversé en cas d'erreur. |
| 8 | Mineure | Atomicité de la création : la branche où la fonction SQL lève une erreur, l'échec de `deleteUser` (compte orphelin) et la double soumission simultanée ne sont pas testés ; seul `ok: false` l'est. | Ajouter ces trois cas aux tests, et journaliser l'échec de `deleteUser` avec un code d'action. |
| 9 | Mineure | Dans `recrutement-entretiens.test.ts`, le test « jour férié : avertissement » accepte `ok` comme `echec` : il ne vérifie rien. | Utiliser une date future réelle ou une horloge simulée et attendre l'avertissement de jour férié. |
| 10 | Mineure | Export PDF : l'écriture de la trace `export_pdf` n'est pas contrôlée (échec silencieux), et les champs longs (poste de 100 caractères, nom de manager) ne sont pas coupés (débordement probable à droite, à confirmer visuellement). | Vérifier le retour de `rec_tracer`, et couper les valeurs avec la fonction `couper` de `pdf.ts`. |

## 5. Reste à jouer en ligne avec 1091, 1002, 1094, 1004

1. **Scénario §7.6 complet** : 1091 publie l'offre « Chargé(e) de paie » rattachée à 1002 ; 3 candidats ; Léa jusqu'à « Entretien planifié » avec entretien au calendrier ; refus de Karim avec motif exigé ; Julie « Intégrée » ; PDF ouvert et lisible ; statistiques (8 jours ; 100,0 / 66,7 / 50,0 / 100,0 %).
2. **Droits par session réelle** : 1002 sur son Kanban, notes, CV, PDF ; **1094** et **1004** sur les mêmes adresses et appels directs (refus, aucune donnée) ; 1091 en vue manager et en vue collaborateur ; 1002 refusé sur « Offre envoyée », « Intégré » et la création.
3. **CV** : téléversement d'un PDF réel, adresse valable 60 s (rejouée après expiration), ancien fichier supprimé au remplacement, espace non public.
4. **Création de 1101** par 1091 : fiche et compte créés, compte désactivé jusqu'au 04/01/2027, connexion refusée avant l'arrivée, mot de passe jamais affiché ; une 2e tentative et un double clic ne dupliquent rien ; vérifier l'anomalie 1 dans la liste et la fiche.
5. **RLS réelle** et journal : lecture directe de la base avec la clé publique et une session de 1004 et de 1094 (0 ligne) ; absence de donnée de candidat dans le journal et dans les journaux d'hébergement.
6. **Persistance** après rechargement et après redéploiement ; jeu pré-chargé (3 offres, 4 candidats, Hugo « Intégré » sans collaborateur) ; **captures 390 px et bureau** du Kanban, du panneau et de la fiche d'onboarding, PDF à l'impression.
