// @vitest-environment node
// E-01a, RG-ENT-33 à 38 : fonctions SQL des modèles (PGlite).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { baseEntretiens } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const j = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as { ok: boolean; code?: string; id?: string; valeur?: string; entretiens?: number };

beforeAll(async () => { db = await baseEntretiens(); }, 60000);
afterAll(async () => { await db.close(); });

describe("Modèles de départ", () => {
  it("10 modèles annuels actifs (9 services + Générique), chacun avec compétences et objectifs types", async () => {
    const r = await q("select famille, (select count(*)::int from modele_competences c where c.modele_id = m.id) nc, (select count(*)::int from modele_objectifs o where o.modele_id = m.id) no from modeles_formulaire m where actif and type_campagne = 'annuel' order by famille");
    expect(r.map((x) => x.famille)).toEqual(["ACHAT", "COMPTA", "DIR", "GENERIQUE", "IT", "JUR", "LOG", "MKT", "RH", "VENTES"]);
    for (const x of r) { expect(x.nc).toBeGreaterThanOrEqual(3); expect(x.no).toBe(3); }
  });
});

describe("Écriture des modèles (RG-ENT-33, 34, 38)", () => {
  const v = (nom: string, extra: object = {}) => JSON.stringify({ nom, famille: "IT", type_campagne: "annuel", competences: ["Maîtrise Linux"], objectifs: [{ intitule: "Disponibilité", indicateur: "99 %" }], ...extra });
  it("seul un RH_ADMIN écrit : 1002 et 1004 sont refusés, rien n'est créé", async () => {
    for (const id of [1002, 1004]) expect((await j("select ent_modele_enregistrer(null, $1::jsonb, $2, 'x') as r", [v("Intrus"), id])).code).toBe("ENT_RESERVE_RH");
    expect(await q("select 1 from modeles_formulaire where nom = 'Intrus'")).toEqual([]);
  });
  it("création, nom en double refusé, modification, journal", async () => {
    const c = await j("select ent_modele_enregistrer(null, $1::jsonb, 1091, 'RH 1091') as r", [v("IT réseau")]);
    expect(c.ok).toBe(true);
    expect((await j("select ent_modele_enregistrer(null, $1::jsonb, 1091, 'RH 1091') as r", [v("it RÉSEAU")])).code).toBe("ENT_MODELE_NOM_PRIS");
    expect((await j("select ent_modele_enregistrer($1, $2::jsonb, 1091, 'RH 1091') as r", [c.id, v("IT réseau", { competences: ["A", "B"] })])).ok).toBe(true);
    expect((await q("select count(*)::int n from modele_competences where modele_id = $1", [c.id]))[0].n).toBe(2);
    expect((await q("select evenement from journal_entretiens where detail = $1 order by id", ["modele " + c.id])).map((x) => x.evenement)).toEqual(["modele_cree", "modele_modifie"]);
  });
  it("limites : 9 compétences, 13 objectifs, famille ou type inconnus", async () => {
    expect((await j("select ent_modele_enregistrer(null, $1::jsonb, 1091, 'x') as r", [v("L1", { competences: Array(9).fill("c") })])).code).toBe("ENT_MODELE_COMPETENCES");
    expect((await j("select ent_modele_enregistrer(null, $1::jsonb, 1091, 'x') as r", [v("L2", { objectifs: Array(13).fill({ intitule: "o" }) })])).code).toBe("ENT_MODELE_OBJECTIFS");
    expect((await j("select ent_modele_enregistrer(null, $1::jsonb, 1091, 'x') as r", [v("L3", { famille: "PIRATE" })])).code).toBe("ENT_MODELE_FAMILLE");
    expect((await j("select ent_modele_enregistrer(null, $1::jsonb, 1091, 'x') as r", [v("L4", { type_campagne: "autre" })])).code).toBe("ENT_TYPE");
  });
  it("duplication : copie inactive « (copie) », puis « (copie 2) »", async () => {
    const m = (await q("select id from modeles_formulaire where nom = 'Modèle IT'"))[0].id;
    const d1 = await j("select ent_modele_dupliquer($1, 1091, 'x') as r", [m]);
    const d2 = await j("select ent_modele_dupliquer($1, 1091, 'x') as r", [m]);
    expect((await q("select nom, actif from modeles_formulaire where id = $1", [d1.id]))[0]).toEqual({ nom: "Modèle IT (copie)", actif: false });
    expect((await q("select nom from modeles_formulaire where id = $1", [d2.id]))[0].nom).toBe("Modèle IT (copie 2)");
    expect((await q("select count(*)::int n from modele_objectifs where modele_id = $1", [d1.id]))[0].n).toBe(3);
  });
});

describe("Lancement avec modèles (RG-ENT-34, 35, 36, 37)", () => {
  it("copie figée des compétences métier (sans doublon) et des objectifs types ; le modèle devient non modifiable", async () => {
    const camp = await j("select ent_creer_campagne($1::jsonb, 1091, 'RH 1091') as r", [JSON.stringify({ nom: "Annuel IT 2027", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "IT" })]);
    expect(camp.ok).toBe(true);
    const modeles = Object.fromEntries((await q("select famille, id from modeles_formulaire where actif and type_campagne = 'annuel' and nom like 'Modèle %'")).map((x) => [x.famille, x.id]));
    const evals = Object.fromEntries((await q("select id_collaborateur i from collaborateurs where code_service = 'IT' and date_fin_contrat is null")).map((x) => [String(x.i), 1091]));
    const r = await j("select ent_lancer_avec_modeles($1, $2::jsonb, $3::jsonb, 1091, 'RH 1091') as r", [camp.id, JSON.stringify(evals), JSON.stringify(modeles)]);
    expect(r.ok).toBe(true);
    const e = (await q("select id from entretiens where campagne_id = $1 limit 1", [camp.id]))[0].id;
    expect((await q("select count(*)::int n from entretien_objectifs_types where entretien_id = $1", [e]))[0].n).toBe(3);
    const comp = (await q("select lower(competence) c from entretien_competences where entretien_id = $1", [e])).map((x) => x.c as string);
    expect(new Set(comp).size).toBe(comp.length);
    expect(comp).toContain("maîtrise technique");
    const mIT = modeles.IT as string;
    expect((await j("select ent_modele_enregistrer($1, $2::jsonb, 1091, 'x') as r", [mIT, JSON.stringify({ nom: "Modèle IT", famille: "IT", type_campagne: "annuel", competences: [], objectifs: [] })])).code).toBe("ENT_MODELE_UTILISE");
    expect((await q("select count(*)::int n from campagne_modeles where campagne_id = $1", [camp.id]))[0].n).toBe(1);
  });
  it("famille sans modèle actif et Générique absent : lancement refusé avec le nom de la famille", async () => {
    const camp = await j("select ent_creer_campagne($1::jsonb, 1091, 'x') as r", [JSON.stringify({ nom: "Annuel LOG 2027", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "service", population_valeur: "LOG" })]);
    const evals = Object.fromEntries((await q("select id_collaborateur i from collaborateurs where code_service = 'LOG'")).map((x) => [String(x.i), 1091]));
    const r = await j("select ent_lancer_avec_modeles($1, $2::jsonb, '{}'::jsonb, 1091, 'x') as r", [camp.id, JSON.stringify(evals)]);
    expect(r).toMatchObject({ ok: false, code: "ENT_MODELE_MANQUANT", valeur: "LOG" });
    expect((await q("select statut from campagnes_entretien where id = $1", [camp.id]))[0].statut).not.toBe("lancee");
  });
});

describe("Correction du modèle Logistique (migration 90, D-432)", () => {
  it("ancien objectif « Accidents du travail » remplacé ; idempotent ; aucun modèle ne le porte plus", async () => {
    const sql = readFileSync(path.resolve(__dirname, "..", "supabase", "migrations", "20261214000090_entretiens_modele_log.sql"), "utf8");
    expect((await q("select count(*)::int n from modele_objectifs where intitule = 'Accidents du travail'"))[0].n).toBe(0);
    await db.exec("update modele_objectifs set intitule = 'Accidents du travail', indicateur = 'Nombre' where intitule = 'Situations dangereuses remontées et traitées'");
    await db.exec(sql); await db.exec(sql);
    expect((await q("select count(*)::int n from modele_objectifs where intitule = 'Accidents du travail'"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from modele_objectifs where intitule = 'Situations dangereuses remontées et traitées'"))[0].n).toBe(1);
  });
});
