/**
 * Guides de formulaire de Jules (suite de « Y aller », D-100) ; création d'offre : Jules dit « Remplis les champs » et répond sur demande (D-640). Avant, après avoir amené la personne jusqu'à l'écran, Jules la guide champ par champ :
 * à quoi sert le champ, comment le remplir, des idées. Liste FERMÉE, textes écrits à l'avance (aucune IA, aucune lecture de donnée).
 * `cible` = identifiant exact d'un élément de la page (comparaison de texte, jamais de sélecteur construit). Un champ absent (ex. motif CDD) est sauté.
 * Le guide ne donne aucun droit : il désigne ce que la page affiche déjà. Règles : RG-REC-01, 05, 06, 54, 151, 160, 161 ; décisions D-100, D-420, D-490, D-491.
 */
import type { Etape } from "./accompagnement";

const champ = (repere: string, cible: string, nom: string, consigne: string, explication: string, idees: string[], facultatif = false, prealable?: string): Etape =>
  ({ repere, cible, zone: "champ", nom, consigne, explication, idees, facultatif, ...(prealable ? { prealable } : {}) });

/** Créer une offre (page /recrutement/offres/nouvelle) : aide par champ, consultée à la demande (D-640, plus de parcours pas à pas). */
export const CHAMPS_CREER_OFFRE: readonly Etape[] = [
  champ("creer-offre-3", "poste", "Poste de référence", "Tu peux partir d'un poste existant.",
    "Choisir un poste de référence pré-remplit l'offre (service, contrat, niveau, textes). Rien n'est enregistré tant que tu n'as pas validé.",
    ["Un poste proche existe ? Pars de lui, tu gagnes 10 minutes.", "Sinon laisse « Aucun » et remplis les champs suivants."], true),
  champ("creer-offre-4", "intitule", "Intitulé du poste", "Donne un intitulé clair.",
    "C'est le titre que verront les candidats sur le site carrière. Obligatoire.",
    ["Métier + spécialité : « Gestionnaire paie », « Chargé de recrutement ».", "Évite les sigles internes et ne mets aucun nom de personne."]),
  champ("creer-offre-5", "service", "Service", "Choisis le service qui recrute.",
    "Le service sert au rattachement de l'offre et aux statistiques de recrutement.", ["Prends le service de rattachement du futur poste, pas celui du demandeur."]),
  champ("creer-offre-6", "contrat", "Type de contrat", "Choisis le type de contrat.",
    "Le type de contrat règle le parcours d'entretiens proposé plus bas. Un CDD ouvre un bloc « Motif du CDD ».", ["CDI pour un besoin durable ; CDD seulement avec un motif légal (remplacement, surcroît d'activité).", "Alternance ou stage : pense à la durée dans la description."]),
  champ("creer-offre-7", "niveau", "Niveau de classification", "Indique le niveau visé.",
    "Le niveau de classification cible cadre le poste et, plus tard, la rémunération.", ["Prends le niveau de la grille de l'entreprise le plus proche du poste."]),
  champ("creer-offre-8", "cloture", "Date de clôture", "Fixe une date de clôture.",
    "Après cette date, l'offre n'accepte plus de candidatures et remonte dans les alertes de retard.", ["Compte 3 à 4 semaines : assez pour recevoir des candidatures, assez court pour garder le rythme."], true),
  champ("creer-offre-9", "salaire-min", "Fourchette de salaire", "Renseigne la fourchette (facultatif).",
    "Choisis d'abord brut mensuel ou brut annuel, puis saisis le minimum et le maximum. Interne : jamais publiée. Elle cadre la négociation avec les candidats.", ["Mets une fourchette réaliste : elle te servira de garde-fou en fin de process.", "Le montant est enregistré en brut mensuel : l'annuel est converti pour toi."], true),
  champ("creer-offre-10", "manager", "Manager", "Choisis le manager qui suit les candidatures.",
    "Ce manager voit les candidatures de l'offre et conduit les entretiens.", ["Le futur N+1 du poste : c'est lui qui connaît le besoin."]),
  champ("creer-offre-11", "description", "Description du poste", "Décris le poste.",
    "Texte public (2 000 caractères maximum) : missions et contexte. Il apparaît sur le site carrière.", ["Commence par la mission en une phrase, puis 4 à 6 missions concrètes.", "Dis ce que le poste apporte (équipe, projets, évolution).", "Aucune donnée interne ni nom de personne."]),
  champ("creer-offre-12", "profil", "Profil recherché", "Décris le profil recherché.",
    "Texte public (2 000 caractères maximum) : expérience, formation, qualités.", ["Sépare l'indispensable du souhaitable : tu élargis ainsi le vivier.", "Dis combien d'années d'expérience, sans exclure les profils en reconversion."]),
  champ("creer-offre-13", "competences", "Compétences", "Ajoute les compétences souhaitées.",
    "Au moins une compétence est nécessaire pour publier. Elles servent à repérer les CV qui correspondent.", ["3 à 6 compétences suffisent.", "Choisis dans la liste du référentiel ; ajoute-en une seulement si elle manque."]),
  // D-561 : la création se fait en 2 pages (1. l'offre, fourchette de salaire comprise ; 2. Kanban, coûts, diffusion) : « Suivant » est actionné pour atteindre la page 2
  champ("creer-offre-14", "h-parcours", "Kanban", "Vérifie les colonnes du Kanban.",
    "Page 2 : les colonnes d'entretien proposées dépendent du type de contrat. Elles se présentent comme le Kanban de candidatures de l'offre : tu renommes, déplaces ou retires les colonnes d'entretien, ou tu ajoutes une étape.", ["Un entretien RH puis un entretien manager suffit pour la plupart des postes."], true, "offre-suivant"),
  champ("creer-offre-15", "h-canaux", "Diffusion", "Choisis les canaux de diffusion.",
    "Le site carrière est toujours inclus. Les autres canaux servent au suivi et aux statistiques : aucun envoi automatique.", ["Coche les canaux où tu publies vraiment, pour mesurer ce qui rapporte des candidats."], true),
  champ("creer-offre-16", "offre-enregistrer", "Enregistrer", "Enregistre en brouillon, ou publie.",
    "L'enregistrement en brouillon ne publie rien : tu peux revenir compléter. « Enregistrer et publier » exige la case « J'ai relu » cochée.", ["Dans le doute : brouillon d'abord, relecture à froid, puis publication."]),
];

/** Page du formulaire où se trouve chaque champ (D-561 : 1 = l'offre, 2 = Kanban, coûts et diffusion) et mots-clés de la saisie libre (comparaison de texte, aucune IA). */
export const PAGE_CHAMP_OFFRE: Readonly<Record<string, 1 | 2>> = { "h-parcours": 2, "h-canaux": 2, "offre-enregistrer": 2 };
export const MOTS_CHAMP_OFFRE: Readonly<Record<string, readonly string[]>> = {
  poste: ["poste", "reference", "existant", "modele", "pre-rempli", "prerempli"],
  intitule: ["intitule", "titre", "nom du poste"],
  service: ["service", "departement", "rattachement"],
  contrat: ["contrat", "cdd", "cdi", "alternance", "stage", "motif"],
  niveau: ["niveau", "classification", "grille"],
  cloture: ["cloture", "date", "echeance", "fin de l'offre"],
  "salaire-min": ["salaire", "fourchette", "remuneration", "brut", "paie", "euro"],
  manager: ["manager", "n+1", "responsable"],
  description: ["description", "mission", "decrire"],
  profil: ["profil", "experience", "formation", "qualite"],
  competences: ["competence", "skill", "savoir"],
  "h-parcours": ["kanban", "colonne", "etape", "entretien", "parcours"],
  "h-canaux": ["diffusion", "canal", "canaux", "linkedin", "indeed", "publier ou", "site carriere"],
  "offre-enregistrer": ["enregistrer", "brouillon", "publier", "publication", "relu"],
};

/** Onboarding/Offboarding (page /onboarding) : liste des arrivées. Les éléments absents (aucune arrivée, pas de filtre) sont sautés. */
export const GUIDE_ONBOARDING: readonly Etape[] = [
  champ("onboarding-2", "titre-a-traiter", "À faire", "Commence par « À faire ».",
    "Ce bloc réunit ce qui demande une action : arrivées proches, DPAE à faire, personnes à surveiller. C'est ta liste de priorités du jour.",
    ["Traite d'abord les lignes rouges (DPAE bloquante), puis les arrivées proches.", "Une personne « à surveiller » : propose-lui un échange avant qu'un problème ne s'installe."]),
  champ("onboarding-3", "onb-q", "Rechercher", "Retrouve une personne ou un poste.",
    "La recherche porte sur le nom du candidat intégré ou sur le poste.", ["Tape quelques lettres du nom : pas besoin du nom complet.", "Ouvre ensuite la ligne : la checklist de la personne détaille chaque tâche, avec ses échéances."], true),
  champ("onboarding-4", "onb-statut", "Statut", "Filtre par statut.",
    "Arrivée à venir, collaborateur créé ou en cours : le statut dit où en est chaque dossier.", ["« Arrivée à venir » pour préparer l'accueil (matériel, accès, parcours du premier jour)."], true),
];

/** People analytics, onglet Talent (recrutement) : comment lire l'onglet. */
export const GUIDE_STATS_RECRUTEMENT: readonly Etape[] = [
  champ("statistiques-recrutement-3", "pa-question", "La question de l'onglet", "Lis la question de l'onglet.",
    "Chaque onglet répond à une seule question : ici, comment l'entreprise attire et recrute (candidatures, parcours, sources, délais, coûts, qualité).",
    ["Repère d'abord les délais : un délai qui s'allonge signale un goulot dans le parcours.", "Compare les sources de candidatures : garde celles qui mènent à des embauches.", "Besoin d'un fichier ? L'onglet « Rapports » prépare les exports."]),
];

/** Demande de recrutement du manager (page /recrutement/demandes/nouvelle) : du premier champ jusqu'à « Envoyer la demande ». Champs absents (ex. justification d'un CDD) sautés. */
export const GUIDE_DEMANDE_RECRUTEMENT: readonly Etape[] = [
  champ("demande-recrutement-4", "d-intitule", "Poste recherché", "Dis quel poste tu cherches.",
    "C'est le titre du besoin que le service RH va étudier. Obligatoire.", ["Métier + spécialité : « Gestionnaire paie », « Chargé de recrutement ».", "Aucun nom de personne."]),
  champ("demande-recrutement-5", "d-service", "Service", "Choisis le service concerné.", "Facultatif : il aide le service RH à rattacher l'offre.", ["Le service où le poste sera créé."], true),
  champ("demande-recrutement-6", "d-nb", "Nombre de postes", "Indique le nombre de postes.", "Obligatoire : combien de personnes tu veux recruter pour ce besoin.", ["Un seul poste dans la plupart des cas."]),
  champ("demande-recrutement-7", "d-contrat", "Type de contrat", "Choisis le type de contrat.", "Facultatif. Un CDD demande un motif (remplacement, surcroît d'activité).", ["CDI pour un besoin durable ; CDD seulement avec un motif légal."], true),
  champ("demande-recrutement-8", "d-justification", "Pourquoi ce besoin ?", "Explique ton besoin.", "Obligatoire : le service RH lit ce texte pour accepter ou refuser (1 000 caractères maximum).", ["Dis ce qui change : départ, charge de travail, nouveau projet.", "Reste factuel, sans nom de personne."]),
  champ("demande-recrutement-9", "d-description", "Rédiger l'offre", "Tu peux déjà rédiger l'offre (facultatif).", "Description, profil et compétences : le service RH les reprend pour créer l'offre. Tu peux les laisser vides.", ["Commence par la mission en une phrase."], true),
  champ("demande-recrutement-10", "demande-envoyer", "Envoyer la demande", "Clique sur « Envoyer la demande ».", "Le service RH est prévenu. Tu suis le statut dans « Demandes » : En attente, Acceptée ou Refusée. Tu peux annuler tant qu'elle n'est pas traitée.", ["Relis ton besoin une fois avant d'envoyer."]),
];

/** Suivre ses demandes (manager) ou y répondre (RH) : la liste des demandes et ce qu'on peut y faire. */
export const GUIDE_SUIVI_DEMANDES: readonly Etape[] = [
  champ("suivre-demande-3", "h-demandes", "Mes demandes", "Retrouve ta demande dans la liste.",
    "Chaque demande a son statut : En attente, Acceptée (l'offre est créée) ou Refusée, avec le motif donné par le service RH.", ["Une demande acceptée : « Voir l'offre » dès qu'elle est publiée.", "Une demande en attente : tu peux encore l'annuler."]),
];
export const GUIDE_REPONSE_DEMANDES: readonly Etape[] = [
  champ("repondre-demande-3", "h-demandes", "Demandes des managers", "Traite les demandes en attente.",
    "Sur chaque ligne : « Accepter » crée l'offre (ou la relie à une offre existante), « Refuser » demande un motif que le manager lira. Après une acceptation, « Compléter l'offre » ouvre l'offre à finaliser.",
    ["Accepte seulement un besoin dont le motif est clair.", "Un refus doit toujours expliquer pourquoi."]),
];

/** Poser une absence (page /absences/nouvelle) : type, dates, envoi. */
export const GUIDE_POSE_ABSENCE: readonly Etape[] = [
  champ("poser-conge-3", "pose-type", "Type d'absence", "Choisis le type d'absence.", "Congé payé, RTT ou un autre motif : le type règle les contrôles et le solde utilisé.", ["Vérifie ton solde en haut de page avant de choisir."]),
  champ("poser-conge-4", "pose-dates", "Dates", "Clique le premier puis le dernier jour dans le calendrier.", "Les week-ends et jours fériés ne sont pas décomptés. Pour une demi-journée, coche la case sous le calendrier.", ["Un seul jour : clique-le une seule fois."]),
  champ("poser-conge-5", "pose-envoyer", "Envoyer", "Envoie ta demande, ou garde-la en brouillon.", "« Envoyer » la transmet à ton manager ; « Enregistrer en brouillon » ne l'envoie pas. Tu suis ensuite son statut dans Absences.", ["Le bouton reste grisé tant que les dates manquent."]),
];

/** Valider une demande d'absence (manager, RH) : la décision sur la première demande. */
export const GUIDE_DECISION_ABSENCE: readonly Etape[] = [
  champ("valider-2", "decision-absence", "Valider ou refuser", "Décide : « Valider » ou « Refuser ».", "Le décompte (durée, solde avant et après) est sur la carte. Un refus demande un commentaire que la personne lira. Chaque demande se traite une par une.", ["Regarde l'alerte de la carte avant de valider (équipe, solde)."]),
];

/** Onboarding : après les filtres, ouvrir une arrivée pour atteindre sa checklist (dernière action du parcours). */
export const GUIDE_ONBOARDING_FIN: readonly Etape[] = [
  champ("onboarding-5", "onb-liste", "Liste des arrivées", "Ouvre une arrivée pour voir sa checklist.",
    "Clique sur le nom d'une personne : la checklist détaille chaque tâche, son échéance et qui la traite. C'est là que tu coches les tâches faites.", ["Commence par les arrivées proches.", "Une tâche en retard apparaît en rouge."]),
];

/** Lancer une campagne d'entretiens (RH, onglet Campagnes) : du bouton « Nouvelle campagne » jusqu'à « Créer la campagne ». */
export const GUIDE_CAMPAGNE: readonly Etape[] = [
  champ("creer-campagne-2", "camp-nom", "Nom", "Donne un nom à la campagne.", "Le formulaire s'ouvre avec « Nouvelle campagne ». Le nom doit être unique.", ["Type + année : « Entretien annuel 2027 »."], false, "camp-nouvelle"),
  champ("creer-campagne-3", "camp-type", "Type", "Choisis le type d'entretien.", "Annuel, parcours ou mi-année : le type règle le formulaire et le calendrier.", ["Annuel pour le cycle de fin d'année."]),
  champ("creer-campagne-4", "camp-debut", "Date de début", "Indique la date de début.", "Les entretiens sont ouverts à partir de cette date.", ["Laisse une semaine pour prévenir les managers."]),
  champ("creer-campagne-5", "camp-cloture", "Date de clôture", "Indique la date de clôture.", "Elle doit être postérieure à la date de début. Après elle, la campagne remonte dans les alertes de retard.", ["Compte 4 à 6 semaines."]),
  champ("creer-campagne-6", "camp-pop", "Population", "Choisis qui est concerné.", "Toute l'entreprise, un service ou un type de contrat.", ["Commence par une population large si c'est la première campagne."]),
  champ("creer-campagne-7", "camp-creer", "Créer la campagne", "Clique sur « Créer la campagne ».", "La campagne est créée ; « Lancer la campagne » crée ensuite les entretiens, un par personne concernée.", ["Relis les dates avant de lancer : le lancement prévient les personnes."]),
];

/** Fins de parcours des autres sujets (retour Elsa 19/12 : Jules montre le chemin jusqu'à la dernière action, pour tous les sujets). */
const fin = (repere: string, cible: string, nom: string, consigne: string, explication: string, idees: string[], facultatif = false): Etape => champ(repere, cible, nom, consigne, explication, idees, facultatif);

export const GUIDE_DELEGATION: readonly Etape[] = [
  fin("delegation-3", "delegataire", "Délégataire", "Choisis qui valide à ta place.", "La personne choisie reçoit tes validations d'absence pendant la période.", ["Un collègue du même niveau, présent pendant ton absence."]),
  fin("delegation-4", "du", "Du", "Indique le premier jour de la délégation.", "Début de la période où la personne valide à ta place.", ["Le premier jour de ton absence."]),
  fin("delegation-5", "au", "Au", "Indique le dernier jour.", "Fin de la période : la délégation s'arrête toute seule.", ["Ton jour de retour."]),
  fin("delegation-6", "deleg-creer", "Créer la délégation", "Clique sur « Créer la délégation ».", "Elle est active dès la date de début ; tu peux la révoquer à tout moment.", ["Vérifie les dates avant de créer."]),
];
export const GUIDE_IMPORT: readonly Etape[] = [
  fin("importer-3", "import-depot", "Fichier à importer", "Dépose ton fichier CSV, ou choisis-le.", "Jules convertit l'encodage, le séparateur et les dates, puis affiche un rapport : lignes importées, lignes à traiter, avec la raison.", ["Un fichier CSV à la fois.", "Après l'import, ouvre « À traiter » pour corriger les lignes en erreur."]),
];
export const GUIDE_IMPORTS_A_TRAITER: readonly Etape[] = [
  fin("imports-a-traiter-4", "titre-onglet", "Lignes à traiter", "Corrige les lignes de la liste.", "Chaque ligne indique la colonne, la valeur et la raison du rejet : corrige-la ou ignore-la.", ["Commence par les erreurs qui reviennent le plus."]),
];
export const GUIDE_HISTORIQUE_ABSENCES: readonly Etape[] = [
  fin("historique-absences-3", "hist-decisions", "Décisions traitées", "Retrouve ici les demandes que tu as traitées.", "La liste garde la décision, la date et le commentaire de chaque demande.", ["Utilise-la pour répondre à « pourquoi a-t-elle été refusée ? »."]),
];
export const GUIDE_SUIVRE_ABSENCES: readonly Etape[] = [
  fin("suivre-absences-2", "solde", "Ton solde", "Regarde ton solde et tes demandes.", "Le solde est mis à jour à chaque validation. Tes demandes sont listées dessous, avec leur statut ; tu peux en annuler ou reprendre un brouillon.", ["Une demande en attente peut encore être annulée."]),
];
export const GUIDE_TROUVER_COLLABORATEUR: readonly Etape[] = [
  fin("trouver-collaborateur-2", "recherche-collaborateur", "Recherche", "Tape quelques lettres du nom.", "La recherche porte sur ton périmètre : le début d'un nom, d'un prénom ou d'un service suffit. Ouvre ensuite la fiche.", ["Pas besoin du nom complet."]),
];
export const GUIDE_VIVIER: readonly Etape[] = [
  fin("vivier-3", "vivier-liste", "Fiches du vivier", "Ouvre une fiche du vivier.", "Le vivier réunit les profils gardés pour de prochaines offres ; tu peux en proposer un à une offre depuis sa fiche.", ["Proposer un profil du vivier n'envoie aucun mail au candidat."]),
];
export const GUIDE_CALENDRIER_RECRUTEMENT: readonly Etape[] = [
  fin("calendrier-recrutement-3", "calendrier-entretiens", "Calendrier", "Repère l'entretien dans le calendrier.", "Passe par jour, semaine ou mois ; clique un entretien pour l'ouvrir, ou un créneau libre pour en planifier un.", ["Le bouton d'abonnement ajoute le calendrier à ton agenda."]),
];
export const GUIDE_ENTRETIENS: readonly Etape[] = [
  fin("entretiens-2", "liste-entretiens", "Liste des entretiens", "Ouvre l'entretien avec « Ouvrir ».", "Le formulaire s'ouvre dans la page : on le remplit, on l'enregistre, puis on le signe. Un entretien signé n'est plus modifiable.", ["Commence par les entretiens à réaliser."]),
  champ("entretiens-3", "bilan-evaluateur", "Bilan de l'évaluateur", "Rédige le bilan de l'année.", "L'évaluateur résume l'année de la personne évaluée (3 000 caractères maximum).", ["Reste factuel : résultats, points forts, axes de progrès."], true, "ouvrir-entretien-1"),
  champ("entretiens-4", "bilan-evalue", "Bilan de la personne évaluée", "Rédige ton bilan de l'année.", "La personne évaluée donne sa lecture de l'année avant l'échange.", ["Cite deux réussites et une difficulté."], true),
  champ("entretiens-5", "note-1", "Compétences", "Note chaque compétence.", "Une note et un commentaire par compétence : ils nourrissent l'évaluation globale.", ["Appuie la note sur un exemple concret."], true),
  champ("entretiens-6", "obj-0-intitule", "Objectifs de l'année suivante", "Fixe les objectifs.", "Intitulé, indicateur, échéance et poids : le total des poids doit faire 100 %.", ["3 à 5 objectifs mesurables suffisent."], true),
  champ("entretiens-7", "evaluation-globale", "Évaluation globale", "Choisis l'évaluation globale.", "Elle résume l'année ; elle est reprise dans le compte rendu signé.", ["Relis les notes avant de choisir."], true),
  champ("entretiens-8", "commentaire-evalue", "Commentaire de la personne évaluée", "Ajoute ton commentaire (facultatif).", "Tu peux réagir à l'évaluation avant de signer.", ["Reste factuel et constructif."], true),
  champ("entretiens-9", "entretien-enregistrer", "Enregistrer", "Clique sur « Enregistrer ».", "L'enregistrement garde ta saisie sans la transmettre. Ensuite, « Soumettre » l'envoie à l'autre personne ; la finalisation signe l'entretien.", ["Enregistre souvent : rien n'est envoyé tant que tu ne soumets pas."], true),
  champ("entretiens-10", "entretien-soumettre", "Soumettre", "Clique sur « Soumettre » quand c'est prêt.", "L'autre personne est notifiée. Le bouton « Finaliser » (évaluateur) signe l'entretien : il n'est plus modifiable ensuite.", ["Relis avant de soumettre."], true),
];
export const GUIDE_TALENTS: readonly Etape[] = [
  fin("talents-3", "intro-talent", "Grille des talents", "Lis « À quoi sert cette page ? » puis renseigne la grille.", "Chaque personne reçoit sa seconde donnée, puis « Enregistrer » la place dans la grille.", ["Filtre par service pour avancer plus vite."]),
];

export const GUIDE_ACCUEIL: readonly Etape[] = [
  fin("accueil-2", "titre-actions-accueil", "Prochaine action", "Regarde ta prochaine action.", "L'accueil met en avant ce qui demande une action (validation, entretien, onboarding, candidatures). Clique-la pour y aller directement.", ["Traite d'abord ce qui est en retard."]),
];
export const GUIDE_PEOPLE_ANALYTICS: readonly Etape[] = [
  fin("people-analytics-2", "pa-question", "La question de l'onglet", "Lis la question de l'onglet.", "Chaque onglet répond à une seule question ; Général donne un chiffre par sujet, Talent et Gestion le détail.", ["Filtre par service et par période en haut de page."]),
];
export const GUIDE_RAPPORTS_PA: readonly Etape[] = [
  fin("rapport-pa-3", "h-predefinis", "Bibliothèque de rapports", "Choisis un rapport dans la bibliothèque.", "Les rapports sont rangés par thème (Talent, Gestion, Absences, Onboarding, Offboarding). Un clic ouvre le rapport.", ["Les groupes de moins de cinq personnes sont regroupés pour protéger les données."]),
  champ("rapport-pa-4", "rp-service", "Service", "Filtre par service (facultatif).", "Le rapport se recalcule pour le service choisi.", ["Laisse « Tous » pour une vue d'ensemble."], true),
  champ("rapport-pa-5", "rp-dim", "Regrouper par", "Choisis comment regrouper les chiffres.", "La dimension (service, contrat, tranche d'âge…) découpe le rapport ; l'export CSV ou Excel reprend ce découpage.", ["Un seul regroupement à la fois reste plus lisible."], true),
];
export const GUIDE_MARCHE_PA: readonly Etape[] = [
  fin("marche-pa-3", "h-interne", "Nous dans le temps", "Lis d'abord l'évolution de tes chiffres.", "Cette partie montre tes indicateurs dans le temps, sans comparaison externe.", ["Repère les écarts avant de te comparer."]),
  fin("marche-pa-4", "h-marche", "Nous et le marché", "Compare avec les références du marché.", "Chaque référence porte une valeur, une année et une source obligatoire ; l'écart n'apparaît que si les périmètres sont comparables.", ["Ajoute une référence avec sa source (Apec, DARES…)."]),
  champ("marche-pa-5", "ref-ind", "Indicateur", "Choisis l'indicateur à comparer.", "Liste fermée : le taux, la durée ou le coût que tu veux situer.", ["Un indicateur à la fois."], true),
  champ("marche-pa-6", "ref-val", "Valeur de référence", "Saisis la valeur de référence.", "La valeur publiée par l'étude ou l'organisme.", ["Recopie la valeur telle qu'elle est publiée."], true),
  champ("marche-pa-7", "ref-src", "Source", "Cite la source.", "Obligatoire : étude, organisme.", ["« Apec, baromètre 2026 »."], true),
  champ("marche-pa-8", "ref-an", "Année", "Indique l'année du chiffre.", "Obligatoire : une référence ancienne est signalée à la lecture.", ["L'année de publication de l'étude."], true),
];
export const GUIDE_KANBAN: readonly Etape[] = [
  champ("recrutement-2", "offre-premiere", "Liste des offres", "Ouvre une offre.", "L'offre s'ouvre avec son Kanban de candidatures.", ["Commence par une offre qui a des candidatures à traiter."], true),
  champ("recrutement-3", "kanban-colonnes", "Kanban de l'offre", "Fais avancer les cartes dans les colonnes.", "Une carte = un candidat ; tu la glisses d'une colonne à l'autre. Un clic ouvre la fiche (CV, notes, entretiens). Certaines étapes (Offre envoyée, Intégré) sont réservées au service RH.", ["Planifie l'entretien depuis la fiche du candidat."], true, "offre-premiere"),
];
