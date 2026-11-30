# Recherche et filtres des candidatures et du vivier : règles de gestion RG-FIL

> **Auteur** : agent rh-metier — **Création** : 20/11/2026 — **Complété le** : 22/11/2026 (avis `docs/rgpd/filtre-candidatures.md`, D-112 : RG-FIL-16 à 18, précisions de RG-FIL-01, 11, 14) — **Statut du document** : **Proposée**. Aucune règle n'est validée ; seule l'équipe peut les faire passer à « Validée » (circuit CLAUDE.md §7, étape 4). Les réponses « par défaut » de D-111 et D-112 restent **à confirmer**.
> **Origine** : demande d'Elsa PAYAN (« une barre de recherche qui permet de chercher des mots dans les compétences », dans le vivier et dans les candidatures, « hyper facile »).
> **Sources** : `docs/regles/module-b-recrutement.md` (RG-REC-06, 08, 09, 10, 13, 17, 19, 20, 21, 27, 40, 41) ; `docs/regles/vivier.md` (RG-VIV-02, 07, 13, 14, 15, 16 ; S-VIV-05) ; `docs/rgpd/module-b-recrutement.md` (§1 point 5, §9, QRB-07, QRB-12) ; `docs/rgpd/vivier.md` (CT-VIV-17, 18) ; `docs/rgpd/matrice-droits.md` (PB-05) ; `docs/regles/rectifications-d053.md` (recherche d'accueil : 2 à 50 caractères, D-060) ; RG-GTA-98 (vue active) ; RGPD art. 5, 1, c (minimisation) et art. 22 ; code existant `src/lib/recrutement/` (lecture seule).
> **Numérotation** : RG-FIL-01 à RG-FIL-18. Simplifications : S-FIL-01 à S-FIL-08. Questions : Q-FIL-01 à 05.
> **Aucun code** : ce document dit *quoi*, pas *comment*.

## 0. Lecture rapide

**En une phrase.** Une **barre de recherche unique** et quelques **filtres simples** (offre, étape, source, date, mot) permettent de retrouver des candidatures ou des fiches du vivier ; les filtres actifs sont visibles sous forme de pastilles, un bouton « Tout effacer » les retire, un compteur dit combien de résultats restent, et **rien n'est jamais classé par pertinence**.

**Comment sont stockées les compétences (constat dans le code).** Les compétences d'un candidat sont une **liste** de libellés courts (20 au plus, 50 caractères, doublons retirés sans tenir compte de la casse ni des accents). La saisie accepte les séparateurs virgule, point-virgule, barre verticale et retour à la ligne. Il n'existe **pas de champ « profil » libre pour un candidat** : le « profil recherché » appartient à l'**offre**. La recherche porte donc sur les **compétences** et sur le **nom et prénom**.

**Point d'attention (rgpd-securite).** `docs/rgpd/module-b-recrutement.md` (§1 point 5, QRB-12) et PB-05 écartent « toute recherche de candidat à l'accueil » et tout export. Cette demande ajoute une recherche **interne à la page Recrutement** (jamais à l'accueil, jamais exportée). Elle doit être validée par rgpd-securite avant développement.

### Glossaire

| Terme | Sens |
|---|---|
| **Mot** | Suite de lettres ou chiffres délimitée par des espaces ou de la ponctuation (RG-FIL-02). |
| **Jeton** | Un mot du nom, du prénom ou d'une compétence d'un candidat, après normalisation. « Microsoft Excel » donne deux jetons : « microsoft », « excel ». |
| **Normalisation** | Passage en minuscules, suppression des accents, ponctuation et tirets traités comme des espaces. |
| **Vue transverse** | Liste de toutes les candidatures que l'utilisateur a le droit de voir, toutes offres confondues (RG-FIL-08). |
| **Pastille (chip)** | Étiquette cliquable affichant un filtre actif, avec une croix pour le retirer. |

### Données de démonstration utilisées dans les critères

Les compétences de Léa MARCHAND viennent de RG-REC-41. Celles de Karim BENALI viennent de RG-VIV-07. **Celles de Julie ROUSSEAU et le candidat « Samir TEST » sont fictives et sont désormais reprises dans RG-REC-41** (D-111) ; elles sont à saisir par l'équipe.

| Candidat | Offre | Étape | Source | Candidature | Compétences |
|---|---|---|---|---|---|
| Léa MARCHAND | Chargé(e) de paie (manager 1002) | Entretien planifié | LinkedIn | 15/12/2026 | SIRH, Paie, Recrutement, Excel |
| Karim BENALI | Chargé(e) de paie | Refusé (17/12/2026) | Indeed | 16/12/2026 | SIRH, Recrutement |
| Julie ROUSSEAU | Chargé(e) de paie | Intégré | Cooptation | 17/12/2026 | Microsoft Excel, Paie, Négociation |
| Samir TEST (fictif) | Gestionnaire paie, publiée le 04/01/2027, **manager rattaché 1094** | Nouveau | Autre | 05/01/2027 | Paie, Excel |

### Synthèse des droits

| Action | RH_ADMIN (vue RH) | MANAGER | COLLABORATEUR |
|---|---|---|---|
| Rechercher et filtrer les candidatures | oui, **toutes** | oui, **seulement les offres qui lui sont rattachées** | **aucun accès** |
| Rechercher et filtrer le vivier | oui | **aucun accès** | **aucun accès** |

Contrôles **côté serveur** (CDC §5.1), y compris par appel direct : le serveur **limite d'abord** aux candidatures autorisées, **puis** applique les critères.

---

## 1. Droits et périmètre

### RG-FIL-01 — Qui peut rechercher et filtrer, et sur quoi
**Statut** : Proposée
**Source** : RG-REC-08 ; RG-REC-06 point 4 ; RG-VIV-02 ; RG-GTA-98 ; CDC §7.1, §7.3
**Règle** :
1. Le **RH_ADMIN actif en vue RH** recherche dans toutes les candidatures de toutes les offres (Brouillon exclu : une offre Brouillon n'a pas de candidature).
2. Le **MANAGER** recherche **uniquement** dans les candidatures des offres qui lui sont **rattachées** (y compris Pourvue ou Annulée, RG-REC-07). Le supérieur hiérarchique d'un manager rattaché n'a **pas** accès (RG-REC-08). Le filtre « Offre » ne propose que ses offres.
3. Le **COLLABORATEUR** n'a **aucun accès** : ni barre, ni filtre, ni compteur, par appel direct non plus.
4. Un RH_ADMIN en **vue manager ou collaborateur** ne reçoit **aucune** donnée de candidat (RG-GTA-98).
5. Un critère qui vise une offre **hors périmètre** (identifiant modifié dans l'adresse ou dans un appel direct) est **refusé** avec le message neutre « Oups, cette page n'est pas pour toi. » ; il n'est **pas** traité comme « 0 résultat » (cela révélerait l'existence de l'offre). **Le refus est strictement identique pour une offre qui n'existe pas** (identifiant inconnu ou de forme invalide) : même code de refus, même message, même forme de réponse, même trace. Les identifiants d'offre sont **opaques** (non devinables). Si une demande mêle une offre autorisée et une offre non autorisée ou inconnue, **tout est refusé** (aucune réponse partielle). La trace du refus ne contient ni nom de candidat, ni nom d'offre, ni identifiant demandé.
6. Le **compteur total** (« sur N ») ne compte **que** les candidatures du périmètre de l'utilisateur.
7. L'offre d'un manager devenu **inactif** n'est visible que du RH_ADMIN (RG-REC-06 point 4).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Manager rattaché à aucune offre → liste vide avec « Aucune candidature pour le moment. ».
- Offre réaffectée de 1002 à 1094 → 1002 ne retrouve plus aucune candidature de cette offre dès la réaffectation.
**Critères d'acceptation** :
- **Étant donné** le MANAGER 1002 (offre « Chargé(e) de paie ») et le candidat Samir TEST sur l'offre « Gestionnaire paie » rattachée à 1094, **quand** 1002 recherche le mot « paie » dans la vue transverse, **alors** il obtient Léa MARCHAND et Julie ROUSSEAU **et pas** Samir TEST, et le compteur indique « 2 candidatures sur 3 » (3 = périmètre de 1002 : Léa, Karim, Julie).
- **Étant donné** la même situation, **quand** 1002 envoie directement le critère « offre = Gestionnaire paie », **alors** le serveur refuse et ne renvoie aucun nom.
- **Étant donné** 1004 (COLLABORATEUR) et 1091 en vue manager, **quand** ils appellent directement la recherche, **alors** refus **et** aucune donnée.
- **Étant donné** le MANAGER 1002, **quand** il demande successivement l'offre « Gestionnaire paie » (existante, rattachée à 1094) puis un identifiant d'offre qui n'existe pas, **alors** les deux réponses sont **identiques** (même code, même message « Oups, cette page n'est pas pour toi. », même forme, aucune donnée) et la trace des deux refus est de même nature.
- **Étant donné** 1002, **quand** il envoie ensemble l'offre « Chargé(e) de paie » (autorisée) et l'offre de 1094, **alors** refus total, aucun nom renvoyé.
**Simplification assumée** : aucune.

---

## 2. Barre de recherche par mots

### RG-FIL-02 — Saisie : normalisation, mots, longueurs, combinaison par ET
**Statut** : Proposée
**Source** : RG-REC-19 point 3 (comparaison sans casse ni accent) ; `docs/regles/rectifications-d053.md` (50 caractères, D-060) ; demande d'Elsa PAYAN
**Règle** :
1. Une **seule barre** : « Rechercher par nom ou par compétence ».
2. La saisie est **normalisée** : minuscules, accents supprimés, espaces de début et de fin retirés ; la **ponctuation et les tirets** séparent les mots (« Jean-Pierre » = deux mots). Les caractères spéciaux (`%`, `_`, `*`, guillemets) n'ont **aucun effet particulier** : ils sont traités comme de la ponctuation.
3. **Longueur minimale** : chaque mot compte **2 caractères au moins**. Si un mot est plus court, la recherche **n'est pas lancée** et un message dit « Saisissez au moins 2 lettres par mot. » (la liste précédente reste affichée).
4. **Maximum** : **5 mots** et **50 caractères** au total. Au-delà, le serveur **refuse** (« 5 mots au plus. ») ; aucun mot n'est ignoré en silence. Les mots en double comptent une fois.
5. **Plusieurs mots = ET** : un candidat est retenu si **chacun** des mots est trouvé (RG-FIL-03). Aucun opérateur (OU, SAUF, guillemets) n'existe.
6. Le déclenchement se fait à la **validation** (touche Entrée ou bouton) ou après une courte pause de saisie, au choix de ux-ui ; le résultat est identique.
7. Barre vide → aucun critère de mot ; la liste complète du périmètre s'affiche.
**Rôles concernés** : RH_ADMIN, MANAGER (selon RG-FIL-01).
**Cas limites** :
- « é » ou « c » seul → refus de lancer, message du point 3.
- « paie   excel » (espaces multiples) → deux mots.
- Six mots → refus du point 4. Une saisie de 51 caractères → refus.
- Saisie « C++ » → devient le mot « c », trop court : message du point 3 (limite assumée, S-FIL-05).
- Saisie composée uniquement d'espaces → équivaut à une barre vide.
**Critères d'acceptation** :
- **Étant donné** la vue transverse de 1091, **quand** il saisit « PAIE sirh », **alors** seule Léa MARCHAND est retenue (Julie n'a pas SIRH, Karim n'a pas Paie).
- **Étant donné** la même vue, **quand** il saisit « p », **alors** aucune recherche n'est lancée et le message « Saisissez au moins 2 lettres par mot. » apparaît.
- **Étant donné** la même vue, **quand** un appel direct envoie 6 mots, **alors** le serveur refuse.
**Simplification assumée** : S-FIL-01, S-FIL-05.

### RG-FIL-03 — Ce que « trouvé » veut dire : mots entiers et débuts de mot
**Statut** : Proposée
**Source** : demande d'Elsa PAYAN ; RG-REC-27 ; RGPD art. 22
**Règle** :
1. Une candidature est **trouvée** pour un mot saisi si ce mot est **identique à un jeton**, ou **le début d'un jeton**, parmi : le **nom**, le **prénom** et **chaque compétence déclarée** du candidat.
2. Le **milieu ou la fin** d'un mot ne correspondent pas (« cel » ne trouve pas « Excel »). Aucune tolérance aux fautes, aucun synonyme, aucune racine (« recruter » ne trouve pas « Recrutement »).
3. Un mot est cherché **dans les trois zones à la fois** ; l'application n'indique pas dans quelle zone il a été trouvé, et ne compte pas le nombre de correspondances.
4. Les compétences sont celles **de la candidature** (copiées à la saisie) ; aucune compétence de collaborateur ni de poste de référence n'est utilisée.
**Rôles concernés** : RH_ADMIN, MANAGER (selon RG-FIL-01).
**Cas limites** :
- « excel » trouve « Excel » (Léa) **et** « Microsoft Excel » (Julie) : c'est la différence voulue avec RG-REC-19 (égalité exacte, inchangée).
- « neg » trouve « Négociation » (début de mot, accent ignoré) ; « negociation » aussi.
- « paie » peut aussi trouver un candidat dont le **nom** est « Paiement » : limite assumée de la barre unique (Q-FIL-02).
- « marchand lea » (ordre inversé) → trouvé (l'ordre des mots est sans effet).
**Critères d'acceptation** :
- **Étant donné** les 3 candidats de démonstration, **quand** 1091 saisit « excel », **alors** Léa MARCHAND et Julie ROUSSEAU sont retrouvées, pas Karim BENALI.
- **Étant donné** les mêmes candidats, **quand** il saisit « cel », **alors** aucun résultat.
- **Étant donné** les mêmes candidats, **quand** il saisit « NEGOCIA », **alors** Julie ROUSSEAU est retrouvée.
- **Étant donné** les mêmes candidats, **quand** il saisit « sirh recruteme », **alors** Léa MARCHAND et Karim BENALI sont retrouvés.
**Simplification assumée** : S-FIL-01.

### RG-FIL-04 — Zones jamais cherchées
**Statut** : Proposée
**Source** : RG-REC-13, 17, 18, 20 ; rgpd module B (R-RB-02, §1 point 2) ; RGPD art. 5, 1, c
**Règle** : la recherche et les filtres **ne portent jamais** sur : **notes d'entretien**, **motifs et commentaires de refus**, **e-mail**, **téléphone**, **contenu du CV** (fichier ou lien), historique, entretiens, fiche d'onboarding. Un mot qui n'existe que dans l'une de ces zones donne « 0 résultat ». Le serveur **ignore ou refuse** tout critère portant sur ces zones envoyé par appel direct, et la réponse **ne contient jamais** ces données.
**Rôles concernés** : tous.
**Cas limites** :
- Saisie de « example » ou d'un début d'e-mail (« lea.marc ») → seul « lea » et « marc » sont cherchés comme mots de nom ou de compétence, **jamais** dans l'e-mail ; Léa est trouvée par « lea » via son **prénom**, pas par l'adresse.
- Saisie de « insuffisantes » (mot du motif de refus de Karim) → 0 résultat.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI refusé avec le motif « Compétences insuffisantes », **quand** 1091 saisit « insuffisantes », **alors** 0 résultat.
- **Étant donné** Léa MARCHAND (`lea.marchand@example.org`, 06 39 98 00 01), **quand** 1091 saisit « example » puis « 0639 », **alors** 0 résultat dans les deux cas.
- **Étant donné** une recherche quelconque, **quand** on inspecte la réponse du serveur, **alors** elle ne contient ni e-mail, ni téléphone, ni note, ni motif.
**Simplification assumée** : S-FIL-02.

---

## 3. Ordre des résultats

**Amendement proposé (30/11/2026, non validé)** : le **contenu du CV** (texte extrait, RG-REC-54) devient cherchable (RG-FIL-21). Restent jamais cherchés : notes d'entretien, motifs et commentaires de refus, e-mail, téléphone, historique, entretiens.

### RG-FIL-05 — Jamais de score ni de pertinence ; deux tris seulement
**Statut** : Proposée
**Source** : RG-REC-27 ; RG-REC-09 point 3 ; RG-VIV-07 point 2 ; D-042 (QJ-12) ; RGPD art. 22
**Règle** :
1. **Aucun score, pourcentage, rang, étoile, surlignage « meilleur profil »**, aucun nombre de mots trouvés, aucun tri par pertinence.
2. La vue transverse propose **deux tris**, au choix de l'utilisateur : **« Nom (A à Z) »** (défaut : nom, puis prénom, puis date de candidature) ou **« Date de candidature »** (au choix croissante ou décroissante ; à date égale, nom puis prénom).
3. Dans le **Kanban d'une offre**, l'ordre de RG-REC-09 point 3 est **inchangé** (date croissante puis nom) : le filtre masque des cartes, il ne les réordonne pas.
4. Les mots trouvés ne sont **pas** mis en avant dans la liste. Sur la fiche, les mots de la recherche **peuvent** être surlignés dans les compétences (ux-ui) à titre de lecture seulement.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Deux candidats avec la même date → ordre alphabétique.
- Changement de tri → mêmes résultats, même compteur.
**Critères d'acceptation** :
- **Étant donné** la recherche « sirh » (Léa et Karim), **quand** 1091 garde le tri par défaut, **alors** l'ordre est BENALI puis MARCHAND, sans score.
- **Étant donné** la même recherche, **quand** il choisit « Date de candidature, décroissante », **alors** l'ordre est BENALI (16/12/2026) puis MARCHAND (15/12/2026) ; avec « croissante », MARCHAND puis BENALI.
- **Étant donné** la vue transverse, **quand** on inspecte la liste et la réponse du serveur, **alors** aucun champ de score ou de rang n'existe.
**Simplification assumée** : aucune.

---

## 4. Filtres combinables

### RG-FIL-06 — Liste des filtres et logique de combinaison
**Statut** : Proposée
**Source** : CDC §7.2, §7.3 ; RG-REC-09, 10, 13 ; RG-REC-02
**Règle** :
| Filtre | Valeurs | Choix multiple ? |
|---|---|---|
| **Mots** (barre, RG-FIL-02) | texte | non (jusqu'à 5 mots) |
| **Offre** | les offres du périmètre (RG-FIL-01) ; intitulé affiché | oui |
| **Étape** | les 6 colonnes : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré, Refusé | oui |
| **Source** | liste fermée de RG-REC-10 (LinkedIn, Indeed, Candidature spontanée, Cooptation, Autre ; « Vivier » si Q-VIV-01 option A) | oui |
| **Date de candidature** | « du » et « au », bornes **incluses**, l'une ou l'autre facultative | non |

1. **Entre filtres différents : ET.** **Dans un même filtre à choix multiple : OU** (étapes « Nouveau » ou « Refusé »). **Entre mots : ET** (RG-FIL-02).
2. Date : « du » doit être **inférieur ou égal** à « au » ; sinon le serveur refuse (« La date de début doit précéder la date de fin. »). Une date future est acceptée (résultat vide).
3. Une valeur hors liste (étape, source) envoyée par appel direct est **refusée**.
4. Aucun filtre n'est **obligatoire** ; sans filtre, tout le périmètre s'affiche.
5. Un filtre ne **modifie jamais** une candidature, un droit ou une transition (RG-REC-11, 12) : il ne fait que masquer.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Étape « Refusé » + source « LinkedIn » → vide (Karim est Indeed ; Léa n'est pas refusée).
- Date « du » = « au » = 16/12/2026 → candidatures de ce seul jour.
- Aucune des 5 sources choisies → même effet que « aucun filtre source ».
**Critères d'acceptation** :
- **Étant donné** la vue transverse de 1091 (4 candidats), **quand** il filtre « Date de candidature du 16/12/2026 au 17/12/2026 », **alors** Karim BENALI, Julie ROUSSEAU **et** pas Léa MARCHAND (15/12) ni Samir TEST (05/01/2027).
- **Étant donné** la même vue, **quand** il choisit les étapes « Nouveau » et « Refusé », **alors** Karim BENALI et Samir TEST.
- **Étant donné** la même vue, **quand** il choisit la source « Indeed » et le mot « paie », **alors** 0 résultat.
- **Étant donné** la même vue, **quand** un appel direct envoie « du 20/12/2026 au 10/12/2026 », **alors** refus.
**Simplification assumée** : S-FIL-04.

### RG-FIL-07 — Les mêmes outils sur le Kanban d'une offre
**Statut** : Proposée
**Source** : RG-REC-09 (colonnes et compteurs) ; RG-REC-27
**Règle** :
1. Au-dessus des 6 colonnes d'une offre : la **barre de recherche**, le filtre **Source** et le filtre **Date de candidature**. Les filtres **Offre** (une seule offre) et **Étape** (les colonnes le montrent déjà) **n'y sont pas proposés**.
2. Les colonnes restent **toutes affichées**. Les cartes non retenues sont **masquées**. L'en-tête d'une colonne affiche « n sur m » quand un filtre est actif (n retenues, m cartes de la colonne) et « m » sinon (RG-REC-09 point 5, complété).
3. Le **glisser-déposer et les boutons de déplacement** restent actifs sur les cartes visibles ; les contrôles de RG-REC-11 et 12 sont inchangés. Une carte déplacée **qui ne correspond plus** au filtre reste visible jusqu'au prochain rechargement (pour ne pas disparaître sous la main) ; ux-ui le signale.
4. Offre Pourvue ou Annulée (lecture seule) : filtres utilisables.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Filtre qui ne retient aucune carte → chaque colonne affiche « 0 sur m » et l'état vide de RG-FIL-10.
**Critères d'acceptation** :
- **Étant donné** le Kanban de « Chargé(e) de paie » (Léa en « Entretien planifié », Karim en « Refusé », Julie en « Intégré »), **quand** 1002 saisit « excel », **alors** les colonnes « Entretien planifié » et « Intégré » affichent « 1 sur 1 », « Refusé » affiche « 0 sur 1 », et seules les cartes MARCHAND et ROUSSEAU sont visibles.
- **Étant donné** la même recherche, **quand** 1002 inspecte les filtres proposés, **alors** « Offre » et « Étape » sont absents.
**Simplification assumée** : aucune.

### RG-FIL-08 — Vue « toutes les candidatures »
**Statut** : Proposée
**Validation** : non validée (question Q-FIL-03)
**Source** : demande d'Elsa PAYAN (« sur l'ensemble des candidatures ») ; RG-VIV-16 point 1 (aucune nouvelle entrée de menu)
**Règle** :
1. Un onglet **« Candidatures »** de la page Recrutement (pas de nouvelle entrée de menu) liste les candidatures du périmètre (RG-FIL-01) avec les 5 filtres de RG-FIL-06 et les deux tris de RG-FIL-05.
2. Chaque ligne affiche **uniquement** : nom, prénom, **offre**, **étape**, date de candidature, source (les 4 champs d'une carte, RG-REC-09, plus l'offre et l'étape). **Ni e-mail, ni téléphone, ni compétences, ni note, ni motif.** Un clic ouvre la **fiche** (panneau, RG-REC-17) avec ses contrôles habituels.
3. La liste n'est **pas exportable** (S-REC-19, S-FIL-06).
4. Les candidatures **Refusées** y figurent comme des autres (lecture seule inchangée).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Même personne candidate à deux offres → **deux lignes** (RG-REC-16), sans fusion.
**Critères d'acceptation** :
- **Étant donné** 1091 en vue RH, **quand** il ouvre l'onglet « Candidatures » sans filtre, **alors** il voit 4 lignes avec « 4 candidatures » et, dans la réponse du serveur, ni e-mail ni téléphone.
- **Étant donné** 1002, **quand** il ouvre le même onglet, **alors** il voit 3 lignes (pas Samir TEST).
**Simplification assumée** : S-FIL-06.

---

## 5. Lisibilité : pastilles, compteur, état vide, mémorisation

### RG-FIL-09 — Pastilles de filtres actifs et « Tout effacer »
**Statut** : Proposée
**Source** : demande d'Elsa PAYAN (« hyper facile ») ; produit : moins de clics
**Règle** :
1. **Chaque filtre actif** s'affiche sous la barre : une pastille **par mot**, **par étape**, **par source**, **par offre**, et **une** pour la période (« Du 16/12/2026 au 17/12/2026 »). Chaque pastille a une croix et un nom accessible au clavier et au lecteur d'écran (« Retirer le filtre … »).
2. Retirer une pastille **met à jour** immédiatement les résultats et le compteur.
3. Le bouton **« Tout effacer »** apparaît **dès qu'au moins un filtre est actif**, retire **tous** les filtres (mots compris), **ne change pas** le tri, et disparaît quand plus aucun filtre n'est actif.
4. Les pastilles de mots affichent le mot **tel que saisi** (sans normalisation visible).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Un seul filtre actif → une pastille et « Tout effacer » visibles.
- Retrait de la dernière pastille → « Tout effacer » disparaît et la liste complète revient.
**Critères d'acceptation** :
- **Étant donné** les filtres « excel », « Nouveau » et source « Autre », **quand** 1091 regarde la page, **alors** 3 pastilles sont visibles **et** « Tout effacer ».
- **Étant donné** ces 3 pastilles, **quand** 1091 retire « excel », **alors** il reste 2 pastilles et le compteur est recalculé.
- **Étant donné** ces filtres, **quand** 1091 clique « Tout effacer », **alors** 0 pastille, 4 candidatures affichées et le bouton disparaît.
**Simplification assumée** : aucune.

### RG-FIL-10 — Compteur de résultats et état vide utile
**Statut** : Proposée
**Source** : demande d'Elsa PAYAN ; RG-REC-07 (état vide)
**Règle** :
1. Le compteur indique **« N candidature(s) sur M »** quand au moins un filtre est actif (N = résultats, M = périmètre de l'utilisateur) et **« M candidature(s) »** sinon. Singulier à 0 ou 1 (« 1 candidature sur 4 »).
2. Il est annoncé aux lecteurs d'écran à chaque changement (zone de statut).
3. **État vide** quand N = 0 : « Aucune candidature ne correspond à ces critères. », suivi de **deux aides** : le bouton « Tout effacer » et la liste des filtres actifs à retirer d'un clic. Si le périmètre lui-même est vide (M = 0), le message est « Aucune candidature pour le moment. » sans bouton d'effacement.
4. Le compteur ne révèle **rien** hors périmètre (RG-FIL-01 point 6).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- N = M avec filtres actifs (filtre qui ne retire rien) → « 4 candidatures sur 4 ».
**Critères d'acceptation** :
- **Étant donné** la source « Indeed » et le mot « paie », **quand** 1091 regarde la liste, **alors** « Aucune candidature ne correspond à ces critères. », « 0 candidature sur 4 » et le bouton « Tout effacer » sont affichés.
- **Étant donné** le seul mot « sirh », **quand** 1091 regarde le compteur, **alors** « 2 candidatures sur 4 ».
**Simplification assumée** : aucune.

### RG-FIL-11 — Mémorisation des filtres sans donnée personnelle
**Statut** : Proposée
**Validation** : non validée (question Q-FIL-01)
**Source** : rgpd PB-05 (aucune donnée de candidat dans les adresses, titres d'onglet, caches) ; QRB-07 (pas de journal de surveillance)
**Règle** :
1. **Dans l'adresse (URL)** : seuls des **codes** sont mémorisés : offre (identifiant opaque), étape (code de colonne), source (code), dates, tri. **Jamais** de mot saisi, de nom ni de compétence : ils pourraient contenir un nom de candidat.
2. **Les mots** sont mémorisés **dans la session du navigateur** (onglet courant) uniquement : conservés au rechargement et au retour sur la page, **effacés** à la fermeture de l'onglet, à la déconnexion et au **changement de vue** (RG-GTA-98). Rien n'est stocké durablement, ni sur le serveur, ni dans un cookie.
3. Une adresse partagée à un tiers **n'ouvre aucun droit** : le serveur applique toujours RG-FIL-01 ; un collaborateur ou un manager non rattaché qui reçoit l'adresse est refusé.
4. Le **titre de l'onglet** du navigateur ne contient aucun filtre ni nom.
5. Les filtres **ne sont pas partagés** entre utilisateurs et **ne sont pas enregistrés** comme « recherches favorites » (S-FIL-04).
6. **Transport du mot (NC-FIL-02, D-112)** : les mots saisis voyagent **uniquement dans le corps d'une requête POST** (ou d'une action serveur), **jamais** dans l'adresse de l'appel (paramètres de requête compris), **ni dans un en-tête, ni dans un cookie**. Aucun journal technique (hébergeur, serveur, base) n'enregistre le corps de la requête. Cela vaut aussi pour une recherche **refusée** (mot sensible, RG-FIL-16 ; limite, RG-FIL-17). Les **codes** (offre, étape, source, dates, tri) peuvent figurer dans l'adresse, pas les mots.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Adresse mémorisée avec une offre devenue non rattachée (réaffectation) → refus neutre de RG-FIL-01 point 5, filtre retiré.
- Retour avec le bouton « Précédent » → étape, source, dates et tri retrouvés ; mots retrouvés tant que l'onglet est le même.
**Critères d'acceptation** :
- **Étant donné** 1091 qui a saisi « excel » et choisi l'étape « Nouveau », **quand** il regarde la barre d'adresse, **alors** elle contient le code de l'étape mais **pas** le mot « excel ».
- **Étant donné** la même situation, **quand** il recharge la page, **alors** « excel » et « Nouveau » sont toujours actifs ; **quand** il se déconnecte puis se reconnecte, **alors** aucun filtre n'est actif.
- **Étant donné** 1091 qui passe en vue manager puis revient en vue RH, **quand** il rouvre l'onglet, **alors** les mots ont été effacés.
- **Étant donné** 1091 qui cherche « marchand », **quand** on observe la requête envoyée (outil du navigateur) et la ligne correspondante des journaux techniques, **alors** l'adresse de la requête ne contient pas « marchand » (il est dans le corps), aucun en-tête ni cookie ne le contient, et aucune ligne de journal technique ne le contient.
- **Étant donné** la même observation avec une recherche **refusée** (mot de RG-FIL-16 ou 31e recherche de la minute), **alors** le mot n'apparaît pas non plus dans l'adresse ni dans les journaux.
**Simplification assumée** : S-FIL-03.

---

## 6. Vivier

### RG-FIL-12 — Mêmes outils dans le vivier (RH_ADMIN seul)
**Statut** : Proposée
**Source** : RG-VIV-02, 06, 07, 10, 13 ; demande d'Elsa PAYAN
**Règle** :
1. L'onglet Vivier reprend **la même barre** (RG-FIL-02, 03, 04), **les pastilles et « Tout effacer »** (RG-FIL-09), **le compteur et l'état vide** (RG-FIL-10, message « Aucune personne ne correspond à ces critères. » ; vivier sans fiche : message de RG-VIV-16) et **la mémorisation** (RG-FIL-11).
2. Filtres du vivier : **mots** (nom, prénom et **compétences** de la fiche vivier, mêmes règles que RG-FIL-03), **étiquette** (une ou plusieurs ; **OU** dans le filtre, **ET** avec les autres, comme RG-VIV-07 point 1), **offre d'origine**. Les étiquettes de la fiche ne sont **pas** des mots cherchés par la barre.
3. Tris : **« Nom (A à Z) »** (défaut) ou **« Date d'entrée »** (croissante ou décroissante). Aucun tri par pertinence, aucun score (RG-VIV-13).
4. Le vivier reste **réservé au RH_ADMIN en vue RH** (RG-VIV-02) : le manager, même rattaché, reçoit le refus neutre ; la barre des candidatures du manager **ne retourne jamais** une fiche vivier.
5. Les fiches **expirées** ne sont pas cherchables (RG-VIV-07 point 6). La liste ne contient ni e-mail ni téléphone ; pas d'export.
6. Aucune donnée du vivier n'est jamais envoyée à Jules ni suggérée sur une offre (RG-VIV-13).
**Rôles concernés** : RH_ADMIN (vue RH).
**Cas limites** :
- Fiche vivier de Karim BENALI (étiquette « Paie ») et de Léa MARCHAND (étiquette « RH ») : « paie » comme **mot** trouve Léa (compétence Paie), alors que l'**étiquette** « Paie » retient Karim : les deux filtres sont indépendants.
- Karim « En cours sur l'offre X » → toujours cherchable.
**Critères d'acceptation** :
- **Étant donné** Karim BENALI (étiquette « Paie », compétences SIRH, Recrutement) et Léa MARCHAND (étiquette « RH », compétences SIRH, Paie, Recrutement, Excel) au vivier, **quand** 1091 saisit « sirh excel », **alors** seule Léa MARCHAND est retrouvée et « 1 personne sur 2 » est affiché.
- **Étant donné** les mêmes fiches, **quand** 1091 choisit l'étiquette « Paie » **et** le mot « sirh », **alors** seul Karim BENALI est retrouvé.
- **Étant donné** les mêmes fiches, **quand** 1091 saisit « excel » puis « Tout effacer », **alors** les 2 fiches reviennent, dans l'ordre BENALI puis MARCHAND.
- **Étant donné** 1002 (rattaché à l'offre d'origine), **quand** il appelle directement la recherche du vivier, **alors** refus **et** aucune donnée.
**Simplification assumée** : S-VIV-05 amendée (RG-FIL-15).

---

## 7. Garde-fous

### RG-FIL-13 — Exclusions : aucun matching, suggestion ni classement
**Statut** : Proposée
**Source** : RG-REC-27 ; RG-VIV-13 ; D-043 ; RGPD art. 22 ; plan chantier 7
**Règle** : la recherche et les filtres sont des **outils de lecture commandés par un humain**. L'application **ne fait pas** : de matching automatique entre l'offre (profil recherché, compétences souhaitées, poste de référence) et les candidats ; de suggestion de candidat ou de « profils similaires » ; de classement, de pondération ou de mise en avant ; de pré-remplissage d'un filtre à partir d'une offre ; d'alerte « un candidat correspond » ; de recherche dans les zones de RG-FIL-04 ; de recherche à l'accueil pour un candidat (RG-GTA, R-11 inchangée : l'accueil ne retourne aucun candidat). Aucun mot saisi n'est envoyé à un service d'IA, dont Jules.
**Rôles concernés** : tous.
**Cas limites** :
- Ouverture d'une offre dont les compétences souhaitées sont « SIRH, Paie » → aucun filtre n'est activé tout seul.
- Saisie du nom « Marchand » dans la recherche d'accueil → aucun candidat (inchangé).
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie » (compétences souhaitées incluant « Paie »), **quand** 1091 ouvre son Kanban, **alors** aucun filtre n'est actif et aucune carte n'est mise en avant.
- **Étant donné** 1091 sur l'accueil, **quand** il saisit « MARCHAND », **alors** aucun candidat n'apparaît.
**Simplification assumée** : aucune.

**Amendement proposé (30/11/2026, non validé)** : seul le **pourcentage de correspondance** de RG-REC-56 est admis (aide à la lecture, filtre et tri choisis par l'utilisateur, RG-FIL-19, 20). Restent exclus : suggestion de candidats, « meilleur profil », proposition automatique d'une fiche du vivier à une offre, classement par défaut.

### RG-FIL-14 — Journal et export
**Statut** : Proposée
**Source** : RG-REC-40 ; rgpd QRB-07 ; RG-VIV-15 ; RG-EXP-01 ; PB-05
**Règle** :
1. Les **recherches et filtres ne sont pas journalisés** (pas de journal de surveillance). Sont journalisés **uniquement** les **accès refusés** (action « recherche », motif en code, auteur, date), **sans mot saisi ni nom**, avec les motifs en code suivants : accès hors périmètre ou offre inconnue (même code, RG-FIL-01), tentative d'un COLLABORATEUR, **« mot_exclu »** (RG-FIL-16, jamais le mot), **« debit »** (RG-FIL-17, une ligne par minute et par personne). Conservation 1 an (D-053).
2. Aucun **mot saisi** n'apparaît dans les journaux techniques, les titres d'onglet, les messages d'erreur ni les en-têtes de réponse.
3. **Aucun export** (CSV, Excel, PDF, impression dédiée) des listes filtrées (RG-EXP-01 point 5).
**Rôles concernés** : système ; RH_ADMIN (lecture du journal).
**Cas limites** :
- Refus du point 5 de RG-FIL-01 → trace « accès refusé, recherche candidatures » sans nom d'offre ni de personne.
**Critères d'acceptation** :
- **Étant donné** 1091 qui cherche « marchand », **quand** on consulte le journal du module, **alors** aucune ligne ne contient « marchand ».
- **Étant donné** 1002 qui force l'offre de 1094, **quand** on consulte le journal, **alors** une ligne « accès refusé » existe, sans nom de candidat.
- **Étant donné** la vue transverse, **quand** on cherche un bouton d'export, **alors** il n'existe pas et l'appel direct est refusé.
**Simplification assumée** : S-FIL-06.

---

## 8. Amendements aux règles existantes

### RG-FIL-15 — Amendement exact de RG-REC-19, RG-REC-09 et RG-VIV-07
**Statut** : Proposée
**Validation** : non validée — **amendements reportés le 22/11/2026** dans `module-b-recrutement.md` (RG-REC-19, RG-REC-09) et `vivier.md` (RG-VIV-07), D-111 les validant par défaut (à confirmer)
**Source** : RG-REC-19 ; RG-REC-09 ; RG-VIV-07 ; S-REC-10 ; S-VIV-05 ; D-111
**Règle** : les textes suivants sont **complétés ou remplacés** (les règles d'origine gardent leur numéro) :
1. **RG-REC-19** : **aucun changement** du comparatif (points 1 à 5, égalité exacte inchangée, S-REC-10 inchangée). **Ajout d'un point 6** : « La recherche par mots dans les candidatures (RG-FIL-02, 03) est un outil distinct du comparatif : elle accepte les débuts de mot et les mots d'un libellé composé (« excel » trouve « Microsoft Excel »), alors que le comparatif exige l'égalité exacte du libellé. Les deux n'interagissent pas et aucun ne produit de score. »
2. **RG-REC-09 point 5** : l'en-tête de colonne affiche « n sur m » quand un filtre est actif (RG-FIL-07).
3. **RG-VIV-07 point 1** : « **compétence** (égalité exacte sur un libellé…) » et « **nom ou prénom** (contient) » sont **remplacés** par « **mots** : barre unique de RG-FIL-02 et 03 (nom, prénom, compétences ; mots entiers et débuts de mot) ». Les filtres **étiquette** et **offre d'origine** sont inchangés. Le cas limite « « Excel » cherché alors que la fiche contient « Microsoft Excel » → non trouvée » est **remplacé** par « → trouvée ». RG-VIV-07 points 2 (ordre alphabétique, sans score) à 6 restent vrais ; le tri « Date d'entrée » est ajouté (RG-FIL-12).
4. **S-VIV-05** devient : « Recherche par mots entiers et débuts de mot, sans plein texte, sans synonymes, sans tolérance aux fautes, sans tri par pertinence » (voir S-FIL-01).
**Rôles concernés** : sans objet.
**Cas limites** :
- Critère RG-VIV-07 « filtre sur la compétence Excel » : il reste vrai avec la nouvelle barre (« excel » trouve Léa).
**Critères d'acceptation** :
- **Étant donné** Julie ROUSSEAU (compétence « Microsoft Excel ») et l'offre dont le poste de référence a la compétence « Excel », **quand** 1091 ouvre sa fiche, **alors** le comparatif range « Excel » en **manquante** et « Microsoft Excel » en **supplémentaire** (égalité exacte), **et** la recherche « excel » la retrouve.
**Simplification assumée** : S-FIL-01.

---

## 9. Mots sensibles, limite de débit et captures (avis RGPD, D-112)

### RG-FIL-16 — Compétences : mots sensibles refusés à l'enregistrement et à la recherche
**Statut** : Proposée
**Validation** : non validée (réponse par défaut de D-112, QR-FIL-01 ; à confirmer ; questions Q-FIL-04 et Q-FIL-05)
**Source** : avis `docs/rgpd/filtre-candidatures.md` §5, NC-FIL-01 ; D-112 ; RGPD art. 5, 1, c et art. 9 ; C. trav., art. L1221-6 et L1132-1 (cités de mémoire, non relus sur Légifrance) ; RG-REC-19 point 1 ; RG-FIL-02, 03
**Règle** :
1. **Objet.** Une compétence est un libellé **professionnel**. Le but est de ne **pas stocker** et de ne **pas pouvoir trier** sur une information de santé, de handicap, de grossesse, d'appartenance syndicale, de religion ou d'origine. La règle est un **filet**, pas une garantie (S-FIL-07).
2. **Comment on compare.** Le libellé est d'abord **normalisé comme en RG-FIL-02** (minuscules, accents supprimés, ponctuation et tirets traités comme des espaces) puis découpé en mots. Un mot est **sensible** s'il **commence par** l'un des radicaux de la liste (colonne « Type de correspondance » : « début de mot »), ou s'il est **identique** à l'un d'eux (« mot entier », le pluriel en « s » étant admis).
3. **Liste fermée (12 radicaux).** Elle reprend celle de l'avis RGPD et ajoute seulement les variantes d'un même mot :
| Radical (après normalisation) | Type de correspondance | Exemples refusés | Pourquoi |
|---|---|---|---|
| `handicap` | début de mot | Handicap, Handicapé, handicapée, Non-handicapé | Santé et handicap (art. 9 ; L1132-1) |
| `rqth` | mot entier | RQTH, rqth | Statut de travailleur handicapé |
| `maladie` | début de mot | Maladie, maladies, Maladie longue durée | Santé |
| `malade` | début de mot | Malade, malades | Santé |
| `sante` | mot entier | Santé, SANTE | Santé |
| `enceinte` | mot entier | Enceinte, enceintes, « Je suis enceinte » | Grossesse (L1132-1) |
| `grossesse` | début de mot | Grossesse, grossesses | Grossesse |
| `syndicat` | début de mot | Syndicat, syndicats, « Syndicat CGT » | Appartenance syndicale (art. 9) |
| `syndical` | début de mot | Syndicale, syndicaliste, syndicalisme | Appartenance syndicale |
| `religi` | début de mot | Religion, religieux, religieuse | Convictions religieuses (art. 9) |
| `ethni` | début de mot | Ethnie, ethnique | Origine raciale ou ethnique (art. 9) |
| `origine` | début de mot | Origine, origines, « Origine maghrébine » | Origine (L1132-1) |
4. **Exceptions : 6 expressions tolérées (liste fermée).** Un mot sensible est **toléré** seulement s'il fait partie, **dans le libellé normalisé**, de l'une de ces expressions complètes, qui sont de **vraies compétences** : « mur d'enceinte » ; « enceinte acoustique » ; « arrêt maladie » ou « arrêts maladie » (gestion en paie) ; « référent handicap » (poste RH) ; « relations syndicales » (dialogue social) ; « santé au travail » (prévention). Tout **autre** mot sensible du même libellé reste refusé (« Relations syndicales, syndicat CGT » est refusé). Cette liste d'exceptions est **fermée** ; l'ajout d'une expression passe par une décision de l'équipe (Q-FIL-04).
5. **Faux positifs qui ne sont PAS sensibles** (le radical n'est pas rencontré) : « Syndic de copropriété » (le radical est `syndicat` ou `syndical`, pas `syndic`) ; « Maladresse » (ne commence ni par `maladie` ni par `malade`) ; « Santander » (`sante` est un mot entier, pas un début de mot) ; « Originalité », « Original » (ne commencent pas par `origine`) ; « Religare » (ne commence pas par `religi`) ; « Enceinte » au sens d'un mur ou d'une enceinte acoustique (point 4, expressions tolérées). **Limite assumée** : « Santé-Pharma » est découpé en « santé » et « pharma » ; « santé » étant un mot entier de la liste, le libellé est refusé (reformuler).
6. **Où la règle s'applique** (le **même contrôle côté serveur** partout, jamais seulement à l'écran) : (a) saisie ou modification des compétences d'une **candidature** (RG-REC-19 point 1) ; (b) saisie, modification ou **création** de la fiche du **vivier**, y compris la **copie** depuis une candidature (RG-VIV, entrée au vivier) et la **réactivation** vers une offre ; (c) tout **import** de candidats ou de fiches du vivier, **aujourd'hui inexistant** : si l'équipe en ajoute un, la **ligne entière est refusée**, le rapport d'import cite le numéro de ligne et la colonne, **jamais le mot** ; (d) la **barre de recherche** (point 8). Les `competences_cles` des **collaborateurs** du fichier d'import RH ne sont **pas** concernées (hors candidats, jamais cherchées par RG-FIL).
7. **Refus à l'enregistrement.** Si un seul libellé est sensible, **toute la saisie est refusée** (aucune compétence enregistrée, rien de ce que la personne a tapé n'est perdu à l'écran). Message **neutre**, qui **ne répète pas le mot** : « Ce libellé ne semble pas être une compétence professionnelle. ». Quand la saisie contient plusieurs libellés, le message ajoute **seulement la position** : « Vérifiez la compétence n° 3. ». Aucun surlignage du mot, aucune explication du radical déclenché.
8. **Refus à la recherche.** Si **au moins un** des mots de la barre (RG-FIL-02, jusqu'à 5) est sensible au sens des points 2 et 4, la recherche est **refusée dans son ensemble** : **même message** qu'au point 7 (sans la position), **aucune pastille** créée, **aucun résultat** filtré ni compteur modifié (la liste précédente reste), même refus par appel direct (réponse sans donnée). Un mot sensible **dans un nom** (par exemple un nom de famille « Santé ») ne peut donc pas être cherché ; chercher l'**autre** mot du nom (le prénom) suffit.
9. **Consigne de saisie.** Sous le champ des compétences (candidature et vivier) : « Indiquez des compétences professionnelles. Pas d'information de santé, de handicap, de grossesse, d'opinion, de syndicat ou de vie privée. ».
10. **Journal.** Un refus du point 7 ou 8 écrit **une ligne** : code **« mot_exclu »**, auteur, date, lieu (saisie ou recherche). **Jamais** le mot, ni le libellé, ni le nom du candidat. Ce refus **compte** dans la limite de débit (RG-FIL-17).
11. **Compétences déjà en base qui contiennent un mot de la liste** (jeu fictif : **aucune** attendue, à relire avant la soutenance, Q-FIL-05, option A recommandée) : (a) **aucune suppression ni modification automatique et silencieuse** ; (b) la compétence reste lisible sur la fiche comme avant ; (c) **la fiche ne peut plus être enregistrée** (candidature ou vivier) tant que le libellé n'est pas reformulé ou retiré : le refus du point 7 s'applique à l'ensemble de la liste ; (d) l'**entrée au vivier** d'une candidature qui en contient une est refusée avec le message « Une compétence de cette candidature doit être reformulée avant l'entrée au vivier. » ; (e) la **recherche** ne les retrouve pas par le mot sensible (refusée, point 8) ; (f) un **contrôle unique** à la mise en production compte les fiches concernées et en informe le RH_ADMIN (nombre seulement, sans contenu).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché (saisie des compétences d'une candidature, RG-REC-10 ; recherche) ; RH_ADMIN seul pour le vivier.
**Cas limites** :
- « Handicapé » (casse et accent différents : « HANDICAPÉ », « handicape ») → refusé dans tous les cas.
- « Enceinte » seul ou « Je suis enceinte » → refusé ; « Mur d'enceinte » et « Enceinte acoustique » → acceptés (point 4).
- « Syndic de copropriété » → accepté (point 5) ; « Syndicat CGT » → refusé.
- « Maladresse » → accepté ; « Gestion des arrêts maladie » → accepté (exception) ; « Maladie longue durée » → refusé.
- « Santé au travail » → accepté ; « Santé » seul → refusé.
- « Référent handicap » → accepté ; « Handicap RQTH » → refusé.
- « Relations syndicales, syndicat CGT » → refusé (un mot sensible hors expression tolérée).
- « R.Q.T.H. » ou « h a n d i c a p » → **non détectés** (limite assumée, S-FIL-07).
- Libellé de 50 caractères dont le mot sensible est au milieu → refusé ; mot en majuscules accentuées (« MALADIE ») → refusé.
- Barre « paie handicap » → refusée en entier, **même** message, pas de résultat « paie ».
- Barre « marchand » (nom) → non concernée ; barre « santé » → refusée ; barre « santander » → non concernée.
**Critères d'acceptation** :
- **Étant donné** Samir TEST (offre « Gestionnaire paie », rattachée à 1094) et 1091 qui saisit les compétences « Paie, Handicapé », **quand** il enregistre, **alors** l'enregistrement est refusé avec « Ce libellé ne semble pas être une compétence professionnelle. Vérifiez la compétence n° 2. », **sans** le mot dans le message, et les compétences de Samir TEST restent « Paie, Excel ».
- **Étant donné** la même fiche, **quand** 1091 saisit « Paie, Excel, Mur d'enceinte », **alors** les 3 compétences sont enregistrées.
- **Étant donné** la même fiche, **quand** 1091 saisit « Syndic de copropriété », **alors** accepté ; **quand** il saisit « Syndicat CGT », **alors** refusé ; **quand** il saisit « Maladresse », **alors** accepté ; **quand** il saisit « Enceinte », **alors** refusé.
- **Étant donné** 1002 (manager rattaché à « Chargé(e) de paie ») qui saisit une candidature avec la compétence « HANDICAPÉ », **quand** il valide, **alors** refus identique, sans le mot, et rien n'est créé.
- **Étant donné** la vue transverse de 1091 (4 candidats), **quand** il saisit « handicap » dans la barre, **alors** il lit « Ce libellé ne semble pas être une compétence professionnelle. », aucune pastille n'apparaît, la liste précédente et le compteur ne changent pas ; **de même** avec « enceinte », « syndicat » ou « paie handicap ».
- **Étant donné** 1002 qui envoie directement la recherche « enceinte » par appel au serveur, **alors** refus, aucune donnée de candidat dans la réponse.
- **Étant donné** les refus ci-dessus, **quand** on consulte le journal, **alors** on lit des lignes « mot_exclu » (auteur, date) et **aucune** ligne ne contient « handicap », « enceinte » ni « syndicat ».
- **Étant donné** Karim BENALI au vivier (compétences SIRH, Recrutement), **quand** 1091 ajoute « Maladie longue durée », **alors** refus, et la fiche reste inchangée.
- **Étant donné** une copie de test où la candidature de Karim BENALI contient déjà « Maladie » (avant la règle), **quand** 1091 modifie son numéro de téléphone, **alors** l'enregistrement est refusé tant que la compétence n'est pas reformulée, **et** l'entrée au vivier est refusée avec le message du point 11 (d).
**Simplification assumée** : S-FIL-07 (liste fermée, filet non exhaustif), S-FIL-08 (6 expressions tolérées) ; références : RGPD art. 9 et 5, 1, c ; C. trav. art. L1221-6, L1132-1 (de mémoire, simplifiés).

### RG-FIL-17 — Limite de 30 recherches par minute et par personne, refus compris
**Statut** : Proposée
**Validation** : non validée (réponse par défaut de D-112, QR-FIL-02 ; à confirmer)
**Source** : avis RGPD NC-FIL-04 ; D-112 ; S-PIN-11 (limite du bloc People Insights, valeur et compteur distincts) ; S-EXP-07 (les refus comptent)
**Règle** :
1. Une **recherche** = tout appel au serveur qui liste des candidatures ou des fiches du vivier avec au moins un critère (mot, offre, étape, source, dates, tri), **qu'il réussisse ou soit refusé** (RG-FIL-01, 02, 16 ; refus d'un COLLABORATEUR compris).
2. Chaque personne (identifiant de l'utilisateur connecté, **tous ses onglets et ses deux vues RH confondus**) peut faire **30 recherches par période de 60 secondes glissantes**. La **31e** est refusée avec le message neutre « Trop de recherches, réessayez dans un instant. », sans donnée, sans compteur de résultats.
3. Le compteur est **propre à la recherche** (il n'est pas partagé avec le tableau de bord ni avec People Insights : valeur à confirmer avec le développeur). Les recherches refusées **pour mot sensible ou hors périmètre comptent**, comme les autres.
4. Une **seule ligne** de journal par minute et par personne en cas de dépassement (code « debit », sans mot) ; conservation 1 an.
5. **Limiteur indisponible** : la recherche est **refusée** (par prudence), avec le même message.
6. Après 60 secondes sans excès, la recherche redevient possible sans action de l'administrateur.
**Rôles concernés** : RH_ADMIN, MANAGER (recherche) ; tout appel direct, y compris d'un COLLABORATEUR (refusé et compté).
**Cas limites** :
- Exactement 30 recherches en 60 s → toutes acceptées ; la 31e refusée.
- 30 recherches dont 10 refusées (mot sensible) + 1 → la 31e est refusée.
- Deux managers distincts → chacun son propre compteur.
- Un RH_ADMIN qui change de vue (vue RH → vue manager) → même compteur (même personne).
**Critères d'acceptation** :
- **Étant donné** 1091 qui lance 30 recherches en 60 secondes (mots « paie », « sirh », etc.), **quand** il lance la 31e, **alors** il lit « Trop de recherches, réessayez dans un instant. » et la réponse ne contient aucune donnée.
- **Étant donné** 1002 qui envoie 20 recherches valides et 10 recherches refusées (« handicap » ou l'offre de 1094), **quand** il envoie la 31e en moins de 60 secondes, **alors** elle est refusée pour dépassement.
- **Étant donné** 100 recherches en une minute par un outil d'appel direct, **quand** on lit le journal, **alors** une seule ligne « debit » existe pour cette minute et cette personne, sans mot.
- **Étant donné** que 1091 est bloquée, **quand** 61 secondes s'écoulent sans recherche, **alors** une recherche « paie » redonne Léa MARCHAND et Julie ROUSSEAU.
**Simplification assumée** : S-FIL-08 (compteur simple, pas de blocage prolongé du compte).

### RG-FIL-18 — Consigne sur les captures d'écran et les candidats fictifs
**Statut** : Proposée
**Validation** : non validée (réponse par défaut de D-112, NC-FIL-06 ; à confirmer)
**Source** : avis RGPD NC-FIL-06 ; CLAUDE.md §11 point 5 (aucune donnée réelle)
**Règle** :
1. Sur la page Recrutement et sur le vivier, **sous la barre de recherche**, un texte d'aide permanent dit : « Les mots que vous saisissez peuvent contenir un nom. Ne partagez pas de capture d'écran de cette page : seules des personnes fictives sont autorisées en démonstration. ».
2. La **pastille** d'un mot affiche le mot saisi (RG-FIL-09 point 4) ; aucune capture contenant de vrais noms de candidats ne doit être jointe au rapport, au journal de prompts ni aux procès-verbaux : seules des captures de **candidats fictifs** (Léa MARCHAND, Karim BENALI, Julie ROUSSEAU, Samir TEST) sont admises.
3. Il n'y a **aucun contrôle technique** de cette consigne (aucune détection de capture) ; elle est une **consigne d'usage** vérifiée par relecture (S-FIL-03).
**Rôles concernés** : RH_ADMIN, MANAGER ; équipe projet (relecture des livrables).
**Cas limites** :
- Vivier : le texte est le même, la mention « personnes » remplace « candidats » si ux-ui le préfère, le sens reste identique.
- Offre dont le Kanban est vide → le texte reste affiché.
**Critères d'acceptation** :
- **Étant donné** 1091 sur l'onglet « Candidatures », **quand** elle regarde sous la barre, **alors** le texte « Ne partagez pas de capture d'écran de cette page » est visible, y compris sur l'onglet Vivier.
- **Étant donné** un MANAGER 1002 sur le Kanban de « Chargé(e) de paie », **quand** il regarde la barre de recherche, **alors** le même texte est visible.
- **Étant donné** les livrables (rapport, journal, procès-verbaux), **quand** l'équipe les relit avant l'envoi du 10/01/2027, **alors** toute capture de la recherche ne montre que des noms fictifs.
**Simplification assumée** : S-FIL-03 (consigne d'usage, pas de contrôle technique).

---

## 10. Simplifications assumées (à reprendre dans `simplifications.md`)

| N° | Simplification | Référence | Règle |
|---|---|---|---|
| S-FIL-01 | Recherche par mots entiers et débuts de mot ; pas de milieu de mot, de synonymes, de fautes tolérées, de racine, ni de plein texte ; pas de score | RGPD art. 22 | RG-FIL-02, 03, 15 |
| S-FIL-02 | La recherche ne porte ni sur les notes, motifs de refus, e-mail, téléphone, ni sur le contenu des CV (pas d'analyse de CV) | RGPD art. 5, 1, c | RG-FIL-04 |
| S-FIL-03 | Les mots sont mémorisés en session seulement ; l'adresse ne contient que des codes | RGPD art. 5, 1, c ; PB-05 | RG-FIL-11 |
| S-FIL-04 | Pas de filtres enregistrés ni partagés ; pas d'opérateurs OU / SAUF | — | RG-FIL-06, 11 |
| S-FIL-05 | La ponctuation sépare les mots : « C++ » ou « .NET » ne sont pas cherchables tels quels | — | RG-FIL-02 |
| S-FIL-06 | Aucune liste filtrée n'est exportable ; aucun journal des recherches | RGPD art. 5, 1, c et e | RG-FIL-08, 14 |
| S-FIL-07 | Mots sensibles : liste **fermée de 12 radicaux**, comparaison sans casse ni accent ; **filet, pas garantie** (« R.Q.T.H. », lettres espacées ou fautes volontaires non détectés ; contenu des notes non contrôlé, S-REC-12) | RGPD art. 9 et 5, 1, c ; C. trav. art. L1221-6, L1132-1 (de mémoire) | RG-FIL-16 |
| S-FIL-08 | **6 expressions tolérées** (mur d'enceinte, enceinte acoustique, arrêt(s) maladie, référent handicap, relations syndicales, santé au travail) ; limite de 30 recherches par minute et par personne, compteur simple, sans blocage prolongé | Éviter les faux positifs ; gêner un balayage | RG-FIL-16, 17 |

---

## 11. Questions à trancher (5)

- **Q-FIL-01 — Mémorisation.** **A** : codes dans l'adresse (offre, étape, source, dates, tri) et mots en session seulement (recommandé : respecte PB-05, permet de partager un lien neutre, aucun nom dans l'URL). **B** : tout en session, rien dans l'adresse (plus simple, mais pas de retour arrière fiable avec « Précédent »). **C** : tout dans l'adresse, mots compris (déconseillé : un nom de candidat pourrait apparaître dans l'historique du navigateur et les journaux de serveur).
- **Q-FIL-02 — Barre unique ou deux champs.** **A** : une barre qui cherche à la fois dans nom, prénom et compétences (recommandé : « hyper facile », un seul geste ; limite : « paie » peut trouver un nom « Paiement »). **B** : barre « compétences » et champ « nom » séparés (plus précis, mais un champ de plus). **C** : barre sur les compétences seulement (conforme à la lettre à la demande ; il faut alors ouvrir la fiche pour retrouver une personne par son nom).
- **Q-FIL-03 — Vue « toutes les candidatures ».** **A** : onglet « Candidatures » dans la page Recrutement, pour RH_ADMIN et MANAGER (recommandé : répond à « sur l'ensemble », sans nouvelle entrée de menu, périmètre déjà sécurisé). **B** : filtres uniquement dans le Kanban de chaque offre (moins de développement et de risque, mais pas de recherche transverse). **C** : vue transverse réservée au RH_ADMIN (le manager garde le Kanban de ses offres ; plus simple à sécuriser, moins utile aux managers à plusieurs offres).
- **Q-FIL-04 — Faux positifs des mots sensibles (RG-FIL-16 point 4).** **A** : 6 expressions tolérées, liste fermée (recommandé : un RH peut vraiment avoir « arrêts maladie », « référent handicap » ou « relations syndicales » comme compétence ; risque faible, expressions complètes). **B** : aucune exception, tout libellé contenant un mot de la liste est refusé (le plus simple et le plus protecteur ; mais refuse de vraies compétences de paie ou de RH). **C** : refus remplacé par un simple avertissement (déconseillé : la donnée sensible serait stockée).
- **Q-FIL-05 — Compétences déjà en base avec un mot de la liste (RG-FIL-16 point 11).** **A** : aucune suppression automatique, fiche non enregistrable tant que le libellé n'est pas reformulé, entrée au vivier refusée (recommandé : rien n'est perdu en silence et la donnée cesse de se propager). **B** : suppression automatique du libellé à la mise en production (supprime une donnée sans que personne ne l'ait décidé). **C** : on laisse tel quel et on ne contrôle que les nouvelles saisies (ne règle pas le stock). Le jeu fictif ne devrait contenir aucun cas.

**À transmettre à rgpd-securite** : validation de la recherche interne (hors accueil) malgré QRB-12 et PB-05 ; mots en session et codes seuls dans l'adresse ; aucune journalisation des recherches ; contrôle de périmètre avant application des critères ; nouvelle ligne de la matrice des droits (vue transverse) ; tests CT : recherche sur e-mail, note, motif, CV = 0 résultat.
**À transmettre à ux-ui** : barre unique et son texte d'aide (« 2 lettres au moins par mot, 5 mots au plus »), pastilles accessibles, « Tout effacer », compteur « N sur M » annoncé aux lecteurs d'écran, état vide avec aide, messages « Saisissez au moins 2 lettres par mot. », « 5 mots au plus. », « La date de début doit précéder la date de fin. », comportement d'une carte déplacée qui ne correspond plus au filtre, surlignage facultatif sur la fiche ; **D-112** : consigne de saisie des compétences, message « Ce libellé ne semble pas être une compétence professionnelle. » (avec « Vérifiez la compétence n° N. »), message « Trop de recherches, réessayez dans un instant. », texte sous la barre sur les captures (RG-FIL-16 à 18) ; **rgpd-securite** : CT-FIL-16 à 19 sont couverts par RG-FIL-16 et 17 ; relire le point 11 (stock existant) et la valeur de 30 recherches par minute (compteur propre).


---

## Analyse des CV : filtre, tri et recherche (proposition du 30/11/2026)

> Suite de RG-REC-54 à 61 (`module-b-recrutement.md`). Ces règles **amendent** RG-FIL-04 et RG-FIL-13. Statut « Proposée » jusqu'à la validation humaine.

### RG-FIL-19 — Filtre « Correspondance »
**Statut** : Proposée
**Validation** : non validée (question Q-CV-02)
**Source** : demande d'Elsa PAYAN du 30/11/2026 ; RG-REC-56, 57 ; composant de filtres RG-FIL-05
**Règle** :
1. Le composant de filtres du Kanban d'une offre (FIL-01) et de l'onglet « Candidatures » (FIL-02) gagne un filtre **« Correspondance »** à 4 choix : « Toutes » (défaut), « 25 % et plus », « 50 % et plus », « 75 % et plus ».
2. Avec un seuil choisi, les candidatures « Non calculé » ne sont **pas** retirées sans le dire : une ligne « N candidature(s) non calculée(s) : Afficher » reste visible et les montre en un clic.
3. Le filtre se combine aux autres (ET), comme les filtres existants ; il n'est **pas mémorisé** d'une visite à l'autre.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché (ses offres).
**Critères d'acceptation** :
- **Étant donné** « Gestionnaire paie » avec Samir TEST à 67 %, Christophe FONTAINE à 33 % et Léa MARCHAND « Non calculé », **quand** 1091 choisit « 50 % et plus », **alors** seule la carte de Samir reste **et** la ligne « 1 candidature non calculée : Afficher » apparaît.

### RG-FIL-20 — Tri « Correspondance »
**Statut** : Proposée
**Validation** : non validée
**Source** : RG-REC-59 (pas de tri automatique par défaut) ; RG-FIL-05
**Règle** : un tri **« Correspondance (décroissante) »** est **proposé** dans le menu de tri ; le tri par défaut reste celui d'aujourd'hui. Les « Non calculé » sont placées à la fin. À égalité, l'ordre par défaut s'applique.
**Critères d'acceptation** :
- **Étant donné** les 3 candidatures de RG-FIL-19, **quand** 1091 choisit « Correspondance », **alors** l'ordre est Samir (67 %), Christophe (33 %), Léa (Non calculé) ; **quand** elle revient sur la page plus tard, **alors** le tri par défaut est rétabli.

### RG-FIL-21 — Recherche par mots-clés dans le texte des CV
**Statut** : Proposée
**Validation** : non validée (question Q-CV-03)
**Source** : demande d'Elsa PAYAN du 30/11/2026 ; RG-FIL-02, 03 (mots entiers et débuts de mot, 5 mots au plus) ; RG-FIL-16 (mots sensibles) ; RG-REC-54
**Règle** :
1. La **barre de recherche existante** (Kanban d'une offre, onglet « Candidatures », onglet « Vivier ») cherche aussi dans le **texte extrait des CV**, avec les mêmes règles de saisie (RG-FIL-02, 03).
2. Un résultat trouvé dans le CV affiche **« Trouvé dans le CV »**, un **extrait de 160 caractères au plus** autour de la première occurrence (mot trouvé mis en gras) et le lien **« Ouvrir le CV »**.
3. **Périmètre** : RH_ADMIN, toutes les offres et le vivier ; MANAGER, seulement les candidatures des offres qui lui sont rattachées, jamais le vivier (RG-VIV, Q-VIV-02). Le serveur applique ce périmètre : un manager ne reçoit jamais un extrait d'une autre offre.
4. Un mot recherché qui est un **mot sensible** de RG-FIL-16 est **refusé** (message existant de RG-FIL-16) : on ne peut pas retrouver un CV par une information de santé, de handicap, de grossesse, syndicale, religieuse ou d'origine.
5. Aucune recherche n'est journalisée avec son contenu ; aucune liste de résultats n'est exportable (RG-FIL-08, 14).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Mot trouvé à la fois dans le nom et dans le CV → un seul résultat, avec la mention « Trouvé dans le CV ».
- « handicap » ou « RQTH » saisi → refus, aucune requête sur les CV.
- CV en lien ou sans texte → la candidature n'est trouvée que par les champs habituels.
**Critères d'acceptation** :
- **Étant donné** le CV fictif de Samir TEST qui contient « GPEC », **quand** 1091 cherche « gpec » dans l'onglet « Candidatures », **alors** la carte de Samir sort avec « Trouvé dans le CV », un extrait et « Ouvrir le CV ».
- **Étant donné** 1094 (manager non rattaché à « Responsable paie »), **quand** il cherche un mot présent seulement dans un CV de « Responsable paie », **alors** aucun résultat n'apparaît.

### RG-FIL-22 — Vivier : correspondance avec une offre choisie
**Statut** : Proposée
**Validation** : non validée
**Source** : demande d'Elsa PAYAN du 30/11/2026 ; RG-VIV (réactivation vers une offre) ; RG-REC-56
**Règle** : dans l'onglet « Vivier » (RH_ADMIN seul), un choix **« Comparer à l'offre »** (offres « Publiée » ou « Brouillon ») affiche sur chaque fiche le pourcentage de correspondance avec cette offre ; le filtre et le tri de RG-FIL-19 et 20 s'y appliquent. Sans offre choisie, aucun pourcentage n'est affiché. Aucune fiche n'est proposée automatiquement à une offre.
**Critères d'acceptation** :
- **Étant donné** une fiche fictive du vivier dont le CV contient « SIRH » et « GPEC », **quand** 1091 choisit « Comparer à l'offre : Gestionnaire paie », **alors** la fiche affiche **33 %** (2 sur 6).
