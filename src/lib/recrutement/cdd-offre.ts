/**
 * D-327 (RG-REC-139) : motif légal, dates et précision du CDD portés par l'OFFRE. SERVEUR UNIQUEMENT.
 * Lecture et écriture réservées au RH sur SES offres (D-205/D-206, relu en base) ; le motif n'est jamais lu par une page candidat.
 * Lecture tolérante : sans la migration 35, la lecture rend « rien » au lieu de planter. Écriture = fonction SQL.
 */
import { lireSaisieCdd, validerCdd } from "./cdd-regles";
import type { CddVue } from "./demandes";
import { admin, echec, idOpaque, refuse, rpc, type CtxRec, type Echec, type Refus } from "./contexte";
import { offrePourEdition } from "./offres";
import { nomsSalaries, salarieAutorise } from "./salaries-remplacables";

export async function cddDeOffre(ctx: CtxRec, offreId: string): Promise<CddVue | null> {
  if (!ctx.estRh || !idOpaque(offreId)) return null;
  const { data, error } = await admin().from("cdd_informations").select("motif, date_debut, date_fin, precision, salarie_remplace").eq("offre_id", offreId).maybeSingle();
  if (error || !data) return null;
  const sid = (data.salarie_remplace as number | null) ?? null;
  const nom = sid != null ? (await nomsSalaries([sid])).get(sid) ?? null : null;
  return { motif: data.motif, dateDebut: data.date_debut, dateFin: data.date_fin ?? null, precision: data.precision ?? null, salarieId: sid, salarieNom: nom };
}

export async function enregistrerCddOffre(ctx: CtxRec, offreId: unknown, brut: Record<string, unknown>): Promise<{ statut: "ok"; avertissements: string[] } | Refus | Echec> {
  const o = await offrePourEdition(ctx, offreId); // RH, vue RH, offre à moi, trace du refus
  if (o.statut !== "ok") return refuse;
  if (o.offre.statut === "pourvue" || o.offre.statut === "annulee") return echec("REC_OFFRE_FIGEE");
  if (o.offre.typeContrat !== "CDD") return echec("REC_CDD_CONTRAT");
  const c = validerCdd(lireSaisieCdd(brut));
  if (!c.valeurs) return echec("REC_VALIDATION", { champs: c.erreurs, message: "Corrige les champs signalés." });
  // D-427 : le RH ne choisit qu'un salarié actif de la liste (relu côté serveur)
  if (c.valeurs.salarie_remplace != null && !(await salarieAutorise(ctx, c.valeurs.salarie_remplace))) return echec("REC_VALIDATION", { champs: { cddSalarie: "Choisis un salarié actif dans la liste." }, message: "Corrige les champs signalés." });
  const r = await rpc("rec_cdd_offre_ecrire", { p_offre: o.offre.id, p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_cdd: c.valeurs });
  return r.ok ? { statut: "ok", avertissements: c.avertissements } : echec(String(r.code));
}
