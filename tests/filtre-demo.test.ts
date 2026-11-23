// @vitest-environment node
/**
 * Données de démonstration des filtres (D-111, RG-REC-41) : compétences de Julie ROUSSEAU et candidat fictif Samir TEST, sans migration, rejouables.
 * Le script de pré-chargement appelle completerDemoFiltres ; ici contre la vraie base PGlite après rec_charger_demo.
 */
import type { PGlite } from "@electric-sql/pglite";
import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { COMPETENCES_JULIE, completerDemoFiltres } from "@/lib/recrutement/demo-filtres";
import { rechercherCandidatures } from "@/lib/recrutement/filtre-candidatures";
import { libelleSensible } from "@/lib/recrutement/mots";

let db: PGlite;

/** Faux client minimal (select / eq / update / insert) adossé à la base : exécute les mêmes requêtes que le vrai client. */
function client(base: PGlite) {
  const lit = (v: unknown) => (Array.isArray(v) ? `{${v.map((x) => `"${String(x).replace(/(["\\])/g, "\\$1")}"`).join(",")}}` : v);
  const from = (table: string) => ({
    select: (cols: string) => ({
      eq: async (c: string, v: unknown) => {
        try { return { data: (await base.query(`select ${cols} from public.${table} where ${c} = $1`, [v])).rows, error: null }; } catch (e) { return { data: null, error: e }; }
      },
    }),
    update: (o: Record<string, unknown>) => ({
      eq: async (c: string, v: unknown) => {
        try {
          const k = Object.keys(o);
          await base.query(`update public.${table} set ${k.map((x, i) => `${x} = $${i + 1}`).join(", ")} where ${c} = $${k.length + 1}`, [...k.map((x) => lit(o[x])), v]);
          return { error: null };
        } catch (e) { return { error: e }; }
      },
    }),
    insert: (o: Record<string, unknown>) => {
      const k = Object.keys(o);
      const exec = async () => {
        try { return { rows: (await base.query(`insert into public.${table} (${k.join(", ")}) values (${k.map((_, i) => `$${i + 1}`).join(", ")}) returning *`, k.map((x) => lit(o[x])))).rows, error: null }; }
        catch (e) { return { rows: null, error: e }; }
      };
      return {
        select: () => ({ single: async () => { const r = await exec(); return { data: r.rows?.[0] ?? null, error: r.error }; } }),
        then: (ok: (v: unknown) => unknown) => exec().then((r) => ok({ error: r.error })),
      };
    },
  });
  return { from } as unknown as SupabaseClient;
}

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  expect(((await q(db, "select rec_charger_demo() r"))[0].r as { ok: boolean }).ok).toBe(true);
}, 90000);
afterAll(async () => { await db.close(); });

describe("D-111 : démonstration des filtres sans migration", () => {
  it("Julie ROUSSEAU reçoit Microsoft Excel, Paie, Négociation ; Samir TEST est créé sur « Gestionnaire paie » (manager 1094, publiée le 04/01/2027)", async () => {
    const r = await completerDemoFiltres(client(db));
    expect(r).toEqual({ julie: "mise_a_jour", samir: "cree" });
    expect((await q(db, "select competences from candidatures where email='julie.rousseau@example.org'"))[0].competences).toEqual(COMPETENCES_JULIE);
    const o = (await q(db, "select id_manager, statut, date_publication::text d from offres_emploi where intitule='Gestionnaire paie'"))[0];
    expect(o).toMatchObject({ id_manager: 1094, statut: "publiee", d: "2027-01-04" });
    const s = (await q(db, "select nom, prenom, source, date_candidature::text d, colonne, competences, email from candidatures where nom='TEST'"))[0];
    expect(s).toMatchObject({ prenom: "Samir", source: "Autre", d: "2027-01-05", colonne: "Nouveau", competences: ["Paie", "Excel"], email: "samir.test@example.org" });
  });
  it("rejouable : deuxième passage sans aucun changement (aucun doublon, compétences modifiées par l'équipe jamais écrasées)", async () => {
    await db.query("update candidatures set competences=array['Microsoft Excel','Paie','Négociation','Autre'] where email='julie.rousseau@example.org'");
    expect(await completerDemoFiltres(client(db))).toEqual({ julie: "deja", samir: "deja" });
    expect((await q(db, "select count(*)::int n from candidatures where email='samir.test@example.org'"))[0].n).toBe(1);
    expect((await q(db, "select count(*)::int n from offres_emploi where intitule='Gestionnaire paie'"))[0].n).toBe(1);
    expect((await q(db, "select competences from candidatures where email='julie.rousseau@example.org'"))[0].competences).toEqual(["Microsoft Excel", "Paie", "Négociation", "Autre"]);
  });
  it("1002 ne voit pas Samir TEST ; 1094 le voit ; « excel » trouve Julie et Samir ; aucun mot sensible dans les compétences de démonstration (RG-FIL-16 point 11 f)", async () => {
    const JOUR = "2027-01-06";
    await db.query("truncate limites_debit");
    const noms = async (c: ReturnType<typeof ctxRec>, mots: string[]) => { const r = await rechercherCandidatures(c, { mots }); return r.statut === "ok" ? r.liste.lignes.map((l) => l.nom) : r; };
    expect(await noms(ctxRec(1002, "MANAGER", "manager", JOUR), ["paie"])).not.toContain("TEST");
    expect(await noms(ctxRec(1094, "MANAGER", "manager", JOUR), ["paie"])).toEqual(["TEST"]);
    expect(await noms(ctxRec(1091, "RH_ADMIN", "rh", JOUR), ["excel"])).toEqual(expect.arrayContaining(["ROUSSEAU", "TEST"]));
    const toutes = (await q(db, "select unnest(competences) c from candidatures")).map((x) => x.c as string);
    expect(toutes.filter((c) => libelleSensible(c))).toEqual([]);
  });
});
