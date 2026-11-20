/** Bascule du mode de saisie du salaire (ANO-D096-01) : RG-REC-51, cas limite « bascule du mode horaire au mode mensuel ». */
import { describe, expect, it } from "vitest";
import { saisieApresBascule } from "@/lib/recrutement/smic";

describe("RG-REC-51 : passage de « par heure » à « par mois »", () => {
  it("12,50 €/h à 0,8 devient 1516,67 par mois (valeur de la règle)", () => {
    expect(saisieApresBascule("12,50", "heure", "mois", "0,8")).toBe("1516,67");
  });
  it("12,31 €/h à temps plein devient 1867,02 (SMIC mensuel officiel), le point décimal est accepté", () => {
    expect(saisieApresBascule("12.31", "heure", "mois", "1,0")).toBe("1867,02");
  });
  it("saisie vide, invalide ou nulle, ou taux hors ]0 ; 1] : la saisie est laissée telle quelle", () => {
    for (const [saisie, taux] of [["", "1,0"], ["abc", "1,0"], ["0", "1,0"], ["12,5", "80"], ["12,5", "0"], ["12,5", ""]]) {
      expect(saisieApresBascule(saisie, "heure", "mois", taux)).toBe(saisie);
    }
  });
  it("les autres changements de mode ne convertissent rien (la règle ne prévoit que heure vers mois)", () => {
    expect(saisieApresBascule("1500", "mois", "heure", "1,0")).toBe("1500");
    expect(saisieApresBascule("12,5", "heure", "heure", "1,0")).toBe("12,5");
    expect(saisieApresBascule("1500", "mois", "mois", "1,0")).toBe("1500");
  });
});
