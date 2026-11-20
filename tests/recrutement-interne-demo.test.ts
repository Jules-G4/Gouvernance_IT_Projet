// @vitest-environment node
/** Données de démonstration de la candidature interne (D-114) : jouées sur la vraie base embarquée, idempotentes, mêmes contrôles que l'écran. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import { completerDemoInterne, MESSAGE_DEMO_INTERNE } from "@/lib/recrutement/demo-interne";

let db: PGlite;
beforeAll(async () => { db = await baseEntretiens(); brancherClient(db); }, 60000);
afterAll(async () => { await db.close(); });

describe("Démonstration de la candidature interne", () => {
  it("sans l'offre « Gestionnaire paie » : rien n'est créé", async () => {
    expect(await completerDemoInterne((globalThis as unknown as { __client: never }).__client)).toBe("impossible");
  });
  it("1004 postule à « Gestionnaire paie » (source Interne, Nouveau, message fictif) ; un second passage ne duplique rien", async () => {
    await offrePubliee(db, { intitule: "Gestionnaire paie", id_manager: "1094" });
    const client = (globalThis as unknown as { __client: never }).__client;
    expect(await completerDemoInterne(client)).toBe("cree");
    expect(await completerDemoInterne(client)).toBe("deja");
    const c = (await q(db, "select source, colonne, collaborateur_id, message_interne from candidatures where collaborateur_id=1004"))[0];
    expect(c).toEqual({ source: "Interne", colonne: "Nouveau", collaborateur_id: 1004, message_interne: MESSAGE_DEMO_INTERNE });
    expect(await nb(db, "select count(*) n from candidatures where source='Interne'")).toBe(1);
  });
});
