// @vitest-environment node
/** E-08 (RG-ENT-64) : récapitulatif PDF « Préparer mes entretiens » : seulement les entretiens ouverts de l'évaluateur ; jamais de potentiel ; refus hors vue de gestion (PGlite). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { donneesPreparation, genererPdfPreparation } from "@/lib/entretiens/pdf";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
let evaluateur: number;

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  await db.query("select ent_charger_demo($1::jsonb)", [JSON.stringify(await evaluateurs(db))]);
  evaluateur = (await q("select id_evaluateur from entretiens where statut in ('brouillon','en_cours') limit 1"))[0].id_evaluateur as number;
}, 60000);
afterAll(async () => { await db.close(); });

const texte = (pdf: Uint8Array) => Buffer.from(pdf).toString("latin1");

describe("Préparer mes entretiens (RG-ENT-64)", () => {
  it("l'évaluateur obtient ses entretiens ouverts ; le PDF est valide et sans potentiel ni 9-box", async () => {
    const r = await donneesPreparation(ctx(evaluateur, "MANAGER", "manager"));
    expect(r.statut).toBe("ok");
    if (r.statut !== "ok") return;
    expect(r.fiches.length).toBeGreaterThan(0);
    expect(r.fiches.every((f) => f.role === "evaluateur" && ["brouillon", "en_cours", "soumis"].includes(f.statut))).toBe(true);
    const pdf = genererPdfPreparation(r.fiches, new Date("2026-12-14T20:00:00Z"));
    const t = texte(pdf);
    expect(t.startsWith("%PDF-1.4")).toBe(true);
    expect(t).toContain("Pr\xE9parer mes entretiens");
    expect(t.toLowerCase()).not.toContain("potentiel");
    expect(t.toLowerCase()).not.toContain("9-box");
    // RG-ENT-64 révisée : une page de synthèse + une page par entretien ; objectifs, points à aborder et notes
    expect((t.match(/\/Type \/Page /g) ?? []).length).toBeGreaterThanOrEqual(r.fiches.length + 1);
    expect(t).toContain("Points \xE0 aborder");
    expect(t).toContain("Mes notes et d\xE9cisions");
    expect(t).not.toContain("(? ");   // plus de puce illisible
    if (process.env.PDF_SORTIE) (await import("node:fs")).writeFileSync(process.env.PDF_SORTIE, pdf);
  });
  it("refus en vue Collaborateur ; PDF vide lisible sans entretien", async () => {
    expect((await donneesPreparation(ctx(evaluateur, "MANAGER", "collaborateur"))).statut).toBe("refuse");
    expect(texte(genererPdfPreparation([], new Date()))).toContain("Aucun entretien");
  });
});
