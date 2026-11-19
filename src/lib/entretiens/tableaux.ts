/** Résumés pour l'accueil et les tableaux de bord par rôle (RG-ENT-12, 15) : nombres seulement, aucun contenu d'entretien, aucun potentiel. */
import type { CtxRec } from "./contexte";
import { compteursEntretiens } from "./entretien";
import { syntheseObjectifs } from "./objectifs";

export interface ResumeAccueilEntretiens { aTraiter: number; enRetard: number; aLire: number; objectifsEnRetard: number }

export async function resumeAccueilEntretiens(ctx: CtxRec): Promise<ResumeAccueilEntretiens> {
  const c = await compteursEntretiens(ctx);
  const s = await syntheseObjectifs(ctx, "moi");
  return { ...c, objectifsEnRetard: s?.enRetard.length ?? 0 };
}
