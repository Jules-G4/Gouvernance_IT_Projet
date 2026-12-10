/** D-392 : délai de première action RH (médiane, échantillon, actions admissibles). */
import { describe, expect, it } from "vitest";
import { delaiPremiereAction } from "@/lib/recrutement/premiere-action-regles";

const j = (n: number) => new Date(Date.UTC(2026, 11, 1) + n * 86_400_000).toISOString();
const cartes = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `c${i}`, creeLe: j(0) }));

describe("D-392 première action", () => {
  it("médiane des délais jusqu'au premier mouvement humain, création et clôture auto exclues", () => {
    const ev = [
      ...[1, 2, 3, 4, 5].map((d, i) => ({ candidature_id: `c${i}`, evenement: "avance", cree_le: j(d) })),
      { candidature_id: "c0", evenement: "creation", cree_le: j(0) }, { candidature_id: "c1", evenement: "cloture_auto", cree_le: j(0.1) },
    ];
    expect(delaiPremiereAction(cartes(6), ev)).toEqual({ medianeJours: 3, echantillon: 5 });
  });
  it("sous 5 candidatures traitées : pas de valeur", () => {
    const ev = [{ candidature_id: "c0", evenement: "refus", cree_le: j(2) }];
    expect(delaiPremiereAction(cartes(6), ev)).toEqual({ medianeJours: null, echantillon: 1 });
  });
  it("une candidature sans action ne compte pas dans l'échantillon", () => {
    expect(delaiPremiereAction(cartes(3), []).echantillon).toBe(0);
  });
});
