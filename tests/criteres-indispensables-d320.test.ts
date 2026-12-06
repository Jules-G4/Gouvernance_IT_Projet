// D-320 (RG-REC-27 bis) : réponse indispensable, aide au tri sans refus automatique
import { describe, expect, it } from "vitest";
import { criteresNonRemplis, nettoyerQuestions } from "@/lib/recrutement/questions-offre";

describe("D-320 critères indispensables", () => {
  it("nettoyerQuestions garde la réponse indispensable d'un choix unique seulement si elle fait partie des options", () => {
    const r = nettoyerQuestions([
      { libelle: "Permis B ?", genre: "choix", options: ["Oui", "Non"], attendue: "Oui" },
      { libelle: "Autre ?", genre: "choix", options: ["A", "B"], attendue: "Z" },
      { libelle: "Multi", genre: "choix_multiple", options: ["A", "B"], attendue: "A" },
    ])!;
    expect(r.map((q) => q.attendue ?? null)).toEqual(["Oui", null, null]);
  });
  it("signale une réponse différente de l'attendue, pas une absence de réponse", () => {
    const qs = [{ rang: 1, libelle: "Permis B ?", attendue: "Oui" }, { rang: 2, libelle: "Mobilité ?", attendue: "Oui" }, { rang: 3, libelle: "Libre", attendue: null }];
    const c = criteresNonRemplis(qs, [{ rang: 1, reponse: "Non" }, { rang: 3, reponse: "x" }]);
    expect(c).toEqual([{ question: "Permis B ?", attendue: "Oui", reponse: "Non" }]);
  });
  it("aucun critère quand la réponse correspond", () => {
    expect(criteresNonRemplis([{ rang: 1, libelle: "Q", attendue: "Oui" }], [{ rang: 1, reponse: "Oui" }])).toEqual([]);
  });
});
