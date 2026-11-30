/**
 * Migration 20261130000001_analyse_cv sur une vraie base PostgreSQL embarquée (RG-REC-54, 60, 61 ; ACV-07, ACV-M1, M2 ; D-140) :
 * rejouable, table fermée aux utilisateurs connectés, texte enregistré seulement pour le CV ACTUEL, texte supprimé avec le CV ou la carte.
 */
import type { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { nb, offrePubliee, q } from "./aides-vivier";

const MIGRATION = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261130000001_analyse_cv.sql"), "utf8");
let db: PGlite;

beforeAll(async () => { db = await baseEntretiens(); await db.exec(MIGRATION); }, 60000);
afterAll(async () => { await db.close(); });

async function carteAvecCv(email: string, chemin: string | null): Promise<string> {
  const offre = await offrePubliee(db);
  const r = (await q(db, "select rec_creer_candidature($1,'TEST','Samir',$2,null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offre, email]))[0].r as { id: string };
  if (chemin) await db.query("select rec_definir_cv($1,'pdf',$2,'cv.pdf',null,1091,'RH')", [r.id, chemin]);
  return r.id;
}
const enregistrer = (carte: string, chemin: string, lisible = true, texte = "SIRH paie GPEC") =>
  q(db, "select cv_enregistrer_texte($1, null, $2, $3, $4) ok", [carte, chemin, lisible, texte]).then((r) => r[0].ok as boolean);

describe("Migration 20261130000001 : structure et droits", () => {
  it("rejouée deux fois : sans erreur ni changement de données", async () => {
    const carte = await carteAvecCv("rejeu.cv@example.org", "o/rejeu.pdf");
    await enregistrer(carte, "o/rejeu.pdf");
    const avant = await q(db, "select candidature_id, cv_chemin, lisible, texte from cv_textes order by id");
    await db.exec(MIGRATION);
    await db.exec(MIGRATION);
    expect(await q(db, "select candidature_id, cv_chemin, lisible, texte from cv_textes order by id")).toEqual(avant);
    expect((await q(db, "select version from carriere_textes_information order by version")).map((x) => x.version)).toEqual([1, 2, 3, 4]);
  });
  it("ACV-07 : RLS activée, aucune règle, aucun droit de lecture pour anon ni authenticated ; fonction réservée à la clé de service", async () => {
    expect((await q(db, "select relrowsecurity r from pg_class where relname='cv_textes'"))[0].r).toBe(true);
    expect(await q(db, "select policyname from pg_policies where tablename='cv_textes'")).toEqual([]);
    expect((await q(db, "select has_table_privilege('anon','cv_textes','select') a, has_table_privilege('authenticated','cv_textes','select') u"))[0]).toEqual({ a: false, u: false });
    expect((await q(db, `select has_function_privilege('anon', 'cv_enregistrer_texte(uuid,uuid,text,boolean,text)', 'execute') a,
      has_function_privilege('authenticated', 'cv_enregistrer_texte(uuid,uuid,text,boolean,text)', 'execute') u,
      has_function_privilege('service_role', 'cv_enregistrer_texte(uuid,uuid,text,boolean,text)', 'execute') s`))[0]).toEqual({ a: false, u: false, s: true });
  });
});

describe("RG-REC-54 : enregistrement du texte lu", () => {
  it("enregistré pour le CV actuel ; refusé pour un ancien chemin (CV remplacé entre-temps) ou une carte sans CV", async () => {
    const carte = await carteAvecCv("lu.cv@example.org", "o/lu.pdf");
    expect(await enregistrer(carte, "o/ancien.pdf")).toBe(false);
    expect(await enregistrer(carte, "o/lu.pdf")).toBe(true);
    expect(await nb(db, `select count(*) n from cv_textes where candidature_id='${carte}'`)).toBe(1);
    const sansCv = await carteAvecCv("sans.cv@example.org", null);
    expect(await enregistrer(sansCv, "o/x.pdf")).toBe(false);
  });
  it("CV illisible : enregistré sans texte ; texte limité à 50 000 caractères", async () => {
    const carte = await carteAvecCv("illisible.cv@example.org", "o/scan.pdf");
    expect(await enregistrer(carte, "o/scan.pdf", false, "ne doit pas être gardé")).toBe(true);
    expect((await q(db, `select lisible, texte from cv_textes where candidature_id='${carte}'`))[0]).toEqual({ lisible: false, texte: "" });
    expect(await enregistrer(carte, "o/scan.pdf", true, "a".repeat(60000))).toBe(true);
    expect(await nb(db, `select char_length(texte) n from cv_textes where candidature_id='${carte}'`)).toBe(50000);
  });
});

describe("RG-REC-61 : le texte suit le sort du CV, dans la même opération", () => {
  it("CV remplacé → texte de l'ancien fichier supprimé", async () => {
    const carte = await carteAvecCv("remplace.cv@example.org", "o/v1.pdf");
    await enregistrer(carte, "o/v1.pdf");
    await db.query("select rec_definir_cv($1,'pdf','o/v2.pdf','cv2.pdf',null,1091,'RH')", [carte]);
    expect(await nb(db, `select count(*) n from cv_textes where candidature_id='${carte}'`)).toBe(0);
  });
  it("CV remplacé par un lien → texte supprimé", async () => {
    const carte = await carteAvecCv("lien.cv@example.org", "o/l.pdf");
    await enregistrer(carte, "o/l.pdf");
    await db.query("select rec_definir_cv($1,'lien',null,null,'https://example.org/cv',1091,'RH')", [carte]);
    expect(await nb(db, `select count(*) n from cv_textes where candidature_id='${carte}'`)).toBe(0);
  });
});
