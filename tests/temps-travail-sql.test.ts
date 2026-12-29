/**
 * RG-GTA-204, 207 : fonction SQL enregistrer_temps_travail sur une vraie base embarquée (PGlite) : le régime et le crédit de RTT changent ensemble.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await db.query(
    `insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
     values (1001,'N','P','1001@x.fr','1990-01-01','2020-01-01','CDI','RH','x','Employé N3','Employé',2000,1,10,4,null,'COLLABORATEUR')`);
}, 120_000);
afterAll(async () => { await db.close(); });

const enreg = (regime: string, heures: number | null, jours: number | null, credit: number | null) =>
  db.query(`select enregistrer_temps_travail(1001,$1,'2027-01-04',$2,null,null,$3,false,false,$4,1000,'RH') as r`, [regime, heures, jours, credit]);

describe("enregistrer_temps_travail", () => {
  it("régime horaire à 39 h : ligne enregistrée et 24 j de RTT ajoutés au solde du fichier (4 → 28)", async () => {
    const r = ((await enreg("horaire", 39, null, 24)).rows[0] as { r: { ok: boolean; rtt_credites: number } }).r;
    expect(r.ok).toBe(true);
    expect(r.rtt_credites).toBe(24);
    expect(Number((await q("select solde_rtt s from collaborateurs where id_collaborateur=1001"))[0].s)).toBe(28);
    expect((await q("select regime, heures_hebdo from temps_travail where id_collaborateur=1001"))[0]).toMatchObject({ regime: "horaire" });
  });
  it("le forfait jours ne crédite jamais de RTT, même si un crédit est demandé", async () => {
    const r = ((await enreg("forfait_jours", null, 218, 10)).rows[0] as { r: { rtt_credites: number } }).r;
    expect(r.rtt_credites).toBe(0);
    expect(Number((await q("select solde_rtt s from collaborateurs where id_collaborateur=1001"))[0].s)).toBe(28);
  });
  it("personne inconnue : refus sans écriture", async () => {
    const r = ((await db.query(`select enregistrer_temps_travail(9999,'horaire','2027-01-04',35,null,null,null,false,false,0,1000,'RH') as r`)).rows[0] as { r: { ok: boolean } }).r;
    expect(r.ok).toBe(false);
  });
  it("un horaire sans durée est refusé par la base", async () => {
    await expect(enreg("horaire", null, null, 0)).rejects.toThrow();
  });
});
