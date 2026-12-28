/**
 * D-620 (RG-PA-PAR-01 à 10) : lecture serveur des arrivées (onboarding) et des départs (offboarding) pour les sous-onglets de Talent. SERVEUR UNIQUEMENT.
 * RH_ADMIN en vue RH seulement (refus neutre tracé). Les lignes sont réduites à des catégories et des nombres (jamais de nom, d'e-mail ni d'identifiant) avant le calcul PUR de parcours-regles.
 * Le motif de départ (donnée sensible) ne sort que dans des répartitions de 5 personnes au moins.
 */
import { admin, refuse, tracerRefus, type CtxRec, type Refus } from "@/lib/recrutement/contexte";
import { avancement, categorieDuNiveau, periodeEssai, TACHES } from "@/lib/recrutement/regles";
import { libelleMotifDepart, obligatoiresDepart } from "@/lib/recrutement/cycle-regles";
import { DIRECTIONS } from "./effectifs";
import { indicateursArrivees, indicateursDeparts, type IndicateursArrivees, type IndicateursDeparts, type LigneArrivee, type LigneDepart } from "./parcours-regles";

const nomService = (c: string | null | undefined) => DIRECTIONS.find((d) => d.code === c)?.libelle ?? (c ?? "");
const LIMITE = 5000;
const ans = (de: string, a: string) => Math.max(0, Math.round(((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / (365.25 * 86400000)) * 10) / 10);

export type ReponseArrivees = { statut: "ok"; indicateurs: IndicateursArrivees } | Refus | { statut: "erreur" };
export type ReponseDeparts = { statut: "ok"; indicateurs: IndicateursDeparts } | Refus | { statut: "erreur" };

export async function arriveesPa(ctx: CtxRec, f: { du: string; service?: string | null }): Promise<ReponseArrivees> {
  if (!ctx.estRh) { await tracerRefus(ctx, "pa_onboarding", null, null); return refuse; }
  try {
    const a = admin();
    const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, niveau_retenu").limit(LIMITE);
    if (ob.error) throw new Error("onboardings");
    const obs = ob.data ?? [];
    if (obs.length === 0) return { statut: "ok", indicateurs: indicateursArrivees([], f.du, ctx.dateRef) };
    const ids = obs.map((x) => x.id as string);
    const cs = await a.from("candidatures").select("id, offre_id").in("id", obs.map((x) => x.candidature_id)).limit(LIMITE);
    if (cs.error) throw new Error("candidatures");
    const [of, ts, qs, pts] = await Promise.all([
      a.from("offres_emploi").select("id, type_contrat, niveau_classification, code_service").in("id", [...new Set((cs.data ?? []).map((c) => c.offre_id))]).limit(LIMITE),
      a.from("taches_onboarding").select("onboarding_id, numero, cochee, coche_le").in("onboarding_id", ids).limit(LIMITE * 6),
      a.from("onboarding_questionnaires").select("onboarding_id, reponses").in("onboarding_id", ids).limit(LIMITE),
      a.from("onboarding_points").select("onboarding_id, jalon").in("onboarding_id", ids).limit(LIMITE * 2),
    ]);
    if (of.error || ts.error) throw new Error("taches");
    // suivi 30-60-90 : lecture tolérante (tables absentes tant que la migration correspondante n'est pas appliquée)
    const questionnaires = qs.error ? [] : qs.data ?? [], points = pts.error ? [] : pts.data ?? [];
    const lignes: LigneArrivee[] = [];
    for (const x of obs) {
      const c = (cs.data ?? []).find((y) => y.id === x.candidature_id);
      const o = c ? (of.data ?? []).find((y) => y.id === c.offre_id) : undefined;
      if (!c || !o) continue;
      if (f.service && o.code_service !== f.service) continue;
      const essai = periodeEssai(x.date_arrivee, categorieDuNiveau(x.niveau_retenu ?? o.niveau_classification), o.type_contrat);
      const mes = (ts.data ?? []).filter((y) => y.onboarding_id === x.id);
      const av = avancement(TACHES.map((def) => !!mes.find((y) => y.numero === def.numero)?.cochee), essai.genre !== "date");
      const dates = mes.filter((y) => y.cochee && y.coche_le).map((y) => String(y.coche_le)).sort();
      const q = questionnaires.find((y) => y.onboarding_id === x.id);
      lignes.push({
        service: nomService(o.code_service), contrat: o.type_contrat ?? "", arrivee: String(x.date_arrivee).slice(0, 10), faites: av.faites, total: av.total,
        derniereTache: dates.length ? dates[dates.length - 1] : null, reponses: q ? (q.reponses as number[]) : null,
        j60: points.some((y) => y.onboarding_id === x.id && y.jalon === "j60"), j90: points.some((y) => y.onboarding_id === x.id && y.jalon === "j90"),
      });
    }
    return { statut: "ok", indicateurs: indicateursArrivees(lignes, f.du, ctx.dateRef) };
  } catch { return { statut: "erreur" }; }
}

export async function departsPa(ctx: CtxRec, f: { du: string; service?: string | null }): Promise<ReponseDeparts> {
  if (!ctx.estRh) { await tracerRefus(ctx, "pa_offboarding", null, null); return refuse; }
  try {
    const a = admin();
    const dp = await a.from("departs").select("id_collaborateur, date_depart, motif, statut, ouvert_le").neq("statut", "annule").limit(LIMITE);
    if (dp.error) throw new Error("departs");
    const deps = dp.data ?? [];
    if (deps.length === 0) return { statut: "ok", indicateurs: indicateursDeparts([], f.du, ctx.dateRef) };
    const ids = deps.map((x) => x.id_collaborateur as number);
    const [cl, ts, cm] = await Promise.all([
      a.from("collaborateurs").select("id_collaborateur, code_service, date_embauche").in("id_collaborateur", ids).limit(LIMITE),
      a.from("departs_taches").select("id_collaborateur, code").in("id_collaborateur", ids).limit(LIMITE * 10),
      a.from("courriels_demo").select("depart_id").in("depart_id", ids).limit(LIMITE * 3),
    ]);
    if (cl.error || ts.error) throw new Error("departs liés");
    const courriels = new Set(cm.error ? [] : (cm.data ?? []).map((x) => x.depart_id as number)); // lecture tolérante (colonne ajoutée par la migration 55)
    const oblig = obligatoiresDepart();
    const lignes: LigneDepart[] = [];
    for (const d of deps) {
      const c = (cl.data ?? []).find((y) => y.id_collaborateur === d.id_collaborateur);
      if (f.service && c?.code_service !== f.service) continue;
      const faites = new Set((ts.data ?? []).filter((y) => y.id_collaborateur === d.id_collaborateur).map((y) => y.code as string));
      const date = String(d.date_depart).slice(0, 10);
      lignes.push({
        service: nomService(c?.code_service), motif: libelleMotifDepart(d.motif as string), dateDepart: date, statut: d.statut as string, ouvertLe: String(d.ouvert_le),
        anciennete: c?.date_embauche ? ans(String(c.date_embauche).slice(0, 10), date) : null,
        obligatoiresFaites: oblig.filter((code) => faites.has(code)).length, obligatoiresTotal: oblig.length, courriel: courriels.has(d.id_collaborateur as number),
      });
    }
    return { statut: "ok", indicateurs: indicateursDeparts(lignes, f.du, ctx.dateRef) };
  } catch { return { statut: "erreur" }; }
}
