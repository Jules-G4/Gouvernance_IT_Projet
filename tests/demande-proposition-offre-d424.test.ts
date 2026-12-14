/**
 * D-424 (RG-REC-DEM-05) : le manager rédige l'offre dans sa demande ; le RH la reprend à l'acceptation.
 * Règles pures + fonctions SQL jouées sur PGlite avec toutes les migrations.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { validerProposition } from "../src/lib/recrutement/demande-proposition-regles";

describe("D-424 règles de la proposition", () => {
  it("RG-REC-DEM-05 : tout est facultatif, une proposition vide vaut « aucune »", () => {
    expect(validerProposition(undefined)).toEqual({ ok: true, v: null });
    expect(validerProposition({ description: " ", profil: "", competences: "", questions: [] })).toEqual({ ok: true, v: null });
  });
  it("RG-REC-DEM-05 : compétences nettoyées, question reprise sans « réponse indispensable »", () => {
    const r = validerProposition({ description: "Poste", profil: "Profil", competences: "SQL, sql, Oracle", questions: [{ libelle: "Dispo ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true, attendue: "Oui" }] });
    expect(r).toEqual({ ok: true, v: { description: "Poste", profil: "Profil", competences: ["SQL", "Oracle"], questions: [{ libelle: "Dispo ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true }] } });
  });
  it("RG-REC-DEM-05 : bornes (2 000 caractères, 5 questions, 2 à 6 réponses)", () => {
    expect(validerProposition({ description: "x".repeat(2001) }).ok).toBe(false);
    expect(validerProposition({ questions: Array(6).fill({ libelle: "Q", genre: "texte" }) }).ok).toBe(false);
    expect(validerProposition({ questions: [{ libelle: "Q", genre: "choix", options: ["seule"] }] }).ok).toBe(false);
  });
});

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const fn = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
const V = { intitule: "Développeur web", code_service: "IT", nb_postes: 1, type_contrat: "CDI", justification: "Charge accrue sur le projet de refonte." };
const PROP = { description: "Développe nos écrans.", profil: "3 ans d'expérience.", competences: ["SQL", "React"], questions: [{ libelle: "Dispo ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true }, { libelle: "Motivation", genre: "texte", options: [], obligatoire: false }] };

describe("D-424 SQL", () => {
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
    for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
    await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
      values (1002,'N','P','1002@x.fr','1990-01-01','2020-01-01','CDI','IT','x','x','Cadre',3000,1,1,1,null,'MANAGER')`);
  }, 120000);
  afterAll(async () => { await db.close(); });
  const creer = async () => (await fn("select rec_demande_creer(1002, 'Manager', $1::jsonb) as r", [JSON.stringify(V)])).id as string;

  it("RG-REC-DEM-05 : l'acceptation crée l'offre avec description, profil, compétences et questions du manager", async () => {
    const id = await creer();
    expect((await fn("select rec_demande_proposer($1, 1002, $2::jsonb) as r", [id, JSON.stringify(PROP)])).ok).toBe(true);
    const r = await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id]);
    const o = (await db.query("select description, profil_recherche, competences, statut from offres_emploi where id=$1", [r.offre_id])).rows[0];
    expect(o).toMatchObject({ description: "Développe nos écrans.", profil_recherche: "3 ans d'expérience.", competences: ["SQL", "React"], statut: "brouillon" });
    const q = (await db.query("select rang, libelle, genre, options, obligatoire from offre_questions where offre_id=$1 order by rang", [r.offre_id])).rows;
    expect(q).toHaveLength(2);
    expect(q[0]).toMatchObject({ rang: 1, libelle: "Dispo ?", genre: "choix", options: ["Oui", "Non"], obligatoire: true });
  });
  it("RG-REC-DEM-05 : seul le manager auteur propose, tant que la demande est en attente", async () => {
    const id = await creer();
    expect((await fn("select rec_demande_proposer($1, 9999, $2::jsonb) as r", [id, JSON.stringify(PROP)])).code).toBe("REC_INTROUVABLE");
    await fn("select rec_demande_decider($1, 'refusee', 'Budget', 1091, 'RH') as r", [id]);
    expect((await fn("select rec_demande_proposer($1, 1002, $2::jsonb) as r", [id, JSON.stringify(PROP)])).code).toBe("REC_DEMANDE_TRAITEE");
  });
  it("RG-REC-DEM-05 : fonctions réservées au service_role", async () => {
    const r = await db.query("select has_function_privilege('authenticated','rec_demande_proposer(uuid,integer,jsonb)','execute') a");
    expect((r.rows[0] as { a: boolean }).a).toBe(false);
  });
});
