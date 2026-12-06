// D-319 (RG-PA-RET-01 à 03) : vigilance de rétention agrégée, seuil de 5, jamais nominative
import { describe, expect, it } from "vitest";
import { vigilanceRetention } from "@/lib/tableau-de-bord-rh/vigilance-retention-regles";

const p = (id: number, service: string, embauche: string, fin: string | null = null) => ({ id, dateEmbauche: embauche, dateFin: fin, typeContrat: "CDI", codeService: service });
const J = "2026-12-06";
describe("D-319 vigilance de rétention", () => {
  it("masque un service de moins de 5 personnes actives", () => {
    const r = vigilanceRetention([p(1, "RH", "2020-01-01"), p(2, "RH", "2020-01-01")], J);
    expect(r.lignes).toEqual([]);
    expect(r.masques).toBe(1);
  });
  it("compte une seule fois une personne qui cumule les deux situations", () => {
    const l = [p(1, "IT", "2026-06-01", "2027-01-15"), p(2, "IT", "2019-01-01"), p(3, "IT", "2019-01-01"), p(4, "IT", "2019-01-01"), p(5, "IT", "2019-01-01")];
    const r = vigilanceRetention(l, J).lignes[0];
    expect(r.partPct).toBe(20);
    expect(r.niveau).toBe("ras");
  });
  it("alerte dès 30 % et explique les deux facteurs", () => {
    const l = [p(1, "IT", "2026-06-01"), p(2, "IT", "2019-01-01", "2027-02-01"), p(3, "IT", "2019-01-01"), p(4, "IT", "2019-01-01"), p(5, "IT", "2019-01-01")];
    const r = vigilanceRetention(l, J).lignes[0];
    expect(r.partPct).toBe(40);
    expect(r.niveau).toBe("attention");
    expect(r.explication).toContain("1 arrivée de moins de 12 mois");
    expect(r.explication).toContain("1 contrat qui se termine");
    expect(JSON.stringify(r)).not.toMatch(/"id"/);
  });
  it("ignore les personnes pas encore arrivées ou déjà parties", () => {
    const l = [p(1, "IT", "2027-03-01"), p(2, "IT", "2018-01-01", "2026-01-01"), ...[3, 4, 5, 6].map((i) => p(i, "IT", "2019-01-01"))];
    expect(vigilanceRetention(l, J).masques).toBe(1);
  });
});
