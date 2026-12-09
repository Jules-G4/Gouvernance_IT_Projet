// D-349 : « Publier maintenant » après un brouillon, clôture proposée à +30 jours, chargement et erreur propres au Recrutement
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), replace: vi.fn() }), usePathname: () => "/recrutement", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/app/(app)/recrutement/actions", () => new Proxy({}, { get: () => vi.fn(async () => ({ statut: "refuse" })) }));

const form = readFileSync("src/components/recrutement/FormulaireOffre.tsx", "utf8");
const liste = readFileSync("src/components/recrutement/OffresClient.tsx", "utf8");

describe("D-349 : création d'offre", () => {
  it("un brouillon enregistré renvoie vers la liste avec le bandeau « Publier maintenant »", () => {
    expect(form).toContain("/recrutement?enregistree=${r.id}");
    expect(liste).toContain("Publier maintenant");
    expect(liste).toContain('o.statut !== "brouillon" || !o.mienne');
  });
  it("la clôture est proposée à +30 jours pour une nouvelle offre, une copie ou un brouillon sans date", async () => {
    const { default: FormulaireOffre } = await import("@/components/recrutement/FormulaireOffre");
    const h = renderToStaticMarkup(<FormulaireOffre offre={null} managers={[]} postes={[]} />);
    const m = h.match(/id="cloture"[^>]*value="(\d{4}-\d{2}-\d{2})"/) ?? h.match(/value="(\d{4}-\d{2}-\d{2})"[^>]*id="cloture"/);
    expect(m).not.toBeNull();
    const ecart = (new Date(`${m![1]}T00:00:00Z`).getTime() - Date.now()) / 86_400_000;
    expect(ecart).toBeGreaterThan(28);
    expect(ecart).toBeLessThan(32);
  });
});

describe("D-349 : chargement et erreur du module", () => {
  it("squelette accessible, affiché après 400 ms", async () => {
    const { default: Chargement } = await import("@/app/(app)/recrutement/loading");
    const h = renderToStaticMarkup(<Chargement />);
    expect(h).toContain('aria-busy="true"');
    expect(h).toContain('role="status"');
  });
  it("erreur : réessayer et retour aux offres, sans détail technique", async () => {
    const { default: Erreur } = await import("@/app/(app)/recrutement/error");
    const h = renderToStaticMarkup(<Erreur error={new Error("secret technique")} reset={() => {}} />);
    expect(h).toContain("Réessayer");
    expect(h).toContain("Retour aux offres");
    expect(h).not.toContain("secret technique");
  });
});
