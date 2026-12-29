import { describe, expect, it } from "vitest";
import { entreesBas, entreesLaterales, estActive } from "@/components/coquille/navigation";
import { ongletDepuis, urlSuivi } from "@/lib/liens";

describe("Menu M3 (D-076)", () => {
  it("D-099 : le RH voit « Collaborateurs » mais plus d'entrée « Imports » (l'import s'ouvre depuis Collaborateurs) ; le compteur d'incohérences suit", () => {
    const lat = entreesLaterales("RH_ADMIN", 3);
    expect(lat.map((e) => e.libelle)).toContain("Collaborateurs");
    expect(lat.map((e) => e.libelle)).not.toContain("Imports");
    expect(lat.some((e) => e.href === "/imports")).toBe(false);
    expect(lat.some((e) => e.groupe)).toBe(true);   // navigation globale (PR #427) : le menu bureau du RH est organisé en groupes
    expect(entreesBas("RH_ADMIN", 3).map((e) => e.libelle)).not.toContain("Admin");
    expect(lat.find((e) => e.href === "/collaborateurs")?.compteur).toBe(3);
    expect(entreesLaterales("MANAGER", 3).find((e) => e.href === "/collaborateurs")?.compteur).toBeUndefined();
  });
  it("Palier 1, Q4 : barre du bas du RH à 5 entrées sans « Imports » (ni dans le menu bureau, D-099) ; manager et collaborateur inchangés", () => {
    expect(entreesBas("RH_ADMIN", 3).map((e) => e.libelle)).toEqual(["Accueil", "Recrutement", "Temps et absences", "Entretiens et performance", "Collaborateurs"]); // D-274, RG-GTA-221
    expect(entreesBas("RH_ADMIN", 3).some((e) => e.href === "/imports")).toBe(false);
    expect(entreesLaterales("RH_ADMIN", 3).some((e) => e.href === "/imports")).toBe(false);
    // la page /imports reste valable et « Collaborateurs » reste allumée dessus
    expect(estActive("/collaborateurs", "/imports", ["/collaborateurs"])).toBe(true);
    expect(entreesBas("MANAGER", null).map((e) => e.libelle)).toEqual(["Accueil", "Absences", "Mes offres", "Entretiens et performance", "Équipe"]);
    expect(entreesBas("COLLABORATEUR", null).map((e) => e.libelle)).toEqual(["Accueil", "Mes absences", "Offres ouvertes", "Entretiens et performance"]);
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
