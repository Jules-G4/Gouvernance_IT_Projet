/** RG-GTA-219 : « Aller à une date » refuse une date invalide ou aberrante ; le détail du solde affiche acquis, pris, réservé et solde ; « Solde au » recalcule les compteurs. */
import { describe, expect, it } from "vitest";
import { enIso } from "@/components/absences/ChampDateFr";
import { ECRAN } from "@/lib/absences/ecrans";
import { soldeALaDate } from "@/lib/absences/solde-a-date";

describe("RG-GTA-219", () => {
  it("année aberrante (2016) ou jour inexistant : refusés ; date valide : acceptée", () => {
    expect(enIso("06/01/2016")).toBe("");
    expect(enIso("31/02/2027")).toBe("");
    expect(enIso("06/01/2027")).toBe("2027-01-06");
  });
  it("le détail du solde donne acquis, pris, réservé et solde", () => {
    expect(ECRAN.mouvementsLigne("12", "2", "1", "10")).toBe("acquis 12 · pris 2 · réservé 1 · solde 10");
  });
  it("« Solde au » : 3 jours de CP en attente du 14 au 16/12/2026, au 31/12 le compteur passe de 13,4 à 10,4", () => {
    expect(soldeALaDate(13.4, "CP", [{ type: "CP", debut: "2026-12-14", fin: "2026-12-16", debutApresMidi: false, finAMidi: false }], "2026-12-31", true)).toBe(10.4);
  });
});
