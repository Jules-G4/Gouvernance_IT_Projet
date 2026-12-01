/**
 * D-160 : site carrière, conditions générales regroupées derrière une seule case ; compétences en petites cases ; plus de phrase « Vous êtes salarié ».
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { MSG_CAR } from "@/lib/carriere/messages";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/app/carrieres/actions", () => ({ actionDeposerCandidature: vi.fn() }));

describe("D-160 : conditions générales du formulaire de candidature", () => {
  it("texte complet dans des conditions générales repliables, une seule case « J'ai lu et j'accepte »", async () => {
    const { default: Formulaire } = await import("@/components/carriere/FormulaireCandidature");
    const h = renderToString(<Formulaire jeton="j" intitule="Gestionnaire paie" reference="REF" emailRh="rh@example.org" demo={false} resume="Résumé" texteInformation={<p>TEXTE-INFORMATION-COMPLET</p>} />).replaceAll("<!-- -->", "");
    expect(h).toContain("4. Conditions générales");
    expect(h).not.toContain("Avant d&#x27;envoyer votre candidature");
    expect(h).toMatch(/<details[^>]*>.*TEXTE-INFORMATION-COMPLET.*<\/details>/s); // texte intégral conservé, derrière un seul clic
    expect(h).toContain("J&#x27;ai lu et j&#x27;accepte les conditions générales de candidature.");
    expect((h.match(/id="case"/g) ?? []).length).toBe(1);
  });
  it("la phrase « Vous êtes salarié ? » n'existe plus", () => {
    expect(Object.keys(MSG_CAR)).not.toContain("SALARIES");
  });
});
