/**
 * D-244 (M5) : demande de recrutement du manager : fonctions SQL jouées sur PGlite avec toutes les migrations.
 * RG-REC-DEM-01 (décision unique), RG-REC-DEM-02 (motif de refus obligatoire), RG-REC-DEM-03 (seul le manager auteur annule).
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const fn = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
    values (1002,'N','P','1002@x.fr','1990-01-01','2020-01-01','CDI','IT','x','x','Cadre',3000,1,1,1,null,'MANAGER')`);
}, 120000);
afterAll(async () => { await db.close(); });

const V = { intitule: "Développeur web", code_service: "IT", nb_postes: 2, type_contrat: "CDI", justification: "Charge accrue sur le projet de refonte." };
const creer = async () => (await fn("select rec_demande_creer(1002, 'Manager', $1::jsonb) as r", [JSON.stringify(V)])).id as string;

describe("D-244 demande de recrutement", () => {
  it("RG-REC-DEM-01 : une demande acceptée ne peut plus être décidée", async () => {
    const id = await creer();
    expect((await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id])).ok).toBe(true);
    expect((await fn("select rec_demande_decider($1, 'refusee', 'Budget', 1091, 'RH') as r", [id])).code).toBe("REC_DEMANDE_TRAITEE");
  });
  it("D-249 : accepter crée l'offre en brouillon avec les infos du manager, créée par le RH, sans recopier la justification", async () => {
    const id = await creer();
    const r = await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id]);
    expect(r.ok).toBe(true);
    const o = (await db.query("select intitule, code_service, type_contrat, id_manager, statut, cree_par, description, profil_recherche from offres_emploi where id=$1", [r.offre_id])).rows[0];
    expect(o).toMatchObject({ intitule: "Développeur web", code_service: "IT", type_contrat: "CDI", id_manager: 1002, statut: "brouillon", cree_par: 1091, description: null, profil_recherche: null });
    expect(((await db.query("select offre_id from demandes_recrutement where id=$1", [id])).rows[0] as { offre_id: string }).offre_id).toBe(r.offre_id);
  });
  it("D-249 : un refus ne crée aucune offre", async () => {
    const id = await creer();
    const avant = Number(((await db.query("select count(*) n from offres_emploi")).rows[0] as { n: string }).n);
    expect((await fn("select rec_demande_decider($1, 'refusee', 'Pas de budget', 1091, 'RH') as r", [id])).ok).toBe(true);
    expect(Number(((await db.query("select count(*) n from offres_emploi")).rows[0] as { n: string }).n)).toBe(avant);
  });
  it("RG-REC-DEM-02 : le refus exige un motif", async () => {
    const id = await creer();
    expect((await fn("select rec_demande_decider($1, 'refusee', '', 1091, 'RH') as r", [id])).code).toBe("REC_MOTIF_DEMANDE");
    expect((await fn("select rec_demande_decider($1, 'refusee', 'Pas de budget', 1091, 'RH') as r", [id])).ok).toBe(true);
  });
  it("RG-REC-DEM-03 : seul le manager auteur peut annuler, tant que la demande est en attente", async () => {
    const id = await creer();
    expect((await fn("select rec_demande_annuler($1, 9999, 'X') as r", [id])).code).toBe("REC_INTROUVABLE");
    expect((await fn("select rec_demande_annuler($1, 1002, 'Manager') as r", [id])).ok).toBe(true);
    expect((await fn("select rec_demande_annuler($1, 1002, 'Manager') as r", [id])).code).toBe("REC_DEMANDE_TRAITEE");
  });
  it("refuse une justification trop courte (contrainte de la base)", async () => {
    await expect(fn("select rec_demande_creer(1002, 'M', $1::jsonb) as r", [JSON.stringify({ ...V, justification: "court" })])).rejects.toThrow();
  });
  it("RLS fermée sur la table", async () => {
    const r = await db.query("select relrowsecurity from pg_class where relname = 'demandes_recrutement'");
    expect((r.rows[0] as { relrowsecurity: boolean }).relrowsecurity).toBe(true);
  });

  it("D-252 : relier une demande acceptée sans offre à une offre existante ; une offre ne sert qu'une fois ; refus si déjà reliée ou non acceptée", async () => {
    const id = await creer();
    expect((await fn("select rec_demande_relier($1, gen_random_uuid(), 1091, 'RH') as r", [id])).code).toBe("REC_DEMANDE_DEJA_RELIEE"); // pas encore acceptée
    await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id]);
    // simule une demande acceptée avant D-249 : aucune offre reliée
    const id2 = await creer();
    await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id2]);
    await db.query("update demandes_recrutement set offre_id = null where id = $1", [id2]);
    const offre = (await db.query("insert into offres_emploi (intitule, code_service, type_contrat, id_manager, cree_par) values ('Offre manuelle','IT','CDI',1002,1091) returning id")).rows[0] as { id: string };
    const ok = await fn("select rec_demande_relier($1, $2, 1091, 'RH') as r", [id2, offre.id]);
    expect(ok.ok).toBe(true);
    expect((await db.query("select offre_id from demandes_recrutement where id=$1", [id2])).rows[0]).toMatchObject({ offre_id: offre.id });
    expect((await fn("select rec_demande_relier($1, $2, 1091, 'RH') as r", [id2, offre.id])).code).toBe("REC_DEMANDE_DEJA_RELIEE");
    const id3 = await creer();
    await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id3]);
    await db.query("update demandes_recrutement set offre_id = null where id = $1", [id3]);
    expect((await fn("select rec_demande_relier($1, $2, 1091, 'RH') as r", [id3, offre.id])).code).toBe("REC_OFFRE_NON_RELIABLE"); // offre déjà prise
  });
});
