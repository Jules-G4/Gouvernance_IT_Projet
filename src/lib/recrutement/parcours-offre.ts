/**
 * D-491 (RG-REC-161 à 164) : lecture et écriture du parcours d'entretiens d'une offre. SERVEUR UNIQUEMENT.
 * Écriture du parcours : RH sur ses offres (offrePourEdition). Changement d'entretien d'une carte : RH ou manager de l'offre (droitSurCarte).
 * Lecture tolérante : sans la migration 59, un seul entretien par défaut. Écritures = fonctions SQL tracées.
 */
import { admin, droitSurCarte, echec, idOpaque, refuse, rpc, type CtxRec, type Echec, type Refus } from "./contexte";
import { offrePourEdition } from "./offres";
import { etapeBornee, parcoursEffectif, validerParcours } from "./parcours-regles";

/** Parcours mémorisés par type de contrat (aide à la saisie, RH). */
export async function parcoursParContrat(): Promise<Record<string, string[]>> {
  const r = await admin().from("parcours_contrat").select("type_contrat, etapes").limit(50);
  const res: Record<string, string[]> = {};
  if (r.error) return res;
  for (const x of (r.data ?? []) as { type_contrat: string; etapes: string[] }[]) { const v = validerParcours(x.etapes); if (v.ok) res[x.type_contrat] = v.etapes; }
  return res;
}

/** Parcours effectif d'une offre (lecture sans droit : à appeler après le contrôle du droit sur l'offre). */
export async function parcoursDeOffre(offreId: string): Promise<string[]> {
  const o = await admin().from("offres_emploi").select("etapes_entretien, type_contrat").eq("id", offreId).maybeSingle();
  if (o.error || !o.data) return parcoursEffectif(null, null);
  const d = o.data as { etapes_entretien: string[] | null; type_contrat: string | null };
  if (d.etapes_entretien) return parcoursEffectif(d.etapes_entretien, null);
  const c = d.type_contrat ? await admin().from("parcours_contrat").select("etapes").eq("type_contrat", d.type_contrat).maybeSingle() : null;
  return parcoursEffectif(null, (c?.data as { etapes: string[] } | null)?.etapes ?? null);
}

export async function enregistrerParcoursOffre(ctx: CtxRec, offreId: unknown, etapes: unknown, memoriser: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const o = await offrePourEdition(ctx, offreId); // RH, vue RH, offre à moi, trace du refus
  if (o.statut !== "ok") return refuse;
  if (o.offre.statut === "pourvue" || o.offre.statut === "annulee") return echec("REC_OFFRE_FIGEE");
  const v = validerParcours(etapes);
  if (!v.ok) return echec(v.erreur ?? "REC_PARCOURS_VALEUR");
  const r = await rpc("rec_enregistrer_parcours_offre", { p_offre: o.offre.id, p_etapes: v.etapes, p_memoriser: memoriser === true, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}

export async function changerEtapeEntretien(ctx: CtxRec, carteId: unknown, etape: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const d = await droitSurCarte(ctx, carteId, "kanban_etape_entretien");
  if (!d || !idOpaque(d.carte.id)) return refuse;
  if (d.offre.statut !== "publiee") return echec("REC_OFFRE_FERMEE");
  const nb = (await parcoursDeOffre(d.offre.id)).length;
  if (typeof etape !== "number" || etapeBornee(etape, nb) !== etape) return echec("REC_PARCOURS_VALEUR");
  const r = await rpc("rec_changer_etape_entretien", { p_carte: d.carte.id, p_etape: etape, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return r.ok ? { statut: "ok" } : echec(String(r.code));
}
