/** RG-GTA-160 : vues Semaine, Mois (défaut) et Année du calendrier de « Mes absences ». */
import { describe, expect, it } from "vitest";
import { cellulesDuMois, decalerAnnee, decalerSemaine, joursDeLaSemaine, lundiDe, marqueDuJour, VUE_PAR_DEFAUT, VUES } from "@/lib/absences/vues";

describe("RG-GTA-160 vues du calendrier", () => {
  it("la vue par défaut est « Mois » et trois vues existent", () => {
    expect(VUE_PAR_DEFAUT).toBe("mois");
    expect(VUES).toEqual(["semaine", "mois", "annee"]);
  });
  it("une semaine va du lundi au dimanche, même à cheval sur deux mois et deux années", () => {
    expect(joursDeLaSemaine("2026-12-30")).toEqual(["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
    expect(lundiDe("2026-12-06")).toBe("2026-11-30"); // un dimanche appartient à la semaine qui finit
  });
  it("décaler d'une semaine reste dans les dates gérées (2026-01-01 à 2027-12-31)", () => {
    expect(decalerSemaine("2026-12-01", 1)).toBe("2026-12-08");
    expect(decalerSemaine("2027-12-30", 1)).toBe("2027-12-31");
    expect(decalerSemaine("2026-01-03", -1) >= "2026-01-01").toBe(true);
  });
  it("décaler l'année reste entre 2026 et 2027", () => {
    expect(decalerAnnee(2026, -1)).toBe(2026);
    expect(decalerAnnee(2026, 1)).toBe(2027);
    expect(decalerAnnee(2027, 1)).toBe(2027);
  });
  it("décembre 2026 compte 31 jours et commence un mardi (1 case vide avant)", () => {
    const c = cellulesDuMois(2026, 12);
    expect(c.filter(Boolean)).toHaveLength(31);
    expect(c.slice(0, 2)).toEqual([null, "2026-12-01"]);
  });
  it("seules les absences de la personne marquent un jour (aucun statut hors de sa période)", () => {
    const m = [{ debut: "2026-12-14" as const, fin: "2026-12-16" as const, statut: "en_attente" as const }];
    expect(marqueDuJour("2026-12-15", m)).toBe("en_attente");
    expect(marqueDuJour("2026-12-17", m)).toBeUndefined();
    expect(marqueDuJour("2026-12-15", undefined)).toBeUndefined();
  });
});
