# Export de 3 listes supplémentaires : absences, candidats, entretiens (RG-EXP)

> **Statut : Proposée** (rh-metier, 20/11/2026). Chantier 3 du plan avant soutenance, validé par D-099. Aucune maquette, audit RGPD ni code à ce stade.
> **Sources** : `docs/produit/plan-avant-soutenance.md` (chantier 3) ; RG-GTA-104 à 109 (`rectifications-d053.md`, partie D) ; D-080 (CSV) ; D-006, D-024 ; RG-GTA-84, 85, 86, 98 ; RG-REC-08, 09, 17, 21 ; RG-ENT-12, 13 ; `src/lib/export/` (moteur, CSV, Excel déjà en place pour 6 tableaux).
> **Idée directrice** : un fichier exporté **sort de l'application** et n'est plus protégé par les droits. On exporte le **strict nécessaire**, **ce que la personne voit déjà à l'écran**, jamais plus. Les 3 nouvelles listes **réutilisent le moteur existant** (mêmes protections, mêmes limites, même journal) : aucune règle de sécurité nouvelle, seulement des périmètres et des colonnes.

---

## RG-EXP-01 — Listes exportables, qui exporte, formats
**Statut** : Proposée
**Source** : plan chantier 3 ; RG-GTA-104 (pt 1, 3, 4) ; RG-GTA-98 ; D-080.
**Règle** :
1. Trois listes s'ajoutent aux 6 de RG-GTA-104. **RG-EXP-01 complète RG-GTA-104 point 2**, qui les excluait « pour l'instant » (D-059) ; D-099 lève cette exclusion pour ces trois listes seulement.

| Liste (identifiant technique) | RH_ADMIN (vue RH) | MANAGER (vue manager) | COLLABORATEUR |
|---|---|---|---|
| **Absences** (`absences`) : demandes d'absence | oui, toutes | oui, sa ligne, absences validées seulement | **non** |
| **Candidats** (`candidats`) : candidats d'**une** offre | oui | oui, **offres qui lui sont rattachées** seulement | **non** |
| **Entretiens** (`entretiens`) : entretiens d'**une** campagne | oui | oui, sa ligne, sans sa propre ligne | **non** |

2. **Le COLLABORATEUR n'a ni bouton ni accès** : décision (voir « Pourquoi rien »). Il voit déjà ses propres lignes à l'écran ; un fichier ne lui apporte rien et seule la fiche PDF d'entretien Signé lui est destinée (RG-ENT-10).
3. Formats : **CSV et Excel**, au choix de la personne, car le composant commun les propose déjà pour les 6 tableaux (D-080). Aucun autre format.
4. L'export suit la **vue active** (RG-GTA-98) : un RH_ADMIN en vue manager n'exporte que ce que le manager exporterait ; en vue collaborateur, aucun bouton.
5. Un autre tableau (journal des absences, onboarding, historique d'entretiens, 9-box, page Talent) **n'est pas exportable**.
**Pourquoi rien pour le collaborateur** : il est la **personne concernée**, pas le gestionnaire ; son besoin (preuve de ses absences) est couvert par son historique et la fiche PDF ; ajouter un export multiplie les fichiers en circulation sans besoin métier, et une exception « ses propres lignes » complique la recette (3 rôles × 3 listes).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- 1021 (alternant, MANAGER) : même droit que tout manager, pour sa ligne.
- Manager d'une équipe vide : bouton présent, mais « Aucune ligne à exporter » (RG-GTA-104, cas limite).
**Critères d'acceptation** :
- **Étant donné** 1004 (COLLABORATEUR), **quand** il cherche « Exporter » sur ses absences, **alors** aucun bouton n'existe **et** un appel direct à l'export `absences`, `candidats` ou `entretiens` est refusé (« Oups, cette page n'est pas pour toi. ») sans aucun fichier.
- **Étant donné** 1091 passée en « Vue collaborateur » le 15/12/2026, **quand** elle appelle directement l'export `absences`, **alors** le serveur refuse.
- **Étant donné** un appel avec le nom de liste `salaires` ou `journal-absences`, **quand** 1091 l'envoie, **alors** le serveur refuse comme un tableau inconnu.
**Simplification assumée** : 3 listes seulement, pas d'export paramétrable (S-EXP-01).

---

## RG-EXP-02 — Protections communes (identiques aux exports existants)
**Statut** : Proposée
**Source** : RG-GTA-105 (pt 1, 2, 5), 107 ; `src/lib/export/csv.ts` ; D-080 ; RGPD art. 32.
**Règle** : les trois listes appliquent **sans exception** :
1. **Ce qui est affiché est ce qui est exporté** : filtres, recherche, tri et colonnes choisies, **sur toutes les pages**. Le serveur **recalcule** les lignes ; il ne reprend rien du navigateur.
2. **Formules neutralisées** : tout **texte** qui commence par `=`, `+`, `-`, `@`, une tabulation ou un retour chariot reçoit une apostrophe en CSV (et est écrit comme texte en Excel). Les **nombres** ne sont pas touchés. Cela vaut pour les **noms, prénoms, intitulés d'offre, noms de campagne et sources** saisis par des personnes (zone à risque pour les candidats, dont la saisie est libre).
3. **CSV** : séparateur `;`, **UTF-8 avec BOM**, dates JJ/MM/AAAA, décimales à la virgule, fins de ligne `\r\n`, valeurs contenant `;`, guillemet ou saut de ligne entre guillemets. **Excel** : vraies dates, une feuille « Informations » (liste, date et heure de Paris, vue, nombre de lignes, mention « Document confidentiel — données personnelles. Ne pas diffuser. »), sans nom de l'auteur ni texte de recherche.
4. Le fichier est fabriqué **en mémoire**, **jamais conservé** sur le serveur.
5. Une **colonne non autorisée** à la personne refuse **tout** l'export (rien n'est envoyé).
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Source de candidat « =HYPERLINK(...) » : cellule texte `'=HYPERLINK(...)`, jamais exécutée.
- Nom contenant un point-virgule (« DUPONT; Marie ») : entre guillemets, une seule cellule.
- Accents (« Léa », « Présélectionné ») : lisibles à l'ouverture directe dans Excel grâce au BOM.
**Critères d'acceptation** :
- **Étant donné** un candidat fictif de source `=1+1` saisi sur l'offre « Chargé(e) de paie », **quand** 1091 exporte les candidats en CSV, **alors** la cellule contient `'=1+1` **et** le fichier commence par l'octet BOM UTF-8 **et** les colonnes sont séparées par `;`.
- **Étant donné** la recherche « fon » affichée, **quand** 1091 exporte les absences, **alors** le fichier contient exactement les lignes filtrées, toutes pages comprises, **et** « fon » n'apparaît nulle part (ni fichier, ni nom du fichier, ni journal).
**Simplification assumée** : neutralisation par apostrophe en CSV (S-RX-06, RG-GTA-107).

---

## RG-EXP-03 — Absences : périmètre et lignes
**Statut** : Proposée
**Source** : RG-GTA-84, 85, 86, 98, 106 pt 4 ; D-006, D-024, D-077.
**Règle** :
1. **RH_ADMIN (vue RH)** : les demandes de **tous** les collaborateurs, **tous statuts sauf Brouillon** (En attente, Validée, Refusée, Annulée), sur la période affichée (par défaut les **12 derniers mois** et les demandes à venir, RG-GTA-84). Les inactifs n'y figurent que s'ils sont affichés à l'écran (D-024).
2. **MANAGER (vue manager)** : les absences **« Validée » seulement**, des **actifs de sa ligne hiérarchique** (D-006), **jamais les siennes**, **jamais d'inactif** (RG-GTA-106 pt 4). Une demande En attente, Refusée ou Annulée n'y figure jamais : il ne voit pas ce qui n'est pas encore une absence (RG-GTA-85).
3. Une ligne = une demande. Une demande à cheval sur deux mois reste **une** ligne.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Maladie prise en compte (RG-GTA-61) : pour le manager, **une ligne comme les autres**, sans le type (RG-EXP-04).
- Demande Annulée après validation (RG-GTA-78) : RH la voit « Annulée » ; le manager ne la voit plus.
- Brouillon : jamais exporté, pour personne.
**Critères d'acceptation** :
- **Étant donné** une Maladie de 1004 prise en compte du 14/12/2026 au 15/12/2026 et un CP En attente de 1004 du 21/12/2026 au 23/12/2026, **quand** 1002 exporte les absences le 14/12/2026, **alors** le fichier contient **1 ligne** pour 1004 (14/12 au 15/12) **et aucune ligne** pour le CP En attente.
- **Étant donné** les mêmes demandes, **quand** 1091 exporte les absences, **alors** le fichier contient **2 lignes** pour 1004 : une « Validée », une « En attente » (durée 3,0).
- **Étant donné** 1094, **quand** il exporte les absences, **alors** aucune ligne ne porte sur 1094 lui-même **ni** sur un collaborateur hors de sa ligne.
**Simplification assumée** : aucune.

---

## RG-EXP-04 — Absences : colonnes exportées et exclues
**Statut** : Proposée
**Validation** : non validée (question QX-01)
**Source** : RG-GTA-106 (pt 1 et 2) ; RG-GTA-85 ; RG-GTA-72 pt 8 ; D-077 ; RGPD art. 9 (donnée de santé).
**Règle** :
1. **RH_ADMIN** : Identifiant, Nom, Prénom, Service, Date de début, Date de fin, Matin ou après-midi (début, fin), **Durée en jours ouvrés** (une décimale, RG-GTA-55), **Statut**, Date de la demande.
2. **MANAGER** : Nom, Prénom, **« Absent(e) »**, Date de début, Date de fin, Matin ou après-midi (comme « Qui est absent cette semaine ? », RG-GTA-106). Ni durée, ni service, ni statut (tout est « Validée »).
3. **Jamais exporté, pour aucun rôle** : **type d'absence** (CP, RTT, Maladie, Sans solde, Autre), **commentaire**, **motif de refus**, **justificatif**, **nom du valideur ou du délégataire**, soldes avant et après, alerte de solde. **Le mot « Maladie » n'apparaît dans aucune cellule, ni dans la feuille « Informations ».**
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Durée 0,5 (demi-journée) : « 0,5 » en CSV (virgule).
- Demande du lundi 21/12/2026 au mercredi 23/12/2026 : durée **3,0** ; du jeudi 24/12 au lundi 28/12/2026 : **2,0** (25/12 férié, week-end).
- Un RH_ADMIN réclame le type « pour son suivi » : refusé ici (option B de QX-01 écartée par la recommandation).
**Critères d'acceptation** :
- **Étant donné** la Maladie de 1004 du 14/12/2026 au 15/12/2026, **quand** 1091 et 1002 exportent, **alors** aucune cellule, aucun en-tête et aucune feuille ne contient « Maladie », « arrêt » ni un type ; 1091 lit la durée 2,0 **et** 1002 lit « Absent(e) » sans durée.
- **Étant donné** 1002 qui ajoute par appel direct la colonne « Statut » ou « Type », **quand** le serveur reçoit la demande, **alors** il refuse tout l'export (« Colonne non disponible ») sans fichier.
- **Étant donné** un refus de CP de 1004 avec motif « Période de clôture », **quand** 1091 exporte, **alors** la ligne est « Refusée » **et** le motif n'apparaît nulle part.
**Simplification assumée** : le RH n'a pas le type dans l'export (cohérent avec RG-GTA-106 pt 2, qui vaut déjà pour lui).

---

## RG-EXP-05 — Candidats : périmètre (une offre à la fois)
**Statut** : Proposée
**Source** : RG-REC-08, 09, 17, 21 ; CNIL (conservation 2 ans) ; D-031, D-042.
**Règle** :
1. L'export part **d'une offre** (le Kanban ou la liste des candidats de l'offre) : **une offre = un fichier**. Pas d'export transverse « tous les candidats de l'entreprise ».
2. **RH_ADMIN** : toute offre. **MANAGER** : **uniquement** une offre qui lui est **rattachée** (RG-REC-08). **L'extension à la ligne hiérarchique ne s'applique pas** : 1094 ne peut pas exporter l'offre rattachée à 1002.
3. L'export reprend le filtre par étape affiché ; par défaut toutes les étapes (Nouveau, Présélectionné, Entretien planifié, Offre envoyée, Intégré, Refusé).
4. Les candidatures **purgées** (au-delà de 2 ans, RG-REC-21) n'existent plus : elles ne sortent pas.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Offre Pourvue ou Annulée : exportable par le RH et le manager rattaché, comme elle est consultable.
- Offre sans candidature : « Aucune ligne à exporter ».
- Appel avec l'identifiant d'une offre inexistante ou non rattachée : refus **neutre**, qui ne révèle pas son existence (RG-REC-07).
**Critères d'acceptation** :
- **Étant donné** l'offre « Chargé(e) de paie » rattachée à 1002 avec Léa MARCHAND (15/12/2026), Karim BENALI (16/12/2026) et Julie ROUSSEAU (17/12/2026), **quand** 1002 exporte, **alors** le fichier contient 1 en-tête et **3 lignes**.
- **Étant donné** la même offre, **quand** 1094 appelle directement l'export de cette offre, **alors** le serveur refuse **et** aucune donnée de candidat n'est renvoyée.
- **Étant donné** un filtre « Refusé » affiché avec 1 candidat, **quand** 1091 exporte, **alors** le fichier contient 1 ligne.
**Simplification assumée** : pas d'export global des candidats (S-EXP-02).

---

## RG-EXP-06 — Candidats : colonnes exportées et exclues
**Statut** : Proposée
**Validation** : non validée (question QX-02)
**Source** : RG-REC-09, 13, 17, 18, 19, 20, 27 ; RG-GTA-106 pt 2 ; RGPD art. 5 §1 c ; L1221-6 (simplifié).
**Règle** :
1. **Colonnes exportées (RH_ADMIN et MANAGER rattaché, identiques)** : Offre (intitulé), Nom, Prénom, **Étape** (colonne du Kanban), Date de candidature, Source.
2. **Jamais exporté** : e-mail, téléphone, **CV**, **notes d'entretien**, **motif de refus** (la colonne « Refusé » est lue comme étape, sans le pourquoi), compétences déclarées, historique des mouvements, date de fin de conservation, tout score ou classement (il n'y en a pas, RG-REC-27).
3. Aucune colonne ne peut être **ajoutée** : liste fermée côté serveur.
**Rôles concernés** : RH_ADMIN, MANAGER rattaché.
**Cas limites** :
- Candidat interne (collaborateur qui postule, RG-REC-22) : exporté comme les autres, **sans** lien ni identifiant de collaborateur.
- Candidat « Refusé » : étape « Refusé », sans motif, y compris pour le RH.
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND (`lea.marchand@example.org`, 06 39 98 00 01) et un motif de refus saisi pour Karim BENALI, **quand** 1091 exporte l'offre, **alors** ni l'adresse, ni le numéro, ni le motif, ni une note n'apparaissent **et** les colonnes sont exactement : Offre, Nom, Prénom, Étape, Date de candidature, Source.
- **Étant donné** 1002 qui ajoute la colonne « E-mail » par appel direct, **quand** le serveur la reçoit, **alors** il refuse tout l'export.
**Simplification assumée** : pas de coordonnées dans l'export : le contact se fait dans l'application.

---

## RG-EXP-07 — Entretiens : périmètre (une campagne à la fois)
**Statut** : Proposée
**Validation** : non validée (question QX-03)
**Source** : RG-ENT-12, 13, 26 ; D-006 ; RG-GTA-98.
**Règle** :
1. L'export part **d'une campagne** : **une campagne = un fichier**, avec le filtre de statut affiché.
2. **RH_ADMIN** : tous les entretiens de la campagne. **MANAGER** : les entretiens des **actifs de sa ligne hiérarchique** (lecture, RG-ENT-13), **hors le sien** ; il ne voit pas une campagne dont aucun membre de sa ligne n'est ciblé.
3. L'export reprend la **liste de campagne** : une ligne par entretien, **sans contenu**.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Entretien « Non réalisé — départ » (RG-ENT-14) : exporté pour le RH, **pas** pour le manager (inactif exclu).
- Campagne annulée ou clôturée : exportable.
- 1049, hors campagne : aucune ligne.
**Critères d'acceptation** :
- **Étant donné** la campagne VENTES (13 entretiens, dont 2 Signés), **quand** 1091 exporte, **alors** 13 lignes dont 2 « Signé ».
- **Étant donné** 1094 qui exporte cette campagne, **quand** on ouvre le fichier, **alors** il ne contient ni sa propre ligne ni un collaborateur hors de sa ligne.
- **Étant donné** 1042 (COLLABORATEUR), **quand** elle appelle l'export des entretiens, **alors** le serveur refuse.
**Simplification assumée** : pas d'export multi-campagnes.

---

## RG-EXP-08 — Entretiens : colonnes exportées et exclues
**Statut** : Proposée
**Source** : RG-ENT-12, 18, 19, 26 ; RG-GTA-106 pt 2 ; CDC §8.
**Règle** :
1. **Colonnes exportées (RH_ADMIN et MANAGER)** : Campagne (nom), Type de campagne, Nom, Prénom, Service, Évaluateur (nom et prénom), **Statut** (Brouillon, En cours, Soumis, Signé, Non réalisé), Date de clôture de la campagne, **En retard** (Oui ou Non, RG-ENT-12).
2. **Exception validée le 28/12/2026 (D-673, RG-ENT-95)** : le rapport « Suivi des objectifs » exporte l'intitulé, le poids, l'échéance, l'avancement et le statut des objectifs (jamais les commentaires). **Hors ce rapport, jamais exporté, pour aucun rôle, RH compris** : **potentiel** et **position dans la 9-box**, **évaluation et niveaux de notation** (5 niveaux), **notes et commentaires** de l'évaluateur ou de l'évalué, **objectifs et poids**, **souhaits**, **salaire**, date de naissance. **L'export ne contient que l'avancement, jamais le contenu.**
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- « En retard » = non Signé après la date de clôture (RG-ENT-12) : 1056 le 01/04/2027, évaluateur 1044 : « Oui ».
- Un évaluateur est un RH_ADMIN désigné (collaborateur sans manager, RG-ENT-14) : son nom apparaît comme les autres.
**Critères d'acceptation** :
- **Étant donné** un potentiel 3 saisi pour 1056 et une évaluation « Dépasse les attentes » signée, **quand** 1091 exporte la campagne, **alors** ni « potentiel », ni « 9-box », ni « Dépasse les attentes », ni une note ne figurent dans le fichier.
- **Étant donné** le 01/04/2027 et l'entretien de 1056 non Signé (évaluateur 1044), **quand** 1091 exporte, **alors** la ligne de 1056 indique le statut courant, l'évaluateur « 1044 » (nom et prénom) et « En retard : Oui ».
**Simplification assumée** : aucune.

---

## RG-EXP-09 — Exclusions absolues (valables pour les trois listes)
**Statut** : Proposée
**Source** : RG-GTA-106 pt 2 ; RG-ENT-18, 26 ; RG-REC-13, 20 ; RGPD art. 5 et 9.
**Règle** : ne sortent **jamais**, pour aucun rôle ni aucune colonne : salaire et taux horaire, date de naissance et âge, **type d'absence** (Maladie en particulier), commentaire ou motif de refus d'absence, **motif de refus de candidature**, **notes** d'entretien (recrutement ou évaluation), **potentiel**, **9-box**, **évaluations** et objectifs, identifiants de connexion, CV. Une **préférence de colonnes** enregistrée qui contient une colonne interdite est **ignorée** par l'écran et **refusée** par l'export.
**Rôles concernés** : tous.
**Cas limites** :
- Colonne interdite demandée « par erreur » : l'export entier est refusé, rien n'est partiel.
**Critères d'acceptation** :
- **Étant donné** les trois fichiers exportés par 1091 le 15/12/2026, **quand** on cherche 5850,40 (salaire de 1091), 24/11/1981 (naissance de 1001) et « Maladie » dans toutes les cellules et en-têtes, **alors** aucun résultat.
**Simplification assumée** : aucune.

---

## RG-EXP-10 — Journalisation de chaque export
**Statut** : Proposée
**Source** : RG-GTA-109 ; CDC §11 ; `TraceExport` du moteur ; RGPD art. 5 §2 et 32.
**Règle** : chaque export, **réussi ou refusé**, est enregistré **avant** l'envoi du fichier (si la trace ne peut pas être écrite, pas d'export), de façon **non modifiable** : date et heure, **identifiant de l'auteur**, profil, vue active, **liste** (`absences`, `candidats` ou `entretiens`), **format** (CSV ou Excel), **nombre de lignes**, **liste des colonnes**, filtres **par code** seulement (statut, étape, service), **identifiant de l'offre ou de la campagne** (nombre interne, pas un nom) et, en cas de refus, le **motif** (droits, vue, vide, trop de lignes, trop d'exports, colonne interdite). **Jamais** dans le journal : un nom, un prénom, un e-mail, une valeur du fichier, le texte de recherche libre (seulement « recherche : présente »). Lisible par les RH_ADMIN.
**Rôles concernés** : RH_ADMIN (lecture) ; système.
**Cas limites** :
- Export refusé pour droits (1004) : tracé « refusé — 1004 — droits insuffisants », sans ligne ni colonne.
- Deux exports dans la même minute : deux lignes de journal.
**Critères d'acceptation** :
- **Étant donné** que 1002 exporte en CSV les candidats de l'offre « Chargé(e) de paie » (3 lignes) le 15/12/2026 à 14 h 30, **quand** 1091 ouvre le journal, **alors** elle lit « 15/12/2026 14:30 — 1002 — Vue manager — candidats — CSV — 3 lignes — colonnes : Offre, Nom, Prénom, Étape, Date de candidature, Source » **et** aucun nom de candidat.
- **Étant donné** que 1094 appelle l'export de cette offre, **quand** 1091 ouvre le journal, **alors** elle voit « Export refusé — 1094 — candidats — droits ».
**Simplification assumée** : aucune.

---

## RG-EXP-11 — Volume et débit
**Statut** : Proposée
**Source** : RG-GTA-105 pt 4 ; `PLAFOND_LIGNES = 5000`, 5 exports par 10 minutes.
**Règle** : **5 000 lignes** au plus par fichier ; au-delà, « Trop de lignes : affine ta recherche ou tes filtres. », rien n'est exporté. **5 exports par tranche de 10 minutes et par personne**, **tous tableaux confondus** (les 3 listes partagent le compteur des 6 autres). Zéro ligne : « Aucune ligne à exporter. ».
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- 5 000 lignes exactement : accepté ; 5 001 : refusé.
- 6e export dans les 10 minutes : refusé, tracé.
**Critères d'acceptation** :
- **Étant donné** un jeu technique de 5 001 demandes d'absence, **quand** 1091 exporte, **alors** « Trop de lignes… » **et** aucun fichier.
- **Étant donné** que 1091 a fait 5 exports à 14 h 30, **quand** elle tente le 6e à 14 h 35, **alors** « Trop d'exports pour le moment. Réessaie dans quelques minutes. »
**Simplification assumée** : aucune (mêmes seuils que RG-GTA-105).

---

## RG-EXP-12 — Nom du fichier
**Statut** : Proposée
**Source** : RG-GTA-108 ; `nomFichier` du moteur.
**Règle** : `sirh_<liste>_<AAAA-MM-JJ>_<HH>h<MM>.<csv|xlsx>`, minuscules, sans accent ni espace, heure de Paris. `<liste>` vaut `absences`, `candidats` ou `entretiens`. Le nom ne contient **jamais** un nom de personne, un intitulé d'offre, un nom de campagne, un identifiant, un filtre ni un texte de recherche.
**Rôles concernés** : RH_ADMIN, MANAGER.
**Cas limites** :
- Deux exports dans la même minute : même nom ; le navigateur ajoute son suffixe.
**Critères d'acceptation** :
- **Étant donné** 1091 qui exporte les absences en CSV le mardi 15/12/2026 à 14 h 30, **quand** le fichier est téléchargé, **alors** il s'appelle `sirh_absences_2026-12-15_14h30.csv`.
- **Étant donné** 1002 qui exporte les candidats de « Chargé(e) de paie » en Excel le mercredi 16/12/2026 à 09 h 05, **alors** le fichier s'appelle `sirh_candidats_2026-12-16_09h05.xlsx` (sans intitulé d'offre).
**Simplification assumée** : aucune.

---

## Simplifications assumées (S-EXP-xx)

| N° | Simplification | Pourquoi |
|---|---|---|
| S-EXP-01 | 3 listes figées, colonnes en liste fermée, pas d'export paramétrable ni de requête libre | Risque de fuite, recette simple (plan chantier 3) |
| S-EXP-02 | Candidats et entretiens : un fichier par offre ou par campagne, pas d'export global | Minimisation, conservation CNIL |
| S-EXP-03 | Pas de type d'absence, ni d'e-mail ou téléphone de candidat dans les fichiers | Données de santé et minimisation (RGPD art. 5 et 9) |
| S-EXP-04 | Pas d'export pour le collaborateur | Il voit ses propres données à l'écran ; moins de fichiers en circulation |
| S-EXP-05 | CSV neutralisé par apostrophe, pas par analyse du contenu | Reprise de S-RX-06 et RG-GTA-107 |

---

## Questions ouvertes pour l'équipe (3)

- **QX-01 — Type d'absence dans l'export RH des absences.** A. Aucun type pour personne (CP, RTT, Maladie… jamais exportés) ; B. type exporté au RH sauf Maladie, remplacé par « Non détaillé ». **Recommandation : A** : cohérent avec RG-GTA-106 point 2 (déjà validé, y compris pour le RH), la Maladie reste invisible partout, et le RH consulte le type à l'écran.
- **QX-02 — Coordonnées des candidats.** A. Ni e-mail ni téléphone dans l'export ; B. e-mail et téléphone pour le RH seulement. **Recommandation : A** : minimisation (RGPD art. 5 §1 c), le contact se fait dans l'application, et un fichier de coordonnées de candidats est le plus risqué à voir circuler.
- **QX-03 — Entretiens exportés par le manager.** A. Toute sa ligne, sans sa propre ligne ; B. seulement les entretiens dont il est l'évaluateur (RG-ENT-04). **Recommandation : A** : alignée sur sa lecture (RG-ENT-13) et sur D-006 ; le fichier ne contient que l'avancement, jamais le contenu.
