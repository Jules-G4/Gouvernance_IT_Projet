// D-353 : « Mon pipeline » devient la vue « Par candidature » de l'onglet Offres ; même adresse, liens inchangés
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/recrutement", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/recrutement/RechercheCandidatsSelonPage", () => ({ default: () => null }));

describe("D-353 : onglets et vue", () => {
  it("plus d'onglet « Mon pipeline » ; le RH a le choix de vue sous Offres", async () => {
    const { default: Onglets } = await import("@/components/recrutement/OngletsRecrutement");
    const h = renderToStaticMarkup(<Onglets actif="offres" rh candidats />);
    expect(h).not.toContain(">Mon pipeline<");
    expect(h).toContain('aria-label="Vue de la liste des offres"');
    expect(h).toContain('href="/recrutement/pipeline"');
  });
  it("sur la vue par candidature, l'onglet Offres reste actif et la vue est marquée", async () => {
    const { default: Onglets } = await import("@/components/recrutement/OngletsRecrutement");
    const h = renderToStaticMarkup(<Onglets actif="pipeline" rh candidats />);
    const liens = h.match(/<a [^>]*>[^<]*/g) ?? [];
    const actif = (texte: string) => liens.some((l) => l.includes('aria-current="page"') && l.endsWith(texte));
    expect(actif("Offres")).toBe(true);
    expect(actif("Par candidature (ce qui attend une action)")).toBe(true);
    expect(actif("Par offre")).toBe(false);
  });
  it("le manager et le collaborateur n'ont pas ce choix de vue", async () => {
    const { default: Onglets } = await import("@/components/recrutement/OngletsRecrutement");
    expect(renderToStaticMarkup(<Onglets actif="offres" rh={false} candidats={false} />)).not.toContain("Vue de la liste des offres");
  });
});
