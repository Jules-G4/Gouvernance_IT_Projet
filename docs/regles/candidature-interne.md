# Candidature interne : un collaborateur postule à une offre ouverte (RG-INT)

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Création** : 20/11/2026.
> **Statut du document** : **Proposée**. Aucune règle n'est validée ; seule l'équipe peut les faire passer à « Validée » (circuit CLAUDE.md §7, étape 4).
> **Origine** : demande d'Elsa PAYAN : en vue Collaborateur, dans « Offres ouvertes », « je ne peux pas postuler en interne ».
> **Sources** : CDC §7.1 à §7.3, §7.5, §7.6 ; `docs/regles/module-b-recrutement.md` (RG-REC-02, 03, 06, 07, 08, 10, 11, 13, 14, 16, 17, 18, 19, 21, 28, 29, 30, 32, 34, 35 à 40, 42 à 46) ; `docs/regles/vivier.md` (RG-VIV-03, 08) ; `docs/regles/gta.md` (RG-GTA-26 statut actif ; RG-GTA-65 point 6 et D-077 : action « personnelle » faite en vue Collaborateur) ; `docs/rgpd/module-b-recrutement.md` (R-RB-13) ; décisions D-006, D-008, D-021, D-024, D-031, D-032, D-042 (QJ-12, QS-04), D-071.
> **Numérotation** : RG-INT-01 à RG-INT-16. Simplifications : S-INT-01 à S-INT-09. Questions : Q-INT-01 à Q-INT-03.
> **Aucun code** : ce document dit *quoi*, pas *comment*. Références juridiques citées de mémoire (pas de vérification en ligne dans cette session) : à revérifier sur Légifrance et cnil.fr avant le rendu.

## 0. Lecture rapide

**Pourquoi ce document.** RG-REC-22 (réponse à QB-11, option A) décidait que les candidatures internes n'étaient **pas gérées** ; RG-REC-07 disait « pas de candidature par le collaborateur lui-même ». L'équipe veut maintenant l'inverse : **un collaborateur actif postule lui-même, en un geste, depuis « Offres ouvertes ».** Cela **change la réponse à QB-11 (option B, version prudente)** : la candidature est reliée à la fiche collaborateur **par l'identifiant seulement** (pour le suivi, le retrait et l'intégration), mais **aucune donnée de la fiche autre que l'identité n'est visible côté recrutement**, ce qui répond à l'objection de rgpd-securite (« le manager verrait un collaborateur en tant que candidat ») : il voit une candidature comme les autres, étiquetée « Interne ».

**Le parcours en une phrase.** Le collaborateur ouvre une offre Publiée, vérifie ses informations reprises de sa fiche, ajoute si il le souhaite un court message et un CV, et envoie. Une carte « Nouveau », source « Interne », apparaît dans le Kanban de l'offre (RH_ADMIN et manager rattaché). Le collaborateur suit un **état simple** et peut **retirer** sa candidature. Son manager actuel n'est **pas prévenu** par l'application.

**Changements apportés aux règles existantes** (à répercuter, sans changer les numéros) :

| Règle existante | Amendement |
|---|---|
| RG-REC-10 point 1 | s'ajoute : le **collaborateur éligible** peut créer **sa propre** candidature (RG-INT-06) ; le candidat externe n'a toujours pas de compte |
| RG-REC-10 point 5, `SOURCES_SAISIE` | la liste fermée gagne la valeur **« Interne »**, **non proposée à la saisie manuelle** (comme « Vivier », RG-VIV-08) : elle n'est posée que par RG-INT-06 |
| RG-REC-22 | **remplacée par RG-INT-01 à 16** (statut « Abandonnée » pour RG-REC-22, numéro conservé) |
| RG-REC-07 (simplification « pas de candidature par le collaborateur lui-même ») | levée pour les collaborateurs éligibles |
| RG-REC-06 | s'ajoute : on ne peut pas **réaffecter** une offre à un manager qui y est candidat (RG-INT-03) |
| RG-REC-32, 34 | traitement particulier d'un candidat interne « Intégré » (RG-INT-13) |
| RG-REC-38 | la répartition des sources compte une ligne **« Interne »** (RG-INT-15) |
| RG-VIV-03 | un candidat interne **n'entre pas au vivier** (RG-INT-14) |
| S-REC-13 | **abandonnée**, remplacée par S-INT-01 à 09 |

### Glossaire

| Terme | Sens |
|---|---|
| **Candidature interne** | Candidature créée par un collaborateur actif sur une offre Publiée ; source « Interne » |
| **Collaborateur éligible** | Collaborateur remplissant RG-INT-01 et RG-INT-03 pour une offre donnée |
| **État vu par le collaborateur** | Reçue, En cours, Retenue, Non retenue, Retirée (RG-INT-09) |

---

## 1. Qui peut postuler

### RG-INT-01 — Collaborateurs éligibles
**Statut** : Proposée
**Validation** : non validée (question Q-INT-02)
**Source** : CDC §7 (liste des offres visible de tous) ; RG-GTA-26 ; D-008 ; D-021 ; D-024 ; D-031 ; RG-REC-07
**Règle** :
1. Peut postuler un collaborateur **actif** (RG-GTA-26, recalculé chaque jour) dont le **type de contrat** est **CDI, CDD ou Alternance**, et dont le **profil d'accès** est **COLLABORATEUR ou MANAGER**.
2. **Ne peuvent pas postuler** : (a) un **inactif** (contrat échu ou embauche à venir : son compte est désactivé, il ne peut de toute façon pas se connecter) ; (b) un **freelance** ; (c) un **stagiaire** ; (d) un **RH_ADMIN** (voir RG-INT-03).
3. Justification : un freelance n'est pas salarié (D-008) ; un stagiaire est sous convention de stage et non sous contrat de travail (D-021) : la **mobilité interne** est un droit de salarié. Le stagiaire et le freelance restent invités à passer par le service RH (candidature saisie comme externe, RG-REC-10). Les alternants sont salariés : ils sont admis. Message à l'écran : « Les candidatures internes sont réservées aux salariés. Contacte le service RH. »
4. La candidature se fait depuis la **vue Collaborateur** (comme la pose de congé, D-077, RG-GTA-65 point 6). Un MANAGER en vue Manager ne voit pas le bouton « Postuler » mais « Pour postuler, passe en vue Collaborateur. » ; le serveur refuse l'envoi hors de cette vue (« Oups, cette page n'est pas pour toi. »).
5. Aucune condition d'ancienneté ni d'accord préalable du manager n'est exigée (le CDC n'en prévoit pas).
**Rôles concernés** : COLLABORATEUR, MANAGER (en vue Collaborateur).
**Cas limites** :
- Freelance 1015 (RH_ADMIN et freelance) → exclu deux fois : bouton absent, appel direct refusé.
- CDD dont la `date_fin_contrat` est la veille → inactif le lendemain : bouton absent, compte désactivé.
- Collaborateur actif quand il envoie, devenu inactif ensuite : la candidature **n'est pas supprimée** automatiquement (RG-INT-13 cas limite).
- Alternante 1100 : éligible en théorie mais **sans compte** (D-013), donc ne peut pas se connecter.
**Critères d'acceptation** :
- **Étant donné** 1004 (COLLABORATEUR actif, CDI) en vue Collaborateur et l'offre « Chargé(e) de paie » Publiée, **quand** il ouvre « Offres ouvertes » puis l'offre, **alors** le bouton « Postuler » est présent.
- **Étant donné** 1015 (freelance, RH_ADMIN) connectée en vue Collaborateur, **quand** elle ouvre la même offre ou envoie directement une candidature, **alors** le bouton est absent **et** le serveur refuse, **aucune** carte n'est créée.
- **Étant donné** un collaborateur de test de type Stage (aucun dans le fichier remis, à créer avec RG-REC-34 sur une offre Stage), **quand** il tente de postuler, **alors** le serveur refuse avec « Les candidatures internes sont réservées aux salariés. ».
- **Étant donné** 1002 (MANAGER) en vue Manager, **quand** il appelle directement l'envoi d'une candidature, **alors** le serveur refuse.
**Simplification assumée** : stagiaires et freelances exclus, sans règle d'ancienneté ni circuit d'accord (S-INT-02).

### RG-INT-02 — Conditions sur l'offre : Publiée, clôture, une seule fois
**Statut** : Proposée
**Source** : RG-REC-02, 03, 10, 16 ; RG-REC-13
**Règle** :
1. L'offre doit être **Publiée** (RG-REC-02). Brouillon, Pourvue, Annulée : refus avec un message neutre (RG-REC-07).
2. La **date du jour** doit être **inférieure ou égale** à la date de clôture (la clôture se fait en fin de journée, RG-REC-03 point 2). Après : bouton remplacé par « La date limite de cette offre est dépassée. ». Différence voulue avec la saisie par le RH (RG-REC-03 point 3, avertissement seulement) : ici c'est le **collaborateur** qui agit seul ; le RH peut toujours prolonger la clôture.
3. **Une seule candidature par collaborateur et par offre, à vie** : tant qu'une carte du collaborateur existe sur l'offre, quel que soit son état (y compris Non retenue ou Retirée), une nouvelle candidature est refusée : « Tu as déjà candidaté à cette offre. ». Le contrôle porte sur l'identifiant du collaborateur **et** sur l'e-mail (insensible à la casse), donc il couvre aussi une candidature **externe** saisie par le RH avec le même e-mail (RG-REC-16, RG-INT-06 point 4).
4. Plusieurs candidatures **sur des offres différentes** sont permises (RG-REC-16).
**Rôles concernés** : COLLABORATEUR, MANAGER.
**Cas limites** :
- Dernier jour de clôture (29/01/2027) → possible ; le 30/01/2027 → refusé.
- Double clic sur « Envoyer » → une seule candidature.
- Retrait puis nouvelle candidature sur la même offre → refusée (limite assumée, S-INT-04).
**Critères d'acceptation** :
- **Étant donné** l'offre publiée le 14/12/2026 avec clôture le 29/01/2027, **quand** 1004 envoie sa candidature le 29/01/2027, **alors** elle est enregistrée ; **le 30/01/2027**, elle est refusée avec « La date limite de cette offre est dépassée. ».
- **Étant donné** 1004 déjà candidat à « Chargé(e) de paie », **quand** il renvoie (appel direct), **alors** le serveur refuse **et** la base contient toujours **une** seule carte.
- **Étant donné** une candidature externe saisie par 1091 avec `c.fontaine@entreprise.fr` sur « Chargé(e) de paie », **quand** 1004 postule à cette offre, **alors** le serveur refuse : « Tu as déjà candidaté à cette offre. » (aucun détail sur la saisie par le RH).
- **Étant donné** 1004 candidat « Retiré » (RG-INT-10), **quand** il re-postule à la même offre, **alors** refus.
**Simplification assumée** : pas de nouvelle candidature après retrait (S-INT-04).

### RG-INT-03 — Conflits d'intérêts
**Statut** : Proposée
**Validation** : non validée (question Q-INT-02)
**Source** : D-031 (aucune personne n'évalue ou ne valide sa propre affaire) ; RG-REC-05, 06, 08, 12
**Règle** :
1. **RH_ADMIN** : ne peut jamais postuler, quelle que soit l'offre. Il voit **toutes** les candidatures, leurs notes et motifs, et déplace les cartes (RG-REC-12) : sa propre candidature serait à la fois instruite et consultable par lui. L'exclusion générale est plus simple et plus sûre que de masquer sa carte à lui seul.
2. **Manager rattaché à l'offre** : ne peut pas postuler à **cette** offre (il suit les candidatures, y écrit des notes, refuse). Il peut postuler aux autres.
3. **Créateur de l'offre** : seul un RH_ADMIN crée une offre (RG-REC-05) ; il est déjà exclu par le point 1.
4. **Offre suivie par un membre de son équipe** : un MANAGER ne peut pas postuler à une offre dont le manager rattaché fait partie de **sa propre ligne hiérarchique** (D-006) : un subordonné y instruirait la candidature de son supérieur. Message : « Tu ne peux pas postuler à cette offre. Contacte le service RH. » (sans nommer la raison).
5. **Réaffectation** (RG-REC-06 point 3) : refusée si le nouveau manager a une candidature (quel que soit l'état) sur cette offre : « Ce manager est candidat à cette offre. ».
6. **Cas inverse toléré** : le manager rattaché de l'offre est le **supérieur** (direct ou indirect) du candidat. Ce n'est pas interdit (cas fréquent : mobilité dans son propre service) mais l'application avertit **avant l'envoi**, voir RG-INT-07.
**Rôles concernés** : tous les candidats potentiels.
**Cas limites** :
- 1002, manager rattaché à « Chargé(e) de paie », tente de postuler à son offre → refusé.
- 1094 (DG) tente de postuler à « Chargé(e) de paie » (manager rattaché 1002, un subordonné de 1094) → refusé (point 4).
- Offre réaffectée de 1002 à 1094 pendant que 1004 est candidat → autorisé (1094 n'est pas candidat).
**Critères d'acceptation** :
- **Étant donné** 1091 (RH_ADMIN), **quand** il envoie directement une candidature à « Chargé(e) de paie », **alors** le serveur refuse **et** aucune carte n'est créée.
- **Étant donné** 1002 manager rattaché à « Chargé(e) de paie », **quand** il envoie une candidature à cette offre depuis la vue Collaborateur, **alors** le serveur refuse.
- **Étant donné** 1094 en vue Collaborateur et l'offre « Chargé(e) de paie » (manager rattaché 1002, dans la ligne de 1094), **quand** il tente de postuler, **alors** le serveur refuse avec « Tu ne peux pas postuler à cette offre. Contacte le service RH. ».
- **Étant donné** 1002 candidat à une offre de test suivie par 1094 (non candidat), **quand** 1091 réaffecte l'offre à 1002, **alors** refus : « Ce manager est candidat à cette offre. ».
**Simplification assumée** : pas de gestion de suppléance quand un conflit empêche l'instruction (S-INT-03).

---

## 2. Ce que le collaborateur fournit et ce qui est repris

### RG-INT-04 — Saisie du collaborateur : message, CV, compétences
**Statut** : Proposée
**Source** : RG-REC-17, 18, 19 ; RG-FIL-16 ; CNIL (minimisation) ; C. trav., art. L1132-1 (non-discrimination, simplifié)
**Règle** : le formulaire « Postuler » propose uniquement :
1. **Message** facultatif : texte libre de **300 caractères au plus**, avec la consigne « Parle de ton intérêt pour le poste. N'indique pas d'information de santé, familiale ou syndicale. ». Les contrôles existants s'appliquent : refus d'une valeur commençant par `=`, `+`, `-`, `@` (D-026), refus des mots sensibles de la liste fermée de RG-FIL-16 (« Ce texte ne semble pas lié au poste. »). **Pas de liste fermée** : un texte court garde l'intérêt de la candidature sans demander de saisie lourde ; le risque (donnée sensible saisie) est réduit par la consigne, le plafond et le filtre (S-INT-05).
2. **CV** facultatif : mêmes règles que RG-REC-18 (PDF de 2 Mo au plus ou lien `https://`). Peut être livré en dernier : son absence ne bloque pas la fonctionnalité.
3. **Compétences** : **préremplies** depuis `competences_cles` de la fiche du collaborateur, **affichées avant envoi**, que le collaborateur peut **retirer, modifier ou compléter** (20 au plus, 50 caractères chacune, RG-REC-19). Ce sont ensuite des **compétences déclarées** (une **copie** : une modification ultérieure de la fiche ne change pas la candidature, et inversement). Elles alimentent le comparatif de RG-REC-19 (sans score).
4. **Téléphone** : non demandé (il n'existe pas dans le fichier et reste facultatif sur la fiche candidat).
5. Le formulaire affiche en tête ce qui sera **transmis** et à **qui** (RG-INT-08) et la durée de conservation (RG-INT-12), puis un bouton « Envoyer ma candidature ». Aucune case à cocher n'est demandée (information, pas consentement : la base légale est l'intérêt légitime de l'entreprise à instruire une candidature demandée par l'intéressé, RGPD art. 6).
**Rôles concernés** : COLLABORATEUR, MANAGER.
**Cas limites** :
- Message de 301 caractères → refusé.
- Compétence « enceinte » préremplie par erreur depuis la fiche → refusée avec « Ce libellé ne semble pas être une compétence professionnelle. » (RG-REC-19 point 7) ; le collaborateur la retire.
- Fiche sans `competences_cles` → liste vide ; candidature possible.
- Message vide → accepté.
**Critères d'acceptation** :
- **Étant donné** 1004 (compétences de sa fiche : Communication, SIRH, Recrutement, GPEC, Gestion admin RH), **quand** il ouvre « Postuler », **alors** ces 5 compétences sont préremplies et modifiables **et** aucun champ salaire, date de naissance ni solde n'est présent.
- **Étant donné** 1004 qui saisit un message de 301 caractères, **quand** il envoie, **alors** refus avec le compte de caractères.
- **Étant donné** 1004 qui retire « GPEC » puis envoie, **quand** 1002 ouvre la fiche, **alors** les compétences déclarées sont les 4 restantes.
**Simplification assumée** : message libre court au lieu d'une lettre de motivation ; pas de contrôle automatique du contenu au-delà du filtre de mots (S-INT-05).

### RG-INT-05 — Données reprises automatiquement : identité seulement
**Statut** : Proposée
**Source** : RG-REC-17 ; CNIL (minimisation) ; D-006 ; D-060 (salaire et date de naissance protégés)
**Règle** :
1. Sont **copiées** de la fiche au moment de l'envoi : **nom, prénom, e-mail professionnel**. Sont mémorisés en plus : l'**identifiant** du collaborateur (référence interne, **visible du RH_ADMIN seulement**) et l'état « Interne ».
2. **Ne sont jamais reprises, ni affichées côté recrutement** : salaire, date de naissance, soldes de CP et de RTT, absences, évaluations d'entretien, objectifs, case 9-box ou potentiel, taux de temps de travail, manager actuel, service actuel, intitulé du poste actuel, niveau de classification, ancienneté, notes RH. Le service et le poste actuels ne sont pas repris non plus : le collaborateur peut les mentionner dans son message s'il le souhaite.
3. Le formulaire de candidature interne ne reprend aucune donnée d'un autre module (GTA, entretiens) ; le serveur n'en transmet aucune à l'écran du recrutement.
4. La fiche candidat reste régie par la liste limitative de RG-REC-17 (aucun nouveau champ).
**Rôles concernés** : système.
**Cas limites** :
- Le nom du collaborateur est modifié par un réimport après l'envoi → la carte garde la copie d'origine (S-INT-06).
**Critères d'acceptation** :
- **Étant donné** la candidature de 1004 sur « Chargé(e) de paie », **quand** 1002 (manager rattaché) ouvre la fiche candidat, **alors** il voit nom FONTAINE, prénom Christophe, e-mail, source « Interne », compétences, message et CV **et** aucun salaire, date de naissance, solde, absence, évaluation ou intitulé de poste actuel.
- **Étant donné** la même fiche, **quand** on interroge directement l'interface de programmation, **alors** la réponse ne contient aucun de ces champs.
**Simplification assumée** : copie figée de l'identité, sans synchronisation avec la fiche (S-INT-06).

---

## 3. Confidentialité et visibilité

### RG-INT-06 — Création de la candidature : source « Interne », étape « Nouveau », doublon
**Statut** : Proposée
**Source** : RG-REC-09, 10, 14, 16 ; RG-VIV-08 (précédent de la source « Vivier ») ; RG-REC-40
**Règle** :
1. À l'envoi (RG-INT-01 à 03 satisfaites), une carte est créée en **« Nouveau »** sur l'offre, **date de candidature = date du jour**, **source = « Interne »**. « Interne » est ajoutée à la liste fermée des sources ; elle n'est **pas proposée** quand le RH saisit un candidat à la main (un candidat « Interne » ne vient que du collaborateur lui-même).
2. L'historique (RG-REC-14) commence par « Candidature créée en Nouveau, JJ/MM/AAAA HH:MM, par 1004 (candidature interne) ».
3. Le déroulé ensuite est **identique** à celui d'un candidat externe : transitions de RG-REC-11, qui déplace quoi selon RG-REC-12, motif obligatoire de RG-REC-13. **Aucune étape supplémentaire.**
4. **Doublon** : refusé si le même e-mail existe déjà sur l'offre (RG-REC-16), y compris pour un candidat externe saisi par le RH (voir RG-INT-02 point 3). Sur une **autre** offre, un candidat externe de même e-mail reste une **fiche indépendante** (pas de fusion, S-REC-09) ; le RH n'est pas averti de la correspondance.
5. Le RH ne peut **pas saisir** une candidature interne à la place du collaborateur (aucune saisie manuelle de la source « Interne »).
**Rôles concernés** : COLLABORATEUR, MANAGER (envoi) ; RH_ADMIN et manager rattaché (instruction).
**Cas limites** :
- Source « Interne » proposée dans la liste du RH → interdit : le serveur refuse la valeur à la saisie manuelle.
- Offre dont la fiche d'un candidat externe de 2026 porte le même e-mail que le collaborateur, sur une autre offre → aucune alerte.
**Critères d'acceptation** :
- **Étant donné** 1004 qui envoie sa candidature le 15/12/2026 à 10:05, **quand** 1002 ouvre le Kanban, **alors** la carte « FONTAINE Christophe, 15/12/2026, Interne » est dans « Nouveau » **et** l'historique contient « Candidature créée en Nouveau, 15/12/2026 10:05, par 1004 ».
- **Étant donné** 1091 qui saisit un candidat avec la source « Interne » (appel direct), **quand** le serveur contrôle, **alors** il refuse.
**Simplification assumée** : aucune.

### RG-INT-07 — Le manager actuel n'est pas prévenu
**Statut** : Proposée
**Validation** : non validée (question Q-INT-01)
**Source** : CNIL (minimisation, finalité) ; RGPD art. 5 ; C. trav., art. L1132-1 (non-discrimination) ; RG-REC-08 ; D-006
**Règle** :
1. L'application **n'envoie aucune information** au manager actuel du candidat (ni message, ni rappel, ni story, ni carte à l'accueil) à propos de sa candidature. La candidature n'apparaît **jamais** dans les écrans de la ligne hiérarchique ordinaire (équipe, fiche, tableau de bord) : l'extension de la vue du manager à toute sa ligne (D-006) ne s'applique pas aux candidats (RG-REC-08).
2. **Exception inévitable** : si le **manager rattaché à l'offre** est un supérieur (direct ou indirect) du candidat, il voit la candidature comme **manager de l'offre**. Avant l'envoi, le collaborateur est **averti** : « Le manager de cette offre fait partie de ta ligne hiérarchique : il verra ta candidature. », avec un bouton « Je continue » et un bouton « Annuler ». Le test se fait **côté serveur** (l'écran ne fait que l'afficher) ; ce n'est pas un refus.
3. Le message affiché à tous avant l'envoi : « Ton manager actuel n'est pas prévenu par l'application. Parles-en avec lui si tu le souhaites. ». L'information éventuelle du manager reste un échange **humain, hors de l'application**, laissé à la décision du collaborateur et du RH.
4. **Pourquoi** : informer d'office le manager exposerait le collaborateur à des représailles ou à une tension avant que le dossier n'avance, alors que le droit ne l'impose pas pour une simple candidature. Le recours naturel est la discussion directe, ou un échange entre RH et manager lorsque la candidature progresse (par exemple à « Offre envoyée »), **hors outil** (S-INT-07).
**Rôles concernés** : système.
**Cas limites** :
- 1004 postule à une offre suivie par 1002 (son manager direct) → avertissement du point 2 affiché ; si 1004 continue, 1002 voit la carte.
- 1004 postule à une offre suivie par 1093 (hors de sa ligne) → pas d'avertissement du point 2 ; 1002 ne voit rien.
- 1094 (DG) postule à une offre suivie par un manager hors de sa ligne → pas d'avertissement ; aucune personne de la ligne n'est prévenue (il n'a pas de supérieur).
**Critères d'acceptation** :
- **Étant donné** 1004 dont le manager direct est 1002, **quand** il postule à une offre rattachée à une autre manager hors de sa ligne, **alors** 1002 n'a aucune notification et ne voit la candidature ni dans l'équipe, ni sur la fiche de 1004, ni dans le tableau de bord ; un appel direct de 1002 vers cette candidature est refusé.
- **Étant donné** 1004 qui ouvre « Postuler » sur « Chargé(e) de paie » (manager rattaché 1002), **quand** l'écran s'affiche, **alors** l'avertissement « Le manager de cette offre fait partie de ta ligne hiérarchique : il verra ta candidature. » est présent **et** l'envoi exige « Je continue ».
**Simplification assumée** : pas de notification ni d'accord du manager actuel, pas de tiers de confiance (S-INT-07).

### RG-INT-08 — Qui voit la candidature interne
**Statut** : Proposée
**Source** : CDC §7.3 (notes visibles du RH_ADMIN et du manager responsable) ; RG-REC-08, 17, 20 ; RG-GTA-96 à 98 (vues)
**Règle** :
1. **RH_ADMIN en vue RH** : voit la carte, la fiche, l'historique, les notes, le motif, l'identifiant du collaborateur. **En vue Manager ou Collaborateur**, il ne voit aucune candidature (comme pour les autres écrans à vue, D-077).
2. **Manager rattaché à l'offre en vue Manager** : voit la carte, la fiche (sans l'identifiant collaborateur), l'historique, les notes et motifs, comme pour tout candidat de **son** offre.
3. **Le collaborateur candidat** (vue Collaborateur) voit **seulement** sa propre candidature, avec les informations de RG-INT-09 : aucune note, aucun motif, aucun historique détaillé, aucun entretien, aucune colonne, aucun compteur d'autres candidats.
4. **Personne d'autre** : ni le manager actuel, ni sa ligne hiérarchique (RG-REC-08), ni les collègues, ni un MANAGER non rattaché.
5. La candidature interne **n'apparaît pas** dans la recherche de collaborateurs ni sur la fiche collaborateur (RG-GTA-100 à 103) ; seule la fiche d'onboarding, après « Intégré », garde un lien (RG-INT-13).
6. Un MANAGER dont l'offre rattachée reçoit sa propre candidature d'ailleurs est interdit (RG-INT-03).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché, COLLABORATEUR (la sienne).
**Cas limites** :
- 1091 en vue Collaborateur appelle le Kanban → refusé (« Oups, cette page n'est pas pour toi. »).
- Manager rattaché devenu inactif (RG-REC-06 point 4) → seuls les RH_ADMIN voient le Kanban ; le collaborateur voit toujours l'état de sa candidature.
**Critères d'acceptation** :
- **Étant donné** la candidature de 1004, **quand** 1094 (DG, supérieur de 1002 mais non rattaché) demande le Kanban de l'offre, **alors** le serveur refuse **et** aucune donnée n'est renvoyée.
- **Étant donné** la même candidature, **quand** 1005 (collègue COLLABORATEUR) appelle la fiche ou l'état de la candidature de 1004, **alors** le serveur refuse avec le message neutre « Oups, cette page n'est pas pour toi. ».
- **Étant donné** 1004, **quand** il ouvre « Mes candidatures », **alors** il voit uniquement ses propres candidatures, sans note, motif, historique ni nombre de candidats.
**Simplification assumée** : aucune.

---

## 4. Suivi, retrait, refus, conservation

### RG-INT-09 — État de la candidature vu par le collaborateur
**Statut** : Proposée
**Source** : CDC §7.2 (colonnes) ; RG-REC-11, 13, 15, 28 ; D-042 QJ-12 (aucun score)
**Règle** : sur « Offres ouvertes » (badge sur l'offre) et dans « Mes candidatures », le collaborateur voit **un seul état** déduit de la colonne :

| Colonne du Kanban | État affiché |
|---|---|
| Nouveau | **Reçue** |
| Présélectionné, Entretien planifié, Offre envoyée | **En cours** |
| Intégré | **Retenue** |
| Refusé (y compris refus automatique à la clôture, RG-REC-15) | **Non retenue** |
| Retrait par le collaborateur (RG-INT-10) | **Retirée** |

Le collaborateur voit aussi la **date de candidature** et le **titre de l'offre**. Il ne voit **ni la colonne exacte, ni les dates d'étapes, ni les entretiens, ni les notes, ni le motif, ni le nombre de candidats, ni un classement**. Un refus automatique à la clôture de l'offre (« Poste pourvu ou offre annulée ») s'affiche aussi « Non retenue » sans plus de détail. L'état est consultable à tout moment (pas de notification poussée).
**Rôles concernés** : COLLABORATEUR (lecture, la sienne).
**Cas limites** :
- Carte reculée de « Offre envoyée » à « Entretien planifié » → reste « En cours ».
- Offre devenue Pourvue au profit d'un autre candidat → « Non retenue ».
- Carte « Intégré » → « Retenue » ; l'annonce reste humaine (RH, hors outil).
**Critères d'acceptation** :
- **Étant donné** la candidature de 1004 en « Nouveau » le 15/12/2026, **quand** il ouvre « Offres ouvertes », **alors** le badge « Reçue » apparaît ; **après** passage en « Entretien planifié » par 1002, **alors** « En cours ».
- **Étant donné** la candidature refusée le 17/12/2026 avec le motif « Compétences insuffisantes », **quand** 1004 ouvre « Mes candidatures », **alors** « Non retenue » apparaît **sans** motif ni commentaire.
**Simplification assumée** : 5 états simples, sans historique ni notification (S-INT-08).

### RG-INT-10 — Retrait de la candidature par le collaborateur
**Statut** : Proposée
**Source** : RG-REC-11, 13 ; RG-REC-21 ; RGPD art. 5 (transparence)
**Règle** :
1. Le collaborateur peut **retirer** sa candidature tant qu'elle est dans une **colonne active** (Nouveau, Présélectionné, Entretien planifié, Offre envoyée), depuis « Mes candidatures », avec une **confirmation** : « Retirer ta candidature ? Elle sera conservée jusqu'au JJ/MM/AAAA par le service RH. ».
2. Effet : la carte passe en **« Refusé »** avec le motif **« Désistement du candidat »** (valeur déjà dans la liste fermée de RG-REC-13), auteur **le collaborateur lui-même** ; l'historique l'enregistre ; la carte devient en **lecture seule** ; les entretiens « Planifié » à venir sont **annulés automatiquement** (statut « Annulé », RG-REC-25) pour ne pas laisser d'entretien orphelin. C'est la **seule** transition faite par un collaborateur hors des droits de RG-REC-12 (exception explicite).
3. Le retrait est **définitif** (RG-INT-02 point 3). Il est **impossible** à partir de « Intégré » ou « Refusé ».
4. L'état affiché devient « Retirée » (RG-INT-09). RH_ADMIN et manager rattaché voient le refus avec le motif « Désistement du candidat ».
**Rôles concernés** : COLLABORATEUR (la sienne).
**Cas limites** :
- Retrait d'une candidature en « Entretien planifié » avec un entretien le 07/01/2027 → entretien annulé automatiquement.
- Retrait en « Offre envoyée » → autorisé ; l'information du RH est dans la carte (pas de message).
- Candidature déjà « Refusée » → bouton absent ; appel direct refusé.
- Deux retraits simultanés → un seul effet.
**Critères d'acceptation** :
- **Étant donné** la candidature de 1004 en « Présélectionné », **quand** il la retire le 12/01/2027, **alors** la carte est en « Refusé », motif « Désistement du candidat », auteur 1004, **et** l'historique contient « Présélectionné → Refusé, motif : Désistement du candidat, 12/01/2027, par 1004 », **et** l'état affiché est « Retirée ».
- **Étant donné** la candidature de 1004 « Intégrée », **quand** il appelle directement le retrait, **alors** le serveur refuse.
- **Étant donné** 1005 (autre collaborateur), **quand** il appelle le retrait de la candidature de 1004, **alors** le serveur refuse.
**Simplification assumée** : retrait traité comme un refus « Désistement » conservé comme tout refus (S-INT-04).

### RG-INT-11 — Refus : le motif n'est jamais communiqué au collaborateur
**Statut** : Proposée
**Source** : RG-REC-13 ; C. trav., art. L1132-1 (non-discrimination) ; CNIL
**Règle** :
1. Le refus d'une candidature interne suit RG-REC-13 sans exception : **motif obligatoire** dans la liste fermée, commentaire facultatif de 255 caractères, enregistrés dans l'historique, visibles du seul RH_ADMIN et du manager rattaché.
2. Le **collaborateur candidat** n'a **jamais** accès au motif ni au commentaire dans l'application (RG-INT-09). Le retour d'information est un **échange humain** avec le RH (hors outil). Raison : un motif objectif doit pouvoir être donné de vive voix avec mesure, et un motif écrit visible par un collègue de l'entreprise peut nourrir un conflit ; le droit d'accès du salarié à ses données (RGPD art. 15) s'exerce **auprès du RH**, qui juge de la communication.
3. Le refus automatique à la clôture (RG-REC-15) s'affiche « Non retenue ».
**Rôles concernés** : RH_ADMIN, MANAGER rattaché (saisie) ; COLLABORATEUR (aucun accès au motif).
**Cas limites** :
- Un collaborateur appelle directement l'historique de sa candidature → refus : seul l'état de RG-INT-09 est renvoyé.
- Demande d'accès du collaborateur à son dossier → traitée par le RH hors application (limite documentée).
**Critères d'acceptation** :
- **Étant donné** la candidature de 1004 refusée avec « Autre candidat retenu », **quand** 1004 appelle l'interface pour lire son historique, **alors** la réponse ne contient ni motif ni commentaire.
- **Étant donné** la même candidature, **quand** 1091 ouvre la fiche, **alors** le motif « Autre candidat retenu » est visible.
**Simplification assumée** : aucun droit d'accès en libre-service au motif (S-INT-08).

### RG-INT-12 — Conservation et purge
**Statut** : Proposée
**Source** : RG-REC-21 ; CNIL (référentiel recrutement, 2 ans) ; D-042 QS-04
**Règle** :
1. Les règles de RG-REC-21 s'appliquent **sans changement** : conservation jusqu'à la date du passage en « Refusé » **+ 2 ans** (même jour et même mois, dernier jour du mois si le jour n'existe pas), pour un refus, un retrait (« Désistement ») et une clôture automatique.
2. Pour une candidature **Intégrée**, la durée est « non applicable » (les données sont déjà dans le dossier du salarié, RG-REC-21 point 4).
3. Le collaborateur est **informé** de cette durée **avant l'envoi** (RG-INT-04 point 5) et avant un retrait (RG-INT-10 point 1).
4. **Aucune purge** n'est exécutée pendant le projet (D-042 QS-04) : la mention est informative. En production, la candidature (copie d'identité, message, CV, compétences, notes, motif) serait supprimée à l'échéance. La **fiche collaborateur n'est jamais** touchée par cette purge (la candidature n'est qu'une copie).
5. Un **départ de l'entreprise** (contrat échu) n'avance pas ni ne repousse la purge.
**Rôles concernés** : RH_ADMIN, manager rattaché (lecture).
**Cas limites** :
- Refus le 17/12/2026 → 17/12/2028 ; retrait le 29/02/2028 → 28/02/2030.
**Critères d'acceptation** :
- **Étant donné** la candidature de 1004 refusée le 17/12/2026, **quand** 1091 ouvre la fiche, **alors** « Conservation jusqu'au 17/12/2028 » ; **quand** 1004 ouvre « Mes candidatures », **alors** la même date est affichée.
- **Étant donné** la candidature retirée le 12/01/2027, **quand** on ouvre la fiche, **alors** « Conservation jusqu'au 12/01/2029 ».
**Simplification assumée** : durée uniforme de 2 ans, sans purge réelle (S-REC-11, S-INT-09).

---

## 5. Intégration, vivier, statistiques, journal

### RG-INT-13 — Intégration d'un candidat interne : on ne recrée pas le collaborateur
**Statut** : Proposée
**Validation** : non validée (question Q-INT-03)
**Source** : RG-REC-28 à 34 ; RG-REC-42 à 48 ; RG-GTA-26, 28 ; D-015 ; D-071 ; C. trav., art. L1221-19 (période d'essai à l'embauche, simplifié)
**Règle** :
1. Le passage en « Intégré » d'un candidat de source « Interne » suit RG-REC-28 à 31 (date d'arrivée, offre « Pourvue », clôture des autres cartes, fiche d'onboarding avec **checklist et PDF**). Ici, la « date d'arrivée » est la **date de prise de poste**.
2. Le bouton **« Créer le collaborateur » n'est pas proposé** et le serveur **refuse** la création (RG-REC-34 point 3 complété) : la personne **existe déjà**. À la place, la fiche d'onboarding affiche « Collaborateur interne : fiche existante, identifiant 1004 » (avec lien vers la fiche **pour ceux qui y ont déjà droit**, RG-REC-34 point 4), mémorisé comme **lien durable** par identifiant dès l'« Intégré ».
3. **Mise à jour de la fiche existante** (nouveau poste, service, manager, niveau, type de contrat, date de fin de contrat) : **l'application ne la fait pas en un clic** ; l'encart « À faire par le RH » indique les valeurs de l'offre (intitulé, service, type de contrat, niveau cible, manager rattaché) et rappelle que la mise à jour se fait par **le fichier d'import** (RG-GTA-28 : les soldes ne sont jamais écrasés, D-015). Aucune création de compte, aucun nouvel identifiant (RG-REC-44 non appliquée).
4. **Fin de période d'essai** (RG-REC-32) : **non calculée** pour un candidat interne. Une nouvelle période d'essai n'est pas automatique pour un salarié déjà en poste (elle suppose une clause écrite) : sujet hors périmètre ; la fiche affiche « Période d'essai : non applicable (candidat interne) ».
5. Les contrôles de RG-REC-43 à 45 (e-mail, SMIC, soldes) **ne s'appliquent pas** : aucune création.
6. Si le candidat est **devenu inactif** entre l'envoi et « Intégré » (par exemple CDD échu, 1007 hypothétique), le passage en « Intégré » reste possible mais la fiche d'onboarding affiche « Le collaborateur est inactif : sa fiche doit être mise à jour avant la prise de poste. » ; son compte reste désactivé jusqu'à la mise à jour par fichier.
7. Les **statistiques** ne comptent **pas de recrutement externe en plus** : un collaborateur interne « Intégré » est compté comme tout recrutement (RG-INT-15).
**Rôles concernés** : RH_ADMIN (intégration, mise à jour par fichier) ; manager rattaché (checklist).
**Cas limites** :
- RH_ADMIN envoie directement « Créer le collaborateur » pour la candidature interne de 1004 → refus : « Ce candidat est déjà collaborateur (1004). ».
- Le candidat interne est « Intégré » puis le fichier réimporté **sans changement** → fiche 1004 inchangée (le poste n'a pas été mis à jour : le RH l'a vu dans l'encart).
- Le fichier réimporté met à jour l'intitulé de 1004 → aucun lien rompu (RG-REC-47 point 5).
**Critères d'acceptation** :
- **Étant donné** la candidature interne de 1004 « Intégrée » le 22/12/2026 avec prise de poste le 04/01/2027, **quand** 1091 ouvre la fiche d'onboarding, **alors** elle affiche « Collaborateur interne : fiche existante, identifiant 1004 », **aucun** bouton « Créer le collaborateur », la checklist et l'export PDF **et** « Période d'essai : non applicable ».
- **Étant donné** la même fiche, **quand** 1091 appelle directement la création d'un collaborateur, **alors** le serveur refuse **et** la base ne contient **aucun** nouvel identifiant 1101 ni second compte pour `c.fontaine@entreprise.fr`.
- **Étant donné** la même fiche, **quand** 1091 réimporte un fichier avec 1004 à l'intitulé modifié, **alors** la fiche 1004 est mise à jour (soldes conservés) **et** la fiche d'onboarding affiche toujours « identifiant 1004 ».
**Simplification assumée** : pas de mutation dans l'application ; mise à jour de la fiche par le fichier d'import (S-INT-01).

### RG-INT-14 — Pas de passage au vivier
**Statut** : Proposée
**Source** : RG-VIV-03, 04 ; CNIL (minimisation)
**Règle** : une candidature de source « Interne » **n'entre pas au vivier**, même refusée : la personne reste dans l'entreprise, le RH la retrouve dans les fiches collaborateurs ; une fiche vivier supplémentaire dupliquerait ses données. L'action « Ajouter au vivier » est absente et le serveur la refuse. Le vivier garde son périmètre (candidats **externes** avec consentement, RG-VIV-04).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Collaborateur interne refusé devenu externe (il a quitté l'entreprise) : sa **nouvelle** candidature externe, saisie par le RH, suit les règles habituelles.
**Critères d'acceptation** :
- **Étant donné** la candidature de 1004 « Refusée » le 17/12/2026, **quand** 1091 tente d'ajouter cette candidature au vivier, **alors** l'action est absente et un appel direct est refusé.
**Simplification assumée** : aucune.

### RG-INT-15 — Statistiques : la source « Interne » compte
**Statut** : Proposée
**Source** : RG-REC-35 à 39 ; CDC §7.6
**Règle** : la candidature interne entre dans **toutes** les statistiques, sans exception ni filtre par défaut :
1. **Candidatures reçues par offre** (RG-REC-35) : comptée, quel que soit l'état (y compris Refusé, Désistement).
2. **Taux de conversion** (RG-REC-37) : d'après l'historique ; un retrait en « Présélectionné » a atteint Nouveau et Présélectionné.
3. **Répartition des sources** (RG-REC-38) : une ligne **« Interne »** s'ajoute (avec Vivier) ; le filtre par offre s'applique.
4. **Délai de recrutement** (RG-REC-36) et **recrutements par mois** (RG-REC-39) : comptés à la date du passage en « Intégré » (une mobilité interne compte comme un recrutement ; la répartition par source permet de l'isoler).
5. Aucune statistique n'est **nominative** ni visible du collaborateur ou du manager (RG-REC-35).
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Offre avec 1 candidature interne (1004) et 2 externes → candidatures reçues = 3 ; « Interne » = 1 (33,3 %).
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » avec Léa MARCHAND (LinkedIn), Karim BENALI (Indeed) et 1004 (Interne), **quand** 1091 consulte la répartition, **alors** LinkedIn 1 (33,3 %), Indeed 1 (33,3 %), Interne 1 (33,3 %), total 3.
- **Étant donné** 1004 « Intégré » le 22/12/2026 (offre publiée le 14/12/2026), **quand** 1091 consulte les statistiques de 2026, **alors** décembre vaut 1 **et** le délai de l'offre est 8 jours.
**Simplification assumée** : pas d'indicateur distinct « taux de mobilité interne » (S-INT-09).

### RG-INT-16 — Journalisation
**Statut** : Proposée
**Source** : RG-REC-40 ; CDC §11
**Règle** : s'ajoutent au journal (auteur, date, heure, **sans** contenu du message, du CV ni des compétences) : envoi d'une candidature interne ; retrait ; refus d'accès (envoi interdit pour conflit d'intérêts ou statut, lecture d'une candidature qui n'est pas la sienne) ; passage en « Intégré » d'un candidat interne ; refus de création de collaborateur pour une candidature interne.
**Rôles concernés** : système.
**Cas limites** :
- Tentative de 1091 (RH_ADMIN) d'envoyer une candidature → événement « accès refusé » sans donnée.
**Critères d'acceptation** :
- **Étant donné** 1004 qui envoie sa candidature le 15/12/2026 à 10:05, **quand** on consulte le journal, **alors** « Candidature interne envoyée, 15/12/2026 10:05, 1004 » est présente **et** aucun texte du message.
**Simplification assumée** : aucune.

---

## 6. Simplifications assumées (à reprendre dans `simplifications.md`)

| N° | Simplification | Règle |
|---|---|---|
| S-INT-01 | Pas de mutation dans l'application : la fiche d'un candidat interne « Intégré » est mise à jour **par le fichier d'import**, jamais recréée. | RG-INT-13 |
| S-INT-02 | Stagiaires et freelances exclus de la candidature interne ; aucune règle d'ancienneté, aucun accord du manager. | RG-INT-01 |
| S-INT-03 | Conflits d'intérêts gérés par exclusion (RH_ADMIN, manager de l'offre, ligne), sans suppléance. | RG-INT-03 |
| S-INT-04 | Une candidature par offre à vie ; retrait = refus « Désistement » conservé 2 ans. | RG-INT-02, 10 |
| S-INT-05 | Message libre court (300 caractères) sans analyse du contenu au-delà du filtre de mots sensibles. | RG-INT-04 |
| S-INT-06 | Identité copiée au moment de l'envoi, sans synchronisation avec la fiche. | RG-INT-05 |
| S-INT-07 | Manager actuel non prévenu par l'application ; information éventuelle hors outil. | RG-INT-07 |
| S-INT-08 | État simple en 5 libellés ; pas de notification, pas d'accès au motif ni à l'historique. | RG-INT-09, 11 |
| S-INT-09 | Durée de conservation de 2 ans, sans purge réelle ; aucun indicateur de mobilité interne. | RG-INT-12, 15 |

## 7. Questions à trancher par l'équipe (3 au plus)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **Q-INT-01** | Le **manager actuel** du collaborateur est-il prévenu de sa candidature ? | A. Jamais (par l'application) ; B. toujours, dès l'envoi ; C. seulement avec l'accord du collaborateur (case à cocher) | **A** : le droit n'impose pas d'informer l'employeur pour une candidature ; la prévenir d'office expose le collaborateur ; C ajoute un écran et un risque de pression. L'exception du manager de l'offre issu de sa ligne est gérée par un avertissement avant envoi (RG-INT-07 point 2). |
| **Q-INT-02** | Un **RH_ADMIN** peut-il postuler ? | A. Jamais (RG-INT-03) ; B. oui, sauf sur une offre qu'il a créée ; C. oui, mais sa carte est invisible de lui | **A** : un RH_ADMIN voit toutes les candidatures et notes ; B laisse un accès à ses concurrents et à son propre dossier ; C complique l'écran. Il passe par un collègue RH_ADMIN ou par la voie externe. |
| **Q-INT-03** | À « Intégré » d'un candidat interne, la **mise à jour de la fiche** (poste, service, manager) se fait comment ? | A. Par le fichier d'import (RG-INT-13) ; B. par un formulaire de mutation dans l'application | **A** : B est une nouvelle fonction de modification de fiche, hors CDC §4 et §5, avec ses propres droits et traces ; A ne coûte rien et reste cohérent avec D-015 (soldes conservés). |

## 8. Points à transmettre

- **rgpd-securite** : base légale (intérêt légitime, information avant envoi), absence de notification du manager, motif jamais communiqué, droit d'accès via le RH, copie d'identité, conservation 2 ans ; **R-RB-13 devient caduque** (une candidature interne est désormais gérée) à remplacer par un risque « le manager de l'offre issu de la ligne voit la candidature » ; mise à jour de la matrice des droits (candidature : colonne COLLABORATEUR « la sienne », envoi en vue Collaborateur).
- **ux-ui** : bouton « Postuler » et ses états (absent, désactivé avec raison, « Candidature envoyée »), avertissement de ligne hiérarchique, écran « Mes candidatures », libellés Reçue / En cours / Retenue / Non retenue / Retirée, message « Ton manager actuel n'est pas prévenu… », confirmation de retrait avec date de conservation, tutoiement (D-042).

## Historique du document

| Date | Évolution | Auteur |
|---|---|---|
| 20/11/2026 | Création : RG-INT-01 à 16, S-INT-01 à 09, Q-INT-01 à 03. Statut « Proposée ». | agent rh-metier |

---

### Amendement du 01/12/2026 (D-161) — RG-INT-04 : CV obligatoire
**Statut** : Validée (Elsa PAYAN). Le CV en PDF (2 Mo au plus, RG-REC-18) est **obligatoire** pour envoyer une candidature interne ; le serveur refuse l'envoi sans CV (« Ajoute ton CV au format PDF (2 Mo au plus) : il est obligatoire pour postuler. »). Le lien https n'est pas proposé à l'envoi. **Critère** : *Étant donné* 1004 sur une offre ouverte, *quand* il envoie sans fichier, *alors* aucune carte n'est créée ; *avec* un PDF valide, *alors* la carte « Nouveau » porte le CV.
