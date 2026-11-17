# Règles de gestion — Import CSV des collaborateurs (socle GTA)

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Date** : 17/11/2026
> **Statut du document** : toutes les règles sont **« Proposée »**. Seule l'équipe peut les passer en « Validée » (et le consigner dans `docs/decisions.md`).
> **Sources** : CDC §4, §4.1, §4.2, §5.1, §11, §15.2 ; décisions D-002, D-003, D-004, D-005, D-006, D-008, D-009.
> **Fichiers examinés (non modifiés)** : `docs/donnees/collaborateurs.csv` (conforme) et `docs/donnees/collaborateurs_original_cp1252.csv` (brut remis).

## Comment lire ce document

- **Origine CDC** : la règle reprend ce que dit le cahier des charges. Elle n'est pas discutable sans décision écrite.
- **Origine décision** : la règle applique une décision D-xxx déjà prise par l'équipe.
- **Proposition rh-metier** : le CDC ne dit rien. C'est **ma proposition**, à valider ou à modifier par le PO RH.
- **Numéro de ligne** : partout dans ce document, c'est le **numéro de ligne physique du fichier**, l'en-tête étant la ligne 1. Dans le fichier remis, la ligne du collaborateur N est donc la ligne N − 999 (par exemple 1001 → ligne 2, 1100 → ligne 101).
- **Date de référence des exemples** : un import réalisé le **lundi 30/11/2026** (semaine S3), sauf mention contraire.

## Sommaire des règles

| N° | Objet | Origine |
|---|---|---|
| RG-GTA-01 | Qui peut importer, et comment | CDC |
| RG-GTA-02 | Trois issues possibles : fichier refusé, ligne rejetée, ligne importée (avec ou sans avertissement) | CDC + proposition |
| RG-GTA-03 | Contenu du rapport d'import | CDC + proposition |
| RG-GTA-04 | Fichier inexploitable | Proposition |
| RG-GTA-05 | Détection et conversion de l'encodage | CDC + D-002 |
| RG-GTA-06 | Détection et conversion du séparateur | D-002 |
| RG-GTA-07 | En-tête : colonnes obligatoires, facultatives et inconnues | CDC + proposition |
| RG-GTA-08 | Ligne malformée (mauvais nombre de champs) | CDC |
| RG-GTA-09 | Valeur obligatoire vide | CDC |
| RG-GTA-10 | Reconnaissance et conversion des formats de date | D-002 |
| RG-GTA-11 | Date invalide | CDC + D-002 |
| RG-GTA-12 | Identifiant `id_collaborateur` : format et unicité | CDC |
| RG-GTA-13 | E-mail : format et unicité | CDC + proposition |
| RG-GTA-14 | Énumérations `type_contrat` et `profil_acces` | CDC |
| RG-GTA-15 | Codes service autorisés | D-005 |
| RG-GTA-16 | Normalisation des valeurs (espaces, majuscules) | Proposition |
| RG-GTA-17 | Format des champs numériques | CDC (types) + proposition |
| RG-GTA-18 | Plages de valeurs numériques | Proposition |
| RG-GTA-19 | Date de fin de contrat antérieure à la date d'embauche | Proposition |
| RG-GTA-20 | Âge à l'embauche invraisemblable | Proposition |
| RG-GTA-21 | Cohérence contractuelle (`date_fin_contrat`) | CDC + proposition |
| RG-GTA-22 | Manager inexistant, manager = soi-même, boucle hiérarchique | CDC + proposition |
| RG-GTA-23 | Collaborateur sans manager | CDC + proposition |
| RG-GTA-24 | Manager inactif | D-004 + proposition |
| RG-GTA-25 | Manager qui n'a pas le profil MANAGER | Proposition |
| RG-GTA-26 | Statut actif / inactif | D-004 + proposition |
| RG-GTA-27 | Soldes CP et RTT des freelances | D-008 + proposition |
| RG-GTA-28 | Réimport d'un fichier (mise à jour) | Proposition |
| RG-GTA-29 | Création des comptes de connexion | CDC + proposition |
| RG-GTA-30 | Traçabilité des imports | CDC §11 (recommandé) + proposition |

---

## 1. Règles de gestion

### RG-GTA-01 — Qui peut importer, et comment
**Statut** : Proposée
**Source** : CDC §4 (« contrainte d'import obligatoire »), §5.1 (droits RH_ADMIN), §11 (import CSV obligatoire), §15.2 (données pré-chargées) ; D-003.
**Règle** :
1. *(CDC)* L'import se fait **depuis l'interface** de l'application (bouton « Importer un fichier CSV »).
2. *(CDC §5.1)* Seul un utilisateur **RH_ADMIN actif** peut lancer un import. Le contrôle est fait **côté serveur**.
3. *(CDC §15.2 + D-003)* À la mise en ligne, la base est **pré-chargée** avec `docs/donnees/collaborateurs.csv`, en appliquant exactement les mêmes contrôles et le même rapport que l'import par l'interface. Ce chargement initial compte comme un import (voir RG-GTA-30).
**Rôles concernés** : RH_ADMIN (import) ; MANAGER et COLLABORATEUR (aucun accès).
**Cas limites** :
- Un MANAGER ou un COLLABORATEUR appelle directement l'adresse du service d'import → refus « Accès refusé », aucune donnée modifiée.
- Un RH_ADMIN devenu inactif (ex. 1012, stage échu) → il ne peut pas se connecter, donc pas importer (voir RG-GTA-29 et Q-03).
**Critères d'acceptation** :
- **Étant donné** l'utilisateur 1091 (RH_ADMIN, actif), **quand** il ouvre la page d'import, **alors** le bouton « Importer un fichier CSV » est disponible.
- **Étant donné** l'utilisateur 1004 (COLLABORATEUR), **quand** il envoie un fichier directement au service d'import (sans passer par l'écran), **alors** la réponse est un refus d'accès **et** aucun collaborateur n'est créé ni modifié.
- **Étant donné** l'application fraîchement déployée, **quand** un RH_ADMIN ouvre la liste des collaborateurs sans avoir rien importé, **alors** les collaborateurs du fichier conforme sont déjà présents.
**Simplification assumée** : aucune.

### RG-GTA-02 — Trois issues possibles : fichier refusé, ligne rejetée, ligne importée
**Statut** : Proposée
**Source** : CDC §4.2 (colonne « comportement attendu ») ; proposition rh-metier pour la formalisation.
**Règle** : l'import est **partiel, ligne par ligne**, sauf pour les défauts de structure du fichier, qui bloquent tout.
| Niveau | Effet | Quand (règles) |
|---|---|---|
| **Fichier refusé** | Rien n'est importé, la base est inchangée | Fichier inexploitable (RG-GTA-04), colonne obligatoire absente (RG-GTA-07) — *CDC : « Import refusé, message explicite »* |
| **Ligne rejetée** | La ligne n'est pas importée ; les autres le sont | RG-GTA-08, 09, 11, 12, 13, 14, 15, 17, 18, 19 — *CDC : « Ligne rejetée, les autres importées »* |
| **Ligne importée avec avertissement** | La ligne est importée ; l'anomalie est signalée | RG-GTA-07 (colonne facultative absente), 20, 21, 22, 23, 24, 25, 27 — *CDC : « Avertissement (non bloquant) »* |
| **Conversion** (information) | Rien n'est bloqué ; la transformation est signalée | RG-GTA-05, 06, 10 — *D-002* |

Une ligne qui a plusieurs anomalies les voit **toutes** listées dans le rapport (proposition : cela évite de corriger un fichier en plusieurs allers-retours). Une ligne est rejetée dès qu'au moins une de ses anomalies est bloquante.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- 100 lignes, toutes rejetées → l'import se termine avec « 0 ligne importée », le rapport est affiché, la base est inchangée.
- Une erreur technique survient au milieu de l'enregistrement → **rien** n'est enregistré (proposition : on ne laisse jamais une base à moitié importée) et le rapport indique « Import interrompu, aucune donnée enregistrée ».
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme dont la ligne 38 (1037) a un `nom` vide, **quand** le RH_ADMIN l'importe, **alors** 1037 n'est pas créé **et** les autres lignes valides sont importées.
- **Étant donné** une copie du fichier conforme sans la colonne `email`, **quand** le RH_ADMIN l'importe, **alors** l'import est refusé avec le message « Colonne obligatoire absente : email » **et** aucune ligne n'est importée.
**Simplification assumée** : aucune.

### RG-GTA-03 — Contenu du rapport d'import
**Statut** : Proposée
**Source** : CDC §4.2 (« chaque anomalie est affichée avec le numéro de ligne, la colonne et la raison ») et encadré « rapport d'import (lignes importées / rejetées / avertissements) » ; D-002 (« chaque conversion est signalée ») ; proposition rh-metier pour la présentation.
**Règle** : à la fin de chaque import, le rapport affiche :
1. **En-tête** : nom du fichier, date et heure, auteur de l'import.
2. **Conversions appliquées** (D-002) : encodage d'origine, séparateur d'origine, nombre de dates converties.
3. **Compteurs** : lignes lues (hors en-tête et hors lignes vides) ; lignes importées (dont créées / mises à jour / sans changement, voir RG-GTA-28) ; lignes rejetées ; nombre d'avertissements et nombre de lignes concernées.
4. **Liste détaillée** : pour chaque anomalie, le **numéro de ligne**, l'**identifiant** s'il est lisible, la **colonne**, la **valeur fautive**, la **raison** en français, et le **niveau** (Rejet / Avertissement). Pour une énumération, les **valeurs autorisées** sont rappelées (CDC).
5. La liste est filtrable par niveau (Rejets / Avertissements).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Ligne rejetée dont l'identifiant est lui-même illisible → afficher « identifiant illisible » à la place.
- Valeur fautive très longue → afficher les 50 premiers caractères suivis de « … ».
- Valeur fautive de type salaire : afficher la valeur (le rapport n'est visible que par le RH_ADMIN) — point transmis à rgpd-securite.
**Critères d'acceptation** :
- **Étant donné** le fichier remis `collaborateurs_original_cp1252.csv`, **quand** le RH_ADMIN 1091 l'importe dans une base vide le 30/11/2026, **alors** le rapport indique : encodage « Windows-1252 converti en UTF-8 », séparateur « point-virgule converti en virgule », « 226 dates converties du format JJ/MM/AAAA », **100 lignes lues, 98 importées, 2 rejetées** (lignes 39 et 101, voir RG-GTA-13) *(valeurs valables si RG-GTA-13 est validée telle quelle ; voir la nouvelle question 1)*.
- **Étant donné** le même import, **quand** le RH_ADMIN filtre sur « Rejets », **alors** il voit exactement 2 lignes, chacune avec la ligne, la colonne `email`, la valeur et la raison.
**Simplification assumée** : aucune.

### RG-GTA-04 — Fichier inexploitable
**Statut** : Proposée
**Source** : proposition rh-metier (le CDC prévoit seulement « gérer les erreurs »).
**Règle** : le fichier est **refusé en entier** avec un message explicite dans les cas suivants : fichier vide ; fichier qui ne contient que l'en-tête (« Le fichier ne contient aucun collaborateur ») ; fichier qui n'est pas un fichier texte CSV (par exemple un classeur `.xlsx` ou un PDF renommé : « Le fichier n'est pas un CSV lisible »).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Lignes entièrement vides (y compris en fin de fichier) → ignorées sans avertissement, non comptées dans les « lignes lues ».
- Fichier contenant seulement des lignes vides après l'en-tête → même message que « aucun collaborateur ».
**Critères d'acceptation** :
- **Étant donné** un fichier ne contenant que la ligne d'en-tête du fichier conforme, **quand** le RH_ADMIN l'importe, **alors** le message « Le fichier ne contient aucun collaborateur » s'affiche **et** la base est inchangée.
- **Étant donné** le fichier conforme suivi de 3 lignes vides, **quand** le RH_ADMIN l'importe, **alors** le rapport indique 100 lignes lues (et non 103).
**Simplification assumée** : aucune.

### RG-GTA-05 — Détection et conversion de l'encodage
**Statut** : Proposée
**Source** : CDC §4 (encodage UTF-8) et §4.2 (« accents mal affichés → lecture forcée en UTF-8 ») ; D-002.
**Règle** :
1. Si le fichier est un **UTF-8 valide** (avec ou sans marque « BOM » en tête), il est lu en UTF-8. La marque BOM est retirée.
2. Sinon, il est lu en **Windows-1252** (encodage d'Excel sous Windows en France), **converti en UTF-8**, et le rapport l'indique : « Encodage détecté : Windows-1252, converti en UTF-8 ».
3. Les données sont toujours **enregistrées en UTF-8** : aucun écran n'affiche « Ã© » ou « � ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Fichier UTF-8 avec BOM → la première colonne s'appelle bien `id_collaborateur` (et non « ﻿id_collaborateur ») ; pas de signalement.
- Fichier déjà abîmé à la source (texte « Ã© » écrit tel quel dans un fichier UTF-8 valide) → non réparé (voir simplifications).
- Fichier en ISO-8859-1 → lu comme Windows-1252 (les deux sont identiques pour les lettres accentuées françaises).
**Critères d'acceptation** :
- **Étant donné** le fichier remis (Windows-1252), **quand** le RH_ADMIN l'importe, **alors** la fiche de 1001 affiche la classification « Employé N3 » **et** la fiche de 1013 affiche la compétence « Cybersécurité », sans caractère parasite, **et** le rapport mentionne la conversion d'encodage.
- **Étant donné** le fichier conforme (UTF-8), **quand** le RH_ADMIN l'importe, **alors** le rapport ne mentionne **aucune** conversion d'encodage.
**Simplification assumée** : seuls UTF-8 et Windows-1252 sont reconnus ; un double encodage déjà présent dans le fichier n'est pas réparé.

### RG-GTA-06 — Détection et conversion du séparateur
**Statut** : Proposée
**Source** : CDC §4 (séparateur virgule) ; D-002.
**Règle** :
1. Le séparateur est déterminé **à partir de la ligne d'en-tête** : si elle se découpe en colonnes reconnues avec le point-virgule `;`, le fichier est lu avec `;` et le rapport l'indique (« Séparateur détecté : point-virgule, converti ») ; sinon il est lu avec la virgule `,`.
2. Seuls `,` et `;` sont reconnus. Avec un autre séparateur (tabulation, barre verticale), aucune colonne n'est reconnue : le fichier est refusé par RG-GTA-07.
3. Une valeur contenant le séparateur doit être entourée de guillemets (`"..."`), conformément à l'usage standard des fichiers CSV.
4. *(proposition)* Dans un fichier à point-virgule uniquement, une **virgule décimale** dans un champ numérique (`12,5`) est acceptée et convertie en `12.5`, avec la mention « Nombres à virgule décimale convertis » dans le rapport.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Le séparateur `|` sert **à l'intérieur** de `competences_cles` (« Excel|SIRH|Paie ») : ce n'est pas un séparateur de colonnes, la valeur reste entière.
- Un intitulé contenant une apostrophe (« Cheffe d'entrepôt », 1061) n'est pas un séparateur et ne pose aucun problème.
- Fichier à virgule contenant `12,5` sans guillemets → la ligne a un champ de trop : rejetée par RG-GTA-08.
**Critères d'acceptation** :
- **Étant donné** le fichier remis (séparateur `;`), **quand** le RH_ADMIN l'importe, **alors** la fiche de 1001 affiche les 5 compétences « Communication, SIRH, Recrutement, GPEC, Gestion admin RH » **et** le rapport mentionne la conversion du séparateur.
**Simplification assumée** : seuls `,` et `;` sont gérés.

### RG-GTA-07 — En-tête : colonnes obligatoires, facultatives et inconnues
**Statut** : Proposée
**Source** : CDC §4.1 (19 colonnes, 16 « REQ » et 3 « OPT »), §4.2 (« colonne obligatoire absente → import refusé ») ; proposition rh-metier pour les colonnes facultatives et inconnues.
**Règle** :
1. La ligne 1 est l'en-tête. Les colonnes sont reconnues **par leur nom**, quel que soit leur ordre ; les espaces autour des noms et les différences de majuscules sont ignorés.
2. **Colonnes obligatoires (16)** : `id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat, code_service, intitule_poste, niveau_classification, salaire_brut_mensuel, taux_temps_travail, solde_cp, solde_rtt, id_manager, profil_acces`. Si **une seule** manque → **fichier refusé** (CDC), avec la liste des colonnes manquantes.
3. **Colonnes facultatives (3)** : `niveau_formation, competences_cles, date_fin_contrat`. Si l'une manque → import accepté, **avertissement** global (« Colonne facultative absente : date_fin_contrat — les statuts seront calculés sans date de fin »).
4. **Colonne inconnue** → ignorée, **avertissement** global (« Colonne non reconnue ignorée : … »).
5. **Colonne en double** dans l'en-tête → fichier refusé (on ne sait pas laquelle croire).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `id_manager` est une colonne **obligatoire** dont la **valeur** peut être vide (CDC « vide si DG ») : voir RG-GTA-09.
- En-tête écrit `Email` au lieu de `email` → reconnu.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme dont la colonne `email` a été supprimée, **quand** le RH_ADMIN l'importe, **alors** le message « Import refusé : colonne obligatoire absente : email » s'affiche **et** aucun collaborateur n'est créé.
- **Étant donné** une copie du fichier conforme où les colonnes `nom` et `prenom` sont inversées dans l'en-tête **et** dans les données, **quand** le RH_ADMIN l'importe, **alors** la fiche de 1001 affiche bien nom « MEYER », prénom « Sophie ».
- **Étant donné** une copie du fichier conforme sans la colonne `competences_cles`, **quand** le RH_ADMIN l'importe, **alors** les 100 lignes sont traitées **et** le rapport contient l'avertissement « Colonne facultative absente : competences_cles ».
**Simplification assumée** : aucune.

### RG-GTA-08 — Ligne malformée
**Statut** : Proposée
**Source** : CDC §4 (encadré : « gérer les lignes malformées ») ; proposition pour le critère.
**Règle** : une ligne dont le nombre de champs est **différent** du nombre de colonnes de l'en-tête est **rejetée** : « Ligne malformée : 18 champs trouvés, 19 attendus ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Guillemet ouvert et jamais fermé → la ligne est rejetée comme malformée ; le contrôle reprend à la ligne suivante.
- Champ vide en dernière position (`date_fin_contrat` vide d'un CDI, ligne qui se termine par `,`) → c'est un champ vide, pas un champ manquant : ligne correcte.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où l'on a supprimé une virgule à la ligne 50 (1049), **quand** le RH_ADMIN l'importe, **alors** la ligne 50 est rejetée avec la raison « Ligne malformée : 18 champs trouvés, 19 attendus » **et** les autres lignes valides sont importées.
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** la ligne 2 (1001, CDI, `date_fin_contrat` vide en fin de ligne) n'est **pas** signalée comme malformée.
**Simplification assumée** : aucune.

### RG-GTA-09 — Valeur obligatoire vide
**Statut** : Proposée
**Source** : CDC §4.1 (statut REQ) et §4.2 (« Ligne 37 : nom vide → ligne rejetée, les autres importées »).
**Règle** : si une des 15 colonnes obligatoires suivantes est **vide** (ou ne contient que des espaces), la ligne est **rejetée** : `id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat, code_service, intitule_poste, niveau_classification, salaire_brut_mensuel, taux_temps_travail, solde_cp, solde_rtt, profil_acces`.
**Exception** : `id_manager` peut être vide (CDC : « vide si DG »), voir RG-GTA-23. Les trois colonnes facultatives peuvent être vides.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Valeur composée uniquement d'espaces → considérée comme vide.
- `solde_rtt` à `0.0` → **pas** vide (c'est une valeur) : accepté.
- `solde_cp` vide pour un freelance → rejet quand même (la colonne est obligatoire pour tous ; la règle freelance RG-GTA-27 s'applique ensuite).
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `nom` de la ligne 37 (1036) est vide, **quand** le RH_ADMIN l'importe, **alors** le rapport affiche « Ligne 37 — colonne nom — valeur obligatoire manquante — ligne rejetée » **et** 1036 n'existe pas dans la liste.
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** les lignes de 1094, 1091, 1093, 1095, 1014, 1015 et 1012 (`id_manager` vide) **ne sont pas rejetées**.
**Simplification assumée** : aucune.

### RG-GTA-10 — Reconnaissance et conversion des formats de date
**Statut** : Proposée
**Source** : CDC §4.1 (format AAAA-MM-JJ) ; D-002 (conversion de JJ/MM/AAAA au lieu du rejet). **Écart assumé au §4.2**, qui cite « 01/09/2015 » comme anomalie.
**Règle** : pour chaque valeur des colonnes `date_naissance`, `date_embauche`, `date_fin_contrat` :
1. Format **AAAA-MM-JJ** (ex. `2015-09-01`) → accepté tel quel.
2. Format **JJ/MM/AAAA** (ex. `01/09/2015`) → **converti** en `2015-09-01`. Le rapport indique le **nombre total** de dates converties (une ligne de synthèse, pas une ligne par date, pour rester lisible).
3. Tout autre format (`2015/09/01`, `1/9/2015`, `01-09-2015`, `01/09/15`) → date **non reconnue** : la ligne est rejetée (RG-GTA-11).
4. Le contrôle se fait **valeur par valeur** : un fichier peut mélanger les deux formats acceptés.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `03/04/2020` est **toujours** lu « 3 avril 2020 » (format français), jamais « 4 mars » (format américain).
- `date_fin_contrat` vide → pas de conversion, pas d'anomalie (colonne facultative).
**Critères d'acceptation** :
- **Étant donné** le fichier remis, **quand** le RH_ADMIN l'importe, **alors** la fiche de 1001 affiche une date de naissance au 24/11/1981 et une date d'embauche au 01/02/2022 **et** le rapport indique « 226 dates converties du format JJ/MM/AAAA » (100 dates de naissance + 100 dates d'embauche + 26 dates de fin de contrat).
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** le rapport indique « 0 date convertie » (ou ne mentionne aucune conversion de date).
**Simplification assumée** : seuls deux formats sont reconnus ; JJ/MM/AAAA est supposé (jamais MM/JJ/AAAA).

### RG-GTA-11 — Date invalide
**Statut** : Proposée
**Source** : CDC §4.2 (« 2015-13-01 → ligne rejetée avec la valeur fautive ») ; D-002 (« les dates invalides restent rejetées »).
**Règle** : une date qui n'existe pas dans le calendrier (mois > 12, jour > nombre de jours du mois, 29 février d'une année non bissextile) ou qui n'est dans aucun format reconnu (RG-GTA-10) entraîne le **rejet de la ligne**, avec la **valeur fautive** affichée.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `2015-13-01` → rejet (mois 13).
- `31/02/2020` → rejet (le 31 février n'existe pas).
- `29/02/2024` → acceptée (2024 est bissextile) ; `29/02/2025` → rejet.
- Date invalide dans `date_fin_contrat` (colonne facultative) → **rejet** aussi : une valeur renseignée doit être juste.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_embauche` de la ligne 2 (1001) vaut `2015-13-01`, **quand** le RH_ADMIN l'importe, **alors** le rapport affiche « Ligne 2 (1001) — colonne date_embauche — date invalide : « 2015-13-01 » — ligne rejetée ».
- **Étant donné** une copie du fichier remis où la `date_naissance` de la ligne 3 (1002) vaut `31/02/2020`, **quand** le RH_ADMIN l'importe, **alors** la ligne 3 est rejetée avec la valeur « 31/02/2020 ».
**Simplification assumée** : aucune.

### RG-GTA-12 — Identifiant `id_collaborateur` : format et unicité
**Statut** : Proposée
**Source** : CDC §4.1 (entier, identifiant unique, clé primaire) et §4.2 (« deux lignes avec id_collaborateur = 1042 → seconde occurrence rejetée »).
**Règle** :
1. `id_collaborateur` doit être un **entier positif** (chiffres uniquement). Sinon, la ligne est rejetée.
2. Si deux lignes du **même fichier** portent le même identifiant, la **seconde occurrence** est rejetée : « Identifiant 1042 déjà présent ligne 43 ».
3. *(proposition)* La comparaison se fait avec les lignes **effectivement importées** : si la première occurrence a été rejetée pour une autre raison, la seconde est examinée normalement.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `1042.0`, `A1042`, `-5` → rejet (pas un entier positif).
- `01042` → lu 1042 (les zéros en tête sont ignorés) ; il entre donc en conflit avec `1042` s'il existe.
- Réimport : un identifiant déjà présent **en base** n'est pas un doublon, c'est une mise à jour (RG-GTA-28).
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme à laquelle on ajoute en ligne 102 une seconde ligne `1042`, **quand** le RH_ADMIN l'importe, **alors** la ligne 102 est rejetée avec la raison « Identifiant 1042 déjà présent ligne 43 » **et** la fiche 1042 reste celle de Julie MORIN.
**Simplification assumée** : aucune.

### RG-GTA-13 — E-mail : format et unicité
**Statut** : Proposée
**Source** : CDC §4.1 (« email professionnel, sert d'identifiant de connexion ») et §4.2 (« … ou le même email → seconde occurrence rejetée ») ; proposition rh-metier pour le contrôle de format.
**Règle** :
1. *(proposition)* L'e-mail doit avoir une forme valide : une partie avant `@`, un `@`, un nom de domaine contenant un point (ex. `s.meyer@entreprise.fr`). Sinon, la ligne est rejetée (sans e-mail valide, pas de compte de connexion possible).
2. L'e-mail est enregistré **en minuscules**, sans espaces autour.
3. *(CDC)* Si deux lignes portent le même e-mail (comparaison **sans tenir compte des majuscules**), la **seconde occurrence** est rejetée.
4. *(proposition)* Comme pour RG-GTA-12, la comparaison se fait avec les lignes effectivement importées.
**Rôles concernés** : RH_ADMIN.
**Cas limites présents dans le fichier remis** (vérifiés ligne par ligne) :
- `m.muller@entreprise.fr` est utilisé par **1025** (Mickael MULLER, ligne 26) **et** par **1038** (Marine MULLER, ligne 39) → **ligne 39 rejetée**.
- `e.garcia@entreprise.fr` est utilisé par **1082** (Elise GARCIA, ligne 83) **et** par **1100** (Emma GARCIA, ligne 101) → **ligne 101 rejetée**.
- Conséquence : 1038 (CDD échu, donc inactif) et **1100** (alternante **active**, service ACHAT, manager 1098) ne sont pas importées. Aucune des deux n'est manager de quelqu'un : pas d'effet en cascade. **Voir la nouvelle question 1.**
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** le rapport affiche « Ligne 39 (1038) — colonne email — adresse déjà utilisée ligne 26 (1025) : m.muller@entreprise.fr — ligne rejetée » **et** « Ligne 101 (1100) — colonne email — adresse déjà utilisée ligne 83 (1082) : e.garcia@entreprise.fr — ligne rejetée ».
- **Étant donné** une copie du fichier conforme où l'e-mail de 1004 vaut `c.fontaine-entreprise.fr`, **quand** le RH_ADMIN l'importe, **alors** la ligne 5 est rejetée avec la raison « Adresse e-mail invalide ».
- **Étant donné** une copie du fichier conforme où l'e-mail de 1004 vaut `C.Fontaine@Entreprise.fr`, **quand** le RH_ADMIN l'importe, **alors** 1004 est importé avec l'e-mail `c.fontaine@entreprise.fr`.
**Simplification assumée** : le contrôle de format est volontairement simple (il ne vérifie pas que la boîte existe).

### RG-GTA-14 — Énumérations `type_contrat` et `profil_acces`
**Statut** : Proposée
**Source** : CDC §4.1 (Enum) et §4.2 (« type_contrat = Interim → ligne rejetée, valeurs autorisées rappelées »).
**Règle** :
- `type_contrat` ∈ { **CDI, CDD, Alternance, Stage, Freelance** }.
- `profil_acces` ∈ { **RH_ADMIN, MANAGER, COLLABORATEUR** }.
- Toute autre valeur → **ligne rejetée**, avec le rappel des valeurs autorisées.
- *(proposition, voir RG-GTA-16)* Les majuscules et les espaces autour ne comptent pas : `cdi` ou ` Cdi ` sont acceptés et enregistrés `CDI`.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `Interim`, `Intérim`, `CTT` → rejet (l'intérim n'est pas dans la liste du CDC).
- `Apprentissage` → rejet (le CDC ne connaît que `Alternance`) ; aucune correspondance automatique.
- `ADMIN` → rejet (seul `RH_ADMIN` existe).
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `type_contrat` de 1042 vaut `Interim`, **quand** le RH_ADMIN l'importe, **alors** la ligne 43 est rejetée avec le message « type_contrat « Interim » non autorisé. Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance ».
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** on compte 59 CDI, 19 CDD, 8 alternances, 7 stages et 7 freelances **avant** rejets (soit, après rejet de 1038 et 1100 : 59 CDI, 18 CDD, 7 alternances, 7 stages, 7 freelances) ; et 6 RH_ADMIN, 20 MANAGER, 74 COLLABORATEUR avant rejets (6, 20, 72 après).
**Simplification assumée** : aucune.

### RG-GTA-15 — Codes service autorisés
**Statut** : Proposée
**Source** : CDC §4.1 (exemples RH, IT, COMPTA, VENTES, LOG) ; **D-005** (liste fermée de 9 codes).
**Règle** : `code_service` ∈ { **RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT** }. Toute autre valeur → **ligne rejetée**, avec le rappel des 9 codes autorisés.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `Ventes` → accepté et enregistré `VENTES` (RG-GTA-16).
- `MARKETING` au lieu de `MKT`, `FIN` → rejet.
- Le choix « rejet » plutôt qu'« avertissement » découle de D-005, qui transforme ce champ en liste fermée : **à confirmer par l'équipe** (voir la nouvelle question 5).
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `code_service` de 1097 vaut `FIN`, **quand** le RH_ADMIN l'importe, **alors** la ligne 98 est rejetée avec le message « code_service « FIN » non autorisé. Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT ».
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** aucune ligne n'est rejetée pour son code service.
**Simplification assumée** : liste fixe, non paramétrable dans l'application.

### RG-GTA-16 — Normalisation des valeurs
**Statut** : Proposée
**Source** : proposition rh-metier ; CDC §4.1 (« nom de famille en majuscules »).
**Règle** : avant les contrôles, l'application, **sans signalement** :
- retire les espaces en début et en fin de chaque valeur ;
- met `nom` en **MAJUSCULES** (CDC §4.1) ;
- met `email` en minuscules ;
- remet les énumérations et les codes service dans leur écriture officielle (`cdi` → `CDI`, `stage` → `Stage`, `ventes` → `VENTES`) ;
- enregistre `salaire_brut_mensuel` avec **deux décimales** (CDC : « deux décimales ») : `1347.7` → `1347.70`.
Elle **ne corrige pas** l'orthographe, les accents ni le contenu des intitulés (voir Q-05).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Salaires à une décimale dans le fichier remis : 1053 (`1347.7`), 1060 (`4595.1`), 1067 (`1115.1`), 1100 (`1005.4`) → acceptés, affichés 1 347,70 €, etc.
- Prénoms sans accents dans le fichier (« Valerie », « Helene », « Lea », « Clement ») → importés tels quels (pas de correction).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** la fiche de 1053 affiche un salaire brut mensuel de 1 347,70 €.
- **Étant donné** une copie du fichier conforme où le `nom` de 1001 vaut `Meyer `, **quand** le RH_ADMIN l'importe, **alors** la fiche affiche « MEYER ».
**Simplification assumée** : aucune.

### RG-GTA-17 — Format des champs numériques
**Statut** : Proposée
**Source** : CDC §4.1 (types Entier et Décimal) ; proposition rh-metier pour le comportement (le CDC ne cite pas ce cas au §4.2, mais l'encadré demande de gérer les « lignes malformées »).
**Règle** : `salaire_brut_mensuel`, `taux_temps_travail`, `solde_cp`, `solde_rtt` doivent être des **nombres décimaux** (point décimal ; virgule acceptée seulement dans un fichier à point-virgule, RG-GTA-06). `id_manager`, s'il est renseigné, doit être un **entier**. Sinon → **ligne rejetée** avec la valeur fautive.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `3 200,00 €`, `80%`, `douze` → rejet.
- `0.0` → valide.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `solde_cp` de 1004 vaut `treize`, **quand** le RH_ADMIN l'importe, **alors** la ligne 5 est rejetée avec « solde_cp : nombre attendu, valeur reçue « treize » ».
**Simplification assumée** : aucune.

### RG-GTA-18 — Plages de valeurs numériques
**Statut** : Proposée
**Source** : proposition rh-metier ; CDC §4.1 (« 1.0 = 100 %, 0.8 = 80 % »).
**Règle** :
| Champ | Valeur acceptée | Hors plage |
|---|---|---|
| `taux_temps_travail` | strictement supérieur à 0 et inférieur ou égal à 1 | **Rejet** (le taux sert aux calculs d'absence et d'affichage ; un taux de 0 ou de 1,2 n'a pas de sens) |
| `salaire_brut_mensuel` | strictement supérieur à 0 | **Rejet** |
| `solde_cp`, `solde_rtt` | supérieur ou égal à 0 | **Avertissement** (un solde négatif peut correspondre à des congés pris par anticipation) ; la valeur est importée |
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `taux_temps_travail = 1.0` → accepté ; `0.5` et `0.8` (présents dans le fichier) → acceptés.
- `taux_temps_travail = 80` (saisi en pourcentage) → rejet, message « taux attendu entre 0 et 1 (ex. 0.8 pour 80 %) ».
- Solde négatif d'un freelance → RG-GTA-27 s'applique (soldes non utilisés), pas d'avertissement « solde négatif ».
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** aucune ligne n'est rejetée ni signalée pour une plage de valeurs.
- **Étant donné** une copie du fichier conforme où le `taux_temps_travail` de 1024 vaut `80`, **quand** le RH_ADMIN l'importe, **alors** la ligne 25 est rejetée.
- **Étant donné** une copie du fichier conforme où le `solde_cp` de 1004 vaut `-2.0`, **quand** le RH_ADMIN l'importe, **alors** 1004 est importé avec un solde de −2 j **et** un avertissement « solde CP négatif ».
**Simplification assumée** : aucun contrôle par rapport au SMIC ni au plafond légal de congés.

### RG-GTA-19 — Date de fin de contrat antérieure à la date d'embauche
**Statut** : Proposée
**Source** : proposition rh-metier (le CDC ne traite pas ce cas).
**Règle** : si `date_fin_contrat` est renseignée et **strictement antérieure** à `date_embauche`, la ligne est **rejetée** (« La date de fin de contrat est antérieure à la date d'embauche ») : les deux dates ne peuvent pas être vraies ensemble, et le statut actif/inactif serait faux.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `date_fin_contrat` **égale** à `date_embauche` (contrat d'un jour) → acceptée.
- Dans le fichier remis : les 26 dates de fin sont toutes postérieures aux dates d'embauche → aucun rejet.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1054 vaut `2025-04-30` (embauche le 2025-05-01), **quand** le RH_ADMIN l'importe, **alors** la ligne 55 est rejetée avec ce motif.
**Simplification assumée** : aucune.

### RG-GTA-20 — Âge à l'embauche invraisemblable
**Statut** : Proposée
**Source** : proposition rh-metier ; C. trav., art. L4153-1 (interdiction d'employer un mineur de moins de 16 ans, sauf exceptions) — **simplifié**.
**Règle** : si l'âge à la date d'embauche est **inférieur à 16 ans** (y compris une date de naissance postérieure à la date d'embauche), la ligne est **importée avec avertissement** : « Âge à l'embauche inférieur à 16 ans : vérifier les dates ». Non bloquant, car l'erreur porte peut-être sur une seule date et le collaborateur doit rester visible.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Âge à l'embauche exactement égal à 16 ans le jour même → pas d'avertissement.
- Dans le fichier remis, l'âge le plus bas à l'embauche est celui de 1077 (née le 25/03/1997, embauchée le 01/03/2016, soit 18 ans) → aucun avertissement.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_naissance` de 1077 vaut `2005-03-25`, **quand** le RH_ADMIN l'importe, **alors** 1077 est importée **et** le rapport contient l'avertissement « Âge à l'embauche inférieur à 16 ans » pour la ligne 78.
**Simplification assumée** : les exceptions légales (apprentissage dès 15 ans, art. L6222-1 ; stages d'observation) ne sont pas gérées.

### RG-GTA-21 — Cohérence contractuelle (`date_fin_contrat`)
**Statut** : Proposée
**Source** : CDC §4.1 (« renseignée pour CDD et stages uniquement ») et §4.2 (« CDD sans date_fin_contrat → avertissement non bloquant ») ; proposition rh-metier pour le cas inverse.
**Règle** :
1. *(CDC)* **CDD** ou **Stage** sans `date_fin_contrat` → importé avec **avertissement** : « CDD sans date de fin de contrat ».
2. *(proposition)* **CDI, Alternance ou Freelance** avec une `date_fin_contrat` → importé avec **avertissement** : « Date de fin renseignée pour un CDI : vérifier » ; la date est **conservée** et utilisée pour le statut (RG-GTA-26), car elle peut traduire un départ.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Dans le fichier remis : les 19 CDD et les 7 stages ont tous une date de fin ; aucun CDI, alternance ou freelance n'en a → **aucun avertissement** de ce type.
- Les 8 alternances n'ont pas de date de fin (alors qu'un contrat d'apprentissage est souvent à durée limitée) → pas d'avertissement, conforme au §4.1.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1054 (CDD) est vidée, **quand** le RH_ADMIN l'importe, **alors** 1054 est importé **et** le rapport contient l'avertissement « CDD sans date de fin de contrat » pour la ligne 55.
**Simplification assumée** : pas de contrôle des durées maximales légales (CDD : art. L1242-8 et L1242-8-1 ; stage : C. éduc., art. L124-5).

### RG-GTA-22 — Manager inexistant, manager = soi-même, boucle hiérarchique
**Statut** : Proposée
**Source** : CDC §4.2 (« id_manager = 9999 (inexistant) → avertissement, collaborateur importé sans manager ») ; proposition rh-metier pour les deux autres cas.
**Règle** : le contrôle est fait **après** la lecture de toutes les lignes (un manager peut figurer plus bas dans le fichier que son subordonné).
1. *(CDC)* `id_manager` qui ne correspond à **aucun collaborateur importé** (inexistant ou ligne rejetée) → importé **sans manager**, avec avertissement « Manager 9999 introuvable : collaborateur importé sans manager ».
2. *(proposition)* `id_manager` égal à son propre `id_collaborateur` → même traitement.
3. *(proposition)* **Boucle** (A a pour manager B, B a pour manager A, directement ou via d'autres) → le lien de la ligne qui **ferme la boucle** (la plus basse dans le fichier) est supprimé, avec avertissement « Boucle hiérarchique détectée ». Sans cela, la ligne hiérarchique de D-006 ne pourrait pas être calculée.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Dans le fichier remis : les 20 managers cités existent tous → aucun avertissement de ce type.
- Manager référencé qui est lui-même rejeté (ex. si l'équipe valide RG-GTA-13 et qu'un fichier de test fait de 1038 un manager) → traité comme inexistant.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où l'`id_manager` de 1001 vaut `9999`, **quand** le RH_ADMIN l'importe, **alors** 1001 est importée **sans manager** **et** le rapport affiche « Ligne 2 (1001) — colonne id_manager — manager 9999 introuvable — importé sans manager ».
- **Étant donné** une copie du fichier conforme où l'`id_manager` de 1094 vaut `1002` (alors que 1002 a pour manager 1094), **quand** le RH_ADMIN l'importe, **alors** 1094 est importé sans manager **et** un avertissement « Boucle hiérarchique détectée » est affiché pour la ligne 95.
**Simplification assumée** : aucune.

### RG-GTA-23 — Collaborateur sans manager
**Statut** : Proposée
**Source** : CDC §4.1 (« vide si DG ») ; proposition rh-metier pour l'avertissement ; lié à **Q-01**.
**Règle** : un `id_manager` vide est **accepté**. La ligne est importée avec un **avertissement** : « Aucun manager : les absences seront validées selon la règle retenue pour Q-01 ». Le but est que le RH_ADMIN voie tout de suite les personnes concernées.
**Rôles concernés** : RH_ADMIN.
**Cas limites présents dans le fichier remis** : **7** personnes sans manager — 1012 (DRH, stage **échu**), 1014 (DSI, CDI), 1015 (DSI, **freelance**), 1091, 1093, 1095 (PDG, CDI, RH_ADMIN), 1094 (DG, CDI, MANAGER). Il y a donc 3 « PDG », 1 « DG » et 2 « DSI » sans supérieur : incohérence du fichier fictif, à mentionner dans les limites du README.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** le rapport contient exactement **7** avertissements « Aucun manager » (lignes 13, 15, 16, 92, 94, 95, 96).
**Simplification assumée** : aucune.

### RG-GTA-24 — Manager inactif
**Statut** : Proposée
**Source** : D-004 (contrats échus = inactifs) ; proposition rh-metier ; lié à **Q-03**.
**Règle** : si le manager désigné est **inactif** au jour de l'import (RG-GTA-26), la ligne est importée **avec son `id_manager` d'origine** (on ne modifie pas la donnée) et un avertissement : « Manager 1006 inactif (contrat échu) : validation par le premier manager actif au-dessus, selon Q-03 ».
**Rôles concernés** : RH_ADMIN.
**Cas limites présents dans le fichier remis** : 5 managers inactifs, **16** subordonnés directs :
| Manager inactif | Subordonnés directs | Dont eux-mêmes inactifs |
|---|---|---|
| 1006 (CDD échu le 28/10/2024) | 1001, 1003 | — |
| 1007 (CDD échu le 28/05/2025) | 1005 | — |
| 1035 (stage échu le 28/11/2023) | 1031, 1034, 1036, 1038 | 1038 (et rejetée par RG-GTA-13) |
| 1061 (stage échu le 28/11/2025) | 1066, 1069, 1071, 1072, 1074 | 1066 |
| 1089 (CDD échu le 28/01/2025) | 1086, 1087, 1088, 1090 | 1086, 1087 |

→ **12 collaborateurs actifs** se retrouvent avec un manager inactif : 1001, 1003, 1005, 1031, 1034 (freelance), 1036, 1069, 1071, 1072, 1074, 1088, 1090. Le N+1 des 5 managers inactifs est **1094** dans tous les cas.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** le RH_ADMIN lit le rapport, **alors** il contient **15** avertissements « Manager inactif » (les 16 subordonnés moins 1038, rejetée) **et** la fiche de 1001 affiche toujours « Manager : Camille MEYER (1006) — inactif ».
**Simplification assumée** : aucune.

### RG-GTA-25 — Manager qui n'a pas le profil MANAGER
**Statut** : Proposée
**Source** : proposition rh-metier ; CDC §5.1 (le rôle vient de `profil_acces`).
**Règle** : si le manager désigné a le profil **COLLABORATEUR**, la ligne est importée avec un avertissement : « Le manager 10xx n'a pas le profil MANAGER : il ne pourra pas valider les absences ». Le profil n'est **pas** modifié automatiquement. Un manager ayant le profil RH_ADMIN ne déclenche pas d'avertissement (il a déjà tous les droits).
**Rôles concernés** : RH_ADMIN.
**Cas limites** : dans le fichier remis, les 20 personnes citées comme manager ont toutes le profil MANAGER → aucun avertissement.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `profil_acces` de 1002 vaut `COLLABORATEUR`, **quand** le RH_ADMIN l'importe, **alors** les lignes de ses subordonnés directs (1004, 1008, 1009, 1010, 1011) portent cet avertissement.
**Simplification assumée** : aucune.

### RG-GTA-26 — Statut actif / inactif
**Statut** : Proposée
**Source** : **D-004** ; proposition rh-metier pour la formule et la date de référence.
**Règle** :
- Un collaborateur est **actif** à une date de référence J si : `date_embauche ≤ J` **et** (`date_fin_contrat` vide **ou** `date_fin_contrat ≥ J`).
- Sinon, il est **inactif**. Le motif est affiché : « Contrat échu le JJ/MM/AAAA » ou « Embauche à venir le JJ/MM/AAAA ».
- Chaque ligne importée comme inactive reçoit un avertissement : « Contrat échu le 28/10/2024 : importé comme inactif (historique) ».
- **Date de référence J** : *proposition* — la **date du jour**, recalculée chaque jour (et pas figée au jour de l'import). Ainsi, un CDD qui se termine pendant le projet devient inactif tout seul. **À trancher : nouvelle question 2.**
**Rôles concernés** : RH_ADMIN (voit le statut) ; effets sur la connexion et les équipes selon Q-03.
**Cas limites** :
- `date_fin_contrat` = J (dernier jour du contrat) → **actif** ce jour-là, inactif le lendemain.
- `date_embauche` = J → actif.
- `date_embauche` future (embauche à venir) → inactif « Embauche à venir » (aucun cas dans le fichier : la plus récente est le 13/11/2025, 1081).
- Freelance sans date de fin → actif.
**Cas présents dans le fichier remis** : **26** contrats échus au 17/11/2026 (et non 25 comme indiqué dans D-004, voir la nouvelle question 4) — 19 CDD : 1006, 1007, 1008, 1017, 1019, 1027, 1038, 1040, 1041, 1050, 1053, 1054, 1059, 1063, 1078, 1082, 1086, 1087, 1089 ; 7 stages : 1011, 1012, 1026, 1035, 1061, 1066, 1081. La date de fin la plus récente est le 28/03/2026 (1081) : **tous** les CDD et **tous** les stages du fichier sont échus. Parmi eux, 1038 est aussi rejetée (RG-GTA-13), d'où **25 inactifs importés**.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** le RH_ADMIN filtre la liste sur « Inactifs », **alors** il voit **25** collaborateurs, dont 1081 (« Contrat échu le 28/03/2026 ») **et** le filtre « Actifs » en montre **73**.
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1054 vaut `2026-12-31`, importée le 30/11/2026, **quand** le RH_ADMIN ouvre la fiche de 1054 le 31/12/2026, **alors** il est « Actif » ; **et quand** il l'ouvre le 04/01/2027, **alors** il est « Inactif — contrat échu le 31/12/2026 » (si la date de référence « date du jour » est retenue).
**Simplification assumée** : le statut ne dépend que des dates du fichier (pas de démission, licenciement, suspension de contrat ni de longue maladie).

### RG-GTA-27 — Soldes CP et RTT des freelances
**Statut** : Proposée
**Source** : **D-008** (les freelances ne posent ni CP ni RTT ; leurs soldes du CSV ne sont pas utilisés) ; proposition rh-metier pour le traitement à l'import.
**Règle** :
1. Pour une ligne `type_contrat = Freelance`, les valeurs `solde_cp` et `solde_rtt` sont **contrôlées** (RG-GTA-09 et 17 : elles restent obligatoires et numériques) mais **ne sont pas chargées comme soldes**. L'application affiche « Non applicable (freelance) » à la place des soldes.
2. Si au moins un des deux soldes du fichier est différent de 0, la ligne reçoit un **avertissement** qui cite les valeurs ignorées : « Freelance : soldes du fichier ignorés (CP 5.5 j ; RTT 8.0 j) — D-008 ».
3. Les freelances sont **exclus** du calcul du « solde moyen de l'équipe » (CDC §5.4).
**Rôles concernés** : RH_ADMIN (rapport) ; MANAGER (tableau de bord).
**Cas limites présents dans le fichier remis** : **7** freelances, tous avec au moins un solde non nul — 1015 (CP 0.0 ; RTT 0.5, RH_ADMIN), 1030 (0.3 ; 3.1), 1034 (1.0 ; 0.2), 1049 (2.4 ; 4.4), 1051 (1.8 ; 4.4), 1062 (7.2 ; 2.2), 1096 (5.5 ; 8.0, MANAGER).
- Réimport après changement de `type_contrat` de Freelance vers CDI → voir RG-GTA-28 (le solde du fichier est alors chargé, car il n'existait pas de solde en base).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** le RH_ADMIN l'importe, **alors** le rapport contient **7** avertissements « Freelance : soldes du fichier ignorés », dont celui de la ligne 97 (1096) qui cite « CP 5.5 j ; RTT 8.0 j ».
- **Étant donné** l'import réalisé, **quand** le RH_ADMIN ouvre la fiche de 1062, **alors** les soldes CP et RTT affichent « Non applicable (freelance) ».
**Simplification assumée** : aucune (un freelance n'est pas salarié et n'acquiert pas de congés payés au sens de l'art. L3141-3).

### RG-GTA-28 — Réimport d'un fichier (mise à jour)
**Statut** : Proposée
**Source** : proposition rh-metier (le CDC ne traite pas le réimport). **Voir la nouvelle question 3.**
**Règle** (option recommandée : « mise à jour par identifiant ») :
1. La clé de rapprochement est `id_collaborateur`.
2. Identifiant **absent de la base** → **création**.
3. Identifiant **déjà en base** → **mise à jour** des champs descriptifs (nom, poste, service, manager, profil, contrat, dates, salaire, etc.). Le rapport compte les lignes « mises à jour » et « sans changement ».
4. **Soldes CP et RTT** d'un collaborateur déjà en base : **non écrasés**. Après le premier import, c'est l'application qui fait foi (des absences ont pu être validées et déduites). Si la valeur du fichier diffère, avertissement : « Solde CP du fichier (13.4) différent du solde en base (10.4) : non modifié ».
5. E-mail d'un identifiant existant modifié → mis à jour (l'identifiant de connexion change) **sauf** si cet e-mail appartient déjà à un **autre** collaborateur en base → ligne rejetée.
6. Collaborateur présent en base mais **absent du fichier** → **ni supprimé ni désactivé** ; listé en information (« 2 collaborateurs en base absents du fichier »).
7. Les absences, entretiens et candidatures déjà saisis ne sont **jamais** supprimés par un réimport.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Réimport du **même** fichier → 0 création, 0 mise à jour, toutes les lignes « sans changement » (l'import est rejouable sans dégâts).
- Import du fichier remis **après** le fichier conforme (même contenu, autre format) → 0 création, 0 mise à jour, 2 rejets (doublons d'e-mail).
- Changement de `profil_acces` (MANAGER → COLLABORATEUR) → appliqué ; les demandes en attente de validation de ce manager restent à traiter (point pour la règle sur la validation des absences).
**Critères d'acceptation** :
- **Étant donné** la base chargée avec le fichier conforme le 30/11/2026, **quand** le RH_ADMIN importe le fichier remis `collaborateurs_original_cp1252.csv`, **alors** le rapport indique 0 création, 0 mise à jour, 98 lignes sans changement, 2 rejets.
- **Étant donné** que 1004 avait 13,4 j de CP et qu'une absence de 3 j a été validée (solde en base : 10,4 j), **quand** le RH_ADMIN réimporte le fichier conforme, **alors** le solde de 1004 reste 10,4 j **et** le rapport contient l'avertissement « Solde CP du fichier (13.4) différent du solde en base (10.4) : non modifié ».
**Simplification assumée** : pas de suppression ni de fusion de collaborateurs par import.

### RG-GTA-29 — Création des comptes de connexion
**Statut** : Proposée
**Source** : CDC §4 (« mot de passe de démo commun à tous les comptes, défini par l'équipe et indiqué dans le README »), §5.1 (connexion e-mail + mot de passe, rôle = `profil_acces`), §11 (mots de passe hachés, aucun secret dans le code) ; proposition rh-metier pour les inactifs (lié à **Q-03**).
**Règle** :
1. Chaque ligne **importée** donne **un** compte de connexion : identifiant = `email` (en minuscules), rôle = `profil_acces`.
2. Le mot de passe initial est le **mot de passe de démo commun** choisi par l'équipe. Il n'est **jamais** écrit dans le code, le dépôt ni le rapport d'import ; il est stocké **haché**.
3. Une ligne **rejetée** ne crée **aucun** compte.
4. *(proposition, selon Q-03)* Un collaborateur **inactif** a un compte **désactivé** : la connexion est refusée avec le message « Votre compte est inactif. Contactez le service RH. »
5. Au réimport (RG-GTA-28), le rôle et l'identifiant sont mis à jour ; un mot de passe déjà modifié par l'utilisateur n'est **pas** réinitialisé.
**Rôles concernés** : tous.
**Cas limites** :
- 1038 et 1100 (rejetées) → pas de compte ; tentative de connexion avec `m.muller@entreprise.fr` → c'est le compte de **1025** qui se connecte.
- 1012 (RH_ADMIN, stage échu) → compte désactivé : l'entreprise garde **5** RH_ADMIN actifs (1014, 1015, 1091, 1093, 1095).
- Changement d'e-mail au réimport → l'ancien e-mail ne permet plus de se connecter.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** l'utilisateur se connecte avec `c.fontaine@entreprise.fr` et le mot de passe de démo, **alors** il accède à l'application avec le rôle COLLABORATEUR et voit la fiche de 1004.
- **Étant donné** le même import, **quand** l'utilisateur se connecte avec `c.meyer@entreprise.fr` (1006, inactif), **alors** la connexion est refusée avec « Votre compte est inactif. Contactez le service RH. » (si Q-03 option A est retenue).
- **Étant donné** le même import, **quand** on recherche le mot de passe de démo dans le dépôt GitHub, **alors** on ne le trouve pas.
**Simplification assumée** : mot de passe commun à tous les comptes (exigé par le CDC pour la démonstration) ; en production, chaque salarié recevrait un lien d'activation personnel.

### RG-GTA-30 — Traçabilité des imports
**Statut** : Proposée
**Source** : CDC §11 (journalisation « recommandée » des actions sensibles) ; proposition rh-metier.
**Règle** : chaque import (y compris le pré-chargement de RG-GTA-01) est enregistré avec : date et heure, auteur, nom du fichier, conversions, compteurs (lus / créés / mis à jour / sans changement / rejetés / avertissements). Le RH_ADMIN peut **reconsulter** le rapport d'un import passé.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Import refusé (colonne manquante) → tracé aussi, avec le motif du refus.
**Critères d'acceptation** :
- **Étant donné** que le RH_ADMIN 1091 a importé le fichier remis le 30/11/2026 à 10 h 15, **quand** il ouvre l'historique des imports, **alors** il voit une ligne « 30/11/2026 10:15 — Isabelle LEFEVRE — collaborateurs_original_cp1252.csv — 98 importées, 2 rejetées » et peut rouvrir le rapport.
**Simplification assumée** : aucune.

---

## 2. Cas limites réellement présents dans le fichier remis

Comptage fait ligne par ligne sur `collaborateurs.csv` (même contenu que l'original). Date de référence : 17/11/2026 (identique au 30/11/2026 pour ces cas).

| # | Cas | Nombre | Matricules | Règle |
|---|---|---|---|---|
| 1 | **Format non conforme** du fichier remis : Windows-1252, `;`, dates JJ/MM/AAAA | 1 fichier, 226 dates | — | RG-GTA-05, 06, 10 |
| 2 | **E-mails en double** | 2 paires | 1025/**1038** (`m.muller@`), 1082/**1100** (`e.garcia@`) | RG-GTA-13 |
| 3 | **Contrats échus** (CDD et stages) | **26** | CDD : 1006, 1007, 1008, 1017, 1019, 1027, 1038, 1040, 1041, 1050, 1053, 1054, 1059, 1063, 1078, 1082, 1086, 1087, 1089 ; stages : 1011, 1012, 1026, 1035, 1061, 1066, 1081 | RG-GTA-26 |
| 4 | **Managers inactifs** | 5 | 1006, 1007, 1035, 1061, 1089 | RG-GTA-24, Q-03 |
| 5 | **Subordonnés de managers inactifs** | 16 (dont 12 actifs) | 1001, 1003, 1005, 1031, 1034, 1036, 1038, 1066, 1069, 1071, 1072, 1074, 1086, 1087, 1088, 1090 | RG-GTA-24, Q-03 |
| 6 | **Sans manager** | 7 | 1012, 1014, 1015, 1091, 1093, 1094, 1095 | RG-GTA-23, Q-01 |
| 7 | **Freelances** (soldes non nuls) | 7 | 1015, 1030, 1034, 1049, 1051, 1062, 1096 | RG-GTA-27 |
| 8 | **Intitulés de poste mal formés** (écriture inclusive cassée) | 23 lignes, 14 libellés | « Administrateurtrice systèmes » 1013, 1030 ; « Développeuruse Full-Stack » 1020 ; « Développeureuse Full-Stack » 1027 ; « Contrôleuruse de gestion » 1031, 1033, 1036 ; « Contrôleureuse de gestion » 1034, 1038 ; « Directeurtrice commerciale » 1043 ; « Directeurtrice commercial » 1046, 1057, 1060 ; « Préparateurtrice de commandes » 1063, 1067, 1074 ; « Coordinateurtrice transport » 1064, 1069 ; « Directeurtrice marketing » 1076 ; « Directeurtrice juridique » 1089 ; « Directeurtrice général » 1094 ; « Acheteuruse » 1097 ; « Directeurtrice achats » 1098 | Q-05 (non tranchée) |
| 9 | **Salaires à une seule décimale** | 4 | 1053, 1060, 1067, 1100 | RG-GTA-16 |
| 10 | **Stagiaires** : tous échus, aucun stagiaire actif | 7 | 1011, 1012, 1026, 1035, 1061, 1066, 1081 | Q-02 |
| 11 | **Stagiaires ou alternants avec un rôle d'encadrement** | 5 | 1012 (stage, DRH, RH_ADMIN), 1035 et 1061 (stage, MANAGER), 1021 et 1065 (alternance, MANAGER) | Observation |
| 12 | **Freelances avec un rôle d'encadrement** | 2 | 1015 (DSI, RH_ADMIN), 1096 (MANAGER de 1099, en CDI) | Observation |
| 13 | **Postes de direction en double** | 3 PDG, 2 DSI | PDG : 1091, 1093, 1095 ; DSI : 1014, 1015 | Observation |
| 14 | **Durées de contrat au-delà des maximums légaux** (données fictives) | 2 CDD, 2 stages | CDD de plus de 18 mois : 1007 (01/11/2023 → 28/05/2025), 1087 (01/03/2023 → 28/09/2024) ; stages de plus de 6 mois : 1012 (02/12/2024 → 28/06/2025), 1026 (10/02/2025 → 28/08/2025) | Observation, pas de contrôle |
| 15 | **Intitulés féminins pour des prénoms masculins** (ex. « Cheffe d'entrepôt » pour Philippe, 1072) | quelques-uns | 1072 notamment | Observation, pas de contrôle |

**Ce qui n'est PAS présent dans le fichier** (les contrôles existent quand même et seront testés sur des copies modifiées) : identifiant en double, e-mail mal formé, valeur obligatoire vide, date invalide, type de contrat, profil ou code service hors liste, manager inexistant, boucle hiérarchique, CDD sans date de fin, valeur numérique invalide ou hors plage.

**Observations 11 à 15** : ce sont des incohérences du fichier fictif, pas des erreurs de format. Je propose de **ne pas** les contrôler à l'import (aucune règle du CDC ne le demande) et de les citer dans les « limites connues » du README. Point de vigilance pour la soutenance : un freelance qui encadre des salariés (1096) ou exerce un rôle RH_ADMIN (1015) crée un risque de requalification en contrat de travail (C. trav., art. L8221-6 : présomption de non-salariat écartée en cas de lien de subordination juridique permanent).

### Rapport attendu sur le fichier remis (si toutes les règles sont validées telles quelles)

Import dans une base vide, le 30/11/2026 :

| Élément | Valeur attendue |
|---|---|
| Conversions | Encodage Windows-1252 → UTF-8 ; séparateur `;` → `,` ; 226 dates JJ/MM/AAAA converties |
| Lignes lues | 100 |
| Lignes importées | **98** (dont 73 actives et 25 inactives) |
| Lignes rejetées | **2** : ligne 39 (1038) et ligne 101 (1100), e-mail en double |
| Avertissements | **54**, sur **48** lignes distinctes : 25 « contrat échu, importé comme inactif » + 15 « manager inactif » + 7 « aucun manager » + 7 « freelance : soldes ignorés » |

Ces valeurs servent de **critère d'acceptation global** pour testeur-qa. Elles changent si l'équipe modifie RG-GTA-13 (nouvelle question 1), RG-GTA-23 ou RG-GTA-24.

---

## 3. Récapitulatif des critères d'acceptation par règle

| Règle | Critère principal (résumé) | Fichier de test |
|---|---|---|
| RG-GTA-01 | Un COLLABORATEUR (1004) qui appelle le service d'import directement est refusé | Fichier conforme |
| RG-GTA-02 | `nom` vide en ligne 38 → seule cette ligne est rejetée | Copie modifiée |
| RG-GTA-03 | Fichier remis → 100 lues, 98 importées, 2 rejetées, 3 conversions signalées | Fichier remis |
| RG-GTA-04 | En-tête seul → « Le fichier ne contient aucun collaborateur » | Copie modifiée |
| RG-GTA-05 | Fichier remis → « Employé N3 » et « Cybersécurité » bien affichés | Fichier remis |
| RG-GTA-06 | Fichier remis → 5 compétences de 1001 bien séparées | Fichier remis |
| RG-GTA-07 | Colonne `email` supprimée → import refusé | Copie modifiée |
| RG-GTA-08 | Virgule supprimée ligne 50 → ligne 50 rejetée (18 champs) | Copie modifiée |
| RG-GTA-09 | `nom` vide ligne 37 → rejet ; `id_manager` vide de 1094 → accepté | Copie modifiée + conforme |
| RG-GTA-10 | Fichier remis → 226 dates converties ; 1001 né le 24/11/1981 | Fichier remis |
| RG-GTA-11 | `2015-13-01` et `31/02/2020` → rejet avec la valeur | Copies modifiées |
| RG-GTA-12 | Second `1042` → rejeté | Copie modifiée |
| RG-GTA-13 | Lignes 39 et 101 rejetées (e-mails en double) | Fichier conforme |
| RG-GTA-14 | `Interim` → rejet avec les valeurs autorisées | Copie modifiée |
| RG-GTA-15 | `FIN` → rejet avec les 9 codes | Copie modifiée |
| RG-GTA-16 | Salaire de 1053 affiché 1 347,70 € | Fichier conforme |
| RG-GTA-17 | `solde_cp = treize` → rejet | Copie modifiée |
| RG-GTA-18 | Taux `80` → rejet ; solde `-2.0` → avertissement | Copies modifiées |
| RG-GTA-19 | Fin avant embauche (1054) → rejet | Copie modifiée |
| RG-GTA-20 | 1077 née en 2005 → avertissement âge | Copie modifiée |
| RG-GTA-21 | CDD 1054 sans date de fin → avertissement | Copie modifiée |
| RG-GTA-22 | `id_manager = 9999` → importé sans manager ; boucle 1094/1002 → avertissement | Copies modifiées |
| RG-GTA-23 | 7 avertissements « Aucun manager » | Fichier conforme |
| RG-GTA-24 | 15 avertissements « Manager inactif » | Fichier conforme |
| RG-GTA-25 | 1002 passé COLLABORATEUR → avertissement pour ses 5 subordonnés | Copie modifiée |
| RG-GTA-26 | 25 inactifs, 73 actifs ; CDD fictif fin 31/12/2026 bascule le 01/01/2027 | Conforme + copie modifiée |
| RG-GTA-27 | 7 avertissements freelance ; « Non applicable » sur la fiche de 1062 | Fichier conforme |
| RG-GTA-28 | Réimport → 0 création, 0 mise à jour ; solde de 1004 non écrasé | Conforme puis remis |
| RG-GTA-29 | Connexion de 1004 réussie ; 1006 refusée (inactif) | Fichier conforme |
| RG-GTA-30 | Historique des imports consultable | Fichier remis |

Les copies modifiées sont à créer par testeur-qa dans `docs/recette/` ; le fichier remis `collaborateurs_original_cp1252.csv` ne doit jamais être modifié.

---

## 4. Simplifications assumées (import)

À reprendre dans `docs/regles/simplifications.md`, le README et le rapport final.

| # | Simplification | Référence | Règle |
|---|---|---|---|
| S-IMP-01 | Un fichier hors format (Windows-1252, `;`, JJ/MM/AAAA) est **converti** au lieu d'être rejeté. **Écart au §4.2**, qui cite « 01/09/2015 » comme anomalie. | D-002 | RG-GTA-05, 06, 10 |
| S-IMP-02 | Seuls UTF-8 et Windows-1252 sont reconnus ; un texte déjà abîmé (« Ã© ») dans un fichier UTF-8 n'est pas réparé. | CDC §4.2 | RG-GTA-05 |
| S-IMP-03 | Seuls les formats AAAA-MM-JJ et JJ/MM/AAAA sont reconnus ; JJ/MM est toujours supposé (jamais le format américain MM/JJ). | D-002 | RG-GTA-10 |
| S-IMP-04 | Le statut actif/inactif ne dépend que des dates d'embauche et de fin de contrat (pas de démission, licenciement, suspension, longue maladie). | D-004 | RG-GTA-26 |
| S-IMP-05 | Les soldes CP et RTT du fichier sont repris **tels quels** pour les salariés (aucun recalcul de l'acquisition de 2,5 jours ouvrables par mois). | C. trav., art. L3141-3 (simplifié) | RG-GTA-17, 18 |
| S-IMP-06 | Les freelances figurent dans le SIRH, avec un manager et un rôle, alors qu'en réalité ce sont des prestataires externes ; leurs soldes sont ignorés. | D-008 ; C. trav., art. L8221-6 | RG-GTA-27 |
| S-IMP-07 | Aucun contrôle des durées légales (CDD de 18 mois au plus, stage de 6 mois au plus) ni des exceptions à l'âge minimal. | C. trav., art. L1242-8, L1242-8-1, L4153-1, L6222-1 ; C. éduc., art. L124-5 | RG-GTA-20, 21 |
| S-IMP-08 | `niveau_classification` reste un texte libre, sans contrôle de la grille conventionnelle. | CDC §4.1 | — |
| S-IMP-09 | Liste fermée et non paramétrable de 9 codes service. | D-005 | RG-GTA-15 |
| S-IMP-10 | Mot de passe de démonstration commun à tous les comptes. | CDC §4 | RG-GTA-29 |
| S-IMP-11 | Le contrôle de l'e-mail ne vérifie que sa forme. | — | RG-GTA-13 |

---

## 5. Propositions pour arbitrage (Q-01, Q-02, Q-03)

> Ce sont des **propositions**. Le PO RH tranche ; l'orchestrateur consigne la décision dans `docs/decisions.md`.

### Q-01 — Collaborateurs sans manager : qui valide leurs absences et qui conduit leurs entretiens ?

**Personnes concernées** : 1014, 1015, 1091, 1093, 1094, 1095 (actifs) ; 1012 (inactif). 1015 est freelance : pas de CP ni de RTT (D-008) ni d'entretien de parcours professionnel (il n'est pas salarié).

**Repères réglementaires** :
- C. trav., art. L3141-16 : à défaut d'accord, c'est **l'employeur** qui fixe la période de prise des congés et l'ordre des départs. La loi n'impose pas que ce soit le « manager direct » : n'importe quel représentant habilité de l'employeur convient.
- C. trav., art. L6315-1 (loi n° 2025-989) : l'entretien de parcours professionnel est dû à **tout salarié**, y compris un dirigeant salarié. Il est conduit par l'employeur ou son représentant.

| Option | Absences | Entretiens | Avantages | Inconvénients |
|---|---|---|---|---|
| **A — Validation par le service RH** (recommandée) | Validées ou refusées par **n'importe quel RH_ADMIN actif autre que le demandeur** (interdiction de valider sa propre demande) | Évaluateur = un RH_ADMIN choisi à la création de la campagne ; en attendant, l'entretien est marqué « Évaluateur à désigner » | Conforme (l'employeur agit par son service RH) ; simple ; 5 RH_ADMIN actifs, donc toujours quelqu'un d'autre ; séparation des tâches démontrable en soutenance | La validation RH d'un PDG est peu réaliste dans une vraie entreprise |
| B — Validation automatique | Demande validée dès l'envoi, avec trace dans le journal | Pas d'entretien | Très simple | Aucun contrôle ; contraire à l'esprit du workflow §5.3 ; le jury le relèvera ; pas d'entretien pour 1094 alors qu'il est salarié (risque L6315-1) |
| C — Valideur par défaut unique | Toutes validées par 1094 (DG) | Conduits par 1094 | Proche de la réalité hiérarchique | 1094 n'a lui-même pas de manager (on retombe sur le problème) ; un DG qui valide les absences des 3 PDG est incohérent |

**Recommandation : option A**, complétée par l'interdiction de l'auto-validation. C'est la seule qui fonctionne pour les 7 personnes, sans cas particulier, et elle se démontre bien.

### Q-02 — Stagiaires : droit à congés et forme dans l'application

**Constat important** : les **7 stagiaires du fichier sont tous échus** (fin au plus tard le 28/03/2026). **Aucun stagiaire actif** n'est donc concerné aujourd'hui : la règle ne vaudra que pour un fichier de test ou un import futur.

**Repères réglementaires** :
- C. éduc., art. L124-13 : pour un stage de **plus de deux mois** (dans la limite de 6 mois, art. L124-5), la **convention de stage doit prévoir** la possibilité de congés et d'autorisations d'absence. Ce n'est pas un droit à des congés payés au sens du Code du travail : le stagiaire n'est pas salarié et n'acquiert pas 2,5 jours par mois (art. L3141-3 inapplicable). Les congés liés à la grossesse, la paternité et l'adoption lui sont en revanche ouverts pour une durée équivalente à celle des salariés.
- C. éduc., art. D124-1 (contenu de la convention) : les conditions d'absence sont fixées **par la convention**, pas par la loi.

| Option | Traitement | Avantages | Inconvénients |
|---|---|---|---|
| **A — Comme les freelances pour CP et RTT, absences en « Autre »** (recommandée) | CP et RTT impossibles ; soldes du fichier ignorés à l'import avec avertissement (même mécanisme que RG-GTA-27) ; les congés prévus par la convention se posent avec le type **« Autre »** (commentaire obligatoire : « congé prévu par la convention de stage »), sans contrôle de solde, validés par le manager | Juridiquement juste (pas de CP pour un stagiaire) ; utilise les 5 types du §5.3 sans en créer ; cohérent avec D-008 ; un seul mécanisme à coder et tester | Pas de suivi d'un « solde » de congés de stage |
| B — Nouveau type « Congé de stage » avec solde | Type dédié, solde issu du CSV | Plus précis | Ajoute un 6e type absent du §5.3 ; le solde du CSV n'a pas de base légale ; plus de travail |
| C — Comme un salarié | CP utilisables avec le solde du CSV | Zéro travail | Juridiquement faux : un jury SIRH le relèvera |

**Recommandation : option A.** Elle est exacte en droit, simple, et ne coûte presque rien puisque le mécanisme freelance existe déjà.

### Q-03 — Contrats échus : connexion, équipes des managers inactifs, statistiques et campagnes

**Personnes concernées** : 25 inactifs importés (26 dans le fichier, dont 1038 rejetée) ; 5 managers inactifs (1006, 1007, 1035, 1061, 1089) et 12 subordonnés actifs, tous avec le même N+1 : **1094**. Un RH_ADMIN est inactif (1012).

**Sous-question 1 — Connexion des inactifs**

| Option | Effet | Avantages | Inconvénients |
|---|---|---|---|
| **A — Compte désactivé** (recommandée) | Connexion refusée : « Votre compte est inactif. Contactez le service RH. » | Principe CNIL de limitation des accès au strict besoin ; un ancien salarié ne doit plus accéder au SIRH ; simple | Un ancien salarié ne consulte plus son historique (en réalité, il demanderait ses documents au RH) |
| B — Lecture seule de sa propre fiche | Connexion possible, aucune saisie | Accès à l'historique | Ouvre l'accès à des personnes sorties ; plus de cas à tester |

**Sous-question 2 — Qui reprend les équipes des managers inactifs ?**

| Option | Effet | Avantages | Inconvénients |
|---|---|---|---|
| **A — Remontée automatique au premier manager actif** (recommandée) | On ne modifie pas `id_manager`. Le **valideur effectif** des absences (et l'**évaluateur effectif** des entretiens) est le premier manager **actif** en remontant la chaîne : ici 1094 pour les 12 personnes. À défaut de manager actif, on applique la règle de Q-01 (RH_ADMIN) | Aucune donnée modifiée ; aucun écran à créer ; règle unique pour Q-01 et Q-03 ; cohérent avec D-006 (1094 voit déjà toute sa ligne) | Léger écart au §8.1 (« id_manager comme évaluateur ») à documenter ; 1094 concentre beaucoup de validations |
| B — Réaffectation manuelle par le RH_ADMIN | Écran de modification d'`id_manager` | Réaliste | Écran hors périmètre GTA (relève du module D) ; travail supplémentaire ; subordonnés bloqués tant que rien n'est fait |
| C — Validation par le service RH | Comme l'option A de Q-01 | Simple | Le N+1 (1094), qui voit l'équipe, ne valide pas : peu logique |

**Sous-question 3 — Les inactifs dans les statistiques, tableaux de bord et campagnes**

Recommandation (pas d'alternative crédible, à confirmer) :
- **Exclus** : effectifs, tableaux de bord manager, « qui est absent cette semaine », solde moyen de l'équipe, génération des campagnes d'entretiens (§8.1), choix du manager d'une offre (§7.1), choix des interlocuteurs d'entretien de recrutement (§7.4).
- **Visibles** : par le **RH_ADMIN** uniquement, dans la liste des collaborateurs, avec un badge « Inactif » et un filtre « Statut » positionné par défaut sur « Actifs ».
- **Invisibles pour les MANAGER** (minimisation des données ; à confirmer avec rgpd-securite) : la fiche de 1001 continue d'afficher le nom de son manager d'origine (1006) avec la mention « inactif ».

**Recommandation globale Q-03 : A / A / exclusion des statistiques**, ce qui donne une seule règle facile à expliquer au jury : « les personnes sorties ne se connectent plus ; leur équipe remonte automatiquement au N+1 actif, à défaut au service RH ».

---

## 6. Nouvelles questions ouvertes

| N° provisoire | Question | Options | Recommandation |
|---|---|---|---|
| **Nouvelle question 1** | **E-mails en double dans le fichier remis** : 1025/1038 (`m.muller@`) et 1082/1100 (`e.garcia@`). Le §4.2 impose de rejeter la seconde occurrence, donc 1038 et 1100 ne seraient pas importées (1100 est une alternante **active**). | A. Appliquer le §4.2 : rejet des lignes 39 et 101 (98 collaborateurs importés). B. Importer ces lignes sans compte de connexion (écart au CDC). C. Corriger l'e-mail dans le fichier **conforme** pré-chargé (ex. `ma.muller@`, `em.garcia@`), en laissant intact l'original de test (écart à D-003 « contenu inchangé », à consigner). | **A** : c'est le CDC à la lettre, l'e-mail étant l'identifiant de connexion ; cela montre en démo que le contrôle d'unicité fonctionne sur de vraies données. C reste acceptable si l'équipe tient à avoir 1100 dans la démo, à condition de le documenter. |
| **Nouvelle question 2** | **Date de référence du statut actif/inactif** : figée au jour de l'import, ou recalculée chaque jour ? | A. Date du jour, recalcul permanent. B. Figée au jour de l'import. | **A** : un CDD qui se termine pendant le projet devient inactif tout seul ; aucune incidence sur le fichier actuel (tous les contrats échus le sont déjà). |
| **Nouvelle question 3** | **Réimport** : stratégie de mise à jour et sort des soldes CP/RTT. | A. Mise à jour par identifiant, soldes non écrasés (RG-GTA-28). B. Mise à jour par identifiant, soldes écrasés par le fichier. C. Réimport interdit quand la base n'est pas vide. | **A** : on ne perd jamais une absence validée ni une déduction de solde, et le réimport reste possible en démo. |
| **Nouvelle question 4** | **Correction factuelle de D-004** : le fichier contient **26** contrats échus (19 CDD + 7 stages), et non 25. Après rejet de 1038 (doublon d'e-mail), 25 inactifs sont importés. | A. Corriger D-004 en « 26 contrats échus ». B. Laisser en l'état. | **A**, pour que les chiffres du rapport, des tests et du README concordent. |
| **Nouvelle question 5** | **Code service inconnu** : rejet de la ligne (RG-GTA-15, logique de « liste fermée » de D-005) ou simple avertissement ? | A. Rejet. B. Avertissement et import. | **A**, par cohérence avec les autres énumérations du §4.2. |
| **Nouvelle question 6** | **Contrôles de plage** (RG-GTA-18) : taux hors de ]0 ; 1] et salaire ≤ 0 rejetés, solde négatif en avertissement. D'accord ? | A. Tel que proposé. B. Tout en avertissement. | **A** : le taux sert aux calculs, une valeur absurde fausserait les absences. |
| **Nouvelle question 7** | **Incohérences métier du fichier fictif** (stagiaires et alternants managers, freelances RH_ADMIN ou MANAGER, CDD de plus de 18 mois, stages de plus de 6 mois, 3 PDG) : faut-il les signaler à l'import ? | A. Non, simple mention dans les limites du README. B. Avertissements dédiés. | **A** : le CDC ne le demande pas et cela alourdit le rapport ; à valoriser à l'oral comme preuve d'analyse critique. |
| **Nouvelle question 8** | **Absences d'un freelance** (1015, 1096, etc.) : D-008 interdit CP et RTT. Quels types restent possibles (Maladie, Absence non rémunérée, Autre) ? | A. « Autre » uniquement (indisponibilité). B. Aucun type : le freelance n'utilise pas le module absences. C. Tous sauf CP et RTT. | **A** : un prestataire n'est ni « malade » ni en « absence non rémunérée » au sens salarial, mais le manager doit savoir qu'il est indisponible. À traiter avec les règles des absences. |
| **Nouvelle question 9** | **Catégorie de classification** : faut-il dériver à l'import une catégorie « Employé / TAM / Cadre » à partir du début de `niveau_classification` (9 valeurs présentes : Employé N1-N3, TAM N1-N3, Cadre, Cadre confirmé, Cadre dirigeant) ? Elle servira à la fin de période d'essai de l'onboarding (art. L1221-19 : 2, 3 ou 4 mois). | A. Oui, catégorie dérivée, avertissement si non reconnue. B. Non, calcul fait plus tard dans le module B. | **A** : on contrôle une fois pour toutes, à l'import. Aucun cas non reconnu dans le fichier actuel. |
