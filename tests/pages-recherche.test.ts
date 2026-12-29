import { describe, expect, it } from "vitest";
import { pagesRecherche } from "@/lib/pages-recherche";
import { entreesBas, entreesLaterales } from "@/components/coquille/navigation";
import { correspondRecherche } from "@/lib/recherche";

// D-083 point 3 : la recherche globale propose les pages de la vue, jamais celles d'une autre vue
const hrefs = (v: "rh" | "manager" | "collaborateur", d = false) => pagesRecherche(v, { delegation: d }).map((p) => p.href);

describe("Recherche globale : pages accessibles selon la vue (D-083)", () => {
  it("le collaborateur ne voit ni les imports, ni les demandes à traiter, ni la liste des collaborateurs", () => {
    const h = hrefs("collaborateur", true);
    expect(h).toContain("/absences");
    expect(h).not.toContain("/imports");
    expect(h).not.toContain("/absences/a-valider");
    expect(h).not.toContain("/collaborateurs");
    expect(h).not.toContain("/absences/delegation");
  });
  it("le manager voit « à traiter » et l'équipe, pas les imports ni la délégation", () => {
    const h = hrefs("manager", true);
    expect(h).toContain("/absences/a-valider");
    expect(h).toContain("/collaborateurs");
    expect(h).not.toContain("/imports");
    expect(h).not.toContain("/absences/delegation");
  });
  it("le RH voit les imports ; la délégation seulement si désigné", () => {
    expect(hrefs("rh")).toContain("/imports");
    expect(hrefs("rh")).not.toContain("/absences/delegation");
    expect(hrefs("rh", true)).toContain("/absences/delegation");
  });
  it("chaque entrée de navigation de la vue est retrouvable par la recherche", () => {
    for (const [vue, role] of [["rh", "RH_ADMIN"], ["manager", "MANAGER"], ["collaborateur", "COLLABORATEUR"]] as const) {
      const h = hrefs(vue);
      for (const e of entreesLaterales(role, null).filter((x) => x.href !== "/" && !(x.href === "/absences" && vue !== "collaborateur"))) expect(h).toContain(e.href);
    }
  });
  it("« imp » trouve Imports, « conge » trouve Absences grâce aux mots-clés (sans accent)", () => {
    const rh = pagesRecherche("rh");
    expect(rh.filter((p) => correspondRecherche([p.libelle, p.motsCles], "imp")).map((p) => p.libelle)).toContain("Imports");
    expect(pagesRecherche("manager").some((p) => correspondRecherche([p.libelle, p.motsCles], "conge"))).toBe(true);
  });
});

describe("Menu : libellés des portails (D-083 point 6)", () => {
  it("collaborateur : « Mes absences » (menu bureau et barre du bas) ; RH et manager : « Absences »", () => {
    expect(entreesLaterales("COLLABORATEUR", null).find((e) => e.href === "/absences")?.libelle).toBe("Mes absences");
    expect(entreesBas("COLLABORATEUR", null).find((e) => e.href === "/absences")?.libelle).toBe("Mes absences");
    // RG-GTA-221 : le RH a une seule entrée « Temps et absences » ; le manager garde « Absences »
    expect(entreesLaterales("RH_ADMIN", null).find((e) => e.href === "/absences")?.libelle).toBe("Temps et absences");
    expect(entreesBas("RH_ADMIN", null).find((e) => e.href === "/absences")?.libelle).toBe("Temps et absences");
    expect(entreesLaterales("MANAGER", null).find((e) => e.href === "/absences")?.libelle).toBe("Absences");
    expect(entreesBas("MANAGER", null).find((e) => e.href === "/absences")?.libelle).toBe("Absences");
  });
});

describe("Palier 1, Q2 : « Offres ouvertes » dans la vue Collaborateur seulement", () => {
  it("menu bureau et barre du bas : « Offres ouvertes » pour le collaborateur, « Recrutement » pour le RH, « Mes offres » pour le manager (D-117)", () => {
    expect(entreesLaterales("COLLABORATEUR", null).find((e) => e.href === "/recrutement")?.libelle).toBe("Offres ouvertes");
    expect(entreesBas("COLLABORATEUR", null).find((e) => e.href === "/recrutement")?.libelle).toBe("Offres ouvertes");
    for (const [r, attendu] of [["RH_ADMIN", "Recrutement"], ["MANAGER", "Mes offres"]] as const) {
      expect(entreesLaterales(r, null).find((e) => e.href === "/recrutement")?.libelle).toBe(attendu);
      expect(entreesBas(r, null).find((e) => e.href === "/recrutement")?.libelle).toBe(attendu);
    }
  });
  it("recherche de pages : même libellé que le menu selon la vue, et « offres ouvertes » retrouve la page", () => {
    const lib = (v: "rh" | "manager" | "collaborateur") => pagesRecherche(v).find((p) => p.href === "/recrutement")?.libelle;
    expect(lib("collaborateur")).toBe("Offres ouvertes");
    expect(lib("rh")).toBe("Recrutement");
    expect(lib("manager")).toBe("Mes offres");
  });
});
