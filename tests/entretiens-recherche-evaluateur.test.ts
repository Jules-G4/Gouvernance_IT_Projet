// D-672 : recherche d'un nouvel évaluateur au fil de la frappe : « va » → noms commençant par « va » (prénom ou nom), accents et casse ignorés.
import { describe, expect, it } from "vitest";
import { filtrerEvaluateurs, type EvaluateurPossible } from "@/lib/entretiens/piloter-libelles";

const P = (id: number, nom: string, propose = false): EvaluateurPossible => ({ id, nom, propose });
const liste = [P(1007, "Camille LEFEBVRE"), P(1094, "Sophie MOREAU", true), P(1012, "Valérie VASSEUR"), P(1033, "Hugo VALLET"), P(1040, "Éric DUVAL"), P(1051, "Ève-Marie ADAM")];

describe("recherche d'évaluateur (D-672)", () => {
  it("« va » : VALLET, VALÉRIE et VASSEUR (début de prénom ou de nom), pas DUVAL ni LEFEBVRE", () => {
    expect(filtrerEvaluateurs(liste, "va").map((p) => p.id).sort()).toEqual([1012, 1033]);
  });
  it("casse et accents ignorés : « VAL », « val » et « Valé » donnent les mêmes noms ; « eve » trouve « Ève-Marie »", () => {
    expect(filtrerEvaluateurs(liste, "VAL").map((p) => p.id).sort()).toEqual([1012, 1033]);
    expect(filtrerEvaluateurs(liste, "valé").map((p) => p.id)).toEqual([1012]);
    expect(filtrerEvaluateurs(liste, "eve").map((p) => p.id)).toEqual([1051]);
  });
  it("sans saisie : la personne proposée (manager du manager) en tête ; maximum 8 résultats", () => {
    expect(filtrerEvaluateurs(liste, "")[0].id).toBe(1094);
    const beaucoup = Array.from({ length: 20 }, (_, i) => P(2000 + i, `Prénom${i} NOM${i}`));
    expect(filtrerEvaluateurs(beaucoup, "")).toHaveLength(8);
  });
  it("aucun nom ne correspond → liste vide (jamais d'invention) ; une saisie au milieu d'un mot ne correspond pas (« asse »)", () => {
    expect(filtrerEvaluateurs(liste, "zz")).toEqual([]);
    expect(filtrerEvaluateurs(liste, "asse")).toEqual([]);
  });
});
