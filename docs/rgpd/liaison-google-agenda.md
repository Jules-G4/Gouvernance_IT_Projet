# Liaison Google Agenda : avis RGPD

> **Auteur** : agent rgpd-securite — **Date** : 18/11/2026 — **Statut** : avis sur le niveau 1 (`.ics`), retenu par D-048. Le lien d'abonnement et le niveau 2 (OAuth) ne sont pas retenus : le lien est reporté à une demande ultérieure (D-116), le niveau 2 n'est pas recommandé avant le gel.
> **Niveau 2 (OAuth)** : défini dans `docs/maquettes/plan-refonte-jules.md`, §6.3 (agenda secondaire créé par l'application, permission `calendar.app.created`). Le présent avis évalue ce niveau sans le redécrire.
> **Recommandation de niveau** : `docs/maquettes/plan-refonte-jules.md`, §6.4 (proposition de ux-ui).

**En une phrase** : d'accord avec ux-ui. **Niveau 1, export `.ics` seul**, est acceptable sans réserve majeure ; le **lien d'abonnement** est acceptable **sous conditions** (liste ci-dessous) et suppose une **exception écrite au principe P-01**, à consigner dans `decisions.md` ; le **niveau 2 (OAuth)** n'est **pas recommandé** avant le gel du 10/01/2027 (perspective pour le rapport L4).

**1. Consentement et choix de la personne**

| Point | Avis |
|---|---|
| Activation | **Volontaire (opt-in), désactivée par défaut, personne par personne.** Seule la personne connectée peut l'activer **pour elle-même** (identité tirée de la session, P-03) : ni un MANAGER ni un RH_ADMIN ne peut l'activer pour quelqu'un d'autre. |
| Liberté du choix | Refuser ou désactiver n'a **aucune conséquence** : l'application reste la référence, aucun rappel ni aucune obligation ne passe par l'agenda Google. C'est cette absence de conséquence qui rend le choix réellement libre dans une relation de travail. |
| Base légale | Pour un usage de confort, purement personnel et facultatif : le **choix de la personne** (consentement, art. 6.1.a), qu'elle peut **retirer à tout moment** aussi simplement qu'elle l'a donné. À indiquer dans la fiche de registre. |
| Information | Avant d'activer : un encart court dit **ce qui part** chez Google (dates et titres neutres), **ce qui ne part jamais** (motif, solde, notes, identité des candidats), **qui le voit** (toute personne qui a le lien, ou Google), **comment arrêter**. Lien vers la mention d'information complète. |

**2. Données transmises (minimisation)**

| Événement | Titre envoyé (recommandé) | Jamais envoyé |
|---|---|---|
| Ses propres absences **validées** | **« Absent(e) »** pour **tous** les types, sans exception (plus simple, et aucune déduction possible : un « Absent(e) » isolé au milieu de « Congés payés » finirait par signifier « Maladie »). Journée entière ou demi-journée. | Le type (Maladie, Absence non rémunérée, CP, RTT, Autre), le commentaire, le solde, le valideur, le motif de refus. |
| Ses entretiens annuels **planifiés** (évalué et évaluateur) | **« Entretien annuel — jules. »** ; date et heure. Pour l'évaluateur, **pas le nom** de la personne évaluée (au plus ses initiales, si l'équipe le décide). | Notes, évaluation globale, potentiel, objectifs, statut du formulaire, contenu. |
| Entretiens de recrutement **planifiés** (interlocuteurs) | **« Entretien de recrutement — jules. »** (l'intitulé du poste est facultatif). **Aucune** donnée du candidat, pas même ses initiales : c'est une personne extérieure qui n'a pas choisi d'aller chez Google. | Nom, initiales, e-mail, téléphone, CV, source, % ou comparatif, notes d'entretien. |
| Absences de **l'équipe** (option MANAGER) | **Non recommandé.** Ce serait envoyer chez Google les données d'autres personnes qui, elles, n'ont rien choisi. Le manager consulte l'agenda d'équipe **dans l'application**. | — |

Pour tous les événements : **pas de lieu**, **pas d'invités** (ajouter des invités ferait envoyer des e-mails par Google à d'autres personnes), description limitée à « Voir dans jules. » avec un lien vers **l'accueil** de l'application (pas vers l'adresse d'une demande précise). Seuls les statuts **Validée** (absences) et **planifié** (entretiens) sont envoyés. Horizon limité (par exemple de J−30 à J+365). Chacun ne reçoit **que ses propres** événements, recalculés avec le rôle et le statut **relus en base** (P-02, P-04) : une personne devenue inactive reçoit un flux **vide**.

**3. Sens de la synchronisation** : **application → Google uniquement**, comme ux-ui. Lire l'agenda Google de la personne ferait entrer dans l'application des données de sa vie privée (rendez-vous personnels) sans utilité, et créer une absence depuis Google contournerait le circuit de validation et les contrôles serveur.

**4. Arrêter et effacer**

| Niveau | Ce que l'application doit faire |
|---|---|
| `.ics` téléchargé | Le fichier appartient ensuite à la personne : l'application **ne peut pas** l'effacer. Le dire dans le toast et dans la mention d'information. Fichier généré par le serveur avec les mêmes contrôles de droits, **nom neutre** (`jules-absence-2026-12-22.ics`, jamais le nom de la personne ni le type), non gardé en mémoire par le navigateur. |
| Lien d'abonnement | « Désactiver le lien » : le lien **cesse de renvoyer des données** aussitôt (flux vide), puis il est **supprimé** en base ; « Créer un nouveau lien » invalide l'ancien. Un lien désactivé, inconnu ou expiré reçoit **la même réponse neutre** (P-07). Mode d'emploi pour retirer l'abonnement dans Google (l'application ne peut pas le faire à la place de la personne). |
| OAuth (niveau 2) | « Déconnecter » : **révocation de l'autorisation auprès de Google**, **suppression** du jeton en base, proposition de supprimer l'agenda « jules. » créé. Même chose automatiquement si la personne devient inactive. |

**5. Sécurité du lien d'abonnement (niveau 1, option)**

- **Jeton secret** tiré au hasard par un générateur sûr, **au moins 128 bits** (256 recommandés), **aucune donnée personnelle dans l'adresse** (ni identifiant collaborateur, ni e-mail, ni nom) ; affiché **une seule fois** ; stocké **haché** en base ; table protégée par les règles d'accès en base (P-05), jamais lisible depuis le navigateur.
- **Révocable** en un clic ; **durée de vie limitée** (recommandation : 90 jours renouvelables, et **expiration automatique de tous les liens au gel**, puisque les comptes de démo sont partagés via le README) ; révocation automatique si la personne devient inactive.
- HTTPS seulement ; réponse « ne pas indexer » ; limitation du nombre d'appels ; aucune mise en cache partagée.
- **Journaux** : le jeton fait partie de l'adresse, il apparaît donc dans les journaux de requêtes de Vercel ; on ne peut pas l'empêcher : le dire, garder les journaux courts, et ne **jamais** l'écrire dans nos propres traces (P-10). Création et désactivation d'un lien sont **tracées** (qui, quand), sans le jeton.
- Textes du flux **échappés** (un nom contenant un retour à la ligne ne doit pas pouvoir ajouter un champ à l'événement : prolongement de P-09).
- **Exception à P-01** (« toute page exige une personne connectée ») : **acceptable** si elle est limitée à **cette seule adresse**, en lecture seule, avec un flux minimal et toutes les conditions ci-dessus. Elle doit être **décidée par l'équipe** et consignée dans `decisions.md` avant tout code.

**6. Niveau 2 (OAuth)** : si l'équipe le retient malgré tout (après le rendu, ou en perspective) :
- **Permission la plus étroite** : uniquement les agendas créés par l'application (`calendar.app.created`, à confirmer) ; **jamais** la lecture de l'agenda personnel ; pas de demande d'accès au profil ni à l'e-mail Google si ce n'est pas nécessaire.
- **Jetons** chiffrés côté serveur avec une clé gardée dans les variables d'environnement (pas dans la base, pas dans le dépôt), jamais envoyés au navigateur, jamais écrits dans les journaux ; protection de l'aller-retour vers Google contre la falsification (paramètre `state` et PKCE) ; adresses de retour strictement déclarées.
- **Google** devient **destinataire** des données. Avec un compte Google **personnel**, Google est un **responsable de traitement distinct** (ses propres conditions, sur lesquelles l'employeur n'a aucune prise) ; avec un compte d'entreprise (Google Workspace) sous contrat, Google est **sous-traitant** (contrat art. 28). Dans les deux cas, **transfert possible hors de l'Union européenne** (États-Unis) : à mentionner dans le registre et l'information des personnes ; s'appuyer sur la certification de Google au cadre UE–États-Unis (« Data Privacy Framework »), à vérifier au moment de la mise en production.
- **Validation de l'application par Google** : sans elle, écran « application non validée », 100 testeurs au plus, autorisations qui expirent au bout de 7 jours ; la validation exige un domaine à nous et une politique de confidentialité publiée. **Hors délai pour le 10/01/2027.**
- Pendant le projet : uniquement des **comptes Google de test**, jamais le compte personnel d'un membre de l'équipe relié à un compte de démo partagé.

**7. Registre et information** : une fiche de registre est proposée dans `docs/rgpd/registre-traitement-agenda.md` (finalité, base légale, données, destinataires, transfert, durées, sécurité). Une **mention d'information** courte s'affiche avant l'activation, et la section RGPD du rapport final (L4) cite ce traitement.

**8. Recommandation de niveau** : **niveau 1 `.ics`** si le socle et un module complet sont terminés ; **lien d'abonnement** seulement si l'équipe valide l'exception à P-01 et si testeur-qa a joué les cas CT-AGD ; **niveau 2** en perspective du rapport L4. Dans tous les cas : titres neutres, pas de flux d'équipe, aucune donnée de candidat.
