// @vitest-environment node
/** Jules Experience 2.0 niveau 1 (D-094) : le slogan reste visible en pied de page, sur toutes les pages connectées. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PiedDePage } from "@/components/ui/base";
import { MARQUE } from "@/lib/libelles";

describe("Pied de page et slogan (D-094)", () => {
  it("affiche « Trouve-toi un Jules. L'assistant RH sur qui compter. » par défaut", () => {
    const h = renderToStaticMarkup(<PiedDePage />);
    expect(h.replace(/&#x27;/g, "'")).toContain(MARQUE.slogan);
    expect(MARQUE.slogan).toBe("Trouve-toi un Jules. L'assistant RH sur qui compter.");
  });
  it("peut l'omettre sur la connexion, où le panneau le montre déjà", () => {
    expect(renderToStaticMarkup(<PiedDePage avecSlogan={false} />)).not.toContain(MARQUE.slogan);
  });
});
