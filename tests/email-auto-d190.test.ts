// D-190, RG-REC-88 : adresse de connexion automatique (initiale du prénom + nom @exemple.fr, suffixe 1, 2, 3…)
import { describe, expect, it } from "vitest";
import { genererEmailAuto, racineEmailAuto } from "@/lib/recrutement/creation";

describe("RG-REC-88 : adresse automatique", () => {
  it("initiale du prénom + nom, sans accents, espaces ni tirets, en minuscules", () => {
    expect(racineEmailAuto("Julia", "RODRIGUEZ")).toBe("jrodriguez");
    expect(racineEmailAuto("Élodie", "Le Gall")).toBe("elegall");
    expect(racineEmailAuto("Jean-Pierre", "O'Brien-Müller")).toBe("jobrienmuller");
  });
  it("libre : sans suffixe ; prise : 1, puis 2, puis 3 (casse ignorée)", () => {
    expect(genererEmailAuto("Julia", "Rodriguez", new Set())).toBe("jrodriguez@exemple.fr");
    expect(genererEmailAuto("Julia", "Rodriguez", new Set(["jrodriguez@exemple.fr"]))).toBe("jrodriguez1@exemple.fr");
    expect(genererEmailAuto("Julia", "Rodriguez", new Set(["jrodriguez@exemple.fr", "jrodriguez1@exemple.fr", "jrodriguez2@exemple.fr"]))).toBe("jrodriguez3@exemple.fr");
    expect(genererEmailAuto("Jérôme", "Rodriguez", new Set(["jrodriguez@exemple.fr"]))).toBe("jrodriguez1@exemple.fr"); // même initiale : même racine
  });
});
