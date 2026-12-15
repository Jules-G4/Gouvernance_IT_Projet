// C-12, RG-ENT-08 : ce qui manque avant la soumission et sommaire des sections (aide à la saisie ; le serveur refait les contrôles).
import { describe, expect, it } from "vitest";
import { elementsManquants, sommaire, type SaisieEvaluateur } from "@/lib/entretiens/completude";

const obj = (poids: number) => ({ intitule: "O", indicateur: "I", echeance: "2027-06-30", poids });
const complet: SaisieEvaluateur = { type: "annuel", objectifs: [obj(40), obj(30), obj(30)], notes: [3, 4], evaluation: 3 };

describe("Ce qui manque avant de soumettre", () => {
  it("annuel complet : rien ne manque, sections 2, 3 et 5 complètes", () => {
    expect(elementsManquants(complet)).toEqual([]);
    expect(sommaire(complet).filter((x) => x.complete !== null).every((x) => x.complete)).toBe(true);
  });
  it("tout vide : compétences, objectifs et évaluation signalés dans l'ordre des sections", () => {
    const m = elementsManquants({ type: "annuel", objectifs: [], notes: [null, null], evaluation: null });
    expect(m.map((x) => x.section)).toEqual(["s2", "s3", "s5"]);
    expect(m[0].texte).toBe("Note 2 compétences (section 2).");
    expect(m[1].texte).toContain("il y en a 0");
  });
  it("somme des poids fausse : le total est cité (RG-ENT-08)", () => {
    const m = elementsManquants({ ...complet, objectifs: [obj(40), obj(30), obj(20)] });
    expect(m).toEqual([{ section: "s3", texte: "La somme des poids fait 90 % : elle doit faire 100 % (section 3)." }]);
    expect(sommaire({ ...complet, objectifs: [obj(40), obj(30), obj(20)] }).find((x) => x.id === "s3")?.complete).toBe(false);
  });
  it("objectif sans indicateur ni échéance, ou poids nul", () => {
    expect(elementsManquants({ ...complet, objectifs: [{ ...obj(40), indicateur: null }, obj(30), obj(30)] })[0].texte).toContain("indicateur et l'échéance");
    expect(elementsManquants({ ...complet, objectifs: [obj(0), obj(50), obj(50)] })[0].texte).toContain("supérieur à 0 %");
  });
  it("parcours : rien d'exigé, aucune coche", () => {
    const p: SaisieEvaluateur = { type: "parcours", objectifs: [], notes: [], evaluation: null };
    expect(elementsManquants(p)).toEqual([]);
    expect(sommaire(p).map((x) => x.complete)).toEqual([null, null, null]);
  });
  it("mi-année : ni note, ni évaluation globale, ni poids exigés (RG-ENT-58)", () => {
    const m: SaisieEvaluateur = { type: "mi_annee", objectifs: [], notes: [null], evaluation: null };
    expect(elementsManquants(m)).toEqual([]);
  });
});
