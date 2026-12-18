// RG-ENT-84, RG-ENT-85 (D-671 lot 4) : calculs purs des départs et compétences critiques.
import { describe, expect, it } from "vitest";
import { compteurMasque, competencesCritiques, impactPerte, matriceDeparts, risqueDepart } from "@/lib/entretiens/departs-competences";

const J = "2026-12-18";
const e = (o: Partial<Parameters<typeof matriceDeparts>[0][number]> & { id: number }) => ({ finContrat: null, souhaitType: null, souhaitHorizon: null, posteCle: false, perfForte: false, potentielFort: false, ...o });

describe("RG-ENT-84 : risque et impact", () => {
  it("risque élevé : fin de contrat à moins de 12 mois ou souhait de départ à moins d'1 an ; moyen : 1 à 2 ans", () => {
    expect(risqueDepart(e({ id: 1, finContrat: "2027-06-30" }), J)).toBe("eleve");
    expect(risqueDepart(e({ id: 1, finContrat: "2028-01-31" }), J)).toBe("faible");
    expect(risqueDepart(e({ id: 1, finContrat: "2026-11-30" }), J)).toBe("faible");
    expect(risqueDepart(e({ id: 1, souhaitType: "changer_metier", souhaitHorizon: "moins_1_an" }), J)).toBe("eleve");
    expect(risqueDepart(e({ id: 1, souhaitType: "mobilite_geographique", souhaitHorizon: "1_2_ans" }), J)).toBe("moyen");
    expect(risqueDepart(e({ id: 1, souhaitType: "me_former", souhaitHorizon: "moins_1_an" }), J)).toBe("faible");
  });
  it("impact élevé : poste clé ; moyen : performance ou potentiel fort", () => {
    expect(impactPerte(e({ id: 1, posteCle: true }))).toBe("eleve");
    expect(impactPerte(e({ id: 1, perfForte: true }))).toBe("moyen");
    expect(impactPerte(e({ id: 1 }))).toBe("faible");
  });
  it("critique = risque élevé × impact élevé, avec son signal", () => {
    const m = matriceDeparts([e({ id: 1073, posteCle: true, souhaitType: "changer_metier", souhaitHorizon: "moins_1_an" }), e({ id: 2, souhaitType: "changer_metier", souhaitHorizon: "moins_1_an" })], J);
    expect(m.critiques).toEqual([{ id: 1073, signal: "Souhait de changer de métier dans moins d'1 an" }]);
    expect(m.cases.faible.eleve).toEqual([2]);
  });
  it("PT-07 : 1 à 4 masqué pour le manager, 0 et 5 affichés", () => {
    expect([0, 1, 4, 5].map(compteurMasque)).toEqual([0, "masque", "masque", 5]);
  });
});

describe("RG-ENT-85 : compétences critiques", () => {
  const fiches = new Map<number, string[]>([[1073, ["Logistique", "Excel"]], [1, ["excel"]], [2, ["Excel"]], [3, ["EXCEL "]]]);
  it("requise par un poste clé et portée par 2 personnes au plus (sans casse ni accents)", () => {
    const r = competencesCritiques([["Logistique", "Excel"], ["Logistique"]], fiches);
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ competence: "Logistique", porteurs: 1, postesCles: 2, ids: [1073] });
  });
  it("une compétence portée par 3 personnes n'est pas critique ; une compétence sans porteur l'est", () => {
    const r = competencesCritiques([["Excel", "Droit social"]], fiches);
    expect(r.map((c) => c.competence)).toEqual(["Droit social"]);
    expect(r[0].porteurs).toBe(0);
  });
});
