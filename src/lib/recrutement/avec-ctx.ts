/** Enveloppe commune des actions du module (hors fichier « use server » : ce n'est pas une action appelable). */
import { contexteRec, type CtxRec } from "./contexte";

export type ReponseAction<T> = T | { statut: "session" } | { statut: "erreur" };

export async function avecCtx<T>(f: (ctx: CtxRec) => Promise<T>): Promise<ReponseAction<T>> {
  const c = await contexteRec();
  if (c.etat === "anonyme" || c.etat === "inactif") return { statut: "session" };
  if (c.etat === "erreur") return { statut: "erreur" };
  try {
    return await f(c.ctx);
  } catch {
    return { statut: "erreur" };
  }
}
