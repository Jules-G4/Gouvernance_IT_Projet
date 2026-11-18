import { describe, expect, it } from "vitest";
import { entreesBas, entreesLaterales } from "@/components/coquille/navigation";
import { ongletDepuis, urlSuivi } from "@/lib/liens";

describe("Menu M3 (D-076)", () => {
  it("le RH voit « Collaborateurs » et « Imports », sans groupe Administration ni entrée Admin", () => {
    const lat = entreesLaterales("RH_ADMIN", 3);
    expect(lat.map((e) => e.libelle)).toEqual(expect.arrayContaining(["Collaborateurs", "Imports"]));
    expect(lat.some((e) => e.groupe)).toBe(false);
    expect(entreesBas("RH_ADMIN", 3).map((e) => e.libelle)).not.toContain("Admin");
    expect(lat.find((e) => e.href === "/imports")?.compteur).toBe(3);
  });
  it("les anciens noms d'onglets mènent au bon onglet", () => {
    expect(ongletDepuis("incoherences")).toBe("a-traiter");
    expect(ongletDepuis("rejets")).toBe("historique");
    expect(ongletDepuis("imports")).toBe("historique");
    expect(ongletDepuis(undefined)).toBe("importer");
    expect(urlSuivi("incoherences")).toBe("/imports?onglet=a-traiter");
  });
});
