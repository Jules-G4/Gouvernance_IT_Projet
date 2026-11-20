/** Résumés pour l'accueil et les tableaux de bord par rôle (RG-ENT-12, 15) : nombres seulement, aucun contenu d'entretien, aucun potentiel. */
import type { CtxRec } from "./contexte";
import { compteursEntretiens } from "./entretien";
import { syntheseObjectifs } from "./objectifs";
import { relancesRecues } from "./relances";

/** `relance` : nombre d'entretiens en retard pour lesquels le service RH a relancé l'évaluateur (RG-ENT-24). Un nombre, jamais un nom. */
export interface ResumeAccueilEntretiens { aTraiter: number; enRetard: number; aLire: number; objectifsEnRetard: number; relance: number }

export async function resumeAccueilEntretiens(ctx: CtxRec): Promise<ResumeAccueilEntretiens> {
  const c = await compteursEntretiens(ctx);
  const s = await syntheseObjectifs(ctx, "moi");
  const relance = (await relancesRecues(ctx)).reduce((n, x) => n + x.nombre, 0);
  return { ...c, objectifsEnRetard: s?.enRetard.length ?? 0, relance };
}
