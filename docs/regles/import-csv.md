# Règles de gestion — Import CSV des collaborateurs (socle GTA)

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Première version** : 17/11/2026 — **Mise à jour** : 17/11/2026, après l'arbitrage du PO RH (Équipe 4) et la validation humaine de la spécification complète (D-039).
> **Statut du document** : **spécification finale de l'import, entièrement validée** (étape 4 du circuit, D-039). Toutes les règles RG-GTA-01 à 43 portent le statut « Validée par l'équipe le 17/11/2026 » avec la décision correspondante. Les questions R-01 à R-08 sont tranchées (section 7).
> **Sources** : CDC §4, §4.1, §4.2, §5.1, §11, §15.2 ; décisions D-002 à D-006, D-008, D-009, D-012 à D-039.
> **Fichiers examinés (non modifiés)** : `docs/donnees/collaborateurs.csv` (conforme) et `docs/donnees/collaborateurs_original_cp1252.csv` (brut remis). Tous les compteurs de ce document ont été recomptés ligne par ligne sur ces deux fichiers le 17/11/2026.

## Ce qui est validé, en bref (pour toute l'équipe)

1. **Seul un RH_ADMIN actif importe**, depuis l'écran, après une fenêtre de confirmation. La base est pré-chargée avec le fichier conforme.
2. **Un fichier hors format est converti, pas rejeté** : Windows-1252 → UTF-8, `;` → `,`, dates JJ/MM/AAAA → AAAA-MM-JJ (D-002). Les **intitulés de poste mal écrits** (« Directeurtrice… ») sont corrigés par une **liste fermée de 14 correspondances** (D-034). Tout est signalé dans le rapport.
3. **Chaque ligne a l'une de quatre issues** :
   - **importée** (éventuellement avec un **avertissement**) ;
   - **rejetée automatiquement** : valeur obligatoire vide, date invalide, e-mail ou identifiant en double, valeur qui ressemble à une formule de tableur (`=`, `+`, `-`, `@`), valeur de plus de 255 caractères, nombre illisible ;
   - **mise « en incohérence »** : code service, type de contrat ou profil inconnu, manager inexistant, taux de temps de travail hors de ]0 ; 1], salaire ≤ 0. La ligne **attend la décision d'un RH_ADMIN**, qui la **valide en corrigeant la valeur** ou la **rejette** (D-016, D-022, D-025, D-028) ;
   - le **fichier entier est refusé** : fichier vide ou illisible, colonne obligatoire absente, plus de 1 Mo ou de 5 000 lignes, ou import qui laisserait **zéro RH_ADMIN actif**.
4. **Tous les rejets sont conservés dans un historique**, consultable par les RH_ADMIN, avec le salaire et la date de naissance masqués.
5. **Statut actif / inactif recalculé chaque jour** à partir des dates du contrat. Les inactifs ne se connectent plus ; leur équipe remonte au premier manager actif (1094 dans le fichier) ; ils ne sont visibles que du RH_ADMIN (D-014, D-024).
6. **Freelances et stagiaires** : leurs soldes CP et RTT du fichier sont ignorés, avec un avertissement (D-008, D-021).
7. **Réimport** : mise à jour par identifiant, **sans jamais écraser les soldes** (D-015) ; les avertissements réapparaissent à l'identique à chaque réimport (D-027).
8. La **catégorie Employé / TAM / Cadre** est calculée à l'import (D-020), pour la période d'essai du module B.
9. **Résultat attendu sur le fichier remis** : 100 lignes lues, **98 importées** (73 actives, 25 inactives), **2 rejetées** (1038 et 1100, e-mails en double), **0 en incohérence**, **61 avertissements** sur 48 lignes (détail en section 3).

Les écrans de l'import doivent aussi être **utilisables sur téléphone** (D-035) : ce point relève d'ux-ui.

## Comment lire ce document

- **Origine CDC** : la règle reprend le cahier des charges.
- **Origine décision** : la règle applique une décision D-xxx de l'équipe.
- **Validation globale** : les propositions de rh-metier qui n'ont pas fait l'objet d'une décision particulière ont été validées par la réponse du PO RH du 17/11/2026 « On valide tout le reste », puis par la validation humaine de la spécification complète de l'import (« ok pour tout », consignée dans **D-039**). Elles sont notées « Validée par l'équipe le 17/11/2026 (validation globale, D-039) ».
- **Numéro de ligne** : c'est le **numéro de ligne physique du fichier**, l'en-tête étant la ligne 1. Le collaborateur N est donc en ligne N − 999 (1001 → ligne 2, 1100 → ligne 101).
- **Date de référence des exemples** : un import réalisé le **lundi 30/11/2026** (semaine S3), sauf mention contraire.

## Sommaire des règles

| N° | Objet | Statut | Décisions |
|---|---|---|---|
| RG-GTA-01 | Qui peut importer, et comment | Validée | globale, D-024, D-027 |
| RG-GTA-02 | Quatre issues : fichier refusé, ligne rejetée, ligne en incohérence, ligne importée | Validée | D-016, D-025 |
| RG-GTA-03 | Contenu du rapport d'import | Validée | D-026, D-027 |
| RG-GTA-04 | Fichier inexploitable | Validée | globale |
| RG-GTA-05 | Détection et conversion de l'encodage | Validée | D-002 |
| RG-GTA-06 | Détection et conversion du séparateur | Validée | D-002 |
| RG-GTA-07 | En-tête : colonnes obligatoires, facultatives et inconnues | Validée | globale |
| RG-GTA-08 | Ligne malformée | Validée | globale |
| RG-GTA-09 | Valeur obligatoire vide | Validée | CDC |
| RG-GTA-10 | Reconnaissance et conversion des formats de date | Validée | D-002 |
| RG-GTA-11 | Date invalide | Validée | D-002, D-025 |
| RG-GTA-12 | Identifiant : format et unicité | Validée | CDC, globale |
| RG-GTA-13 | E-mail : format et unicité | Validée | D-013 |
| RG-GTA-14 | Type de contrat et profil d'accès inconnus | Validée (réécrite) | D-016, D-025 |
| RG-GTA-15 | Code service inconnu | Validée (réécrite) | D-005, D-016 |
| RG-GTA-16 | Normalisation des valeurs | Validée (corrigée) | globale |
| RG-GTA-17 | Format des champs numériques | Validée | globale, D-037 |
| RG-GTA-18 | Plages de valeurs numériques | Validée (réécrite) | D-017, D-022, D-028 |
| RG-GTA-19 | Fin de contrat antérieure à l'embauche | Validée | globale |
| RG-GTA-20 | Âge à l'embauche invraisemblable | Validée | globale |
| RG-GTA-21 | Cohérence contractuelle (`date_fin_contrat`) | Validée | CDC, globale |
| RG-GTA-22 | Manager inexistant, manager = soi-même, boucle | Validée (réécrite) | D-025 |
| RG-GTA-23 | Collaborateur sans manager | Validée | D-012, D-023, D-029 |
| RG-GTA-24 | Manager inactif | Validée | D-024, D-032 |
| RG-GTA-25 | Manager sans le profil MANAGER | Validée | globale |
| RG-GTA-26 | Statut actif / inactif | Validée | D-004, D-014, D-024 |
| RG-GTA-27 | Soldes CP et RTT des freelances | Validée | D-008, D-019 |
| RG-GTA-28 | Réimport d'un fichier | Validée | D-015, D-027 |
| RG-GTA-29 | Création des comptes de connexion | Validée (critère reformulé) | D-024, D-026 |
| RG-GTA-30 | Traçabilité des imports | Validée | D-026, D-033 |
| RG-GTA-31 | **Nouveau** — Mise « en incohérence » d'une ligne : principe et périmètre | Validée | D-016, D-022, D-025, D-036, D-038, D-039 |
| RG-GTA-32 | **Nouveau** — Décision du RH_ADMIN sur une ligne en incohérence | Validée | D-016, D-028, D-036 |
| RG-GTA-33 | **Nouveau** — Historique des rejets | Validée | D-016, D-026, D-033, D-036, D-039 |
| RG-GTA-34 | **Nouveau** — Ligne en incohérence et réimport (y compris collaborateur déjà en base) | Validée | D-036 |
| RG-GTA-35 | **Nouveau** — Subordonné d'un manager en incohérence | Validée | D-036 |
| RG-GTA-36 | **Nouveau** — Valeur commençant par `=`, `+`, `-`, `@` | Validée | D-026 (QR-05), D-037 |
| RG-GTA-37 | **Nouveau** — Longueur maximale d'une valeur (255 caractères) | Validée | D-026 (QR-12) |
| RG-GTA-38 | **Nouveau** — Taille maximale du fichier (1 Mo, 5 000 lignes) | Validée | D-026 (QR-12) |
| RG-GTA-39 | **Nouveau** — Import qui laisserait zéro RH_ADMIN actif | Validée | D-026 (QR-07) |
| RG-GTA-40 | **Nouveau** — Import qui modifie la fiche de son auteur | Validée | D-026 (QR-06) |
| RG-GTA-41 | **Nouveau** — Correction des intitulés de poste (liste fermée) | Validée | D-034 |
| RG-GTA-42 | **Nouveau** — Catégorie Employé / TAM / Cadre | Validée (table comprise) | D-020, D-037 |
| RG-GTA-43 | **Nouveau** — Soldes CP et RTT des stagiaires | Validée | D-021 |

---

## 1. Règles de gestion

### RG-GTA-01 — Qui peut importer, et comment
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039 ; D-024 ; D-027 Q-UX-01)
**Source** : CDC §4, §5.1, §11, §15.2 ; D-003.
**Règle** :
1. L'import se fait **depuis l'interface** (bouton « Importer un fichier CSV »). Avant de lancer l'import, une **fenêtre de confirmation** s'affiche (D-027, Q-UX-01).
2. Seul un utilisateur **RH_ADMIN actif** peut lancer un import. Le contrôle est fait **côté serveur**.
3. À la mise en ligne, la base est **pré-chargée** avec `docs/donnees/collaborateurs.csv`, avec exactement les mêmes contrôles et le même rapport que l'import par l'interface. Ce pré-chargement compte comme un import dont l'auteur est « Pré-chargement (système) » (RG-GTA-30).
**Rôles concernés** : RH_ADMIN (import) ; MANAGER et COLLABORATEUR (aucun accès).
**Cas limites** :
- Un MANAGER ou un COLLABORATEUR appelle directement l'adresse du service d'import → refus « Accès refusé », aucune donnée modifiée.
- Un RH_ADMIN inactif (1012, stage échu) → compte désactivé (D-024), donc pas d'import possible.
- L'utilisateur ferme la fenêtre de confirmation → rien n'est importé.
**Critères d'acceptation** :
- **Étant donné** l'utilisateur 1091 (RH_ADMIN actif), **quand** il ouvre la page d'import, **alors** le bouton « Importer un fichier CSV » est disponible **et** un clic sur « Importer » ouvre d'abord une fenêtre de confirmation.
- **Étant donné** l'utilisateur 1004 (COLLABORATEUR), **quand** il envoie un fichier directement au service d'import, **alors** la réponse est un refus d'accès **et** aucun collaborateur n'est créé ni modifié.
- **Étant donné** l'application fraîchement déployée, **quand** un RH_ADMIN ouvre la liste des collaborateurs sans avoir rien importé, **alors** les 98 collaborateurs du fichier conforme sont présents.
**Simplification assumée** : aucune.

### RG-GTA-02 — Quatre issues : fichier refusé, ligne rejetée, ligne en incohérence, ligne importée
**Statut** : Validée
**Validation** : 17/11/2026 (D-016, D-025 ; validation globale, D-039)
**Source** : CDC §4.2 ; D-016, D-022, D-025, D-026.
**Règle** : l'import est **partiel, ligne par ligne**, sauf pour les défauts du fichier lui-même.

| Niveau | Effet | Quand (règles) |
|---|---|---|
| **Fichier refusé** | Rien n'est importé, la base est inchangée | Fichier inexploitable (RG-GTA-04), colonne obligatoire absente ou en double (RG-GTA-07), fichier trop gros (RG-GTA-38), zéro RH_ADMIN actif après import (RG-GTA-39) |
| **Ligne rejetée automatiquement** | La ligne n'est pas importée ; les autres le sont ; le rejet va dans l'historique (RG-GTA-33) | RG-GTA-08, 09, 11, 12, 13, 17, 19, 36, 37 |
| **Ligne en incohérence** | La ligne n'est **ni importée ni rejetée** : elle attend la décision d'un RH_ADMIN (RG-GTA-31, 32) | RG-GTA-14, 15, 18 (taux, salaire), 22 (manager inexistant) |
| **Ligne importée avec avertissement** | La ligne est importée ; l'anomalie est signalée | RG-GTA-07 (colonne facultative absente), 18 (solde négatif), 20, 21, 22 (soi-même, boucle), 23, 24, 25, 26, 27, 28, 35, 40, 42, 43 |
| **Conversion** (information) | Rien n'est bloqué ; la transformation est signalée | RG-GTA-05, 06, 10, 41 |

**Ordre de priorité** : une ligne qui a au moins une anomalie de rejet automatique est **rejetée**, même si elle a aussi une anomalie d'incohérence (toutes ses anomalies sont listées). Sinon, une ligne qui a au moins une anomalie d'incohérence est **mise en incohérence**. Sinon, elle est importée, avec ses éventuels avertissements. Toutes les anomalies d'une ligne sont listées, pour éviter les allers-retours.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- 100 lignes, toutes rejetées → « 0 ligne importée », rapport affiché, base inchangée.
- Erreur technique au milieu de l'enregistrement → **rien** n'est enregistré ; message « Import interrompu, aucune donnée enregistrée ».
- Ligne avec un code service `FIN` (incohérence) **et** une date `2015-13-01` (rejet) → **rejetée**, les deux anomalies sont listées.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme dont la ligne 38 (1037) a un `nom` vide, **quand** le RH_ADMIN l'importe, **alors** 1037 n'est pas créé **et** les 97 autres lignes valides sont importées.
- **Étant donné** une copie du fichier conforme sans la colonne `email`, **quand** le RH_ADMIN l'importe, **alors** l'import est refusé avec le message « Colonne obligatoire absente : email » **et** aucune ligne n'est importée.
- **Étant donné** une copie du fichier conforme où le `code_service` de 1097 vaut `FIN` **et** sa `date_embauche` vaut `2020-13-01`, **quand** le RH_ADMIN l'importe, **alors** la ligne 98 est **rejetée** (et non mise en incohérence) **et** le rapport cite les deux anomalies.
**Simplification assumée** : aucune.

### RG-GTA-03 — Contenu du rapport d'import
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039 ; D-026 QR-02 ; D-027 Q-UX-03 à Q-UX-07, Q-UX-09)
**Source** : CDC §4.2 et encadré « rapport d'import » ; D-002 ; D-026 ; D-027.
**Règle** : à la fin de chaque import, l'écran de fin d'import affiche :
1. **En-tête** : nom du fichier, date et heure, auteur.
2. **Conversions** : encodage d'origine, séparateur d'origine, nombre de dates converties (RG-GTA-10), nombre d'intitulés de poste corrigés avec le détail par correspondance (RG-GTA-41).
3. **Compteurs** : lignes lues (hors en-tête et lignes vides) ; lignes importées (créées / mises à jour / sans changement ; dont actives / inactives à la date de l'import) ; lignes rejetées ; lignes **en incohérence** (avec un lien vers l'écran « Incohérences à traiter ») ; nombre d'avertissements et nombre de lignes concernées.
4. **Liste détaillée** : pour chaque anomalie, le numéro de ligne, l'identifiant (ou « identifiant illisible »), la colonne (libellé RH **et** nom technique, Q-UX-03), la valeur fautive, la raison en français, le niveau (Rejet / Incohérence / Avertissement). Pour une liste fermée, les valeurs autorisées sont rappelées.
5. Filtres par **niveau** et par **raison** (Q-UX-05) ; **25 anomalies par page** (Q-UX-07).
6. **[Validée (D-074)]** Le salaire et la date de naissance fautifs sont **masqués** (« valeur masquée ») **dès l'écran de fin d'import**, comme dans l'historique (RG-GTA-33) et dans tout rapport téléchargé (D-026, QR-02 ; écart ANO-002 accepté). Pas de téléchargement du rapport en S3 (Q-UX-04).
7. Après un import comportant des rejets, une **bannière** d'alerte fermable s'affiche pour le RH_ADMIN (Q-UX-06).
8. Les **avertissements sont recalculés et répétés à l'identique à chaque réimport** (Q-UX-09) : un réimport du même fichier produit le même nombre d'avertissements.
9. Les avertissements d'une ligne en incohérence ne sont pas comptés dans le rapport : ils sont affichés avec la ligne dans l'écran « Incohérences à traiter », et comptés quand la ligne est validée.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Valeur fautive très longue → les 50 premiers caractères suivis de « … ».
- Import sans aucune anomalie → la liste affiche « Aucune anomalie » ; pas de bannière.
**Critères d'acceptation** :
- **Étant donné** une base de test vide, **quand** le fichier remis `collaborateurs_original_cp1252.csv` y est pré-chargé le 30/11/2026, **alors** le rapport indique : « Windows-1252 converti en UTF-8 », « point-virgule converti en virgule », « 226 dates converties », « 22 intitulés de poste corrigés », **100 lignes lues, 98 importées (73 actives, 25 inactives), 2 rejetées, 0 en incohérence, 61 avertissements sur 48 lignes**.
- **Étant donné** le même import, **quand** le RH_ADMIN filtre sur « Rejets », **alors** il voit exactement 2 lignes (39 et 101), chacune avec la colonne « Adresse e-mail (email) », la valeur et la raison.
- **Étant donné** la base chargée avec le fichier conforme, **quand** le RH_ADMIN 1091 réimporte le même fichier, **alors** le rapport affiche de nouveau **61 avertissements** sur 48 lignes.
- **Étant donné** une copie du fichier conforme où le `salaire_brut_mensuel` de 1004 vaut `abc` (rejet), **quand** le RH_ADMIN l'importe, **alors** l'écran de fin d'import affiche « valeur masquée » (et non « abc ») **et** l'historique des imports et l'historique des rejets affichent aussi « valeur masquée » (D-026, QR-02 ; Validée D-074).
**Simplification assumée** : aucune.

### RG-GTA-04 — Fichier inexploitable
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039)
**Source** : CDC §4 (« gérer les erreurs »).
**Règle** : le fichier est **refusé en entier** avec un message explicite s'il est vide, s'il ne contient que l'en-tête (« Le fichier ne contient aucun collaborateur ») ou s'il n'est pas un fichier texte CSV (« Le fichier n'est pas un CSV lisible »).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Lignes entièrement vides (y compris en fin de fichier) → ignorées, non comptées dans les lignes lues.
- Fichier ne contenant que des lignes vides après l'en-tête → « Le fichier ne contient aucun collaborateur ».
**Critères d'acceptation** :
- **Étant donné** un fichier ne contenant que la ligne d'en-tête du fichier conforme, **quand** le RH_ADMIN l'importe, **alors** le message « Le fichier ne contient aucun collaborateur » s'affiche **et** la base est inchangée.
- **Étant donné** le fichier conforme suivi de 3 lignes vides, **quand** le RH_ADMIN l'importe, **alors** le rapport indique 100 lignes lues (et non 103).
**Simplification assumée** : aucune.

### RG-GTA-05 — Détection et conversion de l'encodage
**Statut** : Validée
**Validation** : 17/11/2026 (D-002)
**Source** : CDC §4 et §4.2 ; D-002.
**Règle** :
1. Fichier **UTF-8 valide** (avec ou sans BOM) → lu en UTF-8, BOM retiré.
2. Sinon → lu en **Windows-1252**, **converti en UTF-8**, signalé : « Encodage détecté : Windows-1252, converti en UTF-8 ».
3. Les données sont toujours enregistrées en UTF-8.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- UTF-8 avec BOM → la première colonne s'appelle bien `id_collaborateur` ; pas de signalement.
- Texte déjà abîmé dans un UTF-8 valide (« Ã© ») → non réparé.
- ISO-8859-1 → lu comme Windows-1252.
**Critères d'acceptation** :
- **Étant donné** le fichier remis, **quand** il est importé, **alors** la fiche de 1001 affiche « Employé N3 » **et** celle de 1013 la compétence « Cybersécurité », sans caractère parasite, **et** le rapport mentionne la conversion d'encodage.
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** le rapport ne mentionne aucune conversion d'encodage.
**Simplification assumée** : seuls UTF-8 et Windows-1252 sont reconnus ; un double encodage n'est pas réparé.

### RG-GTA-06 — Détection et conversion du séparateur
**Statut** : Remplacée
**Remplacement** : RG-GTA-145, D-131 (29/11/2026)
**Validation** : 17/11/2026 (D-002)
**Source** : CDC §4 ; D-002.
**Règle** :
1. Le séparateur est déterminé à partir de l'en-tête : `;` s'il donne des colonnes reconnues (signalé « Séparateur détecté : point-virgule, converti »), sinon `,`.
2. Seuls `,` et `;` sont reconnus ; un autre séparateur conduit au refus du fichier par RG-GTA-07.
3. Une valeur contenant le séparateur doit être entre guillemets.
4. Dans un fichier à point-virgule uniquement, une virgule décimale (`12,5`) est convertie en `12.5`, avec la mention « Nombres à virgule décimale convertis ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Le `|` de `competences_cles` n'est pas un séparateur de colonnes.
- L'apostrophe de « Cheffe d'entrepôt » (1061) ne pose aucun problème.
- Fichier à virgule contenant `12,5` sans guillemets → champ de trop : RG-GTA-08.
**Critères d'acceptation** :
- **Étant donné** le fichier remis, **quand** il est importé, **alors** la fiche de 1001 affiche les 5 compétences « Communication, SIRH, Recrutement, GPEC, Gestion admin RH » **et** le rapport mentionne la conversion du séparateur.
**Simplification assumée** : seuls `,` et `;` sont gérés.

### RG-GTA-07 — En-tête : colonnes obligatoires, facultatives et inconnues
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039)
**Source** : CDC §4.1, §4.2.
**Règle** :
1. Les colonnes sont reconnues **par leur nom**, quel que soit leur ordre (espaces et majuscules ignorés).
2. **16 colonnes obligatoires** : `id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat, code_service, intitule_poste, niveau_classification, salaire_brut_mensuel, taux_temps_travail, solde_cp, solde_rtt, id_manager, profil_acces`. Une seule manque → **fichier refusé**, avec la liste des colonnes manquantes.
3. **3 colonnes facultatives** : `niveau_formation, competences_cles, date_fin_contrat`. Absente → avertissement global.
4. Colonne inconnue → ignorée, avertissement global.
5. Colonne en double → fichier refusé.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `id_manager` est obligatoire comme colonne, mais sa valeur peut être vide (RG-GTA-09).
- En-tête `Email` → reconnu.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme sans la colonne `email`, **quand** le RH_ADMIN l'importe, **alors** « Import refusé : colonne obligatoire absente : email » **et** aucun collaborateur n'est créé.
- **Étant donné** une copie du fichier conforme où `nom` et `prenom` sont inversés dans l'en-tête et dans les données, **quand** le RH_ADMIN l'importe, **alors** la fiche de 1001 affiche nom « MEYER », prénom « Sophie ».
- **Étant donné** une copie du fichier conforme sans la colonne `competences_cles`, **quand** le RH_ADMIN l'importe, **alors** les 100 lignes sont traitées **et** le rapport contient « Colonne facultative absente : competences_cles ».
**Simplification assumée** : aucune.

### RG-GTA-08 — Ligne malformée
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039)
**Source** : CDC §4 (« gérer les lignes malformées »).
**Règle** : une ligne dont le nombre de champs diffère du nombre de colonnes de l'en-tête est **rejetée** : « Ligne malformée : 18 champs trouvés, 19 attendus ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Guillemet jamais fermé → ligne rejetée ; le contrôle reprend à la ligne suivante.
- Champ vide en dernière position (`date_fin_contrat` vide) → ligne correcte.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où une virgule a été supprimée à la ligne 50 (1049), **quand** le RH_ADMIN l'importe, **alors** la ligne 50 est rejetée avec « Ligne malformée : 18 champs trouvés, 19 attendus ».
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** la ligne 2 (1001, `date_fin_contrat` vide) n'est pas signalée.
**Simplification assumée** : aucune.

### RG-GTA-09 — Valeur obligatoire vide
**Statut** : Validée
**Validation** : 17/11/2026 (CDC ; validation globale, D-039)
**Source** : CDC §4.1 et §4.2 (« Ligne 37 : nom vide → ligne rejetée »).
**Règle** : si une des 15 colonnes obligatoires suivantes est vide (ou ne contient que des espaces), la ligne est **rejetée automatiquement** : `id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat, code_service, intitule_poste, niveau_classification, salaire_brut_mensuel, taux_temps_travail, solde_cp, solde_rtt, profil_acces`. Exception : `id_manager` peut être vide (RG-GTA-23) ; les 3 colonnes facultatives aussi.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `code_service` **vide** → **rejet** (valeur manquante), et non incohérence (qui ne concerne qu'une valeur renseignée mais inconnue).
- `solde_rtt` à `0.0` → pas vide.
- `solde_cp` vide pour un freelance ou un stagiaire → rejet quand même.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `nom` de la ligne 37 (1036) est vide, **quand** le RH_ADMIN l'importe, **alors** le rapport affiche « Ligne 37 — Nom (nom) — valeur obligatoire manquante — ligne rejetée » **et** 1036 n'existe pas dans la liste.
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** les lignes de 1012, 1014, 1015, 1091, 1093, 1094 et 1095 (`id_manager` vide) ne sont pas rejetées.
**Simplification assumée** : aucune.

### RG-GTA-10 — Reconnaissance et conversion des formats de date
**Statut** : Remplacée
**Remplacement** : RG-GTA-146, D-131 (29/11/2026)
**Validation** : 17/11/2026 (D-002)
**Source** : CDC §4.1 ; D-002. **Écart assumé au §4.2**, qui cite « 01/09/2015 » comme anomalie.
**Règle** : pour `date_naissance`, `date_embauche`, `date_fin_contrat` :
1. **AAAA-MM-JJ** → accepté.
2. **JJ/MM/AAAA** → converti en AAAA-MM-JJ ; le rapport indique le **nombre total** de dates converties. La conversion a lieu à la lecture : elle est comptée sur **toutes les lignes lues**, y compris celles rejetées ensuite.
3. Tout autre format → date non reconnue : rejet (RG-GTA-11).
4. Contrôle valeur par valeur : un fichier peut mélanger les deux formats.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `03/04/2020` est toujours lu « 3 avril 2020 ».
- `date_fin_contrat` vide → ni conversion ni anomalie.
**Critères d'acceptation** :
- **Étant donné** le fichier remis, **quand** il est importé, **alors** la fiche de 1001 affiche une naissance au 24/11/1981 et une embauche au 01/02/2022 **et** le rapport indique « 226 dates converties » (100 naissances + 100 embauches + 26 fins de contrat).
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** le rapport n'indique aucune date convertie.
**Simplification assumée** : seuls deux formats reconnus ; JJ/MM/AAAA toujours supposé.

### RG-GTA-11 — Date invalide
**Statut** : Validée
**Validation** : 17/11/2026 (D-002, D-025 : rejet automatique)
**Source** : CDC §4.2 ; D-002 ; D-025.
**Règle** : une date inexistante (mois > 12, jour > nombre de jours du mois, 29 février d'une année non bissextile) ou dans un format non reconnu entraîne le **rejet automatique** de la ligne, avec la valeur fautive affichée. Elle n'est **jamais** mise en incohérence (D-025).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `2015-13-01` → rejet ; `31/02/2020` → rejet ; `29/02/2024` → acceptée ; `29/02/2025` → rejet.
- Date invalide dans `date_fin_contrat` → rejet aussi.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_embauche` de 1001 vaut `2015-13-01`, **quand** le RH_ADMIN l'importe, **alors** le rapport affiche « Ligne 2 (1001) — Date d'embauche (date_embauche) — date invalide : « 2015-13-01 » — ligne rejetée » **et** la ligne n'apparaît pas dans « Incohérences à traiter ».
- **Étant donné** une copie du fichier remis où la `date_naissance` de 1002 vaut `31/02/2020`, **quand** le RH_ADMIN l'importe, **alors** la ligne 3 est rejetée **et** l'historique des rejets affiche la valeur masquée (date de naissance, RG-GTA-33).
**Simplification assumée** : aucune.

### RG-GTA-12 — Identifiant `id_collaborateur` : format et unicité
**Statut** : Validée
**Validation** : 17/11/2026 (CDC ; validation globale, D-039)
**Source** : CDC §4.1, §4.2.
**Règle** :
1. `id_collaborateur` doit être un **entier positif**. Sinon → rejet automatique.
2. Deux lignes du même fichier avec le même identifiant → la **seconde occurrence** est rejetée : « Identifiant 1042 déjà présent ligne 43 ».
3. La comparaison se fait avec les lignes **importées ou mises en incohérence** dans ce fichier : une ligne en incohérence « réserve » son identifiant. Si la première occurrence a été rejetée, la seconde est examinée normalement.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `1042.0`, `A1042`, `-5` → rejet.
- `01042` → lu 1042.
- Réimport : un identifiant déjà en base est une mise à jour (RG-GTA-28), pas un doublon.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme avec une seconde ligne `1042` ajoutée en ligne 102, **quand** le RH_ADMIN l'importe, **alors** la ligne 102 est rejetée avec « Identifiant 1042 déjà présent ligne 43 » **et** la fiche 1042 reste celle de Julie MORIN.
**Simplification assumée** : aucune.

### RG-GTA-13 — E-mail : format et unicité
**Statut** : Validée
**Validation** : 17/11/2026 (D-013 ; D-025 : rejet automatique)
**Source** : CDC §4.1, §4.2 ; D-013.
**Règle** :
1. L'e-mail doit avoir une forme valide (partie avant `@`, un `@`, un domaine contenant un point). Sinon → rejet automatique.
2. Il est enregistré en minuscules, sans espaces autour.
3. Deux lignes avec le même e-mail (sans tenir compte des majuscules) → la **seconde occurrence est rejetée automatiquement**, jamais mise en incohérence (D-013, D-025).
4. La comparaison se fait avec les lignes importées ou mises en incohérence de ce fichier, **et** avec les e-mails des autres collaborateurs déjà en base (RG-GTA-28).
**Rôles concernés** : RH_ADMIN.
**Cas présents dans le fichier remis** :
- `m.muller@entreprise.fr` : **1025** (ligne 26) et **1038** (ligne 39) → **ligne 39 rejetée**.
- `e.garcia@entreprise.fr` : **1082** (ligne 83) et **1100** (ligne 101) → **ligne 101 rejetée**.
- 1038 (CDD échu) et 1100 (alternante **active**, ACHAT, manager 1098) ne sont pas importées et n'ont pas de compte ; elles n'encadrent personne. Le cas de 1100 est à citer dans le README (D-013).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** le rapport affiche « Ligne 39 (1038) — email — adresse déjà utilisée ligne 26 (1025) : m.muller@entreprise.fr — ligne rejetée » **et** « Ligne 101 (1100) — email — adresse déjà utilisée ligne 83 (1082) : e.garcia@entreprise.fr — ligne rejetée ».
- **Étant donné** une copie du fichier conforme où l'e-mail de 1004 vaut `c.fontaine-entreprise.fr`, **quand** le RH_ADMIN l'importe, **alors** la ligne 5 est rejetée avec « Adresse e-mail invalide ».
- **Étant donné** une copie du fichier conforme où l'e-mail de 1004 vaut `C.Fontaine@Entreprise.fr`, **quand** le RH_ADMIN l'importe, **alors** 1004 est importé avec `c.fontaine@entreprise.fr`.
**Simplification assumée** : contrôle de forme uniquement.

### RG-GTA-14 — Type de contrat et profil d'accès inconnus
**Statut** : Remplacée
**Remplacement** : RG-GTA-147, D-137 (29/11/2026)
**Validation** : 17/11/2026 (D-016, D-025) — **réécrite** : incohérence au lieu du rejet.
**Source** : CDC §4.1 ; D-016, D-025. **Écart au §4.2**, qui prévoit le rejet de `type_contrat = Interim`.
**Règle** :
- `type_contrat` ∈ { **CDI, CDD, Alternance, Stage, Freelance** } ; `profil_acces` ∈ { **RH_ADMIN, MANAGER, COLLABORATEUR** }.
- Les majuscules et les espaces autour ne comptent pas (RG-GTA-16).
- Toute autre valeur renseignée → la ligne est **mise en incohérence** (RG-GTA-31), avec le rappel des valeurs autorisées. Le RH_ADMIN la valide en **choisissant une valeur autorisée**, ou la rejette (RG-GTA-32).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `Interim`, `Intérim`, `CTT`, `Apprentissage`, `ADMIN` → incohérence ; aucune correspondance automatique.
- Valeur vide → rejet automatique (RG-GTA-09), pas incohérence.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `type_contrat` de 1042 vaut `Interim`, **quand** le RH_ADMIN l'importe, **alors** la ligne 43 est **en incohérence** avec « type_contrat « Interim » non autorisé. Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance » **et** 1042 n'apparaît pas dans la liste des collaborateurs.
- **Étant donné** cette incohérence, **quand** le RH_ADMIN 1091 choisit « CDI » et valide, **alors** 1042 est créée en CDI **et** l'historique conserve « Interim → CDI, validé par 1091 ».
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** les 98 importés se répartissent en 59 CDI, 18 CDD, 7 alternances, 7 stages, 7 freelances, et en 6 RH_ADMIN, 20 MANAGER, 72 COLLABORATEUR (avant rejets : 59 / 19 / 8 / 7 / 7 et 6 / 20 / 74).
**Simplification assumée** : aucune.

### RG-GTA-15 — Code service inconnu
**Statut** : Validée
**Validation** : 17/11/2026 (D-005, D-016) — **réécrite** : incohérence au lieu du rejet.
**Source** : CDC §4.1 ; D-005 (9 codes) ; D-016.
**Règle** : `code_service` ∈ { **RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT** }. Toute autre valeur renseignée → **ligne en incohérence**, avec le rappel des 9 codes. Le RH_ADMIN la valide en **choisissant l'un des 9 codes**, ou la rejette.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `Ventes` → accepté et enregistré `VENTES` (RG-GTA-16).
- `MARKETING`, `FIN` → incohérence.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `code_service` de 1097 vaut `FIN`, **quand** le RH_ADMIN l'importe, **alors** le rapport indique 97 importées, 2 rejetées, **1 en incohérence** (ligne 98, « code_service « FIN » non autorisé. Codes autorisés : RH, IT, COMPTA, VENTES, LOG, MKT, JUR, DIR, ACHAT »).
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** aucune ligne n'est en incohérence pour son code service.
**Simplification assumée** : liste fixe, non paramétrable dans l'application.

### RG-GTA-16 — Normalisation des valeurs
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039) — **corrigée** : 8 salaires à une décimale, et non 4.
**Source** : CDC §4.1.
**Règle** : avant les contrôles, sans signalement : espaces de début et de fin retirés ; `nom` en MAJUSCULES ; `email` en minuscules ; énumérations et codes service remis dans leur écriture officielle ; `salaire_brut_mensuel` enregistré avec **deux décimales**. Aucune correction d'orthographe ni d'accents. Seule exception : les intitulés de poste de la liste fermée de RG-GTA-41, corrigés **avec** signalement.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- **8 salaires à une seule décimale** dans le fichier remis : 1053 (`1347.7`), 1060 (`4595.1`), 1067 (`1115.1`), 1071 (`2462.9`), 1081 (`881.4`), 1091 (`5850.4`), 1093 (`6099.9`), 1100 (`1005.4`). Les 7 importés (1100 est rejetée) sont affichés avec deux décimales (1 347,70 €, etc.).
- Prénoms sans accents (« Valerie », « Helene », « Lea », « Clement ») → importés tels quels.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** la fiche de 1053 affiche 1 347,70 € **et** celle de 1091 affiche 5 850,40 €.
- **Étant donné** une copie du fichier conforme où le `nom` de 1001 vaut `Meyer `, **quand** le RH_ADMIN l'importe, **alors** la fiche affiche « MEYER ».
**Simplification assumée** : aucune.

### RG-GTA-17 — Format des champs numériques
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039 ; D-037 pour le symbole %)
**Source** : CDC §4.1.
**Règle** : `salaire_brut_mensuel`, `taux_temps_travail`, `solde_cp`, `solde_rtt` doivent être des **nombres décimaux** ; `id_manager`, s'il est renseigné, un **entier**. Sinon → **rejet automatique** avec la valeur fautive (une valeur illisible n'est pas une valeur « inconnue » qu'un RH pourrait choisir de garder).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `3 200,00 €`, `douze` → rejet.
- `0.0` et `-2.0` → nombres valides (le signe moins d'un nombre n'est pas une formule, RG-GTA-36).
- `80%` ou `80 %` dans `taux_temps_travail` → le symbole % est retiré et la valeur 80 suit RG-GTA-18 (incohérence avec proposition de conversion en 0,8), par cohérence avec D-028 (D-037, point 10 ; question R-04 tranchée).
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `solde_cp` de 1004 vaut `treize`, **quand** le RH_ADMIN l'importe, **alors** la ligne 5 est rejetée avec « solde_cp : nombre attendu, valeur reçue « treize » ».
**Simplification assumée** : aucune.

### RG-GTA-18 — Plages de valeurs numériques
**Statut** : Validée
**Validation** : 17/11/2026 (D-017, D-022, D-028) — **réécrite** ; **précisée le 18/11/2026** pour le taux « 0,8% » (décision D-045, validée).
**Source** : CDC §4.1 (« 1.0 = 100 %, 0.8 = 80 % ») ; D-017, D-022, D-028.
**Règle** :

| Champ | Valeur acceptée | Hors plage |
|---|---|---|
| `taux_temps_travail` | strictement supérieur à 0 et inférieur ou égal à 1 | **Incohérence** (D-022). Si la valeur est **strictement supérieure à 1 et inférieure ou égale à 100**, elle est lue comme un pourcentage et l'écran propose la **conversion valeur ÷ 100** (80 → 0,8), que le RH_ADMIN accepte ou refuse (D-028). |
| `salaire_brut_mensuel` | strictement supérieur à 0 | **Incohérence** (D-022), sans proposition : le RH_ADMIN saisit le bon salaire ou rejette. |
| `solde_cp`, `solde_rtt` | supérieur ou égal à 0 | **Avertissement** « Solde CP négatif (−2,0 j) » ; la valeur est importée. Le solde négatif est **visible par le RH_ADMIN, le manager et le collaborateur** (D-017). |

**Rôles concernés** : RH_ADMIN (rapport, incohérences) ; MANAGER et COLLABORATEUR (affichage du solde négatif).
**Cas limites** :
- `1.0`, `0.8`, `0.5` → acceptés.
- `80` → incohérence, proposition 0,8 ; `100` → proposition 1 ; `1.2` → proposition 0,012, que le RH refusera pour saisir la bonne valeur.
- `0`, `-0.5`, `150` → incohérence sans proposition.
- **Précision D-045 (18/11/2026)** — valeur suivie du symbole `%` : elle est **toujours lue comme un pourcentage** et divisée par 100. `80%` → 80 % → incohérence avec la proposition 0,8 (D-037, point 10). **`0,8%` (ou `0.8%`) → 0,8 % = 0,008** : valeur impossible pour un temps de travail → **ligne en incohérence**, **sans proposition de conversion** (la proposition valeur ÷ 100 ne vaut que pour un nombre strictement supérieur à 1 et inférieur ou égal à 100). Message : « Taux « 0,8% » lu comme 0,8 % (0,008) : valeur impossible ». Le RH_ADMIN saisit le bon taux ou rejette la ligne. Le moteur d'import, qui lisait jusqu'ici 0,8, est à corriger par le développeur, avec son test.
- Solde négatif d'un freelance ou d'un stagiaire → pas d'avertissement « solde négatif » (soldes non utilisés, RG-GTA-27 et 43).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** aucune ligne n'est en incohérence ni signalée pour une plage de valeurs (taux présents : 1,0 / 0,8 / 0,5 ; salaires de 611,16 € à 6 432,22 € ; aucun solde négatif).
- **Étant donné** une copie du fichier conforme où le `taux_temps_travail` de 1023 vaut `80`, **quand** le RH_ADMIN l'importe, **alors** la ligne 24 est en incohérence avec la proposition « Convertir 80 en 0,8 ? » **et**, **quand** 1091 accepte, **alors** 1023 est créé avec un taux de 0,8.
- **Étant donné** une copie du fichier conforme où le `salaire_brut_mensuel` de 1004 vaut `0`, **quand** le RH_ADMIN l'importe, **alors** la ligne 5 est en incohérence, sans proposition de conversion.
- *(D-045)* **Étant donné** une copie du fichier remis (séparateur `;`) où le `taux_temps_travail` de 1042 vaut `0,8%`, **quand** le RH_ADMIN l'importe, **alors** la ligne 43 est **en incohérence** avec « Taux « 0,8% » lu comme 0,8 % (0,008) : valeur impossible », **sans** proposition de conversion, **et** 1042 n'est ni créée ni mise à jour avec un taux de 0,8.
- **Étant donné** une copie du fichier conforme où le `solde_cp` de 1004 vaut `-2.0`, **quand** le RH_ADMIN l'importe, **alors** 1004 est importé avec −2,0 j **et** un avertissement « Solde CP négatif » **et**, une fois connectés, 1002 (son manager) et 1004 voient ce solde négatif.
**Simplification assumée** : aucun contrôle par rapport au SMIC ni au plafond légal de congés.

### RG-GTA-19 — Date de fin de contrat antérieure à la date d'embauche
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039)
**Source** : proposition rh-metier validée.
**Règle** : `date_fin_contrat` renseignée et **strictement antérieure** à `date_embauche` → **rejet automatique** (« La date de fin de contrat est antérieure à la date d'embauche »).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Fin = embauche (contrat d'un jour) → acceptée.
- Fichier remis : les 26 dates de fin sont postérieures aux embauches → aucun rejet.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1054 vaut `2025-04-30` (embauche le 2025-05-01), **quand** le RH_ADMIN l'importe, **alors** la ligne 55 est rejetée avec ce motif.
**Simplification assumée** : aucune.

### RG-GTA-20 — Âge à l'embauche invraisemblable
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039)
**Source** : C. trav., art. L4153-1 (simplifié).
**Règle** : âge à la date d'embauche **inférieur à 16 ans** (y compris naissance postérieure à l'embauche) → importé avec **avertissement** « Âge à l'embauche inférieur à 16 ans : vérifier les dates ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- 16 ans le jour même → pas d'avertissement.
- Fichier remis : âge minimal à l'embauche 18 ans (1077) → aucun avertissement.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_naissance` de 1077 vaut `2005-03-25`, **quand** le RH_ADMIN l'importe, **alors** 1077 est importée **et** le rapport contient l'avertissement « Âge à l'embauche inférieur à 16 ans » pour la ligne 78.
**Simplification assumée** : exceptions légales non gérées (apprentissage dès 15 ans, art. L6222-1 ; stages d'observation).

### RG-GTA-21 — Cohérence contractuelle (`date_fin_contrat`)
**Statut** : Validée
**Validation** : 17/11/2026 (CDC ; validation globale, D-039)
**Source** : CDC §4.1 et §4.2.
**Règle** :
1. **CDD** ou **Stage** sans `date_fin_contrat` → importé avec **avertissement** « CDD sans date de fin de contrat » (ou « Stage sans… »).
2. **CDI, Alternance ou Freelance** avec une `date_fin_contrat` → importé avec avertissement « Date de fin renseignée pour un CDI : vérifier » ; la date est conservée et utilisée pour le statut (RG-GTA-26).
**Rôles concernés** : RH_ADMIN.
**Cas limites** : fichier remis : les 19 CDD et 7 stages ont une date de fin ; aucun CDI, alternance ou freelance n'en a → aucun avertissement.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1054 (CDD) est vidée, **quand** le RH_ADMIN l'importe le 30/11/2026, **alors** 1054 est importé **actif** **et** le rapport contient « CDD sans date de fin de contrat » pour la ligne 55.
**Simplification assumée** : pas de contrôle des durées maximales (D-018).

### RG-GTA-22 — Manager inexistant, manager = soi-même, boucle hiérarchique
**Statut** : Validée
**Validation** : 17/11/2026 (D-025 pour le manager inexistant ; validation globale, D-039, pour les deux autres cas) — **réécrite**.
**Source** : CDC §4.2 ; D-025. **Écart au §4.2**, qui prévoit pour `id_manager = 9999` un simple avertissement et un import sans manager : c'est désormais l'une des deux décisions possibles du RH_ADMIN.
**Amendement (29/11/2026, D-137)** : le point 1 est remplacé par RG-GTA-148 (avertissement et import sans manager). Points 2 à 4 inchangés.
**Règle** : contrôle fait **après** la lecture de toutes les lignes.
1. `id_manager` renseigné qui ne correspond à **aucun collaborateur** (ni dans le fichier, hors lignes rejetées, ni déjà en base) → **ligne en incohérence**. Le RH_ADMIN la valide en choisissant **un collaborateur existant** comme manager **ou** « importer sans manager », ou la rejette.
2. `id_manager` qui désigne une ligne **elle-même en incohérence** → ce n'est pas un manager inexistant : voir RG-GTA-35.
3. `id_manager` égal à son propre identifiant → importé **sans manager**, avertissement.
4. **Boucle** (A → B → A, directement ou non) → le lien de la ligne qui ferme la boucle (la plus basse dans le fichier) est supprimé, avertissement « Boucle hiérarchique détectée ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Fichier remis : les 20 managers cités existent → aucune incohérence de ce type.
- Manager référencé dont la ligne est **rejetée automatiquement** dans le même fichier (ex. fichier de test où 1038 encadre quelqu'un) → manager inexistant → incohérence.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où l'`id_manager` de 1001 vaut `9999`, **quand** le RH_ADMIN l'importe, **alors** la ligne 2 est en incohérence « Manager 9999 introuvable » **et** 1001 n'apparaît pas dans la liste ; **quand** 1091 choisit « importer sans manager », **alors** 1001 est créée sans manager **et** la décision figure dans l'historique.
- **Étant donné** une copie du fichier conforme où l'`id_manager` de 1094 vaut `1002` (alors que 1002 a pour manager 1094), **quand** le RH_ADMIN l'importe, **alors** 1094 est importé sans manager **et** un avertissement « Boucle hiérarchique détectée » est affiché pour la ligne 95.
**Simplification assumée** : aucune.

### RG-GTA-23 — Collaborateur sans manager
**Statut** : Validée
**Validation** : 17/11/2026 (D-012, D-023, D-029, D-030)
**Source** : CDC §4.1 (« vide si DG ») ; D-012, D-023, D-029, D-030.
**Règle** : un `id_manager` vide est accepté. La ligne est importée avec un **avertissement** « Aucun manager : absences et entretiens traités par le RH_ADMIN désigné pour le service XXX ». Les absences et entretiens de ces collaborateurs sont traités par le **RH_ADMIN désigné pour leur code service** (D-029), qui peut déléguer à un **autre RH_ADMIN actif** pendant ses absences (D-023, D-030).
**Reporté** : la table « code service → RH_ADMIN désigné » (D-029) sera établie avec la **spécification des absences**, à la demande de l'équipe. Elle n'a aucun effet sur l'import lui-même.
**Rôles concernés** : RH_ADMIN.
**Cas présents dans le fichier remis** : **7** personnes sans manager — 1012 (DRH, stage échu), 1014 (DSI, CDI), 1015 (DSI, freelance), 1091, 1093, 1095 (PDG, CDI, RH_ADMIN), 1094 (DG, CDI, MANAGER). Les 3 PDG et 2 DSI sont une incohérence du fichier fictif, non contrôlée (D-018).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** le rapport contient exactement **7** avertissements « Aucun manager » (lignes 13, 15, 16, 92, 94, 95, 96).
**Simplification assumée** : aucune.

### RG-GTA-24 — Manager inactif
**Statut** : Validée
**Validation** : 17/11/2026 (D-024, D-032)
**Source** : D-004, D-024, D-032.
**Règle** : si le manager désigné est **inactif** à la date de l'import (RG-GTA-26), la ligne est importée **avec son `id_manager` d'origine** (jamais modifié) et un avertissement « Manager 1006 inactif (contrat échu) : équipe rattachée au premier manager actif au-dessus (1094) ». L'équipe **remonte automatiquement** au premier manager actif de la chaîne (D-024). Sur la fiche, seul le **nom** du manager inactif apparaît, avec la mention « inactif », sans lien (D-032).
**Rôles concernés** : RH_ADMIN (rapport) ; MANAGER (1094 voit et valide l'équipe remontée).
**Cas présents dans le fichier remis** :

| Manager inactif | Subordonnés directs | Dont eux-mêmes inactifs |
|---|---|---|
| 1006 (CDD échu le 28/10/2024) | 1001, 1003 | — |
| 1007 (CDD échu le 28/05/2025) | 1005 | — |
| 1035 (stage échu le 28/11/2023) | 1031, 1034, 1036, 1038 | 1038 (rejetée par RG-GTA-13) |
| 1061 (stage échu le 28/11/2025) | 1066, 1069, 1071, 1072, 1074 | 1066 |
| 1089 (CDD échu le 28/01/2025) | 1086, 1087, 1088, 1090 | 1086, 1087 |

→ 16 subordonnés dans le fichier, 15 importés ; **12 actifs** remontent à **1094** : 1001, 1003, 1005, 1031, 1034 (freelance), 1036, 1069, 1071, 1072, 1074, 1088, 1090.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** le RH_ADMIN lit le rapport, **alors** il contient **15** avertissements « Manager inactif » **et** la fiche de 1001 affiche « Manager : Camille MEYER — inactif », sans lien.
**Simplification assumée** : aucune.

### RG-GTA-25 — Manager qui n'a pas le profil MANAGER
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039)
**Source** : CDC §5.1.
**Règle** : manager désigné de profil **COLLABORATEUR** → ligne importée avec avertissement « Le manager 10xx n'a pas le profil MANAGER : il ne pourra pas valider les absences ». Profil non modifié. Un manager RH_ADMIN ne déclenche pas d'avertissement.
**Rôles concernés** : RH_ADMIN.
**Cas limites** : fichier remis : les 20 managers cités ont le profil MANAGER → aucun avertissement.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `profil_acces` de 1002 vaut `COLLABORATEUR`, **quand** le RH_ADMIN l'importe, **alors** les lignes de ses 5 subordonnés directs (1004, 1008, 1009, 1010, 1011) portent cet avertissement.
**Simplification assumée** : aucune.

### RG-GTA-26 — Statut actif / inactif
**Statut** : Validée
**Validation** : 17/11/2026 (D-004 corrigée, D-014, D-024)
**Source** : D-004, D-014, D-024.
**Règle** :
- Un collaborateur est **actif** à la date J si `date_embauche ≤ J` **et** (`date_fin_contrat` vide **ou** `date_fin_contrat ≥ J`). Sinon il est **inactif**, avec le motif « Contrat échu le JJ/MM/AAAA » ou « Embauche à venir le JJ/MM/AAAA ».
- **J = la date du jour, recalculée chaque jour** (D-014) : un contrat qui arrive à échéance passe inactif sans réimport.
- Chaque ligne importée inactive reçoit un avertissement « Contrat échu le 28/10/2024 : importé comme inactif (historique) ».
- Effets de l'inactivité (D-024) : compte désactivé (RG-GTA-29) ; équipe remontée (RG-GTA-24) ; exclu des statistiques, tableaux de bord et campagnes ; visible **uniquement par le RH_ADMIN**, via un filtre « Statut » positionné par défaut sur « Actifs ».
**Rôles concernés** : RH_ADMIN ; effets sur tous les rôles.
**Cas limites** :
- `date_fin_contrat` = J → actif ce jour-là, inactif le lendemain.
- `date_embauche` = J → actif ; `date_embauche` future → inactif « Embauche à venir » (aucun cas dans le fichier).
- Freelance sans date de fin → actif.
**Cas présents dans le fichier remis** : **26** contrats échus (D-004 corrigée) — 19 CDD : 1006, 1007, 1008, 1017, 1019, 1027, 1038, 1040, 1041, 1050, 1053, 1054, 1059, 1063, 1078, 1082, 1086, 1087, 1089 ; 7 stages : 1011, 1012, 1026, 1035, 1061, 1066, 1081. La fin la plus récente est le 28/03/2026 (1081). 1038 étant rejetée, **25 inactifs** sont importés. Les **73 actifs** sont exactement les 59 CDI, 7 alternants et 7 freelances.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** le RH_ADMIN filtre sur « Inactifs », **alors** il voit **25** collaborateurs, dont 1081 (« Contrat échu le 28/03/2026 ») **et** le filtre « Actifs » en montre **73**.
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1054 vaut `2026-12-31`, importée le 30/11/2026, **quand** le RH_ADMIN ouvre sa fiche le 31/12/2026, **alors** elle indique « Actif » ; **et quand** il l'ouvre le lundi 04/01/2027, sans réimport, **alors** elle indique « Inactif — contrat échu le 31/12/2026 ».
- **Étant donné** le même import, **quand** le MANAGER 1094 ouvre sa liste d'équipe, **alors** 1006 n'y figure pas.
**Simplification assumée** : le statut ne dépend que des dates (pas de démission, licenciement, suspension ni longue maladie).

### RG-GTA-27 — Soldes CP et RTT des freelances
**Statut** : Validée
**Validation** : 17/11/2026 (D-008, D-019)
**Source** : D-008, D-019.
**Règle** :
1. Pour un `Freelance`, `solde_cp` et `solde_rtt` sont contrôlés (obligatoires et numériques) mais **ne sont pas chargés comme soldes**. L'application affiche « Non applicable (freelance) ».
2. Si au moins un des deux soldes est différent de 0 → **avertissement** citant les valeurs ignorées : « Freelance : soldes du fichier ignorés (CP 5.5 j ; RTT 8.0 j) ».
3. Les freelances sont exclus du « solde moyen de l'équipe » (CDC §5.4) et ne peuvent poser que des absences de type « Autre » (D-019, à détailler dans la spécification des absences).
**Rôles concernés** : RH_ADMIN ; MANAGER.
**Cas présents dans le fichier remis** : **7** freelances, tous avec au moins un solde non nul — 1015 (0.0 ; 0.5), 1030 (0.3 ; 3.1), 1034 (1.0 ; 0.2), 1049 (2.4 ; 4.4), 1051 (1.8 ; 4.4), 1062 (7.2 ; 2.2), 1096 (5.5 ; 8.0).
- Réimport après passage de Freelance à CDI → le solde du fichier est chargé, car il n'existait pas de solde en base (RG-GTA-28).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** le rapport contient **7** avertissements « Freelance : soldes du fichier ignorés », dont celui de la ligne 97 (1096) qui cite « CP 5.5 j ; RTT 8.0 j ».
- **Étant donné** cet import, **quand** le RH_ADMIN ouvre la fiche de 1062, **alors** les soldes affichent « Non applicable (freelance) ».
**Simplification assumée** : aucune (un freelance n'acquiert pas de congés payés, art. L3141-3).

### RG-GTA-28 — Réimport d'un fichier (mise à jour)
**Statut** : Validée
**Validation** : 17/11/2026 (D-015 ; D-027 Q-UX-09 ; validation globale, D-039)
**Source** : D-015, D-027.
**Règle** :
1. Clé de rapprochement : `id_collaborateur`. Absent de la base → **création** ; déjà en base → **mise à jour** des champs descriptifs. Le rapport compte « créées », « mises à jour », « sans changement ». La comparaison se fait **après** conversions et corrections (dates, intitulés de RG-GTA-41).
2. **Soldes CP et RTT d'un collaborateur déjà en base : jamais écrasés** (D-015). Si la valeur du fichier diffère → avertissement « Solde CP du fichier (13.4) différent du solde en base (10.4) : non modifié ».
3. E-mail modifié → mis à jour, **sauf** s'il appartient déjà à un autre collaborateur en base → rejet automatique.
4. Collaborateur en base absent du fichier → ni supprimé ni désactivé ; information « N collaborateurs en base absents du fichier ».
5. Absences, entretiens et candidatures ne sont **jamais** supprimés par un réimport.
6. Tous les avertissements sont **recalculés et répétés à l'identique** à chaque réimport (Q-UX-09).
7. Ligne d'un collaborateur existant mise en incohérence → voir RG-GTA-34.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Réimport du même fichier → 0 création, 0 mise à jour, tout « sans changement », mêmes avertissements.
- Changement de `profil_acces` (MANAGER → COLLABORATEUR) → appliqué (sous réserve de RG-GTA-39).
**Critères d'acceptation** :
- **Étant donné** la base chargée avec le fichier conforme le 30/11/2026, **quand** le RH_ADMIN 1091 importe le fichier remis, **alors** le rapport indique 0 création, 0 mise à jour, **98 sans changement**, 2 rejets, 0 incohérence, 61 avertissements, 226 dates converties, 22 intitulés corrigés.
- **Étant donné** que 1004 avait 13,4 j de CP et qu'une absence de 3 j a été validée (solde en base : 10,4 j), **quand** le RH_ADMIN réimporte le fichier conforme, **alors** le solde de 1004 reste 10,4 j **et** le rapport contient « Solde CP du fichier (13.4) différent du solde en base (10.4) : non modifié ».
**Simplification assumée** : pas de suppression ni de fusion de collaborateurs par import.

### RG-GTA-29 — Création des comptes de connexion
**Statut** : Validée
**Validation** : 17/11/2026 (D-024 ; D-026 QR-03, QR-04 ; D-027 Q-UX-08) — **critère reformulé**.
**Source** : CDC §4, §5.1, §11 ; D-024, D-026, D-027.
**Règle** :
1. Chaque ligne **importée** (y compris une ligne validée après incohérence) donne **un** compte : identifiant = `email`, rôle = `profil_acces`.
2. Le mot de passe initial est le **mot de passe de démo commun**, choisi par l'équipe. Il est écrit **dans le README seulement** (CDC §4), **jamais dans le code** ni dans le rapport d'import ; il est fourni à l'application par un paramètre de configuration hors du dépôt, et stocké haché (D-026, QR-03).
3. Ligne rejetée ou en attente (incohérence) → **aucun** compte.
4. Collaborateur **inactif** → compte **désactivé** : « Votre compte est inactif. Contactez le service RH. » (D-024). Le compte est réactivé automatiquement s'il redevient actif (RG-GTA-26).
5. « Mot de passe oublié » et changement de mot de passe sont **désactivés** (D-026, QR-04). La page de connexion affiche « Mot de passe oublié ? Contactez le service RH. », sans lien (Q-UX-08).
6. Au réimport, le rôle et l'identifiant sont mis à jour.
**Rôles concernés** : tous.
**Cas limites** :
- 1038 et 1100 → pas de compte ; `m.muller@entreprise.fr` ouvre le compte de **1025**.
- 1012 (RH_ADMIN, stage échu) → désactivé : **5** RH_ADMIN actifs (1014, 1015, 1091, 1093, 1095).
- Changement d'e-mail au réimport → l'ancien e-mail ne permet plus de se connecter.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** l'utilisateur se connecte avec `c.fontaine@entreprise.fr` et le mot de passe de démo, **alors** il accède à l'application avec le rôle COLLABORATEUR et voit la fiche de 1004.
- **Étant donné** le même import, **quand** l'utilisateur se connecte avec `c.meyer@entreprise.fr` (1006, inactif), **alors** la connexion est refusée avec « Votre compte est inactif. Contactez le service RH. ».
- **Étant donné** le dépôt GitHub à jour, **quand** on recherche le mot de passe de démo dans tous les fichiers, **alors** il n'apparaît **que dans le README** (aucune occurrence dans le code, les tests, les fichiers de configuration versionnés ou les documents de `docs/`).
- **Étant donné** la page de connexion, **quand** l'utilisateur la consulte, **alors** il voit « Mot de passe oublié ? Contactez le service RH. », sans lien cliquable.
**Simplification assumée** : mot de passe commun à tous les comptes, non modifiable (exigé par le CDC pour la démonstration).

### RG-GTA-30 — Traçabilité des imports
**Statut** : Validée
**Validation** : 17/11/2026 (validation globale, D-039 ; D-026 QR-10 ; D-033 QR-11)
**Source** : CDC §11 ; D-026, D-033.
**Règle** : chaque import (y compris le pré-chargement et les imports refusés) est enregistré avec : date et heure, auteur, nom du fichier, **taille et empreinte** du fichier, conversions, compteurs (lus / créés / mis à jour / sans changement / rejetés / en incohérence / avertissements), motif de refus le cas échéant. **Le fichier déposé n'est pas conservé** (D-026, QR-10). Le RH_ADMIN peut reconsulter le rapport d'un import passé, avec les salaires et dates de naissance masqués.
**Conservation** : aucune purge pendant le projet ; en production, historique 1 an, rapport détaillé 6 mois (D-033).
**Rôles concernés** : RH_ADMIN.
**Cas limites** : import refusé (colonne manquante, fichier trop gros, zéro RH_ADMIN) → tracé avec le motif.
**Critères d'acceptation** :
- **Étant donné** que 1091 a importé le fichier remis le 30/11/2026 à 10 h 15, **quand** il ouvre l'historique des imports, **alors** il voit « 30/11/2026 10:15 — Isabelle LEFEVRE — collaborateurs_original_cp1252.csv — 98 importées, 2 rejetées, 0 en incohérence » **et** peut rouvrir le rapport, **mais** ne peut pas télécharger le fichier d'origine.
**Simplification assumée** : aucune.

### RG-GTA-31 — Mise « en incohérence » d'une ligne : principe et périmètre
**Statut** : Validée
**Validation** : 17/11/2026 (principe et périmètre : D-016, D-022, D-025 ; durée d'attente : D-038 ; ensemble : D-039 ; question R-08 tranchée).
**Source** : D-016, D-022, D-025, D-028. **Écart au §4.2** (rejet automatique de `Interim`, avertissement pour le manager 9999), à justifier dans le README et le rapport : la décision finale est laissée à un humain RH.
**Règle** :
1. Une ligne est **mise en incohérence** quand elle n'a **aucune** anomalie de rejet automatique et **au moins une** des anomalies suivantes, et seulement celles-ci :

| Anomalie | Règle | Décision possible du RH_ADMIN |
|---|---|---|
| Code service hors des 9 codes | RG-GTA-15 | Choisir l'un des 9 codes, ou rejeter |
| Type de contrat inconnu | RG-GTA-14 | Choisir l'un des 5 types, ou rejeter |
| Profil d'accès inconnu | RG-GTA-14 | Choisir l'un des 3 profils, ou rejeter |
| Manager inexistant | RG-GTA-22 | Choisir un collaborateur existant ou « sans manager », ou rejeter |
| Taux hors de ]0 ; 1] | RG-GTA-18 | Accepter la conversion proposée (si valeur entre 1 et 100), saisir un taux, ou rejeter |
| Salaire ≤ 0 | RG-GTA-18 | Saisir un salaire > 0, ou rejeter |

2. **Restent rejetés automatiquement**, jamais mis en incohérence : dates invalides (D-002), e-mails en double (D-013), valeurs commençant par `=`, `+`, `-`, `@` (D-026), dépassement de 255 caractères (D-026), et les autres rejets de RG-GTA-02.
3. Une ligne en incohérence n'est **ni importée ni rejetée** : elle n'apparaît ni dans la liste des collaborateurs, ni dans les statistiques, et n'a pas de compte. Elle figure dans l'écran **« Incohérences à traiter »**, réservé aux RH_ADMIN, avec toutes ses anomalies.
4. Une ligne reste en attente jusqu'à la décision d'un RH_ADMIN ou jusqu'à un réimport (RG-GTA-34). **Pendant le projet, aucune limite de durée** ; en production, une ligne en attente serait rejetée automatiquement après 6 mois (D-038, point 13).
5. Dans le détail d'une incohérence, le salaire et la date de naissance sont **masqués par défaut**, avec un bouton « Afficher » (D-038, point 12).
6. **Tout RH_ADMIN actif** traite toutes les incohérences ; la désignation par code service (D-029) ne s'applique pas à l'import (D-036, point 8).
**Rôles concernés** : RH_ADMIN uniquement (contrôle côté serveur).
**Cas limites** :
- Ligne avec deux anomalies d'incohérence (code `FIN` et taux `80`) → **une seule** entrée, avec les deux anomalies ; les deux doivent être corrigées pour la valider.
- Valeur vide dans `code_service` → rejet automatique (RG-GTA-09), pas incohérence.
- Fichier remis → **0** ligne en incohérence.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `code_service` de 1097 vaut `FIN`, **quand** 1091 l'importe, **alors** le rapport affiche « 1 ligne en incohérence » **et** l'écran « Incohérences à traiter » montre la ligne 98 (1097) **et** 1097 n'apparaît pas dans la liste des collaborateurs **et** `b.simon@entreprise.fr` ne permet pas de se connecter.
- **Étant donné** cette même situation, **quand** le MANAGER 1094 appelle directement l'adresse de l'écran ou du service « Incohérences à traiter », **alors** l'accès est refusé.
**Simplification assumée** : aucune.

### RG-GTA-32 — Décision du RH_ADMIN sur une ligne en incohérence
**Statut** : Validée
**Validation** : 17/11/2026 (principe : D-016, D-028 ; points 5 à 8 : D-036 ; questions R-05, R-07 et R-08 tranchées).
**Source** : D-016, D-025, D-028, D-026 (QR-06, QR-07).
**Règle** :
1. Tout **RH_ADMIN actif** peut traiter une ligne en incohérence. Deux décisions possibles :
   - **Valider en corrigeant** : le RH_ADMIN choisit ou saisit une valeur autorisée pour **chaque** anomalie (listes déroulantes pour les codes, types et profils ; liste des collaborateurs existants ou « sans manager » pour le manager ; saisie ou conversion proposée pour le taux ; saisie pour le salaire). Il ne peut pas valider en gardant la valeur inconnue.
   - **Rejeter** : la ligne n'est pas importée ; elle passe dans l'historique des rejets (RG-GTA-33).
2. Après validation, la ligne corrigée repasse **tous les contrôles** contre l'état actuel de la base (unicité de l'e-mail, RG-GTA-39, etc.). Si elle échoue à un contrôle de rejet automatique, elle est rejetée et le motif est affiché.
3. Une ligne validée est **créée** (ou **mise à jour**, RG-GTA-34) comme si elle avait été importée, avec son compte de connexion, ses avertissements et ses conversions.
4. Chaque décision est **tracée** : auteur, date et heure, valeur d'origine → valeur retenue, ou motif de rejet.
5. **Rejet manuel : motif obligatoire**, choisi dans une liste courte, avec un commentaire facultatif de 255 caractères au maximum. Validation : commentaire facultatif (D-036, point 6 ; R-08 option A).
6. Une ligne qui concerne **la propre fiche** du RH_ADMIN est traitée par **un autre** RH_ADMIN actif (QR-13 de rgpd-securite, D-031 ; D-036, point 1 ; R-05 option B).
7. *(D-036, point 2 — réponse à la question 1 de rgpd-securite)* **Une valeur inconnue n'est jamais validée telle quelle**, pour aucune des six anomalies :
   - profil d'accès, manager, taux, salaire : comme le recommande rgpd-securite (droits, ligne hiérarchique et calculs en dépendent) ;
   - **code service** : jamais non plus, car la liste est fermée (D-005) et le code service détermine le RH_ADMIN désigné (D-029) ;
   - **type de contrat** : jamais non plus, car il commande les soldes (D-008, D-021), les types d'absence (D-019) et le statut actif/inactif (RG-GTA-21, 26).
   « Importer sans manager » n'est pas une valeur inconnue gardée : c'est le comportement prévu par le §4.2.
8. *(D-036, point 5 — réponse à la question 4 de rgpd-securite)* Le RH_ADMIN ne peut corriger **que les colonnes en cause** ; toutes les autres valeurs sont celles du fichier, affichées en lecture seule. L'écran d'incohérence n'est pas un écran de saisie de fiche (module D hors périmètre) ; cela limite les modifications non tracées dans le fichier source et simplifie la trace « ancienne → nouvelle valeur ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Deux RH_ADMIN traitent la même ligne en même temps → la première décision enregistrée l'emporte ; le second reçoit « Cette ligne a déjà été traitée par … le … ».
- Validation qui laisserait zéro RH_ADMIN actif → refusée (RG-GTA-39).
- Taux `80` : le RH_ADMIN refuse la conversion proposée et saisit `0.5` → 0,5 enregistré.
**Critères d'acceptation** :
- **Étant donné** la ligne 98 (1097) en incohérence pour le code `FIN`, **quand** 1093 choisit « COMPTA » et valide, **alors** 1097 apparaît dans la liste avec le service COMPTA, peut se connecter avec `b.simon@entreprise.fr`, **et** l'historique indique « FIN → COMPTA, validé par 1093 le JJ/MM/AAAA HH:MM ».
- **Étant donné** la même situation, **quand** 1093 clique sur « Rejeter » et choisit un motif dans la liste, **alors** 1097 n'est pas importé **et** la ligne apparaît dans l'historique des rejets avec le type « Rejet manuel » et l'auteur 1093.
- **Étant donné** une ligne en incohérence pour le salaire `0`, **quand** le RH_ADMIN tente de valider avec `-100`, **alors** la validation est refusée avec « Le salaire doit être supérieur à 0 ».
**Simplification assumée** : aucune.

### RG-GTA-33 — Historique des rejets
**Statut** : Validée
**Validation** : 17/11/2026 (principe : D-016, D-026 QR-02, D-033 QR-11 ; contenu détaillé : D-036, D-039 ; question R-08 tranchée).
**Source** : D-016 (« un historique des rejets est conservé »), D-026, D-033.
**Règle** : l'application conserve un **historique des rejets et des incohérences**, consultable **par les RH_ADMIN uniquement**, non modifiable. Pour chaque ligne concernée :
1. date et heure de l'import, nom du fichier, numéro de ligne ;
2. `id_collaborateur` (ou « identifiant illisible ») — **sans** le nom ni le prénom (minimisation, alignement sur docs/rgpd/import-csv.md §12.3) ;
3. colonne(s), valeur(s) fautive(s), raison(s) en français ;
4. **type** : « Rejet automatique », « Rejet manuel (après incohérence) », « Validée après correction », « Remplacée par un réimport » (RG-GTA-34) ;
5. pour une décision manuelle : auteur, date et heure, valeur d'origine → valeur retenue ou motif de rejet (obligatoire, D-036), commentaire éventuel ;
6. **masquage** : les valeurs de `salaire_brut_mensuel` et de `date_naissance` sont affichées « valeur masquée » (D-026, QR-02). Les autres valeurs sont affichées.
**Conservation** : aucune purge pendant le projet ; en production 1 an (D-033).
**Rôles concernés** : RH_ADMIN (lecture seule).
**Cas limites** :
- Ligne rejetée pour un salaire `0` corrigé puis rejeté par le RH → l'historique indique « Salaire brut mensuel — valeur masquée — rejet manuel ».
- Pré-chargement → ses rejets figurent aussi dans l'historique (auteur « Pré-chargement (système) »).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** 1091 ouvre l'historique des rejets, **alors** il voit 2 entrées « Rejet automatique » : ligne 39 (1038) et ligne 101 (1100), colonne `email`, raison « adresse déjà utilisée », sans nom ni prénom.
- **Étant donné** une ligne rejetée pour la date de naissance `31/02/2020` (1002), **quand** le RH_ADMIN consulte l'historique, **alors** la valeur est affichée « valeur masquée », comme sur l'écran de fin d'import (D-074).
- **Étant donné** un MANAGER (1094), **quand** il appelle directement l'adresse de l'historique, **alors** l'accès est refusé.
**Simplification assumée** : aucune.

### RG-GTA-34 — Ligne en incohérence et réimport
**Statut** : Validée
**Validation** : 17/11/2026 (D-036, points 3 et 4 ; question R-07 tranchée)
**Source** : D-015, D-016, D-036.
**Règle** :
1. **Une seule entrée en attente par identifiant.** Quand un nouvel import contient une ligne pour un identifiant déjà en attente, l'entrée en attente est **clôturée** avec le type « Remplacée par le réimport du JJ/MM/AAAA » (historique), puis la nouvelle ligne est traitée normalement : importée, rejetée ou de nouveau mise en incohérence.
2. Identifiant en attente **absent** du nouveau fichier → l'entrée reste en attente, inchangée (cohérent avec RG-GTA-28 : l'absence d'un fichier ne supprime rien).
3. **Collaborateur déjà en base** dont la nouvelle ligne est en incohérence (ex. code service passé de VENTES à `FIN`) → **toute la ligne** est mise en attente : la fiche en base **reste entièrement inchangée**, y compris pour les colonnes correctes de la nouvelle ligne (pas de mise à jour partielle ; réponse à la question 2 de rgpd-securite). Le compte reste actif. Si le RH valide, toute la mise à jour est appliquée d'un coup (soldes jamais écrasés, RG-GTA-28) ; s'il rejette, la fiche garde toutes ses anciennes valeurs. Raison : une fiche à moitié mise à jour serait difficile à expliquer et à tester.
4. Le point 1 répond à la question 3 de rgpd-securite : **oui, la ligne la plus récente remplace celle en attente**.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Réimport d'un fichier corrigé (1097 avec `ACHAT`) alors que 1097 était en attente pour `FIN` → 1097 créé, entrée en attente clôturée « Remplacée ».
- Réimport du même fichier fautif → l'ancienne entrée est clôturée, une nouvelle identique est créée (l'écran ne montre jamais deux entrées pour 1097).
**Critères d'acceptation** :
- **Étant donné** 1097 en incohérence (`FIN`) après un premier import, **quand** le RH_ADMIN importe le fichier conforme (1097 en `ACHAT`), **alors** 1097 est créé en ACHAT **et** l'écran « Incohérences à traiter » est vide **et** l'historique contient « Remplacée par le réimport ».
- **Étant donné** la base chargée avec le fichier conforme, **quand** le RH_ADMIN importe une copie où le `code_service` de 1042 vaut `FIN`, **alors** la fiche de 1042 affiche toujours VENTES **et** une entrée en attente existe pour 1042.
**Simplification assumée** : aucune.

### RG-GTA-35 — Subordonné d'un manager en incohérence
**Statut** : Validée
**Validation** : 17/11/2026 (D-036, point 7 ; question R-03 tranchée, option A)
**Source** : D-016, D-025, D-029, D-036 ; CDC §4.2 (import « sans manager »).
**Règle** :
1. Un subordonné dont le manager est une ligne **en incohérence** (pas en base) n'est **pas** mis en incohérence pour cette raison : son manager existe dans le fichier. Il est **importé** normalement, avec son `id_manager` d'origine, et un avertissement « Manager 10xx en attente de décision RH (incohérence) ».
2. Pendant l'attente, ses absences et entretiens sont traités comme ceux d'un collaborateur **sans manager** : par le RH_ADMIN désigné pour son code service (D-029). Sa fiche affiche « Manager : en attente de validation RH ».
3. Si le manager est **validé** → le lien devient effectif automatiquement, sans action sur le subordonné.
4. Si le manager est **rejeté** → le subordonné **reste importé**, sans manager effectif (comportement du §4.2 pour un manager inexistant) ; l'écran de décision avertit avant le rejet : « Ce rejet laisse N collaborateurs sans manager : 10xx, … » ; l'information est tracée. Au réimport suivant, si l'`id_manager` désigne toujours un collaborateur inexistant, la ligne du subordonné suivra RG-GTA-22 et RG-GTA-34.
**Rôles concernés** : RH_ADMIN ; le subordonné (affichage).
**Cas limites** :
- Manager déjà en base dont la **mise à jour** est en incohérence (RG-GTA-34) → le manager existe : aucun effet sur le subordonné.
- Le manager en incohérence est lui-même subordonné d'un autre manager en incohérence → chaque ligne est traitée séparément.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `taux_temps_travail` de 1024 vaut `80`, **quand** 1091 l'importe, **alors** la ligne 25 (1024) est en incohérence **et** ses 6 subordonnés directs (1018, 1020, 1022, 1023, 1025, 1027) sont importés avec l'avertissement « Manager 1024 en attente de décision RH » **et** le rapport indique 97 importées, 2 rejetées, 1 en incohérence, 67 avertissements.
- **Étant donné** cette situation, **quand** 1091 accepte la conversion 80 → 0,8, **alors** 1024 est créé **et** la fiche de 1025 affiche « Manager : Nicolas LACROIX ».
- **Étant donné** la même situation, **quand** 1091 rejette la ligne de 1024, **alors** un message prévient « Ce rejet laisse 6 collaborateurs sans manager » **et**, après confirmation, 1025 reste dans la liste, sans manager effectif.
**Simplification assumée** : aucune.

### RG-GTA-36 — Valeur commençant par `=`, `+`, `-` ou `@`
**Statut** : Validée
**Validation** : 17/11/2026 (D-026, QR-05 ; périmètre limité aux colonnes texte : D-037, point 9 ; question R-02 tranchée).
**Source** : D-026 (QR-05). Objectif : empêcher l'injection de formules de tableur lors d'une réouverture dans Excel.
**Règle** :
1. Dans les **colonnes texte** (`nom, prenom, email, type_contrat, code_service, intitule_poste, niveau_classification, profil_acces, niveau_formation, competences_cles`), une valeur qui commence par `=`, `+`, `-` ou `@` (après retrait des espaces de début) entraîne le **rejet automatique** de la ligne : « Valeur interdite : une valeur ne peut pas commencer par =, +, - ou @ ».
2. Les **colonnes numériques et de date** (D-037, point 9) ne sont pas concernées : elles sont contrôlées par leur format (RG-GTA-10, 17), et un nombre négatif comme `-2.0` reste un solde négatif (avertissement, D-017).
3. Les mêmes caractères sont **neutralisés à l'export** (règle tenue par rgpd-securite).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- `=HYPERLINK("http://exemple.test")` dans `nom` → rejet.
- `@SIRH` dans `competences_cles` → rejet (même si c'est une compétence).
- Un `-` **à l'intérieur** d'une valeur (« Full-Stack », « Node.js|Docker ») → accepté.
- Fichier remis : aucune valeur concernée.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `nom` de 1004 vaut `=1+1`, **quand** le RH_ADMIN l'importe, **alors** la ligne 5 est **rejetée automatiquement** (elle n'apparaît pas dans « Incohérences à traiter »).
- **Étant donné** une copie du fichier conforme où le `solde_cp` de 1004 vaut `-2.0`, **quand** le RH_ADMIN l'importe, **alors** la ligne **n'est pas rejetée** par cette règle (avertissement « Solde CP négatif », RG-GTA-18).
**Simplification assumée** : aucune.

### RG-GTA-37 — Longueur maximale d'une valeur
**Statut** : Validée
**Validation** : 17/11/2026 (D-026, QR-12)
**Source** : D-026 (QR-12).
**Règle** : toute valeur de plus de **255 caractères** (après retrait des espaces de début et de fin ; caractères comptés, accents compris, et non octets) entraîne le **rejet automatique** de la ligne : « Valeur trop longue (312 caractères, maximum 255) ».
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Exactement 255 caractères → accepté ; 256 → rejet.
- `competences_cles` est comptée en entier, séparateurs `|` compris.
- Fichier remis : valeur la plus longue < 100 caractères → aucun rejet.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où l'`intitule_poste` de 1004 contient 256 caractères, **quand** le RH_ADMIN l'importe, **alors** la ligne 5 est rejetée avec « Valeur trop longue (256 caractères, maximum 255) » ; **et** avec 255 caractères, 1004 est importé.
**Simplification assumée** : aucune.

### RG-GTA-38 — Taille maximale du fichier
**Statut** : Validée
**Validation** : 17/11/2026 (D-026, QR-12)
**Source** : D-026 (QR-12).
**Règle** : le fichier est **refusé en entier**, avant toute lecture des lignes, s'il dépasse **1 Mo** (« Fichier trop volumineux : 1,2 Mo, maximum 1 Mo ») ou s'il contient plus de **5 000 lignes de données**, en-tête non compris (« Fichier trop long : 5 001 lignes, maximum 5 000 »). La taille est contrôlée en premier.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Exactement 5 000 lignes de données et moins de 1 Mo → accepté.
- Fichier remis : 100 lignes, environ 20 Ko → accepté.
**Critères d'acceptation** :
- **Étant donné** un fichier CSV de 1,2 Mo, **quand** le RH_ADMIN l'importe, **alors** il est refusé avec « Fichier trop volumineux » **et** la base est inchangée.
- **Étant donné** un fichier de moins de 1 Mo contenant 5 001 lignes de données courtes, **quand** le RH_ADMIN l'importe, **alors** il est refusé avec « Fichier trop long ».
**Simplification assumée** : aucune.

### RG-GTA-39 — Import qui laisserait zéro RH_ADMIN actif
**Statut** : Validée
**Validation** : 17/11/2026 (D-026, QR-07)
**Source** : D-026 (QR-07).
**Règle** : après le traitement de toutes les lignes et **avant** tout enregistrement, l'application compte les RH_ADMIN **actifs** (RG-GTA-26, à la date de l'import) qui existeraient en base. S'il n'y en a **aucun**, l'import est **refusé en entier** : « Import refusé : après cet import, plus aucun RH_ADMIN actif ne pourrait se connecter ». La base est inchangée. Les lignes en incohérence ne comptent pas.
La même vérification s'applique à la **validation manuelle** d'une ligne en incohérence (RG-GTA-32).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Pré-chargement d'un fichier sans RH_ADMIN actif → refusé.
- Un RH_ADMIN dont le contrat échoit plus tard (recalcul quotidien, D-014) peut laisser zéro RH_ADMIN actif **sans import** : hors du champ de cette règle (point transmis à rgpd-securite).
**Critères d'acceptation** :
- **Étant donné** la base chargée avec le fichier conforme, **quand** le RH_ADMIN 1091 importe une copie où le `profil_acces` de 1014, 1015, 1091, 1093 et 1095 vaut `MANAGER`, **alors** l'import est refusé avec ce message **et** les 5 RH_ADMIN actifs le restent (1012, RH_ADMIN inactif, ne compte pas).
**Simplification assumée** : aucune.

### RG-GTA-40 — Import qui modifie la fiche de son auteur
**Statut** : Validée
**Validation** : 17/11/2026 (D-026, QR-06)
**Source** : D-026 (QR-06).
**Règle** : un import qui **modifie** la fiche du RH_ADMIN qui le lance est **permis**, **signalé** par un avertissement en tête du rapport (« Cet import modifie votre propre fiche (1091) : champs modifiés … ») et **tracé** dans l'historique des imports. Les valeurs de salaire et de date de naissance ne sont pas citées dans la trace (masquage, QR-02).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Fiche de l'auteur présente mais **sans changement** → aucun signalement.
- L'auteur se retire lui-même le profil RH_ADMIN → permis (sous réserve de RG-GTA-39) ; il perd ses droits à la reconnexion suivante.
**Critères d'acceptation** :
- **Étant donné** la base chargée avec le fichier conforme, **quand** 1091 importe une copie où son `salaire_brut_mensuel` vaut `6000.00`, **alors** l'import aboutit **et** le rapport affiche « Cet import modifie votre propre fiche (1091) : salaire brut mensuel » **et** l'historique des imports garde cette mention, sans la valeur.
**Simplification assumée** : aucune.

### RG-GTA-41 — Correction des intitulés de poste (liste fermée)
**Statut** : Validée
**Validation** : 17/11/2026 (D-034)
**Source** : D-034 (Q-05, option B). **Écart à D-003** (« contenu inchangé ») : le fichier conforme reste inchangé ; la correction a lieu à l'import. À justifier dans le README.
**Règle** :
1. Après la conversion d'encodage et le retrait des espaces, `intitule_poste` est comparé **exactement** (majuscules comprises) aux 14 valeurs ci-dessous. Une valeur trouvée est **remplacée** par la valeur corrigée.

| # | Intitulé dans le fichier | Intitulé corrigé |
|---|---|---|
| 1 | Directeurtrice commercial | Directeur ou directrice commercial(e) |
| 2 | Directeurtrice commerciale | Directeur ou directrice commercial(e) |
| 3 | Directeurtrice général | Directeur ou directrice général(e) |
| 4 | Directeurtrice achats | Directeur ou directrice achats |
| 5 | Directeurtrice juridique | Directeur ou directrice juridique |
| 6 | Directeurtrice marketing | Directeur ou directrice marketing |
| 7 | Contrôleuruse de gestion | Contrôleur ou contrôleuse de gestion |
| 8 | Contrôleureuse de gestion | Contrôleur ou contrôleuse de gestion |
| 9 | Développeuruse Full-Stack | Développeur ou développeuse Full-Stack |
| 10 | Développeureuse Full-Stack | Développeur ou développeuse Full-Stack |
| 11 | Préparateurtrice de commandes | Préparateur ou préparatrice de commandes |
| 12 | Administrateurtrice systèmes | Administrateur ou administratrice systèmes |
| 13 | Coordinateurtrice transport | Coordinateur ou coordinatrice transport |
| 14 | Acheteuruse | Acheteur ou acheteuse |

2. Un intitulé **hors de cette liste n'est jamais modifié** (« Cheffe d'entrepôt », « Ingénieure commerciale », « Responsable commercial » restent tels quels).
3. Chaque correction est signalée comme une **conversion** : une ligne de synthèse « N intitulés de poste corrigés (liste fermée D-034) » et le détail par correspondance (nombre de lignes par intitulé). La correction ne compte que pour les lignes **importées** (une ligne rejetée n'est enregistrée nulle part).
**Rôles concernés** : RH_ADMIN.
**Cas présents dans le fichier remis** : **23 lignes** concernées, 14 intitulés d'origine, **11** intitulés corrigés distincts — 1013, 1030 (n° 12) ; 1020 (n° 9) ; 1027 (n° 10) ; 1031, 1033, 1036 (n° 7) ; 1034, 1038 (n° 8) ; 1043 (n° 2) ; 1046, 1057, 1060 (n° 1) ; 1063, 1067, 1074 (n° 11) ; 1064, 1069 (n° 13) ; 1076 (n° 6) ; 1089 (n° 5) ; 1094 (n° 3) ; 1097 (n° 14) ; 1098 (n° 4). 1038 étant rejetée, le rapport compte **22 intitulés corrigés**.
**Cas limites** :
- `directeurtrice commercial` (minuscule) ou `Directeurtrice  commercial` (double espace intérieur) → non reconnu, non modifié.
- Réimport : la comparaison se fait après correction → la ligne reste « sans changement » (RG-GTA-28).
**Critères d'acceptation** :
- **Étant donné** le fichier remis, **quand** il est importé, **alors** la fiche de 1094 affiche « Directeur ou directrice général(e) », celle de 1020 « Développeur ou développeuse Full-Stack », **et** le rapport indique « 22 intitulés de poste corrigés ».
- **Étant donné** le même import, **quand** le RH_ADMIN ouvre la fiche de 1061, **alors** elle affiche « Cheffe d'entrepôt » (non modifié).
- **Étant donné** le même import, **quand** le RH_ADMIN filtre la liste sur l'intitulé « Directeur ou directrice commercial(e) », **alors** il obtient 4 personnes : 1043, 1046, 1057, 1060.
**Simplification assumée** : liste fermée non paramétrable ; aucune correction des incohérences de genre (« Cheffe d'entrepôt » pour Philippe, 1072, D-018).

### RG-GTA-42 — Catégorie Employé / TAM / Cadre
**Statut** : Validée
**Validation** : 17/11/2026 (principe : D-020 ; avertissement pour une valeur non reconnue : validation globale, D-039 ; **table de correspondance** : D-037, point 11 ; question R-06 tranchée).
**Source** : D-020 ; C. trav., art. L1221-19 (durée maximale de la période d'essai du CDI : 2 mois pour les ouvriers et employés, 3 mois pour les agents de maîtrise et techniciens, 4 mois pour les cadres).
**Règle** :
1. À l'import, la catégorie est calculée à partir de `niveau_classification`, selon la table suivante (comparaison sans tenir compte des majuscules, des accents ni des espaces autour) :

| `niveau_classification` | Catégorie | Lignes dans le fichier | Importées |
|---|---|---|---|
| Employé N1 | Employé | 11 | 10 (1100 rejetée) |
| Employé N2 | Employé | 10 | 10 |
| Employé N3 | Employé | 8 | 7 (1038 rejetée) |
| TAM N1 | TAM | 13 | 13 |
| TAM N2 | TAM | 9 | 9 |
| TAM N3 | TAM | 10 | 10 |
| Cadre | Cadre | 14 | 14 |
| Cadre confirmé | Cadre | 12 | 12 |
| Cadre dirigeant | Cadre | 13 | 13 |
| **Total** | Employé 29 / TAM 32 / Cadre 39 | **100** | **98** : Employé 27, TAM 32, Cadre 39 |

2. Toute autre valeur → importée avec la catégorie **« Non déterminée »** et un **avertissement** « Classification « … » non reconnue : catégorie non déterminée (période d'essai non calculable) ». `niveau_classification` est conservé tel quel.
3. La catégorie est recalculée à chaque réimport. Elle sert à la fin de période d'essai de l'onboarding (module B).
**Rôles concernés** : RH_ADMIN ; module B.
**Cas limites** :
- Fichier remis : les 9 valeurs présentes sont toutes classables → aucun avertissement.
- `Employe N3` (sans accent) → Employé ; `Cadre supérieur`, `Agent de maîtrise`, `Ouvrier N2` → « Non déterminée ».
- « Cadre dirigeant » → Cadre (période d'essai de 4 mois au plus). Le statut légal de cadre dirigeant (art. L3111-2) n'est pas géré.
- La catégorie est aussi calculée pour les freelances, stagiaires et alternants, mais la période d'essai de l'art. L1221-19 ne les concerne pas (règle du module B).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** 1001 (Employé N3) est « Employé », 1002 (TAM N3) est « TAM », 1094 (Cadre dirigeant) est « Cadre », **et** l'on compte 27 Employé, 32 TAM, 39 Cadre.
- **Étant donné** une copie du fichier conforme où le `niveau_classification` de 1004 vaut `Agent de maîtrise`, **quand** le RH_ADMIN l'importe, **alors** 1004 est importé avec la catégorie « Non déterminée » **et** un avertissement.
**Simplification assumée** : correspondance fixe de 9 libellés, sans grille conventionnelle ; renouvellement de la période d'essai et règles propres aux contrats d'apprentissage hors périmètre.

### RG-GTA-43 — Soldes CP et RTT des stagiaires
**Statut** : Validée
**Validation** : 17/11/2026 (D-021)
**Source** : D-021 ; C. éduc., art. L124-13 (congés prévus par la convention de stage) ; C. trav., art. L3141-3 inapplicable (le stagiaire n'est pas salarié).
**Règle** :
1. Pour un `Stage`, `solde_cp` et `solde_rtt` sont contrôlés (obligatoires et numériques) mais **ne sont pas chargés** ; l'application affiche « Non applicable (stagiaire) ».
2. Si au moins un des deux soldes est différent de 0 → **avertissement** : « Stagiaire : soldes du fichier ignorés (CP 5.4 j ; RTT 0.0 j) ».
3. Les congés prévus par la convention de stage se posent avec le type **« Autre »** (règle des absences).
**Rôles concernés** : RH_ADMIN ; MANAGER.
**Cas présents dans le fichier remis** : **7** stagiaires, tous **inactifs** (stages échus) et tous avec un solde CP non nul — 1011 (5.4 ; 0.0), 1012 (0.6 ; 0.0), 1026 (0.9 ; 0.0), 1035 (6.5 ; 0.0), 1061 (10.0 ; 0.0), 1066 (7.1 ; 0.0), 1081 (3.1 ; 0.0). L'avertissement s'applique quel que soit le statut.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme, **quand** il est importé, **alors** le rapport contient **7** avertissements « Stagiaire : soldes du fichier ignorés », dont celui de la ligne 62 (1061) qui cite « CP 10.0 j ; RTT 0.0 j ».
- **Étant donné** cet import, **quand** le RH_ADMIN ouvre la fiche de 1081, **alors** les soldes affichent « Non applicable (stagiaire) ».
**Simplification assumée** : pas de suivi d'un solde de congés de stage (simplification de C. éduc., art. L124-13).

---

## 2. Cas réellement présents dans le fichier remis

Comptage fait ligne par ligne sur `collaborateurs.csv` et vérifié sur `collaborateurs_original_cp1252.csv` (même contenu : Windows-1252, `;`, JJ/MM/AAAA). Date de référence : 30/11/2026.

| # | Cas | Nombre | Matricules | Règle |
|---|---|---|---|---|
| 1 | Format non conforme du fichier remis | 1 fichier, 226 dates | — | RG-GTA-05, 06, 10 |
| 2 | E-mails en double | 2 paires | 1025/**1038**, 1082/**1100** | RG-GTA-13 (D-013) |
| 3 | Contrats échus | **26** (25 importés) | voir RG-GTA-26 | RG-GTA-26 (D-004, D-014) |
| 4 | Managers inactifs | 5 | 1006, 1007, 1035, 1061, 1089 | RG-GTA-24 (D-024) |
| 5 | Subordonnés de managers inactifs | 16 (15 importés, 12 actifs) | voir RG-GTA-24 | RG-GTA-24 |
| 6 | Sans manager | 7 | 1012, 1014, 1015, 1091, 1093, 1094, 1095 | RG-GTA-23 (D-012, D-029) |
| 7 | Freelances (soldes non nuls) | 7 | 1015, 1030, 1034, 1049, 1051, 1062, 1096 | RG-GTA-27 (D-008) |
| 8 | Stagiaires (soldes non nuls, tous échus) | 7 | 1011, 1012, 1026, 1035, 1061, 1066, 1081 | RG-GTA-43 (D-021) |
| 9 | Intitulés de poste mal formés | 23 lignes (22 importées), 14 libellés | voir RG-GTA-41 | RG-GTA-41 (D-034) |
| 10 | Salaires à une seule décimale | **8** (7 importés) | 1053, 1060, 1067, 1071, 1081, 1091, 1093, 1100 | RG-GTA-16 |
| 11 | Catégories | 29 Employé, 32 TAM, 39 Cadre | voir RG-GTA-42 | RG-GTA-42 (D-020) |
| 12 | Stagiaires ou alternants avec un rôle d'encadrement | 5 | 1012, 1035, 1061 (stage) ; 1021, 1065 (alternance) | Non contrôlé (D-018) |
| 13 | Freelances avec un rôle d'encadrement | 2 | 1015 (RH_ADMIN), 1096 (MANAGER) | Non contrôlé (D-018) ; 1015 signalé comme risque (D-033) |
| 14 | Postes de direction en double | 3 PDG, 2 DSI | 1091, 1093, 1095 ; 1014, 1015 | Non contrôlé (D-018) |
| 15 | Durées de contrat au-delà des maximums légaux | 2 CDD, 2 stages | 1007, 1087 ; 1012, 1026 | Non contrôlé (D-018) |
| 16 | Intitulés féminins pour des prénoms masculins | quelques-uns | 1072 notamment | Non contrôlé (D-018) |

**Absent du fichier** (contrôles testés sur des copies modifiées) : identifiant en double, e-mail mal formé, valeur vide, date invalide, valeur inconnue (type, profil, code service), manager inexistant, boucle, CDD sans date de fin, nombre illisible ou hors plage, solde négatif, valeur commençant par `= + - @`, valeur de plus de 255 caractères.

**Cas 12 à 16** : incohérences du fichier fictif, **non contrôlées** à l'import et mentionnées dans les limites du README (D-018). Point de soutenance : un freelance qui encadre (1096) ou exerce un rôle RH_ADMIN (1015) crée un risque de requalification en contrat de travail (C. trav., art. L8221-6).

---

## 3. Compteurs attendus (critère d'acceptation global pour testeur-qa)

### 3.1 Premier import dans une base vide, le 30/11/2026

| Élément | `collaborateurs_original_cp1252.csv` (remis) | `collaborateurs.csv` (conforme) |
|---|---|---|
| Conversion d'encodage | Windows-1252 → UTF-8 | aucune |
| Conversion de séparateur | `;` → `,` | aucune |
| Dates converties | **226** (100 + 100 + 26) | 0 |
| Intitulés de poste corrigés | **22** (23 lignes dans le fichier, moins 1038 rejetée) | **22** |
| Lignes lues | **100** | **100** |
| Lignes importées | **98** : **73 actives**, **25 inactives** | **98** : 73 actives, 25 inactives |
| Lignes rejetées | **2** : ligne 39 (1038) et ligne 101 (1100), e-mail en double | 2 (idem) |
| Lignes en incohérence | **0** | 0 |
| Avertissements | **61**, sur **48** lignes distinctes | 61 sur 48 lignes |
| RH_ADMIN actifs après import | 5 (1014, 1015, 1091, 1093, 1095) | 5 |

**Détail des 61 avertissements** :

| Avertissement | Nombre | Lignes (matricules) |
|---|---|---|
| Contrat échu, importé comme inactif (RG-GTA-26) | 25 | 1006, 1007, 1008, 1011, 1012, 1017, 1019, 1026, 1027, 1035, 1040, 1041, 1050, 1053, 1054, 1059, 1061, 1063, 1066, 1078, 1081, 1082, 1086, 1087, 1089 |
| Manager inactif (RG-GTA-24) | 15 | 1001, 1003, 1005, 1031, 1034, 1036, 1066, 1069, 1071, 1072, 1074, 1086, 1087, 1088, 1090 |
| Aucun manager (RG-GTA-23) | 7 | 1012, 1014, 1015, 1091, 1093, 1094, 1095 |
| Freelance : soldes ignorés (RG-GTA-27) | 7 | 1015, 1030, 1034, 1049, 1051, 1062, 1096 |
| Stagiaire : soldes ignorés (RG-GTA-43) | 7 | 1011, 1012, 1026, 1035, 1061, 1066, 1081 |
| **Total** | **61** | **48 lignes distinctes** (50 lignes importées n'ont aucun avertissement) |

Calcul des 48 lignes : 25 inactifs + 12 subordonnés actifs de managers inactifs + 6 sans manager actifs (1012 déjà compté) + 5 freelances non encore comptés (1015 et 1034 déjà comptés) ; les 7 stagiaires sont tous déjà comptés parmi les inactifs.

**Aucun avertissement** pour : solde négatif, âge, cohérence contractuelle, manager sans profil MANAGER, classification non reconnue, colonne absente ou inconnue.

### 3.2 Réimport du fichier remis par 1091, après pré-chargement du fichier conforme

0 création, 0 mise à jour, **98 sans changement**, 2 rejetées, 0 en incohérence, **61 avertissements** (répétés à l'identique, Q-UX-09), conversions : encodage, séparateur, 226 dates, 22 intitulés. Aucun signalement « modifie votre propre fiche » (rien ne change). 0 collaborateur en base absent du fichier.

---

## 4. Récapitulatif des critères d'acceptation par règle

| Règle | Critère principal (résumé) | Fichier de test |
|---|---|---|
| RG-GTA-01 | Confirmation avant import ; 1004 refusé en appel direct ; 98 collaborateurs pré-chargés | Conforme |
| RG-GTA-02 | `nom` vide ligne 38 → seule cette ligne rejetée ; rejet prioritaire sur l'incohérence | Copies modifiées |
| RG-GTA-03 | Fichier remis → 100 / 98 (73 + 25) / 2 / 0 / 61 avertissements ; 4 conversions | Remis |
| RG-GTA-04 | En-tête seul → « aucun collaborateur » ; 3 lignes vides ignorées | Copies modifiées |
| RG-GTA-05 | « Employé N3 » et « Cybersécurité » bien affichés | Remis |
| RG-GTA-06 | 5 compétences de 1001 bien séparées | Remis |
| RG-GTA-07 | Colonne `email` supprimée → fichier refusé | Copie modifiée |
| RG-GTA-08 | Virgule supprimée ligne 50 → rejet (18 champs) | Copie modifiée |
| RG-GTA-09 | `nom` vide ligne 37 → rejet ; 7 `id_manager` vides acceptés | Copie + conforme |
| RG-GTA-10 | 226 dates converties ; 1001 né le 24/11/1981 | Remis |
| RG-GTA-11 | `2015-13-01`, `31/02/2020` → rejet automatique | Copies modifiées |
| RG-GTA-12 | Second `1042` → rejeté | Copie modifiée |
| RG-GTA-13 | Lignes 39 et 101 rejetées | Conforme |
| RG-GTA-14 | `Interim` → incohérence ; validé en CDI | Copie modifiée |
| RG-GTA-15 | `FIN` → incohérence (97 / 2 / 1) | Copie modifiée |
| RG-GTA-16 | 1053 à 1 347,70 € ; 1091 à 5 850,40 € | Conforme |
| RG-GTA-17 | `treize` → rejet | Copie modifiée |
| RG-GTA-18 | Taux `80` → incohérence + proposition 0,8 ; salaire `0` → incohérence ; solde `-2.0` → avertissement visible des 3 rôles | Copies modifiées |
| RG-GTA-19 | Fin avant embauche (1054) → rejet | Copie modifiée |
| RG-GTA-20 | 1077 née en 2005 → avertissement | Copie modifiée |
| RG-GTA-21 | CDD 1054 sans date de fin → avertissement | Copie modifiée |
| RG-GTA-22 | Manager `9999` → incohérence, validé « sans manager » ; boucle 1094/1002 → avertissement | Copies modifiées |
| RG-GTA-23 | 7 avertissements « Aucun manager » | Conforme |
| RG-GTA-24 | 15 avertissements « Manager inactif » ; fiche de 1001 sans lien vers 1006 | Conforme |
| RG-GTA-25 | 1002 passé COLLABORATEUR → 5 avertissements | Copie modifiée |
| RG-GTA-26 | 25 inactifs, 73 actifs ; bascule sans réimport le 04/01/2027 | Conforme + copie |
| RG-GTA-27 | 7 avertissements freelance ; « Non applicable » pour 1062 | Conforme |
| RG-GTA-28 | Réimport → 98 sans changement ; solde de 1004 non écrasé | Conforme puis remis |
| RG-GTA-29 | Connexion de 1004 ; refus de 1006 ; mot de passe de démo présent **uniquement** dans le README | Conforme + dépôt |
| RG-GTA-30 | Historique des imports consultable, fichier non conservé | Remis |
| RG-GTA-31 | 1097 en `FIN` → hors liste, sans compte ; écran refusé à 1094 | Copie modifiée |
| RG-GTA-32 | Validation FIN → COMPTA par 1093 tracée ; rejet manuel tracé | Copie modifiée |
| RG-GTA-33 | 2 rejets automatiques dans l'historique ; date de naissance masquée | Conforme + copie |
| RG-GTA-34 | Réimport corrigé → entrée clôturée « Remplacée » ; fiche 1042 inchangée | Copies modifiées |
| RG-GTA-35 | 1024 en incohérence → 6 subordonnés importés, 67 avertissements | Copie modifiée |
| RG-GTA-36 | `=1+1` → rejet ; `-2.0` dans un solde → pas de rejet | Copies modifiées |
| RG-GTA-37 | 256 caractères → rejet ; 255 → accepté | Copies modifiées |
| RG-GTA-38 | 1,2 Mo → refusé ; 5 001 lignes → refusé | Fichiers de test |
| RG-GTA-39 | 5 RH_ADMIN actifs passés MANAGER → import refusé | Copie modifiée |
| RG-GTA-40 | 1091 modifie son salaire → signalé et tracé, sans la valeur | Copie modifiée |
| RG-GTA-41 | 22 intitulés corrigés ; « Cheffe d'entrepôt » inchangé ; 4 directeurs commerciaux regroupés | Remis |
| RG-GTA-42 | 27 Employé, 32 TAM, 39 Cadre ; « Agent de maîtrise » → Non déterminée | Conforme + copie |
| RG-GTA-43 | 7 avertissements stagiaire ; « Non applicable » pour 1081 | Conforme |

Les copies modifiées sont créées par testeur-qa dans `docs/recette/` ; le fichier remis ne doit jamais être modifié.

---

## 5. Simplifications et écarts assumés (import)

Reprises dans `docs/regles/simplifications.md`, pour le README et le rapport final.

| # | Simplification ou écart | Référence | Règle |
|---|---|---|---|
| S-IMP-01 | Fichier hors format **converti** au lieu d'être rejeté. **Écart au §4.2** (« 01/09/2015 »). | D-002 | RG-GTA-05, 06, 10 |
| S-IMP-02 | Seuls UTF-8 et Windows-1252 reconnus ; double encodage non réparé. | CDC §4.2 | RG-GTA-05 |
| S-IMP-03 | Seuls AAAA-MM-JJ et JJ/MM/AAAA reconnus ; jamais MM/JJ. | D-002 | RG-GTA-10 |
| S-IMP-04 | Statut actif/inactif calculé chaque jour à partir des seules dates du contrat. | D-004, D-014 | RG-GTA-26 |
| S-IMP-05 | Soldes CP et RTT repris tels quels pour les salariés (pas de recalcul de l'acquisition). | C. trav., art. L3141-3 (simplifié) | RG-GTA-17, 18 |
| S-IMP-06 | Freelances présents dans le SIRH avec manager et rôle ; soldes ignorés ; absences « Autre » seulement. | D-008, D-019 ; C. trav., art. L8221-6 | RG-GTA-27 |
| S-IMP-07 | Aucun contrôle des durées légales (CDD, stage) ni des exceptions à l'âge minimal. | D-018 ; C. trav., art. L1242-8, L1242-8-1, L4153-1, L6222-1 ; C. éduc., art. L124-5 | RG-GTA-20, 21 |
| S-IMP-08 | `niveau_classification` reste un texte libre ; la catégorie est déduite par une table fixe de 9 libellés. | D-020 ; C. trav., art. L1221-19 | RG-GTA-42 |
| S-IMP-09 | Liste fixe de 9 codes service, non paramétrable. | D-005 | RG-GTA-15 |
| S-IMP-10 | Mot de passe de démo commun, dans le README seulement, non modifiable. | CDC §4 ; D-026 | RG-GTA-29 |
| S-IMP-11 | Contrôle de forme de l'e-mail uniquement. | — | RG-GTA-13 |
| S-IMP-12 | **Écart au §4.2** : valeurs inconnues (type de contrat, profil, code service), manager inexistant, taux et salaire impossibles → **ligne en incohérence**, décision manuelle d'un RH_ADMIN, au lieu du rejet automatique ou de l'avertissement prévus. | D-016, D-022, D-025, D-028 | RG-GTA-31, 32 |
| S-IMP-13 | **Écart à D-003** : 14 intitulés mal formés corrigés à l'import (liste fermée) ; le fichier conforme n'est pas modifié. | D-034 | RG-GTA-41 |
| S-IMP-14 | Stagiaires sans CP ni RTT ; congés de la convention posés en « Autre », sans solde. | D-021 ; C. éduc., art. L124-13 | RG-GTA-43 |
| S-IMP-15 | Incohérences du fichier fictif non contrôlées (3 PDG, stagiaires managers, durées de contrat, genre des intitulés). | D-018 | Section 2 |
| S-IMP-16 | 1100 (alternante active) non importée à cause de son e-mail en double. | D-013 | RG-GTA-13 |
| S-IMP-17 | Limites techniques : 255 caractères par valeur, 1 Mo et 5 000 lignes par fichier. | D-026 | RG-GTA-37, 38 |

---

## 6. Propositions et questions de la version précédente : toutes tranchées

| Question de la version précédente | Décision |
|---|---|
| Q-01 — Collaborateurs sans manager | **Tranchée** → D-012, D-023, D-029, D-030 (RH_ADMIN désigné par code service, délégation à un RH_ADMIN actif). Table « code service → RH_ADMIN » **reportée à la spécification des absences**. |
| Q-02 — Stagiaires | **Tranchée** → D-021 (option A) : RG-GTA-43. |
| Q-03 — Contrats échus | **Tranchée** → D-024, D-032 (options A / A / exclusion) : RG-GTA-24, 26, 29. |
| Nouvelle question 1 — E-mails en double | **Tranchée** → D-013 (option A, rejet). |
| Nouvelle question 2 — Date de référence du statut | **Tranchée** → D-014 (recalcul quotidien). |
| Nouvelle question 3 — Réimport | **Tranchée** → D-015 (option A). |
| Nouvelle question 4 — 26 contrats échus | **Tranchée** → D-004 corrigée. |
| Nouvelle question 5 — Code service inconnu | **Tranchée autrement** → D-016 (incohérence, ni rejet ni avertissement). |
| Nouvelle question 6 — Contrôles de plage | **Tranchée autrement** → D-022, D-028 (incohérence pour taux et salaire, avertissement pour solde négatif, D-017). |
| Nouvelle question 7 — Incohérences du fichier fictif | **Tranchée** → D-018 (non contrôlées). |
| Nouvelle question 8 — Absences d'un freelance | **Tranchée** → D-019 (« Autre » uniquement). |
| Nouvelle question 9 — Catégorie de classification | **Tranchée** → D-020 : RG-GTA-42. |
| Q-05 — Intitulés mal formés | **Tranchée** → D-034 : RG-GTA-41. |

---

## 7. Questions R-01 à R-08 : toutes tranchées

Aucune question ouverte ne reste sur l'import. La spécification complète a été validée par l'équipe le 17/11/2026 (D-039).

| N° | Question | Options proposées | Décision de l'équipe |
|---|---|---|---|
| **R-01** | **Correction factuelle de D-034** : la liste de 14 correspondances aboutit à **11** intitulés corrigés distincts, et non 10 (commercial(e), général(e), achats, juridique, marketing, contrôleur, développeur, préparateur, administrateur, coordinateur, acheteur). | A. Corriger D-034 en « 23 lignes → 11 intitulés ». B. Laisser. | **Tranchée → option A** : D-034 corrigée (« 23 lignes → 11 intitulés »). |
| **R-02** | **Signe moins et QR-05** : rejeter toute valeur commençant par `-` rejetterait aussi un solde négatif `-2.0`, ce qui contredit D-017 (avertissement). | A. Contrôle limité aux **colonnes texte**. B. Contrôle sur toutes les colonnes. | **Tranchée → option A** : D-037, point 9 (RG-GTA-36). |
| **R-03** | **Subordonné d'un manager en incohérence** (RG-GTA-35). | A. Subordonné importé, traité « sans manager » pendant l'attente. B. Incohérence en cascade. | **Tranchée → option A** : D-036, point 7 (RG-GTA-35). |
| **R-04** | **Taux saisi avec le symbole %** (« 80% »). | A. Symbole retiré, incohérence avec proposition (comme D-028). B. Rejet automatique. | **Tranchée → option A** : D-037, point 10 (RG-GTA-17, 18). |
| **R-05** | **RH_ADMIN et sa propre ligne en incohérence** : peut-il la valider lui-même ? | A. Oui, signalé et tracé. B. Non, un autre RH_ADMIN décide. | **Tranchée → option B** : D-036, point 1 (RG-GTA-32, point 6). |
| **R-06** | **Table de correspondance des catégories** (RG-GTA-42). | A. Valider la table telle quelle. B. La modifier. | **Tranchée → option A** : D-037, point 11 (27 Employé, 32 TAM, 39 Cadre sur 98 importés). |
| **R-07** | **Les 4 questions de rgpd-securite sur le circuit d'incohérence** : (1) valeur inconnue jamais validée telle quelle ; (2) toute la ligne en attente pour un collaborateur déjà en base ; (3) la ligne la plus récente remplace celle en attente ; (4) seules les colonnes en cause sont corrigeables. | A. Valider ces 4 réponses. B. Revoir point par point. | **Tranchée → option A** : D-036, points 2 à 5 (RG-GTA-32, 34). |
| **R-08** | **Autres détails du circuit** : durée d'attente (RG-GTA-31), commentaire ou motif (RG-GTA-32), historique sans nom ni prénom (RG-GTA-33). | A. Valider, avec un motif **obligatoire** en cas de rejet manuel. B. Commentaire facultatif partout. | **Tranchée → option A** : D-036, point 6 (motif obligatoire dans une liste courte, commentaire facultatif de 255 caractères au maximum) ; durée d'attente : D-038, point 13 ; reste validé par D-039. |

---

## Alignement strict sur le CDC §4.2 (D-131) — 29/11/2026

### RG-GTA-145 — Séparateur : virgule uniquement
**Statut** : Proposée
**Validation** : principe validé le 29/11/2026 (D-131) ; détail à valider
**Source** : CDC §4 (« Séparateur : Virgule ( , ) »), §4.2 (« Colonnes obligatoires présentes → Import refusé, message explicite ») ; D-131.
**Règle** :
1. Le fichier est **toujours** lu avec la virgule comme séparateur. Aucune détection ni conversion du point-virgule ; aucune conversion de virgule décimale.
2. Si l'en-tête ainsi lu ne contient pas les colonnes obligatoires (RG-GTA-07), le fichier est **refusé** et rien n'est enregistré.
3. Quand l'en-tête lu forme une seule colonne qui contient des `;`, le message précise : « Import refusé : colonnes obligatoires introuvables. Le fichier doit être séparé par des virgules (format attendu au §4 du cahier des charges). »
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Le `|` de `competences_cles` n'est pas un séparateur.
- Une valeur qui contient une virgule doit être entre guillemets (inchangé).
**Critères d'acceptation** :
- **Étant donné** le fichier d'origine `collaborateurs_original_cp1252.csv`, **quand** le RH_ADMIN 1091 l'importe, **alors** « Import refusé : colonnes obligatoires introuvables. Le fichier doit être séparé par des virgules… » **et** aucun collaborateur n'est créé ni modifié.
- **Étant donné** le fichier conforme `collaborateurs.csv`, **quand** il est importé, **alors** le résultat est inchangé (98 importées, 2 rejetées, D-013).
**Simplification assumée** : aucune.

### RG-GTA-146 — Dates : format AAAA-MM-JJ uniquement
**Statut** : Proposée
**Validation** : principe validé le 29/11/2026 (D-131) ; détail à valider
**Source** : CDC §4.1 (« YYYY-MM-DD »), §4.2 (« Format de date valide : 2015-13-01, 01/09/2015 → Ligne rejetée avec la valeur fautive ») ; D-131.
**Règle** : pour `date_naissance`, `date_embauche`, `date_fin_contrat` :
1. Seul **AAAA-MM-JJ** est accepté (date réelle du calendrier, RG-GTA-11).
2. Toute autre écriture (dont **JJ/MM/AAAA**) → la **ligne est rejetée** ; le rapport indique la ligne, la colonne, la **valeur fautive** et la raison « Format attendu : AAAA-MM-JJ ». Les autres lignes sont importées.
3. Le compteur « dates converties » disparaît du rapport.
4. `date_fin_contrat` vide → ni anomalie ni rejet (inchangé).
**Rôles concernés** : RH_ADMIN.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où `date_embauche` de 1004 vaut `01/10/2007`, **quand** 1091 l'importe, **alors** la ligne de 1004 est rejetée avec « date_embauche : « 01/10/2007 » — Format attendu : AAAA-MM-JJ » **et** les autres lignes sont importées.
- **Étant donné** `B02-date-embauche-2015-13-01.csv`, **quand** il est importé, **alors** la ligne est rejetée avec la valeur « 2015-13-01 » (inchangé).
**Simplification assumée** : aucune.

> RG-GTA-05 (décodage de l'encodage) est **conservée** : elle correspond à la « lecture forcée » du §4.2 (accents correctement affichés).

### RG-GTA-147 — Type de contrat et profil d'accès inconnus : ligne rejetée
**Statut** : Validée
**Validation** : 29/11/2026 (D-137, Elsa PAYAN)
**Source** : CDC §4.2 (« Valeurs d'énumération : type_contrat = Interim → Ligne rejetée, valeurs autorisées rappelées ») ; D-137.
**Règle** : `type_contrat` ∉ { CDI, CDD, Alternance, Stage, Freelance } ou `profil_acces` ∉ { RH_ADMIN, MANAGER, COLLABORATEUR } (après normalisation RG-GTA-16) → la **ligne est rejetée** ; le rapport indique ligne, colonne, valeur et « Valeurs autorisées : … ». Les autres lignes sont importées. Aucune mise en incohérence.
**Rôles concernés** : RH_ADMIN.
**Critères d'acceptation** :
- **Étant donné** `C01-interim-1042.csv`, **quand** 1091 l'importe, **alors** la ligne de 1042 est **rejetée** avec « type_contrat « Interim » — Valeurs autorisées : CDI, CDD, Alternance, Stage, Freelance » **et** aucune incohérence n'est créée.
**Simplification assumée** : aucune.

### RG-GTA-148 — Manager inexistant : avertissement, import sans manager
**Statut** : Validée
**Validation** : 29/11/2026 (D-137, Elsa PAYAN)
**Source** : CDC §4.2 (« Cohérence hiérarchique : id_manager = 9999 → Avertissement, collaborateur importé sans manager ») ; D-137.
**Règle** : un `id_manager` renseigné qui ne correspond à aucun collaborateur (fichier hors lignes rejetées, ou base) → la ligne est **importée sans manager** avec l'avertissement « Manager 9999 introuvable : collaborateur importé sans manager ». Le cas d'un manager lui-même **en incohérence** (RG-GTA-35, cas non prévu par le CDC) est inchangé. Points 3 et 4 de RG-GTA-22 (soi-même, boucle) inchangés.
**Rôles concernés** : RH_ADMIN.
**Critères d'acceptation** :
- **Étant donné** `C05-manager-9999-1001.csv`, **quand** 1091 l'importe, **alors** 1001 est **importée sans manager** **et** le rapport affiche l'avertissement pour sa ligne ; aucune incohérence n'est créée.
**Simplification assumée** : aucune.
