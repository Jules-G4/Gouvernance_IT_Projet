/**
 * « Mon pipeline » (RG-REC-117, D-278) : règles PURES. Prochaine action d'une candidature active et ordre de la liste.
 * Aucune lecture : les entrées arrivent calculées et filtrées par le serveur (src/lib/recrutement/pipeline.ts).
 */
import { mentionEtape, type Colonne } from "./regles";

export type ActionPipeline = "debriefer" | "trier" | "planifier" | "relancer" | "entretien_a_venir" | "reponse_attendue";

export const LIBELLE_ACTION: Record<ActionPipeline, string> = {
  debriefer: "À débriefer",
  trier: "À trier",
  planifier: "Entretien à planifier",
  relancer: "À relancer",
  entretien_a_venir: "Entretien à venir",
  reponse_attendue: "Réponse attendue",
};

/** RG-REC-117 point 3 : ordre des actions (les actions qui demandent un geste du RH d'abord). */
const RANG: Record<ActionPipeline, number> = { debriefer: 0, trier: 1, planifier: 2, relancer: 3, entretien_a_venir: 4, reponse_attendue: 5 };
export const actionAFaire = (a: ActionPipeline) => RANG[a] <= RANG.relancer;

export interface EntreePipeline {
  colonne: Colonne;
  joursEtape: number;
  /** Entretien planifié le plus récent (non annulé) : date AAAA-MM-JJ, ou null. */
  entretien: string | null;
}

/** RG-REC-117 point 2 : prochaine action selon l'étape, l'ancienneté dans l'étape et l'entretien. */
export function actionPipeline(e: EntreePipeline, dateRef: string): ActionPipeline {
  switch (e.colonne) {
    case "Nouveau": return "trier";
    case "Présélectionné": return "planifier";
    case "Entretien planifié":
      if (e.entretien === null) return "planifier";
      return e.entretien.slice(0, 10) < dateRef.slice(0, 10) ? "debriefer" : "entretien_a_venir";
    default: return mentionEtape(e.colonne, e.joursEtape)?.attention ? "relancer" : "reponse_attendue"; // Offre envoyée
  }
}

/** RG-REC-117 point 3 : tri : actions à faire d'abord (rang), puis les plus anciennes dans l'étape, puis le nom. */
export function trierPipeline<T extends { action: ActionPipeline; joursEtape: number; nom: string; prenom: string }>(lignes: T[]): T[] {
  return [...lignes].sort((a, b) => RANG[a.action] - RANG[b.action] || b.joursEtape - a.joursEtape || a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr"));
}

/** Compteurs par action (bandeau de la page), actions vides omises. */
export function compterActions(lignes: { action: ActionPipeline }[]): { action: ActionPipeline; nombre: number }[] {
  const n = new Map<ActionPipeline, number>();
  for (const l of lignes) n.set(l.action, (n.get(l.action) ?? 0) + 1);
  return (Object.keys(RANG) as ActionPipeline[]).filter((a) => n.has(a)).map((a) => ({ action: a, nombre: n.get(a)! }));
}
