// RG-ENT-89 à 91 (D-672, matrice 11.14 PIL-01 à 09) : contrôles de droit AVANT la base ; aucun appel SQL pour un profil ou une vue interdits.
import { beforeEach, describe, expect, it, vi } from "vitest";

const appels: string[] = [];
let role: "evaluateur" | "evalue" | "lecture" = "evaluateur";
const mk = (id: number, mgr: number | null, profil: string, fin: string | null = null) => [id, { id, idManager: mgr, profil, dateEmbauche: "2020-01-01", dateFin: fin, codeService: "IT", typeContrat: "CDI" }] as const;
const personnes = new Map([mk(1091, null, "RH_ADMIN"), mk(1094, null, "MANAGER"), mk(1007, 1094, "MANAGER", "2025-05-28"), mk(1002, 1094, "MANAGER"), mk(1005, 1007, "COLLABORATEUR")]);
const identites = new Map([...personnes.keys()].map((i) => [i, { prenom: `P${i}`, nom: `N${i}`, service: "IT", poste: "x", contrat: "CDI" }]));
const tables: Record<string, unknown[]> = {
  entretiens: [{ id: "00000000-0000-4000-8000-000000000001", campagne_id: "c1", id_evalue: 1005, id_evaluateur: 1007, statut: "en_cours", modifie_le: "2026-11-01T10:00:00Z" }],
  campagnes_entretien: [{ id: "c1", nom: "Annuel 2026" }],
};
const builder = (t: string) => { const rows = tables[t] ?? []; const q: Record<string, unknown> = { data: rows, error: null }; const chain = () => q; for (const k of ["select", "in", "eq", "limit"]) q[k] = chain; q.maybeSingle = async () => ({ data: rows[0] ?? null, error: null }); q.then = (f: (v: unknown) => unknown) => f({ data: rows, error: null }); return q; };
vi.mock("@/lib/entretiens/contexte", () => ({
  admin: () => ({ from: builder }),
  echec: (c: string) => ({ statut: "echec", code: c }), refuse: { statut: "refuse" },
  idOpaque: (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v),
  rpc: async (n: string) => { appels.push(`rpc:${n}`); return { ok: true }; },
  organisation: async () => ({ personnes, identites }),
  nomDe: (_o: unknown, id: number) => `P${id} N${id}`,
  tracerRefus: async (_c: unknown, a: string) => { appels.push(`refus:${a}`); },
  vueDeGestion: (c: { vue: string; moi: { profil: string } }) => (c.vue === "rh" && c.moi.profil === "RH_ADMIN") || (c.vue === "manager" && (c.moi.profil === "MANAGER" || c.moi.profil === "RH_ADMIN")),
}));
vi.mock("@/lib/entretiens/entretien", () => ({
  droitEntretien: async (_c: unknown, id: unknown) => (role === "evaluateur" || role === "lecture" || role === "evalue" ? { role, e: { id } } : null),
}));
import { entretiensADebloquer, reaffecterEvaluateur, rappelerSignature, reprendreMain } from "@/lib/entretiens/piloter";

const ID = "00000000-0000-4000-8000-000000000001";
const rh = { estRh: true, vue: "rh", moi: { id: 1091, profil: "RH_ADMIN" }, dateRef: "2026-12-28", libelle: "x" } as never;
const rhEnVueManager = { estRh: true, vue: "manager", moi: { id: 1091, profil: "RH_ADMIN" }, dateRef: "2026-12-28", libelle: "x" } as never;
const manager = { estRh: false, vue: "manager", moi: { id: 1002, profil: "MANAGER" }, dateRef: "2026-12-28", libelle: "x" } as never;
beforeEach(() => { appels.length = 0; role = "evaluateur"; });

describe("RG-ENT-89 : réaffecter", () => {
  it("manager, RH en vue manager, appel avec identifiant invalide : refus tracé, aucun appel SQL", async () => {
    expect(await reaffecterEvaluateur(manager, ID, 1002, "manager_parti", "", 1007)).toEqual({ statut: "refuse" });
    expect(await reaffecterEvaluateur(rhEnVueManager, ID, 1002, "manager_parti", "", 1007)).toEqual({ statut: "refuse" });
    expect(await reaffecterEvaluateur(rh, "pas-un-id", 1002, "manager_parti", "", 1007)).toEqual({ statut: "refuse" });
    expect(appels.filter((a) => a.startsWith("rpc:"))).toEqual([]);
    expect(appels).toContain("refus:reaffectation");
  });
  it("RH en vue RH : motif, commentaire et types contrôlés avant la base ; un appel valide atteint la fonction SQL", async () => {
    expect(await reaffecterEvaluateur(rh, ID, 1002, "inventé", "", 1007)).toMatchObject({ code: "ENT_MOTIF_INVALIDE" });
    expect(await reaffecterEvaluateur(rh, ID, 1002, "erreur_affectation", "  ", 1007)).toMatchObject({ code: "ENT_COMMENTAIRE_BORNES" });
    expect(await reaffecterEvaluateur(rh, ID, 1002, "reorganisation", "a".repeat(201), 1007)).toMatchObject({ code: "ENT_COMMENTAIRE_BORNES" });
    expect(await reaffecterEvaluateur(rh, ID, "1002", "reorganisation", "", 1007)).toMatchObject({ code: "ENT_EVALUATEUR_INVALIDE" });
    expect(appels.filter((a) => a.startsWith("rpc:"))).toEqual([]);
    expect(await reaffecterEvaluateur(rh, ID, 1002, "manager_parti", "", 1007)).toEqual({ statut: "ok" });
    expect(appels).toContain("rpc:ent_reaffecter");
  });
  it("« À débloquer » : seulement pour la RH en vue RH ; 1005 apparaît car son évaluateur 1007 a un contrat terminé", async () => {
    expect(await entretiensADebloquer(manager)).toEqual([]);
    expect(await entretiensADebloquer(rhEnVueManager)).toEqual([]);
    const l = await entretiensADebloquer(rh);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ evaluateurId: 1007, raison: "contrat terminé le 28/05/2025", statut: "en_cours" });
  });
});

describe("RG-ENT-90 et 91 : reprendre la main et rappeler", () => {
  it("la personne évaluée ou un tiers (lecture) : refus tracé, aucun appel SQL", async () => {
    for (const r of ["evalue", "lecture"] as const) {
      role = r; appels.length = 0;
      expect(await reprendreMain(manager, ID, "erreur_saisie", "")).toEqual({ statut: "refuse" });
      expect(await rappelerSignature(manager, ID)).toEqual({ statut: "refuse" });
      expect(appels.filter((a) => a.startsWith("rpc:"))).toEqual([]);
    }
  });
  it("évaluateur : motif contrôlé avant la base ; appel valide atteint la fonction SQL", async () => {
    expect(await reprendreMain(manager, ID, "inventé", "")).toMatchObject({ code: "ENT_MOTIF_INVALIDE" });
    expect(await reprendreMain(manager, ID, "erreur_saisie", "a".repeat(201))).toMatchObject({ code: "ENT_COMMENTAIRE_BORNES" });
    expect(await reprendreMain(manager, ID, "erreur_saisie", "")).toEqual({ statut: "ok" });
    expect(await rappelerSignature(manager, ID)).toEqual({ statut: "ok" });
    expect(appels).toEqual(expect.arrayContaining(["rpc:ent_reprendre_main", "rpc:ent_rappeler"]));
  });
});
