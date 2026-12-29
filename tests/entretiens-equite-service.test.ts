// @vitest-environment node
/** E-09 (RG-ENT-61) : l'équité des évaluations est réservée au RH_ADMIN en vue RH (côté serveur) ; données fictives du jeu 9-box. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { vueEquite } from "@/lib/entretiens/equite-service";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const ev = JSON.stringify(await evaluateurs(db));
  await db.query("select ent_charger_demo($1::jsonb)", [ev]);
  await db.query("select ent_charger_demo_talents($1::jsonb)", [ev]);
}, 60000);
afterAll(async () => { await db.close(); });

describe("Équité des évaluations : droits (RG-ENT-61)", () => {
  it("manager, collaborateur et RH en vue manager : refus", async () => {
    expect((await vueEquite(ctx(1046, "MANAGER", "manager"))).statut).toBe("refuse");
    expect((await vueEquite(ctx(1042, "COLLABORATEUR", "collaborateur"))).statut).toBe("refuse");
    expect((await vueEquite(ctx(1091, "RH_ADMIN", "manager"))).statut).toBe("refuse");
  });
  it("RH en vue RH : calcul sur les annuels signés (aucun évaluateur sous le seuil n'est affiché)", async () => {
    const r = await vueEquite(ctx(1091, "RH_ADMIN", "rh"));
    expect(r.statut).toBe("ok");
    if (r.statut === "ok") {
      expect(r.equite.total).toBeGreaterThanOrEqual(25);
      for (const l of r.equite.lignes) expect(l.total).toBeGreaterThanOrEqual(5);
    }
  });
});
