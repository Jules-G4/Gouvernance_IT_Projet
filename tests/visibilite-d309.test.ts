// D-309 (lot C) : fonctionnalités rendues visibles et actions dans la recherche (touche / ou Ctrl+K)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pagesRecherche } from "@/lib/pages-recherche";
import { ligneVigilance } from "@/lib/accueil-faire-maintenant";

describe("D-309 idée 10 : actions par vue", () => {
  const libelles = (v: "rh" | "manager" | "collaborateur") => pagesRecherche(v).map((p) => p.libelle);
  it("RH : créer une offre, vivier, modèles de grille, import", () => {
    expect(libelles("rh")).toEqual(expect.arrayContaining(["Créer une offre", "Vivier de talents", "Modèles de grille d'entretien", "Importer un fichier CSV"]));
  });
  it("manager : calendrier et demande de recrutement, jamais les actions RH", () => {
    expect(libelles("manager")).toEqual(expect.arrayContaining(["Calendrier des entretiens de recrutement", "Demander un recrutement"]));
    expect(libelles("manager")).not.toContain("Créer une offre");
  });
  it("collaborateur : ni calendrier de recrutement, ni demande, ni action RH", () => {
    expect(libelles("collaborateur")).not.toEqual(expect.arrayContaining(["Créer une offre"]));
    expect(libelles("collaborateur").some((l) => l.includes("Calendrier des entretiens") || l.includes("recrutement"))).toBe(false);
  });
});

describe("D-309 points 18, 21, 22", () => {
  it("vigilance en période d'essai : un nombre, sans nom", () => {
    expect(ligneVigilance(0)).toBeNull();
    expect(ligneVigilance(2)?.texte).toBe("2 recrues à surveiller en période d'essai (suivi d'intégration).");
  });
  it("« Remplir la grille » pour un entretien passé sans grille terminée ; badge du vivier en en-tête (RH, offre ouverte)", () => {
    expect(readFileSync("src/components/recrutement/PlanificationEntretien.tsx", "utf8")).toContain('aRemplir ? "Remplir la grille"');
    expect(readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8")).toContain('ouverte && estRh && propositions.length > 0 && <button type="button" className="lien-autonome" aria-haspopup="dialog" onClick={() => setPanneau("vivier")}');
  });
});
