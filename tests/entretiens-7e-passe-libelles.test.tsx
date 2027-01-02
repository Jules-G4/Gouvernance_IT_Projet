/** 7e passe (02/01/2027) : libellés visibles distincts des deux exports de Mon équipe ; historique des notifications d'un jour passé. Données fictives. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/export/actions", () => ({ actionExporter: vi.fn() }));
import ExportObjectifs from "@/components/entretiens/ExportObjectifs";
import ExportEquipe from "@/components/entretiens/ExportEquipe";
import type { LigneListe } from "@/lib/entretiens/entretien";
import { FAIRE } from "@/lib/libelles";

describe("Mon équipe : deux boutons d'export qui se distinguent à l'écran", () => {
  it("« Exporter les objectifs » et « Exporter les entretiens » (le nom accessible reste le libellé complet)", () => {
    const objectifs = renderToStaticMarkup(<ExportObjectifs nb={3} />);
    const entretiens = renderToStaticMarkup(<ExportEquipe lignes={[{ campagneId: "c1", campagne: "Annuel 2027" } as LigneListe]} />);
    expect(objectifs).toContain("Exporter les objectifs");
    expect(entretiens).toContain("Exporter les entretiens<");
    expect(objectifs).toContain('aria-label="Exporter le suivi des objectifs de ton équipe (Excel ou CSV)"');
  });
});

describe("Historique des notifications", () => {
  it("un jour passé n'affiche plus « À faire » mais « Reçue »", () => {
    expect(FAIRE.historique.passee).toBe("Reçue");
    expect(FAIRE.historique.aFaire).toBe("À faire");
  });
});
