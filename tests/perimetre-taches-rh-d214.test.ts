// D-214 : les compteurs de l'accueil d'un RH ne comptent que les offres qu'il gère (celles qu'il a créées)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const lire = (p: string) => readFileSync(p, "utf8");

describe("D-214 : périmètre des tâches du RH", () => {
  it("candidatures « Nouveau » et rappels d'entretiens : seulement les offres créées par le RH (cree_par)", () => {
    const s = lire("src/lib/recrutement/entretiens.ts");
    expect(s).toContain('.eq("cree_par", ctx.moi.id)');
    expect(s).toContain("offresDeMesTaches(ctx)");
    expect(s).toContain('["planifie"], true');
  });
  it("onboardings de l'accueil : filtrés sur mes offres ; la page Onboarding garde la lecture complète", () => {
    expect(lire("src/lib/recrutement/onboarding.ts")).toContain("o.cree_par !== ctx.moi.id");
    expect(lire("src/components/accueil/AFaireMaintenant.tsx")).toContain("listeOnboardings(ctx, true)");
    expect(lire("src/app/(app)/recrutement/onboarding/page.tsx")).toContain("listeOnboardings(g.ctx)");
  });
  it("pastille de l'onglet Offres : mes offres seulement pour le RH", () => {
    expect(lire("src/app/(app)/recrutement/page.tsx")).toContain("?.mienne");
  });
});
