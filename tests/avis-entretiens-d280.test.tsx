// RG-REC-118 (D-280) : synthèse des avis d'entretien sur la fiche candidat.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { extrait, syntheseAvis } from "@/lib/recrutement/avis-regles";

vi.mock("@/app/(app)/recrutement/actions", () => new Proxy({}, { get: () => vi.fn(async () => ({ statut: "refuse" })) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));

const g = (id: string, debut: string, terminee: boolean, app: string[], synthese: string | null = null) => ({ entretienId: id, debut, terminee, criteres: app.map((appreciation) => ({ appreciation })), synthese });

describe("RG-REC-118 : calcul", () => {
  it("aucune grille : pas de bloc", () => { expect(syntheseAvis([])).toBeNull(); });
  it("compte les appréciations des seules grilles terminées ; ignore les critères sans appréciation", () => {
    const r = syntheseAvis([g("b", "2026-12-03", true, ["satisfaisant", "", "tres_satisfaisant"], "Bon échange"), g("a", "2026-12-01", true, ["a_approfondir", "satisfaisant"]), g("c", "2026-12-04", false, ["tres_satisfaisant"])])!;
    expect(r.grillesTerminees).toBe(2);
    expect(r.grillesEnCours).toBe(1);
    expect(r.comptes).toEqual({ tres_satisfaisant: 1, satisfaisant: 2, a_approfondir: 1 });
    expect(r.avis.map((x) => x.entretienId)).toEqual(["a", "b"]); // ordre chronologique
  });
  it("extrait de synthèse : 200 caractères, coupé à un espace", () => {
    const long = "mot ".repeat(80);
    const e = extrait(long)!;
    expect(e.length).toBeLessThanOrEqual(201);
    expect(e.endsWith("…")).toBe(true);
    expect(extrait("   ")).toBeNull();
  });
});

describe("RG-REC-118 : affichage", () => {
  it("comptes en badges, extrait, bouton « Ouvrir la grille », phrase « ne la prennent pas » ; jamais de note globale", async () => {
    const { AvisEntretiens } = await import("@/components/recrutement/PanneauCandidat");
    const h = renderToStaticMarkup(<AvisEntretiens avis={syntheseAvis([g("a", "2026-12-01T09:00:00Z", true, ["tres_satisfaisant", "satisfaisant"], "Très bon échange")])!} onGrille={() => {}} />);
    expect(h).toContain("Avis des entretiens");
    expect(h).toContain("Très satisfaisant · 1");
    expect(h).toContain("Très bon échange");
    expect(h).toContain("Ouvrir la grille");
    expect(h).toContain("ne la prennent pas");
    expect(h).not.toMatch(/\/\s*20(?!\d)|note globale|score/i);
  });
});
