/**
 * D-387 : aucune navigation interne par liens d'ancre soulignés (sommaire « Par mois / Entonnoir / Sources… ») ; on utilise de vrais onglets (OngletsContenu / OngletsEtat).
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

function fichiers(d: string): string[] {
  return readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? fichiers(p) : /\.tsx$/.test(n) ? [p] : []; });
}

describe("D-387 pas de sommaire d'ancres", () => {
  it("aucun <nav> ne contient de liens href=\"#…\" et la classe sommaireFiche n'existe plus", () => {
    const fautifs = fichiers("src").filter((f) => {
      const c = readFileSync(f, "utf8");
      return /<nav[^>]*>[\s\S]{0,400}?<a href=["{`]#/.test(c) || c.includes("sommaireFiche");
    });
    expect(fautifs).toEqual([]);
  });
});
