# Accueil — retours de recette du 01/12/2026 (D-141)

Skill : rh-metier. Source : Google Doc de suivi, onglet « Suivi - 01/12/2026 Accueil » (Elsa PAYAN), arbitrages du 01/12/2026 consignés en D-141.
Découpage décidé : **lot 1 = tâches de l'accueil** (ce document) ; lot 2 = tableaux de bord RH et manager ; lot 3 = accueil collaborateur et filtres « Mes offres » du manager.

| Ligne du retour | Lot | Règle |
|---|---|---|
| RH : « Entretiens de recrutement » à basculer dans « À faire » | 1 | RG-GTA-151 |
| RH : cocher les tâches ; pas d'alerte pour les lignes rejetées ; seulement les tâches du RH ; renommer « Par urgence » / « Par thème » ; retirer « Revoir la visite » | 1 | RG-GTA-150 à 153 |
| Manager : même prescription pour le tableau des tâches ; supprimer « Où tu en es » (toutes les vues) | 1 | RG-GTA-151, 153 |
| Collaborateur : supprimer « Où en es-tu », le remplacer par « En cours » | 1 | RG-GTA-153 |
| RH et manager : tableau de bord plus petit, filtrable, exportable ; manager toujours visible ; absences en « stories » | 2 | à rédiger |
| Collaborateur : retirer le nombre de congés de la phrase de Jules, tableau de bord des droits, offres internes | 3 | à rédiger |
| Manager > Mes offres : mêmes filtres que le RH | 3 | à rédiger |

---

### RG-GTA-150 — Case « C'est fait » : tâche masquée jusqu'à du nouveau
**Statut** : Validée (D-141, réponse « Jusqu'à du nouveau »)
**Règle** :
1. Chaque ligne de « Mes tâches » (À faire et En cours, toutes les vues) a une case « C'est fait ». La cocher masque la ligne pour **cette personne et cette vue**.
2. La ligne revient dès qu'il y a **du nouveau** : son nombre augmente (3 → 4 candidatures), ou elle avait disparu puis réapparaît. Un nombre qui baisse ne la fait pas revenir.
3. Sous la liste : « N tâches masquées. Elles reviennent dès qu'il y a du nouveau. » et le bouton « Tout réafficher ».
4. Le masquage est enregistré côté serveur (table `taches_masquees`), relu à chaque affichage ; il ne change ni les demandes, ni les candidatures, ni aucune donnée métier.
5. Le serveur n'accepte de masquer qu'une tâche présente dans la carte recalculée pour la personne ; le nombre enregistré est celui du serveur.
**Cas limites** : une absence à valider masquée revient dès qu'une nouvelle demande arrive ; toutes les tâches masquées → « Tout est à jour » avec la mention des tâches masquées.

### RG-GTA-151 — Tâches de la vue RH et de la vue manager
**Statut** : Validée (D-141)
**Règle** :
1. **Vue RH** (RH_ADMIN), dans l'ordre : intégration d'un profil à corriger (lignes d'import en attente), absences à arbitrer, candidatures à traiter (« Nouveau »), **entretiens de recrutement des 7 prochains jours**, **onboardings à clôturer** (RG-GTA-152).
2. **Plus de ligne** « Le dernier import a rejeté N lignes » : une ligne rejetée ne se corrige pas dans l'application (elle se corrige dans le fichier source), ce n'est pas une tâche. Le rapport d'import reste consultable.
3. **Plus de ligne d'entretien annuel** dans la vue RH (« entretiens à traiter », progression « 0 / 66 ») : ce n'est pas au RH de les conduire.
4. **Vue manager** : absences à valider, entretiens annuels qu'il conduit (et relance du RH), candidatures de ses offres, entretiens de recrutement de ses offres (7 jours), onboardings de ses offres à clôturer. Ses **propres** entretien et objectifs ne sont plus dans sa vue manager : ils restent dans sa vue collaborateur.
5. Entretiens de recrutement : une ligne avec le nombre et la date du prochain (« 2 entretiens de recrutement dans les 7 prochains jours (prochain : 16/12 à 10:00) »), lien vers le calendrier ; **aucun nom de candidat** sur l'accueil. Remplace la carte séparée « Entretiens de recrutement » (rappel du CDC §7.4 conservé sous forme de tâche).
**Simplification** : le RH voit les entretiens de recrutement de toutes les offres, pas seulement ceux où il est interlocuteur.

### RG-GTA-152 — Onboarding à clôturer
**Statut** : Validée (D-141 ; définition validée par Elsa PAYAN le 01/12/2026, D-144)
**Règle** : un onboarding est « à clôturer » si le **jour d'arrivée est atteint** et que la **fiche collaborateur n'est pas créée** ou que la **checklist n'est pas entièrement cochée**. RH : tous ; manager : ceux de ses offres (mêmes droits que la liste des onboardings).

### RG-GTA-153 — Allègement de l'accueil
**Statut** : Validée (D-141)
**Règle** :
1. Bascule d'affichage renommée : « Par tâche » (ex-« Par urgence ») et « Par onglet » (ex-« Par thème »).
2. Le bloc « Où tu en es » est **supprimé de toutes les vues**. Pour le collaborateur, l'étape de son entretien (« Ton entretien : étape 2 sur 4 ») devient une ligne du groupe **« En cours »**.
3. Le lien « Revoir la visite » est retiré pour tous les rôles ; la visite guidée s'ouvre encore seule à la première connexion.

---

## Lot 2 — Tableaux de bord RH et manager (D-142)

### RG-TBRH-17 — Tableau de bord compact de l'accueil RH
**Statut** : Validée (D-142, réponse « KPI compacts » ; mise en page inspirée du modèle fourni par Elsa PAYAN, « adapte bien à un tableau RH »)
**Règle** : sous « Mes tâches », toujours visible (plus de bouton « Voir le tableau de bord ») : bandeau « Où en est l'entreprise ? » avec le bouton « Exporter », effectif actif en grand, ligne de chiffres clés (entrées sur 12 mois, part de cadres, absents aujourd'hui, taux d'absence du mois, offres ouvertes, candidats en cours, entretiens signés, onboardings en cours ; chaque chiffre d'activité mène à son module), puis 6 tuiles : effectifs par direction, par statut (anneau), pyramide des âges, pyramide des anciennetés, par type de contrat, par temps de travail (anneau). Filtres en boutons à droite (en dessous sous 1024 px).
**Écarté** : graphiques par sexe (colonne absente du CSV).

### RG-TBRH-18 — Filtres
**Règle** : Direction, Statut (Employé, TAM, Cadre, Non déterminée), Type de contrat, Temps de travail (plein si taux = 1, sinon partiel), Ancienneté (< 1 an, 1-3, 3-5, 5-10, 10 ans et plus), Tranche d'âge (< 25, 25-34, 35-44, 45-54, 55 et plus). ET entre filtres, OU dans un filtre. L'adresse ne porte que des codes ; une valeur inconnue est ignorée. « Tout effacer » revient à l'entreprise entière.
**Portée** : les filtres s'appliquent aux effectifs (chiffre clé, entrées, part de cadres, 6 tuiles) ; les chiffres d'activité portent sur toute l'entreprise (mention affichée).

### RG-TBRH-19 — Protection des petits groupes (inchangée, étendue aux filtres)
**Règle** : population filtrée de 1 à 4 personnes → « Effectif trop réduit », aucun chiffre ni répartition ; dans une répartition, une modalité de moins de 5 personnes rejoint « Autres (effectifs réduits) » (RG-TBRH-06).

### RG-TBRH-20 — Âge et ancienneté
**Règle** : années révolues au jour J (Paris) à partir de la date de naissance et de la date d'embauche ; une fiche sans date de naissance n'entre dans aucune tranche d'âge.

### RG-TBRH-21 — Export
**Règle** : Excel ou CSV, colonnes Tuile / Libellé / Valeur, filtres compris, même protection que l'écran (trop réduit → rien à exporter) ; mêmes garde-fous que les autres exports (trace, 5 exports par 10 minutes).
**Écart** : RG-TBRH-13 (« aucune entrée, aucun export ») est remplacée pour ce tableau par RG-TBRH-18 et 21, à la demande d'Elsa PAYAN.

### RG-GTA-154 — Manager : stories des absences et tableau toujours visible
**Règle** :
1. Sous la barre « Demande n'importe quoi à Jules », une rangée de « stories » : une pastille par personne absente cette semaine dans le périmètre du tableau de bord (initiales, prénom, dates ; « Absent(e) », jamais le type, RG-GTA-119). Semaine sans absent : « Toute ton équipe est là cette semaine. »
2. Le tableau de bord de l'équipe n'est plus replié : toujours visible sous « Mes tâches », avec ses filtres (périmètre, semaine) et ses exports existants.

---

## Lot 3 — Accueil collaborateur et « Mes offres » du manager (D-143)

### RG-SUG-01 — Raisons d'une suggestion
**Statut** : Validée (D-143, réponse « Avec l'entretien »)
**Règle** : une offre interne publiée est suggérée si au moins une raison existe, et chaque raison est écrite : (a) une compétence de la fiche (`competences_cles`) figure dans les compétences de l'offre (sans casse ni accents) ; (b) l'offre est dans le service de la personne ; (c) avec l'accord de RG-SUG-03 seulement, un mot de ses souhaits de mobilité ou d'évolution (dernier entretien commencé) commence un mot de l'intitulé ou d'une compétence de l'offre (4 lettres et plus, mots vides exclus).

### RG-SUG-02 — Sélection
**Règle** : offres publiées où la personne n'a pas déjà candidaté ; 3 au plus ; ordre : nombre de raisons, puis intitulé (A → Z). Aucune note ni score affiché ; aucun matching automatique côté RH ou manager.

### RG-SUG-03 — Accord du collaborateur pour l'entretien
**Règle** : les souhaits d'entretien ne sont lus pour les suggestions que si la personne a coché « Utiliser mes souhaits de mobilité et d'évolution (entretien annuel) pour me suggérer des offres ». Case décochée par défaut, retirable à tout moment (effet immédiat) ; accord daté (table `accords_suggestions`).

### RG-SUG-04 — Confidentialité
**Règle** : seule la personne voit ses suggestions et leurs raisons (vue collaborateur, données relues côté serveur) ; rien n'est transmis au RH ni au manager tant qu'elle ne postule pas (candidature interne, RG-INT inchangées).

### RG-SUG-05 — Tableau de bord du collaborateur
**Règle** : sur l'accueil (portail collaborateur), un bloc « Mes droits et mes opportunités » : soldes de congés payés et de RTT (texte adapté pour stagiaire et freelance), puis les offres suggérées. Le solde n'apparaît plus dans la phrase de Jules. Pas de bouton d'action directe sur l'accueil (règle existante).

### RG-REC-53 — « Mes offres » du manager : filtre de statut
**Règle** : en vue manager, même filtre de statut que le RH (RG-REC-52) : « Publiée » par défaut ; ses offres pourvues ou annulées via le filtre ; jamais de brouillon (RG-REC-07 inchangée).


---

## Retours du 01/12/2026 après mise en ligne (D-144)

### RG-TBRH-22 — Graphiques en aplats unis
**Statut** : Validée (D-144, « les motifs sur les couleurs du tableau de bord ne font pas pro, enlève-les »)
**Règle** : anneaux et barres sans motif ni hachure ; palette catégorielle de 5 couleurs à ordre fixe (jetons `--jules-serie-1` à `5` de theme.css, validée : luminance, chroma, séparation pour les daltonismes ΔE ≥ 8, contraste ≥ 3:1) ; « Autres (effectifs réduits) » en gris neutre. L'identité n'est jamais portée par la couleur seule : chaque part est nommée avec son nombre et son pourcentage dans la légende.

### RG-TBRH-23 — Filtrer plus facilement
**Statut** : Validée (D-144, « ce n'est pas évident de filtrer »)
**Règle** :
1. Une barre « Filtrer : » au-dessus des tuiles, avec un menu déroulant par critère (Direction, Statut, Type de contrat, Temps de travail, Ancienneté, Tranche d'âge) ; le bouton du menu affiche le nombre de choix actifs ; une case cochée s'applique tout de suite.
2. Les filtres actifs en pastilles retirables (×) et « Tout effacer ».
3. Un clic sur une barre ou une part d'un graphique (libellé) filtre sur cette valeur ; « Autres » n'est pas cliquable (seuil de 5).
4. Manager : choix du périmètre en boutons segmentés « Mes équipes / Toute ma ligne », en tête du tableau.

### RG-GTA-154 (amendée, D-144) — Stories des absences du manager
**Règle** : les stories montrent les absences validées de l'équipe qui touchent les **2 prochaines semaines** (aujourd'hui compris, au moins un jour ouvré) ; la section **n'apparaît pas** si personne n'est absent sur cette période. CDC §5.4 « vue hebdomadaire » : couverte (la semaine en cours est incluse) ; la liste « Qui est absent » par semaine reste disponible dans l'agenda.

### RG-GTA-155 — Période des jours d'absence
**Règle** : titre « Jours d'absence du JJ/MM/AAAA au JJ/MM/AAAA » ; par défaut le **mois en cours** (CDC §5.4) ; champs « Du / Au » pour une autre période (366 jours au plus, 12 mois dans le passé au plus) ; l'export suit la période affichée. Des dates illisibles dans l'adresse ramènent au mois en cours.

### RG-GTA-156 — Allègement du tableau de bord manager
**Règle** : « Demandes à valider » (CDC §5.4) est **toujours présente**, en tuile dans la ligne de chiffres (« 0 demande à valider · Rien en attente pour l'instant ») ; la liste avec Valider / Refuser s'affiche sous la tuile dès qu'il y a une demande (retour d'Elsa PAYAN : « garde la section au final mais incorpore le mieux ») ; le bandeau « Ton équipe : N personnes · dont N salariés… » est remplacé par des tuiles compactes : effectif du périmètre, solde moyen de CP, solde moyen de RTT. Le **solde moyen de l'équipe est conservé** : il est exigé par le CDC §5.4.

### RG-GTA-157 — Retouches du tableau de bord manager (D-145)
**Statut** : Validée (retours d'Elsa PAYAN du 01/12/2026)
**Règle** :
1. Plus de mention « (N salariés ; freelances et stagiaires non comptés) » ni de sous-titre « Mes équipes · Absences validées, jours à venir compris. » (la règle de calcul RG-GTA-117 et RG-GTA-121 reste inchangée).
2. « Jours d'absence » : titre court ; un seul bloc (carte) ; Du, Au, Afficher et Exporter sur la même ligne ; la période reste lue par les lecteurs d'écran dans la légende du tableau.
3. Stories : chaque absence porte un badge **« En cours »** (commencée, aujourd'hui compris ; anneau plein) ou **« À venir »** (anneau pointillé) ; le mot est toujours écrit (jamais la couleur seule).

### RG-GTA-158 — Retours du 01/12/2026, suite (D-146)
**Statut** : Validée (Elsa PAYAN)
**Règle** :
1. **Carte « Demandes à valider »** (manager et RH) : nom et poste, type d'absence en étiquette, puis trois cases : Période (« 09/12 → 15/12/2026 », jours de la semaine, demi-journée seulement s'il y en a une), Durée (jours ouvrés), Solde du type « actuel → après validation » (case en alerte si insuffisant) ; la phrase complète reste pour les lecteurs d'écran. **Plus de date d'envoi** sur la carte (« cela pollue ») ; le lien « Voir qui est absent ces jours-là » reste.
2. **Collaborateur** : bouton « Demander une absence » sous ses soldes, sur l'accueil. Exception assumée, à sa demande, à la règle « aucun bouton d'action directe sur l'accueil » (D-094).
3. **Stories du manager** : un clic ouvre la **fiche** de la personne (droit relu côté serveur, D-006) ; encart dédié, titre « Absences de ton équipe » au style des autres titres.
4. **Mes tâches** : une seule présentation, **par onglet** (Absences, Entretiens, Recrutement, Données) ; plus de bascule « Par tâche ». Les onglets suivent l'ordre de leur tâche la plus prioritaire.
5. **Jours d'absence** : « Du » et « Au » sur la même ligne que leur date.
6. **Encart « Demandes à valider »** sur l'accueil du manager, au même design que l'encart « Jours d'absence » (« met "Demande à valider" dans l'encart pour que ce soit iso au design de jour d'absence »).

### RG-GTA-159 — Collègues déjà absents sur les dates d'une demande (D-147)
**Statut** : Validée (Elsa PAYAN : « au lieu de "voir qui est absent ces jours là" ecrit soit "aucun absent sur ces dates" soit "nom de la personne absente sur cette date" »)
**Règle** :
1. Sur chaque carte « Demandes à valider » (hors Maladie), à la place du lien vers l'agenda : « Aucun absent dans l'équipe sur ces dates » ou « Déjà absent(s) sur ces dates : Prénom NOM, … ».
2. Équipe = collaborateurs actifs ayant le **même manager** que le demandeur ; seules les absences **validées** qui touchent au moins un jour de la demande comptent ; jamais le type d'absence (RG-GTA-119).
3. Lecture en panne : le lien vers l'agenda revient (la carte reste utilisable).
4. Titre « Absences de ton équipe » : même petite barre de titre que « Mes tâches ».
5. **Jours d'absence** (D-148) : bouton « Valider » (ex-« Afficher ») pour appliquer la période ; le bloc n'est plus repliable (toujours ouvert, ordinateur et téléphone).

---

## Amendements du 01/12/2026, suite (D-153)

**Statut** : Validée (Elsa PAYAN, 01/12/2026).

- **RG-GTA-118 (amendée)** : la ligne et la phrase de Jules du manager donnent le **nombre** de demandes seulement (« 2 demandes d'absence attendent ta décision. »), plus la date d'envoi de la plus ancienne. La relance après 7 jours est inchangée.
- **RG-GTA-154 (amendée)** : les stories montrent **toutes** les absences validées de l'équipe **en cours ou à venir**, sur l'année glissante (366 jours, aujourd'hui compris), avec **prénom et nom**. Badge « En cours » / « À venir » inchangé.
- **RG-GTA-153 (complétée)** : sans action mais avec des lignes « En cours », Jules dit « Rien d'urgent : n suivi(s) en cours », jamais « Tout est à jour ».
- **RG-SUG-03 (amendée, écart RGPD assumé)** : plus de case d'accord ; les souhaits de mobilité et d'évolution du dernier entretien de la personne sont utilisés par défaut, pour elle seule. Présentation : une carte par offre, Jules dit « Je pense que cela peut t'intéresser » (souhait) ou « Tu as le profil pour » (compétence ou service) ; la raison détaillée n'est plus écrite.
- **RG-TBRH-18 (amendée)** : le tableau « Effectifs » a son propre compteur de lectures (60 par minute et par session), distinct de celui des cartes d'activité.

**Critères d'acceptation**
- **Étant donné** 1002 avec une absence validée d'un membre de son équipe dans 6 mois, **quand** il ouvre l'accueil, **alors** la story apparaît avec le prénom et le nom.
- **Étant donné** 1091 en vue RH, **quand** il clique 10 filtres du tableau « Effectifs » en une minute, **alors** aucun message « Trop de lectures » n'apparaît.
- **Étant donné** un collaborateur sans tâche mais avec son entretien en cours, **quand** il ouvre l'accueil, **alors** Jules dit « Rien d'urgent : 1 suivi en cours ».


- **D-154** : présentation des offres suggérées amendée : une case par offre (intitulé + bouton « Voir »), sans bulle de Jules ni phrase.
- **D-155 (RG-TBRH-19 complétée)** : une tuile du tableau « Effectifs » est masquée quand elle n'apprend rien (une seule ligne, « Autres » seul, vide ou moins de 5 personnes). Le filtrage recalcule ce seul tableau, sans recharger la page.
- **D-156 (RG-TBRH-19 amendée)** : une répartition sans graphique utile reste dite en une ligne (« tous : … » ou « non détaillé »), jamais en grand ; phrases d'astuce et de portée des chiffres supprimées.

- **RG-SUG-02 (amendée, D-173)** : les offres suggérées excluent celles que la personne ne peut pas postuler : elle en est le manager recruteur, le manager de l'offre est dans sa ligne hiérarchique (RG-INT-03), ou l'offre est clôturée.

### RG-GTA-187 — Bandeau « Entretien prévu » de l'accueil (D-429, D-440)
**Statut** : Validée (Elsa PAYAN, 14/12/2026)
**Règle** :
1. Vue RH et vue manager : encart « Entretien prévu » (ex-« Événements », D-440) = entretiens de recrutement **planifiés** d'aujourd'hui à + 6 jours, triés par date puis heure, en stories : heure, jour (« Aujourd'hui » ou « mar. 15/12 »), candidat, poste ; un clic ouvre la fiche du candidat sur la grille d'évaluation de l'entretien (D-440). Aucun encart s'il n'y en a pas. Collaborateur : jamais.
2. Périmètre = celui de la lecture serveur existante (RH : ses offres de tâches, D-214 ; manager : les offres qui lui sont rattachées) : un manager ne voit jamais les entretiens d'une autre offre.
3. Ces entretiens ne sont plus une ligne de « À faire » (RG-GTA-151 point 5 remplacé, y compris « aucun nom » : le nom est affiché, comme dans le calendrier). Les grilles à finaliser (RG-REC-138) restent dans « À faire ».


### RG-SUG-06 — Les souhaits structurés alimentent le matching (D-443)
**Statut** : Validée (Éloïse SCHMIT, 14/12/2026 : « on va essayer de lui proposer des offres qui correspondent aux compétences qu'il a »)
**Règle** : en plus de RG-SUG-01, deux raisons lisibles sont ajoutées à partir des souhaits structurés de SON dernier entretien (RG-ENT-39) : (d) **poste visé** : l'offre a le même intitulé que le poste visé ou partage un mot significatif (4 lettres et plus), seulement pour « Évoluer dans mon métier », « Changer de métier » et « Prendre des responsabilités managériales » ; (e) **compétence à développer** : une compétence de l'offre est égale à une des compétences à développer (début de mot accepté), pour tous les souhaits sauf « Mobilité géographique ». Les raisons restent affichées ; 3 offres au plus ; confidentialité inchangée (RG-SUG-04).
**Critère d'acceptation** : **Étant donné** un souhait « Changer de métier » avec poste visé « Gestionnaire de paie », **quand** l'accueil du collaborateur s'affiche et qu'une offre publiée « Gestionnaire de paie » existe, **alors** elle est suggérée avec la raison « le poste que tu vises ».
