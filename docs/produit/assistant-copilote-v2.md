# Assistant RH « Copilote » : conception produit de la V2

> product-owner, 19/11/2026. **Proposition de conception : aucun développement, aucun code.** Le périmètre V1 est gelé et le gel du 10/01/2027 reste entier : rien ci-dessous ne se développe avant la soutenance du 13/01/2027. Sources lues : `docs/produit/assistant-rh-architecture.md`, `src/lib/assistant/` (intentions, sources, service), `docs/rgpd/module-c-et-assistant.md` (conditions et CT-AST-01 à 15), `docs/produit/roadmap.md`, `docs/decisions.md` (D-075 à D-088), `docs/regles/` (gta, module-b-recrutement, module-c-entretiens, process-par-module), `src/components/coquille/navigation.ts`. Seule l'équipe tranche.
> Échelle de complexité : **S** = 1 à 2 h, **M** = 3 à 6 h, **L** = 7 à 12 h (rédaction de la fiche, tests, relecture métier ; hors socle commun, chiffré en section « Priorisation »).

---

## 1. Vision en 10 lignes

1. Aujourd'hui, Jules répond à **8 questions sur les données** de la personne (solde, offres, entretiens, objectifs, talents, campagnes). C'est utile mais étroit.
2. Demain, Jules est un **copilote** : il dit **où aller**, **comment faire**, **pourquoi ça bloque**, et **ce qu'il faut faire ensuite**.
3. Il reste **sans IA** : une liste fermée de fiches écrites par l'équipe, tirées des règles déjà validées (RG-GTA, RG-REC, RG-ENT) et des décisions.
4. Chaque réponse tient en **3 phrases au plus**, avec **un lien direct** vers l'écran concerné.
5. Chaque réponse est **adaptée au rôle et à la vue** : le même mot donne trois réponses différentes, jamais plus que ce que la personne voit déjà.
6. Jules **n'écrit jamais** : il ouvre la bonne page, parfois déjà préremplie ; c'est l'utilisateur qui confirme **sur l'écran concerné**.
7. Pas de nouvel écran : tout vit dans la page « Pose ta question à Jules » (`/assistant`) et dans les cartes et écrans vides où Jules intervient déjà.
8. Pas de chat flottant, pas de bulle dans le menu ni dans les zones de travail (D-075, D-080).
9. Objectif utilisateur : **un clic de moins par parcours** et **zéro appel au service RH** pour une question de règle.
10. Objectif soutenance : montrer un produit qui **s'explique lui-même**, avec des droits qui tiennent même face à un assistant bavard.

## 2. Les 5 rôles du copilote

| # | Rôle | Il répond à | Exemple | État |
|---|---|---|---|---|
| 1 | **Assistant de données** | « Combien ? Quels ? » sur MES données ou ma ligne | « Combien de jours de congés me reste-t-il ? » | Existe (8 intentions) |
| 2 | **Guide de navigation** | « Où ? » | « Où créer une offre ? » | Nouveau |
| 3 | **Guide de processus** | « Comment ? Que signifie ? Comment est-ce calculé ? » | « Comment poser un congé ? » | Nouveau |
| 4 | **Accompagnateur** | « Pourquoi ça bloque ? » et « Et maintenant ? » | « Pourquoi ma demande est refusée ? » | Nouveau |
| 5 | **Guide d'adoption** | « Par quoi je commence ? Qu'est-ce que je peux faire ? » | « Que sais-tu faire ? » (déjà là), découverte par rôle | Partiel |

## 3. Architecture cible (extension de `src/lib/assistant/`)

**Principe : on ne change pas le circuit de contrôles, on ajoute des types de réponses.** Le service garde l'ordre actuel : texte valide, limite de débit, sujets interdits, reconnaissance de l'intention, **rôle et vue avant toute lecture**, réponse, journal.

| Brique | Ce que c'est | Nouveauté |
|---|---|---|
| **Catalogue de connaissances par module** | Un dossier de fiches fixes : navigation, GTA, recrutement, talent et performance, rôles, écrans. Versionné avec le code, relu comme le code. | Nouveau |
| **Une fiche** | Identifiant, module, questions exemples, mots-clés, **rôles et vues autorisés**, texte court **par rôle**, pas-à-pas (5 étapes au plus), **lien par rôle**, **sources documentaires** (ex. RG-GTA-72, D-080), date de dernière relecture, statut de la source (validée ou non). | Nouveau |
| **Types d'intention** | Aujourd'hui : « donnée ». Demain : **donnée**, **navigation**, **processus**, **diagnostic** (lit une donnée de la personne elle-même), **aide d'écran**. | Étendu |
| **Liens** | Chaque lien est choisi dans la même liste que le menu (`navigation.ts`) : un lien vers une rubrique que la personne ne voit pas **n'est jamais proposé**. | Réutilise l'existant |
| **Diagnostics** | Appellent les services déjà contrôlés (`mesAbsences`, `listeEntretiens`…), jamais la base. Même règle qu'aujourd'hui : sans service, pas de réponse. | Réutilise l'existant |
| **Tests de cohérence automatiques** | (a) chaque fiche cite une règle qui existe dans `docs/` ; (b) chaque lien existe et est ouvert aux rôles de la fiche ; (c) aucune fiche ne contient un nom de personne ni un mot interdit ; (d) **chaque question exemple retrouve sa propre fiche** (pas de collision entre fiches) ; (e) une fiche non relue depuis 90 jours est signalée. | Nouveau |
| **Journal** | Code de la fiche ou de l'intention, famille, rôle, vue, résultat, date. **Jamais le texte tapé ni la réponse.** | Étendu d'une colonne |

Pourquoi pas une base de données ni un écran d'administration des fiches : un écran de plus, un risque d'injection, et une connaissance modifiable sans relecture. En code, chaque changement passe par la relecture de l'équipe.

## 4. Principes de sécurité (non négociables)

1. **Mêmes contrôles que l'existant** : identité, rôle, statut et vue relus côté serveur ; le navigateur n'envoie que le texte (200 caractères).
2. **Une fiche ne contient aucune donnée personnelle** : règles générales seulement. Une donnée personnelle ne vient que d'un service existant, et **uniquement la sienne**.
3. **Réponse neutre** (« Je n'ai pas cette information pour toi. ») pour tout ce qui est hors rôle, hors vue ou hors périmètre, **identique** à une donnée absente.
4. **Rubrique jamais visible par un profil = réponse neutre**, pas une explication. Exemple : un collaborateur qui demande comment fonctionne la 9-box reçoit la réponse neutre.
5. **Aucune personne nommée** : toute question qui désigne une autre personne reçoit la réponse neutre (règle actuelle conservée). Pas de « pourquoi Jean n'est pas dans la campagne ».
6. **Sujets interdits conservés** : salaire, naissance, motif d'absence ou de maladie, 9-box et potentiel d'un collaborateur (jamais pour soi-même). Une seule exception à arbitrer : la fiche de règle « comment déclarer un arrêt » (voir 2.5).
7. **Aucune écriture** : le copilote ne pose, ne valide, ne refuse, ne déplace, ne lance rien. Il ouvre une page ; la confirmation se fait sur l'écran concerné.
8. **Le copilote ne confirme jamais l'existence d'une donnée** qu'il ne montrerait pas (une offre en brouillon, un candidat, un entretien d'autrui).
9. **Mémoire locale limitée** (D-100, D-101) : seuls sont conservés, dans le navigateur de la personne et nulle part ailleurs, le fil de l'onglet (questions et réponses de fiches à texte fixe) et 10 questions récentes **sous forme de codes**, 30 jours au plus, effaçables (« Tout effacer »). Jamais le texte tapé, jamais une réponse de donnée, jamais une fiche sensible, jamais de copie sur le serveur. Le serveur décide de ce qui est conservable. Le journal serveur ne reçoit toujours aucun texte libre.
10. **Limite de débit** conservée (60 par minute et par personne) ; pas de seuil d'effectif (consigne du coordinateur, D-084).
11. **Une règle non validée n'est pas enseignée** : une fiche dont la source est « Proposée » et non appliquée par le code n'est pas publiée.

## 5. Notation /50 des grandes familles

Grille : clics, simplicité, valeur utilisateur, CDC, RGPD, mobile, cohérence Jules, cohérence produit, modernité, impact soutenance (chacune /5). CDC : l'assistant est hors CDC (roadmap, D-075) ; il ne le contredit pas, d'où 3 ou 4.

| Famille | Clics | Simpl. | Valeur | CDC | RGPD | Mobile | Jules | Produit | Mod. | Soutenance | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A. Données (existant étendu) | 4 | 4 | 4 | 3 | 4 | 4 | 5 | 4 | 4 | 5 | **41** |
| B. Navigation (« où ? ») | 5 | 5 | 4 | 3 | 5 | 4 | 5 | 5 | 4 | 4 | **44** |
| C. Processus (« comment ? ») | 4 | 4 | 5 | 4 | 5 | 4 | 5 | 4 | 4 | 5 | **44** |
| D. Diagnostic (« pourquoi ça bloque ? ») | 4 | 3 | 5 | 3 | 3 | 4 | 5 | 4 | 4 | 5 | **40** |
| E. Rôles et permissions | 3 | 4 | 5 | 4 | 3 | 4 | 4 | 4 | 3 | 4 | **38** |
| F. Aide contextuelle par écran | 4 | 4 | 4 | 3 | 5 | 5 | 5 | 4 | 3 | 4 | **41** |
| G. Liens directs et actions guidées | 5 | 4 | 4 | 3 | 4 | 4 | 5 | 4 | 4 | 4 | **41** |

À retenir : **B et C (44/50)** sont les plus rentables et les plus sûres. **E (38/50)** est la plus risquée (elle parle de droits) : elle n'est acceptable que sous le principe 4. **D (40/50)** perd sur le RGPD parce qu'elle lit une donnée personnelle (la sienne seulement).

---

## 6. Les sept sections

### 6.1 Navigation

Menu réel : Accueil, Absences (« Mes absences » pour un collaborateur), Recrutement, Entretiens, Collaborateurs (« Équipe » pour un manager), Imports (RH seul) ; « Moi » via le bloc nom et rôle de l'en-tête.

| Question utilisateur | Réponse attendue | Lien ou redirection | Données nécessaires | Risques de sécurité | Complexité |
|---|---|---|---|---|---|
| **Où créer une offre ?** | RH : « Recrutement, puis Nouvelle offre. L'offre démarre en brouillon, tu la publies ensuite. » Manager ou collaborateur : « La création d'offres est réservée au service RH. Tu peux voir les offres publiées dans Recrutement. » | RH : `/recrutement/offres/nouvelle` ; autres : `/recrutement` | Rôle, vue | Ne pas proposer le lien de création à un non-RH | S 1 h |
| **Où retrouver un entretien ?** | Collaborateur : « Entretiens, onglet Mon entretien. » Manager : « Entretiens, onglets À réaliser ou Mon équipe. » RH : « Entretiens, onglet Campagnes (suivi) ou À réaliser. » | `/entretiens` avec l'onglet du rôle | Rôle, vue (liste d'onglets déjà calculée par `ongletsDisponibles`) | Ne jamais citer un onglet absent pour la personne | S 2 h |
| **Où consulter mes objectifs ?** | « Entretiens, Mon entretien : tes objectifs sont ceux de ton dernier entretien annuel signé. S'il n'y en a pas encore : Aucun objectif fixé. » | `/entretiens` | Rôle, vue | Aucun (fiche fixe) ; ne pas dire si la personne a des objectifs | S 1 h |
| **Où modifier les informations d'un collaborateur ?** | RH : « La fiche est en lecture seule : les informations viennent du fichier. Corrige le fichier puis réimporte-le (Imports), ou traite les lignes à corriger dans Imports, À traiter. » Autres : « Les informations de la fiche sont tenues par le service RH. » | RH : `/imports` ; autres : `/moi` | Rôle, vue | Réponse honnête (pas d'édition manuelle, module D hors périmètre) ; ne dit pas pour qui | S 2 h |
| Où valider les demandes d'absence de mon équipe ? | « Absences, Demandes à valider. » | `/absences/a-valider` (manager, RH) | Rôle, vue | Collaborateur : réponse neutre | S 1 h |
| Où voir qui est absent cette semaine ? | « Dans l'Agenda : tu y vois « Absent(e) », sans le type d'absence. » | `/agenda` | Rôle, vue | Ne dit jamais qui, ni pourquoi | S 1 h |
| Où voir mon équipe ? | Manager : « Équipe : toute ta ligne hiérarchique. » RH : « Collaborateurs : toute l'entreprise. » Collaborateur : « Ta fiche est dans Moi. » | `/collaborateurs` ou `/moi` | Rôle, vue | Aucune liste de noms dans la réponse | S 1 h |
| Où importer le fichier des collaborateurs ? | RH : « Imports, onglet Importer. Les lignes à corriger sont dans À traiter. » Autres : réponse neutre. | `/imports` | Rôle, vue | Ne pas révéler l'existence de l'import à un non-RH | S 1 h |
| Où voir le calendrier des entretiens de recrutement ? | « Recrutement, Calendrier. Les entretiens des 7 prochains jours sont rappelés. » RH et manager rattaché seulement. | `/recrutement/calendrier` | Rôle, vue | Aucun entretien ni candidat cité | S 1 h |
| Où voir les statistiques de recrutement ? | RH : « Recrutement, Statistiques. » Autres : réponse neutre. | `/recrutement/statistiques` | Rôle, vue | Aucun chiffre dans la réponse | S 1 h |
| Où retrouver les demandes que j'ai traitées ? | « Absences, Mes décisions. » | `/absences/mes-decisions` | Rôle, vue | Aucun | S 1 h |
| Où trouver ma fiche et mon solde ? | « Clique sur ton nom en haut : c'est ta fiche. Ton solde est dans Absences. » | `/moi`, `/absences` | Rôle, vue | Aucun | S 1 h |

### 6.2 Processus GTA (absences et congés)

Sources : RG-GTA-50 à 87, D-080 (valideur affiché), D-051 (« Absent(e) »). Les règles GTA sont annoncées « Proposée » dans `gta.md` : à marquer validées avant publication (principe 11).

| Question utilisateur | Réponse attendue | Lien ou redirection | Données nécessaires | Risques de sécurité | Complexité |
|---|---|---|---|---|---|
| **Comment poser un congé ?** | 4 étapes : « 1. Absences, Nouvelle demande. 2. Choisis le type et les dates (demi-journée possible au premier et dernier jour). 3. Vérifie la durée en jours ouvrés et ton solde après validation. 4. Envoie, ou enregistre en brouillon. Ton solde ne bouge qu'à la validation. » | `/absences/nouvelle` | Rôle, vue | Aucune écriture ; RH et manager posent depuis leur propre vue | S 2 h |
| **Qui valide mon absence ?** | Règle : « Ton manager direct s'il est actif ; sinon le premier manager actif au-dessus ; sinon le RH désigné pour ton service. » V2.1 : « Ta demande du 21/12 est chez Prénom Nom (manager). » Pour une absence « Maladie » : « Envoyée au service RH » sans nom (D-080). | `/absences` | Règle : aucune. Nom : `mesAbsences` (ses demandes) | Ne jamais nommer le valideur d'une Maladie ; ne parler que de SES demandes | S 2 h (règle) + M 4 h (nom, V2.1) |
| **Pourquoi ma demande est refusée ?** | Selon sa demande : « Refusée par ton valideur : motif « Solde insuffisant » » (motif de la liste, jamais le commentaire libre) ; ou blocage à l'envoi : chevauchement, date passée, type non prévu pour ton contrat, hors période de contrat. Si Maladie : « Un arrêt ne peut pas être refusé. » | `/absences/demande/[id]` de la demande concernée | `mesAbsences` (statut, motif de liste) | Lit seulement les demandes de la personne ; pas de commentaire libre ; aucune autre personne | M 6 h |
| **Quelle différence entre les types d'absence ?** | « CP et RTT déduisent ton solde. Maladie, Absence non rémunérée et Autre ne déduisent rien. Une maladie se prend en compte, elle ne se refuse pas. Freelances et stagiaires : type Autre seulement. » | `/absences/nouvelle` | Aucune (fiche fixe) | Ne donne aucune information médicale ; même texte pour tous | S 2 h |
| Comment déclarer un arrêt ? (à arbitrer, 2.5) | « Choisis le type Maladie. Rien n'est déduit. Envoie ton arrêt au service RH sous 48 h et n'écris aucune information médicale dans le commentaire. » | `/absences/nouvelle` | Aucune | Le mot « arrêt » est dans la liste des sujets interdits : exception limitée à cette fiche, sans lecture de donnée | S 2 h |
| Comment annuler une absence ? | « En attente : à tout moment. Validée : avant son début, ton solde est recrédité. Déjà commencée : contacte le service RH. » | `/absences` | Aucune | Aucune écriture | S 1 h |
| Comment sont comptés les jours ? | « En jours ouvrés : lundi au vendredi, sans les 11 jours fériés. Exemple : du 21/12/2026 au 04/01/2027, 9 jours. » | `/absences/nouvelle` | Aucune | Aucun | S 1 h |
| Et si mon solde est insuffisant ? | « Tu as une alerte à l'envoi, mais tu peux envoyer. À la validation, un solde insuffisant bloque. » | `/absences/nouvelle` | Aucune | Aucun | S 1 h |
| Comment valider ou refuser une demande ? | Manager ou RH : « Absences, Demandes à valider. Refuser demande un motif. Tu ne vois jamais tes propres demandes ici. » | `/absences/a-valider` | Rôle, vue | Collaborateur : neutre ; ne cite aucune demande | S 2 h |
| Comment déléguer mes validations ? | RH désigné : « Une délégation à la fois, avec dates de début et de fin ; tu peux la révoquer. » Autres : neutre. | `/absences/delegation` | Rôle, vue | Ne révèle pas qui est désigné pour quel service | S 1 h |
| Combien de demandes ai-je à traiter ? | « Tu as 3 demandes à valider. » | `/absences/a-valider` | `demandesAValider` (déjà prévu) | Nombre seulement, aucun nom ni type | M 3 h |

### 6.3 Processus Recrutement

Sources : RG-REC-01 à 48 (module validé, D-081), droits : synthèse de `module-b-recrutement.md`.

| Question utilisateur | Réponse attendue | Lien ou redirection | Données nécessaires | Risques de sécurité | Complexité |
|---|---|---|---|---|---|
| **Comment ouvrir un poste ?** | RH : « Recrutement, Nouvelle offre : intitulé, service, contrat, niveau, dates, description, manager rattaché (actif). L'offre est en brouillon ; tu la publies quand elle est prête. » Manager : « Demande au service RH ; tu pourras suivre les candidatures de ton offre. » | RH : `/recrutement/offres/nouvelle` ; autres : `/recrutement` | Rôle, vue | Collaborateur : ne mentionne pas les candidatures | S 2 h |
| **Comment avancer un candidat ?** | « Dans le Kanban de l'offre, d'une colonne à la fois : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré. Refus possible depuis toute colonne, avec un motif. « Offre envoyée » et « Intégré » sont réservés au service RH. » | `/recrutement` (puis l'offre) | Rôle, vue | Réponse neutre pour collaborateur et manager non rattaché | S 2 h |
| **Pourquoi un CV n'est pas visible ?** | « Le CV est facultatif. Un PDF (2 Mo au plus) ou un lien https. Seuls le service RH et le manager de l'offre l'ouvrent. Si tu n'es pas rattaché à l'offre, tu ne le vois pas, même si tu es le supérieur du manager. » | `/recrutement` | Rôle, vue | **Ne dit pas si un CV ou une candidature existe**, ni pour qui | M 3 h |
| **Qui peut consulter une candidature ?** | « Le service RH et le manager rattaché à l'offre. Les notes d'entretien : les mêmes. Ni les collaborateurs, ni les autres managers. » | `/recrutement` | Rôle, vue | Règle générale uniquement ; aucune offre ni candidat cités | S 1 h |
| Pourquoi je ne vois pas une offre ? | « Publiée : tout le monde la voit. Brouillon : service RH seulement. Pourvue ou annulée : service RH et manager rattaché. » | `/recrutement` | Rôle, vue | Ne confirme pas l'existence d'une offre précise | S 2 h |
| Comment refuser un candidat ? | « Choisis un motif dans la liste (obligatoire), ajoute si besoin une phrase objective. La fiche passe en lecture seule ; elle est conservée 2 ans. » | `/recrutement` | Rôle, vue | Aucun nom ; RH et manager rattaché seulement | S 1 h |
| Comment planifier un entretien de recrutement ? | « Dans la fiche du candidat : Planifier un entretien (type, date, heure, durée, personnes présentes). Tu es averti si une personne est absente ce jour-là, sans le type d'absence. » | `/recrutement/calendrier` | Rôle, vue | Ne dit jamais qui est absent ni pourquoi | S 2 h |
| Que se passe-t-il quand un candidat est « Intégré » ? | « La fiche d'onboarding est créée, l'offre passe en Pourvue, le RH peut créer le collaborateur. Tu exportes l'onboarding en PDF. » | `/recrutement` | Rôle, vue | RH et manager rattaché seulement | S 2 h |
| Comment est calculée la fin de période d'essai ? | « CDI seulement : 2 mois (Employé), 3 (TAM) ou 4 (Cadre) à partir de l'arrivée, moins un jour. CDD, stage, freelance : non calculée. » | `/recrutement` | Aucune | Aucun | S 1 h |
| Comment lire les statistiques de recrutement ? | « Délai moyen (publication à intégration), taux de conversion par étape, sources, recrutements par mois. » RH seul. | `/recrutement/statistiques` | Rôle, vue | Aucun chiffre dans la réponse | S 1 h |

### 6.4 Processus Talent et Performance

Sources : RG-ENT-01 à 20 (appliquées, D-084 et D-085 ; fiches « Proposée » à marquer validées).

| Question utilisateur | Réponse attendue | Lien ou redirection | Données nécessaires | Risques de sécurité | Complexité |
|---|---|---|---|---|---|
| **Comment lancer une campagne ?** | RH : « Entretiens, Campagnes : nom unique, type (annuel, parcours, mi-année), dates (clôture après le début), population. Lancer crée un entretien par personne, une seule fois. Freelances, stagiaires et inactifs sont exclus. » | `/entretiens?onglet=campagnes` | Rôle, vue | Manager et collaborateur : neutre | S 2 h |
| **Que signifie « Vu et pris connaissance » ?** | « Tu confirmes avoir lu ton entretien. Ce n'est pas un accord : tu peux ajouter tes commentaires. Ensuite seulement ton évaluateur finalise, et l'entretien devient Signé. » | `/entretiens` | Rôle, vue | Aucun | S 1 h |
| **Comment est calculée la 9-box ?** | RH et manager : « Performance = évaluation globale du dernier entretien annuel signé (faible, moyenne, forte). Potentiel = 1 à 3, saisi par le service RH. Il faut les deux pour être placé. » | `/entretiens?onglet=talents` | Rôle, vue | **Collaborateur : réponse neutre.** Aucune case ni potentiel dans la réponse ; manager sans sa propre case | S 2 h |
| **Pourquoi un collaborateur n'apparaît pas dans une campagne ?** | RH et manager : « Causes possibles : freelance, stagiaire, contrat échu, hors de la population choisie, ou arrivé après le lancement (la liste est figée). » **Sans dire laquelle s'applique à qui.** | `/entretiens` | Rôle, vue | Toute personne nommée : neutre ; sinon on révélerait son contrat ou son statut | S 2 h |
| Qui est mon évaluateur ? | « Ton manager direct s'il est actif, sinon le suivant, sinon le RH désigné. Pour ton entretien : Prénom Nom. » | `/entretiens` | `listeEntretiens` (le sien) | Seulement son propre entretien | M 4 h |
| Comment remplir l'entretien ? | Évaluateur : « 5 sections ; 3 à 5 objectifs dont la somme des poids fait exactement 100 % ; les contrôles se font à la soumission. » Collaborateur : « Tu remplis ton bilan et tes souhaits d'évolution. » | `/entretiens` | Rôle, vue | Réponse différente par rôle ; aucun contenu d'entretien | S 2 h |
| Que se passe-t-il quand l'entretien est signé ? | « Il n'est plus modifiable. Tu peux l'exporter en PDF. Les 3 derniers entretiens annuels signés forment l'historique. » | `/entretiens` | Rôle, vue | PDF sans potentiel ni case 9-box | S 1 h |
| Comment mettre à jour un objectif ? | « Choisis le statut (Non démarré, En cours, Atteint, Non atteint) et un commentaire. Le poids et l'intitulé ne changent plus. Chaque mise à jour est historisée. » | `/entretiens` | Rôle, vue | Qui peut modifier : à aligner sur le code (revue C1 : évalué et évaluateur seulement) | S 1 h |
| Qui saisit le potentiel ? | RH et manager : « Le service RH seul, de 1 à 3, jamais pour soi-même. » | `/entretiens?onglet=talents` | Rôle, vue | Collaborateur : neutre | S 1 h |
| Que veulent dire Brouillon, En cours, Soumis, Signé ? | « Brouillon : rien saisi. En cours : saisie commencée. Soumis : prêt à lire. Signé : lu et finalisé, figé. » | `/entretiens` | Aucune | Aucun | S 1 h |

### 6.5 Rôles et permissions

**Règle de rédaction : chaque réponse est écrite pour le profil qui demande et ne décrit que ce qu'il voit déjà.** Pour tout ce qu'un profil ne voit jamais : réponse neutre.

| Question utilisateur | Réponse attendue | Lien ou redirection | Données nécessaires | Risques de sécurité | Complexité |
|---|---|---|---|---|---|
| **Pourquoi n'ai-je pas accès à cette information ?** | « Ce que tu vois dépend de ton rôle et de ta vue. Tu es Manager, en vue Collaborateur : repasse en vue Manager. » Sinon : « Pour une question précise, contacte le service RH. » | Changement de vue (en-tête) si pertinent | Rôle, vue | **Ne nomme jamais l'information refusée** ; ne devine pas la page | S 3 h |
| **Pourquoi je ne vois pas les talents ?** | RH ou manager en vue Collaborateur : « La vue Collaborateur masque les talents. Repasse en vue RH (ou Manager). » Manager en vue Manager : « Tu vois les talents de ta ligne, sans toi-même. » **Collaborateur : réponse neutre.** | `/entretiens?onglet=talents` si l'onglet existe pour lui | Rôle, vue | Ne confirme rien à un collaborateur | S 2 h |
| **Que peut faire un manager ?** | « Voir sa ligne hiérarchique (directs et indirects), valider les absences dont il est le valideur, conduire les entretiens dont il est l'évaluateur, suivre les offres qui lui sont rattachées. » Version courte pour un collaborateur. | `/collaborateurs` | Rôle, vue | Pas de détail talent ni candidats pour un collaborateur | S 2 h |
| **Quelles informations sont réservées au RH ?** | RH : liste (imports, création d'offres et de campagnes, statistiques de recrutement, tous les collaborateurs, données de paie et d'état civil). Autres : « Certaines données et actions d'administration sont réservées au service RH. » **Sans liste.** | Aucun (RH : menu) | Rôle, vue | Version non-RH volontairement vague ; mots interdits absents de la question | S 2 h |
| Pourquoi je ne peux pas valider ma propre demande ? | « Personne ne valide sa demande ni n'évalue son propre entretien : elle va au valideur suivant. » | `/absences` | Rôle, vue | Aucun | S 1 h |
| Pourquoi je ne vois pas tout mon équipe ? | Manager : « Tu vois ta ligne hiérarchique. Une personne hors de ta ligne, ou dont le contrat est échu, n'apparaît pas. » | `/collaborateurs` | Rôle, vue | Règle générale ; jamais « X est inactif » | S 2 h |
| À quoi sert la vue Collaborateur ? | « La vue plafonne tes droits : en vue Collaborateur, tu as ceux d'un collaborateur, même si tu es RH ou manager. C'est là que tu poses tes congés. » | En-tête (changement de vue) | Rôle, vue | Aucun | S 1 h |
| Pourquoi je ne vois pas les notes de mon entretien ? | Collaborateur : « Avant que ton entretien soit Soumis, tu vois seulement tes sections. Après, tu vois tout et tu peux commenter. » | `/entretiens` | Rôle, vue | Ne dit pas l'état réel de son entretien | S 1 h |
| Qui voit mes absences ? | « Ton manager et ton équipe voient seulement « Absent(e) », jamais le type. Le service RH traite les arrêts. » | `/agenda` | Rôle, vue | Aucun motif | S 1 h |
| Qui voit ma fiche ? | « Toi, les managers de ta ligne hiérarchique et le service RH. Les données de paie et d'état civil ne sont pas montrées aux managers. » | `/moi` | Rôle, vue | À confronter à la matrice des droits avant publication | S 1 h |

### 6.6 Aide contextuelle par écran

**Mécanisme proposé (un seul, pas de bulle)** : un petit lien « Une question sur cet écran ? » dans l'en-tête de la page, qui ouvre `/assistant` sur la fiche de l'écran (identifiant tiré d'une liste fermée, jamais du texte libre). Mécanisme commun : **M 5 h** (hors lignes ci-dessous). Les écrans vides gardent la carte Jules existante, avec la même fiche.

| Écran réel | Objectif utilisateur | Aide proposée | Bénéfice | Complexité |
|---|---|---|---|---|
| Accueil | Savoir par quoi commencer | « Ce que tu peux faire ici », 3 raccourcis par rôle | Adoption | S 1 h |
| Moi (fiche personnelle) | Vérifier ses informations | Qui voit quoi ; comment demander une correction | Confiance | S 1 h |
| Mes absences / Absences | Voir solde, à venir, brouillons, historique | Lire un solde (actuel, en attente, prévisionnel) | Moins de questions au RH | S 1 h |
| Nouvelle demande | Poser une absence | Pas-à-pas ; types ; jours ouvrés | Moins d'erreurs de saisie | S 1 h |
| Détail d'une demande | Suivre sa demande | Statuts ; annulation | Autonomie | S 1 h |
| Demandes à valider | Traiter les demandes | Qui je valide, motif de refus, Maladie | Décision plus rapide | S 1 h |
| Mes décisions | Retrouver ses décisions | À quoi sert l'écran | Clarté | S 1 h |
| Délégation (absences) | Déléguer pendant une absence | Règles de délégation | Continuité | S 1 h |
| Agenda | Voir l'équipe, exporter | « Absent(e) » seulement ; fichier .ics | Confiance, pas de fuite de motif | S 1 h |
| Collaborateurs / Équipe | Chercher une personne | Filtres ; périmètre ; statut Actif par défaut | Moins de clics | S 1 h |
| Fiche collaborateur | Lire une fiche | Champs masqués par défaut, bouton Afficher | Compréhension des droits | S 1 h |
| Imports (Importer, À traiter, Historique) | Importer et corriger | Format du fichier ; rejet ou incohérence | Moins d'imports ratés | S 2 h |
| Rapport d'import et correction | Corriger une ligne | Ce que je peux corriger, ce qui est masqué | Moins d'erreurs | S 1 h |
| Recrutement (liste des offres) | Voir les offres | Statuts, visibilité par rôle | Clarté | S 1 h |
| Nouvelle offre / Modifier | Créer une offre | Champs, manager rattaché, publication | Moins de blocages | S 1 h |
| Offre (Kanban, fiche candidat) | Faire avancer un candidat | Transitions, motif de refus, CV | Moins d'erreurs | S 2 h |
| Calendrier des entretiens | Planifier et rappeler | Rappel à 7 jours ; .ics | Clarté | S 1 h |
| Statistiques de recrutement | Lire les indicateurs | Définitions des 4 indicateurs | Crédibilité en démo | S 1 h |
| Onboarding | Suivre l'intégration | Qui coche quoi ; essai ; PDF ; créer le collaborateur | Moins d'oublis | S 1 h |
| Entretiens, Campagnes | Lancer et suivre | Création, lancement, retardataires | Autonomie RH | S 1 h |
| Entretiens, À réaliser et Mon équipe | Conduire les entretiens | Statuts, 100 % de poids, Finalisé | Moins de rejets à la soumission | S 1 h |
| Entretiens, Talents | Lire la grille | Axes, non positionnés, pas de case propre | Compréhension | S 1 h |
| Entretiens, Mon entretien | Remplir, lire, signer | Vu et pris connaissance ; objectifs ; PDF | Adoption collaborateur | S 1 h |
| Pose ta question à Jules | Savoir quoi demander | Liste de questions du rôle (existe) | Adoption | Existe |
| **Connexion** | Aucune | **Aucune aide** : pas de copilote avant authentification | Sécurité | — |

Total fiches d'écran : **23 h** ; avec le mécanisme : **28 h**.

### 6.7 Liens directs et actions guidées

**Règle : le copilote ne fait rien à la place de l'utilisateur.** Il ouvre, il préremplit ce qui n'est pas sensible, il suggère. L'utilisateur confirme sur l'écran concerné.

| Question utilisateur (type) | Réponse attendue | Lien ou redirection | Données nécessaires | Risques de sécurité | Complexité |
|---|---|---|---|---|---|
| **[Ouvre une page]** « Où… ? » (section 6.1) | Une phrase + un bouton vers l'écran. | Page cible | Rôle, vue | Lien filtré par le menu du rôle | S (inclus) |
| **[Ouvre une page]** « Je veux voir mes demandes à valider » | Nombre, puis lien. | `/absences/a-valider` | `demandesAValider` | Nombre seulement | M 3 h |
| **[Lance un processus]** « Je veux poser une RTT » | « Voici le formulaire, type RTT déjà choisi. Vérifie les dates puis envoie. » | `/absences/nouvelle?type=RTT` | Type pris dans une liste fermée, revalidé côté serveur et selon le contrat | Aucune écriture ; type refusé si non autorisé pour le contrat | M 4 h |
| **[Lance un processus]** « Je veux lancer une campagne » (RH) | « Ouvre Campagnes, puis Nouvelle campagne. » | `/entretiens?onglet=campagnes` | Rôle, vue | Ne crée rien | S 1 h |
| **[Lance un processus]** « Je veux créer le collaborateur » (RH) | « Ouvre l'onboarding du candidat intégré puis Créer le collaborateur. » | Onboarding de l'offre | Rôle, vue | Ne cite pas de candidat | S 2 h |
| **[Suggère la suite]** Après « Il te reste 13,4 j de CP » | Bouton « Poser un congé ». | `/absences/nouvelle` | Rôle, vue | Aucun | S 2 h |
| **[Suggère la suite]** Après « Candidats présélectionnés » (RH, manager) | Bouton « Planifier un entretien ». | `/recrutement/calendrier` | Rôle, vue | Aucun | S 2 h |
| **[Suggère la suite]** Après « Entretiens à réaliser » | Bouton « Ouvrir À réaliser ». | `/entretiens?onglet=a_realiser` | Rôle, vue | Aucun | S 1 h |
| **[Économise des clics]** « Que sais-tu faire ? » à la première visite | Carte de découverte en 3 questions utiles pour son rôle. | `/assistant` | Rôle, vue | Aucun | M 5 h |
| **[Économise des clics]** « Poser un congé du 21 au 23 décembre » | **Non recommandé** (voir 8) : analyser des dates écrites en langage libre. | — | — | Erreurs de dates ; analyse de texte | — |

Total section 7 : environ **19 h**.

---

## 7. Priorisation en 3 lots

Le socle commun (types de fiches, liens filtrés par le menu, journal, tests de cohérence, affichage du pas-à-pas dans `/assistant`) est chiffré une fois : **15 h**.

| Lot | Contenu | Heures | Dépendances |
|---|---|---|---|
| **V2.0 « Je sais où aller »** | Socle 15 h ; navigation (6.1) 14 h ; processus GTA statiques 14 h ; rôles et permissions (6.5) 16 h ; recette CT-AST élargie 8 h | **≈ 67 h** | Levée du gel (après le 13/01/2027) ; règles GTA marquées validées ; journal en table (migrations) ; décision sur l'arrêt maladie (arbitrage 1) |
| **V2.1 « Je comprends et je débloque »** | Recrutement (6.3) 17 h ; Talent et Performance statiques (6.4) 14 h ; diagnostics : nom du valideur 4 h, « pourquoi refusée » 6 h, demandes à valider 3 h, mon évaluateur 4 h ; recette 10 h | **≈ 58 h** | V2.0 livré ; vérifier que `mesAbsences` et `listeEntretiens` exposent motif de liste et nom d'évaluateur ; règles du module C confirmées par l'équipe |
| **V2.2 « Je suis guidé »** | Aide contextuelle (6.6) 28 h ; actions guidées (6.7) 19 h ; bouton « Cette réponse t'a aidé ? oui / non » (journal du code seulement) 4 h ; recette 8 h | **≈ 59 h** | V2.1 ; accord sur le lien d'aide dans l'en-tête (arbitrage 3) ; pages cibles qui lisent un paramètre d'adresse |

**Total ≈ 184 h** (environ 24 jours-personne). Chaque lot est livrable seul et utile seul. Si le temps manque, **s'arrêter après V2.0** : c'est lui qui apporte le plus (familles B et C, 44/50).

## 8. Ce qui n'est PAS recommandé

| À éviter | Pourquoi |
|---|---|
| IA générative, recherche sémantique, appel externe | Hors contrainte ; réponses invérifiables ; risque RGPD |
| Toute écriture depuis l'assistant (poser, valider, refuser, déplacer une carte, lancer une campagne), même avec un « oui » | Contourne l'écran de confirmation et les contrôles métier |
| Répondre sur une personne nommée (« pourquoi Jean n'a pas d'entretien ») | Révèle contrat, statut ou évaluation d'autrui |
| Analyser des dates ou des noms écrits en langage libre pour préremplir | Erreurs, ambiguïtés, fuite via le texte |
| Journal du texte tapé, historique côté serveur, mémoire de réponses de données | Données personnelles potentielles ; contraire à CT-AST-12 étendu (la mémoire locale limitée du principe 9 est autorisée, D-100) |
| Chat flottant, bulle sur chaque écran, Jules dans le menu | D-075 et D-080 : Jules n'est pas dans les zones de travail |
| Notifications ou relances envoyées par Jules | Hors périmètre ; les rappels existent déjà dans les cartes |
| Écran d'administration des fiches ou base éditable en ligne | Un écran de plus, aucune relecture |
| Conseil juridique ou RH au-delà des règles documentées | Les simplifications (jours ouvrés, fériés) sont assumées, pas généralisables |
| Copilote avant la connexion ou pour les candidats | Aucun contrôle d'identité possible |
| Réponses sur salaire, naissance, motif de maladie, 9-box ou potentiel individuel | Interdits pour tous (CT-AST-04, 07, 09) |
| Carte « Nouveauté de Jules », statistiques d'usage nominatives | Écartée en D-086 ; risque de profilage |
| Copier ou paraphraser les règles « Proposée » non appliquées | Principe 11 : on n'enseigne pas une règle qui n'existe pas |

## 9. Risques

| Risque | Gravité | Parade |
|---|---|---|
| **Réponses obsolètes** : une règle change, la fiche non | Haute | Champ « sources » obligatoire ; test qui échoue si la source n'existe plus ; **règle d'équipe : tout changement de RG-xx ou de décision s'accompagne de la fiche concernée** (case dans la liste de relecture de rh-metier) ; relecture trimestrielle |
| **Fuite de droits** : une fiche explique trop à un profil | Haute | Un texte **par rôle** ; relu par rgpd-securite ; nouveaux cas CT-AST-16 et suivants : même question posée par les 3 rôles, réponses comparées ; aucune fiche ne contient de nom ni de mot interdit (test automatique) |
| **Maintenance de la base de connaissances** (≈ 80 fiches) | Moyenne | Fiches courtes (3 phrases), rangées par module, un responsable par module ; pas de fiche sans source ; suppression plutôt que patch |
| **Mauvaise fiche reconnue** (mots-clés qui se chevauchent) | Moyenne | Test des questions exemples : chaque question retrouve sa fiche ; « la plus précise l'emporte » conservé ; en cas de doute, liste des questions possibles |
| **Règles non validées enseignées** (GTA « Proposée » dans `gta.md`) | Moyenne | Principe 11 ; statut de la source affiché dans le code ; l'équipe marque les règles validées |
| **Déduction par questions répétées** | Faible | Les fiches sont fixes ; les diagnostics ne donnent que le périmètre de la personne ; limite de débit conservée |
| **Surcharge de la soutenance** (assistant jugé hors CDC) | Faible | Le présenter comme limite maîtrisée et vision (L4), pas comme fonctionnalité ; V1 inchangée |
| **Mobile** : réponses trop longues | Faible | 3 phrases, 5 étapes, 1 lien ; test à 390 px |

## 10. Arbitrages demandés à l'équipe

1. **Arrêt maladie** : autoriser la seule fiche « Comment déclarer un arrêt ? » malgré la liste des sujets interdits (recommandé : oui, texte fixe, aucune lecture, aucune personne nommée) ou garder le refus neutre.
2. **Statut des règles** : confirmer que RG-GTA-50 à 87, RG-ENT-01 à 20 et RG-REC sont **validées ou appliquées par le code** ; sinon V2.0 se limite à la navigation.
3. **Lien « Une question sur cet écran ? »** dans l'en-tête des pages (recommandé : oui, sans bulle ; il ne contredit pas D-075 et D-080 car il ouvre la page de l'assistant).
4. **Objectifs** : `RG-ENT-15` laisse le manager de la ligne modifier le statut, la revue RGPD C1 demande évalué et évaluateur seulement : la fiche suivra le comportement réel du code.
5. **Calendrier** : rien avant la levée du gel (14/01/2027 au plus tôt) ; V2.0 d'abord, V2.1 et V2.2 selon la capacité.
