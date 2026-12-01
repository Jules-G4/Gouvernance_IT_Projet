// D-173, RG-SUG-02 (amendée), RG-INT-03 : une offre dont la personne est le manager recruteur (ou dont le manager est dans sa ligne) n'est jamais suggérée
import { describe, expect, it, vi } from "vitest";

const offres = [
  { id: "o1", intitule: "Chargé de paie", code_service: "RH", competences: ["Paie"], id_manager: 7, date_cloture: null },
  { id: "o2", intitule: "Gestionnaire paie", code_service: "RH", competences: ["Paie"], id_manager: 3, date_cloture: null },
  { id: "o3", intitule: "Analyste paie", code_service: "RH", competences: ["Paie"], id_manager: 9, date_cloture: null },
  { id: "o4", intitule: "Paie clôturée", code_service: "RH", competences: ["Paie"], id_manager: 9, date_cloture: "2026-11-01" },
];
const table = (nom: string) => {
  const rows: Record<string, unknown> = {
    collaborateurs: { competences_cles: "Paie", code_service: "RH" }, offres_emploi: offres, candidatures: [], entretiens: [],
  };
  const r = rows[nom];
  const q: Record<string, unknown> = {};
  for (const m of ["select", "eq", "neq", "order", "limit"]) q[m] = () => q;
  q.maybeSingle = async () => ({ data: r, error: null });
  q.then = (f: (x: unknown) => unknown) => Promise.resolve({ data: Array.isArray(r) ? r : [], error: null }).then(f);
  return q;
};
vi.mock("@/lib/recrutement/contexte", () => ({ admin: () => ({ from: table }) }));
vi.mock("@/lib/recrutement/interne", () => ({
  // 3 = mon subordonné (RG-INT-03 : conflit) ; 9 = hors de ma ligne
  noeuds: async () => [
    { id: 3, idManager: 7, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null },
    { id: 7, idManager: null, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null },
    { id: 9, idManager: null, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null },
  ],
}));
import { suggestionsCollaborateur } from "@/lib/recrutement/suggestions-service";

describe("D-173 : offres suggérées au collaborateur", () => {
  it("exclut l'offre qu'il manage, celle d'un subordonné, et la clôturée ; garde les autres", async () => {
    const r = await suggestionsCollaborateur({ vue: "collaborateur", moi: { id: 7 }, dateRef: "2026-12-01" } as never);
    expect(r?.suggestions.map((s) => s.offre.id)).toEqual(["o3"]);
  });
});
