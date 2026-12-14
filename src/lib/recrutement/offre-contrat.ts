/**
 * RG-REC-119 (D-281) : données de l'offre de contrat de travail en PDF. RH_ADMIN en vue RH, sur SES offres (D-206 : action de gestion),
 * carte en « Offre envoyée » ou « Intégré », contrat de travail (ni stage ni freelance). Droit relu en base depuis la carte (jamais depuis l'adresse) ; refus neutre tracé ; export tracé.
 * Données lues : nom, prénom, délai de réponse ; intitulé, service, contrat, classification de l'offre. Rien d'autre (ni e-mail, ni CV, ni notes).
 */
import { admin, droitSurCarte, refuse, tracerRefus, type CtxRec, type Refus } from "./contexte";
import { essaiOffre, offreContratPossible, type DonneesOffreContrat } from "./pdf";
import { categorieDuNiveau, dateFr } from "./regles";
import { motifCdd } from "./cdd-regles";
import { nomsSalaries } from "./salaries-remplacables";

const ACTION = "offre_contrat";

/** Données du document, relues en base (partagées par le PDF du RH et la signature du candidat, D-334) : aucune donnée de contact, de CV ni de note. */
export async function chargerOffreContrat(carteId: string, offreId: string): Promise<DonneesOffreContrat & { colonne: string } | null> {
  const a = admin();
  const [c, o] = await Promise.all([
    a.from("candidatures").select("nom, prenom, colonne, offre_delai_reponse").eq("id", carteId).single(),
    a.from("offres_emploi").select("intitule, code_service, type_contrat, niveau_classification").eq("id", offreId).single(),
  ]);
  if (c.error || o.error || !c.data || !o.data) return null;
  const niveau = (o.data.niveau_classification as string | null) ?? null;
  const contrat = (o.data.type_contrat as string | null) ?? null;
  // D-327 : motif du CDD (lecture tolérante : sans la migration 35, la zone reste « à compléter »)
  let cdd: DonneesOffreContrat["cdd"] = null;
  if (contrat === "CDD") {
    const x = await a.from("cdd_informations").select("motif, date_debut, date_fin, precision, salarie_remplace").eq("offre_id", offreId).maybeSingle();
    if (!x.error && x.data) {
      const m = motifCdd(x.data.motif);
      cdd = { motif: m ? `${m.libelle} (art. ${m.article})` : x.data.motif, dates: `du ${dateFr(x.data.date_debut)}${x.data.date_fin ? ` au ${dateFr(x.data.date_fin)}` : " (date de fin non précisée)"}`, precision: x.data.precision ?? null, salarie: x.data.salarie_remplace != null ? (await nomsSalaries([x.data.salarie_remplace as number])).get(x.data.salarie_remplace as number) ?? null : null };
    }
  }
  return {
    nom: c.data.nom as string, prenom: c.data.prenom as string, intitule: o.data.intitule as string, colonne: c.data.colonne as string,
    service: (o.data.code_service as string | null) ?? null, contrat, niveau,
    essai: essaiOffre(contrat, categorieDuNiveau(niveau)), delaiReponse: (c.data.offre_delai_reponse as string | null) ?? null, cdd,
  };
}

export async function donneesOffreContrat(ctx: CtxRec, carteId: unknown): Promise<{ statut: "ok"; donnees: DonneesOffreContrat } | Refus> {
  const d = await droitSurCarte(ctx, carteId, ACTION);
  if (!d) return refuse;
  const x = await chargerOffreContrat(d.carte.id, d.offre.id);
  if (!x) throw new Error("offre_contrat");
  if (d.acces !== "rh" || !offreContratPossible(d.carte.colonne, x.contrat)) { await tracerRefus(ctx, ACTION, d.offre.id, d.carte.id); return refuse; }
  const trace = await admin().rpc("rec_tracer", { p_evenement: "export_pdf", p_auteur: ctx.moi.id, p_libelle: ctx.libelle, p_offre: d.offre.id, p_carte: d.carte.id, p_detail: "offre_contrat" });
  if (trace.error) throw new Error("trace");
  const { colonne: _colonne, ...donnees } = x; void _colonne;
  return { statut: "ok", donnees };
}
