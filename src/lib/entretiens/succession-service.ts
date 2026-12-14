/**
 * Plan de succession (RG-ENT-50 à 54, D-443 lot 3) : lecture et décisions, SERVEUR. RH_ADMIN en vue RH SEUL (prompt initial E-04) :
 * ni le collaborateur, ni son manager, ni le manager en vue Manager ; toute autre demande est refusée et tracée (jamais d'indice).
 * Propositions par règles explicites avec leur « pourquoi » : compétences communes, souhait vers le poste, potentiel ; la RH décide.
 */
import { admin, nomDe, organisation, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus, echec } from "./contexte";
import { competencesDuPoste, vivierSuccession, type CandidatSuccession } from "./succession";
import { normaliser } from "@/lib/recherche";

export type Horizon = "maintenant" | "1_2_ans" | "3_ans_et_plus";
export const LIBELLE_HORIZON: Record<Horizon, string> = { maintenant: "Prêt maintenant", "1_2_ans": "Prêt dans 1 à 2 ans", "3_ans_et_plus": "Prêt dans 3 ans et plus" };
export interface PersonneSucc { id: number; nom: string; service: string; poste: string }
export interface Retenu extends PersonneSucc { horizon: Horizon }
export interface Proposition extends PersonneSucc { taux: number; communes: string[]; manquantes: string[]; niveau: "pret" | "a_developper"; souhait: boolean; potentiel: number | null }
export interface PosteCle {
  intitule: string; service: string; titulaires: string[]; competences: string[]; retenus: Retenu[]; propositions: Proposition[];
  ecartes: number; risque: boolean; sansCompetence: boolean;
}
export interface VueSuccession { postes: PosteCle[]; marquables: string[]; synthese: { postesCles: number; sansSuccesseur: number; pretsMaintenant: number } }

const HORIZONS = new Set<string>(["maintenant", "1_2_ans", "3_ans_et_plus"]);
const peutVoir = (ctx: CtxRec) => ctx.estRh && ctx.vue === "rh";
const liste = (t: string | null | undefined) => String(t ?? "").split("|").map((c) => c.trim()).filter(Boolean);

export async function vueSuccession(ctx: CtxRec): Promise<{ statut: "ok"; vue: VueSuccession } | Refus> {
  if (!peutVoir(ctx)) { await tracerRefus(ctx, "succession_lecture", null); return refuse; }
  const a = admin();
  const o = await organisation();
  const [cles, dec, fiches, offres, pot, souh] = await Promise.all([
    a.from("postes_cles").select("intitule").limit(500),
    a.from("succession_decisions").select("intitule, collaborateur_id, decision, horizon").limit(5000),
    a.from("collaborateurs").select("id_collaborateur, competences_cles").limit(5000),
    a.from("offres_emploi").select("intitule, competences").limit(1000),
    a.from("potentiels").select("id_collaborateur, valeur").limit(5000),
    a.from("entretien_souhaits").select("entretien_id, type_souhait, poste_vise").not("poste_vise", "is", null).limit(5000),
  ]);
  if (cles.error || dec.error || fiches.error || offres.error || pot.error || souh.error) throw new Error("succession");
  // souhait le plus récent par personne (entretiens non brouillon)
  const ids = (souh.data ?? []).map((s) => s.entretien_id);
  const ents = ids.length ? await a.from("entretiens").select("id, id_evalue, modifie_le, statut").in("id", ids).neq("statut", "brouillon").limit(5000) : { data: [], error: null };
  if (ents.error) throw new Error("succession");
  const dernier = new Map<number, { le: string; poste: string; type: string | null }>();
  const parId = new Map((souh.data ?? []).map((s) => [s.entretien_id, s]));
  for (const e of ents.data ?? []) {
    const s = parId.get(e.id); if (!s) continue;
    const vu = dernier.get(e.id_evalue);
    if (!vu || e.modifie_le > vu.le) dernier.set(e.id_evalue, { le: e.modifie_le, poste: s.poste_vise ?? "", type: s.type_souhait ?? null });
  }
  const comp = new Map((fiches.data ?? []).map((f) => [f.id_collaborateur as number, liste(f.competences_cles)]));
  const potentiel = new Map((pot.data ?? []).map((p) => [p.id_collaborateur as number, p.valeur as number]));
  const actifs = [...o.personnes.values()].filter((p) => p.dateEmbauche <= ctx.dateRef && (p.dateFin === null || p.dateFin >= ctx.dateRef) && p.typeContrat !== "Freelance" && p.typeContrat !== "Stage");
  const pers = (id: number): PersonneSucc => { const i = o.identites.get(id)!; return { id, nom: nomDe(o, id), service: i.service, poste: i.poste }; };
  const decisions = new Map<string, Map<number, { decision: string; horizon: Horizon | null }>>();
  for (const d of dec.data ?? []) {
    if (!decisions.has(d.intitule)) decisions.set(d.intitule, new Map());
    decisions.get(d.intitule)!.set(d.collaborateur_id, { decision: d.decision, horizon: HORIZONS.has(d.horizon ?? "") ? (d.horizon as Horizon) : null });
  }
  const postes: PosteCle[] = [];
  for (const { intitule } of [...(cles.data ?? [])].sort((x, y) => x.intitule.localeCompare(y.intitule, "fr"))) {
    const titulaires = actifs.filter((p) => o.identites.get(p.id)?.poste === intitule);
    const tit = new Set(titulaires.map((t) => t.id));
    const competences = competencesDuPoste([...titulaires.map((t) => comp.get(t.id) ?? []), ...(offres.data ?? []).filter((x) => normaliser(x.intitule) === normaliser(intitule)).map((x) => x.competences ?? [])]);
    const deja = decisions.get(intitule) ?? new Map();
    const candidats: CandidatSuccession[] = actifs.filter((p) => !deja.has(p.id)).map((p) => ({
      id: p.id, competences: comp.get(p.id) ?? [], interesse: normaliser(dernier.get(p.id)?.poste ?? "") === normaliser(intitule) ? true : null,
    }));
    const propositions: Proposition[] = vivierSuccession(competences, tit, candidats).slice(0, 5).map((s) => ({
      ...pers(s.id), taux: s.taux, communes: s.communes, manquantes: s.manquantes, niveau: s.niveau, souhait: s.interesse === true, potentiel: potentiel.get(s.id) ?? null,
    }));
    const retenus: Retenu[] = [...deja].filter(([, d]) => d.decision === "retenu" && d.horizon).map(([id, d]) => ({ ...pers(id), horizon: d.horizon! })).filter((r) => o.identites.has(r.id));
    postes.push({
      intitule, service: titulaires[0] ? o.identites.get(titulaires[0].id)!.service : "", titulaires: titulaires.map((t) => nomDe(o, t.id)),
      competences, retenus, propositions, ecartes: [...deja.values()].filter((d) => d.decision === "ecarte").length,
      risque: retenus.length === 0, sansCompetence: competences.length === 0,
    });
  }
  const pris = new Set(postes.map((p) => p.intitule));
  const marquables = [...new Set(actifs.map((p) => o.identites.get(p.id)!.poste))].filter((x) => x && !pris.has(x)).sort((x, y) => x.localeCompare(y, "fr"));
  return { statut: "ok", vue: { postes, marquables, synthese: { postesCles: postes.length, sansSuccesseur: postes.filter((p) => p.risque).length, pretsMaintenant: postes.reduce((n, p) => n + p.retenus.filter((r) => r.horizon === "maintenant").length, 0) } } };
}

export async function marquerPosteCle(ctx: CtxRec, intitule: unknown, actif: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!peutVoir(ctx) || typeof intitule !== "string" || typeof actif !== "boolean") { await tracerRefus(ctx, "succession_poste", null); return refuse; }
  const r = await rpc("succ_poste_cle", { p_auteur: ctx.moi.id, p_intitule: intitule, p_actif: actif });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_DROIT") { await tracerRefus(ctx, "succession_poste", null); return refuse; }
  return echec(r.code);
}

export async function deciderSuccesseur(ctx: CtxRec, intitule: unknown, collab: unknown, decision: unknown, horizon: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!peutVoir(ctx) || typeof intitule !== "string" || typeof collab !== "number" || !Number.isInteger(collab) || typeof decision !== "string") { await tracerRefus(ctx, "succession_decision", null); return refuse; }
  const r = await rpc("succ_decider", { p_auteur: ctx.moi.id, p_intitule: intitule, p_collab: collab, p_decision: decision, p_horizon: typeof horizon === "string" ? horizon : null });
  if (r.ok) return { statut: "ok" };
  if (r.code === "ENT_DROIT") { await tracerRefus(ctx, "succession_decision", null); return refuse; }
  return echec(r.code);
}
