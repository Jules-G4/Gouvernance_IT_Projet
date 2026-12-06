/**
 * RG-REC-119 (D-281) : données de l'offre de contrat de travail en PDF. RH_ADMIN en vue RH, sur SES offres (D-206 : action de gestion),
 * carte en « Offre envoyée » ou « Intégré », contrat de travail (ni stage ni freelance). Droit relu en base depuis la carte (jamais depuis l'adresse) ; refus neutre tracé ; export tracé.
 * Données lues : nom, prénom, délai de réponse ; intitulé, service, contrat, classification de l'offre. Rien d'autre (ni e-mail, ni CV, ni notes).
 */
import { admin, droitSurCarte, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { essaiOffre, offreContratPossible, type DonneesOffreContrat } from "./pdf";
import { categorieDuNiveau, dateFr } from "./regles";
import { motifCdd } from "./cdd-regles";

const ACTION = "offre_contrat";

export async function donneesOffreContrat(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; donnees: DonneesOffreContrat } | Refus> {
  const d = await droitSurCarte(ctx, carteId, ACTION);
  if (!d) return refuse;
  const a = admin();
  const [c, o] = await Promise.all([
    a.from("candidatures").select("nom, prenom, offre_delai_reponse").eq("id", d.carte.id).single(),
    a.from("offres_emploi").select("intitule, code_service, type_contrat, niveau_classification").eq("id", d.offre.id).single(),
  ]);
  if (c.error || o.error || !c.data || !o.data) throw new Error("offre_contrat");
  const niveau = (o.data.niveau_classification as string | null) ?? null;
  const contrat = (o.data.type_contrat as string | null) ?? null;
  if (d.acces !== "rh" || !offreContratPossible(d.carte.colonne, contrat)) { await tracerRefus(ctx, ACTION, d.offre.id, d.carte.id); return refuse; }
  // D-327 : motif du CDD (lecture tolérante : sans la migration 35, la zone reste « à compléter »)
  let cdd: DonneesOffreContrat["cdd"] = null;
  if (contrat === "CDD") {
    const x = await a.from("cdd_informations").select("motif, date_debut, date_fin, precision").eq("offre_id", d.offre.id).maybeSingle();
    if (!x.error && x.data) {
      const m = motifCdd(x.data.motif);
      cdd = { motif: m ? `${m.libelle} (art. ${m.article})` : x.data.motif, dates: `du ${dateFr(x.data.date_debut)}${x.data.date_fin ? ` au ${dateFr(x.data.date_fin)}` : " (date de fin non précisée)"}`, precision: x.data.precision ?? null };
    }
  }
  const trace = await a.rpc("rec_tracer", { p_evenement: "export_pdf", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: d.offre.id, p_carte: d.carte.id, p_detail: "offre_contrat" });
  if (trace.error) throw new Error("trace");
  return {
    statut: "ok",
    donnees: {
      nom: c.data.nom as string, prenom: c.data.prenom as string, intitule: o.data.intitule as string,
      service: (o.data.code_service as string | null) ?? null, contrat, niveau,
      essai: essaiOffre(contrat, categorieDuNiveau(niveau)), delaiReponse: (c.data.offre_delai_reponse as string | null) ?? null, cdd,
    },
  };
}
