"use server";
/**
 * Actions serveur du module Recrutement. AUCUNE ne reçoit le rôle, la vue, l'auteur, l'offre d'une carte, la colonne de départ réelle,
 * le statut ni une date calculée : tout est relu ou recalculé sur le serveur (contexteRec, droitSurOffre, droitSurCarte).
 * Le navigateur n'envoie que ses choix. Rien de personnel n'est écrit dans les journaux techniques (P-10).
 */
import { contexteRec, type CtxRec } from "@/lib/recrutement/contexte";
import { annulerOffre, cartesActivesDe, enregistrerOffre, publierOffre } from "@/lib/recrutement/offres";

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

export async function actionEnregistrerOffre(id: string | null, brut: Record<string, unknown>) {
  return avecCtx((ctx) => enregistrerOffre(ctx, id, typeof brut === "object" && brut ? brut : {}));
}
export async function actionPublierOffre(id: string) {
  return avecCtx((ctx) => publierOffre(ctx, id));
}
export async function actionAnnulerOffre(id: string) {
  return avecCtx((ctx) => annulerOffre(ctx, id));
}
export async function actionCartesActives(id: string) {
  return avecCtx((ctx) => cartesActivesDe(ctx, id));
}
