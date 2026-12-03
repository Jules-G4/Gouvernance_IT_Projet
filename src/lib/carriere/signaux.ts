/**
 * Signaux « nouvelle candidature » et repère « Non consultée » (RG-CAR-14, SC-09), côté RH_ADMIN et manager rattaché. SERVEUR UNIQUEMENT.
 * Le périmètre vient de la session (CtxRec relu en base), jamais d'un paramètre : RH_ADMIN en vue RH = toutes les offres ; MANAGER en vue manager =
 * SES offres rattachées ; tout autre rôle = aucun signal. Aucun nom, aucun e-mail : l'intitulé de l'offre et un nombre.
 */
import { admin, type CtxRec } from "@/lib/recrutement/contexte";

export interface SignalOffre { offreId: string; intitule: string; nombre: number }

const peutVoir = (ctx: CtxRec) => ctx.estRh || (ctx.moi.profil === "MANAGER" && ctx.vue === "manager");

export async function signauxNouvellesCandidatures(ctx: CtxRec): Promise<SignalOffre[]> {
  if (!peutVoir(ctx)) return [];
  const r = await admin().rpc("car_signaux", { p_personne: ctx.moi.id, p_rh: ctx.estRh });
  if (r.error || !Array.isArray(r.data)) throw new Error("signaux");
  const tous = (r.data as { offre_id: string; intitule: string; nombre: number }[]).map((x) => ({ offreId: x.offre_id, intitule: x.intitule, nombre: Number(x.nombre) }));
  if (!ctx.estRh) return tous;
  // D-216 : le RH lit toutes les offres, mais ses signaux (bandeau d'accueil, pastilles) ne comptent que les offres qu'il gère
  const mes = await admin().from("offres_emploi").select("id").eq("cree_par", ctx.moi.id).limit(5000);
  if (mes.error) throw new Error("signaux");
  const ids = new Set((mes.data ?? []).map((o) => o.id as string));
  return tous.filter((x) => ids.has(x.offreId));
}

/** Nombre par offre (pour la liste des offres). */
export async function nouvellesParOffre(ctx: CtxRec): Promise<Record<string, number>> {
  return Object.fromEntries((await signauxNouvellesCandidatures(ctx)).map((s) => [s.offreId, s.nombre]));
}

/** Cartes « Site carrière » déjà consultées par la personne parmi celles données (le reste est « Non consultée »). */
export async function cartesNonConsultees(ctx: CtxRec, cartes: { id: string; source: string }[]): Promise<Set<string>> {
  const site = cartes.filter((c) => c.source === "Site carrière").map((c) => c.id);
  if (!peutVoir(ctx) || site.length === 0) return new Set();
  const v = await admin().from("carriere_consultations").select("candidature_id").eq("collaborateur_id", ctx.moi.id).in("candidature_id", site).limit(5000);
  if (v.error) throw new Error("consultations");
  const vues = new Set((v.data ?? []).map((x: { candidature_id: string }) => x.candidature_id));
  return new Set(site.filter((id) => !vues.has(id)));
}

/** Appelé APRÈS le contrôle du droit sur la carte : la personne qui ouvre la fiche vide son propre repère (celui des autres reste). */
export async function marquerConsultee(ctx: CtxRec, carteId: string): Promise<void> {
  if (!peutVoir(ctx)) return;
  const r = await admin().rpc("car_marquer_consultee", { p_carte: carteId, p_personne: ctx.moi.id, p_rh: ctx.estRh });
  if (r.error) throw new Error("consultation");
}

/** Compteur anonyme des envois écartés comme doublons, par offre, RH_ADMIN seulement (M-CAR-64, QRC-09). */
export async function doublonsEcartes(ctx: CtxRec): Promise<Record<string, number>> {
  if (!ctx.estRh) return {};
  const r = await admin().from("carriere_ecartes").select("offre_id, nombre").eq("code", "doublon").limit(20000);
  if (r.error) throw new Error("ecartes");
  const t: Record<string, number> = {};
  for (const x of (r.data ?? []) as { offre_id: string; nombre: number }[]) t[x.offre_id] = (t[x.offre_id] ?? 0) + Number(x.nombre);
  return t;
}
