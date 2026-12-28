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
