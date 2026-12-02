// @vitest-environment node
// D-192, RG-GTA-180 : rapport d'import lisible : anomalies regroupées par raison
import { renderToString as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/app/(app)/export/actions", () => ({ actionExporter: vi.fn() }));
import AnomaliesClient, { type AnomalieAffichee } from "@/app/(app)/administration/import/rapports/[id]/AnomaliesClient";

const a = (i: number, code: string, niveau: string, raison: string, action = "Importé comme inactif (historique)."): AnomalieAffichee => ({
  cle: `${code}-${i}`, ligne: 100 + i, id: 1000 + i, colonne: "date_fin_contrat", valeur: "2026-05-28", niveau, code, raison, action, traiter: null, issu: false, suite: null,
});
const rendu = (l: AnomalieAffichee[]) => rendre(<AnomaliesClient anomalies={l} rapportId="r1" />).replaceAll("<!-- -->", "");

describe("RG-GTA-180 : regroupement par raison", () => {
  const liste = [
    ...Array.from({ length: 12 }, (_, i) => a(i, "M-IMP-40", "avertissement", `Contrat échu le ${i + 1}/05/2026.`)),
    a(50, "M-IMP-22", "rejet", "Date invalide.", "Ligne rejetée."),
    a(51, "M-IMP-22", "rejet", "Date invalide.", "Ligne rejetée."),
  ];
  it("un groupe par raison avec son nombre ; l'intitulé court écrit une fois ; rejets avant avertissements ; rejets ouverts", () => {
    const h0 = rendu(liste);
    const h = h0.slice(h0.indexOf("groupesAnomalies"));
    expect(h0).toContain("Regroupé par raison");
    expect(h0).toContain("Liste complète");
    expect(h.indexOf("Date invalide")).toBeLessThan(h.indexOf("Contrat échu"));
    expect(h).toMatch(/<details[^>]*open[^>]*>[\s\S]*?Date invalide/); // groupe de rejets ouvert
    expect(h).toContain(">12<"); // nombre de lignes du groupe
    expect(h).toContain(">2<");
  });
  it("l'action commune s'écrit une seule fois ; au-delà de 8 lignes, « Afficher les 12 lignes »", () => {
    const h = rendu(liste);
    expect(h.split("Importé comme inactif (historique).").length - 1).toBe(1);
    expect(h).toContain("Afficher les 12 lignes");
    expect(h.match(/Ligne 10\d/g)?.length).toBeLessThanOrEqual(8 + 0);
  });
  it("aucune anomalie : état vide habituel", () => {
    expect(rendu([])).toContain("Aucune");
  });
});
