# Règles de gestion — Rectifications D-053 : corriger les avertissements, vues multiples, recherche, export Excel

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Version** : 18/11/2026.
> **Statut du document** : **Proposée**. Rien n'est codé avant validation humaine (circuit CLAUDE.md §7, étape 4 ; D-053). Toutes les règles ci-dessous portent le statut « Proposée » ; seule l'équipe peut les passer en « Validée ».
> **Sources** : CDC §4.2, §5.1, §5.4, §11 ; décisions D-006, D-014, D-015, D-016, D-017, D-021, D-024, D-026, D-027, D-029, D-031, D-032, D-034, D-036, D-037, D-038, D-042, D-049, D-052, D-053 ; règles `docs/regles/import-csv.md` (RG-GTA-01 à 43) et `docs/regles/gta.md` (RG-GTA-50 à 87) ; RGPD art. 5 §1 c (minimisation) et art. 32 (sécurité), règles simplifiées.
> **Mise à jour du 18/11/2026 (D-057, D-059, D-060)** : RG-GTA-100 à 103, 105 et 106 alignées sur la maquette validée ; **RG-GTA-44 à 49 écrites** (liste et fiche collaborateur, partie E en fin de fichier). Les numéros 44 à 49, annoncés « réservés » dans `gta.md`, sont donc pris par ce fichier.
> **Numérotation** : les règles continuent après RG-GTA-87 : **RG-GTA-88 à RG-GTA-109**, plus **RG-GTA-44 à 49** (partie E). Attention : `process-par-module.md` (§1d) annonçait que le tableau de bord manager prendrait les numéros « à partir de RG-GTA-88 ». Ce lot les a pris en premier ; **le tableau de bord prendra donc les numéros à partir de RG-GTA-114** (RG-GTA-110 à 113 : compléments de la partie A, ajoutés le 18/11/2026 ; à corriger dans `process-par-module.md` par l'orchestrateur).
> **Date de référence des exemples** : import réalisé le lundi 30/11/2026 ; consultations et exports du mardi 15/12/2026. « Fichier conforme » = `docs/donnees/collaborateurs.csv` ; « copie » = ce fichier modifié pour le test.

## Ce qu'il faut retenir (pour toute l'équipe)

1. **(a) Corriger un avertissement** : seuls **5 avertissements** « de donnée » sont corrigeables (âge à l'embauche, CDD ou stage sans date de fin, CDI avec date de fin, manager = soi-même, boucle hiérarchique). Les autres sont de l'**information** (« aucun manager », « manager inactif », soldes ignorés des freelances…) : il n'y a rien à corriger. Le RH_ADMIN ne modifie **que les colonnes en cause** ; la fiche est **recontrôlée avec les mêmes règles que l'import** ; une correction invalide est **refusée** (on ne supprime jamais une personne déjà importée). Le rapport d'import **n'est jamais réécrit** : l'avertissement est simplement marqué « Corrigé ». **Point de vigilance** : au réimport, **le fichier l'emporte** (D-015, D-027) ; il faut donc aussi corriger le fichier source.
2. **(b) Vues multiples** : un COLLABORATEUR a **1 vue**, un MANAGER **2** (manager + collaborateur), un RH_ADMIN **2 ou 3** (RH + collaborateur, et manager seulement s'il a vraiment une équipe). La vue de départ est la plus « haute ». **La vue active limite les droits réels** : en vue collaborateur, même un RH_ADMIN ne voit que **sa** fiche. Le contrôle est fait par le serveur.
3. **(c) Recherche depuis l'accueil** : même moteur que les listes (début de mot, sans tenir compte des majuscules ni des accents) sur **nom, prénom, poste, identifiant** et, **pour le RH_ADMIN seulement, e-mail (avant le @)**. **2 caractères minimum, 50 au maximum.** Périmètre : **toute l'entreprise** pour un RH_ADMIN en vue RH, **toute la ligne hiérarchique** (D-006) pour un manager. Un clic sur un résultat ouvre **uniquement la fiche** (D-057). Message unique « Aucun résultat. ». Aucun résultat hors périmètre, aucune donnée sensible dans les résultats.
4. **(d) Export Excel** : le fichier reprend **ce que la personne voit** (filtres, colonnes affichées, toutes les pages), sans jamais dépasser ses droits. **Salaire et date de naissance sont toujours exclus**, ainsi que tout ce qui touche à la Maladie. Nom du fichier : `sirh_collaborateurs_2026-12-15_14h30.xlsx`. Chaque export est tracé (qui, quoi, combien de lignes, jamais le contenu).

## Sommaire des règles

| N° | Objet | Statut |
|---|---|---|
| **(a) Corriger les avertissements d'un rapport d'import** | | |
| RG-GTA-88 | Quels avertissements sont corrigeables | Proposée |
| RG-GTA-89 | Champs modifiables et valeurs autorisées | Proposée |
| RG-GTA-90 | Recontrôle de la ligne avec les règles de l'import | Proposée |
| RG-GTA-91 | Qui corrige, trace et concurrence | Proposée |
| RG-GTA-92 | Devenir du rapport d'import | Proposée |
| RG-GTA-93 | Correction et réimport | Proposée |
| RG-GTA-94 | Cohérence avec rejets et incohérences | Proposée |
| RG-GTA-110 | « Confirmer sans modifier » : avertissements concernés, propre fiche, compteur « vérifiés » | Proposée |
| RG-GTA-111 | Rapport de plus de 6 mois : correction et confirmation refusées | Proposée |
| RG-GTA-112 | Refus « fiche modifiée depuis l'ouverture » | Proposée |
| RG-GTA-113 | Motif de la correction (obligatoire pour le manager, facultatif sinon) | Proposée |
| **(b) Vues multiples** | | |
| RG-GTA-95 | Vues disponibles selon le profil | Proposée |
| RG-GTA-96 | Ce que montre chaque vue | Proposée |
| RG-GTA-97 | Vue par défaut et changement de vue | Proposée |
| RG-GTA-98 | La vue active plafonne les droits (contrôle serveur) | Proposée |
| RG-GTA-99 | Changement de situation pendant la session | Proposée |
| **(c) Recherche depuis l'accueil** | | |
| RG-GTA-100 | Périmètre de la recherche | Proposée |
| RG-GTA-101 | Champs recherchés et mode de correspondance | Proposée |
| RG-GTA-102 | Résultats affichés | Proposée |
| RG-GTA-103 | Ouverture d'un résultat : la fiche Profil uniquement (réécrite, D-057) | Proposée |
| **(d) Export Excel des tableaux** | | |
| RG-GTA-104 | Tableaux exportables et qui peut exporter | Proposée |
| RG-GTA-105 | Contenu de l'export : filtres, colonnes, lignes | Proposée |
| RG-GTA-106 | Colonnes et données exclues | Proposée |
| RG-GTA-107 | Sécurité du contenu et formats | Proposée |
| RG-GTA-108 | Nom du fichier | Proposée |
| RG-GTA-109 | Traçabilité de l'export | Proposée |
| **(e) Liste et fiche collaborateur (partie E, fin du fichier)** | | |
| RG-GTA-44 | Liste : colonnes autorisées et colonnes par défaut selon le rôle | Proposée |
| RG-GTA-45 | Liste : tri A→Z, 25 lignes par page, filtres | Proposée |
| RG-GTA-46 | Liste : statut inactif et périmètre | Proposée |
| RG-GTA-47 | Fiche : blocs et champs visibles selon le rôle | Proposée |
| RG-GTA-48 | Fiche : salaire et date de naissance masqués, bouton « Afficher » | Proposée |
| RG-GTA-49 | Fiche : lien vers le manager et accès refusé | Proposée |

---

# PARTIE A — Corriger les avertissements d'un rapport d'import

> **Idée directrice** : un avertissement dit « la ligne a été importée, mais elle est peut-être fausse ». Corriger un avertissement, c'est modifier la **fiche déjà importée**, après coup, sans repasser par le fichier. C'est différent d'une **incohérence** (RG-GTA-31 et 32), où la ligne n'est **pas encore importée** et attend une décision. Les deux circuits restent séparés (RG-GTA-94).

### RG-GTA-88 — Quels avertissements sont corrigeables
**Statut** : Proposée
**Validation** : non validée (question QRA-01)
**Source** : CDC §4.2 ; D-053 (a) ; RG-GTA-07, 18, 20 à 28, 35, 40, 43.
**Règle** :
1. Une action **« Corriger »** n'existe que pour les **5 avertissements ci-dessous**, quand la fiche concernée existe en base (ligne importée, ou ligne validée après incohérence) :

| Avertissement (règle d'origine) | Colonnes en cause |
|---|---|
| Âge à l'embauche inférieur à 16 ans (RG-GTA-20) | `date_naissance`, `date_embauche` |
| CDD ou Stage sans date de fin de contrat (RG-GTA-21, point 1) | `date_fin_contrat` |
| CDI, Alternance ou Freelance avec une date de fin de contrat (RG-GTA-21, point 2) | `date_fin_contrat` |
| Manager = soi-même, importé sans manager (RG-GTA-22, point 3) | `id_manager` |
| Boucle hiérarchique détectée (RG-GTA-22, point 4) | `id_manager` |

2. **Tous les autres avertissements sont de l'information**, sans action « Corriger » (étiquette « Information ») : colonne facultative absente ou inconnue (RG-GTA-07, concerne le fichier et non une personne), aucun manager (RG-GTA-23), manager inactif (RG-GTA-24), manager sans profil MANAGER (RG-GTA-25), contrat échu importé comme inactif (RG-GTA-26), soldes ignorés d'un freelance (RG-GTA-27) ou d'un stagiaire (RG-GTA-43), solde du fichier différent du solde en base (RG-GTA-28), import qui modifie votre propre fiche (RG-GTA-40), manager en attente de décision (RG-GTA-35), **solde négatif** (RG-GTA-18, voir QRA-01).
   *Pourquoi* : soit la situation est **normale** (le DG 1094 n'a pas de manager), soit la correction relève d'une **autre personne** ou d'un **autre acte** (changer le profil du manager, changer l'organisation, régulariser un solde), qui ne doit pas se faire par une retouche de la ligne importée.
3. Une **conversion** (encodage, séparateur, dates, intitulés de poste) n'est pas un avertissement : elle n'est pas corrigeable.
4. Un avertissement n'est corrigeable que **s'il porte encore sur l'état actuel de la fiche**. Si une correction ou un réimport l'a déjà fait disparaître, l'action affiche « Cet avertissement ne concerne plus la fiche actuelle ».
5. Les lignes **rejetées** et les lignes **en attente d'incohérence** n'ont pas de fiche : aucune correction possible (RG-GTA-94).
**Rôles concernés** : RH_ADMIN actif uniquement ; MANAGER et COLLABORATEUR : aucun accès au rapport.
**Cas limites** :
- Un avertissement ancien, issu d'un rapport d'il y a deux mois, dont la fiche a été retouchée depuis → point 4.
- Fiche **inactive** (contrat échu) avec un avertissement corrigeable → corrigeable, car seul le RH_ADMIN voit les inactifs (D-024).
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où la `date_naissance` de 1077 vaut `2005-03-25`, importée le 30/11/2026 par 1091, **quand** 1091 ouvre le rapport, **alors** la ligne 78 (1077) affiche « Âge à l'embauche inférieur à 16 ans » avec l'action « Corriger », **et** l'avertissement « Freelance : soldes du fichier ignorés » de la ligne 97 (1096) affiche « Information » sans action « Corriger ».
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** 1091 regarde les avertissements « Manager inactif » (ex. ligne 2, 1001) et « Aucun manager » (ex. ligne 95, 1094), **alors** aucun n'a d'action « Corriger ».
- **Étant donné** le même rapport, **quand** le COLLABORATEUR 1004 appelle directement le service de correction, **alors** l'accès est refusé et aucune fiche n'est modifiée.
**Simplification assumée** : liste fermée de 5 avertissements, non paramétrable (S-RX-01).

### RG-GTA-89 — Champs modifiables et valeurs autorisées
**Statut** : Proposée
**Source** : D-036 point 5 (seules les colonnes en cause sont corrigeables) ; RG-GTA-10, 11, 19, 22, 32 point 8.
**Règle** :
1. Le RH_ADMIN ne peut modifier **que les colonnes en cause** de l'avertissement (tableau de RG-GTA-88). Toutes les autres informations de la fiche s'affichent en **lecture seule**. Un appel direct qui tente de modifier une autre colonne (nom, e-mail, salaire, taux, type de contrat, code service, profil d'accès, soldes) est **refusé** : « Champ non modifiable ».
2. **Dates** : une vraie date du calendrier, choisie dans un sélecteur de date. Pour « CDD ou Stage sans date de fin », la date de fin est **obligatoire** (la laisser vide ne corrige rien). Pour « CDI, Alternance ou Freelance avec date de fin », la date peut être **supprimée** ou changée.
3. **Manager** : le RH_ADMIN choisit dans une liste limitée aux collaborateurs **actifs** de profil **MANAGER ou RH_ADMIN**, ou « Sans manager ». Sont exclus de la liste : la personne elle-même et **toute personne de sa propre ligne hiérarchique** (elle créerait une boucle). La liste évite ainsi de fabriquer de nouveaux avertissements (manager inactif, manager sans profil MANAGER).
4. Le **type de contrat n'est jamais modifiable** par ce circuit : il commande les soldes (D-008, D-021), les types d'absence (D-019) et le statut (RG-GTA-26). Corriger un type, c'est un autre acte (réimport).
5. La date de naissance est **masquée par défaut** dans l'écran de correction, avec un bouton « Afficher » (D-038, point 12).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Boucle : pour 1094, la liste exclut presque toute l'entreprise (tous ses subordonnés directs et indirects) ; restent « Sans manager » et les RH_ADMIN hors de sa ligne (1014, 1091, 1093, 1095…).
- Un manager choisi dont le contrat échoit demain reste proposé aujourd'hui (le statut se calcule au jour J).
**Critères d'acceptation** :
- **Étant donné** l'avertissement de 1077 (naissance `2005-03-25`), **quand** 1091 clique sur « Corriger », **alors** seules la date de naissance et la date d'embauche sont modifiables **et** la date de naissance est masquée jusqu'au clic sur « Afficher ».
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1054 (CDD) est vidée, **quand** 1091 clique sur « Corriger », **alors** seul le champ « Date de fin de contrat » est modifiable **et** valider avec un champ vide est refusé (« Une date de fin est obligatoire pour un CDD »).
- **Étant donné** une copie du fichier conforme où l'`id_manager` de 1004 vaut `1004`, **quand** 1091 ouvre la liste des managers, **alors** elle contient 1002 et « Sans manager » **et ne contient ni 1004 ni 1006** (inactif).
- **Étant donné** la même situation, **quand** un appel direct tente de modifier le `salaire_brut_mensuel` de 1004, **alors** la réponse est « Champ non modifiable » et le salaire reste inchangé.
**Simplification assumée** : pas de modification libre de fiche (module D hors périmètre).

### RG-GTA-90 — Recontrôle de la ligne avec les règles de l'import
**Statut** : Proposée
**Source** : D-016 ; RG-GTA-02, 10, 11, 19, 20, 21, 22, 26, 29, 32 point 2, 36, 37, 39, 81.
**Règle** : avant d'enregistrer, le serveur reconstitue la fiche **telle qu'elle serait** avec la correction et lui applique **les mêmes contrôles que l'import**, sur l'état actuel de la base. Résultat :
1. **Anomalie de rejet automatique** (date invalide, fin de contrat antérieure à l'embauche RG-GTA-19, valeur interdite RG-GTA-36, valeur trop longue RG-GTA-37) → **correction refusée**, message en français, **fiche inchangée**. La personne n'est **jamais rejetée ni supprimée** : elle est déjà importée.
2. **Anomalie d'incohérence** (manager inexistant, etc.) → correction **refusée** de la même façon (la liste de RG-GTA-89 l'empêche déjà ; le serveur revérifie).
3. **Zéro RH_ADMIN actif** après la correction (RG-GTA-39) → refusée.
4. La correction passe, l'avertissement **disparaît** → il est marqué « Corrigé » (RG-GTA-92).
5. La correction passe, **le même avertissement subsiste** (ex. nouvelle date de naissance donnant encore moins de 16 ans) → la valeur est enregistrée, l'avertissement reste « À corriger ».
6. La correction passe, un **nouvel avertissement** apparaît → la valeur est enregistrée et le nouvel avertissement s'ajoute au rapport avec la mention « Issu d'une correction ».
7. **Effets recalculés** comme à l'import : statut actif/inactif (RG-GTA-26), compte de connexion activé ou désactivé (RG-GTA-29, point 4), valideur des demandes en attente (RG-GTA-81). Si le **statut change**, une fenêtre de confirmation le dit avant d'enregistrer.
8. La correction est **tout ou rien** : si un contrôle échoue, rien n'est enregistré.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Correction qui rend inactive une personne ayant des demandes d'absence « En attente » → ces demandes passent « Annulée » au recalcul (RG-GTA-82).
- Correction de l'`id_manager` d'une personne qui a une demande en attente → la demande change de valideur immédiatement (RG-GTA-81).
**Critères d'acceptation** :
- **Étant donné** la copie où la `date_fin_contrat` de 1054 est vidée (1054 importé actif le 30/11/2026), **quand** 1091 saisit `2027-03-31`, **alors** la correction est enregistrée, 1054 reste actif **et** l'avertissement « CDD sans date de fin de contrat » est marqué « Corrigé ».
- **Étant donné** la même situation, **quand** 1091 saisit `2026-10-31`, **alors** une fenêtre indique « Cette correction rendra 1054 inactif (contrat échu le 31/10/2026) et désactivera son compte », et, après confirmation, `s.guerin@entreprise.fr` ne peut plus se connecter (« Votre compte est inactif. Contactez le service RH. »).
- **Étant donné** la même situation, **quand** 1091 saisit `2025-04-30` (embauche le 01/05/2025), **alors** la correction est refusée (« La date de fin de contrat est antérieure à la date d'embauche »), la fiche de 1054 est inchangée **et** 1054 reste dans la liste.
- **Étant donné** la copie où la `date_naissance` de 1077 vaut `2005-03-25`, **quand** 1091 saisit `2007-03-25`, **alors** la valeur est enregistrée **et** l'avertissement « Âge à l'embauche inférieur à 16 ans » reste « À corriger ».
**Simplification assumée** : aucune.

### RG-GTA-91 — Qui corrige, trace et concurrence
**Statut** : Proposée
**Source** : D-031 ; D-033 ; D-036 points 1 et 8 ; D-038 ; RG-GTA-32 points 4 et 6, RG-GTA-33.
**Règle** :
1. **Tout RH_ADMIN actif** peut corriger (comme pour les incohérences, D-036 point 8 : la désignation par code service ne s'applique pas).
2. Un RH_ADMIN **ne corrige pas un avertissement qui concerne sa propre fiche** : « Tu ne peux pas corriger ta propre fiche : demande à un autre RH_ADMIN. » (séparation des tâches, D-031 et D-036 point 1). Bouton absent **et** refus du serveur.
3. Chaque correction est **tracée** dans l'historique (page à onglets de D-052 point 4), non modifiable : date et heure, auteur, identifiant de la fiche (**jamais le nom ni le prénom**), avertissement, colonne, **valeur d'origine → nouvelle valeur**, commentaire facultatif (255 caractères au maximum). Pour `date_naissance` et `salaire_brut_mensuel`, les valeurs sont « valeur masquée » (D-026 QR-02). Type d'entrée : « Avertissement corrigé ».
4. **Conservation** : comme l'historique des rejets (RG-GTA-33) : aucune purge pendant le projet ; en production 1 an (D-033).
5. **Concurrence** : si deux RH_ADMIN corrigent le même avertissement, la **première** correction enregistrée l'emporte ; le second reçoit « Cet avertissement a déjà été corrigé par … le … ».
**Rôles concernés** : RH_ADMIN (corrige et consulte la trace) ; MANAGER et COLLABORATEUR : aucun accès.
**Cas limites** :
- Un seul RH_ADMIN actif, concerné par l'avertissement → la correction est impossible (message : « Aucun autre RH_ADMIN actif ne peut traiter cette fiche »). C'est une limite assumée.
- Correction **sans changement de valeur** (même date ressaisie) → refusée « Aucune modification ».
**Critères d'acceptation** :
- **Étant donné** la copie où la `date_naissance` de 1077 vaut `2005-03-25`, **quand** 1091 saisit `1997-03-25` le 30/11/2026 à 10 h 40, **alors** l'historique contient « Avertissement corrigé — 1077 — Date de naissance : valeur masquée → valeur masquée — par 1091 — 30/11/2026 10:40 » **sans** nom ni prénom.
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1091 (CDI) vaut `2030-12-31`, **quand** 1091 tente de corriger l'avertissement « Date de fin renseignée pour un CDI » de sa propre fiche, **alors** le bouton est absent **et** un appel direct est refusé avec « Tu ne peux pas corriger ta propre fiche… » ; **quand** 1093 le fait, **alors** la correction aboutit.
- **Étant donné** que 1091 et 1093 ont ouvert la même correction, **quand** 1093 enregistre puis 1091 enregistre, **alors** 1091 reçoit « Cet avertissement a déjà été corrigé par … le … » **et** une seule ligne figure dans l'historique.
**Simplification assumée** : aucune.

### RG-GTA-92 — Devenir du rapport d'import
**Statut** : Proposée
**Source** : RG-GTA-03, 30, 33 ; D-026 ; D-027 (Q-UX-09) ; D-053 (a).
**Règle** :
1. Le **rapport d'un import est une photographie** : il n'est **jamais réécrit**. Ses compteurs d'origine (« 61 avertissements sur 48 lignes ») restent tels quels : c'est la trace de ce que le fichier a produit.
2. Chaque avertissement corrigeable porte un **état** : « À corriger », « Corrigé le JJ/MM/AAAA par 10xx », ou « Information » (RG-GTA-88). Le rapport affiche en plus, **calculés à la consultation**, « dont N corrigés, V vérifiés, M à corriger » (« vérifiés » : RG-GTA-110). Le filtre « Niveau » reçoit un sous-filtre « État ».
3. Les nouveaux avertissements issus d'une correction (RG-GTA-90, point 6) sont listés avec la mention « Issu d'une correction » et comptés dans « M à corriger ».
4. Les valeurs fautives du rapport restent affichées **telles qu'elles étaient à l'import** (avec masquage du salaire et de la date de naissance dans l'historique, RG-GTA-03 point 6).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Tous les avertissements corrigeables sont corrigés → « 0 à corriger » ; la bannière d'alerte (Q-UX-06, liée aux rejets) n'est pas concernée.
- Rapport d'un import ancien dont la fiche a été réimportée depuis → RG-GTA-88 point 4.
**Critères d'acceptation** :
- **Étant donné** la copie de 1077 importée le 30/11/2026 avec **62 avertissements** (61 du fichier conforme + celui de 1077), **quand** 1091 corrige 1077 (`1997-03-25`), **alors** le rapport affiche toujours « 62 avertissements », la ligne 78 affiche « Corrigé le 30/11/2026 par 1091 » **et** le résumé affiche « dont 1 corrigé » (le nombre « à corriger » baisse de 1).
- **Étant donné** ce rapport, **quand** 1091 filtre sur Niveau « Avertissement » et État « Corrigé », **alors** il voit exactement 1 ligne (1077).
**Simplification assumée** : le rapport garde l'état d'origine ; il n'existe pas de « rapport mis à jour » (S-RX-02).

### RG-GTA-93 — Correction et réimport
**Statut** : Proposée
**Validation** : non validée (question QRA-02)
**Source** : D-015 ; D-027 (Q-UX-09) ; RG-GTA-28 points 1 et 6.
**Règle** (recommandation « le fichier l'emporte ») :
1. Au réimport, la fiche est mise à jour **à partir du fichier**, comme le prévoit RG-GTA-28 ; une correction manuelle dont la valeur diffère de celle du fichier est donc **remplacée**.
2. Les avertissements sont **recalculés et répétés à l'identique** (D-027, Q-UX-09) : l'avertissement corrigé **réapparaît** « À corriger ».
3. Le nouveau rapport signale chaque remplacement : « N correction(s) manuelle(s) remplacée(s) par le fichier : 1077 — Date de naissance » (valeurs masquées si sensibles), et l'historique garde la trace.
4. Si la valeur du fichier est **identique** à la valeur corrigée, il n'y a **rien à signaler** : la fiche est « sans changement ».
5. Les **soldes** ne sont jamais concernés (D-015) ; aucune correction de solde n'existe dans ce circuit.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Correction faite, puis réimport du fichier **corrigé à la source** → « sans changement », aucun message.
- Correction d'`id_manager`, puis réimport de l'ancien fichier → le manager d'origine revient ; les demandes en attente changent de valideur (RG-GTA-81).
**Critères d'acceptation** :
- **Étant donné** 1077 corrigé le 30/11/2026 (naissance `1997-03-25`), **quand** 1091 réimporte la **même copie fautive** (`2005-03-25`), **alors** la fiche affiche de nouveau 25/03/2005, l'avertissement « Âge à l'embauche inférieur à 16 ans » est « À corriger » **et** le rapport contient « 1 correction manuelle remplacée par le fichier : 1077 — Date de naissance ».
- **Étant donné** 1077 corrigé en `1997-03-25`, **quand** 1091 réimporte le **fichier conforme** (`1997-03-25`), **alors** 1077 est « sans changement » **et** aucune correction n'est signalée comme remplacée.
**Simplification assumée** : une correction n'est pas conservée au réimport ; il faut aussi corriger le fichier source (à dire dans le README, S-RX-02).

### RG-GTA-94 — Cohérence avec le traitement des rejets et des incohérences
**Statut** : Proposée
**Source** : D-016, D-025, D-036 ; RG-GTA-02, 03 point 9, 31 à 35.
**Règle** : les trois circuits ne se mélangent pas.

| Situation de la ligne | Ce que fait le RH_ADMIN | Règle |
|---|---|---|
| **Rejetée automatiquement** | Rien dans l'application : corriger le fichier et réimporter | RG-GTA-02, 33 |
| **En incohérence** (pas encore importée) | Valider en corrigeant, ou rejeter | RG-GTA-31, 32 |
| **Importée avec un avertissement corrigeable** | Corriger l'avertissement (cette partie) | RG-GTA-88 à 93 |
| **Importée avec une information** | Rien à faire | RG-GTA-88 point 2 |

1. Une ligne en incohérence **n'a pas de fiche** : ses avertissements sont affichés avec la ligne mais ne sont **corrigeables qu'après sa validation** (RG-GTA-03 point 9 : ils sont comptés à ce moment-là).
2. Une correction **ne crée jamais** d'incohérence ni de rejet : elle est acceptée ou refusée (RG-GTA-90).
3. La même règle de **séparation des tâches** s'applique (propre fiche : un autre RH_ADMIN, D-036 point 1 et RG-GTA-91).
4. La trace d'une correction est dans la **même page à onglets** que les rejets et incohérences (D-052 point 4), avec un type distinct.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Subordonné dont le manager est en incohérence (RG-GTA-35) : son avertissement « Manager en attente de décision » est une **information**, il disparaît quand le manager est validé ou rejeté.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où 1077 a `date_naissance` `2005-03-25` **et** `taux_temps_travail` `80`, **quand** 1091 l'importe, **alors** 1077 est **en incohérence** (taux) **et** l'avertissement d'âge n'a **pas** d'action « Corriger » ; **quand** 1091 accepte la conversion 80 → 0,8, **alors** 1077 est créé **et** l'avertissement d'âge devient « À corriger » avec l'action « Corriger ».
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre la ligne rejetée 39 (1038, e-mail en double), **alors** aucune action « Corriger » n'est proposée.
**Simplification assumée** : aucune.

---

## Compléments de la partie A (RG-GTA-110 à 113, ajoutés le 18/11/2026)

> **Origine** : questions QC-01, QC-02 et QC-11 de `docs/maquettes/corrections-vues-export.md`, et proposition de rgpd-securite (refus « fiche modifiée depuis »). Ces règles complètent RG-GTA-88 à 94 sans les remplacer. Les numéros 110 à 113 étaient réservés au tableau de bord manager, qui prendra donc les numéros **à partir de RG-GTA-114**.
> **Jeux de test** : « copie 1077 » = fichier conforme où la `date_naissance` de 1077 vaut `2005-03-25` (comme RG-GTA-88) ; « copie 1054 » = fichier conforme où la `date_fin_contrat` de 1054 est vidée (comme RG-GTA-90) ; « copie 1004 » = fichier conforme où l'`id_manager` de 1004 vaut `1004`. Tous importés le 30/11/2026 par 1091.

### RG-GTA-110 — « Confirmer sans modifier » : où, pour qui, et comment c'est compté
**Statut** : Proposée
**Validation** : non validée (questions QC-01 et QRA-03, option A validée par D-059 ; les trois points de détail restent à confirmer)
**Source** : CDC §4.2 ; D-059 (QRA-03) ; D-031 et D-036 point 1 (séparation des tâches) ; D-027 (avertissements répétés au réimport) ; RG-GTA-20, 21, 88, 91.
**Règle** :
1. Le RH_ADMIN peut dire « j'ai vérifié, la valeur est juste » **sans modifier la fiche**. L'action « Confirmer sans modifier » n'existe que pour **3 avertissements** : âge à l'embauche inférieur à 16 ans (RG-GTA-20), CDD ou Stage sans date de fin (RG-GTA-21 point 1), CDI, Alternance ou Freelance avec date de fin (RG-GTA-21 point 2). *Pourquoi* : une date peut être exacte malgré l'avertissement (un apprenti de 15 ans, un CDD à terme imprécis).
2. Elle **n'existe pas** pour « Manager = soi-même » et « Boucle hiérarchique » : ce sont des erreurs de structure, pas des valeurs « justes ». Un appel direct est refusé (« Confirmation non disponible pour cet avertissement. »).
3. **Jamais sur sa propre fiche** : bouton absent **et** refus du serveur, avec le message de RG-GTA-91 point 2 (« Tu ne peux pas corriger ta propre fiche : demande à un autre RH_ADMIN. »).
4. Mêmes conditions que la correction : RH_ADMIN actif en **vue RH** uniquement (RG-GTA-98), fiche existante, avertissement encore vrai (RG-GTA-88 point 4), rapport conservé (RG-GTA-111), fiche non modifiée depuis l'ouverture (RG-GTA-112).
5. Effet : **aucune valeur de la fiche ne change**. L'avertissement passe à l'état **« Vérifié le JJ/MM/AAAA par 10xx »**.
6. **Compteurs distincts** : le résumé affiche « dont N corrigés, **V vérifiés**, M à corriger » (RG-GTA-92 point 2 complété). Une vérification n'est **jamais** comptée comme une correction ; elle sort l'avertissement du « à corriger ». Le filtre « État » reçoit la valeur « Vérifié ».
7. **Trace** (même page que RG-GTA-91) : type « Avertissement vérifié », date et heure, auteur, identifiant (jamais le nom), avertissement, commentaire facultatif (255 caractères). Pas de « valeur d'origine → nouvelle valeur » (rien n'a changé).
8. Au **réimport**, l'avertissement est recalculé et **réapparaît « À corriger »** dans le nouveau rapport (D-027) ; la vérification n'est pas conservée.
9. Un avertissement « Vérifié » peut ensuite être **corrigé** (il passe alors « Corrigé »). Un avertissement déjà « Vérifié » ou « Corrigé » par un autre RH_ADMIN ne peut plus l'être : « Cet avertissement a déjà été traité par … le … » (premier enregistré gagnant, RG-GTA-91 point 5).
**Rôles concernés** : RH_ADMIN actif, vue RH. MANAGER et COLLABORATEUR : aucun accès.
**Cas limites** :
- Un seul RH_ADMIN actif concerné par l'avertissement → impossible, même message que RG-GTA-91 (cas limite 1).
- Commentaire laissé vide → accepté.
**Critères d'acceptation** :
- **Étant donné** la copie 1077 (62 avertissements), **quand** 1091 clique sur « Confirmer sans modifier » le 30/11/2026 à 11 h 05 avec le commentaire « Apprentissage confirmé par le contrat », **alors** la ligne 78 affiche « Vérifié le 30/11/2026 par 1091 », la `date_naissance` de 1077 reste `2005-03-25`, **et** le résumé affiche « 0 corrigé, 1 vérifié, 0 à corriger, 61 information ».
- **Étant donné** la copie 1004 (avertissement « Manager = soi-même »), **quand** 1091 appelle directement le service de confirmation, **alors** la réponse est « Confirmation non disponible pour cet avertissement. » **et** l'état reste « À corriger ».
- **Étant donné** une copie où la `date_fin_contrat` de 1091 (CDI) vaut `2030-12-31`, **quand** 1091 tente de confirmer l'avertissement de sa propre fiche, **alors** le bouton est absent **et** l'appel direct est refusé ; **quand** 1093 le confirme, **alors** l'état devient « Vérifié le … par 1093 ».
- **Étant donné** 1077 « Vérifié » le 30/11/2026, **quand** 1091 réimporte la même copie le 01/12/2026, **alors** le nouveau rapport montre l'avertissement d'âge « À corriger » (0 vérifié).
- **Étant donné** 1004 (COLLABORATEUR), **quand** il appelle directement le service de confirmation, **alors** l'accès est refusé et rien n'est modifié.
**Simplification assumée** : confirmation limitée à 3 avertissements (S-RX-07).

### RG-GTA-111 — Rapport trop ancien : correction et confirmation refusées
**Statut** : Proposée
**Validation** : non validée (question QC-11)
**Source** : D-033 (rapport détaillé conservé 6 mois en production, aucune purge pendant le projet) ; D-054 (QD-04) ; RGPD art. 5 §1 e (limitation de la conservation), règle simplifiée ; RG-GTA-33, 88, 93.
**Règle** :
1. Un rapport d'import est **corrigeable pendant 6 mois** : du jour de l'import jusqu'au **même quantième 6 mois plus tard inclus** (import du 30/11/2026 : dernier jour corrigeable le 30/05/2027 ; si le mois d'arrivée est plus court, c'est son dernier jour : import du 31/08/2026 → 28/02/2027).
2. Au-delà, la **correction** (RG-GTA-88) et la **confirmation** (RG-GTA-110) sont **refusées**, côté écran (pas de bouton ; « Ce rapport est trop ancien pour être corrigé ici. Corrige ton fichier source, puis réimporte-le. ») **et** côté serveur (appel direct refusé avec le même texte).
3. L'avertissement garde son état « À corriger » (il reste vrai) et reste compté comme tel, mais **sans bouton**. Le **réimport** (nouveau rapport, nouveaux avertissements) est la voie de correction.
4. La limite de 6 mois **ne supprime rien** pendant le projet (D-033) : le rapport reste consultable ; seules les actions sont fermées.
5. Le contrôle se fait **avant** les autres contrôles de correction (RG-GTA-112, RG-GTA-90).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Le jour limite lui-même (30/11/2026 pour un import du 30/05/2026) → encore corrigeable ; le lendemain → refusé.
- Un avertissement corrigé **avant** la limite reste « Corrigé » après la limite (le rapport n'est pas réécrit).
- Le gel de l'application (10/01/2027) arrive avant toute limite réelle : cette règle se démontre avec un **rapport de test daté** (jeu de test préparé par le testeur).
**Critères d'acceptation** :
- **Étant donné** un rapport de test dont la date d'import est le 15/05/2026 et qui contient l'avertissement d'âge de 1077 (copie 1077), **quand** 1091 l'ouvre le 30/11/2026, **alors** la ligne affiche « À corriger » **sans** bouton « Corriger » ni « Confirmer sans modifier » **et** le texte « Ce rapport est trop ancien pour être corrigé ici… ».
- **Étant donné** le même rapport, **quand** 1091 appelle directement le service de correction, **alors** il est refusé avec ce texte **et** la `date_naissance` de 1077 est inchangée.
- **Étant donné** un rapport de test daté du 30/05/2026, **quand** 1091 le consulte le 30/11/2026, **alors** « Corriger » est proposé ; **quand** elle le consulte le 01/12/2026, **alors** il ne l'est plus.
- **Étant donné** le rapport du 15/05/2026, **quand** 1091 réimporte la copie 1077 le 30/11/2026, **alors** le nouveau rapport propose « Corriger » pour 1077.
**Simplification assumée** : fenêtre fixe de 6 mois, non paramétrable (S-RX-08).

### RG-GTA-112 — Refus « fiche modifiée depuis l'ouverture »
**Statut** : Proposée
**Validation** : non validée (proposition de rgpd-securite ; périmètre de la comparaison : question QRC-02)
**Source** : D-016 ; RG-GTA-28, 90, 91 point 5 ; CDC §5.1 ; RGPD art. 5 §1 d (exactitude) et art. 32.
**Règle** :
1. À l'**ouverture** du formulaire (correction ou confirmation), le serveur retient l'**état de la fiche** : toutes les colonnes importées (nom, e-mail, dates, contrat, service, poste, classification, salaire, taux, manager, profil, formation, compétences), **hors soldes CP et RTT**.
2. À l'**enregistrement**, avant tout autre contrôle de la fiche, le serveur relit la base. Si **une valeur a changé** depuis l'ouverture (réimport qui modifie la fiche, autre correction sur une autre colonne), la demande est **refusée** : « Cette fiche a été modifiée depuis que tu as ouvert cette page. Ta correction n'a pas été enregistrée. Actualise la page pour voir les valeurs à jour. »
3. Rien n'est enregistré. Après « Actualiser », le formulaire recharge les valeurs actuelles ; les valeurs saisies **ne sont pas reprises** (elles reposaient sur d'anciennes valeurs). Les contrôles de RG-GTA-90 ne s'exécutent qu'ensuite.
4. **Ne déclenchent pas** ce refus : un changement de **solde** (absence validée ou annulée), le simple passage du temps (statut actif/inactif recalculé), un réimport où la fiche est « sans changement ».
5. **Priorité** : si le même avertissement vient d'être traité par un autre RH_ADMIN, c'est « Cet avertissement a déjà été corrigé par … » (RG-GTA-91 point 5) qui s'affiche, pas le message « fiche modifiée ».
6. Le refus est **tracé** comme tentative refusée (qui, quand, identifiant, motif du refus, jamais les valeurs).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Deux onglets ouverts par la même personne sur la même fiche : le second enregistrement est refusé si le premier a changé la fiche.
- Formulaire ouvert plusieurs heures, aucun changement entre-temps → l'enregistrement aboutit.
**Critères d'acceptation** :
- **Étant donné** la copie 1077 et 1091 qui ouvre la correction à 10 h 00, **quand** 1093 réimporte à 10 h 10 une copie où la `date_embauche` de 1077 vaut `2017-03-01` (au lieu de `2016-03-01`), puis que 1091 saisit `1997-03-25` et enregistre à 10 h 15, **alors** la correction est refusée avec « Cette fiche a été modifiée depuis… », la fiche garde `2017-03-01` et l'ancienne naissance, **et** aucune ligne « Avertissement corrigé » n'est créée.
- **Étant donné** la copie 1054 et 1091 qui ouvre la correction, **quand** 1093 réimporte la **même** copie (fiche « sans changement ») puis que 1091 saisit `2027-03-31`, **alors** la correction est enregistrée.
- **Étant donné** la copie 1077 et 1091 qui ouvre la correction, **quand** un CP de 1077 est validé par 1094 (solde 14,9 j → 12,9 j) puis que 1091 enregistre `1997-03-25`, **alors** la correction est enregistrée.
- **Étant donné** la copie 1077 ouverte par 1091 et 1093, **quand** 1093 enregistre puis 1091 enregistre, **alors** 1091 reçoit « Cet avertissement a déjà été corrigé par 1093… » (et non « fiche modifiée »).
**Simplification assumée** : comparaison de la fiche entière (hors soldes), sans fusion des deux modifications (S-RX-09).

### RG-GTA-113 — Motif de la correction
**Statut** : Proposée
**Validation** : non validée (question QC-02)
**Source** : D-054 (QD-03, motif pour les modifications sensibles) ; RG-GTA-89, 91 point 3 ; D-031.
**Règle** :
1. **Correction du manager** (avertissements « Manager = soi-même » et « Boucle hiérarchique », colonne `id_manager`) : un **motif est obligatoire**, choisi dans une liste fermée de 3 valeurs : « Erreur de saisie dans le fichier », « Régularisation demandée par la direction », « Autre ». *Pourquoi* : changer de manager change les droits de visibilité et le valideur des demandes en attente (RG-GTA-81).
2. **Autres colonnes** (`date_naissance`, `date_embauche`, `date_fin_contrat`) : le motif est **facultatif** (même liste). Le commentaire libre de 255 caractères (RG-GTA-91) reste facultatif partout et ne remplace pas le motif.
3. Motif manquant ou hors liste sur une correction du manager (y compris par appel direct) → refus « Choisis un motif de correction. », rien n'est enregistré.
4. Le motif est **enregistré dans la trace** (RG-GTA-91 point 3) à côté de la valeur d'origine et de la nouvelle valeur ; « Motif : — » s'il est vide.
5. La **confirmation sans modifier** (RG-GTA-110) n'a pas de motif (le commentaire suffit).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- « Autre » est accepté sans précision (QRC-01).
- Motif saisi pour une date puis correction refusée au recontrôle → rien n'est tracé (tout ou rien, RG-GTA-90 point 8).
**Critères d'acceptation** :
- **Étant donné** la copie 1004, **quand** 1091 choisit le manager 1002 **sans** motif et enregistre, **alors** la correction est refusée (« Choisis un motif de correction. ») et l'`id_manager` de 1004 reste `1004`.
- **Étant donné** la même situation, **quand** 1091 choisit 1002 avec le motif « Erreur de saisie dans le fichier », **alors** la correction est enregistrée **et** la trace contient « 1004 : 1004 → 1002 — Motif : Erreur de saisie dans le fichier ».
- **Étant donné** la copie 1054, **quand** 1091 saisit `2027-03-31` **sans** motif, **alors** la correction est enregistrée **et** la trace affiche « Motif : — ».
- **Étant donné** la copie 1054, **quand** 1091 saisit `2027-03-31` avec le motif « Autre », **alors** la trace affiche « Motif : Autre ».
- **Étant donné** la copie 1004, **quand** un appel direct envoie le motif « Divers » (hors liste), **alors** la correction est refusée et la fiche est inchangée.
**Simplification assumée** : liste de 3 motifs fixes, non paramétrable (S-RX-10).

---

# PARTIE B — Vues multiples (RH, manager, collaborateur)

> **Idée directrice** : le **rôle réel** d'une personne vient de la colonne `profil_acces` du CSV et ne change pas. Une **vue** est une façon de regarder l'application avec **l'une des casquettes** auxquelles la personne a droit. Tout le monde est aussi un collaborateur (il a sa fiche, ses congés, son entretien) : c'est la « vue collaborateur ».

### RG-GTA-95 — Vues disponibles selon le profil
**Statut** : Proposée
**Validation** : non validée (question QRV-02)
**Source** : CDC §5.1 ; D-006 ; D-024 ; D-032 ; D-053 (b) ; RG-GTA-26.
**Règle** :

| Profil (`profil_acces`) | Vue RH | Vue manager | Vue collaborateur |
|---|---|---|---|
| COLLABORATEUR | non | non | **oui** (seule vue : pas de sélecteur) |
| MANAGER | non | **oui, toujours** (même si l'équipe est vide) | oui |
| RH_ADMIN | **oui** | **oui seulement s'il a au moins un subordonné actif** (direct ou indirect, D-006) | oui |

1. La **vue manager d'un RH_ADMIN** n'existe que si sa ligne hiérarchique contient au moins une personne **active** ; elle se recalcule à chaque connexion et à chaque changement de vue.
2. Une personne **inactive** n'a **aucune vue** : son compte est désactivé (RG-GTA-29, point 4).
3. Un **MANAGER sans personne active dans sa ligne** garde sa vue manager, qui affiche « Aucun collaborateur dans ton équipe pour le moment. » ; il n'y a pas de vue « disparue » pour un MANAGER, car son profil ne change pas.
4. Le **sélecteur de vue** n'apparaît que si la personne a **au moins 2 vues**.
5. Les **comptes sont uniques** : on bascule sans nouvelle connexion ni nouveau mot de passe.
**Rôles concernés** : tous.
**Cas limites** :
- 1015 (RH_ADMIN, **freelance**) : vue RH + vue collaborateur ; dans sa vue collaborateur, ses soldes affichent « Non applicable (freelance) » et elle ne peut poser que des absences « Autre » (D-008, D-019).
- Personne sans manager et sans équipe (1091, 1093, 1095, 1014 dans le fichier remis) : deux vues seulement.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1004 (COLLABORATEUR) se connecte, **alors** il n'a **pas** de sélecteur de vue.
- **Étant donné** le même import, **quand** 1002 (MANAGER) se connecte, **alors** le sélecteur propose « Vue manager » et « Vue collaborateur ».
- **Étant donné** le même import (aucun collaborateur n'a 1091 pour manager), **quand** 1091 (RH_ADMIN) se connecte, **alors** le sélecteur propose « Vue RH » et « Vue collaborateur » **et pas** « Vue manager ».
- **Étant donné** une copie du fichier conforme où l'`id_manager` de 1004 vaut `1091`, importée, **quand** 1091 se connecte, **alors** le sélecteur propose **3 vues** dont « Vue manager ».
- **Étant donné** une copie du fichier conforme où la `date_fin_contrat` de 1099 (seul subordonné de 1096, MANAGER) vaut `2026-10-31`, importée le 30/11/2026, **quand** 1096 se connecte, **alors** sa « Vue manager » reste proposée **et** affiche « Aucun collaborateur dans ton équipe pour le moment. ».
- **Étant donné** le même import, **quand** 1006 (inactif) tente de se connecter, **alors** la connexion est refusée (« Votre compte est inactif. Contactez le service RH. ») : aucune vue.
**Simplification assumée** : pas de profil combiné « RH + manager » dans le CSV ; la vue manager d'un RH_ADMIN se déduit de la hiérarchie (S-RX-04).

### RG-GTA-96 — Ce que montre chaque vue
**Statut** : Proposée
**Validation** : non validée (question QRV-04)
**Source** : CDC §5.1, §5.4 ; D-006, D-017, D-024, D-031, D-032 ; RG-GTA-72, 85, 86 ; D-053 (b).
**Règle** :

| | **Vue RH** | **Vue manager** | **Vue collaborateur** |
|---|---|---|---|
| **Personnes visibles** | **Toute l'entreprise** ; filtre « Statut » sur « Actifs » par défaut, les inactifs ne se voient qu'ici (D-024) | **Sa ligne hiérarchique** (directs et indirects, en traversant les managers inactifs, D-006 et D-032) + sa propre fiche ; **jamais d'inactif** | **Sa propre fiche uniquement** |
| **Import, incohérences, historiques** | oui | non | non |
| **Demandes d'absence à valider** | **toutes** celles dont la personne est valideur : au titre de RH désigné ou délégué (RG-GTA-73, 80) et au titre de manager direct (RG-GTA-72) | celles de **sa ligne dont elle est valideur** (RG-GTA-72, 86) | aucune |
| **Absences** | « À traiter », « Mes décisions », « Délégation » (4e onglet, RH désigné seulement, D-077) ; consultation selon RG-GTA-84 et 85 ; **pas** de pose de congé | « Absent(e) » **sans type**, jamais le valideur (RG-GTA-85) ; « À traiter », « Mes décisions » ; **pas** de pose de congé | **ses** demandes, **ses** soldes (négatifs visibles, D-017), **poser un congé** (seule vue qui le permet, D-077), nom et rôle de **son** valideur, sauf Maladie : « Envoyé au service RH » sans nom (RG-GTA-72 point 8, D-080) |
| **Indicateurs d'équipe** (absents de la semaine, jours d'absence du mois, solde moyen) | tableau de bord RH si l'équipe le retient (QTB-04) | oui (§5.4) | non |
| **Entretiens, candidatures** | selon les modules | ceux de sa ligne, selon les modules | **son** entretien (compléter, signer) |
| **Recherche depuis l'accueil, export Excel** | oui (RG-GTA-100, 104) | oui, dans sa ligne | **non** |

1. En **vue collaborateur**, un MANAGER ou un RH_ADMIN voit **exactement ce que verrait un COLLABORATEUR** : mêmes écrans, mêmes données, mêmes messages. Ses propres demandes vont à **son** valideur (RG-GTA-72) ; il ne les traite jamais lui-même (D-031).
2. Un RH_ADMIN qui a une vue manager y voit **uniquement sa ligne** ; la liste complète de ses demandes à valider (RH + manager) est dans la **vue RH** (recommandation QRV-04).
3. (D-077) **Un RH (ou un manager) pose ses congés depuis la vue Collaborateur seulement** : en vue RH ou manager, pas de bouton « Poser un congé », mais « Pour poser ton propre congé, passe en Vue collaborateur. » (RG-GTA-65 point 6). Le valideur dépend de la personne, pas de la vue (RG-GTA-72, 73).
**Rôles concernés** : tous.
**Cas limites** :
- 1094 : en vue manager, il voit les demandes de ses subordonnés directs et des 12 remontés (RG-GTA-86), pas celles de toute sa ligne.
- RH_ADMIN désigné (1014 pour DIR) : les demandes de 1091, 1093, 1094, 1095 sont dans sa **vue RH**.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé et un CP « En attente » de 1004, **quand** 1002 ouvre sa « Vue manager », **alors** il voit la demande dans « Demandes à valider » ; **quand** il bascule en « Vue collaborateur », **alors** la liste « Demandes à valider » n'existe plus **et** il voit son propre solde (CP 8,4 j).
- **Étant donné** le même import, **quand** 1094 envoie un CP, **alors** la demande apparaît dans la **vue RH** de 1014 (RG-GTA-73) **et** pas dans la vue manager de 1014.
- **Étant donné** le même import, **quand** 1091 ouvre sa « Vue RH » le 15/12/2026, **alors** la liste propose le filtre « Statut » positionné sur « Actifs » (73 collaborateurs) **et**, en « Vue collaborateur », elle ne voit que sa propre fiche.
**Simplification assumée** : aucune.

### RG-GTA-97 — Vue par défaut et changement de vue
**Statut** : Proposée
**Validation** : non validée (question QRV-03)
**Source** : D-042 (QJ-09, QJ-10 : aucun état mémorisé par personne) ; D-053 (b).
**Règle** :
1. À la connexion, la vue ouverte est la **plus « haute »** : **RH** pour un RH_ADMIN, **manager** pour un MANAGER, **collaborateur** pour un COLLABORATEUR.
2. Le changement de vue se fait **en un clic** depuis le sélecteur, **sans nouvelle connexion**, et ne modifie **aucune donnée**.
3. **Rien n'est mémorisé** d'une session à l'autre (D-042, QJ-10) : à la connexion suivante, on repart de la vue par défaut. Pendant la session, la vue active **suit la page affichée** (un rechargement de page ne change pas de vue).
4. Une adresse de page enregistrée par la personne qui appartient à une vue **à laquelle elle n'a pas droit** (ex. un MANAGER qui ouvre une adresse de la vue RH) est refusée : « Oups, cette page n'est pas pour toi. » (D-042, QJ-02).
5. Au changement de vue, un **formulaire non enregistré** est signalé avant de quitter (point transmis à ux-ui) ; un **brouillon d'absence** enregistré est conservé (RG-GTA-65).
**Rôles concernés** : MANAGER, RH_ADMIN.
**Cas limites** :
- La personne n'a qu'une vue → pas de sélecteur, vue unique.
- Démonstration du 15/12/2026 : 1091 arrive en « Vue RH », 1002 en « Vue manager », 1004 en « Vue collaborateur ».
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 se connecte, **alors** elle arrive en « Vue RH » ; **quand** elle clique sur « Vue collaborateur » puis se déconnecte et se reconnecte, **alors** elle arrive de nouveau en « Vue RH ».
- **Étant donné** 1002 connecté en « Vue manager », **quand** il ouvre directement l'adresse de la page d'import, **alors** il reçoit « Oups, cette page n'est pas pour toi. » et aucune donnée n'est affichée.
**Simplification assumée** : aucune mémorisation de la dernière vue (choix D-042).

### RG-GTA-98 — La vue active plafonne les droits (contrôle côté serveur)
**Statut** : Proposée
**Validation** : non validée (question QRV-01)
**Source** : CDC §5.1 (« droits contrôlés côté serveur ») ; D-006 ; D-031 ; D-049 ; D-053 (b) ; Q-16.
**Règle** :
1. Les droits réellement appliqués à chaque demande = **ce que permet le profil** (`profil_acces` lu en base) **et** **ce que permet la vue active**. La vue ne peut **jamais élargir** un droit ; elle ne fait que le **restreindre**.
2. Le serveur **déduit la vue de chaque demande** et revérifie, à chaque fois, que la personne a droit à cette vue (RG-GTA-95). Une vue demandée mais non autorisée est refusée (« Oups, cette page n'est pas pour toi. »).
3. En **vue collaborateur**, le serveur refuse tout accès à la fiche d'une autre personne, à l'import, aux listes, à la recherche, à l'export et aux validations, **même pour un RH_ADMIN**.
4. En **vue manager** (RH_ADMIN compris), le périmètre est la **ligne hiérarchique** : un RH_ADMIN y voit sa ligne, pas toute l'entreprise.
5. La **non-auto-validation** (D-031) s'applique dans toutes les vues.
6. (D-077) **Pose de congé** (préparer, brouillon, envoi) : acceptée **uniquement en vue collaborateur** ; refusée en vue RH et manager. La **création d'une délégation** exige la vue RH et le statut de RH désigné.
**Rôles concernés** : tous.
**Cas limites** :
- Une demande qui oublie de préciser la vue → traitée comme la vue **collaborateur** (la moins privilégiée), jamais comme la vue RH.
- Un rechargement de page après un changement de profil : RG-GTA-99.
**Critères d'acceptation** :
- **Étant donné** 1091 en « Vue RH », **quand** elle ouvre la fiche de 1005, **alors** elle s'affiche ; **quand** elle bascule en « Vue collaborateur » et appelle directement la fiche de 1005, **alors** l'accès est refusé.
- **Étant donné** 1002 en « Vue collaborateur » et un CP « En attente » de 1004, **quand** il appelle directement le service de validation, **alors** il est refusé **et** la demande reste « En attente » ; **quand** il passe en « Vue manager », **alors** il peut la valider.
- **Étant donné** 1004 (COLLABORATEUR), **quand** il appelle un service en demandant la « Vue RH », **alors** il est refusé (aucune donnée, aucune modification).
- **Étant donné** la copie où l'`id_manager` de 1004 vaut `1091`, **quand** 1091 est en « Vue manager » et appelle la fiche de 1005 (hors de sa ligne), **alors** l'accès est refusé ; en « Vue RH », il est accepté.
- **Étant donné** 1002 en « Vue manager », **quand** il appelle directement l'envoi d'un CP du lundi 11/01/2027 au mardi 12/01/2027, **alors** il est refusé (« Oups, cette page n'est pas pour toi. ») **et** aucune demande n'est créée ; **quand** il passe en « Vue collaborateur » et envoie la même demande, **alors** elle est « En attente » chez **1094**.
- **Étant donné** 1093 (désigné IT, MKT) en « Vue collaborateur », **quand** il appelle directement la création d'une délégation du lundi 21/12/2026 au vendredi 01/01/2027, **alors** elle est refusée ; en « Vue RH », elle est acceptée.
**Simplification assumée** : aucune.

### RG-GTA-99 — Changement de situation pendant la session
**Statut** : Proposée
**Source** : D-014, D-024 ; RG-GTA-26, 29, 72, 81, 82 ; D-038 (déconnexion à 30 minutes).
**Règle** : le serveur **revérifie** le statut et le profil de la personne à **chaque demande** (la base est la référence, pas la session) :
1. Personne **devenue inactive** (recalcul quotidien du contrat échu) → la demande est refusée et la personne est déconnectée avec « Votre compte est inactif. Contactez le service RH. ».
2. **Profil modifié** (réimport) : si la vue active n'est plus autorisée, la personne est redirigée vers la **vue la plus haute qui lui reste**, avec « Tes droits ont changé. Tu es passé(e) en vue … ». Les demandes d'absence en attente de ses anciens subordonnés changent de valideur (RG-GTA-72 et 81).
3. **Vue manager d'un RH_ADMIN** : si sa ligne n'a plus aucune personne active, la vue disparaît au prochain affichage.
**Rôles concernés** : MANAGER, RH_ADMIN.
**Cas limites** :
- Personne qui a une page ouverte et clique après le changement → même refus que point 1 ou 2, sans erreur technique.
**Critères d'acceptation** :
- **Étant donné** 1002 en « Vue manager », **quand** un RH_ADMIN réimporte une copie où le `profil_acces` de 1002 vaut `COLLABORATEUR`, **alors** au prochain clic 1002 arrive en « Vue collaborateur » avec « Tes droits ont changé… » **et** la demande « En attente » de 1004 apparaît chez 1094 (RG-GTA-72, QA-16).
- **Étant donné** une copie où la `date_fin_contrat` de 1054 vaut `2026-12-31` et 1054 connecté le 31/12/2026, **quand** il clique le lundi 04/01/2027, **alors** il est déconnecté avec « Votre compte est inactif. Contactez le service RH. ».
**Simplification assumée** : revérification à chaque demande (pas de session « figée »).

---

# PARTIE C — Recherche d'un collaborateur depuis l'accueil

> **Idée directrice** : la recherche de l'accueil est **le même moteur** que le filtre des listes (D-052 point 1), avec un **périmètre** qui dépend du rôle et de la vue. Elle ne donne **jamais plus** que ce que la liste donnerait.

### RG-GTA-100 — Périmètre de la recherche
**Statut** : Proposée
**Validation** : non validée (QRS-01 tranchée : recommandation A, D-059)
**Source** : CDC §5.1 ; D-006 ; D-024 ; D-032 ; D-052 point 1 ; D-053 (c) ; D-059 ; D-060 ; RG-GTA-31, 95, 98.
**Règle** :
1. **RH_ADMIN en vue RH** : toute l'entreprise, **actifs** par défaut ; une case « Inclure les inactifs » permet de trouver aussi les contrats échus (comme le filtre « Statut » de RG-GTA-26).
2. **MANAGER en vue manager** (et RH_ADMIN en vue manager) : **sa ligne hiérarchique complète**, directs et indirects (D-006), **plus sa propre fiche**. Le calcul **traverse** les managers inactifs (1094 trouve 1001 à travers 1006, D-032). Les **inactifs ne sont jamais trouvés** (D-032).
3. **Vue collaborateur** : **pas de recherche** (CDC : un COLLABORATEUR ne voit que sa fiche).
4. Le périmètre est calculé **par le serveur** à chaque recherche. Le navigateur ne reçoit **jamais** la liste complète pour filtrer lui-même.
5. Les lignes **rejetées** ou **en attente d'incohérence** n'existent pas en base : elles ne sont **jamais trouvées**.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Un manager qui cherche l'identifiant exact d'une personne **hors de sa ligne** (1002 cherche « 1005 ») → aucun résultat ; le message ne confirme pas que la personne existe.
- Un RH_ADMIN en vue manager cherche un collaborateur hors de sa ligne → aucun résultat (RG-GTA-98).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** 1094 cherche « meyer », **alors** il trouve 1001 (Sophie MEYER, via 1006 inactif) **et ne trouve pas** 1006 (inactif).
- **Étant donné** le même import, **quand** 1002 cherche « meyer », **alors** il obtient « Aucun résultat. » (1001 est hors de sa ligne) **et** le message ne reprend pas le texte saisi.
- **Étant donné** le même import, **quand** 1091 (vue RH) cherche « durand », **alors** elle trouve au moins 1093 (Sebastien DURAND) et 1077 (Camille DURAND) **et** 1012 (Maxime DURAND, inactif) **seulement** si elle a coché « Inclure les inactifs ».
- **Étant donné** 1004 (COLLABORATEUR), **quand** il appelle directement le service de recherche, **alors** l'accès est refusé.
**Simplification assumée** : la recherche ne couvre que les collaborateurs (pas les offres ni les candidats, qui relèveront du module B).

### RG-GTA-101 — Champs recherchés et mode de correspondance
**Statut** : Proposée
**Validation** : non validée (modifiée le 18/11/2026 : D-060, QF-01 et QF-02)
**Source** : D-052 point 1 ; D-034 (intitulés corrigés) ; D-026 (QR-05) ; RG-GTA-13, 16, 41 ; D-053 (c) ; D-060.
**Règle** :
1. **Champs recherchés** : nom, prénom, **poste** (intitulé tel qu'enregistré **après** correction de RG-GTA-41) et **identifiant** pour tous les rôles ; **e-mail** (la partie **avant le @** seulement : le domaine, identique pour tous, n'est pas cherché) **pour le RH_ADMIN uniquement**. Pour un MANAGER, l'e-mail n'est ni cherché ni affiché : « s.mey » ne renvoie rien (D-060, minimisation).
2. **Mode « début de mot »** : le texte saisi est découpé en termes (séparés par des espaces) ; **chaque terme** doit être le **début d'un mot** d'au moins un des champs ; **tous les termes** doivent être satisfaits (« et »). Sont des séparateurs de mots : espace, tiret, point, apostrophe, `@`, `|`.
3. **Ni les majuscules ni les accents ne comptent** : « helene » trouve « Helene » ; « valérie » trouve « Valerie ».
4. **Identifiant** : « 1 » trouve tous les identifiants commençant par 1, « 1004 » trouve 1004 (D-052).
5. **Minimum 2 caractères** (un identifiant d'un seul chiffre, ex. « 1 », est accepté : voir cas limites) et **maximum 50 caractères** (D-060, QF-02). En dessous du minimum, aucune recherche n'est lancée et aucune suggestion ne s'affiche. Au-delà de 50, le serveur refuse la saisie (« Recherche trop longue. ») et le champ n'accepte pas plus de 50 caractères.
6. **Jamais cherchés** : salaire, date de naissance, taux, soldes, niveau de formation, compétences, code service, type de contrat, et **toute donnée d'absence** (type, motif, commentaire). Taper « maladie » ou « 5850 » (salaire de 1091) ne renvoie **rien** de plus.
7. Tous les caractères saisis sont des **caractères ordinaires** (`%`, `_`, guillemets, `=`, `<`…) : ils ne sont jamais interprétés comme une commande ni une formule.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- « sophie mey » trouve 1001 (prénom + nom).
- « entreprise » ne trouve personne (domaine non cherché).
- Une saisie d'**un seul caractère** : une **lettre** (« f ») ne lance aucune recherche ; un **chiffre** (« 1 ») est accepté, car il cherche les identifiants commençant par ce chiffre (option « 1 chiffre accepté » de QF-02, à confirmer par l'équipe si elle l'entend autrement).
- Saisie de 51 caractères (collage) → refusée, aucun résultat.
- Une saisie faite uniquement d'espaces compte pour **0 caractère utile** : aucune recherche.
- L'ancien intitulé fautif « Directeurtrice » ne trouve rien (corrigé à l'import) ; « directrice » trouve 1094 (« Directeur ou directrice général(e) »).
- Prénom commun : « maxime » trouve **au moins** 1014 (VINCENT) et 1096 (MATHIEU), et 1012 (DURAND, inactif) si les inactifs sont inclus.
**Critères d'acceptation** :
- **Étant donné** 1091 en vue RH, **quand** elle saisit « fon », **alors** 1004 (Christophe FONTAINE) est trouvé ; **quand** elle saisit « chr », **alors** 1004 est trouvé (prénom) ; **quand** elle saisit « 1004 », **alors** 1004 est trouvé ; **quand** elle saisit « chargé recru », **alors** 1004 est trouvé (poste « Chargé de recrutement »).
- **Étant donné** 1091 (RH_ADMIN, vue RH), **quand** elle saisit « s.mey », **alors** 1001 (s.meyer@entreprise.fr) est trouvé **et** **quand** elle saisit « entreprise », **alors** « Aucun résultat. ».
- **Étant donné** 1094 (MANAGER), dont la ligne contient 1001, **quand** il saisit « s.mey », **alors** « Aucun résultat. » (l'e-mail n'est pas cherché pour un manager) **et** **quand** il saisit « meyer », **alors** 1001 est trouvé (par le nom).
- **Étant donné** 1091, **quand** elle saisit « f » (1 lettre), **alors** aucune suggestion ; **quand** elle saisit « fo », **alors** 1004 est trouvé ; **quand** elle saisit 51 caractères, **alors** la saisie est refusée.
- **Étant donné** la même personne, **quand** elle saisit « maladie » ou « 5850 », **alors** aucun résultat.
- **Étant donné** 1091, **quand** elle saisit « 1 », **alors** les résultats sont les identifiants commençant par 1 (suggestions limitées, RG-GTA-102).
**Simplification assumée** : correspondance par **début de mot** seulement (pas « contient »), sans tolérance aux fautes de frappe, sans recherche par service ni par date (S-RX-05). Minimum 2 caractères (sauf un chiffre) pour limiter l'énumération de l'annuaire.

### RG-GTA-102 — Résultats affichés
**Statut** : Proposée
**Validation** : non validée (question QRS-03)
**Source** : D-006, D-017, D-032, D-042 ; D-053 (c) ; RG-GTA-85 ; minimisation (RGPD art. 5 §1 c).
**Règle** :
1. Chaque résultat affiche **uniquement** : **nom en majuscules et prénom**, **poste**, **service**, **identifiant** ; pour le RH_ADMIN avec les inactifs inclus, un badge « Inactif » neutre. **Rien d'autre** : ni salaire, ni date de naissance, ni solde, ni absence, ni **e-mail** (même pour le RH_ADMIN : l'e-mail sert à chercher et à lire la fiche, pas à remplir les suggestions).
2. **8 suggestions** au plus s'affichent sous la zone de saisie. Le **serveur ne renvoie jamais plus de 10 résultats** (plafond de sécurité, D-060) ; l'écran n'en montre que 8. Sous les suggestions, le lien **« Voir tous les résultats »** (**sans nombre** : aucun décompte révélateur, QF-05) ouvre la **liste** déjà filtrée (même périmètre, même moteur ; le texte tapé n'est pas mis dans l'adresse, QF-06). Le lien n'apparaît que s'il y a **plus de 8** correspondances. Ordre : identifiant exact en premier, puis nom, puis prénom.
3. Les **homonymes** sont distingués par le poste et l'identifiant.
4. Aucun résultat : le message est **« Aucun résultat. »**, seul, **sans reprendre le texte saisi** et sans « dans ton périmètre » (même message quelle que soit la cause : absent, hors périmètre, inactif, texte trop court après nettoyage).
5. Le texte saisi **n'est jamais conservé** ni journalisé (il peut être un nom de personne).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Exactement 8 correspondances → 8 suggestions, **pas** de lien « Voir tous les résultats ».
- 9 correspondances → 8 suggestions + le lien (la liste en montre 9).
- Plus de 10 correspondances → le serveur n'envoie que 10 ; 8 sont affichées ; le lien mène à la liste complète filtrée (qui, elle, est paginée par 25, RG-GTA-45).
- Un manager sans équipe active : sa propre fiche reste trouvable.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1002 saisit « 1 », **alors** les suggestions contiennent des identifiants commençant par 1, parmi lesquels 1002 et 1004, **et pas** 1008 ni 1011 (inactifs) **et** aucune ligne ne montre un salaire, un solde, une absence ni un e-mail.
- **Étant donné** 1091 en vue RH qui saisit « 10 » (plus de 10 identifiants commencent par 10), **quand** la liste de suggestions s'affiche, **alors** **8** lignes sont visibles **et** le lien « Voir tous les résultats » est présent **sans aucun nombre** **et** un appel direct au service de recherche renvoie **10 lignes au plus**.
- **Étant donné** 1091, **quand** elle saisit « zzzz », **alors** le message est exactement « Aucun résultat. » (sans « zzzz »).
**Simplification assumée** : aucune.

### RG-GTA-103 — Ouverture d'un résultat : la fiche Profil uniquement
**Statut** : Proposée
**Validation** : non validée (réécrite le 18/11/2026 : D-057 ; QRS-02 retirée)
**Source** : D-057 ; D-059 point 1 ; D-060 ; D-006 ; D-024 ; D-031 ; D-032 ; RG-GTA-98 ; RG-GTA-47 à 49.
**Règle** :
1. **Un clic sur un résultat ouvre la fiche « Profil » de la personne, et rien d'autre.** Le Profil est la fiche collaborateur décrite par RG-GTA-47 : **identité, poste et service, manager, contrat** (et soldes, D-060). Il n'y a **ni rubrique « Dossier »**, **ni rubrique « Poste »** (la liste des personnes de même poste est abandonnée), **ni onglets**. Les « fiches de poste » ne sont pas une fonctionnalité séparée : le poste est un champ de la fiche (D-059).
2. Les **données affichées** sont celles que le rôle a le droit de voir (RG-GTA-47) : **la recherche n'ajoute aucun droit**.
3. Toute ouverture est **contrôlée par le serveur**, à chaque ouverture (RG-GTA-98) : une fiche **hors périmètre**, **inexistante** ou **inactive (pour un manager)** reçoit **la même réponse** : « Oups, cette page n'est pas pour toi. », que l'on vienne de la recherche, de la liste ou d'une adresse tapée à la main. Rien ne permet de savoir si la personne existe.
4. La fiche d'une personne **inactive** n'est ouverte que par un RH_ADMIN en vue RH (D-024) ; un manager ne la voit jamais et ne voit que le **nom** d'un manager inactif, sans lien (D-032).
**Rôles concernés** : RH_ADMIN, MANAGER (le COLLABORATEUR n'a pas de recherche, RG-GTA-100 point 3).
**Cas limites** :
- Un clic sur le **poste** dans la fiche n'ouvre rien : le poste est un simple texte.
- Une personne ouvre la fiche, puis son périmètre change (réimport, RG-GTA-99) : à l'ouverture suivante, la règle du point 3 s'applique.
**Critères d'acceptation** :
- **Étant donné** 1091 en vue RH, **quand** elle cherche « fontaine » puis clique sur le résultat, **alors** la fiche de 1004 (FONTAINE Christophe, Chargé de recrutement, service RH, manager 1002) s'ouvre **et** la page ne contient **aucun** onglet ni rubrique « Dossier » ou « Poste ».
- **Étant donné** 1002 qui ouvre la fiche de 1004, **quand** il clique sur le texte « Chargé de recrutement », **alors** rien ne se passe (aucune liste de personnes de même poste).
- **Étant donné** 1002 (MANAGER), **quand** il ouvre directement l'adresse de la fiche de 1001 (hors de sa ligne), **alors** il reçoit « Oups, cette page n'est pas pour toi. » ; **et** il reçoit **exactement la même page** pour un identifiant technique qui n'existe pas.
- **Étant donné** 1094 (MANAGER), **quand** il ouvre la fiche de 1006 (inactif, contrat échu le 28/10/2024), **alors** il reçoit « Oups, cette page n'est pas pour toi. » ; **quand** 1091 (vue RH) l'ouvre, **alors** elle s'affiche avec le badge « Inactif ».
**Simplification assumée** : pas de « dossier » ni de liste par poste ; la fiche unique suffit au périmètre du projet (module D hors périmètre).

---

# PARTIE D — Export Excel des tableaux

> **Idée directrice** : un export sort les données **de l'application** : elles ne sont plus protégées par les droits. Il faut donc exporter **le strict nécessaire**, uniquement ce que la personne a déjà le droit de voir, et laisser une **trace**.

### RG-GTA-104 — Tableaux exportables et qui peut exporter
**Statut** : Proposée
**Validation** : non validée (questions QRE-02, QRE-04)
**Source** : CDC §5.4, §11 ; D-017 ; D-024 ; D-026 ; D-027 (Q-UX-04) ; D-052 point 8 ; D-053 (d) ; RG-GTA-33, 85, 98.
**Règle** :
1. Le bouton « Exporter en Excel » (fichier `.xlsx`) existe **sur les tableaux suivants seulement** :

| Tableau | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR |
|---|---|---|---|
| Liste des collaborateurs | oui | oui (sa ligne, actifs, + sa fiche) | **non** |
| « Qui est absent cette semaine ? » | oui | oui | **non** |
| Jours d'absence par collaborateur sur le mois | oui | oui | **non** |
| Avertissements du rapport d'import | oui (QRE-02) | non | non |
| Historique des rejets, incohérences et corrections | oui (QRE-02) | non | non |
| Historique des imports | oui (QRE-02) | non | non |

2. **Aucun autre tableau** n'est exportable, à l'exception de trois listes ajoutées par **RG-EXP-01** (`docs/regles/export-tableaux.md`, D-099, D-105) : les **demandes d'absence**, les **candidats d'une offre** et les **entretiens d'une campagne** (CSV et Excel, colonnes en liste fermée, jamais le type d'absence ni les coordonnées des candidats ni le contenu des entretiens). **RG-EXP-01 complète ce point 2.** Restent non exportables : le **journal** des absences, l'onboarding, l'historique d'entretiens, la 9-box. *Mise en oeuvre du 20/11/2026 (étapes 1 à 3 du chantier export).*
3. L'export suit la **vue active** (RG-GTA-98) : un RH_ADMIN en vue manager n'exporte que sa ligne ; en vue collaborateur, il n'a pas de bouton d'export.
4. Le **serveur recalcule** les données au moment de l'export, avec les droits de la personne ; il ne reprend jamais un contenu envoyé par le navigateur.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Tableau **vide** (aucune ligne après filtre) → bouton inactif, et le serveur refuse « Aucune ligne à exporter ».
- Un COLLABORATEUR qui appelle directement le service d'export → refus.
**Critères d'acceptation** :
- **Étant donné** 1004 (COLLABORATEUR), **quand** il ouvre l'adresse de l'export, **alors** il reçoit « Oups, cette page n'est pas pour toi. » **et** aucun fichier n'est fourni.
- **Étant donné** 1002 en vue manager, **quand** il appelle directement l'export de l'« Historique des imports », **alors** l'accès est refusé.
- **Étant donné** 1091 en « Vue collaborateur », **quand** elle cherche le bouton « Exporter en Excel » sur sa fiche, **alors** il n'existe pas **et** un appel direct à l'export de la liste des collaborateurs est refusé.
**Simplification assumée** : 6 tableaux seulement ; pas d'export PDF ni CSV via ce bouton (S-RX-06).

### RG-GTA-105 — Contenu de l'export : filtres, colonnes, lignes
**Statut** : Proposée
**Validation** : non validée (question QRE-03)
**Source** : D-052 points 1 et 8 ; D-006 ; D-024 ; D-026 (QR-12) ; D-053 (d).
**Règle** :
1. L'export reprend **les filtres, la recherche et le tri affichés** à l'écran, sur **toutes les pages** (et non les 25 lignes de la page courante).
2. Les **colonnes** sont celles **affichées à l'écran** (choix des colonnes de D-052 point 8), **parmi les colonnes autorisées** au profil (RG-GTA-106). Une colonne masquée à l'écran n'est pas exportée.
3. La **première ligne** contient les en-têtes, avec les **libellés RH** de l'écran ; pour les tableaux d'import, **libellé et nom technique** (« Adresse e-mail (email) », D-027 Q-UX-03).
4. **Limite** : **5 000 lignes** par export (comme l'import, D-026). Au-delà : « Trop de lignes : affine ta recherche ou tes filtres. » Rien n'est exporté. *Complété par D-106 (N-04) : les exports **refusés** (droits, vue, colonne interdite, liste vide, trop de lignes, nom de liste inconnu) comptent aussi dans la limite de **5 exports par 10 minutes et par personne**, tous tableaux confondus ; le compteur est stocké en base, partagé entre toutes les instances du serveur.*
5. Une **feuille « Informations »** accompagne le tableau : titre du tableau, date et heure (heure de Paris), vue (RH ou manager), nombre de lignes, et la mention « Document confidentiel, données personnelles. Ne pas diffuser, ne pas conserver au-delà du besoin, supprimer le fichier après usage. » (D-106 N-01 ; pour les candidats, ajout d'une ligne « Ne pas conserver plus de 2 ans après le dernier contact. »). **Ni le texte de recherche, ni le nom de l'auteur** n'y figurent. *D-106 N-01 : cette mention est aussi **affichée à l'écran avant le téléchargement**, pour le CSV comme pour l'Excel.* *D-106 N-02 : la neutralisation des formules s'applique à **toute cellule texte**, sans liste de champs.*
6. **Liste des collaborateurs** : le filtre « Statut » est respecté (RH : « Actifs » par défaut). Les inactifs ne sortent que si le RH_ADMIN les a affichés (D-024).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Soldes d'un **freelance** : la cellule contient le texte « Non applicable (freelance) », comme à l'écran (RG-GTA-27).
- **Solde négatif** : exporté tel quel (D-017), nombre négatif.
- Texte de recherche contenant un nom : il filtre le contenu mais n'apparaît pas dans le fichier.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** 1091 exporte la liste des collaborateurs le 15/12/2026 avec le filtre « Statut : Actifs », **alors** le fichier contient **1 ligne d'en-têtes + 73 lignes** **et** la ligne de 1004 indique un solde CP de 13,4 **et** celle de 1062 (freelance) « Non applicable (freelance) ».
- **Étant donné** la même liste affichée avec la recherche « fon » (une seule page), **quand** 1091 exporte, **alors** le fichier contient exactement les lignes affichées par le filtre, toutes pages comprises, **et** « fon » n'apparaît nulle part dans le fichier.
- **Étant donné** que 1091 a masqué la colonne « E-mail » à l'écran, **quand** elle exporte, **alors** le fichier ne contient pas cette colonne (QRE-03 option A).
- **Étant donné** un tableau de 5 001 lignes (jeu de test technique), **quand** le RH_ADMIN exporte, **alors** « Trop de lignes… » s'affiche **et** aucun fichier n'est créé.
**Simplification assumée** : pas de mise en forme avancée, pas de formules, pas de graphiques (S-RX-06).

### RG-GTA-106 — Colonnes et données exclues
**Statut** : Proposée
**Validation** : non validée (QRE-01 tranchée ; e-mail retiré des colonnes du manager le 18/11/2026, D-060)
**Source** : D-060 ; D-017 ; D-026 (QR-02) ; D-038 point 12 ; D-051 (QR-18 à QR-26) ; RG-GTA-85 ; RGPD art. 5 §1 c ; D-053 (d).
**Règle** :
1. **Colonnes autorisées au maximum** (aucune autre ne peut être exportée) :

| Tableau | RH_ADMIN | MANAGER |
|---|---|---|
| Liste des collaborateurs | Identifiant, nom, prénom, e-mail, poste, service, type de contrat, catégorie, taux de temps de travail, statut (et motif), date d'embauche, date de fin de contrat, manager, solde CP, solde RTT, niveau de formation, compétences clés | Identifiant, nom, prénom, poste, service, type de contrat, date d'embauche, manager, solde CP, solde RTT (**sans e-mail**, D-060) |
| Qui est absent cette semaine ? | Nom, prénom, **« Absent(e) »**, date de début, date de fin, matin / après-midi | idem |
| Jours d'absence du mois | Nom, prénom, nombre de jours (tous types additionnés) | idem |
| Avertissements du rapport | Ligne, identifiant, colonne (libellé + nom technique), valeur en cause (masquée si salaire ou date de naissance), raison, niveau, état | — |
| Rejets, incohérences, corrections | Mêmes colonnes que l'historique (RG-GTA-33 et 91), **sans nom ni prénom** | — |
| Historique des imports | Date, auteur, nom du fichier, compteurs | — |

2. **Toujours exclus, pour tous les rôles, y compris le RH_ADMIN** : **salaire brut**, **date de naissance** (et tout âge qui en découle), données de connexion (identifiant de compte, mot de passe, empreintes), **type, motif et commentaire d'une absence** (jamais « Maladie », donnée de santé), motifs de refus, notes ou évaluations d'entretien, données de candidats.
3. Les valeurs de `salaire_brut_mensuel` et de `date_naissance` éventuellement présentes dans les tableaux d'import sont **« valeur masquée »** dans le fichier, comme dans l'historique (D-026, QR-02).
4. Le manager n'exporte **jamais** d'inactif (D-024, D-032).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- 1002 exporte « Qui est absent cette semaine ? » alors que 1004 a une Maladie validée : une seule colonne « Absent(e) », pas de type.
- Un RH_ADMIN réclame le salaire « pour une analyse » : hors de l'export (option B de QRE-01 écartée par la recommandation).
**Critères d'acceptation** :
- **Étant donné** la liste des collaborateurs exportée par 1091, **quand** on ouvre le fichier, **alors** aucune colonne « salaire », « date de naissance » ou « âge » n'existe, **et** aucune cellule ne contient 5850,40 (salaire de 1091) ni 24/11/1981 (naissance de 1001).
- **Étant donné** une Maladie de 1004 prise en compte du lundi 14/12/2026 au mardi 15/12/2026, **quand** 1002 exporte « Qui est absent cette semaine ? » le 14/12/2026, **alors** la ligne « FONTAINE Christophe — Absent(e) — 14/12/2026 — 15/12/2026 » existe **et** le mot « Maladie » n'apparaît dans **aucune** cellule ni dans la feuille « Informations ».
- **Étant donné** la liste exportée par 1002, **quand** on l'ouvre, **alors** elle ne contient ni 1008 ni 1011 (inactifs) **et** aucune colonne « e-mail », « catégorie », « taux », « niveau de formation », « compétences clés » (réservées au RH_ADMIN) ; **quand** 1002 tente d'ajouter la colonne e-mail par un appel direct à l'export, **alors** le serveur la refuse et aucun fichier n'est fourni.
- **Étant donné** une copie du fichier conforme où le `salaire_brut_mensuel` de 1004 vaut `abc` (ligne rejetée), **quand** 1091 exporte l'historique des rejets, **alors** la valeur en cause est « valeur masquée » (QRE-02 option A).
**Simplification assumée** : aucune.

### RG-GTA-107 — Sécurité du contenu et formats
**Statut** : Proposée
**Source** : D-026 (QR-05) ; D-037 point 9 ; D-017 ; RG-GTA-36 ; RGPD art. 32 ; D-053 (d).
**Règle** :
1. **Neutralisation des formules** (D-026, QR-05) : toute cellule de **texte** qui commence par `=`, `+`, `-` ou `@` est enregistrée comme **texte**, jamais comme formule, de façon à ne pas s'exécuter dans Excel. Le texte reste lisible tel qu'il est.
2. Les **nombres** (soldes, jours, taux) restent des **nombres** : un solde négatif `-2,0` n'est pas touché (D-037 point 9, D-017).
3. **Formats** : dates en JJ/MM/AAAA, de vraies dates Excel ; soldes avec **une décimale** ; identifiants sous forme de nombres ; textes en UTF-8 avec accents ; aucune formule dans le fichier.
4. Le fichier n'est **pas conservé** sur le serveur : il est fabriqué à la demande et envoyé à la personne (comme le fichier d'import, D-026 QR-10).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Intitulé ou nom qui ressemble à une formule : peu probable (l'import les rejette, RG-GTA-36), mais les valeurs du **rapport** (valeur en cause d'une ligne rejetée) peuvent en contenir.
**Critères d'acceptation** :
- **Étant donné** une copie du fichier conforme où le `nom` de 1004 vaut `=1+1` (ligne 5 rejetée, RG-GTA-36), **quand** 1091 exporte les avertissements/rejets du rapport (QRE-02 option A), **alors** la cellule « Valeur en cause » contient le **texte** `=1+1` **et** Excel ne la calcule pas.
- **Étant donné** une copie du fichier conforme où le `solde_cp` de 1004 vaut `-2.0`, **quand** 1091 exporte la liste des collaborateurs, **alors** la cellule de 1004 contient le **nombre** −2,0 (et non un texte).
- **Étant donné** la liste exportée, **quand** on regarde la colonne « Date d'embauche » de 1001, **alors** elle contient une vraie date au format 01/02/2022.
**Simplification assumée** : neutralisation par passage en texte (pas d'analyse du contenu).

### RG-GTA-108 — Nom du fichier
**Statut** : Proposée
**Source** : D-053 (d) ; minimisation.
**Règle** : le nom du fichier est `sirh_<tableau>_<AAAA-MM-JJ>_<HH>h<MM>.xlsx`, en minuscules, **sans accent ni espace**, avec la date et l'heure de Paris. Valeurs de `<tableau>` :

| Tableau | `<tableau>` |
|---|---|
| Liste des collaborateurs | `collaborateurs` |
| Qui est absent cette semaine ? | `absents-semaine` |
| Jours d'absence du mois | `jours-absence-mois` |
| Avertissements du rapport | `import-avertissements` |
| Rejets, incohérences, corrections | `import-historique-rejets` |
| Historique des imports | `import-historique` |

Le nom ne contient **jamais** un nom de personne, un identifiant, un texte de recherche ni un filtre (le fichier peut être déposé n'importe où).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Deux exports dans la même minute → même nom ; le navigateur ajoute son propre suffixe, ce n'est pas un doublon applicatif.
**Critères d'acceptation** :
- **Étant donné** 1091 qui exporte la liste des collaborateurs le mardi 15/12/2026 à 14 h 30, **quand** le fichier est téléchargé, **alors** il s'appelle `sirh_collaborateurs_2026-12-15_14h30.xlsx`.
- **Étant donné** 1002 qui exporte « Qui est absent cette semaine ? » le lundi 14/12/2026 à 09 h 05 après avoir cherché « fontaine », **alors** le fichier s'appelle `sirh_absents-semaine_2026-12-14_09h05.xlsx` (sans « fontaine »).
**Simplification assumée** : aucune.

### RG-GTA-109 — Traçabilité de l'export
**Statut** : Proposée
**Source** : CDC §11 (journalisation) ; D-033 ; D-051 (QR-22, journal des absences) ; RGPD art. 5 §2 et 32 ; D-053 (d).
**Règle** : chaque export réussi est enregistré, **non modifiable** : date et heure, **identifiant de l'auteur**, vue active, tableau, **nombre de lignes**, **liste des colonnes** exportées, filtres de statut et de service (sans texte de recherche). Le **contenu exporté n'est jamais** copié dans le journal. Un export **refusé** (droits, vide, trop de lignes) est aussi enregistré avec son motif. Le journal est lisible par les RH_ADMIN. **Conservation** : alignée sur le journal des absences (aucune purge pendant le projet ; en production à fixer par rgpd-securite).
**Rôles concernés** : RH_ADMIN (lecture) ; système.
**Cas limites** :
- Export de 0 ligne → refusé, enregistré avec « Aucune ligne à exporter ».
**Critères d'acceptation** :
- **Étant donné** que 1091 exporte la liste des collaborateurs le 15/12/2026 à 14 h 30 (73 lignes), **quand** un RH_ADMIN ouvre le journal, **alors** il lit « 15/12/2026 14:30 — 1091 — Vue RH — Liste des collaborateurs — 73 lignes — colonnes : … » **et** aucun nom, solde ni e-mail de collaborateur n'y figure.
- **Étant donné** que 1004 appelle directement l'export, **quand** un RH_ADMIN ouvre le journal, **alors** il y voit « Export refusé — 1004 — droits insuffisants ».
**Simplification assumée** : aucune.

---

---

# PARTIE E — Liste et fiche collaborateur

> **Idée directrice** : la liste et la fiche montrent **ce que le rôle a le droit de voir, pas un champ de plus**. Le serveur n'envoie jamais une valeur interdite (elle n'est pas seulement cachée à l'écran). Maquette validée : `docs/maquettes/recherche-collaborateurs.md` (D-060). Date de référence des exemples : mardi 15/12/2026 ; fichier conforme importé le 30/11/2026 (73 actifs d'après RG-GTA-96).

### RG-GTA-44 — Liste : colonnes autorisées et colonnes par défaut selon le rôle
**Statut** : Proposée
**Source** : CDC §5.2 ; D-006 ; D-017 ; D-024 ; D-052 point 8 ; D-060 (QF-01, QF-08) ; RG-GTA-106 ; rgpd (matrice).
**Règle** :
1. **Colonnes que la personne peut afficher** (liste fermée, le choix des colonnes ne propose rien d'autre) :

| Colonne | RH_ADMIN (vue RH) | MANAGER (vue manager) |
|---|---|---|
| Identifiant, Nom, Prénom, Poste, Service, Type de contrat | oui | oui |
| Date d'embauche, Manager, Solde CP, Solde RTT | oui | oui |
| Statut (Actif/Inactif), E-mail, Catégorie, Taux de temps de travail, Date de fin de contrat, Niveau de formation, Compétences clés | oui | **non** |
| **Salaire, date de naissance, âge, profil d'accès** | **jamais** | **jamais** |

2. **Colonnes par défaut** : RH_ADMIN = Identifiant, Nom, Prénom, Poste, Service, Type de contrat, Statut ; MANAGER = Identifiant, Nom, Prénom, Poste, Service, Type de contrat. La colonne **Nom est toujours affichée**.
3. Le **COLLABORATEUR n'a pas de liste** (il n'a que sa fiche) : un appel direct à la liste est refusé.
4. Le serveur n'envoie **que** les colonnes demandées **et** autorisées ; une colonne interdite demandée par un appel direct est **refusée**.
5. Les largeurs et le choix des colonnes sont mémorisés **dans le navigateur seulement**, sans donnée personnelle, jamais en base (QF-08).
6. Soldes d'un **freelance** : « Non applicable (freelance) » ; d'un **stagiaire** : « Non applicable (stagiaire) » ; solde négatif : « −2,0 j (négatif) » (D-008, D-017, RG-GTA-27, 43).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Valeur absente (ex. fin de contrat d'un CDI) → « (vide) », jamais « null ».
- Manager hors de la ligne du MANAGER connecté ou inactif : le **nom** s'affiche, sans lien (RG-GTA-49).
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 (RH_ADMIN, vue RH) ouvre « Colonnes », **alors** elle peut cocher « E-mail », « Solde CP » et « Compétences clés » **et** ne voit ni « Salaire », ni « Date de naissance », ni « Profil d'accès ».
- **Étant donné** 1002 (MANAGER, vue manager), **quand** il ouvre « Colonnes », **alors** il ne voit ni « E-mail », ni « Catégorie », ni « Taux de temps de travail », ni « Niveau de formation », ni « Compétences clés », ni « Statut » ; **quand** il demande par appel direct la colonne e-mail, **alors** le serveur refuse.
- **Étant donné** 1091 qui affiche « Solde CP », **quand** la liste montre 1062 (Freelance) et 1004, **alors** 1062 affiche « Non applicable (freelance) » et 1004 « 13,4 ».
- **Étant donné** 1004 (COLLABORATEUR), **quand** il ouvre l'adresse de la liste, **alors** « Oups, cette page n'est pas pour toi. ».
**Simplification assumée** : aucune.

### RG-GTA-45 — Liste : tri A→Z, 25 lignes par page, filtres
**Statut** : Proposée
**Source** : CDC §5.2 (pagination) ; D-052 points 1 et 8 ; D-060 (tri par nom A→Z, 25 lignes par page) ; RG-GTA-101 (début de mot).
**Règle** :
1. **Tri par défaut : nom de A à Z**, sans tenir compte des majuscules ni des accents ; à nom égal, **prénom** puis **identifiant** croissants. La personne peut trier une autre colonne (croissant ou décroissant) d'un clic sur l'en-tête.
2. **25 lignes par page**. Le titre dit « 1 à 25 sur N » avec N = nombre de lignes **après filtres**, et la dernière page peut en contenir moins. Les boutons Précédent et Suivant ne s'affichent actifs que s'il existe une page avant ou après.
3. **Filtres** : un champ par colonne (texte = **début de mot**, comme RG-GTA-101 ; listes pour Service, Type de contrat et, pour le RH_ADMIN, Statut). Plusieurs filtres se cumulent (« et »). Jamais de filtre sur le salaire, la date de naissance ni le profil d'accès.
4. Le tri, la page et les filtres sont calculés **par le serveur** ; le navigateur ne reçoit jamais plus de 25 lignes. Le texte filtré n'est jamais mis dans l'adresse ni journalisé (RG-GTA-102 point 5).
5. Aucune ligne après filtre : « Aucun collaborateur ne correspond à ces filtres. » avec un bouton « Retirer les filtres ».
6. Un changement de tri ou de filtre **revient à la page 1**.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Exactement 25 lignes → une seule page, boutons inactifs.
- Exactement 26 lignes → page 2 avec 1 ligne.
- Deux « MEYER » (1001 Sophie et 1006 Camille) → classés par prénom : Camille avant Sophie.
- Accent ou majuscule dans le nom : « Hélène » se range comme « Helene ».
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé le 30/11/2026, **quand** 1091 ouvre la liste le 15/12/2026 avec le statut « Actifs » (73 lignes), **alors** la page 1 contient **25 lignes** classées par nom de A à Z, le titre indique « 1 à 25 sur 73 », la page 3 contient **23 lignes**.
- **Étant donné** la même liste avec le statut « Tous » (1001 actif et 1006 inactif), **quand** 1091 filtre le nom « meyer », **alors** MEYER Camille (1006) apparaît **avant** MEYER Sophie (1001).
- **Étant donné** 1091 sur la page 2, **quand** elle clique sur l'en-tête « Nom » pour trier Z→A, **alors** la liste revient à la page 1.
**Simplification assumée** : pas de tri sur plusieurs colonnes à la fois.

### RG-GTA-46 — Liste : statut inactif et périmètre
**Statut** : Proposée
**Source** : D-004 ; D-006 ; D-024 ; D-032 ; RG-GTA-26 ; RG-GTA-96 ; D-060.
**Règle** :
1. Une personne est **inactive** quand son contrat est échu (RG-GTA-26) ; le statut est calculé **au jour de la consultation**.
2. **RH_ADMIN, vue RH** : toute l'entreprise ; le filtre « Statut » est **sur « Actifs » par défaut**, le titre le rappelle (« 73 actifs ») ; il peut choisir « Inactifs » ou « Tous ». Une ligne inactive porte le badge neutre **« Inactif »**, entier, jamais rogné ; le motif (« contrat échu le … ») figure dans la fiche.
3. **MANAGER, vue manager** : sa **ligne hiérarchique** (directs et indirects, en traversant les managers inactifs, D-006 et D-032) **plus sa propre fiche** (badge « Toi »). **Jamais d'inactif**, pas de filtre « Statut ».
4. Un manager sans personne active dans sa ligne voit sa propre ligne et « Aucun collaborateur dans ton équipe pour le moment. » (RG-GTA-95 point 3).
5. Un export de la liste suit les mêmes règles (RG-GTA-105).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Un contrat qui échoit **aujourd'hui** (date de fin = jour de consultation) : la personne reste active jusqu'au lendemain (RG-GTA-26).
- Une personne passée inactive pendant que la liste est ouverte : elle disparaît à la page suivante pour un manager.
**Critères d'acceptation** :
- **Étant donné** le fichier conforme importé, **quand** 1091 ouvre la liste, **alors** 1006 (CDD terminé le 28/10/2024) **n'apparaît pas** ; **quand** elle choisit le statut « Tous », **alors** 1006 apparaît avec le badge « Inactif ».
- **Étant donné** le même import, **quand** 1094 (MANAGER) ouvre sa liste, **alors** elle contient 1001 (via 1006 inactif) **et** 1002, **et ne contient pas** 1006 **et** il n'existe pas de filtre « Statut ».
- **Étant donné** le même import, **quand** 1002 ouvre sa liste, **alors** elle contient 1002 (badge « Toi ») et 1004, **et ne contient pas** 1001 ni 1094.
**Simplification assumée** : aucune.

### RG-GTA-47 — Fiche : blocs et champs visibles selon le rôle
**Statut** : Proposée
**Validation** : non validée (hypothèses de la maquette R-15 validées par D-060 ; point à confirmer : fin de contrat et taux visibles du manager)
**Source** : CDC §5.2 (« tous les champs du CSV de façon lisible ») ; D-006 ; D-017 ; D-032 ; D-057 ; D-060 (QF-07, QF-14) ; RGPD art. 5 §1 c.
**Règle** : **une seule fiche, une seule page, sans onglets**. Le serveur n'envoie **que** les champs autorisés :

| Bloc | RH_ADMIN (toute fiche, active ou inactive) | MANAGER (fiche active de sa ligne + la sienne) | COLLABORATEUR (sa fiche seulement) |
|---|---|---|---|
| En-tête : NOM Prénom, poste, service, identifiant, badge « Inactif » | oui | oui (jamais d'inactif) | oui |
| Identité : identifiant, **e-mail** | oui | identifiant seulement, **pas d'e-mail** | oui |
| Date de naissance et âge | date **masquée** + « Afficher » ; âge calculé | **jamais** | **sa** date masquée + « Afficher » ; âge calculé |
| Poste et service : intitulé, service ; catégorie | oui | intitulé et service, **pas la catégorie** | oui |
| Manager : nom (lien selon RG-GTA-49) | oui | oui | oui |
| Contrat : type, date d'embauche, ancienneté, date de fin, taux de temps de travail | tous | tous (D-060, à confirmer) | tous |
| Soldes CP et RTT | oui | oui (D-017) | oui |
| Salaire brut mensuel | **masqué** + « Afficher » | **jamais** | **le sien** masqué + « Afficher » |
| Niveau de formation, compétences clés | oui | **non** | oui |
| Profil d'accès | oui | non | non |

1. **Ancienneté** = durée entre la date d'embauche et la date de consultation, en années et mois complets. Pour 1004 (embauche le 01/10/2007), le 15/12/2026 : **19 ans et 2 mois**.
2. **Âge** = années complètes à la date de consultation. Pour 1004 (naissance le 22/12/1986), le 15/12/2026 : **39 ans**.
3. Soldes d'un freelance ou stagiaire : « Non applicable (freelance) / (stagiaire) » ; solde négatif en clair (D-017).
4. Valeur absente : « (vide) ». Les compétences, séparées par `|` dans le fichier, s'affichent séparées par des virgules.
5. **Collaborateur sans manager** (ex. 1094) : « Manager : aucun. Absences et entretiens traités par le RH_ADMIN désigné pour le service DIR. » **Manager inactif** (ex. 1001, manager 1006) : pour le RH_ADMIN, nom + « inactif » ; pour le manager, nom seul.
**Rôles concernés** : RH_ADMIN, MANAGER, COLLABORATEUR.
**Cas limites** :
- Anniversaire le jour même (âge qui change à minuit) : le calcul se fait à la date du jour.
- Contrat échoit à la date de consultation : fiche active (RG-GTA-26).
- Fiche d'un freelance (1062) : soldes « Non applicable (freelance) ».
**Critères d'acceptation** :
- **Étant donné** 1091 (RH_ADMIN, vue RH), **quand** elle ouvre la fiche de 1004 le 15/12/2026, **alors** elle voit e-mail c.fontaine@entreprise.fr, manager FRANCOIS Adrien (1002), CP 13,4, RTT 2,0, ancienneté « 19 ans et 2 mois », âge « 39 ans », **et** la date de naissance et le salaire sont masqués.
- **Étant donné** 1002 (MANAGER), **quand** il ouvre la fiche de 1004, **alors** il voit identifiant, poste, service, type de contrat, date d'embauche 01/10/2007, soldes **et ne voit ni e-mail, ni date de naissance, ni âge, ni salaire, ni catégorie, ni niveau de formation, ni compétences clés, ni profil d'accès** ; un appel direct au service de la fiche **ne renvoie pas** ces champs dans sa réponse.
- **Étant donné** 1004 (COLLABORATEUR), **quand** il ouvre sa fiche, **alors** il voit tous les blocs de sa fiche, dont son e-mail et ses soldes, avec date de naissance et salaire masqués ; **quand** il ouvre l'adresse de la fiche de 1005, **alors** « Oups, cette page n'est pas pour toi. ».
- **Étant donné** 1094 (sans manager), **quand** 1091 ouvre sa fiche, **alors** le bloc manager affiche « Manager : aucun. Absences et entretiens traités par le RH_ADMIN désigné pour le service DIR. ».
**Simplification assumée** : pas de « dossier RH » séparé (module D hors périmètre) ; ancienneté en années et mois, sans règle de conventions collectives.

### RG-GTA-48 — Fiche : salaire et date de naissance masqués, bouton « Afficher »
**Statut** : Proposée
**Source** : D-038 point 12 ; D-060 (QF-07) ; RGPD art. 5 §1 c et art. 32 ; RG-GTA-89 point 5 ; RG-GTA-106 point 2.
**Règle** :
1. **RH_ADMIN** : le **salaire brut mensuel** et la **date de naissance** de n'importe quelle fiche sont **masqués par défaut** (« •••• ») avec un bouton **« Afficher »** ; un clic les révèle sans recharger la page, un bouton « Masquer » les cache de nouveau, et ils sont **de nouveau masqués en quittant la page** (jamais dans l'adresse, jamais mis en cache).
2. **MANAGER, en vue manager** : ces deux valeurs **ne sont jamais affichées ni envoyées par le serveur**, pour aucune fiche de sa ligne. Aucun bouton « Afficher ». (Sa propre fiche est vue en **vue collaborateur**, point 3.)
3. **COLLABORATEUR** (et toute personne en **vue collaborateur**) : voit **les siens uniquement**, masqués par défaut avec « Afficher ».
4. La valeur n'est transmise **qu'après le clic « Afficher »** par un appel contrôlé par le serveur (rôle réel, vue active, périmètre) ; un appel direct d'un rôle non autorisé est **refusé**.
5. **Journalisation de chaque « Afficher »** : non prévue par le CDC ni par D-060 ; **question QL-01** ci-dessous, à trancher avec rgpd-securite. Tant que l'équipe n'a pas répondu, aucune trace n'est exigée par cette règle.
6. Le salaire et la date de naissance restent **exclus** de la liste, de la recherche, des filtres et de l'export (RG-GTA-44, 106).
**Rôles concernés** : RH_ADMIN, COLLABORATEUR (le sien) ; MANAGER : aucun accès.
**Cas limites** :
- RH_ADMIN en **vue collaborateur** : il ne voit que sa propre fiche, avec ses propres valeurs masquées (RG-GTA-98).
- Une fiche sans valeur (champ vide) : « (vide) », sans bouton.
- Quitter la page puis revenir : valeur de nouveau masquée.
**Critères d'acceptation** :
- **Étant donné** 1091, **quand** elle ouvre la fiche de 1001, **alors** la date de naissance et le salaire sont « •••• » ; **quand** elle clique sur « Afficher » pour le salaire, **alors** « 2151,01 » apparaît **et** la date de naissance reste masquée ; **quand** elle quitte puis rouvre la fiche, **alors** les deux sont de nouveau masqués.
- **Étant donné** 1002 (MANAGER), **quand** il appelle directement le service de révélation du salaire de 1004, **alors** l'accès est refusé **et** aucune valeur n'est renvoyée.
- **Étant donné** 1004 (COLLABORATEUR), **quand** il clique sur « Afficher » sur sa fiche, **alors** sa date de naissance « 22/12/1986 » apparaît ; **quand** il appelle directement la révélation du salaire de 1005, **alors** l'accès est refusé.
- **Étant donné** 1091 en « Vue collaborateur », **quand** elle ouvre sa propre fiche, **alors** son salaire (5850,40) est masqué avec « Afficher » ; **quand** elle appelle directement la révélation du salaire de 1001, **alors** l'accès est refusé (RG-GTA-98).
**Simplification assumée** : aucune.

### RG-GTA-49 — Fiche : lien vers le manager et accès refusé
**Statut** : Proposée
**Source** : D-006 ; D-032 ; D-057 ; D-060 (QF-17) ; RG-GTA-98, 103.
**Règle** :
1. Dans le bloc « Manager », le **nom** du manager s'affiche toujours (sauf « aucun manager »). Il devient un **lien vers sa fiche seulement si le serveur autorise cette fiche** pour la personne connectée ; sinon c'est un **texte sans lien**.
2. **RH_ADMIN en vue RH** : lien vers toute fiche, y compris un manager inactif (mention « inactif »).
3. **MANAGER** : lien seulement si le manager appartient à **sa ligne** (ou est lui-même) **et** est **actif** ; sinon le nom seul (D-032).
4. **COLLABORATEUR** : lien seulement si le serveur autorise la fiche (en pratique, jamais pour un autre que lui).
5. Une fiche **hors périmètre, inexistante ou inactive (pour un manager)** renvoie **la même page** « Oups, cette page n'est pas pour toi. » (RG-GTA-103 point 3), même durée et même forme.
**Rôles concernés** : RH_ADMIN, MANAGER, COLLABORATEUR.
**Cas limites** :
- 1094 ouvre la fiche de 1001 (manager 1006, inactif) : le nom de 1006 s'affiche, sans lien.
- 1002 est manager de 1004 mais **son propre** manager 1094 est hors de sa ligne : sur sa propre fiche, 1094 s'affiche **sans lien**.
**Critères d'acceptation** :
- **Étant donné** 1091 (vue RH), **quand** elle ouvre la fiche de 1001, **alors** « Manager : MEYER Camille (1006) — inactif » est un lien qui ouvre la fiche de 1006.
- **Étant donné** 1094 (MANAGER), **quand** il ouvre la fiche de 1001, **alors** le manager « MEYER Camille » s'affiche **sans lien**.
- **Étant donné** 1002, **quand** il ouvre sa propre fiche, **alors** le manager « PERRIN Francois » (1094) s'affiche **sans lien** ; **quand** il ouvre l'adresse de la fiche de 1094, **alors** « Oups, cette page n'est pas pour toi. ».
**Simplification assumée** : aucune.

---

## Simplifications assumées de ce lot (à reprendre dans `docs/regles/simplifications.md`, le README et le rapport)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-RX-01 | Seuls 5 avertissements sont corrigeables, un par un, sans correction « en lot ». | Éviter qu'une retouche de masse contourne le fichier source. |
| S-RX-02 | Une correction manuelle **n'est pas conservée au réimport** (le fichier l'emporte, D-015, D-027). Le rapport d'import n'est jamais réécrit. Il faut aussi corriger le **fichier source**. | Cohérence avec D-027 (avertissements répétés à l'identique). |
| S-RX-03 | Pas de bouton « annuler la correction » : on corrige à nouveau (chaque correction est tracée). | Simplicité. |
| S-RX-04 | Pas de profil « RH + manager » dans le CSV : un RH_ADMIN a une vue manager si sa **hiérarchie** le justifie. Une seule vue active à la fois. | Le profil du CSV est unique. |
| S-RX-05 | Recherche par **début de mot** uniquement, sans tolérance aux fautes, ni par service ni par date ; **2 caractères minimum, 50 maximum** ; e-mail cherchable par le RH_ADMIN seulement ; la recherche mène à la **fiche seule** (pas de dossier ni de liste par poste, D-057). | Prévisible, testable, minimisation. |
| S-RX-07 | « Confirmer sans modifier » limité aux 3 avertissements de dates ; une vérification n'est pas conservée au réimport. | Les erreurs de structure (manager) ne sont pas des valeurs « justes ». |
| S-RX-08 | Rapport corrigeable **6 mois** (même quantième), fenêtre fixe ; au-delà, on réimporte. | Conservation limitée (D-033, RGPD). |
| S-RX-09 | Refus « fiche modifiée depuis » sur la fiche entière hors soldes, sans fusion des deux modifications. | Simplicité, exactitude des données. |
| S-RX-10 | Motif de correction : 3 valeurs fixes, obligatoire pour le seul manager. | Le manager commande droits et valideurs. |
| S-RX-06 | Export Excel simple : 6 tableaux, 5 000 lignes, sans mise en forme avancée, **salaire et date de naissance toujours exclus**, aucun export des candidats ni des entretiens. | Minimisation des données personnelles. |

## Questions à trancher par l'équipe

**(e) Liste et fiche (nouvelle)**

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QL-01** | Faut-il **tracer chaque clic « Afficher »** (salaire, date de naissance) d'un RH_ADMIN sur la fiche d'une autre personne (qui, quelle fiche, quand, jamais la valeur) ? | **A.** Oui. **B.** Non. | **A** : donnée sensible, coût faible, bon argument en soutenance. À valider avec rgpd-securite. |
| **QL-02** | **Fin de contrat et taux de temps de travail** visibles du manager sur la fiche (RG-GTA-47) ? La maquette dit oui (blocs identiques), la matrice laissait la question ouverte. | **A.** Oui. **B.** Non. | **A** (déjà dans la maquette validée, D-060). |

**(a) Corriger les avertissements**

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QRA-01** | Quels avertissements sont corrigeables ? | **A.** Les 5 avertissements de donnée (âge, CDD/Stage sans fin, CDI avec fin, manager soi-même, boucle). **B.** A + le **solde négatif**. **C.** Tous. | **A** : le solde négatif est voulu **visible et transparent** (D-017) et les soldes sont protégés (D-015) ; permettre de le retoucher ouvrirait une correction de solde hors du circuit des absences. Les autres avertissements sont normaux ou relèvent d'une autre personne. |
| **QRA-02** | Au réimport, que devient une correction manuelle ? | **A.** Le **fichier l'emporte** : la correction est remplacée et signalée dans le rapport. **B.** La correction est **protégée** tant que la valeur du fichier n'a pas changé. **C.** Le réimport est bloqué tant qu'une correction existe. | **A** : respecte D-015 (mise à jour par le fichier) et D-027 Q-UX-09 (avertissements répétés à l'identique). B demande de mémoriser « valeur du fichier d'origine » (donnée de plus à protéger). À documenter dans le README : « corriger aussi le fichier source ». |
| **QRA-03** | Faut-il un bouton **« Confirmer sans modifier »** (valeur vérifiée, ex. un apprenti de 15 ans, RG-GTA-20) ? | **A.** Oui : l'avertissement passe « Vérifié par 10xx le … », tracé, remis « À corriger » au réimport. **B.** Non : on ne peut que corriger ou laisser. | **A** : évite de modifier une donnée juste pour faire disparaître un avertissement (c'est le piège le plus probable). Non traité dans les règles ci-dessus tant que l'équipe n'a pas répondu. |

**(a bis) Compléments de la partie A (RG-GTA-110 à 113)**

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QC-01** (ux-ui) | « Confirmer sans modifier » : (a) quels avertissements ; (b) propre fiche ; (c) compteur. | (a) A. les 3 de dates ; B. les 5. (b) A. exclue ; B. permise. (c) A. « vérifiés » séparé ; B. compté « corrigé ». | **A, A, A** (retenu dans RG-GTA-110). |
| **QC-02** (ux-ui) | Motif de correction. | A. obligatoire pour le manager seulement ; B. aucun ; C. pour toutes. | **A** pour l'obligation, **motif facultatif** pour les dates (RG-GTA-113). |
| **QC-11** (ux-ui) | Rapport de plus de 6 mois. | Règle à écrire. | Écrite : RG-GTA-111. |
| **QRC-01** | Faut-il exiger le commentaire quand le motif est « Autre » ? | **A.** Non. **B.** Oui. | **A** (simplicité) ; la règle l'accepte tel quel. |
| **QRC-02** | « Fiche modifiée depuis » : que compare-t-on ? | **A.** La fiche entière hors soldes. **B.** Seulement les colonnes en cause. | **A** : le recontrôle dépend aussi du type de contrat et de la date d'embauche (RG-GTA-90). |

**(b) Vues multiples**

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QRV-01** | La vue active **restreint-elle les droits réels** ou est-elle un simple affichage ? | **A.** Affichage seulement : les droits suivent toujours le profil. **B.** La vue **plafonne** les droits (RG-GTA-98). | **B** : moindre privilège, évite une action RH faite par erreur en vue collaborateur, et permet de montrer au jury ce que voit un collaborateur. |
| **QRV-02** | Un **RH_ADMIN qui a une équipe** a-t-il une vue manager ? | **A.** Oui, **seulement s'il a au moins un subordonné actif**. **B.** Jamais (il utilise la vue RH et un filtre). **C.** Toujours. | **A** : cohérent avec D-006 et le valideur (RG-GTA-72), sans écran vide pour 1091, 1093, 1095, 1014 (personne ne dépend d'eux dans le fichier remis). |
| **QRV-03** | Quelle **vue à la connexion** ? | **A.** La plus haute (RH > manager > collaborateur). **B.** Toujours la vue collaborateur. **C.** La dernière utilisée. | **A** : cohérent avec la démonstration (1091 arrive en vue RH) et avec D-042 (**rien n'est mémorisé** par personne, ce qui écarte C). |
| **QRV-04** | Où apparaissent les **demandes à valider** d'un RH_ADMIN qui est valideur à la fois comme RH désigné et comme manager direct ? | **A.** Réparties : celles de son équipe en vue manager, celles de sa désignation en vue RH. **B.** **Toutes** en vue RH ; la vue manager ne montre que sa ligne. | **B** : une seule liste complète, aucune demande oubliée entre deux vues. |

**(c) Recherche depuis l'accueil**

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QRS-01** | Les **inactifs** dans la recherche du RH_ADMIN ? | **A.** Exclus par défaut, case « Inclure les inactifs ». **B.** Toujours inclus avec un badge. **C.** Jamais trouvés (filtre de la liste seulement). | **A** : cohérent avec le filtre « Statut : Actifs » de RG-GTA-26 et D-024. |
| ~~QRS-02~~ | **Retirée** (D-057, D-059) : la recherche mène uniquement à la fiche Profil ; plus de « dossier » ni de « poste » (RG-GTA-103 réécrite). | — | — |
| **QRS-03** | Nombre de **suggestions** ? | **A.** 8 + « Voir tous les résultats ». **B.** 5. **C.** Tous, sans limite. | **A** : lisible sur téléphone (D-035) et complet grâce au lien. |

**(d) Export Excel**

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QRE-01** | **Salaire et date de naissance** dans l'export du RH_ADMIN ? | **A.** Toujours exclus, pour tous. **B.** Le RH_ADMIN peut les ajouter, avec journal. | **A** : minimisation (RGPD art. 5 §1 c) ; ces valeurs sont déjà masquées par défaut dans l'application (D-038) ; un export circule librement hors de l'application. |
| **QRE-02** | Les **tableaux d'import** (avertissements, rejets, historique) sont-ils exportables ? Cela **lève** la décision D-027 Q-UX-04 (« pas de téléchargement du rapport en S3 »). | **A.** Oui, RH_ADMIN seulement, valeurs sensibles masquées (D-026 QR-02). **B.** Non, on garde D-027 jusqu'à plus tard. | **A** : demande de l'équipe (« tableaux »), masquage déjà prévu, utile pour travailler les corrections hors écran. |
| **QRE-03** | Les **colonnes exportées** ? | **A.** Celles **affichées** à l'écran (parmi les autorisées). **B.** Toutes les colonnes autorisées, quel que soit l'écran. | **A** : « ce que je vois est ce que j'exporte », moins de données sortant sans nécessité. |
| **QRE-04** | Un **COLLABORATEUR** peut-il exporter ses propres données (historique d'absences, soldes) ? | **A.** Non. **B.** Oui, ses propres absences et soldes. | **A** : le CDC ne le demande pas, risque minimal, et les données propres restent consultables à l'écran. |

## Points à transmettre aux autres agents

**À rgpd-securite** :
- Matrice des droits : lignes « correction d'avertissement » (RH_ADMIN seul, pas sa propre fiche), « vue active » (plafond de droits côté serveur, vue non autorisée refusée, vue absente = vue collaborateur), « recherche » (périmètre calculé côté serveur), « export Excel » (6 tableaux, 3 profils).
- Valider les **colonnes exclues** (RG-GTA-106), la **neutralisation des formules** (RG-GTA-107), et le **journal des exports** (contenu, durée de conservation, lecture par RH_ADMIN).
- Confirmer que le **texte de recherche n'est ni conservé ni journalisé** (RG-GTA-102).
- Revérification du statut à **chaque demande** et déconnexion d'un compte devenu inactif en cours de session (RG-GTA-99, y compris la cohabitation avec la déconnexion à 30 minutes de D-038).
- **Risque de la clé `service_role` (D-049)** : les services de correction, de recherche et d'export recalculent leurs données côté serveur ; un contrôle « actif + rôle + vue » doit précéder tout usage de cette clé.
- Impact RGPD de lever D-027 Q-UX-04 si QRE-02 option A est retenue.

**À ux-ui** :
- Libellés (tutoiement, D-042) : « Corriger », « Corrigé le … par … », « Information », « À corriger », « Issu d'une correction » ; messages des refus de RG-GTA-90 et 91 ; fenêtre de confirmation quand la correction change le statut actif/inactif ; sélecteur de vue (noms « Vue RH », « Vue manager », « Vue collaborateur » à valider), message « Tes droits ont changé… », « Aucun collaborateur dans ton équipe pour le moment. » ; zone de recherche (8 suggestions, « Voir tous les résultats » sans nombre, message « Aucun résultat. », « Recherche trop longue. », badge « Inactif » neutre) ; bouton « Exporter en Excel », message « Trop de lignes : affine ta recherche ou tes filtres. », « Aucune ligne à exporter ».
- Sur mobile (D-035) : sélecteur de vue accessible dans la barre du bas (QJ-04) ; recherche en une saisie ; avertissement avant de quitter un formulaire non enregistré lors d'un changement de vue.
- Page à onglets (D-052 point 4) : type d'entrée « Avertissement corrigé » et sous-filtre « État ».

**À l'orchestrateur** : `docs/regles/process-par-module.md` §1d doit être mis à jour (numéros du tableau de bord à partir de RG-GTA-114). Les décisions à consigner après réponse de l'équipe : QRA-01 à 03, QRV-01 à 04, QRS-01 à 03, QRE-01 à 04. Les règles RG-GTA-88 à 109 resteront « Proposée » jusqu'à la validation humaine (étape 4).
