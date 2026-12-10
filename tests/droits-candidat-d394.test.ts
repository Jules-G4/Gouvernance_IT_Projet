/** D-394 : règles pures du registre des droits des candidats (RGPD art. 12 : un mois). */
import { describe, expect, it } from "vitest";
import { dateValide, echeanceReponse, estStatutDroit, estTypeDroit, joursAvantEcheance } from "@/lib/recrutement/droits-candidat-regles";

describe("D-394 registre des droits", () => {
  it("échéance = un mois calendaire, dernier jour du mois si le jour n'existe pas", () => {
    expect(echeanceReponse("2026-12-10")).toBe("2027-01-10");
    expect(echeanceReponse("2027-01-31")).toBe("2027-02-28");
    expect(echeanceReponse("2026-12-31")).toBe("2027-01-31");
  });
  it("jours restants, négatif si dépassée", () => {
    expect(joursAvantEcheance("2027-01-10", "2026-12-31")).toBe(10);
    expect(joursAvantEcheance("2027-01-10", "2027-01-12")).toBe(-2);
  });
  it("types, statuts et dates inconnus refusés (appel direct)", () => {
    expect(estTypeDroit("acces")).toBe(true); expect(estTypeDroit("autre")).toBe(false); expect(estTypeDroit(undefined)).toBe(false);
    expect(estStatutDroit("traitee")).toBe(true); expect(estStatutDroit("x")).toBe(false);
    expect(dateValide("2026-12-10")).toBe(true); expect(dateValide("10/12/2026")).toBe(false); expect(dateValide("2026-13-40")).toBe(false);
  });
});
