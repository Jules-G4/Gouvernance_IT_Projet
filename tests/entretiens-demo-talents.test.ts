// @vitest-environment node
/**
 * Jeu de démonstration de la 9-box (lot 0, C-05, RG-ENT-31) : 25 à 30 personnes hors VENTES sur les 9 cases, la ligne de 1002 positionnée,
 * le scénario du CDC §8 (VENTES, 13 entretiens) intact, idempotence. Données fictives (CLAUDE.md §11.5).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne, suiviCampagne } from "@/lib/entretiens/campagnes";
import { grille9box } from "@/lib/entretiens/talents";
import { listeParcoursDus } from "@/lib/entretiens/parcours-dus";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const ev = JSON.stringify(await evaluateurs(db));
  expect(((await q("select ent_charger_demo($1::jsonb) as r", [ev]))[0].r as { ok: boolean }).ok).toBe(true);
  expect(((await q("select ent_charger_demo_talents($1::jsonb) as r", [ev]))[0].r as { ok: boolean }).ok).toBe(true);
}, 60000);
afterAll(async () => { await db.close(); });

describe("Jeu de démonstration de la 9-box (RG-ENT-31)", () => {
  it("25 à 30 personnes ont un entretien annuel 2026 signé et un potentiel, aucune dans VENTES", async () => {
    const n = (await q("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.nom like 'Entretien annuel 2026 — %' and e.statut = 'signe'"))[0].n as number;
    expect(n).toBeGreaterThanOrEqual(25);
    expect(n).toBeLessThanOrEqual(30);
    expect((await q("select count(*)::int n from entretiens e join collaborateurs c on c.id_collaborateur = e.id_evalue join campagnes_entretien k on k.id = e.campagne_id where k.nom like 'Entretien annuel 2026 — %' and c.code_service = 'VENTES'"))[0].n).toBe(0);
  });
  it("les 9 cases de la grille contiennent au moins 2 personnes (vue RH, tous services)", async () => {
    const g = (await grille9box(ctx(1091, "RH_ADMIN", "rh"), null)) as { grille: { cases: { id: number }[][][] } };
    for (let perf = 0; perf < 3; perf++) for (let pot = 0; pot < 3; pot++) expect(g.grille.cases[perf][pot].length).toBeGreaterThanOrEqual(2);
  });
  it("1002 en vue Manager : toute sa ligne évaluable (1004, 1009, 1010 ; 1008 est inactif et 1011 stagiaire) est positionnée, aucun non positionné", async () => {
    const g = (await grille9box(ctx(1002, "MANAGER", "manager"), null)) as { grille: { cases: { id: number }[][][]; nonPositionnes: unknown[] } };
    expect(g.grille.cases.flat(2).map((p) => p.id).sort()).toEqual([1004, 1009, 1010]);
    expect(g.grille.nonPositionnes).toEqual([]);
  });
  it("un collaborateur n'a pas accès à la grille", async () => {
    expect(await grille9box(ctx(1004, "COLLABORATEUR", "collaborateur"), null)).toEqual({ statut: "refuse" });
  });
  it("scénario du CDC §8 intact : « Entretien annuel 2027 » pour VENTES crée 13 entretiens", async () => {
    const RH = ctx(1091, "RH_ADMIN", "rh");
    const c = (await creerCampagne(RH, { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" })) as { id: string };
    expect(await lancerCampagne(RH, c.id)).toMatchObject({ statut: "ok" });
    const s = await suiviCampagne(RH, c.id);
    if (s.statut !== "ok") throw new Error("suivi refusé");
    expect(s.suivi.lignes).toHaveLength(13);
  });
  it("idempotent : un second chargement ne crée rien", async () => {
    const avant = (await q("select count(*)::int n from entretiens"))[0].n;
    const r = (await q("select ent_charger_demo_talents($1::jsonb) as r", [JSON.stringify(await evaluateurs(db))]))[0].r;
    expect(r).toMatchObject({ ok: true, deja: true });
    expect((await q("select count(*)::int n from entretiens"))[0].n).toBe(avant);
  });
});

describe("Entretiens de parcours dus (RG-ENT-27, A1)", () => {
  it("le RH en vue RH reçoit la liste triée par échéance ; aucune donnée de contenu", async () => {
    const r = await listeParcoursDus(ctx(1091, "RH_ADMIN", "rh"));
    expect(r.statut).toBe("ok");
    if (r.statut !== "ok") return;
    expect(r.lignes.length).toBeGreaterThan(0);
    const dates = r.lignes.map((l) => l.echeance);
    expect(dates).toEqual([...dates].sort());
    expect(Object.keys(r.lignes[0]).sort()).toEqual(["dernierParcours", "echeance", "enRetard", "id", "motif", "nom", "service"]);
  });
  it("refus pour le manager, le collaborateur et le RH en vue Manager ou Collaborateur (URL ou appel direct)", async () => {
    for (const c of [ctx(1002, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur")]) {
      expect(await listeParcoursDus(c)).toEqual({ statut: "refuse" });
    }
  });
});

