// Offboarding aligné sur Onboarding : filtre pur des départs (jumeau de onboarding-liste, D-355).
import { describe, expect, it } from "vitest";
import { filtrerDeparts, lireFiltreDeparts } from "@/lib/recrutement/departs-liste";

const L = [
  { nom: "Éloïse Martin", poste: "Analyste", statut: "termine", dateDepart: "2026-11-01" },
  { nom: "Paul Durand", poste: "Comptable", statut: "en_cours", dateDepart: "2026-12-20" },
  { nom: "Zoé Petit", poste: null, statut: "en_cours", dateDepart: "2026-12-15" },
];
describe("filtre des départs", () => {
  it("lit q et statut, ignore un statut inconnu", () => {
    expect(lireFiltreDeparts({ q: " Paul ", statut: "x" })).toEqual({ q: "Paul", statut: "" });
    expect(lireFiltreDeparts({ statut: "annule" }).statut).toBe("annule");
  });
  it("met les départs en cours d'abord, par date", () => {
    expect(filtrerDeparts(L, { q: "", statut: "" }).map((l) => l.nom)).toEqual(["Zoé Petit", "Paul Durand", "Éloïse Martin"]);
  });
  it("cherche sans accent sur nom ou poste, filtre par statut", () => {
    expect(filtrerDeparts(L, { q: "eloise", statut: "" })).toHaveLength(1);
    expect(filtrerDeparts(L, { q: "compta", statut: "en_cours" })).toHaveLength(1);
    expect(filtrerDeparts(L, { q: "", statut: "termine" })).toHaveLength(1);
  });
});
