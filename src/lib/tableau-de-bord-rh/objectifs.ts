/** D-672 : lecture et enregistrement des objectifs d'indicateurs. SERVEUR UNIQUEMENT ; enregistrement réservé à la RH (RH_ADMIN en vue RH), refus neutre tracé. */
import { admin, echec, refuse, tracerRefus, type CtxRec, type Echec, type Refus } from "@/lib/recrutement/contexte";
import { estCodeObjectif, INDICATEURS_OBJECTIF, lireValeurObjectif, type Objectif } from "./objectifs-regles";

/** Table absente (migration 68 non jouée) ou en panne : aucun objectif, la page reste lisible. */
export async function lireObjectifs(): Promise<Objectif[]> {
  const { data, error } = await admin().from("objectifs_indicateurs").select("code, sens, valeur");
  if (error) return [];
  return (data ?? []).filter((x) => estCodeObjectif(x.code)).map((x) => ({ code: x.code as Objectif["code"], sens: x.sens as Objectif["sens"], valeur: Number(x.valeur) }));
}

export async function enregistrerObjectif(ctx: CtxRec, code: unknown, valeur: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "objectif_pa_ecriture", null, null); return refuse; }
  if (!estCodeObjectif(code)) return echec("PA_OBJECTIF_CODE");
  const a = admin();
  if (valeur === "" || valeur === null) {
    const r = await a.from("objectifs_indicateurs").delete().eq("code", code);
    if (r.error) throw new Error("objectif");
    return { statut: "ok" };
  }
  const v = lireValeurObjectif(valeur);
  if (v === null) return echec("PA_OBJECTIF_VALEUR");
  const r = await a.from("objectifs_indicateurs").upsert({ code, sens: INDICATEURS_OBJECTIF[code].sens, valeur: v, modifie_par: ctx.moi.id, modifie_le: new Date().toISOString() });
  if (r.error) throw new Error("objectif");
  return { statut: "ok" };
}
