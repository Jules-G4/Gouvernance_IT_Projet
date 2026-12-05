/**
 * « Mon pipeline » (RG-REC-117, D-278) : toutes les candidatures actives des offres publiées que la personne RH gère, avec la prochaine action.
 * SERVEUR UNIQUEMENT. Droit : RH_ADMIN en vue RH (relu dans le contexte) ; tout autre profil ou vue : refus neutre tracé.
 * Liste blanche : nom, prénom, offre, étape, jours dans l'étape (RG-REC-116), date du dernier entretien ; jamais e-mail, téléphone ni compétences.
 */
import { admin, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { actionPipeline, trierPipeline, type ActionPipeline } from "./pipeline-regles";
import { COLONNES_ACTIVES, entreeDansEtape, joursDansEtape, type Colonne } from "./regles";

export interface LignePipeline { id: string; nom: string; prenom: string; offreId: string; offre: string; colonne: Colonne; joursEtape: number; entretien: string | null; action: ActionPipeline }

export async function monPipeline(ctx: CtxRec): Promise<{ statut: "ok"; lignes: LignePipeline[] } | Refus> {
  if (!ctx.estRh) { await tracerRefus(ctx, "pipeline", null, null); return refuse; }
  const a = admin();
  const of = await a.from("offres_emploi").select("id, intitule").eq("cree_par", ctx.moi.id).eq("statut", "publiee").limit(500);
  if (of.error) throw new Error("offres");
  const offres = new Map((of.data ?? []).map((o) => [o.id as string, o.intitule as string]));
  if (offres.size === 0) return { statut: "ok", lignes: [] };
  const ca = await a.from("candidatures").select("id, nom, prenom, offre_id, colonne, date_candidature").in("offre_id", [...offres.keys()]).in("colonne", [...COLONNES_ACTIVES]).limit(5000);
  if (ca.error) throw new Error("candidatures");
  const cands = ca.data ?? [];
  if (cands.length === 0) return { statut: "ok", lignes: [] };
  const ids = cands.map((c) => c.id as string);
  const [hi, en] = await Promise.all([
    a.from("historique_candidature").select("candidature_id, colonne_arrivee, cree_le").in("candidature_id", ids).limit(50000),
    a.from("entretiens_recrutement").select("candidature_id, debut, statut").in("candidature_id", ids).neq("statut", "annule").limit(20000),
  ]);
  if (en.error) throw new Error("entretiens");
  const evts = new Map<string, { colonne_arrivee: string; cree_le: string }[]>();
  for (const h of (hi.error ? [] : hi.data ?? []) as { candidature_id: string; colonne_arrivee: string; cree_le: string }[]) evts.set(h.candidature_id, [...(evts.get(h.candidature_id) ?? []), h]);
  const dernierEntretien = new Map<string, string>();
  for (const e of (en.data ?? []) as { candidature_id: string; debut: string }[]) {
    const d = dernierEntretien.get(e.candidature_id);
    if (!d || e.debut > d) dernierEntretien.set(e.candidature_id, e.debut);
  }
  const lignes = cands.map((c): LignePipeline => {
    const colonne = c.colonne as Colonne;
    const joursEtape = joursDansEtape(entreeDansEtape(colonne, c.date_candidature as string, evts.get(c.id as string) ?? []), ctx.dateRef);
    const entretien = dernierEntretien.get(c.id as string)?.slice(0, 10) ?? null;
    return { id: c.id as string, nom: c.nom as string, prenom: c.prenom as string, offreId: c.offre_id as string, offre: offres.get(c.offre_id as string) ?? "", colonne, joursEtape, entretien, action: actionPipeline({ colonne, joursEtape, entretien }, ctx.dateRef) };
  });
  return { statut: "ok", lignes: trierPipeline(lignes) };
}
