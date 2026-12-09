// D-346 : la fiche candidat ouverte a une adresse (?fiche=) ; Précédent la ferme, le rechargement la rouvre, les filtres la gardent.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const kanban = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
const filtres = readFileSync("src/components/recrutement/FiltresRecherche.tsx", "utf8");

describe("D-346 : fiche dans l'adresse", () => {
  it("ouvrir une fiche ajoute une entrée d'historique, changer de candidat la remplace", () => {
    expect(kanban).toContain('url.searchParams.set("fiche", ficheId)');
    expect(kanban).toMatch(/if \(courant\) window\.history\.replaceState\(etat, "", url\); else window\.history\.pushState\(etat, "", url\)/);
  });
  it("fermer la fiche revient en arrière si l'entrée est la nôtre, sinon retire le paramètre", () => {
    expect(kanban).toContain("window.history.state?.jFiche");
    expect(kanban).toContain("window.history.back()");
    expect(kanban).toContain('url.searchParams.delete("fiche")');
  });
  it("le bouton Précédent du navigateur ferme (ou rouvre) la fiche", () => {
    expect(kanban).toContain('window.addEventListener("popstate", surPopstate)');
    expect(kanban).toContain("setFiche(null)");
  });
  it("changer un filtre garde la fiche ouverte dans l'adresse", () => {
    expect(filtres).toContain('if (fiche) params.set("fiche", fiche)');
  });
});
