// RG-GTA-181 : recherche du motif, limitée aux types autorisés
import { describe, expect, it } from "vitest";
import { motifsCorrespondants } from "@/lib/absences/recherche-motif";
import { typesAutorises } from "@/lib/absences/regles";

describe("RG-GTA-181 recherche du motif", () => {
  const cdi = typesAutorises("CDI");
  it("ignore accents et casse", () => {
    expect(motifsCorrespondants("DELEGATION", cdi)).toEqual(["DELEGATION"]);
    expect(motifsCorrespondants("conge naiss", cdi)).toEqual(["NAISSANCE_ADOPTION"]);
  });
  it("recherche vide : aucun résultat (l'écran garde ses onglets)", () => {
    expect(motifsCorrespondants("  ", cdi)).toEqual([]);
  });
  it("ne propose jamais un type non autorisé pour le contrat", () => {
    expect(motifsCorrespondants("ecole", cdi)).toEqual([]);
    expect(motifsCorrespondants("ecole", typesAutorises("Alternance"))).toEqual(["JOURNEE_ECOLE"]);
    expect(motifsCorrespondants("conge", typesAutorises("Freelance"))).toEqual([]);
  });
});
