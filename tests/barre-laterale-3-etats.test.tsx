// @vitest-environment node
/** Barre latérale à 3 états (D-100) : crans 256 / 72 / masquée, boutons, poignée clavier, mémoire locale. */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/components/coquille/GardeInactivite", () => ({ default: () => null }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionTiroirAction: vi.fn(), rejouerCodeAction: vi.fn(), poserQuestionAction: vi.fn() }));
import Coquille from "@/components/coquille/Coquille";
import { CLE_BARRE_LOCALE, LARGEURS_BARRE, etatApresFleche, etatPourLargeur } from "@/components/coquille/barre";

const h = (e: "ouvert" | "compact" | "ferme", role: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR" = "RH_ADMIN") =>
  rendre(<Coquille profil={{ prenom: "A", nom: "B", role }} incoherences={null} seDeconnecter={async () => {}} barreInitiale={e}>x</Coquille>).replaceAll("<!-- -->", "");

describe("Barre latérale : 256 px, 72 px, masquée", () => {
  it("largeurs des 3 crans et valeur de la variable du thème", () => {
    expect(LARGEURS_BARRE).toEqual({ ouvert: 256, compact: 72, ferme: 0 });
    expect(readFileSync("src/app/theme.css", "utf8")).toMatch(/--jules-largeur-nav:\s*256px/);
    expect(readFileSync("src/components/coquille/coquille.module.css", "utf8")).toMatch(/\.compact \.laterale \{ width: 72px/);
  });
  it("la poignée est un séparateur vertical focalisable avec son nom accessible, présent en large et en étroite, absent en masquée", () => {
    for (const e of ["ouvert", "compact"] as const) {
      const x = h(e);
      expect(x).toContain('role="separator"');
      expect(x).toContain('aria-orientation="vertical"');
      expect(x).toContain('tabindex="0"');
      expect(x).toContain("Largeur du menu : utilise les flèches gauche et droite");
      expect(x).toContain(`aria-valuenow="${LARGEURS_BARRE[e]}"`);
    }
    expect(h("ferme")).not.toContain('role="separator"');
  });
  it("boutons : « Masquer le menu » toujours, « Agrandir le menu » en étroite, pour les 3 rôles", () => {
    for (const r of ["RH_ADMIN", "MANAGER", "COLLABORATEUR"] as const) {
      expect(h("ouvert", r)).toContain("Masquer le menu");
      expect(h("ouvert", r)).not.toContain("Agrandir le menu");
      expect(h("compact", r)).toContain("Agrandir le menu");
    }
  });
  it("flèches : gauche réduit (large, étroite, masquée), droite agrandit ; autre touche : rien", () => {
    expect(etatApresFleche("ouvert", "ArrowLeft")).toBe("compact");
    expect(etatApresFleche("compact", "ArrowLeft")).toBe("ferme");
    expect(etatApresFleche("ferme", "ArrowLeft")).toBe("ferme");
    expect(etatApresFleche("ferme", "ArrowRight")).toBe("compact");
    expect(etatApresFleche("compact", "ArrowRight")).toBe("ouvert");
    expect(etatApresFleche("ouvert", "Enter")).toBe("ouvert");
  });
  it("souris : crans sur les 3 largeurs", () => {
    expect([0, 20, 36, 100, 163, 164, 256, 400].map(etatPourLargeur)).toEqual(["ferme", "ferme", "compact", "compact", "compact", "ouvert", "ouvert", "ouvert"]);
  });
  it("mémoire locale : une valeur parmi 3 sous une clé sans donnée personnelle ; relue seulement si valide", () => {
    const t = readFileSync("src/components/coquille/Coquille.tsx", "utf8");
    expect(CLE_BARRE_LOCALE).toBe("jules.barre");
    expect(t).toContain("window.localStorage.setItem(CLE_BARRE_LOCALE, n)");
    expect(t).toMatch(/v === "ouvert" \|\| v === "compact" \|\| v === "ferme"/);
  });
  it("le tiroir de Jules n'efface pas l'état de la barre : la purge ne touche que les clés du tiroir", () => {
    expect(readFileSync("src/lib/assistant/memoire.ts", "utf8")).not.toContain("jules.barre");
  });
});
