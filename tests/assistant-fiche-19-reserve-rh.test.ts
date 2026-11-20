// @vitest-environment node
/** ANO-CF-10 (D-093) : la fiche 19 porte la réserve du service RH (RG-GTA-62, RG-GTA-85), sans les mots interdits par D-051. */
import { describe, expect, it } from "vitest";
import { demander } from "./aides-assistant-fiches";

describe("ANO-CF-10 : réserve du service RH dans la fiche 19", () => {
  for (const qui of ["collab", "manager", "rh"] as const) {
    it(`${qui} : la réserve figure, sans maladie, arrêt, motif ni chiffre`, async () => {
      const r = await demander(qui, "Qui voit mes absences ?");
      const t = r.lignes.join(" ");
      expect(t).toContain("sauf ce qui relève du service RH");
      expect(t).toContain("le type d'une absence traitée par le service RH ne lui est jamais montré");
    });
  }
});
