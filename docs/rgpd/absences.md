# Absences et congés : protection des données, droits et journalisation

> **Auteur** : agent rgpd-securite. **Créé le** 18/11/2026.
> **Statut** : **Proposée** (étape 2 du circuit, CLAUDE.md §7). Rien n'est validé tant que l'équipe n'a pas relu la spécification complète (règles de rh-metier, ce document, matrice, maquette d'ux-ui) et consigné son accord dans `docs/decisions.md`.
> **Sources** : CDC §5.1, §5.3, §5.4, §5.5, §11 ; décisions D-006, D-012, D-017, D-019, D-021, D-023, D-024, D-029 à D-033, D-035, D-036, D-038, D-041, D-042 (QS-03), D-044, D-046, D-047, D-048 ; règles `docs/regles/gta.md` (RG-GTA-50 à 87, toutes « Proposée », questions QA-01 à QA-16) ; `docs/regles/simplifications.md` (S-ABS-01 à 18) ; `docs/rgpd/audit-plan-refonte-jules.md` (RJ-02, CT-JUL-04, CT-JUL-05) ; RGPD art. 5, 6, 9, 25, 28, 30, 32 ; CNIL, référentiel « gestion du personnel ».
> **Document lié** : `docs/rgpd/matrice-droits.md`, partie 5 (droits ABS-01 à ABS-24, contournements CT-ABS-01 à 33) et partie 6 (tableau de bord, TB-01 à TB-06).
> **Données** : uniquement le fichier fictif `docs/donnees/collaborateurs.csv`.

---

## 1. L'essentiel en 10 points

1. **Chacun ne pose que ses propres absences.** L'identité vient de la session côté serveur. Un identifiant envoyé par le navigateur est ignoré (RG-GTA-65).
2. **Un seul valideur par demande**, calculé par le serveur à chaque affichage et à chaque action (RG-GTA-72). Les autres managers de la ligne hiérarchique (D-006) **voient** l'absence une fois validée, sous la forme « Absent(e) », mais **ne la valident pas**. Le DG 1094 ne valide donc pas la demande de 1004 : c'est 1002 qui la valide.
3. **Personne ne traite sa propre demande** (D-031), pas même en tant que délégataire. Le bouton est absent **et** le serveur refuse.
4. **Le navigateur n'envoie que ce que l'utilisateur choisit** : type, dates, demi-journées, commentaire, et pour une décision : la demande visée, l'action et le motif. **Tout le reste est calculé par le serveur** : durée, auteur, valideur, statut, soldes avant et après, date et heure, délégant.
5. **Freelances et stagiaires** : seul le type « Autre » est accepté par le serveur (D-019, D-021). Un CP ou une RTT envoyé par un appel direct est refusé, et rien n'est enregistré.
6. **« Maladie » est une donnée de santé** (RGPD art. 9). Notre position (partie 3) : seuls **l'intéressé** et les **RH_ADMIN** (désigné, délégataire, consultation du journal) la voient. Un manager ne reçoit **jamais** le mot « Maladie », ni à l'écran ni dans une réponse du serveur. Il voit « Absent(e) ».
7. **Vues d'équipe** (qui est absent, tableau de bord, calendrier, agenda, export) : **le type de l'absence est visible du manager de la ligne** (décision D-151 du 01/12/2026, qui remplace « Absent(e) » de D-042 QS-03 et D-044) ; **jamais** le commentaire, le motif de refus, la pièce jointe ni les champs médicaux. Stories, rappels et fichier agenda `.ics` : inchangés (nombres ou « Absent(e) » sans type). **Risque assumé par l'équipe** : la cause d'une absence est une donnée sensible (art. 9 RGPD) ; à citer dans le rapport final.
8. **Commentaire libre** : 255 caractères, affiché comme du texte, avec le rappel « N'indique aucune information médicale ». Nous recommandons de **supprimer le champ commentaire pour le type Maladie** (QR-26).
9. **Base de données** : aucune écriture directe n'est possible. Un manager ne lit **jamais** directement la table des absences (la règle d'accès en base filtre des lignes, pas des colonnes). Tout passe par des services du serveur qui retirent le type.
10. **Journal** : chaque changement de statut, chaque mouvement de solde et chaque délégation laissent une trace non modifiable : qui, quoi, quand, **pour le compte de qui**, ancienne et nouvelle valeur. Le journal est lisible par les RH_ADMIN seulement. Conservation proposée : 3 ans en production, aucune purge pendant le projet (QR-22).

---

## 2. Inventaire des données des absences

| Donnée | Sensibilité | Qui la voit | Où elle n'apparaît **jamais** |
|---|---|---|---|
| Identité du demandeur (nom, prénom) | Courante | Lui-même, son valideur, les managers de sa ligne (vues partagées), les RH_ADMIN | Vues d'un COLLABORATEUR autre que lui |
| Dates, demi-journées | Courante | Comme ci-dessus | — |
| Durée (jours ouvrés) | Courante | Lui-même, le valideur, les RH_ADMIN, et les managers de la ligne via l'indicateur « jours d'absence du mois » (tous types confondus) | — |
| **Type CP, RTT, Absence non rémunérée, Autre** | Personnelle. L'« Absence non rémunérée » touche indirectement à la rémunération | Lui-même, **son valideur** (liste « Demandes à valider », décisions qu'il a prises), les RH_ADMIN | Vues partagées, historique vu par un manager non valideur (QR-20) |
| **Type « Maladie »** | **Donnée de santé (art. 9)** | Lui-même ; les RH_ADMIN actifs (QR-19), le RH_ADMIN désigné ou son délégataire traitant la demande | **Toute** réponse du serveur destinée à un MANAGER (y compris son valideur habituel), toutes les vues partagées, les fichiers `.ics`, les journaux techniques |
| Commentaire | **Potentiellement de santé** (« rendez-vous chez le cardiologue ») | Lui-même, son valideur (sauf Maladie), les RH_ADMIN | Vues partagées, journal, fichiers `.ics`, journaux techniques |
| Motif de refus, motif d'annulation par le RH | Personnelle (le motif d'annulation peut révéler une maladie : « Arrêt maladie pendant les congés », RG-GTA-78) | Lui-même, l'auteur de la décision, les RH_ADMIN. **Le motif d'annulation RH n'est pas montré au manager**, qui voit seulement « Annulée » | Vues partagées |
| Soldes CP et RTT | Personnelle | Lui-même, son valideur (au moment de valider), les managers de sa ligne (D-017, fiche), les RH_ADMIN ; moyenne d'équipe (§5.4) | Vues partagées « Absent(e) », stories, rappels |
| Valideur, délégant, délégataire | Organisationnelle | Le demandeur voit le nom de la personne qui a décidé. Les RH_ADMIN voient tout | Vues partagées |
| Journal des absences | Personnelle (contient le type) | RH_ADMIN seulement | Tous les autres rôles |
| Brouillon | Personnelle | **L'auteur seul** (RG-GTA-65) | Valideur, managers, RH_ADMIN |

**Justificatif d'arrêt** : il n'est **pas reçu** par l'application, qui ne propose aucun dépôt de fichier (QA-06, option A, que nous approuvons). Aucun document de santé n'est donc stocké. C'est la meilleure protection possible, à un coût nul.

---

## 3. Donnée de santé : position sur QA-05 et Q-06

### 3.1 Position

Nous **soutenons l'option B de QA-05**, qui répond aussi à Q-06 :

- Une demande « Maladie » est **prise en compte par le RH_ADMIN désigné pour le code service** du collaborateur (RG-GTA-73), ou par son délégataire (RG-GTA-80). Elle n'est **jamais** refusée (RG-GTA-61).
- **Le manager ne voit jamais le type « Maladie »**, ni dans sa liste « Demandes à valider » (la demande n'y figure pas du tout), ni dans les vues partagées, ni dans l'historique d'un membre de sa ligne. Il voit « Absent(e) » avec les dates, une fois l'absence prise en compte.

**Pourquoi** :
- **Minimisation (art. 5.1.c)** : pour organiser le travail, le manager a besoin de savoir que la personne est absente et jusqu'à quand. Il n'a pas besoin d'en connaître la raison. La CNIL considère que l'employeur ne doit traiter que les informations strictement nécessaires sur les arrêts de travail, et que le motif médical n'a pas à être connu de la hiérarchie.
- **Données de santé (art. 9)** : elles sont interdites par principe. L'exception applicable ici est l'art. 9.2.b (obligations de l'employeur en droit du travail et de la sécurité sociale). Elle couvre la **gestion RH** de l'arrêt, pas sa diffusion au manager.
- **Cohérence** : cette position prolonge D-042 (QS-03) et D-044, qui affichent déjà « Absent(e) » partout.
- **Argument de soutenance** : c'est un choix de protection des données visible et facile à démontrer.

**Écart au CDC §5.3** (« MANAGER valide ou refuse ») : il faut l'écrire dans le README et dans le rapport (S-ABS-08), et l'équipe doit le valider.

### 3.2 « Pas dans la réponse du serveur », concrètement

Masquer le mot à l'écran **ne suffit pas**. Un manager qui ouvre les outils de développement du navigateur verrait les données reçues. Le développeur doit donc garantir que :

1. Les services qui alimentent un écran de manager (tableau de bord, qui est absent, calendrier, stories, rappels, fiche et historique d'un membre de la ligne, compteurs) renvoient un **libellé déjà transformé** (« Absent(e) ») **sans** champ « type », sans code caché (`type: 3`) et sans couleur ou icône propre à la maladie.
2. **Aucun indice indirect** : pas de couleur ou d'icône différente selon le type dans les vues partagées, pas de compteur « dont maladie », pas de tri ni de filtre par type pour un manager.
3. Le manager ne lit **jamais directement** la table des absences (partie 5). Une règle d'accès en base autorise ou refuse des **lignes** entières. Elle ne sait pas cacher une **colonne** comme « type ».
4. Les éventuelles **vues de base de données** utilisées pour les écrans partagés ne contiennent **pas** la colonne « type ». Elles doivent appliquer les droits de la personne connectée et non ceux de leur créateur (voir partie 5, point « vues »).
5. La **diffusion en temps réel** de Supabase (*Realtime*), si elle est utilisée, ne doit pas transmettre la table des absences à un manager.
6. Les **messages d'erreur** ne révèlent rien. Un manager qui tente de valider une Maladie reçoit le message neutre « Oups, cette page n'est pas pour toi. », pas « Un arrêt maladie ne peut pas être refusé ».
7. Les **journaux techniques** (Vercel, Supabase) ne contiennent ni type, ni commentaire (P-10).

### 3.3 Ce que voit le manager dans l'historique d'un membre de sa ligne (RG-GTA-84)

**Recommandation (QR-20, option A)** :

| Élément | Manager de la ligne (y compris le valideur) | Intéressé | RH_ADMIN |
|---|---|---|---|
| Absences « Validée » des 12 derniers mois et à venir | Oui, libellé **« Absent(e) »**, dates, demi-journées, durée | Oui, avec le type | Oui, avec le type |
| Type (CP, RTT, Maladie…) | **Oui** depuis D-151 (01/12/2026, vues d'équipe de sa ligne, jamais la pièce jointe) | Oui | Oui |
| Demandes « En attente », « Refusée », « Annulée » | **Non**, sauf dans sa propre liste « Demandes à valider » et dans « Mes décisions » s'il en est le valideur | Oui | Oui |
| Commentaire, motif de refus, motif d'annulation RH | **Non** | Oui | Oui |
| Soldes CP et RTT | Oui (D-017, fiche) | Oui | Oui |

**Pourquoi « Absent(e) » pour tous les types, et pas « tous sauf Maladie »** : si l'historique affiche « CP », « RTT » et parfois seulement « Absent(e) », le manager **devine** que ces dernières lignes sont des maladies. C'est la même logique que pour l'agenda (audit de la refonte, partie agenda : « pas de types partiels qui permettraient de deviner »).

Le **valideur** retrouve le type des demandes **qu'il a lui-même traitées** dans un écran séparé « Mes décisions » : il les connaît déjà, puisqu'il les a validées ou refusées. Une Maladie n'y figure jamais (option B).

**Limite assumée** : un manager attentif peut supposer qu'une absence qu'il n'a pas validée est une maladie, ou une indisponibilité de freelance, ou une absence traitée par un autre valideur. Cette déduction ne vient pas de l'application, et on ne peut pas l'empêcher totalement. Nous la citerons dans le rapport.

### 3.4 Le commentaire libre

**Risque** : le commentaire est l'endroit où un collaborateur écrit le plus naturellement une information de santé (« opération du genou », « enfant hospitalisé »). Il remonte alors au valideur.

**Mesures recommandées** :
1. Sous le champ, ce rappel permanent (RG-GTA-70, tutoiement D-042) : « Facultatif. N'écris aucune information médicale. »
2. **Pour le type Maladie : pas de champ commentaire du tout (QR-26, option B recommandée).** Il n'y a rien d'utile à commenter sur un arrêt : le justificatif part au RH hors application. Le message de RG-GTA-62 reste affiché à l'envoi.
3. Le commentaire **n'apparaît jamais** dans les vues partagées, le journal, les fichiers `.ics` ni les journaux techniques.
4. Le commentaire est **affiché comme du texte** (P-09) : `<script>` s'affiche tel quel.
5. Il est **supprimé avec l'absence** à la fin de la durée de conservation (partie 7).
6. Même rappel pour le commentaire du **motif de refus « Autre motif »** et pour le **motif d'annulation par le RH** : « N'écris aucune information médicale. » Le motif d'annulation RH n'est visible que de l'intéressé et des RH_ADMIN.

---

## 4. Calculs faits par le serveur (jamais pris du navigateur)

| Valeur | Calculée par le serveur à partir de | Si le navigateur envoie une valeur |
|---|---|---|
| Demandeur (`id_collaborateur`) | La session (P-03) | Ignorée. La demande est créée pour la personne connectée, jamais pour l'identifiant reçu (CT-ABS-06) |
| Durée en jours ouvrés | Dates, demi-journées, calendrier des fériés (RG-GTA-55) ; recalculée à la validation | Ignorée (CT-ABS-05) |
| Types autorisés | `type_contrat` relu en base (RG-GTA-60) | Un type non autorisé est refusé, et rien n'est enregistré (CT-ABS-04) |
| Statut à la création | « Brouillon » ou « En attente » selon le bouton, « Validée » seulement pour l'indisponibilité d'un freelance (RG-GTA-64) | Un statut « Validée » envoyé est ignoré ou refusé (CT-ABS-07) |
| Valideur | RG-GTA-72 et 73, recalculé **à chaque action** (RG-GTA-81) | Jamais lu dans la requête (CT-ABS-08) |
| Droit d'agir en délégataire | Délégation en vigueur à la date du jour, délégataire RH_ADMIN actif relu en base (RG-GTA-80) | — |
| Soldes avant et après, durée décomptée | Base, dans la **même opération** que le changement de statut | Ignorés |
| Auteur, date et heure de chaque action | Session et horloge du serveur | Ignorés |
| Rôle et statut actif | Base, à chaque demande (P-02) | Jamais lus dans les « métadonnées utilisateur » |

**Opérations « tout ou rien »** : valider, c'est changer le statut, déduire le solde et écrire la trace **en une seule fois**. Si deux personnes agissent en même temps (désigné et délégataire, double clic), **une seule** action réussit et le solde n'est déduit qu'une fois (RG-GTA-75).

**Identifiants de demande** : nous recommandons des identifiants **non prévisibles** (pas 1, 2, 3…). Un essai d'identifiants au hasard ne doit rien révéler (P-07).

---

## 5. Règles d'accès en base (RLS) : ce que le développeur doit obtenir

Avec Supabase, la base est joignable directement depuis Internet avec la clé publique (matrice, « Deux barrières »). Pour les absences :

| Table (noms indicatifs) | Lecture directe | Écriture directe |
|---|---|---|
| Demandes d'absence | **L'intéressé** : ses propres lignes, brouillons compris. **RH_ADMIN actif** : toutes les lignes sauf les brouillons des autres. **MANAGER (en tant que manager) : aucune**. Il ne lit que ses propres lignes, comme tout collaborateur | **Personne.** Création, envoi, validation, refus, annulation passent par les services du serveur, qui appliquent les contrôles puis écrivent |
| Soldes | L'intéressé (les siens), RH_ADMIN. Managers : via le serveur seulement | **Personne** |
| Délégations | RH_ADMIN actifs | **Personne** (service serveur réservé au désigné) |
| Journal des absences | RH_ADMIN actifs | **Personne**. Ajout par le serveur seulement ; ni modification ni suppression, même par un RH_ADMIN |
| Table « code service → RH_ADMIN désigné » | Utilisateurs connectés (noms seulement) ou serveur seul | **Personne** (table fixe, S-ABS-15) |
| Jours fériés | Utilisateurs connectés | **Personne** |

**Points techniques à vérifier à l'audit** (expliqués simplement) :
- **Vues de base de données** : dans Supabase, une « vue » (requête enregistrée) applique par défaut les droits de **celui qui l'a créée**, c'est-à-dire tous les droits. Une vue des absences mal réglée rendrait la table lisible par tous. Il faut soit ne pas exposer de vue, soit la régler pour qu'elle applique les droits de la personne connectée (option *security_invoker*).
- **Fonctions de base de données** utilisées pour valider ou annuler : si elles s'exécutent avec des droits élevés, elles doivent **d'abord** vérifier l'identité, le rôle et le statut de la personne connectée.
- **Clé de service** : uniquement sur le serveur, après vérification du rôle (P-06).
- **Diffusion en temps réel** : désactivée sur ces tables, ou soumise aux mêmes règles.

---

## 6. Journalisation des absences (RG-GTA-83)

### 6.1 Ce qui est tracé

| Événement | Contenu de la trace |
|---|---|
| Envoi d'une demande (Brouillon → En attente) | Demande, demandeur, type, dates, demi-journées, durée calculée, date et heure. Le **commentaire n'est pas copié** dans le journal |
| Indisponibilité d'un freelance (→ Validée directement) | Idem, auteur « Système (indisponibilité déclarée) » |
| Validation, prise en compte | Auteur (session), **« pour le compte de 10xx »** si délégation, avec la période de délégation ; ancien → nouveau statut ; durée décomptée ; solde avant → après (CP, RTT) |
| Refus | Auteur, pour le compte de, motif (liste), présence d'un commentaire (« oui/non » ; le texte reste dans la demande) |
| Annulation par l'auteur | Auteur, ancien statut, recrédit (solde avant → après) |
| Annulation par un RH_ADMIN | Auteur RH_ADMIN, motif, recrédit |
| Annulation automatique (personne devenue inactive, RG-GTA-82) | Auteur « Système », motif « Contrat échu le JJ/MM/AAAA » |
| Changement de valideur (RG-GTA-81) | Recommandé : « valideur recalculé : 1002 → 1016 (réimport n° X) ». Ce n'est pas un changement de statut, mais cela explique qui pouvait agir |
| Création, révocation, fin d'une délégation | Désigné (délégant), délégataire, dates, auteur, date et heure |
| **Tentative refusée** (auto-validation, valideur incorrect, refus d'une Maladie, type interdit, annulation par un manager) | **Recommandé** : auteur, action tentée, demande visée, raison du refus. Utile pour la recette et pour repérer un abus |

Règles communes : auteur = session (P-03), date et heure = serveur, trace écrite **dans la même opération** que l'action, **aucune modification ni suppression** possible.

### 6.2 Qui lit le journal

- **RH_ADMIN actifs** : le journal complet, y compris le type Maladie (QR-19).
- **L'intéressé** : l'historique de **ses** demandes (dates, statuts, décideur, motif de refus), pas le journal technique.
- **Valideur** : ses propres décisions (« Mes décisions »), sans les Maladies.
- **Personne d'autre.**

### 6.3 Durée de conservation (QR-22)

| Donnée | Pendant le projet | En production (proposition) |
|---|---|---|
| Demandes d'absence (tous types) et leurs commentaires | Aucune purge (comme D-033, D-038) | **3 ans après la date de fin de l'absence**, puis suppression. Justification : les congés payés ont un effet sur la rémunération, et l'action en paiement des salaires se prescrit par 3 ans (C. trav., art. L3245-1, **à vérifier sur Légifrance**). L'historique affiché reste limité à 12 mois (RG-GTA-84) |
| Type « Maladie » | Aucune purge | Même durée, mais le type n'est lisible que par les RH_ADMIN. En production, il faut consulter le référentiel CNIL « gestion du personnel » et éventuellement une durée plus courte pour le type, remplacé par « Absent(e) » au-delà |
| Journal des absences | Aucune purge | **3 ans** après l'événement, aligné sur les demandes. Les traces de l'import restent à 1 an (D-033) : elles ne servent pas au même usage |
| Brouillons | Aucune purge | Supprimés automatiquement **3 mois** après leur date de fin s'ils n'ont jamais été envoyés |
| Délégations | Aucune purge | 3 ans après leur fin (avec le journal) |
| Personne sortie | — | Ses absences suivent la règle ci-dessus. Son compte est désactivé dès le départ (D-024) |

Ces durées sont des **propositions** à faire valider par l'équipe, puis à reprendre dans la section RGPD du rapport final.

---

## 7. Base légale (pour la section RGPD du rapport final)

| Traitement | Base légale |
|---|---|
| Gestion des congés et absences, soldes | Exécution du contrat de travail (art. 6.1.b) et obligations légales de l'employeur en matière de congés (art. 6.1.c) |
| Type « Maladie » | Art. 9.2.b : obligations de l'employeur en droit du travail et de la sécurité sociale, avec l'accès limité au RH |
| Journal des actions | Intérêt légitime (art. 6.1.f) : preuve des décisions et sécurité (art. 32) |
| Freelances | Pas de contrat de travail : l'indisponibilité déclarée relève de l'exécution du contrat de prestation. Pas de décision de type employeur (QA-09) |

---

## 8. Risques à signaler (rapport final et soutenance)

| N° | Risque | Gravité | Ce que nous proposons |
|---|---|---|---|
| R-ABS-01 | **1096 (freelance, MANAGER) est le valideur de 1099 (CDI, ACHAT).** Un prestataire extérieur qui autorise ou refuse les congés d'un salarié exerce un pouvoir de l'employeur. Il accède aussi aux données personnelles d'un salarié (soldes, types d'absence) sans que le contrat de prestation encadre cet accès (RGPD art. 28). | Majeure (organisationnelle, fichier fictif) | **QR-25** : garder pour le projet (fichier fictif, cohérent avec D-033) et **signaler** dans le rapport. L'alternative (faire traiter 1099 par le désigné ACHAT, 1095) modifierait RG-GTA-72 : c'est une question pour rh-metier et l'équipe |
| R-ABS-02 | **1015 (freelance, RH_ADMIN)** : exclu de la table des désignés et de la délégation (QA-10, QA-11, option A), mais en tant que RH_ADMIN il **lit tous les types Maladie** et le journal, et peut **annuler** toute absence validée (RG-GTA-78). | Majeure (fichier fictif ; D-033 a maintenu ses droits) | Signaler dans le rapport. L'exclure aussi du **repli** de QA-12 (QR-24). Pas de nouvelle restriction sans décision de l'équipe |
| R-ABS-03 | **Les RH_ADMIN du fichier sont des PDG (1091, 1093, 1095) et des DSI (1014, 1015)** : ce sont eux qui verront les arrêts maladie. En production, ce rôle doit être tenu par des personnes du service RH, soumises à une obligation de confidentialité. | Mineure (fichier fictif) | À citer dans le rapport final (mesures en production) |
| R-ABS-04 | **Commentaire libre** porteur de données de santé | Majeure | Rappel permanent, pas de commentaire pour la Maladie (QR-26), jamais dans les vues partagées |
| R-ABS-05 | **Déduction** : un manager peut supposer qu'une absence qu'il n'a pas validée est une maladie | Mineure | « Absent(e) » pour tous les types (QR-20). Limite assumée, citée dans le rapport |
| R-ABS-06 | **Messages qui révèlent l'existence d'une demande** : « Tu n'es pas le valideur de cette demande » (RG-GTA-72) envoyé à 1094, qui ne voit pas la demande en attente de 1004 | Mineure | **QR-23** : message neutre « Oups, cette page n'est pas pour toi. » pour toute personne qui ne voit pas la demande. « Tu n'es plus le valideur de cette demande » est réservé à l'ancien valideur (RG-GTA-81) |
| R-ABS-07 | **1021 (alternant, MANAGER)** valide les absences de l'équipe IT dont il est le manager. Ce n'est pas un problème de données, mais c'est une curiosité du fichier. | Mineure | Simple mention dans le rapport, aucun changement |
| R-ABS-08 | **Table lue directement** par un manager (le type deviendrait visible) ou **vue de base** mal réglée | Bloquante si elle se produit | Partie 5 ; contrôlé à l'audit et par CT-ABS-15 à 18 |

---

## 9. Positions de rgpd-securite sur les questions de rh-metier

| Question | Position | Raison (données ou droits) |
|---|---|---|
| QA-05 / Q-06 | **B** | Partie 3 |
| QA-06 | **A** (aucun fichier) | Aucun document de santé stocké |
| QA-08 | **A** (un MANAGER n'annule jamais une absence validée ; le RH annule avec motif) | Séparation des tâches, trace |
| QA-09 | **A** (indisponibilité déclarée, sans validation) | Le manager ne prend aucune décision sur le prestataire ; le type n'est pas exposé |
| QA-10 | **A** (table croisée) | Aucune demande ne revient à son auteur ; 1015 exclu |
| QA-11 | **A** (1015 exclu de la délégation) | D-033 |
| QA-12 | **A, sans 1015** (QR-24) | Continuité sans élargir les accès du freelance |
| QA-13 | **A** (pas de délégation pour les managers) | Moins de personnes ayant accès aux types d'absence |
| QA-14 | **A** (liste courte + commentaire), avec le rappel « aucune information médicale » | Moins de texte libre |
| Autres (QA-01 à 04, 07, 15, 16) | Pas d'impact sur les données personnelles. Nous suivons la recommandation de rh-metier | — |

---

## 10. Questions pour l'équipe (avec notre recommandation)

| N° | Question | Options | Recommandation |
|---|---|---|---|
| **QR-18** | Q-06 / QA-05 : qui prend en compte une Maladie, et le manager voit-il le type ? | A. Le valideur unique, qui voit « Maladie » ; B. Le RH_ADMIN désigné du service (ou son délégataire), le manager ne voit que « Absent(e) » | **B** (partie 3) |
| **QR-19** | Quels RH_ADMIN voient le type « Maladie » ? | A. Tous les RH_ADMIN actifs (CDC §5.1 « toutes les saisies », journal RG-GTA-83, annulation RG-GTA-78) ; B. Seulement le désigné du service et son délégataire | **A** pour le projet : une règle simple par rôle, cohérente avec le journal et l'annulation. En production, réserver le rôle à des personnes RH (R-ABS-03) |
| **QR-20** | Historique d'un membre de sa ligne vu par un manager | A. « Absent(e) » pour tous les types, absences validées seulement, sans commentaire ni motif ; le valideur retrouve les types qu'il a traités dans « Mes décisions » ; B. Type affiché sauf Maladie ; C. Pas d'historique pour le manager | **A** (B permet de deviner les maladies ; C contredit le besoin de pilotage de D-006) |
| **QR-21** | Un COLLABORATEUR voit-il « qui est absent » dans son équipe ? | A. Non (CDC §5.1 : sa propre fiche uniquement) ; B. Oui, « Absent(e) » pour les collègues ayant le même manager | **A**. B serait une extension du §5.1, à décider explicitement |
| **QR-22** | Durées de conservation des absences en production | A. Demandes et journal 3 ans après la fin de l'absence, brouillons non envoyés 3 mois, aucune purge pendant le projet ; B. 1 an comme les traces de l'import | **A** (1 an est plus court que l'historique de 12 mois plus les litiges de congés). Article à vérifier sur Légifrance |
| **QR-23** | Message de refus envoyé à quelqu'un qui ne voit pas la demande (1094 sur la demande de 1004) | A. Message neutre « Oups, cette page n'est pas pour toi. » ; B. « Tu n'es pas le valideur de cette demande. » (texte de RG-GTA-72) | **A** (P-07) ; à répercuter par rh-metier dans RG-GTA-72 |
| **QR-24** | 1015 (freelance RH_ADMIN) dans le repli de QA-12 | A. Exclu, comme pour la délégation ; B. Inclus | **A** |
| **QR-25** | 1096 (freelance MANAGER) valideur de 1099 | A. Garder et signaler dans le rapport ; B. Faire traiter les salariés d'un manager freelance par le RH_ADMIN désigné (modifie RG-GTA-72) | **A** pour le projet, avec le risque cité. B est plus juste juridiquement, mais c'est une nouvelle règle à demander à rh-metier |
| **QR-26** | Champ commentaire pour le type Maladie | A. Gardé, avec le rappel ; B. Supprimé pour ce type | **B** |

---

## 11. Consignes pour ux-ui

1. **Aucun type d'absence dans les vues partagées** : stories, rappels, « Qui est absent », tableau de bord, calendrier, `.ics`. Le libellé est « Absent(e) », avec la **même couleur et la même icône pour tous les types**.
2. **Liste « Demandes à valider » d'un manager** : jamais de Maladie (option B). Celle d'un RH_ADMIN désigné peut afficher « Maladie » avec le bouton « Prendre en compte » **sans** « Refuser ».
3. **Historique d'un membre de la ligne (fiche vue par un manager)** : « Absent(e) », dates, durée ; ni type, ni commentaire, ni motif. Écran séparé « Mes décisions » pour le valideur.
4. **Formulaire** : rappel « Facultatif. N'écris aucune information médicale. » sous le commentaire ; **pas de champ commentaire pour Maladie** (si QR-26 B) ; message de RG-GTA-62 à l'envoi. Freelances et stagiaires : seul « Autre » est proposé.
5. **Aucun champ caché** dans les formulaires pour l'identifiant du collaborateur, la durée, le valideur ou le statut : ces valeurs viennent du serveur (l'aperçu de la durée est un simple affichage).
6. **Messages de refus d'accès** : « Oups, cette page n'est pas pour toi. » (D-042), sans dire si la demande existe (QR-23).
7. **Délégation** : écran réservé au RH_ADMIN désigné. Seuls les RH_ADMIN actifs (sauf 1015, et sauf lui-même) apparaissent dans la liste des délégataires. Les dates de début et de fin sont obligatoires, avec un bouton « Révoquer ». Les listes portent la mention « par délégation de [nom] ».
8. **Motifs de refus et d'annulation** : même rappel « aucune information médicale ». Le motif d'annulation RH n'est pas montré au manager.
9. **Téléphone (D-035)** : mêmes écrans, mêmes services. Les réponses rapides des rappels (« Voir les demandes ») ne valident jamais (CT-JUL-06). Pas de type d'absence dans les notifications ni dans le titre de l'onglet.
10. **Rien de sensible dans les adresses** (pas d'adresse `/absences/maladie/...`, pas de type dans les paramètres).

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création (étape 2 des absences) : inventaire, position sur QA-05 / Q-06, calculs côté serveur, règles d'accès en base, journalisation et conservation, risques, positions sur QA-xx, questions QR-18 à QR-26, consignes ux-ui. Statut « Proposée ». | agent rgpd-securite |

## 12. Retours de recette GTA du 01/12/2026 (RG-GTA-160 à 167) : droits, données sensibles, journalisation

> **Statut : proposé, non validé** (questions QGR-05, 08, 09, 10 de `docs/regles/gta.md` section I). Rien n'est codé. Les positions ci-dessous guident le développement une fois les règles validées.

> **Mise à jour du 01/12/2026 (D-151, décision de l'équipe)** : le **manager voit le type** de toute absence, Maladie comprise ; seules la **pièce jointe** et les **champs médicaux** (RG-GTA-165) restent au RH. Le masquage et le circuit RH des 4 types sensibles décrits en §12.1 sont **abandonnés**, sauf Maladie et Accident du travail, qui restent pris en compte par le RH. **Risque assumé par l'équipe** : la cause (santé, mandat syndical) devient visible du manager ; à citer dans le rapport final. **Nouveau traitement** : fichiers d'arrêts, stockage à accès restreint (voir §12.8).

### 12.1 Constat important : le valideur voit ce qu'il valide (version initiale, remplacée par la décision ci-dessus)

Aujourd'hui une Maladie **n'arrive jamais** au manager : elle va au RH désigné (RG-GTA-61, `services.ts`, filtre « jamais une Maladie pour un manager »). RG-GTA-164 propose que le manager voie « Absent(e) » pour 4 types sensibles. Ce n'est **pas suffisant** : si ces demandes arrivent au manager pour validation, il lit le type dans « Demandes à valider ».

**Position (à valider, QGR-05)** : les **4 types sensibles** (Accident du travail / de trajet, Deuil d'un enfant, Congé de proche aidant, Heures syndicales) suivent **le circuit de la Maladie** : demande envoyée au **RH désigné**, jamais au manager, qui ne voit que « Absent(e) » dans les vues partagées. Les 6 autres nouveaux types (naissance ou adoption, paternité, événement familial, journée école, révision, réserve) suivent le circuit des CP (le manager valide et voit le type).
*Pourquoi* : art. 9 RGPD (santé, appartenance syndicale) ; **les heures syndicales sont un motif protégé** (discrimination syndicale, C. trav. L2141-5) ; le manager n'a pas besoin de connaître la cause pour planifier une absence.
*Résiduel* : le manager peut déduire un motif par élimination (R-ABS-05, déjà cité).

### 12.2 Inventaire des nouvelles données

| Donnée | Catégorie | Qui la voit | Conservation / minimisation |
|---|---|---|---|
| Type d'absence sensible (4 types) | **Sensible** (santé, syndical) | La personne, le RH désigné et son délégataire ; **jamais** le manager | Comme les absences (RG-GTA-83) ; jamais dans une notification, un export ou un message destiné au manager |
| Prolongation, date d'effet, sortie autorisée (Maladie, RG-GTA-165) | **Santé** | La personne, le RH désigné | Colonnes dédiées, jamais dans les vues partagées ni les exports ; pas de commentaire libre sur une Maladie (QR-26) |
| Marque « Justificatif reçu » (RG-GTA-166) | Santé indirecte | RH désigné | Booléen et date seulement, **aucune pièce jointe stockée** (minimisation) |
| Vue calendrier, date du solde (RG-GTA-160, 161) | Aucune nouvelle donnée | La personne, ses données seulement | Calcul à l'affichage, rien de stocké |
| Régularisation dans le passé par le RH (RG-GTA-167) | Donnée RH existante | RH désigné ; la personne voit le résultat | Trace obligatoire (voir 12.4) |

### 12.3 Droits proposés (contrôle serveur)

| Règle | RH_ADMIN | MANAGER | COLLABORATEUR | Contrôle serveur attendu |
|---|---|---|---|---|
| RG-GTA-160, 161 | ses données | ses données (sa vue Collaborateur) | ses données | L'identité vient de la session ; aucun identifiant de personne dans la requête ; `date` contrôlée (bornes) |
| RG-GTA-162, 163 | — | — | types selon son **contrat** | `typesAutorises(contrat)` recalculé sur le serveur ; un type interdit (ex. Journée école pour un CDI, 1004) refusé même par appel direct |
| RG-GTA-164 | voit le type | **jamais** le type ni la demande des 4 types sensibles | voit le sien | Filtre comme `voitLaMaladie` étendu aux 4 types : liste « Demandes à valider », planning, calendrier d'équipe, tableau de bord, exports, assistant, recherche |
| RG-GTA-165 | lit | **aucun accès** | saisit les siens | Colonnes absentes de toute réponse destinée au manager (RLS + serveur) |
| RG-GTA-166 | marque « reçu » et reçoit le rappel | **aucun rappel** | message existant | Le rappel est calculé pour le seul RH désigné ; rien dans l'accueil du manager |
| RG-GTA-167 | régularise | non | non | Rôle relu en base ; refus (403 / « accès refusé ») pour un autre rôle ; limite de N années contrôlée sur le serveur |

### 12.4 Journalisation (qui, quoi, quand, ancienne et nouvelle valeur)

- **Régularisation dans le passé (RG-GTA-167)** : une ligne de `journal_absences` par régularisation avec l'auteur (RH), la personne concernée, le type, la période, le **motif obligatoire**, l'ancien et le nouveau solde.
- **Marque « Justificatif reçu »** : auteur, date, demande concernée.
- **Lecture d'une donnée de santé par le RH** : pas de trace de lecture (cohérent avec l'existant), à confirmer par l'équipe.
- Le journal reste immuable (trigger existant).

### 12.5 Contournements à faire tester (qa-e2e)

1. 1002 (manager de 1004) appelle directement la liste « Demandes à valider » après une demande « Heures syndicales » de 1004 : **absente**, et le mot « syndicales » n'apparaît dans aucune réponse.
2. 1002 ouvre le planning de son équipe : il lit « Absent(e) » pour la période.
3. 1004 (CDI) forge un envoi de type « Journée école » : refusé.
4. 1004 appelle l'action de régularisation RG-GTA-167 : refusé.
5. 1002 ouvre l'accueil le lendemain de 48 h après une Maladie de 1004 : **aucune ligne** « Arrêt à vérifier ».
6. Export des absences ou assistant Jules interrogé par 1002 : aucun des 4 types sensibles ni des champs de RG-GTA-165.

### 12.6 Risques

| Risque | Niveau | Mesure |
|---|---|---|
| Déduction d'un motif par élimination (vue partagée) | Moyen | Déjà signalé (R-ABS-05) ; rapport final |
| Types sensibles envoyés par erreur au manager | **Majeur** si oublié | Test E2E du §12.5 ; liste des types sensibles **dans `regles.ts` uniquement** (une source de vérité) |
| Pièce jointe médicale stockée | Évité | Aucune pièce jointe (RG-GTA-166 option A) |
| Régularisation sans trace | Majeur | Motif obligatoire et ligne de journal ; test E2E |

### 12.7 Questions pour l'équipe

| N° | Question | Recommandation |
|---|---|---|
| QGR-05 (précisée) | Les 4 types sensibles suivent-ils le circuit de la Maladie (envoi au RH, jamais au manager) ? | **Oui** |
| QGR-11 | Heures syndicales : le RH seul valide, ou le manager est informé du seul fait de l'absence ? | RH seul valide ; le manager voit « Absent(e) » |
| QGR-12 | Journaliser la lecture d'une donnée de santé par le RH ? | Non (cohérent avec l'existant) ; à noter comme limite |

### 12.8 Pièce jointe d'arrêt maladie (RG-GTA-166, D-151)

| Point | Position de rgpd-securite (proposée) |
|---|---|
| Donnée | Document de santé (art. 9 RGPD) |
| Stockage | Espace de fichiers privé (Supabase Storage), **jamais public**, chemin non devinable, aucune URL permanente ; lecture par lien signé de courte durée, délivré par le serveur au RH désigné et à la personne |
| Accès | RH désigné et délégataire (lecture, vérification) ; la personne (dépôt et lecture du sien) ; **aucun accès manager**, ni par l'URL, ni par l'API, ni par export |
| Contrôles du dépôt | Formats PDF, JPEG, PNG ; taille maximale (hypothèse 5 Mo) ; nom de fichier remplacé par un identifiant ; pas d'exécution |
| Conservation | **2 ans après le départ du collaborateur** (proposition de l'équipe, D-169, RG-GTA-169) : suppression automatique du fichier et des trois champs par une tâche planifiée quotidienne ; la demande d'absence est conservée. Sans date de fin de contrat : pas de suppression. **Avis de rh-metier** : durée défendable comme plafond de fin de relation, mais longue pendant la présence du salarié (option B : plafond de X ans après la fin de l'arrêt, non codée). Le référentiel CNIL RH (avril 2026) n'a pas pu être lu : aucune durée officielle citée. Donnée de santé (art. 9) : demander le **volet destiné à l'employeur**, sans motif médical |
| Journalisation | Dépôt, lecture par le RH, vérification, suppression : auteur, date, demande (sans contenu) |
| Contournements à tester | 1002 (manager de 1004) demande l'URL du fichier : refusé ; 1004 demande le fichier d'un autre : refusé ; lien signé expiré : refusé ; fichier d'un format interdit : refusé |

## Retours Marie-Lou du 14/12/2026 (RG-GTA-181 à 186)
- **Justificatif d'arrêt à la saisie** (RG-GTA-181) : même service et même espace privé que RG-GTA-166 ; lisible du seul RH désigné, jamais du manager.
- **Relance du valideur** (RG-GTA-183) : un nombre seul dans « À faire », sans nom ni type ; jamais pour un arrêt maladie.
- **Panneau de demande** (RG-GTA-185) : ne renvoie que ses propres demandes ; identité, durée, valideur et statut recalculés sur le serveur.
- **Régularisations RH** (RG-GTA-186) : table `regularisations_rh`, RLS activée sans politique, lecture et écriture par le serveur après contrôle RH_ADMIN en vue RH ; motif libre sans donnée médicale ; trace de l'auteur.
