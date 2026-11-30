/** Entretiens annuels SIGNÉS (RG-ENT-15, 16, 17, 19) : seuls les annuels comptent ; mi-année et parcours n'ont aucun effet. */
import { admin } from "./contexte";
import type { StatutObjectif } from "./regles";

export interface Signe { id: string; campagneId: string; campagne: string; idEvalue: number; idEvaluateur: number; evaluation: number | null; signeLe: string }

/** Tous les annuels signés, du plus récent au plus ancien pour chaque personne. */
export async function annuelsSignes(): Promise<Map<number, Signe[]>> {
  const a = admin();
  const c = await a.from("campagnes_entretien").select("id, nom").eq("type_campagne", "annuel").limit(500);
  if (c.error) throw new Error("campagnes");
  const noms = new Map((c.data ?? []).map((x) => [x.id as string, x.nom as string]));
  const par = new Map<number, Signe[]>();
  if (!noms.size) return par;
  const e = await a.from("entretiens").select("id, campagne_id, id_evalue, id_evaluateur, evaluation_globale, finalise_le").eq("statut", "signe").in("campagne_id", [...noms.keys()]).limit(20000);
  if (e.error) throw new Error("signes");
  for (const x of e.data ?? []) {
    const l = par.get(x.id_evalue) ?? [];
    l.push({ id: x.id, campagneId: x.campagne_id, campagne: noms.get(x.campagne_id) ?? "", idEvalue: x.id_evalue, idEvaluateur: x.id_evaluateur, evaluation: x.evaluation_globale, signeLe: x.finalise_le });
    par.set(x.id_evalue, l);
  }
  for (const l of par.values()) l.sort((p, q) => q.signeLe.localeCompare(p.signeLe) || q.id.localeCompare(p.id));
  return par;
}

/** RG-ENT-29 : date de finalisation du dernier entretien de PARCOURS PROFESSIONNEL signé, par personne évaluée. */
export async function derniersParcoursSignes(): Promise<Map<number, string>> {
  const a = admin();
  const c = await a.from("campagnes_entretien").select("id").eq("type_campagne", "parcours").limit(500);
  if (c.error) throw new Error("campagnes");
  const ids = (c.data ?? []).map((x) => x.id as string);
  const dernier = new Map<number, string>();
  if (!ids.length) return dernier;
  const e = await a.from("entretiens").select("id_evalue, finalise_le").eq("statut", "signe").in("campagne_id", ids).limit(20000);
  if (e.error) throw new Error("signes");
  for (const x of e.data ?? []) {
    const d = String(x.finalise_le).slice(0, 10);
    if ((dernier.get(x.id_evalue) ?? "") < d) dernier.set(x.id_evalue, d);
  }
  return dernier;
}

export interface ObjectifLigne { id: string; entretienId: string; rang: number; intitule: string; indicateur: string | null; echeance: string | null; poids: number; statut: StatutObjectif; commentaire: string | null; majLe: string | null }

export async function objectifsDes(entretienIds: string[]): Promise<ObjectifLigne[]> {
  if (!entretienIds.length) return [];
  const r = await admin().from("entretien_objectifs").select("id, entretien_id, rang, intitule, indicateur, echeance, poids, statut_suivi, commentaire_suivi, maj_le").in("entretien_id", entretienIds).limit(20000);
  if (r.error) throw new Error("objectifs");
  return (r.data ?? []).map((x) => ({
    id: x.id, entretienId: x.entretien_id, rang: x.rang, intitule: x.intitule, indicateur: x.indicateur, echeance: x.echeance, poids: x.poids,
    statut: x.statut_suivi, commentaire: x.commentaire_suivi, majLe: x.maj_le,
  })).sort((p, q) => p.rang - q.rang);
}
