# Jules Copilot : les 20 fiches précisées (avant tout développement)

Auteur : product-owner · 19/11/2026 · Décision D-090, priorité 3 · À valider par l'équipe, rien n'est codé.
Sources : `quick-wins-et-innovation.md` (section 3), `assistant-copilote-v2.md` (6.1 à 6.5), `src/lib/assistant/`, `navigation.ts`, `docs/regles/`, `docs/rgpd/module-c-et-assistant.md`.

## 1. Ce que c'est, en trois lignes

Une **fiche** est une réponse écrite à l'avance (texte fixe + un lien), choisie par mots-clés, **sans IA, sans lecture de la base, sans donnée personnelle**. Elle s'ajoute aux 8 intentions de données déjà en place. Jules ne fait qu'expliquer et orienter : c'est dit au jury avant qu'il le demande.

**Règles communes à toutes les fiches**
- Réponse écrite pour le **rôle et la vue** de la personne, au tutoiement. Le lien est pris dans son menu : jamais de lien vers une rubrique qu'elle ne voit pas.
- Hors rôle ou hors vue : **la même phrase** que pour une question inconnue ou une donnée absente : « Je n'ai pas cette information pour toi. » Aucune fiche ne dit si une donnée existe, ni pour qui.
- Aucune fiche n'est écrite sur « Pourquoi n'ai-je pas accès à… ? », « Quelles informations sont réservées au RH ? », « Comment est calculée la 9-box ? », ni sur un refus de demande précis (ce serait confirmer une donnée).
- Une fiche cite sa règle ; si la règle est encore « Proposée » (toutes les RG-GTA le sont dans `gta.md`), l'équipe la marque validée **avant** publication (principe 11 du copilote V2).

## 2. Collisions avec les intentions de données existantes

Le moteur retient le groupe de radicaux **le plus long** ; **à égalité, la première intention de la liste gagne**, donc une intention de données.

| Mot-clé existant (`intentions.ts`) | Intention qui le capte | Question de fiche exposée | Parade |
|---|---|---|---|
| `offre` (seul), `offre`+`emploi`, `offre`+`cours`, `recrutement`, `poste`+`ouvert` | RECRUTEMENTS_EN_COURS (liste d'offres) | 1 « Où créer une offre ? », 7 « statistiques de recrutement » | Groupes de 2 radicaux minimum ; **piège d'égalité** : « créer une offre d'emploi » fait 2 contre 2, les données gagneraient |
| `candidat` (seul), `candidature`, `candidat`+`entretien`/`attente` | CANDIDATS_ATTENTE_ENTRETIEN (liste de noms) | 13 « avancer un candidat », 14 « consulter une candidature » | Groupes `avanc`+`candidat`, `consult`+`candidature` ; « candidat » + « entretien » reste aux données |
| `objectif` (seul), `objectif`+`retard` | OBJECTIFS_EN_RETARD | 3 « Où voir mes objectifs ? » | Groupe `objectif`+`voir`/`ou` ; « objectifs en retard » reste aux données |
| `box`, `talent`, `potentiel` | TALENTS_FORT_POTENTIEL (liste de personnes) | Aucune fiche : « 9-box » est écartée | Aucune fiche ne contient ces mots, la question « Comment est calculée la 9-box ? » reçoit toujours la liste réservée RH/manager (comportement actuel inchangé) |
| `campagne` (seul), `campagne`+`incomplet`/`manager` | CAMPAGNES_INCOMPLETES | Aucune fiche « lancer une campagne » dans le lot | Hors lot : à traiter plus tard avec le même soin |
| `entretien`+`faire`/`realiser`/`mener`/`conduire`/`collaborateur` | ENTRETIENS_A_REALISER | 2 « retrouver un entretien », 15 « Vu et pris connaissance », 16 « statuts d'un entretien » | Aucun de ces mots dans les questions de fiche ; piège : « Comment faire mon entretien ? » reste aux données |
| `solde`, `cp`, `rtt`, `conge`+`rest`/`combien`, `jour`+`rest` | CONGES_SOLDE (chiffre du solde) | 9 « poser un congé », 10 « types d'absence », 11 « jours comptés » | La fiche « Où voir mon solde ? » est **abandonnée** (déjà couverte par la donnée + lien). Piège : « Différence entre CP et RTT ? » donne le solde ; la fiche 10 s'appelle « Quels types d'absence existent ? » (groupe `type`+`absence`, 2 radicaux) |
| `aide`, `questions`, `sais`+`faire`, `peux`+`faire` | AIDE | 18 « Que peut faire un manager ? » | `peut` n'est pas `peux` : pas de collision ; garder cette formulation |
| Liste INTERDITS : `arret`, `motif`, `maladie`, `sante`, `medical`, `salaire`, `naissance`, `remuneration`, `diagnostic` | Réponse neutre avant toute reconnaissance | Aucune question de fiche ne les contient | Fiche « Comment déclarer un arrêt ? » **non retenue** (arbitrage équipe, hors lot) |

## 3. Les 20 fiches

Légende : complexité S = moins d'une journée (heures par fiche, hors socle de 7 h) · valeur démo ●●● / ●● / ● · « neutre » = « Je n'ai pas cette information pour toi. »

### 3.1 Navigation (8 fiches, 5 h)

| N° | Question | Réponse proposée (texte et lien) | Rôles | Écran | Source | Cplx | Démo | Risque sécurité |
|---|---|---|---|---|---|---|---|---|
| 1 | Où créer une offre ? | RH : « Va dans Recrutement, puis Nouvelle offre. Elle démarre en brouillon : tu la publies quand elle est prête. » Lien : Nouvelle offre. Autres : neutre | RH | /recrutement/offres/nouvelle | RG-REC-02, RG-REC-05 | S 0,5 h | ●●● | Faible : lien jamais donné à un non-RH |
| 2 | Où retrouver un entretien ? | Collaborateur : « Ouvre Entretiens : le tien est dans l'onglet Mon entretien. » Manager : « Entretiens : À réaliser pour ceux que tu conduis, Mon équipe pour le suivi. » RH : « Entretiens : Campagnes pour le suivi, À réaliser pour ceux que tu conduis. » Lien : Entretiens | Tous (3 textes) | /entretiens | D-084 | S 1 h | ●●● | Faible : ne citer que les onglets réellement visibles (liste déjà calculée) |
| 3 | Où voir mes objectifs ? | « Ouvre Entretiens, Mon entretien : tes objectifs sont ceux de ton dernier entretien annuel signé. » Lien : Entretiens | Tous | /entretiens | RG-ENT-08, RG-ENT-17 | S 1 h | ●● | Faible : ne dit pas si la personne a des objectifs |
| 4 | Où valider les demandes de mon équipe ? | « Ouvre Absences, puis Demandes à valider. » Lien : Demandes à valider. Collaborateur : neutre | Manager, RH | /absences/a-valider | RG-GTA-86 | S 0,5 h | ●●● | Faible : aucun nombre, aucun nom |
| 5 | Où voir mon équipe ? | Manager : « Équipe : toute ta ligne hiérarchique, directs et indirects. » RH : « Collaborateurs : toute l'entreprise. » Collaborateur : « Ta fiche est dans Moi : clique sur ton nom en haut. » | Tous (3 textes) | /collaborateurs ou /moi | D-006, D-052 | S 0,5 h | ●● | Faible : aucune liste de noms |
| 6 | Où importer le fichier des collaborateurs ? | « Ouvre Imports, onglet Importer. Les lignes à corriger sont dans À traiter. » Lien : Imports. Autres : neutre | RH | /imports | `import-csv.md` | S 0,5 h | ● | Faible : ne révèle pas l'import à un non-RH |
| 7 | Où voir les statistiques de recrutement ? | « Ouvre Recrutement, puis Statistiques. » Lien : Statistiques. Autres : neutre | RH | /recrutement/statistiques | RG-REC-36 | S 0,5 h | ●● | Faible : aucun chiffre dans la réponse |
| 8 | Où voir qui est absent cette semaine ? | « Ouvre l'Agenda : tu y vois « Absent(e) », sans le motif. » Lien : Agenda | Tous | /agenda | RG-GTA-85, D-051 | S 0,5 h | ●● | Faible : ne dit jamais qui ni pourquoi |

### 3.2 Processus GTA (4 fiches, 3 h)

| N° | Question | Réponse proposée | Rôles | Écran | Source | Cplx | Démo | Risque sécurité |
|---|---|---|---|---|---|---|---|---|
| 9 | Comment poser un congé ? | « 1. Absences, Nouvelle demande. 2. Choisis le type et les dates (demi-journée possible). 3. Vérifie la durée et ton solde. 4. Envoie, ou garde en brouillon. Ton solde ne bouge qu'à la validation. » Lien : Nouvelle demande | Tous | /absences/nouvelle | RG-GTA-54, 65, 69, 75 | S 1 h | ●●● | Aucune écriture |
| 10 | Quels types d'absence existent ? | « CP et RTT déduisent ton solde. Maladie, Absence non rémunérée et Autre ne déduisent rien. Selon ton contrat, tous les types ne sont pas proposés. » Lien : Nouvelle demande | Tous | /absences/nouvelle | RG-GTA-59, 60, 61, 64 | S 1 h | ●● | Faible : aucune information médicale, texte identique pour tous |
| 11 | Comment sont comptés les jours d'absence ? | « En jours ouvrés : du lundi au vendredi, sans les jours fériés. Exemple : du 21/12/2026 au 04/01/2027, cela fait 9 jours. Une demi-journée compte 0,5. » Lien : Nouvelle demande | Tous | /absences/nouvelle | RG-GTA-50, 51, 52, 55 | S 0,5 h | ●●● | Aucun (exemple vérifié : 25/12 et 01/01 fériés) |
| 12 | Comment annuler une absence ? | « En attente : annule-la quand tu veux. Validée : annule-la avant son début, ton solde est recrédité. Déjà commencée : contacte le service RH. » Lien : Absences | Tous | /absences | RG-GTA-77, 78, 79 | S 0,5 h | ● | Aucune écriture |

### 3.3 Processus Recrutement (2 fiches, 1,5 h)

| N° | Question | Réponse proposée | Rôles | Écran | Source | Cplx | Démo | Risque sécurité |
|---|---|---|---|---|---|---|---|---|
| 13 | Comment avancer un candidat ? | « Ouvre l'offre dans Recrutement, puis déplace la carte d'une colonne à la fois : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré. Un refus demande un motif. Offre envoyée et Intégré sont réservés au service RH. » Lien : Recrutement. Collaborateur : neutre | RH, manager | /recrutement | RG-REC-09, 11, 12, 13 | S 1 h | ●●● | Moyen : neutre obligatoire pour un collaborateur ; aucun nom ni offre cités |
| 14 | Qui peut consulter une candidature ? | « Le service RH et le manager rattaché à l'offre, y compris pour les notes d'entretien. Pas les autres. » Lien : Recrutement. Collaborateur : neutre | RH, manager | /recrutement | RG-REC-08, 20 | S 0,5 h | ●● | Moyen : règle générale seulement, ne confirme aucune candidature |

### 3.4 Processus Talent (2 fiches, 1,5 h)

| N° | Question | Réponse proposée | Rôles | Écran | Source | Cplx | Démo | Risque sécurité |
|---|---|---|---|---|---|---|---|---|
| 15 | Que signifie « Vu et pris connaissance » ? | « Tu confirmes avoir lu ton entretien. Ce n'est pas un accord : tu peux ajouter tes commentaires. Ensuite l'évaluateur finalise, et l'entretien devient Signé, non modifiable. » Lien : Entretiens | Tous | /entretiens | RG-ENT-09, 10 | S 0,5 h | ●●● | Aucun |
| 16 | Que veulent dire les statuts d'un entretien ? | « Brouillon : rien saisi. En cours : saisie commencée. Soumis : prêt à lire. Signé : finalisé, figé. » Lien : Entretiens | Tous | /entretiens | RG-ENT-05, 10 | S 1 h | ● | Faible : ne dit pas l'état de SON entretien |

### 3.5 Permissions (4 fiches, 3 h)

| N° | Question | Réponse proposée | Rôles | Écran | Source | Cplx | Démo | Risque sécurité |
|---|---|---|---|---|---|---|---|---|
| 17 | À quoi sert la vue Collaborateur ? | RH ou manager : « La vue Collaborateur te donne les droits d'un collaborateur, même si tu es RH ou manager. C'est là que tu poses tes congés. » Collaborateur : « Tu n'as qu'une vue : la tienne. » | Tous (2 textes) | En-tête (changement de vue) | D-084 (la vue plafonne le rôle) | S 0,5 h | ●●● | Faible : ne révèle pas le rôle réel d'un collaborateur |
| 18 | Que peut faire un manager ? | Manager et RH : « Voir sa ligne hiérarchique, valider les absences dont il est le valideur, conduire les entretiens dont il est l'évaluateur, suivre les offres qui lui sont rattachées. » Collaborateur : « Un manager suit son équipe : absences et entretiens. » | Tous (2 textes) | /collaborateurs | D-006, RG-ENT-13 | S 1 h | ●●● | Faible : version courte, sans talents ni candidats pour un collaborateur |
| 19 | Qui voit mes absences ? | « Ton manager et ton équipe voient seulement « Absent(e) », jamais le type. Le service RH traite les déclarations d'arrêt. » Lien : Agenda | Tous | /agenda | RG-GTA-85, D-051 | S 0,5 h | ●●● | Faible ; atout RGPD fort pour le jury |
| 20 | Qui voit ma fiche ? | « Toi, les managers de ta ligne hiérarchique et le service RH. Les données de paie et d'état civil ne sont pas montrées aux managers. » Lien : Moi | Tous | /moi | `matrice-droits.md`, D-006 | S 1 h | ●● | Moyen : à confronter à la matrice des droits avant publication |

Total des heures de fiches : 5 + 3 + 1,5 + 1,5 + 3 = **14 h**, auxquelles s'ajoutent le socle (type de fiche, filtre de liens par menu, affichage ; 7 h) et la recette des 3 rôles (4 h) : **25 h**, comme annoncé.

## 4. Classement par valeur de démonstration

- **●●● (10 fiches)** : 1 offre · 2 entretien · 4 valider · 9 poser un congé · 11 jours comptés · 13 avancer un candidat · 15 « Vu et pris connaissance » · 17 vue Collaborateur · 18 manager · 19 qui voit mes absences.
- **●● (7 fiches)** : 3 · 5 · 7 · 8 · 10 · 14 · 20.
- **● (3 fiches)** : 6 · 12 · 16.

## 5. Si on n'en gardait que 10

Les 10 fiches ●●● : **1, 2, 4, 9, 11, 13, 15, 17, 18, 19**. (Les 3 ●● non retenues : 3, 5, 8 sont les premières à réintégrer.)

| Bloc | Heures |
|---|---|
| 10 fiches (0,5 + 1 + 0,5 + 1 + 0,5 + 1 + 0,5 + 0,5 + 1 + 0,5) | 7 h |
| Socle commun | 7 h |
| Recette allégée (3 rôles, réponses comparées, collisions) | 3 h |
| **Total** | **17 h** (au lieu de 25 h) |

Elles couvrent les 5 familles, montrent 3 réponses différentes selon le rôle (2 et 18), la réponse neutre (1, 13) et un argument RGPD (19). Ordre de coupe si le temps manque : permissions 20, puis 14, 16, 12, 6 ; ensuite les ●●.

## 6. Scénario de démonstration de 90 secondes

Jamais de changement de compte : on utilise le changement de vue (RH puis vue Collaborateur) pour gagner du temps.

| Temps | Qui | Question | Ce que le jury voit |
|---|---|---|---|
| 0:00 à 0:15 | Collaborateur | « Comment poser un congé ? » (9) | 4 étapes, clic sur le lien : le formulaire s'ouvre |
| 0:15 à 0:30 | Collaborateur | « Comment sont comptés les jours d'absence ? » (11) | L'exemple de 9 jours, qui colle au scénario 5.5 |
| 0:30 à 0:45 | Collaborateur | « Où créer une offre ? » (1) | Réponse neutre : « Je n'ai pas cette information pour toi. », identique pour toute fiche hors rôle (une question inconnue répond « Je n'ai pas compris… » avec la liste d'aide) |
| 0:45 à 1:00 | RH | « Où créer une offre ? » (1) puis « Comment avancer un candidat ? » (13) | Lien direct vers la création, puis les colonnes du Kanban |
| 1:00 à 1:15 | RH, vue Collaborateur | « Que peut faire un manager ? » (18) | Réponse courte, adaptée à la vue, droits plafonnés |
| 1:15 à 1:30 | Tous | « Qui voit mes absences ? » (19) | « Absent(e) », jamais le type : phrase de conclusion « Jules explique, il ne lit aucune donnée et n'utilise pas d'IA » |

## 7. Les 3 pièges techniques à traiter avant d'écrire les fiches

1. **Égalité de score et mots-clés partagés.** À égalité de radicaux, l'intention de données déjà en place gagne : « Où créer une offre d'emploi ? » listerait des offres, « Comment est calculée la 9-box ? » listerait des personnes. À faire : groupes d'au moins 2 radicaux pour les fiches, règle « la fiche gagne à égalité », test automatique « chaque question exemple retrouve **sa** fiche » et « chaque question existante retrouve son intention ».
2. **Réponse neutre strictement identique.** Hors rôle ou hors vue, la réponse (texte, statut, forme) doit être la même que pour une question inconnue, sans variation de lien ni de message. Les fiches ne doivent pas non plus gonfler la liste d'aide `exemplesPour` d'une personne avec des rubriques qu'elle ne voit pas, et les liens doivent être contrôlés contre son menu réel (`navigation.ts`) et non copiés en dur (ex. Statistiques, Agenda, onglets de /entretiens).
3. **Textes qui dérivent des règles.** Toutes les RG-GTA sont encore « Proposée » et les noms d'onglets ou de statuts (2, 16) doivent correspondre au code. À faire : validation de l'équipe avant publication, un test qui vérifie que chaque source citée existe dans `docs/`, et une relecture rh-metier de l'exemple chiffré (fiche 11).

## 8. Arbitrages pour l'équipe

1. Retenir 20 fiches (25 h) ou 10 fiches (17 h) ?
2. Réponse neutre pour un manager sur la fiche 1 (écrit ici) ou message d'information (V2) ? Choix ici : neutre, plus simple et plus sûr.
3. Fiches 17 à 20 : à confronter à `matrice-droits.md` par rgpd-securite avant publication.
4. Hors lot, à décider plus tard : « Comment déclarer un arrêt ? », « Comment lancer une campagne ? », toute fiche 9-box.
