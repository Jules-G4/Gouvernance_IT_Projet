/**
 * Relances des évaluateurs en retard (RG-ENT-24) : ce que l'évaluateur lit dans son interface et dans « À faire maintenant ».
 * Un NOMBRE d'entretiens et le nom de la campagne seulement : jamais un nom de personne évaluée, jamais un potentiel (RG-ENT-26).
 * Le nombre est recompté à la lecture : il tombe à zéro (et la relance disparaît) dès que les entretiens sont signés ou la campagne annulée.
 */
import { admin, vueDeGestion, type CtxRec } from "./contexte";

export interface RelanceRecue { campagne: string; nombre: number; jour: string }

const FENETRE_JOURS = 14;

function ilYa(jour: string, jours: number): string {
  const d = new Date(`${jour}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - jours);
  return d.toISOString().slice(0, 10);
}

export async function relancesRecues(ctx: CtxRec): Promise<RelanceRecue[]> {
  if (!vueDeGestion(ctx)) return [];                                 // l'évaluateur agit en vue manager ou RH, jamais en vue collaborateur
  const a = admin();
  const r = await a.from("relances_evaluateurs").select("campagne_id, jour").eq("id_evaluateur", ctx.moi.id).limit(500);
  if (r.error) throw new Error("relances");
  const depuis = ilYa(ctx.dateRef, FENETRE_JOURS);
  const recentes = new Map<string, string>();
  for (const x of r.data ?? []) {
    const j = String(x.jour).slice(0, 10);
    if (j >= depuis && j <= ctx.dateRef && (recentes.get(x.campagne_id) ?? "") < j) recentes.set(x.campagne_id, j);
  }
  if (!recentes.size) return [];
  const ids = [...recentes.keys()];
  const c = await a.from("campagnes_entretien").select("id, nom, statut, date_cloture").in("id", ids).limit(100);
  const e = await a.from("entretiens").select("campagne_id, statut").eq("id_evaluateur", ctx.moi.id).in("campagne_id", ids).limit(5000);
  if (c.error || e.error) throw new Error("relances");
  const lignes: RelanceRecue[] = [];
  for (const k of c.data ?? []) {
    if (k.statut !== "lancee") continue;                              // campagne annulée : plus de relance (RG-ENT-22)
    const nombre = (e.data ?? []).filter((x) => x.campagne_id === k.id && ["brouillon", "en_cours", "soumis"].includes(x.statut) && ctx.dateRef > k.date_cloture).length;
    if (nombre > 0) lignes.push({ campagne: k.nom, nombre, jour: recentes.get(k.id) ?? "" });
  }
  return lignes.sort((p, q) => q.jour.localeCompare(p.jour) || p.campagne.localeCompare(q.campagne, "fr"));
}
