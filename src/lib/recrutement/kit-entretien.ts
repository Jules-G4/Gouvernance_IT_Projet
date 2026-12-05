/**
 * D-289 (RG-REC-123) : kit d'entretien, calcul PUR. Deux questions suggérées par compétence de l'offre :
 * une question propre à la famille de la compétence (repérée par mots-clés) et une question comportementale (méthode STAR).
 * Aide à la préparation seulement : aucune réponse attendue n'est notée, aucun score (RG-REC-27).
 */
export type AvisEvaluateur = "oui" | "non";
export const AVIS_LIBELLE: Record<"" | AvisEvaluateur, string> = { "": "À choisir", oui: "Oui, je recommande", non: "Non, je ne recommande pas" };
export const estAvis = (v: unknown): v is AvisEvaluateur => v === "oui" || v === "non";

const sansAccents = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const FAMILLES: { mots: string[]; question: (c: string) => string }[] = [
  { mots: ["manag", "encadr", "leadership", "equipe"], question: () => "Racontez une fois où vous avez dû faire progresser ou recadrer une personne de votre équipe : qu'avez-vous fait, et qu'est-ce que cela a changé ?" },
  { mots: ["client", "commercial", "vente", "negoci", "relation"], question: () => "Parlez-moi d'un client ou d'un interlocuteur difficile : quelle était sa demande, comment avez-vous répondu, quel a été le résultat ?" },
  { mots: ["communic", "redaction", "present", "anglais"], question: (c) => `Donnez un exemple où votre maîtrise de « ${c} » a fait la différence auprès de votre public : que fallait-il faire passer, et comment ?` },
  { mots: ["projet", "planif", "organis", "coordin", "pilotage"], question: () => "Décrivez un projet qui a dérapé (délai, budget, périmètre) : comment l'avez-vous repéré et qu'avez-vous décidé ?" },
  { mots: ["analys", "donnee", "excel", "report", "sql", "statist", "tableau"], question: (c) => `Montrez-moi comment vous utiliseriez « ${c} » pour répondre à une question concrète du métier : par quoi commencez-vous, que livrez-vous ?` },
  { mots: ["paie", "sirh", "droit", "comptab", "fiscal", "juridi", "reglement"], question: (c) => `Quelle règle ou quel cas complexe en « ${c} » avez-vous dû appliquer récemment ? Comment avez-vous vérifié que c'était juste ?` },
];

/** Deux questions pour une compétence (vide : aucune). */
export function questionsKit(competence: string): string[] {
  const c = competence.replace(/^Compétence\s*:\s*/i, "").trim();
  if (!c) return [];
  const n = sansAccents(c);
  const famille = FAMILLES.find((f) => f.mots.some((m) => n.includes(m)));
  const star = `Décrivez une situation précise où vous avez mobilisé « ${c} » : le contexte, ce que vous avez fait vous-même, et le résultat.`;
  const seconde = famille ? famille.question(c) : `Quelle difficulté avez-vous rencontrée avec « ${c} », et comment l'avez-vous surmontée ?`;
  return [star, seconde];
}
