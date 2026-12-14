/**
 * RG-REC-139 bis (D-428) : salariés proposables comme « salarié remplacé » : équipe du manager (ligne hiérarchique), tous les actifs pour le RH, rien pour les autres.
 */
import { describe, expect, it, vi } from "vitest";

const PERSONNES = [
  { id_collaborateur: 1, nom: "BOSS", prenom: "Eva", code_service: "IT", id_manager: null, profil_acces: "MANAGER", date_embauche: "2020-01-01", date_fin_contrat: null },
  { id_collaborateur: 2, nom: "DUPONT", prenom: "Luc", code_service: "IT", id_manager: 1, profil_acces: "COLLABORATEUR", date_embauche: "2021-01-01", date_fin_contrat: null },
  { id_collaborateur: 3, nom: "MARTIN", prenom: "Zoé", code_service: "IT", id_manager: 2, profil_acces: "COLLABORATEUR", date_embauche: "2022-01-01", date_fin_contrat: null },
  { id_collaborateur: 4, nom: "PARTI", prenom: "Ali", code_service: "IT", id_manager: 1, profil_acces: "COLLABORATEUR", date_embauche: "2019-01-01", date_fin_contrat: "2026-01-01" },
  { id_collaborateur: 5, nom: "AUTRE", prenom: "Max", code_service: "RH", id_manager: 9, profil_acces: "COLLABORATEUR", date_embauche: "2019-01-01", date_fin_contrat: null },
];
vi.mock("../src/lib/recrutement/contexte", () => ({
  admin: () => ({ from: () => ({ select: () => { const q: any = { limit: () => q, in: (_c: string, ids: number[]) => ({ ...q, then: (f: (x: unknown) => unknown) => f({ data: PERSONNES.filter((p) => ids.includes(p.id_collaborateur)), error: null }) }), then: (f: (x: unknown) => unknown) => f({ data: PERSONNES, error: null }) }; return q; } }) }),
}));
vi.mock("../src/lib/recrutement/interne", () => ({
  noeuds: async () => PERSONNES.map((p) => ({ id: p.id_collaborateur, idManager: p.id_manager, profil: p.profil_acces, dateEmbauche: p.date_embauche, dateFin: p.date_fin_contrat })),
}));
import { salariesRemplacables, salarieAutorise } from "../src/lib/recrutement/salaries-remplacables";

const ctx = (o: Record<string, unknown>) => ({ moi: { id: 1, profil: "MANAGER", prenom: "Eva", nom: "BOSS" }, vue: "manager", dateRef: "2026-12-14", libelle: "Eva BOSS", estRh: false, ...o }) as never;

describe("D-428 salariés remplaçables", () => {
  it("manager : sa ligne hiérarchique active (directs et indirects), ni lui-même, ni un inactif, ni un autre service", async () => {
    expect((await salariesRemplacables(ctx({}))).map((x) => x.id)).toEqual([2, 3]);
    expect(await salarieAutorise(ctx({}), 5)).toBe(false);
    expect(await salarieAutorise(ctx({}), 4)).toBe(false);
    expect(await salarieAutorise(ctx({}), 3)).toBe(true);
  });
  it("RH : tous les salariés actifs", async () => {
    expect((await salariesRemplacables(ctx({ estRh: true, moi: { id: 9, profil: "RH_ADMIN", prenom: "R", nom: "H" }, vue: "rh" }))).map((x) => x.id).sort()).toEqual([1, 2, 3, 5]);
  });
  it("collaborateur ou manager en vue collaborateur : rien", async () => {
    expect(await salariesRemplacables(ctx({ vue: "collaborateur" }))).toEqual([]);
    expect(await salariesRemplacables(ctx({ moi: { id: 2, profil: "COLLABORATEUR", prenom: "L", nom: "D" } }))).toEqual([]);
  });
});
