/**
 * D-315 (RG-ONB-MGR-01) : arrivées à préparer pour le manager de l'offre (vue manager seulement). Droit relu par offre (accesCandidats).
 * Lecture seule, aucune donnée au-delà de prénom, nom, date et préparatifs restants. Un refus ou une erreur donne une liste vide.
 */
import { admin, type CtxRec } from "./contexte";
import { accesCandidats } from "./regles";
import { arriveesAPreparer, FENETRE_ARRIVEE_JOURS, type ArriveeAPreparer } from "./arrivees-manager-regles";
import { ajouterJours } from "@/lib/absences/calendrier";

export async function mesArriveesAPreparer(ctx: CtxRec): Promise<ArriveeAPreparer[]> {
  if (ctx.moi.profil !== "MANAGER" || ctx.vue !== "manager") return [];
  const a = admin();
  const ob = await a.from("onboardings").select("id, candidature_id, date_arrivee, id_collaborateur")
    .gte("date_arrivee", ctx.dateRef).lte("date_arrivee", ajouterJours(ctx.dateRef, FENETRE_ARRIVEE_JOURS)).limit(200);
  if (ob.error || !ob.data?.length) return [];
  const cs = await a.from("candidatures").select("id, nom, prenom, offre_id").in("id", ob.data.map((x) => x.candidature_id)).limit(500);
  if (cs.error) return [];
  const of = await a.from("offres_emploi").select("id, id_manager, statut").in("id", [...new Set((cs.data ?? []).map((c) => c.offre_id))]).limit(500);
  const ts = await a.from("taches_onboarding").select("onboarding_id, numero, cochee").in("onboarding_id", ob.data.map((x) => x.id)).limit(2000);
  if (of.error || ts.error) return [];
  const brutes = [];
  for (const x of ob.data) {
    const c = (cs.data ?? []).find((y) => y.id === x.candidature_id);
    const o = c ? (of.data ?? []).find((y) => y.id === c.offre_id) : undefined;
    if (!c || !o) continue;
    if (!accesCandidats({ id: ctx.moi.id, profil: ctx.moi.profil }, ctx.vue, { idManager: o.id_manager, statut: o.statut })) continue;
    brutes.push({ onboardingId: x.id, offreId: o.id, prenom: c.prenom, nom: c.nom, arrivee: x.date_arrivee, collaborateurCree: x.id_collaborateur !== null,
      faites: (ts.data ?? []).filter((t) => t.onboarding_id === x.id && t.cochee).map((t) => t.numero) });
  }
  return arriveesAPreparer(brutes, ctx.dateRef);
}
