/**
 * Rapport exportable du suivi des objectifs (RG-ENT-95, D-673 ; matrice 11.16 RAP-01 à 04). SERVEUR UNIQUEMENT.
 * Le droit est recalculé en base à chaque appel : RH_ADMIN en vue RH = toute l'entreprise (personnes actives) ; MANAGER en vue manager (ou RH en vue manager)
 * = ACTIFS de sa ligne hiérarchique (D-006), SANS lui-même. Collaborateur ou vue collaborateur : refus neutre. Objectifs du dernier annuel SIGNÉ de chaque personne.
 * Colonnes en liste fermée : intitulé, poids, échéance, avancement, statut, retard ; jamais de commentaire, d'évaluation, de potentiel ni de souhait.
 */
import type { LigneExport, Preparation } from "@/lib/export/moteur";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import { estActif } from "@/lib/import/moteur";
import { ligneDe, nomDe, organisation, tracerRefus, vueDeGestion, type CtxRec } from "./contexte";
import { COLONNES_OBJECTIFS } from "./export-objectifs-colonnes";
import { LIBELLE_OBJECTIF, objectifEnRetard } from "./regles";
import { annuelsSignes, objectifsDes } from "./signes";

export async function preparerExportObjectifs(ctx: CtxRec): Promise<Preparation> {
  const id = { auteurId: ctx.moi.id, profil: ctx.moi.profil, vue: ctx.vue };
  const refus: Preparation = { ok: false, motif: "droits", ...id };
  if (ctx.moi.profil === "COLLABORATEUR" || !vueDeGestion(ctx)) { await tracerRefus(ctx, "export_objectifs", null); return refus; }
  const toute = ctx.estRh && ctx.vue === "rh";                     // toute l'entreprise : RH_ADMIN en vue RH seulement
  const o = await organisation();
  const cibles = toute
    ? new Set([...o.personnes.values()].filter((p) => estActif({ date_embauche: p.dateEmbauche, date_fin_contrat: p.dateFin }, ctx.dateRef)).map((p) => p.id))
    : ligneDe(o, ctx.moi.id, ctx.dateRef);                         // jamais lui-même : ligneDe ne contient que ses subordonnés actifs
  const signes = await annuelsSignes();
  const derniers = [...cibles].map((i) => signes.get(i)?.[0]).filter((x): x is NonNullable<typeof x> => !!x);
  const objectifs = await objectifsDes(derniers.map((d) => d.id));
  const parEntretien = new Map(derniers.map((d) => [d.id, d]));
  const lignes: LigneExport[] = objectifs.flatMap((x) => {
    const d = parEntretien.get(x.entretienId);
    if (!d) return [];
    const i = o.identites.get(d.idEvalue);
    const retard = objectifEnRetard(x, ctx.dateRef) ? "Oui" : "Non";
    const statut = LIBELLE_OBJECTIF[x.statut];
    const avancement = Math.round(x.mesure.pct);
    // Seules les colonnes de la liste fermée sont construites : le commentaire de l'objectif n'est jamais recopié
    return [{
      valeurs: { nom: i?.nom ?? "", prenom: i?.prenom ?? "", service: i?.service ?? "", campagne: d.campagne, intitule: x.intitule, poids: x.poids, echeance: x.echeance ? { date: x.echeance } : "", avancement, statut, retard },
      textes: { nom: `${i?.prenom ?? ""} ${i?.nom ?? ""}`.trim(), prenom: i?.prenom ?? "", service: i?.service ?? "", campagne: d.campagne, intitule: x.intitule, poids: String(x.poids), echeance: x.echeance ? dateComplete(x.echeance) : "", avancement: String(avancement), statut, retard },
      tris: { echeance: x.echeance ?? "9999-12-31" },
    } as LigneExport];
  }).sort((p, q) => String(p.valeurs.nom).localeCompare(String(q.valeurs.nom), "fr") || String(p.valeurs.prenom).localeCompare(String(q.valeurs.prenom), "fr") || String(p.tris?.echeance).localeCompare(String(q.tris?.echeance)));
  return {
    ok: true, ...id, vue: toute ? "rh" : "manager", colonnes: COLONNES_OBJECTIFS, lignes, trace: {},
    perimetre: toute ? "Toute l'entreprise" : "Ta ligne hiérarchique",
    infos: [["Objectifs", "Dernier entretien annuel signé de chaque personne"], ["Contenu", "Intitulé, poids, échéance, avancement et statut de chaque objectif"], ["Nombre d'objectifs", String(lignes.length)]],
  } as Preparation;
}

