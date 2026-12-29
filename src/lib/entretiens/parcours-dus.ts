/**
 * Entretiens de parcours « dus » (RG-ENT-27, E-06, CDC §8.1). RH_ADMIN en vue RH seulement (A1) : calcul côté serveur, refus tracé sinon.
 * Données lues : date d'embauche, contrat, date du dernier entretien de parcours SIGNÉ. Aucun contenu d'entretien, note ni potentiel.
 */
import { admin, organisation, nomDe, refuse, tracerRefus, vueDeGestion, type CtxRec, type Refus } from "./contexte";
import { parcoursDu, type MotifParcoursDu } from "./regles";

export interface LigneParcoursDu { id: number; nom: string; service: string; motif: MotifParcoursDu; echeance: string; enRetard: boolean; dernierParcours: string | null }

export async function listeParcoursDus(ctx: CtxRec): Promise<{ statut: "ok"; lignes: LigneParcoursDu[] } | Refus> {
  if (!ctx.estRh || !vueDeGestion(ctx)) { await tracerRefus(ctx, "parcours_dus", null); return refuse; }
  const a = admin();
  const o = await organisation();
  const c = await a.from("campagnes_entretien").select("id, statut").eq("type_campagne", "parcours").limit(500);
  if (c.error) throw new Error("campagnes");
  const ouvertes = new Set((c.data ?? []).filter((x) => x.statut === "lancee").map((x) => x.id as string));
  const tous = (c.data ?? []).map((x) => x.id as string);
  const dernier = new Map<number, string>();
  const dansOuverte = new Set<number>();
  if (tous.length) {
    const e = await a.from("entretiens").select("campagne_id, id_evalue, statut, finalise_le").in("campagne_id", tous).limit(20000);
    if (e.error) throw new Error("entretiens");
    for (const x of e.data ?? []) {
      if (x.statut === "signe" && x.finalise_le) {
        const d = String(x.finalise_le).slice(0, 10);
        if (d > (dernier.get(x.id_evalue) ?? "")) dernier.set(x.id_evalue, d);
      }
      if (ouvertes.has(x.campagne_id) && !["signe", "annule", "non_realise_depart"].includes(x.statut)) dansOuverte.add(x.id_evalue);
    }
  }
  const lignes: LigneParcoursDu[] = [];
  for (const p of o.personnes.values()) {
    if (dansOuverte.has(p.id)) continue;
    const du = parcoursDu(p, dernier.get(p.id) ?? null, ctx.dateRef);
    if (du) lignes.push({ id: p.id, nom: nomDe(o, p.id), service: p.codeService, dernierParcours: dernier.get(p.id) ?? null, ...du });
  }
  lignes.sort((x, y) => x.echeance.localeCompare(y.echeance) || x.id - y.id);
  return { statut: "ok", lignes };
}
