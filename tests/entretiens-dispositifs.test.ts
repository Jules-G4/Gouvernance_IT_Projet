// RG-ENT-55 à 57 (E-03) : pistes proposées par règles explicites, avec leur « pourquoi »
import { describe, expect, it } from "vitest";
import { DISPOSITIFS, dispositifPar, MAX_PISTES, pistesPourSouhait } from "@/lib/entretiens/dispositifs";

const s = (type: string | null, extra: Partial<{ horizon: string | null; poste: string; competences: string; commentaire: string }> = {}) => ({ type, horizon: null, poste: "", competences: "", commentaire: "", ...extra });
const ids = (x: ReturnType<typeof pistesPourSouhait>) => x.map((p) => p.dispositif.id);

describe("RG-ENT-55 : pistes selon le souhait", () => {
  it("aucun souhait choisi : aucune piste ; 4 pistes au plus ; chaque piste dit pourquoi", () => {
    expect(pistesPourSouhait(s(null))).toEqual([]);
    for (const t of ["monter_competences", "evoluer_metier", "changer_metier", "mobilite_geographique", "responsabilites_manageriales", "me_former"]) {
      const p = pistesPourSouhait(s(t));
      expect(p.length).toBeGreaterThanOrEqual(2);
      expect(p.length).toBeLessThanOrEqual(MAX_PISTES);
      expect(p.every((x) => x.pourquoi.length > 10)).toBe(true);
    }
  });
  it("changer de métier d'ici 1 à 2 ans : bilan de compétences et CEP, jamais le CPF seul", () => {
    expect(ids(pistesPourSouhait(s("changer_metier", { horizon: "1_2_ans" })))).toEqual(expect.arrayContaining(["bilan", "cep"]));
    expect(pistesPourSouhait(s("changer_metier", { horizon: "1_2_ans" })).find((p) => p.dispositif.id === "bilan")!.pourquoi).toMatch(/1 à 2 ans/);
  });
  it("départ à l'étranger dans le commentaire : mobilité à l'étranger et langues en tête", () => {
    const p = pistesPourSouhait(s("mobilite_geographique", { commentaire: "J'aimerais partir à l'étranger" }));
    expect(ids(p).slice(0, 2)).toEqual(["mobilite_internationale", "langues"]);
  });
  it("le catalogue a des identifiants uniques et une phrase pour chaque dispositif", () => {
    expect(new Set(DISPOSITIFS.map((d) => d.id)).size).toBe(DISPOSITIFS.length);
    expect(DISPOSITIFS.every((d) => d.phrase.length > 20 && d.nom.length > 3)).toBe(true);
    expect(dispositifPar("vae")?.nom).toMatch(/VAE/);
  });
});

describe("RG-ENT-68 : pistes orientées par l'écart de compétences avec le poste visé (Q-ENT-12)", () => {
  it("compétences manquantes : sans casse ni accents, dans l'ordre du poste", async () => {
    const { competencesManquantes } = await import("@/lib/entretiens/succession");
    expect(competencesManquantes(["Négociation", "Reporting", "Excel"], ["negociation", "EXCEL"])).toEqual(["Reporting"]);
    expect(competencesManquantes(["Excel"], ["excel"])).toEqual([]);
  });
  it("évoluer vers un poste avec 2 compétences manquantes : tutorat, mission et formation interne en tête, avec la liste dans le « pourquoi »", () => {
    const p = pistesPourSouhait({ type: "evoluer_metier", horizon: "1_2_ans", poste: "Responsable logistique", competences: "", commentaire: "", manquantes: ["Négociation", "Reporting"] });
    expect(p.slice(0, 3).map((x) => x.dispositif.id)).toEqual(["tutorat", "mission", "formation_interne"]);
    expect(p[0].pourquoi).toContain("Négociation, Reporting");
    expect(p.length).toBeLessThanOrEqual(4);
  });
  it("sans écart, ou pour une mobilité géographique, les pistes restent celles de RG-ENT-55", () => {
    const sans = pistesPourSouhait({ type: "evoluer_metier", horizon: "1_2_ans", poste: "", competences: "", commentaire: "" });
    expect(sans.map((x) => x.pourquoi).join(" ")).not.toContain("Il te manque");
    const geo = pistesPourSouhait({ type: "mobilite_geographique", horizon: null, poste: "", competences: "", commentaire: "", manquantes: ["Excel"] });
    expect(geo.map((x) => x.pourquoi).join(" ")).not.toContain("Il te manque");
  });
});
