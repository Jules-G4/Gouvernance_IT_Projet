// @vitest-environment node
// Retest D-096 : droits serveur du suivi de campagne (page /entretiens/campagnes/<id>), appel direct au service, base PGlite et données fictives.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "../../../tests/aides-entretiens";
let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne, suiviCampagne } from "@/lib/entretiens/campagnes";
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: dateDuJourParis(), libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });
let campagne: string;
beforeAll(async () => { db = await baseEntretiens(); (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const c = await creerCampagne(ctx(1091, "RH_ADMIN", "rh"), { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
  campagne = (c as { id: string }).id; await lancerCampagne(ctx(1091, "RH_ADMIN", "rh"), campagne); }, 60000);
afterAll(async () => { await db.close(); });
describe("Suivi de campagne : droits côté serveur", () => {
  it("RH_ADMIN en vue RH : ok, sans potentiel ni 9-box", async () => {
    const r = await suiviCampagne(ctx(1091, "RH_ADMIN", "rh"), campagne);
    expect(r.statut).toBe("ok");
    expect(JSON.stringify(r)).not.toMatch(/potentiel|9-?box|neuf/i);
  });
  for (const [nom, c] of [["manager de la ligne 1046", ctx(1046, "MANAGER", "manager")], ["manager 1094 (N+2)", ctx(1094, "MANAGER", "manager")], ["manager hors ligne 1043", ctx(1043, "MANAGER", "manager")], ["collaborateur 1047", ctx(1047, "COLLABORATEUR", "collaborateur")], ["RH en vue manager", ctx(1091, "RH_ADMIN", "manager")], ["RH en vue collaborateur", ctx(1091, "RH_ADMIN", "collaborateur")]] as const)
    it(`${nom} : refus`, async () => { expect(await suiviCampagne(c, campagne)).toEqual({ statut: "refuse" }); });
  it("identifiant invalide, inexistant, injection : refus neutre", async () => {
    const rh = ctx(1091, "RH_ADMIN", "rh");
    for (const id of ["pas-un-id", "00000000-0000-0000-0000-000000000000", "' or 1=1 --", null, 42]) expect(await suiviCampagne(rh, id)).toEqual({ statut: "refuse" });
  });
});
