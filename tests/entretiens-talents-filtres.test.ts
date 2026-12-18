// RG-ENT-86 / R-TAL-01 (D-671 lot 2) : le filtre « manager » est un CHOIX relu côté serveur ; il ne donne jamais la ligne d'un autre.
import { describe, expect, it, vi } from "vitest";

const traces: string[] = [];
const personnes = new Map([
  [1, { id: 1, idManager: null, profil: "RH_ADMIN", dateEmbauche: "2020-01-01", dateFin: null, typeContrat: "CDI", codeService: "RH" }],
  [2, { id: 2, idManager: 1, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null, typeContrat: "CDI", codeService: "IT" }],
  [3, { id: 3, idManager: 2, profil: "COLLABORATEUR", dateEmbauche: "2020-01-01", dateFin: null, typeContrat: "CDI", codeService: "IT" }],
  [4, { id: 4, idManager: 1, profil: "MANAGER", dateEmbauche: "2020-01-01", dateFin: null, typeContrat: "CDI", codeService: "VENTES" }],
  [5, { id: 5, idManager: 4, profil: "COLLABORATEUR", dateEmbauche: "2020-01-01", dateFin: null, typeContrat: "CDI", codeService: "VENTES" }],
]);
const identites = new Map([...personnes.keys()].map((i) => [i, { prenom: `P${i}`, nom: `N${i}`, service: personnes.get(i)!.codeService, contrat: "CDI" }]));
vi.mock("@/lib/entretiens/contexte", () => ({
  admin: () => ({ from: () => ({ select: () => ({ in: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }), limit: async () => ({ data: [], error: null }) }) }) }) }),
  echec: (c: string) => ({ statut: "echec", code: c }), refuse: { statut: "refuse" }, rpc: vi.fn(),
  organisation: async () => ({ personnes, identites }),
  ligneDe: (_o: unknown, id: number) => new Set([...personnes.values()].filter((p) => { let m = p.idManager; while (m !== null && m !== undefined) { if (m === id) return true; m = personnes.get(m)?.idManager ?? null; } return false; }).map((p) => p.id)),
  nomDe: (_o: unknown, id: number) => `P${id} N${id}`,
  tracerRefus: async (_c: unknown, a: string) => { traces.push(a); },
  vueDeGestion: () => true,
}));
vi.mock("@/lib/entretiens/signes", () => ({ annuelsSignes: async () => new Map() }));

import { grille9box } from "@/lib/entretiens/talents";
const ctxManager = { estRh: false, vue: "manager", moi: { id: 2 }, dateRef: "2026-12-18", libelle: "x" } as never;
const ctxRh = { estRh: true, vue: "rh", moi: { id: 1 }, dateRef: "2026-12-18", libelle: "x" } as never;

describe("RG-ENT-86 : filtre manager validé côté serveur (R-TAL-01)", () => {
  it("manager 2 demande l'équipe du manager 4 : refus tracé, retour à sa propre ligne (jamais 5)", async () => {
    traces.length = 0;
    const r = await grille9box(ctxManager, null, undefined, { manager: "4" });
    expect(r.statut).toBe("ok");
    if (r.statut === "ok") {
      expect(r.grille.filtreManager).toBeNull();
      expect(r.grille.nonPositionnes.map((p) => p.id)).toEqual([3]);
    }
    expect(traces).toContain("grille_9box_manager");
  });
  it("RH choisit l'équipe du manager 4 : seulement la personne 5 ; valeur inconnue = Tous", async () => {
    const r = await grille9box(ctxRh, null, undefined, { manager: 4 });
    if (r.statut === "ok") expect(r.grille.nonPositionnes.map((p) => p.id)).toEqual([5]);
    const x = await grille9box(ctxRh, null, undefined, { manager: "abc", campagne: "inconnue" });
    if (x.statut === "ok") { expect(x.grille.filtreManager).toBeNull(); expect(x.grille.filtreCampagne).toBeNull(); expect(x.grille.nonPositionnes.length).toBe(4); }
  });
  it("la liste proposée au manager ne contient ni lui-même ni un autre manager", async () => {
    const r = await grille9box(ctxManager, null, undefined, {});
    if (r.statut === "ok") expect(r.grille.managers).toEqual([]);
  });
});
