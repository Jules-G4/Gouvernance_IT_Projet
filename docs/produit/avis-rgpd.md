# Avis RGPD et sécurité sur les demandes de l'équipe du 18/11/2026

> Auteur : agent rgpd-securite — 18/11/2026 — Statut : **avis (Proposé)**, aucun code. Source : `docs/produit/demandes-equipe.md`. Références : D-006, D-038, D-044, D-048, D-051, D-057, D-059 ; RG-GTA-61, 62, 85, 98, 104 à 109 ; `docs/rgpd/registre-traitement-agenda.md`.
> Rappel : toute règle nouvelle ci-dessous est une **recommandation**, à consigner par l'orchestrateur dans `docs/decisions.md` après arbitrage de l'équipe.

## Synthèse

| # | Demande | Verdict |
|---|---|---|
| a | Nom + rôle du valideur ; « envoyé à Marie Dupont (RH référente) » | **OK sous conditions** (nom du valideur : oui ; nom du RH référent pour une Maladie : **déconseillé**) |
| b | Widget Agenda sur l'accueil ; synchronisation Google plus tard | **OK sous conditions** (widget) ; synchronisation : **OK sous conditions**, niveau 1 `.ics` seulement avant le gel |
| c | Export CSV en plus d'Excel | **OK sous conditions** |
| d | Barre latérale et préférences de tableaux | **OK** (stockage navigateur pour la barre) ; **OK sous conditions** pour les colonnes |
| e | Recherche globale ; fusion des écrans admin en onglets/tiroirs | **OK sous conditions** |
| f | Un RH pose son congé depuis la vue Collaborateur | **OK** (recommandé) |
| g | Roadmap « Poser une question à Jules » | **OK sous conditions** (points à anticiper seulement) |

---

## (a) Nom et rôle du valideur ; « envoyé à Marie Dupont (RH référente) »

**Principe** : la personne qui décide d'une demande est connue de celui qui la dépose ; l'afficher est normal et utile (qui m'a validé, qui dois-je relancer). Mais on n'affiche que ce qui sert, à qui en a besoin (minimisation, art. 5.1.c).

**Qui voit quoi (recommandation)**

| Situation | Collaborateur demandeur | Manager | RH_ADMIN |
|---|---|---|---|
| Congé ordinaire (CP, RTT, etc.) : valideur | Prénom Nom + rôle du valideur (« Thomas Martin, Manager ») | Idem pour les demandes de sa ligne | Idem |
| **Maladie** : qui a pris en compte / à qui c'est envoyé | **« Le service RH » seulement**, sans nom | Ne voit jamais le type (RG-GTA-85) : « Absent(e) », aucun nom de RH | Voit le nom de l'auteur de la prise en compte (utile à la traçabilité) |
| Demande refusée | Nom de la personne qui a refusé, avec le motif | Idem | Idem |

**Pourquoi la Maladie est à part** : écrire « envoyé à Marie Dupont (RH référente) » sur un écran de Maladie rattache nominativement une donnée de santé à une personne et l'expose à des captures d'écran partagées. Cela contredit en outre **QM-02 de D-051** (« afficher le service RH sans nommer la personne »), déjà validée. Le nom peut apparaître dans la trace de journal réservée aux RH_ADMIN, pas sur l'écran du collaborateur.

**Incidence sur D-051 et RG-GTA-62** : aucune, à condition de garder QM-02 pour la Maladie. Le message de RG-GTA-62 (« Pense à envoyer ton arrêt de travail au service RH… ») reste tel quel, sans nom. La table « RH désigné par service » (D-051) ne doit pas être affichée au collaborateur pour une Maladie : elle révélerait indirectement qui traite les arrêts.

**Conditions**
1. Le nom du valideur est **calculé par le serveur** (RG-GTA-72), jamais fourni par le navigateur ; le rôle affiché est le rôle réel relu en base (pas un libellé de poste libre).
2. Pour un congé ordinaire, afficher « RH référente » seulement si cette personne est réellement l'affectée (RG-GTA-73) ; si le valideur est désactivé ou remplacé en cours de route (RG-GTA-81), afficher le valideur **actuel**, sans historique de noms pour le collaborateur.
3. Pas de nom du délégataire pour le collaborateur sauf s'il a effectivement décidé.
4. Les libellés du manager, du RH et du délégataire ne fuitent pas dans les vues partagées (RG-GTA-85) ni dans les `.ics`.
5. Aucun nom dans les exports (RG-GTA-106 reste valable).

**Risques** : fuite indirecte d'une donnée de santé (nom du RH + type) ; contournement de QM-02 ; affichage d'un ancien valideur (information périmée).

**Tests à ajouter**
- T-A1 : 1004 dépose une Maladie : aucun nom de personne dans l'écran, le message de confirmation ni la notification ; seulement « le service RH ».
- T-A2 : le manager 1002 consulte la même absence : « Absent(e) » sans type ni nom de RH.
- T-A3 : une demande CP de 1004 : le nom affiché est celui du valideur calculé par le serveur ; on désactive ce valideur : l'affichage passe au suivant.
- T-A4 : appel direct à l'API de détail d'une demande par un collaborateur tiers : refus, message neutre (QR-22), aucun nom dans la réponse.
- T-A5 : la réponse de l'API pour la Maladie ne contient pas l'identifiant du RH désigné quand l'appelant est le demandeur (à vérifier dans les données renvoyées, pas seulement à l'écran).

---

## (b) Widget Agenda sur l'accueil et synchronisation Google Agenda

**Ce que le widget peut montrer (recommandation)**

| Rôle | Contenu | Libellé |
|---|---|---|
| COLLABORATEUR | **Ses propres** absences validées à venir (et ses entretiens planifiés, s'il y en a) | « Absent(e) » pour tous les types |
| MANAGER | Ses propres événements **+** « Qui est absent ? » de **sa ligne hiérarchique** (D-006), absences validées seulement | « Absent(e) » |
| RH_ADMIN (vue RH) | Idem sur toute l'entreprise, absences validées | « Absent(e) » |
| Vue active | Le plafond de RG-GTA-98 s'applique : en vue collaborateur, seulement soi | — |

**Interdits (conditions fermes)**
1. **Seul libellé autorisé : « Absent(e) »** (même couleur, même icône, tous types, y compris Maladie, Absence non rémunérée, « Autre »). Le titre est **fixé côté serveur** : la réponse de l'API ne contient pas le type, donc aucun écran ni aucun test ne peut le fuiter. Interdire tout titre libre, tout commentaire, tout solde.
2. Demandes **en attente** ou refusées : jamais dans le widget (D-051 QD-05).
3. Pas de calendrier d'équipe pour un COLLABORATEUR (QR-20 de D-051) : il ne voit pas ses collègues, même « Absent(e) ».
4. Entretiens (module C) : seulement ceux dont la personne est évaluateur ou évaluée ; jamais de nom de l'autre personne ni de contenu dans le widget. Entretiens de recrutement : jamais de nom de candidat.
5. Périmètre calculé côté serveur, à chaque affichage ; jamais d'identifiant de service ou de collaborateur envoyé par le navigateur.
6. Un manager dont une personne devient inactive ou hors ligne : elle disparaît du widget (D-024).
7. Fenêtre limitée (par exemple 7 à 14 jours) pour éviter de reconstituer l'historique de présence d'une personne (surveillance).

**Synchronisation Google Agenda (futur)** : conforme à D-044 et D-048 : **niveau 1 `.ics`**, titre « Absent(e) — jules. » pour tous les types, pas d'agenda d'équipe, pas d'invités, sens application → Google seulement. Le widget n'élargit pas ce qui est transmis : **le widget d'équipe ne doit jamais alimenter un fichier `.ics`**, seulement les événements **de la personne elle-même**.
- Le niveau 2 (OAuth) reste hors délai avant le gel du 10/01/2027 ; à mentionner comme perspective de production dans le rapport. Si un jour retenu : scope minimal (agendas créés par l'application seulement, jamais la lecture de l'agenda existant), jetons chiffrés, révocation à la déconnexion, consentement explicite désactivé par défaut.
- **Hébergement hors UE** : le registre signale le transfert possible vers Google LLC (cadre UE-États-Unis ou clauses contractuelles types). À indiquer à l'utilisateur avant activation. Pour la base et l'application, **choisir la région UE** pour Supabase et Vercel et le consigner dans la section RGPD du rapport.
- Le registre `docs/rgpd/registre-traitement-agenda.md` reste valable ; à compléter d'une ligne « widget Agenda de l'accueil : même périmètre que les vues partagées, pas de donnée supplémentaire ».

**Risques** : fuite du motif Maladie par la couleur, l'icône ou l'infobulle ; élargissement progressif vers un agenda d'équipe pour tous ; surveillance de la présence.

**Tests à ajouter**
- T-B1 : 1004 a une Maladie validée ; le widget de 1002 affiche « Absent(e) » ; la réponse de l'API ne contient ni « Maladie » ni code du type (recherche dans la réponse brute).
- T-B2 : un COLLABORATEUR appelle directement l'API du widget d'équipe : refus, ou réponse limitée à lui-même.
- T-B3 : un manager modifie l'identifiant de service dans l'adresse : aucune donnée hors de sa ligne.
- T-B4 : un RH_ADMIN en vue collaborateur : widget limité à lui-même.
- T-B5 : une demande en attente et une demande refusée n'apparaissent pas.
- T-B6 : le `.ics` d'une personne ne contient que ses propres absences ; aucune absence d'un tiers, même pour un manager.

---

## (c) Export CSV en plus d'Excel

**Verdict : OK sous conditions.** RG-GTA-104 à 109 s'appliquent **identiquement** : mêmes 6 tableaux, mêmes rôles, mêmes colonnes autorisées, mêmes exclusions (salaire, date de naissance, âge, type/motif/commentaire d'absence, notes, candidats, données de connexion), même plafond de 5 000 lignes, même trace (RG-GTA-109), même fichier non conservé, même nom neutre. Un format de plus ne doit pas ouvrir un second chemin : **un seul service d'export côté serveur**, deux formats de sortie. La RG-GTA-104 mentionne « pas de CSV » (S-RX-06) : à lever par décision de l'équipe.

**Conditions spécifiques au CSV**
1. **Injection de formules** : plus risquée qu'en `.xlsx`, car Excel interprète le texte à l'ouverture. Toute cellule de texte commençant par `=`, `+`, `-`, `@`, tabulation ou retour chariot est **préfixée** (apostrophe ou espace) pour rester du texte. Les nombres (soldes négatifs, D-017) ne sont **pas** préfixés. Tester aussi les valeurs reprises de l'import (le CSV fictif peut contenir des valeurs piégées).
2. **Séparateur** : point-virgule par défaut pour un Excel français (virgule décimale) ; l'équipe tranche. Valeurs entre guillemets, guillemets doublés, sauts de ligne internes remplacés.
3. **Encodage** : UTF-8 **avec BOM** pour les accents sous Excel. Ne pas utiliser Windows-1252.
4. **Pas de feuille « Informations »** en CSV : la mention « Document confidentiel — données personnelles. Ne pas diffuser. » et la date passent dans le **nom du fichier** et dans la fenêtre d'avertissement avant export (aucune ligne de métadonnées qui casserait le tableau).
5. Les dates en JJ/MM/AAAA ; « Non applicable (freelance) » identique à l'écran.
6. Le CSV est plus facile à rouvrir, copier et envoyer : la fenêtre d'avertissement (RG-GTA-105 à 108) reste obligatoire.
7. L'export CSV est **tracé comme l'Excel** avec le format, le tableau, la vue, le nombre de lignes, l'auteur et la date (pas le contenu).
8. « Tous les grands tableaux » (demande 20) : **déconseillé d'étendre** aux demandes d'absence, journal des absences, candidats, entretiens et évaluations (RG-GTA-104 pt 2). Toute extension exige une règle propre au module.

**Risques** : injection de formules ; fuite par colonnes de débogage ; export étendu sans règle ; mauvais encodage entraînant des nom corrompus.

**Tests à ajouter**
- T-C1 : une valeur importée `=1+1` ou `@SUM(A1)` ressort en texte, jamais en formule ; un solde `-2,0` reste un nombre.
- T-C2 : 1004 (COLLABORATEUR) appelle l'export CSV directement : refus.
- T-C3 : 1002 demande le CSV avec la colonne e-mail : refus, aucun fichier.
- T-C4 : le CSV ne contient ni salaire, ni date de naissance, ni « Maladie » (recherche dans le fichier).
- T-C5 : le fichier s'ouvre avec les accents corrects dans Excel (UTF-8 BOM) et le séparateur choisi.
- T-C6 : 5 001 lignes : refus identique à l'Excel.
- T-C7 : l'événement d'export CSV est bien journalisé avec le format.

---

## (d) Barre latérale personnalisable et préférences d'affichage des tableaux

**Barre latérale (largeur, repli)** : préférence purement visuelle, sans donnée personnelle sensible. **OK, stockage dans le navigateur seulement** (stockage local), sans aucune table en base. Conditions : la préférence ne change **jamais** les entrées de menu accessibles (le menu reste calculé selon le rôle réel et la vue active, côté serveur) ; une valeur modifiée à la main dans le navigateur n'a aucun effet sur les droits.

**Préférences des tableaux (colonnes visibles, largeur, ordre)**
- **Stockage navigateur : suffisant et préférable** pour la démo (aucune donnée personnelle, rien à protéger côté serveur, pas de nouvelle table). Inconvénient : non conservé d'un poste à l'autre. Un stockage en base par utilisateur est possible mais ajoute un traitement : à éviter avant le gel.
- Condition essentielle : **la liste des colonnes autorisées vient du serveur** (RG-GTA-106). Une préférence enregistrée qui contient une colonne non autorisée (par exemple salaire) doit être **ignorée** par l'affichage et **refusée** par l'export. Ne jamais faire confiance au contenu du stockage.
- Sur poste partagé : la préférence est rattachée à l'identifiant de l'utilisateur ou effacée à la déconnexion, pour ne pas appliquer à une autre personne des colonnes choisies par la première (par exemple une colonne e-mail RH conservée pour un manager).
- Ne jamais stocker dans le navigateur de données de la ligne (valeurs, noms), seulement des noms de colonnes et des largeurs. Pas de filtre contenant un nom de personne conservé après déconnexion.
- Aucune colonne « salaire », « date de naissance », « âge » ne doit pouvoir être ajoutée, même en lecture seule à l'écran (D-038 : masquage avec « Afficher »).

**Risques** : colonne interdite réactivée par manipulation du stockage ; préférence d'un RH appliquée à un manager sur le même navigateur.

**Tests à ajouter**
- T-D1 : on édite à la main la préférence pour ajouter « salaire » : la colonne n'apparaît pas et l'export est refusé.
- T-D2 : RH_ADMIN se déconnecte, 1002 se connecte sur le même navigateur : il ne reçoit pas les colonnes réservées au RH.
- T-D3 : la préférence de barre latérale ne modifie pas les entrées de menu d'un COLLABORATEUR.

---

## (e) Recherche globale et fusion des écrans d'administration en onglets/tiroirs

**Recherche globale** : D-057 limite la recherche au **Profil** ; D-060 valide la maquette. **OK sous conditions** si le périmètre reste inchangé.
1. Réservée à **RH_ADMIN et MANAGER** ; absente pour le COLLABORATEUR (pas de bouton, serveur refuse).
2. Le serveur calcule le périmètre : manager = sa ligne + lui-même ; RH = tous ; vue active plafonne (RG-GTA-98). Les inactifs ne sortent pas pour le manager (D-024).
3. Résultats : identité, poste, service seulement. **Jamais** salaire, date de naissance, e-mail du manager (D-060), type d'absence. Pas de recherche dans les notes, évaluations, candidats ou commentaires d'absence (ce serait une extension de périmètre non décidée).
4. La recherche **partielle** (« mar ») est acceptable ; limiter le nombre de résultats (par exemple 10) et le nombre d'appels pour empêcher l'énumération de tout l'annuaire en tapant des lettres (un manager ne doit pas pouvoir « aspirer » l'entreprise par essais successifs : le filtre de périmètre s'applique **avant** la recherche).
5. Réponse sans différence entre « n'existe pas » et « hors périmètre » (message neutre, QR-22).
6. Les termes recherchés ne sont **pas** écrits dans les traces (RG-GTA-108 : aucun texte de recherche).
7. Raccourci clavier ou barre d'accueil : même contrôle serveur que la page de recherche.

**Fusion des écrans d'administration en onglets ou tiroirs** : bon pour la simplicité, **OK sous conditions** (déjà acté pour « Suivi des imports » en onglets, D-052).
1. **Droits par onglet** : un onglet absent pour un rôle n'existe pas dans la page (pas grisé). Chaque onglet a **sa propre vérification côté serveur** (import, rejets, avertissements, historique : RH_ADMIN seulement). Un manager qui appelle l'API d'un onglet RH obtient un refus, même si la page contient d'autres onglets autorisés.
2. **URL** : chaque onglet ou tiroir doit avoir une adresse (par exemple un paramètre) pour le retour arrière, mais **le paramètre n'est jamais une autorisation** : ouvrir `?onglet=rejets` en tant que manager affiche l'écran « Oups, cette page n'est pas pour toi » ou l'onglet par défaut, jamais le contenu.
3. Les tiroirs qui affichent une fiche ou une anomalie reprennent les masquages (valeur masquée pour salaire et date de naissance, D-026).
4. Ne pas **charger** les données des onglets non autorisés ni les laisser dans le code de la page (le navigateur ne doit pas recevoir les données de tous les onglets puis les masquer).
5. Fusionner n'est pas fusionner les droits : un onglet visible par RH_ADMIN et MANAGER ne rend pas les autres onglets du même écran accessibles au manager.
6. Les actions sensibles (correction d'une valeur, confirmation sans modification) restent tracées (D-059 QRA-01 à 03) et nécessitent une confirmation à l'intérieur du tiroir.

**Tests à ajouter**
- T-E1 : COLLABORATEUR appelle l'API de recherche globale : refus.
- T-E2 : 1002 recherche le nom d'une personne hors de sa ligne : aucun résultat, message identique à « introuvable ».
- T-E3 : 1002 saisit `?onglet=historique-imports` dans l'adresse : accès refusé, aucune donnée dans la réponse réseau.
- T-E4 : réponse de la recherche : aucune clé salaire / date de naissance / type d'absence.
- T-E5 : la recherche tapée n'apparaît pas dans le journal.
- T-E6 : tiroir d'une anomalie salaire : valeur « masquée » dans la réponse réseau.
- T-E7 : tentative d'énumération (50 recherches en 10 secondes) : limitation de débit.

---

## (f) Un RH pose son congé depuis sa vue Collaborateur

**Verdict : OK, recommandé.** Cohérent avec RG-GTA-98 et D-059 QRV-01 (option B retenue : la vue active **plafonne** les droits) : poser un congé est un acte de collaborateur, il se fait avec le plafond « Collaborateur » ; cela évite qu'une action RH (prise en compte, annulation au titre de RH_ADMIN, RG-GTA-78) soit mélangée à une demande personnelle.

**Conditions**
1. Le serveur rejette une **demande de congé postée depuis la vue RH ou manager** si l'interface la propose : une seule porte d'entrée (la vue Collaborateur), contrôlée côté serveur par la vue active et le rôle réel, pas par le bouton.
2. La demande d'un RH_ADMIN suit le circuit normal : valideur unique calculé (RG-GTA-72), **jamais lui-même** (RG-GTA-74) ; un RH_ADMIN ne valide pas sa propre demande depuis la vue RH non plus (message : « Tu ne peux pas traiter ta propre demande. »).
3. Son nom n'apparaît dans « Demandes à valider » que pour son valideur.
4. Le basculement de vue est tracé (RG-GTA-109 pour les changements de vue) ; la vue est conservée côté serveur et revalidée à chaque requête (PV-01), pas dans l'adresse ni un cookie cru.
5. Un RH désigné qui pose une Maladie : prise en compte par le désigné du service suivant (RG-GTA-61 cas limite), toujours sans nom affiché au demandeur (point a).

**Tests à ajouter**
- T-F1 : 1091 en vue RH appelle directement le service de création de demande pour elle-même : refus ou redirection selon la règle décidée (aucune demande créée depuis la vue RH).
- T-F2 : 1091 en vue Collaborateur : crée un congé ; elle ne peut ni le valider, ni le prendre en compte, ni l'annuler au titre RH.
- T-F3 : en vue Collaborateur, appel direct au service « valider » d'une demande d'autrui : refus (plafond de vue).
- T-F4 : changement de vue puis demande d'une page de la vue précédente : le serveur applique la vue actuelle.

---

## (g) Roadmap « Poser une question à Jules » (aucun développement)

Points RGPD à **anticiper** seulement, pour que la roadmap ne soit pas bloquée plus tard et que le rapport L4 les mentionne.
1. **Base de connaissances fixe** : réponses rédigées à l'avance (règles de l'entreprise, aide à l'application), sans accès à des données individuelles. Pas de réponse du type « combien de jours me reste-t-il ? » qui interrogerait la base : ce serait un nouveau périmètre de droits.
2. **Aucune donnée personnelle dans les questions** : message d'invite clair (« N'écris ni nom, ni information de santé ») et détection simple de motifs (e-mail, numéro) pour avertir, plutôt que stocker.
3. **Journalisation des questions** : tracer le minimum (date, rôle, thème choisi / réponse apportée) ; **ne pas conserver le texte libre** ou le tronquer et le purger vite (par exemple 30 jours) ; durée à décider ; jamais visible d'un manager.
4. **Pas de service externe d'IA** (D-043 : fonctions d'IA par circuit complet) ; si une IA externe était un jour retenue, il faudrait un contrat de sous-traitance, une région UE et une analyse d'impact.
5. **Accès** : le service est authentifié, chaque rôle ne reçoit que des réponses de son rôle (une réponse « manager » n'est pas servie à un collaborateur) ; contrôle serveur.
6. Information de l'utilisateur : mention « Jules ne lit pas ton dossier ».
7. À prévoir dans les tests à l'avenir : une question contenant un prénom n'est pas stockée en clair ; une question sur le salaire d'un collègue reçoit une réponse de refus générique.

---

## Questions pour l'équipe (à consigner dans `docs/decisions.md`)

| Réf. proposée | Question | Recommandation |
|---|---|---|
| QG-01 | Nom du RH référente affiché au collaborateur pour une Maladie ? | **Non** : « le service RH » (maintient QM-02). Nom autorisé pour les autres types de congé. |
| QG-02 | Widget Agenda : équipe visible pour le manager et le RH ? | Oui, « Absent(e) » seulement, périmètre serveur ; rien pour le collaborateur sauf lui. |
| QG-03 | Lever « pas de CSV » (S-RX-06) ? | Oui, mêmes 6 tableaux, mêmes colonnes, UTF-8 BOM, point-virgule, neutralisation des formules. Pas d'extension à d'autres tableaux. |
| QG-04 | Préférences d'affichage : navigateur ou base ? | Navigateur, noms de colonnes et largeurs seulement ; serveur reste maître de la liste autorisée. |
| QG-05 | Congé d'un RH depuis la vue RH ? | Refusé par le serveur ; uniquement depuis la vue Collaborateur. |

## Compte rendu

- **Produit** : cet avis (7 points, 5 questions, plus de 35 cas de test).
- **Points de vigilance principaux** : (1) ne pas nommer le RH traitant une Maladie ; (2) widget et `.ics` : un seul libellé « Absent(e) » fixé côté serveur ; (3) CSV : injection de formules et mêmes exclusions que RG-GTA-106 ; (4) onglets et URL : paramètre jamais autorisation ; (5) préférences navigateur : liste de colonnes autorisées toujours décidée par le serveur.
- **Écarts à documenter** : RG-GTA-104 (« pas de CSV ») si QG-03 validée ; QM-02 de D-051 si l'équipe retient le nom du RH.
- **À transmettre à testeur-qa** : T-A1 à T-A5, T-B1 à T-B6, T-C1 à T-C7, T-D1 à T-D3, T-E1 à T-E7, T-F1 à T-F4.
- **À transmettre à rh-metier / ux-ui** : mise à jour de RG-GTA-104 (CSV), RG-GTA-62 (aucun nom de RH), maquettes (widget, libellés de valideur) après arbitrage.
- **Rappel** : niveau 2 OAuth hors délai avant le gel du 10/01/2027 ; le mentionner dans le rapport comme perspective.
