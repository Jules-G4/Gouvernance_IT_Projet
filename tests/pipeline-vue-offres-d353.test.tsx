// D-405 : la vue « Par candidature » est retirée ; les onglets du recrutement n'ont plus de choix de vue
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/recrutement", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/recrutement/RechercheCandidatsSelonPage", () => ({ default: () => null }));

describe("D-405 : plus de vue « Par candidature »", () => {
  it("les onglets n'offrent plus de choix de vue sous Offres", async () => {
    const { default: Onglets } = await import("@/components/recrutement/OngletsRecrutement");
    const h = renderToStaticMarkup(<Onglets actif="offres" rh candidats />);
    expect(h).not.toContain("Vue de la liste des offres"); expect(h).not.toContain("/recrutement/pipeline"); expect(h).not.toContain(">Mon pipeline<");
  });
});
