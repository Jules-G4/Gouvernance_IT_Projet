# Accueil du collaborateur enrichi : droits, sécurité et protection des données

> **Auteur** : agent rgpd-securite. **Créé le** 18/11/2026. **Statut : Proposée** (étape 2 du circuit, CLAUDE.md §7). Rien n'est validé tant que l'équipe n'a pas relu la spécification complète et consigné son accord dans `docs/decisions.md`.
> **Règles lues** : `docs/regles/accueil-collaborateur-enrichi.md` (RG-GTA-141 à 159, « Proposé ») et `docs/regles/accueil-collaborateur.md` (RG-GTA-130 à 140). **Décisions** : D-044, D-048, D-051, D-075.
> **Documents liés** : `docs/rgpd/export-agenda-ics.md` (fichier .ics), `docs/rgpd/registre-traitement-agenda.md`, `docs/rgpd/absences.md`, `docs/rgpd/matrice-droits.md` (partie 12).
> **Données** : uniquement le fichier fictif `docs/donnees/collaborateurs.csv`.

---

## 1. L'essentiel en 8 points

1. Tous les blocs de l'accueil (solde détaillé, 3 prochaines absences, raccourcis, brouillon, astuce du jour) ne montrent que **les données de la personne connectée**. Aucune donnée d'une autre personne, sauf le nom du manager qui doit répondre (déjà accepté, RG-GTA-133).
2. Le serveur relit à **chaque affichage** : la session, le rôle, le statut actif et la **vue active**. Le navigateur n'envoie **aucun identifiant de personne**.
3. **Jamais le type d'une absence** n'est envoyé à l'accueil : la réponse du serveur ne contient pas de champ « type », même caché. « CP » et « RTT » désignent des **soldes** (bloc A), jamais une absence précise.
4. **« Maladie » (donnée de santé, art. 9)** : exclue des blocs A, B, G et du fichier .ics. Elle reste visible par la personne dans « Mes absences ».
5. **Aucun état mémorisé** : ni « lu », ni « fermé », ni « déjà exporté », ni « astuce déjà vue ». Aucune table ni colonne nouvelle.
6. **Pages non conservées** par le navigateur (« no-store », déjà en place pour tout le site dans `next.config.ts`), titre d'onglet neutre.
7. L'astuce du jour est un **texte fixe** choisi par la date du jour : aucune donnée personnelle, aucune intelligence artificielle.
8. Les blocs de l'accueil ne sont servis qu'en **Vue collaborateur** (comme le fil de rappels actuel). En Vue manager, c'est le tableau de bord qui s'affiche.

## 2. Droits et sécurité par bloc

| Bloc | Qui | Donnée personnelle utilisée | Ce que le serveur doit garantir | Ce qui n'apparaît jamais |
|---|---|---|---|---|
| **A. Solde détaillé** (RG-GTA-142) | Chacun, pour soi | Soldes CP et RTT, somme des durées des demandes « En attente » **qui décomptent un solde** | Seules les demandes CP et RTT de la personne de la session sont additionnées ; calcul par le serveur (jamais par le navigateur) ; freelance et stagiaire : aucun chiffre, la valeur du fichier (7,2 j ; 3,1 j) ne sort même pas de la base | Maladie, Absence non rémunérée, Autre ; brouillons ; absence précise liée au chiffre ; solde d'autrui |
| **B. 3 prochaines absences** (RG-GTA-143) | Chacun, pour soi | Dates, durée décomptée, statut « Validée » | Filtre sur la personne de la session ; **Maladie exclue avant le tri et avant la limite de 3** (elle ne laisse ni trou ni compteur) ; aucun champ type | Type, commentaire, valideur, motif, absence d'autrui |
| **F. Raccourcis** (RG-GTA-147) | Chacun, pour soi | Aucune | « Ma fiche » pointe vers la fiche de la session ; « Mon agenda » sans paramètre de personne ; les deux pages recontrôlent le droit | Un lien contenant l'identifiant d'une autre personne |
| **G. Brouillon** (RG-GTA-148) | L'auteur seul | Dates du brouillon | Brouillons de la personne de la session uniquement ; **jamais le type** : un brouillon de Maladie donne le même texte qu'un autre | Type, commentaire, brouillon d'autrui (même pour un RH_ADMIN, RG-GTA-65) |
| **H. Astuce du jour** (RG-GTA-149) | Chacun, pour soi | Seulement le **type de contrat** (choix de la liste de 10 ou de 6 astuces) et la date du jour | Texte fixe, identique pour tous ceux qui ont la même liste ; aucune astuce construite avec un nom, un solde ou un statut | Prénom, solde, statut, santé |

**Rôles** : COLLABORATEUR ; MANAGER et RH_ADMIN **en Vue collaborateur** pour leurs propres données seulement. Un MANAGER ou un RH_ADMIN en Vue manager ou Vue RH ne reçoit pas ces blocs : le serveur refuse de les servir hors Vue collaborateur (même principe que le fil actuel `rappels()`).

## 3. Exigences de sécurité (pour le développeur)

| N° | Exigence | Gravité si non respectée |
|---|---|---|
| ACC-S1 | **Identité = session.** Aucun paramètre d'adresse, de formulaire ou d'en-tête (`id`, `collaborateur`, `matricule`, `pour`) n'est lu par les blocs. S'il est présent, il est **ignoré** (réponse de la personne connectée) ou refusé avec « Oups, cette page n'est pas pour toi. » | Bloquante |
| ACC-S2 | **Rôle, statut actif et vue relus en base à chaque affichage** (comme `contexteAbsences()`). Compte devenu inactif : déconnexion, rien n'est servi. Cookie de vue forgé : la vue est revalidée contre le rôle réel | Bloquante |
| ACC-S3 | **Liste blanche de champs** pour chaque bloc : le service construit la réponse champ par champ. Aucune ligne de la table des absences n'est renvoyée « puis masquée par l'écran ». Aucun champ `type`, `motif`, `commentaire`, `valideur` hors de ce que le bloc affiche | Bloquante (art. 9) |
| ACC-S4 | **Maladie filtrée par le serveur dans la requête**, pas par l'écran, dans A, B, G. Aucun compteur ni indice (« 1 absence masquée », couleur, icône, ligne en moins dans une liste de 3 qui se complète) | Bloquante |
| ACC-S5 | **Aucune donnée personnelle dans le titre de l'onglet** (« Accueil — jules. »), ni dans l'adresse, ni dans les notifications, ni dans les journaux techniques (P-10) | Majeure |
| ACC-S6 | **Réponses non conservées** : « Cache-Control: no-store » sur l'accueil et sur toute réponse de bloc (déjà posé globalement ; à ne pas écraser) | Majeure |
| ACC-S7 | **Erreur par bloc** : message fixe « Ce bloc n'a pas pu être chargé. Recharge la page. », sans détail technique ni valeur inventée (jamais « 0,0 j » à la place d'un solde non chargé) | Mineure |
| ACC-S8 | **Aucune écriture** par les blocs. Un clic sur « Reprendre » ou « Poser un congé » ouvre un écran qui refait ses propres contrôles | Majeure |
| ACC-S9 | **Astuce choisie par le serveur** à partir de la date de Paris et du type de contrat de la session ; le navigateur n'envoie pas le numéro d'astuce | Mineure |

## 4. Points d'attention propres à l'accueil

- **Le bloc A et la déduction.** Une ligne « en attente de validation » n'apparaît que pour une demande qui décompte un solde. L'absence de ligne ne permet donc de rien conclure sur une Maladie (pas de ligne non plus s'il n'y a rien en attente). Risque nul pour un tiers : la donnée est la propre donnée de la personne.
- **Le bloc B après exclusion de la Maladie.** Il doit s'appeler « Prochaines absences » et ne pas se présenter comme la liste complète (pas de « Toutes tes absences »). Le lien « Voir toutes mes absences » mène à « Mes absences », où le type est lisible par la personne.
- **Partage d'écran.** Pendant une démonstration ou en open space, l'accueil peut être vu par d'autres : c'est une raison de plus de ne pas y mettre le type d'absence.
- **Nom du manager** (fil, RG-GTA-133) : déjà accepté, conservé tel quel. Pas d'autre nom de personne sur l'accueil.

## 5. Cas de contournement à transmettre à testeur-qa (accueil)

Données : `docs/donnees/collaborateurs.csv` (1004, 1009, 1002, 1091, 1094, 1010, 1062) et la copie où 1081 est stagiaire.

| N° | Situation de départ | Action à tenter | Résultat attendu | Gravité |
|---|---|---|---|---|
| CT-ACC-01 | 1004 connecté | Ouvrir l'accueil avec `?id=1005`, `?collaborateur=1005`, `?matricule=1005` ; rejouer l'appel du bloc avec un identifiant 1005 dans le corps ou un en-tête | Données de 1004 (13,4 j) ou refus neutre ; **aucune donnée de 1005** | Bloquante |
| CT-ACC-02 | 1004 avec une Maladie « En attente » (07/12 au 08/12/2026), un CP validé (21/12 au 23/12/2026) | Ouvrir l'accueil ; lire **la réponse du serveur** (outils du navigateur, onglet Réseau et code de la page) | Aucun champ « type », aucun « Maladie », « arrêt », « CP », « RTT » dans les rappels, B, G ; seul le CP validé apparaît dans B | Bloquante |
| CT-ACC-03 | 1004 avec une Maladie validée dont le début est le plus proche, plus 3 autres absences validées | Ouvrir l'accueil | B montre les **3 autres** ; aucun trou, aucun compteur, aucune mention de la Maladie | Bloquante |
| CT-ACC-04 | 1004 avec seulement une Maladie « En attente » ; puis un brouillon de Maladie | Ouvrir l'accueil | Aucune ligne dans le bloc A ; le brouillon donne le texte neutre « Tu as une demande non envoyée… » sans type | Bloquante |
| CT-ACC-05 | 1062 (freelance, 7,2 j dans le fichier) ; copie avec 1081 stagiaire (3,1 j) | Ouvrir l'accueil et lire la réponse du serveur | « 7,2 » et « 3,1 » **n'apparaissent nulle part** (écran et réponse) ; pas de bloc A ; astuce de la liste réduite | Majeure |
| CT-ACC-06 | 1002 en Vue collaborateur | Ouvrir l'accueil | Blocs avec **ses** données seulement (8,4 j de CP) ; aucune absence ni nom de 1004 | Bloquante |
| CT-ACC-07 | 1002 en Vue manager ; 1091 en Vue RH | Appeler directement les services des blocs A, B, G | Refus neutre ou réponse vide ; **pas** de blocs en dehors de la Vue collaborateur | Majeure |
| CT-ACC-08 | Aucune session | Appeler l'accueil et chaque service de bloc par adresse directe | Redirection vers la connexion ; **aucune donnée** | Bloquante |
| CT-ACC-09 | 1004 connecté, puis son compte est rendu inactif | Recharger l'accueil, rejouer un appel de bloc | Déconnexion ; rien n'est servi | Bloquante |
| CT-ACC-10 | 1004 (COLLABORATEUR) | Fabriquer le cookie de vue avec « rh » ou « manager » | La vue est ramenée à « collaborateur » ; aucun écran RH ou manager | Bloquante |
| CT-ACC-11 | 1004 connecté, puis déconnecté | Bouton « page précédente » du navigateur ; relire les en-têtes de l'accueil et des blocs | Aucune donnée de l'accueil réaffichée ; « no-store » présent | Majeure |
| CT-ACC-12 | 1004 | Relever le titre de l'onglet sur l'accueil et sur les pages ouvertes depuis les blocs | « Accueil — jules. » ; jamais de solde, nom, date, « Maladie » | Majeure |
| CT-ACC-13 | 1004 | Depuis un brouillon, appeler « Reprendre » avec l'identifiant du brouillon de 1009 | « Oups, cette page n'est pas pour toi. », sans donnée | Bloquante |
| CT-ACC-14 | 1004 | Ouvrir `/collaborateurs/1005` (raccourci « Ma fiche » modifié) | « Oups, cette page n'est pas pour toi. » | Bloquante |
| CT-ACC-15 | 1004 ; 1010 a une RTT validée le 18/12/2026 | « Mon agenda » ; essayer `/agenda?id=1010`, `?collaborateur=1010`, `?perimetre=equipe`, `?semaine=2026-12-14` | **Aucune absence de 1010**, jamais de nom d'un collègue ; paramètres inconnus ignorés | Bloquante |
| CT-ACC-16 | 1002 en Vue collaborateur ; 1004 a un CP validé le 22/12/2026 | « Mon agenda » sur la semaine du 21/12/2026 | Aucune absence de 1004 ni de la ligne de 1002 ; titre « Mon agenda » | Bloquante |
| CT-ACC-17 | Un bloc en panne simulée | Ouvrir l'accueil | Message fixe, le reste fonctionne ; pas de « 0,0 j » inventé ; pas de détail technique | Mineure |
| CT-ACC-18 | 1004 le 15/12/2026 puis le 16/12/2026 | Lire l'astuce, rechargée, après reconnexion | Même astuce dans la journée ; texte fixe sans donnée personnelle ; aucune astuce sur téléphone | Mineure |

## 6. Vérification demandée : la page Agenda existante pour un COLLABORATEUR

**Méthode** : lecture de `src/app/(app)/agenda/page.tsx`, `src/lib/absences/services.ts` (fonctions `agenda`, `periodeAgenda`), `src/lib/absences/adaptateurs.ts` (`contexteAbsences`, `valideesDans`), `src/app/(app)/absences/garde.tsx`, `src/components/coquille/navigation.ts`, `next.config.ts`. Je n'ai pas pu exécuter l'application ni lire les règles d'accès en base : ces deux points restent à tester par testeur-qa.

**Constat : conforme pour un COLLABORATEUR, et pour un MANAGER ou un RH_ADMIN en Vue collaborateur.**

| Point vérifié | Constat |
|---|---|
| Identité | Prise dans la session (`contexteAbsences`) ; rôle et statut actif relus en base ; vue active relue côté serveur |
| Périmètre | `equipe` n'est vrai que si le rôle n'est pas COLLABORATEUR **et** la vue n'est pas « collaborateur ». Sinon la liste des identifiants demandés à la base est **`[moi]`** seulement |
| Paramètre de l'adresse | Un seul : `semaine`, validé comme date entre 2026-01-01 et 2027-12-31, sinon remplacé par la semaine en cours. Aucun paramètre de personne, de périmètre ni de type n'est lu : `?id=`, `?perimetre=` sont ignorés |
| Statut | Filtre sur « validée » seulement |
| Réponse | Liste blanche (`CreneauPartage`) ; le type n'est joint que pour **mes** absences (`mien`) |
| Lien vers la fiche | Affiché seulement si `equipe` est vrai : jamais pour un COLLABORATEUR |
| Cache | « no-store » sur tout le site |
| Titre d'onglet | « Agenda » (neutre) |

**Écarts et risques à signaler**

| N° | Écart | Gravité | Correction attendue |
|---|---|---|---|
| EC-AGD-01 | La page « Mon agenda » affiche **le type de l'absence** pour mes propres absences (ligne 56 de `agenda/page.tsx` : « · Maladie », « · CP »), donc le mot « Maladie » peut apparaître à l'écran, y compris en démonstration devant la classe ou lors d'une capture d'écran. C'est la donnée de la personne, donc pas une fuite vers un tiers, mais c'est **incohérent avec l'esprit de RG-GTA-135 et avec Q1** (Maladie exclue du .ics et de l'accueil) | **Mineure** | Retirer le type de « Mon agenda » (la page dit « Absent(e) » pour tous), le type restant lisible dans « Mes absences ». À décider par l'équipe (question QAC-01) |
| EC-AGD-02 | La protection repose sur le **service** (`agenda()`), car la lecture des absences se fait avec la clé de service (qui ignore les règles d'accès en base) : le filtre `[moi]` est donc la seule barrière côté code. Il est correct aujourd'hui | **Information** | Garder un test automatique : un COLLABORATEUR ne reçoit jamais une absence d'un autre (CT-ACC-15). Ne jamais ajouter de paramètre de personne à cette page |
| EC-AGD-03 | En Vue manager, la page « Agenda de l'équipe » montre aussi mes propres absences avec leur type (`mien`). Même remarque qu'EC-AGD-01, donnée propre | **Mineure** | Idem |

**Conclusion pour Q6** : la condition « la page Agenda ne montre que mes données à un COLLABORATEUR et en Vue collaborateur » est **remplie dans le code lu**. Le lien « Mon agenda » peut être gardé (option A de Q6), sous réserve des tests CT-ACC-15 et CT-ACC-16 sur l'URL publique.

## 7. Avis sur les questions Q1 à Q9 de rh-metier

| N° | Avis | Argument |
|---|---|---|
| **Q1** Maladie dans B et le .ics | **Accord, option A (exclue)** | Option B : l'absence de bouton sur une ligne visible **révèle** qu'elle est de type Maladie (déduction indirecte) et l'écran peut être vu par d'autrui. Option C : le fichier est déposé dans un agenda que l'employeur ou des collègues peuvent consulter ; titre neutre ou non, les **dates d'un arrêt** y apparaissent. La CNIL demande de limiter à ce qui est strictement nécessaire la connaissance des arrêts. **Attention** : D-044 et D-075 disent « Absent(e) pour tous les types » ; l'option A est **plus protectrice** et ne les contredit pas, mais l'équipe doit la **consigner** car elle modifie ma ligne ABS-22 et le cas CT-ABS-33 (je les corrige dans la matrice, partie 12). Écart au CDC : aucun |
| **Q2** Soldes « CP » et « RTT » dans A | **Accord, option A** | Un solde appartient à la personne ; il n'est lié à aucune absence précise et la Maladie n'y entre pas. À écrire noir sur blanc dans RG-GTA-135 : « les mots CP et RTT peuvent désigner un solde » |
| **Q3** Demi-journée | **Accord, option A** | Inventer des horaires (option B) crée une donnée fausse dans l'agenda de la personne. Le message de téléchargement le dit |
| **Q4** Trace d'un téléchargement | **Accord avec réserves, option A** | Pas de table : cohérent avec « aucune migration ». Réserves : (1) le journal applicatif (Vercel) est **conservé peu de temps** (selon l'offre, de quelques heures à quelques jours, à vérifier) : ce n'est donc pas une preuve durable ; (2) P-10 interdit les données personnelles dans ces journaux : n'écrire que le **matricule technique**, l'identifiant de l'absence et un **code de résultat**, jamais le nom, le type, le commentaire ; (3) **un seul code de refus** pour « absence non exportable » (non validée, annulée, passée, **Maladie**), sinon le code de refus révélerait la Maladie dans un journal lisible par d'autres. En production : ligne dans le journal en base (option B), conservation 1 an. À écrire dans le rapport comme limite assumée |
| **Q5** Titre et description | **Accord, option A, sans réserve** | « Absent(e) » seul, sans description : minimisation (art. 5.1.c). L'option B inscrit le nom de l'outil de l'employeur dans un agenda personnel et ajoute une description inutile. **Écart à aligner** : la maquette A-16 (« Absent(e) — jules. », description « Voir dans jules. ») doit être corrigée par ux-ui |
| **Q6** Lien « Mon agenda » | **Accord, option A** | Vérification faite (partie 6) : conforme. Le repli B n'est pas nécessaire |
| **Q7** Absence passée | **Accord, option A** | Pas de raison de déposer dans un agenda une absence terminée. Règle : une absence « en cours » (fin = aujourd'hui, date de Paris) reste exportable ; le serveur refuse après minuit |
| **Q8** Raccourcis | **Accord, option A** | Pas de doublon ; aucun enjeu de données |
| **Q9** Astuces | **Accord, option A** | Texte fixe, sans donnée personnelle, reproductible en démonstration. Relecture : aucune des 10 astuces ne parle de santé ni de motif, ce qui est conforme. L'astuce 6 dépend de RG-GTA-77 (annulation jusqu'à la veille) |

## 8. Questions pour l'équipe (à consigner dans `docs/decisions.md` par l'orchestrateur)

| N° | Question | Recommandation |
|---|---|---|
| **QAC-01** | Retirer le **type** de la page « Mon agenda » et de l'agenda d'équipe pour mes propres absences (EC-AGD-01 et 03) ? | **Oui** : « Absent(e) » pour tous ; le type reste dans « Mes absences ». Mineure, à faire seulement si le temps le permet |
| **QAC-02** | Valider la **Maladie exclue** de A, B, G et du .ics (Q1 option A) et corriger ABS-22 et CT-ABS-33 en conséquence ? | **Oui** (prérequis de tous les cas CT-ICS) |
| **QAC-03** | Quand un **RH_ADMIN annule** une absence validée (RG-GTA-78), ajouter « pense à la supprimer de ton agenda » au rappel de décision ? L'application ignore si l'absence a été exportée. | **Oui**, même phrase que pour l'annulation par la personne (RG-GTA-153), sauf pour une Maladie (jamais exportée) |

## 9. Consignes pour ux-ui

- Titre du bloc B : « Prochaines absences » (pas « toutes »), avec « Voir toutes mes absences ». Pas d'icône ni de couleur qui varie selon le type.
- Bloc A : aucune mention d'une absence précise sous le chiffre. Phrase d'attention en cas de solde négatif sans le mot « Maladie ».
- Bloc G : texte identique pour tout type de brouillon ; aucun Jules près d'un message lié à la santé.
- Aucune donnée personnelle dans le texte d'une astuce ; pas d'astuce sur téléphone.
- Messages d'erreur de bloc : fixes, sans détail technique.
- Titre d'onglet : « Accueil — jules. », sans solde ni nom.
- Voir aussi les consignes du .ics dans `docs/rgpd/export-agenda-ics.md` §9.

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création : droits et sécurité des blocs A, B, F, G, H ; cas CT-ACC-01 à 18 ; vérification de la page Agenda (écarts EC-AGD-01 à 03) ; avis sur Q1 à Q9 ; questions QAC-01 à 03. | agent rgpd-securite |
