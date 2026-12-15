/**
 * Cockpit RH « Pilotage des entretiens » (RG-ENT-73, D-478) : lecture seule, RH_ADMIN en vue RH seulement ; refus tracé pour tout autre profil ou vue.
 * Le navigateur n'envoie rien : campagnes, entretiens, services et créneaux sont relus sur le serveur.
 */
import { admin, nomDe, organisation, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { listeCampagnes } from "./campagnes";
import { calculerPilotage, type EntretienPil, type VuePilotage } from "./pilotage";
import type { StatutEntretien } from "./regles";

export async function vuePilotage(ctx: CtxRec): Promise<{ statut: "ok"; vue: VuePilotage } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "pilotage", null); return refuse; }
  const l = await listeCampagnes(ctx);
  if (l.statut !== "ok") return refuse;
  const lancees = l.campagnes.filter((c) => c.lancee && c.etat !== "annulee");
  if (lancees.length === 0) return { statut: "ok", vue: calculerPilotage([], [], ctx.dateRef, () => "") };
  const o = await organisation();
  const a = admin();
  const e = await a.from("entretiens").select("id, campagne_id, id_evalue, id_evaluateur, statut").in("campagne_id", lancees.map((c) => c.id)).limit(10000);
  if (e.error) throw new Error("entretiens");
  const ouverts = (e.data ?? []).filter((x) => x.statut === "brouillon" || x.statut === "en_cours").map((x) => x.id as string);
  const choisis = new Set<string>();
  if (ouverts.length) {
    const c = await a.from("entretien_creneaux").select("entretien_id").eq("statut", "choisi").in("entretien_id", ouverts).limit(10000);
    if (c.error) throw new Error("creneaux");
    for (const x of c.data ?? []) choisis.add(x.entretien_id as string);
  }
  const entretiens: EntretienPil[] = (e.data ?? []).map((x) => ({
    campagneId: x.campagne_id as string, evalueId: x.id_evalue as number, evaluateurId: x.id_evaluateur as number, statut: x.statut as StatutEntretien,
    service: o.identites.get(x.id_evalue as number)?.service ?? "—", aCreneau: choisis.has(x.id as string),
  }));
  return {
    statut: "ok",
    vue: calculerPilotage(lancees.map((c) => ({ id: c.id, nom: c.nom, typeLibelle: c.typeLibelle, dateCloture: c.dateCloture, etat: c.etat })), entretiens, ctx.dateRef, (id) => nomDe(o, id)),
  };
}
