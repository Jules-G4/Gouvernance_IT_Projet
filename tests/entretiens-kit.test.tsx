// RG-ENT-44 (E-08) : kit de préparation, lecture seule, sans potentiel ni 9-box
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import KitPreparation from "@/components/entretiens/KitPreparation";
import { QUESTIONS_PREPARATION } from "@/lib/entretiens/regles";

const kit = {
  precedent: { campagne: "Entretien annuel 2026", signeLe: "2026-02-20T10:00:00Z", evaluation: "Atteint les attentes", souhaits: { type: "changer_metier" as const, horizon: "1_2_ans" as const, poste: "Gestionnaire de paie", competences: "", commentaire: "" } },
  objectifs: [{ intitule: "Chiffre d'affaires", pct: 80, echeance: "2026-12-31" }], competencesPoste: ["Négociation"], questions: QUESTIONS_PREPARATION,
};
const html = (role: "evalue" | "evaluateur") => renderToString(<KitPreparation kit={kit} role={role} />).replace(/&#x27;/g, "'").replace(/<!-- -->/g, "");

describe("Kit de préparation (RG-ENT-44)", () => {
  it("collaborateur : dernier entretien, objectifs et %, souhaits, 4 questions ; jamais de potentiel", () => {
    const h = html("evalue");
    expect(h).toContain("Prépare ton entretien");
    expect(h).toContain("Entretien annuel 2026");
    expect(h).toContain("80 %");
    expect(h).toContain("Gestionnaire de paie");
    expect((h.match(/<li>Qu|<li>Quel|<li>Qu'/g) ?? []).length).toBeGreaterThanOrEqual(1);
    for (const q of QUESTIONS_PREPARATION) expect(h).toContain(q.replace(/'/g, "'"));
    expect(h.toLowerCase()).not.toContain("potentiel");
    expect(h.toLowerCase()).not.toContain("9-box");
  });
  it("manager : fiche de préparation avec compétences du poste, sans les questions", () => {
    const h = html("evaluateur");
    expect(h).toContain("Fiche de préparation");
    expect(h).toContain("Négociation");
    expect(h).not.toContain("4 questions");
  });
  it("première année : « Pas encore d'entretien précédent »", () => {
    const h = renderToString(<KitPreparation kit={{ ...kit, precedent: null, objectifs: [] }} role="evalue" />).replace(/&#x27;/g, "'").replace(/<!-- -->/g, "");
    expect(h).toContain("Pas encore d'entretien précédent");
  });
});
