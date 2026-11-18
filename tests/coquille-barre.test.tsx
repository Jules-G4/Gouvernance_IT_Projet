/** Barre latérale à 3 états (D-080) : un seul bouton de bascule, libellé accessible, barre du bas inchangée. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/components/coquille/GardeInactivite", () => ({ default: () => null }));
import Coquille from "@/components/coquille/Coquille";

describe("Barre latérale", () => {
  it("un seul bouton de bascule accessible, état initial ouvert, navigation du bas présente", () => {
    const html = renderToStaticMarkup(<Coquille profil={{ prenom: "A", nom: "B", role: "MANAGER" }} incoherences={null} seDeconnecter={async () => {}}>x</Coquille>);
    expect((html.match(/Réduire le menu/g) ?? []).length).toBe(2); // aria-label + title du même bouton
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain("Accueil");
  });
});

import { ECRAN } from "@/lib/absences/ecrans";
describe("L-06 / RG-GTA-72 pt 8", () => {
  it("le message de solde cite le valideur avec son rôle", () => {
    expect(ECRAN.ceSoldeNeBougePas("Adrien FRANCOIS (manager)")).toContain("Adrien FRANCOIS (manager)");
  });
});
