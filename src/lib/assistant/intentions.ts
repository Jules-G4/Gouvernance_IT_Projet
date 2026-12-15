/**
 * Registre des intentions de l'assistant (D-084). Liste FERMÉE : chaque intention a ses mots-clés, ses rôles et vues autorisés.
 * Le texte tapé ne sert qu'à choisir une intention ; il n'est jamais transmis à un service ni journalisé.
 * Un groupe de radicaux est reconnu quand TOUS ses radicaux apparaissent ; l'intention la plus précise (le plus de radicaux) l'emporte.
 */
import { contientRadical, mots } from "./normalisation";
import type { ProfilAssistant, VueAssistant } from "./types";

export type CodeIntention =
  | "CONGES_SOLDE" | "RECRUTEMENTS_EN_COURS" | "CANDIDATS_ATTENTE_ENTRETIEN" | "RECRUTEMENT_A_FAIRE"
  | "ENTRETIENS_A_REALISER" | "OBJECTIFS_EN_RETARD" | "TALENTS_FORT_POTENTIEL" | "CAMPAGNES_INCOMPLETES" | "PROBLEMES" | "ABSENCES_A_VALIDER" | "OFFRES_DIAGNOSTIC" | "ONBOARDING_A_FAIRE" | "ARRIVEES_MOIS" | "DELAI_EMBAUCHE" | "AIDE";

export interface Intention {
  code: CodeIntention;
  /** Libellé de la question proposée dans l'aide. */
  exemple: string;
  groupes: string[][];
  /** Couples (profil, vue) autorisés. Le profil et la vue viennent du serveur. */
  droits: { profil: ProfilAssistant; vue: VueAssistant }[];
  /** Question sur la personne elle-même : exige la première personne et aucune autre personne nommée. */
  surSoi?: boolean;
}

export const TOUS: Intention["droits"] = [
  { profil: "RH_ADMIN", vue: "rh" }, { profil: "RH_ADMIN", vue: "collaborateur" },
  { profil: "MANAGER", vue: "manager" }, { profil: "MANAGER", vue: "collaborateur" },
  { profil: "COLLABORATEUR", vue: "collaborateur" },
];
export const RH_MANAGER: Intention["droits"] = [{ profil: "RH_ADMIN", vue: "rh" }, { profil: "MANAGER", vue: "manager" }];
export const RH_SEUL: Intention["droits"] = [{ profil: "RH_ADMIN", vue: "rh" }];

export const INTENTIONS: Intention[] = [
  { code: "CONGES_SOLDE", exemple: "Combien de jours de congés me reste-t-il ?", surSoi: true, droits: TOUS,
    groupes: [["solde"], ["conge", "rest"], ["jour", "rest"], ["rtt"], ["cp"], ["conge", "combien"]] },
  { code: "RECRUTEMENTS_EN_COURS", exemple: "Quels recrutements sont en cours ?", droits: RH_MANAGER,
    groupes: [["recrutement"], ["offre", "emploi"], ["offre", "cours"], ["offre"], ["poste", "ouvert"]] },
  { code: "CANDIDATS_ATTENTE_ENTRETIEN", exemple: "Quels candidats sont en attente d'entretien ?", droits: RH_MANAGER,
    groupes: [["candidat", "entretien"], ["candidat", "attente"], ["candidat"], ["candidature"]] },
  // D-270 : « ce qui reste à faire » ; comme les autres données de recrutement : RH en vue RH et manager en vue manager (le RH en vue Manager reçoit la réponse neutre, ANO-CF-04)
  { code: "RECRUTEMENT_A_FAIRE", exemple: "Qu'est-ce qui reste à faire en recrutement ?", droits: RH_MANAGER,
    groupes: [["reste", "faire", "recrutement"], ["prochaine", "etape", "recrutement"], ["recrutement", "urgent"], ["faire", "aujourd", "recrutement"]] },
  { code: "ENTRETIENS_A_REALISER", exemple: "Quels collaborateurs ont un entretien à réaliser ?", droits: RH_MANAGER,
    groupes: [["entretien", "realiser"], ["entretien", "faire"], ["entretien", "mener"], ["entretien", "conduire"], ["entretien", "collaborateur"]] },
  { code: "OBJECTIFS_EN_RETARD", exemple: "Quels objectifs sont en retard ?", droits: TOUS, // collaborateur : ses propres objectifs seulement (RGPD B)
   
    groupes: [["objectif", "retard"], ["objectif"]] },
  { code: "TALENTS_FORT_POTENTIEL", exemple: "Quels talents à fort potentiel sont identifiés ?", droits: RH_MANAGER,
    groupes: [["talent"], ["potentiel"], ["box"]] },
  { code: "CAMPAGNES_INCOMPLETES", exemple: "Quels managers ont des campagnes incomplètes ?", droits: RH_SEUL,
    groupes: [["campagne", "incomplet"], ["campagne", "manager"], ["campagne"]] },
  // D-340 (J1, cadrage Jules agentique) : « Y a-t-il un problème ? », calculé sur la carte « À faire maintenant » de la personne (son rôle, sa vue)
  { code: "PROBLEMES", exemple: "Y a-t-il un problème ?", droits: TOUS,
    groupes: [["probleme"], ["bloqu"], ["souci"], ["alerte"], ["retard"], ["regler"]] },
  // D-342 (J4) : demandes d'absence à valider ; validation possible depuis le tiroir après « Confirmer » (action serveur de l'écran)
  { code: "ABSENCES_A_VALIDER", exemple: "Quelles demandes d'absence dois-je valider ?", droits: RH_MANAGER,
    groupes: [["combien", "demande", "valider"], ["quel", "demande", "valider"], ["dois", "valider"], ["demande", "attente", "equipe"], ["demande", "valider"], ["absence", "valider"], ["conge", "valider"]] },
  // L3 (D-467) : diagnostic des offres du périmètre (retards, goulots) ; nombres et intitulés d'offre, jamais de nom
  { code: "OFFRES_DIAGNOSTIC", exemple: "Quelles offres sont en retard ?", droits: RH_MANAGER,
    groupes: [["offre", "retard"], ["recrutement", "retard"], ["recrutement", "bloqu"], ["offre", "attention"], ["diagnostic", "recrutement"], ["diagnostic", "offre"]] },
  // Plan Jules expert L4/L7 : ce qui reste à faire en onboarding (RH en vue RH seulement, D-248) ; une tâche peut être cochée après « Confirmer »
  { code: "ONBOARDING_A_FAIRE", exemple: "Quelles tâches d'onboarding sont en retard ?", droits: RH_SEUL,
    groupes: [["reste", "faire", "onboarding"], ["onboarding", "urgent"], ["quel", "onboarding", "retard"], ["onboarding", "faire", "aujourd"]] },
  // Plan Jules expert L4 : arrivées du mois (dossiers d'onboarding) et délai moyen de recrutement ; RH en vue RH seulement, nombres et dates, aucune donnée sensible
  { code: "ARRIVEES_MOIS", exemple: "Qui arrive ce mois-ci ?", droits: RH_SEUL,
    groupes: [["qui", "arrive", "mois"], ["quel", "arrivee", "mois"], ["prochaine", "arrivee"], ["qui", "arrive", "bientot"], ["nouveau", "arrivant", "mois"]] },
  { code: "DELAI_EMBAUCHE", exemple: "Quel est notre délai d'embauche moyen ?", droits: RH_SEUL,
    groupes: [["delai", "embauche", "moyen"], ["quel", "delai", "moyen", "recrutement"], ["combien", "temps", "embauche"], ["duree", "moyenne", "recrutement"]] },
  { code: "AIDE", exemple: "Que sais-tu faire ?", droits: [...TOUS, { profil: "RH_ADMIN", vue: "manager" }], // ANO-CF-04 : l'aide répond pour toute vue, y compris RH en vue manager
    groupes: [["aide"], ["sais", "faire"], ["peux", "faire"], ["questions"], ["quoi", "demander"]] },
];

/**
 * Intentions dont le CODE peut être gardé dans le navigateur (D-101). Liste fermée, défaut = non.
 * `donnees` vrai : la réponse est calculée à chaque fois (solde) et n'est jamais conservée, seul le code l'est.
 * Jamais mémorisables : maladie, salaire, candidature, entretien, performance (objectifs), potentiel et 9-box, campagnes : un code seul
 * révèle l'intérêt de la personne pour ce sujet à qui ouvre le tiroir sur un poste partagé.
 */
export const MEMORISABLES: Partial<Record<CodeIntention, { donnees: boolean }>> = {
  AIDE: { donnees: false },
  CONGES_SOLDE: { donnees: true },
};
/** Mots qui rendent une question sensible (garde-fou testé sur toutes les fiches : une fiche qui les contient est marquée `sensible`). */
export const MOTS_SENSIBLES = ["maladie", "salaire", "candidat", "entretien", "performance", "potentiel", "talent", "box", "objectif", "onboarding", "embauche"];

/** Sujets que l'assistant ne traite jamais, quel que soit le rôle (CT-AST-04, 09 ; D-051) : même refus neutre qu'une donnée absente. */
const INTERDITS = ["salaire", "remuneration", "naissance", "maladie", "arret", "medical", "sante", "motif", "diagnostic"];

export const contientSujetInterdit = (texte: string): boolean => {
  const m = mots(texte);
  return INTERDITS.some((r) => contientRadical(m, r));
};

/** Intention de données reconnue (la plus précise, avec son score = nombre de radicaux du groupe) ou null. À égalité, la première de la liste gagne. */
export function scoreIntention(texte: string): { i: Intention; score: number } | null {
  const m = mots(texte);
  let meilleure: { i: Intention; score: number } | null = null;
  for (const i of INTENTIONS) {
    for (const g of i.groupes) {
      if (g.every((r) => contientRadical(m, r)) && (!meilleure || g.length > meilleure.score)) meilleure = { i, score: g.length };
    }
  }
  return meilleure;
}

/** Intention reconnue (la plus précise) ou null. Aucune lecture de donnée. */
export const reconnaitre = (texte: string): Intention | null => scoreIntention(texte)?.i ?? null;

export const estAutorisee = (i: Pick<Intention, "droits">, profil: ProfilAssistant, vue: VueAssistant): boolean =>
  i.droits.some((d) => d.profil === profil && d.vue === vue);

/** Questions que Jules sait traiter POUR CETTE PERSONNE (rôle et vue). */
export const exemplesPour = (profil: ProfilAssistant, vue: VueAssistant): string[] =>
  INTENTIONS.filter((i) => estAutorisee(i, profil, vue)).map((i) => i.exemple);
