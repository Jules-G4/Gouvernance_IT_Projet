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
  it("Palier 1, Q4 : barre du bas du RH à 5 entrées sans « Imports » (reste dans le menu bureau) ; manager et collaborateur inchangés", () => {
    expect(entreesBas("RH_ADMIN", 3).map((e) => e.libelle)).toEqual(["Accueil", "Absences", "Recrutement", "Entretiens", "Collaborateurs"]);
    expect(entreesBas("RH_ADMIN", 3).some((e) => e.href === "/imports")).toBe(false);
    expect(entreesLaterales("RH_ADMIN", 3).some((e) => e.href === "/imports")).toBe(true);
    expect(entreesBas("MANAGER", null).map((e) => e.libelle)).toEqual(["Accueil", "Absences", "Recrutement", "Entretiens", "Équipe"]);
    expect(entreesBas("COLLABORATEUR", null).map((e) => e.libelle)).toEqual(["Accueil", "Congés", "Offres ouvertes", "Entretiens"]);
  });
  it("les anciens noms d'onglets mènent au bon onglet", () => {
    expect(ongletDepuis("incoherences")).toBe("a-traiter");
    expect(ongletDepuis("rejets")).toBe("historique");
    expect(ongletDepuis("imports")).toBe("historique");
    expect(ongletDepuis(undefined)).toBe("importer");
    expect(urlSuivi("incoherences")).toBe("/imports?onglet=a-traiter");
  });
});

// RG-GTA-80 point 8 : l'onglet « Délégation » n'existe que pour un RH désigné en vue RH
import { delegationVisible } from "@/app/(app)/absences/OngletsAbsences";
describe("Onglet Délégation (RG-GTA-80, RG-GTA-98)", () => {
  const c = (id: number, profil: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR", vue: "rh" | "manager" | "collaborateur") => ({ moi: { id, profil, prenom: "", nom: "" }, vue });
  it("visible pour 1091 en vue RH ; invisible en vue collaborateur, pour un manager et pour un RH non désigné", () => {
    expect(delegationVisible(c(1091, "RH_ADMIN", "rh"))).toBe(true);
    expect(delegationVisible(c(1091, "RH_ADMIN", "collaborateur"))).toBe(false);
    expect(delegationVisible(c(1002, "MANAGER", "manager"))).toBe(false);
    expect(delegationVisible(c(1015, "RH_ADMIN", "rh"))).toBe(false);
  });
});
