/** M2 : une offre Publiée ne peut pas être modifiée sans description, compétences ni manager (RG-REC-01 pt 2, RG-REC-06), côté service. */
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

describe("Offre publiée : champs obligatoires conservés", () => {
  it("sans description, sans compétences ou sans manager : refus, la base n'est pas appelée", async () => {
    for (const v of [{ description: "" }, { competences: "" }, { idManager: "" }]) {
      const r = await o.enregistrerOffre(ctx(1091, "RH_ADMIN", "rh"), OFFRE, { ...complet, ...v });
      expect(r, JSON.stringify(v)).toMatchObject({ statut: "echec", code: "REC_CHAMPS_MANQUANTS" });
    }
    expect(m.appels.filter((a) => a.nom === "rec_enregistrer_offre")).toEqual([]);
  });
  it("une offre publiée complète reste modifiable", async () => {
    m.reponses.rec_enregistrer_offre = { ok: true, id: OFFRE };
    const r = await o.enregistrerOffre(ctx(1091, "RH_ADMIN", "rh"), OFFRE, complet);
    expect(r.statut).toBe("ok");
  });
});
