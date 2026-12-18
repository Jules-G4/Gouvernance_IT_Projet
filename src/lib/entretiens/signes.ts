/** Entretiens annuels SIGNÉS (RG-ENT-15, 16, 17, 19) : seuls les annuels comptent ; mi-année et parcours n'ont aucun effet. */
import { admin } from "./contexte";
import type { ModeMesure, SensMesure, StatutObjectif } from "./regles";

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

export interface MesureLigne { mode: ModeMesure; cible: number | null; unite: string | null; sens: SensMesure; depart: number | null; realise: number | null; pct: number; commentaireAvancement: string | null }
export interface ObjectifLigne { id: string; entretienId: string; rang: number; intitule: string; indicateur: string | null; echeance: string | null; poids: number; statut: StatutObjectif; commentaire: string | null; majLe: string | null; mesure: MesureLigne }

const MESURE_PAR_DEFAUT: MesureLigne = { mode: "qualitatif", cible: null, unite: null, sens: "augmenter", depart: null, realise: null, pct: 0, commentaireAvancement: null };

export async function objectifsDes(entretienIds: string[]): Promise<ObjectifLigne[]> {
  if (!entretienIds.length) return [];
  const base = "id, entretien_id, rang, intitule, indicateur, echeance, poids, statut_suivi, commentaire_suivi, maj_le";
  const mesure = `${base}, mode_mesure, cible, unite, realise_valide, pct_valide, commentaire_avancement`;
  let r = await admin().from("entretien_objectifs").select(`${mesure}, sens, depart`).in("entretien_id", entretienIds).limit(20000);
  // Migration « objectifs à réduire » pas encore appliquée : tout est « à atteindre »
  if (r.error) r = (await admin().from("entretien_objectifs").select(mesure).in("entretien_id", entretienIds).limit(20000)) as typeof r;
  // Migration E-02a pas encore appliquée : objectifs qualitatifs à 0 %, le reste fonctionne comme avant
  if (r.error) r = (await admin().from("entretien_objectifs").select(base).in("entretien_id", entretienIds).limit(20000)) as typeof r;
  if (r.error) throw new Error("objectifs");
  return (r.data ?? []).map((x: Record<string, unknown>) => ({
    id: x.id as string, entretienId: x.entretien_id as string, rang: x.rang as number, intitule: x.intitule as string, indicateur: x.indicateur as string | null, echeance: x.echeance as string | null, poids: x.poids as number,
    statut: x.statut_suivi as StatutObjectif, commentaire: x.commentaire_suivi as string | null, majLe: x.maj_le as string | null,
    mesure: x.mode_mesure === undefined ? MESURE_PAR_DEFAUT : {
      mode: x.mode_mesure as ModeMesure, cible: x.cible === null ? null : Number(x.cible), unite: x.unite as string | null,
      sens: (x.sens as SensMesure | undefined) ?? "augmenter", depart: x.depart === null || x.depart === undefined ? null : Number(x.depart),
      realise: x.realise_valide === null ? null : Number(x.realise_valide), pct: Number(x.pct_valide ?? 0), commentaireAvancement: x.commentaire_avancement as string | null,
    },
  })).sort((p, q) => p.rang - q.rang);
}
