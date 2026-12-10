/** D-382 : profils marqués favoris par un manager sur MES offres (7 derniers jours), pour la cloche du RH. Lecture tolérante : 0 si la table manque. */
import { admin, type CtxRec } from "@/lib/recrutement/contexte";

export async function nbFavorisRecents(ctx: CtxRec): Promise<number> {
  const a = admin();
  const depuis = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const f = await a.from("candidature_favoris").select("candidature_id").gte("cree_le", depuis);
  if (f.error || !(f.data ?? []).length) return 0;
  const cand = await a.from("candidatures").select("id, offre_id").in("id", f.data.map((x) => x.candidature_id as string));
  const offres = await a.from("offres_emploi").select("id").eq("cree_par", ctx.moi.id).in("id", [...new Set((cand.data ?? []).map((x) => x.offre_id as string))]);
  const miennes = new Set((offres.data ?? []).map((x) => x.id as string));
  return (cand.data ?? []).filter((x) => miennes.has(x.offre_id as string)).length;
}
