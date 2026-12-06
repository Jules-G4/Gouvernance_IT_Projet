// D-303 : « Ma première semaine » (RG-ONB-SEM-01, 02)
import { describe, expect, it } from "vitest";
import { equipe, premiereSemaineVisible, programmePremierJour } from "@/lib/recrutement/premiere-semaine-regles";

describe("RG-ONB-SEM-01 visibilité et programme", () => {
  it("visible à partir de J-7, pas avant", () => {
    expect(premiereSemaineVisible("2027-01-25", "2027-02-01")).toBe(true);
    expect(premiereSemaineVisible("2027-01-24", "2027-02-01")).toBe(false);
  });
  it("programme = tâches « Premier jour » de la checklist", () => {
    expect(programmePremierJour()).toEqual(["Accueil RH", "Remise du matériel", "Présentation de l'équipe"]);
  });
});

describe("RG-ONB-SEM-02 équipe", () => {
  const l = (id: number, nom: string, embauche: string | null = "2020-01-01", fin: string | null = null) => ({ id, prenom: "P", nom, poste: "Poste", embauche, fin });
  it("collègues actifs du même manager, sans soi, triés par nom ; seulement prénom, nom, poste", () => {
    const v = equipe([l(1, "Zed"), l(2, "Moi"), l(3, "Alpha"), l(4, "Parti", "2020-01-01", "2026-01-01"), l(5, "Futur", "2027-06-01")], 2, "2026-12-05");
    expect(v.map((x) => x.nom)).toEqual(["Alpha", "Zed"]);
    expect(Object.keys(v[0]).sort()).toEqual(["nom", "poste", "prenom"]);
  });
});
