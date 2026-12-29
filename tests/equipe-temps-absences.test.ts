/** RG-GTA-222 : onglet « L'équipe » du RH : réservé au RH_ADMIN en vue RH ; régime, soldes, repos du forfait, prochaine absence (date seulement). */
import { describe, expect, it } from "vitest";
import { equipeRh, type ContexteEquipe, type DepotEquipe } from "@/lib/temps-travail/equipe";

const depot: DepotEquipe = {
  async personnes() {
    return [
      { id: 1004, prenom: "Camille", nom: "BERTRAND", poste: "Chargée RH", niveauClassification: "Cadre", taux: 1, soldeRtt: 4, actif: true, soldeCp: 13.4 },
      { id: 1005, prenom: "Louis", nom: "MOREAU", poste: "Assistant", niveauClassification: "Employé N3", taux: 1, soldeRtt: 0, actif: true, soldeCp: 20 },
      { id: 1000, prenom: "Moi", nom: "RH", poste: "RH", niveauClassification: "Cadre", taux: 1, soldeRtt: 0, actif: true, soldeCp: 1 },
    ];
  },
  async historiques() { return new Map(); },
  async prochainesAbsences() { return new Map([[1005, "2027-02-02" as never]]); },
};
const ctx = (profil: string, vue: ContexteEquipe["vue"]): ContexteEquipe => ({ moi: { id: 1000, profil, prenom: "A", nom: "B" }, vue, dateRef: "2027-01-13", depot });

describe("RG-GTA-222 : L'équipe", () => {
  it("refus pour tout autre profil ou vue", async () => {
    expect(await equipeRh(ctx("MANAGER", "manager"))).toEqual({ statut: "refuse" });
    expect(await equipeRh(ctx("COLLABORATEUR", "collaborateur"))).toEqual({ statut: "refuse" });
    expect(await equipeRh(ctx("RH_ADMIN", "manager"))).toEqual({ statut: "refuse" });
  });
  it("RH en vue RH : régime par défaut (Cadre au forfait jours, Employé en horaire 35 h), soldes, prochaine absence, sans soi-même", async () => {
    const r = await equipeRh(ctx("RH_ADMIN", "rh"));
    expect(r.statut).toBe("ok");
    if (r.statut !== "ok") return;
    expect(r.lignes.map((l) => l.id)).toEqual([1004, 1005]);
    const cadre = r.lignes.find((l) => l.id === 1004)!;
    expect(cadre).toMatchObject({ regime: "Forfait jours", cp: 13.4, rtt: 4, prochaineAbsence: null });
    expect(r.lignes.find((l) => l.id === 1005)).toMatchObject({ regime: "Horaire", heures: "35 h", prochaineAbsence: "2027-02-02" });
  });
});
