# Site carrière public : offres visibles et candidature externe en ligne (RG-CAR)

> **Auteur** : agent rh-metier (appui du Product Owner RH) — **Création** : 27/11/2026.
> **Statut du document** : **Proposée**. Aucune règle n'est validée ; seule l'équipe peut les faire passer à « Validée » (circuit CLAUDE.md §7, étape 4). **Aucun code avant validation écrite de la spécification complète** (D-121 : règles rh-metier, droits et RGPD rgpd-securite, maquette ux-ui).
> **Origine** : décision D-121 du 27/11/2026 (demande d'Elsa PAYAN, option A) : une page publique des offres « Publiée », un formulaire de candidature externe, la création automatique de la carte dans le Kanban (colonne « Nouveau », source « Site carrière »), avec de **vraies offres et de vraies données de candidats**.
> **Sources** : CDC §7.1 à §7.3, §7.6 ; `docs/regles/module-b-recrutement.md` (RG-REC-01, 02, 03, 06, 07, 08, 09, 10, 14, 15, 16, 17, 18, 19, 20, 21, 28, 29, 30, 36, 38) ; `docs/regles/candidature-interne.md` (RG-INT-02, 03, 06, 12) ; `docs/regles/vivier.md` (RG-VIV-03, 04) ; `docs/regles/filtre-candidatures.md` (RG-FIL-16) ; décisions D-006, D-026, D-042 (QS-04), D-092, D-109, D-110, D-114 à D-117, D-121 ; CLAUDE.md §11.5 (écart voulu par D-121).
> **Numérotation** : RG-CAR-01 à RG-CAR-21. Simplifications : S-CAR-01 à S-CAR-09. Questions : Q-CAR-01 à Q-CAR-10.
> **Amendement D-123 (27/11/2026)** : le CV devient **obligatoire** (PDF seul, 2 Mo au plus, refus côté serveur sans CV) ; il remplace la recommandation « facultatif » de Q-CAR-04 retenue par D-122. Règles modifiées : RG-CAR-05 (tableau), 06, 08, 09, 13, 17, 18 ; Q-CAR-04 tranchée (option B). Aucune autre règle n'est modifiée.
> **Aucun code** : ce document dit *quoi*, pas *comment*.
> **Références juridiques** : toutes sont citées **de mémoire** et marquées « à vérifier » ; elles doivent être revérifiées sur Légifrance et cnil.fr avant le rendu (la vérification en ligne n'a pas été faite dans cette session).

## 0. Lecture rapide

**Ce qui change de nature.** Jusqu'ici le module B ne traitait que des **personnes fictives saisies par l'équipe** (RG-REC-10 point 6, CLAUDE.md §11.5). Avec D-121, des **inconnus** déposent leurs **vraies** données sur Internet. Trois conséquences pour les règles :

1. le **candidat devient une personne à informer** (finalité, durée, droits), pas seulement une fiche ;
2. la durée de 2 ans (RG-REC-21), jusqu'ici « informative, sans purge » (D-042 QS-04), devient une **obligation réelle** pour ces candidats (Q-CAR-02) ;
3. la page publique est **ouverte à tous** : elle ne doit montrer **aucune donnée interne** et le formulaire doit résister aux abus (envois en masse, faux e-mails).

**Le parcours en une phrase.** Une personne non connectée ouvre la liste des offres Publiées, lit une offre, remplit le formulaire (identité, **CV PDF obligatoire** (D-123), message facultatif, case d'information), voit un **accusé de réception à l'écran**, et une carte « Nouveau », source « Site carrière », apparaît dans le Kanban de l'offre ; le RH_ADMIN et le manager rattaché voient un **signal dans l'application** (aucun e-mail envoyé).

**Ce que le candidat ne fait pas.** Il n'a **pas de compte**, ne suit pas sa candidature en ligne et ne reçoit **aucun e-mail** (faute de compte d'envoi, D-116). L'accusé de réception est donc **uniquement à l'écran**.

**Ce qui ne change pas.** Le Kanban, les transitions, le motif de refus, les notes, l'onboarding, les droits du manager (offres rattachées seulement, RG-REC-08, D-117) restent régis par RG-REC. Les règles RG-CAR ne décrivent que ce qui est **propre** à l'entrée par le site.

### Glossaire

| Terme | Sens |
|---|---|
| **Site carrière** | Pages publiques (sans connexion) : liste des offres et fiche d'offre, plus le formulaire de candidature |
| **Offre visible** | Offre au statut Publiée dont la date de clôture n'est pas dépassée (RG-CAR-01, 02) |
| **Candidature externe en ligne** | Carte créée par le formulaire, source « Site carrière » |
| **Accusé de réception** | Écran affiché au candidat juste après l'envoi (RG-CAR-16) |
| **Auteur système** | Auteur « Système (site carrière) » de la ligne d'historique de création : aucune personne connectée n'a agi |

### Jeu de référence utilisé dans les critères

- Offre « Chargé(e) de paie » : service RH, CDI, Employé N3, publiée le **14/12/2026**, clôture **29/01/2027**, manager rattaché **1002** (A. FRANCOIS, MANAGER actif). RH_ADMIN : **1091**.
- Candidate saisie à la main par 1002 : Léa MARCHAND, `lea.marchand@example.org`, source LinkedIn, candidature 15/12/2026 (RG-REC-10).
- Candidat fictif de démonstration : « Samir TEST », `samir.test@example.org` (D-111).
- Collaborateur 1004 (C. FONTAINE, `c.fontaine@entreprise.fr`, COLLABORATEUR actif) ; 1094 (F. PERRIN, MANAGER, non rattaché) ; 1006 (C. MEYER, CDD échu, inactif).
- Les critères parlent de « personnes de démonstration » : en production, ce sont de vraies personnes (D-121).

---

## 1. Quelles offres sont visibles et quels champs sont publics

### RG-CAR-01 — Offres affichées sur le site carrière
**Statut** : Proposée
**Validation** : non validée (D-121 : principe validé, spécification à valider)
**Source** : D-121 ; CDC §7.1 (« liste des offres actives ») ; RG-REC-02, 07
**Règle** :
1. La page publique du site carrière, **accessible sans connexion**, liste les offres au statut **Publiée** dont la **date de clôture n'est pas dépassée** (RG-CAR-02). Le tri est : **date de publication décroissante** (la plus récente en haut), puis intitulé.
2. **Jamais affichées** : offres en Brouillon, Pourvue ou Annulée (RG-REC-02).
3. Aucune offre visible → « Aucune offre ouverte pour le moment. » (même esprit que RG-REC-07).
4. Un **changement de statut est pris en compte immédiatement** : une offre qui passe en Pourvue (RG-REC-29) ou en Annulée disparaît de la liste et de sa fiche au prochain affichage.
5. La page publique est **en lecture seule** : elle ne permet aucune autre action que lire et ouvrir le formulaire.
**Rôles concernés** : visiteur non connecté (lecture) ; RH_ADMIN (publie, donc contrôle ce qui est visible).
**Cas limites** :
- Offre Publiée le 14/12/2026 : visible dès cette date.
- Aucune offre Publiée → message « Aucune offre ouverte ».
- Offre Publiée devenue Pourvue pendant qu'un visiteur lit la liste → au rechargement, elle a disparu.
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » Publiée le 14/12/2026 (clôture 29/01/2027), **quand** un visiteur non connecté ouvre la page publique le 15/12/2026, **alors** l'offre figure dans la liste.
- **Étant donné** la même offre passée en « Pourvue » (Julie ROUSSEAU intégrée le 22/12/2026, RG-REC-29), **quand** le visiteur recharge la page, **alors** l'offre n'y figure plus.
- **Étant donné** une offre en Brouillon et une en Annulée, **quand** un visiteur ouvre la liste, **alors** aucune des deux n'apparaît.
**Simplification assumée** : pas de recherche, de filtre ni de pagination sur la page publique tant que le nombre d'offres reste faible (S-CAR-01).

### RG-CAR-02 — Clôture dépassée : l'offre n'est plus proposée au public
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-03)
**Source** : RG-REC-03 (clôture en fin de journée) ; RG-INT-02 point 2 (précédent côté collaborateur)
**Règle** :
1. Une offre Publiée dont la date de clôture est **dépassée** (date du jour **strictement supérieure** à la date de clôture, fuseau Europe/Paris) **n'apparaît plus** sur le site carrière et son formulaire est **refusé** (RG-CAR-09).
2. En interne, l'offre **reste Publiée** avec son badge « Clôture dépassée » (RG-REC-03 point 2, inchangée) : seul l'affichage public change. Le RH_ADMIN peut **prolonger** la clôture (RG-REC-03 point 4) : l'offre redevient alors visible au prochain affichage.
3. **Différence voulue avec RG-REC-03 point 3** : le RH saisissant à la main une candidature tardive reçoit un simple avertissement ; le candidat anonyme, lui, ne peut pas candidater après la clôture, parce qu'il n'y a ni vérification humaine ni possibilité de discuter.
**Rôles concernés** : visiteur ; RH_ADMIN (prolongation).
**Cas limites** :
- Date du jour = date de clôture (29/01/2027) → l'offre est **encore visible**, la clôture se faisant en fin de journée.
- 30/01/2027 → l'offre a disparu du site, mais reste « Publiée / Clôture dépassée » dans l'application.
- Clôture prolongée du 29/01/2027 au 12/02/2027 le 01/02/2027 → l'offre réapparaît.
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » (clôture 29/01/2027), **quand** un visiteur consulte le site le **29/01/2027**, **alors** l'offre est visible ; **le 30/01/2027**, elle n'est plus listée **et** 1091 la voit toujours « Publiée » avec le badge « Clôture dépassée ».
- **Étant donné** la même offre invisible le 01/02/2027, **quand** 1091 prolonge la clôture au 12/02/2027, **alors** l'offre redevient visible au public.
**Simplification assumée** : aucune (la règle d'affichage public est plus stricte que la règle interne, volontairement).

### RG-CAR-03 — Champs publics et données jamais publiques
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-08)
**Source** : RG-REC-01 (champs d'une offre) ; RG-REC-06, 07, 08 ; D-006 ; CNIL (minimisation)
**Règle** :
1. **Champs publics d'une offre** (liste **limitative**) : intitulé ; service (libellé lisible, pas le code) ; type de contrat ; date de publication ; date de clôture ; description du poste ; profil recherché ; compétences souhaitées.
2. **Jamais publics** : **manager rattaché** (nom, identifiant, service), poste de référence et **tout collaborateur qui l'occupe** (donc leurs compétences), niveau de classification cible (Q-CAR-08), nombre de candidatures, noms ou existence de candidats, historique de l'offre, auteur et dates de modification, statut interne autre que l'état « ouverte », identifiants internes de l'offre.
3. L'offre est désignée dans la page par une **référence publique opaque** (non devinable, sans ordre ni numéro séquentiel), qui sert d'adresse et de référence dans l'accusé de réception.
4. Les textes de l'offre s'affichent **comme du texte simple** (aucun code ni lien actif fournis par le RH n'est exécuté).
5. Aucune donnée d'un collaborateur n'est présente sur ces pages (D-006, RG-REC-07 : un non-rattaché ne voit pas non plus le contenu des candidatures).
**Rôles concernés** : visiteur ; RH_ADMIN (rédige les textes : le RH doit savoir qu'ils deviennent publics).
**Cas limites** :
- Description contenant un nom de collaborateur écrit à la main par le RH → l'application ne peut pas le détecter (limite assumée S-CAR-02) ; la saisie d'une offre affiche l'avertissement « Ces textes seront publics sur le site carrière ».
- Offre sans poste de référence → aucune différence côté public.
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » rattachée à 1002, **quand** un visiteur ouvre la fiche publique et interroge directement l'interface de programmation de la page, **alors** la réponse contient intitulé, service, contrat, dates, description, profil et compétences **et** ne contient ni « FRANCOIS », ni « 1002 », ni poste de référence, ni nombre de candidatures.
- **Étant donné** la fiche publique, **quand** on inspecte l'adresse de l'offre, **alors** elle ne contient pas l'identifiant interne de l'offre et deux offres n'ont pas de références consécutives.
**Simplification assumée** : pas de contrôle automatique du contenu rédigé par le RH (S-CAR-02).

### RG-CAR-04 — Offre non visible demandée par son adresse
**Statut** : Proposée
**Source** : RG-REC-07 (message neutre) ; D-031
**Règle** : si un visiteur demande l'adresse d'une offre **inexistante, en Brouillon, Pourvue, Annulée ou à clôture dépassée**, la réponse est **identique** dans tous les cas : « Cette offre n'est plus disponible. » avec un lien vers la liste. La réponse **ne révèle pas** si l'offre a existé ni pourquoi elle est fermée.
**Rôles concernés** : visiteur.
**Cas limites** :
- Adresse enregistrée dans les favoris d'un visiteur après que l'offre a été pourvue → même message.
- Référence mal formée → même message.
**Critères d'acceptation** :
- **Étant donné** l'offre en Brouillon (référence connue de l'équipe) et une référence inexistante, **quand** un visiteur ouvre chacune des deux adresses, **alors** il obtient exactement le même message « Cette offre n'est plus disponible. ».
- **Étant donné** l'offre devenue Pourvue le 22/12/2026, **quand** un visiteur ouvre son ancienne adresse le 23/12/2026, **alors** il obtient ce même message.
**Simplification assumée** : aucune.

---

## 2. Le formulaire de candidature

### RG-CAR-05 — Champs d'identité et contrôles
**Statut** : Proposée
**Validation** : ligne CV du tableau modifiée par D-123, 27/11/2026 (le reste de la règle n'est pas validé)
**Source** : RG-REC-16, 17 ; RG-REC-10 point 4 ; D-026 ; CNIL (minimisation) ; C. trav., art. L1221-6 (lien direct et nécessaire avec l'emploi, simplifié, à vérifier)
**Règle** :
1. Le formulaire propose **uniquement** les champs suivants :

| Champ | Obligatoire | Contrôle |
|---|---|---|
| Nom | Oui | 1 à 100 caractères, espaces de début et de fin supprimés |
| Prénom | Oui | 1 à 100 caractères |
| E-mail | Oui | forme valide (présence de `@` et d'un domaine), 254 caractères au plus ; contrôlé **en forme seulement** (RG-REC-16) ; **adresse enregistrée en minuscules** pour la comparaison |
| Téléphone | Non | chiffres, espaces, points, tirets et « + », 20 caractères au plus (RG-REC-17 point 4) |
| CV | **Oui** (D-123) | PDF seul, 2 Mo au plus, fichier non vide : RG-CAR-06 |
| Message | Non | RG-CAR-07 |
| Case d'information | Oui | RG-CAR-08 |

2. **Aucun autre champ** : ni date de naissance, âge, sexe, photo, nationalité, adresse postale, situation familiale, santé, opinions, rémunération actuelle, numéro de sécurité sociale (RG-REC-17 point 2). Aucun champ libre « autre information ».
3. Toute valeur de texte qui **commence par** `=`, `+`, `-` ou `@` est refusée (D-026) ; pour le **téléphone**, le « + » initial est autorisé (cas du préfixe international), les autres cas restent refusés.
4. **Date de candidature = date du jour** fixée par le serveur (Europe/Paris) ; elle n'est ni saisissable ni modifiable par le candidat (RG-REC-10 point 4 devient sans objet pour lui).
5. Les erreurs sont indiquées **champ par champ**, **les valeurs saisies sont conservées** à l'écran pour correction, **sans** avoir été enregistrées tant que l'envoi n'est pas accepté.
6. L'offre concernée est **rappelée en tête de formulaire** (intitulé et référence).
**Rôles concernés** : visiteur (candidat).
**Cas limites** :
- Nom de 101 caractères → refusé avec le compte de caractères.
- E-mail `samir.test` (sans `@`) → refusé.
- E-mail `SAMIR.TEST@Example.org` → accepté, comparé en minuscules.
- Téléphone « abc » → refusé ; « +33 6 39 98 12 34 » → accepté.
- Nom « =CMD » → refusé.
- Prénom composé « Marie-Hélène », nom avec apostrophe « D'ARCY » → acceptés (le tiret **à l'intérieur** n'est pas visé, seulement en première position).
**Critères d'acceptation** :
- **Étant donné** le formulaire de « Chargé(e) de paie », **quand** on inspecte les champs, **alors** il n'existe aucun champ date de naissance, photo, nationalité, adresse ni situation familiale.
- **Étant donné** Samir TEST qui saisit `samir.test` comme e-mail, **quand** il envoie, **alors** l'envoi est refusé avec une erreur sur le champ e-mail **et** aucune carte n'est créée.
- **Étant donné** Samir TEST qui saisit `SAMIR.TEST@Example.org`, **quand** il envoie le 15/12/2026, **alors** la carte est créée avec la date de candidature 15/12/2026 **et** l'adresse enregistrée en minuscules.
**Simplification assumée** : e-mail contrôlé en forme seulement, **sans lien de vérification** (pas de compte d'envoi) ; un faux e-mail est donc possible (S-CAR-03).

### RG-CAR-06 — CV : PDF seulement, taille maximale
**Statut** : Proposée
**Validation** : modifiée par D-123, 27/11/2026 (le CV devient obligatoire ; remplace la recommandation « facultatif » de Q-CAR-04 retenue par D-122)
**Source** : RG-REC-18 ; D-026 ; D-123 ; CDC §7.3
**Règle** :
1. Le CV est **obligatoire** sur le formulaire public (D-123). Une candidature **sans CV est refusée par le serveur** (pas seulement par un message à l'écran) : **aucune carte, aucun fichier, aucune donnée n'est enregistré**, **les valeurs déjà saisies sont conservées à l'écran** (RG-CAR-05 point 5) et l'erreur est indiquée sur le champ CV : « Joignez votre CV au format PDF (2 Mo au plus). ». **Un fichier vide (0 octet) est considéré comme absent** : même refus, même message. Cette obligation vaut **au dépôt** ; elle n'interdit pas l'effacement ultérieur du CV seul à la demande du candidat (RG-CAR-18 point 10). Elle ne concerne pas la saisie par le RH (RG-REC-18 inchangée).
2. **Seul format accepté** : fichier **PDF**, reconnu par son **contenu** et son extension, **2 Mo au plus** (alignement sur RG-REC-18). Un seul fichier par candidature.
3. **Différence avec RG-REC-18** : le **lien URL** n'est **pas** proposé aux candidats en ligne (un lien fourni par un inconnu serait ouvert par le RH ou le manager : risque d'hameçonnage). Le RH peut toujours en saisir un à la main sur une candidature qu'il saisit lui-même.
4. **Aucune autre pièce jointe** (lettre, diplôme, photo, pièce d'identité) : tout autre type est refusé. Message : « Seuls les fichiers PDF sont acceptés (2 Mo au plus). ».
5. Le fichier est stocké dans l'**espace non public** des CV (comme RG-REC-18) ; il n'est jamais accessible par une adresse publique ; il est lisible du RH_ADMIN et du manager rattaché **via l'application**.
6. Le nom du fichier d'origine n'est **pas** conservé tel quel (il peut contenir une donnée personnelle ou sensible) : le CV est présenté sous un libellé neutre « CV de [prénom nom] ».
**Rôles concernés** : visiteur (dépôt) ; RH_ADMIN et manager rattaché (lecture).
**Cas limites** :
- Fichier `cv.pdf` qui est en réalité une image renommée → refusé.
- PDF de 2 097 152 octets (2 Mo pile) → accepté ; 2,5 Mo → refusé (« 2 Mo au plus »).
- Fichier `cv.docx`, `lettre.odt`, `photo.jpg` → refusé.
- Deux fichiers sélectionnés → un seul accepté (le formulaire n'en propose qu'un).
- PDF protégé par mot de passe, ou PDF sans page lisible (mais de plus de 0 octet) → refusé avec « Ce fichier ne peut pas être lu. ».
- **Aucun fichier sélectionné** → refusé avec « Joignez votre CV au format PDF (2 Mo au plus). » ; rien n'est enregistré, nom, prénom, e-mail, téléphone et message restent affichés.
- **Fichier de 0 octet** nommé `cv.pdf` → traité comme **absent** : même message que ci-dessus (et non « Ce fichier ne peut pas être lu. »).
- Appel direct au serveur **sans le champ CV** (contournement du formulaire) → refusé de la même façon ; l'obligation n'est pas seulement visuelle.
- Envoi **sans CV** avec l'e-mail d'une candidature déjà reçue sur la même offre → le refus pour CV absent (contrôle de forme, avant le contrôle de doublon) est le même que pour n'importe quel visiteur ; le message de doublon (RG-CAR-10) n'est donc jamais montré à ce stade.
- CV obligatoire **et** autre erreur (par exemple e-mail invalide) → toutes les erreurs sont listées ensemble, champ par champ.
- CV **non PDF** (`cv.docx`) ou **trop gros** (2,5 Mo) → règles **inchangées** (point 2) : mêmes refus et mêmes messages qu'avant D-123.
**Critères d'acceptation** :
- **Étant donné** Samir TEST qui remplit correctement tous les champs et la case d'information **sans joindre de CV**, **quand** il envoie le 15/12/2026, **alors** l'envoi est refusé avec l'erreur sur le champ CV **et** aucune carte n'est créée dans « Chargé(e) de paie » **et** aucun fichier ni ligne d'historique n'existe **et** ses nom, prénom, e-mail `samir.test@example.org`, téléphone et message sont toujours affichés dans le formulaire.
- **Étant donné** Samir TEST qui joint un fichier `cv.pdf` de **0 octet**, **quand** il envoie, **alors** le refus est identique à celui de l'absence de CV **et** rien n'est enregistré.
- **Étant donné** un appel direct à l'interface d'envoi de la candidature **sans CV** (formulaire contourné), **quand** le serveur le reçoit, **alors** il le refuse et ne crée aucune carte.
- **Étant donné** Samir TEST qui joint `cv.docx`, puis (séparément) un PDF de 2,5 Mo, **quand** il envoie, **alors** les deux envois sont refusés comme avant D-123 (messages de format et de taille) **et** aucune carte n'est créée.
- **Étant donné** Samir TEST qui joint `cv-samir-test.pdf` de 300 Ko, **quand** il envoie, **alors** le CV est ouvrable depuis la fiche par 1002 et 1091 **et** aucune adresse publique ne permet de le télécharger.
- **Étant donné** Samir TEST qui joint `cv.docx`, **quand** il envoie, **alors** l'envoi est refusé avec « Seuls les fichiers PDF sont acceptés (2 Mo au plus). ».
- **Étant donné** un PDF de 2,5 Mo, **quand** Samir TEST envoie, **alors** l'envoi est refusé et **aucun fichier n'est conservé** sur le serveur.
**Simplification assumée** : pas d'analyse antivirus ni de lecture automatique du CV au-delà du contrôle de format (S-CAR-04). Le contrôle de présence du CV est **toujours** fait par le serveur, jamais seulement par le formulaire.

### RG-CAR-07 — Message du candidat
**Statut** : Proposée
**Source** : RG-INT-04 (précédent) ; RG-FIL-16 ; D-026 ; C. trav., art. L1132-1 (non-discrimination, simplifié, à vérifier)
**Règle** :
1. Le message est **facultatif**, texte libre de **1 000 caractères au plus** (plus long que les 300 de la candidature interne, car le candidat externe n'a pas de fiche qui le présente).
2. Consigne affichée : « Parlez de votre intérêt pour le poste. N'indiquez aucune information de santé, familiale, religieuse, politique ou syndicale. ».
3. Contrôles : refus d'une valeur commençant par `=`, `+`, `-`, `@` ; refus des **mots sensibles** de la liste fermée de RG-FIL-16 avec le message neutre « Ce texte ne semble pas lié au poste. ».
4. Le message est **affiché** au RH_ADMIN et au manager rattaché sur la fiche (nouvelle donnée de la fiche, à ajouter à RG-REC-17 point 1 : voir « Règles existantes à amender »). Il **n'est pas** utilisé pour une recherche automatique (RG-FIL) et n'alimente aucun score.
**Rôles concernés** : visiteur ; RH_ADMIN et manager rattaché (lecture).
**Cas limites** :
- Message vide → accepté.
- 1 001 caractères → refusé avec le compte de caractères.
- Message contenant « Je suis enceinte » → refusé (« Ce texte ne semble pas lié au poste. ») ; « mur d'enceinte » → toléré (exception de RG-FIL-16).
**Critères d'acceptation** :
- **Étant donné** Samir TEST qui saisit un message de 1 001 caractères, **quand** il envoie, **alors** l'envoi est refusé avec le compte de caractères.
- **Étant donné** Samir TEST qui saisit « Je suis en arrêt maladie », **quand** il envoie, **alors** le comportement est celui de l'exception de RG-FIL-16 (expression tolérée) ; **avec** « Je suis malade depuis un an », l'envoi est refusé.
- **Étant donné** Samir TEST qui laisse le message vide, **quand** il envoie, **alors** la candidature est acceptée.
**Simplification assumée** : filtre de mots limité à la liste fermée de RG-FIL-16, sans analyse du sens (S-CAR-05).

### RG-CAR-08 — Information du candidat et case d'acceptation
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-01) ; point 1 (c) modifié par D-123, 27/11/2026 (mention du CV obligatoire)
**Source** : D-121 (consentement) ; D-123 ; RGPD art. 6, 7, 13 (de mémoire, à vérifier) ; CNIL, référentiel recrutement (de mémoire, à vérifier) ; RG-REC-21 ; RG-VIV-04 (précédent) ; D-110 (V-02, V-04)
**Règle** :
1. **Avant** l'envoi, le formulaire affiche un texte d'information **lisible sans défilement dans une autre page**, indiquant : (a) **qui** est responsable du traitement (l'entreprise, avec un contact RH) ; (b) la **finalité** : examiner la candidature à **cette offre** et organiser le recrutement ; (c) les **données collectées** (celles de RG-CAR-05 à 07), en précisant que **le CV (PDF) est obligatoire** pour envoyer la candidature (D-123), les autres pièces n'étant pas demandées ; (d) les **destinataires** : le service RH et le manager rattaché à l'offre, **à l'exclusion de tout autre salarié** ; (e) la **durée de conservation** : alignée sur RG-REC-21, soit **2 ans après la fin de la candidature** (refus ou clôture de l'offre) ; (f) les **droits** d'accès, de rectification, d'effacement et d'opposition et la façon de les exercer (RG-CAR-18) ; (g) le fait que **refuser de cocher la case empêche seulement l'envoi**, sans autre conséquence ; (h) l'absence de **décision automatisée** : aucun score, aucun tri automatique (D-042 QJ-12).
2. Une **case à cocher, non précochée et obligatoire**, formulée : « J'ai pris connaissance de ces informations et j'accepte que ma candidature soit traitée dans ce cadre. ». Sans la case cochée, l'envoi est refusé.
3. **Le vivier n'est pas inclus** : la conservation pour de **futures** offres est une **autre finalité** qui exige un consentement **séparé** (RG-VIV-03, 04) ; **aucune case « garder mon dossier pour d'autres offres »** n'est proposée sur ce formulaire. Seul le RH, après un refus et avec l'accord de la personne obtenu **hors formulaire** (RG-VIV-04), peut l'ajouter au vivier.
4. L'application enregistre avec la carte : **date et heure** d'acceptation (serveur, non saisissable), **version du texte d'information** acceptée. Elle ne stocke aucune autre preuve.
5. Le texte d'information est le **même** pour tous ; sa version est numérotée ; une modification du texte crée une nouvelle version sans toucher aux cartes déjà reçues.
**Rôles concernés** : visiteur ; RH_ADMIN (lecture de la preuve sur la fiche).
**Cas limites** :
- Case non cochée → refus, message « Pour envoyer votre candidature, cochez la case ci-dessus. », valeurs conservées à l'écran.
- Case cochée par un robot sans lecture : l'application ne peut pas le savoir (limite assumée).
- Texte d'information modifié entre l'ouverture du formulaire et l'envoi → la **version affichée à l'ouverture** est celle enregistrée.
**Critères d'acceptation** :
- **Étant donné** Samir TEST qui remplit correctement le formulaire sans cocher la case, **quand** il envoie, **alors** l'envoi est refusé **et** aucune carte ni aucun fichier n'est enregistré.
- **Étant donné** Samir TEST qui coche la case et envoie le 15/12/2026 à 10:15, **quand** 1091 ouvre la fiche, **alors** elle affiche « Information acceptée le 15/12/2026 à 10:15 (texte v1) ».
- **Étant donné** le formulaire, **quand** on inspecte les cases proposées, **alors** il n'existe **aucune** case « vivier » ni « autres offres ».
- **Étant donné** le texte d'information, **quand** on le lit, **alors** il cite la durée « 2 ans » et ne cite aucun nom de manager.
- **Étant donné** le texte d'information, **quand** on le lit, **alors** il indique que le CV au format PDF est obligatoire pour candidater (D-123).
**Simplification assumée** : base légale à confirmer par rgpd-securite (voir Q-CAR-01) ; pas de double confirmation par e-mail (S-CAR-03).

### RG-CAR-09 — Offre qui se ferme entre l'ouverture et l'envoi du formulaire
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-03) ; point 5 modifié par D-123, 27/11/2026
**Source** : RG-REC-02, 15, 29 ; RG-INT-02 ; D-123
**Règle** :
1. Le contrôle « l'offre est Publiée et sa clôture n'est pas dépassée » est refait **par le serveur au moment précis de l'envoi**, pas à l'ouverture de la page.
2. Si l'offre n'est plus ouverte à cet instant (Pourvue, Annulée, clôture dépassée), l'envoi est **refusé en bloc** : **aucune carte, aucun CV, aucune donnée du candidat n'est conservé** (minimisation). Message : « Cette offre n'est plus disponible. Votre candidature n'a pas été enregistrée. » avec un lien vers la liste des autres offres.
3. **Pas de traitement différé** : on ne « range » pas la candidature dans une autre offre ni au vivier. Le candidat peut en choisir une autre.
4. Si l'offre se ferme **après** l'enregistrement de la carte (même seconde), la carte suit RG-REC-15 : elle passe en « Refusé » avec le motif « Poste pourvu ou offre annulée ».
5. L'enregistrement est **tout ou rien** : jamais une carte **sans CV** (le CV est obligatoire, D-123), ni un CV sans carte. Si le CV manque, est vide ou ne peut pas être conservé, **rien** n'est enregistré.
**Rôles concernés** : système ; visiteur.
**Cas limites** :
- Formulaire ouvert le 29/01/2027 à 23:50 et envoyé le 30/01/2027 à 00:05 → refusé (clôture dépassée à l'envoi).
- Offre passée en Pourvue à 10:00:00 et envoi à 10:00:01 → refusé.
- Offre annulée à 10:00:00 et envoi accepté à 09:59:59 → carte créée, puis passée en « Refusé » par l'annulation (RG-REC-15).
- Offre fermée **et** CV absent dans le même envoi → refus en bloc, rien n'est enregistré (un seul message suffit : celui de l'offre fermée est prioritaire).
- Échec technique du dépôt du CV → rien n'est enregistré, message « Un problème est survenu, votre candidature n'a pas été enregistrée. Réessayez. ».
**Critères d'acceptation** :
- **Étant donné** Samir TEST qui ouvre le formulaire de « Chargé(e) de paie » le 22/12/2026 à 09:50, **quand** l'offre passe en « Pourvue » à 10:00 (Julie ROUSSEAU intégrée) **puis** qu'il envoie à 10:05, **alors** l'envoi est refusé avec « Cette offre n'est plus disponible. Votre candidature n'a pas été enregistrée. » **et** il n'existe ni carte, ni CV, ni ligne d'historique pour Samir TEST.
- **Étant donné** Samir TEST qui ouvre le formulaire le 29/01/2027 et envoie le 30/01/2027, **quand** le serveur contrôle, **alors** l'envoi est refusé de la même façon.
**Simplification assumée** : pas de mise en attente d'une candidature reçue juste après fermeture (S-CAR-06).

### RG-CAR-10 — Doublon : même e-mail sur la même offre
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-05)
**Source** : RG-REC-16 ; RG-INT-02 point 3 ; RGPD (confidentialité) ; CNIL (minimisation)
**Règle** :
1. Sur **une même offre**, une seule candidature par adresse e-mail (comparée **sans tenir compte des majuscules** ni des espaces de début et de fin), **quelle que soit la source ou l'état** de la carte existante (y compris Refusé, Refusé par clôture, ou carte saisie à la main par le RH).
2. **Sur une offre différente**, la même personne peut postuler (une carte par offre, aucune fusion, RG-REC-16).
3. **Message neutre** : le visiteur ne doit pas pouvoir **deviner si quelqu'un a déjà candidaté avec une adresse donnée**. En cas de doublon, l'écran affiche : « Si une candidature existe déjà pour cette offre avec cette adresse, elle est conservée et aucune nouvelle candidature n'a été créée. » (**même écran** que celui d'un envoi accepté pour le visiteur, sauf cette phrase ; **aucun détail** : date, état, source de la carte existante).
4. En cas de doublon, **rien n'est créé ni modifié** : le CV du second envoi **n'est pas conservé**, la carte existante **n'est pas modifiée**, aucune notification n'est envoyée (RG-CAR-14). Le doublon refusé est consigné dans le journal technique **sans donnée personnelle** (code d'événement seulement).
5. Si le candidat a obtenu l'**effacement** de sa candidature (RG-CAR-18), il peut de nouveau candidater à la même offre (la carte n'existe plus).
**Rôles concernés** : système ; visiteur.
**Cas limites** :
- `SAMIR.TEST@example.org` et `samir.test@example.org` sur la même offre → doublon.
- Samir TEST refusé le 17/12/2026 sur « Chargé(e) de paie » qui postule de nouveau le 18/12/2026 → doublon (RG-REC-16 inchangée).
- Même e-mail que Léa MARCHAND saisie par 1002 (`lea.marchand@example.org`) → doublon.
- Double clic sur « Envoyer » → une seule carte.
- Même e-mail sur une autre offre Publiée → accepté.
**Critères d'acceptation** :
- **Étant donné** Léa MARCHAND déjà candidate à « Chargé(e) de paie » (carte saisie par 1002), **quand** un visiteur envoie le formulaire avec `LEA.MARCHAND@example.org` sur la même offre, **alors** aucune carte n'est créée, la carte de Léa est inchangée **et** l'écran affiche le message neutre sans mention de sa date ni de sa source.
- **Étant donné** Samir TEST candidat sur « Chargé(e) de paie », **quand** il envoie une seconde fois avec le même e-mail et un autre CV, **alors** la base contient toujours **une** seule carte, **et** le second CV n'est pas conservé.
- **Étant donné** Samir TEST candidat sur « Chargé(e) de paie », **quand** il postule avec le même e-mail à une autre offre Publiée, **alors** une seconde carte est créée sur cette autre offre.
**Simplification assumée** : pas de détection d'une même personne avec deux adresses différentes ni de fusion entre offres (S-REC-09).

### RG-CAR-11 — Antispam et limite de débit
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-06)
**Source** : D-026 (limites de dépôt) ; D-112 (NC-FIL-04, précédent de limite par minute) ; CNIL (minimisation, durée de conservation de données de connexion à vérifier)
**Règle métier** (l'objectif, pas la technique) :
1. **Un visiteur ne doit pas pouvoir encombrer le recrutement.** Valeurs de départ proposées :
   - **5 envois au plus par heure** depuis un même poste de connexion, **refus compris** ;
   - **3 candidatures acceptées au plus par 24 heures** pour une même adresse e-mail (toutes offres confondues) ;
   - **un champ-piège invisible** : un envoi où ce champ est rempli est refusé sans explication ;
   - **un délai minimal** de **3 secondes** entre l'ouverture du formulaire et l'envoi (un humain ne remplit pas un formulaire plus vite).
2. Dépassement : message **générique** « Trop de demandes. Réessayez dans quelques minutes. » ; **aucune donnée n'est enregistrée** ; le message ne révèle pas quelle limite a été atteinte.
3. Les compteurs utilisés **ne contiennent aucune donnée de candidature** (ni nom, ni CV, ni message) et sont **effacés automatiquement** après leur durée utile (24 heures au plus). Aucune adresse de connexion n'est conservée « en clair » dans la fiche candidat.
4. **Ne sont pas comptées** : la consultation des offres (lecture publique).
5. Les limites **ne s'appliquent pas** aux saisies faites par le RH (RG-REC-10) : ce sont des utilisateurs connectés.
6. Aucune « vérification de robot » fournie par un **service tiers** n'est imposée dans cette règle (Q-CAR-06) : elle transmettrait des données du visiteur à un tiers.
**Rôles concernés** : système ; visiteur.
**Cas limites** :
- Un même poste de connexion partagé (bibliothèque, entreprise) : la limite horaire peut gêner un candidat honnête ; il réessaie plus tard (limite assumée).
- Samir TEST envoie 4 candidatures acceptées le même jour sur 4 offres → la 4e est refusée (« Trop de demandes »), les 3 premières sont conservées.
- Envoi avec champ-piège rempli → refusé, aucune trace de candidature.
**Critères d'acceptation** :
- **Étant donné** un poste de connexion qui a déjà envoyé 5 formulaires entre 10:00 et 10:59 le 15/12/2026, **quand** il en envoie un 6e à 10:59, **alors** l'envoi est refusé avec « Trop de demandes. Réessayez dans quelques minutes. » **et** aucune carte n'est créée.
- **Étant donné** Samir TEST dont l'adresse a déjà 3 candidatures acceptées le 15/12/2026, **quand** il en envoie une 4e le même jour sur une 4e offre, **alors** refus générique ; **le 16/12/2026**, l'envoi est accepté.
- **Étant donné** un envoi 2 secondes après l'ouverture du formulaire, **quand** il arrive au serveur, **alors** il est refusé sans création de carte.
- **Étant donné** le RH 1091 qui saisit 6 candidatures à la main en une heure, **quand** il enregistre la 6e, **alors** elle est acceptée (limites non applicables).
**Simplification assumée** : seuils de départ fixes, à ajuster après observation ; pas de service antirobot tiers (S-CAR-07).

### RG-CAR-12 — Candidat qui est déjà collaborateur (e-mail connu)
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-10)
**Source** : RG-INT-01 à 06 ; RG-REC-10 ; D-006 ; D-114 ; CNIL (minimisation)
**Règle** :
1. Le formulaire public **ne compare pas l'e-mail saisi aux fiches des collaborateurs** : sinon un visiteur pourrait **deviner qui est salarié** de l'entreprise (fuite d'information sur les collaborateurs).
2. Un collaborateur qui postule via le site carrière avec une adresse **personnelle** ou même **professionnelle** est donc traité comme **n'importe quel candidat externe** : source « Site carrière », **aucun lien** avec sa fiche, aucune étiquette « Interne ».
3. **La voie normale pour un collaborateur éligible reste la candidature interne** (RG-INT-01 à 16), qui n'expose pas son manager (RG-INT-07). L'application **peut** afficher, sur la page publique, la phrase : « Vous êtes salarié ? Postulez depuis votre espace, onglet Offres ouvertes. » (information générale, sans consulter l'e-mail saisi).
4. **Conséquence assumée** : le manager rattaché peut découvrir qu'un de ses collaborateurs a candidaté par le site (le candidat l'a fait de son plein gré, mais sans la protection de RG-INT-07). Le RH peut, s'il reconnaît le nom, **en informer le collaborateur** hors outil.
5. **Doublon** avec une candidature interne : si l'e-mail saisi est **identique** à celui d'une carte « Interne » déjà présente sur la **même** offre, RG-CAR-10 s'applique (message neutre) ; l'inverse (carte « Site carrière » existante puis candidature interne du même e-mail) est déjà couvert par RG-INT-02 point 3.
**Rôles concernés** : visiteur ; système.
**Cas limites** :
- Visiteur qui saisit `c.fontaine@entreprise.fr` (e-mail de 1004) sur « Chargé(e) de paie » → candidature acceptée comme externe, aucun message sur le fait que cette adresse existe dans l'entreprise.
- 1004 a déjà candidaté en interne avec cette adresse sur la même offre → doublon, message neutre.
- Un collaborateur actif, par erreur, postule en externe à une offre dont son manager est le manager rattaché : le conflit d'intérêts de RG-INT-03 n'est pas détecté (limite assumée S-CAR-08).
**Critères d'acceptation** :
- **Étant donné** un visiteur qui saisit `c.fontaine@entreprise.fr` sur « Chargé(e) de paie » (1004 n'a pas candidaté), **quand** il envoie, **alors** la carte est créée source « Site carrière », **sans** étiquette « Interne » ni lien vers la fiche 1004 **et** l'écran de retour ne dit rien sur l'existence de cette adresse dans l'entreprise.
- **Étant donné** 1004 déjà candidat en interne à « Chargé(e) de paie », **quand** un visiteur envoie `C.FONTAINE@entreprise.fr` sur la même offre, **alors** aucune carte n'est créée **et** le message est le message neutre de RG-CAR-10.
**Simplification assumée** : aucun rapprochement entre candidat externe et fiche collaborateur (S-CAR-08).

---

## 3. Création de la carte et information de l'équipe

### RG-CAR-13 — Atterrissage dans le Kanban : « Nouveau », date du jour, historique, auteur système
**Statut** : Proposée
**Validation** : point 7 modifié par D-123, 27/11/2026 (le reste de la règle n'est pas validé)
**Source** : D-121 ; D-123 ; RG-REC-09, 10, 14 ; RG-INT-06 (précédent de la source « Interne »)
**Règle** :
1. Quand toutes les règles RG-CAR-01 à 12 sont satisfaites, **une carte** est créée sur le Kanban de l'offre, colonne **« Nouveau »**, **date de candidature = date du jour**, **source = « Site carrière »**.
2. « Site carrière » est ajoutée à la liste fermée des sources ; elle n'est **pas proposée** quand le RH saisit un candidat à la main (elle n'est posée que par le formulaire public, comme « Vivier » et « Interne »).
3. L'**historique** (RG-REC-14) commence par la ligne : « **Candidature créée par le site carrière** — Nouveau — JJ/MM/AAAA HH:MM — auteur : Système (site carrière) ». **Aucun** collaborateur n'est nommé comme auteur (personne n'est connecté).
4. La carte porte les données de RG-CAR-05 à 08 (nom, prénom, e-mail, téléphone, CV, message, information acceptée) et **rien d'autre**.
5. Le déroulé ensuite est **identique** à celui d'un candidat saisi à la main : transitions de RG-REC-11, qui déplace quoi selon RG-REC-12, motif de refus (RG-REC-13), notes (RG-REC-20), onboarding.
6. La carte apparaît dans la colonne « Nouveau » selon le tri de RG-REC-09 (date de candidature croissante, puis nom).
7. Création **tout ou rien** (RG-CAR-09 point 5) : la carte, **son CV obligatoire** (RG-CAR-06) et son historique sont créés ensemble ; **une carte « Site carrière » est donc toujours créée avec un CV**.
**Rôles concernés** : système ; RH_ADMIN et manager rattaché (lecture et déplacement selon RG-REC-12).
**Cas limites** :
- Deux candidatures le même jour → tri alphabétique sur le nom.
- Offre dont la colonne « Nouveau » contient déjà 3 cartes (Léa, Karim, Julie) → la nouvelle carte s'ajoute, le compteur passe à 4.
- Offre déjà en lecture seule (Pourvue/Annulée) au moment de l'envoi → refus par RG-CAR-09, aucune carte.
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » avec Léa MARCHAND (15/12/2026) en « Nouveau », **quand** Samir TEST envoie le formulaire le 16/12/2026 à 09:10, **alors** la colonne « Nouveau » affiche 2 cartes, Samir TEST avec la source « Site carrière » et la date 16/12/2026, **et** l'historique de sa carte contient « Candidature créée par le site carrière — Nouveau — 16/12/2026 09:10 — auteur : Système (site carrière) ».
- **Étant donné** la carte de Samir TEST, **quand** 1091 ouvre la liste des sources proposées à la saisie manuelle, **alors** « Site carrière » n'y figure pas.
- **Étant donné** la carte de Samir TEST, **quand** 1002 la passe en « Présélectionné » le 17/12/2026, **alors** la transition est autorisée selon RG-REC-11 et tracée avec 1002 comme auteur.
- **Étant donné** la carte de Samir TEST, **quand** 1094 (non rattaché) demande sa fiche, **alors** le serveur refuse (RG-REC-08).
**Simplification assumée** : aucune.

### RG-CAR-14 — Information du RH_ADMIN et du manager rattaché dans l'interface
**Statut** : Proposée
**Source** : D-121 ; D-116 (pas d'e-mail réel, faute de compte d'envoi) ; D-117 (« Mes offres ») ; RG-REC-06, 08
**Règle** :
1. À la création de la carte, l'application **signale** dans l'interface, **sans envoyer d'e-mail** :
   - au **RH_ADMIN** (tous les RH_ADMIN) : un compteur « nouvelles candidatures » sur l'onglet **Offres** du Recrutement, et un repère « Nouveau » sur la ligne de l'offre et sur la carte ;
   - au **manager rattaché** (s'il est actif, RG-CAR-15) : le même repère sur son entrée **Mes offres** (D-117), limité aux offres qui lui sont rattachées.
2. **Une carte est « non consultée » pour une personne** tant que **cette personne** n'a pas ouvert la fiche ; l'ouverture par le RH ne vide pas le repère du manager, et inversement.
3. Le signal indique **l'intitulé de l'offre et le nombre**, **pas** le nom du candidat dans le compteur ; le nom n'apparaît que sur la carte (écran déjà autorisé).
4. Aucun autre collaborateur (autre manager, COLLABORATEUR) n'est informé ni ne voit le compteur.
5. Aucun signal pour un doublon refusé (RG-CAR-10), un envoi refusé ou une limite atteinte (RG-CAR-11).
**Rôles concernés** : RH_ADMIN, MANAGER rattaché (lecture).
**Cas limites** :
- Trois candidatures reçues pendant l'absence du manager → compteur 3 à sa prochaine connexion.
- Le manager ouvre la fiche, puis le RH_ADMIN : chaque repère se vide indépendamment.
- Offre dont le manager est inactif → seul le RH_ADMIN est signalé.
**Critères d'acceptation** :
- **Étant donné** Samir TEST qui candidate le 16/12/2026 à « Chargé(e) de paie », **quand** 1091 et 1002 se connectent le 17/12/2026, **alors** chacun voit « 1 nouvelle candidature » pour cette offre **et** aucun nom dans le compteur.
- **Étant donné** la même candidature, **quand** 1002 ouvre la fiche de Samir TEST, **alors** son repère disparaît **et** celui de 1091 reste affiché jusqu'à ce que 1091 ouvre à son tour la fiche.
- **Étant donné** la même candidature, **quand** 1094 ou 1004 se connecte, **alors** aucun signal n'apparaît.
- **Étant donné** un doublon refusé de Léa MARCHAND, **quand** 1091 consulte l'application, **alors** aucun signal n'est créé.
**Simplification assumée** : signal dans l'application seulement, aucun e-mail ni notification externe (S-CAR-09).

### RG-CAR-15 — Offre sans manager rattaché actif
**Statut** : Proposée
**Source** : RG-REC-02, 06 (point 4) ; D-014 ; D-024
**Règle** :
1. Une offre **Publiée** a, au moment de la publication, un manager rattaché actif (RG-REC-02). Si ce manager devient **inactif** après (RG-REC-06 point 4), l'offre **reste** Publiée et **visible** sur le site carrière (le candidat n'a pas à subir une organisation interne) ; les candidatures **sont reçues normalement**.
2. Les cartes créées sont visibles du **seul RH_ADMIN** (qui reçoit le signal de RG-CAR-14) ; l'offre affiche « Manager inactif : à réaffecter » aux seuls RH_ADMIN (RG-REC-06 point 4).
3. À la **réaffectation** (RG-REC-06 point 3), le nouveau manager voit toutes les candidatures reçues dans l'intervalle, avec le repère « non consultée » (RG-CAR-14).
4. **Rien n'apparaît côté public** de cette situation.
**Rôles concernés** : RH_ADMIN ; système.
**Cas limites** :
- Manager 1002 devenu inactif le 05/01/2027 et candidature reçue le 06/01/2027 → carte créée, repère pour 1091 seulement.
- Offre réaffectée à 1094 le 08/01/2027 → 1094 voit la carte reçue le 06/01/2027 avec le repère « non consultée ».
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » dont le manager 1002 est devenu inactif le 05/01/2027, **quand** Samir TEST candidate le 06/01/2027, **alors** la carte est créée **et** 1091 est signalé **et** aucun autre utilisateur n'est signalé **et** la page publique est inchangée.
- **Étant donné** la même offre réaffectée à 1094 le 08/01/2027, **quand** 1094 ouvre « Mes offres », **alors** il voit la carte de Samir TEST avec le repère « non consultée ».
**Simplification assumée** : pas de suppléance ni de transfert automatique (S-REC-06).

### RG-CAR-16 — Accusé de réception affiché au candidat
**Statut** : Proposée
**Source** : D-121 ; D-116 (pas d'e-mail réel) ; RGPD art. 12 à 14 (information, de mémoire, à vérifier)
**Règle** :
1. Après un envoi **accepté** (ou un doublon refusé, avec la variante neutre de RG-CAR-10), l'application affiche un écran « Candidature reçue » indiquant : l'**intitulé de l'offre**, la **date et l'heure d'enregistrement** (Europe/Paris), une **référence de candidature** aléatoire, non devinable, la **durée de conservation** (2 ans après la fin de la candidature), la façon d'**exercer ses droits** (RG-CAR-18) en citant la référence, et la mention « **Aucun e-mail de confirmation n'est envoyé.** Conservez cette page ou notez la référence. ».
2. L'écran **ne rappelle pas** le contenu du CV ni du message ; il ne montre pas le nom du manager ni l'état du Kanban.
3. La **référence** est enregistrée sur la carte ; elle est visible du RH_ADMIN (pour retrouver la carte lors d'une demande d'exercice de droits). Elle **n'est pas** un identifiant de connexion et ne donne **aucun accès** à la fiche.
4. L'écran **n'est consultable qu'une fois**, juste après l'envoi : recharger la page ou revenir plus tard ne remontre pas la candidature (elle n'est pas rattachée à une session de lecture).
5. **Aucune information** n'est donnée au candidat sur l'avancement (pas de suivi en ligne, pas de compte).
**Rôles concernés** : visiteur ; système.
**Cas limites** :
- Le candidat ferme la page sans noter la référence : il peut contacter le RH en indiquant nom, prénom, offre et date (RG-CAR-18).
- Envoi accepté, mais la page de retour ne s'affiche pas (coupure réseau) → la carte existe ; un nouvel envoi donne le message neutre de doublon (RG-CAR-10).
**Critères d'acceptation** :
- **Étant donné** Samir TEST qui envoie un formulaire valide le 16/12/2026 à 09:10, **quand** l'envoi est accepté, **alors** l'écran affiche « Chargé(e) de paie », « 16/12/2026 09:10 », une référence, la durée « 2 ans » et « Aucun e-mail de confirmation n'est envoyé. ».
- **Étant donné** l'écran affiché, **quand** Samir TEST recharge la page, **alors** l'accusé n'est plus affiché.
- **Étant donné** l'écran affiché, **quand** on cherche le nom du manager 1002, **alors** il n'y figure pas.
**Simplification assumée** : accusé à l'écran seulement, sans e-mail ni suivi (S-CAR-03, S-CAR-09).

---

## 4. Conservation et droits du candidat

### RG-CAR-17 — Durée de conservation : alignée sur RG-REC-21, avec purge réelle
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-02) ; points 3 et critères précisés par D-123, 27/11/2026 (le CV obligatoire est supprimé avec la carte)
**Source** : RG-REC-21 ; D-123 ; D-042 (QS-04) ; D-109 et D-110 (précédent de purge réelle du vivier) ; CDC annexe C (« 2 ans après le dernier contact ») ; CNIL, référentiel recrutement (de mémoire, à vérifier)
**Règle** :
1. La **date de fin de conservation** d'une candidature « Site carrière » est calculée comme dans RG-REC-21 : **date du passage en « Refusé » + 2 ans** (jour inexistant → dernier jour du mois, par exemple 29/02 devient 28/02). Les refus par **clôture automatique** (RG-REC-15) partent de la date de clôture.
2. Le texte d'information (RG-CAR-08) et la fiche affichent cette date ; pour une candidature **en cours**, « calculée à la décision (2 ans après un refus) ».
3. **Différence avec RG-REC-21 point 5** : pour les candidatures « Site carrière » (données **réelles**), l'application **supprime réellement** la carte, le CV (même s'il est obligatoire au dépôt, il est supprimé avec la carte), le message et les notes à cette date (à minuit, fuseau Europe/Paris), la suppression étant **définitive**. Il ne reste qu'une **trace anonyme** : offre, source, dates de création et de décision, colonne finale, **sans nom, e-mail, téléphone, CV, message ni note**, pour conserver les statistiques de RG-REC-36 à 39.
4. Un candidat **Intégré** n'est pas purgé (ses données sont reprises dans le dossier du salarié, RG-REC-21 point 4).
5. **Candidature qui ne bouge plus** : si une carte reste sans mouvement **24 mois** après son dernier mouvement dans une offre toujours Publiée, la même purge s'applique (garde-fou : « 2 ans après le dernier contact »). *(Proposition : voir Q-CAR-02.)*
6. Le candidat qui exerce son droit à l'effacement avant cette date : RG-CAR-18.
**Rôles concernés** : système ; RH_ADMIN (lecture).
**Cas limites** :
- Refus le 28/02/2027 → suppression le 28/02/2029.
- Refus le 29/02/2028 → suppression le 28/02/2030.
- Offre pourvue le 22/12/2026 : les cartes restantes passent en Refusé le 22/12/2026, suppression le 22/12/2028.
- Candidature « Nouveau » jamais traitée sur une offre restée Publiée : voir point 5.
**Critères d'acceptation** :
- **Étant donné** Samir TEST refusé le 17/12/2026, **quand** 1091 ouvre sa fiche, **alors** elle affiche « Conservation jusqu'au 17/12/2028 ».
- **Étant donné** Samir TEST refusé le 17/12/2026, **quand** la date du jour atteint le 18/12/2028, **alors** la fiche, le CV et le message n'existent plus **et** une ligne anonyme (offre, source « Site carrière », dates, colonne « Refusé ») subsiste pour les statistiques.
- **Étant donné** Samir TEST « Entretien planifié », **quand** on ouvre sa fiche, **alors** elle affiche « Conservation : calculée à la décision ».
- **Étant donné** Samir TEST refusé le 17/12/2026 dont le CV a été déposé à la candidature, **quand** la purge s'exécute le 18/12/2028, **alors** le fichier CV est supprimé du stockage avec la carte (aucun fichier orphelin).
**Simplification assumée** : durée uniforme de 2 ans ; purge réelle limitée à la source « Site carrière » (les autres sources restent régies par RG-REC-21 point 5 sauf décision contraire, Q-CAR-02).

### RG-CAR-18 — Droits du candidat : accès, rectification, effacement (procédure simplifiée)
**Statut** : Proposée
**Validation** : non validée (questions Q-CAR-02, Q-CAR-09) ; points 5 et 10 modifiés ou ajoutés par D-123, 27/11/2026 (effacement du CV seul malgré l'obligation)
**Source** : D-123 ; RGPD art. 12, 15, 16, 17, 21 (de mémoire, à vérifier) ; D-115 (NC-5, réponse sous un mois) ; D-109 (précédent) ; RG-REC-14 (historique non modifiable)
**Règle** :
1. **Où** : le texte d'information (RG-CAR-08) et l'accusé de réception (RG-CAR-16) donnent **une adresse de contact RH** (à fournir par l'équipe : une adresse de l'entreprise, jamais une adresse personnelle d'étudiant).
2. **Comment** : le candidat écrit à cette adresse en indiquant sa **référence** (RG-CAR-16) ou, à défaut, nom, prénom, offre et date d'envoi. Il écrit **depuis l'adresse e-mail utilisée dans la candidature** : le RH compare l'adresse expéditrice avec celle de la carte avant d'agir (vérification d'identité **simplifiée**, S-CAR-03).
3. **Délai** : le RH_ADMIN répond **sous un mois** (RGPD art. 12, à vérifier ; cohérent avec D-115 NC-5).
4. **Accès** : le RH_ADMIN communique au candidat les données de sa fiche (nom, prénom, e-mail, téléphone, message, CV, date, source, état) **et** l'historique des mouvements. **Les notes d'entretien** : RG-REC-20 les réserve au RH et au manager rattaché ; leur communication éventuelle est une question juridique que l'application ne tranche pas (limite signalée à rgpd-securite).
5. **Rectification** : le RH_ADMIN corrige nom, prénom, e-mail ou téléphone sur la fiche (modification **tracée**, les anciennes valeurs ne sont pas conservées en clair dans l'historique) ; un nouveau CV peut remplacer l'ancien (RG-REC-18) ; **le CV étant obligatoire, il ne peut pas être « retiré » par une rectification** : seul le remplacement par un autre PDF est possible ici (l'effacement du CV seul relève du point 10).
6. **Effacement** : une action réservée au RH_ADMIN, **« Supprimer à la demande du candidat »**, avec confirmation, supprime **définitivement** la carte, le CV, le message, les notes et l'historique **nominatif**. Il ne reste qu'une **trace anonyme** (comme RG-CAR-17 point 3) et une ligne de journal **sans donnée personnelle** : « Effacement à la demande, date, auteur ». Elle est **impossible** pour un candidat **Intégré** (ses données ont été reprises dans le dossier du salarié).
7. **Opposition** : traitée comme un effacement.
8. **Après l'effacement**, le candidat peut candidater de nouveau (RG-CAR-10 point 5).
9. Aucun accès, rectification ou effacement n'est ouvert **en libre-service** au candidat (il n'a pas de compte).
10. **Effacement du CV seul (ajout D-123)** : à la demande du candidat qui veut effacer **uniquement son CV** (ou s'opposer à son traitement) sans retirer sa candidature, le RH_ADMIN dispose d'une action **« Supprimer le CV à la demande du candidat »**, avec confirmation. Le fichier est supprimé **définitivement** ; la carte et ses autres données restent. **L'obligation du CV ne vaut qu'au dépôt** (RG-CAR-06 point 1) : une carte « Site carrière » **sans CV** est alors un état **valide**, affiché « CV effacé à la demande du candidat, JJ/MM/AAAA ». Une ligne de journal **sans donnée personnelle** est créée (« Effacement du CV à la demande, date, auteur »). Cette action est **impossible** pour un candidat **Intégré**, comme l'effacement complet (point 6). Le candidat est **informé** que, sans CV, le RH peut ne pas poursuivre l'examen de sa candidature (la décision reste humaine, RG-CAR-08 (h)).
**Rôles concernés** : RH_ADMIN (traitement) ; candidat (demande hors application).
**Cas limites** :
- Demande reçue depuis une autre adresse que celle de la carte → le RH ne traite pas et répond qu'une preuve complémentaire est nécessaire (aucune donnée communiquée).
- Demande d'effacement reçue pendant que la carte est « Entretien planifié » → effacement exécuté ; l'entretien éventuel en cours est annulé par le RH hors outil.
- Demande reçue pour un candidat qui n'existe pas → réponse générique.
- Demande d'un candidat Intégré → refusée pour la carte ; renvoi vers la procédure du dossier du salarié (hors périmètre).
**Critères d'acceptation** :
- **Étant donné** Samir TEST « Présélectionné » avec la référence R1 reçue le 17/12/2026, **quand** il écrit le 20/12/2026 depuis `samir.test@example.org` pour demander l'effacement, **alors** 1091 retrouve la carte par la référence R1, exécute « Supprimer à la demande du candidat » avec confirmation, **et** la fiche, le CV, le message et l'historique nominatif n'existent plus **et** seule une trace anonyme subsiste.
- **Étant donné** la même demande reçue d'une adresse différente, **quand** 1091 la traite, **alors** aucune donnée n'est communiquée ni supprimée.
- **Étant donné** Julie ROUSSEAU « Intégrée », **quand** 1091 tente « Supprimer à la demande du candidat », **alors** l'action est refusée par le serveur.
- **Étant donné** le MANAGER 1002 rattaché à l'offre, **quand** il appelle directement l'action d'effacement, **alors** le serveur refuse (RH_ADMIN seulement).
- **Étant donné** Samir TEST « Présélectionné » avec son CV, qui écrit le 20/12/2026 depuis `samir.test@example.org` pour effacer **seulement** son CV, **quand** 1091 exécute « Supprimer le CV à la demande du candidat » avec confirmation, **alors** le fichier n'existe plus, la carte reste « Présélectionné » avec nom, prénom, e-mail, **et** la fiche affiche « CV effacé à la demande du candidat, 20/12/2026 » **et** la carte n'est pas considérée comme invalide.
- **Étant donné** Julie ROUSSEAU « Intégrée », **quand** 1091 tente « Supprimer le CV à la demande du candidat », **alors** l'action est refusée par le serveur.
- **Étant donné** la carte de Samir TEST sans CV après effacement, **quand** 1091 tente de « retirer » le CV par la rectification (point 5), **alors** seul le dépôt d'un nouveau PDF est proposé, aucune action ne crée un état « sans CV » en dehors du point 10.
**Simplification assumée** : pas de portail candidat, vérification d'identité par l'adresse e-mail expéditrice seulement, délai d'un mois tenu à la main (S-CAR-03). **Dérogation** à D-042 QS-04 (aucune purge) pour les seules cartes « Site carrière » (Q-CAR-02).

---

## 5. Cohabitation avec le reste, statistiques, démonstration

### RG-CAR-19 — Candidature externe en ligne et candidature interne : qui passe par où
**Statut** : Proposée
**Source** : RG-INT-01 à 06, 08, 10 ; RG-REC-10
**Règle** :
1. **Deux entrées distinctes** vers le même Kanban :
   - **externe en ligne** : formulaire public, sans connexion, source « Site carrière » (RG-CAR-13) ;
   - **interne** : bouton « Postuler » depuis « Offres ouvertes » en vue Collaborateur, source « Interne » (RG-INT-06).
2. **Le formulaire public ne crée jamais** une carte « Interne » (RG-CAR-12) ; **la candidature interne ne passe jamais** par le site public.
3. Les règles propres à chacune restent **séparées** : le conflit d'intérêts (RG-INT-03), l'état vu par le collaborateur et le retrait (RG-INT-09, 10) **n'existent pas** pour la candidature externe en ligne (le candidat externe n'a pas de compte ni de suivi).
4. **Le traitement par le RH est identique** : même Kanban, mêmes transitions, mêmes droits (RG-REC-11, 12), même motif de refus (RG-REC-13). Les cartes se distinguent par la source affichée.
5. Un candidat « Site carrière » **intégré** devient collaborateur par la voie habituelle de RG-REC-34 (création de la fiche), sans traitement spécifique.
6. Un candidat **externe** qui n'est **pas** salarié ne voit **jamais** les offres « Offres ouvertes » de l'espace connecté : le site public est la seule vitrine pour lui.
**Rôles concernés** : visiteur, COLLABORATEUR, MANAGER, RH_ADMIN.
**Cas limites** :
- 1004 postule à la fois en interne et via le site sur la même offre avec la même adresse → la seconde tentative est refusée (RG-CAR-10, RG-INT-02).
- 1004 postule via le site avec une adresse personnelle `christophe.f@example.org` puis en interne → les deux cartes coexistent (aucune détection, S-CAR-08).
**Critères d'acceptation** :
- **Étant donné** « Chargé(e) de paie » avec une carte « Interne » (1004) et une carte « Site carrière » (Samir TEST), **quand** 1091 ouvre le Kanban, **alors** les deux cartes sont dans « Nouveau » avec leurs sources respectives et se déplacent selon les mêmes règles.
- **Étant donné** Samir TEST (source « Site carrière »), **quand** on cherche son état « vu par le collaborateur » ou un bouton « Retirer ma candidature », **alors** ils n'existent pas.
**Simplification assumée** : pas de rapprochement entre un candidat externe et un collaborateur (S-CAR-08).

### RG-CAR-20 — Statistiques : la source « Site carrière » dans la répartition
**Statut** : Proposée
**Source** : RG-REC-38 ; RG-REC-36, 39 ; CDC §7.6
**Règle** :
1. La répartition des sources de RG-REC-38 compte **une ligne supplémentaire « Site carrière »** (le total des sources devient : LinkedIn, Indeed, Candidature spontanée, Cooptation, **Interne** si RG-INT-15 est validée, **Site carrière**, Autre, plus Vivier si RG-VIV-08 est validée). Les sources sans candidature s'affichent à 0.
2. Le pourcentage est calculé comme dans RG-REC-38 (arrondi à 0,1 %). Le filtre par offre s'applique.
3. Les candidatures **purgées** (RG-CAR-17, 18) restent comptées dans la répartition par leur **trace anonyme** (source, dates), sans donnée personnelle.
4. Les cartes **refusées par RG-CAR-09 ou 10 ou 11** (jamais enregistrées) ne sont **pas** comptées.
5. Les autres statistiques (délai de recrutement RG-REC-36, conversion, recrutements par mois RG-REC-39) **ne changent pas** : elles se calculent sur toutes les cartes quelle que soit la source.
**Rôles concernés** : RH_ADMIN.
**Cas limites** :
- Aucune candidature « Site carrière » → ligne à 0, 0,0 %.
- Candidature effacée à la demande (RG-CAR-18) → compte conservé via la trace anonyme.
**Critères d'acceptation** :
- **Étant donné** Léa (LinkedIn), Karim (Indeed), Julie (Cooptation) et Samir TEST (Site carrière), **quand** 1091 consulte la répartition, **alors** LinkedIn = 1 (25,0 %), Indeed = 1 (25,0 %), Cooptation = 1 (25,0 %), Site carrière = 1 (25,0 %), Candidature spontanée = 0, Autre = 0, total 4.
- **Étant donné** Samir TEST dont la carte a été effacée à sa demande, **quand** 1091 consulte la répartition, **alors** Site carrière = 1 reste compté.
**Simplification assumée** : aucune.

### RG-CAR-21 — Données de démonstration et bandeau visible
**Statut** : Proposée
**Validation** : non validée (question Q-CAR-07)
**Source** : D-121 (« démo possible avec des offres et candidats entièrement fictifs et un bandeau visible ») ; CLAUDE.md §11.5 ; RG-REC-10 point 6
**Règle** :
1. **Interdit** : une offre étiquetée « fictive » qui collecte de **vraies** données de candidats (option écartée par D-121, les candidats seraient induits en erreur).
2. **Autorisé** : une démonstration avec des offres et des candidats **entièrement fictifs**, avec un **bandeau bien visible** sur toutes les pages du site carrière et du formulaire : « Démonstration : offres et candidatures fictives. N'envoyez aucune donnée réelle. ».
3. Une offre et un site « en démonstration » ne **mélangent jamais** leurs données avec celles du site réel. La façon d'obtenir cette séparation est à trancher (Q-CAR-07).
4. En mode démonstration, les données saisies sont de type fictif (`@example.org`, numéros 06 39 98 xx xx, RG-REC-17 point 5) et **ne sont pas** soumises à la purge réelle (D-121 les traite comme jeu de test) ; le texte d'information mentionne l'absence de vrai traitement.
**Rôles concernés** : RH_ADMIN, équipe ; visiteur (lecture du bandeau).
**Cas limites** :
- Bandeau absent sur une page du formulaire → défaut bloquant à la recette.
- Un visiteur réel saisit ses vraies données dans une démo → risque résiduel, limité par le bandeau ; l'équipe supprime ces données à la demande (RG-CAR-18).
**Critères d'acceptation** :
- **Étant donné** l'environnement de démonstration, **quand** un visiteur ouvre la liste, une fiche d'offre et le formulaire, **alors** le bandeau « Démonstration… » est visible sur ces **trois** pages.
- **Étant donné** l'environnement réel, **quand** un visiteur ouvre les mêmes pages, **alors** aucun bandeau de démonstration n'apparaît.
- **Étant donné** une candidature faite en démonstration par Samir TEST, **quand** 1091 ouvre le Kanban de l'environnement réel, **alors** la carte n'y figure pas.
**Simplification assumée** : séparation démo/réel à choisir par l'équipe (Q-CAR-07).

---

## 6. Simplifications assumées (à reprendre dans `simplifications.md`)

| N° | Simplification | Règle |
|---|---|---|
| S-CAR-01 | Page publique sans recherche, filtre ni pagination. | RG-CAR-01 |
| S-CAR-02 | Aucun contrôle du contenu rédigé par le RH pour la page publique (risque de donnée personnelle dans la description). | RG-CAR-03 |
| S-CAR-03 | E-mail contrôlé en forme seulement ; pas de lien de vérification ; pas de compte candidat ; vérification d'identité des demandes de droits par l'adresse expéditrice ; réponse sous un mois tenue à la main. | RG-CAR-05, 16, 18 |
| S-CAR-04 | Pas d'analyse antivirus ni de lecture automatique du CV. | RG-CAR-06 |
| S-CAR-05 | Filtre de mots sensibles limité à la liste fermée de RG-FIL-16. | RG-CAR-07 |
| S-CAR-06 | Candidature reçue juste après fermeture : refusée, sans mise en attente ni redirection. | RG-CAR-09 |
| S-CAR-07 | Seuils de limitation fixes et simples ; pas de service antirobot tiers. | RG-CAR-11 |
| S-CAR-08 | Aucun rapprochement entre candidat externe et fiche collaborateur ; conflits d'intérêts de RG-INT-03 non détectés en externe. | RG-CAR-12, 19 |
| S-CAR-09 | Aucun e-mail (accusé, notification) : faute de compte d'envoi, tout passe par l'écran. | RG-CAR-14, 16 |

---

## 7. Règles existantes à amender (sans toucher aux fichiers existants)

À répercuter **après validation**, sans changer les numéros (même méthode que dans `candidature-interne.md`, section 0).

| Règle existante | Contradiction ou manque | Formulation proposée |
|---|---|---|
| **RG-REC-10 point 1** (« Le candidat n'a pas de compte et ne peut pas candidater lui-même ») | Le candidat externe candidate désormais lui-même par le formulaire public | « … Le candidat externe n'a pas de compte ; il peut **candidater lui-même par le site carrière public** (RG-CAR-05 à 13), sans connexion. » |
| **RG-REC-10 point 5** (liste fermée des sources) | Manque la source du site | « Liste fermée : LinkedIn, Indeed, Candidature spontanée, Cooptation, Autre, **Site carrière** (non proposée à la saisie manuelle, posée seulement par le formulaire public, RG-CAR-13). » (avec « Interne » et « Vivier » si validées) |
| **RG-REC-10 point 6** (« Seules des personnes fictives… bandeau sur le formulaire ») | Les candidats du site sont réels | « Les candidatures **saisies par le RH** concernent des personnes fictives (bandeau). Les candidatures **reçues par le site carrière** concernent de vraies personnes (D-121) et suivent RG-CAR-08, 17 et 18 ; le mode démonstration suit RG-CAR-21. » |
| **RG-REC-10, Simplification assumée** (« pas de portail candidat ni de candidature en ligne ») | Contredite | « Pas de **portail candidat avec compte** ni de suivi en ligne ; **la candidature en ligne sans compte est possible** via le site carrière (D-121). » |
| **S-REC** (simplification « pas de candidature en ligne / portail candidat ») et RG-REC-07 | Idem | S-REC amendée comme ci-dessus ; **RG-REC-07** : ajouter « La liste des offres actives est aussi visible **sans connexion** sur le site carrière, avec les seuls champs de RG-CAR-03. » |
| **RG-REC-03 point 3** (candidature sur clôture dépassée avec avertissement) | Cas du candidat anonyme différent | Ajouter : « Cet avertissement ne vaut que pour une saisie **par le RH** ; le formulaire public refuse une candidature après la clôture (RG-CAR-02, 09). » |
| **RG-REC-14** (« auteur : nom et identifiant du collaborateur ») | La création par le site n'a pas d'auteur connecté | Ajouter : « Pour une candidature reçue par le site carrière, l'auteur est **Système (site carrière)** (RG-CAR-13). » |
| **RG-REC-16** (message « Une candidature avec cet e-mail existe déjà pour cette offre ») | Message trop précis pour le public (devine l'existence d'une candidature) | Ajouter : « **Sur le formulaire public**, le message est neutre (RG-CAR-10) ; le message précis reste réservé à la saisie par le RH. » |
| **RG-REC-17 point 1** (liste limitative des données de la fiche) et **point 4** | Ajout du message du candidat, de la date et de la version d'information acceptée, de la référence de candidature | Ajouter à la liste : « message du candidat (RG-CAR-07), information acceptée (date, version, RG-CAR-08), référence de candidature (RG-CAR-16) ». |
| **RG-REC-18** (CV : PDF ou lien) | Le formulaire public n'accepte que le PDF | Ajouter : « Sur le formulaire public, **le CV est obligatoire** (D-123) et **seul le PDF** est accepté (RG-CAR-06). Le lien URL reste réservé à la saisie par le RH, pour qui le CV reste facultatif. » |
| **RG-REC-21 point 5** et **D-042 QS-04** (« aucune purge pendant le projet ») | Données réelles : la purge doit être effective | Ajouter : « **Exception** : pour les candidatures de source **Site carrière**, la purge est **réelle** (RG-CAR-17) et l'effacement à la demande est possible (RG-CAR-18). » (décision d'équipe nécessaire, Q-CAR-02) |
| **RG-REC-38** (5 sources) | Nouvelle source | « …**LinkedIn, Indeed, Candidature spontanée, Cooptation, Site carrière, Autre** » (plus « Interne » et « Vivier » si RG-INT-15 et RG-VIV-08 sont validées) ; critère mis à jour comme RG-CAR-20. |
| **RG-REC-09 point 2** (carte : nom, prénom, date, source) | Aucun changement de contenu | Aucune modification ; la source « Site carrière » s'affiche comme les autres. |
| **RG-INT-02 point 3** (doublon e-mail) | Déjà prévu pour une carte externe saisie par le RH | Préciser : « …y compris une carte de source **Site carrière** (RG-CAR-12 point 5). » |
| **CLAUDE.md §11.5** et **RG-REC-17 point 5** | Écart autorisé par D-121 pour les seuls candidats du formulaire | À consigner dans `decisions.md` et rappeler dans le README et le rapport. |

---

## 8. Questions ouvertes (réponses par défaut proposées, à trancher par l'équipe)

### Q-CAR-01 — Case à cocher : simple prise de connaissance ou vrai consentement ?
Le candidat qui envoie sa candidature **demande lui-même** un traitement pour examiner son dossier : la base légale habituelle est la **mesure précontractuelle** (RGPD art. 6, 1, b, à vérifier), pas le consentement. D-121 demande pourtant un consentement.
- **A (recommandée)** : case **obligatoire, non précochée**, libellée « J'ai pris connaissance… et j'accepte que ma candidature soit traitée dans ce cadre » ; elle sert de **preuve d'information** ; la base légale juridique est tranchée par rgpd-securite.
- B : vrai consentement au sens du RGPD (retirable à tout moment, effets à préciser).
- C : information seule, sans case.
Argument pour A : respecte D-121, garde une preuve d'information datée, sans promettre un retrait « automatique » que l'application ne peut pas gérer.

### Q-CAR-02 — Purge réelle et effacement : déroger à D-042 QS-04 pour la source « Site carrière » ?
Avec de vraies données, une conservation « informative » sans suppression n'est pas défendable. Précédent : D-109 et D-110 (purge réelle du vivier).
- **A (recommandée)** : purge réelle à 2 ans pour la **seule** source « Site carrière » (RG-CAR-17), action d'effacement à la demande (RG-CAR-18), garde-fou « 24 mois sans mouvement » (point 5).
- B : purge réelle pour **toutes** les candidatures réelles du projet (plus simple à expliquer, mais change RG-REC-21 et D-042 pour tout le module).
- C : aucune purge et aucun effacement (contraire au cadre RGPD de D-121, déconseillé).
Argument pour A : minimum de règles à modifier, cohérent avec le précédent du vivier, défendable en soutenance.

### Q-CAR-03 — Offre à clôture dépassée : masquée au public ou toujours affichée ?
RG-REC-03 garde l'offre Publiée avec un badge, sans la masquer.
- **A (recommandée)** : masquée au public après la clôture, formulaire refusé ; le RH peut prolonger (RG-CAR-02, 09).
- B : affichée avec le badge, candidatures acceptées avec avertissement (comme la saisie par le RH).
Argument pour A : un candidat anonyme ne peut pas être « prévenu » ; une offre affichée mais non traitée donne un faux espoir et des données sans finalité.
Sous-question : si une offre se ferme entre l'ouverture et l'envoi, **refuser sans rien garder (recommandé)** ou **garder la candidature pour le RH** ? Garder créerait une donnée sans offre ouverte, contraire à la minimisation.

### Q-CAR-04 — CV obligatoire ou facultatif ?
**Statut de la question : Tranchée par D-123 (27/11/2026), option B.** D-122 avait retenu la recommandation A ; D-123 la remplace.
- A (recommandation initiale, écartée) : facultatif (comme RG-REC-18) ; le RH décide après lecture.
- **B (retenue, D-123)** : obligatoire sur le site (candidatures plus complètes, mais exclut des candidats sans CV et augmente les données collectées). Effets : RG-CAR-06 point 1, RG-CAR-05 (tableau), RG-CAR-08 (c), RG-CAR-09 point 5, RG-CAR-13 point 7, RG-CAR-17, RG-CAR-18 point 10.
Contre-point conservé : minimisation (le CV est une donnée de plus), à confirmer par rgpd-securite.

### Q-CAR-05 — Message en cas de doublon : neutre ou explicite ?
- **A (recommandée)** : message **neutre** (RG-CAR-10 point 3) pour ne pas révéler si une adresse a déjà candidaté.
- B : message précis « Une candidature avec cet e-mail existe déjà pour cette offre » (RG-REC-16), plus clair mais permet de tester des adresses.
Argument pour A : protège les candidats ; la perte de clarté est faible.

### Q-CAR-06 — Antispam : seuils et type de protection
- **A (recommandée)** : seuils de RG-CAR-11 (5 envois/heure/poste, 3 candidatures/24 h/e-mail, champ-piège, délai de 3 s), sans service tiers.
- B : A **plus** une vérification de robot par service tiers (efficace, mais transmet des données du visiteur à un tiers et ajoute une information RGPD).
- C : seuils plus larges (10 par heure) pour limiter les faux blocages en soutenance.
Argument pour A : suffisant pour un projet d'école, sans sous-traitant supplémentaire.

### Q-CAR-07 — Séparer démonstration et réel
- **A (recommandée)** : **deux environnements séparés** : le site carrière réel (offres et données réelles, sans bandeau) et l'environnement de démonstration (offres fictives, bandeau, aucun mélange). Le bandeau est alors un réglage de l'environnement.
- B : une **case « Offre de démonstration »** dans chaque offre (champ ajouté à RG-REC-01), avec bandeau sur la page de cette offre ; risque de collecte de vraies données sur une offre fictive, **justement ce que D-121 écarte**.
Argument pour A : aucun risque de mélange ni de candidats induits en erreur.

### Q-CAR-08 — Niveau de classification et service : publics ou non ?
- **A (recommandée)** : **service** affiché en libellé lisible ; **niveau de classification non affiché** (grille interne).
- B : niveau affiché sous une forme générale (Employé, TAM, Cadre).
Argument pour A : le niveau (« Employé N3 ») est une donnée de gestion interne, sans utilité pour le candidat, et il peut révéler le positionnement salarial.

### Q-CAR-09 — Vérification d'identité des demandes d'exercice des droits
- **A (recommandée)** : écrire depuis **l'adresse de la candidature** + la référence ; rien n'est communiqué si l'adresse diffère (RG-CAR-18).
- B : demander en plus une pièce d'identité (déconseillé : collecte excessive).
Argument pour A : proportionné, sans collecter de donnée nouvelle.

### Q-CAR-10 — Candidat dont l'e-mail correspond à un collaborateur
- **A (recommandée)** : **aucune comparaison** avec les fiches (RG-CAR-12) ; la candidature est externe.
- B : refuser avec « Si vous êtes salarié, postulez depuis votre espace » : cela révèle quelles adresses sont celles de salariés.
- C : lier automatiquement à la fiche (intégrerait des données internes à la candidature : contraire à la minimisation de RG-INT-05).
Argument pour A : aucune fuite d'information sur l'effectif ; la voie interne reste proposée par un message général.

---

## 9. Points à transmettre à d'autres agents

- **rgpd-securite** : base légale (Q-CAR-01), purge et effacement (Q-CAR-02), texte d'information complet et version, durée de conservation des données de limitation de débit (RG-CAR-11), stockage non public des CV et nom neutre (RG-CAR-06), absence de fuite par message d'erreur (RG-CAR-04, 10, 12), registre des traitements, absence de cookies ou traceurs sur le site public, contact RH à fournir, communication éventuelle des notes d'entretien au candidat (RG-CAR-18 point 4), journal sans donnée personnelle, droits côté serveur de l'accès public (lecture seule de champs listés).
- **D-123 (CV obligatoire)** : rgpd-securite confirme la justification (minimisation) et la version 2 éventuelle du texte d'information ; ux-ui met à jour la maquette M-CAR-20, le message « Joignez votre CV au format PDF (2 Mo au plus). », l'indication « obligatoire » du champ et l'accessibilité du champ de dépôt (étiquette, erreur lue par un lecteur d'écran).
- **ux-ui** : page publique (liste, fiche d'offre, formulaire, accusé, message de fermeture), textes de RG-CAR-04, 08, 09, 10, 11, 16, bandeau de démonstration (RG-CAR-21), accessibilité (CDC §11), repères « nouvelle candidature » (RG-CAR-14).

---

### Amendement du 01/12/2026 (D-160) — Conditions générales regroupées
**Statut** : Validée par Elsa PAYAN ; écart à RG-CAR-08 (texte à plat) assumé, à confirmer côté RGPD. Le texte d'information reste complet et identique ; il est présenté dans des « Conditions générales de candidature » repliables, avec **une seule case** « J'ai lu et j'accepte… » (obligatoire, date et version enregistrées comme avant). La phrase « Vous êtes salarié ? … » est supprimée ; les compétences d'une offre s'affichent en petites cases.

### RG-CAR-22 — Compétences détectées confirmées par le candidat (D-417)
1. Après le choix du PDF, le navigateur lit le fichier **sur l'appareil du candidat** et affiche « Compétences détectées » (référentiel + compétences de l'offre) ; rien n'est transmis avant l'envoi de la candidature.
2. Le candidat peut **retirer** une compétence ou **en ajouter** (2 à 40 caractères, lettres, chiffres et + # . & ' / ( ) -, pas de mot sensible RG-FIL-16, 40 au plus, sans doublon).
3. Le serveur **relit et assainit** la liste ; seule la liste confirmée est enregistrée (même vide : le serveur n'en ajoute pas). Sans liste reçue, le serveur analyse le PDF (RG-REC-80 à 83).
4. CV illisible (scan, protégé) : message clair, saisie manuelle possible. Aucune donnée de santé, d'origine ou d'opinion n'est cherchée.
