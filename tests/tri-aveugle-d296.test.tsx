// @vitest-environment node
// RG-REC-128 (D-296) : tri à l'aveugle (nom masqué, CV replié jusqu'à « Afficher le CV »), choix mémorisé sur le poste.
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
vi.mock("@/app/(app)/recrutement/actions", () => ({ actionFiche: vi.fn(), actionInterlocuteurs: vi.fn(), actionAvertissementsEntretien: vi.fn(), actionPlanifierEntretien: vi.fn() }));
import TriNouveaux from "@/components/recrutement/TriNouveaux";
import type { CarteVue } from "@/lib/recrutement/candidats";

const cartes = [{ id: "20000000-0000-4000-8000-000000000001", nom: "RODRIGUEZ", prenom: "Julia", dateCandidature: "2026-11-30", source: "Site carrière", colonne: "Nouveau", correspondance: 80 }] as CarteVue[];
const noop = () => {};

describe("RG-REC-128 : tri à l'aveugle", () => {
  it("case « Tri à l'aveugle » proposée ; mode normal par défaut (nom affiché)", () => {
    const h = renderToString(<TriNouveaux cartes={cartes} pos={0} onPos={noop} occupe={false} motifPlusTard={false} onMotifPlusTard={noop} motif="" onMotif={noop} erreurMotif={null} onPresel={noop} onRefuser={noop} onPlusTard={noop} onFermer={noop} onOuvrirFiche={noop} />);
    expect(h).toContain("Tri à l&#x27;aveugle");
    expect(h).toContain("Julia RODRIGUEZ");
  });
  it("masquage : nom remplacé par « Candidature n », CV et fiche complète seulement après « Afficher le CV » ; choix mémorisé", () => {
    const src = readFileSync("src/components/recrutement/TriNouveaux.tsx", "utf8");
    expect(src).toContain("const masque = aveugle && !revele;");
    expect(src).toContain("masque ? `Candidature ${p.pos + 1}`");
    expect(src).toMatch(/masque && fiche\.cv \? <Bouton[^>]*onClick=\{\(\) => setRevele\(true\)\}/);
    expect(src).toContain("{!masque && <Bouton variante=\"secondaire\" compact onClick={p.onOuvrirFiche}>");
    expect(src).toContain('localStorage.setItem(CLE_AVEUGLE, v ? "1" : "0")');
    expect(src).toMatch(/setFiche\(null\); setErreur\(false\); setRevele\(false\);/); // chaque nouvelle candidature repart masquée
  });
});
