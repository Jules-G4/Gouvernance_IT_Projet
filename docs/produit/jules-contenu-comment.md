# Jules : contenu « COMMENT » (sujets, formulations, réponses)

Auteur : product-owner · 20/11/2026 · Chantier D-099 (demande d'Elsa PAYAN) · À valider par l'équipe, rien n'est codé.
Sources : `src/lib/assistant/fiches.ts`, `intentions.ts`, `jules-copilote-20-fiches.md`, `assistant-copilote-v2.md`, `src/components/coquille/navigation.ts`.
Facettes « PROCESS » (rh-metier) et « POURQUOI » (rgpd-securite) : à ajouter par ces agents sur les mêmes identifiants. Ce document ne contient que le COMMENT.

## 0. Lecture rapide

**Règles communes (reprises de D-091 et D-101)**
- Tutoiement, ton d'un collègue, 2 à 4 phrases, chemin écrit « Menu > Page > Bouton », puis une relance (« Tu veux que je te montre ? »). « Y aller » = lien autorisé par le menu réel de la personne ; sinon aucun lien et la réponse neutre commune « Je n'ai pas cette information pour toi. »
- Jamais de donnée de santé, de potentiel, de salaire ; aucun nom ni chiffre dans une réponse COMMENT (sauf les questions J-ID, voir section 7).
- **Changement de vue** : si l'action ne se fait que dans une autre vue, Jules le dit d'abord : « Passe en vue Collaborateur (sélecteur de vue, en haut), puis… » et propose « Y aller » seulement si la vue actuelle le permet. Un RH ou un manager pose ses propres congés, signe son propre entretien, voit son propre solde en **vue Collaborateur**.
- Fiche sensible (candidature, entretien, objectifs, talents) : marquée **[S]** ; elle s'affiche puis disparaît, jamais dans les questions récentes (D-101).
- Hors rôle ou hors vue : réponse neutre, identique à une question inconnue.
- Cibles « Y aller » : codes existants `creer-offre`, `poser-conge`, `valider`, `onboarding`, `importer` ; sinon l'adresse de la page. **(N)** = nouvelle cible à créer dans `CodeChemin`. « — » = pas de lien.
- Vues : R = RH (vue RH), M = manager (vue Manager), C = collaborateur (vue Collaborateur), « C+ » = RH ou manager qui doit passer en vue Collaborateur.

**Les 5 sujets de démo à coder en premier (jury)** : J-GTA-01 (poser un congé), J-GTA-04 (valider), J-REC-03 (avancer un candidat), J-ENT-05 (Vu et pris connaissance), J-CONV-01 (Coucou Jules).

## 1. Tableau GTA (26 sujets)

| ID | Sujet | Rôles / vues | Cible | Priorité |
|---|---|---|---|---|
| J-GTA-01 | Poser un congé | Tous, C+ | poser-conge | P1 |
| J-GTA-02 | Types d'absence | Tous | /absences/nouvelle | P2 |
| J-GTA-03 | Jours ouvrés (comment on compte) | Tous | /absences/nouvelle | P1 |
| J-GTA-04 | Valider ou refuser une demande | M, R | valider | P1 |
| J-GTA-05 | Voir mon solde | Tous, C+ | /absences | P1 |
| J-GTA-06 | Demi-journée | Tous | /absences/nouvelle | P2 |
| J-GTA-07 | Jours fériés | Tous | — | P2 |
| J-GTA-08 | Annuler une absence | Tous, C+ | /absences | P2 |
| J-GTA-09 | Suivre l'état de ma demande | Tous, C+ | /absences | P1 |
| J-GTA-10 | Brouillon d'une demande | Tous, C+ | /absences | P3 |
| J-GTA-11 | Mes décisions (demandes traitées) | M, R | /absences/mes-decisions (N) | P3 |
| J-GTA-12 | Déléguer mes validations | R (désigné) | /absences/delegation (N) | P3 |
| J-GTA-13 | Agenda : qui est absent | Tous | /agenda (N) | P2 |
| J-GTA-14 | Déclarer une absence sans solde | Tous, C+ | /absences/nouvelle | P3 |
| J-GTA-15 | Importer le fichier des collaborateurs | R | importer | P2 |
| J-GTA-16 | Lignes à corriger après l'import | R | /imports (N) | P3 |
| J-GTA-17 | Trouver un collaborateur | R, M | /collaborateurs (N) | P1 |
| J-GTA-18 | Ma fiche | Tous | /moi (N) | P2 |
| J-GTA-19 | Corriger une information de fiche | Tous | /moi ou /imports | P3 |
| J-GTA-20 | Voir mon équipe | M, R | /collaborateurs | P2 |
| J-GTA-21 | Tableau de bord manager | M | / (N) | P2 |
| J-GTA-22 | Exporter une liste ou un PDF | R, M | — | P3 |
| J-GTA-23 | Changer de vue | Tous sauf collaborateur pur | — | P1 |
| J-GTA-24 | Compteur « à valider » | M, R | valider | P3 |
| J-GTA-25 | Absence d'un collègue qui chevauche la mienne | Tous | /absences/nouvelle | P3 |
| J-GTA-26 | Qui voit mes absences | Tous | /agenda | P2 |

## 2. Fiches GTA

**J-GTA-01 · Poser un congé** · Tous ; C+ · Cible `poser-conge`
- Formulations : « comment poser un congé », « je veux prendre des vacances », « poser des CP », « demander un jour de repos », « poser un conger »
- COMMENT : « Va dans Absences > Nouvelle demande, choisis le type et les dates, vérifie la durée et envoie. Ton solde ne bouge qu'à la validation. Si tu es RH ou manager, passe d'abord en vue Collaborateur (sélecteur de vue, en haut) : tes congés se posent de là. Tu veux que je t'y emmène ? »

**J-GTA-02 · Types d'absence** · Tous · `/absences/nouvelle`
- « quels types d'absence », « différence CP RTT » (attention collision solde, voir 8), « quelles absences je peux poser », « types de congés »
- COMMENT : « Dans Absences > Nouvelle demande, le menu Type liste ce que ton contrat permet. CP et RTT font baisser ton solde ; les autres types non. Tous ne sont pas proposés à tout le monde. Je te montre ? »

**J-GTA-03 · Jours ouvrés** · Tous · `/absences/nouvelle`
- « comment sont comptés les jours », « jours ouvrés », « les week-ends comptent ? », « combien de jours pour du 21 au 4 », « samedi dimanche congé »
- COMMENT : « On compte du lundi au vendredi, sans les jours fériés. Dans Nouvelle demande, la durée s'affiche dès que tu choisis les dates : tu la vois avant d'envoyer. Exemple : du 21/12/2026 au 04/01/2027, ça fait 9 jours. Tu veux essayer ? »

**J-GTA-04 · Valider ou refuser** · M, R · `valider`
- « valider une demande », « où valider les congés de mon équipe », « refuser un congé », « accepter une absence », « demandes en attente »
- COMMENT : « Va dans Absences > Demandes à valider, ouvre la demande puis Valider ou Refuser (un refus demande un motif). Tu ne vois jamais tes propres demandes ici. Je t'y emmène ? » Collaborateur : neutre.

**J-GTA-05 · Voir mon solde** · Tous ; C+ · `/absences`
- « mon solde », « combien il me reste de congés », « mes RTT », « mes CP » (la **donnée** reste servie par l'intention CONGES_SOLDE ; ce sujet ne traite que « où »)
- COMMENT : « Ton solde est en haut de la page Absences. RH ou manager : regarde-le en vue Collaborateur, c'est ton solde à toi. Tu veux que je te le donne ? » (relance vers l'intention de données.)

**J-GTA-06 · Demi-journée** · Tous · `/absences/nouvelle`
- « poser une demi-journée », « matin seulement », « après-midi », « 0,5 jour »
- COMMENT : « Dans Nouvelle demande, tu peux choisir matin ou après-midi sur le premier et le dernier jour. Une demi-journée compte 0,5. Je te montre l'écran ? »

**J-GTA-07 · Jours fériés** · Tous · —
- « les jours fériés comptent ? », « 1er mai », « férié pendant mes congés », « jour ferie »
- COMMENT : « Les jours fériés ne sont pas comptés dans ta durée : Nouvelle demande les retire toute seule. Tu vois le résultat avant d'envoyer. »

**J-GTA-08 · Annuler une absence** · Tous ; C+ · `/absences`
- « annuler un congé », « supprimer ma demande », « j'ai changé d'avis », « retirer une absence »
- COMMENT : « Dans Absences, ouvre ta demande puis Annuler. En attente : tu peux toujours. Validée : avant son début, ton solde est recrédité. Déjà commencée : contacte le service RH. »

**J-GTA-09 · Suivre ma demande** · Tous ; C+ · `/absences`
- « où en est ma demande », « mon congé est validé ? », « statut de ma demande », « demande en attente »
- COMMENT : « Dans Absences, la liste de tes demandes montre l'état : en attente, validée ou refusée. Si c'est refusé, le motif est affiché. Tu veux que je t'y emmène ? »

**J-GTA-10 · Brouillon** · Tous ; C+ · `/absences`
- « enregistrer sans envoyer », « brouillon de congé », « finir plus tard »
- COMMENT : « Dans Nouvelle demande, choisis Enregistrer en brouillon : rien n'est envoyé. Tu le retrouves dans Absences pour l'envoyer quand tu veux. »

**J-GTA-11 · Mes décisions** · M, R · `/absences/mes-decisions` (N)
- « demandes que j'ai traitées », « historique de mes validations », « ce que j'ai refusé »
- COMMENT : « Va dans Absences > Mes décisions : tu y retrouves ce que tu as validé ou refusé. Je t'y emmène ? »

**J-GTA-12 · Délégation** · R désigné · `/absences/delegation` (N) · autres : neutre
- « déléguer mes validations », « je pars en congé qui valide », « remplaçant pour valider », « delegation »
- COMMENT : « Va dans Absences > Délégation : choisis la personne, la date de début et de fin. Une seule délégation à la fois, et tu peux la révoquer. »

**J-GTA-13 · Agenda** · Tous · `/agenda` (N)
- « qui est absent cette semaine », « calendrier de l'équipe », « agenda », « qui est en congé »
- COMMENT : « Ouvre Agenda : tu y vois « Absent(e) » sur les jours concernés, sans le motif. Tu veux y aller ? »

**J-GTA-14 · Absence sans solde** · Tous ; C+ · `/absences/nouvelle`
- « absence non rémunérée », « congé sans solde », « absence exceptionnelle », « autre absence »
- COMMENT : « Dans Nouvelle demande, choisis Absence non rémunérée ou Autre : ton solde n'est pas touché. Ton manager valide comme d'habitude. » (Aucun type médical : voir 8.)

**J-GTA-15 · Importer le fichier** · R · `importer` · autres : neutre
- « importer le csv », « charger les collaborateurs », « ajouter le fichier », « import des salariés », « mettre à jour les collaborateurs »
- COMMENT : « Va dans Imports > onglet Importer, dépose le fichier CSV puis lance. Les lignes à corriger arrivent dans À traiter. Je t'y emmène ? »

**J-GTA-16 · Lignes à corriger** · R · `/imports` (N)
- « erreurs d'import », « lignes en erreur », « à traiter », « pourquoi mon import a des erreurs »
- COMMENT : « Dans Imports > À traiter, chaque ligne dit ce qui cloche. Corrige le fichier puis réimporte-le. Tu veux y aller ? »

**J-GTA-17 · Trouver un collaborateur** · R, M · `/collaborateurs` (N)
- « chercher un collaborateur », « trouver une fiche », « rechercher Dupont », « liste des salariés »
- COMMENT : « Ouvre Collaborateurs (Équipe pour un manager) et tape un nom dans la recherche. Tu peux filtrer par service. Je t'y emmène ? »

**J-GTA-18 · Ma fiche** · Tous · `/moi` (N)
- « ma fiche », « mes informations », « mon profil », « mon contrat »
- COMMENT : « Clique sur ton nom en haut : c'est ta fiche (page Moi). Elle est en lecture seule. »

**J-GTA-19 · Corriger une information** · Tous · `/moi` ; R : `/imports`
- « changer mon adresse », « une info est fausse sur ma fiche », « modifier un collaborateur »
- COMMENT : « La fiche est en lecture seule : elle vient du fichier RH. Prévois un mot au service RH. Si tu es RH : corrige le fichier puis réimporte-le dans Imports. »

**J-GTA-20 · Voir mon équipe** · M, R · `/collaborateurs`
- « mon équipe », « mes collaborateurs », « mes subordonnés », « qui est dans mon équipe »
- COMMENT : « Manager : ouvre Équipe, tu y vois toute ta ligne hiérarchique, directs et indirects. RH : Collaborateurs montre toute l'entreprise. Je t'y emmène ? »

**J-GTA-21 · Tableau de bord** · M · `/` (N)
- « tableau de bord », « ma page d'accueil manager », « vue d'ensemble de l'équipe », « dashboard »
- COMMENT : « Ton tableau de bord est la page Accueil : les demandes à valider, qui est absent, les points à traiter. Clique sur une carte pour ouvrir la page concernée. »

**J-GTA-22 · Exporter** · R, M · —
- « exporter en excel », « télécharger la liste », « export pdf », « imprimer »
- COMMENT : « Cherche le bouton Exporter en haut de la liste ou de la fiche concernée. Les exports respectent ce que tu as le droit de voir. Dis-moi laquelle et je te dis où cliquer. » (Liste précise des exports : à confirmer par l'équipe.)

**J-GTA-23 · Changer de vue** · RH, manager · —
- « changer de vue », « passer en vue collaborateur », « où est le sélecteur de vue », « repasser en vue manager »
- COMMENT : « Le sélecteur de vue est en haut de l'écran. Vue Collaborateur : tes droits de collaborateur (congés, entretien). Vue RH ou Manager : tes outils de gestion. Je te dis quand il faut changer. »

**J-GTA-24 · Compteur à valider** · M, R · `valider`
- « pourquoi un chiffre sur Absences », « la pastille », « notification »
- COMMENT : « Le petit chiffre à côté d'Absences compte les demandes qui attendent ta décision. Clique dessus pour les ouvrir. »

**J-GTA-25 · Chevauchement avec un collègue** · Tous · `/absences/nouvelle`
- « mon collègue est déjà absent », « deux personnes absentes en même temps », « conflit de dates »
- COMMENT : « Dans Nouvelle demande, un message te prévient si une autre personne de l'équipe est absente, sans dire pourquoi. Tu peux envoyer quand même : ton manager décide. »

**J-GTA-26 · Qui voit mes absences** · Tous · `/agenda` (N)
- « qui voit mes congés », « mon manager voit quoi », « mes absences sont visibles »
- COMMENT : « Ton équipe voit seulement « Absent(e) » dans l'Agenda, jamais le type. Ton manager voit tes demandes pour les valider. Tu veux ouvrir l'Agenda ? » (Le POURQUOI détaillé : facette rgpd-securite.)

## 3. Tableau Recrutement (24 sujets)

| ID | Sujet | Rôles / vues | Cible | Priorité |
|---|---|---|---|---|
| J-REC-01 | Créer une offre | R | creer-offre | P1 |
| J-REC-02 | Publier une offre | R | /recrutement | P1 |
| J-REC-03 | Avancer un candidat (Kanban) | R, M rattaché | /recrutement | P1 |
| J-REC-04 | Lire le Kanban (colonnes) | R, M rattaché | /recrutement | P2 |
| J-REC-05 | Ajouter un candidat | R | /recrutement | P1 |
| J-REC-06 | Consulter une candidature [S] | R, M rattaché | /recrutement | P2 |
| J-REC-07 | Refuser un candidat [S] | R, M rattaché | /recrutement | P2 |
| J-REC-08 | Planifier un entretien de recrutement [S] | R, M rattaché | /recrutement/calendrier (N) | P2 |
| J-REC-09 | Noter un entretien de recrutement [S] | R, M rattaché | /recrutement | P3 |
| J-REC-10 | Calendrier des entretiens | R, M rattaché | /recrutement/calendrier (N) | P3 |
| J-REC-11 | Offre envoyée et Intégré (réservés RH) | R | /recrutement | P2 |
| J-REC-12 | Onboarding d'un candidat intégré [S] | R, M rattaché | onboarding | P1 |
| J-REC-13 | Exporter l'onboarding en PDF [S] | R, M rattaché | onboarding | P2 |
| J-REC-14 | Créer le collaborateur après intégration | R | /recrutement | P3 |
| J-REC-15 | Vivier de candidats | R | /recrutement (N) | P3 |
| J-REC-16 | Candidature interne | C, tous en vue C | /recrutement | P2 |
| J-REC-17 | Voir les offres ouvertes | C, tous | /recrutement | P2 |
| J-REC-18 | Filtrer les offres | R, M | /recrutement | P3 |
| J-REC-19 | Filtrer les candidats | R, M rattaché | /recrutement | P3 |
| J-REC-20 | Statistiques de recrutement | R | /recrutement/statistiques (N) | P1 |
| J-REC-21 | Pourquoi je ne vois pas une offre | Tous | /recrutement | P3 |
| J-REC-22 | Rattacher un manager à une offre | R | /recrutement | P2 |
| J-REC-23 | Clôturer ou annuler une offre | R | /recrutement | P3 |
| J-REC-24 | Mes offres (manager) | M | /recrutement | P2 |

## 4. Fiches Recrutement

**J-REC-01 · Créer une offre** · R · `creer-offre` · autres : neutre
- « créer une offre », « ouvrir un poste », « publier une annonce », « nouvelle offre d'emploi », « ajouter un recrutement »
- COMMENT : « Va dans Recrutement > Nouvelle offre : intitulé, service, contrat, dates, description et manager rattaché. L'offre démarre en brouillon, tu la publies quand elle est prête. Je t'y emmène ? » Manager : « La création d'offres est réservée au service RH. »

**J-REC-02 · Publier une offre** · R · `/recrutement`
- « publier mon offre », « mettre en ligne », « passer de brouillon à publiée », « rendre l'offre visible »
- COMMENT : « Ouvre l'offre dans Recrutement puis clique sur Publier. Tant qu'elle est en brouillon, seul le service RH la voit. »

**J-REC-03 · Avancer un candidat** · R, M rattaché · `/recrutement` [S]
- « avancer un candidat », « déplacer une carte », « passer un candidat en entretien », « kanban », « faire progresser une candidature »
- COMMENT : « Ouvre l'offre dans Recrutement, puis glisse la carte d'une colonne à la fois : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré. Un refus demande un motif. Offre envoyée et Intégré sont réservés au service RH. Tu veux que je te montre ? »

**J-REC-04 · Lire le Kanban** · R, M rattaché · `/recrutement`
- « c'est quoi les colonnes », « comment lire le tableau des candidats », « étapes du recrutement »
- COMMENT : « Chaque colonne est une étape, de gauche à droite : Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré. Le chiffre en haut d'une colonne est le nombre de cartes. »

**J-REC-05 · Ajouter un candidat** · R · `/recrutement`
- « ajouter un candidat », « enregistrer une candidature », « saisir un CV », « nouveau candidat »
- COMMENT : « Ouvre l'offre dans Recrutement et clique sur Ajouter un candidat. Le CV est facultatif : un PDF de 2 Mo au plus ou un lien https. Aucune donnée réelle en test. »

**J-REC-06 · Consulter une candidature [S]** · R, M rattaché · `/recrutement`
- « voir un candidat », « ouvrir une candidature », « où est le CV », « fiche candidat »
- COMMENT : « Ouvre l'offre dans Recrutement et clique sur la carte : la fiche s'ouvre avec le CV, les notes et l'historique. Tu la vois si tu es du service RH ou rattaché à cette offre. »

**J-REC-07 · Refuser un candidat [S]** · R, M rattaché · `/recrutement`
- « refuser un candidat », « rejeter une candidature », « répondre non », « écarter un profil »
- COMMENT : « Dans la fiche du candidat, clique sur Refuser et choisis un motif dans la liste (obligatoire). La fiche passe en lecture seule. »

**J-REC-08 · Planifier un entretien [S]** · R, M rattaché · `/recrutement/calendrier` (N)
- « planifier un entretien candidat », « fixer un rendez-vous », « convoquer un candidat »
- COMMENT : « Dans la fiche du candidat, clique sur Planifier un entretien : type, date, heure, durée et personnes présentes. Tu es averti si quelqu'un est absent ce jour-là, sans savoir pourquoi. »

**J-REC-09 · Noter un entretien [S]** · R, M rattaché · `/recrutement`
- « compte rendu d'entretien », « mettre une note au candidat », « évaluer un candidat », « grille d'entretien »
- COMMENT : « Dans la fiche du candidat, ouvre l'entretien passé et remplis la grille puis enregistre. Les notes sont visibles du service RH et du manager de l'offre seulement. »

**J-REC-10 · Calendrier** · R, M rattaché · `/recrutement/calendrier` (N)
- « calendrier des entretiens », « entretiens de la semaine », « mes rendez-vous candidats »
- COMMENT : « Ouvre Recrutement > Calendrier : les entretiens des 7 prochains jours y sont rappelés. »

**J-REC-11 · Offre envoyée / Intégré** · R · `/recrutement`
- « pourquoi je ne peux pas passer en intégré », « offre envoyée grisé », « qui peut intégrer »
- COMMENT : « Ces deux colonnes sont réservées au service RH. Si tu es manager, prévois un mot au service RH : il fait le dernier pas. »

**J-REC-12 · Onboarding [S]** · R, M rattaché · `onboarding`
- « onboarding », « préparer l'arrivée », « accueillir un nouveau », « checklist d'intégration », « fiche d'accueil »
- COMMENT : « Quand tu passes un candidat en Intégré, sa fiche d'onboarding est créée. Ouvre-la depuis la fiche du candidat et coche les étapes (matériel, accès, parcours d'accueil). Je t'y emmène ? »

**J-REC-13 · PDF d'onboarding [S]** · R, M rattaché · `onboarding`
- « exporter l'onboarding », « pdf d'intégration », « imprimer la checklist »
- COMMENT : « Dans la fiche d'onboarding, clique sur Exporter en PDF. Le fichier se télécharge tout de suite. »

**J-REC-14 · Créer le collaborateur** · R · `/recrutement`
- « le candidat a signé et après », « créer le salarié », « ajouter le nouveau dans la liste »
- COMMENT : « Une fois le candidat Intégré, l'offre passe en Pourvue. La fiche du collaborateur arrive ensuite avec le fichier RH (Imports). »

**J-REC-15 · Vivier** · R · `/recrutement` (N)
- « vivier », « garder un candidat pour plus tard », « candidats refusés à recontacter », « base de profils »
- COMMENT : « Dans la fiche d'un candidat, clique sur Garder dans le vivier. Tu le retrouves ensuite dans Recrutement > Vivier. » (À confirmer : le vivier existe-t-il dans le code ? sinon sujet retiré.)

**J-REC-16 · Candidature interne** · tous en vue C · `/recrutement`
- « postuler en interne », « candidater à une offre », « changer de poste », « mobilité interne »
- COMMENT : « Ouvre Offres ouvertes, choisis une offre puis Postuler. RH ou manager : passe d'abord en vue Collaborateur pour postuler en tant que toi. Ton manager actuel n'est pas prévenu. » (La dernière phrase dépend de la règle rh-metier : à confirmer.)

**J-REC-17 · Offres ouvertes** · C, tous · `/recrutement`
- « voir les offres », « postes ouverts », « y a-t-il des postes », « offres d'emploi »
- COMMENT : « Ouvre Offres ouvertes dans le menu : tu y vois les offres publiées. »

**J-REC-18 · Filtrer les offres** · R, M · `/recrutement`
- « filtrer les offres », « trier les postes », « offres par service », « offres pourvues »
- COMMENT : « En haut de Recrutement, utilise les filtres (statut, service) pour réduire la liste. »

**J-REC-19 · Filtrer les candidats** · R, M rattaché · `/recrutement`
- « chercher un candidat », « filtrer par source », « candidats d'une offre »
- COMMENT : « Ouvre l'offre : la barre au-dessus du Kanban filtre par nom, source ou étape. »

**J-REC-20 · Statistiques** · R · `/recrutement/statistiques` (N)
- « statistiques de recrutement », « délai moyen », « taux de conversion », « combien de candidats par source », « bilan recrutement »
- COMMENT : « Ouvre Recrutement > Statistiques : délai moyen, conversion par étape, sources et recrutements par mois. Je t'y emmène ? » Autres : neutre.

**J-REC-21 · Offre introuvable** · Tous · `/recrutement`
- « je ne vois pas mon offre », « où est mon offre », « offre disparue »
- COMMENT : « Une offre en brouillon n'est visible que du service RH. Pourvue ou annulée : RH et manager rattaché. Publiée : tout le monde. Regarde aussi les filtres actifs en haut de la liste. »

**J-REC-22 · Rattacher un manager** · R · `/recrutement`
- « donner l'offre à un manager », « qui suit l'offre », « changer le manager de l'offre »
- COMMENT : « Dans la fiche de l'offre, choisis le manager rattaché (un manager actif). Il suit alors les candidatures de cette offre. »

**J-REC-23 · Clôturer / annuler** · R · `/recrutement`
- « fermer une offre », « annuler un recrutement », « poste pourvu », « offre terminée »
- COMMENT : « Dans la fiche de l'offre, choisis Pourvue ou Annulée. L'offre quitte la liste des offres ouvertes. »

**J-REC-24 · Mes offres** · M · `/recrutement`
- « mes recrutements », « offres de mon équipe », « suivre les candidatures de mon poste »
- COMMENT : « Ouvre Mes offres dans le menu : tu y vois les offres qui te sont rattachées et leurs candidats. »

## 5. Tableau Entretiens (24 sujets)

| ID | Sujet | Rôles / vues | Cible | Priorité |
|---|---|---|---|---|
| J-ENT-01 | Où retrouver un entretien [S] | Tous | /entretiens | P1 |
| J-ENT-02 | Lancer une campagne | R | /entretiens?onglet=campagnes (N) | P1 |
| J-ENT-03 | Suivre une campagne | R | /entretiens?onglet=campagnes (N) | P2 |
| J-ENT-04 | Remplir mon entretien (collaborateur) [S] | C, C+ | /entretiens | P1 |
| J-ENT-05 | « Vu et pris connaissance » [S] | C, C+ | /entretiens | P1 |
| J-ENT-06 | Conduire un entretien (évaluateur) [S] | M, R | /entretiens | P1 |
| J-ENT-07 | Statuts d'un entretien [S] | Tous | /entretiens | P2 |
| J-ENT-08 | Signature : finaliser [S] | M, R | /entretiens | P1 |
| J-ENT-09 | Entretien signé : et après [S] | Tous | /entretiens | P2 |
| J-ENT-10 | Exporter l'entretien en PDF [S] | Tous | /entretiens | P2 |
| J-ENT-11 | Voir mes objectifs [S] | Tous | /entretiens | P1 |
| J-ENT-12 | Créer des objectifs (poids 100 %) [S] | M, R | /entretiens | P1 |
| J-ENT-13 | Mettre à jour un objectif [S] | M, R, C | /entretiens | P2 |
| J-ENT-14 | Historique des entretiens [S] | Tous | /entretiens | P2 |
| J-ENT-15 | Entretiens à réaliser [S] | M, R | /entretiens | P1 |
| J-ENT-16 | Suivi de mon équipe [S] | M | /entretiens | P2 |
| J-ENT-17 | Où voir la 9-box (talents) [S] | M, R | /entretiens?onglet=talents (N) | P2 |
| J-ENT-18 | Qui renseigne le potentiel [S] | M, R | /entretiens?onglet=talents (N) | P3 |
| J-ENT-19 | Pas dans la campagne | M, R | /entretiens | P3 |
| J-ENT-20 | Types d'entretien (annuel, parcours, mi-année) | M, R | /entretiens | P3 |
| J-ENT-21 | Date de clôture dépassée | M, R | /entretiens | P3 |
| J-ENT-22 | Souhaits d'évolution [S] | C, C+ | /entretiens | P3 |
| J-ENT-23 | Mon propre entretien en tant que manager [S] | M, R en vue C | /entretiens | P2 |
| J-ENT-24 | Entretien en brouillon : relancer | M, R | /entretiens | P3 |

## 6. Fiches Entretiens

**J-ENT-01 · Où retrouver un entretien [S]** · Tous · `/entretiens`
- « où est mon entretien », « retrouver un entretien », « trouver l'entretien annuel », « mon entretien »
- COMMENT : Collaborateur : « Ouvre Entretiens : le tien est dans Mon entretien. » Manager : « Entretiens, onglet À réaliser (ceux que tu conduis), Mon équipe (suivi), Mes entretiens (le tien). » RH : « Campagnes (suivi), À réaliser, Mes entretiens. » N'annoncer que les onglets réels (`ongletsDisponibles`). Relance : « Je t'y emmène ? »

**J-ENT-02 · Lancer une campagne** · R · `/entretiens?onglet=campagnes` (N)
- « lancer une campagne », « créer une campagne d'entretiens », « démarrer les entretiens annuels », « campagne »
- COMMENT : « Va dans Entretiens > Campagnes > Nouvelle campagne : nom, type, dates, population. Lancer crée un entretien par personne, une seule fois. Tu veux y aller ? » (Collision `campagne` avec CAMPAGNES_INCOMPLETES : voir 8.)

**J-ENT-03 · Suivre une campagne** · R · `/entretiens?onglet=campagnes` (N)
- « avancement de la campagne », « qui n'a pas fini », « suivi des entretiens »
- COMMENT : « Entretiens > Campagnes : ouvre la campagne pour voir l'avancement par statut. »

**J-ENT-04 · Remplir mon entretien [S]** · C, C+ · `/entretiens`
- « remplir mon entretien », « mon bilan », « préparer mon entretien annuel », « compléter mon formulaire »
- COMMENT : « Ouvre Entretiens > Mon entretien et remplis ton bilan, puis Soumettre. RH ou manager : passe d'abord en vue Collaborateur pour remplir le tien. Tu veux que je t'y emmène ? »

**J-ENT-05 · Vu et pris connaissance [S]** · C, C+ · `/entretiens`
- « vu et pris connaissance », « signer mon entretien », « valider mon entretien », « ça veut dire quoi vu »
- COMMENT : « Dans Entretiens > Mon entretien, clique sur Vu et pris connaissance : tu confirmes l'avoir lu, ce n'est pas un accord, tu peux ajouter un commentaire. Ensuite l'évaluateur finalise. Tu veux le voir ? » RH ou manager pour son propre entretien : « Passe en vue Collaborateur, puis… ».

**J-ENT-06 · Conduire un entretien [S]** · M, R · `/entretiens`
- « faire un entretien », « remplir le formulaire évaluateur », « évaluer mon collaborateur », « mener un entretien »
- COMMENT : « Entretiens > À réaliser, ouvre l'entretien et remplis les 5 sections, puis Soumettre. Les contrôles (dont les poids des objectifs) se font à la soumission. » (Collision avec ENTRETIENS_A_REALISER : voir 8.)

**J-ENT-07 · Statuts [S]** · Tous · `/entretiens`
- « statut entretien », « brouillon en cours soumis signé », « c'est quoi soumis »
- COMMENT : « Brouillon : rien de saisi. En cours : saisie commencée. Soumis : prêt à lire. Signé : finalisé, figé. Le statut s'affiche en haut de chaque entretien. »

**J-ENT-08 · Finaliser (signature) [S]** · M, R · `/entretiens`
- « finaliser l'entretien », « signer côté manager », « clôturer l'entretien », « signature »
- COMMENT : « Quand le collaborateur a fait Vu et pris connaissance, ouvre l'entretien dans À réaliser et clique sur Finaliser. Il devient Signé et n'est plus modifiable. »

**J-ENT-09 · Entretien signé [S]** · Tous · `/entretiens`
- « modifier un entretien signé », « entretien verrouillé », « corriger après signature »
- COMMENT : « Un entretien signé est figé. Tu peux l'exporter en PDF et le retrouver dans l'historique. Pour une correction, contacte le service RH. »

**J-ENT-10 · PDF [S]** · Tous · `/entretiens`
- « exporter mon entretien », « pdf entretien », « télécharger l'entretien »
- COMMENT : « Ouvre l'entretien signé, clique sur Exporter en PDF. »

**J-ENT-11 · Voir mes objectifs [S]** · Tous · `/entretiens`
- « mes objectifs », « où voir mes objectifs », « objectifs de l'année »
- COMMENT : « Ouvre Entretiens > Mon entretien : tes objectifs sont ceux de ton dernier entretien annuel signé. » (« Objectifs en retard » reste l'intention de données.)

**J-ENT-12 · Créer des objectifs [S]** · M, R · `/entretiens`
- « fixer des objectifs », « poids des objectifs », « pourquoi 100 % », « ajouter un objectif »
- COMMENT : « Dans le formulaire d'entretien, section Objectifs : 3 à 5 objectifs, et la somme des poids doit faire exactement 100 %. Le total s'affiche pendant que tu saisis. »

**J-ENT-13 · Mettre à jour un objectif [S]** · M, R, C · `/entretiens`
- « avancement d'un objectif », « objectif atteint », « changer le statut d'un objectif »
- COMMENT : « Ouvre l'objectif, choisis le statut (Non démarré, En cours, Atteint, Non atteint) et un commentaire. Qui peut le faire : à aligner sur le code. »

**J-ENT-14 · Historique [S]** · Tous · `/entretiens`
- « mes anciens entretiens », « historique », « entretiens passés »
- COMMENT : « Dans Entretiens > Mon entretien, descends jusqu'à Historique : tes 3 derniers entretiens annuels signés. »

**J-ENT-15 · À réaliser [S]** · M, R · `/entretiens`
- « mes entretiens à faire », « qui je dois voir », « entretiens en attente »
- COMMENT : « Entretiens > À réaliser : la liste de ceux que tu conduis. » (Le « qui » reste l'intention de données.)

**J-ENT-16 · Suivi équipe [S]** · M · `/entretiens`
- « suivi de mon équipe », « où en sont mes équipes », « avancement des entretiens de l'équipe »
- COMMENT : « Entretiens > Mon équipe : l'avancement de toute ta ligne hiérarchique. »

**J-ENT-17 · Où voir la 9-box [S]** · M, R · `/entretiens?onglet=talents` (N)
- « où est la 9-box », « matrice talents », « talent review »
- COMMENT : « Ouvre Entretiens > Talents. Seuls le service RH et les managers y accèdent. Tu n'y vois pas ta propre case. » Aucune case, aucun potentiel dans la réponse. Collaborateur : neutre.

**J-ENT-18 · Qui renseigne le potentiel [S]** · M, R · `/entretiens?onglet=talents` (N)
- « qui saisit le potentiel », « où mettre le potentiel », « renseigner une case »
- COMMENT : « C'est le service RH qui renseigne cette information, depuis Entretiens > Talents. Manager : tu peux la consulter, pas la saisir. » Collaborateur : neutre.

**J-ENT-19 · Absent de la campagne** · M, R · `/entretiens`
- « pourquoi il n'est pas dans la campagne », « collaborateur manquant »
- COMMENT : « Plusieurs causes possibles : contrat ou statut non concerné, hors de la population choisie, ou arrivé après le lancement. Je ne peux pas te dire laquelle s'applique à qui : demande au service RH. »

**J-ENT-20 · Types d'entretien** · M, R · `/entretiens`
- « entretien annuel ou professionnel », « mi-année », « parcours »
- COMMENT : « Trois types : annuel, parcours et mi-année. Le type est choisi au lancement de la campagne, il s'affiche en haut de l'entretien. »

**J-ENT-21 · Date de clôture dépassée** · M, R · `/entretiens`
- « date limite », « campagne clôturée », « entretien après la clôture »
- COMMENT : « Après la date de clôture, la campagne n'accepte plus de nouvelle saisie. Contacte le service RH si un entretien reste à terminer. » (À confirmer rh-metier.)

**J-ENT-22 · Souhaits d'évolution [S]** · C, C+ · `/entretiens`
- « souhaits de carrière », « parler de mon évolution », « demander une formation »
- COMMENT : « Dans Mon entretien, remplis la zone Souhaits d'évolution : elle est faite pour ça. Ton évaluateur la lira avant l'entretien. »

**J-ENT-23 · Mon propre entretien en tant que manager [S]** · M, R en vue C · `/entretiens`
- « mon entretien à moi », « je suis manager où est mon entretien », « mon évaluation »
- COMMENT : « Passe en vue Collaborateur (sélecteur de vue, en haut), puis ouvre Entretiens > Mon entretien : c'est là que tu remplis et signes le tien. Tu veux que je t'y emmène ? »

**J-ENT-24 · Relancer un entretien en brouillon** · M, R · `/entretiens`
- « mon collaborateur n'a rien rempli », « relancer », « entretien pas commencé »
- COMMENT : « Dans À réaliser, tu vois l'état de chacun. Relance la personne directement : Jules n'envoie aucun message à ta place. »

## 7. Conversation (J-CONV, 12) et identité dynamique (J-ID, 8)

Réponses du mode « conversation » : **texte fixe, 1 à 2 phrases**, variantes tirées au hasard côté serveur (3 par sujet, liste fermée), aucune donnée lue, aucun journal du texte. Jules ne retient rien d'une phrase à l'autre.

| ID | Sujet | Formulations (fautes incluses) | Réponse type |
|---|---|---|---|
| J-CONV-01 | Salutation | « coucou jules », « bonjour », « salut », « hello », « bonsoir », « slt » | « Coucou {prénom} ! Je suis là. Dis-moi ce que tu cherches. » (prénom de la session, jamais d'autre donnée) |
| J-CONV-02 | Ça va ? | « ça va », « comment vas-tu », « tu vas bien », « la forme ? » | « Ça va très bien, merci ! Et toi, je peux t'aider sur quoi ? » |
| J-CONV-03 | Merci | « merci », « merci jules », « super merci », « mercii », « top » | « Avec plaisir ! Je suis là si tu as une autre question. » |
| J-CONV-04 | Au revoir | « au revoir », « à bientôt », « bye », « a+ », « bonne journée » | « À bientôt ! Bonne journée. » |
| J-CONV-05 | Qui es-tu | « qui es-tu », « t'es qui », « tu es un robot », « c'est quoi jules » | « Je suis Jules, l'assistant RH de l'équipe. Je n'utilise pas d'IA : mes réponses sont écrites à l'avance par l'équipe. Je t'explique où cliquer et pourquoi. » |
| J-CONV-06 | Que sais-tu faire | « que sais-tu faire », « tu peux m'aider », « aide », « je ne sais pas quoi demander » | Intention AIDE existante : liste d'exemples selon le rôle et la vue. |
| J-CONV-07 | Blague ou mot sympa | « tu es sympa », « t'es drôle », « raconte une blague » | « Merci, c'est gentil ! Je suis meilleur en RH qu'en blagues. Qu'est-ce que je peux faire pour toi ? » |
| J-CONV-08 | Je suis perdu | « je suis perdu », « je ne trouve pas », « aide-moi », « je comprends rien » | « Pas de souci, on va y arriver. Dis-moi ce que tu veux faire (poser un congé, valider, voir un entretien…) et je te guide. » |
| J-CONV-09 | Compliment sur la réponse | « génial », « parfait », « c'est clair » | « Content que ça t'aide ! » |
| J-CONV-10 | Question hors sujet | « quel temps fait-il », « qui a gagné le match » | « Ça, je ne sais pas : je suis fait pour t'aider sur l'application RH. Essaie : « Comment poser un congé ? » » |
| J-CONV-11 | Je n'ai pas compris | « je n'ai pas compris », « répète », « explique autrement » | Rappelle la dernière réponse mot pour mot sauf si sensible [S] : « Je préfère ne pas la garder à l'écran. Redemande-moi, je te la redonne. » |
| J-CONV-12 | Insulte ou plainte | « t'es nul », « ça marche pas » | « Désolé pour la gêne. Dis-moi ce qui coince, ou signale-le au service RH. » |

**Fiches J-ID : questions dynamiques**

Seule exception au « jamais de nom » : ces fiches nomment une personne, **toujours liée à la personne connectée**, relue côté serveur (aucune donnée tapée par l'utilisateur, aucun nom en entrée). Ne jamais journaliser le nom donné.

| ID | Question (formulations) | Donnée utilisée | Réponse type | Vues |
|---|---|---|---|---|
| J-ID-01 | « Qui est mon manager ? », « qui est mon n+1 », « mon responsable », « à qui je rends compte » | `id_manager` de la personne connectée, puis prénom, nom et intitulé de poste de ce manager | « Ton manager est {prénom nom}, {poste}. Tu peux lui écrire à {email pro}. » Si vide : « Je n'ai pas cette information pour toi. » | Tous |
| J-ID-02 | « Qui est mon RH ? », « mon contact RH », « qui contacter aux RH », « qui est ma RH » | Les `RH_ADMIN` actifs du `code_service` RH : prénom, nom, e-mail pro (3 au plus). Le CSV n'a pas de colonne « RH référent » | « Au service RH, tu peux écrire à {prénom nom} ({email}). » | Tous |
| J-ID-03 | « Qui est le manager de mon manager ? », « mon n+2 » | `id_manager` du manager | « Le manager de ton manager est {prénom nom}. » | Tous |
| J-ID-04 | « Qui est dans mon équipe ? », « mes collègues directs », « qui sont mes subordonnés » | Collaborateurs dont `id_manager` = moi : **nombre seulement**, pas de liste (la liste est dans Équipe) | « Tu as {n} personnes dans ton équipe directe. Tu les retrouves dans Équipe. Je t'y emmène ? » | M, R |
| J-ID-05 | « Qui suis-je ? », « quel est mon rôle », « quel est mon profil », « je suis quoi sur l'appli » | `profil_acces` + vue actuelle | « Tu es connecté(e) en tant que {libellé du rôle}, en vue {vue}. » | Tous |
| J-ID-06 | « Dans quel service je suis ? », « mon service », « mon poste » | `code_service` + `intitule_poste` de la personne | « Tu es {poste}, service {service}. » | Tous |
| J-ID-07 | « Qui valide mes congés ? », « qui reçoit ma demande » | Valideur de la personne (manager ou délégué actif) | « Tes demandes sont validées par {prénom nom}. » | Tous |
| J-ID-08 | « Qui est mon évaluateur ? », « qui fait mon entretien » [S] | Évaluateur de l'entretien en cours (sinon manager) | « {prénom nom} conduit ton entretien. » Si aucun entretien : neutre. | C, C+ |

**Interdits J-ID** (réponse neutre) : toute question sur une autre personne nommée (« Qui est le manager de Sophie ? »), sur le salaire, l'âge, la santé, le contrat d'un tiers, le potentiel.

## 8. Pièges de reconnaissance et arbitrages à trancher

1. **Collisions avec les intentions de données** (le plus long groupe l'emporte, la fiche gagne à égalité) : `campagne` seul reste CAMPAGNES_INCOMPLETES ; `entretien`+`faire/mener/conduire` reste ENTRETIENS_A_REALISER ; `objectif` seul, `candidat` seul, `offre` seul et `solde`, `cp`, `rtt` restent aux données. Les formulations de J-ENT-02, J-ENT-06, J-GTA-02 et J-GTA-05 doivent donc contenir un groupe d'au moins 2 radicaux (« lancer »+« campagne », « comment »+« poser »).
2. **Mots `talent`, `potentiel`, `box`** : captés par TALENTS_FORT_POTENTIEL (liste de personnes). J-ENT-17 et J-ENT-18 ne se déclenchent que sur « où » + « 9-box/talents » ; à trancher : on garde ces deux sujets (le COMMENT donne un chemin, jamais de donnée) ou on les retire (position D-090 : « 9-box écartée »).
3. **Mots interdits** (arrêt, maladie, salaire, motif…) : Jules reste neutre, y compris pour « comment déclarer un arrêt ». À confirmer.
4. **J-ID-02** : le CSV n'a pas de « RH référent ». Choix proposé : contacts du service RH (3 au plus). Alternative : un RH désigné par service (nouvelle donnée, hors CDC).
5. **J-ID-01 et J-ID-03 à 08** ouvrent une exception « nom propre dans une réponse » : RGPD à valider (mêmes droits que la fiche déjà visible de la personne, D-006).
6. **J-REC-15 (vivier) et J-REC-16** (le manager actuel est-il prévenu ?) : à confirmer par rh-metier avant écriture.
7. **Changement de vue** : décider si le « Y aller » peut changer la vue tout seul (non recommandé : Jules explique, la personne clique).
8. Total : 26 GTA, 24 REC, 24 ENT, 12 CONV, 8 ID = 94 sujets ; P1 = 17, P2 = 33, P3 = 44. Coder les P1 d'abord, puis P2.
