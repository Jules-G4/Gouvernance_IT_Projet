/** Recrutement, lot C (RG-REC-56) : conservation de 24 mois après refus, puis anonymisation. Base réelle PGlite. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []): Promise<Record<string, unknown>> =>
  ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
const OFFRE = "00000000-0000-4000-8000-0000000f3001";
const N1 = 90301;
const RH = 90302;
const id = (n: number) => `00000000-0000-4000-8000-0000000c3${String(n).padStart(3, "0")}`;
const AUJOURDHUI = new Date().toISOString().slice(0, 10);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  const coll = (c: number, nom: string, profil: string) => db.query(`insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat,
      code_service, intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, profil_acces, id_manager)
      values ($1,$2,'Test',$3,'1980-01-01','2010-01-01','CDI','RH','Poste','Cadre','Cadre',4000,1,$4,null)`, [c, nom, `${nom.toLowerCase()}${c}@exemple.test`, profil]);
  await coll(N1, "N1PURGE", "MANAGER");
  await coll(RH, "RHPURGE", "RH_ADMIN");
  await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication)
    values ($1, 'Poste purge', 'IT', 'CDI', 'Cadre', 'Description', $2, 'publiee', current_date - 400)`, [OFFRE, N1]);
  const cand = (n: number, nom: string) => db.query(`insert into public.candidatures (id, offre_id, nom, prenom, email, telephone, source, date_candidature, competences, colonne, cv_type, cv_chemin, cv_nom)
    values ($1, $2, $3, 'Prenom', $4, '0601020304', 'Autre', current_date - 400, '{SIRH}', 'Présélectionné', 'pdf', $5, 'cv.pdf')`,
    [id(n), OFFRE, nom, `${nom.toLowerCase()}@exemple.test`, `cv/${n}.pdf`]);
  await cand(1, "ANCIEN");   // refusée il y a 25 mois, avec CV et une note
  await cand(2, "RECENT");   // refusée il y a 1 mois
  await cand(3, "ENCOURS");  // toujours en « Présélectionné »
  await db.query("select rec_ajouter_note($1, null, 'Note de test sur ANCIEN', $2, 'RH')", [id(1), RH]).catch(async () => {
    await db.query(`insert into public.notes_candidature (candidature_id, texte, auteur_id, auteur_libelle) values ($1, 'Note de test', $2, 'RH')`, [id(1), RH]);
  });
  await db.query("update public.candidatures set colonne = 'Refusé', motif_refus = 'Autre', refuse_le = now() - interval '25 months' where id = $1", [id(1)]);
  await db.query("update public.candidatures set colonne = 'Refusé', motif_refus = 'Autre', refuse_le = now() - interval '1 month' where id = $1", [id(2)]);
  // trace de parcours, comme le fait le vrai flux (historique immuable, sans donnée de personne)
  await db.query("insert into public.historique_candidature (candidature_id, evenement, colonne_depart, colonne_arrivee, auteur_id, auteur_libelle, motif) values ($1, 'refus', 'Présélectionné', 'Refusé', $2, 'RH', 'Autre')", [id(1), RH]);
});
afterAll(async () => { await db.close(); });

describe("RG-REC-56 : date de fin de conservation", () => {
  it("le refus fixe seul la date : 24 mois après le refus", async () => {
    const r = await q("select fin_conservation, refuse_le from public.candidatures where id = $1", [id(1)]);
    const fin = new Date(String(r[0].fin_conservation)).getTime();
    const refus = new Date(String(r[0].refuse_le)).getTime();
    const attendu = new Date(refus); attendu.setMonth(attendu.getMonth() + 24);
    expect(Math.abs(fin - attendu.getTime())).toBeLessThan(2 * 86400_000);
  });
  it("une carte non refusée n'a pas de date de fin", async () => {
    const r = await q("select fin_conservation from public.candidatures where id = $1", [id(3)]);
    expect(r[0].fin_conservation).toBeNull();
  });
});

describe("RG-REC-56 : liste à purger et purge", () => {
  it("seule la carte dont la conservation est échue apparaît dans la liste", async () => {
    const l = (await q("select rec_candidatures_a_purger($1::date) as l", [AUJOURDHUI]))[0].l as { id: string; cv_chemin: string }[];
    expect(l.map((x) => x.id)).toEqual([id(1)]);
    expect(l[0].cv_chemin).toBe("cv/1.pdf");
  });
  it("une carte dont le CV est encore au stockage n'est pas purgée tant que le fichier n'est pas supprimé", async () => {
    expect(await fn("select rec_purger_candidature($1, false, $2, 'Purge') as r", [id(1), RH])).toMatchObject({ code: "REC_CV_NON_SUPPRIME" });
    const c = await q("select nom from public.candidatures where id = $1", [id(1)]);
    expect(c[0].nom).toBe("ANCIEN");
  });
  it("après suppression du CV, la purge anonymise l'identité, les contacts et le CV, et supprime les notes", async () => {
    expect(await fn("select rec_purger_candidature($1, true, $2, 'Purge') as r", [id(1), RH])).toMatchObject({ ok: true });
    const c = (await q("select nom, prenom, email, telephone, competences, cv_chemin, cv_type, purgee_le from public.candidatures where id = $1", [id(1)]))[0];
    expect(c).toMatchObject({ nom: "Supprimé", prenom: "Supprimé", telephone: null, cv_chemin: null, cv_type: null });
    expect(String(c.email)).toMatch(/@purge\.invalid$/);
    expect(c.purgee_le).not.toBeNull();
    const notes = await q("select count(*)::int as n from public.notes_candidature where candidature_id = $1", [id(1)]);
    expect(notes[0].n).toBe(0);
  });
  it("la trace du parcours reste (historique, journal), sans nom de personne", async () => {
    const h = await q("select count(*)::int as n from public.historique_candidature where candidature_id = $1", [id(1)]);
    expect(h[0].n).toBeGreaterThan(0);
    const j = await q("select detail from public.journal_recrutement where candidature_id = $1 and evenement = 'purge'", [id(1)]);
    expect(j.length).toBe(1);
    expect(JSON.stringify(j)).not.toContain("ANCIEN");
  });
  it("une seconde purge ne fait rien de plus", async () => {
    expect(await fn("select rec_purger_candidature($1, true, $2, 'Purge') as r", [id(1), RH])).toMatchObject({ ok: true, deja: true });
  });
  it("une carte refusée récemment ou encore en cours ne peut pas être purgée", async () => {
    expect(await fn("select rec_purger_candidature($1, true, $2, 'Purge') as r", [id(2), RH])).toMatchObject({ code: "REC_PAS_ECHUE" });
    expect(await fn("select rec_purger_candidature($1, true, $2, 'Purge') as r", [id(3), RH])).toMatchObject({ code: "REC_PAS_ECHUE" });
  });
  it("la purge n'est appelable que par la clé de service", async () => {
    const d = await q("select has_function_privilege('authenticated', 'rec_purger_candidature(uuid,boolean,integer,text)', 'execute') as a");
    expect(d[0].a).toBe(false);
  });
});
