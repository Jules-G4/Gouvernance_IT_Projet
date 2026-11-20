# Vivier de candidats : avis RGPD et sécurité (RG-VIV-01 à 16, D-109)

> **Auteur** : agent rgpd-securite. **Date** : 20/11/2026. **Statut** : **Proposé**, à valider par l'équipe (circuit CLAUDE.md §7, étape 4).
> **Sources** : `docs/regles/vivier.md` ; `docs/rgpd/module-b-recrutement.md` ; D-005, D-006, D-033, D-042 (QS-04), D-043, D-109 ; CDC §5.1, §7.3, annexe C.
> **Références juridiques citées de mémoire, non revérifiées** : RGPD art. 4 (11) (définition du consentement), art. 5 §1 c et e, art. 6 §1 a, art. 7 §1 à 4, art. 13, art. 17, art. 22 ; position CNIL « 2 ans après le dernier contact, au-delà accord de la personne » (référentiel recrutement). Je n'ai **pas** relu les textes ni cnil.fr : à vérifier avant le rendu (numéros d'alinéas et formulations exactes).
> **Aucune donnée réelle** : seuls les candidats fictifs (Karim BENALI, Léa MARCHAND, Julie ROUSSEAU) et les identifiants 1002, 1004, 1015, 1091, 1094 du CSV fictif.

## 1. Verdict en une phrase

Le vivier est acceptable sur le principe (consentement, 2 ans, fiche minimale, pas de score, pas d'export). Il présente **2 non-conformités majeures** (CV partagé qui rend la purge invérifiable ; texte d'information et réactivation qui exposent la personne à un manager sans qu'elle l'ait su) et **4 mineures**, corrigeables avant codage (§12).

## 2. Base légale : consentement (art. 6 §1 a)

| Condition (art. 7, de mémoire) | Où c'est traité | Avis |
|---|---|---|
| Pouvoir **démontrer** le consentement (§1) | RG-VIV-04 : case, mode, date serveur, auteur | Suffisant pour la démonstration. **Insuffisant en production** : rien de conservé (pas de courriel) et le mode « Accord à l'entretien » est oral. Voir V-03. |
| Demande **distincte**, claire, simple (§2) | Formulaire dédié, texte fixe | Conforme si le texte du §3 est repris tel quel (finalité unique : être contacté pour de futurs postes). |
| Retrait **à tout moment**, aussi simple que l'octroi, personne informée avant (§3) | RG-VIV-12 (un bouton, sans motif, effet immédiat) | Conforme côté équipe RH. Limite assumée S-VIV-03 : la personne ne peut pas retirer seule (pas de portail) ; elle écrit au service RH, ce qui doit figurer dans le texte. |
| Consentement **libre** : refuser ne doit avoir aucune conséquence (§4) | Non écrit | **Manque** : ajouter la phrase au texte (V-04). La personne est déjà refusée, donc la pression est faible, mais la mention est nécessaire. |
| Information art. 13 (responsable, finalité, durée, **destinataires**, droits) | RG-VIV-04 point 2 | **Manque les destinataires** (V-02). |

La conservation de la **carte d'origine** (2 ans, preuve, RG-REC-21) reste sur l'intérêt légitime : les deux fondements sont distincts et ne doivent pas être mélangés dans le texte.

## 3. Texte d'information fixe proposé (à afficher avant l'enregistrement)

> **Garder vos coordonnées pour de futurs postes (facultatif)**
> L'entreprise (responsable du traitement) vous propose de conserver votre dossier dans un vivier, uniquement pour vous contacter si un poste correspondant à votre profil s'ouvre.
> **Données conservées** : nom, prénom, adresse e-mail, téléphone s'il existe, compétences que vous avez déclarées, votre CV, et 1 à 3 étiquettes indiquant le type de poste visé (domaine, niveau). Ni vos notes d'entretien ni le motif de votre refus ne sont conservés dans le vivier.
> **Durée** : 2 ans à partir de votre accord. Ensuite, votre fiche et votre CV sont supprimés, sauf si vous renouvelez votre accord.
> **Qui y accède** : uniquement le service RH. Si une offre vous est proposée, votre candidature est transmise au responsable de cette offre.
> **Aucune décision automatique** : aucun score ni classement ; c'est une personne du service RH qui décide de vous contacter.
> **Vos droits** : vous pouvez retirer votre accord à tout moment, sans motif, en écrivant au service RH ; la suppression est immédiate. Vous pouvez aussi demander l'accès, la rectification ou l'effacement de vos données.
> **Votre choix est libre** : refuser n'a aucune conséquence sur le traitement de votre candidature.

La case reste : « Le candidat a donné son accord et a reçu cette information ».

## 4. Matrice des droits (à reprendre dans `docs/rgpd/matrice-droits.md`, partie Vivier)

Convention : « Refus » = refus par le serveur (403), **aucune donnée** dans la réponse, message neutre « Oups, cette page n'est pas pour toi. », trace « accès refusé » (RG-VIV-15).

| N° | Ressource / action | RH_ADMIN vue RH | RH_ADMIN vue manager ou collaborateur | MANAGER (rattaché à l'offre d'origine ou supérieur, ex. 1002, 1094) | COLLABORATEUR (ex. 1004) | Règle |
|---|---|---|---|---|---|---|
| VIV-01 | Onglet, liste, compteurs (« expirent bientôt », « purgées ») | Oui | Refus | Refus | Refus | RG-VIV-02, 07, 10, 11 |
| VIV-02 | Ouvrir une fiche vivier | Oui | Refus | Refus | Refus | RG-VIV-02 |
| VIV-03 | Ajouter (consentement, étiquettes) | Oui | Refus | Refus | Refus | RG-VIV-03, 04 |
| VIV-04 | Modifier les étiquettes, renouveler | Oui | Refus | Refus | Refus | RG-VIV-06, 10 |
| VIV-05 | Retirer (suppression immédiate) | Oui | Refus | Refus | Refus | RG-VIV-12 |
| VIV-06 | Réactiver vers une offre | Oui | Refus | Refus (il voit seulement la carte « Nouveau » de **son** offre) | Refus | RG-VIV-08 |
| VIV-07 | Ouvrir le CV d'une fiche vivier | Oui, adresse temporaire | Refus | Refus | Refus | RG-VIV-14 |
| VIV-08 | Exporter le vivier | Aucun export pour personne | Idem | Idem | Idem | RG-VIV-07, RG-EXP-01 |

Le manager ne voit pas non plus **le compteur** ni la mention « Dans le vivier » sur la carte d'une offre (la mention n'existe que dans la fiche candidat vue RH, RG-VIV-01 point 3 : vérifier que la fiche candidat vue par un manager n'expose pas cette mention).

## 5. Purge réelle : fiche et CV

### 5.1 La dérogation à D-042 QS-04 est-elle acceptable ?

**Oui, sous 3 conditions** : (a) elle ne vise que la fiche vivier et son fichier CV, les cartes restent hors purge (S-REC-11) ; (b) elle est consignée dans `docs/decisions.md` comme dérogation expresse (Q-VIV-03, option A) ; (c) elle est **vérifiable** (§5.2). Raison : la limitation de la conservation est la garantie centrale d'un consentement de 2 ans ; une purge « simulée » conserverait les données et ferait du vivier un traitement non conforme. Les données étant fictives, le risque de perte est nul.

### 5.2 Rendre la purge vérifiable sans donnée personnelle

1. **Identifiant opaque aléatoire** pour chaque fiche (pas un nom, pas un e-mail, pas une valeur calculée à partir d'eux : un code dérivé de l'e-mail resterait reconnaissable).
2. **Trace de purge** : date, auteur « Système » ou RH_ADMIN, motif en code (expiration, retrait, intégration), identifiant opaque, et deux résultats : « fiche supprimée : oui/non », « fichier CV supprimé : oui/non/sans CV ». Aucune autre donnée.
3. **Deux contrôles de cohérence en nombres seulement**, exécutables par testeur-qa : (i) nombre de fiches dont l'expiration est dépassée mais encore présentes = **0** ; (ii) nombre de fichiers dans l'espace de stockage du vivier = nombre de fiches ayant un CV (aucun fichier orphelin).
4. **Suppression du fichier d'abord, de la fiche ensuite**, et la fiche n'est déclarée supprimée que si le fichier l'est aussi ; en cas d'échec, la trace dit « non » et la purge est rejouée au passage suivant.
5. **Ordre de vérité à la lecture** : toute lecture filtre les fiches expirées (la fiche n'apparaît plus dès le lendemain de l'expiration même si la tâche planifiée a du retard). Jour de référence : fuseau Europe/Paris, pas l'heure du serveur.
6. **Démonstration** : aucune fiche n'atteindra 2 ans avant le gel (10/01/2027). Preuve de l'expiration : test automatisé avec une **date de référence injectée** sur une base de test (19/12/2028), jamais en modifiant des données ou la date en production. Preuve du retrait : réelle, en démonstration, avec la trace et le compteur. Question Q-RGPD-VIV-01.
7. **Sauvegardes** : en production, les sauvegardes de la base gardent la fiche jusqu'à leur propre expiration ; à indiquer dans le rapport (durée à déclarer, non applicable en démonstration).

### 5.3 CV : un fichier propre à la fiche (non-conformité V-01)

RG-VIV-14 point 2 rattache le CV **existant** de la carte à la fiche, « sans nouvelle copie ». Conséquence : tant que la carte est conservée (et elle ne l'est jamais purgée pendant le projet), le fichier **reste dans le stockage** à la purge de la fiche, ce qui contredit le critère d'acceptation de RG-VIV-11 (« son CV n'existe plus dans le stockage »). Correction : à l'entrée au vivier, **copie du CV** dans un emplacement dédié du stockage privé, supprimée seule à la purge ; la nouvelle carte créée par une réactivation reçoit sa **propre** copie. Ainsi chaque finalité garde son fichier et la purge est testable.

## 6. Rappel 30 jours avant

Conforme : nombre seulement (« N fiche(s) expirent… »), aucun nom, **réservé au RH_ADMIN vue RH** (le nombre est lui-même une donnée : refus pour les autres, CT-VIV-04). Aucune notification envoyée à la personne (S-VIV-03), donc le rappel sert uniquement à demander un nouvel accord hors application. Renouvellement : jamais automatique, nouveau consentement complet (RG-VIV-10). Pas de rappel de l'expiration d'une carte d'origine dans le vivier.

## 7. Retrait du consentement : effet immédiat

Conforme (art. 7 §3) : un clic, sans motif, suppression immédiate. Points de contrôle : (1) adresses temporaires de CV déjà délivrées : la suppression du fichier les rend inopérantes, et leur durée est courte (§10) ; (2) le retrait ne touche pas la carte d'origine, ce qui est acceptable car la base est différente, **mais** le texte et la procédure doivent dire que la personne peut demander aussi l'effacement de la carte (R-RB-15) ; (3) un retrait pendant une candidature « En cours » : voir V-02 (la carte continue seulement si la personne confirme sa candidature).

## 8. Réactivation : données reprises

| Donnée | Reprise dans la nouvelle carte | Avis |
|---|---|---|
| Nom, prénom, e-mail, téléphone, compétences | Oui | Conforme (déjà dans la fiche). |
| CV | Oui, **copie propre** à la nouvelle carte | Voir V-01. |
| Étiquettes, offre et motif d'origine, notes, consentement | **Non** | Conforme : le manager ne doit pas voir qu'il s'agit d'un ancien refus ni son motif. La source « Vivier » révèle seulement l'origine, **à signaler dans le texte d'information** (destinataire). |
| Date de candidature | Date du jour | Conforme. |

**Conservation de la carte d'origine (RG-REC-21)** : inchangée, jamais modifiée par le vivier. La nouvelle carte a sa **propre** échéance de 2 ans, calculée à partir de **son** refus ou de sa clôture. L'expiration de la fiche vivier ne bouge pas (RG-VIV-08 point 5) : conforme, une réactivation ne vaut pas renouvellement.

## 9. Pas de matching, pas de score, pas de décision automatisée (art. 22)

Conforme. Aucun calcul, classement, suggestion, alerte à la publication d'une offre ; tri alphabétique ; filtres à égalité exacte ; aucune donnée envoyée à l'assistant Jules (RG-VIV-13). La purge à l'expiration est un traitement automatique **de suppression**, pas une décision sur la personne. Les états « Disponible / En cours » sont posés par les actions humaines. Point de vigilance : le filtre « compétence » ne doit jamais devenir un classement (CT-VIV-17).

## 10. Journal, étiquettes, CV, exports

- **Journal** (RG-VIV-15) : conforme. Rappel : l'entrée contient l'identifiant de la **carte d'origine** et l'identifiant opaque de la fiche ; tant que la carte existe, la trace est donc **pseudonyme** (recoupable par un administrateur) : accès réservé, durée 1 an en production, aucune valeur de contenu. Les textes d'erreur du serveur et les journaux techniques de l'hébergeur ne doivent pas non plus contenir de nom, e-mail ni extrait de CV (CT-VIV-23).
- **Étiquettes** : liste fermée de 12 valeurs, serveur qui refuse toute autre valeur : conforme. **Risque de discrimination** : les 9 domaines ne décrivent que le poste. Les 3 niveaux (Employé, TAM, Cadre) sont plus délicats : choisis par le RH sans critère écrit, ils peuvent devenir un **jugement sur la personne** (« pas de niveau cadre ») et, combinés avec le nom, servir de substitut à l'âge ou à l'origine. Mesures : niveau **facultatif** (déjà au plus 1), défini comme « niveau du poste visé » et non « niveau de la personne », et aucun filtre, tri ni statistique par niveau sur l'ensemble des fiches sans domaine. Pas d'autre exigence : une étiquette n'est pas une décision, aucun score n'en découle.
- **Compétences** : copiées de la carte ; je n'ai pas vu si ce champ est libre. S'il l'est, il peut contenir une donnée interdite (RG-REC-17) : le contrôle de la carte s'applique à l'entrée (CT-VIV-14).
- **Exports** : aucun, pour aucun rôle ; ni bouton, ni point d'entrée serveur, ni impression de la liste, ni PDF (CT-VIV-18).
- **Recoupement avec le freelance 1015 (R-RB-01)** : 1015 est RH_ADMIN (D-033) et peut donc lire tout le vivier, alors que c'est un prestataire. Le risque est **déjà accepté** par l'équipe et à citer dans le rapport. Le vivier l'aggrave (données de personnes sans lien avec une offre qu'il suit). Atténuations sans nouveau droit : accès tracé en refus seulement aujourd'hui ; **recommandation production** : journaliser l'ouverture des fiches vivier pour les comptes prestataires, et retirer 1015 de ce périmètre. Question Q-RGPD-VIV-02.
- **CV : adresse temporaire** : créée **par le serveur seulement après** contrôle de l'identité, du rôle, de la vue et de l'existence de la fiche non expirée ; l'adresse est construite à partir de l'identifiant de fiche, **jamais** d'un chemin reçu du navigateur ; durée courte (**60 secondes recommandées**) ; jamais enregistrée en base, ni dans le journal ; espace de stockage privé, sans lecture publique.

## 11. Contrôles CT-VIV-xx pour testeur-qa

| N° | Cas | Résultat attendu | Gravité |
|---|---|---|---|
| CT-VIV-01 | 1002 (rattaché à l'offre d'origine) appelle directement la liste du vivier | Refus, aucune donnée | Bloquante |
| CT-VIV-02 | 1094 (supérieur de 1002) : liste, fiche, CV | Refus identiques | Bloquante |
| CT-VIV-03 | 1004 : onglet, liste, fiche, ajout, retrait, réactivation par appel direct | Refus ; aucune fiche créée, modifiée ni supprimée | Bloquante |
| CT-VIV-04 | 1091 en vue manager, puis en vue collaborateur : liste, fiche, **compteurs** | Refus ; aucun nombre renvoyé | Bloquante |
| CT-VIV-05 | 1002 ouvre la page Recrutement | Onglet absent ; réponse du serveur sans trace du vivier | Majeure |
| CT-VIV-06 | Fiche candidat d'une carte vue par 1002 | Aucune mention « Dans le vivier » | Majeure |
| CT-VIV-07 | Ajout sans case ou sans mode | Refus, aucune fiche | Bloquante |
| CT-VIV-08 | Ajout avec une date de consentement dans la requête | Ignorée, date serveur | Majeure |
| CT-VIV-09 | Ajout d'une carte Intégrée, active, ou déjà au vivier (e-mail en majuscules) | Refus | Majeure |
| CT-VIV-10 | Champ « commentaire », « motif » ou « note » dans la requête d'ajout | Ignoré ou refusé ; réponse sans motif ni note | Majeure |
| CT-VIV-11 | Étiquette hors liste, 4 étiquettes, aucun domaine | Refus | Majeure |
| CT-VIV-12 | Réponse de la fiche vivier inspectée | Ni motif, ni commentaire, ni note, ni historique de la carte d'origine | Bloquante |
| CT-VIV-13 | Réponse de la liste inspectée | Ni e-mail ni téléphone | Majeure |
| CT-VIV-14 | Compétences contenant un mot interdit par RG-REC-17 | Même contrôle qu'à la carte | Mineure |
| CT-VIV-15 | Modifier nom ou e-mail d'une fiche par appel direct | Refus | Majeure |
| CT-VIV-16 | Réactivation : offre Brouillon, Pourvue, Annulée, doublon, fiche expirée | Refus | Majeure |
| CT-VIV-17 | Recherche, liste, offres, Kanban, Jules | Aucun score, pourcentage, tri par pertinence, suggestion, compteur de vivier par offre | Majeure |
| CT-VIV-18 | Recherche d'un bouton ou d'une adresse d'export (CSV, PDF, impression) | Aucun ; appel direct refusé | Majeure |
| CT-VIV-19 | CV : adresse temporaire demandée par 1002, 1004, 1091 en vue manager | Refus, aucune adresse | Bloquante |
| CT-VIV-20 | CV : adresse obtenue par 1091 puis fiche retirée | L'adresse ne fonctionne plus ; durée de vie courte | Majeure |
| CT-VIV-21 | Lien direct vers le fichier dans le stockage, sans adresse temporaire | Refus (espace privé) | Bloquante |
| CT-VIV-22 | Retrait par 1091 | Fiche et fichier propre à la fiche supprimés ; carte d'origine inchangée ; trace sans donnée personnelle | Bloquante |
| CT-VIV-23 | Journal, messages d'erreur et journaux techniques : recherche d'un nom, d'un e-mail, d'un extrait de CV | Aucun | Bloquante |
| CT-VIV-24 | Expiration (date de référence injectée au 19/12/2028, base de test) | Fiche et fichier supprimés ; contrôles de cohérence du §5.2 à 0 et égalité ; la veille, fiche encore lisible | Bloquante |
| CT-VIV-25 | Fiche expirée mais tâche planifiée en retard | Non affichée, non cherchable, non réactivable | Majeure |
| CT-VIV-26 | Réactivation puis refus puis purge de la fiche | Nouvelle carte avec son propre CV intact ; expiration inchangée | Majeure |
| CT-VIV-27 | Trace « accès refusé » après CT-VIV-01 | Auteur et action seulement, aucune donnée de personne | Mineure |
| CT-VIV-28 | Traces modifiables ou supprimables par appel direct | Refus | Majeure |

## 12. Non-conformités réelles et corrections

| N° | Gravité | Constat (une phrase) | Correction attendue |
|---|---|---|---|
| V-01 | **Majeure** | Le CV est partagé avec la carte d'origine : à la purge de la fiche, il reste dans le stockage et le critère de RG-VIV-11 ne peut pas être vérifié (contradiction avec RG-VIV-14 point 3). | Copie du CV propre à la fiche vivier, supprimée seule ; nouvelle carte de réactivation avec sa propre copie (§5.3). CT-VIV-22, 24, 26. |
| V-02 | **Majeure** | Le texte d'information (RG-VIV-04) ne dit pas que le dossier sera transmis au responsable de l'offre, et la réactivation crée une candidature sans que la personne ait confirmé son intérêt pour cette offre. | Ajouter la mention des destinataires (§3) ; ajouter dans RG-VIV-08 une case « La personne a confirmé son intérêt pour cette offre » obligatoire avant la création ; si elle retire son accord avec une carte « Nouveau », la carte est refusée avec un motif en liste fermée existant (à voir avec rh-metier). Question Q-RGPD-VIV-03. |
| V-03 | Mineure en démonstration, **Majeure en production** | La « date du consentement » est en réalité la date d'enregistrement, et le mode « Accord à l'entretien » est oral sans justificatif : le consentement est difficile à démontrer (art. 7 §1). | Libeller « Accord enregistré le JJ/MM/AAAA » ; en production, conserver le courriel ou l'écrit (durée = vie de la fiche) et retirer le mode oral ou le limiter à un écrit signé. |
| V-04 | Mineure | Rien ne dit que refuser de consentir est sans conséquence (liberté du consentement). | Phrase finale du texte du §3. |
| V-05 | Mineure | L'adresse temporaire du CV n'a pas de durée ni de règle de journalisation précisées. | 60 secondes, jamais en base ni dans le journal (§10). CT-VIV-20. |
| V-06 | Mineure | « Le lendemain de l'expiration » dépend d'un fuseau horaire et d'une tâche planifiée non précisés. | Jour de référence Europe/Paris, filtre à la lecture en plus de la purge planifiée (§5.2 points 5). CT-VIV-25. |

Non retenus comme non-conformités : le risque 1015 (déjà accepté, D-033, à citer), l'absence de journal de consultation (choix QRB-07, à rediscuter en production), les étiquettes de niveau (risque encadré par les mesures du §10).

## 13. Questions pour l'équipe (à consigner dans `docs/decisions.md`)

- **Q-RGPD-VIV-01 : preuve de l'expiration.** A (recommandé) : test automatisé à date injectée sur une base de test, plus retrait réel en démonstration. B : ajouter une commande de simulation de date en production (déconseillé : porte dérobée sur les données).
- **Q-RGPD-VIV-02 : freelance 1015.** A (recommandé en production) : journaliser l'ouverture des fiches vivier par les prestataires et exclure 1015 du vivier. B : statu quo D-033, risque cité dans le rapport (suffisant pour la démonstration).
- **Q-RGPD-VIV-03 : confirmation d'intérêt avant réactivation.** A (recommandé) : case obligatoire « La personne a confirmé son intérêt ». B : aucune case, texte d'information seul (moins protecteur).
- **Q-RGPD-VIV-04 : CV propre à la fiche.** A (recommandé) : copie dédiée. B : fichier partagé et suppression par comptage de références (plus complexe, plus difficile à tester).
