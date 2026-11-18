# Règles de gestion — Accueil du collaborateur « enrichi » (blocs GTA + « Ajouter à mon agenda »)

> **Auteur** : agent rh-metier (Équipe 4) — **18/11/2026**, version tenant compte de la décision finale de l'équipe. Étape 1 du circuit (CLAUDE.md §7) ; ensuite rgpd-securite, ux-ui, **validation humaine**, puis développement. **Rien n'est codé avant l'accord de l'équipe.**
> **Complète** `docs/regles/accueil-collaborateur.md` (RG-GTA-130 à 140), qui **reste en vigueur** (bandeau, fil « Jules te rappelle », « Tout est à jour. », Vue collaborateur).
> **Sources** : RG-GTA-50 à 58, 59, 60, 61, 64, 65, 66, 67, 71, 75, 77 à 79, 83, 84 (`gta.md`) ; RG-GTA-130 à 140 ; maquette A-01, A-03, A-16 ; D-042, D-044, D-048, D-051, D-070 ; `registre-traitement-agenda.md`.
> **Statut** : RG-GTA-141 à 154 **Validées** (D-076, 19/11/2026) ; RG-GTA-160 à 162 **[VALIDÉ D-077]**. Seule exception : la phrase sur les demi-journées du message de téléchargement (RG-GTA-150), **[PROPOSÉ]**, à valider.
> **Données de test** (`collaborateurs.csv`) : 1004 (CP 13,4 j, RTT 2,0 j, valideur 1002), 1009 (CP 1,7 j), 1002 (valideur 1094), 1062 (freelance, 7,2 j de CP dans le fichier, jamais affichés), copie où 1081 est stagiaire (3,1 j de CP jamais affichés).

## À retenir

1. **Retenus** : A (solde détaillé), B (prochaines absences + compte à rebours), F (raccourcis dont « Mon agenda »), G (brouillon dans le fil), H (astuce du jour), I (export .ics). **Retirés** : C (agenda), D (fériés), E (qui valide). **« Plus tard »** : J, K, L, M, N (voir fin du document).
2. **Seulement mes données**, calculées par le serveur ; **aucun état mémorisé** ; **aucune migration** ; aucune donnée d'équipe.
3. **Jamais le type d'une absence sur l'accueil**, et **Maladie écartée** de B et du .ics (Q1).
4. **Condition du lien « Mon agenda »** : la page Agenda existante ne doit montrer que **mes** données à un COLLABORATEUR et en « Vue collaborateur » (Q6).

## Sommaire

| N° | Objet | Statut |
|---|---|---|
| RG-GTA-141 | Principes communs | Proposée |
| RG-GTA-142 | **A** — Solde détaillé | Proposée |
| RG-GTA-143 | **B** — Mes 3 prochaines absences validées, compte à rebours | Proposée |
| RG-GTA-144 | C — Agenda de la semaine | **Abandonnée** |
| RG-GTA-145 | D — Prochains jours fériés | **Abandonnée** |
| RG-GTA-146 | E — « Qui valide mes demandes » | **Abandonnée** |
| RG-GTA-147 | **F** — Raccourcis (dont « Mon agenda ») | Proposée |
| RG-GTA-148 | **G** — Brouillon non envoyé dans le fil | Proposée |
| RG-GTA-149 | **H** — Astuce de Jules du jour (10 astuces) | Proposée |
| RG-GTA-150 | **I** — « Ajouter à mon agenda » : où et qui | Proposée |
| RG-GTA-151 | I — Contenu du fichier .ics | Proposée |
| RG-GTA-152 | I — Refus côté serveur et trace | Proposée |
| RG-GTA-153 | I — Annulation d'une absence déjà exportée | Proposée |
| RG-GTA-154 | Vue collaborateur, chargement et erreurs | Proposée |
| RG-GTA-155 à 159 | J, K, L, M, N | **Abandonnée** (« Plus tard ») |
| RG-GTA-160 | « Absent(e) » sans type dans Mon agenda et l'agenda d'équipe (QAC-01) | [VALIDÉ D-077] |
| RG-GTA-161 | Maladie exclue de l'accueil, du brouillon, du bloc B et du .ics (QAC-02) | [VALIDÉ D-077] |
| RG-GTA-162 | Rappel d'annulation par le RH_ADMIN (QAC-03) | [VALIDÉ D-077] |

---

### RG-GTA-141 — Principes communs aux nouveaux blocs
**Statut** : Validée (D-076, 19/11/2026)
**Source** : RG-GTA-131, 135, 136, 138, 139 ; D-042 ; D-051 ; RGPD art. 5 et 9.
**Règle** :
1. Chaque bloc est calculé **par le serveur** pour **la personne de la session** ; aucun identifiant de collaborateur n'est accepté (appel avec 1005 depuis 1004 : ignoré ou « Oups, cette page n'est pas pour toi. »).
2. **Aucun état par personne** (ni « lu », « fermé », « déjà exporté », « astuce déjà vue »). **Aucune table ni colonne nouvelle.**
3. **Types** : le serveur **n'envoie jamais** le type d'une absence à l'accueil. Seuls les **soldes** sont nommés « CP » et « RTT » (bloc A), **jamais liés à une absence précise**.
4. **Maladie (option recommandée, Q1)** : jamais reprise dans A, B ni le .ics ; elle reste dans « Mes absences » (RG-GTA-135). Absence non rémunérée et Autre sont reprises dans B et I, sans libellé de type.
5. **Absences retenues** dans B et I : statut **« Validée »** seulement.
6. **Date de référence** : le jour courant à Paris (RG-GTA-139).
7. **Chaque bloc échoue seul** : « Ce bloc n'a pas pu être chargé. Recharge la page. » avec « Réessayer » ; jamais de valeur inventée (RG-GTA-137).
8. **Aucune donnée d'autrui** (le nom du manager valideur n'apparaît que dans le fil, RG-GTA-133).
9. **Pas de blocs vides** : un bloc sans contenu disparaît (sauf B : « Aucune absence à venir. »).
**Rôles concernés** : COLLABORATEUR ; MANAGER et RH_ADMIN en « Vue collaborateur » (RG-GTA-154).
**Cas limites** : Maladie validée de 1004 du 07/12/2026 au 08/12/2026 : absente de B et du .ics. Au-delà du 31/12/2027, les fériés ne sont pas connus (RG-GTA-58) : rien n'est inventé.
**Critères d'acceptation** :
- **Étant donné** 1004 avec une Maladie validée du 07/12/2026 au 08/12/2026 et un CP validé du 21/12/2026 au 23/12/2026, **quand** il ouvre l'accueil le 15/12/2026, **alors** la réponse du serveur ne contient aucun champ « type » **et** seule la période du 21/12 au 23/12 apparaît dans B.
- **Étant donné** 1004, **quand** un appel direct porte l'identifiant 1005, **alors** aucune donnée de 1005 n'est servie.
**Simplification assumée** : S-ACC-05 (Maladie absente de l'accueil enrichi).

---

### RG-GTA-142 — Bloc A : solde détaillé (actuel, en attente, prévisionnel)
**Statut** : Validée (D-076, 19/11/2026)
**Source** : RG-GTA-50, 59, 69, 75, 79, 132 ; D-017.
**Ce qu'il affiche** : sous le bandeau, **seulement s'il existe une demande « En attente » qui décompte un solde**, une ligne par solde : « CP : 13,4 j · en attente de validation : 3,0 j · il te resterait 10,4 j. » Le solde du bandeau (RG-GTA-132) **ne change pas**.
**Règle de calcul** :
1. **CP et RTT uniquement** (RG-GTA-59). Maladie, Absence non rémunérée, Autre : **jamais comptées**, aucune ligne.
2. **En attente** = somme des **durées enregistrées à l'envoi** (RG-GTA-55) des demandes « En attente » du solde, demi-journées comprises (0,5 j).
3. **Prévisionnel** = solde actuel − en attente (formule de RG-GTA-69 sur toutes les demandes en attente).
4. Prévisionnel **négatif** : « − » et rouge, avec « Attention : si tout est validé, ton solde sera négatif. Une demande risque d'être refusée. » Pas de blocage (il a lieu à la validation, RG-GTA-75).
5. Rien en attente : **aucune ligne** (jamais « 0,0 j en attente »). Brouillons, refusées, annulées : non comptés.
6. **Freelance et stagiaire** : bloc absent ; aucun chiffre de CP ni de RTT.
**Rôles concernés** : tous (pour soi).
**Cas limites chiffrés** :
- **1004**, CP « En attente » du 21/12/2026 au 23/12/2026 (3 j) : **10,4 j**.
- **1004**, en plus une RTT « En attente » le vendredi 08/01/2027 : « RTT : 2,0 j · en attente 1,0 j · il te resterait 1,0 j » ; ligne CP inchangée.
- **1004**, CP « En attente » le mardi 22/12/2026 « Matin seulement » : **12,9 j**.
- **1009** (CP 1,7 j), CP « En attente » du 04/01/2027 au 05/01/2027 (2 j) : **−0,3 j** en rouge ; deux demandes d'1 j : même résultat.
- Demande en attente dont le début est passé (RG-GTA-67) : toujours comptée.
- Copie où 1010 a −2,0 j de CP, 1 j en attente : **−3,0 j**.
- **1062** et **stagiaire 1081** : aucun bloc ; « 7,2 » et « 3,1 » n'apparaissent nulle part.
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP « En attente » du 21/12/2026 au 23/12/2026, **quand** il ouvre l'accueil le 15/12/2026, **alors** il lit « 13,4 j », « en attente de validation : 3,0 j » et « 10,4 j » ; **quand** 1002 valide, **alors** il lit un solde de 10,4 j et la ligne « en attente » a disparu.
- **Étant donné** 1009 avec ce CP de 2 j « En attente », **alors** elle lit « −0,3 j » en rouge ; **quand** 1002 refuse, **alors** le bloc disparaît et le solde reste 1,7 j.
- **Étant donné** 1004 avec seulement une Maladie « En attente », **alors** aucune ligne du bloc A.
**Simplification assumée** : soldes figés hors absences (S-ABS-02).
**Note (Q2)** : RG-GTA-135 interdit « le type d'une absence » ; « CP » et « RTT » désignent ici des **soldes**. À confirmer.

---

### RG-GTA-143 — Bloc B : mes 3 prochaines absences validées, avec compte à rebours
**Statut** : Validée (D-076, 19/11/2026)
**Source** : RG-GTA-55, 71, 77, 135 ; D-044, D-048 ; maquette A-16.
**Ce qu'il affiche** : jusqu'à **3 lignes** : « Du lun. 21/12 au mer. 23/12 · 3 jours ouvrés · **dans 6 jours** », chacune avec **« Ajouter à mon agenda »** (RG-GTA-150), et un lien « Voir toutes mes absences ». **Jamais le type.**
**Règle de calcul** :
1. Absences **« Validée »** de la personne, Maladie exclue, dont la **date de fin ≥ aujourd'hui** (Paris). Une absence **en cours** (début ≤ aujourd'hui ≤ fin) est marquée « En cours ».
2. Tri par **date de début croissante** (puis date de fin) ; on garde les **3** premières.
3. **Compte à rebours** (écart en jours entre aujourd'hui et la date de début) : 0 → « aujourd'hui » ; 1 → « demain » ; 2 à 13 → « dans N jours » ; 14 à 59 → « dans N semaines » (N = partie entière de jours ÷ 7) ; 60 et plus → « dans N mois » (N = mois complets écoulés jusqu'à la date de début, au moins 1).
4. Durée affichée = **durée décomptée enregistrée** (RG-GTA-55).
5. Aucune absence : « Aucune absence à venir. » (sans bouton).
**Rôles concernés** : tous (pour soi).
**Cas limites chiffrés** (1004 a validé : CP 21/12/2026→23/12/2026 ; RTT 08/01/2027 ; CP 17/05/2027→21/05/2027 ; CP 02/08/2027→06/08/2027) :
- **15/12/2026** : trois lignes ; « dans 6 jours » (21/12) ; « dans 3 semaines » (08/01/2027, 24 jours) ; « dans 5 mois » (17/05/2027) ; la 4e n'apparaît pas.
- **20/12/2026** : « demain » ; **21/12/2026** : « En cours » ; **24/12/2026** : la première a disparu.
- Annulation par 1004 le 18/12/2026 (RG-GTA-77) : la ligne sort au rechargement.
- **1062** : « Autre » validée du 21/12/2026 au 23/12/2026 : affichée avec le bouton ; **stagiaire** : idem.
- Demi-journée : du 24/12/2026 (« L'après-midi ») au 28/12/2026 (« Le soir ») : « 1,5 jour ouvré ».
**Critères d'acceptation** :
- **Étant donné** 1004 avec les 4 absences ci-dessus, **quand** il ouvre l'accueil le 15/12/2026, **alors** il lit trois lignes avec « dans 6 jours », « dans 3 semaines », « dans 5 mois », chacune avec « Ajouter à mon agenda », et ni « CP » ni « RTT ».
- **Étant donné** une Maladie validée de 1004 du 16/12/2026 au 17/12/2026, **alors** elle n'apparaît pas.
- **Étant donné** 1004 sans absence validée, **alors** « Aucune absence à venir. »
**Simplification assumée** : 3 lignes, pas de navigation.

---

### RG-GTA-144 — Bloc C : mon agenda de la semaine
**Statut** : **Abandonnée** (décision de l'équipe : l'application a déjà une page Agenda).
**Règle** : aucun bloc d'agenda sur l'accueil ; le lien est dans les raccourcis (RG-GTA-147).
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il ouvre l'accueil, **alors** aucun agenda de la semaine n'y figure.

### RG-GTA-145 — Bloc D : prochains jours fériés
**Statut** : **Abandonnée** (décision de l'équipe). Les fériés restent utilisés pour le décompte (RG-GTA-52).
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il ouvre l'accueil le 15/12/2026, **alors** aucune liste de jours fériés n'y figure.

### RG-GTA-146 — Bloc E : « Qui valide mes demandes »
**Statut** : **Abandonnée** (décision de l'équipe). Le nom du valideur reste dans le rappel d'une demande en attente (RG-GTA-133).
**Critères d'acceptation** :
- **Étant donné** 1004 sans demande en attente, **quand** il ouvre l'accueil, **alors** aucun nom de manager n'y figure.

---

### RG-GTA-147 — Bloc F : raccourcis, dont le lien vers la page Agenda
**Statut** : Validée (D-076, 19/11/2026)
**Source** : RG-GTA-130 point 1 ; RG-GTA-131, 136 ; D-042 QJ-04.
**Ce qu'il affiche** : « Poser un congé », « Mes absences », « Ma fiche », « Mon agenda » (page Agenda existante).
**Règle** :
1. « Ma fiche » ouvre **toujours sa propre fiche** (RG-GTA-131). « Mon agenda » ouvre la page Agenda **sans paramètre de personne** et **ne doit montrer que la session** (Q6).
2. « Poser un congé » et « Voir mes absences » sont **déjà** dans le bandeau (RG-GTA-130) : je recommande que F ne regroupe que les raccourcis **nouveaux** (« Ma fiche », « Mon agenda ») pour éviter un doublon (Q8).
3. Freelance : « Poser un congé » devient « Déclarer mon indisponibilité » (RG-GTA-64).
**Rôles concernés** : tous (pour soi).
**Cas limites** : 1002 en Vue collaborateur : « Mon agenda » ne montre aucune absence de ses subordonnés ; fiche 1005 appelée par 1004 : « Oups, cette page n'est pas pour toi. »
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il clique « Ma fiche », **alors** il lit la fiche de 1004.
- **Étant donné** 1004, **quand** il clique « Mon agenda », **alors** il ne voit aucune absence de 1010 (RTT validée le 18/12/2026).
**Simplification assumée** : aucune.

---

### RG-GTA-148 — Bloc G : brouillon non envoyé dans le fil
**Statut** : Validée (D-076, 19/11/2026) (reprend l'idée rangée en « Plus tard » dans RG-GTA-130)
**Source** : RG-GTA-65 point 2 ; A-06 §7.1.
**Ce qu'il affiche** : « Tu as une demande non envoyée (du 04/01 au 05/01). » avec « Reprendre ». Sans dates : « Tu as une demande non envoyée. » Plusieurs : « Tu as 2 demandes non envoyées. » avec « Voir mes absences ». **Jamais le type** (un arrêt en brouillon reste anonyme).
**Règle** :
1. Calculé à l'affichage à partir des brouillons **de la personne**, sans état mémorisé.
2. **Ordre du fil** (3 rappels au plus) : décisions reçues (RG-GTA-134), demandes en attente (RG-GTA-133), puis brouillons.
3. Envoi ou suppression : le rappel disparaît au rechargement.
**Rôles concernés** : tous (pour soi).
**Cas limites** : 1009, brouillon du 04/01/2027 au 05/01/2027 ; **1062** : brouillon d'indisponibilité, message identique ; fil déjà à 3 rappels : le brouillon n'est pas affiché (il reste dans « Mes absences »).
**Critères d'acceptation** :
- **Étant donné** 1009 avec ce brouillon, **quand** elle ouvre l'accueil, **alors** elle lit « Tu as une demande non envoyée (du 04/01 au 05/01). » sans « CP » ; **quand** elle l'envoie, **alors** le rappel disparaît.
- **Étant donné** 1004 avec 3 décisions récentes et 1 brouillon, **alors** le brouillon n'est pas affiché.
**Simplification assumée** : pas d'ancienneté ni de relance (S-TB-02).

---

### RG-GTA-149 — Bloc H : astuce de Jules du jour (JulesSidebarTip)
**Statut** : Validée (D-076, 19/11/2026)
**Source** : RG-GTA-51, 52, 54, 55, 65, 75, 77, 84 ; D-051 ; D-076, D-077 ; charte (JulesSidebarTip, ordinateur seulement).
**Ce qu'il affiche** : sur **ordinateur**, une astuce courte qui **change chaque jour**, dans la carte de la barre latérale.
**Règle de choix (sans rien mémoriser)** :
1. Astuce n° = ((jour de l'année à Paris − 1) modulo N) + 1, où **N = nombre d'astuces de la liste** de la personne.
2. **Liste complète (N = 10)** : CDI, CDD, alternance. **Liste réduite (N = 6 : astuces 1, 2, 7, 8, 9, 10)** : freelance et stagiaire, sans notion de solde.
3. Texte **fixe, identique pour tous**, sans donnée personnelle ni IA ; jamais de santé ni de motif. Pas d'astuce sur téléphone.
4. **Astuces 9 et 10 (fonction agenda)** : affichées **seulement si l'export .ics est livré dans le même lot** (c'est le cas, D-076/D-077). Sinon, elles sont retirées de la liste : **N = 8** (liste complète : astuces 1 à 8) et **N = 4** (liste réduite : astuces 1, 2, 7, 8), et les exemples chiffrés ci-dessous sont à recalculer avec ce N.

| N° | Astuce |
|---|---|
| 1 | « Tes jours se comptent en jours ouvrés : du lundi au vendredi, sans les jours fériés. » |
| 2 | « Une demi-journée vaut 0,5 j. Tu peux la choisir le premier et le dernier jour de ta demande. » |
| 3 | « Clique sur « Poser un congé », choisis tes dates : la durée en jours ouvrés s'affiche avant l'envoi. » |
| 4 | « Ton solde de CP et de RTT ne bouge pas quand tu envoies ta demande : il change quand elle est validée. » |
| 5 | « Une demande en attente, tu peux l'annuler à tout moment. » |
| 6 | « Une absence validée, tu peux l'annuler jusqu'à la veille de son début. Pour un CP ou une RTT, les jours reviennent sur ton solde. » |
| 7 | « Un week-end ou un jour férié dans ta période ne te coûte aucun jour. » |
| 8 | « Tu retrouves toutes tes demandes, avec leur statut, dans « Mes absences ». » |
| 9 | « Une absence validée ? « Ajouter à mon agenda » télécharge un fichier à ouvrir dans ton agenda. » |
| 10 | « Le fichier d'agenda ne se met pas à jour tout seul : si tu annules une absence, supprime-la aussi de ton agenda. » |

**Cas limites chiffrés** :
- **15/12/2026** = 349e jour → (349 − 1) modulo 10 = 8 → **astuce 9** ; **16/12/2026** → **astuce 10** ; **17/12/2026** → **astuce 1** ; **31/12/2026** (365e) → astuce 5 ; **01/01/2027** → astuce 1.
- **1062 / stagiaire** (N = 6) le 15/12/2026 : (349 − 1) modulo 6 = 0 → 1re astuce de la liste réduite = **astuce 1** ; le 16/12/2026 : 349 modulo 6 = 1 → 2e = **astuce 2**.
- **Sans l'export .ics** (N = 8) le 15/12/2026 : 348 modulo 8 = 4 → **astuce 5** ; (N = 4, liste réduite) : 348 modulo 4 = 0 → **astuce 1**.
- Rechargement ou reconnexion le même jour : **même astuce**.
**Critères d'acceptation** :
- **Étant donné** 1004 sur ordinateur le 15/12/2026, **alors** il lit l'astuce 9 ; le 16/12/2026, l'astuce 10 ; reconnecté le 16/12/2026 : toujours la 10.
- **Étant donné** 1004 sur téléphone, **alors** aucune astuce.
- **Étant donné** 1062 le 15/12/2026, **alors** il lit l'astuce 1 (jours ouvrés), qui ne parle ni de solde ni d'annulation.
**Simplification assumée** : liste fixe, aucune astuce personnalisée. Textes à relire ; l'astuce 6 dépend de RG-GTA-77 (annulation jusqu'à la veille).

---

### RG-GTA-150 — Bloc I : « Ajouter à mon agenda » — où et qui
**Statut** : Validée (D-076, 19/11/2026) ; précisions [VALIDÉ D-077] (même UID, absence « en cours » exportable)
**Source** : D-044, D-048 ; D-076, D-077 ; maquette A-16 ; RG-GTA-71, 77, 85, 135.
**Ce qu'il fait** : télécharge un **fichier .ics** pour **une** absence. **Aucune connexion à Google, aucun lien d'abonnement, aucun envoi automatique.**
**Où** : (1) **détail d'une absence validée** (« Mes absences », A-03, A-04) ; (2) chaque ligne du **bloc B**. Libellé accessible : « Ajouter l'absence du 21 au 23 décembre à mon agenda ».
**Qui peut télécharger** :
1. **Seulement la personne concernée**, pour **sa propre** absence.
2. Statut **« Validée »** seulement.
3. Date de fin **≥ aujourd'hui** (Paris) ; sinon bouton masqué (Q7). Une absence **« en cours »** (fin = aujourd'hui, date de Paris) **est exportable** [VALIDÉ D-077].
4. **Jamais une Maladie** (Q1) : pas de bouton, pas de fichier ; **jamais le mot « Maladie »** dans un nom de fichier, un titre ou un message.
5. Ni manager ni RH_ADMIN ne téléchargent l'absence d'un autre, même en vue manager ou RH.
**Rôles concernés** : COLLABORATEUR ; MANAGER et RH_ADMIN pour **leurs propres** absences.
**Cas limites chiffrés** :
- 1004, CP validé du 21/12/2026 au 23/12/2026 : bouton présent le 15/12/2026, **absent le 24/12/2026**.
- 1004 CP « En attente » ou 1009 CP refusé : aucun bouton.
- 1002 voit l'absence validée de 1004 dans sa vue manager : **aucun bouton**.
- **1062** : « Autre » validée : bouton présent ; **stagiaire** : idem.
- Deux téléchargements de la même absence : **même UID** (le fichier complet peut différer, car l'horodatage de création change à chaque téléchargement).
- 1004, CP validé du 21/12/2026 au 23/12/2026, le **23/12/2026** (fin = aujourd'hui, absence « en cours ») : bouton présent et fichier délivré.
**Message de téléchargement** (règle d'affichage) : « C'est téléchargé ! Ouvre le fichier pour l'ajouter à ton agenda. » et « Si l'absence est annulée, supprime-la aussi de ton agenda : ce fichier ne se met pas à jour tout seul. » sont **toujours** affichés ; la phrase « Les demi-journées y apparaissent en journée entière. » n'est affichée **que si l'absence contient une demi-journée** (début ou fin en demi-journée) [PROPOSÉ, hypothèse D-8 d'ux-ui, à valider].
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP validé du 21/12/2026 au 23/12/2026, **quand** il clique le bouton le 15/12/2026, **alors** il reçoit `jules-absence-2026-12-21.ics` **et** le message « C'est téléchargé ! Ouvre le fichier pour l'ajouter à ton agenda. Si l'absence est annulée, supprime-la aussi de ton agenda : ce fichier ne se met pas à jour tout seul. » **sans** la phrase sur les demi-journées (aucune demi-journée).
- **Étant donné** 1004 avec un CP validé du 24/12/2026 (« L'après-midi ») au 28/12/2026, **quand** il télécharge le fichier le 15/12/2026, **alors** le message contient en plus « Les demi-journées y apparaissent en journée entière. »
- **Étant donné** 1004 avec ce CP du 21/12/2026 au 23/12/2026, **quand** il clique le bouton le 23/12/2026, **alors** le fichier est délivré.
- **Étant donné** 1004 avec un CP « En attente », **alors** aucun bouton.
- **Étant donné** 1002 qui consulte l'absence de 1004, **alors** aucun bouton.
**Simplification assumée** : S-AGD-01.

---

### RG-GTA-151 — Contenu du fichier .ics
**Statut** : Validée (D-076, 19/11/2026)
**Source** : D-044, D-048 ; registre `registre-traitement-agenda.md` §3, §7 ; RGPD art. 5.1.c.
**Règle** : **un seul événement**, et **uniquement** :
1. **Titre** : **« Absent(e) »** pour **tous** les types, sans suffixe.
2. **Dates** : **journées entières**, du jour de début au jour de fin **inclus** (le format attend le lendemain comme borne de fin). **Week-ends et fériés compris** : la période n'est pas découpée en jours ouvrés.
3. **Demi-journée** : l'événement reste en **journée entière** (Q3).
4. **Aucune description, aucun lieu, aucun invité ni organisateur**, aucun rappel, commentaire, solde, valideur, type ni durée.
5. **UID stable** (même absence = même UID à chaque téléchargement) et **sans donnée personnelle** : identifiant technique aléatoire de l'absence, sans matricule, nom, type ni dates, suivi d'un suffixe neutre.
6. **Nom du fichier** : `jules-absence-AAAA-MM-JJ.ics` (date de début) : jamais le nom, le matricule ni le type.
7. Recommandé : événement marqué **privé** ; UTF-8 ; réponse non mise en cache.
**Rôles concernés** : système ; COLLABORATEUR.
**Cas limites chiffrés** :
- 1004, CP 21/12/2026→23/12/2026 : début 21/12/2026, fin du format 24/12/2026 ; `jules-absence-2026-12-21.ics`.
- Absence du 21/12/2026 au 04/01/2027 (9 j ouvrés) : **un seul** événement du 21/12/2026 au 05/01/2027 (borne exclue).
- Début « L'après-midi » le 24/12/2026 : journée entière du 24/12/2026.
- RTT de 1004 le 08/01/2027 : titre « Absent(e) », jamais « RTT ».
- Deux absences du même jour (demi-journées complémentaires) : même nom de fichier, **UID différents**.
**Critères d'acceptation** :
- **Étant donné** le fichier de 1004 pour le CP du 21/12/2026 au 23/12/2026, **quand** on l'ouvre dans un éditeur de texte, **alors** il contient « Absent(e) », 20261221 et 20261224 **et** ne contient ni « 1004 », ni « FRANCOIS », ni « CP », ni « Maladie », ni description, lieu, invité ou organisateur.
- **Étant donné** deux téléchargements de la même absence, **alors** l'UID est identique.
**Simplification assumée** : S-AGD-02. Écart avec la maquette A-16 (« Absent(e) — jules. », description « Voir dans jules. ») à aligner (Q5).

---

### RG-GTA-152 — Refus côté serveur et trace du téléchargement
**Statut** : Validée (D-076, 19/11/2026)
**Source** : CDC §5.1 ; RG-GTA-131, 83 ; matrice des droits ; D-033.
**Règle** :
1. Le **serveur** vérifie à **chaque** demande : session valide, personne active ; absence **à la personne de la session** ; statut « Validée » ; fin ≥ aujourd'hui ; type ≠ Maladie. Masquer le bouton ne suffit pas.
2. **Refus** (aucun fichier) :
   - absence d'un autre ou identifiant inconnu : **même message** « Oups, cette page n'est pas pour toi. » ;
   - non validée ou annulée : « Cette absence n'est pas validée : tu ne peux pas l'ajouter à ton agenda. » ;
   - passée : « Cette absence est terminée. » ;
   - Maladie : « Cette absence ne peut pas être ajoutée à ton agenda. » (sans nommer le type) ;
   - non connecté ou inactif : rien n'est envoyé.
3. **Trace** : chaque téléchargement **et chaque refus** : date et heure, auteur, identifiant technique de l'absence, résultat. **Jamais** le type ni le contenu. **Pas de nouvelle table** : journal applicatif (Q4).
4. **Aucun état** « déjà exporté ».
**Rôles concernés** : tous (pour soi).
**Cas limites** : 1004 appelle l'export d'une absence de 1010 ; 1091 (RH_ADMIN) appelle l'export de 1004 : refus identique ; absence annulée par 1091 le 22/12/2026 puis appel direct le 23/12/2026 : « n'est pas validée ».
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il appelle l'export d'une absence de 1010, **alors** « Oups, cette page n'est pas pour toi. » sans fichier.
- **Étant donné** 1002 (MANAGER) qui appelle l'export d'une absence validée de 1004, **alors** refus identique.
- **Étant donné** une Maladie de 1004 du 07/12/2026 au 08/12/2026, **quand** 1004 appelle son export, **alors** « Cette absence ne peut pas être ajoutée à ton agenda. » sans fichier.
- **Étant donné** un téléchargement réussi, **alors** la trace contient la date, 1004 et l'identifiant de l'absence, et aucun type.
**Simplification assumée** : aucune.

---

### RG-GTA-153 — Annulation d'une absence déjà exportée
**Statut** : Validée (D-076, 19/11/2026)
**Source** : RG-GTA-77, 78, 79 ; D-044, D-048.
**Règle** :
1. L'application **ne peut pas** retirer l'événement de l'agenda de la personne (pas de connexion, pas d'abonnement) : **limite assumée**, dite dans le message de téléchargement et l'astuce 10.
2. **Rien n'étant mémorisé**, l'application ignore si l'absence a été exportée : l'avertissement est **le même pour toute annulation d'une absence validée** (hors Maladie), dans la confirmation de RG-GTA-77 : « Si tu l'avais ajoutée à ton agenda, pense à l'y supprimer : ça ne se fait pas tout seul. »
3. Une absence annulée n'est **plus téléchargeable** (RG-GTA-152), y compris après une annulation par un RH_ADMIN (RG-GTA-78).
4. Le recrédit du solde suit RG-GTA-79 ; l'export n'a aucun effet sur les soldes.
**Rôles concernés** : COLLABORATEUR, RH_ADMIN.
**Cas limites** : annulation de 1004 le 18/12/2026 du CP validé 21/12→23/12 : solde 13,4 j, avertissement affiché, l'événement reste dans l'agenda jusqu'à suppression manuelle.
**Critères d'acceptation** :
- **Étant donné** le CP validé de 1004 (21/12/2026 au 23/12/2026), **quand** il l'annule le 18/12/2026, **alors** la confirmation contient « pense à l'y supprimer », le solde passe à 13,4 j **et** le bouton a disparu.
- **Étant donné** ce CP annulé, **quand** 1004 appelle l'ancien lien d'export, **alors** « Cette absence n'est pas validée… » sans fichier.
**Simplification assumée** : S-AGD-03.

---

### RG-GTA-154 — Vue collaborateur, chargement et erreurs
**Statut** : Validée (D-076, 19/11/2026)
**Source** : RG-GTA-137, 138 ; D-059.
**Règle** :
1. En « Vue collaborateur », un MANAGER ou un RH_ADMIN voit **les mêmes blocs (A, B, F, G, H, I) avec uniquement ses propres données**.
2. Rien de son équipe ; en vue manager ou RH, **aucun** bouton « Ajouter à mon agenda » sur l'absence d'une autre personne.
3. « Tout est à jour. » (RG-GTA-137) reste **réservé au fil de rappels**.
4. **Chargement** : squelettes par bloc ; au-delà de 10 s : message de RG-GTA-137. **Erreur** par bloc sans bloquer le reste.
5. Téléphone : même contenu de haut en bas, **sans** astuce H.
**Rôles concernés** : MANAGER, RH_ADMIN, COLLABORATEUR.
**Cas limites chiffrés** : **1002** : « 8,4 j de CP et 0,7 j de RTT », aucune absence de 1004 ; **1094** : aucune des 27 personnes de « Mes équipes » ; **1091** : « 0,7 j de CP et 5,2 j de RTT » ; **1015** (RH_ADMIN, freelance) : accueil de freelance (pas de bloc A).
**Critères d'acceptation** :
- **Étant donné** 1002 en « Vue collaborateur » et un CP validé de 1004 du 21/12/2026 au 23/12/2026, **quand** il ouvre l'accueil le 22/12/2026, **alors** il ne lit **pas** cette absence dans B.
- **Étant donné** un bloc en erreur, **alors** le bandeau et le fil restent affichés avec « Ce bloc n'a pas pu être chargé. Recharge la page. »
**Simplification assumée** : aucune.

---

### RG-GTA-160 — « Absent(e) » sans type dans Mon agenda et l'agenda d'équipe (QAC-01)
**Statut** : [VALIDÉ D-077]
**Source** : D-077 (QAC-01) ; RG-GTA-135, 141 ; EC-AGD-01 et EC-AGD-03 (rgpd-securite).
**Règle** : dans la page « Mon agenda » **et** dans l'agenda d'équipe, une absence **de la personne connectée** s'affiche **« Absent(e) »**, **sans type** (ni CP, RTT, Maladie, etc.) ; le serveur n'envoie pas le type pour ces affichages.
**Rôles concernés** : COLLABORATEUR, MANAGER, RH_ADMIN (pour leurs propres absences).
**Cas limites** : 1004 avec une RTT validée le 08/01/2027 : « Absent(e) », jamais « RTT » ; Maladie validée de 1004 du 07/12/2026 au 08/12/2026 : « Absent(e) », jamais « Maladie » ; 1002 voit l'absence de 1004 dans l'agenda d'équipe : traitement du type des **autres** inchangé par cette règle (hors périmètre de QAC-01).
**Critères d'acceptation** :
- **Étant donné** 1004 avec un CP validé du 21/12/2026 au 23/12/2026, **quand** il ouvre « Mon agenda », **alors** il lit « Absent(e) » et la réponse du serveur ne contient aucun champ « type ».
- **Étant donné** 1002 avec une RTT validée le 08/01/2027, **quand** il ouvre l'agenda d'équipe, **alors** sa propre absence s'affiche « Absent(e) ».
**Simplification assumée** : aucune.

### RG-GTA-161 — Maladie exclue de l'accueil, du brouillon, du bloc B et du .ics (QAC-02)
**Statut** : [VALIDÉ D-077]
**Source** : D-077 (QAC-02) ; RG-GTA-141 point 4, 148, 150 ; RGPD art. 9 ; correction d'ABS-22 et CT-ABS-33 de la matrice des droits.
**Règle** : une absence de type Maladie n'apparaît **dans aucun** bloc de l'accueil enrichi (A, B, G), ni dans le fichier .ics, ni par un bouton « Ajouter à mon agenda ». Elle reste visible dans « Mes absences ».
**Rôles concernés** : tous (pour soi).
**Cas limites** : Maladie « En attente » seule : aucune ligne du bloc A ; Maladie en brouillon : aucun rappel dans le fil.
**Critères d'acceptation** :
- **Étant donné** 1004 avec une Maladie validée du 16/12/2026 au 17/12/2026 et une Maladie en brouillon du 04/01/2027 au 05/01/2027, **quand** il ouvre l'accueil le 15/12/2026, **alors** ni le bloc B ni le fil n'en parlent **et** aucun export n'est possible.
**Simplification assumée** : S-ACC-05.

### RG-GTA-162 — Rappel d'annulation faite par le RH_ADMIN (QAC-03)
**Statut** : [VALIDÉ D-077]
**Source** : D-077 (QAC-03) ; RG-GTA-78, 153.
**Règle** : quand un RH_ADMIN annule une absence validée, le rappel adressé au collaborateur ajoute « pense à la supprimer de ton agenda », **sauf** pour une Maladie (aucune mention d'agenda, puisqu'elle n'est jamais exportable).
**Rôles concernés** : RH_ADMIN (annule), COLLABORATEUR (reçoit).
**Cas limites** : CP validé de 1004 du 21/12/2026 au 23/12/2026 annulé par 1091 le 22/12/2026 : mention présente ; Maladie annulée par 1091 : mention absente.
**Critères d'acceptation** :
- **Étant donné** ce CP annulé par 1091 le 18/12/2026, **quand** 1004 ouvre l'accueil, **alors** le rappel contient « pense à la supprimer de ton agenda ».
- **Étant donné** une Maladie de 1004 annulée par 1091, **alors** le rappel ne contient pas cette phrase.
**Simplification assumée** : S-AGD-03.

---

### RG-GTA-155 à RG-GTA-159 — Idées J, K, L, M, N
**Statut** : **Abandonnée** (« Plus tard » : l'équipe n'en veut pas pour l'instant). Numéros **réservés**, à ne pas réutiliser ; aucune règle écrite.
- RG-GTA-155 : J « Mon année » (jours de CP et de RTT pris).
- RG-GTA-156 : K ancienneté et anniversaire d'entrée.
- RG-GTA-157 : L fin de période d'essai ou de contrat.
- RG-GTA-158 : M conseil « pose tes congés avant… ».
- RG-GTA-159 : N carte « Nouveauté de Jules ».
**Critères d'acceptation** :
- **Étant donné** 1004, **quand** il ouvre l'accueil le 15/12/2026, **alors** il ne voit aucun de ces blocs.
**Notes pour qui les reprendrait** : J exige un calcul par année civile (CP du 28/12/2026 au 05/01/2027 : 4,0 j en 2026, 2,0 j en 2027) et risque d'être lu comme un solde ; K utiliserait seulement `date_embauche` (jamais la naissance, jamais les collègues, pas pour un freelance) ; L est sensible et peu fiable (L1221-19 donne un **maximum**, durée réelle absente du fichier ; aucun salarié du fichier n'est en essai) ; M suppose une période de prise des congés non définie (S-ABS-02, L3141-13) ; N doit rester sans état mémorisé (date de fin d'affichage en dur).

---

## Plus tard (hors périmètre actuel)

Idées écartées pour l'instant ; elles repasseraient par le circuit complet : J, K, L, M, N (ci-dessus), et en plus bloc agenda de la semaine, prochains jours fériés, « qui valide mes demandes » (C, D, E). **Jamais** : date de naissance, anniversaire ou absence des collègues.

## Simplifications assumées (à reprendre dans `simplifications.md`, le README et le rapport)

| N° | Simplification | Règle |
|---|---|---|
| S-ACC-05 | La Maladie n'apparaît ni sur l'accueil enrichi ni dans l'export .ics (art. 9 RGPD). | RG-GTA-141, 150 |
| S-AGD-01 | Export **manuel** d'un fichier .ics : pas de synchronisation ni d'abonnement (D-048). | RG-GTA-150 |
| S-AGD-02 | Demi-journées en **journée entière** ; période non découpée en jours ouvrés ; pas de description. | RG-GTA-151 |
| S-AGD-03 | Une absence annulée après export **reste dans l'agenda** de la personne jusqu'à suppression manuelle. | RG-GTA-153 |

Écart au CDC : aucun. Écart à une maquette : titre et description de A-16 (Q5).

## Ordre de priorité proposé

Contraintes : GTA > un module complet > le second ; point de suivi **mardi 15/12/2026** ; **gel le 10/01/2027 à 23 h 59**. L'accueil enrichi n'est **pas nécessaire** au 15/12 et ne démarre qu'une fois « Absences » en recette (étape 6).

| Priorité | Contenu | Quand (indicatif) |
|---|---|---|
| **P0** | Valider la spécification ; rgpd-securite et ux-ui passent avant | d'ici le 11/12/2026 |
| **P1** | **A**, **F**, **H** (+ RG-GTA-141 et 154) | semaine du 14/12/2026 (A peut illustrer l'étape 2 du 5.5) |
| **P2** | **B**, **G**, puis **I** (.ics, branche et PR à part, D-048) | du 16/12/2026 à ≈ 23/12/2026 |

**Garde-fous** : aucune nouvelle fonction après le **06/01/2027** (S8 réservée à la recette en ligne et aux documents) ; **G** saute en premier si le temps manque ; chaque bloc est recetté sur l'URL publique avec les 3 rôles avant d'être « terminé ».

## Questions fermées pour l'équipe (seulement les points ambigus)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **Q1** | **Maladie** dans B et le .ics ? | **A.** Exclue · **B.** Incluse avec titre « Absent(e) » mais sans bouton · **C.** Incluse partout (lecture littérale de D-044) | **A** : B trahit le type par l'absence de bouton ; C dépose la Maladie dans un agenda parfois partagé avec l'employeur. |
| **Q2** | Le bloc A nomme les **soldes** « CP » et « RTT » : déroge-t-on à RG-GTA-135 ? | **A.** Non : ce sont des soldes · **B.** Oui : on retire A | **A** (préciser RG-GTA-135). |
| **Q3** | **Demi-journée** dans le .ics | **A.** Journée entière, signalée dans le message · **B.** Créneaux conventionnels (9 h-12 h, 14 h-18 h) | **A** (B invente des horaires). |
| **Q4** | **Trace** d'un téléchargement | **A.** Journal applicatif, sans table · **B.** Ligne dans le journal en base (migration possible) · **C.** Aucune | **A**. |
| **Q5** | **Titre et description** du .ics | **A.** « Absent(e) » seul, sans description · **B.** « Absent(e) — jules. » et « Voir dans jules. » (maquette A-16) | **A** (minimisation). |
| **Q6** | Lien **« Mon agenda »** | **A.** Oui, après vérification que la page Agenda ne montre que mes données, y compris en Vue collaborateur · **B.** Lien masqué en Vue collaborateur tant que non vérifié | **A**, **B** en repli. |
| **Q7** | Bouton .ics sur une absence **passée** | **A.** Masqué · **B.** Toujours présent | **A**. |
| **Q8** | **Raccourcis** F | **A.** Seulement « Ma fiche » et « Mon agenda » (boutons du bandeau conservés) · **B.** Les 4 liens, en remplaçant les boutons du bandeau (modifie RG-GTA-130) | **A** (pas de doublon). |
| **Q9** | **Astuces H** | **A.** 10 astuces, une par jour (6 pour freelance et stagiaire) · **B.** Une astuce au hasard à chaque chargement | **A** (B change à chaque clic et brouille la démonstration). Textes à relire. |

## Points à transmettre

**rgpd-securite** :
- Mettre à jour `registre-traitement-agenda.md` : **niveau 1 .ics seulement** (D-048), sans lien ni jeton ; consentement = **acte volontaire à chaque téléchargement** ; Maladie exclue ; trace sans table (Q4) et durée de conservation.
- Droits serveur de l'export (propriétaire, Validée, hors Maladie, non passée ; refus identique pour « d'un autre » et « inconnu ») ; nouvelle ligne de matrice ; contenu du fichier sans donnée personnelle ; non mis en cache.
- Confirmer que le bloc A (soldes CP/RTT) respecte RG-GTA-135 et qu'aucun champ « type » n'est envoyé ; vérifier que la **page Agenda** ne montre que mes données à un COLLABORATEUR et en Vue collaborateur.

**ux-ui** :
- Maquetter A, B (compte à rebours), F, G, H ; densité : pas de bloc vide, 3 rappels au plus ; version téléphone (H absent).
- Messages : téléchargement du .ics, les 4 refus de RG-GTA-152, avertissement d'annulation (RG-GTA-153), phrase d'attention du bloc A, « Aucune absence à venir. », les **10 astuces** (relecture).
- Aligner A-16 (titre « Absent(e) », sans description) ; accessibilité du bouton et du compte à rebours ; aucun Jules sur un message lié à la santé.
