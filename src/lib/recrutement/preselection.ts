/**
 * Questions de présélection d'une offre (lot H, RG-REC-64). SERVEUR : droit relu sur l'offre, écriture refaite par la base.
 */
import { admin, droitSurOffre, rpc, type CtxRec } from "./contexte";

export interface QuestionVue { libelle: string; eliminatoire: boolean }
export const MAX_QUESTIONS = 10;

/** Contrôle d'une liste reçue : 10 questions au plus, libellé de 1 à 200 caractères. */
export function validerQuestions(brut: unknown): QuestionVue[] | null {
  if (!Array.isArray(brut) || brut.length > MAX_QUESTIONS) return null;
  const sortie: QuestionVue[] = [];
  for (const q of brut) {
    if (!q || typeof q !== "object") return null;
    const libelle = typeof (q as { libelle?: unknown }).libelle === "string" ? ((q as { libelle: string }).libelle).trim() : "";
    if (libelle.length < 1 || libelle.length > 200) return null;
    sortie.push({ libelle, eliminatoire: (q as { eliminatoire?: unknown }).eliminatoire === true });
  }
  return sortie;
}

export async function listerQuestions(ctx: CtxRec, offreId: string): Promise<{ statut: "ok"; questions: QuestionVue[] } | { statut: "refuse" }> {
  const d = await droitSurOffre(ctx, offreId, "questions_lecture");
  if (!d) return { statut: "refuse" };
  const { data, error } = await admin().from("questions_preselection").select("libelle, eliminatoire, ordre").eq("offre_id", offreId).order("ordre", { ascending: true }).limit(MAX_QUESTIONS);
  if (error) throw new Error("questions");
  return { statut: "ok", questions: (data ?? []).map((x) => ({ libelle: x.libelle as string, eliminatoire: x.eliminatoire as boolean })) };
}

export async function definirQuestions(ctx: CtxRec, offreId: string, brut: unknown): Promise<{ statut: "ok" } | { statut: "echec"; message: string } | { statut: "refuse" }> {
  const d = await droitSurOffre(ctx, offreId, "questions_ecriture");
  if (!d) return { statut: "refuse" };
  const questions = validerQuestions(brut);
  if (!questions) return { statut: "echec", message: "Vérifie les questions : 10 au plus, chacune entre 1 et 200 caractères." };
  const r = await rpc("rec_definir_questions", { p_offre: offreId, p_questions: questions, p_est_rh: ctx.estRh, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (r.ok) return { statut: "ok" };
  const messages: Record<string, string> = {
    REC_QUESTIONS_FIGEES: "Des candidats ont déjà répondu : les questions ne peuvent plus être modifiées.",
    REC_RESERVE_RH: "Seul le RH peut modifier les questions.",
    REC_OFFRE_FERMEE: "Cette offre n'accepte plus de modifications.",
    REC_QUESTIONS_INVALIDES: "Vérifie les questions : 10 au plus, chacune entre 1 et 200 caractères.",
  };
  return { statut: "echec", message: messages[r.code] ?? "Les questions n'ont pas pu être enregistrées. Réessaie." };
}
