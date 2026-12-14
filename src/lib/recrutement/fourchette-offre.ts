/**
 * D-420 (RG-REC-151) : fourchette de salaire d'une offre (brut mensuel, interne, jamais publiée). RH en vue RH seulement.
 * Le navigateur n'envoie que deux textes ; l'offre et le droit sont relus côté serveur ; l'écriture passe par une fonction SQL tracée.
 */
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";
import { validerFourchette } from "./negociation-salaire";

/** Lecture RH seulement ; colonnes absentes tant que la migration 50 n'est pas appliquée : fourchette vide, jamais d'erreur. */
export async function lireFourchetteOffre(ctx: CtxRec, offreId: string): Promise<{ min: number | null; max: number | null }> {
  if (!ctx.estRh) return { min: null, max: null };
  const r = await admin().from("offres_emploi").select("salaire_min, salaire_max").eq("id", offreId).maybeSingle();
  if (r.error || !r.data) return { min: null, max: null };
  const d = r.data as { salaire_min: number | string | null; salaire_max: number | string | null };
  return { min: d.salaire_min === null ? null : Number(d.salaire_min), max: d.salaire_max === null ? null : Number(d.salaire_max) };
}

export async function enregistrerFourchetteOffre(ctx: CtxRec, offreId: unknown, min: unknown, max: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_fourchette", null, null); return refuse; }
  if (!idOpaque(offreId)) return echec("REC_ERREUR");
  const v = validerFourchette(min, max);
  if (!v.ok) return echec("REC_FOURCHETTE_VALEUR");
  const x = await rpc("rec_enregistrer_fourchette_offre", { p_offre: offreId, p_min: v.min, p_max: v.max, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return x.ok ? { statut: "ok" } : echec(x.code);
}
