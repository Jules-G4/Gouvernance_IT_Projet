// D-143, RG-SUG-01 à 05 : offres internes suggérées (raisons visibles, accord pour l'entretien) ; filtre « Mes offres » du manager
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/" }));
vi.mock("@/app/(app)/recrutement/actions", () => ({ actionAnnulerOffre: vi.fn(), actionCandidaturesAClore: vi.fn(), actionPublierOffre: vi.fn() }));
vi.mock("@/app/(app)/recrutement/actions-interne", () => ({}));
import { motsUtiles, raisonsPour, suggerer, texteRaison, type OffreSuggerable } from "@/lib/recrutement/suggestions-offres";

const o = (id: string, intitule: string, codeService: string | null, competences: string[]): OffreSuggerable => ({ id, intitule, codeService, competences });
const OFFRES = [
  o("a", "Gestionnaire de paie", "RH", ["Paie", "Excel"]),
  o("b", "Développeur web", "IT", ["TypeScript"]),
  o("c", "Chargé de recrutement", "RH", ["Recrutement", "SIRH"]),
  o("d", "Contrôleur de gestion", "COMPTA", ["Excel"]),
];

describe("RG-SUG-01 : raisons", () => {
  it("compétence (sans casse ni accents), service, souhait d'entretien", () => {
    expect(raisonsPour(OFFRES[2], { competences: ["sirh", "Communication"], codeService: "RH", souhaits: [] })).toEqual([{ genre: "competence", valeur: "SIRH" }, { genre: "service" }]);
    expect(raisonsPour(OFFRES[0], { competences: [], codeService: "IT", souhaits: ["J'aimerais évoluer vers la paie"] })).toEqual([{ genre: "souhait", valeur: "paie" }]);
    expect(texteRaison({ genre: "competence", valeur: "SIRH" })).toBe("ta compétence « SIRH »");
  });
  it("mots vides et mots courts ignorés", () => {
    expect(motsUtiles(["Je souhaite évoluer vers un poste de paie"])).toEqual(["paie"]);
  });
});

describe("RG-SUG-02 : sélection", () => {
  it("sans souhait (pas d'accord) : seulement compétences et service ; 3 au plus ; déjà candidat exclu ; plus de raisons d'abord", () => {
    const r = suggerer(OFFRES, { competences: ["Excel", "SIRH"], codeService: "RH", souhaits: [] }, new Set(["c"]));
    expect(r.map((x) => x.offre.id)).toEqual(["a", "d"]);
    expect(r[0].raisons).toHaveLength(2);
  });
  it("aucune raison : aucune suggestion", () => {
    expect(suggerer(OFFRES, { competences: ["Soudure"], codeService: "LOG", souhaits: [] }, new Set())).toEqual([]);
  });
});

describe("D-143 : « Mes offres » du manager", () => {
  it("filtre de statut « Publiée » par défaut, sans l'option Brouillon", async () => {
    const { default: OffresClient } = await import("@/components/recrutement/OffresClient");
    const offre = { id: "10000000-0000-4000-8000-000000000001", intitule: "Chargé de recrutement", codeService: null, typeContrat: "CDI", niveau: null, description: null, profil: null,
      competences: [], statut: "pourvue", datePublication: "2026-12-01", dateCloture: null, clotureDepassee: false, managerNom: "Adrien FRANCOIS",
      posteReference: null, idManager: 1002, managerInactif: false, candidatures: 2, kanban: true } as never;
    const h = renderToString(<OffresClient offres={[offre]} rh={false} filtreManager />);
    expect(h).toContain('id="filtre-statut-offre"');
    expect(h).not.toContain(">Brouillon");
    expect(h).toContain("Aucune offre publiée pour le moment.");
    expect(h).toContain("Tes offres pourvues ou annulées restent accessibles");
  });
});

describe("RG-SUG-06 : souhaits structurés (poste visé, compétences à développer)", () => {
  const base = { competences: [], codeService: "LOG", souhaits: [] };
  it("poste visé : même intitulé ou mot commun, seulement pour un souhait de poste", () => {
    const st = { type: "changer_metier", poste: "Gestionnaire de paie", competences: "" };
    expect(raisonsPour(OFFRES[0], { ...base, structure: st })).toEqual([{ genre: "poste_vise", valeur: "Gestionnaire de paie" }]);
    expect(raisonsPour(OFFRES[1], { ...base, structure: st })).toEqual([]);
    expect(raisonsPour(OFFRES[0], { ...base, structure: { ...st, type: "me_former" } })).toEqual([]);
  });
  it("compétences à développer : égalité ou début de mot, jamais pour la mobilité géographique", () => {
    const st = { type: "monter_competences", poste: "", competences: "excel, droit social" };
    expect(raisonsPour(OFFRES[3], { ...base, structure: st })).toEqual([{ genre: "competence_souhaitee", valeur: "excel" }]);
    expect(raisonsPour(OFFRES[3], { ...base, structure: { ...st, type: "mobilite_geographique" } })).toEqual([]);
    expect(texteRaison({ genre: "competence_souhaitee", valeur: "excel" })).toBe("la compétence que tu veux développer (« excel »)");
  });
  it("sans souhait structuré : comportement inchangé", () => {
    expect(raisonsPour(OFFRES[2], { competences: ["sirh"], codeService: "RH", souhaits: [], structure: null })).toHaveLength(2);
  });
});
