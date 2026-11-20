/**
 * Campagnes (RG-ENT-01 à 04, 12) : RH_ADMIN en vue RH SEULEMENT, contrôlé avant toute lecture ou écriture.
 * Les évaluateurs sont calculés ici (règle du valideur d'absence, freelance remplacé) puis re-contrôlés par la base.
 */
import { estDateIso } from "@/lib/absences/calendrier";
import { admin, echec, nomDe, organisation, refuse, rpc, synchroniser, tracerRefus, idOpaque, type CtxRec, type Echec, type Refus } from "./contexte";
import {
  calculerEvaluateurs, estRetardataire, LIBELLE_STATUT, LIBELLE_TYPE, pourcentComplete, TYPES_CAMPAGNE,
  type StatutEntretien, type TypeCampagne,
} from "./regles";
import { erreurService } from "@/lib/erreurs-base";

const CODES_SERVICE = ["RH", "IT", "COMPTA", "VENTES", "LOG", "MKT", "JUR", "DIR", "ACHAT"];
const CONTRATS = ["CDI", "CDD", "Alternance", "Stage", "Freelance"];

export interface CampagneVue {
  id: string; nom: string; type: TypeCampagne; typeLibelle: string; dateDebut: string; dateCloture: string; population: string;
  lancee: boolean; total: number; signes: number; pourcent: number; retardataires: number; repartition: Record<string, number>;
}
export interface LigneSuivi { id: string; evalue: string; evaluateur: string; evaluateurId: number; statut: StatutEntretien; statutLibelle: string; enRetard: boolean }
export interface ManagerIncomplet { id: number; nom: string; restants: number; total: number }
export interface SuiviVue { campagne: CampagneVue; lignes: LigneSuivi[]; managersIncomplets: ManagerIncomplet[] }

async function autoriseRh(ctx: CtxRec, action: string): Promise<boolean> {
  if (ctx.estRh) return true;
  await tracerRefus(ctx, action, null);
  return false;
}

const libellePopulation = (t: string, v: string | null) => (t === "tous" ? "Tous les collaborateurs" : t === "service" ? `Service ${v}` : `Contrat ${v}`);

interface LigneCampagne { id: string; nom: string; type_campagne: TypeCampagne; date_debut: string; date_cloture: string; population_type: string; population_valeur: string | null; statut: string }

function resume(c: LigneCampagne, entretiens: { statut: StatutEntretien }[], jour: string): CampagneVue {
  const statuts = entretiens.map((e) => e.statut);
  const repartition: Record<string, number> = {};
  for (const s of statuts) repartition[s] = (repartition[s] ?? 0) + 1;
  return {
    id: c.id, nom: c.nom, type: c.type_campagne, typeLibelle: LIBELLE_TYPE[c.type_campagne], dateDebut: c.date_debut, dateCloture: c.date_cloture,
    population: libellePopulation(c.population_type, c.population_valeur), lancee: c.statut === "lancee", total: statuts.filter((s) => s !== "non_realise_depart").length,
    signes: statuts.filter((s) => s === "signe").length, pourcent: pourcentComplete(statuts), repartition,
    retardataires: statuts.filter((s) => estRetardataire(s, c.date_cloture, jour)).length,
  };
}

export async function listeCampagnes(ctx: CtxRec): Promise<{ statut: "ok"; campagnes: CampagneVue[] } | Refus> {
  if (!(await autoriseRh(ctx, "campagnes_liste"))) return refuse;
  const a = admin();
  await synchroniser(ctx, await organisation());
  const c = await a.from("campagnes_entretien").select("id, nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut").order("date_debut", { ascending: false }).limit(200);
  if (c.error) throw erreurService(c.error, "campagnes");
  const e = await a.from("entretiens").select("campagne_id, statut").limit(20000);
  if (e.error) throw erreurService(e.error, "entretiens");
  const parCampagne = new Map<string, { statut: StatutEntretien }[]>();
  for (const x of e.data ?? []) parCampagne.set(x.campagne_id, [...(parCampagne.get(x.campagne_id) ?? []), { statut: x.statut }]);
  return { statut: "ok", campagnes: (c.data ?? []).map((x) => resume(x as LigneCampagne, parCampagne.get(x.id) ?? [], ctx.dateRef)) };
}

export type SaisieCampagne = { nom?: unknown; type?: unknown; debut?: unknown; cloture?: unknown; population?: unknown; valeur?: unknown };

export async function creerCampagne(ctx: CtxRec, brut: SaisieCampagne): Promise<{ statut: "ok"; id: string } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_creer"))) return refuse;
  const champs: Record<string, string> = {};
  const nom = typeof brut.nom === "string" ? brut.nom.trim() : "";
  if (!nom) champs.nom = "Saisis le nom de la campagne.";
  else if (nom.length > 100) champs.nom = "Le nom fait 100 caractères au plus.";
  if (typeof brut.type !== "string" || !(TYPES_CAMPAGNE as readonly string[]).includes(brut.type)) champs.type = "Choisis le type de campagne.";
  const debut = typeof brut.debut === "string" ? brut.debut : "";
  const cloture = typeof brut.cloture === "string" ? brut.cloture : "";
  if (!estDateIso(debut)) champs.debut = "Choisis une date de début valide.";
  if (!estDateIso(cloture)) champs.cloture = "Choisis une date de clôture valide.";
  else if (estDateIso(debut) && cloture <= debut) champs.cloture = "La date de clôture doit être après la date de début.";
  const pop = brut.population === "service" || brut.population === "contrat" ? brut.population : "tous";
  const valeur = pop === "tous" ? null : typeof brut.valeur === "string" ? brut.valeur : "";
  if (pop === "service" && !CODES_SERVICE.includes(valeur ?? "")) champs.valeur = "Choisis un service de la liste.";
  if (pop === "contrat" && !CONTRATS.includes(valeur ?? "")) champs.valeur = "Choisis un type de contrat de la liste.";
  if (Object.keys(champs).length) return echec("ENT_VALIDATION", { champs });
  const r = await rpc("ent_creer_campagne", {
    p_v: { nom, type_campagne: brut.type, date_debut: debut, date_cloture: cloture, population_type: pop, population_valeur: valeur },
    p_auteur: ctx.moi.id, p_libelle: ctx.libelle,
  });
  if (!r.ok) return r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_creer", null), refuse) : echec(r.code);
  return { statut: "ok", id: String(r.id) };
}

export async function lancerCampagne(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; entretiens: number } | Refus | Echec> {
  if (!(await autoriseRh(ctx, "campagne_lancer"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_lancer", null); return refuse; }
  const o = await organisation();
  const r = await rpc("ent_lancer_campagne", { p_id: id, p_evaluateurs: calculerEvaluateurs(o.personnes, ctx.dateRef), p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  if (!r.ok) return r.code === "ENT_INTROUVABLE" || r.code === "ENT_RESERVE_RH" ? (await tracerRefus(ctx, "campagne_lancer", null), refuse) : echec(r.code);
  return { statut: "ok", entretiens: Number(r.entretiens) };
}

export async function suiviCampagne(ctx: CtxRec, id: unknown): Promise<{ statut: "ok"; suivi: SuiviVue } | Refus> {
  if (!(await autoriseRh(ctx, "campagne_suivi"))) return refuse;
  if (!idOpaque(id)) { await tracerRefus(ctx, "campagne_suivi", null); return refuse; }
  const a = admin();
  const o = await organisation();
  await synchroniser(ctx, o);
  const c = await a.from("campagnes_entretien").select("id, nom, type_campagne, date_debut, date_cloture, population_type, population_valeur, statut").eq("id", id).maybeSingle();
  if (c.error) throw erreurService(c.error, "campagne");
  const camp = c.data as LigneCampagne | null;
  if (!camp) { await tracerRefus(ctx, "campagne_suivi", null); return refuse; }
  const e = await a.from("entretiens").select("id, id_evalue, id_evaluateur, statut").eq("campagne_id", id).limit(5000);
  if (e.error) throw erreurService(e.error, "entretiens");
  const lignes: LigneSuivi[] = (e.data ?? []).map((x) => ({
    id: x.id, evalue: nomDe(o, x.id_evalue), evaluateur: nomDe(o, x.id_evaluateur), evaluateurId: x.id_evaluateur, statut: x.statut,
    statutLibelle: LIBELLE_STATUT[x.statut as StatutEntretien], enRetard: estRetardataire(x.statut, camp.date_cloture, ctx.dateRef),
  })).sort((p, q) => p.evalue.localeCompare(q.evalue, "fr"));
  const parManager = new Map<number, { restants: number; total: number }>();
  for (const l of lignes) {
    if (l.statut === "non_realise_depart") continue;
    const m = parManager.get(l.evaluateurId) ?? { restants: 0, total: 0 };
    m.total++; if (l.statut !== "signe") m.restants++;
    parManager.set(l.evaluateurId, m);
  }
  const managersIncomplets = [...parManager.entries()].filter(([, v]) => v.restants > 0)
    .map(([idm, v]) => ({ id: idm, nom: nomDe(o, idm), ...v })).sort((p, q) => q.restants - p.restants || p.nom.localeCompare(q.nom, "fr"));
  return { statut: "ok", suivi: { campagne: resume(camp, lignes, ctx.dateRef), lignes, managersIncomplets } };
}
