/** Recrutement, lot D (RG-REC-57 à 59) : candidature publique. Base réelle PGlite. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const OFFRE = "00000000-0000-4000-8000-0000000f4001";
const OFFRE_FERMEE = "00000000-0000-4000-8000-0000000f4002";
const N1 = 90401;
const appel = async (args: unknown[]) => ((await db.query("select public.rec_candidater_publique($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as r", args.length === 10 ? [...args, {}] : args)).rows[0] as { r: { ok: boolean; code?: string } }).r;
const cv = { type: "pdf", chemin: "cv/publique-1.pdf", nom: "cv.pdf", lien: null };

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  await db.query(`insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat,
    code_service, intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, profil_acces, id_manager)
    values ($1,'MANAGERPUB','Test','managerpub@exemple.test','1980-01-01','2010-01-01','CDI','IT','Poste','Cadre','Cadre',4000,1,'MANAGER',null)`, [N1]);
  await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication, date_cloture)
    values ($1, 'Poste public', 'IT', 'CDI', 'Cadre', 'Description', $2, 'publiee', current_date - 3, current_date + 30)`, [OFFRE, N1]);
  await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication, date_cloture)
    values ($1, 'Poste clos', 'IT', 'CDI', 'Cadre', 'Description', $2, 'publiee', current_date - 30, current_date - 1)`, [OFFRE_FERMEE, N1]);
});
afterAll(async () => { await db.close(); });

describe("RG-REC-57 : candidature publique", () => {
  it("une candidature complète avec CV PDF est créée en « Nouveau », source Autre, trace de l'information RGPD", async () => {
    expect(await appel([OFFRE, "Dupont", "Léa", "lea.dupont@exemple.test", null, cv.type, cv.chemin, cv.nom, null, false])).toMatchObject({ ok: true });
    const c = (await db.query("select colonne, source, info_rgpd_le, accord_vivier_le from public.candidatures where email = 'lea.dupont@exemple.test'")).rows[0] as Record<string, unknown>;
    expect(c).toMatchObject({ colonne: "Nouveau", source: "Autre", accord_vivier_le: null });
    expect(c.info_rgpd_le).not.toBeNull();
  });
  it("un CV est obligatoire : sans CV ni lien, la candidature est refusée", async () => {
    expect(await appel([OFFRE, "Martin", "Paul", "paul.martin@exemple.test", null, null, null, null, null, false])).toEqual({ ok: false, code: "REC_CV_REQUIS" });
  });
  it("un lien de CV doit être en HTTPS", async () => {
    expect(await appel([OFFRE, "Martin", "Paul", "paul.martin@exemple.test", null, "lien", null, null, "http://exemple.test/cv", false])).toEqual({ ok: false, code: "REC_CV_REQUIS" });
    expect(await appel([OFFRE, "Martin", "Paul", "paul.martin@exemple.test", null, "lien", null, null, "https://exemple.test/cv", false])).toMatchObject({ ok: true });
  });
  it("une adresse invalide ou une identité vide sont refusées", async () => {
    expect(await appel([OFFRE, "Durand", "Eva", "pas-un-mail", null, cv.type, cv.chemin, cv.nom, null, false])).toEqual({ ok: false, code: "REC_EMAIL_INVALIDE" });
    expect(await appel([OFFRE, "  ", "Eva", "eva@exemple.test", null, cv.type, cv.chemin, cv.nom, null, false])).toEqual({ ok: false, code: "REC_IDENTITE_REQUISE" });
  });
  it("la même adresse ne postule pas deux fois à la même offre (casse ignorée)", async () => {
    expect(await appel([OFFRE, "Dupont", "Léa", "LEA.DUPONT@exemple.test", null, cv.type, cv.chemin, cv.nom, null, false])).toEqual({ ok: false, code: "REC_DOUBLON" });
  });
  it("une offre close ou non publiée ne reçoit aucune candidature", async () => {
    expect(await appel([OFFRE_FERMEE, "Petit", "Ida", "ida@exemple.test", null, cv.type, cv.chemin, cv.nom, null, false])).toEqual({ ok: false, code: "REC_OFFRE_FERMEE" });
  });
  it("la case vivier, si elle est cochée, est tracée (date) ; décochée, elle ne l'est pas", async () => {
    await appel([OFFRE, "Roux", "Ana", "ana.roux@exemple.test", null, cv.type, "cv/ana.pdf", cv.nom, null, true]);
    await appel([OFFRE, "Bernard", "Luc", "luc.bernard@exemple.test", null, cv.type, "cv/luc.pdf", cv.nom, null, false]);
    const r = (await db.query("select email, accord_vivier_le from public.candidatures where email in ('ana.roux@exemple.test','luc.bernard@exemple.test') order by email")).rows as { email: string; accord_vivier_le: unknown }[];
    expect(r.find((x) => x.email.startsWith("ana"))?.accord_vivier_le).not.toBeNull();
    expect(r.find((x) => x.email.startsWith("luc"))?.accord_vivier_le).toBeNull();
  });
  it("la fonction n'est appelable que par la clé de service", async () => {
    const d = await db.query("select has_function_privilege('anon', 'rec_candidater_publique(uuid,text,text,text,text,text,text,text,text,boolean,jsonb)', 'execute') as a");
    expect((d.rows[0] as { a: boolean }).a).toBe(false);
  });
});
