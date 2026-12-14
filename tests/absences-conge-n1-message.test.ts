// RG-GTA-190 : le congé N+1 n'affiche jamais « ne touche pas tes soldes » ; il annonce l'impact sur le solde de l'année suivante.
import { describe, expect, it } from "vitest";
import { ECRAN } from "@/lib/absences/ecrans";
import { typeDeduitSolde } from "@/lib/absences/regles";
import { readFileSync } from "node:fs";

describe("RG-GTA-190 message du congé N+1", () => {
  it("le texte annonce le solde de l'année suivante après validation", () => {
    expect(ECRAN.impactN1("-3 j")).toContain("année suivante");
    expect(ECRAN.impactN1("-3 j")).toContain("-3 j");
    expect(ECRAN.impactN1("-3 j")).not.toContain("ne touche pas");
  });
  it("le formulaire réserve la phrase « ne touche pas tes soldes » aux types sans solde, hors CONGE_N1", () => {
    expect(typeDeduitSolde("CONGE_N1")).toBeNull();
    const src = readFileSync("src/app/(app)/absences/nouvelle/FormulairePose.tsx", "utf8");
    expect(src).toContain('type === "CONGE_N1" && <p>{ECRAN.impactN1(');
    expect(src).toContain('!sType && !indispo && type !== "CONGE_N1"');
  });
});
