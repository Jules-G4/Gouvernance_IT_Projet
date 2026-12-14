/**
 * Équité des évaluations (E-09, RG-ENT-61) : lecture réservée au RH_ADMIN en vue RH ; manager et collaborateur : refus tracé. Un dernier annuel signé par personne.
 */
import { echec, nomDe, organisation, refuse, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { annuelsSignes } from "./signes";
import { calculerEquite, type Equite } from "./equite";

export async function vueEquite(ctx: CtxRec): Promise<{ statut: "ok"; equite: Equite } | Refus | Echec> {
  if (!(ctx.estRh && ctx.vue === "rh")) { await tracerRefus(ctx, "equite_evaluations", null); return refuse; }
  try {
    const o = await organisation();
    const signes = await annuelsSignes();
    const entrees = [...signes.values()].flatMap((l) => (l[0] && l[0].evaluation !== null ? [l[0]] : [])).map((s) => ({
      evaluateurId: s.idEvaluateur, evaluateur: nomDe(o, s.idEvaluateur), service: o.identites.get(s.idEvaluateur)?.service ?? "", evaluation: s.evaluation as number,
    }));
    return { statut: "ok", equite: calculerEquite(entrees) };
  } catch { return echec("ENT_EQUITE"); }
}
