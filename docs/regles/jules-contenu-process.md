# Jules : contenu « PROCESS » (la règle de gestion en langage simple)

Auteur : rh-metier · 20/11/2026 · Chantier D-099 · Facette PROCESS des sujets J-GTA, J-REC, J-ENT de `docs/produit/jules-contenu-comment.md` (J-CONV et J-ID : hors champ).
Statut : **Proposée**, à valider par l'équipe. Rien n'est codé.

**Comment lire** : une fiche par identifiant. Le texte PROCESS suit les règles de `docs/regles/*.md` (relues une à une, rien d'inventé) ; il ne contient aucun identifiant de règle ni aucune donnée de santé, de potentiel ou de salaire individuel. L'identifiant de règle est donné **en fin de fiche** pour la traçabilité. « SANS RÈGLE » = aucune règle ne couvre le sujet. « Doute » = écart ou point à confirmer, repris dans la section finale.

**Décisions par défaut appliquées** (consigne du PO) : le vivier et la candidature interne existent dans le code, donc gardés ; le manager actuel n'est jamais prévenu par l'application d'une candidature interne.

---

## 1. GTA

**J-GTA-01 · Poser un congé**
PROCESS : Tu poses toujours tes propres congés, depuis la vue Collaborateur, même si tu es manager ou RH. L'application calcule la durée en jours ouvrés, t'alerte si ton solde est juste, mais ne touche pas à ton solde à l'envoi. Ta demande part chez un seul valideur (ton manager s'il est actif, sinon le premier manager actif au-dessus, sinon le RH désigné de ton service) et le solde n'est déduit qu'à sa validation.
Règles : RG-GTA-55, 65, 69, 72, 75, 98

**J-GTA-02 · Types d'absence**
PROCESS : Il existe cinq types : congés payés, RTT, maladie, absence non rémunérée et autre. Seuls les CP et les RTT font baisser un solde, et seulement à la validation. Un CDI, un CDD ou un alternant a les cinq types ; un freelance ou un stagiaire n'a que « Autre ». Un arrêt maladie ne se refuse jamais : il est pris en compte par le service RH.
Règles : RG-GTA-59, 60, 61, 64

**J-GTA-03 · Jours ouvrés**
PROCESS : On compte les jours du lundi au vendredi, sauf les 11 jours fériés légaux ; le week-end n'est jamais compté. C'est une simplification : la loi parle de jours ouvrables. Exemple : du 21/12/2026 au 04/01/2027, cela fait 9 jours. Une demande sans aucun jour ouvré est refusée, et les dates doivent rester entre le 01/01/2026 et le 31/12/2027.
Règles : RG-GTA-50, 51, 52, 55, 56, 58

**J-GTA-04 · Valider ou refuser une demande**
PROCESS : Chaque demande a un seul valideur : si ce n'est pas toi, tu la vois peut-être (ligne hiérarchique) mais tu ne peux pas la traiter. Tu ne vois jamais tes propres demandes dans ta liste. Un refus exige un motif ; une validation est refusée par l'application si le solde est insuffisant (aucun solde négatif n'est créé). Les arrêts maladie vont au RH désigné, pas au manager.
Règles : RG-GTA-72, 74, 75, 76, 86, 119

**J-GTA-05 · Voir mon solde**
PROCESS : Les soldes de CP et de RTT sont en jours ouvrés, au dixième de jour. Ils ne bougent que lors d'une validation (déduction) ou de l'annulation d'une absence validée (recrédit) : il n'y a pas d'acquisition mensuelle automatique. Un freelance ou un stagiaire n'a pas de solde (« Non applicable »). Si tu es manager ou RH, ton solde se lit en vue Collaborateur.
Règles : RG-GTA-27, 43, 50, 96

**J-GTA-06 · Demi-journée**
PROCESS : Tu peux poser une demi-journée seulement sur le premier et le dernier jour de la période (début l'après-midi, fin à midi). Pour un seul jour, tu choisis journée entière, matin ou après-midi. Une demi-journée vaut 0,5 jour, par exemple du jeudi 24/12/2026 après-midi au lundi 28/12/2026 = 1,5 jour. Une demi-journée au milieu d'une période n'existe pas : fais deux demandes.
Règles : RG-GTA-54, 55

**J-GTA-07 · Jours fériés**
PROCESS : Les 11 fêtes légales (dont Pâques, Ascension et Pentecôte, mobiles) ne sont jamais décomptées ; la liste est écrite en dur pour 2026-2027. Le lundi de Pentecôte est traité comme un férié ordinaire : la journée de solidarité n'est pas gérée. Un jour férié un week-end n'enlève rien, un « pont » est décompté, et les fériés propres à l'Alsace-Moselle ne sont pas gérés (simplification assumée).
Règles : RG-GTA-51, 52, 53, 56
Doute : le traitement du lundi de Pentecôte est encore « Proposée » (question QA-01).

**J-GTA-08 · Annuler une absence**
PROCESS : Une demande en attente s'annule à tout moment, sans effet sur le solde. Une absence validée s'annule jusqu'à la veille de son début ; le solde est alors recrédité exactement de ce qui avait été déduit. Une fois commencée, seul un RH peut l'annuler, avec un motif ; le manager ne le peut pas. L'annulation partielle n'existe pas : annule puis repose.
Règles : RG-GTA-77, 78, 79

**J-GTA-09 · Suivre l'état de ma demande**
PROCESS : Une demande passe par Brouillon, En attente, puis Validée, Refusée ou Annulée ; en cas de refus, le motif t'est montré. Si ton valideur change entre-temps (réimport, manager devenu inactif), la demande suit automatiquement le nouveau. Ton historique couvre les 12 derniers mois et les absences à venir. Une demande envoyée n'est plus modifiable : annule-la et refais-en une.
Règles : RG-GTA-65, 71, 76, 81, 84

**J-GTA-10 · Brouillon d'une demande**
PROCESS : Un brouillon n'est vu que par toi, n'envoie rien et ne touche pas ton solde. Il s'enregistre sans contrôle (sauf le format des dates), reste modifiable, envoyable ou supprimable sans trace. Il se conserve quand tu changes de vue. Si ses dates sont passées, l'envoi suit la règle du passé : refusé, sauf pour un arrêt.
Règles : RG-GTA-65, 67, 97

**J-GTA-11 · Mes décisions (demandes traitées)**
PROCESS : Dans l'onglet « Mes décisions », tu retrouves ce que tu as validé ou refusé, y compris ce que tu as traité par délégation, et les annulations faites ensuite par les collaborateurs. Chaque décision est tracée (date, auteur, solde avant et après, motif) dans un journal non modifiable.
Règles : RG-GTA-77, 80, 83, 96
Doute : le contenu détaillé de l'onglet n'est décrit que par recoupement (pas de règle dédiée).

**J-GTA-12 · Déléguer mes validations**
PROCESS : Seul un RH désigné pour un code service peut déléguer, depuis la vue RH, à un autre RH actif (le freelance 1015 est exclu). Tu fixes un début et une fin obligatoires ; une seule délégation à la fois, révocable. Pendant la période, le délégataire et toi pouvez traiter les demandes (le premier qui agit l'emporte) ; la délégation ne couvre que les absences et chaque décision est tracée « pour le compte de ». Les managers ne peuvent pas déléguer (limite documentée).
Règles : RG-GTA-80, 98

**J-GTA-13 · Agenda : qui est absent**
PROCESS : Seuls les managers (leur ligne hiérarchique) et les RH voient « Qui est absent cette semaine ? » sur leur tableau de bord. Seules les absences validées y figurent, sous la forme « Absent(e) » sans type, avec les dates ; tu peux naviguer par semaine, au plus 12 mois en arrière. Un collaborateur n'a ni agenda d'équipe ni vue sur ses collègues.
Règles : RG-GTA-85, 120, 136
Doute : le COMMENT dit « Tous » ; les règles réservent cette vue aux managers et aux RH.

**J-GTA-14 · Déclarer une absence sans solde**
PROCESS : « Absence non rémunérée » et « Autre » suivent le circuit normal (envoi, valideur, validation ou refus motivé) mais ne déduisent aucun solde et n'affichent aucune alerte de solde. « Autre » sert aussi aux congés spéciaux, sans compteur. Pour un freelance, « Autre » est une indisponibilité déclarée, validée d'office sans valideur. Aucun lien avec la paie n'est géré.
Règles : RG-GTA-59, 63, 64, 70

**J-GTA-15 · Importer le fichier des collaborateurs**
PROCESS : Seul un RH_ADMIN actif importe, après une fenêtre de confirmation. Le fichier entier est refusé s'il est illisible, trop gros (1 Mo, 5 000 lignes), s'il manque une colonne obligatoire ou s'il ne laisse aucun RH_ADMIN actif ; sinon encodage, séparateur et dates sont convertis automatiquement. Chaque ligne est ensuite importée, rejetée ou mise en incohérence. Un réimport met à jour par identifiant sans écraser les soldes ni rien supprimer ; le fichier remis donne 98 lignes importées et 2 rejetées (1038 et 1100).
Règles : RG-GTA-01, 02, 04, 05, 06, 10, 28, 38, 39

**J-GTA-16 · Lignes à corriger après l'import**
PROCESS : Trois cas. Une ligne rejetée (date invalide, e-mail en double…) se règle dans le fichier, puis réimport. Une ligne « en incohérence » (code service inconnu, manager inexistant…) est traitée par tout RH_ADMIN actif, qui corrige la colonne puis valide, ou rejette avec un motif ; il ne traite jamais sa propre ligne. Quelques avertissements seulement (5) se corrigent depuis le rapport.
Règles : RG-GTA-02, 31, 32, 33, 88, 89, 91
Doute : le COMMENT ne mentionne que « corrige le fichier puis réimporte-le ».

**J-GTA-17 · Trouver un collaborateur**
PROCESS : La recherche se fait par début de mot (nom, prénom, poste, identifiant) avec 2 caractères au minimum. Le RH cherche dans toute l'entreprise (actifs par défaut, case pour inclure les inactifs) ; le manager dans sa ligne hiérarchique et sa propre fiche, jamais d'inactif. Le collaborateur n'a pas de recherche. La liste est triée A→Z, 25 lignes par page, avec filtres par colonne.
Règles : RG-GTA-44, 45, 46, 100, 101

**J-GTA-18 · Ma fiche**
PROCESS : Chacun voit sa propre fiche, et le serveur n'envoie que les champs autorisés pour le rôle. Elle se lit en vue Collaborateur et ne se modifie pas dans l'application. Un collaborateur qui ouvre la fiche d'un autre reçoit un refus.
Règles : RG-GTA-47, 49, 96, 98

**J-GTA-19 · Corriger une information de fiche**
PROCESS : Il n'y a pas de modification libre de fiche : les données viennent du fichier RH, donc le collaborateur demande la correction au service RH. Le RH corrige le fichier puis réimporte. Seuls 5 avertissements d'import ouvrent une action « Corriger » (âge à l'embauche, date de fin de contrat, manager), jamais sur sa propre fiche ; le type de contrat n'est jamais modifiable ainsi.
Règles : RG-GTA-28, 88, 89, 91

**J-GTA-20 · Voir mon équipe**
PROCESS : Le manager voit toute sa ligne hiérarchique, directs et indirects (même à travers un manager inactif), plus sa propre fiche ; les inactifs n'apparaissent jamais. Le RH voit toute l'entreprise. Pour l'effectif, le tableau de bord part des personnes dont le manager est valideur, avec un filtre pour élargir à toute la ligne ; les collaborateurs sans manager remontent au premier manager actif.
Règles : RG-GTA-46, 96, 115, 116

**J-GTA-21 · Tableau de bord manager**
PROCESS : Au tableau de bord, tu as : les alertes, les demandes à valider (jamais les tiennes), qui est absent cette semaine, les jours d'absence du mois par personne et le solde moyen de l'équipe (freelances et stagiaires exclus, manager non compté). Tout est calculé par le serveur ; les blocs se recalculent après chaque décision. Un type d'absence n'y apparaît jamais.
Règles : RG-GTA-114, 118, 119, 120, 121, 122, 123, 126

**J-GTA-22 · Exporter une liste ou un PDF**
PROCESS : Les exports en Excel ou CSV existent sur une liste fermée : collaborateurs, absents de la semaine, jours d'absence du mois, demandes d'absence, candidats d'une offre, entretiens d'une campagne, plus les tableaux d'import pour le RH. Tu exportes ce qui est affiché, avec tes droits et ta vue, jamais salaire, date de naissance ni type d'absence ; le collaborateur n'a aucun export. Les PDF ne concernent que la fiche d'onboarding et l'entretien signé.
Règles : RG-GTA-104, 105, 106, RG-EXP-01, RG-REC-33, RG-ENT-10
Doute : liste exacte des exports à confirmer par l'équipe (voir §4).

**J-GTA-23 · Changer de vue**
PROCESS : Le sélecteur n'apparaît que si tu as au moins deux vues. Un manager a Manager et Collaborateur ; un RH a RH et Collaborateur, plus Manager seulement s'il a au moins un subordonné actif. On bascule sans nouvelle connexion, rien n'est mémorisé d'une session à l'autre et la vue active plafonne tes droits, côté serveur.
Règles : RG-GTA-95, 97, 98

**J-GTA-24 · Compteur « à valider »**
PROCESS : Le chiffre est exactement le nombre de demandes en attente dont tu es valideur ou délégataire. Il exclut tes propres demandes et ne compte pas les arrêts, qui vont au RH désigné. Il baisse de 1 dès que tu valides ou refuses.
Règles : RG-GTA-118, 119

**J-GTA-25 · Absence d'un collègue qui chevauche la mienne**
PROCESS : SANS RÈGLE. Le seul contrôle de chevauchement porte sur tes propres absences (en attente ou validées), et il bloque l'envoi. Aucune règle ne prévient d'une absence simultanée d'un collègue lors d'une demande d'absence ; l'alerte « collègue absent » n'existe que pour l'interlocuteur d'un entretien de recrutement.
Règles : RG-GTA-68 (chevauchement personnel), RG-REC-24
Doute : le COMMENT annonce un message qui n'existe dans aucune règle.

**J-GTA-26 · Qui voit mes absences**
PROCESS : Ton valideur voit ta demande pour la traiter ; le RH voit tes demandes et le journal. Les managers de ta ligne et les RH voient seulement « Absent(e) » avec les dates, jamais le type, le commentaire ni le valideur, et seulement une fois l'absence validée. Les collègues sans fonction de manager ne voient rien.
Règles : RG-GTA-70, 72, 83, 85, 136
Doute : le COMMENT dit « ton équipe voit Absent(e) dans l'Agenda » ; aucun agenda d'équipe pour un collaborateur.

---

## 2. Recrutement

**J-REC-01 · Créer une offre**
PROCESS : Seul le RH crée, modifie, publie et annule une offre ; le manager exprime son besoin au RH hors application. Une offre se crée en brouillon avec le seul intitulé obligatoire ; pour la publier il faut tous les champs (service parmi les 9 codes, contrat, niveau de classification parmi 9, clôture, description, profil, compétences) et un manager rattaché actif. Une offre n'est jamais supprimée : elle est annulée.
Règles : RG-REC-01, 05, 06

**J-REC-02 · Publier une offre**
PROCESS : Le RH publie un brouillon complet ; la date de publication est inscrite par l'application, non modifiable, et part le délai de recrutement. Une publiée ne revient jamais en brouillon. Les offres publiées sont visibles de tous, le brouillon du seul RH. Si la clôture est dépassée, l'offre reste publiée avec un badge « Clôture dépassée ».
Règles : RG-REC-02, 03, 07

**J-REC-03 · Avancer un candidat (Kanban)**
PROCESS : Le RH et le manager rattaché font avancer une carte d'une colonne à la fois : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré. Un saut est refusé, un recul d'une colonne est permis et tracé, et entrer en « Entretien planifié » exige un entretien planifié. Un refus est possible depuis toute colonne active avec un motif obligatoire. « Offre envoyée » et « Intégré » sont réservés au RH ; Refusé et Intégré sont définitifs.
Règles : RG-REC-11, 12, 13, 14, 25

**J-REC-04 · Lire le Kanban (colonnes)**
PROCESS : Il y a six colonnes fixes, de gauche à droite : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré, et Refusé. Chaque carte montre nom, prénom, date de candidature et source, sans note ni score. L'en-tête donne le nombre de cartes (« n sur m » quand un filtre est actif), les plus anciennes sont en haut.
Règles : RG-REC-09, 27, FIL-07

**J-REC-05 · Ajouter un candidat**
PROCESS : Le RH et le manager rattaché saisissent un candidat sur une offre publiée ; il arrive en « Nouveau », la date de candidature ne peut être ni future ni antérieure à la publication. Le CV est facultatif (PDF de 2 Mo au plus ou lien https). Deux candidatures avec le même e-mail sur la même offre sont refusées, et seules des personnes fictives sont saisies. Le candidat n'a pas de compte.
Règles : RG-REC-10, 16, 17, 18

**J-REC-06 · Consulter une candidature**
PROCESS : La fiche s'ouvre en panneau avec identité, CV, compétences, notes et historique. Seuls le RH et le manager rattaché la voient (la ligne hiérarchique du manager n'y donne pas accès). Elle affiche aussi la date de fin de conservation et un comparatif de compétences avec le poste de référence, sans score ni classement.
Règles : RG-REC-08, 14, 17, 19, 20, 21

**J-REC-07 · Refuser un candidat**
PROCESS : Le refus exige un motif choisi dans une liste fermée, avec un commentaire facultatif de 255 caractères qui doit rester objectif. Sans motif, le serveur refuse. La carte devient en lecture seule et part alors la durée de conservation de 2 ans. Tout est tracé dans l'historique.
Règles : RG-REC-13, 14, 21

**J-REC-08 · Planifier un entretien de recrutement**
PROCESS : Depuis la fiche d'un candidat en colonne active, tu choisis le type (téléphone, visio, présentiel), la date, l'heure, la durée (15 à 240 minutes par pas de 15) et 1 à 5 interlocuteurs parmi les collaborateurs actifs. L'instant doit être dans le futur ; un week-end ou un férié donne seulement un avertissement. Si un interlocuteur est absent ce jour-là, tu es averti sans savoir pourquoi. Aucun droit n'est donné à l'interlocuteur.
Règles : RG-REC-23, 24, 25

**J-REC-09 · Noter un entretien de recrutement**
PROCESS : Tu ajoutes une note horodatée (2 000 caractères au plus) ; elle ne se modifie pas et ne se supprime pas, une correction passe par une nouvelle note. Seuls le RH et le manager rattaché la lisent. L'application ne génère aucune note chiffrée ni décision. Plus de note possible sur un candidat refusé ou intégré.
Règles : RG-REC-20, 25, 27

**J-REC-10 · Calendrier des entretiens**
PROCESS : Le calendrier a une vue semaine et une vue mois, avec les entretiens planifiés et réalisés (les annulés sont masqués). Le RH voit tout, le manager seulement ses offres, le collaborateur rien. Le rappel du tableau de bord couvre les 7 prochains jours, aujourd'hui compris, et n'affiche rien s'il est vide.
Règles : RG-REC-26

**J-REC-11 · Offre envoyée et Intégré (réservés RH)**
PROCESS : Passer en « Offre envoyée » et en « Intégré » engage l'entreprise, donc seul le RH le fait, et « Intégré » uniquement depuis « Offre envoyée » avec la date d'arrivée. Le manager qui veut proposer l'embauche prévient le RH hors application. Intégré est définitif : l'offre passe aussitôt en Pourvue et la fiche d'onboarding est créée.
Règles : RG-REC-12, 28, 29

**J-REC-12 · Onboarding d'un candidat intégré**
PROCESS : Au passage en « Intégré », l'application crée une fiche d'onboarding avec six tâches fixes : accueil RH, matériel, accès informatiques, présentation de l'équipe, formation d'intégration, fin de période d'essai. Le RH coche l'accueil RH ; le manager rattaché coche les autres (le RH peut les cocher aussi) ; chaque case garde date et auteur. L'avancement est en pourcentage ; la fin de période d'essai est calculée pour un CDI seulement (2, 3 ou 4 mois selon Employé, TAM ou Cadre, durée maximale légale), sans renouvellement.
Règles : RG-REC-30, 31, 32

**J-REC-13 · Exporter l'onboarding en PDF**
PROCESS : Le RH et le manager rattaché exportent la fiche en PDF, généré par le serveur, au modèle « document officiel » sans Jules, avec la mention « Document fictif ». Il reflète l'état au moment de l'export et ne contient ni e-mail, ni téléphone, ni CV, ni notes. Chaque export est tracé.
Règles : RG-REC-33, 40

**J-REC-14 · Créer le collaborateur après intégration**
PROCESS : Passer en « Intégré » ne crée pas le collaborateur. Le RH, et lui seul, clique ensuite sur « Créer le collaborateur » dans la fiche d'onboarding, remplit et valide un formulaire (identifiant attribué, contrôles de saisie) ; rien n'est automatique. Le CSV reste la voie de chargement en masse, et un candidat interne n'est jamais recréé.
Règles : RG-REC-34, 42, 43, 44, 45, RG-INT-13
Doute : le COMMENT renvoie au fichier RH (Imports) ; les règles prévoient le bouton dans l'onboarding.

**J-REC-15 · Vivier de candidats**
PROCESS : Le vivier est réservé au RH en vue RH ; manager et collaborateur n'y ont aucun accès. On y ajoute seulement une carte refusée (jamais en colonne active ni intégrée), avec le consentement du candidat enregistré, et 1 à 3 étiquettes dont au moins un domaine. La fiche expire 2 ans après le consentement, avec un rappel 30 jours avant, un renouvellement volontaire et une purge visible ; le retrait du consentement est possible.
Règles : RG-VIV-02, 03, 04, 05, 06, 09, 10, 11, 12
Doute : le COMMENT parle de « Garder dans le vivier » ; l'action prévue s'appelle « Ajouter au vivier » et exige un consentement.

**J-REC-16 · Candidature interne**
PROCESS : Un collaborateur actif en CDI, CDD ou alternance postule depuis la vue Collaborateur à une offre publiée dont la clôture n'est pas dépassée ; RH, freelance et stagiaire ne peuvent pas. Il envoie un court message, un CV facultatif et ses compétences ; la carte arrive en « Nouveau » avec la source « Interne », une seule fois par offre. Son manager actuel n'est jamais prévenu, sauf si le manager de l'offre est un de ses supérieurs : il est averti avant l'envoi. Il ne voit que l'état simple de sa candidature (Reçue, En cours, Retenue, Non retenue, Retirée), jamais les notes ni le motif.
Règles : RG-INT-01, 02, 03, 04, 06, 07, 08, 09, 10, 11

**J-REC-17 · Voir les offres ouvertes**
PROCESS : Les offres actives sont celles au statut Publiée, visibles de tous les rôles. Le collaborateur voit le contenu de l'offre mais ni le nombre de candidatures ni aucun nom. Les offres Pourvue et Annulée disparaissent de la liste ouverte et ne restent visibles que du RH et du manager rattaché.
Règles : RG-REC-07, 29

**J-REC-18 · Filtrer les offres**
PROCESS : SANS RÈGLE pour les filtres de la liste des offres (statut, service). Les filtres rédigés portent sur les candidatures : mots, offre, étape, source et date de candidature.
Règles : aucune pour les offres ; RG-FIL-06 pour les candidatures
Doute : à ajouter ou à retirer du catalogue.

**J-REC-19 · Filtrer les candidats**
PROCESS : Sur le Kanban d'une offre, tu as une barre de recherche par mots (début de mot, sans accent ni casse), un filtre source et un filtre date de candidature ; les colonnes restent affichées et les cartes non retenues sont masquées. Le filtre par étape existe seulement dans l'onglet « Candidatures » (toutes les offres de ton périmètre). Les filtres se combinent par ET, ne classent jamais par pertinence, et le manager ne cherche que dans ses offres.
Règles : RG-FIL-01, 02, 06, 07, 08
Doute : le COMMENT cite « étape » sur le Kanban.

**J-REC-20 · Statistiques de recrutement**
PROCESS : Réservées au RH, elles sont calculées à la demande par le serveur. Le délai de recrutement va de la publication au passage en « Intégré » en jours calendaires, pour les offres pourvues ; la conversion se mesure d'étape en étape d'après l'historique ; les sources et les recrutements par mois (sélecteur d'année) complètent le tableau. Aucun export nominatif.
Règles : RG-REC-35, 36, 37, 38, 39

**J-REC-21 · Pourquoi je ne vois pas une offre**
PROCESS : Le brouillon n'est visible que du RH. Une offre Pourvue ou Annulée n'est visible que du RH et du manager qui lui est rattaché, et si ce manager devient inactif, seul le RH accède au Kanban. Une offre publiée est visible de tous, même clôture dépassée. Pour une offre hors de ton périmètre, le refus est volontairement le même que pour une offre inexistante.
Règles : RG-REC-06, 07, 08, FIL-01

**J-REC-22 · Rattacher un manager à une offre**
PROCESS : Le RH choisit un manager actif de profil MANAGER ; il est obligatoire pour publier. Un autre service donne un simple avertissement. Réaffecter donne aussitôt l'accès au nouveau manager et le retire à l'ancien, et la réaffectation est tracée ; l'offre n'est pas transférée automatiquement si le manager devient inactif.
Règles : RG-REC-06, INT-03

**J-REC-23 · Clôturer ou annuler une offre**
PROCESS : Seul le RH annule une offre, après confirmation qui indique le nombre de cartes concernées ; les cartes encore actives passent en « Refusé » avec un motif automatique. « Pourvue » n'est pas un choix manuel : l'offre le devient d'elle-même quand une carte passe en « Intégré ». Pourvue et Annulée sont définitives, le Kanban passe en lecture seule.
Règles : RG-REC-02, 04, 15, 29
Doute : le COMMENT dit « choisis Pourvue ou Annulée ».

**J-REC-24 · Mes offres (manager)**
PROCESS : Le manager voit les offres qui lui sont rattachées, avec leurs candidats, notes et entretiens, et rien d'autre : l'extension à toute la ligne hiérarchique ne vaut pas pour les candidats, même pour son supérieur. Il fait avancer les cartes jusqu'à « Entretien planifié », mais pas « Offre envoyée » ni « Intégré ».
Règles : RG-REC-08, 12, 20

---

## 3. Entretiens

**J-ENT-01 · Où retrouver un entretien**
PROCESS : Chacun voit le sien. L'évaluateur conduit ceux dont il est évaluateur, et le manager lit en plus ceux de sa ligne sans pouvoir les soumettre. Le RH suit les campagnes. L'évaluateur est le même calcul que le valideur d'absence : ton manager actif, sinon le premier manager actif au-dessus, sinon le RH désigné de ton service.
Règles : RG-ENT-03, 04, 13

**J-ENT-02 · Lancer une campagne**
PROCESS : Seul le RH crée une campagne : nom unique, type (annuel, parcours, mi-année), date de début, clôture postérieure et population. Au lancement, un entretien par personne ciblée est créé en Brouillon, une seule fois. La population est figée : freelances, stagiaires et inactifs sont exclus, et un arrivant postérieur n'est pas ajouté.
Règles : RG-ENT-01, 02, 03, 20

**J-ENT-03 · Suivre une campagne**
PROCESS : Le RH voit le nombre d'entretiens, le pourcentage de Signés, la répartition par statut et les retardataires (non signés après la clôture, avec leur évaluateur). Les départs sont retirés du calcul. Il peut relancer les évaluateurs en retard, au plus une relance par évaluateur et par jour, uniquement dans l'application.
Règles : RG-ENT-12, 14, 24

**J-ENT-04 · Remplir mon entretien (collaborateur)**
PROCESS : Tu remplis ton bilan de l'année et tes souhaits d'évolution ; les notes de compétences, les objectifs et l'évaluation globale sont réservés à l'évaluateur, et tu ne les vois qu'après la soumission. C'est l'évaluateur qui soumet, pas toi ; toi tu peux ensuite ajouter des commentaires et prendre connaissance. Manager ou RH, ton propre entretien se remplit en vue Collaborateur.
Règles : RG-ENT-05, 06, 09, 14
Doute : le COMMENT dit « puis Soumettre » pour le collaborateur.

**J-ENT-05 · « Vu et pris connaissance »**
PROCESS : Une fois l'entretien soumis, tu le lis, tu peux ajouter un commentaire, indiquer ton accord ou désaccord (facultatif) et cocher « Vu et pris connaissance » : cela ne vaut pas accord. Seulement après, l'évaluateur peut finaliser. Si tu ne coches jamais, l'entretien reste Soumis et compte parmi les retardataires : il n'y a aucune signature automatique.
Règles : RG-ENT-09

**J-ENT-06 · Conduire un entretien (évaluateur)**
PROCESS : Tu enregistres à tout moment ; le statut passe à En cours dès la première saisie. À la soumission, l'application vérifie : 3 à 5 objectifs, poids entiers dont la somme fait 100 %, toutes les compétences notées de 1 à 5 et l'évaluation globale choisie. Si un contrôle échoue, le statut ne change pas et le message cite la valeur. Tu ne remplis que les entretiens dont tu es évaluateur.
Règles : RG-ENT-05, 06, 07, 08, 13

**J-ENT-07 · Statuts d'un entretien**
PROCESS : Le parcours est Brouillon, En cours, Soumis, Signé, sans retour arrière. Brouillon passe à En cours à la première saisie, En cours à Soumis par l'évaluateur seul si les contrôles passent, et Soumis à Signé après la prise de connaissance puis la finalisation. Il existe aussi « Non réalisé — départ » et « Annulé ».
Règles : RG-ENT-05, 14, 22

**J-ENT-08 · Signature : finaliser**
PROCESS : Seul l'évaluateur finalise, et seulement après le « Vu et pris connaissance » de la personne évaluée ; sinon l'action est refusée. À la finalisation, l'entretien devient Signé et les deux dates (prise de connaissance, finalisation) sont enregistrées. Si l'évaluateur est remplacé entre-temps, le nouveau peut finaliser.
Règles : RG-ENT-09, 14

**J-ENT-09 · Entretien signé : et après**
PROCESS : Un entretien signé n'est modifiable par personne, RH compris, même par appel direct au serveur ; il n'a aucune réouverture. Seuls le statut et le commentaire des objectifs continuent à vivre. Une erreur découverte après signature est consignée hors de l'application. Il reste lisible, exportable en PDF et dans l'historique.
Règles : RG-ENT-10, 15
Doute : le COMMENT dit « pour une correction, contacte le service RH » ; aucune correction n'est prévue dans l'application.

**J-ENT-10 · Exporter l'entretien en PDF**
PROCESS : Le PDF n'est proposé que pour un entretien Signé (refusé sinon). C'est un document officiel signable : évalué, évaluateur, type, campagne, sections, les deux dates de signature, mention « Document fictif ». Il ne contient aucune donnée de potentiel.
Règles : RG-ENT-10, 26

**J-ENT-11 · Voir mes objectifs**
PROCESS : Tes objectifs sont ceux de ton dernier entretien annuel signé, avec statut (Non démarré, En cours, Atteint, Non atteint), commentaire et date de mise à jour. Quand un nouvel annuel est signé, les anciens objectifs sont clos. Sans entretien signé, tu lis « Aucun objectif fixé » ; les entretiens de mi-année et de parcours n'ont aucun effet.
Règles : RG-ENT-15, 16

**J-ENT-12 · Créer des objectifs (poids 100 %)**
PROCESS : À la soumission, il faut 3 à 5 objectifs, chacun avec intitulé, indicateur, échéance et un poids entier supérieur à 0, et une somme de poids qui fait exactement 100 % (34, 33, 33 passe ; 33, 33, 33 donne 99 % et bloque). Les contrôles se font à la soumission, pas à l'enregistrement. Seul l'évaluateur fixe les objectifs.
Règles : RG-ENT-06, 08

**J-ENT-13 · Mettre à jour un objectif**
PROCESS : Une fois l'entretien signé, l'évalué et l'évaluateur peuvent changer le statut et le commentaire ; le manager de la ligne aussi d'après la règle. Chaque mise à jour est historisée avec date, auteur, ancien et nouveau statut. L'intitulé, l'indicateur, l'échéance et le poids ne bougent plus ; le RH est en lecture.
Règles : RG-ENT-10, 15
Doute : droits de mise à jour à confirmer (manager de la ligne non évaluateur ?).

**J-ENT-14 · Historique des entretiens**
PROCESS : La fiche montre les 3 derniers entretiens annuels Signés, du plus récent au plus ancien, avec l'évaluation globale et une flèche d'évolution (hausse, baisse, égal). Moins de trois : seulement ceux qui existent. Les entretiens de parcours, de mi-année, non signés ou non réalisés n'y figurent pas. Chacun voit le sien, le manager sa ligne, le RH tout.
Règles : RG-ENT-17

**J-ENT-15 · Entretiens à réaliser**
PROCESS : Ta liste contient les entretiens dont tu es l'évaluateur et qui ne sont pas signés ; l'évaluateur est recalculé si ton collaborateur change de manager ou si tu deviens inactif. Un compteur « Entretiens à traiter » te rappelle ce qu'il reste, avec un repère « En retard » après la clôture. Une campagne clôturée n'empêche pas de terminer un entretien commencé.
Règles : RG-ENT-04, 12, 14

**J-ENT-16 · Suivi de mon équipe**
PROCESS : Tu lis les entretiens de toute ta ligne hiérarchique, directs et indirects, en lecture seule quand tu n'es pas l'évaluateur. En vue Collaborateur, tu ne vois que le tien. Tu vois aussi le nombre d'objectifs de ta ligne par statut.
Règles : RG-ENT-13, 15

**J-ENT-17 · Où voir la 9-box (talents)**
PROCESS : La 9-box croise la performance (évaluation globale du dernier annuel signé, en 3 colonnes) et une seconde donnée saisie par le RH. Elle est réservée au RH (toute l'entreprise) et au manager (sa ligne, sans sa propre case) ; jamais au collaborateur, ni écran, ni données. Une personne apparaît seulement si elle a les deux informations, les autres sont listées sous la grille « Non positionnés ».
Règles : RG-ENT-19, 25, 26
Doute : sujet à confirmer par l'équipe (D-090 écartait la 9-box).

**J-ENT-18 · Qui renseigne le potentiel**
PROCESS : Seul le RH saisit cette information, depuis la page Talent, en vue RH ; un manager la consulte sans pouvoir la saisir, et personne ne saisit la sienne. La saisie peut se faire en lot (50 personnes au plus) avec un récapitulatif et une confirmation. Elle n'apparaît jamais côté collaborateur concerné.
Règles : RG-ENT-18, 23, 26

**J-ENT-19 · Pas dans la campagne**
PROCESS : La population est figée au lancement, parmi les actifs correspondant au filtre. Sont exclus : freelances, stagiaires et personnes devenues inactives ; un arrivant créé après le lancement n'est pas ajouté. C'est le RH qui sait laquelle de ces causes s'applique.
Règles : RG-ENT-02, 20

**J-ENT-20 · Types d'entretien**
PROCESS : Trois types, choisis au lancement. L'annuel, avec notes et objectifs, alimente historique, objectifs et 9-box. La mi-année a le même formulaire mais n'alimente rien. Le parcours professionnel est un formulaire allégé sans notes ni objectifs ; l'état des lieux des 8 ans n'est pas géré.
Règles : RG-ENT-01, 11, 16

**J-ENT-21 · Date de clôture dépassée**
PROCESS : Passé la clôture, les entretiens non signés deviennent des retardataires (repère « En retard »), mais la saisie n'est pas bloquée et un entretien commencé peut se terminer. Le RH peut repousser la clôture, ce qui peut rouvrir une campagne clôturée. Il peut aussi relancer les évaluateurs.
Règles : RG-ENT-12, 21, 24
Doute : le COMMENT dit « la campagne n'accepte plus de nouvelle saisie ».

**J-ENT-22 · Souhaits d'évolution**
PROCESS : C'est une section réservée à l'évalué (mobilité, formation, évolution de poste) ; l'évaluateur ne la remplit pas. Elle est dans le formulaire annuel, mi-année et parcours. Quand l'évaluateur peut la lire n'est pas écrit dans les règles.
Règles : RG-ENT-06, 11
Doute : le COMMENT dit « ton évaluateur la lira avant l'entretien ».

**J-ENT-23 · Mon propre entretien en tant que manager**
PROCESS : Ton entretien se remplit et se prend en compte en vue Collaborateur. Ton évaluateur est ton propre valideur : jamais toi. Tu fais « Vu et pris connaissance » comme n'importe quel collaborateur, puis il finalise.
Règles : RG-ENT-04, 09, 13

**J-ENT-24 · Relancer un entretien en brouillon**
PROCESS : Tu vois l'état de chacun dans ta liste. Le RH peut relancer les évaluateurs en retard après la clôture, mais aucune relance automatique n'existe pour un collaborateur qui n'a rien rempli, et l'application n'envoie aucun courriel. Tu relances donc la personne toi-même.
Règles : RG-ENT-12, 24

---

## 4. Doutes et écarts à trancher (rappel pour le PO)

| # | Sujet | Constat dans les règles | Recommandation |
|---|---|---|---|
| 1 | **Clôture de campagne** (J-ENT-21, 15) | La clôture n'empêche pas de terminer un entretien (RG-ENT-12) et peut être repoussée (RG-ENT-21) | Corriger le COMMENT |
| 2 | **Liste des exports** (J-GTA-22) | 6 tableaux (RG-GTA-104) + 3 listes (RG-EXP-01) ; PDF seulement onboarding et entretien signé | Valider la liste telle qu'écrite |
| 3 | **Mise à jour d'un objectif** (J-ENT-13) | RG-ENT-15 cite évalué, évaluateur « ou le manager de la ligne » ; RH en lecture | Trancher : évaluateur seul ou toute la ligne |
| 4 | **Agenda** (J-GTA-13, 26) | Pas d'agenda d'équipe pour un collaborateur (RG-GTA-136) | Limiter à manager et RH |
| 5 | **Chevauchement collègue** (J-GTA-25) | Aucune règle | Retirer le sujet |
| 6 | **Collaborateur et « Soumettre »** (J-ENT-04) | Seul l'évaluateur soumet | Corriger le COMMENT |
| 7 | **Créer le collaborateur** (J-REC-14) | Bouton dans l'onboarding, pas via l'import | Corriger le COMMENT |
| 8 | **Pourvue** (J-REC-23) | Automatique, pas un choix manuel | Corriger le COMMENT |
| 9 | **Vivier** (J-REC-15) | Existe dans le code ; action « Ajouter au vivier » avec consentement | Garder, adapter le libellé |
| 10 | **Filtre des offres** (J-REC-18) et **étape sur le Kanban** (J-REC-19) | Non prévus | Retirer ou ajuster |
| 11 | **Correction après signature** (J-ENT-09) | Aucune correction dans l'application | Corriger le COMMENT |
| 12 | **Lignes à corriger** (J-GTA-16) | Rejets, incohérences et 5 avertissements corrigeables | Compléter le COMMENT |
| 13 | **Lecture des souhaits** (J-ENT-22) | Moment de lecture non écrit | Retirer « avant l'entretien » |
| 14 | **9-box** (J-ENT-17, 18) | Règles présentes ; D-090 l'écartait | À confirmer |
| 15 | **Pentecôte** (J-GTA-07) | Encore « Proposée » (QA-01) | À valider avec le lot GTA |

**Simplifications citées** (déjà dans `docs/regles/simplifications.md`) : jours ouvrés au lieu d'ouvrables, fériés nationaux seulement, temps partiel sans proratisation, période d'essai maximale légale sans renouvellement, entretien de parcours sans état des lieux des 8 ans.
