"use server";
/**
 * Actions serveur de l'assistant (D-084, D-100). Elles ne reçoivent QUE le texte tapé ou le code d'une question récente :
 * identité, rôle, statut et vue sont relus côté serveur. Aucun identifiant de personne n'est lu dans la requête.
 */
import { contexteAssistant } from "@/lib/assistant/adaptateurs";
import { poserQuestion, poserQuestionTiroir, rejouerParCode, textesDeFiches } from "@/lib/assistant/service";
import type { ReponseAssistant, ReponseTiroir } from "@/lib/assistant/types";

type Echec = { statut: "session" } | { statut: "erreur" };

export async function poserQuestionAction(texte: string): Promise<ReponseAssistant | Echec> {
  const c = await contexteAssistant();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await poserQuestion(c.ctx, texte);
  } catch {
    return { statut: "erreur" };
  }
}

/** Question du tiroir : mêmes contrôles que `poserQuestionAction`, plus l'autorisation de mémoriser décidée ici, sur le serveur. */
export async function poserQuestionTiroirAction(texte: string): Promise<ReponseTiroir | Echec> {
  const c = await contexteAssistant();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await poserQuestionTiroir(c.ctx, texte);
  } catch {
    return { statut: "erreur" };
  }
}

/** Rejeu d'une question récente PAR SON CODE : validé contre la liste fermée du rôle et de la vue ; sinon la même réponse neutre. */
export async function rejouerCodeAction(code: string): Promise<ReponseTiroir | Echec> {
  const c = await contexteAssistant();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await rejouerParCode(c.ctx, code);
  } catch {
    return { statut: "erreur" };
  }
}

/** Restauration du fil après rechargement : le serveur recalcule le texte des fiches valides ; les codes inconnus ou sensibles sont ignorés. */
export async function restaurerFilAction(codes: string[]): Promise<{ code: string; texte: string; lignes: string[] }[]> {
  const c = await contexteAssistant();
  if (c.etat !== "actif") return [];
  try {
    return await textesDeFiches(c.ctx, codes);
  } catch {
    return [];
  }
}
