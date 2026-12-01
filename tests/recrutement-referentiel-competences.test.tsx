/**
 * D-157, RG-REC-54 : référentiel de compétences des offres (liste déroulante + ajout libre) ; bandeau « Ces textes seront publics » retiré du formulaire.
 */
// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { REFERENTIEL_COMPETENCES } from "@/lib/recrutement/referentiel-competences";
import { libelleSensible } from "@/lib/recrutement/mots";
import { lireListe, propositions } from "@/components/recrutement/ChoixCompetences";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/recrutement/actions", () => ({ actionEnregistrerOffre: vi.fn(), actionPublierOffre: vi.fn() }));

describe("RG-REC-54 : référentiel", () => {
  it("63 compétences issues du CSV, sans doublon, ≤ 50 caractères, sans virgule ni formule, aucune sensible (RG-FIL-16)", () => {
    expect(REFERENTIEL_COMPETENCES.length).toBe(63);
    expect(new Set(REFERENTIEL_COMPETENCES).size).toBe(63);
    for (const c of REFERENTIEL_COMPETENCES) {
      expect(c.length).toBeLessThanOrEqual(50);
      expect(c).not.toMatch(/[,]|^[=+\-@]/);
      expect(libelleSensible(c)).toBe(false);
    }
  });
  it("propositions : début de mot, sans casse ni accents, hors déjà choisies, 8 au plus", () => {
    expect(propositions("neg", [])).toEqual(["Négociation"]);
    expect(propositions("droit", [])).toEqual(["Droit des affaires", "Droit des contrats", "Droit social"]);
    expect(propositions("droit", ["Droit social"])).not.toContain("Droit social");
    expect(propositions("a", []).length).toBeLessThanOrEqual(8);
    expect(propositions("", [])).toEqual([]);
    expect(propositions("zzz", [])).toEqual([]);
  });
  it("lireListe : même séparateur que le serveur", () => {
    expect(lireListe("Excel, SIRH ,, Paie")).toEqual(["Excel", "SIRH", "Paie"]);
  });
});

describe("D-157 : formulaire d'offre", () => {
  it("plus de bandeau « Ces textes seront publics » ; champ de compétences en liste avec pastilles ; case « J'ai relu » conservée", async () => {
    const { default: FormulaireOffre } = await import("@/components/recrutement/FormulaireOffre");
    const h = renderToString(<FormulaireOffre offre={null} managers={[]} postes={[]} />).replaceAll("<!-- -->", "");
    expect(h).not.toContain("Ces textes seront publics");
    expect(h).not.toContain("Interne : niveau, manager");
    expect(h).toContain("Compétences souhaitées");
    expect(h).toContain('role="combobox"');
    expect(h).toContain("0 / 20 compétences");
    expect(h).toContain("J&#x27;ai relu");
  });
  it("une offre existante affiche ses compétences en pastilles retirables", async () => {
    const { default: FormulaireOffre } = await import("@/components/recrutement/FormulaireOffre");
    const offre = { id: 1, intitule: "Paie", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "", profil: "", competences: ["Excel", "Paie"], posteReference: "", statut: "brouillon", dateCloture: "", idManager: null } as never;
    const h = renderToString(<FormulaireOffre offre={offre} managers={[]} postes={[]} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Retirer la compétence Excel");
    expect(h).toContain("2 / 20 compétences");
  });
});
