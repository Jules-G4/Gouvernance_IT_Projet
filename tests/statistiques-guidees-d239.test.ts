// D-239 (R22, R23) : statistiques guidées : avertissement sous 5 candidatures, « Offres actives » à ce jour.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync("src/components/recrutement/StatistiquesRecrutement.tsx", "utf8");

describe("D-239 statistiques guidées", () => {
  it("avertit quand l'échantillon est inférieur à 5 candidatures", () => {
    expect(page).toContain("SEUIL_ECHANTILLON = 5");
    expect(page).toContain("st.cles.candidatures < SEUIL_ECHANTILLON");
    expect(page).toContain("ordres de grandeur");
  });
  it("précise que les offres actives sont comptées à ce jour", () => {
    expect(page).toContain("À ce jour, quelle que soit la période");
  });
});
