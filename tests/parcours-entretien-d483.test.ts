// D-491 (RG-REC-161 à 164) : parcours d'entretiens par offre et par type de contrat
import { describe, expect, it } from "vitest";
import { etapeBornee, libelleEtapeEntretien, parcoursEffectif, validerParcours } from "@/lib/recrutement/parcours-regles";

describe("parcours d'entretiens", () => {
  it("RG-REC-161 : 1 à 5 entretiens nommés, nettoyés", () => {
    expect(validerParcours([" Entretien  RH ", "Manager"])).toEqual({ ok: true, etapes: ["Entretien RH", "Manager"] });
    expect(validerParcours([]).ok).toBe(false);
    expect(validerParcours(["a", "b", "c", "d", "e", "f"]).ok).toBe(false);
    expect(validerParcours("x").ok).toBe(false);
  });
  it("RG-REC-161 : doublons, noms trop longs et formules refusés", () => {
    expect(validerParcours(["RH", "rh"]).erreur).toBe("REC_PARCOURS_DOUBLON");
    expect(validerParcours(["x".repeat(41)]).ok).toBe(false);
    expect(validerParcours(["=cmd"]).ok).toBe(false);
  });
  it("RG-REC-162 : parcours de l'offre, sinon du type de contrat, sinon un seul entretien", () => {
    expect(parcoursEffectif(["A", "B"], ["C"])).toEqual(["A", "B"]);
    expect(parcoursEffectif(null, ["C", "D"])).toEqual(["C", "D"]);
    expect(parcoursEffectif(null, null)).toEqual(["Entretien"]);
    expect(parcoursEffectif([], ["C"])).toEqual(["C"]);
  });
  it("RG-REC-163 : entretien de la carte borné au parcours et libellé", () => {
    expect(etapeBornee(3, 2)).toBe(1);
    expect(etapeBornee(2, 3)).toBe(2);
    expect(etapeBornee(undefined, 3)).toBe(1);
    expect(libelleEtapeEntretien(["RH", "Direction"], 2)).toBe("Entretien 2/2 : Direction");
    expect(libelleEtapeEntretien(["Entretien"], 1)).toBeNull();
  });
});
