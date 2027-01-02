/** Barre latérale à 3 états (D-080) : un seul bouton de bascule, libellé accessible, barre du bas inchangée. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/components/coquille/GardeInactivite", () => ({ default: () => null }));
import Coquille from "@/components/coquille/Coquille";
import { cookieBarre, etatBarreDepuis, SUITE, TEXTE_BARRE } from "@/components/coquille/barre";
import type { VueCoquille } from "@/components/coquille/Coquille";

describe("Barre latérale", () => {
  it("un seul bouton de bascule accessible, état initial ouvert, navigation du bas présente", () => {
    const html = renderToStaticMarkup(<Coquille profil={{ prenom: "A", nom: "B", role: "MANAGER" }} incoherences={null} seDeconnecter={async () => {}}>x</Coquille>);
    expect((html.match(/Réduire le menu/g) ?? []).length).toBe(2); // aria-label + title du même bouton
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain("Accueil");
  });
});

const rendre = (barreInitiale?: "ouvert" | "compact" | "ferme", vues: VueCoquille[] | null = ["rh", "manager"]) =>
  renderToStaticMarkup(
    <Coquille profil={{ prenom: "A", nom: "B", role: "RH_ADMIN" }} incoherences={null} seDeconnecter={async () => {}} vue="rh" vues={vues} barreInitiale={barreInitiale}>x</Coquille>,
  );

describe("D-080 : 3 états, clavier, mémorisation (N2, N3)", () => {
  it("le cycle ouvert > compact > fermé > ouvert revient au départ", () => {
    expect(SUITE.ouvert).toBe("compact");
    expect(SUITE.compact).toBe("ferme");
    expect(SUITE.ferme).toBe("ouvert");
  });
  it("la bascule est un vrai bouton (Entrée et Espace natifs) avec un libellé propre à chaque état", () => {
    for (const e of ["ouvert", "compact", "ferme"] as const) {
      const html = rendre(e);
      expect(html).toMatch(/<button type="button" class="[^"]*bascule[^"]*"/);
      expect(html).toContain(`aria-label="${TEXTE_BARRE[e]}"`);
      expect(html).toContain(`aria-expanded="${e !== "ferme"}"`);
    }
    expect(new Set(Object.values(TEXTE_BARRE)).size).toBe(3);
  });
  it("N3 : l'état mémorisé est rendu dès le premier affichage (pas de flash « ouvert »)", () => {
    expect(rendre("compact")).toMatch(/class="[^"]*compact/);
    expect(rendre("ferme")).toMatch(/class="[^"]*ferme/);
    expect(rendre("ouvert")).not.toMatch(/class="[^"]*(compact|ferme)/);
    expect(rendre(undefined)).not.toMatch(/class="[^"]*(compact|ferme)/);
  });
  it("N3 : lecture sûre du cookie (valeur inconnue ou absente = ouvert) et écriture sur 1 an", () => {
    expect(etatBarreDepuis("compact")).toBe("compact");
    expect(etatBarreDepuis("ferme")).toBe("ferme");
    expect(etatBarreDepuis("n'importe quoi")).toBe("ouvert");
    expect(etatBarreDepuis(undefined)).toBe("ouvert");
    expect(cookieBarre("compact")).toContain("jules.barre-laterale=compact");
    expect(cookieBarre("compact")).toContain("max-age=31536000");
  });
  it("N2 : en compact, l'accès à la bascule de vue reste présent (avec son nom accessible)", () => {
    for (const e of ["ouvert", "compact"] as const) {
      const html = rendre(e);
      expect(html).toContain('aria-haspopup="menu"');
      expect(html).toContain("Changer de vue");
    }
    expect(rendre("compact", null)).not.toContain('aria-haspopup="menu"');
  });
  it("la barre du bas reste présente quel que soit l'état (390 px inchangé)", () => {
    for (const e of ["ouvert", "compact", "ferme"] as const) expect(rendre(e)).toContain("<nav");
  });
});

import { ECRAN } from "@/lib/absences/ecrans";
describe("L-06 / RG-GTA-72 pt 8", () => {
  it("le message de solde cite le valideur avec son rôle", () => {
    expect(ECRAN.ceSoldeNeBougePas("Adrien FRANCOIS (manager)")).toContain("Adrien FRANCOIS (manager)");
  });
});

describe("D-250 : onboarding dans la barre latérale", () => {
  it("RH : entrée « Onboarding » dans la barre latérale ; manager et collaborateur : aucune ; jamais dans la barre du bas", async () => {
    const { entreesLaterales, entreesBas } = await import("@/components/coquille/navigation");
    expect(entreesLaterales("RH_ADMIN", 0).map((e) => e.href)).toContain("/onboarding");
    expect(entreesLaterales("MANAGER", null).map((e) => e.href)).not.toContain("/onboarding");
    expect(entreesLaterales("COLLABORATEUR", null).map((e) => e.href)).not.toContain("/onboarding");
    expect(entreesBas("RH_ADMIN", 0).map((e) => e.href)).not.toContain("/onboarding");
  });
});

describe("D-274 : navigation recentrée sur les 3 spécialités pour le RH", () => {
  it("RH : Accueil, Recrutement, Onboarding, People analytics, puis le socle", async () => {
    const { entreesLaterales, entreesBas } = await import("@/components/coquille/navigation");
    expect(entreesLaterales("RH_ADMIN", 0).map((e) => e.href)).toEqual(["/", "/recrutement", "/onboarding", "/people-analytics", "/absences", "/absences/planning", "/entretiens", "/calendrier", "/collaborateurs"]);
    expect(entreesBas("RH_ADMIN", 0).map((e) => e.href)).toEqual(["/", "/recrutement", "/absences", "/entretiens", "/collaborateurs"]);
  });
  it("manager et collaborateur gardent leur ordre ; le recrutement a son icône propre", async () => {
    const { entreesLaterales } = await import("@/components/coquille/navigation");
    expect(entreesLaterales("MANAGER", null).map((e) => e.href)).toEqual(["/", "/absences", "/recrutement", "/entretiens", "/calendrier", "/collaborateurs"]);
    expect(entreesLaterales("COLLABORATEUR", null).map((e) => e.href)).toEqual(["/", "/absences", "/recrutement", "/entretiens", "/calendrier"]);
    expect(entreesLaterales("RH_ADMIN", 0).find((e) => e.href === "/recrutement")?.icone).toBe("mallette");
  });
});
