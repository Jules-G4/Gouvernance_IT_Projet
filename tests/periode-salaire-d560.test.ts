// D-560 : fourchette de salaire mensuelle ou annuelle ; stockage inchangé (brut mensuel), RG-REC-151
import { describe, expect, it } from "vitest";
import { changerPeriode, versMensuel } from "@/lib/recrutement/periode-salaire";

describe("D-560 : période de la fourchette de salaire", () => {
  it("mensuel : le texte part tel quel", () => { expect(versMensuel("3200", "mensuel")).toBe("3200"); });
  it("annuel : converti en mensuel (÷ 12, centime)", () => {
    expect(versMensuel("38400", "annuel")).toBe("3200");
    expect(versMensuel("40 000", "annuel")).toBe("3333,33");
  });
  it("vide ou illisible : inchangé (le serveur refuse l'illisible)", () => {
    expect(versMensuel("", "annuel")).toBe("");
    expect(versMensuel("abc", "annuel")).toBe("abc");
  });
  it("bascule d'affichage mensuel ↔ annuel", () => {
    expect(changerPeriode("3200", "mensuel", "annuel")).toBe("38400");
    expect(changerPeriode("38400", "annuel", "mensuel")).toBe("3200");
    expect(changerPeriode("", "mensuel", "annuel")).toBe("");
  });
});
