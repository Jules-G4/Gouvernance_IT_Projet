# Site carrière public : avis RGPD et sécurité (RG-CAR-01 à 21, D-121)

> **Auteur** : agent rgpd-securite — **Date** : 27/11/2026 — **Statut** : **Proposé** (à valider par l'équipe, circuit CLAUDE.md §7, étape 4). Aucune décision d'équipe n'est tranchée ici.
> **Documents relus** : `docs/regles/site-carriere.md`, `docs/rgpd/module-b-recrutement.md` (§3, 4, 7, 9), `docs/rgpd/candidature-interne.md`, `docs/rgpd/vivier.md` (purge), `docs/rgpd/matrice-droits.md` (lignes RB-xx), D-006, D-042 (QS-04), D-047, D-081, D-109, D-110, D-115, D-121.
> **Références juridiques citées de mémoire, NON vérifiées** (aucun accès en ligne dans cette session) : RGPD art. 5, 6, 7, 12 à 17, 21, 22, 25, 28, 30, 32, 35 ; Code du travail L1221-6, L1221-8, L1221-9, L1132-1 ; loi Informatique et Libertés (cookies et traceurs, art. 82) ; LCEN (mentions légales) ; CNIL, référentiel « recrutement » (2 ans après le dernier contact pour un candidat non retenu, repris par le CDC annexe C). **Chaque citation est « à vérifier » sur Légifrance et cnil.fr avant le rendu.**

> **Amendement du 27/11/2026 (D-123)** : le CV devient **obligatoire** (PDF seul, 2 Mo au plus), en remplacement du « CV facultatif » de D-122 (Q-CAR-04). Sections touchées : 1 (CAR-04, CAR-12), 3.1 et 3.4 (texte d'information, **version 2 recommandée**), 4.1, 4.3 et 4.4 (minimisation, justification, mise en garde), 5, 8 et 8.5 (effacement partiel, purge), 12 (QRC-21 à 23), 13 (CT-CAR-21 modifié, CT-CAR-06, 17 et 29 complétés, CT-CAR-31 à 36 ajoutés), 14. Aucune décision d'équipe n'est tranchée ici. Citations juridiques de cet amendement : **non vérifiées en ligne** (recherche web indisponible dans cette session), toutes « à vérifier ».

## 0. Verdict en dix lignes

C'est la **première page publique** et la **première collecte de données de vraies personnes**. Le dispositif de rh-metier est **bien pensé** (minimisation, message neutre, purge réelle, pas d'e-mail). Mais je relève **3 points Bloquants** qui ne sont pas des détails de code, avant toute mise en ligne :

1. **Qui est le responsable du traitement ?** Le texte d'information dit « l'entreprise », or l'entreprise du projet est **fictive**. Sans personne réelle qui répond aux candidats (adresse de contact, délai d'un mois), le cadre RGPD de D-121 n'existe pas (QRC-01).
2. **Comptes de démonstration et données réelles** : tous les comptes partagent le mot de passe de démonstration écrit dans le README (D-047), et le freelance 1015 est RH_ADMIN. Si les vrais CV sont dans le même environnement, **quiconque lit le README peut les ouvrir** (QRC-02).
3. **Après le gel du 10/01/2027**, qui tient la promesse « suppression à 2 ans » et répond aux demandes d'effacement ? Il faut un **plan de fin de projet** (fermeture du site ou suppression de toutes les données réelles) (QRC-03).

Plus **9 points Majeurs** et plusieurs Mineurs (section 12).

---

## 1. Matrice des droits

Légende : « Offre visible » = Publiée et clôture non dépassée. « MANAGER rattaché » = manager de l'offre (RG-REC-08, D-117). La D-006 (ligne hiérarchique) **ne s'applique pas** aux candidats. Tout périmètre est calculé **côté serveur à partir de la session** ; le visiteur n'a pas de session et ne peut envoyer que ses saisies.

| Ressource / action | Visiteur anonyme | RH_ADMIN | MANAGER rattaché | MANAGER non rattaché | COLLABORATEUR | Système | Contrôle serveur attendu | Contournement à tester |
|---|---|---|---|---|---|---|---|---|
| **CAR-01. Liste publique des offres** (page et API publique) | Oui, champs de RG-CAR-03 seulement | Idem (comme visiteur) | Idem | Idem | Idem | — | **Liste blanche** de champs ; filtre « Publiée + clôture non dépassée » appliqué **en base** ; référence opaque ; lecture seule (toute écriture : 405) | Lire la réponse brute : aucun nom de manager, id interne, nombre de candidatures, niveau, poste de référence, historique ; essayer POST/PUT/DELETE sur l'API |
| **CAR-02. Fiche publique d'une offre** | Oui si visible | Idem | Idem | Idem | Idem | — | Même contrôle ; réponse **identique** pour inexistante, Brouillon, Pourvue, Annulée, clôturée, référence mal formée (RG-CAR-04), **même temps de réponse** à quelques ms près, même code HTTP | Comparer les réponses et les durées pour 5 cas ; essayer l'id interne à la place de la référence ; énumérer des références proches |
| **CAR-03. Ouvrir le formulaire** | Oui si offre visible | Idem | Idem | Idem | Idem | Pose l'horodatage d'ouverture | Version du texte d'information et horodatage **signés** (non modifiables par le navigateur) | Modifier la version ou l'horodatage dans la requête |
| **CAR-04. Envoyer une candidature** | Oui (limites RG-CAR-11) | Non (via ce formulaire : traité comme visiteur) | Idem | Idem | Idem, traité comme externe (RG-CAR-12) | Crée carte, historique, signal | Tout est recalculé : offre ouverte **à l'instant de l'envoi**, colonne « Nouveau », source, date, auteur « Système », version du texte ; champs inconnus ignorés ; tout-ou-rien ; une seule carte au double clic | Envoyer en plus : colonne, source « Interne », statut, auteur, date, id d'offre Brouillon, case non cochée, champ-piège, 2 s après ouverture, **envoi sans CV (champ absent, vide, 0 octet, `null`)**, CV `.docx` renommé, 2,5 Mo, nom `=CMD`, message à 1 001 caractères (D-123 : le CV est obligatoire, le refus se fait **côté serveur**, pas seulement par le bouton grisé) |
| **CAR-05. Accusé de réception** | Une seule fois, juste après l'envoi | Non | Non | Non | Non | — | Aucune page « retrouver ma candidature » ; référence = aucun droit d'accès ; `no-store` | Recharger ; deviner une référence ; appeler l'API avec une référence |
| **CAR-06. Kanban de l'offre, fiche candidat « Site carrière »** | **Non** | Oui (vue RH) | Oui, **son** offre | **Non** (dont un supérieur du manager rattaché) | **Non** | — | Mêmes contrôles que RB-06, RB-07 ; rattachement relu **depuis la carte** ; réponse identique à « inexistante » en cas de refus | 1094 et 1004 appellent directement Kanban et fiche ; visiteur appelle l'API interne sans session : 401 |
| **CAR-07. Ouvrir le CV d'un candidat externe** | **Non** | Oui | Oui, son offre | Non | Non | — | Adresse temporaire courte (60 s) créée **après** contrôle ; `attachment`, `nosniff`, `no-store` ; stockage sans règle publique | Deviner l'URL du fichier ; ouvrir l'adresse d'un autre CV ; adresse expirée ; visiteur anonyme sur l'API de stockage |
| **CAR-08. Message du candidat, e-mail, téléphone** | Non (n'y a plus accès après envoi) | Oui | Oui, son offre | Non | Non | — | Absents de la liste Kanban (fiche ouverte seulement) ; texte rendu comme du texte | Lire la réponse brute du Kanban : ni e-mail, ni téléphone, ni message |
| **CAR-09. Notes d'entretien d'un candidat externe** | Non | Oui | Oui, son offre | **Non, même interlocuteur** | Non | — | Comme RB-14 | Idem CT-RB-21, 23 |
| **CAR-10. Signal « nouvelle candidature »** (RG-CAR-14) | Non | Oui (tous) | Oui, ses offres | Non | Non | Crée le signal | Compteur sans nom ; repère par personne ; aucun e-mail | Autre manager ou collaborateur : aucun signal ; réponse du compteur sans nom |
| **CAR-11. Rectifier une candidature** (RG-CAR-18) | Non (demande hors application) | **Oui, seul** | Non | Non | Non | — | Rôle relu ; modification tracée sans anciennes valeurs en clair | 1002 appelle l'action : 403 |
| **CAR-12. « Supprimer à la demande du candidat »** | Non | **Oui, seul**, avec confirmation | Non | Non | Non | — | Refus pour « Intégré » (voir QRC-12) ; **suppression du fichier dans le stockage** vérifiée ; trace sans donnée personnelle ; **suppression du seul CV possible alors qu'il est obligatoire** (la carte reste valide, voir 8.5) | 1002 appelle l'action ; effacer deux fois ; effacer un Intégré |
| **CAR-13. Purge à 2 ans** | — | Lecture du résultat | Non | Non | Non | **Oui, seul** | Tâche planifiée avec jour de référence Europe/Paris **et** filtre à la lecture (comme V-06 du vivier) ; fichier d'abord, ligne ensuite | Test à date injectée ; carte à J-1, J, J+1 |
| **CAR-14. Journal du site carrière** | Non | Oui | Non | Non | Non | Écrit | Lecture RH_ADMIN seulement ; aucune modification ni suppression | Manager lit le journal : refusé |
| **CAR-15. Statistiques « Site carrière »** | Non | Oui, agrégées | Nombre par colonne de **ses** offres | Non | Non | — | Aucun nom ; trace anonyme comptée | Appel direct des statistiques par 1004 : refusé |
| **CAR-16. Publier une offre, modifier les textes publics** | Non | Oui (vue RH), avertissement « textes publics » | Non | Non | Non | — | Comme RB-04 ; champs publics en liste blanche à la lecture publique | 1002 publie ou modifie : refusé |
| **CAR-17. Tables et stockage Supabase en accès direct** | **Aucun** (ni lecture, ni écriture, ni dépôt direct de fichier) | Aucun accès direct | Aucun | Aucun | Aucun | Serveur seulement | RLS activée partout, **aucune règle pour la clé publique** sur les tables candidats, offres brutes et le bucket ; temps réel désactivé | Avec la clé publique du navigateur : lire, insérer, téléverser dans le bucket : tout refusé |
| **CAR-18. Texte d'information (versions)** | Lecture de la version courante | Lecture des versions | Non | Non | Non | — | Versions **immuables** ; modification = nouvelle version | Modifier une version déjà acceptée : refusé |

### Lignes à ajouter à `matrice-droits.md` (je n'écris pas ce fichier)

À ajouter après RB-34, partie 7 (Module B), sous un sous-titre « 7.x Site carrière (D-121) ». Même format que RB-xx, colonnes « Visiteur anonyme » et « Système » en plus. Reprendre CAR-01 à CAR-18 ci-dessus sous les numéros **RB-CAR-01 à RB-CAR-18**, gravité proposée :
- **Bloquante** : CAR-04 (envoi), CAR-06 (Kanban externe), CAR-07 (CV), CAR-09 (notes), CAR-12 (effacement), CAR-17 (accès direct).
- **Majeure** : CAR-01, 02, 03, 05, 08, 10, 11, 13, 14, 16, 18.
- **Mineure** : CAR-15.
Règles liées : RG-CAR-xx correspondantes. Contrôles : CT-CAR-01 à 30 (section 13). **Modifier aussi** : RB-01 (« Oui (sans candidats) » reste vrai pour les rôles connectés, ajouter « le visiteur anonyme voit les seuls champs de RG-CAR-03 »), RB-08 (la saisie manuelle ne propose pas la source « Site carrière »), RB-29 (aucun export ni recherche : inchangé, s'applique aux candidats du site), RB-32 (étendre à la clé publique et au dépôt direct), RB-30 (la clôture automatique s'applique aux cartes « Site carrière »). Ajouter la ligne PB-12 : **« L'accès public n'a ni session, ni rôle : toute route publique est en lecture seule sauf le dépôt de candidature »**.

---

## 2. Base légale et finalités (proposition)

| Traitement | Base proposée | Remarque |
|---|---|---|
| Recevoir et instruire la candidature (lecture RH et manager rattaché, entretiens, décision) | **Mesures précontractuelles à la demande de la personne** (art. 6.1.b) | Même position que D-115 NC-3 : c'est le candidat qui demande. |
| Garder la trace d'une candidature refusée jusqu'à 2 ans | **Intérêt légitime** (art. 6.1.f) : pouvoir répondre à une contestation (discrimination, L1132-1) | Le candidat peut s'opposer (art. 21) : traité comme effacement (RG-CAR-18 point 7). |
| Lutte contre les abus (limites de débit, champ-piège) | **Intérêt légitime** (art. 6.1.f) : sécurité du service (art. 32) | Données éphémères et hachées (section 6.4). |
| Journal des actions de l'équipe | Intérêt légitime (sécurité, preuve) | Sans donnée personnelle de candidat (section 7). |
| Statistiques de recrutement | Intérêt légitime | Données **anonymes** après purge. |
| Vivier (futures offres) | **Hors de ce formulaire** : consentement séparé (RG-VIV-03, 04) | Aucune case « vivier » sur le formulaire. |

**Sur la « case de consentement » (Q-CAR-01)** : D-121 parle de consentement, mais la base légale juridique n'est **pas** le consentement. Le consentement doit pouvoir être retiré à tout moment (art. 7) et un « refus de cocher » ne doit pas pénaliser ; ici la case sert de **preuve d'information**. Je recommande de **garder la case** (obligatoire, non précochée) mais de **changer son libellé** : « J'ai pris connaissance de ces informations. » (sans « j'accepte »), pour ne pas laisser croire qu'un retrait de consentement existe avec un autre effet que l'effacement. **Désaccord léger avec rh-metier** sur le libellé (RG-CAR-08 point 2).

**Article 22 (décision automatisée)** : non concerné tant que RG-CAR-11 est un filtre **anti-abus** (il bloque des envois, pas des personnes selon leurs qualités), qu'aucun score ni tri n'est appliqué et que le filtre de mots sensibles (RG-CAR-07) ne s'applique qu'au message, avec un refus signalé au candidat qui peut reformuler. Toute évolution vers un tri de CV rouvre la question (RB-34).

**Non-discrimination (L1132-1) et minimisation (L1221-6, à vérifier)** : les 5 champs du formulaire ont un lien direct avec l'emploi. **Limite à écrire** : le CV libre peut contenir **photo, date de naissance, nationalité, situation familiale, handicap**, que le formulaire ne demande pas mais reçoit (voir section 4.3).

---

## 3. Texte d'information du candidat (version proposée) et traçabilité

### 3.1 Texte proposé (**version 2 recommandée**, voir 3.4), affiché sur le formulaire, avant l'envoi

> Texte amendé le 27/11/2026 pour D-123 (ligne « Ce que nous recevons »). Les autres lignes sont inchangées.

> **Avant d'envoyer votre candidature**
> **Qui est responsable de vos données** : [raison sociale de l'organisation réelle, QRC-01]. Contact pour toute question : [adresse e-mail RH de l'organisation].
> **Pourquoi** : examiner votre candidature **à cette offre** et organiser le recrutement. Vous demandez vous-même cet examen.
> **Ce que nous recevons** : nom, prénom, adresse e-mail, téléphone (facultatif), message (facultatif), **CV en PDF (obligatoire, 2 Mo au plus)**. Le CV est demandé parce que c'est la pièce qui nous permet d'examiner votre parcours et vos compétences pour ce poste. Merci de **ne pas** y faire figurer de photo, de pièce d'identité, de numéro de sécurité sociale, d'âge ou de date de naissance, ni d'informations de santé, familiales, religieuses, politiques ou syndicales : elles ne sont pas utiles à l'examen de votre candidature. Si vous ne pouvez pas fournir de CV, vous ne pouvez pas candidater par ce site : écrivez à [adresse RH].
> **Qui les voit** : le service RH et le responsable du recrutement de cette offre, **eux seuls**. Aucune décision n'est prise automatiquement : pas de score, pas de tri automatique.
> **Qui les héberge** : [hébergeur du site] et [hébergeur de la base et des fichiers], situés [région à vérifier, QRC-16].
> **Combien de temps** : si votre candidature n'aboutit pas, vos données sont **supprimées 2 ans après la décision**. Si elle reste sans réponse, 2 ans après le dernier mouvement. Elles sont supprimées plus tôt à votre demande.
> **Vos droits** : accès, rectification, effacement, opposition : écrivez à [adresse RH] **depuis l'adresse utilisée dans votre candidature**, en indiquant votre référence. Réponse **sous un mois**. Vous pouvez aussi saisir la CNIL (cnil.fr).
> **Ce que nous ne faisons pas** : aucun e-mail de confirmation (accusé à l'écran seulement), aucun cookie de suivi, aucune publicité, aucune transmission à d'autres entreprises.
> **Votre case à cocher** sert uniquement à noter que vous avez lu ce texte. Si vous ne la cochez pas, vous ne pouvez pas envoyer ; cela n'a aucune autre conséquence.
> Si vous êtes salarié de l'entreprise, vous pouvez aussi postuler depuis votre espace : votre manager actuel n'y est pas prévenu. Par ce site, **le responsable de l'offre peut voir votre nom**.

Je n'ai pas mis de nom de manager (RG-CAR-08 critère 4). Le texte doit mentionner la règle des « 24 mois sans mouvement » (RG-CAR-17 point 5), sinon la durée annoncée est incomplète.

### 3.2 Page complémentaire obligatoire (à ajouter)

Une page **« Mentions légales et confidentialité »** accessible depuis toutes les pages publiques (identité de l'éditeur, de l'hébergeur, contact, texte ci-dessus). Absente de RG-CAR : **QRC-14**.

### 3.3 Traçabilité de la version acceptée

À enregistrer **avec la carte** (et rien d'autre, RG-CAR-08 point 4) : **numéro de version**, **date et heure serveur** d'acceptation. Exigences :
1. Les textes de chaque version sont **conservés** (table des versions, non modifiable) tant que des cartes y renvoient.
2. La version est celle **affichée à l'ouverture** (signée dans le formulaire, section 1 ligne CAR-03).
3. La version est conservée dans la **trace anonyme** (pas de donnée personnelle) : elle permet de prouver l'information sans le nom.
4. Aucune adresse de connexion n'est conservée comme « preuve ».

### 3.4 Faut-il passer le texte en version 2 ? (D-123)

**Recommandation : oui, numéroter ce texte « version 2 »** (choix de l'équipe, voir QRC-23). Pourquoi :
1. **La formulation change sur le fond** : « facultatif » devient « obligatoire », et une explication de la finalité est ajoutée. Ce n'est pas une correction de forme.
2. **Les versions sont immuables** (ligne CAR-18). Si le développeur a déjà créé la version 1 « CV facultatif » dans la table des versions (même en test), la modifier est **interdit** ; le plus simple et le plus sûr est de la laisser telle quelle et de créer la version 2.
3. **Effet sur la traçabilité** : rien n'étant en ligne, **aucun vrai candidat n'a accepté la version 1**. La version 1 ne doit donc rester liée qu'à d'éventuelles cartes **fictives** de test ; elle doit être marquée « jamais affichée à un vrai candidat » (ou retirée si aucune carte n'y renvoie). **Toute carte réelle portera la version 2.** Le formulaire doit afficher la version **courante** à l'ouverture et la signer (CAR-03).
4. **Si l'équipe préfère garder « version 1 »** parce que rien n'est publié : acceptable **uniquement** si la table des versions et toutes les cartes de test sont **vidées** avant l'ouverture, pour qu'aucune trace ne prétende qu'une personne a accepté un texte disant « facultatif ». Plus fragile, donc non recommandé.
5. **À garder à l'avenir** : tout changement ultérieur du texte (adresse RH, régions, responsable réel de QRC-01) est aussi une nouvelle version dès qu'un vrai candidat a pu accepter la précédente.

---

## 4. Données collectées, minimisation, interdits

### 4.1 Inventaire

| Donnée | Source | Sensibilité | Visible par | Remarque |
|---|---|---|---|---|
| Nom, prénom | Formulaire | Personnelle | RH_ADMIN, manager rattaché | Sur la carte |
| E-mail | Formulaire | Personnelle (clé de doublon) | Idem, fiche ouverte | Enregistré en minuscules ; **non vérifié** (QRC-08) |
| Téléphone | Formulaire | Personnelle | Idem, fiche ouverte | Facultatif |
| CV PDF (**obligatoire**, D-123) | Formulaire | **Potentiellement très riche** (voir 4.3 et 4.4) | Idem, par adresse temporaire | Bucket privé ; PDF seul, 2 Mo au plus ; effaçable seul (8.5) |
| Message | Formulaire | Peut contenir une donnée sensible malgré le filtre | Idem, fiche ouverte | 1 000 caractères |
| Référence de candidature | Serveur | Pseudo-identifiant | RH_ADMIN | Non devinable, sans droit d'accès |
| Date, heure, version d'acceptation | Serveur | Preuve | RH_ADMIN | RG-CAR-08 |
| Source, date de candidature, colonne, historique | Serveur | Faible | Idem | Auteur « Système (site carrière) » |
| Compteurs anti-abus | Serveur | **Adresse de connexion = donnée personnelle** | Personne (technique) | Hachés, 24 h au plus (6.4) |

### 4.2 Ce qui ne doit **jamais** être exposé publiquement

Manager rattaché (nom, id, service), poste de référence et titulaires, niveau de classification, nombre de candidatures, **existence** ou nom de candidats, historique, auteur et dates de modification, statut interne, id internes, date de fin de conservation d'un candidat, **toute donnée de collaborateur** (D-006), adresses des fichiers CV, **tout message d'erreur technique** (nom de table, pile d'erreur, version de logiciel), **toute différence de réponse** selon que l'e-mail existe, que l'offre a existé ou que la limite est atteinte.

### 4.3 Limite que le formulaire ne peut pas corriger

Le formulaire est minimal, mais **un CV PDF libre peut contenir** photo, âge, nationalité, situation familiale, handicap, ou une pièce d'identité scannée. **Mesures** : (1) mention dans le texte d'information (3.1) ; (2) rappel au RH : **ne jamais recopier** ces éléments dans les notes ou les motifs ; (3) l'application ne lit pas le PDF (pas d'extraction, pas de recherche : RB-29) ; (4) un CV signalé comme excessif (pièce d'identité) est effaçable par le RH à la rectification (RG-CAR-18) : **QRC-18**. Ce risque est **résiduel accepté**, à écrire dans le rapport. **D-123 aggrave ce risque** : avec un CV obligatoire, **chaque** candidat dépose un fichier libre (avant, seuls ceux qui le voulaient). Voir 4.4.

### 4.4 CV obligatoire : justification de la finalité et mise en garde (D-123)

**Justification (art. 5.1.c, minimisation)** : une donnée est admise si elle est **adéquate, pertinente et limitée à ce qui est nécessaire** à la finalité. Ici la finalité est d'**apprécier l'aptitude du candidat à l'emploi proposé** ; le CV est la pièce **usuelle** qui présente formation, expériences et compétences, et il évite d'ajouter des champs de formulaire. Je ne vois donc **pas d'obstacle à le rendre obligatoire**, **à ces conditions** :
1. **Lien direct avec l'emploi** : le Code du travail (art. L1221-6, **à vérifier**) dit que les informations demandées à un candidat ne peuvent avoir comme finalité que d'apprécier sa capacité à occuper l'emploi ou ses aptitudes professionnelles, et doivent présenter un lien direct et nécessaire avec l'emploi. Le **CV** respecte cela **par nature** ; ce qu'il peut contenir **en plus** (photo, âge, situation familiale, nationalité, pièce d'identité) **ne le respecte pas** et ne doit pas être demandé.
2. **Le formulaire demande « un CV », pas ces éléments** : la mise en garde ci-dessous est donc **indispensable**, et l'obligation ne doit jamais être présentée comme obligeant à les fournir.
3. **Non-discrimination** (L1132-1, **à vérifier**) : le RH ne note, ne recopie et ne s'appuie sur **aucun** de ces éléments (rappel déjà prévu en 4.3 point 2).
4. **Le CV n'est pas lu automatiquement** (pas d'extraction, pas de tri, pas de score : RB-29, section 2, article 22).
5. **Arbitrage assumé** : le CV est une collecte **plus large** que les 4 champs du formulaire ; elle est **justifiée** mais **non neutre**. À écrire dans le rapport comme choix d'équipe (D-123), avec la contrepartie : mise en garde, effacement rapide à la demande, purge à 2 ans.
6. La CNIL (référentiel « recrutement », **à vérifier**) admet la collecte du CV ; elle insiste sur l'absence de données sans lien avec l'emploi et sur la durée de conservation.

**Mise en garde à afficher au candidat, juste au-dessus du champ « CV » (libellé proposé, vouvoiement, à valider par ux-ui)** :
> **CV en PDF (obligatoire, 2 Mo au plus).** Pour votre sécurité et la nôtre, **n'y faites pas figurer** : de photo, de pièce d'identité ni de copie de document officiel, de numéro de sécurité sociale, de date de naissance ou d'âge, de situation familiale, ni d'information de santé, religieuse, politique ou syndicale. Elles ne sont pas utiles à l'examen de votre candidature. Seuls votre parcours, vos formations et vos compétences nous intéressent.

**Message d'erreur sans CV (à fournir à ux-ui, proposition)** : « Un CV au format PDF est nécessaire pour envoyer votre candidature. Ajoutez votre fichier puis réessayez. » (message **clair mais non technique**, sans détail interne ; le formulaire **conserve** les autres champs saisis côté navigateur, **rien n'étant enregistré côté serveur** tant que l'envoi est refusé).

**Ce que l'application ne peut pas garantir** : elle **ne détecte pas** une photo ou une pièce d'identité dans le PDF (pas d'analyse de contenu). La mise en garde réduit le risque, elle ne le supprime pas : **risque résiduel accepté**, avec le remède QRC-18 (le RH remplace ou supprime le CV excessif) et QRC-22 (candidat sans CV).

---

## 5. Stockage et accès aux CV

Reprend module-b §7 avec les durcissements d'un dépôt **anonyme** :

| Exigence | Détail |
|---|---|
| **Bucket privé** | Stockage Supabase **non public**, aucune règle de lecture ni d'écriture pour la clé publique ; **le navigateur ne téléverse jamais directement** dans le bucket (pas d'adresse de dépôt signée remise au visiteur) : le fichier passe par la route serveur après tous les contrôles |
| **Aucune URL publique** | Ouverture par adresse temporaire (60 s) créée **après** contrôle du rôle et du rattachement, ou flux servi par le serveur ; adresse jamais enregistrée ni journalisée |
| **Nom aléatoire** | Identifiant aléatoire non devinable (au moins 128 bits), **jamais** le nom d'origine, ni le nom du candidat, ni la référence de candidature, ni l'id de l'offre dans le chemin ; libellé affiché « CV de [prénom nom] » (RG-CAR-06 point 6) traité comme texte |
| **Type réel** | Début du fichier `%PDF-` **et** extension `.pdf` **et** type déclaré ; 2 Mo au plus **mesuré côté serveur sur le contenu reçu**, pas sur l'en-tête de taille ; fichier vide refusé ; PDF chiffré refusé |
| **Contenu actif** | RG-CAR-06 / S-CAR-04 n'analysent pas le contenu. **Je recommande au minimum** de refuser un PDF contenant des marqueurs d'action (`/JavaScript`, `/JS`, `/Launch`, `/OpenAction`, `/EmbeddedFile`, `/RichMedia`) par simple recherche dans les octets (sans service tiers). Un antivirus réel (par exemple ClamAV dans le projet) n'est pas possible sur Vercel sans service externe ; **envoyer le CV à un service d'analyse tiers est écarté** (il transmettrait des données de candidats). **QRC-10** |
| **Mise à disposition** | `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store` ; **jamais** d'affichage intégré dans une page de l'application ; avertissement au RH « Ce fichier vient d'un inconnu : ouvrez-le avec un lecteur à jour » |
| **Tout-ou-rien** | Fichier écrit **après** la validation de tous les autres champs ; en cas d'échec de la carte, **fichier supprimé** ; en cas de doublon, CV du second envoi **jamais écrit** ; tâche de nettoyage des fichiers sans carte (orphelins) |
| **Taille de la plateforme** | La limite de corps de requête de Vercel est de l'ordre de 4,5 Mo (**à vérifier**) : compatible avec 2 Mo, mais le serveur doit refuser **avant** de tout lire (arrêt de lecture au-delà de 2 Mo) |
| **Sauvegardes** | La suppression dans le stockage et la base ne supprime pas forcément les sauvegardes du fournisseur : **durée de rétention des sauvegardes à vérifier** et à écrire dans le rapport (QRC-16) |
| **Même région que la base** | À vérifier (section 10) |

---

## 6. Menaces et protections

### 6.1 Tableau

| Menace | Scénario | Protection exigée | Test |
|---|---|---|---|
| **Énumération d'offres** | Le visiteur essaie des références ou l'id interne pour trouver Brouillons, Pourvues, offres d'autres services | Référence **opaque**, aléatoire ; réponse **identique** pour tout cas fermé (RG-CAR-04) ; id interne jamais accepté par la route publique ; pas de plan de site ni de flux listant autre chose que les offres ouvertes | CT-CAR-02, 03 |
| **Fuite par message d'erreur** | Message technique, ou message distinct « e-mail déjà utilisé », « limite atteinte pour cet e-mail », « offre brouillon » | Messages **génériques** (RG-CAR-04, 10, 11) ; erreurs serveur : « Un problème est survenu… » sans détail ; pas de pile d'erreur en production ; codes HTTP identiques | CT-CAR-04, 05 |
| **Fuite par temps de réponse** | Un doublon répond plus vite qu'une création (pas de dépôt de fichier) ; une offre inexistante plus vite qu'une clôturée | Même parcours de calcul avant de répondre : **retarder** la réponse pour atteindre un temps plancher commun, ou exécuter le même travail ; comparer sur 100 essais | CT-CAR-05 |
| **Enregistrement d'une fausse identité** | Quelqu'un saisit l'e-mail et le nom d'un tiers (pas de vérification d'e-mail) | **Risque accepté, à écrire** : une carte peut contenir des données d'un tiers qui n'a rien demandé. Parades : texte d'information, message neutre, effacement à la demande, RH qui ne contacte que si l'adresse paraît cohérente. **QRC-08** | CT-CAR-17 |
| **Squat d'une candidature** | Un malveillant candidate avec l'e-mail d'un tiers : la vraie candidature de ce tiers est ensuite refusée comme « doublon » sans qu'il le sache (RG-CAR-10) | Risque réel causé par « doublon neutre + pas de vérification ». **QRC-09** (compteur anonyme de doublons visible du RH, sans donnée personnelle) | CT-CAR-17 |
| **Spam, envois en masse** | Robot qui crée des centaines de cartes | Limites de RG-CAR-11 ; champ-piège ; délai de 3 s ; **plafond global de sécurité** (par exemple 100 candidatures par offre et par jour : au-delà, refus générique et alerte RH dans l'application) ; aucune carte créée en cas de refus | CT-CAR-12 à 15 |
| **Oracle de la limite par e-mail** | « Trop de demandes » pour une adresse révèle qu'elle a déjà fait 3 candidatures acceptées | Message **identique** à toute autre limite (RG-CAR-11 point 2 le prévoit) **et** même temps ; **ne pas** appliquer la limite avant la validation de forme. Risque faible, accepté | CT-CAR-13 |
| **CSRF** | Un autre site fait envoyer le formulaire par le navigateur d'un visiteur | Le visiteur n'a pas de session, donc pas d'action en son nom, mais un envoi forcé reste du spam : contrôle de l'**origine** de la requête (même site) ; jeton propre au formulaire (signé, avec horodatage) ; **aucun** cookie de session partagé avec l'espace connecté | CT-CAR-16 |
| **Injection** | Texte dans nom, message, e-mail pour attaquer la base | Requêtes **paramétrées** uniquement, aucune assemblage de texte ; longueurs et caractères bornés ; refus des octets de contrôle (nul, retours de ligne dans nom, e-mail, téléphone) | CT-CAR-18 |
| **Formules `=+-@`** | Nom ou message ouvert plus tard dans un tableur (export futur) | Refus en première position (D-026, RG-CAR-05 point 3) ; **s'applique aussi au message, au nom du libellé CV et au texte après un retour à la ligne** (une ligne du message commençant par `=` reste dangereuse si exportée) ; aucun export de candidats n'existe (RB-29) : garder cette interdiction | CT-CAR-19 |
| **XSS dans le message ou le nom** | `<script>` ou `onerror=` dans le message, lu par le RH | Rendu en **texte** (jamais en HTML) partout : fiche, carte, signal, titre d'onglet, notifications, PDF d'onboarding ; échappement vérifié aussi pour le texte d'offre rédigé par le RH (RG-CAR-03 point 4) ; en-tête de politique de contenu (CSP) restrictive | CT-CAR-20 |
| **Fichier piégé** | PDF avec action, faux PDF exécutable, fichier géant, « bombe » de décompression | Section 5 : type réel, taille arrêtée en lecture, marqueurs d'action refusés, téléchargement en pièce jointe, jamais intégré | CT-CAR-21, 22 |
| **Déni de service** | Flot de requêtes sur la liste ou le formulaire ; remplissage du stockage | Mise en cache courte de la liste publique (60 s : compatible avec RG-CAR-01 point 4 « immédiat » ? **à arbitrer**, QRC-19) ; limite de débit **aussi sur la lecture** (généreuse) ; plafond global des dépôts ; quota de stockage surveillé ; protections de la plateforme d'hébergement activées (**à vérifier**) | CT-CAR-23 |
| **Honeypot** | Robot qui remplit tout | Champ invisible, **hors lecteur d'écran** et sans libellé trompeur (accessibilité) ; refus **silencieux** de même aspect que le succès côté visiteur n'est **pas** recommandé (le robot apprendrait) : répondre le message générique | CT-CAR-14 |
| **Clé `service_role`** | Clé de service dans le code envoyé au navigateur, ou variable commençant par `NEXT_PUBLIC_` | Clé **uniquement** dans les variables d'environnement serveur, **jamais** dans le dépôt, jamais préfixée pour le navigateur, jamais dans un composant client ; routes publiques : **fonction serveur à droits minimaux** (insertion d'une candidature, lecture des champs publics d'offres) ; aucune route publique ne renvoie une ligne brute de la base ; clé tournée si elle a transité par un journal | CT-CAR-24 |
| **Détournement de redirection / lien** | Lien de retour manipulé dans l'adresse du formulaire | Pas de paramètre de redirection ; liens internes fixes | CT-CAR-25 |
| **Indexation par les moteurs** | Offre pourvue restée en cache de moteur ; **démo indexée** | Site de démo et préproduction : `noindex` et interdiction de robots ; production : décision d'équipe (**QRC-20**) | CT-CAR-26 |
| **Cookies et traceurs** | Outils de mesure d'audience, polices ou scripts externes | **Aucun** traceur ni service tiers sur les pages publiques (cohérent avec la section 9 de rh-metier) : donc pas de bandeau cookies ; si un cookie technique est posé (jeton), il est **strictement nécessaire** et listé dans la page de confidentialité (à vérifier) ; **aucune police ni image chargée depuis un domaine tiers** | CT-CAR-27 |
| **En-têtes de sécurité** | Page intégrée dans un autre site (clickjacking), type deviné | `X-Frame-Options`/`frame-ancestors`, `nosniff`, `Referrer-Policy: no-referrer`, HTTPS forcé, `no-store` sur accusé et erreurs | CT-CAR-28 |

### 6.2 Contrôle de l'offre au moment de l'envoi

Refaire **dans la même opération en base** (verrou ou condition) le test « offre ouverte » et la création de la carte, pour qu'une offre passée en « Pourvue » à la seconde près ne laisse pas passer une carte (RG-CAR-09). Test avec deux actions simultanées.

### 6.3 Texte d'offre publié par le RH

Le RH peut écrire un nom ou un numéro dans la description, ce qui devient public : **avertissement bloquant à la publication** (case « J'ai relu : aucun nom de personne, aucun numéro, aucune donnée interne »). Reprend S-CAR-02, **QRC-15**.

### 6.4 Compteurs de débit : donnée personnelle éphémère

L'adresse de connexion et l'e-mail utilisés pour compter sont des **données personnelles**. Exigences : (1) stocker un **condensé haché avec une valeur secrète** (jamais l'adresse en clair, jamais dans le journal) ; (2) durée **24 h au plus**, effacement automatique ; (3) aucun lien avec la carte ; (4) mention dans le texte d'information (section 3.1) ; (5) pas de journal de la plateforme qui garde l'adresse plus longtemps sans que l'équipe l'ait vérifié (durée de rétention des journaux de l'hébergeur à relever, QRC-16).

---

## 7. Journalisation (sans donnée personnelle)

Règles communes : auteur = **session** ou « Système (site carrière) », date et heure = **serveur**, écrit **dans la même opération** que l'action, ni modification ni suppression, **lecture RH_ADMIN seulement**, **aucun nom, e-mail, téléphone, message, adresse de connexion ni nom de fichier**. Conservation proposée : **1 an** (comme module-b §9).

| Événement | Tracé ? | Contenu de la trace | Priorité |
|---|---|---|---|
| Candidature reçue et acceptée | Oui | Auteur « Système (site carrière) », identifiant opaque de carte, offre, source, version du texte | Obligatoire |
| Envoi refusé : offre fermée (RG-CAR-09), doublon (RG-CAR-10), limite (RG-CAR-11), champ-piège, case non cochée, type de fichier, taille | Oui, **sous forme de compteurs par code** (jour, offre, code), **sans** adresse ni e-mail | Code d'événement et nombre | Recommandée |
| Ouverture du CV par une personne autorisée | **Non** (cohérent avec QRB-07 : pas de journal de surveillance) | — | — |
| **Accès refusé** à une fiche ou un CV de candidat | Oui | Auteur, action, identifiant visé s'il est fourni, motif en code | Recommandée |
| Déplacement de carte, refus, intégration, clôture automatique | Oui | Comme module-b §9 | Obligatoire |
| Rectification (RG-CAR-18) | Oui | Auteur, carte, **champs modifiés (noms de champ seulement)**, pas de valeur | Obligatoire |
| **Effacement à la demande** | Oui | Date, auteur, **référence de candidature supprimée**, résultats « fiche supprimée / fichier supprimé » (modèle du vivier §5.2), jamais le nom | Obligatoire |
| **Purge à 2 ans** | Oui | Date, auteur « Système », identifiant opaque, résultats fiche et fichier : oui / non | Obligatoire |
| Publication, modification, annulation d'une offre | Oui | Comme module-b §9 | Obligatoire |
| Nouvelle version du texte d'information | Oui | Auteur, numéro de version | Obligatoire |
| Accusé de réception consulté | **Non** | — | — |

**Point d'attention** : le **journal des erreurs de la plateforme** (Vercel, Supabase) enregistre souvent l'adresse de connexion et parfois le corps de la requête. Vérifier qu'**aucun corps de formulaire ne soit journalisé** et relever la durée de rétention (QRC-16).

---

## 8. Durées de conservation, purge, effacement, anonymisation

| Donnée | Point de départ | Durée | Fin de vie |
|---|---|---|---|
| Candidature en cours | Dépôt | Durée du processus ; **plafond 24 mois sans mouvement** (RG-CAR-17 point 5) | Purge réelle |
| Candidature refusée (y compris clôture automatique) | Date du refus | **2 ans** (CNIL, à vérifier) | Purge réelle : fiche, CV (fichier **et** ligne), message, notes, historique nominatif, entretiens |
| Candidature intégrée | Date d'arrivée | **2 ans après la date d'arrivée** pour CV, message, notes (QRB-05 B), sauf versement choisi au dossier du salarié | Purge ; **contredit RG-CAR-17 point 4** (voir section 12) |
| Message du candidat | Avec la fiche | Idem | Idem |
| Référence de candidature | Avec la fiche | Idem | **Supprimée** de la trace anonyme |
| Compteurs anti-abus | Création | **24 h** | Effacement automatique |
| Journal | Trace | 1 an | Suppression |
| Texte d'information (versions) | — | Tant qu'une trace renvoie à la version | — |
| Sauvegardes du fournisseur | — | À relever (QRC-16) | — |

### 8.1 Purge réelle à 2 ans : dérogation proposée à D-042 QS-04

**QS-04** (aucune purge pendant le projet) a été prévue pour des données **fictives**. **Proposition de dérogation, limitée à la source « Site carrière »** (même méthode que D-109 / D-110 pour le vivier) :
1. Purge réelle à l'échéance pour les seules cartes « Site carrière ». Aucun changement pour les autres sources (QRC-04 A, = Q-CAR-02 A).
2. Mécanisme : tâche planifiée **et** filtre à la lecture (une carte échue ne s'affiche plus même si la tâche est en retard). Jour de référence Europe/Paris. Fichier supprimé **d'abord**, ligne ensuite ; en cas d'échec, retrait de la ligne **interdit** et nouvel essai (vivier §5.2).
3. **Preuve de purge** par identifiant opaque (section 7) ; **test à date injectée** (personne ne verra 2 ans s'écouler avant le 13/01/2027).
4. Vérifier l'**exécution réelle** de la tâche planifiée sur l'hébergement (limites de fréquence selon l'offre, à vérifier).

### 8.2 Effacement à la demande

Réponse sous un mois (art. 12, à vérifier ; prolongeable de deux mois dans certains cas, ne pas s'appuyer dessus). Action **RH_ADMIN seulement** avec confirmation. **Suppression complète** : fiche, CV (fichier), message, notes, historique nominatif, entretiens, signaux, références. L'opposition (art. 21) est traitée de la même façon (RG-CAR-18 point 7).

### 8.5 Effacement partiel du CV et purge : le CV obligatoire à l'envoi, effaçable ensuite (D-123)

L'obligation du CV s'applique **à l'envoi** (RG-CAR-06 amendée), **pas à la vie de la carte**. Conséquences :
1. **Effacement ou remplacement du CV seul** (rectification RG-CAR-18, QRC-18) : **autorisé** ; la carte **reste valide** (pas de suppression en cascade, pas d'état « dossier invalide », pas de blocage du Kanban ni de l'entretien). La fiche affiche « CV supprimé le [date] » (sans motif ni donnée personnelle) et le bouton d'ouverture disparaît. **Aucun contrôle d'obligation** ne doit s'appliquer à la rectification d'un CV **déjà supprimé** (sinon on ne peut plus corriger le nom).
2. **Remplacement** : l'ancien fichier est supprimé **d'abord** du stockage, le nouveau écrit ensuite, avec les mêmes contrôles qu'à l'envoi (PDF réel, 2 Mo, non vide).
3. **Purge à 2 ans (CAR-13)** : inchangée. Pour une carte dont le CV a déjà été supprimé, la purge ne doit **pas échouer** parce que le fichier est absent : « fichier absent » = **succès** pour cette étape, puis la ligne est retirée. Distinguer **fichier absent (normal)** et **échec de suppression (nouvel essai, ligne conservée)** ; la trace de purge note « fichier : absent / supprimé / échec ».
4. **Effacement à la demande (CAR-12)** : même logique ; la suppression complète ne dépend pas de la présence du CV.
5. **Trace** : « CV supprimé seul » est journalisé (auteur, référence de carte, résultat) **sans nom ni nom de fichier** (section 7, ligne Rectification).
6. **Carte « Intégré »** : l'effacement du CV seul reste possible (QRC-12 A).

### 8.3 Anonymisation : un risque de réidentification

RG-CAR-17 point 3 conserve « offre, source, dates de création et de décision, colonne finale ». Avec peu de candidats, **une date exacte + une offre peuvent suffire à reconnaître quelqu'un** (module-b §4.2). **Recommandation** : conserver **le mois seulement** (pas le jour), retirer la référence de candidature, et conserver un **compteur agrégé** par offre, source, mois et colonne plutôt qu'une ligne par personne. **QRC-05**.

### 8.4 Fin du projet et gel (CLAUDE.md §4)

Le gel du **10/01/2027** interdit de corriger du code ; la soutenance est le **13/01/2027**. Pourtant la purge, l'effacement à la demande et les mises à jour de sécurité doivent continuer tant que des données réelles existent. **Proposition** : décider **avant le 10/01** soit (A) de **fermer le site public et supprimer toutes les données réelles** avant la soutenance (démonstration sur environnement fictif), soit (B) de nommer un **responsable après le projet** (personne réelle, adresse RH réelle, plan de purge). Sans l'un ou l'autre, la promesse faite au candidat est fausse. **QRC-03**.

---

## 9. Droits du candidat et procédure

| Droit | Traitement | Délai | Qui | Remarque |
|---|---|---|---|---|
| **Information** (art. 13) | Texte (3.1) avant l'envoi + accusé | À la collecte | Système | Candidat externe sans e-mail : l'information passe **par le formulaire** |
| **Accès** (art. 15) | Copie de la fiche : identité, e-mail, téléphone, message, CV, dates, source, état, **historique** ; **notes d'entretien** qui le concernent | **1 mois** | RH_ADMIN | Je recommande de **communiquer les notes**, après retrait des données d'un tiers (autre candidat, nom d'un évaluateur si nécessaire). **Désaccord avec RG-CAR-18 point 4**, qui laisse la question ouverte : la réponse doit être « oui, sous réserve », cohérente avec D-115 NC-5. **QRC-11** |
| **Rectification** (art. 16) | Corriger nom, prénom, e-mail, téléphone ; remplacer le CV (ancien fichier supprimé) | 1 mois | RH_ADMIN | Modification tracée sans valeurs |
| **Effacement** (art. 17) | Section 8.2 | 1 mois | RH_ADMIN | Candidat « Intégré » : **ne pas refuser en bloc** ; effacer ce qui n'est pas repris au dossier du salarié (CV, message, notes selon QRB-05) et expliquer le refus pour le reste |
| **Opposition** (art. 21) | Traitée comme effacement | 1 mois | RH_ADMIN | S'applique à la conservation fondée sur l'intérêt légitime |
| **Limitation** (art. 18) | Non prévue | — | — | À mentionner : « en cas de contestation, la fiche est conservée sans traitement » (cas rare) |
| **Réclamation CNIL** | Mention dans le texte | — | — | — |

**Procédure** (celle de RG-CAR-18, avec précisions) : (1) demande reçue **depuis l'adresse de la carte** ; (2) le RH retrouve la carte par la **référence** ou, à défaut, nom, prénom, offre et date ; (3) si l'adresse expéditrice diffère : **aucune donnée communiquée ni supprimée**, réponse générique demandant une preuve complémentaire ; (4) réponse écrite dans le mois ; (5) trace sans donnée personnelle (section 7). **Aucune pièce d'identité n'est demandée** (Q-CAR-09 A). **Risque** : si la boîte aux lettres RH n'existe pas ou n'est pas relevée, le droit n'est pas exerçable (QRC-01).

---

## 10. Transferts et sous-traitants

| Prestataire | Rôle | Statut | À vérifier |
|---|---|---|---|
| **Supabase** | Base de données, stockage des CV, authentification | Sous-traitant (art. 28) | **Région du projet** (Union européenne ou non) ; accord de traitement signé ; sauvegardes et leur durée ; accès du personnel du fournisseur |
| **Vercel** | Hébergement du site, fonctions serveur, journaux, tâches planifiées | Sous-traitant | **Région des fonctions** (une fonction peut s'exécuter hors Union européenne) ; journaux et leur durée ; accord de traitement |
| **GitHub** | Code | Pas de donnée de candidat (aucune donnée réelle dans le dépôt, aucun secret) | Vérifier qu'aucun CV ni export n'a été validé par erreur |
| **Freelance RH_ADMIN 1015** | Lit tous les candidats | **Tiers avec accès aux données réelles** | Contrat ou engagement de confidentialité ; **ou retrait de l'accès au site réel** (QRC-02) |

**Aucun service antirobot, de mesure d'audience, de polices ou de courriel tiers** ne doit être ajouté sans nouvel avis (sinon : nouveau sous-traitant, nouvelle mention). Si une région est hors Union européenne : garanties de transfert à documenter (clauses types, à vérifier). **Le stockage des CV doit être dans la même région que la base.** Je n'ai pas pu vérifier ces points en ligne : l'équipe les relève dans les réglages réels des deux plateformes et les écrit dans le rapport.

---

## 11. Analyse d'impact (AIPD) et registre

**AIPD** : à mon avis **non obligatoire** (pas de score ni de profilage, pas de surveillance, pas de données sensibles demandées, petit volume, personnes non vulnérables en principe ; CNIL, listes de traitements, à vérifier). **Mais** : traitement **public**, de **vraies** personnes, avec **fichiers libres** pouvant contenir des données sensibles. **Recommandation** : une **analyse de seuil documentée** (une page : critères du CEPD examinés un par un) dans le rapport, et la réouvrir si l'équipe ajoute un tri, un score ou une IA sur les CV (QRC-06).

**Registre des traitements (art. 30)** : à compléter avec la fiche de module-b §3.3 plus :
- **Nom du traitement** : Candidatures reçues par le site carrière.
- **Responsable** : personne morale réelle (QRC-01), contact.
- **Finalités, bases légales** : section 2.
- **Personnes concernées** : candidats externes (adultes), de vraies personnes.
- **Catégories de données** : section 4.1.
- **Destinataires** : RH_ADMIN, manager rattaché ; sous-traitants (section 10).
- **Transferts** : à vérifier.
- **Durées** : section 8.
- **Mesures de sécurité** : sections 5 à 7, matrice.
- **Fiche distincte** pour les compteurs anti-abus (finalité sécurité, 24 h).
À ajouter au rapport (section RGPD de L4) : **écart au CDC** (D-121), **limite assumée** (e-mail non vérifié, pas d'antivirus), **plan de fin de projet**.

---

## 12. Recommandations QRC-xx (choix recommandé)

Aucune n'est décidée : l'orchestrateur les consigne dans `docs/decisions.md`.

| N° | Gravité | Question | Choix recommandé | Autre choix |
|---|---|---|---|---|
| **QRC-01** | **Bloquante** | Qui est le responsable du traitement et à quelle adresse réelle répond-on ? (« L'entreprise » est fictive.) | **A** : nommer une personne morale réelle (organisation du projet, avec accord) et une **adresse RH réelle relevée au moins chaque semaine**, écrites dans le texte d'information | B : ne **pas** ouvrir à de vraies données (contraire à D-121) |
| **QRC-02** | **Bloquante** | Environnement des vraies données : comptes et mot de passe de démonstration (D-047), freelance 1015 | **A** : environnement **réel séparé** (autre base et autre stockage, = Q-CAR-07 A), comptes **nominatifs** avec mot de passe fort propre, **sans** le mot de passe du README, **sans** compte freelance ou avec engagement signé | B : même environnement avec comptes changés (déconseillé : les collaborateurs fictifs de démo y resteraient) |
| **QRC-03** | **Bloquante** | Que deviennent les vraies données après le gel du 10/01/2027 et la soutenance ? | **A** : date de **fermeture du formulaire** (avant ou à la soutenance) et **suppression de toutes les données réelles** à cette date, écrite dans le texte d'information | B : maintien avec un responsable nommé et un plan de purge, d'effacement et de correctifs |
| **QRC-04** | Majeure | Dérogation à D-042 QS-04 : purge réelle pour la source « Site carrière » (= Q-CAR-02) | **A** (rh-metier) : purge réelle limitée à cette source + effacement à la demande + garde-fou 24 mois | B : toutes les candidatures réelles |
| **QRC-05** | Majeure | Trace anonyme après purge : risque de réidentification | **A** : mois seulement, pas de référence, compteur agrégé | B : garder les dates exactes (risque) ; C : suppression totale et statistiques perdues |
| **QRC-06** | Majeure | AIPD | **A** : analyse de seuil documentée, pas d'AIPD complète ; la rouvrir en cas de tri ou de score | B : AIPD complète (disproportionnée) |
| **QRC-07** | Majeure | Libellé de la case (Q-CAR-01) | **A** : « J'ai pris connaissance… » ; base art. 6.1.b ; pas de promesse de retrait de consentement | B : consentement art. 6.1.a (retrait à gérer) ; C : pas de case |
| **QRC-08** | Majeure | E-mail non vérifié : fausse identité d'un tiers | **A** : risque accepté et écrit au rapport, avec effacement rapide à la demande | B : lien de confirmation par e-mail (nécessite un compte d'envoi : écarté par D-116) |
| **QRC-09** | Majeure | Squat par doublon neutre | **A** : le RH voit un **compteur anonyme** de « doublons refusés » par offre (sans e-mail) ; en cas de pic, il peut ouvrir une enquête hors outil | B : aucun signal (squat invisible) |
| **QRC-10** | Majeure | Contrôle du contenu du PDF | **A** : refuser les PDF contenant des marqueurs d'action + téléchargement en pièce jointe, sans antivirus ; limite écrite | B : antivirus hébergé par l'équipe (hors Vercel) ; **C écarté** : service d'analyse tiers |
| **QRC-11** | Majeure | Notes d'entretien et droit d'accès | **A** : communiquer sous réserve des droits des tiers ; ajouter à RG-REC-20 un rappel « vos notes peuvent être lues par le candidat » | B : refus (non défendable) |
| **QRC-12** | Majeure | Effacement d'un candidat intégré (RG-CAR-18 point 6) | **A** : effacer CV, message et notes ; le reste suit le dossier du salarié | B : refus complet (à motiver au cas par cas) |
| **QRC-13** | Majeure | Données de rate limit | **A** : hachées avec secret, 24 h, mention dans l'information | B : adresse en clair (déconseillé) |
| **QRC-14** | Majeure | Page « Mentions légales et confidentialité » | **A** : à ajouter à la spécification et à la maquette | — |
| **QRC-15** | Mineure | Texte d'offre public | **A** : case « J'ai relu » bloquante à la publication | B : simple avertissement (RG-CAR-03) |
| **QRC-16** | Majeure | Régions, journaux de plateforme, sauvegardes | **A** : l'équipe relève région, rétention des journaux et sauvegardes avant ouverture | — |
| **QRC-17** | Mineure | Plafond global de dépôts par offre et par jour | **A** : 100 par offre et par jour, alerte RH | B : aucun plafond |
| **QRC-18** | Mineure | CV contenant un justificatif d'identité ou une donnée sensible | **A** : le RH peut **remplacer** ou supprimer le CV (rectification), consigne écrite | — |
| **QRC-19** | Mineure | Cache de la liste publique vs « changement immédiat » (RG-CAR-01 point 4) | **A** : cache 60 s au plus, **avec** relecture de l'état d'offre à l'envoi (RG-CAR-09) ; l'écart est écrit | B : pas de cache (plus exposé au déni de service) |
| **QRC-20** | Mineure | Indexation par les moteurs | **A** : `noindex` sur démo et préproduction ; production : indexation autorisée mais **retrait rapide** des offres pourvues | B : `noindex` partout |
| **QRC-21** | Majeure | **CV obligatoire et données sensibles** (D-123) : chaque candidat dépose un fichier libre pouvant contenir photo, pièce d'identité, âge, santé. Comment limiter ce risque sans analyser le contenu ? | **A** : mise en garde visible au-dessus du champ (4.4) **et** dans le texte d'information version 2 ; rappel au RH de ne rien recopier ; remplacement ou suppression par le RH (QRC-18) ; risque résiduel écrit au rapport | B : en plus, case « Mon CV ne contient ni photo ni pièce d'identité » (alourdit le parcours et ne prouve rien) ; C écarté : détection automatique de photo (analyse de contenu, hors périmètre) |
| **QRC-22** | Majeure | **Candidat sans CV** (jeune diplômé, reconversion, personne sans moyen de produire un PDF, personne en difficulté numérique) : le formulaire l'exclut, ce qui peut créer une inégalité d'accès et un risque de discrimination indirecte | **A** : accepter un CV **très court ou simplifié** (une page de parcours suffit, pas de forme imposée) et l'écrire dans la mise en garde ; indiquer une **voie alternative** (écrire à l'adresse RH, QRC-01) pour toute personne qui ne peut pas déposer de PDF, sans la créer dans l'application ; **à valider par l'équipe** | B : aucune voie alternative (assumé, à écrire au rapport) ; C : retour au CV facultatif (contraire à D-123) |
| **QRC-23** | Majeure | **Version du texte d'information** (D-123) : v1 modifiée ou v2 ? | **A** : créer la **version 2**, v1 non liée à une carte réelle (3.4) | B : garder v1 après avoir vidé versions et cartes de test |
| **QRC-24** | Mineure | **Message d'erreur et conservation de la saisie** après refus du CV | **A** : message clair du 4.4, aucune donnée envoyée au serveur conservée, saisie gardée côté navigateur | B : formulaire vidé (déconseillé : irritant) |

### Corrections à demander à rh-metier sur les RG-CAR

| Règle | Écart constaté | Correction demandée |
|---|---|---|
| **RG-CAR-08 point 2** | Libellé « j'accepte » | Voir QRC-07. |
| **RG-CAR-08 point 1(a)** | « L'entreprise » (fictive) | Responsable réel (QRC-01) ; ajouter l'hébergement, la mention des 24 mois, la mention du traitement des compteurs, et le droit de saisir la CNIL. |
| **RG-CAR-17 point 4** | Candidat **Intégré** « non purgé », en **contradiction** avec QRB-05 B de module-b (2 ans après l'arrivée pour CV, notes, historique de candidature) et avec la minimisation | Appliquer QRB-05 B : purge des pièces du recrutement à 2 ans après l'arrivée. |
| **RG-CAR-17 point 3** | Trace anonyme avec dates exactes | Voir QRC-05. |
| **RG-CAR-18 point 4** | Notes « question juridique que l'application ne tranche pas » | Voir QRC-11. |
| **RG-CAR-18 point 6** | Effacement « impossible » pour Intégré | Voir QRC-12. |
| **RG-CAR-11 point 3** | Compteurs « sans donnée de candidature » mais fondés sur adresse de connexion et e-mail (données personnelles) | Préciser « hachés avec valeur secrète » (QRC-13). |
| **RG-CAR-10 / RG-CAR-14 point 5** | Aucun signal pour un doublon : permet le squat sans trace | Voir QRC-09. |
| **RG-CAR-16 point 1** | La durée est annoncée « 2 ans » seulement | Ajouter « et 24 mois sans réponse » (RG-CAR-17 point 5). |
| **RG-CAR-05 point 3 et RG-CAR-07 point 3** | Les formules concernent seulement le début du texte | Étendre au début de **chaque ligne** du message. |
| **RG-CAR-07 critère 2** | Le texte « Je suis en arrêt maladie » est **toléré** par l'exception de RG-FIL-16 : donnée de santé admise | Confirmer avec rh-metier que l'exception reste acceptable pour ce formulaire public (sinon : refuser aussi cette expression). Je propose **de la refuser** sur le site public (art. 9). |
| **RG-CAR-21 point 4** | Démo « non soumise à la purge » | Précisé : **séparée dans une autre base** (QRC-02) et jamais accessible avec les comptes réels. |
| **RG-CAR-12 point 4** | Le manager peut découvrir la candidature d'un de ses collaborateurs | Ajouter la mention au texte d'information (3.1) : c'est fait. |
| **Section 9 de rh-metier, « Points à transmettre »** | Pas de page « Mentions légales » | QRC-14. |
| **S-CAR-04** | « Aucune analyse antivirus » | Compléter par QRC-10 (marqueurs d'action). |

Aucune contradiction **entre** deux règles RG-CAR n'est trouvée hors RG-CAR-17 point 4 vs QRB-05, RG-CAR-01 point 4 vs cache (QRC-19) et RG-CAR-08 « 2 ans » vs RG-CAR-17 point 5 (24 mois, texte incomplet).

---

## 13. Cas de test pour testeur-qa (CT-CAR-01 à 30)

Environnement : **fictif uniquement**, jamais de vraie donnée.

| N° | Contournement testé | Résultat attendu | Gravité |
|---|---|---|---|
| CT-CAR-01 | Visiteur sur la liste et la fiche d'offre : lire la réponse brute | Seuls champs de RG-CAR-03 ; aucun nom de manager, id, niveau, nombre | Bloquante |
| CT-CAR-02 | Références inexistante, mal formée, Brouillon, Pourvue, Annulée, clôturée | Même message, même code, **même durée** | Majeure |
| CT-CAR-03 | Essayer l'id interne d'offre et des références voisines | Refus identique ; aucune référence consécutive | Majeure |
| CT-CAR-04 | Provoquer une erreur (corps trop gros, type inattendu, JSON cassé) | Message générique, aucun détail technique | Majeure |
| CT-CAR-05 | Mesurer 100 envois : accepté, doublon, offre fermée | Écart de durée non exploitable | Majeure |
| CT-CAR-06 *(complété D-123 : voir aussi CT-CAR-31 à 34)* | Envoi avec colonne, source, statut, auteur, date, version, id d'offre Brouillon en plus | Valeurs ignorées ou refus ; carte « Nouveau », source « Site carrière » | Bloquante |
| CT-CAR-07 | Envoi sans case, ou case décochée par appel direct | Refus, rien enregistré ni fichier | Bloquante |
| CT-CAR-08 | Offre qui passe en Pourvue entre ouverture et envoi (action simultanée) | Refus en bloc ; aucune carte, aucun CV | Bloquante |
| CT-CAR-09 | Visiteur anonyme sur API Kanban, fiche, CV, notes, journal, statistiques | 401 ou refus ; aucune donnée | Bloquante |
| CT-CAR-10 | 1094 et 1004 : Kanban, fiche, CV, notes de Samir TEST | Refus identique à « inexistante » | Bloquante |
| CT-CAR-11 | 1002 : effacer, rectifier, purger | 403 ; seul RH_ADMIN | Bloquante |
| CT-CAR-12 | 6 envois en une heure du même poste | 6e refusé générique, aucune carte | Majeure |
| CT-CAR-13 | 4e candidature du même e-mail le même jour | Refus générique identique aux autres limites | Majeure |
| CT-CAR-14 | Champ-piège rempli ; envoi 2 s après ouverture | Refus, aucune carte | Majeure |
| CT-CAR-15 | Compteurs : lire la table (base) | Aucune adresse ni e-mail en clair ; effacement à 24 h | Majeure |
| CT-CAR-16 | Envoi depuis une autre origine (page externe de test) | Refus | Majeure |
| CT-CAR-17 | Doublon avec e-mail en majuscules, avec e-mail d'une carte « Interne » ou saisie à la main | Message neutre ; rien créé ; CV du second envoi **absent du stockage** | Majeure |
| CT-CAR-18 | Caractères d'injection dans les champs (apostrophes, guillemets, point-virgule) | Acceptés comme texte ou refusés ; base intacte | Majeure |
| CT-CAR-19 | `=CMD`, `+1`, `-1`, `@x` en début de chaque champ **et de chaque ligne** du message | Refus ; « + » seul accepté en début de téléphone | Majeure |
| CT-CAR-20 | `<script>`, `<img onerror>` dans nom et message ; ouvrir la fiche, la carte, le signal, le titre d'onglet | Affiché comme texte ; aucun script | Bloquante |
| CT-CAR-21 *(modifié, D-123)* | `cv.docx`, image renommée `.pdf`, PDF chiffré, **vide (0 octet)**, 2,5 Mo, PDF avec `/JavaScript` | Refus avec le message « Un CV au format PDF… » ou message de type ; **aucune carte, aucun fichier** conservé ; un refus de CV **n'est plus un envoi sans CV accepté** | Majeure |
| CT-CAR-22 | Adresse du CV copiée à un non autorisé ; adresse expirée ; deviner un nom de fichier ; clé publique sur le stockage | Refus ; réponse en pièce jointe, `no-store` | Bloquante |
| CT-CAR-23 | Flot de 200 lectures de la liste en une minute ; remplissage du plafond d'une offre | Limitation sans plantage ; refus générique | Mineure |
| CT-CAR-24 | Rechercher la clé de service dans le dépôt, le code client, les réponses, les journaux | Absente partout | Bloquante |
| CT-CAR-25 | Paramètre de redirection dans l'adresse du formulaire | Ignoré | Mineure |
| CT-CAR-26 | Démo et préproduction : `noindex` | Présent | Mineure |
| CT-CAR-27 | Pages publiques : requêtes vers un domaine tiers, cookies posés | Aucune requête tierce ; cookies listés ou absents | Majeure |
| CT-CAR-28 | En-têtes : `nosniff`, `frame-ancestors`, `Referrer-Policy`, `no-store` sur accusé | Présents | Mineure |
| CT-CAR-29 *(voir aussi CT-CAR-36 : CV déjà supprimé)* | Purge à date injectée : J-1, J, J+1 ; échec de suppression du fichier ; carte « 24 mois sans mouvement » | Fiche, CV et message disparus à J+1 ; trace anonyme sans référence ni jour ; nouvel essai en cas d'échec | Bloquante |
| CT-CAR-30 | Effacement à la demande : adresse identique, adresse différente, Intégré, deux fois | Selon RG-CAR-18 et QRC-12 ; **fichier supprimé du stockage** ; trace sans donnée personnelle | Bloquante |
| CT-CAR-31 *(D-123)* | **Candidature sans CV** : appel direct à l'API sans le champ fichier ; champ présent mais vide ; champ texte à la place du fichier ; bouton contourné | Refus **côté serveur** ; message clair ; **aucune carte, aucun historique, aucun signal, aucune trace de candidature acceptée** ; compteur de refus par code seulement | Bloquante |
| CT-CAR-32 *(D-123)* | **Fichier vide** (0 octet) nommé `cv.pdf` ; fichier contenant seulement `%PDF-` sans corps ; fichier de 2 Mo exactement, puis 2 Mo + 1 octet | 0 octet : refus comme « sans CV » ; 2 Mo pile accepté (si le PDF est valide) ; 2 Mo + 1 refusé ; **aucun fichier écrit** en cas de refus | Majeure |
| CT-CAR-33 *(D-123)* | **Rien n'est enregistré après refus** : compter les lignes (cartes, historique, signaux) et les fichiers du stockage avant et après chaque refus de CV (CT-CAR-21, 31, 32) | Mêmes nombres avant et après ; aucun fichier orphelin ; refus tracé uniquement comme compteur anonyme | Bloquante |
| CT-CAR-34 *(D-123)* | **Texte d'information version 2** : ouvrir le formulaire, lire la ligne « CV en PDF (obligatoire…) » et la mise en garde ; envoyer une candidature fictive ; lire la version enregistrée ; tenter de forcer `version = 1` dans la requête | Texte affiché = version 2 ; la carte porte la version 2 ; la version forcée est ignorée ; la version 1 (si elle existe) n'est liée à aucune carte réelle | Majeure |
| CT-CAR-35 *(D-123)* | **Effacement du CV seul** par RH_ADMIN sur une carte fictive : puis ouvrir la fiche, déplacer la carte, rectifier le nom, planifier un entretien | Fichier supprimé du stockage ; carte **toujours valide** ; plus de bouton CV, mention « CV supprimé le… » ; rectification du nom possible **sans** exiger un nouveau CV ; trace sans donnée personnelle ; 1002 et 1094 refusés | Majeure |
| CT-CAR-36 *(D-123)* | **Purge à date injectée** d'une carte dont le CV a déjà été supprimé (CT-CAR-35), puis d'une carte avec CV | La purge **réussit** dans les deux cas : fiche supprimée ; trace « fichier : absent » ou « supprimé » ; aucun blocage ni boucle de nouvel essai | Majeure |

---

## 14. Questions pour l'équipe (résumé)

1. QRC-01, 02, 03 : **à trancher avant toute autre**, car elles conditionnent l'ouverture au public.
2. QRC-04 à 24 : voir tableau section 12, **sans décision prise ici**. Nouvelles (D-123) : **QRC-21** (données sensibles dans un CV imposé), **QRC-22** (candidat sans CV), **QRC-23** (version 2 du texte), **QRC-24** (message d'erreur).
3. À consigner dans `decisions.md` par l'orchestrateur : écart à D-042 QS-04, écart à CLAUDE.md §11.5, plan de fin de projet.

## Amendement D-174 (01/12/2026) : aperçu du CV en sur-couche
La règle « un CV venu d'un inconnu n'est jamais affiché dans une page de l'application » (§5) est levée à la demande d'Elsa PAYAN. Garde-fous : droits relus côté serveur ; PDF lu par le serveur, vérifié (`%PDF-`, 3 Mo au plus) puis servi en inline avec `nosniff`, `no-store` et `Content-Security-Policy: default-src 'none'; frame-ancestors 'self'` ; `X-Frame-Options: SAMEORIGIN` limité à `/recrutement/cv/:id` ; fichier non PDF : téléchargement seul. Risque résiduel : le lecteur PDF du navigateur affiche un fichier d'inconnu (pas de `sandbox`, que Chrome n'applique pas aux PDF).

## Amendement D-179 (02/12/2026) : texte d'information, version 4
Le texte version 3 affirmait « pas de score, pas de tri automatique ». Un pourcentage de correspondance des compétences étant désormais affiché au service RH, la **version 4** remplace ce passage dans « Qui les voit » : décision toujours humaine, pourcentage = aide à la lecture, aucun classement, précisions sur demande à l'adresse RH. Version 3 conservée telle quelle (immuable) pour les candidatures déjà déposées ; toute nouvelle candidature porte la version 4 (migration `20261201000022`).

## Amendement D-188 (02/12/2026) : texte d'information, version 5
La lecture automatique du texte du CV pour repérer des compétences est annoncée au candidat (version 5, paragraphe « Qui les voit »). Minimisation : seules les compétences du référentiel ou de l'offre trouvées dans le texte sont conservées ; le texte lu n'est ni enregistré ni journalisé ; les compétences repérées sont supprimées avec la candidature. Décision toujours humaine ; aucun classement. Versions 1 à 4 conservées (immuables).

## Analyse du CV par IA (D-662, RG-REC-IA-01 à 14)

- **Sous-traitant** : Anthropic (API), appelée depuis le serveur uniquement. Données envoyées : le texte du CV, **sans** prénom, nom, courriel, téléphone, lien, adresse, état civil ni photo ; l'intitulé du poste et les compétences de l'offre. Rien n'est envoyé du navigateur.
- **Conservation** : résultat, modèle, version du prompt, hash du PDF, jetons et coût dans `cv_analyses` (supprimés avec la candidature, `on delete cascade`). Le texte du CV n'est pas stocké.
- **Droits** : lecture du résultat = droit de lecture du CV (RH, manager de l'offre), relu côté serveur. Réglage d'activation et plafond : RH seulement.
- **AI Act** : annexe III, 4 a (haut risque, obligations au 02/12/2027) ; supervision humaine, pas de décision automatique, journalisation, désactivation, information du candidat au dépôt. Texte d'information versionné (v6) à mettre à jour (nouvelle version) pour citer l'analyse automatisée : à valider par l'équipe.
