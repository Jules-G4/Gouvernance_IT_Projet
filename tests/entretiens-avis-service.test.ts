// RG-ENT-99 (D-673, matrice 11.15 AVI-01 à 10) : contrôles de droit AVANT la base ; aucun appel SQL pour un profil, une vue ou une demande interdits.
import { beforeEach, describe, expect, it, vi } from "vitest";

const appels: string[] = [];
let role: "evaluateur" | "evalue" | "lecture" | null = "evaluateur";
const mk = (id: number, mgr: number | null, profil: string, fin: string | null = null) => [id, { id, idManager: mgr, profil, dateEmbauche: "2020-01-01", dateFin: fin, codeService: "IT", typeContrat: "CDI" }] as const;
const personnes = new Map([mk(1091, null, "RH_ADMIN"), mk(1094, null, "MANAGER"), mk(1007, 1094, "MANAGER", "2025-05-28"), mk(1002, 1094, "MANAGER"), mk(1046, 1094, "MANAGER"), mk(1005, 1002, "COLLABORATEUR"), mk(1003, 1002, "COLLABORATEUR")]);
const identites = new Map([...personnes.keys()].map((i) => [i, { prenom: `P${i}`, nom: `N${i}`, service: "IT", poste: "x", contrat: "CDI" }]));
const ID = "00000000-0000-4000-8000-000000000001";
const tables: Record<string, Record<string, unknown>[]> = {
  entretien_avis: [{ entretien_id: ID, sollicite_id: 1046, demandeur_id: 1094, statut: "demande", commentaire: null, repondu_le: null, demande_le: "2026-12-28T10:00:00Z" }],
  entretiens: [{ id: ID, campagne_id: "c1", id_evalue: 1005, id_evaluateur: 1094, statut: "en_cours", vu_le: null, bilan_evalue: "Mon bilan" }],
  campagnes_entretien: [{ id: "c1", nom: "Annuel 2026" }],
  entretien_souhaits: [{ type_souhait: "mobilite", horizon: "1_2_ans", poste_vise: "Chef de projet", competences: "", commentaire: "" }],
};
const builder = (t: string) => {
  const rows = tables[t] ?? [];
  const q: Record<string, unknown> = {};
  for (const k of ["select", "in", "eq", "limit"]) q[k] = () => q;
  q.maybeSingle = async () => ({ data: rows[0] ?? null, error: null });
  q.then = (f: (v: unknown) => unknown) => f({ data: rows, error: null });
  return q;
};
vi.mock("@/lib/entretiens/contexte", () => ({
  admin: () => ({ from: builder }),
  echec: (c: string) => ({ statut: "echec", code: c }), refuse: { statut: "refuse" },
  idOpaque: (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v),
  rpc: async (n: string) => { appels.push(`rpc:${n}`); return { ok: true }; },
  limiter: async () => true,
  organisation: async () => ({ personnes, identites }),
  ligneDe: (_o: unknown, m: number) => new Set(m === 1094 ? [1002, 1046, 1005, 1003, 1007] : m === 1002 ? [1005, 1003] : []),
  nomDe: (_o: unknown, id: number) => `P${id} N${id}`,
  tracerRefus: async (_c: unknown, a: string) => { appels.push(`refus:${a}`); },
  vueDeGestion: (c: { vue: string; moi: { profil: string } }) => (c.vue === "rh" && c.moi.profil === "RH_ADMIN") || (c.vue === "manager" && (c.moi.profil === "MANAGER" || c.moi.profil === "RH_ADMIN")),
}));
vi.mock("@/lib/entretiens/entretien", () => ({
  droitEntretien: async (_c: unknown, id: unknown) => (role && typeof id === "string" && /^[0-9a-f-]{36}$/.test(id) ? { role, e: { id, id_evalue: 1005, id_evaluateur: 1094, statut: "en_cours", vu_le: null } } : null),
}));
import { annulerAvis, avisEnAttente, choixAvis, demanderAvis, repondreAvis, vueAvis } from "@/lib/entretiens/avis";

const ctx = (id: number, profil: string, vue: string, estRh = false) => ({ estRh, vue, moi: { id, profil }, dateRef: "2026-12-28", libelle: "x" }) as never;
const evaluateur = ctx(1094, "MANAGER", "manager");
const sollicite = ctx(1046, "MANAGER", "manager");
const sollicitePasLigne = ctx(1046, "MANAGER", "manager");
const rh = ctx(1091, "RH_ADMIN", "rh", true);
const sql = () => appels.filter((a) => a.startsWith("rpc:"));
beforeEach(() => { appels.length = 0; role = "evaluateur"; tables.entretien_avis[0].sollicite_id = 1046; });

describe("RG-ENT-99 : l'évaluateur demande et annule (AVI-01, 02, 05)", () => {
  it("la personne évaluée, la RH ou un manager de la ligne (lecture) : refus tracé, aucun appel SQL", async () => {
    for (const r of ["evalue", "lecture", null] as const) {
      role = r; appels.length = 0;
      expect(await demanderAvis(evaluateur, ID, 1046)).toEqual({ statut: "refuse" });
      expect(await annulerAvis(evaluateur, ID)).toEqual({ statut: "refuse" });
      expect(await choixAvis(evaluateur, ID)).toEqual({ statut: "refuse" });
      expect(sql()).toEqual([]);
    }
  });
  it("identifiant invalide ou personne non entière : refus ou échec avant la base ; un appel valide atteint la fonction SQL", async () => {
    expect(await demanderAvis(evaluateur, "pas-un-id", 1046)).toEqual({ statut: "refuse" });
    expect(await demanderAvis(evaluateur, ID, "1046")).toMatchObject({ code: "ENT_AVIS_PERSONNE" });
    expect(await demanderAvis(evaluateur, ID, 1.5)).toMatchObject({ code: "ENT_AVIS_PERSONNE" });
    expect(sql()).toEqual([]);
    expect(await demanderAvis(evaluateur, ID, 1046)).toEqual({ statut: "ok" });
    expect(await annulerAvis(evaluateur, ID)).toEqual({ statut: "ok" });
    expect(sql()).toEqual(["rpc:ent_demander_avis", "rpc:ent_annuler_avis"]);
  });
  it("la liste des personnes sollicitables : managers et RH en poste, ni la personne évaluée, ni l'évaluateur, ni un contrat échu, ni un collaborateur", async () => {
    const r = await choixAvis(evaluateur, ID);
    expect(r.statut).toBe("ok");
    if (r.statut === "ok") expect(r.possibles.map((p) => p.id)).toEqual([1002, 1046, 1091]);
  });
});

describe("RG-ENT-99 : la personne sollicitée lit peu et écrit un commentaire seul (AVI-06, 07)", () => {
  it("une autre personne, un collaborateur, la vue collaborateur ou un identifiant invalide : refus tracé, rien n'est lu", async () => {
    expect(await vueAvis(ctx(1002, "MANAGER", "manager"), ID)).toEqual({ statut: "refuse" });
    expect(await vueAvis(ctx(1005, "COLLABORATEUR", "collaborateur"), ID)).toEqual({ statut: "refuse" });
    expect(await vueAvis(ctx(1046, "MANAGER", "collaborateur"), ID)).toEqual({ statut: "refuse" });
    expect(await vueAvis(sollicite, "pas-un-id")).toEqual({ statut: "refuse" });
    expect(await repondreAvis(ctx(1002, "MANAGER", "manager"), ID, "Mon avis")).toEqual({ statut: "refuse" });
    expect(sql()).toEqual([]);
    expect(appels.filter((a) => a.startsWith("refus:avis_")).length).toBe(5);
  });
  it("l'évaluateur de l'entretien ou la personne évaluée ne passent pas par cette vue, même s'ils figurent dans la demande", async () => {
    tables.entretien_avis[0].sollicite_id = 1094;
    expect(await vueAvis(evaluateur, ID)).toEqual({ statut: "refuse" });
    tables.entretien_avis[0].sollicite_id = 1005;
    expect(await vueAvis(ctx(1005, "COLLABORATEUR", "collaborateur"), ID)).toEqual({ statut: "refuse" });
  });
  it("la personne sollicitée voit le bilan ; les souhaits seulement dans la ligne hiérarchique ou en vue RH (Q-RGPD-C-11 B)", async () => {
    // 1046 n'est pas dans la ligne de 1005 (simulée par ligneDe) : bilan seul
    const r = await vueAvis(sollicitePasLigne, ID);
    expect(r).toMatchObject({ statut: "ok", vue: { bilan: "Mon bilan", souhaitsVisibles: false, souhaits: null, evalue: "P1005 N1005", demandeur: "P1094 N1094" } });
    tables.entretien_avis[0].sollicite_id = 1091;
    const rhVue = await vueAvis(rh, ID);
    expect(rhVue).toMatchObject({ statut: "ok", vue: { souhaitsVisibles: true, souhaits: { type: "mobilite", poste: "Chef de projet" } } });
    tables.entretien_avis[0].sollicite_id = 1002;
    const manager = await vueAvis(ctx(1002, "MANAGER", "manager"), ID);
    expect(manager).toMatchObject({ statut: "ok", vue: { souhaitsVisibles: true } });
  });
  it("la vue ne contient ni note, ni évaluation, ni potentiel, ni objectif, ni autoévaluation", async () => {
    const r = await vueAvis(sollicitePasLigne, ID);
    const cles = r.statut === "ok" ? Object.keys(r.vue).sort() : [];
    expect(cles).toEqual(["bilan", "campagne", "commentaire", "demandeur", "entretienId", "evalue", "repondu", "reponduLe", "souhaits", "souhaitsVisibles"]);
  });
  it("commentaire : 1 à 1 000 caractères contrôlés avant la base ; un envoi valide atteint la fonction SQL", async () => {
    expect(await repondreAvis(sollicite, ID, "   ")).toMatchObject({ code: "ENT_AVIS_TEXTE" });
    expect(await repondreAvis(sollicite, ID, 12)).toMatchObject({ code: "ENT_AVIS_TEXTE" });
    expect(await repondreAvis(sollicite, ID, "a".repeat(1001))).toMatchObject({ code: "ENT_AVIS_TEXTE" });
    expect(sql()).toEqual([]);
    expect(await repondreAvis(sollicite, ID, "a".repeat(1000))).toEqual({ statut: "ok" });
    expect(sql()).toEqual(["rpc:ent_repondre_avis"]);
  });
});

describe("RG-ENT-99 : cloche de la personne sollicitée (AVI-07)", () => {
  it("une ligne par demande en attente, avec le nom du demandeur seulement ; rien en vue collaborateur ni pour une autre personne", async () => {
    expect(await avisEnAttente(sollicite)).toEqual([{ id: ID, demandeur: "P1094 N1094" }]);
    expect(await avisEnAttente(ctx(1046, "MANAGER", "collaborateur"))).toEqual([]);
  });
});
