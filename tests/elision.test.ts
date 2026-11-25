import { describe, expect, it } from "vitest";
import { deOuD, tantQueOuQu } from "@/lib/elision";
import { ECRAN } from "@/lib/absences/ecrans";

describe("Élision française (libellés)", () => {
  it("voyelle : d'", () => {
    expect(deOuD("Adrien FRANCOIS")).toBe("d'Adrien FRANCOIS");
    expect(deOuD("Yann DUPONT")).toBe("d'Yann DUPONT");
  });
  it("consonne : de", () => {
    expect(deOuD("Maxime VINCENT")).toBe("de Maxime VINCENT");
  });
  it("h : d'", () => {
    expect(deOuD("Hugo MARTIN")).toBe("d'Hugo MARTIN");
  });
  it("majuscule accentuée : d'", () => {
    expect(deOuD("Élodie ROUX")).toBe("d'Élodie ROUX");
    expect(deOuD("Émile ROUX")).toBe("d'Émile ROUX");
    expect(deOuD("Œdipe X")).toBe("d'Œdipe X");
    expect(deOuD("Îlan X")).toBe("d'Îlan X");
  });
  it("suffixe de rôle conservé", () => {
    expect(deOuD("Maxime VINCENT (RH référent·e)")).toBe("de Maxime VINCENT (RH référent·e)");
    expect(deOuD("Adrien FRANCOIS (manager)")).toBe("d'Adrien FRANCOIS (manager)");
  });
  it("chaîne vide, espace initial, null : sans planter", () => {
    expect(deOuD("")).toBe("de");
    expect(deOuD(null)).toBe("de");
    expect(deOuD("  Adrien X")).toBe("d'Adrien X");
    expect(deOuD(" Maxime X")).toBe("de Maxime X");
  });
  it("tant que / tant qu'", () => {
    expect(tantQueOuQu("Paul")).toBe("tant que Paul");
    expect(tantQueOuQu("Élodie")).toBe("tant qu'Élodie");
  });
  it("rappel d'attente de l'accueil", () => {
    expect(ECRAN.rappelAttente("09/12 au 11/12/2026", "Maxime VINCENT (RH référent·e)")).toBe("Ta demande du 09/12 au 11/12/2026 attend la réponse de Maxime VINCENT (RH référent·e).");
    expect(ECRAN.rappelAttente("04/01", "Adrien FRANCOIS (manager)")).toBe("Ta demande du 04/01 attend la réponse d'Adrien FRANCOIS (manager).");
    expect(ECRAN.rappelAttente("04/01", null)).toBe("Ta demande du 04/01 attend la réponse du service RH.");
  });
});
