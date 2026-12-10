/**
 * D-390 (RGPD art. 22, AI Act art. 14) : le pourcentage de correspondance est une aide à la lecture. Aucun code qui déplace, refuse ou classe
 * une candidature ne le lit, et aucune tâche planifiée ne change l'étape d'une candidature.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const lire = (f: string) => readFileSync(f, "utf8");
const fichiers = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? fichiers(p) : /\.(ts|tsx)$/.test(n) ? [p] : []; });

describe("D-390 le score n'a aucun effet de décision", () => {
  it("le déplacement et le refus d'une candidature ne lisent pas la correspondance", () => {
    for (const f of ["src/lib/recrutement/kanban.ts", "src/lib/recrutement/candidatures-actions.ts"]) {
      try { expect(lire(f)).not.toMatch(/correspondance|pourcentage/i); } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
    }
  });
  it("aucune tâche planifiée (cron) ne déplace ni ne refuse une candidature", () => {
    for (const f of fichiers("src/app/api/cron")) expect(lire(f)).not.toMatch(/rec_deplacer|"Refusé"|colonne\s*:/);
  });
  it("le tri des cartes ne dépend pas du score (ordre : date de candidature)", () => {
    const t = lire("src/lib/recrutement/regles.ts");
    const corps = t.slice(t.indexOf("function trierCartes"), t.indexOf("function trierCartes") + 600);
    expect(corps).not.toMatch(/correspondance/);
  });
});
