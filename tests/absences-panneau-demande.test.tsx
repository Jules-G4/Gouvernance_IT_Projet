// RG-GTA-185 : panneau latéral de demande
import { vi, describe, expect, it } from "vitest";
vi.mock("@/app/(app)/absences/actions", () => ({ actionEnvoyer: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));
import { renderToString } from "react-dom/server";
import PanneauDemande, { soldeInsuffisantPour } from "@/components/absences/PanneauDemande";

const d = { contrat: "CDI", cp: 1.7, rtt: 2, enAttente: [] };
describe("RG-GTA-185 panneau de demande", () => {
  it("grise CP quand le solde prévisionnel est insuffisant, pas RTT ni Télétravail", () => {
    expect(soldeInsuffisantPour("CP", 2, d)).toBe(true);
    expect(soldeInsuffisantPour("RTT", 2, d)).toBe(false);
    expect(soldeInsuffisantPour("TELETRAVAIL", 5, d)).toBe(false);
  });
  it("tient compte des demandes déjà en attente", () => {
    const e = { ...d, cp: 3, enAttente: [{ type: "CP" as const, debut: "2026-12-14", fin: "2026-12-15", debutApresMidi: false, finAMidi: false }] };
    expect(soldeInsuffisantPour("CP", 2, e)).toBe(true);
  });
  it("affiche les types fréquents, jamais Maladie, et le lien vers le formulaire complet", () => {
    const h = renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-17" as never} donnees={d} onFait={() => {}} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Solde insuffisant");
    expect(h).toContain("Télétravail");
    expect(h).not.toContain("Un clic envoie la demande"); // RG-GTA-191
    expect(h.indexOf("Solde insuffisant")).toBeGreaterThan(h.indexOf("Télétravail")); // motifs grisés sous leur rubrique
    expect(h).not.toContain("Maladie");
    expect(h).toContain("/absences/nouvelle?debut=2026-12-16&amp;fin=2026-12-17");
  });
});

// RG-GTA-192 (D-436) : « Autre motif, demi-journée, commentaire… » au-dessus de « Solde insuffisant »
describe("RG-GTA-192 ordre du panneau d'absence", () => {
  it("le lien « Autre motif… » précède la rubrique « Solde insuffisant »", () => {
    const h = renderToString(<PanneauDemande debut={"2026-12-16" as never} fin={"2026-12-18" as never} donnees={{ contrat: "CDI", cp: 0, rtt: 0, enAttente: [] }} onFait={() => {}} />).replaceAll("<!-- -->", "");
    expect(h.indexOf("Autre motif, demi-journée")).toBeGreaterThan(-1);
    expect(h.indexOf("Autre motif, demi-journée")).toBeLessThan(h.indexOf("Solde insuffisant"));
  });
});
