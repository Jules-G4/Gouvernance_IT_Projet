/**
 * Export des entretiens d'UNE campagne (RG-EXP-07, 08, 09 ; avis RGPD CT-EXP-02, 03, 05). SERVEUR UNIQUEMENT.
 * Le droit est recalculé en base à chaque appel : RH_ADMIN (vue RH) = tous les entretiens de la campagne ; manager (vue manager) = entretiens des
 * ACTIFS de sa ligne hiérarchique (D-006), SANS le sien et sans « Non réalisé — départ ». Une campagne inconnue, mal écrite ou dont aucun membre
 * de sa ligne n'est ciblé reçoit le MÊME refus neutre. L'export ne contient que l'AVANCEMENT : jamais potentiel, 9-box, évaluation, notes, objectifs,
 * souhaits, salaire ni date de naissance (colonnes en liste fermée).
 */
import type { LigneExport, Preparation } from "@/lib/export/moteur";
import { dateComplete } from "@/lib/tableau-de-bord/calculs";
import { admin, idOpaque, ligneDe, nomDe, organisation, tracerRefus, vueDeGestion, type CtxRec } from "./contexte";
import { COLONNES_ENTRETIENS } from "./export-colonnes";
import { estRetardataire, LIBELLE_STATUT, LIBELLE_TYPE, type StatutEntretien, type TypeCampagne } from "./regles";

export async function preparerExportEntretiens(ctx: CtxRec, campagneId: unknown): Promise<Preparation> {
  const id = { auteurId: ctx.moi.id, profil: ctx.moi.profil, vue: ctx.vue };
  const refus: Preparation = { ok: false, motif: "droits", ...id, ...(idOpaque(campagneId) ? { trace: { campagne: campagneId } } : {}) };
  // Collaborateur, vue collaborateur : aucun export (RG-EXP-01) ; seules les vues RH et manager exportent
  if (ctx.moi.profil === "COLLABORATEUR" || !vueDeGestion(ctx)) return refus;
  if (!idOpaque(campagneId)) { await tracerRefus(ctx, "export_entretiens", null); return refus; }
  const a = admin();
  const c = await a.from("campagnes_entretien").select("id, nom, type_campagne, date_cloture").eq("id", campagneId).maybeSingle();
  if (c.error) throw new Error("campagne");
  const e = c.data ? await a.from("entretiens").select("id, id_evalue, id_evaluateur, statut").eq("campagne_id", campagneId).limit(5001) : null;
  if (e?.error) throw new Error("entretiens");
  if (!c.data || !e) { await tracerRefus(ctx, "export_entretiens", null); return refus; }
  const o = await organisation();
  const ligne = ctx.estRh ? null : ligneDe(o, ctx.moi.id, ctx.dateRef); // jamais lui-même : ligneDe ne contient que ses subordonnés actifs
  const retenus = (e.data ?? []).filter((x) => (ligne === null ? true : ligne.has(x.id_evalue) && x.statut !== "non_realise_depart"));
  // Un manager ne voit pas une campagne dont aucun membre de sa ligne n'est ciblé : refus neutre, comme une campagne inconnue
  if (ligne !== null && retenus.length === 0) { await tracerRefus(ctx, "export_entretiens", null); return refus; }
  const cloture = c.data.date_cloture as string;
  const type = LIBELLE_TYPE[c.data.type_campagne as TypeCampagne];
  const lignes: LigneExport[] = retenus
    .map((x) => {
      const i = o.identites.get(x.id_evalue);
      const statut = LIBELLE_STATUT[x.statut as StatutEntretien];
      const retard = estRetardataire(x.statut as StatutEntretien, cloture, ctx.dateRef) ? "Oui" : "Non";
      const evaluateur = nomDe(o, x.id_evaluateur);
      // textes.nom = « Prénom NOM » : le filtre « Collaborateur » de l'écran porte sur le nom complet, l'export le reproduit à l'identique
      return {
        valeurs: { campagne: c.data!.nom, type, nom: i?.nom ?? "", prenom: i?.prenom ?? "", service: i?.service ?? "", evaluateur, statut, cloture: { date: cloture }, retard },
        textes: { campagne: c.data!.nom, type, nom: `${i?.prenom ?? ""} ${i?.nom ?? ""}`.trim(), prenom: i?.prenom ?? "", service: i?.service ?? "", evaluateur, statut, cloture: dateComplete(cloture), retard },
        tris: { cloture },
      } as LigneExport;
    })
    .sort((p, q) => String(p.valeurs.nom).localeCompare(String(q.valeurs.nom), "fr") || String(p.valeurs.prenom).localeCompare(String(q.valeurs.prenom), "fr"));
  return { ok: true, ...id, vue: ctx.estRh ? "rh" : "manager", colonnes: COLONNES_ENTRETIENS, lignes, trace: { campagne: c.data.id },
    perimetre: ctx.estRh ? `Campagne « ${c.data.nom} » : tous les entretiens` : `Campagne « ${c.data.nom} » : ta ligne hiérarchique`, infos: [["Campagne", c.data.nom as string], ["Type", type], ["Clôture", dateComplete(cloture)]] };
}
