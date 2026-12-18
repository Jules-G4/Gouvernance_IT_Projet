// RG-ENT-84 / TAL-05 à 07 (D-671 lot 4) : le manager ne reçoit AUCUN nom ; la RH reçoit les noms et sa consultation est tracée.
import { describe, expect, it, vi } from "vitest";

const appels: string[] = [];
const mk = (id: number, mgr: number | null, service: string, fin: string | null = null) => [id, { id, idManager: mgr, profil: id === 1 ? "RH_ADMIN" : "COLLABORATEUR", dateEmbauche: "2020-01-01", dateFin: fin, typeContrat: "CDI", codeService: service }] as const;
const personnes = new Map([mk(1, null, "RH"), mk(2, 1, "IT"), mk(3, 2, "IT", "2027-03-31"), mk(4, 2, "IT"), mk(5, 1, "IT")]);
const identites = new Map([...personnes.keys()].map((i) => [i, { prenom: `P${i}`, nom: `N${i}`, service: "IT", poste: i === 3 ? "Responsable logistique" : "Analyste", contrat: "CDI" }]));
const tables: Record<string, unknown[]> = {
  postes_cles: [{ intitule: "Responsable logistique" }],
  collaborateurs: [{ id_collaborateur: 3, competences_cles: "Logistique|Excel" }, { id_collaborateur: 4, competences_cles: "Excel" }],
  offres_emploi: [], entretien_souhaits: [], potentiels: [],
};
const builder = (t: string) => { const rows = tables[t] ?? []; const q: Record<string, unknown> = { data: rows, error: null }; const chain = () => q; for (const k of ["select", "in", "not", "neq", "eq", "order", "limit"]) q[k] = chain; (q as { then: unknown }).then = (r: (v: unknown) => unknown) => r({ data: rows, error: null }); return q; };
vi.mock("@/lib/entretiens/contexte", () => ({
  admin: () => ({ from: builder, rpc: async (n: string) => { appels.push(n); return { data: true, error: null }; } }),
  echec: (c: string) => ({ statut: "echec", code: c }), refuse: { statut: "refuse" }, rpc: vi.fn(),
  organisation: async () => ({ personnes, identites }),
  ligneDe: (_o: unknown, id: number) => new Set([...personnes.values()].filter((p) => { let m = p.idManager; while (m !== null && m !== undefined) { if (m === id) return true; m = personnes.get(m)?.idManager ?? null; } return false; }).map((p) => p.id)),
  nomDe: (_o: unknown, id: number) => `P${id} N${id}`,
  tracerRefus: async (_c: unknown, a: string) => { appels.push(`refus:${a}`); },
  vueDeGestion: () => true,
}));
vi.mock("@/lib/entretiens/signes", () => ({ annuelsSignes: async () => new Map() }));

import { vueDeparts } from "@/lib/entretiens/departs-service";
const ctxManager = { estRh: false, vue: "manager", moi: { id: 2 }, dateRef: "2026-12-18", libelle: "x" } as never;
const ctxRh = { estRh: true, vue: "rh", moi: { id: 1 }, dateRef: "2026-12-18", libelle: "x" } as never;

describe("départs et compétences critiques : droits", () => {
  it("RH : nominatif, 3 (poste clé, fin de contrat dans 12 mois) est critique, consultation tracée", async () => {
    appels.length = 0;
    const r = await vueDeparts(ctxRh, null);
    expect(r.statut).toBe("ok");
    if (r.statut === "ok") {
      expect(r.vue.critiques?.map((c) => c.id)).toEqual([3]);
      expect(r.vue.competences.find((x) => x.competence === "Logistique")?.noms).toEqual(["P3 N3"]);
    }
    expect(appels).toContain("ent_tracer");
  });
  it("manager : aucun nom ni identifiant dans la réponse brute, compteur masqué sous 5", async () => {
    const r = await vueDeparts(ctxManager, null);
    expect(r.statut).toBe("ok");
    if (r.statut === "ok") {
      const brut = JSON.stringify(r.vue);
      expect(brut).not.toMatch(/N3|P3|"critiques"|"noms"/);
      expect(r.vue.nbCritiques).toBe("masque");
      expect(r.vue.competences.every((x) => x.porteurs === "1 ou 2 personnes")).toBe(true);
    }
  });
});
