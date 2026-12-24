# Module B — Recrutement (ATS léger) avec onboarding : règles de gestion RG-REC

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Création** : 18/11/2026.
> **Statut du document** : **Proposée**. Aucune règle n'est validée. Seule l'équipe peut les faire passer à « Validée » (circuit CLAUDE.md §7, étape 4). Le module B est lancé par D-069.
> **Sources** : CDC §7.1 à §7.6 et scénario de démonstration, §11 (persistance, export PDF, journalisation recommandée), annexe C ; `docs/regles/process-par-module.md` (partie 2, questions Q-07 et QB-01 à QB-11) ; décisions D-001, D-006, D-009, D-014, D-020, D-024, D-031, D-032, D-034, D-037, D-042 (QJ-12, QJ-14, QS-04), D-043, D-046 (points 3 et 5), D-048, D-050, D-052 à D-069 ; règles liées RG-GTA-26, 28, 29, 42, 51, 52, 56, 58, 82, 85, 108 ; `docs/regles/simplifications.md`.
> **Numérotation** : RG-REC-01 à RG-REC-51 (RG-REC-49 à 51 ajoutées le 19/11/2026 après la recette : SMIC et taux horaire), continue et stable (RG-REC-42 à 48 ajoutées le 18/11/2026 après D-071, dans l'ordre d'ajout, pas dans l'ordre de lecture). Une règle abandonnée garde son numéro (statut « Abandonnée »).
> **Mise à jour du 18/11/2026 (D-071)** : QB-14 tranchée par l'équipe en **option C encadrée** : à « Intégré », le RH_ADMIN clique « Créer le collaborateur » (fiche et compte créés après saisie et contrôle des champs manquants, jamais en automatique). RG-REC-34 est **réécrite** ; RG-REC-42 à 48 sont **nouvelles** ; RG-REC-28 à 33, 35, 39 et 41 sont **adaptées** ; S-REC-18 est **abandonnée** et remplacée par S-REC-22 à 25 ; nouvelles questions QB-19 à QB-22.
> **Aucun code** : ce document dit *quoi*, pas *comment*.

## 0. Lecture rapide (pour l'équipe)

**Le module en une phrase.** Le RH_ADMIN publie une offre rattachée à un manager ; des candidats fictifs sont saisis et avancent dans un tableau Kanban (Nouveau, Présélectionné, Entretien planifié, Offre envoyée, puis Intégré ou Refusé) ; des entretiens sont planifiés ; l'embauche génère une fiche d'onboarding (checklist, fin de période d'essai, PDF) ; des statistiques résument le recrutement.

**Ce qui est dans le CDC (non discutable)** : champs de l'offre, 4 statuts, une offre = un manager qui suit les candidatures, colonnes fixes du Kanban, motif de refus obligatoire, historique horodaté, fiche candidat et ses champs, notes visibles du seul RH_ADMIN et du manager responsable, durée de conservation affichée, planification des entretiens et rappel à 7 jours, fiche d'onboarding générée à « Intégré », checklist cochée par le manager, export PDF, 4 statistiques.

**Ce que ce document ajoute (à valider)** : les transitions autorisées du Kanban (Q-07), qui fait quoi (QB-01 à QB-03), les définitions de calcul des statistiques (QB-08 à QB-10), le calcul de la fin de période d'essai, la **création du collaborateur depuis l'onboarding** (D-071), et les cas limites.

**Questions à trancher** : section 9 (Q-07, QB-01 à QB-11 reprises, QB-12 à QB-22 nouvelles ; QB-14 tranchée par D-071), chacune avec une recommandation.

### Glossaire du module

| Terme | Sens dans ce document |
|---|---|
| **Offre** | Une offre d'emploi (RG-REC-01). Elle porte sur **un seul poste** (QB-04). |
| **Manager rattaché** | Le MANAGER actif désigné sur l'offre ; il suit ses candidatures (RG-REC-06). |
| **Candidature / carte** | Une candidature d'une personne à **une** offre ; elle apparaît comme une carte du Kanban. |
| **Colonne active** | Nouveau, Présélectionné, Entretien planifié ou Offre envoyée. |
| **Colonne finale** | Intégré ou Refusé : la carte n'en sort plus. |
| **Poste de référence** | Intitulé de poste existant dans le fichier collaborateurs, choisi sur l'offre pour le comparatif de compétences (RG-REC-19). |
| **Titulaire** | Collaborateur **actif** dont l'`intitule_poste` (après correction D-034) est le poste de référence. |
| **Fiche d'onboarding** | Document de suivi généré à l'« Intégré » (RG-REC-30). |
| **Fiche collaborateur** | La fiche du socle GTA, créée par l'**import CSV** (chargement initial, RG-GTA-28, D-050) ou, pour un candidat intégré, par le bouton « Créer le collaborateur » (RG-REC-34, D-071). |

### Synthèse des droits (indicative ; la matrice officielle est tenue par rgpd-securite)

| Action | RH_ADMIN | MANAGER rattaché à l'offre | Autre MANAGER | COLLABORATEUR |
|---|---|---|---|---|
| Voir la liste des offres **Publiées** | oui | oui | oui | oui (lecture seule, sans candidats) |
| Voir une offre Brouillon | oui | non | non | non |
| Voir une offre Pourvue ou Annulée | oui | oui (la sienne) | non | non |
| Créer, modifier, publier, annuler, réaffecter une offre | oui | non | non | non |
| Voir le Kanban et les fiches candidats de l'offre | oui | oui (la sienne) | non | non |
| Saisir un candidat | oui | oui | non | non |
| Déplacer une carte jusqu'à « Entretien planifié » ou en arrière | oui | oui | non | non |
| Déplacer vers « Offre envoyée » ou « Intégré » | oui | non | non | non |
| Refuser une candidature | oui | oui | non | non |
| Planifier un entretien, écrire une note | oui | oui | non | non |
| Voir les notes d'entretien | oui | oui (sa propre offre) | non | non |
| Cocher la checklist d'onboarding | « Accueil RH » seulement | les autres tâches | non | non |
| Exporter le PDF d'onboarding | oui | oui (sa propre offre) | non | non |
| Créer le collaborateur (fiche et compte) | oui (RH_ADMIN actif) | non | non | non |
| Statistiques de recrutement | oui | non | non | non |

Tous les contrôles sont faits **côté serveur** (CDC §5.1), y compris pour l'appel direct à l'interface de programmation et l'adresse modifiée à la main.

---

## 1. Offres d'emploi

### RG-REC-01 — Champs d'une offre et contrôles
**Statut** : Proposée
**Source** : CDC §7.1 ; D-005 ; D-020 ; D-034 ; RG-GTA-42 ; process-par-module.md (étapes 1, 1 bis, 1 ter, INC-RH-08, INC-RH-09)
**Règle** :
1. Champs d'une offre : **intitulé** ; **service** (un des 9 codes de D-005) ; **type de contrat** (CDI, CDD, Alternance, Stage, Freelance) ; **niveau de classification cible** (liste fermée des 9 libellés du fichier : Employé N1, N2, N3 ; TAM N1, N2, N3 ; Cadre, Cadre confirmé, Cadre dirigeant ; l'application en déduit la catégorie Employé / TAM / Cadre selon RG-GTA-42) ; **date de publication** (RG-REC-03) ; **date de clôture** ; **description du poste** ; **profil recherché** ; **compétences souhaitées** (liste libre) ; **poste de référence** (RG-REC-19) ; **manager rattaché** (RG-REC-06).
2. **Brouillon** : seul l'intitulé est obligatoire. **Pour publier** : tous les champs ci-dessus sont obligatoires, sauf le poste de référence (sans lui, le comparatif est « impossible », RG-REC-19) ; au moins 1 compétence souhaitée.
3. La **date de clôture** doit être **postérieure ou égale** à la date de publication.
4. Limites de saisie : intitulé 100 caractères ; description et profil 2 000 caractères ; chaque compétence 50 caractères, 20 compétences au plus.
5. Une valeur de texte commençant par `=`, `+`, `-` ou `@` est refusée (même protection que D-026 QR-05).
6. Une offre n'est **jamais supprimée** : elle est annulée (RG-REC-02).
**Rôles concernés** : RH_ADMIN (saisie).
**Cas limites** :
- Publication d'une offre sans profil recherché → refusée, la liste des champs manquants est indiquée.
- Clôture avant la publication (clôture 10/12/2026, publication 14/12/2026) → refusée.
- Niveau cible saisi en texte libre (« Cadre sup ») → impossible : liste fermée.
**Critères d'acceptation** :
- **Étant donné** le RH_ADMIN 1091 qui crée l'offre « Chargé(e) de paie » (service RH, CDI, Employé N3, clôture 29/01/2027, manager 1002), **quand** il enregistre en Brouillon avec le seul intitulé, **alors** l'offre est créée en « Brouillon ».
- **Étant donné** la même offre sans description, **quand** 1091 clique sur « Publier », **alors** la publication est refusée avec « Description du poste » parmi les champs manquants **et** l'offre reste en Brouillon.
- **Étant donné** une offre dont le service vaut `INFO`, **quand** 1091 enregistre, **alors** l'enregistrement est refusé : service hors des 9 codes.
**Simplification assumée** : niveau de classification limité aux 9 libellés du fichier, sans grille conventionnelle (S-IMP-08).

### RG-REC-02 — Statuts de l'offre et transitions
**Statut** : Proposée
**Source** : CDC §7.1 (« Brouillon / Publiée / Pourvue / Annulée ») ; D-046 point 5 ; process-par-module.md (étape 2)
**Règle** :
| De | Vers | Qui / comment |
|---|---|---|
| Brouillon | Publiée | RH_ADMIN, si les contrôles de RG-REC-01 sont satisfaits et le manager rattaché est actif |
| Brouillon | Annulée | RH_ADMIN |
| Publiée | Pourvue | **Automatique** au passage d'une carte en « Intégré » (RG-REC-29) |
| Publiée | Annulée | RH_ADMIN, avec confirmation (RG-REC-15) |

Toute autre transition est **interdite** : Publiée vers Brouillon (pas de dépublication), Pourvue vers n'importe quel statut, Annulée vers n'importe quel statut. **Pourvue** et **Annulée** sont **définitifs** ; une offre dans ces statuts ne reçoit plus de candidature (RG-REC-10) et son Kanban passe en **lecture seule**.
Chaque changement de statut est **horodaté** avec son auteur.
**Rôles concernés** : RH_ADMIN ; système (Pourvue).
**Cas limites** :
- Annuler une offre Publiée qui a 2 cartes actives → RG-REC-15.
- Rouvrir une offre Annulée par erreur → impossible ; on recrée une offre (limite assumée).
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie » en Brouillon, **quand** 1091 la publie le lundi 14/12/2026, **alors** son statut est « Publiée » **et** elle apparaît dans la liste des offres actives de tous les rôles.
- **Étant donné** l'offre en « Annulée », **quand** 1091 tente (appel direct) de la repasser en « Publiée », **alors** le serveur refuse.
- **Étant donné** l'offre en « Publiée », **quand** 1091 tente de la repasser en « Brouillon », **alors** le serveur refuse.
**Simplification assumée** : pas de dépublication ni de réouverture (S-REC-03).

### RG-REC-03 — Date de publication, date de clôture, clôture dépassée
**Statut** : Proposée
**Validation** : non validée (questions QB-05 et QB-18)
**Source** : CDC §7.1 ; QB-05, QB-08
**Règle** :
1. La **date de publication** est **inscrite par l'application au passage en « Publiée »** (date du jour, fuseau Europe/Paris) ; elle n'est pas modifiable ensuite. Elle sert de point de départ au délai de recrutement (RG-REC-36). Avant publication, le champ affiche « Renseignée à la publication ».
2. Une offre **Publiée** dont la date de clôture est **dépassée** (date du jour **strictement supérieure** à la date de clôture) **reste Publiée** et affiche le badge « Clôture dépassée ». Rien n'est changé automatiquement (QB-05, option A).
3. Sur une offre « Clôture dépassée », la saisie d'une **nouvelle** candidature reste possible avec un **avertissement non bloquant** (« La date de clôture est dépassée »).
4. La date de clôture peut être **prolongée** par le RH_ADMIN tant que l'offre est Publiée (modification tracée).
**Rôles concernés** : RH_ADMIN ; système.
**Cas limites** :
- Date du jour **égale** à la date de clôture → pas de badge (la clôture se fait en fin de journée).
- Publication un samedi → autorisée (la date du jour est enregistrée telle quelle).
**Critères d'acceptation** :
- **Étant donné** l'offre publiée le 14/12/2026 avec clôture le 29/01/2027, **quand** on la consulte le 29/01/2027, **alors** aucun badge ; **le 30/01/2027**, le badge « Clôture dépassée » apparaît **et** le statut reste « Publiée ».
- **Étant donné** la même offre le 30/01/2027, **quand** le RH_ADMIN 1091 saisit un candidat, **alors** la candidature est créée avec l'avertissement de clôture dépassée.
**Simplification assumée** : le CDC liste « dates de publication et de clôture » parmi les champs de création ; la date de publication est ici **inscrite automatiquement** pour garantir un délai de recrutement fiable (S-REC-04).

### RG-REC-04 — Un seul poste par offre
**Statut** : Proposée
**Validation** : non validée (question QB-04)
**Source** : QB-04 ; process-par-module.md (étape 12)
**Règle** : une offre porte sur **un poste** ; il n'existe **pas** de champ « nombre de postes ». Dès qu'une carte de l'offre passe en « Intégré », l'offre passe en « Pourvue » (RG-REC-29). Un second « Intégré » sur la même offre est **impossible**.
**Rôles concernés** : système.
**Cas limites** :
- Recruter deux personnes pour le même poste → créer **deux offres** (limite assumée).
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie » avec la carte de Julie ROUSSEAU « Intégré » (offre « Pourvue »), **quand** 1091 tente (appel direct) de passer Léa MARCHAND en « Intégré » sur la même offre, **alors** le serveur refuse.
**Simplification assumée** : pas de multi-postes (S-REC-05).

### RG-REC-05 — Qui crée, modifie, publie et annule une offre
**Statut** : Proposée
**Validation** : non validée (question QB-01)
**Source** : CDC §7.1 et scénario (« Le RH_ADMIN publie une offre ») ; QB-01 ; CDC §5.1
**Règle** : **seul le RH_ADMIN** crée, modifie, publie, annule et réaffecte une offre. Un MANAGER ne peut pas créer d'offre ; il exprime son besoin au RH hors de l'application. Une offre est modifiable en Brouillon et en Publiée (chaque modification est tracée, RG-REC-40), **figée** en Pourvue et Annulée.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Modifier le **service** d'une offre Publiée qui a déjà des candidats → autorisé, tracé ; les statistiques par service suivent le service **actuel** de l'offre.
**Critères d'acceptation** :
- **Étant donné** le MANAGER 1002, **quand** il envoie directement une création d'offre à l'interface, **alors** le serveur refuse **et** aucune offre n'est créée.
- **Étant donné** une offre Annulée, **quand** 1091 tente de modifier sa description, **alors** le serveur refuse.
**Simplification assumée** : aucune.

### RG-REC-06 — Manager rattaché : conditions, réaffectation, manager devenu inactif
**Statut** : Proposée
**Source** : CDC §7.1 (« Chaque offre est rattachée à un MANAGER qui suit les candidatures ») ; D-006 ; D-024 ; D-032 ; process-par-module.md (étape 1)
**Règle** :
1. Le manager rattaché est **obligatoire pour publier**. Il doit être un collaborateur **actif** dont le `profil_acces` est **MANAGER**. Un RH_ADMIN, un COLLABORATEUR ou un inactif ne peut pas être choisi.
2. Si le service du manager diffère du service de l'offre, un **avertissement non bloquant** est affiché (« Le manager appartient à un autre service »).
3. Le RH_ADMIN peut **réaffecter** l'offre à un autre manager (même contrôle). Le nouveau manager voit aussitôt toutes les candidatures de l'offre ; l'ancien n'y a **plus aucun accès**. Réaffectation tracée (ancien, nouveau, date, auteur).
4. Si le manager rattaché devient **inactif** (RG-GTA-26, D-014), l'offre **n'est pas** transférée automatiquement (les données de candidats ne suivent pas la ligne hiérarchique, RG-REC-08). L'offre affiche « Manager inactif : à réaffecter » aux seuls RH_ADMIN ; seul le RH_ADMIN accède au Kanban dans l'intervalle. **Publier** une offre avec un manager inactif est interdit.
**Rôles concernés** : RH_ADMIN (désignation), MANAGER (consultation).
**Cas limites** :
- Choisir 1006 (CDD échu, inactif) → refusé : « Choisissez un manager actif ».
- Choisir 1091 (RH_ADMIN) comme manager rattaché → refusé.
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie » (service RH), **quand** 1091 choisit 1002 (MANAGER actif, service RH), **alors** l'enregistrement est accepté sans avertissement.
- **Étant donné** la même offre, **quand** 1091 choisit 1006 (inactif), **alors** le choix est refusé.
- **Étant donné** l'offre rattachée à 1002 puis réaffectée à 1094, **quand** 1002 ouvre le Kanban de l'offre, **alors** l'accès est refusé avec le message neutre « Oups, cette page n'est pas pour toi. » **et** 1094 voit les 3 candidatures.
**Simplification assumée** : pas de manager suppléant ni de co-manager (S-REC-06).

### RG-REC-07 — Liste des offres et visibilité par rôle
**Statut** : Proposée
**Source** : CDC §7.1 (« Liste des offres actives visible par tous les rôles ») ; process-par-module.md (étape 2)
**Règle** : une offre est « **active** » quand son statut est **Publiée**. La liste des offres actives est visible de **tous les rôles** (RH_ADMIN, MANAGER, COLLABORATEUR). Pour une personne en **vue collaborateur** (un COLLABORATEUR, ou un MANAGER qui bascule en vue collaborateur pour postuler, D-266), la fiche d'une offre affiche son contenu (champs de RG-REC-01) mais **ni le nombre de candidatures, ni aucun nom de candidat**. Un **MANAGER non rattaché en vue manager** est **refusé** sur l'adresse de l'offre (message neutre). Le Brouillon n'est visible que du RH_ADMIN ; Pourvue et Annulée sont visibles du RH_ADMIN et du manager rattaché.
**Rôles concernés** : tous.
**Cas limites** :
- Offre en « Clôture dépassée » → toujours listée comme active, avec son badge.
- Aucune offre active → message « Aucune offre active pour le moment. ».
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie » Publiée le 14/12/2026, **quand** le COLLABORATEUR 1004 ouvre la liste des offres, **alors** il voit l'offre **sans** nombre de candidatures.
- **Étant donné** une offre en Brouillon, **quand** 1004 appelle directement son adresse, **alors** le serveur refuse avec un message neutre (sans révéler que l'offre existe).
- **Étant donné** l'offre Pourvue rattachée à 1002, **quand** le MANAGER 1094 (non rattaché) la demande, **alors** le serveur refuse.
**Simplification assumée** : pas de candidature par le collaborateur lui-même (limite, QB-11).

### RG-REC-08 — Périmètre du manager sur les candidatures (ligne hiérarchique non étendue)
**Statut** : Proposée
**Validation** : non validée (question QB-13)
**Source** : CDC §7.1, §7.3 ; D-006 ; D-031 ; D-042 (QJ-14)
**Règle** : l'extension de la vue du manager à **toute sa ligne hiérarchique** (D-006) ne s'applique **qu'aux collaborateurs**, **pas aux candidats**. Un manager n'accède aux candidatures, notes, entretiens et fiches d'onboarding **que des offres qui lui sont rattachées**. Le supérieur hiérarchique du manager rattaché (1094 pour 1002) n'y a pas accès, sauf s'il est lui-même rattaché ou RH_ADMIN.
**Rôles concernés** : MANAGER.
**Cas limites** :
- Un manager rattaché à une offre de poste **dans le service d'un autre manager** → il suit uniquement les candidatures de **son** offre.
**Critères d'acceptation** :
- **Étant donné** l'offre rattachée à 1002, **quand** 1094 (DG, supérieur de 1002) demande le Kanban de cette offre, **alors** le serveur refuse **et** aucune donnée de candidat n'est renvoyée.
**Simplification assumée** : aucune (c'est la lecture stricte du CDC).

---

## 2. Pipeline candidats (Kanban)

### RG-REC-09 — Colonnes et contenu d'une carte
**Statut** : Proposée
**Source** : CDC §7.2 ; D-042 (QJ-12, QJ-14)
**Règle** :
1. Le Kanban d'une offre a **6 colonnes fixes**, dans cet ordre : **Nouveau → Présélectionné → Entretien planifié → Offre envoyée → Intégré** et **Refusé**. Les colonnes ne sont ni renommables ni supprimables.
2. Chaque carte affiche : **nom, prénom, date de candidature, source**. Aucune note chiffrée, aucun score, aucun pourcentage de correspondance (D-042 QJ-12).
3. Dans chaque colonne, les cartes sont triées par **date de candidature croissante** (la plus ancienne en haut), puis par nom.
4. Le déplacement se fait par **glisser-déposer** et par **boutons de déplacement** équivalents (CDC §7.2 « à défaut » ; accessibilité au clavier, CDC §11). Les deux passent par les mêmes contrôles serveur (RG-REC-11).
5. L'en-tête de chaque colonne affiche le **nombre de cartes**. **Amendé le 22/11/2026 (RG-FIL-07, D-111)** : quand un filtre est actif, l'en-tête affiche « n sur m » (n cartes retenues, m cartes de la colonne) ; sans filtre, « m ».
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Offre sans candidature → colonnes vides avec « Aucune candidature ».
- Deux cartes avec la même date de candidature → tri alphabétique sur le nom.
**Critères d'acceptation** :
- **Étant donné** le Kanban de « Chargé(e) de paie » avec Léa MARCHAND (candidature le 15/12/2026), Karim BENALI (16/12/2026) et Julie ROUSSEAU (17/12/2026) en « Nouveau », **quand** 1002 ouvre le Kanban, **alors** la colonne « Nouveau » affiche le nombre 3 et les cartes dans l'ordre MARCHAND, BENALI, ROUSSEAU, chacune avec nom, prénom, date et source.
**Simplification assumée** : pas de colonne personnalisable.

### RG-REC-10 — Saisie d'une candidature : qui, quand, où elle atterrit
**Statut** : Proposée
**Validation** : non validée (question QB-02)
**Source** : CDC §7.2, §7.3 ; QB-02 ; CLAUDE.md §11.5
**Règle** :
1. Le **RH_ADMIN** et le **manager rattaché** peuvent saisir une candidature (QB-02, option B). Le **candidat n'a pas de compte** et ne peut pas candidater lui-même.
2. Une candidature est rattachée à **une seule offre Publiée**. Refusée si l'offre est en Brouillon, Pourvue ou Annulée.
3. La carte est créée en colonne **« Nouveau »** avec la **date de candidature** (par défaut : date du jour).
4. La date de candidature ne peut **pas être future**, ni **antérieure à la date de publication** de l'offre.
5. **Source** : liste fermée **LinkedIn, Indeed, Candidature spontanée, Cooptation, Autre**. Une « candidature spontanée » est tout de même rattachée à une offre (pas de vivier).
6. Seules des **personnes fictives** sont saisies (CLAUDE.md §11.5) ; un bandeau le rappelle sur le formulaire.
**Rôles concernés** : RH_ADMIN, MANAGER (rattaché).
**Cas limites** :
- Date de candidature le 10/12/2026 pour une offre publiée le 14/12/2026 → refusée.
- Saisie par le manager 1094 (non rattaché) → refusée.
**Critères d'acceptation** :
- **Étant donné** l'offre publiée le 14/12/2026, **quand** le manager 1002 saisit Léa MARCHAND (`lea.marchand@example.org`, source LinkedIn, candidature 15/12/2026), **alors** la carte apparaît en « Nouveau » **et** l'historique contient « Candidature créée en Nouveau, 15/12/2026, par 1002 ».
- **Étant donné** la même offre, **quand** 1002 saisit une candidature datée du 10/12/2026, **alors** elle est refusée.
- **Étant donné** l'offre en « Pourvue », **quand** 1091 saisit un candidat, **alors** la saisie est refusée.
**Simplification assumée** : pas de portail candidat ni de candidature en ligne (le CDC n'en prévoit pas).

### RG-REC-11 — Transitions autorisées et interdites du Kanban
**Statut** : Proposée
**Validation** : non validée (question Q-07, option A précisée)
**Source** : CDC §7.2 ; Q-07 ; process-par-module.md (étape 5)
**Règle** : l'ordre des colonnes actives est 1 Nouveau, 2 Présélectionné, 3 Entretien planifié, 4 Offre envoyée.
| Mouvement | Autorisé ? |
|---|---|
| **Avancer d'une colonne** (1→2, 2→3, 3→4) | Oui |
| **Sauter une colonne** (1→3, 1→4, 2→4) | **Non** : une carte ne saute pas d'étape (sinon les taux de conversion seraient faussés) |
| **Reculer d'une colonne**, depuis une colonne active (2→1, 3→2, 4→3) | Oui, **tracé** dans l'historique |
| **Reculer de plusieurs colonnes** | Non (on recule d'une colonne à la fois) |
| **Vers « Refusé »** depuis **toute colonne active** | Oui, avec motif obligatoire (RG-REC-13) |
| **Vers « Intégré »** | Oui **uniquement depuis « Offre envoyée »**, avec date d'arrivée (RG-REC-28) |
| **Depuis « Intégré » ou « Refusé »** vers n'importe quelle colonne | **Non** : colonnes finales, **définitives** |
| **Vers la colonne actuelle** | Sans effet (aucun mouvement enregistré) |

Conditions complémentaires :
- Entrer en « **Entretien planifié** » exige qu'**au moins un entretien au statut « Planifié »** existe pour la candidature (RG-REC-25).
- **Reculer** depuis « Entretien planifié » est refusé tant qu'un entretien « Planifié » **à venir** existe : il faut d'abord l'annuler (RG-REC-25).
- Une offre **Pourvue ou Annulée** n'accepte plus aucun mouvement.
Chaque refus est signifié par un message explicite ; la carte revient à sa place.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché (selon RG-REC-12).
**Cas limites** :
- Glisser Léa MARCHAND de « Nouveau » à « Offre envoyée » → refusé.
- Reculer de « Offre envoyée » à « Entretien planifié » : autorisé, tracé ; la carte garde ses entretiens passés.
- Mouvement simultané par deux utilisateurs sur la même carte → le **second** reçoit « Cette candidature a été déplacée entre-temps » et rien n'est écrasé.
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND en « Nouveau », **quand** 1002 la glisse vers « Présélectionné », **alors** la carte change de colonne **et** l'historique contient une ligne « Nouveau → Présélectionné, date et heure, par 1002 ».
- **Étant donné** Léa MARCHAND en « Nouveau », **quand** 1091 tente (appel direct) de la passer en « Offre envoyée », **alors** le serveur refuse **et** la carte reste en « Nouveau ».
- **Étant donné** Karim BENALI en « Refusé », **quand** 1091 tente de le remettre en « Présélectionné », **alors** le serveur refuse.
- **Étant donné** Léa MARCHAND en « Présélectionné » **sans** entretien planifié, **quand** 1002 la glisse en « Entretien planifié », **alors** le déplacement est refusé avec « Planifiez d'abord un entretien ».
**Simplification assumée** : pas de déplacement libre ; avancée d'une colonne à la fois (S-REC-07).

### RG-REC-12 — Qui déplace quelle carte
**Statut** : Proposée
**Validation** : non validée (question QB-03, option B)
**Source** : CDC §7.2 ; QB-03
**Règle** :
- Le **RH_ADMIN** et le **manager rattaché** peuvent déplacer une carte entre **Nouveau, Présélectionné et Entretien planifié** (avancer et reculer) et vers **Refusé** depuis toute colonne active.
- Seul le **RH_ADMIN** peut déplacer une carte **vers « Offre envoyée »** (engagement de l'entreprise) et **vers « Intégré »** (décision d'embauche).
- Un manager qui reçoit un refus de contrôle sur ces deux colonnes voit « Cette étape est réservée au service RH ».
- Le **reculer depuis « Offre envoyée »** vers « Entretien planifié » est réservé au RH_ADMIN (annulation d'une offre).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Le manager veut proposer l'embauche → il le signale au RH hors de l'application (limite : pas de demande de passage dans l'outil).
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU en « Entretien planifié », **quand** 1002 tente de la glisser en « Offre envoyée », **alors** le serveur refuse **et** l'interface affiche « Cette étape est réservée au service RH ».
- **Étant donné** la même carte, **quand** 1091 la glisse en « Offre envoyée », **alors** le déplacement est accepté.
- **Étant donné** Karim BENALI en « Présélectionné », **quand** 1002 le refuse avec le motif « Compétences insuffisantes », **alors** le refus est accepté.
**Simplification assumée** : pas de demande de validation de l'embauche par le manager dans l'outil (S-REC-08).

### RG-REC-13 — Motif de refus obligatoire
**Statut** : Proposée
**Source** : CDC §7.2 (« Motif de refus obligatoire ») ; C. trav., art. L1132-1 (non-discrimination) ; CNIL (minimisation) ; process-par-module.md (étape 10a, MAN-RH-15)
**Règle** :
1. Le passage en « Refusé » exige un **motif choisi dans une liste fermée** : « Profil ne correspondant pas au poste », « Compétences insuffisantes », « Autre candidat retenu », « Désistement du candidat », « Prétentions salariales incompatibles », « Autre ». Le motif « Poste pourvu ou offre annulée » est réservé aux clôtures automatiques (RG-REC-15) et n'est pas proposé à la saisie.
2. Un **commentaire facultatif de 255 caractères au plus** peut s'ajouter. Au-dessus du champ : « Indiquez uniquement des éléments objectifs en lien avec le poste. ».
3. Sans motif, **le serveur refuse** le passage en Refusé, quel que soit le chemin (glisser-déposer, bouton, appel direct).
4. Le motif et le commentaire sont enregistrés dans l'historique ; ils sont visibles du RH_ADMIN et du manager rattaché uniquement.
5. Passage en Refusé = **point de départ de la durée de conservation** (RG-REC-21) ; la carte devient en **lecture seule** (plus de note, plus d'entretien).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Commentaire de 256 caractères → refusé.
- Motif « Autre » sans commentaire → accepté (commentaire facultatif, cf. D-063).
- Candidat qui se désiste avant « Offre envoyée » → « Désistement du candidat ».
**Critères d'acceptation** :
- **Étant donné** Karim BENALI en « Présélectionné », **quand** 1002 le glisse en « Refusé » sans choisir de motif, **alors** le passage est refusé avec « Choisissez un motif de refus » **et** Karim reste en « Présélectionné ».
- **Étant donné** la même situation, **quand** 1002 choisit « Compétences insuffisantes » le 17/12/2026, **alors** Karim est en « Refusé » **et** l'historique contient « Présélectionné → Refusé, motif : Compétences insuffisantes, 17/12/2026, par 1002 ».
- **Étant donné** Karim BENALI en « Refusé », **quand** 1091 tente d'ajouter une note, **alors** le serveur refuse (lecture seule).
**Simplification assumée** : le contenu des commentaires n'est pas contrôlé automatiquement ; seule la consigne d'objectivité est affichée (non-discrimination, art. L1132-1 ; S-REC-12).

### RG-REC-14 — Historique horodaté des mouvements
**Statut** : Proposée
**Source** : CDC §7.2 (« Historique horodaté »), §7.3 (« Historique complet des étapes franchies avec dates »), §11 (journalisation recommandée)
**Règle** : chaque candidature a un **historique** composé de lignes **non modifiables et non supprimables**, chacune avec : événement, colonne de départ, colonne d'arrivée, **date et heure** (fuseau Europe/Paris, format JJ/MM/AAAA HH:MM), **auteur** (nom et identifiant du collaborateur), motif pour un refus. Sont enregistrés : création de la candidature, tous les mouvements (avancée, retour en arrière, refus, intégration), la clôture automatique (RG-REC-15). L'historique est affiché du plus ancien au plus récent sur la fiche (RG-REC-17) et visible du RH_ADMIN et du manager rattaché.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché (lecture).
**Cas limites** :
- Retour en arrière : la ligne existe comme les autres, avec la mention « Retour en arrière ».
- Auteur devenu inactif plus tard → son nom reste affiché dans l'historique, avec la mention « inactif ».
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND déplacée de « Nouveau » à « Présélectionné » le 16/12/2026 à 09:30 par 1002 puis à « Entretien planifié » le 17/12/2026 à 11:00 par 1091, **quand** 1002 ouvre sa fiche, **alors** l'historique affiche 3 lignes (création, puis les deux mouvements) avec dates, heures et auteurs.
- **Étant donné** une ligne d'historique, **quand** un utilisateur tente de la modifier ou la supprimer (appel direct), **alors** le serveur refuse.
**Simplification assumée** : aucune.

### RG-REC-15 — Clôture d'une offre : sort des cartes restantes
**Statut** : Proposée
**Validation** : non validée (question QB-12)
**Source** : process-par-module.md (étape 12 : « les cartes restantes sont à clore ») ; QB-05 ; RG-REC-02
**Règle** : quand l'offre passe en **Pourvue** (automatique) ou en **Annulée** (RH_ADMIN), toutes les cartes encore en **colonne active** passent automatiquement en **« Refusé »** avec le motif « Poste pourvu ou offre annulée » ; l'historique l'enregistre (auteur : « Système », événement déclenché par l'utilisateur concerné). La durée de conservation de ces candidats démarre à cette date (RG-REC-21). Avant une annulation, une **confirmation** indique le nombre de cartes concernées.
**Rôles concernés** : RH_ADMIN ; système.
**Cas limites** :
- Offre sans carte active → aucune clôture.
- Offre annulée en Brouillon → aucune carte (impossible d'en avoir).
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie » avec Julie ROUSSEAU « Intégré » le 22/12/2026, Léa MARCHAND en « Entretien planifié » et Karim BENALI déjà « Refusé », **quand** l'offre passe en « Pourvue », **alors** Léa passe en « Refusé » avec le motif « Poste pourvu ou offre annulée » **et** Karim et Julie ne changent pas.
**Simplification assumée** : pas de message envoyé au candidat (l'application n'envoie aucun courriel).

### RG-REC-16 — Candidatures multiples et doublons
**Statut** : Proposée
**Source** : CDC §7.3 ; CNIL (minimisation)
**Règle** : sur **une même offre**, deux candidatures ne peuvent pas avoir le **même e-mail** (insensible à la casse) : « Une candidature avec cet e-mail existe déjà pour cette offre ». Sur **des offres différentes**, la même personne peut avoir **une candidature par offre** (deux fiches indépendantes, pas de fusion). L'e-mail est contrôlé en forme seulement (pas de vérification d'existence).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- `LEA.MARCHAND@example.org` et `lea.marchand@example.org` sur la même offre → doublon.
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND déjà candidate à « Chargé(e) de paie », **quand** 1002 saisit une seconde candidature avec `LEA.MARCHAND@example.org` sur la même offre, **alors** la saisie est refusée.
**Simplification assumée** : pas de vivier de candidats ni de détection d'un même candidat sur plusieurs offres (S-REC-09).

---

## 3. Fiche candidat

### RG-REC-17 — Contenu de la fiche et données autorisées
**Statut** : Proposée
**Source** : CDC §7.3 ; C. trav., art. L1221-6 (informations demandées au candidat : lien direct et nécessaire avec l'emploi, **simplifié**), L1132-1 (non-discrimination) ; D-042 (QJ-14) ; CNIL
**Règle** :
1. Données **de la fiche** (liste limitative) : nom, prénom, e-mail, téléphone, source, date de candidature, CV (RG-REC-18), compétences déclarées (RG-REC-19), notes d'entretien (RG-REC-20), historique (RG-REC-14), date de fin de conservation (RG-REC-21).
2. L'application **ne demande ni ne stocke** : date de naissance, âge, sexe, photo, nationalité, adresse, situation familiale, état de santé, opinions, rémunération actuelle, numéro de sécurité sociale. Aucun champ libre « autre information personnelle » n'est proposé.
3. La fiche s'ouvre en **panneau superposé** sur le Kanban (D-042 QJ-14). Elle est visible du **RH_ADMIN** et du **manager rattaché** uniquement ; tout autre rôle reçoit un refus du serveur.
4. Contrôles de forme : nom et prénom obligatoires ; e-mail valide et obligatoire ; téléphone facultatif (chiffres, espaces, points, tirets et « + », 20 caractères au plus) ; source obligatoire.
5. **Données de démonstration** : adresses en `@example.org` et numéros du type 06 39 98 xx xx (plage de numéros réservés à la fiction).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Téléphone « abc » → refusé.
- Nom en majuscules / minuscules : conservé tel que saisi (pas de transformation).
**Critères d'acceptation** :
- **Étant donné** le formulaire de saisie d'un candidat, **quand** on inspecte les champs proposés, **alors** il n'existe aucun champ date de naissance, photo, nationalité, adresse ni situation familiale.
- **Étant donné** Léa MARCHAND saisie par 1002, **quand** 1004 (COLLABORATEUR) appelle directement sa fiche, **alors** le serveur refuse **et** aucune donnée n'est renvoyée.
- **Étant donné** une saisie avec l'e-mail `lea.marchand` (sans `@`), **quand** 1002 enregistre, **alors** la saisie est refusée.
**Simplification assumée** : le contenu des notes libres n'est pas analysé pour détecter des critères discriminatoires (S-REC-12).

### RG-REC-18 — CV joint
**Statut** : Proposée
**Source** : CDC §7.3 (« upload PDF ou lien URL ») ; D-026 (limites de dépôt)
**Règle** : le CV est **facultatif**. Au choix : (a) **fichier PDF** (reconnu par son contenu et son extension, **2 Mo au plus**) ; (b) **lien URL** commençant par `https://` (255 caractères au plus). Un seul CV par candidature ; le remplacer écrase le précédent. Le fichier est stocké dans un espace **non public** ; il n'est lisible que par le RH_ADMIN et le manager rattaché via l'application. Tout autre format est refusé (« Seuls les fichiers PDF sont acceptés »).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Fichier `.pdf` qui est en réalité une image renommée → refusé.
- PDF de 2,5 Mo → refusé (« 2 Mo au plus »).
- Lien `http://exemple.org/cv` → refusé (HTTPS exigé).
**Critères d'acceptation** :
- **Étant donné** la fiche de Léa MARCHAND, **quand** 1002 joint `cv-lea-marchand.pdf` de 300 Ko, **alors** le CV est enregistré et ouvrable depuis la fiche par 1002 et 1091.
- **Étant donné** la même fiche, **quand** 1002 joint `cv.docx`, **alors** l'envoi est refusé.
**Simplification assumée** : pas d'analyse automatique du CV ; l'éventuel résumé par IA relève de D-043, hors de ce document.

### RG-REC-19 — Compétences déclarées et comparatif automatique
**Statut** : Proposée
**Source** : CDC §7.3 (« Comparatif automatique entre les compétences du candidat et les competences_cles des collaborateurs occupant le poste cible »), §7 (colonnes exploitées) ; D-024 ; D-034 ; D-042 (QJ-12) ; process-par-module.md (étapes 1 ter, 6)
**Règle** :
1. **Compétences déclarées** : liste libre, 20 au plus, 50 caractères chacune.
2. **Titulaires** du poste de référence = collaborateurs **actifs** (D-024, inactifs exclus) dont l'`intitule_poste` est celui de l'offre. Leurs `competences_cles` (séparées par `|` dans le fichier) sont **réunies** sans doublon.
3. Comparaison : **sans tenir compte des majuscules, des accents ni des espaces de début et de fin** ; l'égalité doit être **exacte** sur le reste (« Excel » est différent de « Microsoft Excel »).
4. Résultat affiché en **trois listes** : **communes**, **manquantes** (du poste, absentes chez le candidat), **supplémentaires** (chez le candidat seulement). **Aucun score, aucun pourcentage, aucun tri des candidats** (D-042 QJ-12) : le comparatif aide à la lecture, il ne décide pas.
5. Si l'offre n'a pas de poste de référence ou si **aucun titulaire actif** n'existe : « Aucun collaborateur actif n'occupe ce poste : comparatif impossible. ».
6. **Ajout (22/11/2026, RG-FIL-15, D-111)** : la recherche par mots dans les candidatures (RG-FIL-02, 03) est un outil **distinct** du comparatif : elle accepte les débuts de mot et les mots d'un libellé composé (« excel » trouve « Microsoft Excel »), alors que le comparatif exige l'égalité exacte du libellé. Les deux n'interagissent pas et aucun ne produit de score. Les points 1 à 5 et S-REC-10 sont **inchangés**.
7. **Ajout (22/11/2026, RG-FIL-16, D-112)** : un libellé de compétence qui contient un mot sensible de la liste fermée de RG-FIL-16 (handicap, maladie, enceinte, syndicat…) est **refusé** à l'enregistrement, avec le message neutre « Ce libellé ne semble pas être une compétence professionnelle. ».
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Compétence « SIRH » chez le candidat et « sirh » dans le fichier → commune.
- Compétence vide ou espaces seulement → ignorée.
- Poste de référence dont les titulaires sont tous inactifs → « comparatif impossible ».
**Critères d'acceptation** :
- **Étant donné** l'offre de poste de référence « Gestionnaire paie » (seule titulaire active : 1001, compétences Communication|SIRH|Recrutement|GPEC|Gestion admin RH) et Léa MARCHAND qui déclare « SIRH, Paie, Recrutement, Excel », **quand** 1002 ouvre la fiche, **alors** les **communes** sont SIRH et Recrutement, les **manquantes** Communication, GPEC et Gestion admin RH, les **supplémentaires** Paie et Excel, **et** aucun score n'est affiché.
- **Étant donné** une offre dont le poste de référence n'a plus de titulaire actif, **quand** on ouvre une fiche, **alors** le message « comparatif impossible » apparaît.
**Simplification assumée** : égalité exacte des libellés, sans synonymes ni proximité (S-REC-10).

### RG-REC-20 — Notes d'entretien : horodatage et visibilité
**Statut** : Proposée
**Source** : CDC §7.3 (« Notes d'entretien horodatées, visibles uniquement par RH_ADMIN et le MANAGER responsable ») ; D-043 ; C. trav., art. L1221-6, L1132-1
**Règle** :
1. Une **note** est un texte libre de **2 000 caractères au plus**, enregistré avec **date et heure** et **auteur**. Elle peut être rattachée à un entretien (facultatif).
2. Une note est **ajoutée, non modifiable** et **non supprimable** ; une correction se fait par une nouvelle note.
3. Les notes sont visibles **uniquement** du **RH_ADMIN** et du **manager rattaché** à l'offre ; **le serveur** applique cette règle pour chaque lecture. Un MANAGER non rattaché ou un COLLABORATEUR n'y accède pas, **même s'il est interlocuteur d'un entretien** (RG-REC-24).
4. Au-dessus de la zone de saisie : « Notez uniquement des éléments objectifs en lien avec le poste. ». **Aucune note chiffrée, aucun score, aucune décision n'est générée par l'application** (RG-REC-27).
5. Aucune note ne peut être ajoutée une fois la carte en « Refusé » ou « Intégré » (lecture seule).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Note de 2 001 caractères → refusée.
- Le manager rattaché devient inactif : ses notes restent lisibles par le RH_ADMIN, avec son nom et la mention « inactif ».
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND en « Entretien planifié », **quand** 1002 ajoute le 07/01/2027 à 15:10 la note « Bonne maîtrise de la paie, à confirmer sur la DSN », **alors** la note apparaît avec « 07/01/2027 15:10 — 1002 ».
- **Étant donné** cette note, **quand** 1094 (non rattaché) ou 1004 (interlocuteur de l'entretien) demande les notes de Léa, **alors** le serveur refuse **et** ne renvoie aucun texte.
- **Étant donné** cette note, **quand** 1002 tente de la modifier (appel direct), **alors** le serveur refuse.
**Simplification assumée** : pas de modification de note ; pas de contrôle du contenu (S-REC-12).

### RG-REC-21 — Durée de conservation affichée
**Statut** : Proposée
**Validation** : non validée (question QB-06)
**Source** : CDC §7.3 (encadré « Données des candidats ») ; annexe C (« 2 ans après le dernier contact », CNIL — référentiel recrutement) ; D-042 (QS-04) ; QB-06
**Règle** :
1. Pour un candidat **Refusé** : **date de fin de conservation = date du passage en Refusé + 2 ans** (même jour et même mois ; si le jour n'existe pas, par exemple le 29/02, le dernier jour du mois : 28/02). Affichée sur la fiche : « Conservation jusqu'au JJ/MM/AAAA (2 ans après la fin de la candidature) ».
2. Une carte Refusée étant en **lecture seule** (RG-REC-13), la date du refus **est** la date du dernier contact.
3. Candidature **en cours** (colonne active) : « Conservation : calculée à la décision (2 ans après un refus) ».
4. Candidat **Intégré** : « Durée de conservation non applicable : les données sont reprises dans le dossier du salarié ».
5. **Aucune purge n'est exécutée pendant le projet** (D-042 QS-04) ; la mention est informative. Le texte précise : « En production, les candidatures non retenues seraient supprimées ou anonymisées à cette date. ».
**Rôles concernés** : RH_ADMIN, MANAGER rattaché (lecture).
**Cas limites** :
- Refus le 28/02/2027 → conservation jusqu'au 28/02/2029.
- Refus le 29/02/2028 → conservation jusqu'au 28/02/2030.
- Candidature clôturée automatiquement (RG-REC-15) → même calcul à la date de clôture.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI refusé le 17/12/2026, **quand** 1002 ouvre sa fiche, **alors** elle affiche « Conservation jusqu'au 17/12/2028 ».
- **Étant donné** Léa MARCHAND en « Entretien planifié », **quand** on ouvre sa fiche, **alors** elle affiche « Conservation : calculée à la décision ».
- **Étant donné** Julie ROUSSEAU « Intégrée », **quand** on ouvre sa fiche, **alors** elle affiche « Durée de conservation non applicable ».
**Simplification assumée** : durée fixée à 2 ans à partir du refus, sans recueil du consentement à une conservation plus longue ni purge réelle (S-REC-11).

### RG-REC-22 — Candidat interne (un collaborateur qui postule)
**Statut** : Proposée
**Validation** : non validée (question QB-11)
**Source** : QB-11 ; D-006
**Règle** : le module **ne gère pas** les candidatures internes. Une personne qui travaille déjà dans l'entreprise n'est pas reliée à sa fiche collaborateur ; si le RH la saisit comme candidate, elle est traitée comme un candidat externe (fiche indépendante). Aucun contrôle ne rapproche l'e-mail d'un candidat de celui d'un collaborateur. Limite documentée dans le README.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Un candidat saisi avec l'e-mail `c.fontaine@entreprise.fr` (celui de 1004) → accepté, sans lien ni alerte.
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie », **quand** 1091 saisit un candidat avec l'e-mail de 1004, **alors** la candidature est créée **et** aucune donnée de la fiche de 1004 (service, salaire, solde) n'apparaît sur la fiche candidat.
**Simplification assumée** : candidatures internes non gérées (S-REC-13).

---

## 4. Entretiens de recrutement

### RG-REC-23 — Planification d'un entretien
**Statut** : Proposée
**Source** : CDC §7.4 ; RG-GTA-51, 52, 58 (jours ouvrés, fériés, calendrier 2026-2027)
**Règle** :
1. Le bouton « **Planifier un entretien** » est sur la fiche d'un candidat dont la carte est en **colonne active** ; il est absent pour un candidat Refusé ou Intégré et sur une offre Pourvue ou Annulée.
2. Champs : **type** (Téléphonique, Visio, Présentiel), **date**, **heure de début**, **durée** (en minutes, de 15 à 240, par pas de 15), **interlocuteur(s)** (RG-REC-24). Tous obligatoires, **1 à 5 interlocuteurs**.
3. L'**instant** de début doit être **dans le futur** (heure Europe/Paris).
4. Un **avertissement non bloquant** est affiché si la date est un **samedi, un dimanche ou un jour férié** (calendrier de RG-GTA-52).
5. Un entretien a un statut : **Planifié → Réalisé** ou **Planifié → Annulé** (RG-REC-25).
6. Qui planifie : RH_ADMIN et manager rattaché.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Entretien le vendredi 01/01/2027 (Jour de l'an) → avertissement « jour férié ».
- Entretien le samedi 09/01/2027 → avertissement « week-end ».
- Durée 50 minutes → refusée (pas de 15).
- Aucun contrôle de chevauchement entre deux entretiens du même candidat (limite).
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND en « Présélectionné », **quand** 1002 planifie une visio le jeudi 07/01/2027 à 14:00, 45 minutes, avec 1002 et 1004 comme interlocuteurs, **alors** l'entretien est enregistré au statut « Planifié » **et** apparaît au calendrier le 07/01/2027 à 14:00.
- **Étant donné** la même saisie à la date du vendredi 01/01/2027, **quand** 1002 enregistre, **alors** l'entretien est accepté **avec** l'avertissement « jour férié ».
- **Étant donné** une saisie à une date et heure déjà passées, **quand** 1002 enregistre, **alors** elle est refusée.
**Simplification assumée** : pas de gestion des salles ni de disponibilités des candidats (S-REC-14).

### RG-REC-24 — Interlocuteurs et lien avec les absences (GTA)
**Statut** : Proposée
**Validation** : non validée (question QB-17)
**Source** : CDC §7.4 (« interlocuteur(s) choisis parmi les collaborateurs du CSV ») ; D-024 ; D-044 ; RG-GTA-61, 85 ; process-par-module.md (étape 7, NOUV-RH-06)
**Règle** :
1. Les interlocuteurs sont choisis parmi les **collaborateurs actifs** (les inactifs sont absents de la liste, D-024) ; tout profil est admis (RH_ADMIN, MANAGER, COLLABORATEUR).
2. Si un interlocuteur a, **le jour de l'entretien**, une absence **validée ou « prise en compte »** (Maladie comprise) selon le socle GTA, un **avertissement non bloquant** s'affiche : « [Nom] est absent(e) ce jour-là. ». **Le type d'absence n'est jamais indiqué** (RG-GTA-85, D-044) ; une demande **en attente** ne déclenche pas d'avertissement. Le matin / l'après-midi n'est pas distingué : tout jour d'absence, même une demi-journée, déclenche l'avertissement.
3. Être interlocuteur **ne donne aucun droit** sur le candidat, ses notes ou l'offre (RG-REC-20). Le collaborateur interlocuteur **ne voit pas** l'entretien dans l'application (option A de QB-17).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Interlocuteur 1006 (inactif) → absent de la liste de choix.
- Interlocuteur freelance avec une absence « Autre » déclarée ce jour → avertissement identique.
- Interlocuteur choisi qui devient inactif après la planification → l'entretien reste, son nom est suivi de « inactif ».
**Critères d'acceptation** :
- **Étant donné** 1004 avec une absence validée du lundi 04/01/2027 au vendredi 08/01/2027 (quel qu'en soit le type), **quand** 1002 planifie l'entretien de Léa le 07/01/2027 avec 1004 comme interlocuteur, **alors** l'avertissement « FONTAINE Christophe est absent(e) ce jour-là. » apparaît **sans** mention du type **et** l'entretien peut être enregistré.
- **Étant donné** 1004 sans aucune absence le 07/01/2027, **quand** la même planification est saisie, **alors** aucun avertissement.
- **Étant donné** la liste de choix des interlocuteurs, **quand** on la consulte, **alors** 1006 n'y figure pas.
**Simplification assumée** : avertissement à la journée seulement ; pas de blocage ; l'interlocuteur est prévenu hors de l'application (S-REC-14).

### RG-REC-25 — Statuts d'un entretien et lien avec la colonne « Entretien planifié »
**Statut** : Proposée
**Validation** : non validée (question QB-15)
**Source** : CDC §7.2 (colonne « Entretien planifié »), §7.4 ; process-par-module.md (scénario du CDC : « déplacé jusqu'à Entretien planifié avec un entretien au calendrier »)
**Règle** :
1. Statuts : **Planifié** (à la création), **Réalisé**, **Annulé**. Transitions : Planifié → Réalisé (à partir de l'**heure de début**), Planifié → Annulé. Réalisé et Annulé sont définitifs. Seuls le RH_ADMIN et le manager rattaché les changent.
2. **Lien avec le Kanban** : une carte ne peut **entrer** en « Entretien planifié » que si au moins un entretien « Planifié » existe pour elle (RG-REC-11). En pratique, l'interface propose « Planifier un entretien » dès que le déplacement est tenté sans entretien, puis déplace la carte une fois l'entretien enregistré.
3. Annuler le **dernier** entretien « Planifié » d'une carte en « Entretien planifié » **ne la fait pas reculer** automatiquement : le RH décide. En revanche, tant qu'un entretien « Planifié » à venir existe, la carte ne peut pas reculer (RG-REC-11).
4. Un entretien « Planifié » dont l'heure de début est passée affiche « À renseigner » jusqu'à ce qu'il soit passé en Réalisé ou Annulé ; il reste visible au calendrier.
5. Le **compte rendu** de l'entretien est constitué des **notes** rattachées (RG-REC-20) ; il n'est pas obligatoire pour passer l'entretien en Réalisé.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Passer en Réalisé un entretien du 07/01/2027 14:00 le 07/01/2027 à 13:00 → refusé (pas encore commencé).
- Un candidat avec deux entretiens (téléphonique puis présentiel) : la carte reste en « Entretien planifié ».
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND en « Présélectionné » avec l'entretien du 07/01/2027 à 14:00 « Planifié », **quand** 1002 la glisse en « Entretien planifié », **alors** le déplacement est accepté.
- **Étant donné** la même carte en « Entretien planifié » avec cet entretien « Planifié », **quand** 1002 tente de la reculer en « Présélectionné », **alors** le déplacement est refusé avec « Annulez d'abord l'entretien planifié ».
- **Étant donné** l'entretien du 07/01/2027 à 14:00, **quand** 1002 le passe en « Réalisé » le 07/01/2027 à 15:10, **alors** le statut devient « Réalisé ».
**Simplification assumée** : pas de report d'entretien (annuler puis replanifier).

### RG-REC-26 — Calendrier des entretiens et rappel des 7 prochains jours
**Statut** : Proposée
**Source** : CDC §7.4 (« Calendrier hebdomadaire ou mensuel » ; « Rappel dans le tableau de bord : entretiens des 7 prochains jours ») ; RG-GTA-118 (alertes) ; D-066 (QTR-02 : nombres seulement dans les stories)
**Règle** :
1. Le **calendrier** propose une vue **semaine** et une vue **mois**. Il affiche les entretiens **Planifiés et Réalisés** (les Annulés sont masqués).
2. Il est visible du **RH_ADMIN** (tous les entretiens) et du **manager rattaché** (**ses offres seulement**). Un COLLABORATEUR n'y a pas accès.
3. **Rappel des 7 prochains jours** : entretiens au statut **Planifié** dont la date est **comprise entre aujourd'hui et aujourd'hui + 6 jours inclus** (7 jours calendaires, aujourd'hui compris), affichés dans le tableau de bord du RH_ADMIN et du manager rattaché, avec date, heure, type, candidat et poste. Dans une story ou une notification, **seul le nombre** est indiqué.
4. L'heure d'un entretien déjà commencé aujourd'hui reste visible jusqu'à la fin de la journée.
5. (D-091) Ce rappel reste une **carte séparée** de la carte « À faire maintenant » (rappel nominatif imposé par le CDC §7.4). Elle est **masquée quand elle est vide** (le texte « Aucun entretien dans les 7 prochains jours. » n'est plus affiché sur l'accueil) et « Tout est à jour. » n'apparaît **jamais à côté d'elle** (RG-GTA-141). Les candidatures « Nouveau » ne sont plus dans cette carte mais une ligne de « À faire maintenant ».
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Entretien le 07/01/2027 : le rappel apparaît du 01/01/2027 au 07/01/2027 inclus ; **absent** le 31/12/2026 (J+7) et **présent** le 01/01/2027 (J+6).
- Aucun entretien dans les 7 jours → la carte est **masquée** sur l'accueil (D-091) ; le texte « Aucun entretien dans les 7 prochains jours. » peut rester dans le calendrier lui-même.
**Critères d'acceptation** :
- **Étant donné** l'entretien de Léa le 07/01/2027 à 14:00 (offre de 1002), **quand** 1002 ouvre le tableau de bord le 01/01/2027, **alors** le rappel affiche cet entretien ; **le 31/12/2026**, il ne l'affiche pas.
- **Étant donné** le même entretien, **quand** 1094 (non rattaché) ouvre le calendrier, **alors** l'entretien n'y figure pas.
- **Étant donné** 1002 sans entretien de recrutement du 01/01/2027 au 07/01/2027, **quand** il ouvre l'accueil le 01/01/2027, **alors** la carte « Entretiens de recrutement » n'est pas affichée (pas de carte vide).
- **Étant donné** 1002 avec l'entretien de Léa le 07/01/2027 et aucune autre ligne à faire, **quand** il ouvre l'accueil le 01/01/2027, **alors** la carte de recrutement est affichée et « Tout est à jour. » n'apparaît pas.
**Simplification assumée** : pas de synchronisation avec un agenda externe ; l'export .ics éventuel dépend de D-048.

### RG-REC-27 — Aucune note chiffrée, aucune décision automatique
**Statut** : Proposée
**Source** : D-043 (« Jules ne note jamais ») ; RGPD art. 22 (décision individuelle automatisée) ; D-042 (QJ-12)
**Règle** : l'application **ne calcule ni score, ni note, ni classement, ni recommandation d'embauche** pour un candidat. Le comparatif de compétences (RG-REC-19) est une aide à la lecture ; les déplacements de cartes et les décisions de refus ou d'embauche sont **toujours le fait d'un humain** identifié dans l'historique. Toute fonction d'IA ultérieure (D-043) passe par le circuit complet et ne remplace jamais cette règle.
**Rôles concernés** : tous.
**Cas limites** :
- Tri des cartes « par pertinence » → absent (RG-REC-09).
**Critères d'acceptation** :
- **Étant donné** le Kanban de « Chargé(e) de paie », **quand** on inspecte les cartes et la fiche de Léa MARCHAND, **alors** aucun score, pourcentage ni classement n'est affiché.
**Simplification assumée** : aucune.

---

## 5. Décision d'embauche

### RG-REC-28 — Passage en « Intégré » : date d'arrivée, confirmation, caractère définitif
**Statut** : Proposée
**Validation** : non validée (questions QB-03, QB-16)
**Source** : CDC §7.2, §7.5 ; QB-03 ; Q-07 ; process-par-module.md (étape 10b)
**Règle** :
1. Le passage en « Intégré » est **réservé au RH_ADMIN** et possible **uniquement depuis « Offre envoyée »** (RG-REC-11, RG-REC-12).
2. Il exige la saisie de la **date d'arrivée**, qui doit être **supérieure ou égale à la date du jour**. Un **avertissement non bloquant** apparaît si ce jour est un samedi, un dimanche ou un férié (RG-GTA-52). Une **fenêtre de confirmation** rappelle que l'action est définitive et que l'offre passera en « Pourvue ».
3. La **date du passage en Intégré** (date et heure de l'action) et la **date d'arrivée** sont deux données distinctes, toutes deux enregistrées.
4. « Intégré » est **définitif** (Q-07), **même après la création du collaborateur** (RG-REC-48). En revanche, le RH_ADMIN peut **corriger la date d'arrivée** de la fiche d'onboarding (correction tracée, la nouvelle date doit être **supérieure ou égale à la date du jour**) ; la fin de période d'essai est alors recalculée (RG-REC-32). **Si le collaborateur a déjà été créé** (RG-REC-34), la correction n'est possible **que tant que l'ancienne date d'arrivée n'est pas atteinte** et elle met aussi à jour la `date_embauche` du collaborateur et son statut (RG-REC-44) ; une fois la date d'arrivée atteinte, elle est verrouillée (question QB-22).
5. Le passage en Intégré **déclenche** la génération de la fiche d'onboarding (RG-REC-30) et la clôture de l'offre (RG-REC-29). Il **ne crée pas** le collaborateur : c'est une action distincte du RH_ADMIN (RG-REC-34).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Date d'arrivée dans le passé (21/12/2026 saisie le 22/12/2026) → refusée.
- Date d'arrivée le samedi 02/01/2027 → acceptée avec avertissement.
- Embauche passée le 22/12/2026 pour une arrivée le 04/01/2027 : le recrutement est daté du **22/12/2026** pour les statistiques (RG-REC-36, 39).
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU en « Offre envoyée », **quand** 1091 la passe en « Intégré » le mardi 22/12/2026 avec une date d'arrivée au lundi 04/01/2027 et confirme, **alors** la carte est en « Intégré », la fiche d'onboarding est générée **et** l'offre est « Pourvue ».
- **Étant donné** la même action sans date d'arrivée, **quand** 1091 valide, **alors** elle est refusée.
- **Étant donné** Julie ROUSSEAU « Intégré », **quand** 1091 tente (appel direct) de la remettre en « Offre envoyée », **alors** le serveur refuse.
- **Étant donné** Julie « Intégrée » avec arrivée le 04/01/2027 et collaborateur **déjà créé** (1101, RG-REC-34), **quand** 1091 reporte l'arrivée au lundi 11/01/2027 le 28/12/2026, **alors** la `date_embauche` de 1101 devient 2027-01-11 **et** son statut reste « Inactif — Embauche à venir le 11/01/2027 » ; **quand** il tente la même correction le 05/01/2027, **alors** elle est refusée (date d'arrivée atteinte).
**Simplification assumée** : décision d'embauche non annulable ; pas de gestion d'un désistement après « Intégré » (S-REC-15).

### RG-REC-29 — L'offre passe automatiquement en « Pourvue »
**Statut** : Proposée
**Source** : D-046 point 5 (« offre Pourvue reliée au Kanban ») ; QB-04
**Règle** : au passage d'une carte en « Intégré », l'offre passe **immédiatement** en « Pourvue » dans la même opération (tout réussit ou tout échoue). Les cartes restantes sont traitées selon RG-REC-15. L'offre disparaît de la liste des offres actives (RG-REC-07).
**Rôles concernés** : système.
**Cas limites** :
- Échec de la génération de la fiche d'onboarding → le passage en Intégré est annulé et un message d'erreur l'indique ; l'offre reste Publiée.
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU passée en « Intégré » le 22/12/2026, **quand** le COLLABORATEUR 1004 ouvre la liste des offres actives, **alors** « Chargé(e) de paie » n'y figure plus **et** 1091 la voit en « Pourvue ».
**Simplification assumée** : aucune.

---

## 6. Onboarding et intégration

### RG-REC-30 — Génération automatique de la fiche d'onboarding
**Statut** : Proposée
**Source** : CDC §7.5 ; D-046 point 5 ; process-par-module.md (étapes 11 et 13)
**Règle** :
1. **Une** fiche d'onboarding est créée **automatiquement** pour chaque carte passée en « Intégré », et ne l'est qu'une seule fois.
2. Elle reprend : identité du nouvel arrivant (nom, prénom), intitulé et service de l'offre, type de contrat, niveau de classification cible (et catégorie), **manager rattaché**, **date d'arrivée**, **date du passage en Intégré**, **fin de période d'essai** (RG-REC-32).
3. **Checklist de 6 tâches fixes** (CDC §7.5), non modifiables : 1 **Accueil RH** ; 2 **Remise du matériel** ; 3 **Accès informatiques** ; 4 **Présentation de l'équipe** ; 5 **Formation d'intégration** ; 6 **Fin de période d'essai** (jalon, RG-REC-32).
4. La fiche ne contient **ni notes d'entretien, ni motif de refus, ni e-mail, ni téléphone, ni CV**.
5. Visible du **RH_ADMIN** et du **manager rattaché** ; reste consultable après « Pourvue ».
6. Un bloc « **Collaborateur** » affiche l'état du lien avec le socle GTA : « Fiche collaborateur non créée » (avec le bouton « Créer le collaborateur » pour le RH_ADMIN seulement, RG-REC-34) ou « Fiche collaborateur créée : identifiant 1101, le 22/12/2026 par 1091 » (RG-REC-34).
**Rôles concernés** : système (génération) ; RH_ADMIN, MANAGER rattaché (consultation).
**Cas limites** :
- Un second « Intégré » sur la même offre est impossible (RG-REC-04) : pas de seconde fiche.
- Aucune tâche cochée à la création : avancement 0 / 6 (0 %).
- La création du collaborateur (RG-REC-34) **ne coche aucune tâche** : « Accès informatiques » reste cochée à la main par le manager ou le RH_ADMIN, même si le compte de connexion de l'application existe.
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU « Intégrée » le 22/12/2026 (arrivée le 04/01/2027), **quand** 1002 ouvre sa fiche d'onboarding, **alors** il voit les 6 tâches non cochées, le manager (1002), le service RH, le type CDI, la date d'arrivée 04/01/2027 **et** aucun e-mail ni note d'entretien.
- **Étant donné** la fiche d'onboarding de Julie, **quand** 1094 (non rattaché) l'appelle directement, **alors** le serveur refuse.
**Simplification assumée** : liste de tâches **fixe**, non paramétrable par service (S-REC-16).

### RG-REC-31 — Qui coche quoi, traçabilité et avancement
**Statut** : Proposée
**Validation** : non validée (question QB-07, option B)
**Source** : CDC §7.5 (« Checklist d'intégration que le MANAGER coche au fur et à mesure ») ; QB-07 ; D-031
**Règle** :
1. La tâche **1 Accueil RH** est cochée par le **RH_ADMIN** ; les tâches **2 à 5** (et 6, RG-REC-32) par le **manager rattaché** ; le RH_ADMIN peut aussi cocher les tâches 2 à 6 (dépannage). Un manager **ne peut pas** cocher la tâche 1.
2. Chaque case cochée enregistre **date, heure et auteur** ; on peut **décocher** (même droit que cocher) ; chaque cochage et décochage est tracé.
3. **Avancement** = tâches cochées ÷ tâches applicables, en pourcentage **arrondi à l'unité**. La tâche 6 « Sans objet » (RG-REC-32) n'est pas comptée : l'avancement est alors sur 5.
4. Les cases sont modifiables tant que l'offre est suivie ; **aucune échéance** n'est inventée, sauf la fin de période d'essai.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- 3 tâches cochées sur 6 → 50 %.
- 2 tâches cochées sur 5 → 40 %.
- 1 tâche sur 6 → 17 % (16,67 arrondi).
**Critères d'acceptation** :
- **Étant donné** la fiche d'onboarding de Julie, **quand** 1002 coche « Remise du matériel » le 04/01/2027 à 09:00, **alors** la tâche affiche « 04/01/2027 09:00 — 1002 » **et** l'avancement vaut 17 %.
- **Étant donné** la même fiche, **quand** 1002 tente de cocher « Accueil RH » (appel direct), **alors** le serveur refuse.
- **Étant donné** « Accueil RH » cochée par 1091 puis « Remise du matériel » et « Accès informatiques » par 1002, **quand** on consulte la fiche, **alors** l'avancement vaut 50 %.
**Simplification assumée** : pas de rappels automatiques ni d'échéances par tâche (S-REC-16).

### RG-REC-32 — Fin de période d'essai (jalon)
**Statut** : Proposée
**Source** : C. trav., art. L1221-19 (2 mois employés, 3 mois agents de maîtrise et techniciens, 4 mois cadres — **simplifié**), L1242-10 (CDD), L6222-16 (apprentissage, à revérifier sur Légifrance) ; D-020 ; D-037 ; D-046 point 5 ; RG-GTA-42 ; CDC §9.2
**Règle** :
1. **CDI uniquement** : durée maximale légale selon la **catégorie** déduite du niveau cible de l'offre (RG-GTA-42) : **Employé 2 mois, TAM 3 mois, Cadre 4 mois**.
2. **Date de fin** = le **jour précédant** le même quantième dans le mois d'échéance, à partir de la **date d'arrivée**. Si ce quantième n'existe pas dans le mois d'échéance, la fin est le **dernier jour de ce mois**.
3. Affichage : « Fin de période d'essai : JJ/MM/AAAA (durée maximale légale ; la durée réelle est celle du contrat ; renouvellement non géré) ».
4. **CDD, Alternance** : « Selon le contrat (art. L1242-10 pour le CDD ; art. L6222-16 pour l'apprentissage), non calculée ». **Stage, Freelance** : « Sans objet ». La tâche 6 est alors « Sans objet » et sort de l'avancement (RG-REC-31).
5. La tâche 6 peut être cochée **à partir de la date de fin** ; avant, elle est affichée « À venir ».
6. Si le RH_ADMIN corrige la date d'arrivée (RG-REC-28), la date de fin est **recalculée** immédiatement.
7. **Après création du collaborateur** (RG-REC-34), le calcul utilise le **niveau de classification retenu dans le formulaire de création** (RG-REC-42), qui peut différer du niveau cible de l'offre ; le **type de contrat** reste celui de l'offre (non modifiable). Le calcul est refait à la création.
**Rôles concernés** : système ; RH_ADMIN, MANAGER rattaché (lecture et cochage).
**Cas limites** :
| Arrivée | Catégorie | Calcul | Fin |
|---|---|---|---|
| lundi 04/01/2027 | Employé (2 mois) | 04/03/2027 moins 1 jour | **03/03/2027** |
| lundi 04/01/2027 | TAM (3 mois) | 04/04/2027 moins 1 jour | **03/04/2027** (samedi, non décalée) |
| lundi 04/01/2027 | Cadre (4 mois) | 04/05/2027 moins 1 jour | **03/05/2027** |
| mardi 29/12/2026 | Employé | 29/02/2027 n'existe pas | **28/02/2027** (dernier jour du mois) |
| jeudi 31/12/2026 | Employé | 31/02/2027 n'existe pas | **28/02/2027** |
| lundi 28/12/2026 | Employé | 28/02/2027 moins 1 jour | **27/02/2027** |
- Arrivée un 31/05/2027, TAM (3 mois) → 31/08/2027 moins 1 jour = **30/08/2027**.
- Le **renouvellement** est hors périmètre (RG-REC-32 ne le calcule pas).
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU (offre CDI, niveau cible Employé N3, arrivée le 04/01/2027), **quand** 1002 ouvre la fiche, **alors** « Fin de période d'essai : 03/03/2027 ».
- **Étant donné** la même fiche, **quand** 1091 corrige la date d'arrivée au lundi 11/01/2027, **alors** la fin devient **10/03/2027**.
- **Étant donné** une offre CDD avec arrivée le 04/01/2027, **quand** on ouvre la fiche, **alors** « Selon le contrat… non calculée » **et** l'avancement est calculé sur 5 tâches.
- **Étant donné** une offre Stage, **quand** on ouvre la fiche, **alors** « Sans objet ».
- **Étant donné** Julie (offre CDI, niveau cible Employé N3, arrivée le 04/01/2027), **quand** 1091 crée le collaborateur en retenant le niveau « TAM N1 », **alors** la fin de période d'essai devient **03/04/2027** (3 mois).
**Simplification assumée** : durées légales **maximales** ; pas de durée contractuelle ni conventionnelle plus courte, ni de renouvellement, ni de prise en compte d'un stage préalable (S-REC-17).

### RG-REC-33 — Export PDF de la fiche d'onboarding
**Statut** : Proposée
**Source** : CDC §7.5 (« Export PDF »), §11 (export PDF obligatoire), critère de qualité (« utilisable le jour J ») ; D-042 (QJ-14) ; D-046 point 5 ; RG-GTA-108 (nom de fichier)
**Règle** :
1. Le **RH_ADMIN** et le **manager rattaché** peuvent exporter la fiche en PDF, **généré par le serveur**.
2. Modèle commun « **document officiel** », **sans Jules** : en-tête de l'entreprise fictive, mention « Document fictif — projet pédagogique », **date et heure d'édition**, **pagination** (« Page 1 / 1 »), **zones de signature** (nouvel arrivant, manager, RH).
3. Contenu : identité (nom, prénom), **identifiant collaborateur** (ou « Non créé »), intitulé, service, type de contrat, niveau, manager (nom), date d'arrivée, **fin de période d'essai** (ou la mention de RG-REC-32), **les 6 tâches** avec case cochée ou non, responsable, date et auteur du cochage, **avancement**.
4. **Jamais** dans le PDF : e-mail, téléphone, CV, notes d'entretien, motif de refus, salaire, date de naissance.
5. Nom du fichier : `onboarding_NOM_Prenom_AAAA-MM-JJ.pdf` (date d'arrivée ; sans accents ni espaces).
6. Le PDF reflète l'**état au moment de l'export** ; chaque export est tracé (RG-REC-40).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Export juste après la génération (aucune case cochée) → PDF utilisable, cases vides.
- Nom composé (« DE LA ROCHE ») → remplacé par `DE_LA_ROCHE` dans le nom de fichier.
**Critères d'acceptation** :
- **Étant donné** la fiche de Julie ROUSSEAU avec « Remise du matériel » cochée le 04/01/2027 à 09:00, **quand** 1002 exporte le PDF, **alors** le fichier `onboarding_ROUSSEAU_Julie_2027-01-04.pdf` contient le nom, le poste « Chargé(e) de paie », la date d'arrivée 04/01/2027, la fin de période d'essai 03/03/2027, les 6 tâches dont 1 cochée, l'avancement 17 %, la mention « Document fictif — projet pédagogique », la date d'édition **et** aucune note d'entretien.
- **Étant donné** la même fiche, **quand** 1004 (COLLABORATEUR) appelle l'export (appel direct), **alors** le serveur refuse.
**Simplification assumée** : un seul modèle de PDF, sans personnalisation (S-REC-16).

### RG-REC-34 — Création du collaborateur depuis la fiche d'onboarding (principe, droits, lien durable)
**Statut** : Proposée
**Validation** : non validée — réécrite le 18/11/2026 (D-071 : QB-14 tranchée en option C encadrée ; remplace la version « lien saisi à la main »)
**Source** : D-071 ; D-006 ; D-024 ; D-049 ; D-050 ; D-032 ; RG-GTA-26, 28, 29, 47
**Règle** :
1. Quand une carte est « Intégré », la fiche d'onboarding est générée (RG-REC-30) et son bloc « Collaborateur » propose le bouton « **Créer le collaborateur** ». **Aucune création n'est automatique** : rien n'est créé tant que le RH_ADMIN n'a pas rempli et validé le formulaire (RG-REC-42).
2. Le bouton et l'action sont réservés au **RH_ADMIN actif** : le serveur **revérifie en base** que l'appelant est RH_ADMIN actif avant toute création (D-049). Le MANAGER rattaché ne le voit pas et son appel direct est refusé.
3. Le bouton n'existe que si **toutes** les conditions sont réunies : carte « Intégré » ; fiche d'onboarding non encore reliée à un collaborateur (RG-REC-46) ; offre **non** liée à un autre collaborateur.
4. **Lien durable** : après création, la fiche d'onboarding mémorise l'**identifiant** du collaborateur créé, la date et l'auteur de la création. Le lien est enregistré par identifiant : il **survit aux réimports** (RG-REC-47) et à un passage du collaborateur en inactif. La fiche d'onboarding affiche « Fiche collaborateur créée : identifiant 1101 » avec un lien vers la fiche **uniquement** pour les utilisateurs qui ont déjà droit à cette fiche (RG-GTA-47, D-006) ; un manager ne reçoit **pas** de lien vers un collaborateur **inactif** (D-032). Sur la fiche du collaborateur, la mention « Issu du recrutement (offre … ) » n'est visible que du **RH_ADMIN** et du **manager rattaché à l'offre**.
5. La création est **tracée** (RG-REC-40). Le **nouvel arrivant n'a pas accès** aux données de recrutement le concernant (limite).
6. Le **CSV reste la voie de chargement initial** et de mise à jour en masse ; la création depuis l'onboarding n'est prévue que pour un candidat intégré.
**Rôles concernés** : RH_ADMIN (création) ; MANAGER rattaché (lecture du lien).
**Cas limites** :
- Le RH_ADMIN ne crée jamais le collaborateur : la fiche d'onboarding reste utilisable (checklist, PDF) avec « Fiche collaborateur non créée » ; aucune échéance.
- Candidat **non intégré** (Refusé, ou colonne active) : aucun bouton, appel direct refusé.
- RH_ADMIN dont le contrat vient d'expirer (devenu inactif) → refus par le serveur.
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU « Intégrée » le 22/12/2026, **quand** 1091 (RH_ADMIN actif) ouvre sa fiche d'onboarding, **alors** il voit « Fiche collaborateur non créée » et le bouton « Créer le collaborateur », **et** 1002 (manager rattaché) ouvre la même fiche **sans** ce bouton.
- **Étant donné** la même fiche, **quand** 1002 envoie directement la demande de création, **alors** le serveur refuse **et** aucune fiche collaborateur ni compte n'est créé.
- **Étant donné** Léa MARCHAND en « Entretien planifié », **quand** 1091 appelle directement la création pour elle, **alors** le serveur refuse.
- **Étant donné** Julie dont le collaborateur 1101 est créé, **quand** le fichier conforme est réimporté, **alors** la fiche d'onboarding affiche toujours « identifiant 1101 ».
**Simplification assumée** : conversion **confirmée par le RH_ADMIN** et non entièrement automatique (D-071) ; pas de conversion en lot (S-REC-22).

### RG-REC-42 — Formulaire « Créer le collaborateur » : champs et valeurs préremplies
**Statut** : Proposée
**Validation** : non validée (D-071)
**Source** : D-071 ; CDC §4.1 (colonnes du CSV, 16 obligatoires) ; D-005 ; D-020 ; D-034 ; D-037 ; RG-GTA-42
**Règle** : le formulaire reprend les 19 colonnes du CDC §4.1, hors l'identifiant (attribué, RG-REC-44). Pour chacune, d'où vient la valeur :
| Colonne | Valeur | Modifiable par le RH ? |
|---|---|---|
| `nom`, `prenom` | du candidat (nom en **majuscules**, prénom tel que saisi) | oui |
| `email` | **préremplie avec l'e-mail du candidat** ; le formulaire invite à saisir l'**adresse professionnelle**, qui sert d'identifiant de connexion | oui |
| `date_embauche` | **date d'arrivée** de la fiche d'onboarding | **non** (se corrige par RG-REC-28) |
| `type_contrat` | de l'offre | **non** |
| `code_service` | de l'offre | **non** |
| `intitule_poste` | **intitulé de l'offre** (100 caractères au plus) | oui |
| `niveau_classification` | **niveau cible de l'offre** (liste des 9 libellés) ; la catégorie est déduite (RG-GTA-42) | oui, dans la liste |
| `id_manager` | **manager rattaché à l'offre** (RG-REC-44 si inactif) | non, sauf manager inactif |
| `profil_acces` | **COLLABORATEUR** | **non** |
| `date_naissance` | **vide, à saisir** | obligatoire |
| `salaire_brut_mensuel` | **vide, à saisir** (euros, 2 décimales) | obligatoire |
| `taux_temps_travail` | **1,0** | oui, dans ]0 ; 1] |
| `solde_cp`, `solde_rtt` | **0,0 et 0,0** (RG-REC-45) | oui |
| `niveau_formation` (facultatif) | vide | oui |
| `competences_cles` (facultatif) | **compétences déclarées du candidat**, séparées par `\|` | oui |
| `date_fin_contrat` (facultatif) | vide | oui |
Les données **recueillies à la création** (date de naissance, salaire) sont enregistrées **uniquement sur la fiche collaborateur** : elles ne sont **jamais** copiées sur la fiche candidat (RG-REC-17). Elles suivent ensuite les droits de la fiche collaborateur (masquées par défaut, RG-GTA-48).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Offre « Stage » ou « Freelance » → les soldes sont **forcés à 0,0 et grisés** (RG-GTA-27, 43 ; D-008, D-021).
- Le candidat n'a aucune compétence déclarée → `competences_cles` vide (facultatif).
- Une valeur de texte commençant par `=`, `+`, `-` ou `@` est refusée (D-026 QR-05, comme à l'import).
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU « Intégrée » (offre « Chargé(e) de paie », service RH, CDI, Employé N3, manager 1002, arrivée le 04/01/2027), **quand** 1091 ouvre le formulaire, **alors** il voit nom « ROUSSEAU », prénom « Julie », e-mail `julie.rousseau@example.org`, `date_embauche` 2027-01-04 et `type_contrat` CDI, `code_service` RH, `profil_acces` COLLABORATEUR, `id_manager` 1002 **non modifiables**, niveau « Employé N3 » modifiable, taux 1,0, soldes 0,0 / 0,0, **date de naissance et salaire vides et obligatoires**.
- **Étant donné** le formulaire de Julie, **quand** 1091 tente (appel direct) de forcer `profil_acces` à RH_ADMIN, **alors** le serveur ignore ou refuse la valeur et le profil reste COLLABORATEUR.
- **Étant donné** la création de 1101, **quand** on ouvre la fiche candidat de Julie, **alors** elle ne contient ni date de naissance ni salaire.
**Simplification assumée** : le formulaire n'ouvre que les champs que le CSV exige ; pas de photo, d'adresse ni de pièces (S-REC-22).

### RG-REC-43 — Contrôles de saisie à la création
**Statut** : Proposée
**Validation** : non validée (D-071)
**Source** : D-071 ; CDC §4.2 ; RG-GTA-12, 13, 18, 22 (contrôles de l'import, appliqués ici **avec refus immédiat** au lieu de la mise en incohérence)
**Règle** : l'enregistrement est **refusé** (rien n'est créé) tant qu'une de ces conditions n'est pas remplie, chaque erreur désignant le champ :
1. Champs **obligatoires** renseignés : nom, prénom, e-mail, date de naissance, salaire, taux, soldes, niveau de classification, intitulé.
2. **E-mail** : forme valide et **absent** des e-mails des collaborateurs en base, **actifs ou inactifs**, sans tenir compte de la casse (doublon refusé, comme à l'import, D-013).
3. **Date de naissance** : date valide, strictement **antérieure** à la date d'arrivée ; **avertissement non bloquant** si l'âge à l'arrivée est **inférieur à 16 ans** (comme RG-GTA-20 à l'import ; C. trav., art. L4153-1, simplifié).
4. **Salaire** : strictement supérieur à 0, deux décimales au plus ; **et**, pour les CDI et CDD, supérieur ou égal au SMIC au prorata du taux (RG-REC-50) ; saisie possible en taux horaire (RG-REC-51).
5. **Taux de temps de travail** : dans ]0 ; 1] ; une saisie « 80 » ou « 80 % » est refusée (aucune conversion automatique : le RH corrige).
6. **Soldes** : nombres **supérieurs ou égaux à 0**, au dixième (RG-GTA-50) ; un solde négatif est refusé.
7. **Date de fin de contrat** facultative : si elle est renseignée, elle est **postérieure ou égale** à la date d'arrivée. Une offre CDD ou Stage **sans** date de fin donne un **avertissement non bloquant** (comme à l'import, CDC §4.2).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Salaire 2 100,005 → refusé (deux décimales).
- Date de naissance le 04/01/2027 pour une arrivée le 04/01/2027 → refusée (pas strictement antérieure).
- Date de naissance le 2012-06-01 pour une arrivée le 04/01/2027 (14 ans) → acceptée **avec** l'avertissement « Âge à l'embauche inférieur à 16 ans : vérifier les dates ».
- E-mail `c.fontaine@entreprise.fr` (celui de 1004) → refusé : doublon.
- E-mail d'un collaborateur **inactif** (1006, `c.meyer@entreprise.fr`) → refusé : doublon.
**Critères d'acceptation** :
- **Étant donné** le formulaire de Julie avec l'e-mail `c.fontaine@entreprise.fr`, **quand** 1091 valide, **alors** il est refusé avec « Cet e-mail est déjà utilisé par un collaborateur » **et** aucun collaborateur n'est créé.
- **Étant donné** le même formulaire avec le taux « 80 », **quand** 1091 valide, **alors** il est refusé (« Saisissez un taux entre 0 et 1, par exemple 0,8 »).
- **Étant donné** un solde de CP de -2,0, **quand** 1091 valide, **alors** il est refusé.
- **Étant donné** une offre CDD sans date de fin de contrat, **quand** 1091 valide avec les autres champs corrects, **alors** la création est acceptée **avec** l'avertissement « CDD sans date de fin ».
**Simplification assumée** : refus immédiat à la place du circuit « en incohérence » de l'import, car le RH est présent pour corriger sur place ; âge minimal en avertissement seulement et aucun contrôle des durées légales de contrat (S-IMP-07, D-018).

### RG-REC-44 — Création de la fiche et du compte : identifiant, manager, statut, atomicité
**Statut** : Proposée
**Validation** : non validée (D-071 ; question QB-21)
**Source** : D-071 ; D-049 ; D-024 ; D-032 ; RG-GTA-23, 24, 26, 29
**Règle** :
1. **Identifiant** : le **plus grand identifiant présent en base + 1** (1101 sur les données de démonstration, 1100 étant le dernier du fichier). Il est **vérifié libre** au moment de l'enregistrement ; s'il vient d'être pris, un nouvel identifiant libre est attribué ou, à défaut, l'enregistrement est refusé avec « Réessayez » (aucun écrasement possible).
2. **Rôle** : COLLABORATEUR (fixe). **Date d'embauche** = date d'arrivée.
3. **Manager** : `id_manager` = manager rattaché à l'offre. Si ce manager est **inactif** (RG-GTA-26), le champ est vide et le RH_ADMIN doit **choisir un autre MANAGER actif** ; il peut aussi choisir « Aucun manager » après confirmation (le collaborateur est alors traité comme « sans manager », RG-GTA-23, D-012, D-029). L'`id_manager` d'un manager inactif n'est jamais enregistré. Une **remontée** (RG-GTA-24) ne change pas ce principe.
4. **Statut actif / inactif** : calculé par RG-GTA-26 (la date du jour J, recalculée chaque jour) : **actif** si la date d'arrivée est ≤ J (et la date de fin de contrat vide ou ≥ J) ; sinon **inactif « Embauche à venir le JJ/MM/AAAA »**. Un collaborateur à embauche à venir est **invisible des managers** et exclu des statistiques, tableaux de bord et campagnes (D-024) ; seul le RH_ADMIN le voit (filtre « Inactifs »). Il devient actif **automatiquement** le jour d'arrivée, sans action.
5. **Compte de connexion** : créé **dans la même opération** (identifiant de connexion = e-mail ; mot de passe de démonstration commun, RG-GTA-29 ; jamais affiché ni stocké en clair). Le compte d'un collaborateur à embauche à venir est **désactivé** jusqu'au jour d'arrivée (RG-GTA-29 point 4).
6. **Atomicité** : la fiche, le compte et le lien avec la fiche d'onboarding sont créés **ensemble ou pas du tout** ; si la création du compte échoue, aucune fiche n'est créée et un message d'erreur le dit. Le **rapport d'import n'est pas utilisé** : aucune ligne « importée » n'est créée.
7. Les soldes saisis sont enregistrés tels quels et suivent ensuite RG-GTA-28 (jamais écrasés par un réimport).
**Rôles concernés** : RH_ADMIN ; système.
**Cas limites** :
- **Date d'arrivée future** (Julie créée le 22/12/2026 pour le 04/01/2027) → inactif « Embauche à venir » ; compte désactivé ; connexion refusée avec « Votre compte est inactif. Contactez le service RH. » jusqu'au 04/01/2027.
- **Date d'arrivée passée** (création le mardi 05/01/2027 pour une arrivée le lundi 04/01/2027) → **actif immédiatement**, compte actif ; la `date_embauche` reste le 04/01/2027.
- **Date d'arrivée = jour de la création** → actif.
- **Manager rattaché inactif** → choix d'un autre manager actif obligatoire (ou « Aucun manager »).
- Le serveur plante après la création de la fiche mais avant celle du compte → retour arrière complet.
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU, arrivée le lundi 04/01/2027, et le fichier conforme importé (dernier identifiant 1100), **quand** 1091 valide le formulaire le 22/12/2026 (salaire 2 100,00 ; naissance 1990-05-14 ; e-mail `j.rousseau@entreprise.fr` ; soldes 0,0 / 0,0), **alors** la fiche 1101 est créée (ROUSSEAU Julie, COLLABORATEUR, service RH, manager 1002, `date_embauche` 2027-01-04), son statut est « Inactif — Embauche à venir le 04/01/2027 » **et** un compte `j.rousseau@entreprise.fr` existe, désactivé.
- **Étant donné** ce collaborateur 1101, **quand** le lundi 04/01/2027 elle se connecte avec `j.rousseau@entreprise.fr` et le mot de passe de démonstration, **alors** la connexion réussit avec le rôle COLLABORATEUR **et** 1002 la voit dans son équipe ; **et le 31/12/2026**, la connexion est refusée avec « Votre compte est inactif. Contactez le service RH. ».
- **Étant donné** une création le 05/01/2027 pour une arrivée le 04/01/2027, **quand** 1091 valide, **alors** 1101 est « Actif » aussitôt.
- **Étant donné** le manager de l'offre 1006 (inactif), **quand** 1091 ouvre le formulaire, **alors** `id_manager` est vide et un choix parmi les MANAGER actifs est exigé ; **quand** il choisit 1094, **alors** 1101 a `id_manager` 1094.
**Simplification assumée** : identifiant = dernier + 1 ; compte avec mot de passe de démonstration commun, sans « mot de passe oublié » (S-IMP-10, D-026).

### RG-REC-45 — Soldes de départ du nouveau collaborateur
**Statut** : Proposée
**Validation** : non validée (question QB-20)
**Source** : D-071 ; C. trav., art. L3141-3 (2,5 jours ouvrables par mois, **simplifié**) ; D-008 ; D-021 ; RG-GTA-27, 43, 50 ; S-ABS-02
**Règle** :
1. Les soldes de CP et de RTT de départ sont **saisis par le RH_ADMIN** ; ils sont **préremplis à 0,0** et **aucun prorata n'est calculé** par l'application (cohérent avec S-ABS-02 : pas d'acquisition mensuelle ni de période de référence).
2. Valeurs ≥ 0, au dixième, en **jours ouvrés** (RG-GTA-50).
3. **Freelance et Stage** : soldes forcés à 0,0, non modifiables (D-008, D-021) ; leurs absences passent par « Autre ».
4. Aucune alerte n'est affichée si les deux soldes valent 0,0.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Arrivée un 04/01/2027 : un RH peut saisir 0,0 en CP (aucun jour acquis à l'arrivée, ce qui est le comportement attendu en début d'exercice) ; il peut aussi saisir 2,1 s'il le souhaite : l'application n'impose rien.
- Solde 2,55 → refusé (dixième seulement).
**Critères d'acceptation** :
- **Étant donné** le formulaire de Julie, **quand** 1091 laisse les soldes à 0,0 et 0,0 et valide, **alors** 1101 a `solde_cp` 0,0 et `solde_rtt` 0,0 **et** une demande de CP de Julie est bloquée (solde insuffisant, RG-GTA-75) tant qu'elle n'a pas de solde.
- **Étant donné** une offre de type « Freelance », **quand** 1091 ouvre le formulaire, **alors** les soldes sont à 0,0 et non modifiables.
**Simplification assumée** : pas de prorata ni de calcul d'acquisition (S-ABS-02, S-REC-23).

### RG-REC-46 — Candidat déjà converti et créations simultanées
**Statut** : Proposée
**Validation** : non validée (D-071)
**Source** : D-071 ; RG-REC-34
**Règle** :
1. **Une** fiche d'onboarding donne **au plus un** collaborateur. Une fois le lien posé (RG-REC-34), le bouton « Créer le collaborateur » **disparaît** et le serveur refuse toute seconde création : « Un collaborateur a déjà été créé pour cette candidature (1101) ».
2. Si **deux** RH_ADMIN valident en même temps, **un seul** gagne ; l'autre reçoit le message ci-dessus et **rien n'est dupliqué** (aucun second compte).
3. La **même personne** candidate à deux offres et intégrée deux fois donne deux fiches d'onboarding distinctes ; la seconde création est refusée par le contrôle d'e-mail (RG-REC-43).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Création faite, puis fiche rouverte → bouton absent, identifiant 1101 affiché.
- Double clic sur « Créer » → une seule création.
**Critères d'acceptation** :
- **Étant donné** Julie dont le collaborateur 1101 existe, **quand** 1091 (ou un autre RH_ADMIN, 1093) envoie de nouveau la création pour la même fiche, **alors** le serveur refuse avec « Un collaborateur a déjà été créé pour cette candidature (1101) » **et** la base contient toujours un seul 1101 et un seul compte.
- **Étant donné** deux RH_ADMIN (1091 et 1093) qui valident la création de Julie à la même seconde, **quand** les deux requêtes arrivent, **alors** une seule fiche est créée.
**Simplification assumée** : aucune.

### RG-REC-47 — Réimport du fichier après la création d'un collaborateur
**Statut** : Proposée
**Validation** : non validée (question QB-19)
**Source** : D-071 ; D-015 ; D-036 ; RG-GTA-13, 28, 31 à 35
**Règle** :
1. Un collaborateur créé par RG-REC-34 est **un collaborateur comme les autres** de la base : au réimport, RG-GTA-28 s'applique. **Il n'est ni supprimé ni désactivé** s'il ne figure pas dans le fichier (point 4 de RG-GTA-28) ; le rapport l'ajoute au décompte « N collaborateurs en base absents du fichier ».
2. S'il **figure** dans le fichier (même identifiant **et** même e-mail), la ligne le **met à jour** : les valeurs descriptives du fichier **écrasent** celles saisies à la création (nom, e-mail, niveau, manager, dates, etc.) ; **les soldes ne sont jamais écrasés** (D-015).
3. **Collision d'identifiant** : si le fichier contient l'**identifiant** d'un collaborateur créé depuis le recrutement mais avec **un autre e-mail** et un autre nom, la ligne est mise **« en incohérence »** (« Identifiant déjà attribué à un collaborateur créé depuis le recrutement ») et **n'écrase rien** tant que le RH_ADMIN ne l'a pas traitée (circuit D-036).
4. Si le fichier contient **l'e-mail** du collaborateur créé sous **un autre identifiant**, la ligne est **rejetée** comme doublon d'e-mail (RG-GTA-13).
5. Le **lien** avec la fiche d'onboarding et les candidatures ne sont **jamais** modifiés par un réimport (RG-GTA-28 point 5).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Réimport du fichier conforme (sans ligne 1101) le 23/12/2026 → 1101 inchangé, rapport « 1 collaborateur en base absent du fichier ».
- Fichier contenant `1101,ROUSSEAU,Julie,j.rousseau@entreprise.fr,…` avec `date_embauche` 2027-01-11 → mise à jour de la date d'embauche, soldes conservés.
- Fichier contenant `1101,DUPONT,Marc,m.dupont@entreprise.fr,…` → ligne en incohérence ; 1101 reste ROUSSEAU Julie.
**Critères d'acceptation** :
- **Étant donné** 1101 créée (soldes 0,0 / 0,0) puis absente du fichier, **quand** 1091 réimporte le fichier conforme le 23/12/2026, **alors** 1101 est toujours présente et son compte aussi **et** le rapport indique qu'un collaborateur en base est absent du fichier.
- **Étant donné** un fichier avec la ligne `1101,ROUSSEAU,Julie,j.rousseau@entreprise.fr,…` dont `solde_cp` vaut 5,0, **quand** 1091 l'importe, **alors** `solde_cp` de 1101 reste **0,0** avec l'avertissement « Solde CP du fichier (5.0) différent du solde en base (0.0) : non modifié ».
- **Étant donné** un fichier avec `1101,DUPONT,Marc,m.dupont@entreprise.fr,…`, **quand** 1091 l'importe, **alors** la ligne est « en incohérence » **et** la fiche 1101 de Julie n'est pas modifiée.
**Simplification assumée** : la collision d'identifiant est détectée, pas évitée (pas de plage d'identifiants réservée) (S-REC-24).

### RG-REC-48 — Retour arrière après « Intégré » et création du collaborateur
**Statut** : Proposée
**Validation** : non validée (question QB-16)
**Source** : QB-16 ; Q-07 ; D-071 ; RG-GTA-26
**Règle** :
1. « Intégré » est **définitif**, **avant et après** la création du collaborateur (RG-REC-28) : il n'existe pas de bouton « Annuler l'intégration » et **aucun collaborateur n'est supprimé** de l'application.
2. **Avant** la création : si la personne ne vient finalement pas, le RH_ADMIN **ne crée simplement pas** le collaborateur ; la fiche d'onboarding reste telle quelle (limite documentée, S-REC-15).
3. **Après** la création : si la personne ne vient finalement pas, le RH_ADMIN **reporte l'arrivée** tant qu'elle n'est pas atteinte (RG-REC-28) **ou** met fin au contrat **par le fichier d'import** en renseignant `date_fin_contrat` = `date_embauche` (l'import rejette une fin **antérieure** à l'embauche, RG-GTA-19) : le collaborateur est alors actif **le seul jour d'arrivée**, puis inactif « Contrat échu » dès le lendemain, compte désactivé (RG-GTA-26, 29). Aucune action n'est ajoutée au module pour ce cas rare (limite assumée).
4. Le désistement n'**ouvre pas de nouvelle** offre et ne **rouvre pas** l'offre « Pourvue » ; pour recruter à nouveau, on crée une nouvelle offre (RG-REC-04).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Désistement le 02/01/2027 d'une candidate dont 1101 est créée (arrivée le 04/01/2027) : réimport d'une ligne 1101 avec `date_fin_contrat` 2027-01-04 → 1101 « Inactif — Embauche à venir » jusqu'au 03/01/2027, **actif le 04/01/2027**, **inactif le 05/01/2027** (« Contrat échu le 04/01/2027 »).
- Ligne 1101 avec `date_fin_contrat` 2027-01-03 (avant l'embauche) → **rejetée** par l'import ; 1101 inchangée.
**Critères d'acceptation** :
- **Étant donné** Julie « Intégrée » dont 1101 est créée, **quand** 1091 cherche dans l'application un moyen d'annuler l'intégration ou de supprimer 1101, **alors** aucune action n'est proposée **et** un appel direct de suppression est refusé.
- **Étant donné** 1101 créée avec arrivée le 04/01/2027, **quand** 1091 réimporte le 28/12/2026 une ligne 1101 avec `date_fin_contrat` 2027-01-04, **alors** 1101 est « Actif » le 04/01/2027 et « Inactif — contrat échu le 04/01/2027 » le 05/01/2027 **et** son compte est désactivé à cette dernière date.
**Simplification assumée** : pas d'annulation d'embauche ; désistement traité par le fichier (S-REC-15, S-REC-25).

### Ajout du 19/11/2026 (retour de recette) : salaire minimal légal et saisie en taux horaire

> Le retour de recette a montré qu'on pouvait créer un collaborateur à moins que le SMIC, et qu'on ne pouvait saisir qu'un salaire mensuel. RG-REC-49 à 51 complètent RG-REC-42 et 43 (le « salaire strictement supérieur à 0 » de RG-REC-43 point 4 reste vrai, mais n'est plus suffisant). Questions : QB-23 à QB-25.

### RG-REC-49 — Paramètre unique et daté du SMIC
**Statut** : Proposée
**Validation** : non validée (questions QB-23 à QB-25)
**Source** : C. trav., art. L3231-2 (SMIC) et L3231-12 (le salarié ne peut être payé moins que le SMIC), simplifiés ; arrêtés de revalorisation (info.gouv.fr, DREETS) ; retour de recette du 19/11/2026
**Règle** :
1. Le SMIC est défini **à un seul endroit** de l'application : une **table de paramètres datée**, lue par le contrôle (RG-REC-50), la conversion (RG-REC-51), les messages d'erreur et les tests. **Aucune valeur de SMIC n'est écrite ailleurs** (ni dans un écran, ni dans un message, ni dans un test).
2. Contenu de la table, avec **une ligne par revalorisation** (date d'effet, SMIC horaire brut, source) :
   - 01/01/2026 : **12,02 €** (soit 1 823,03 € brut mensuel à 35 h) ;
   - 01/06/2026 : **12,31 €** (soit 1 867,02 € brut mensuel à 35 h ; arrêté du 22/05/2026, hausse de 2,41 %).
   - **Heures mensuelles à temps plein** : **151,6667 h** (35 h × 52 semaines / 12), affichées « 151,67 h ».
3. **Valeur applicable** = la ligne dont la date d'effet est la **plus récente et antérieure ou égale à la date d'arrivée** du collaborateur (`date_embauche` du formulaire), pas la date du jour. Si la date d'arrivée est postérieure à la dernière ligne (ex. arrivée le 04/01/2027 sans ligne 2027 saisie), c'est la **dernière ligne connue** qui s'applique, et le message indique sa date : « SMIC en vigueur au 01/06/2026 ».
4. **SMIC mensuel brut à temps plein** = SMIC horaire × 151,6667, arrondi à 2 décimales (12,31 × 151,6667 = **1 867,02 €**, valeur officielle). Le chiffre de 151,67 h × 12,31 donnerait 1 867,06 € : on retient 151,6667 pour retrouver le montant officiel au centime.
5. Mettre à jour le SMIC = ajouter une ligne à la table (sans modifier le code de calcul) ; l'historique des lignes est conservé.
**Rôles concernés** : système ; RH_ADMIN (utilisateur du contrôle).
**Cas limites** :
- Date d'arrivée le 31/05/2026 → 12,02 € ; le 01/06/2026 → 12,31 €.
- Date d'arrivée le 04/01/2027, table sans ligne 2027 → 12,31 € avec la mention de sa date.
- **Point d'attention** : la valeur 12,02 € demandée « au 01/01/2026 » n'est **plus** la valeur en vigueur : elle a été remplacée le 01/06/2026 (recherche web du 19/11/2026, à confirmer par l'équipe, QB-25).
**Critères d'acceptation** :
- **Étant donné** la table ci-dessus, **quand** le formulaire de Julie (1101) a une arrivée le 04/01/2027, **alors** le plancher utilisé est calculé avec 12,31 € et le message cite « SMIC en vigueur au 01/06/2026 ».
- **Étant donné** une arrivée le 31/05/2026 (cas de test), **quand** on calcule le plancher à temps plein, **alors** il vaut 1 823,03 €.
- **Étant donné** le code de l'application, **quand** le testeur cherche « 12,31 » ou « 1867 », **alors** la valeur n'apparaît que dans la table de paramètres (et dans les jeux de test, qui la lisent ou la citent explicitement).
**Simplification assumée** : seul le SMIC métropolitain est géré (pas de taux Mayotte) ; pas de mise à jour automatique (S-REC-26).

### RG-REC-50 — Contrôle du salaire minimal à la création du collaborateur
**Statut** : Proposée
**Validation** : non validée (questions QB-23, QB-24)
**Source** : C. trav., art. L3231-2 et L3231-12 (simplifiés) ; RG-REC-49 ; RG-REC-43 point 4 ; art. L124-6 et D124-8 du C. éduc. (gratification de stage) ; C. trav., art. L6222-27 (salaire de l'apprenti) et D6325-1 (contrat de professionnalisation)
**Règle** :
1. **Plancher** = SMIC mensuel à temps plein (RG-REC-49 point 4) × `taux_temps_travail` de la fiche, arrondi à 2 décimales. Il est recalculé à chaque changement du taux ou de la date d'arrivée dans le formulaire.
2. **Contrôle** : le salaire mensuel brut saisi (ou converti, RG-REC-51) doit être **supérieur ou égal** au plancher. Un salaire égal au plancher est accepté.
3. **Blocage** (recommandation) : sinon l'enregistrement est **refusé**, rien n'est créé, avec : « Le salaire est inférieur au SMIC : minimum 1 867,02 € brut par mois pour un temps plein (SMIC en vigueur au 01/06/2026), soit X € pour un taux de 0,8 ».
4. **Types de contrat concernés** : **CDI et CDD uniquement**. Sont **exclus** : **Stage** (le stagiaire n'est pas salarié : il perçoit une gratification dont le minimum est fixé à 15 % du plafond horaire de la Sécurité sociale, art. L124-6 et D124-8 du C. éduc., au-delà de 2 mois de stage), **Alternance** (l'apprenti et le salarié en contrat de professionnalisation sont payés en pourcentage du SMIC selon l'âge et l'année de contrat, pouvant être **inférieur** au SMIC) et **Freelance** (travailleur indépendant, facturation et non salaire). Ces trois types gardent le seul contrôle « strictement supérieur à 0 » (RG-REC-43 point 4). Cela correspond aux données du fichier : 1018 (Alternance, 1 344,86 €), 1011 (Stage, 745,62 €) ne doivent pas être bloqués.
5. Le contrôle s'applique **uniquement au formulaire de création** (RG-REC-42). L'**import CSV n'est pas modifié** : les fiches existantes, y compris celles dont le salaire est inférieur au plancher (à vérifier ligne par ligne : 1027, CDD à 0,5, perçoit 1 483,74 €, soit plus que 933,51 € ; la recherche n'a pas trouvé de CDI/CDD sous le plancher, mais l'équipe doit le confirmer), ne sont pas rejetées (limite assumée, QB-23).
6. Le salaire est comparé tel que saisi : **primes, heures supplémentaires et avantages ne sont pas distingués** (le champ est un salaire brut mensuel de base).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- **Temps partiel** : taux 0,5 → plancher 933,51 € ; taux 0,8 → 1 493,62 € (1 867,0233 × 0,8 = 1 493,6187).
- **Salaire égal au plancher** (1 867,02 € à temps plein) → accepté ; **1 867,01 €** → refusé.
- **Forfait jours** : le CDC n'a aucune colonne pour le forfait jours ; un cadre au forfait (218 jours) est traité comme un temps plein à 1,0 avec le **même plancher**, la rémunération au forfait ne pouvant pas non plus être inférieure au SMIC. Aucun calcul de forfait n'est fait (limite).
- **Taux de 1,0 saisi par erreur pour un temps partiel** : non détectable ; le plancher à 1,0 est plus exigeant et protège.
- Type de contrat de l'offre = Alternance, salaire 1 030,08 € (comme 1032) → accepté.
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU (offre CDI, arrivée le 04/01/2027, taux 1,0), **quand** 1091 saisit un salaire mensuel de 1 800,00 €, **alors** la création est refusée avec le message du SMIC (minimum 1 867,02 €) **et** aucun collaborateur 1101 n'est créé.
- **Étant donné** le même formulaire, **quand** 1091 saisit 1 867,02 €, **alors** la création est acceptée (égalité).
- **Étant donné** le même formulaire avec un taux de 0,8, **quand** 1091 saisit 1 493,61 €, **alors** elle est refusée (plancher 1 493,62 €) ; avec 1 493,62 €, elle est acceptée.
- **Étant donné** une offre de type Alternance, **quand** 1091 saisit 1 030,08 €, **alors** la création est acceptée sans message de SMIC.
- **Étant donné** un appel direct à l'API de création avec un salaire de 1 000 € pour un CDI à 1,0, **quand** il est envoyé, **alors** le serveur le refuse (le contrôle n'est pas seulement dans l'écran).
**Simplification assumée** : plancher sur le seul SMIC légal, sans minima de convention collective ni abattements ; Stage, Alternance et Freelance exclus ; pas de contrôle à l'import ; forfait jours non modélisé (S-REC-26).

### RG-REC-51 — Saisie du salaire en taux horaire et conversion en mensuel
**Statut** : Proposée
**Validation** : non validée (question QB-25)
**Source** : retour de recette du 19/11/2026 ; RG-REC-42 (champ `salaire_brut_mensuel`) ; RG-REC-49 ; CDC §4.1 (une seule colonne de salaire, mensuelle)
**Règle** :
1. Le formulaire propose un **choix « Saisir le salaire : par mois (défaut) / par heure »**. Seul l'un des deux champs est actif à la fois.
2. En mode horaire, le RH_ADMIN saisit un **taux horaire brut** (euros, 2 décimales au plus, strictement supérieur à 0).
3. **Conversion** : salaire mensuel = **taux horaire × 151,6667 × `taux_temps_travail`**, **arrondi une seule fois, à la fin, à 2 décimales (demi vers le haut)**. Les heures mensuelles affichées sont 151,6667 × taux (121,33 h pour 0,8).
4. **Affichage avant validation** : sous le champ, la conversion est montrée en clair et mise à jour à chaque changement du taux d'activité : « 12,50 €/h × 121,33 h = 1 516,67 € brut par mois ». Le message du plancher (RG-REC-50) s'applique à cette valeur convertie.
5. **Valeur stockée** : **uniquement le salaire mensuel converti** dans `salaire_brut_mensuel` (le fichier du CDC n'a pas de colonne horaire). Le taux horaire saisi **n'est pas conservé** ; la fiche affiche le mensuel, et la saisie horaire n'est qu'une aide à la saisie. Une réouverture de la fiche ne propose pas de retrouver le taux horaire.
6. Le serveur **recalcule** la conversion lui-même ; il ne fait pas confiance à un montant calculé par l'écran.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Taux 12,50 €/h, taux d'activité 0,8 → 1 516,67 €/mois (12,5 × 151,6667 × 0,8 = 1 516,6667).
- Taux 12,31 €/h, taux 1,0 → 1 867,02 € → accepté (plancher égal).
- Taux 12,30 €/h, taux 1,0 → 1 865,50 € → refusé (plancher 1 867,02 €).
- Taux d'activité modifié **après** la saisie horaire → le mensuel affiché est recalculé avant validation.
- Taux horaire 12,505 → refusé (deux décimales).
- Bascule du mode horaire au mode mensuel → la valeur convertie reste proposée dans le champ mensuel, modifiable.
**Critères d'acceptation** :
- **Étant donné** le formulaire de Julie (taux 0,8, CDI), **quand** 1091 choisit « par heure » et saisit 12,50, **alors** l'écran affiche « 1 516,67 € brut par mois » avant validation **et** après validation la fiche 1101 a `salaire_brut_mensuel` 1516,67 (plancher 1 493,62 € respecté).
- **Étant donné** le même formulaire, **quand** 1091 saisit 12,00 €/h avec un taux de 1,0, **alors** le mensuel affiché est 1 820,00 € **et** la création est refusée (inférieur à 1 867,02 €).
- **Étant donné** une saisie horaire de 12,31 € avec un taux de 1,0, **quand** 1091 valide, **alors** 1101 est créée avec 1867,02.
**Simplification assumée** : on stocke le mensuel seul ; pas de gestion des heures supplémentaires ni d'annualisation (S-REC-26).

---

## 7. Statistiques de recrutement

### RG-REC-35 — Accès aux statistiques et tableau de bord RH
**Statut** : Proposée
**Source** : CDC §7.1 (« Tableau de bord RH : offres actives, candidatures reçues par offre »), §7.6 ; D-024 ; D-052 point 8 ; D-053 (export)
**Règle** :
1. Les statistiques sont réservées au **RH_ADMIN**, calculées **par le serveur** sur l'ensemble des offres, **à la demande** (pas de mise à jour en direct).
2. **Tableau de bord RH** : (a) nombre d'**offres actives** (Publiées) ; (b) **candidatures reçues par offre**, c'est-à-dire **toutes** les cartes créées sur l'offre, **quelle que soit leur colonne actuelle** (y compris Refusé et Intégré).
3. Un manager rattaché voit, sur ses propres offres, le **nombre de cartes par colonne** (Kanban) mais pas les statistiques de recrutement.
4. **Aucun export** des candidats ni des statistiques nominatives (S-RX-06 : aucun export des candidats).
5. Les collaborateurs **inactifs** n'interviennent pas dans les statistiques de recrutement, qui ne portent que sur des offres et des candidatures.
6. Les statistiques **ne dépendent pas** de la création du collaborateur (RG-REC-34) : un recrutement est compté dès « Intégré », que la fiche collaborateur existe ou non, et qu'elle soit « Embauche à venir » ou active. La création d'un collaborateur n'ajoute **aucune** ligne aux statistiques de recrutement ; en revanche, les indicateurs du socle GTA (effectifs, tableau de bord manager) ne comptent le nouveau collaborateur qu'à partir de son jour d'arrivée (RG-REC-44, D-024).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Aucune offre → « Aucune statistique disponible ».
- Offre sans candidature → comptée **0**.
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » avec Léa, Karim et Julie (Léa en « Entretien planifié », Karim « Refusé », Julie « Intégrée ») et 1 autre offre Publiée sans candidature, **quand** 1091 ouvre le tableau de bord RH le 05/01/2027, **alors** « candidatures reçues » vaut **3** pour « Chargé(e) de paie », **0** pour l'autre, **et** « offres actives » vaut **1** (« Chargé(e) de paie » étant Pourvue).
- **Étant donné** les mêmes données, **quand** 1002 appelle directement les statistiques, **alors** le serveur refuse.
**Simplification assumée** : statistiques calculées à la demande, sans export ni historique des calculs (S-REC-19).

### RG-REC-36 — Délai moyen de recrutement, par poste et par service
**Statut** : Proposée
**Validation** : non validée (question QB-08, option A)
**Source** : CDC §7.6 ; QB-08 ; RG-REC-03, 28
**Règle** :
1. **Délai d'une offre** = nombre de **jours calendaires** entre la **date de publication** (RG-REC-03) et la **date du passage en « Intégré »** (RG-REC-28, **pas** la date d'arrivée).
2. **Délai moyen** = moyenne arithmétique des délais des offres **Pourvues**, arrondie à **0,1 jour**. Les offres Annulées, Publiées et Brouillon sont **exclues**.
3. Deux regroupements : **par poste** (`intitulé` de l'offre) et **par service**.
4. Aucun regroupement vide : « — » (jamais « 0 »). Un regroupement basé sur une seule offre est affiché avec la mention « 1 offre ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Publication et Intégré le même jour → délai **0 jour**.
- Deux offres du même intitulé dans deux services → regroupées dans « par poste », séparées dans « par service ».
- Offre Pourvue en 2026 et en 2027 → le délai court d'une année à l'autre sans coupure.
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » (service RH) publiée le 14/12/2026 et Julie « Intégrée » le 22/12/2026, **quand** 1091 ouvre les statistiques, **alors** le délai de cette offre est **8 jours**.
- **Étant donné** en plus « Chargé(e) de recrutement » (service RH) publiée le 02/11/2026 et pourvue le 30/11/2026 (28 jours), **quand** 1091 consulte « par service », **alors** RH affiche **18,0 jours** ((8 + 28) ÷ 2) **et** « par poste » affiche 8,0 et 28,0.
- **Étant donné** une offre Annulée, **quand** les statistiques sont calculées, **alors** elle n'entre dans aucune moyenne.
**Simplification assumée** : délai en jours calendaires, de la publication à la décision d'embauche (pas de la date d'arrivée) (S-REC-20).

### RG-REC-37 — Taux de conversion par étape du Kanban
**Statut** : Proposée
**Validation** : non validée (question QB-09, option A)
**Source** : CDC §7.6 ; QB-09 ; RG-REC-14
**Règle** :
1. Une candidature **a atteint** une étape si sa **colonne a été occupée au moins une fois** (d'après l'historique, RG-REC-14), même si elle est revenue en arrière ensuite. Un retour en arrière ne compte qu'**une fois**.
2. Quatre taux, pour la chaîne **Nouveau → Présélectionné → Entretien planifié → Offre envoyée → Intégré** :
   taux de l'étape X vers Y = **candidatures ayant atteint Y ÷ candidatures ayant atteint X**, en pourcentage **arrondi à 0,1 %**.
3. « Refusé » n'est pas une étape de la chaîne : une carte refusée depuis X a atteint X mais n'atteint pas Y.
4. Périmètre : **toutes les candidatures de toutes les offres** (hors offres en Brouillon), avec un **filtre par offre**. Dénominateur nul : « — » (pas 0 %).
5. Une carte clôturée automatiquement (RG-REC-15) est comptée avec les étapes qu'elle a atteintes.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Léa MARCHAND passe en « Présélectionné », revient en « Nouveau », puis repasse en « Présélectionné » → atteint « Présélectionné » **une fois**.
- Aucune candidature n'a atteint « Offre envoyée » → les taux dont le dénominateur est « Offre envoyée » valent « — ».
**Critères d'acceptation** :
- **Étant donné** Léa (atteint Nouveau, Présélectionné, Entretien planifié ; **actuellement** en « Entretien planifié »), Karim (Nouveau, Présélectionné ; refusé) et Julie (toutes les étapes jusqu'à Intégré), **quand** 1091 consulte les taux, **alors** Nouveau → Présélectionné = **100,0 %** (3 ÷ 3), Présélectionné → Entretien planifié = **66,7 %** (2 ÷ 3), Entretien planifié → Offre envoyée = **50,0 %** (1 ÷ 2), Offre envoyée → Intégré = **100,0 %** (1 ÷ 1).
- **Étant donné** Léa déplacée plus tard en « Offre envoyée » puis « Refusé », **quand** les taux sont recalculés, **alors** Entretien planifié → Offre envoyée = **100,0 %** (2 ÷ 2) **et** Offre envoyée → Intégré = **50,0 %** (1 ÷ 2).
**Simplification assumée** : taux d'étape à étape, pas de taux global candidatures ÷ embauches par source (S-REC-21).

### RG-REC-38 — Répartition des sources de candidature
**Statut** : Proposée
**Source** : CDC §7.2, §7.6
**Règle** : pour toutes les candidatures (hors offres en Brouillon), nombre et **pourcentage** par source (**LinkedIn, Indeed, Candidature spontanée, Cooptation, Autre**), pourcentage arrondi à **0,1 %**. Les sources sans candidature sont affichées à 0. Total des candidatures indiqué ; avec le **filtre par offre** possible. Le total des pourcentages peut différer de 100 % à cause des arrondis (par exemple 99,9 %).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Aucune candidature → « Aucune candidature » et aucun pourcentage (pas de division par zéro).
**Critères d'acceptation** :
- **Étant donné** Léa (LinkedIn), Karim (Indeed) et Julie (Cooptation), **quand** 1091 consulte la répartition, **alors** LinkedIn = 1 (33,3 %), Indeed = 1 (33,3 %), Cooptation = 1 (33,3 %), Candidature spontanée = 0, Autre = 0, total 3.
**Simplification assumée** : la liste des sources est fixe ; le nom du collaborateur qui coopte n'est pas enregistré.

### RG-REC-39 — Recrutements par mois sur l'année
**Statut** : Proposée
**Validation** : non validée (question QB-10, option A)
**Source** : CDC §7.6 (« Nombre de recrutements par mois sur l'année en cours ») ; QB-10
**Règle** :
1. Un **recrutement** = une carte passée en « Intégré ». Il est compté dans le **mois de la date du passage en Intégré** (RG-REC-28), et non dans celui de la date d'arrivée.
2. Affichage : 12 mois (janvier à décembre) d'une **année civile**, avec un **sélecteur d'année** (2026 et 2027). L'année affichée par défaut est l'**année en cours**.
3. Les mois sans recrutement affichent **0** ; l'année en cours affiche aussi les mois à venir à 0.
4. Un **graphique** (barres) illustre cette répartition (CDC §11, recommandé).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Intégré le 29/12/2026 avec arrivée le 04/01/2027 → compté en **décembre 2026**.
- Consultation le 13/01/2027 : l'année 2027 est presque vide ; 2026 est disponible par le sélecteur.
**Critères d'acceptation** :
- **Étant donné** Julie « Intégrée » le 22/12/2026 (arrivée le 04/01/2027), **quand** 1091 consulte 2026, **alors** décembre vaut **1** et les 11 autres mois **0** ; **quand** il consulte 2027, **alors** janvier vaut **0**.
- **Étant donné** la consultation du 13/01/2027, **quand** 1091 ouvre la page, **alors** l'année par défaut est **2027**.
- **Étant donné** Julie « Intégrée » le 22/12/2026 dont 1101 est créée le 22/12/2026 (embauche à venir le 04/01/2027), **quand** 1091 consulte 2026 et 2027, **alors** décembre 2026 vaut toujours **1** et janvier 2027 **0** (le recrutement n'est pas recompté à l'arrivée ni à la création).
**Simplification assumée** : recrutement daté de la décision d'embauche (S-REC-20).

---

## 8. Transverses

### RG-REC-40 — Journalisation des actions sensibles
**Statut** : Proposée
**Source** : CDC §11 (« Journalisation : historique des actions sensibles avec auteur et date », recommandé) ; D-051 (journal des absences)
**Règle** : sont journalisés, avec **auteur, date et heure**, sans le **contenu** des notes ni des commentaires : création, modification, publication, annulation et réaffectation d'une offre ; création d'une candidature ; chaque mouvement de carte et chaque refus (motif inclus) ; planification, réalisation et annulation d'un entretien ; ajout d'une note (**sans son texte**) ; passage en Intégré ; cochage et décochage d'une tâche ; correction de la date d'arrivée ; lien avec un collaborateur ; chaque export PDF d'onboarding. La durée et l'écran de lecture de ce journal relèvent de rgpd-securite.
**Rôles concernés** : système.
**Cas limites** :
- Tentative d'action refusée par le serveur (par exemple un manager qui tente « Intégré ») → événement « accès refusé » journalisé (sans donnée du candidat).
**Critères d'acceptation** :
- **Étant donné** l'export PDF de la fiche de Julie par 1002 le 04/01/2027, **quand** on consulte le journal, **alors** il contient « Export PDF onboarding, 04/01/2027, 1002 » **et** aucune donnée de santé ni contenu de note.
**Simplification assumée** : aucune.

### RG-REC-41 — Données et déroulé de la démonstration (scénario du CDC §7)
**Statut** : Proposée
**Source** : CDC §7 (scénario de démonstration) ; CLAUDE.md §11.5 ; D-046 point 3
**Règle** : le jeu de démonstration, **entièrement fictif**, est le suivant.
| Élément | Valeur |
|---|---|
| Offre | « Chargé(e) de paie », service RH, CDI, Employé N3, poste de référence « Gestionnaire paie », manager rattaché **1002**, publiée le **14/12/2026**, clôture **29/01/2027** |
| Léa MARCHAND | `lea.marchand@example.org`, 06 39 98 00 01, LinkedIn, candidature 15/12/2026, compétences SIRH, Paie, Recrutement, Excel ; jusqu'à « Entretien planifié » ; entretien visio le 07/01/2027 à 14:00 (45 min, interlocuteurs 1002 et 1004) |
| Karim BENALI | `karim.benali@example.org`, 06 39 98 00 02, Indeed, candidature 16/12/2026 ; « Refusé » le 17/12/2026, motif « Compétences insuffisantes » |
| Julie ROUSSEAU | `julie.rousseau@example.org`, 06 39 98 00 03, Cooptation, candidature 17/12/2026, **compétences Microsoft Excel, Paie, Négociation** (D-111) ; « Intégrée » le 22/12/2026, arrivée 04/01/2027 ; fiche d'onboarding et PDF |
| Samir TEST (fictif, D-111) | `samir.test@example.org`, 06 39 98 00 04, Autre, candidature 05/01/2027, compétences Paie, Excel ; en « Nouveau » ; **offre « Gestionnaire paie »** (service RH, CDI, publiée le 04/01/2027, **manager rattaché 1094**) : sert aux démonstrations de périmètre de la recherche (RG-FIL-01) : 1002 ne le voit pas |
Déroulé : (1) 1091 publie l'offre ; (2) trois candidats saisis, Léa avancée jusqu'à « Entretien planifié » avec un entretien au calendrier ; (3) refus de Karim, motif exigé ; (4) Julie « Intégrée », fiche d'onboarding générée et exportée en PDF ; (4 bis) 1091 clique « Créer le collaborateur » : formulaire prérempli, saisie de la date de naissance (1990-05-14), du salaire (2 100,00), de l'e-mail professionnel `j.rousseau@entreprise.fr`, soldes 0,0 / 0,0 ; la fiche **1101** et son compte sont créés, statut « Embauche à venir le 04/01/2027 » (RG-REC-34, 42 à 46) ; (5) statistiques : délai 8 jours, taux 100,0 / 66,7 / 50,0 / 100,0 %, sources 1-1-1, décembre 2026 = 1 recrutement. Le déplacement de Léa et de Julie par un RH est nécessaire au-delà de « Entretien planifié » (RG-REC-12).
**Rôles concernés** : RH_ADMIN (1091), MANAGER (1002), COLLABORATEUR (1004, pour les refus de droits).
**Cas limites** :
- Démonstration du 13/01/2027 : les dates du scénario sont **antérieures** à la soutenance ; les données sont pré-chargées (fonctionnement identique, y compris l'avertissement « Clôture dépassée » non déclenché avant le 30/01/2027). Le 13/01/2027, 1101 est **déjà active** (arrivée le 04/01/2027).
- Pour **rejouer** la création en direct, il faut conserver un second candidat « Intégré » dont le collaborateur n'est pas créé (par exemple une seconde offre) : une fois créé, 1101 ne peut pas être recréée (RG-REC-46) et aucun collaborateur ne se supprime (RG-REC-48).
- Le fichier d'import de démonstration **ne doit pas contenir** la ligne 1101 d'un autre collaborateur (RG-REC-47).
- Samir TEST (offre « Gestionnaire paie », 1094) n'entre **pas** dans les statistiques de RG-REC-35 à 39 du scénario de l'offre « Chargé(e) de paie » ni dans le périmètre de 1002 (RG-FIL-01) ; ses compétences et celles de Julie ROUSSEAU ne contiennent aucun mot sensible (RG-FIL-16).
**Critères d'acceptation** :
- **Étant donné** les données ci-dessus, **quand** l'équipe joue le scénario de bout en bout avec les 3 rôles, **alors** toutes les règles RG-REC-01 à 48 listées dans le procès-verbal sont vérifiées, y compris les refus de droits de 1004 et de 1094.
**Simplification assumée** : candidats fictifs créés par l'équipe uniquement.

---

## 9. Questions ouvertes à trancher par l'équipe

Chaque question est fermée, avec **2 ou 3 options** et une **recommandation**. Les réponses retenues deviennent des lignes D-xxx dans `docs/decisions.md` (à consigner par l'orchestrateur). Q-07 et QB-01 à QB-11 sont **reprises** du récapitulatif `process-par-module.md` ; QB-12 à QB-18 sont **nouvelles** ; QB-14 est **tranchée (D-071)** ; QB-19 à QB-22 ont été **ajoutées le 18/11/2026** après D-071.

| N° | Question | Options | Recommandation (argument) | Règles touchées |
|---|---|---|---|---|
| **Q-07** | Kanban : « Refusé » accessible depuis toutes les colonnes ? retour en arrière ? sauts de colonne ? | A. « Refusé » depuis toute colonne active ; **retour d'une colonne** ; **avancée d'une colonne à la fois** ; Intégré et Refusé définitifs ; B. Avancée colonne par colonne, **sans** retour ; C. Déplacement libre | **A (précisée)** : un candidat peut être écarté à tout moment et une présélection peut être revue ; interdire les sauts garantit des taux de conversion exacts (RG-REC-37) | RG-REC-11, 12, 37 |
| **QB-01** | Qui crée et publie une offre ? | A. RH_ADMIN seul ; B. RH_ADMIN, et le MANAGER pour son service (brouillon, publiée par le RH) | **A** : le scénario du CDC fait publier le RH_ADMIN ; plus simple à sécuriser | RG-REC-05 |
| **QB-02** | Qui saisit un candidat ? | A. RH_ADMIN seul ; B. RH_ADMIN et manager rattaché | **B** : le CDC veut éviter les pertes d'information entre la RH et les managers | RG-REC-10 |
| **QB-03** | Qui déplace les cartes et prononce « Intégré » ? | A. RH_ADMIN et manager rattaché partout ; B. idem, mais « Offre envoyée » et « Intégré » **réservés au RH_ADMIN** | **B** : la décision d'embauche engage l'entreprise ; le manager reste autonome sur le reste (Kanban « utilisable sans formation par un MANAGER ») | RG-REC-12, 28 |
| **QB-04** | Nombre de postes par offre | A. Toujours 1 ; B. champ « nombre de postes » (1 par défaut) | **A** : suffit au CDC et à la démo ; B complique « Pourvue », les statistiques et la clôture des cartes | RG-REC-04, 29 |
| **QB-05** | Date de clôture dépassée | A. L'offre reste « Publiée » avec un badge ; B. passage automatique en « Annulée » | **A** : on ne perd pas des candidatures en cours ; précision proposée : une nouvelle candidature reste possible avec un avertissement | RG-REC-03 |
| **QB-06** | Point de départ des 2 ans de conservation | A. Date du passage en « Refusé » ; B. date du dernier mouvement ou de la dernière note | **A** : le CDC et la CNIL parlent de « dernier contact » ; la carte refusée étant en lecture seule, la date du refus **est** le dernier contact ; date simple et visible. Candidat intégré : non applicable (**à confirmer par rgpd-securite**) | RG-REC-13, 21 |
| **QB-07** | Qui coche quoi dans l'onboarding ? | A. Le manager coche tout (lecture stricte du CDC) ; B. le RH_ADMIN coche « Accueil RH », le manager le reste | **B** : réaliste ; l'accueil RH est une tâche du service RH ; le manager reste l'acteur principal | RG-REC-31 |
| **QB-08** | Délai de recrutement | A. Publication → passage en « Intégré », en jours calendaires ; B. publication → date d'arrivée | **A** : les deux dates existent toujours, l'arrivée peut être dans le futur au moment de l'affichage | RG-REC-36 |
| **QB-09** | Taux de conversion par étape | A. Candidats **ayant atteint** l'étape suivante ÷ candidats ayant atteint l'étape (historique) ; B. photographie des colonnes à l'instant T | **A** : définition RH usuelle ; B fausse le taux dès qu'un candidat avance ou est refusé | RG-REC-37 |
| **QB-10** | Recrutements par mois « sur l'année en cours » | A. Année civile avec **sélecteur** 2026 / 2027 ; B. 12 derniers mois glissants (écart au CDC) | **A** : à la soutenance du 13/01/2027, 2027 est presque vide ; le sélecteur montre 2026 sans s'écarter du CDC. Précision : le mois compté est celui de la **décision** (Intégré), pas de l'arrivée | RG-REC-39 |
| **QB-11** | Candidat interne (un collaborateur qui postule) | A. Non géré (limite documentée) ; B. fiche candidat reliée à la fiche collaborateur | **A** : hors CDC ; B mélange les droits (le manager verrait un collaborateur en tant que candidat) | RG-REC-22 |
| **QB-12** (nouvelle) | Cartes encore actives quand l'offre est Pourvue ou Annulée | A. **Passage automatique en « Refusé »** avec le motif « Poste pourvu ou offre annulée » ; B. blocage de l'annulation tant qu'il reste des cartes actives (le RH les refuse une à une) ; C. cartes laissées en l'état, figées | **A** : évite des cartes orphelines et lance la durée de conservation, sans saisie lourde ; une confirmation précise le nombre de cartes | RG-REC-15 |
| **QB-13** (nouvelle) | Le supérieur hiérarchique du manager rattaché (D-006) voit-il les candidatures de l'offre ? | A. **Non** : seuls le RH_ADMIN et le manager rattaché ; B. oui, toute la ligne hiérarchique | **A** : le CDC dit « offres qui lui sont rattachées » ; minimisation des données de candidats ; le RH peut réaffecter l'offre à 1094 si besoin | RG-REC-08 |
| **QB-14** | ✅ **Tranchée par D-071 le 18/11/2026** : option C **encadrée** (création confirmée par le RH_ADMIN, formulaire prérempli, pas de création entièrement automatique). rh-metier avait recommandé B (lien saisi à la main) ; l'équipe a préféré C. | — | Décision de l'équipe, à appliquer | RG-REC-34, 42 à 48 |
| **QB-19** (nouvelle) | **Collision d'identifiant** : l'identifiant créé (1101) peut être réutilisé plus tard par une ligne d'un fichier d'import pour une autre personne | A. **Détecter** : ligne en incohérence si identifiant identique et e-mail différent, rien n'est écrasé ; B. **Réserver une plage** (par exemple à partir de 2001) pour les créations de l'application ; C. ne rien faire (le fichier écrase) | **A** : respecte D-071 (« identifiant suivant ») et D-036, sans changer la numérotation ; C écraserait silencieusement une personne | RG-REC-44, 47 |
| **QB-20** (nouvelle) | **Soldes de départ** du nouveau collaborateur | A. Saisis par le RH, **0,0 par défaut, aucun calcul** ; B. proposition de **prorata** calculée (2,5 j ouvrables par mois, art. L3141-3, converti en jours ouvrés) que le RH accepte ou corrige ; C. soldes imposés à 0,0 | **A** : B demande de fixer une période de référence (1er juin au 31 mai) et contredit S-ABS-02 (pas d'acquisition) ; C empêche un RH de reprendre un solde réel | RG-REC-45 |
| **QB-21** (nouvelle) | **Manager de l'offre inactif** au moment de la création | A. Choisir **un autre MANAGER actif** (ou « Aucun manager » après confirmation) ; B. refuser la création tant que l'offre n'a pas un manager actif ; C. créer sans manager automatiquement | **A** : l'offre « Pourvue » est figée (RG-REC-02), donc B bloquerait ; C cache le choix au RH ; « sans manager » est déjà prévu (RG-GTA-23, D-012) | RG-REC-44 |
| **QB-22** (nouvelle) | **Report de la date d'arrivée** après la création du collaborateur | A. Verrouillé dès la création ; B. modifiable **tant que l'arrivée n'est pas atteinte**, la `date_embauche` suit | **B** : un report est fréquent (préavis) et évite un désaccord entre onboarding et fiche ; limité par la date d'arrivée pour ne pas réécrire l'historique | RG-REC-28, 44 |
| **QB-23** (nouvelle, 19/11/2026) | **Salaire inférieur au SMIC** à la création | A. **Blocage** du CDI et du CDD ; B. simple avertissement, création possible ; C. blocage **et** contrôle aussi à l'import | **A** : le SMIC est un plancher légal (L3231-12) et se teste simplement ; B laisse passer l'erreur ; C ferait rejeter des fiches du fichier officiel et complique l'import | RG-REC-50 |
| **QB-24** (nouvelle, 19/11/2026) | **Contrats exclus** du contrôle du SMIC | A. Stage, Alternance et Freelance exclus ; B. seul le Stage exclu (alternance contrôlée au SMIC) ; C. tous contrôlés | **A** : stagiaire non salarié, apprenti et contrat pro payés en pourcentage du SMIC, indépendant non salarié ; B ou C bloqueraient 1018 ou 1032 | RG-REC-50 |
| **QB-25** (nouvelle, 19/11/2026) | **Valeur du SMIC** et heures mensuelles | A. 12,31 € dès le 01/06/2026, 12,02 € avant, **151,6667 h** (retrouve 1 867,02 € officiel) ; B. 12,02 € seul, 151,67 h (demande initiale ; périmé depuis juin) ; C. valeur saisie par l'équipe après vérification sur info.gouv.fr | **A** : sources officielles retrouvées par recherche web le 19/11/2026 ; à reconfirmer par l'équipe et à mettre à jour si une revalorisation intervient au 01/01/2027 | RG-REC-49, 51 |
| **QB-15** (nouvelle) | Lien entre la colonne « Entretien planifié » et les entretiens | A. La colonne exige **au moins un entretien Planifié** ; l'interface ouvre la planification si besoin ; B. colonne et entretiens indépendants | **A** : le scénario du CDC dit « déplacé jusqu'à Entretien planifié avec un entretien au calendrier » ; évite des cartes vides de sens | RG-REC-11, 25 |
| **QB-16** (nouvelle) | Candidat « Intégré » qui ne vient finalement pas | A. « Intégré » **définitif** ; on corrige seulement la date d'arrivée ; limite documentée ; B. le RH_ADMIN peut **annuler l'intégration** avec motif (retour en Offre envoyée, offre rouverte) | **A** : cohérent avec Q-07 et les statistiques ; une fenêtre de confirmation protège contre un clic malheureux ; B ajoute une transition rare | RG-REC-28 |
| **QB-17** (nouvelle) | Le collaborateur désigné interlocuteur d'un entretien le voit-il dans l'application ? | A. **Non** : il est prévenu hors de l'application ; B. oui, ligne « Entretien de recrutement le … » **sans** nom de candidat, dans son espace | **A** pour le projet : aucun droit supplémentaire à contrôler ; B si le temps le permet (rgpd-securite et ux-ui à consulter) | RG-REC-24 |
| **QB-18** (nouvelle) | Date de publication de l'offre | A. **Inscrite par l'application** au passage en Publiée ; B. saisie librement par le RH_ADMIN (peut être passée ou future) | **A** : garantit un délai de recrutement fiable et simple à tester ; **écart minime au CDC §7.1** qui la liste parmi les champs de création | RG-REC-03, 36 |

---

## 10. Simplifications assumées du module B (à reprendre dans `simplifications.md`, le README et le rapport)

| N° | Simplification | Référence | Règle |
|---|---|---|---|
| S-REC-01 | Candidats **uniquement fictifs**, sans portail candidat ni candidature en ligne ; saisie par le RH ou le manager. | CLAUDE.md §11.5 ; CDC §7 | RG-REC-10 |
| S-REC-02 | Liste des sources et liste des motifs de refus **fixes**. | CDC §7.2 | RG-REC-10, 13 |
| S-REC-03 | Pas de dépublication ni de réouverture d'une offre Pourvue ou Annulée. | — | RG-REC-02 |
| S-REC-04 | **Date de publication inscrite automatiquement** au passage en Publiée (le CDC la liste comme champ de création) : écart minime au CDC §7.1. | CDC §7.1 ; QB-18 | RG-REC-03 |
| S-REC-05 | Un seul poste par offre ; deux recrues = deux offres. | QB-04 | RG-REC-04 |
| S-REC-06 | Un seul manager rattaché par offre, sans suppléant ; réaffectation par le RH_ADMIN seulement. | — | RG-REC-06 |
| S-REC-07 | Kanban : **avancée d'une colonne à la fois**, retour d'une colonne, colonnes finales définitives (précision de Q-07). | CDC §7.2 | RG-REC-11 |
| S-REC-08 | Pas de demande de validation de l'embauche par le manager dans l'outil. | QB-03 | RG-REC-12 |
| S-REC-09 | Pas de vivier de candidats ; une personne = une fiche par offre. | — | RG-REC-16 |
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
| S-REC-26 | **SMIC métropolitain seul**, table de paramètres mise à jour à la main ; contrôle limité aux CDI et CDD à la création (pas à l'import) ; pas de minimum conventionnel ni d'abattement ; forfait jours non modélisé ; taux horaire converti puis non conservé. Références : C. trav., art. L3231-2 et L3231-12 (simplifiés). | QB-23 à QB-25 | RG-REC-49 à 51 |

---

## 11. Références légales (vérifiées de mémoire, à revérifier sur Légifrance et sur cnil.fr avant le rendu)

- **Période d'essai du CDI** : C. trav., art. L1221-19 (2 mois ouvriers et employés, 3 mois agents de maîtrise et techniciens, 4 mois cadres), art. L1221-21 (renouvellement : **hors périmètre**). Citée par le CDC annexe C.
- **Période d'essai du CDD** : C. trav., art. L1242-10. **Apprentissage** : art. L6222-16 (à revérifier).
- **Non-discrimination à l'embauche** : C. trav., art. L1132-1 (aucune personne ne peut être écartée d'une procédure de recrutement en raison de l'origine, du sexe, des mœurs, de l'orientation sexuelle, de l'âge, de la situation de famille, de l'état de santé, du handicap, des opinions, etc.).
- **Informations demandées aux candidats** : C. trav., art. L1221-6 (lien direct et nécessaire avec l'emploi proposé), L1221-8 (information préalable sur les méthodes de recrutement).
- **Conservation des candidatures** : CNIL, référentiel relatif au recrutement (2 ans après le dernier contact avec la personne ; au-delà, accord de la personne), cité par le CDC annexe C.
- **Décision automatisée** : RGPD, art. 22 (ici, aucune décision automatisée, RG-REC-27).

## 12. Onboarding de la personne recrutée : accès « futur collaborateur », justificatifs de la DPAE (D-257, 04/12/2026)

> Suite des deux points validés par Elsa PAYAN le 04/12/2026 (D-257). **Règles validées le 04/12/2026 par Elsa PAYAN (D-265)** : réponses aux questions Q-ONB-01 à 06. Elles **complètent** RG-REC-30 à 34 sans les modifier, **sauf** RG-REC-34 point 5 (« le nouvel arrivant n'a pas accès ») et D-024 (compte désactivé avant l'arrivée), que RG-REC-109 remplace **pour l'espace « Mon arrivée » seulement**. Questions : Q-ONB-01 à 06. Rappels : le manager ne voit **jamais** l'onboarding (D-248) ; **aucune donnée réelle** : les pièces déposées sont fictives (CLAUDE.md §11.5) ; pas d'e-mail réellement envoyé (D-116).

### RG-REC-109 — Statut « futur collaborateur » et accès limité avant l'arrivée
**Statut** : Validée
**Validation** : 04/12/2026 (D-265)
**Source** : D-257 ; D-024 (compte « Embauche à venir » désactivé, remplacé pour cet espace) ; D-006 ; RG-REC-34 ; RG-GTA-26
**Règle** :
1. Dès que le RH_ADMIN a créé le collaborateur (RG-REC-34) et **jusqu'à la veille de la date d'arrivée**, la personne peut **se connecter**. Son statut affiché est « **Futur collaborateur** » (et non « Embauche à venir, inactif »).
2. Elle accède **uniquement** à une page « **Mon arrivée** » : **son propre** dossier d'onboarding (RG-REC-110 à 112). **Aucune autre page** : ni accueil du socle GTA, ni absences, ni liste ou fiche de collaborateurs, ni recrutement, ni entretiens, ni assistant. Toute autre adresse saisie à la main est **refusée côté serveur** (refus neutre, tracé).
3. **Le jour de la date d'arrivée**, le statut passe **automatiquement** à « Collaborateur actif » (profil COLLABORATEUR, RG-GTA-26) : elle a alors ses **accès normaux** de collaborateur (Q-ONB-02, option A validée) ; la page « Mon arrivée » n'est plus proposée.
4. Si le RH_ADMIN **reporte** la date d'arrivée (RG-REC-28), la date de bascule suit ; si la date est avancée à aujourd'hui ou avant, le statut devient « Collaborateur actif » immédiatement.
5. Un **collaborateur issu d'un import CSV** ou d'une candidature **interne** n'est **jamais** « futur collaborateur » : cet espace ne concerne que les personnes créées depuis un onboarding (RG-REC-34, RG-INT-13).
**Rôles concernés** : FUTUR COLLABORATEUR (nouvel état, pas un nouveau profil d'accès), système.
**Cas limites** :
- Arrivée le 04/01/2027 : accès « Mon arrivée » du moment de la création jusqu'au 03/01/2027 inclus ; **04/01/2027** : application complète.
- Contrat qui prend fin avant l'arrivée (désistement traité par import, RG-REC-48) : compte désactivé, plus aucun accès.
- Création le jour même de l'arrivée : la personne est directement « Collaborateur actif ».
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU (collaborateur 1101 créé le 22/12/2026, arrivée le 04/01/2027), **quand** elle se connecte le 28/12/2026, **alors** elle voit la page « Mon arrivée » avec le statut « Futur collaborateur » **et** aucun menu GTA, recrutement ou entretien.
- **Étant donné** la même personne le 28/12/2026, **quand** elle ouvre directement l'adresse des absences ou de la liste des collaborateurs, **alors** le serveur refuse **sans** révéler l'existence de la page.
- **Étant donné** la même personne le 04/01/2027, **quand** elle se connecte, **alors** elle voit l'accueil collaborateur et son statut « Collaborateur actif ».
**Simplification assumée** : pas de profil d'accès supplémentaire dans le CSV ; l'état « futur collaborateur » est **calculé** (collaborateur issu d'un onboarding, arrivée à venir). Voir S-REC-26.

### RG-REC-110 — Remise de l'accès : lien personnel par e-mail, puis code par un second e-mail
**Statut** : Validée
**Validation** : 04/12/2026 (D-265, réponse d'Elsa PAYAN à Q-ONB-01)
**Source** : D-265 ; D-116 (aucun compte d'envoi réel) ; S-REC-25 ; D-026 ; RG-REC-109
**Règle** :
1. Depuis la fiche d'onboarding, le RH_ADMIN clique « **Envoyer l'accès à la personne** » (une fois le collaborateur créé, RG-REC-34). Le serveur envoie **deux courriels séparés**, à l'**adresse personnelle** du candidat (celle de la candidature, jamais l'adresse professionnelle) :
   - **courriel 1** : un **lien personnel à usage unique** et l'**identifiant de connexion** (= l'**adresse professionnelle** de la fiche collaborateur, RG-REC-42) ;
   - **courriel 2** : un **code à 6 chiffres**.
2. En ouvrant le lien, la personne saisit le **code**, puis **choisit son mot de passe** (12 caractères au moins). Elle est ensuite renvoyée vers la connexion (identifiant = adresse professionnelle).
3. Le lien est **à usage unique**, valable **7 jours** et **jamais après la date d'arrivée** ; le code est valable aussi longtemps que le lien, **5 essais** au plus, puis le lien est invalidé. Un nouvel envoi **annule** les précédents.
4. Lien et code sont **hachés** en base ; ils ne figurent **jamais** dans la trace ni dans l'écran du RH (la trace dit seulement « accès envoyé », date, auteur). Le compte de connexion est créé avec un **mot de passe aléatoire inconnu** tant que la personne n'a pas activé son accès (le mot de passe de démonstration commun n'est **pas** utilisé pour un futur collaborateur).
5. **Mode d'envoi** : si un service d'envoi est configuré (variables d'environnement), les courriels partent réellement ; **sinon, mode démonstration** : les deux courriels sont conservés dans une **boîte d'envoi de démonstration**, lisible du **seul RH_ADMIN** depuis la fiche d'onboarding (limite assumée, S-REC-27), pour pouvoir dérouler la démonstration sans courriel réel. Aucun courriel réel n'est envoyé à une adresse fictive.
**Rôles concernés** : RH_ADMIN (envoi) ; FUTUR COLLABORATEUR (activation).
**Cas limites** :
- Lien ouvert après 7 jours, déjà utilisé, ou code faux 5 fois : refus, « Ce lien n'est plus valable. Demande-en un nouveau au service RH. »
- Adresse personnelle absente de la candidature : l'envoi est impossible, message au RH « Aucune adresse personnelle n'est connue pour cette personne. »
- Nouvel envoi après un premier : le premier lien ne fonctionne plus.
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU (collaborateur 1101, e-mail personnel `julie.rousseau@example.org`, adresse pro `j.rousseau@entreprise.fr`), **quand** 1091 clique « Envoyer l'accès à la personne » le 28/12/2026, **alors** deux courriels existent pour `julie.rousseau@example.org` (lien + identifiant `j.rousseau@entreprise.fr`, puis code à 6 chiffres) **et** la trace ne contient ni lien ni code.
- **Étant donné** ce lien et le bon code, **quand** Julie choisit un mot de passe de 12 caractères, **alors** elle peut se connecter avec `j.rousseau@entreprise.fr` **et** le lien ne marche plus.
- **Étant donné** le même lien, **quand** on saisit 5 codes faux, **alors** le lien est invalidé même avec le bon code.
- **Étant donné** 1002 (manager), **quand** il appelle directement l'envoi, **alors** le serveur refuse.
**Simplification assumée** : boîte d'envoi de démonstration quand aucun service d'envoi n'est configuré (S-REC-27).

### RG-REC-111 — « Mon arrivée » : vérifier et corriger ses informations personnelles
**Statut** : Validée
**Validation** : 04/12/2026 (D-265, réponse d'Elsa PAYAN à Q-ONB-03)
**Source** : D-257 ; D-265 ; C. trav., art. L1221-6 ; RG-REC-42 ; RG-REC-17
**Règle** :
1. La page « Mon arrivée » affiche à la personne **ses informations**. Elle **peut modifier** ses données **personnelles** : **nom**, **prénom**, **date de naissance**, tant que le dossier n'est pas transmis (RG-REC-113). Contrôles identiques à ceux de la création (RG-REC-43) : nom et prénom non vides, 100 caractères au plus, aucun caractère de formule en tête (`=+-@`) ; date de naissance valide, personne d'au moins 16 ans à la date d'arrivée.
2. Elle voit **en lecture seule** les informations **relatives à l'entreprise** : intitulé du poste, service, type de contrat, date d'arrivée, manager (nom), fin de période d'essai (RG-REC-32), adresse professionnelle. Une erreur sur ces informations se signale **au service RH** (texte d'aide, pas de formulaire).
3. **Ne sont jamais affichés** : salaire, lieu de travail, notes d'entretien, motif de refus, données des autres personnes (le lieu de travail n'existe pas dans le CSV, S-REC-28).
4. **Chaque modification** met à jour la fiche collaborateur (une seule opération) et écrit une **trace** (ancienne et nouvelle valeur du seul champ modifié, auteur = la personne). Le RH_ADMIN voit sur la fiche d'onboarding « Informations modifiées par la personne le JJ/MM/AAAA : nom, prénom ».
5. Avant de transmettre (RG-REC-113), la personne clique « **Mes informations sont correctes** » (case de confirmation obligatoire).
**Rôles concernés** : FUTUR COLLABORATEUR (lecture, modification de ses données personnelles) ; RH_ADMIN (lecture de la trace).
**Cas limites** :
- Prénom saisi « =CMD » : refusé (caractère de formule).
- Date de naissance donnant 15 ans à l'arrivée : refusée avec le message de RG-REC-43.
- Modification après transmission (appel direct) : refusée.
- Tentative (appel direct) de modifier le salaire, le poste, le service ou l'arrivée : refusée, aucune modification.
**Critères d'acceptation** :
- **Étant donné** Julie (1101) sur « Mon arrivée », **quand** elle change son prénom en « Julie-Anne », **alors** la fiche 1101 affiche « Julie-Anne » **et** la trace contient « prénom : Julie → Julie-Anne, 1101 ».
- **Étant donné** la même page, **quand** Julie tente (appel direct) de modifier `salaire_brut_mensuel` ou `id_manager`, **alors** le serveur refuse **et** la fiche est inchangée.
- **Étant donné** un appel direct de Julie vers le dossier d'un autre futur collaborateur, **alors** le serveur refuse.
**Simplification assumée** : seuls nom, prénom et date de naissance sont modifiables par la personne ; le lieu de travail n'existe pas (S-REC-28).

### RG-REC-112 — Justificatifs de la DPAE : types, formats, droits de lecture
**Statut** : Validée
**Validation** : 04/12/2026 (D-265, réponses d'Elsa PAYAN aux questions Q-ONB-01 à 06)
**Source** : D-257 ; C. trav., art. L1221-10 et R1221-1 (DPAE, à revérifier sur Légifrance) ; RGPD art. 5, 1, c et e, art. 9 (données sensibles, numéro de sécurité sociale) ; CNIL (référentiel gestion du personnel) ; RG-REC-105, 106 (documents de candidature)
**Règle** :
1. La personne dépose, depuis « Mon arrivée », **jusqu'à 4 justificatifs**, **un par type** : (1) **pièce d'identité** ; (2) **justificatif de sécurité sociale** (attestation) ; (3) **RIB** ; (4) **titre de séjour**, seulement si la personne coche « Je suis concerné(e) » (sinon non demandé).
2. Les 3 premiers sont **obligatoires** avant la transmission (RG-REC-113) ; le 4ᵉ l'est si la case est cochée.
3. Formats **PDF, JPG ou PNG**, **5 Mo** au plus chacun, nom de fichier nettoyé ; le contenu est vérifié par sa signature (pas par l'extension seule). Un nouveau dépôt du même type **remplace** l'ancien (l'ancien est supprimé).
4. Les fichiers sont dans un **espace privé** (jamais d'adresse publique) ; lecture par **adresse temporaire de 60 secondes**, générée par le serveur et tracée.
5. **Qui lit** : la **personne** (les siens) et le **RH_ADMIN actif**. **Jamais** le manager (D-248), ni un autre collaborateur, ni l'assistant, ni les exports, ni les statistiques.
6. Un bandeau rappelle : « **Dépose uniquement des documents fictifs** » (CLAUDE.md §11.5).
7. Le numéro de sécurité sociale, l'IBAN et le numéro de pièce d'identité **ne sont jamais extraits ni saisis** : seuls les fichiers sont conservés.
**Rôles concernés** : FUTUR COLLABORATEUR (dépôt, remplacement, lecture des siens) ; RH_ADMIN (lecture).
**Cas limites** :
- Fichier de 6 Mo, ou `.exe` renommé en `.pdf` : refusé avec un message clair.
- Dépôt du même type deux fois : le second remplace le premier.
- Case « titre de séjour » décochée après un dépôt : le fichier est supprimé.
**Critères d'acceptation** :
- **Étant donné** Julie (1101), **quand** elle dépose un RIB `rib.pdf` de 120 Ko, **alors** il apparaît « Déposé le 29/12/2026 » **et** 1091 peut l'ouvrir par une adresse valable 60 secondes.
- **Étant donné** ce RIB, **quand** 1002 (manager) ou 1004 (autre collaborateur) tente de l'ouvrir par appel direct, **alors** le serveur refuse **et** le refus est tracé.
- **Étant donné** un fichier de 6 Mo, **quand** Julie le dépose, **alors** il est refusé **et** rien n'est enregistré.
**Simplification assumée** : 4 types fixes, pas de pièce supplémentaire, pas d'analyse du contenu (S-REC-29).

### RG-REC-113 — Transmission du dossier au service RH
**Statut** : Validée
**Validation** : 04/12/2026 (D-265, réponses d'Elsa PAYAN aux questions Q-ONB-01 à 06)
**Source** : D-257 ; RG-REC-111, 112
**Règle** :
1. Quand les informations sont confirmées ou signalées (RG-REC-111) **et** que les justificatifs obligatoires sont déposés (RG-REC-112), le bouton « **Transmettre mon dossier au service RH** » devient actif.
2. À la transmission, le dossier passe à l'état « **Dossier transmis** » (date, heure) ; la personne **ne peut plus rien modifier**.
3. Le RH_ADMIN est **notifié** : une ligne « Dossiers d'arrivée à traiter » apparaît dans « À faire maintenant » de son accueil (nombre seul, comme les autres tâches) **et** un badge sur la fiche d'onboarding. **Aucun e-mail.**
4. Le RH_ADMIN peut **rouvrir** le dossier (« Redemander à la personne ») avec un motif de **200 caractères au plus** : la personne le voit, le dossier repasse à « En cours », les pièces déposées sont **conservées**.
**Rôles concernés** : FUTUR COLLABORATEUR (transmission) ; RH_ADMIN (traitement, réouverture).
**Cas limites** :
- Tentative de transmission avec un justificatif manquant (appel direct) : refusée par le serveur.
- Modification d'un justificatif après transmission (appel direct) : refusée.
**Critères d'acceptation** :
- **Étant donné** Julie avec ses 3 justificatifs déposés et « Tout est correct » coché, **quand** elle clique « Transmettre mon dossier au service RH » le 30/12/2026 à 10:00, **alors** l'état est « Dossier transmis le 30/12/2026 à 10:00 » **et** 1091 voit « 1 dossier d'arrivée à traiter » sur son accueil.
- **Étant donné** ce dossier transmis, **quand** Julie tente (appel direct) de remplacer son RIB, **alors** le serveur refuse.
- **Étant donné** 1091 qui rouvre le dossier avec le motif « RIB illisible », **quand** Julie se reconnecte, **alors** elle voit ce motif **et** peut remplacer son RIB.
**Simplification assumée** : un seul aller-retour textuel ; pas de messagerie (S-REC-29).

### RG-REC-114 — DPAE effectuée et suppression des justificatifs
**Statut** : Validée
**Validation** : 04/12/2026 (D-265, réponses d'Elsa PAYAN aux questions Q-ONB-01 à 06)
**Source** : D-257 ; C. trav., art. L1221-10 et R1221-1 (la DPAE est faite **avant l'embauche**, au plus tôt 8 jours avant — à revérifier sur Légifrance) ; RGPD art. 5, 1, e (limitation de la conservation) ; RG-REC-112
**Règle** :
1. Le RH_ADMIN consulte les pièces, effectue la DPAE **hors de l'application** (aucune télétransmission, simulation assumée) puis clique « **DPAE effectuée** » : date du jour, auteur ; possible seulement si le dossier est « Dossier transmis ».
2. **Dans la même opération** que l'enregistrement de la DPAE, **tous les justificatifs sont supprimés** (fichiers et références). **Tout ou rien** : si une suppression échoue, la DPAE n'est **pas** enregistrée et un message demande de réessayer.
3. Une **trace de suppression** est écrite : événement « justificatifs supprimés après DPAE », date, auteur, **types et nombre de fichiers** supprimés. **Jamais** le contenu, le nom de fichier ni un numéro.
4. Après la DPAE : la personne voit « DPAE effectuée le JJ/MM/AAAA, vos pièces ont été supprimées » ; le RH_ADMIN voit la même ligne ; **aucun document** n'est plus lisible par personne.
5. **La DPAE est une obligation légale** (elle doit être faite **avant** l'embauche) : **aucune purge automatique** ne la remplace (Q-ONB-06 : réponse d'Elsa PAYAN, 04/12/2026, D-265). L'application **alerte** le RH_ADMIN, en trois niveaux, tant que « DPAE effectuée » n'est pas enregistrée : **attention** à J-7 (arrivée dans 7 jours ou moins), **urgent** à J-3, **bloquant et en rouge** à J-1 et au-delà (« DPAE en retard : obligation légale »). L'alerte figure dans « À faire maintenant » de l'accueil RH, sur la liste et sur la fiche d'onboarding.
6. Si la personne **ne transmet pas son dossier** à temps, le RH_ADMIN le voit dans les mêmes alertes (« Dossier non transmis ») et peut **rouvrir ou relancer** ; **« DPAE effectuée » exige toujours le dossier transmis** (Q-ONB-05, option A), l'application ne permet pas de contourner cette règle (limite documentée, S-REC-27).
**Rôles concernés** : RH_ADMIN (DPAE, suppression) ; système (purge) ; FUTUR COLLABORATEUR (lecture de l'état).
**Cas limites** :
- Clic sur « DPAE effectuée » alors que le dossier n'est pas transmis : bouton absent, appel direct refusé.
- Double clic : la seconde demande est refusée (« DPAE déjà enregistrée »), une seule trace.
- Suppression d'un fichier impossible (stockage indisponible) : DPAE non enregistrée, justificatifs intacts.
- Réimport CSV après la DPAE : aucun effet sur l'état (les justificatifs ne reviennent pas).
**Critères d'acceptation** :
- **Étant donné** le dossier transmis de Julie avec 3 justificatifs, **quand** 1091 clique « DPAE effectuée » le 31/12/2026, **alors** les 3 fichiers n'existent plus, la trace dit « justificatifs supprimés après DPAE : 3 fichiers (identité, sécurité sociale, RIB), 31/12/2026, 1091 » **et** Julie voit « DPAE effectuée le 31/12/2026, vos pièces ont été supprimées ».
- **Étant donné** ce dossier après la DPAE, **quand** 1091 tente d'ouvrir l'ancien RIB par son adresse, **alors** l'accès est refusé (fichier introuvable).
- **Étant donné** un dossier sans DPAE dont l'arrivée était le 04/01/2027, **quand** le 03/02/2027 la purge passe, **alors** les justificatifs sont supprimés avec la même trace.
- **Étant donné** 1002 (manager), **quand** il appelle directement « DPAE effectuée », **alors** le serveur refuse.
**Simplification assumée** : DPAE **simulée** (pas de dépôt à l'URSSAF) ; durée de purge de secours fixée à 30 jours (S-REC-27).

### RG-REC-115 — Droits et journalisation de l'espace « Mon arrivée »
**Statut** : Validée
**Validation** : 04/12/2026 (D-265, réponses d'Elsa PAYAN aux questions Q-ONB-01 à 06)
**Source** : D-248 ; D-257 ; RG-REC-40 ; CLAUDE.md §3 (droits côté serveur)
**Règle** :
1. **Droits** : FUTUR COLLABORATEUR = **son propre dossier uniquement** (lire, remplir, transmettre, rien d'autre) ; RH_ADMIN = tous les dossiers (lire, traiter, rouvrir, DPAE, lien d'accès) ; **MANAGER = aucun accès** (D-248) ; COLLABORATEUR actif = aucun accès aux dossiers des autres, lecture de **son propre** dossier clôturé.
2. Tous les droits sont **contrôlés côté serveur** et par règle de base (RLS) ; un refus est **neutre** (« Cette page n'existe pas ou n'est pas pour toi ») et **tracé**.
3. **Sont tracés** (date, heure, auteur, jamais le contenu) : lien d'accès généré ; informations confirmées ou signalées ; justificatif déposé, remplacé, supprimé ; justificatif ouvert par le RH ; dossier transmis, rouvert ; DPAE effectuée ; justificatifs supprimés (RG-REC-114) ; purge automatique ; tout refus d'accès.
**Rôles concernés** : tous.
**Critères d'acceptation** :
- **Étant donné** Julie (1101) et Hugo LEROY (autre futur collaborateur), **quand** Julie appelle directement le dossier de Hugo, **alors** le serveur refuse neutre et trace le refus.
- **Étant donné** le dossier de Julie, **quand** 1091 ouvre le RIB, **alors** la trace contient « justificatif ouvert, RIB, 1091 » **et** aucun contenu.
**Simplification assumée** : aucune.

### Réponses d'Elsa PAYAN du 04/12/2026 (D-265)

- **Q-ONB-01** : lien personnel à usage unique envoyé dans la **boîte mail personnelle** de la personne, avec son **adresse professionnelle** comme identifiant, puis **un second e-mail avec le code** (RG-REC-110).
- **Q-ONB-02** : le jour de l'arrivée, **accès normaux** de collaborateur (RG-REC-109 point 3).
- **Q-ONB-03** : la personne **modifie** ses informations personnelles, **sauf** ce qui relève de l'entreprise ou du salaire (RG-REC-111).
- **Q-ONB-04** : case « Je suis concerné(e) » pour le titre de séjour (RG-REC-112).
- **Q-ONB-05** : « DPAE effectuée » exige le dossier transmis (RG-REC-114).
- **Q-ONB-06** : **pas de purge** : « la DPAE doit être faite, sinon on est en illégalité » : alertes à J-7, J-3, J-1 (RG-REC-114 points 5 et 6).
- **Q-RGPD-ONB-02** : uniquement des documents **fictifs** : oui.
- **Q-UX-ONB-01** (Jules) : « choisis toi » → **bulle sobre de Jules** en haut de « Mon arrivée » (ton chaleureux, une phrase, sans conseil sur les pièces).


### RG-REC-DEM-01 — Demandes de recrutement : qui dépose, qui voit, qui décide
**Statut** : Validée
**Validation** : 04/12/2026 (D-244, D-269)
**Source** : écart au CDC §7.1 (D-244) ; D-269
**Règle** : (1) Le manager (vue manager) dépose, voit et annule **ses** demandes. (2) Le RH (vue RH) voit les demandes **à traiter** et celles qu'**il a lui-même décidées** ; une demande décidée par une autre personne RH n'apparaît pas dans sa liste. (3) Accepter crée une offre en brouillon avec les informations du manager ; refuser exige une raison. (4) Tout autre profil ou vue reçoit le refus neutre, tracé.
**Rôles concernés** : MANAGER (dépôt), RH_ADMIN (décision)
**Cas limites** : demande acceptée par 1091 → absente de la liste de tout autre RH ; demande en attente → visible de tous les RH.
**Critères d'acceptation** :
- **Étant donné** une demande acceptée par 1091, **quand** un autre RH_ADMIN ouvre l'onglet Demandes, **alors** elle n'y figure pas ; **quand** 1091 l'ouvre, **alors** elle y figure.
**Simplification assumée** : aucune.

### RG-REC-DEM-06 — Demande réalisée quand la personne est recrutée (D-472)

- Une demande acceptée dont l'offre est **pourvue** (un candidat intégré) s'affiche « Réalisée » côté manager et RH. Statut **calculé** à la lecture, non stocké.
- Étant donné une demande acceptée liée à une offre pourvue, quand le manager ouvre « Mes demandes », alors le statut est « Réalisée » et le filtre « Réalisées » la liste.
- Une offre annulée garde « Offre annulée » ; le bouton « Faire une demande » est dans l'en-tête de l'onglet (manager).

### RG-REC-DEM-05 — Le manager rédige l'offre dans sa demande ; le RH relit et valide
**Statut** : Validée (demande d'Elsa PAYAN du 14/12/2026, D-424)
**Source** : écart au CDC §7.1 (D-244) ; gain de temps pour le service RH (plus de ressaisie)
**Règle** : (1) Dans sa demande, le manager peut, **facultativement**, renseigner la description du poste, le profil recherché, les compétences et jusqu'à 5 questions aux candidats (mêmes bornes que le formulaire d'offre). (2) La « réponse indispensable » d'une question (aide au tri) reste réservée au RH. (3) À l'acceptation, l'offre est créée **en brouillon** avec ces éléments ; le RH relit, garde, modifie ou retire chaque élément (dont chaque question) puis publie : rien n'est publié sans le RH. (4) Le manager auteur et le RH voient la proposition dans la demande ; elle n'est modifiable qu'à la création (annuler et redéposer sinon). (5) La justification interne n'est toujours pas recopiée dans l'offre publique.
**Rôles concernés** : MANAGER (rédaction), RH_ADMIN (relecture, décision, publication)
**Cas limites** : proposition vide = aucune ; demande refusée ou annulée = proposition conservée sans effet ; contenu hors bornes refusé avant toute écriture.
**Critères d'acceptation** :
- **Étant donné** une demande avec 2 questions, **quand** le RH l'accepte, **alors** l'offre brouillon contient description, profil, compétences et les 2 questions, que le RH peut retirer.
**Simplification assumée** : pas de modification de la proposition après dépôt.

### RG-REC-139 bis — Salarié remplacé d'un CDD de remplacement
**Statut** : Validée (demande d'Elsa PAYAN du 14/12/2026, D-428)
**Source** : Code du travail L1242-2 1° a, b, c et L1242-12 (le contrat mentionne le salarié remplacé)
**Règle** : (1) Pour les motifs « remplacement d'un salarié absent », « passé provisoirement à temps partiel » et « dont le contrat est suspendu », le salarié remplacé est **obligatoire** et se choisit dans une liste déroulante. (2) Manager (vue manager) : seuls les salariés **actifs de sa ligne hiérarchique** (D-006), hors lui-même ; RH (vue RH) : tous les salariés actifs. (3) Le serveur revérifie l'appartenance avant toute écriture ; la base refuse ces motifs sans salarié. (4) Le salarié est repris de la demande vers l'offre, affiché au RH et dans le PDF de contrat, **jamais** aux candidats. (5) La précision du motif porte la qualification du salarié remplacé.
**Rôles concernés** : MANAGER (choix dans son équipe), RH_ADMIN (choix, lecture)
**Cas limites** : manager sans équipe active = liste vide, demande impossible pour ce motif ; salarié sorti depuis la demande = reste affiché ; autres motifs (accroissement, saisonnier, départ définitif…) = pas de salarié.
**Critères d'acceptation** :
- **Étant donné** un manager, **quand** il choisit « Remplacement d'un salarié absent », **alors** la liste ne contient que son équipe et le choix est obligatoire ; un identifiant hors équipe envoyé à la main est refusé.
**Simplification assumée** : aucune.

### RG-REC-116 — Ancienneté dans l'étape sur les cartes du Kanban
**Statut** : Validée
**Validation** : 05/12/2026 (D-275, plan de l'audit validé par Elsa PAYAN, D-273)
**Source** : benchmark ATS (délai par étape affiché sur la carte : Ashby, Greenhouse, Teamtailor) ; CDC §7.2 (colonnes) et §7.6 (délais)
**Règle** :
1. Sur chaque carte d'une **étape active** (Nouveau, Présélectionné, Entretien planifié, Offre envoyée), le Kanban affiche « Depuis N j » : jours calendaires écoulés depuis l'**entrée dans l'étape actuelle**, calculés par le serveur.
2. Date d'entrée = date du **dernier événement de l'historique** (`historique_candidature`) dont l'étape d'arrivée est l'étape actuelle ; à défaut, **date de candidature**.
3. **Seuils indicatifs** (jours calendaires) au-delà desquels la mention passe en style « attention » : Nouveau **7**, Présélectionné **7**, Entretien planifié **14**, Offre envoyée **7**. Ce n'est jamais un blocage ni un classement de la personne : c'est un rappel pour le RH ou le manager.
4. Étapes finales (Intégré, Refusé) : aucune mention.
5. Mêmes droits que le Kanban : rien de plus n'est lu ou montré.
**Rôles concernés** : RH_ADMIN, MANAGER (offres rattachées)
**Cas limites** : retour en arrière vers « Présélectionné » → le compteur repart de la date du retour ; date d'entrée future ou illisible → 0 j ; aucune ligne d'historique → date de candidature.
**Critères d'acceptation** :
- **Étant donné** une candidature entrée en « Nouveau » il y a 8 jours, **quand** le RH ouvre le Kanban, **alors** la carte affiche « Depuis 8 j » en style attention.
- **Étant donné** une candidature passée en « Entretien planifié » il y a 10 jours, **alors** la carte affiche « Depuis 10 j » sans style attention.
- **Étant donné** une candidature « Refusé », **alors** aucune mention.
**Simplification assumée** : jours calendaires (pas de jours ouvrés), seuils identiques pour tous les postes.

### RG-REC-117 — « Mon pipeline » : candidatures à traiter, tous postes confondus
**Statut** : Validée
**Validation** : 05/12/2026 (D-278, plan de l'audit validé par Elsa PAYAN, D-273)
**Source** : benchmark ATS (vue de travail transverse : Ashby, Lever) ; RG-REC-116
**Règle** :
1. Le RH_ADMIN en vue RH voit, sur une page « Mon pipeline », toutes les candidatures en **étape active** des offres **publiées qu'il gère** (créateur de l'offre), tous postes confondus.
2. **Prochaine action** : Nouveau → « À trier » ; Présélectionné → « Entretien à planifier » ; Entretien planifié → « À débriefer » si le dernier entretien non annulé est passé, « Entretien à venir » s'il est aujourd'hui ou plus tard, « Entretien à planifier » s'il n'y en a pas ; Offre envoyée → « À relancer » au-delà du seuil RG-REC-116 (7 j), sinon « Réponse attendue ».
3. **Ordre** : À débriefer, À trier, Entretien à planifier, À relancer, puis Entretien à venir et Réponse attendue ; à action égale, la plus ancienne dans l'étape d'abord, puis le nom.
4. Un clic sur le nom ouvre la fiche du candidat dans le tableau de son offre.
5. Aucun autre profil ni vue n'y accède (refus neutre tracé) ; aucune donnée de contact.
**Rôles concernés** : RH_ADMIN
**Cas limites** : aucune offre publiée gérée → état vide ; entretien annulé → ignoré ; offre gérée par un autre RH → absente.
**Critères d'acceptation** :
- **Étant donné** un entretien passé hier pour une candidature « Entretien planifié », **quand** le RH ouvre « Mon pipeline », **alors** la ligne affiche « À débriefer » en tête de liste.
- **Étant donné** un manager, **quand** il ouvre `/recrutement/pipeline`, **alors** il reçoit « Accès refusé » et le refus est tracé.
**Simplification assumée** : la date de l'entretien est comparée à la date du jour (pas à l'heure).
### RG-REC-118 — Avis des entretiens en tête de la fiche candidat
**Statut** : Validée
**Validation** : 05/12/2026 (D-280, plan de l'audit validé par Elsa PAYAN, D-273)
**Source** : benchmark ATS (synthèse des scorecards avant décision : Greenhouse, Ashby) ; grilles d'entretien D-200, D-201
**Règle** :
1. Quand au moins une grille d'entretien existe pour la candidature, la fiche affiche en tête de l'onglet Candidature un bloc « Avis des entretiens ».
2. Le bloc compte, sur les grilles **terminées** seulement, les appréciations « Très satisfaisant », « Satisfaisant », « À approfondir » ; les grilles en cours sont seulement comptées.
3. Pour chaque grille terminée (ordre chronologique) : date de l'entretien, extrait de la synthèse (200 caractères), bouton « Ouvrir la grille ».
4. **Jamais** de note globale, de moyenne ni de classement entre candidats : la décision reste humaine (phrase affichée).
5. Mêmes droits que la fiche (RH en vue RH, manager rattaché à l'offre) ; aucune donnée nouvelle.
**Rôles concernés** : RH_ADMIN, MANAGER (offres rattachées)
**Cas limites** : grilles toutes en cours → « n grilles en cours, pas encore terminées » ; critère sans appréciation → non compté ; panne de lecture des grilles → bloc absent, fiche ouverte.
**Critères d'acceptation** :
- **Étant donné** deux grilles terminées (1 « Très satisfaisant », 2 « Satisfaisant », 1 « À approfondir ») et une en cours, **quand** le RH ouvre la fiche, **alors** le bloc affiche « 2 grilles terminées · 1 en cours » et les trois comptes.
**Simplification assumée** : aucune pondération des critères.
### RG-REC-119 — Offre de contrat de travail en PDF
**Statut** : Validée
**Validation** : 05/12/2026 (D-281, accord général d'Elsa PAYAN sur les propositions d'amélioration du recrutement)
**Source** : CDC §7 (offre envoyée, onboarding) ; Cass. soc., 21/09/2017, n° 16-20.103 et 16-20.104 (offre de contrat : emploi, rémunération, date d'entrée en fonction) ; C. trav. art. L1221-19 (durées maximales de la période d'essai) ; D-281
**Règle** : (1) Le RH gestionnaire de l'offre (vue RH, D-206) télécharge l'offre de contrat d'une carte en « Offre envoyée » ou « Intégré », depuis le bloc « Suivi de l'offre ». (2) Stage et freelance n'ont pas d'offre de contrat (pas de contrat de travail). (3) Le PDF reprend l'emploi, le service, le contrat, la classification et la période d'essai (CDI : durée maximale légale selon la catégorie, 2 / 3 / 4 mois ; CDD et alternance : « selon le contrat » ; sinon « sans objet »), la date de réponse saisie dans le suivi, et laisse à compléter la rémunération, la date d'entrée et le lieu de travail. (4) Mention « Document fictif », deux zones de signature, nom de fichier sans le nom de la personne. (5) Ni e-mail, ni téléphone, ni CV, ni note d'entretien. (6) Chaque export est tracé (export_pdf, détail offre_contrat), sans donnée du candidat.
**Rôles concernés** : RH_ADMIN (vue RH, ses offres)
**Cas limites** : délai de réponse non saisi → ligne vide, aucune date inventée ; classification non reconnue en CDI → « Sans objet » ; offre d'un autre RH → refus neutre tracé.
**Critères d'acceptation** :
- **Étant donné** une carte « Offre envoyée » d'un CDI Employé, **quand** le RH gestionnaire télécharge l'offre de contrat, **alors** le PDF affiche « 2 mois au plus », la date de réponse saisie et les zones rémunération / date d'entrée / lieu à compléter.
- **Étant donné** un manager, un collaborateur, un RH en vue manager ou un autre RH, **quand** il appelle l'adresse du PDF, **alors** refus neutre, tracé.
**Simplification assumée** : S-REC-30.
### RG-REC-120 — Messages au candidat selon l'étape
**Statut** : Validée
**Validation** : 05/12/2026 (D-282, accord général d'Elsa PAYAN sur les propositions d'amélioration du recrutement)
**Source** : CDC §7 (suivi des candidatures) ; D-090 (modèles de refus à copier) ; D-282
**Règle** : (1) Le prochain entretien est l'entretien planifié à venir le plus proche (jamais un entretien annulé ou passé). (2) Dans la fiche, le RH (vue RH, fiche modifiable) dispose de modèles à copier ou à ouvrir dans sa messagerie : « Nouveau » : accusé de réception ; « Présélectionné » : proposition d'entretien (créneaux à compléter) et accusé de réception ; « Entretien planifié » : confirmation (date et heure de Paris, type, lien de visio du prochain entretien) et proposition ; « Offre envoyée » : envoi de l'offre (offre de contrat en pièce jointe, RG-REC-119) et relance, avec la date de réponse saisie. « Refusé » garde les modèles de refus (D-090) ; « Intégré » n'a pas de modèle (dossier d'arrivée, RG-REC-110). (3) Seuls le prénom, le nom, le poste, la date, le type et le lien de l'entretien et la date de réponse sont insérés ; jamais une note, une appréciation, un motif, un commentaire RH ni une compétence. (4) Aucun envoi par l'application (S-REC-31) ; **modifié par RG-REC-126** (envoi depuis la fiche, D-293).
**Rôles concernés** : RH_ADMIN (vue RH)
**Cas limites** : aucun entretien à venir → « [date et heure] » ; date de réponse non saisie → « [date] » ; entretien en présentiel → « [adresse à compléter] ».
**Critères d'acceptation** :
- **Étant donné** une carte « Entretien planifié » avec une visio le 12/01/2027 à 10:30, **quand** le RH ouvre « Confirmation d'entretien », **alors** le texte contient la date, l'heure et le lien.
- **Étant donné** un manager rattaché, **quand** il ouvre la fiche, **alors** aucun modèle de message n'est affiché.
**Simplification assumée** : S-REC-31.
### RG-REC-121 — Onboarding : phases et échéances des tâches
**Statut** : Validée
**Validation** : 05/12/2026 (D-283, accord général d'Elsa PAYAN sur les propositions d'amélioration de l'onboarding)
**Source** : CDC §7.5 (checklist d'intégration) ; RG-REC-30 (6 tâches fixes) ; D-283
**Règle** : (1) Les 6 tâches sont rangées en 4 phases : « Avant l'arrivée » (accès informatiques), « Premier jour » (accueil RH, remise du matériel, présentation de l'équipe), « Premier mois » (formation d'intégration), « Période d'essai » (fin de période d'essai). (2) Échéances calculées, jamais saisies : accès informatiques = jour ouvré précédant l'arrivée (week-end et fériés exclus) ; tâches du premier jour = date d'arrivée ; formation = arrivée + 30 jours ; fin d'essai = fin de période d'essai (RG-REC-31), aucune échéance sinon. Elles suivent toute correction de la date d'arrivée. (3) Une tâche non cochée dont l'échéance est passée est « En retard » ; le jour même, « Aujourd'hui ». Une tâche sans objet n'est jamais en retard. (4) La liste des onboardings affiche le nombre de tâches en retard et la prochaine tâche (échéance la plus proche non cochée). (5) Les échéances n'empêchent rien : elles n'ajoutent aucun contrôle au cochage (RG-REC-32 inchangée).
**Rôles concernés** : RH_ADMIN (vue RH, D-248)
**Cas limites** : arrivée le lundi 04/01/2027 → accès informatiques le jeudi 31/12/2026 (01/01 férié) ; contrat CDD → tâche 6 sans objet, sans échéance.
**Critères d'acceptation** :
- **Étant donné** une arrivée le 04/01/2027, **quand** le RH ouvre la fiche le 06/01/2027, **alors** les tâches du premier jour non cochées sont « En retard » et la formation est « Pour le 03/02/2027 ».
- **Étant donné** la liste des onboardings le 22/12/2026, **quand** le RH l'ouvre, **alors** la prochaine tâche de Julie ROUSSEAU est « Accès informatiques, pour le 31/12/2026 ».
**Simplification assumée** : S-REC-32.
### RG-REC-122 — Goulots du tunnel de recrutement
**Statut** : Validée
**Validation** : 05/12/2026 (D-284, accord général d'Elsa PAYAN sur les propositions d'amélioration de People analytics)
**Source** : CDC §7.6 (statistiques) ; RG-REC-35 (taux de conversion) ; RG-STA-01 à 05 (filtres) ; D-284
**Règle** : (1) Pour chaque candidature retenue par les filtres, l'historique donne ses passages : temps passé dans chaque étape, de l'entrée (date de candidature pour « Nouveau », sinon jour du mouvement, heure de Paris) à la sortie (étape suivante, retour, refus ou intégration) ; une candidature encore active est « en cours » dans son étape depuis son dernier mouvement. (2) Par étape active (Nouveau, Présélectionné, Entretien planifié, Offre envoyée) : durée moyenne des sorties (0,1 jour), nombre de sorties, nombre en cours et attente moyenne actuelle, taux de passage à l'étape suivante (RG-REC-35). (3) Goulot principal : étape à la durée moyenne la plus longue, sur au moins 3 sorties ; sinon aucun goulot désigné. (4) Agrégats seulement (aucun nom, aucune note, aucun motif) ; RH_ADMIN en vue RH (comme RG-STA). (5) Les corrections de coordonnées et effacements de CV ne sont pas des mouvements (D-124).
**Rôles concernés** : RH_ADMIN (vue RH)
**Cas limites** : une seule sortie d'une étape de 90 jours → affichée, jamais désignée comme goulot ; candidature sans mouvement → en cours dans « Nouveau ».
**Critères d'acceptation** :
- **Étant donné** 3 candidatures sorties de « Présélectionné » après 10, 20 et 30 jours et 3 sorties de « Nouveau » après 2, 4 et 6 jours, **quand** le RH ouvre l'onglet Recrutement de People analytics, **alors** l'étape la plus longue est « Présélectionné », 20,0 jours en moyenne.
**Simplification assumée** : S-REC-33.

### RG-REC-123 — Kit d'entretien : questions par compétence et avis Oui / Non
**Statut** : Validée
**Validation** : 05/12/2026 (D-287 : plan de la deuxième vague validé par Elsa PAYAN ; D-289)
**Source** : CDC §7.4 (entretiens) ; RG-REC-63 à 66 (grille) ; RG-REC-27 (aucun score) ; RG-REC-118 ; benchmark ATS (interview kits et scorecards : Greenhouse, Ashby)
**Règle** : (1) Chaque critère « compétence » de la grille propose deux questions : une question comportementale (situation, action, résultat) qui cite la compétence, et une question propre à la famille de la compétence (management, relation client, communication, projet, analyse de données, expertise réglementaire), sinon une question générique sur une difficulté surmontée. Questions affichées comme aide, jamais enregistrées ni notées. (2) Chaque compétence accepte une note d'observation facultative (1 000 caractères). (3) L'évaluateur donne son avis sur le candidat : « Oui, je recommande » ou « Non, je ne recommande pas » ; l'avis est obligatoire pour terminer la grille (contrôlé par le serveur et par la base). (4) La fiche candidat compte les avis Oui et Non des grilles terminées et rappelle l'avis de chaque entretien ; aucune agrégation en décision, aucun score : la décision reste humaine. (5) Mêmes droits que la grille (RG-REC-63 à 66, D-206).
**Rôles concernés** : RH_ADMIN (offres qu'il a créées), MANAGER rattaché à l'offre
**Cas limites** : grille enregistrée avant D-289 sans avis → lisible, comptée sans avis ; grille terminée → avis figé.
**Critères d'acceptation** :
- **Étant donné** une grille dont toutes les compétences sont appréciées mais sans avis, **quand** l'évaluateur clique « Terminer la grille », **alors** le message « Pour terminer la grille, donne ton avis : recommandes-tu ce candidat (Oui ou Non) ? » s'affiche et l'entretien reste « planifié ».
- **Étant donné** deux grilles terminées avec Oui et une avec Non, **quand** le RH ouvre la fiche, **alors** le bloc « Avis des entretiens » affiche « Oui · 2 » et « Non · 1 », sans note globale.
### RG-REC-124 — Suivi d'intégration 30-60-90 et questionnaire à J+30
**Statut** : Validée
**Validation** : 05/12/2026 (D-287 : plan de la deuxième vague validé par Elsa PAYAN ; D-291)
**Source** : CDC §7.5 (onboarding) ; RG-REC-121 (phases et échéances) ; benchmark onboarding (plans 30-60-90, enquêtes d'intégration : BambooHR, Workday, Eloomi)
**Règle** : (1) La fiche d'onboarding montre « Suivi des 90 premiers jours » : J+30 questionnaire d'intégration, J+60 point à mi-parcours avec le manager, J+90 bilan d'intégration ; échéances déduites de la date d'arrivée (calendaires), états Fait / Aujourd'hui / En retard / À venir comme RG-REC-121. (2) Questionnaire : 5 phrases (poste conforme à la présentation, matériel et accès dès l'arrivée, accompagnement du manager, intégration dans l'équipe, recommandation de l'entreprise), échelle d'accord en 4 points sans position neutre, commentaire facultatif de 1 000 caractères. (3) Seule la personne recrutée répond, depuis son accueil (ligne « À faire maintenant ») ou la page « Mon questionnaire d'intégration », une seule fois, à partir de J+30 ; l'onboarding est retrouvé par son identifiant de session. (4) Le RH (vue RH) lit les réponses sur la fiche d'onboarding ; le manager ne les voit jamais (D-248). Les réponses ne servent pas à évaluer la personne. (5) J+60 et J+90 sont marqués ou retirés par le RH une fois la personne arrivée. (6) Candidat interne (pas de compte créé par l'onboarding) : J+30 « Sans objet ».
**Rôles concernés** : RH_ADMIN (vue RH), personne recrutée (profil COLLABORATEUR)
**Cas limites** : arrivée corrigée → échéances recalculées ; réponse déjà donnée → « Merci pour tes réponses ! » ; personne non recrutée par le module → « Aucun questionnaire pour toi ».
**Critères d'acceptation** :
- **Étant donné** une personne arrivée il y a 30 jours, **quand** elle ouvre son accueil, **alors** la ligne « Ton questionnaire d'intégration est prêt » mène à la page du questionnaire ; après envoi, la ligne disparaît.
- **Étant donné** une personne arrivée il y a 29 jours, **quand** elle tente de répondre (appel direct), **alors** la base refuse (REC_QUESTIONNAIRE_A_VENIR).
- **Étant donné** un questionnaire rempli, **quand** le manager de l'offre tente d'ouvrir l'onboarding, **alors** l'accès est refusé (D-248).

### RG-REC-125 — Qualité du recrutement
**Statut** : Validée
**Validation** : 05/12/2026 (D-287 : plan de la deuxième vague validé par Elsa PAYAN ; D-292)
**Source** : CDC §7.6 (statistiques) ; RG-STA-01 à 05 (filtres) ; RG-REC-124 (questionnaire) ; benchmark people analytics (quality of hire : rétention à 90 jours, satisfaction des nouveaux arrivants)
**Règle** : (1) Population : les recrutements comptés par le chiffre clé « Recrutements » (offres retenues par les filtres, intégration dans la période) qui ont une fiche d'onboarding. (2) Rétention à 90 jours : parmi les recrues arrivées depuis au moins 90 jours, part encore sous contrat à J+90 (pas de fin de contrat, ou fin de contrat à J+90 ou après), arrondie à 0,1 % ; « — » si aucune recrue éligible. (3) Satisfaction d'intégration : part des réponses « Plutôt d'accord » et « Tout à fait d'accord » au questionnaire J+30, globale et par phrase, affichée seulement à partir de 5 questionnaires (anonymat). (4) Par source : nombre de recrutements et « n sur m » encore en poste à 90 jours. (5) Agrégats seulement ; RH_ADMIN en vue RH.
**Rôles concernés** : RH_ADMIN (vue RH)
**Cas limites** : candidat interne → fin de contrat lue sur sa fiche existante ; 4 questionnaires → « résultat affiché à partir de 5 ».
**Critères d'acceptation** :
- **Étant donné** 2 recrues LinkedIn arrivées il y a plus de 90 jours dont une partie avant J+90, **quand** le RH ouvre l'onglet Recrutement, **alors** « Encore en poste à 90 jours » affiche 50,0 % et « 1 sur 2 » pour LinkedIn.
### RG-REC-126 — Envoi des messages au candidat et invitation d'entretien (.ics)
**Statut** : Validée
**Validation** : 05/12/2026 (D-287 : plan de la deuxième vague validé par Elsa PAYAN, lot « envoi réel des courriels et invitations .ics » ; D-293)
**Source** : CDC §7 (suivi des candidatures, entretiens) ; RG-REC-120 ; RG-REC-114 (échanges) ; D-265 (service d'envoi) ; benchmark ATS (envoi depuis la fiche, invitation calendrier)
**Règle** : (1) Dans la fiche, le RH gestionnaire de l'offre (vue RH, fiche modifiable, D-206) peut modifier le texte d'un modèle RG-REC-120 puis l'**envoyer au candidat** ; destinataire (e-mail de la fiche), objet, étape et entretien sont relus par le serveur, le navigateur n'envoie que la carte, le modèle et le texte. (2) Un élément entre crochets restant (créneau, adresse, date…) bloque l'envoi ; texte de 1 à 5 000 caractères ; adresse e-mail valide obligatoire. (3) Signature laissée telle quelle remplacée par le prénom et le nom de la personne connectée et « Service des ressources humaines ». (4) « Confirmation d'entretien » avec un entretien planifié à venir : l'invitation au calendrier (.ics, heure de Paris, titre = poste, lien de visio en lieu) est jointe ; jamais un interlocuteur, une note ni une appréciation. (5) Chaque envoi ajoute un échange « e-mail sortant » au fil (« Courriel envoyé : <modèle> », mention de l'invitation et du mode démonstration), sans le texte. (6) Sans service d'envoi configuré, mode démonstration : le courriel est conservé en base, rien ne part (S-REC-31). (7) Les modèles de refus (D-090) restent à copier.
**Rôles concernés** : RH_ADMIN (vue RH, gestionnaire de l'offre)
**Cas limites** : modèle qui ne correspond plus à l'étape (carte déplacée entre-temps) → refus « rouvre la fiche » ; carte Refusé ou Intégré → aucun modèle ; échec du service → rien n'est tracé, message « réessaie ».
**Critères d'acceptation** :
- **Étant donné** une carte « Entretien planifié » avec une visio à venir, **quand** le RH envoie « Confirmation d'entretien », **alors** le courriel part avec `entretien.ics` et le fil affiche « Courriel envoyé : Confirmation d'entretien (invitation .ics jointe) ».
- **Étant donné** une « Proposition d'entretien » dont les créneaux n'ont pas été complétés, **quand** le RH clique sur « Envoyer au candidat », **alors** l'envoi est refusé avec le message des crochets à compléter.
- **Étant donné** un manager rattaché ou un RH non gestionnaire de l'offre, **quand** il appelle directement l'action d'envoi, **alors** la demande est refusée et tracée, aucun courriel ne part.
**Simplification assumée** : S-REC-31 (levée partielle).
### RG-REC-127 — Vigilance d'intégration (risque de départ en période d'essai)
**Statut** : Validée
**Validation** : 05/12/2026 (D-287 : plan de la deuxième vague validé par Elsa PAYAN, lot « différenciation : alerte de risque de départ en période d'essai » ; D-294)
**Source** : CDC §7.5 (onboarding, période d'essai) ; RG-REC-124 (suivi 30-60-90) ; benchmark onboarding (alertes de désengagement des nouveaux arrivants)
**Règle** : (1) Fenêtre : de la date d'arrivée à J+90, ou à la fin de la période d'essai si elle est plus tardive. (2) Signaux, chacun affiché avec sa raison en clair, **sans score ni note** : chaque réponse « Pas du tout d'accord » au questionnaire J+30, citée avec sa phrase ; au moins 3 réponses défavorables (« Pas du tout » ou « Plutôt pas d'accord ») sur 5 ; questionnaire toujours sans réponse à J+45 (sauf candidat interne, sans questionnaire) ; point à mi-parcours non fait après J+60. (3) Équité : aucun autre critère, jamais l'âge, le sexe, l'origine, la santé, la situation familiale ni une donnée de la fiche collaborateur. (4) Affichage : bandeau et badge « À surveiller » dans la liste des onboardings, bandeau avec toutes les raisons dans « Suivi des 90 premiers jours ». C'est une invitation à un échange, jamais une évaluation ni une décision. (5) RH_ADMIN en vue RH seulement (D-248) ; jamais montré au manager ni à la personne.
**Rôles concernés** : RH_ADMIN (vue RH)
**Cas limites** : CDD ou alternance (période d'essai selon contrat) → fenêtre J+90 ; questionnaire répondu avec 2 réponses défavorables et aucune « Pas du tout » → aucun signal.
**Critères d'acceptation** :
- **Étant donné** une recrue arrivée le 01/09/2026 sans réponse au questionnaire, **quand** le RH ouvre la liste des onboardings le 17/10/2026, **alors** elle est « À surveiller » avec la raison « Questionnaire J+30 toujours sans réponse, 15 jours après son ouverture ».
- **Étant donné** la même recrue le 01/12/2026, sans période d'essai datée, **quand** le RH ouvre la liste, **alors** aucun signal (fenêtre close).
### RG-REC-128 — Tri à l'aveugle
**Statut** : Validée
**Validation** : 05/12/2026 (D-287 : plan de la deuxième vague validé par Elsa PAYAN, lot « différenciation : explicabilité et équité » ; D-296)
**Source** : CDC §7 (tri des candidatures) ; RG-REC-84 à 87 (tri) ; D-179 (correspondance explicable) ; bonnes pratiques de recrutement sans discrimination (tri sur les compétences, blind screening)
**Règle** : (1) Dans la fenêtre de tri (« Nouveau » et « Présélectionné »), une case « Tri à l'aveugle » masque le nom (remplacé par « Candidature n ») et replie le CV derrière « Afficher le CV (montre l'identité) » ; « Ouvrir la fiche complète » n'apparaît qu'après. (2) Les compétences, la correspondance et le récapitulatif du poste restent affichés. (3) Chaque nouvelle candidature repart masquée ; le choix de la case est mémorisé sur le poste de la personne. (4) C'est une aide contre les biais, pas un contrôle d'accès : les droits de la fiche sont inchangés, aucune donnée n'est supprimée ni journalisée.
**Rôles concernés** : RH_ADMIN, MANAGER (selon leurs droits de tri inchangés)
**Cas limites** : candidature sans CV → pas de bouton « Afficher le CV », la fiche complète reste masquée jusqu'au décochage ; stockage du navigateur indisponible → mode normal.
**Critères d'acceptation** :
- **Étant donné** la case cochée, **quand** le RH passe à la candidature suivante, **alors** le nom est remplacé par « Candidature 2 » et le CV est replié.

## Lot D : délai, coût par recrutement (D-303, validées par Elsa PAYAN le 05/12/2026)

- **RG-REC-129** Délai par source : moyenne en jours calendaires de la date de candidature à l'intégration, par source, pour les recrutements de la période (mêmes filtres que le chiffre clé). Source affichée à partir de 3 recrutements ; en dessous, comptée dans « sources non affichées ».
- **RG-REC-130** Coût par recrutement : somme des coûts de diffusion saisis (facultatif, HT, 0 à 1 000 000 €, saisi par le RH sur la page de l'offre) ÷ recrutements des mêmes offres. Offre sans coût : exclue et comptée. Saisie tracée (ancien et nouveau montant).

Critères : Étant donné 3 recrues « Site carrière » à 10, 20 et 30 jours, Quand le RH ouvre People analytics, Alors le délai affiché pour cette source est 20 jours. Étant donné une source avec 1 recrue, Alors elle n'apparaît pas et « 1 source non affichée » est indiqué. Étant donné deux offres à 1 000 € et 500 € avec une recrue chacune, Alors le coût moyen est 750 €.


- **RG-ONB-SEM-01** « Ma première semaine » (dans « Mon arrivée ») : visible à partir de J-7 ; date du premier jour et moments du premier jour (tâches « Premier jour » de la checklist, RG-REC-121) ; manager (prénom, nom, poste).
- **RG-ONB-SEM-02** Équipe : collègues actifs du même manager, prénom, nom et poste seulement, sans la personne elle-même. Rien avant J-7 (minimisation RGPD).

Critères : Étant donné une arrivée le 01/02/2027, Quand la personne se connecte le 24/01, Alors la section n'apparaît pas ; le 25/01, Alors elle apparaît avec son manager et ses collègues actifs (sans adresse ni téléphone).

- **RG-ONB-PAR-01** Parrain d'intégration choisi par le RH sur le dossier d'onboarding : collaborateur en poste, du même service que l'offre, ni le manager de l'offre ni la recrue (revérifié en SQL). Simplification : choix par le RH seulement (le manager n'a pas accès à l'onboarding, D-248).
- **RG-ONB-PAR-02** 3 tâches du parrain : présenter l'équipe le J1, déjeuner la première semaine (J+4), point à J+30. Ligne « Parrainage » dans « Mes tâches » quand une tâche non faite arrive à échéance dans 7 jours ; page « Mes parrainages » pour cocher. Parrainage en cours de J-7 à J+40.
- **RG-ONB-PAR-03** Le parrain voit seulement nom, poste, date d'arrivée de la recrue et ses 3 tâches. Le parrain apparaît aussi dans « Ma première semaine » de la recrue.

- **RG-REC-131** Approbation de l'offre : le RH gestionnaire propose un salaire brut mensuel (étapes « Présélectionné » ou « Entretien planifié ») ; le manager de l'offre approuve ou refuse avec un motif (ligne dans « Mes tâches »). Le RH décide seulement en secours : offre sans manager, ou manager en absence validée ce jour. « Offre envoyée » est refusé (côté serveur) sans approbation « approuvée ».
- **RG-REC-132** Contrôles montrés : SMIC (contrats au SMIC, temps plein, date du jour) ; médiane des salaires du même poste ramenés au temps plein, affichée à partir de 3 personnes, avec l'écart en %. Aucun salaire individuel n'est montré.
- **RG-REC-133** Un nouveau salaire remet l'approbation en attente. Journal : demande et décision (qui, quand), jamais le salaire ni le motif.

- **RG-REC-134** Auto-planification (D-303) : à l'étape « Présélectionné », le RH gestionnaire de l'offre envoie au candidat un lien de 3 à 8 créneaux (type et durée choisis). Jeton aléatoire, seule son empreinte SHA-256 est en base, valable 7 jours, un seul usage. Un nouveau lien révoque le précédent. Candidat sans adresse valable : refus, planification manuelle.
- **RG-REC-135** Créneaux suggérés : 10 jours ouvrés à partir du lendemain (ni week-end ni férié), à 10 h, 14 h et 16 h (Paris), hors jours d'absence validée du jury (RH qui envoie + manager de l'offre) et hors chevauchement avec leurs entretiens planifiés ; 8 au plus. Le RH décoche ceux qu'il ne veut pas.
- **RG-REC-136** Page publique sans compte : intitulé de l'offre, type, durée et créneaux encore futurs, aucun nom du jury. Choix = entretien planifié par la même fonction que la planification manuelle (au nom du RH qui a envoyé le lien), carte en « Entretien planifié », lien invalidé, confirmation au candidat avec invitation .ics.
- **RG-REC-137** Lien expiré sans choix sur une carte encore « Présélectionné » : ligne dans « Mes tâches » du RH qui l'a envoyé (renvoyer un lien ou planifier soi-même). Lien révocable à tout moment depuis la fiche. Journal : création, révocation, choix (jamais le jeton).

Critères : Étant donné une carte « Présélectionné » et 4 créneaux cochés, Quand le RH envoie le lien, Alors le candidat reçoit un courriel avec le lien ; Quand le candidat choisit le 2e créneau, Alors un entretien est planifié à cette heure, la carte passe en « Entretien planifié » et le lien ouvert à nouveau affiche « Ce lien n'est plus valable ». Étant donné 2 créneaux cochés, Alors l'envoi est refusé. Étant donné un manager ou un collaborateur, Quand il appelle l'action d'envoi, Alors refus côté serveur.

- **RG-REC-138** Relance des grilles d'entretien (D-308, idée 3 du plan) : un entretien de recrutement non annulé, terminé depuis plus de 48 h (début + durée), dont la grille est absente ou non terminée, sur une candidature encore active, donne une ligne « grilles d'entretien à finaliser » dans « Mes tâches » de chacun de ses interlocuteurs (manager ou RH), avec un nombre et sans nom de candidat. La ligne disparaît dès que la grille est terminée ou la candidature close.

Critères : Étant donné un entretien fini le 08/12 à 11 h sans grille terminée, Quand l'interlocuteur se connecte le 10/12 à 12 h, Alors il voit « 1 grille d'entretien à finaliser » ; un autre manager ne voit rien ; Quand la grille est terminée, Alors la ligne disparaît.
- **RG-REC-139** Motif légal du CDD (D-327, idée d'Elsa) : (1) une demande de recrutement dont le contrat est « CDD » exige un **motif de recours** pris dans la liste des cas légaux (Code du travail art. L1242-2 : remplacement d'un salarié absent, passé à temps partiel, dont le contrat est suspendu, départ définitif avant suppression du poste, attente d'un salarié en CDI ; accroissement temporaire d'activité ; emploi saisonnier ; emploi d'usage ; remplacement d'un chef d'entreprise ou d'un exploitant agricole ; ingénieurs et cadres pour un objet défini ; art. L1242-3 : insertion, complément de formation), une **date de début** et une **date de fin**. (2) La date de fin peut rester vide seulement pour les motifs à terme imprécis (L1242-7) ; la fin ne peut pas précéder le début. (3) Une **précision** est obligatoire pour les remplacements, l'accroissement, l'emploi d'usage et l'objet défini (L1242-12 : nom et qualification du salarié remplacé, nature de l'accroissement…), 255 caractères, sans formule de tableur. (4) Une durée au-delà du maximum légal du motif (18 mois, 9 pour l'attente d'un CDI, 24 pour le départ avant suppression, 36 pour l'objet défini) donne un **avertissement**, jamais un refus. (5) À l'acceptation de la demande ou à sa liaison à une offre, le motif est copié sur l'offre ; le RH le complète ou le corrige sur SES offres CDD. (6) Il figure dans l'offre de contrat PDF (« à compléter par le service RH » s'il manque). (7) **Confidentialité** : visible du seul manager auteur de la demande et du service RH ; jamais sur les pages publiques ni dans l'espace candidat ; tout est relu et recalculé sur le serveur. Critères : un manager qui choisit CDD ne peut pas envoyer sa demande sans motif ni date de début ; le motif apparaît sur la demande côté RH ; une offre CDD sans motif affiche « Motif non renseigné » ; un candidat ne voit rien.

- **RG-CAR-34** Données structurées (D-328) : la page d'une offre publiée contient un bloc JSON-LD « JobPosting » avec les seuls champs déjà publics (intitulé, description, date de publication, type d'emploi, organisation, lien). Le JSON est échappé (`<`, `>`, `&`). Jamais de salaire, de manager, de motif de CDD.
- **RG-CAR-35** Flux XML `/carrieres/flux` (D-328) : liste des offres publiées et ouvertes uniquement, mêmes champs, mise en cache courte ; une offre brouillon, close ou archivée n'y figure pas.
- **RG-CAR-36** Le dépôt de candidature reste sur le site carrière : le lien de chaque offre du flux renvoie à la page publique.
- **RG-REC-140** Agenda abonnable (D-329) : secret aléatoire de 32 octets (43 caractères base64url), empreinte SHA-256 seule en base ; lien propre à l'utilisateur, régénérable (révocation) ; le flux ne contient que les entretiens de l'utilisateur (RH : tous ceux qu'il gère ; manager : les siens), titre « Entretien · poste » sans nom de candidat. Lien inconnu ou mal formé : 404 identique.
- **RG-REC-141** Signature (D-334) : demande possible par le RH gestionnaire seulement, sur une offre de contrat existante ; rémunération, date d'entrée et lieu obligatoires avant l'envoi (figés dans le document). Une seule demande en attente par candidature.
- **RG-REC-142** Lien de signature : secret de 32 octets, empreinte seule en base, expiration à 14 jours, nouveau lien = ancien annulé ; page publique sans donnée interne.
- **RG-REC-143** Décision : le candidat saisit son nom et coche la case ; acceptation ou refus ; le PDF est régénéré de façon déterministe (date d'édition figée) et son SHA-256 est comparé à celui enregistré ; décision irréversible, une seule fois.
- **RG-REC-144** Preuve conservée : empreinte du document, instant, nom saisi, empreinte hachée (HMAC) de l'adresse du visiteur ; pas d'adresse en clair. Événement tracé dans le journal du recrutement sans le contenu des conditions.
- **RG-REC-145** Limite assumée : signature électronique **simple** (eIDAS), pas de certificat ; aucune décision automatique de recrutement ; l'acceptation vaut accord sur l'offre, le contrat écrit reste établi par la RH.
- **RG-PA-RAP-01** (complété D-393, validé par Elsa le 10/12 : suppression complémentaire, un reste masqué sous 5 est réuni au plus petit groupe visible, libellé « Autres (regroupés) ») Rapport : jeu de données (effectifs, recrutement) × dimension × mesure choisis dans des listes fermées ; aucune requête libre ni colonne nominative ; réservé au RH.
- **RG-PA-RAP-02** Seuil de 5 personnes : un groupe plus petit n'est jamais affiché seul, il rejoint « Autres (moins de 5) », masqué s'il reste sous 5.
- **RG-PA-RAP-03** Un salaire moyen n'est jamais calculé pour moins de 5 personnes ; export CSV sans formule de tableur injectée.
- **RG-PA-RAP-04** Références externes : table éditable (indicateur, valeur, unité, source, année) ; source obligatoire ; aucune valeur pré-remplie.
- **RG-PA-RAP-05** Comparaison : écart entre la valeur de l'entreprise et la référence affiché seulement si l'indicateur correspond et que la valeur de l'entreprise est calculable (≥ 5).
- **RG-ONB-MAT-01** Checklist matériel fixe, échéances calculées avant la date d'arrivée (poste J-5, messagerie J-3…) ; le navigateur n'envoie que des codes de tâches.
- **RG-ONB-MAT-02** Cocher / décocher une tâche est une écriture SQL tracée (qui, quand) ; réservé au RH gestionnaire.
- **RG-ONB-MAT-03** Une arrivée à moins de 14 jours avec une tâche obligatoire en retard apparaît dans « Mes tâches » du RH.
- **RG-OFF-01** Ouverture d'un dossier de départ par le RH gestionnaire seul : collaborateur, date de départ, motif (liste fermée), un seul dossier ouvert par collaborateur.
- **RG-OFF-02** Le motif de départ est visible du seul RH, jamais du manager ni du collaborateur, absent du journal.
- **RG-OFF-03** Checklist de départ fixe avec références légales (L1234-19, L1234-20, R1234-9, L3141-28, L911-8 CSS), échéances rapportées à la date de départ.
- **RG-OFF-04** Clôture possible seulement quand toutes les tâches obligatoires sont faites ; clôture tracée et non réouvrable.
- **RG-OFF-05** Aucune suppression de données ni désactivation de compte automatique : la fin des accès reste une tâche manuelle cochée par le RH.
- **RG-REC-146** Code de confirmation (D-336) : à la demande du candidat sur la page de signature, la base reçoit l'empreinte d'un code à 6 chiffres (générateur cryptographique, liée au lien), valable 10 minutes ; le code part par courriel à l'adresse de la candidature, sans lien ni contenu de l'offre. 5 demandes de code au plus par lien dans la fenêtre du compteur de débit.
- **RG-REC-147** Vérification : 5 essais au plus par code (le 6e est bloqué), code expiré refusé, code utilisable une seule fois ; un code juste ouvre 30 minutes pour accepter. Accepter sans code confirmé est refusé par la base ; refuser n'exige pas de code.
- **RG-REC-148** Audit horodaté : chaque événement (code envoyé, faux, confirmé, bloqué, décision) est inscrit avec l'instant serveur et l'empreinte hachée du visiteur ; jamais le code, le nom ni l'adresse. Lecture réservée au serveur (RLS fermée).
- **RG-REC-149** Page de preuve : une fois la décision prise, le PDF du lien et celui du RH gestionnaire contiennent l'offre puis une annexe : document, candidat, décision, nom saisi, date et heure de Paris, empreinte SHA-256 de l'offre seule, journal d'audit, mention « signature simple, non qualifiée ». Le RH le télécharge depuis le suivi de l'offre ; droit relu depuis la carte, refus neutre tracé.
- **RG-REC-150** Code optionnel (D-337, modifie RG-REC-146 et 147) : à chaque demande de signature, le RH coche ou non « Demander aussi un code de confirmation par courriel » (non coché par défaut). Si coché, RG-REC-146 à 148 s'appliquent ; sinon, l'acceptation exige le nom saisi et la case cochée, sans code, et aucun code n'est envoyé. L'option est figée dans la demande (colonne `code_requis`) ; en cas de doute (colonne absente, erreur), le code est exigé. Le journal d'audit et la page de preuve existent dans les deux cas ; la page de preuve indique si un code était demandé.
- **RG-PA-RAP-06** Tranches d'âge (D-338) : le jeu Effectifs propose la dimension « Tranche d'âge » (moins de 30, 30-39, 40-49, 50-59, 60 et plus, non renseigné) et la mesure « Part des 55 ans et plus » (calculée sur les âges connus). L'âge est calculé au jour de référence côté serveur ; le seuil de 5 personnes de RG-PA-RAP-02 s'applique (un groupe plus petit est réuni dans « Autres », masqué s'il reste sous 5). Réservé au RH ; aucune date de naissance ni âge individuel n'est exposé.
- **RG-PA-RAP-07** Taux d'acceptation (D-339) : mesure du jeu Recrutement = offres acceptées ÷ (acceptées + refusées), d'après la réponse saisie par le RH dans le suivi de l'offre ; les candidatures sans réponse ne comptent pas ; valeur masquée (« n.d. ») sous 5 réponses connues dans le groupe ; réservé au RH.
- **RG-PA-RAP-08** Export Excel (D-485) : le .xlsx contient les mêmes lignes que le rapport affiché (groupes < 5 déjà réunis ou masqués, « n.d. » conservé), son périmètre, son unité et un graphique en colonnes avec valeurs ; aucune formule, aucun nom de personne ; réservé au RH.
- **RG-PA-RAP-09** Rapports prêts à l'emploi (D-485) : catalogue fermé Talent (6) et Gestion (6), chacun = un jeu, un regroupement, un calcul existants ; filtre Service facultatif (code de direction connu, sinon ignoré) ; le seuil de 5 s'applique au périmètre filtré ; réservé au RH.
- **RG-PA-RAP-10** Rapport sur mesure (D-486) : jeu, regroupement, 1 à 4 champs (mesures existantes), filtre Service, période pour le recrutement ; tout est relu dans des listes fermées ; réservé au RH.
- **RG-PA-RAP-11** Champ calculé (D-486) : au plus 2 ; opération parmi écart (A − B), rapport (A ÷ B en %), somme ; A et B = deux champs différents déjà choisis ; nom de 2 à 40 caractères ne commençant pas par = + - @ ; résultat arrondi à 0,1 ; « n.d. » si une valeur manque ou si B vaut 0.
- **RG-PA-RAP-12** Confidentialité du sur mesure (D-486) : le regroupement dépend des seuls effectifs (RG-PA-RAP-01, D-393), il est donc le même pour tous les champs ; un champ calculé ne repose que sur des valeurs déjà confidentialisées.
- **RG-PA-RAP-13** Diffusion (D-486) : « moi » = créateur seul ; « équipe » = personnes dont le responsable (`id_manager`) est celui du créateur, relu côté serveur ; « tous » = tout le service RH. Les rapports d'avant la migration 60 restent « tous ». Seul le créateur (ou l'ancien rapport sans auteur) retire un rapport.
- **RG-PA-BIB-01** Bibliothèque de rapports (D-650) : le catalogue ne contient que des triplets (jeu, regroupement, calcul) de listes fermées (RG-PA-RAP-01 à 05) et des liens vers les vues Onboarding / Offboarding ; aucun accès ni donnée nouveaux. Thèmes : Talent, Gestion, Absences, Onboarding, Offboarding.
- **RG-PA-BIB-02** Recherche sur le titre, la question et le thème, sans accent ni casse ; tous les mots saisis doivent se retrouver.
- **RG-PA-BIB-03** Favoris et récents : codes du catalogue gardés dans le navigateur de la personne (aucune donnée personnelle, aucune table) ; un code inconnu est ignoré ; 4 récents au plus.
- **RG-PA-BIB-04** Lecture d'un rapport : 3 chiffres clés (total, plus élevé, plus bas), « à retenir » (part du premier groupe pour un comptage ; écart haut/bas pour une moyenne ou un taux) et vigilance (Autres, n.d., personnes masquées). Règles fermées sur le rapport déjà confidentialisé : aucune IA, aucune valeur non montrée.
- **RG-PA-BIB-05** Filtres du rapport : service (tous les jeux), dates de réception (recrutement) ; changer le regroupement ou le calcul relance le rapport sur le serveur (mêmes seuils).
- **RG-PA-BIB-06** « À lire ensuite » : jusqu'à 3 rapports du même jeu qui partagent le regroupement ou le calcul.
- **RG-PA-BIB-07** Packs par destinataire (RH_ADMIN, vue RH) : Pack direction (CODIR), Bilan social simplifié, Revue du recrutement. Pas de pack manager (nouvelle visibilité à valider), pas d'envoi planifié (migration et tâche mail à valider).
- **RG-PA-BIB-08** Exports : PDF (code maison, A4, texte réel) d'un rapport ou d'un pack ; Excel d'un pack = une feuille par rapport (données seules, graphique natif) puis « Informations » (périmètre, filtres, confidentialité). Fichier fabriqué en mémoire, jamais conservé ; refus neutre pour tout autre rôle.
- **RG-PA-BIB-09** Rapports d'absences : absences validées des 12 derniers mois, hors télétravail et hors indisponibilités de freelances ; jours (durée de la demande), demandes, jours par personne concernée ; regroupements service, motif, mois.
- **RG-PA-BIB-10** Confidentialité des absences (RGPD, art. 9) : le seuil de 5 compte des PERSONNES (une ligne par personne et par groupe avant agrégation) ; groupes sous le seuil réunis ou masqués (RG-PA-RAP-01, D-393).
- **RG-PA-BIB-11** Motifs regroupés : Congés payés (CP, congé N+1), RTT, Absence médicale (maladie, accident du travail, congé pathologique), Autres motifs. Aucun détail médical dans un rapport. Les rapports d'absences ne sont ni enregistrables ni utilisables dans le constructeur (aucune migration).
- **RG-PA-RAP-14** Nous dans le temps (D-487) : effectif, ancienneté moyenne, part des 55 ans et plus, turnover, candidatures et taux d'intégration, aujourd'hui contre la même date un an plus tôt (recrutement : 12 derniers mois contre les 12 mois précédents) ; « n.d. » sous 5 personnes ou candidatures ; pas de comparaison des salaires (historique non conservé).
- **RG-PA-RAP-15** Pistes de benchmark (D-487) : liste fermée de sources publiques (Insee, Dares, Apec, France Travail), liens https uniquement ; Jules n'affiche aucun chiffre de marché de lui-même ; le RH saisit valeur, source et année (RG-PA-RAP-04) ; aucune donnée de l'entreprise n'est envoyée à un site externe.
- **RG-JUL-ERR-01** Codes d'erreur (D-344) : un texte qui contient un code du catalogue de messages (préfixes REC, CAR, ENT, IMP, GTA) reçoit la fiche du code : le message officiel de l'écran et 1 à 3 étapes de résolution (fixes, écrites à l'avance). Valable pour tous les rôles et toutes les vues (le message est déjà affiché à l'écran de la personne) ; aucune lecture de donnée ; code inconnu = réponse d'aide ; le journal reçoit « CODE_ERREUR », jamais le code ; non mémorisable.

- **RG-OFF-06** Ouverture automatique : tâche quotidienne ; pour tout CDD ou toute alternance dont la date de fin tombe dans les 30 jours à venir et qui n'a AUCUN dossier de départ (quel que soit son statut), un dossier « en cours » est ouvert (date de départ = date de fin de contrat, motif fin_cdd ou fin_alternance, ouvert_par vide = automatique). Une alternance sans date de fin sur la fiche n'est pas concernée. La RH voit le badge « Automatique » et un bandeau dans la liste des départs.
- **RG-OFF-07** Préavis calculé (calcul pur, `preavis-regles.ts`) : fin de CDD / alternance et rupture conventionnelle : aucun ; licenciement et retraite (L1234-1) : 2 mois dès 24 mois d'ancienneté, 1 mois de 6 à 24 mois, sinon aucun minimum légal ; démission : aucun minimum légal, défaut proposé 1 mois (3 mois pour un cadre), À CONFIRMER ; fin de période d'essai : délai de prévenance de l'employeur (L1221-25). La convention collective et le contrat priment : les durées marquées « à confirmer » sont à valider (S-OFF-01).
- **RG-OFF-08** Documents de sortie (CDI, CDD, alternance) : certificat de travail (sans motif, avec portabilité L911-8), récapitulatif France Travail (motif, préavis, solde de CP), reçu pour solde de tout compte (lignes selon contrat et motif, montants à compléter depuis la paie). RH seulement, généré à la demande, jamais conservé, téléchargement tracé. Stage et freelance : aucun document.
- **RG-ONB-DOC-01** Documents d'accueil (RH seulement) : lettre d'accueil (tous les dossiers) ; avenant de mobilité interne (candidat interne seulement). Le contrat de travail reste l'offre de contrat (D-281).
- **RG-FIL-19** Filtre sur les réponses (Kanban d'une offre) : pour chaque question à CHOIX de l'offre, la RH coche les réponses voulues ; une candidature est retenue si, pour chaque question cochée, elle a donné au moins une des réponses cochées (ET entre questions, OU entre réponses ; une candidature sans réponse à une question filtrée n'est pas retenue). Le navigateur n'envoie que le rang de la question et la position des réponses ; le serveur relit les questions de l'offre, refuse tout rang ou toute position invalide, et applique le périmètre d'abord.
- **RG-REC-151** (D-420) Fourchette de salaire d'une offre : minimum et maximum facultatifs, en euros brut mensuel, interne (jamais publiée), saisis par le RH à la création ou modification de l'offre ; si les deux sont donnés, minimum ≤ maximum. Écriture par fonction SQL tracée (journal « offre modifiée »).
- **RG-REC-152** (D-420) « Négociation de salaire » est un critère fixe de toute grille d'entretien (réponse libre : montant évoqué, sans appréciation obligatoire). À la création du collaborateur, le salaire est pré-rempli avec le premier montant lu dans ce critère de la grille terminée la plus récente ; c'est une suggestion modifiable, le contrôle du SMIC (RG-REC-50) s'applique inchangé.
- **RG-REC-131 à 133** : **retirées par D-420** (approbation du salaire par le manager). Plus de contrôle avant « Offre envoyée ».
- **RG-REC-DEM-02 (D-421)** : pour un CDD, la justification du besoin est reprise du motif et de sa précision (un seul champ saisi).

### RG-REC-COO-05 — CV de la personne recommandée (D-419)
1. Recommander quelqu'un exige le **CV de la personne** (PDF, 2 Mo au plus, vrai PDF) : sans CV, refus côté serveur avant toute écriture (aucune candidature créée).
2. Le CV est enregistré avec la candidature en une seule opération ; si l'enregistrement échoue, le fichier est supprimé (pas d'orphelin).
3. Les compétences détectées dans le CV sont proposées au collaborateur (lecture dans son navigateur), qui peut en retirer ou en ajouter ; seule la liste vérifiée est enregistrée (RG-CAR-22), sinon analyse serveur (RG-REC-80 à 83).
4. La personne recommandée est informée par le RH (art. 14 RGPD) comme avant ; aucune photo ni pièce d'identité.
- **RG-REC-160** (D-482) Canaux de diffusion d'une offre : le RH choisit, sous « Diffusion » du formulaire, les canaux (site carrière, LinkedIn, Indeed, Welcome to the Jungle, APEC, France Travail, JobTeaser, cooptation, autre). Le site carrière est toujours inclus et non décochable ; les autres canaux sont une information de suivi (aucun envoi automatique vers un site externe). Écriture par fonction SQL tracée (journal « offre modifiée »), refusée sur une offre pourvue ou annulée ; lecture et écriture RH en vue RH seulement.
- **RG-REC-161** (D-491) Parcours d'étapes : les 4 colonnes de base du Kanban (Nouveau, Présélectionné, Entretien planifié, Offre envoyée) sont fixes et non supprimables, ainsi que les états finaux Intégré et Refusé. Le RH ajoute, renomme, ordonne ou retire, par offre, de 1 à 5 colonnes propres (entretien, test…) nommées (40 caractères, sans doublon, sans formule de tableur) ; elles s'affichent comme des colonnes du Kanban et se rattachent techniquement à « Entretien planifié » (la base, les statistiques et les droits reposent sur les 6 états). Sans parcours : un seul entretien « Entretien » (comportement antérieur).
- **RG-REC-162** (D-491) Jumelage au type de contrat : à l'enregistrement, le RH peut mémoriser le parcours pour le type de contrat de l'offre (alternance, CDI, etc.) ; une nouvelle offre de ce type est pré-remplie avec ce parcours, modifiable avant enregistrement. Ordre d'application : parcours de l'offre, sinon parcours du type de contrat, sinon un entretien. Modifier un parcours mémorisé ne change pas les offres déjà créées.
- **RG-REC-163** (D-491) Suivi : une candidature qui entre dans « Entretien planifié » repart au premier entretien ; le RH la fait avancer ou reculer d'un entretien depuis la carte (« Entretien 2/3 : Direction »). Le manager de l'offre voit l'avancement ; l'écriture reste au RH propriétaire de l'offre (D-206). Passer en « Offre envoyée » reste possible depuis n'importe quel entretien (aucune décision automatique).
- **RG-REC-164** (D-491) Modification d'un parcours sur une offre ouverte (vue de l'offre) : refusée tant qu'une candidature se trouve dans un entretien retiré (le RH la déplace d'abord). Offre pourvue ou annulée : parcours figé. Écriture par fonction SQL tracée (journal « offre modifiée » / « mouvement »).
- **RG-REC-160** (D-490) Canaux de diffusion d'une offre : le RH choisit, sous « Diffusion » du formulaire, les canaux (site carrière, LinkedIn, Indeed, Welcome to the Jungle, APEC, France Travail, JobTeaser, cooptation, autre). Le site carrière est toujours inclus et non décochable ; les autres canaux sont une information de suivi (aucun envoi automatique vers un site externe). Écriture par fonction SQL tracée (journal « offre modifiée »), refusée sur une offre pourvue ou annulée ; lecture et écriture RH en vue RH seulement.

### RG-REC-153 — Mails automatiques au candidat (D-475)

- **Étant donné** un candidat à une étape (Nouveau, Présélectionné, Entretien planifié, Offre envoyée), **quand** le RH gestionnaire de l'offre clique « Envoyer le mail », **alors** le texte du modèle (RG-REC-120), personnalisé (prénom, nom, poste, entretien, date de réponse) et signé à son nom, part à l'adresse du candidat ; l'écran affiche ensuite « Mail déjà envoyé le … » (le texte reste modifiable avant l'envoi ; un renvoi est possible, explicite, et compté).
- **Anti double envoi** : la table `mails_candidat_envoyes` (clé unique candidature + modèle) est un verrou posé AVANT l'envoi, retiré si l'envoi échoue. Aucun texte de mail n'y est conservé.
- **En masse** (onglet « Mails », RH, offres publiées qu'il gère) : 1 à 200 couples (candidature, modèle) après confirmation ; les mails déjà envoyés, sans adresse valable ou avec éléments à compléter (créneaux, adresse) sont signalés et non cochables ; résumé « envoyés / déjà envoyés / à compléter / en échec ».
- **Courriel non configuré** (COURRIEL_API_CLE et COURRIEL_EXPEDITEUR absents) : mode démonstration, le mail est enregistré dans la boîte d'envoi de démonstration, rien ne part.
- Droits : RH gestionnaire de l'offre, côté serveur, carte par carte. Refus (mail de refus) : hors lot, modèles de refus inchangés.
- **Amendement D-630 (17/12/2026, demande d'Elsa PAYAN, à valider par l'équipe)** : plus aucun bouton d'envoi ni onglet « Mails » ; tous les mails partent seuls : présélection (nouveau mail type), confirmation d'entretien avec .ics (adresse ou lien de visio saisis à la planification), envoi de l'offre, **refus avec son motif** (à la validation du refus, ou à la précision d'un « Motif à préciser »), et refus « poste pourvu » aux autres candidats à l'intégration (les identifiants du collaborateur partent déjà, D-299). Un échec d'envoi ne défait jamais l'action. Proposition du vivier à une offre : aucun mail. La fiche affiche un **Historique des mails** (objet, date, texte) en lecture seule. Le refus reprend le motif choisi (écart à D-090).

### RG-REC-DEM-07 — Une demande de recrutement va au RH référent du manager (D-580)
**Statut** : À valider par Elsa PAYAN (demande du 16/12/2026 ; modifie D-269 « le RH voit les demandes à traiter »)
**Source** : écart au CDC §7.1 (D-244) ; organisation RH par référent
**Règle** : (1) Chaque collaborateur peut avoir un **RH référent** (`collaborateurs.id_rh_referent`). (2) Une demande déposée par un manager n'est visible et traitable (liste, compteur « Demandes », cloche « À faire », décision, lien à une offre) que par le RH référent de ce manager. (3) **Repli** : manager sans référent, ou référent inactif / plus RH_ADMIN → tous les RH voient la demande (jamais orpheline). (4) Une demande déjà décidée reste visible de la personne qui l'a décidée. (5) Le contrôle est fait côté serveur (lecture et écriture) ; le manager garde la vue de ses propres demandes.
**Rôles concernés** : RH_ADMIN (référent ou repli), MANAGER (inchangé)
**Critères d'acceptation** : Étant donné un manager dont le référent est RH-A, quand RH-B ouvre « Demandes », alors la demande n'apparaît pas, le compteur ne la compte pas et une décision par appel direct est refusée ; RH-A la voit et la traite. Étant donné un manager sans référent, alors tous les RH la voient.

## 19/12/2026 — Dépôt des pièces, cockpit et passation (D-680 à D-682)

À valider par l'équipe (modifie RG-REC-112 à 114 et D-325).

- **RG-ONB-PIE-01** Pièces du dossier d'arrivée : contrat de travail signé, pièce d'identité, justificatif de sécurité sociale, RIB (titre de séjour si la personne coche la case). PDF, JPG ou PNG, type contrôlé sur le contenu du fichier côté serveur, espace privé, adresse temporaire de 60 secondes, jamais d'URL publique. Échéance par défaut : 7 jours avant l'arrivée.
- **RG-ONB-PIE-02** Chaque pièce déposée est « en attente de vérification » ; le RH la **valide** ou la **refuse** (motif obligatoire, 200 caractères au plus). Le RH décide seul : aucune pièce n'est analysée automatiquement.
- **RG-ONB-PIE-03** Un refus est visible tout de suite de la personne avec son motif ; elle redépose (la pièce repasse « déposée »). Si le dossier était transmis, il est rouvert. Une pièce validée ne peut plus être remplacée ni retirée. Une pièce refusée compte comme manquante (transmission, relances, compteur).
- **RG-ONB-PIE-04** Compteur « n pièces déposées sur m · v validées » dans le dossier d'arrivée ; la DPAE exige le dossier transmis et toutes les pièces validées. Chaque dépôt, validation, refus et lecture RH est tracé sans contenu.
- **RG-ONB-REL-01** Relances des pièces manquantes ou refusées à J-7, J-3 et J-1 (remplace J-10 et J-5 de D-325), une seule par échéance, tant que le dossier n'est pas transmis. Règles fixes, sans IA.
- **RG-ONB-DEP-01** Dépendance : « Accès informatiques » attend le contrat signé validé ; sinon la tâche est « bloquée par le contrat » et le retard est imputé à la pièce.
- **RG-ONB-FRI-01** Frise personnelle de la fiche : J-30, J-15, J-7, J0, J+30, J+90 (fait, en cours, à venir).
- **RG-ONB-COK-01** Risque du dossier (jamais d'une personne) : Élevé = tâche en retard à moins de 7 jours de l'arrivée ou pièce obligatoire non déposée à J-3 ; Moyen = une tâche en retard ou une pièce refusée ; sinon Sous contrôle.
- **RG-ONB-COK-02** Quatre indicateurs : arrivées sous 30 jours, tâches en retard, checklists à l'heure (objectif 90 %), départs à venir.
- **RG-ONB-COK-03** « À faire aujourd'hui » triée par risque : retard bloquant, pièce à vérifier, pièces manquantes à moins de 7 jours, départ sans passation.
- **RG-ONB-COK-04** Charge par responsable : tâches en retard sur tâches planifiées, recalculée à chaque lecture.
- **RG-ONB-COK-05** Frise de 7 semaines avec plusieurs personnes : arrivées, départs, étapes J+30, J+60, J+90.
- **RG-ONB-COK-06** Bandeau d'alerte : trois messages au plus, issus des lignes les plus graves.
- **RG-OFF-09** Passation bloquante : « Dossiers et missions transmis » ne se coche qu'après désignation d'un repreneur (collègue actif du même service).
- **RG-OFF-10** Coupure des accès affichée au jour du départ à 18h00 avec la liste des applications ; la coupure réelle reste manuelle (RG-OFF-05).
- **RG-ONB-PAR-10** Parcours par famille de métier (bibliothèque de modèles, sans IA) : finance et gestion, ressources humaines et formation, commercial, numérique et données, général. La famille se déduit de l'intitulé et du service.
- **RG-ONB-PAR-11** Jusqu'à trois tâches sont proposées par le parcours, chacune avec l'extrait de la fiche de poste (ou l'intitulé) qui la justifie, son responsable et son échéance calculée depuis l'arrivée. Rien n'est ajouté sans le clic « Ajouter » du RH ; le serveur recalcule la proposition à partir de son code.
- **RG-ONB-PAR-12** Les tâches ajoutées se cochent dans la fiche (RH seulement) et sont tracées sans contenu.
- **RG-ONB-PAR-13** Un modèle généré par IA à partir de la fiche de poste reste une évolution possible : le LLM propose, l'humain valide.
- **RG-ONB-MGR-10** Vue du manager sur l'arrivée de sa recrue, en lecture seule, réservée au manager de l'offre de l'arrivant : semaine 1 (suggestions fixes), équipe à rencontrer (prénom, nom, poste), objectifs J+30, J+60, J+90, ses propres tâches. Aucune donnée administrative (pièces, salaire, dossier).

## 24/12/2026 : accueil de la recrue (D-684)
- **RG-ONB-ACC-01** : seul le MANAGER de l'offre de l'arrivant (relu en base) écrit le mot de bienvenue, 1 à 500 caractères ; toute modification repasse en brouillon.
- **RG-ONB-ACC-02** : le RH_ADMIN valide le mot ; la personne ne voit que le mot validé ; le manager et le RH voient aussi le brouillon.
- **RG-ONB-ACC-03** : le matériel se choisit dans une liste fermée (windows, mac, indifferent) ; le choix est modifiable jusqu'à la DPAE.
- **RG-ONB-ACC-04** : la photo est facultative, JPEG ou PNG (contrôle des premiers octets), 5 Mo, stockage privé, lien signé 60 s ; l'ancienne photo est supprimée au remplacement ; la personne peut la retirer.
- **RG-ONB-ACC-05** : le journal ne contient ni le texte du mot ni le chemin de la photo (détails `mot_manager:saisi|valide`, `materiel:<choix>`, `photo:deposee|retiree`).
- **RG-ONB-ACC-06** : écritures par fonctions SQL réservées à service_role ; table sans policy (« serveur seulement »).
