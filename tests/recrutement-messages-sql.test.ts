/** Lot L (RG-REC-66) : la file des messages au candidat se remplit seule ; aucun envoi, aucune donnée personnelle dans la file. Base réelle PGlite. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const OFFRE = "00000000-0000-4000-8000-0000000f7001";
const N1 = 90701;
const PUB = "00000000-0000-4000-8000-0000000c7001";
const INT = "00000000-0000-4000-8000-0000000c7002";

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await db.query(`insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat,
    code_service, intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, profil_acces, id_manager)
    values ($1,'MANAGERMSG','Test','managermsg@exemple.test','1980-01-01','2010-01-01','CDI','IT','Poste','Cadre','Cadre',4000,1,'MANAGER',null)`, [N1]);
  await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication)
    values ($1, 'Poste msg', 'IT', 'CDI', 'Cadre', 'Description', $2, 'publiee', current_date - 3)`, [OFFRE, N1]);
  // candidature publique (avec information RGPD) et candidature saisie par le RH
  await db.query(`insert into public.candidatures (id, offre_id, nom, prenom, email, source, date_candidature, colonne, cv_type, cv_chemin, info_rgpd_le)
    values ($1, $2, 'Public', 'Ana', 'ana.public@exemple.test', 'Autre', current_date, 'Nouveau', 'pdf', 'cv/msg.pdf', now())`, [PUB, OFFRE]);
  await db.query(`insert into public.candidatures (id, offre_id, nom, prenom, email, source, date_candidature, colonne)
    values ($1, $2, 'Saisie', 'Luc', 'luc.saisie@exemple.test', 'Autre', current_date, 'Nouveau')`, [INT, OFFRE]);
});
afterAll(async () => { await db.close(); });

describe("RG-REC-66 : file des messages au candidat", () => {
  it("une candidature publique met un accusé en attente", async () => {
    const r = await q("select type, statut from public.messages_candidat where candidature_id = $1", [PUB]);
    expect(r).toEqual([{ type: "accuse", statut: "en_attente" }]);
  });
  it("une candidature saisie par le RH n'a pas d'accusé automatique", async () => {
    expect(await q("select id from public.messages_candidat where candidature_id = $1", [INT])).toEqual([]);
  });
  it("passer en « Refusé » met un refus poli en attente, une seule fois", async () => {
    await db.query("update public.candidatures set colonne = 'Refusé', motif_refus = 'Autre', refuse_le = now() where id = $1", [PUB]);
    await db.query("update public.candidatures set motif_refus = 'Autre' where id = $1", [PUB]);
    const r = await q("select type from public.messages_candidat where candidature_id = $1 and type = 'refus'", [PUB]);
    expect(r.length).toBe(1);
  });
  it("la file ne contient aucune donnée personnelle (ni nom, ni e-mail)", async () => {
    const r = await q("select * from public.messages_candidat");
    expect(JSON.stringify(r)).not.toMatch(/@|Public|Ana/);
  });
  it("la file n'est accessible qu'à la clé de service", async () => {
    const d = await q("select has_table_privilege('authenticated', 'public.messages_candidat', 'select') as a");
    expect(d[0].a).toBe(false);
  });
});
