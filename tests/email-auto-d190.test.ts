// D-190, RG-REC-88 : adresse de connexion automatique (initiale du prénom + nom @entreprise.fr, suffixe 1, 2, 3…)
import { describe, expect, it } from "vitest";
import { genererEmailAuto, racineEmailAuto } from "@/lib/recrutement/creation";

describe("RG-REC-88 : adresse automatique", () => {
  it("initiale du prénom + nom, sans accents, espaces ni tirets, en minuscules", () => {
    expect(racineEmailAuto("Julia", "RODRIGUEZ")).toBe("jrodriguez");
    expect(racineEmailAuto("Élodie", "Le Gall")).toBe("elegall");
    expect(racineEmailAuto("Jean-Pierre", "O'Brien-Müller")).toBe("jobrienmuller");
  });
  it("libre : sans suffixe ; prise : 1, puis 2, puis 3 (casse ignorée)", () => {
    expect(genererEmailAuto("Julia", "Rodriguez", new Set())).toBe("jrodriguez@entreprise.fr");
    expect(genererEmailAuto("Julia", "Rodriguez", new Set(["jrodriguez@entreprise.fr"]))).toBe("jrodriguez1@entreprise.fr");
    expect(genererEmailAuto("Julia", "Rodriguez", new Set(["jrodriguez@entreprise.fr", "jrodriguez1@entreprise.fr", "jrodriguez2@entreprise.fr"]))).toBe("jrodriguez3@entreprise.fr");
    expect(genererEmailAuto("Jérôme", "Rodriguez", new Set(["jrodriguez@entreprise.fr"]))).toBe("jrodriguez1@entreprise.fr"); // même initiale : même racine
  });
});
