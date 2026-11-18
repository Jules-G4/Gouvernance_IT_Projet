# Registre des traitements — fiche « Ajout des événements jules. à l'agenda personnel »

> **Auteur** : agent rgpd-securite — **Créé le** : 18/11/2026 — **Statut : Brouillon (Proposé)**, à valider par l'équipe en même temps que la question **Q-13** (niveau de la liaison Google Agenda). Cette fiche n'a d'objet que si la fonctionnalité est retenue.
> **Modèle suivi** : fiche de registre de la CNIL (art. 30 RGPD). Données du projet : **fictives** (CSV fourni, candidats fictifs). Les colonnes « En production » décrivent ce qu'il faudrait pour une vraie entreprise (matière pour la section RGPD du rapport final L4).
> **Références** : `docs/maquettes/plan-refonte-jules.md` §6 (proposition ux-ui) et §6.5 (avis rgpd-securite) ; `docs/rgpd/audit-plan-refonte-jules.md` partie B ; `docs/rgpd/matrice-droits.md` (P-01 à P-13).

---

## 0. Mise à jour du 18/11/2026 : périmètre réduit au fichier .ics (D-048, D-075)

**Cette mise à jour prime sur le reste de la fiche.** L'équipe a retenu le **niveau 1 version simple** : un bouton « Ajouter à mon agenda » qui **télécharge un fichier .ics**, sans connexion à un service d'agenda et **sans lien d'abonnement ni jeton**. Les sections qui décrivent le lien d'abonnement, la connexion Google (OAuth) et leurs données techniques sont donc **sans objet pour l'application** (conservées pour le rapport, comme perspective).

| Rubrique | État après mise à jour |
|---|---|
| **Traitement** | Génération d'un fichier .ics **par absence validée**, téléchargé à la demande de la personne. Les **entretiens planifiés** ne sont pas concernés par cette fiche tant que le module C n'est pas développé (à compléter à ce moment-là) |
| **Base légale** | **Acte volontaire de la personne à chaque téléchargement** (art. 6.1.a, consentement) : export manuel, rien d'actif en continu, rien à retirer côté application. Information **avant** le clic |
| **Données dans le fichier** | Mot « Absent(e) », dates de début et de fin (journées entières), identifiant stable sans donnée personnelle. **Rien d'autre** : ni description, ni lieu, ni invité, ni type, ni commentaire, ni nom |
| **Donnée de santé (art. 9)** | **Maladie exclue** : aucun fichier pour une absence de type Maladie (Q1 option A, à valider par l'équipe) ; le mot « Maladie » n'apparaît dans aucun message, nom de fichier ni trace |
| **Destinataires** | La personne seule. Le fournisseur d'agenda ne reçoit le fichier que si **la personne** l'importe. Aucun transfert du fait de l'application |
| **Données techniques propres au traitement** | **Aucune table.** Une **trace** dans le journal applicatif : date et heure, matricule technique, identifiant de l'absence, code de résultat ; jamais le type, le nom ni le contenu |
| **Conservation** | Fichier : non conservé. Trace : durée du journal du fournisseur d'hébergement pendant le projet (courte, à vérifier) ; **1 an** en production, dans le journal applicatif en base. Copie dans l'agenda : à la main de la personne |
| **Limite connue** | Si l'absence est annulée après le téléchargement, l'agenda de la personne **n'est pas mis à jour** (S-AGD-03) ; la personne en est informée |
| **Sécurité** | Contrôle serveur à chaque appel (propriétaire, statut « Validée », type non Maladie, fin non passée), refus neutres, limite de débit, contenu écrit en dur contre l'injection de champs. Détail : `docs/rgpd/export-agenda-ics.md` |
| **AIPD** | Toujours non requise (aucune donnée sensible transmise, aucune surveillance, volume faible) |

---

## 1. Identification

| Rubrique | Contenu |
|---|---|
| **Nom du traitement** | Ajout des absences validées et des entretiens planifiés à l'agenda personnel (export `.ics`, lien d'abonnement, ou connexion Google selon le niveau retenu) |
| **Responsable de traitement** | L'employeur (entreprise fictive du CSV). Pour le projet : l'équipe projet M2 SIRH, qui exploite l'application de démonstration. |
| **Délégué à la protection des données** | En production : DPO de l'employeur. Projet : sans objet (à mentionner comme tel). |
| **Traitement « parent »** | Gestion du personnel — gestion des temps et des absences ; entretiens professionnels et annuels ; recrutement (référentiels CNIL « gestion du personnel » et « recrutement »). Cette fiche ne décrit que l'**envoi vers un agenda**. |
| **Date de création / mise à jour** | 18/11/2026 (brouillon) |

## 2. Finalité et base légale

| Rubrique | Contenu |
|---|---|
| **Finalité** | Permettre à **chaque personne, si elle le souhaite**, de voir dans son propre agenda **ses** absences validées et **ses** entretiens planifiés, pour s'organiser. Aucune autre finalité (ni suivi de présence, ni contrôle, ni statistiques). |
| **Base légale** | **Consentement** de la personne (art. 6.1.a) : fonction facultative, **désactivée par défaut**, activée par la personne elle-même, **retirable à tout moment**, sans aucune conséquence en cas de refus (l'application reste la seule référence). |
| **Décision automatisée** | Aucune. |
| **Donnée sensible (art. 9)** | **Aucune transmise** : le type « Maladie » n'est jamais envoyé ; le titre est « Absent(e) » pour tous les types. |

## 3. Personnes concernées et données

| Catégorie de personnes | Données transmises vers l'agenda | Données jamais transmises |
|---|---|---|
| Collaborateurs (tous rôles) ayant activé la fonction | Pour **leurs propres** absences validées : date de début, date de fin, journée ou demi-journée, titre « Absent(e) », identifiant technique de l'événement (non signifiant), lien vers l'accueil de l'application | Type d'absence, commentaire, solde, valideur, motif de refus, demandes non validées |
| Collaborateurs évalués / évaluateurs | Pour **leurs propres** entretiens planifiés : date, heure, durée, titre « Entretien annuel — jules. » | Nom de l'autre personne (au plus ses initiales si l'équipe le décide), notes, évaluation, potentiel, objectifs, contenu du formulaire |
| Candidats (personnes extérieures) | **Aucune donnée d'identification.** L'interlocuteur reçoit seulement « Entretien de recrutement — jules. », date, heure, durée | Nom, initiales, e-mail, téléphone, CV, source, comparatif de compétences, notes d'entretien |
| Membres de l'équipe d'un manager | **Aucune** (flux d'équipe non recommandé) | Tout |

Données techniques propres au traitement :
- **Niveau 1 (lien d'abonnement)** : empreinte (hachage) du jeton secret, date de création, date d'expiration, date de désactivation, identifiant du collaborateur titulaire.
- **Niveau 2 (OAuth)** : jeton d'actualisation Google **chiffré**, identifiant de l'agenda « jules. » créé, identifiants des événements créés, date de connexion et de déconnexion. Pas d'adresse e-mail Google ni de profil Google si ce n'est pas nécessaire.
- **Traces** : création, désactivation, renouvellement d'un lien ; connexion et déconnexion d'un compte Google (qui, quand), **sans** le jeton.

## 4. Destinataires

| Destinataire | Niveau 1 `.ics` | Niveau 1 lien d'abonnement | Niveau 2 OAuth |
|---|---|---|---|
| La personne elle-même | Oui (fichier téléchargé) | Oui | Oui |
| Fournisseur d'agenda choisi par la personne (Google, Microsoft, Apple…) | Seulement si **la personne** importe le fichier | Oui : le service d'agenda lit le flux à intervalles réguliers | **Google**, directement alimenté par l'application |
| Toute personne qui détiendrait le lien | — | **Oui** (risque principal : lien partagé ou intercepté), d'où titres neutres, révocation et expiration | — |
| Hébergeurs de l'application (Vercel, Supabase) | Sous-traitants déjà présents pour toute l'application | Idem | Idem |

**Qualification de Google** : avec un compte Google **personnel**, Google est un **responsable de traitement distinct** pour l'agenda de la personne ; avec un compte d'entreprise (Google Workspace) sous contrat avec l'employeur, Google est **sous-traitant** (contrat art. 28 à signer). En production, **seul le second cas** est recommandé pour un agenda professionnel.

## 5. Transferts hors de l'Union européenne

| Niveau | Transfert |
|---|---|
| `.ics` | Aucun du fait de l'application (la personne choisit où elle importe son fichier). |
| Lien d'abonnement | Possible : les serveurs de Google qui lisent le flux peuvent être situés hors UE. |
| OAuth | **Oui, possible** (Google LLC, États-Unis). Garantie à vérifier au moment de la mise en production : certification de Google au cadre UE–États-Unis (« Data Privacy Framework », décision d'adéquation de juillet 2023) ou clauses contractuelles types de la Commission. |

À vérifier également : la **région d'hébergement** de la base Supabase (choisir une région dans l'UE) et de l'application Vercel.

## 6. Durées de conservation

| Donnée | Pendant le projet | En production (proposition) |
|---|---|---|
| Lien d'abonnement (empreinte du jeton) | Jusqu'à désactivation, et **au plus tard au gel du 10/01/2027 à 23 h 59** (comptes de démo partagés) | 90 jours, renouvelables par la personne ; supprimé dès la désactivation ou dès que la personne devient inactive |
| Jeton OAuth | — (niveau 2 non retenu avant le gel) | Jusqu'à la déconnexion ou au départ de la personne ; révoqué auprès de Google et supprimé |
| Événements dans l'agenda de la personne | Hors de notre maîtrise une fois chez le fournisseur ; supprimés par l'application (OAuth) ou retirés du flux (abonnement) quand l'événement est annulé | Idem ; à la déconnexion, proposition de supprimer l'agenda « jules. » |
| Traces (création, désactivation, connexion) | Aucune suppression pendant le projet (cohérent avec D-033) | 1 an (cohérent avec D-033) |

## 7. Mesures de sécurité

- Fonction **désactivée par défaut**, activable par la personne pour elle-même seulement (identité de la session, P-03).
- Flux **recalculé à chaque lecture** avec le rôle et le statut relus en base (P-02, P-04) : personne inactive → flux vide ; chacun ne reçoit que **ses** événements.
- Lien d'abonnement : jeton aléatoire d'au moins 128 bits, **aucune donnée personnelle dans l'adresse**, stocké haché, révocable, expirant, réponse neutre si inconnu (P-07), HTTPS, « ne pas indexer », limitation du nombre d'appels, jamais écrit dans nos traces (P-10).
- OAuth : permission limitée aux agendas créés par l'application ; jetons chiffrés, clé dans les variables d'environnement ; `state` + PKCE ; secrets hors dépôt (CLAUDE.md §11.6) ; révocation à la déconnexion.
- Règles d'accès en base (RLS) sur les tables de jetons : aucune lecture ni écriture depuis le navigateur (P-05).
- Textes du flux échappés (P-09) ; aucun invité, aucun lieu ; description limitée à un lien vers l'accueil.

## 8. Droits des personnes et information

- **Information** avant activation (encart court + mention complète) : ce qui est envoyé, ce qui ne l'est jamais, qui peut le voir, comment arrêter, transfert éventuel hors UE (niveau 2).
- **Retrait du consentement** : bouton « Désactiver le lien » / « Déconnecter mon agenda Google », aussi simple que l'activation.
- Accès, rectification, effacement : par l'application (les données viennent des absences et entretiens) ; pour les copies déjà chez le fournisseur d'agenda, la personne les supprime elle-même (mode d'emploi fourni) ou l'application les supprime (OAuth).
- **Candidats** : non concernés, puisqu'aucune donnée les identifiant n'est transmise.

## 9. Analyse d'impact (AIPD)

Non requise à ce stade : pas de donnée sensible transmise, pas de surveillance, pas de décision automatisée, volume faible. À réexaminer si un **flux d'équipe** ou l'envoi de **données de candidats** étaient un jour retenus (non recommandés).

---

## Historique du document

| Date | Modification | Auteur |
|---|---|---|
| 18/11/2026 | Création du brouillon, à l'occasion de l'avis sur la proposition Google Agenda du plan de refonte (§6.5). | agent rgpd-securite |
| 18/11/2026 | Mise à jour (section 0) : périmètre limité au fichier .ics (D-048, D-075), Maladie exclue, consentement à chaque téléchargement, trace sans table, conservation. Sections suivantes inchangées (abonnement et OAuth sans objet pour l'application). | agent rgpd-securite |
