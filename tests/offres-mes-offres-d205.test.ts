// D-205 : le RH ne modifie, ne publie, n'annule et ne rouvre que SES offres (créées par lui) ; il consulte les autres. Contrôlé côté serveur.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, OFFRE, type Monde } from "./aides-recrutement";

let m: Monde;
let o: typeof import("@/lib/recrutement/offres");
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  m.tables.collaborateurs = [{ id_collaborateur: 1002, profil_acces: "MANAGER", code_service: "RH", date_embauche: "2015-01-01", date_fin_contrat: null }];
  brancher(m);
  o = await import("@/lib/recrutement/offres");
});
const complet = { intitule: "Chargé(e) de paie", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: "SIRH", idManager: "1002", dateCloture: "2027-01-29" };
const AUTRE_RH = ctx(1012, "RH_ADMIN", "rh"); // une autre personne du service RH
const MOI_RH = ctx(1091, "RH_ADMIN", "rh"); // créatrice de l'offre de test

describe("D-205 : offres à moi, offres à consulter", () => {
  it("une autre personne RH ne peut ni modifier, ni publier, ni annuler, ni rouvrir l'offre : refus neutre, base non appelée", async () => {
    expect(await o.enregistrerOffre(AUTRE_RH, OFFRE, complet)).toEqual({ statut: "refuse" });
    expect(await o.publierOffre(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(await o.annulerOffre(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(await o.rouvrirOffre(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(await o.offrePourEdition(AUTRE_RH, OFFRE)).toEqual({ statut: "refuse" });
    expect(m.appels.filter((a) => /rec_(enregistrer|publier|annuler|rouvrir)_offre/.test(a.nom))).toEqual([]);
  });
  it("la créatrice garde la main ; chacun peut dupliquer une offre en consultation (la copie est la sienne)", async () => {
    m.reponses.rec_enregistrer_offre = { ok: true, id: OFFRE };
    m.reponses.rec_dupliquer_offre = { ok: true, id: "30000000-0000-4000-8000-000000000009" };
    expect((await o.enregistrerOffre(MOI_RH, OFFRE, complet)).statut).toBe("ok");
    expect((await o.dupliquerOffre(AUTRE_RH, OFFRE)).statut).toBe("ok");
  });
  it("la liste dit pour chaque offre si elle est à moi (RH seulement)", async () => {
    const mine = await o.listeOffres(MOI_RH);
    const autre = await o.listeOffres(AUTRE_RH);
    if (mine.statut !== "ok" || autre.statut !== "ok") throw new Error("liste");
    expect(mine.offres[0].mienne).toBe(true);
    expect(autre.offres[0].mienne).toBe(false);
  });
});
