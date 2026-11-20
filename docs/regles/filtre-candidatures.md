# Recherche et filtres des candidatures et du vivier : règles de gestion RG-FIL

> **Auteur** : agent rh-metier — **Création** : 20/11/2026 — **Statut du document** : **Proposée**. Aucune règle n'est validée ; seule l'équipe peut les faire passer à « Validée » (circuit CLAUDE.md §7, étape 4).
> **Origine** : demande d'Elsa PAYAN (« une barre de recherche qui permet de chercher des mots dans les compétences », dans le vivier et dans les candidatures, « hyper facile »).
> **Sources** : `docs/regles/module-b-recrutement.md` (RG-REC-06, 08, 09, 10, 13, 17, 19, 20, 21, 27, 40, 41) ; `docs/regles/vivier.md` (RG-VIV-02, 07, 13, 14, 15, 16 ; S-VIV-05) ; `docs/rgpd/module-b-recrutement.md` (§1 point 5, §9, QRB-07, QRB-12) ; `docs/rgpd/vivier.md` (CT-VIV-17, 18) ; `docs/rgpd/matrice-droits.md` (PB-05) ; `docs/regles/rectifications-d053.md` (recherche d'accueil : 2 à 50 caractères, D-060) ; RG-GTA-98 (vue active) ; RGPD art. 5, 1, c (minimisation) et art. 22 ; code existant `src/lib/recrutement/` (lecture seule).
> **Numérotation** : RG-FIL-01 à RG-FIL-15. Simplifications : S-FIL-01 à S-FIL-06.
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

Les compétences de Léa MARCHAND viennent de RG-REC-41. Celles de Karim BENALI viennent de RG-VIV-07. **Celles de Julie ROUSSEAU et le candidat « Samir TEST » sont des valeurs proposées**, à saisir par l'équipe (fictives) ; RG-REC-41 devra être complété.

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
5. Un critère qui vise une offre non autorisée (identifiant modifié dans l'adresse) est **refusé** avec le message neutre « Oups, cette page n'est pas pour toi. » ; il n'est **pas** traité comme « 0 résultat » (cela révélerait l'existence de l'offre).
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
**Statut** : Proposée (question Q-FIL-03)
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
**Statut** : Proposée (question Q-FIL-01)
**Source** : rgpd PB-05 (aucune donnée de candidat dans les adresses, titres d'onglet, caches) ; QRB-07 (pas de journal de surveillance)
**Règle** :
1. **Dans l'adresse (URL)** : seuls des **codes** sont mémorisés : offre (identifiant opaque), étape (code de colonne), source (code), dates, tri. **Jamais** de mot saisi, de nom ni de compétence : ils pourraient contenir un nom de candidat.
2. **Les mots** sont mémorisés **dans la session du navigateur** (onglet courant) uniquement : conservés au rechargement et au retour sur la page, **effacés** à la fermeture de l'onglet, à la déconnexion et au **changement de vue** (RG-GTA-98). Rien n'est stocké durablement, ni sur le serveur, ni dans un cookie.
3. Une adresse partagée à un tiers **n'ouvre aucun droit** : le serveur applique toujours RG-FIL-01 ; un collaborateur ou un manager non rattaché qui reçoit l'adresse est refusé.
4. Le **titre de l'onglet** du navigateur ne contient aucun filtre ni nom.
5. Les filtres **ne sont pas partagés** entre utilisateurs et **ne sont pas enregistrés** comme « recherches favorites » (S-FIL-04).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Adresse mémorisée avec une offre devenue non rattachée (réaffectation) → refus neutre de RG-FIL-01 point 5, filtre retiré.
- Retour avec le bouton « Précédent » → étape, source, dates et tri retrouvés ; mots retrouvés tant que l'onglet est le même.
**Critères d'acceptation** :
- **Étant donné** 1091 qui a saisi « excel » et choisi l'étape « Nouveau », **quand** il regarde la barre d'adresse, **alors** elle contient le code de l'étape mais **pas** le mot « excel ».
- **Étant donné** la même situation, **quand** il recharge la page, **alors** « excel » et « Nouveau » sont toujours actifs ; **quand** il se déconnecte puis se reconnecte, **alors** aucun filtre n'est actif.
- **Étant donné** 1091 qui passe en vue manager puis revient en vue RH, **quand** il rouvre l'onglet, **alors** les mots ont été effacés.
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

### RG-FIL-14 — Journal et export
**Statut** : Proposée
**Source** : RG-REC-40 ; rgpd QRB-07 ; RG-VIV-15 ; RG-EXP-01 ; PB-05
**Règle** :
1. Les **recherches et filtres ne sont pas journalisés** (pas de journal de surveillance). Sont journalisés **uniquement** les **accès refusés** (action « recherche », motif en code), **sans mot saisi ni nom**.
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
**Source** : RG-REC-19 ; RG-REC-09 ; RG-VIV-07 ; S-REC-10 ; S-VIV-05
**Règle** : si l'équipe valide ce document, les textes suivants sont **complétés ou remplacés** (les règles d'origine gardent leur numéro ; rh-metier reporte la mention dans chaque fichier après validation) :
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

## 9. Simplifications assumées (à reprendre dans `simplifications.md`)

| N° | Simplification | Référence | Règle |
|---|---|---|---|
| S-FIL-01 | Recherche par mots entiers et débuts de mot ; pas de milieu de mot, de synonymes, de fautes tolérées, de racine, ni de plein texte ; pas de score | RGPD art. 22 | RG-FIL-02, 03, 15 |
| S-FIL-02 | La recherche ne porte ni sur les notes, motifs de refus, e-mail, téléphone, ni sur le contenu des CV (pas d'analyse de CV) | RGPD art. 5, 1, c | RG-FIL-04 |
| S-FIL-03 | Les mots sont mémorisés en session seulement ; l'adresse ne contient que des codes | RGPD art. 5, 1, c ; PB-05 | RG-FIL-11 |
| S-FIL-04 | Pas de filtres enregistrés ni partagés ; pas d'opérateurs OU / SAUF | — | RG-FIL-06, 11 |
| S-FIL-05 | La ponctuation sépare les mots : « C++ » ou « .NET » ne sont pas cherchables tels quels | — | RG-FIL-02 |
| S-FIL-06 | Aucune liste filtrée n'est exportable ; aucun journal des recherches | RGPD art. 5, 1, c et e | RG-FIL-08, 14 |

---

## 10. Questions à trancher (3)

- **Q-FIL-01 — Mémorisation.** **A** : codes dans l'adresse (offre, étape, source, dates, tri) et mots en session seulement (recommandé : respecte PB-05, permet de partager un lien neutre, aucun nom dans l'URL). **B** : tout en session, rien dans l'adresse (plus simple, mais pas de retour arrière fiable avec « Précédent »). **C** : tout dans l'adresse, mots compris (déconseillé : un nom de candidat pourrait apparaître dans l'historique du navigateur et les journaux de serveur).
- **Q-FIL-02 — Barre unique ou deux champs.** **A** : une barre qui cherche à la fois dans nom, prénom et compétences (recommandé : « hyper facile », un seul geste ; limite : « paie » peut trouver un nom « Paiement »). **B** : barre « compétences » et champ « nom » séparés (plus précis, mais un champ de plus). **C** : barre sur les compétences seulement (conforme à la lettre à la demande ; il faut alors ouvrir la fiche pour retrouver une personne par son nom).
- **Q-FIL-03 — Vue « toutes les candidatures ».** **A** : onglet « Candidatures » dans la page Recrutement, pour RH_ADMIN et MANAGER (recommandé : répond à « sur l'ensemble », sans nouvelle entrée de menu, périmètre déjà sécurisé). **B** : filtres uniquement dans le Kanban de chaque offre (moins de développement et de risque, mais pas de recherche transverse). **C** : vue transverse réservée au RH_ADMIN (le manager garde le Kanban de ses offres ; plus simple à sécuriser, moins utile aux managers à plusieurs offres).

**À transmettre à rgpd-securite** : validation de la recherche interne (hors accueil) malgré QRB-12 et PB-05 ; mots en session et codes seuls dans l'adresse ; aucune journalisation des recherches ; contrôle de périmètre avant application des critères ; nouvelle ligne de la matrice des droits (vue transverse) ; tests CT : recherche sur e-mail, note, motif, CV = 0 résultat.
**À transmettre à ux-ui** : barre unique et son texte d'aide (« 2 lettres au moins par mot, 5 mots au plus »), pastilles accessibles, « Tout effacer », compteur « N sur M » annoncé aux lecteurs d'écran, état vide avec aide, messages « Saisissez au moins 2 lettres par mot. », « 5 mots au plus. », « La date de début doit précéder la date de fin. », comportement d'une carte déplacée qui ne correspond plus au filtre, surlignage facultatif sur la fiche.
