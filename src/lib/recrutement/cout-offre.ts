/**
 * D-303 (RG-REC-130) : saisie facultative du coût de diffusion d'une offre (montant HT en euros), RH en vue RH seulement.
 * Le navigateur n'envoie que le texte saisi ; l'offre et le droit sont relus côté serveur ; l'écriture passe par une fonction SQL tracée.
 */
import { admin, echec, idOpaque, refuse, rpc, tracerRefus, type CtxRec, type Echec, type Refus } from "./contexte";

/** Texte saisi → montant (2 décimales) ; vide = effacer ; null si invalide. */
export function lireCout(brut: unknown): number | null | "invalide" {
  if (typeof brut !== "string") return "invalide";
  const t = brut.replace(/\s|€/g, "").replace(",", ".");
  if (t === "") return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(t)) return "invalide";
  const n = Number(t);
  return n > 1000000 ? "invalide" : n;
}

export async function lireCoutOffre(offreId: string): Promise<number | null> {
  const r = await admin().from("offres_emploi").select("cout_diffusion").eq("id", offreId).maybeSingle();
  if (r.error || !r.data) return null; // colonne absente tant que la migration 29 n'est pas appliquée
  const v = (r.data as { cout_diffusion: number | string | null }).cout_diffusion;
  return v === null ? null : Number(v);
}

export async function enregistrerCoutOffre(ctx: CtxRec, offreId: unknown, brut: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  if (!ctx.estRh) { await tracerRefus(ctx, "offre_cout", null, null); return refuse; }
  if (!idOpaque(offreId)) return echec("REC_ERREUR");
  const cout = lireCout(brut);
  if (cout === "invalide") return echec("REC_COUT_VALEUR");
  const x = await rpc("rec_enregistrer_cout_offre", { p_offre: offreId, p_cout: cout, p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return x.ok ? { statut: "ok" } : echec(x.code);
}
