/**
 * RG-ENT-97 (D-673) : reprise d'un objectif non terminé de l'annuel signé précédent. Calcul pur, aucune donnée lue.
 */
import { describe, expect, it } from "vitest";
import { objectifsAReprendre } from "@/lib/entretiens/reprise-objectifs";

const o = (intitule: string, statut: "non_demarre" | "en_cours" | "atteint" | "non_atteint", indicateur: string | null = "Indicateur") => ({ intitule, indicateur, statut });

describe("objectifsAReprendre", () => {
  it("RG-ENT-97 : 1004 a 4 objectifs (1 atteint, 2 en cours, 1 non atteint) → 3 proposés, pas l'atteint, dans l'ordre", () => {
    const r = objectifsAReprendre([o("A", "atteint"), o("B", "en_cours"), o("C", "en_cours"), o("D", "non_atteint")]);
    expect(r.map((x) => x.intitule)).toEqual(["B", "C", "D"]);
  });
  it("RG-ENT-97 : un objectif non démarré n'est pas proposé", () => {
    expect(objectifsAReprendre([o("A", "non_demarre")])).toEqual([]);
  });
  it("RG-ENT-97 : seuls l'intitulé et l'indicateur sont repris (ni cible, ni échéance, ni poids)", () => {
    const r = objectifsAReprendre([o("Taux de postes pourvus", "en_cours", "% de postes pourvus")]);
    expect(Object.keys(r[0]).sort()).toEqual(["indicateur", "intitule", "statut"]);
    expect(r[0].indicateur).toBe("% de postes pourvus");
  });
  it("RG-ENT-97 : indicateur absent → chaîne vide ; doublon d'intitulé (casse ignorée) → une seule fois", () => {
    const r = objectifsAReprendre([o("Délai moyen", "en_cours", null), o("délai moyen ", "non_atteint")]);
    expect(r).toHaveLength(1);
    expect(r[0].indicateur).toBe("");
  });
  it("RG-ENT-97 : aucun annuel signé précédent → rien à reprendre", () => {
    expect(objectifsAReprendre([])).toEqual([]);
  });
});

import { AIDE_DATE_CLOTURE } from "@/lib/entretiens/modeles-campagne";
describe("RG-ENT-98 : aide sur la date de clôture", () => {
  it("dit que la clôture ne bloque pas la saisie et que les entretiens non signés passent « En retard »", () => {
    expect(AIDE_DATE_CLOTURE).toContain("ne bloque pas la saisie");
    expect(AIDE_DATE_CLOTURE).toContain("En retard");
  });
});
