"use server";
/**
 * Action serveur « poserQuestion » (D-084). Elle ne reçoit QUE le texte : identité, rôle, statut et vue sont relus côté serveur.
 */
import { contexteAssistant } from "@/lib/assistant/adaptateurs";
import { poserQuestion } from "@/lib/assistant/service";
import type { ReponseAssistant } from "@/lib/assistant/types";

export async function poserQuestionAction(texte: string): Promise<ReponseAssistant | { statut: "session" } | { statut: "erreur" }> {
  const c = await contexteAssistant();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await poserQuestion(c.ctx, texte);
  } catch {
    return { statut: "erreur" };
  }
}
