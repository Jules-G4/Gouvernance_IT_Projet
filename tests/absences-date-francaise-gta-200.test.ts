// RG-GTA-200 : « Aller à une date » en JJ/MM/AAAA ; lettres sur toutes les absences posées (D-099 : rien de sensible dans la case)
import { describe, expect, it } from "vitest";
import { enFrancais, enIso } from "@/components/absences/ChampDateFr";
import { codeAffiche } from "@/lib/absences/vues";

describe("RG-GTA-200 date au format français", () => {
  it("affiche et lit JJ/MM/AAAA", () => {
    expect(enFrancais("2027-01-06")).toBe("06/01/2027");
    expect(enIso("06/01/2027")).toBe("2027-01-06");
    expect(enIso("6/1/2027")).toBe("2027-01-06");
  });
  it("ignore une date qui n'existe pas ou hors des dates gérées", () => {
    expect(enIso("31/02/2027")).toBe("");
    expect(enIso("01/01/2030")).toBe("");
    expect(enIso("2027-01-06")).toBe("");
  });
});
describe("RG-GTA-200 lettres dans le calendrier", () => {
  it("CP, RTT, N+1, ANR et TT disent leur nom ; tout autre type reste générique", () => {
    expect([codeAffiche("CP"), codeAffiche("RTT"), codeAffiche("CONGE_N1"), codeAffiche("ANR"), codeAffiche("TELETRAVAIL")]).toEqual(["CP", "RTT", "N+1", "ANR", "TT"]);
    for (const t of ["Maladie", "ACCIDENT_TRAVAIL", "CONGE_PATHOLOGIQUE", "PROCHE_AIDANT", "DEUIL_ENFANT", "HEURES_SYNDICALES", "NAISSANCE_ADOPTION"]) expect(codeAffiche(t)).toBe("Abs.");
  });
});
