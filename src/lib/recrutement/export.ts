/**
 * Export des candidats d'UNE offre (RG-EXP-05, 06 ; avis RGPD CT-EXP-02, 03, 07). SERVEUR UNIQUEMENT.
 * Le droit est recalculé en base à partir de l'offre (droitSurOffre) : RH_ADMIN en vue RH, ou manager en vue manager RATTACHÉ à cette offre
 * (jamais sa ligne hiérarchique). Une offre inexistante, mal écrite ou non rattachée reçoit le MÊME refus neutre (RG-REC-07).
 * Colonnes en liste fermée : Offre, Nom, Prénom, Étape, Date de candidature, Source. Jamais e-mail, téléphone, CV, notes, motif de refus,
 * compétences, historique, date de fin de conservation ni identifiant de collaborateur.
 */
import type { ColonneExport, LigneExport, Preparation } from "@/lib/export/moteur";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import { admin, droitSurOffre, idOpaque, type CtxRec } from "./contexte";
import { COLONNES } from "./regles";

export const COLONNES_CANDIDATS: ColonneExport[] = [
  { cle: "offre", titre: "Offre" }, { cle: "nom", titre: "Nom" }, { cle: "prenom", titre: "Prénom" },
  { cle: "etape", titre: "Étape", choix: true }, { cle: "candidature", titre: "Date de candidature" }, { cle: "source", titre: "Source" },
];
export const ETAPES_CANDIDATS: readonly string[] = COLONNES;

export async function preparerExportCandidats(ctx: CtxRec, offreId: unknown): Promise<Preparation> {
  const id = { auteurId: ctx.moi.id, profil: ctx.moi.profil, vue: ctx.vue };
  const refus: Preparation = { ok: false, motif: "droits", ...id, ...(idOpaque(offreId) ? { trace: { offre: offreId } } : {}) };
  if (ctx.moi.profil === "COLLABORATEUR" || ctx.vue === "collaborateur") return refus;
  const d = await droitSurOffre(ctx, offreId, "export_candidats"); // refus neutre et tracé si l'offre n'existe pas ou n'est pas rattachée
  if (!d) return refus;
  const o = await admin().from("offres_emploi").select("intitule").eq("id", d.offre.id).single();
  if (o.error || !o.data) throw new Error("offre");
  const c = await admin().from("candidatures").select("nom, prenom, date_candidature, source, colonne").eq("offre_id", d.offre.id).limit(5001);
  if (c.error) throw new Error("cartes");
  const lignes: LigneExport[] = (c.data ?? [])
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr") || a.prenom.localeCompare(b.prenom, "fr"))
    .map((x) => ({
      valeurs: { offre: o.data.intitule, nom: x.nom, prenom: x.prenom, etape: x.colonne, candidature: { date: x.date_candidature }, source: x.source },
      textes: { offre: o.data.intitule, nom: x.nom, prenom: x.prenom, etape: x.colonne, candidature: dateComplete(x.date_candidature), source: x.source },
      tris: { candidature: x.date_candidature },
    }));
  return { ok: true, ...id, vue: d.acces === "rh" ? "rh" : "manager", colonnes: COLONNES_CANDIDATS, lignes, trace: { offre: d.offre.id } };
}
