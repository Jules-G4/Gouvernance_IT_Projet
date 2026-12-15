/**
 * D-490 (RG-REC-160) : lecture et écriture des canaux de diffusion d'une offre. SERVEUR UNIQUEMENT. RH en vue RH, sur ses offres.
 * Lecture tolérante (colonne absente avant la migration 58 : canal par défaut). Écriture = fonction SQL tracée.
 */
import { CANAUX_PAR_DEFAUT, normaliserCanaux } from "./canaux-regles";
import { admin, echec, refuse, rpc, type CtxRec, type Echec, type Refus } from "./contexte";
import { offrePourEdition } from "./offres";

export async function lireCanauxOffre(offreId: string): Promise<string[]> {
  const r = await admin().from("offres_emploi").select("canaux_diffusion").eq("id", offreId).maybeSingle();
  if (r.error || !r.data) return [...CANAUX_PAR_DEFAUT];
  return normaliserCanaux((r.data as { canaux_diffusion: unknown }).canaux_diffusion);
}

export async function enregistrerCanauxOffre(ctx: CtxRec, offreId: unknown, canaux: unknown): Promise<{ statut: "ok" } | Refus | Echec> {
  const o = await offrePourEdition(ctx, offreId); // RH, vue RH, offre à moi, trace du refus
  if (o.statut !== "ok") return refuse;
  if (o.offre.statut === "pourvue" || o.offre.statut === "annulee") return echec("REC_OFFRE_FIGEE");
  const x = await rpc("rec_enregistrer_canaux_offre", { p_offre: o.offre.id, p_canaux: normaliserCanaux(canaux), p_auteur: ctx.moi.id, p_libelle: ctx.libelle });
  return x.ok ? { statut: "ok" } : echec(String(x.code));
}
