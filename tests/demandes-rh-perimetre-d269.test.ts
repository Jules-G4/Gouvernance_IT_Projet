// D-269 (RG-REC-DEM-01) : la liste des demandes du RH = « à traiter » + celles qu'il a décidées lui-même, filtre appliqué côté serveur.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("D-269 demandes : périmètre du RH", () => {
  const src = readFileSync("src/lib/recrutement/demandes.ts", "utf8");
  it("le filtre vient de la session (ctx.moi.id), jamais du navigateur", () => {
    expect(src).toContain("statut.eq.en_attente,decide_par.eq.${Number(ctx.moi.id)}");
    expect(src).not.toMatch(/listeDemandes\([^)]*(auteur|rhId)/);
  });
  it("le manager garde le filtre sur ses propres demandes", () => {
    expect(src).toContain('q.eq("id_manager", ctx.moi.id)');
  });
});
