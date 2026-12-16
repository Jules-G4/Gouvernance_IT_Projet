/** D-233 : corrections issues de la recette E2E du module recrutement (RG-REC-23, RG-REC-55). Assertions sur le code source des composants et services concernés. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lire = (p: string) => readFileSync(p, "utf8");

describe("D-233 recette recrutement", () => {
  it("1. Le Kanban d'une offre gérée par une autre personne RH n'affiche pas « Modifier l'offre »", () => {
    expect(lire("src/components/recrutement/KanbanClient.tsx")).toMatch(/estRh && !kanban\.autrui && \(offre\.statut === "publiee"[^\n]*Modifier l(&apos;|')offre/);
  });
  it("2. Chevauchement d'agenda et erreur d'envoi : visibles sans défiler (agenda avant les interlocuteurs, erreur ramenée dans la vue)", () => {
    const src = lire("src/components/recrutement/PlanificationEntretien.tsx");
    expect(src.indexOf("Mon agenda du jour")).toBeLessThan(src.indexOf('id="e-inter"'));
    expect(src).toContain("scrollIntoView");
  });
  it("3. Le champ interlocuteurs ne réserve plus 320 px de hauteur dans la fenêtre", () => {
    expect(lire("src/components/recrutement/PlanificationEntretien.tsx")).toContain("f.champBarreForm");
    expect(lire("src/components/recrutement/filtres.module.css")).toMatch(/\.champBarreForm \{[^}]*flex: 0 0 auto/);
  });
  it("4. Planifier un entretien avance la carte à « Entretien planifié » (depuis Nouveau ou Présélectionné)", () => {
    const src = lire("src/lib/recrutement/entretiens.ts");
    expect(src).toMatch(/d\.carte\.colonne === "Nouveau" \|\| d\.carte\.colonne === "Présélectionné"\) await deplacerCarte\(ctx, d\.carte\.id, \{ depuis: d\.carte\.colonne, vers: "Entretien planifié" \}\)/);
  });
});
