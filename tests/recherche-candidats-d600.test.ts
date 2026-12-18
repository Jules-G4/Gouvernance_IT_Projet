// D-600 (RG-FIL-21) : classement prédictif de la barre de recherche de candidats.
import { describe, expect, it } from "vitest";
import { competenceTrouvee, rangNom, surligner } from "@/lib/recrutement/mots";

describe("D-600 classement", () => {
  it("RG-FIL-21 : « ca » met en tête les noms qui commencent par ca, pas André ni Bernard", () => {
    expect(rangNom(["ca"], { nom: "CARON", prenom: "Luc" })).toBe(0);
    expect(rangNom(["ca"], { nom: "MARTIN", prenom: "Camille" })).toBe(0);
    expect(rangNom(["ca"], { nom: "ANDRÉ", prenom: "Lola" })).toBe(2);
    expect(rangNom(["ca"], { nom: "BERNARD", prenom: "Paul" })).toBe(2);
  });
  it("RG-FIL-21 : prénom + nom en plusieurs mots, insensible aux accents", () => {
    expect(rangNom(["lola", "andre"], { nom: "ANDRÉ", prenom: "Lola" })).toBe(0);
    expect(rangNom(["andre", "lo"], { nom: "ANDRÉ", prenom: "Lola" })).toBe(0);
    expect(rangNom(["paul", "ber"], { nom: "BERNARD", prenom: "Paul" })).toBe(0);
  });
  it("RG-FIL-19 : la compétence « Excel paie » reste trouvée", () => {
    expect(competenceTrouvee(["excel", "paie"], ["Paie", "Excel avancé"])).toBe("Paie");
    expect(competenceTrouvee(["zz"], ["Paie"])).toBeNull();
  });
  it("D-600 : surlignage du début des mots, sans accents ni casse", () => {
    expect(surligner("Éléonore Caron", ["ele", "ca"])).toEqual([
      { texte: "Élé", trouve: true }, { texte: "onore ", trouve: false }, { texte: "Ca", trouve: true }, { texte: "ron", trouve: false },
    ]);
    expect(surligner("Paul", ["zz"])).toEqual([{ texte: "Paul", trouve: false }]);
  });
});
