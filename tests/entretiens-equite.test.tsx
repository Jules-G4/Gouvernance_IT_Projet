// @vitest-environment node
/** E-09 (RG-ENT-61) : équité des évaluations, calcul pur et affichage. Seuil de 5 entretiens, note de lecture à ±0,75, rien pour manager/collaborateur (serveur). */
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { calculerEquite, SEUIL_EQUITE } from "@/lib/entretiens/equite";
import EquiteEvaluations from "@/components/entretiens/EquiteEvaluations";

const e = (evaluateurId: number, evaluation: number) => ({ evaluateurId, evaluateur: `Évaluateur ${evaluateurId}`, service: "RH", evaluation });
const serie = (id: number, notes: number[]) => notes.map((n) => e(id, n));
const html = (x: ReturnType<typeof calculerEquite>) => renderToStaticMarkup(<EquiteEvaluations equite={x} />).replace(/&#x27;/g, "'").replace(/<!-- -->/g, "");

describe("Équité des évaluations (RG-ENT-61)", () => {
  it("sous le seuil de 5 entretiens, l'évaluateur n'apparaît pas", () => {
    const r = calculerEquite([...serie(1, [3, 3, 3, 3]), ...serie(2, [3, 3, 3, 3, 3])]);
    expect(SEUIL_EQUITE).toBe(5);
    expect(r.lignes.map((l) => l.evaluateurId)).toEqual([2]);
    expect(r.masques).toBe(1);
  });
  it("répartition et moyenne par évaluateur ; moyenne générale sur tous les entretiens", () => {
    const r = calculerEquite([...serie(1, [5, 5, 4, 5, 5]), ...serie(2, [2, 2, 3, 2, 2]), ...serie(3, [3, 3, 3, 3, 3])]);
    expect(r.total).toBe(15);
    expect(r.moyenneGenerale).toBe(3.33);
    const l1 = r.lignes.find((l) => l.evaluateurId === 1)!;
    expect(l1.repartition).toEqual([0, 0, 0, 1, 4]);
    expect(l1.moyenne).toBe(4.8);
  });
  it("note de lecture au-delà de 0,75 point d'écart, dans les deux sens ; pas de note sinon", () => {
    const r = calculerEquite([...serie(1, [5, 5, 4, 5, 5]), ...serie(2, [2, 2, 3, 2, 2]), ...serie(3, [3, 3, 3, 3, 3])]);
    expect(r.lignes.find((l) => l.evaluateurId === 1)!.note).toContain("plus généreusement");
    expect(r.lignes.find((l) => l.evaluateurId === 2)!.note).toContain("plus sévèrement");
    expect(r.lignes.find((l) => l.evaluateurId === 3)!.note).toBeNull();
  });
  it("les évaluations hors 1 à 5 sont ignorées", () => {
    expect(calculerEquite([e(1, 0), e(1, 9), e(1, 2.5)]).total).toBe(0);
  });
  it("affichage : colonnes, moyenne avec virgule, état vide sous le seuil", () => {
    const h = html(calculerEquite([...serie(1, [5, 5, 4, 5, 5]), ...serie(2, [2, 2, 3, 2, 2])]));
    expect(h).toContain("Équité des évaluations");
    expect(h).toContain("4,8 / 5");
    expect(h).toContain("Dépasse les attentes");
    expect(html(calculerEquite([]))).toContain("Pas encore assez d'entretiens signés");
  });
});
