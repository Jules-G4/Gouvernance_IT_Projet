// @vitest-environment node
/** D-343 : récaps « Beaucoup de demandes sur… » : calcul pur (libellés, seuil 5, codes ignorés) et migration 41 sur PGlite. */
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { composerRecap, libelleCode } from "@/lib/assistant/recap";

describe("composerRecap (D-343)", () => {
  it("libellé = question type du catalogue ; codes techniques et petites phrases ignorés", () => {
    expect(libelleCode("CONGES_SOLDE")).toBe("Combien de jours de congés me reste-t-il ?");
    expect(libelleCode("FICHE_04")).toBe("Où valider les demandes de mon équipe ?");
    expect(libelleCode("INCONNUE")).toBe("Questions que Jules n'a pas comprises");
    for (const c of ["LIMITE", "TEXTE_INVALIDE", "FIL_RESTAURE", "J-CONV-03", "INVENTE"]) expect(libelleCode(c), c).toBeNull();
  });
  it("seuil 5, tri par volume, 5 lignes au plus, une suggestion par ligne", () => {
    const r = composerRecap([
      { code: "CONGES_SOLDE", nb: 12 }, { code: "INCONNUE", nb: 30 }, { code: "FICHE_04", nb: 4 }, { code: "LIMITE", nb: 99 },
      { code: "PROBLEMES", nb: 6 }, { code: "AIDE", nb: 7 }, { code: "SUJET_INTERDIT", nb: 5 }, { code: "ABSENCES_A_VALIDER", nb: 8 },
    ]);
    expect(r.map((x) => [x.code, x.nb])).toEqual([["INCONNUE", 30], ["CONGES_SOLDE", 12], ["ABSENCES_A_VALIDER", 8], ["AIDE", 7], ["PROBLEMES", 6]]);
    expect(r[0].suggestion).toBe("Ajouter de nouvelles formulations ou fiches à Jules.");
    expect(r[1].suggestion).toContain("fiche pratique");
  });
});

describe("Migration 41 jules_journal (D-343)", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec("create role anon; create role authenticated; create role service_role;");
    await db.exec(readFileSync("supabase/migrations/20261206000041_jules_journal.sql", "utf8"));
  }, 60000);
  afterAll(async () => { await db.close(); });
  const noter = (code: string, n: number) => Promise.all(Array.from({ length: n }, () => db.query("select public.jules_noter($1, 'COLLABORATEUR', 'collaborateur', 'ok')", [code])));

  it("récap : seuil 5 sur la période, ancien hors période ignoré", async () => {
    await noter("CONGES_SOLDE", 6);
    await noter("PROBLEMES", 4);
    await noter("AIDE", 5);
    await db.exec("update jules_journal set le = now() - interval '10 days' where code = 'AIDE'");
    const r = (await db.query<{ code: string; nb: string | number }>("select * from public.jules_recap(7)")).rows.map((x) => [x.code, Number(x.nb)]);
    expect(r).toEqual([["CONGES_SOLDE", 6]]);
  });
  it("valeurs hors liste refusées par la table (rôle, résultat)", async () => {
    await expect(db.query("select public.jules_noter('X', 'ADMIN', 'rh', 'ok')")).rejects.toThrow();
    await expect(db.query("select public.jules_noter('X', 'MANAGER', 'manager', 'texte libre')")).rejects.toThrow();
  });
});
