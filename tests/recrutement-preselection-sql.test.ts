/** Recrutement, lot H (RG-REC-64, 65) : questions de présélection. Une réponse éliminatoire n'est jamais un refus automatique. Base réelle PGlite. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[]): Promise<Record<string, unknown>> => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
const OFFRE = "00000000-0000-4000-8000-0000000f6001";
const N1 = 90601;
const RH = 90602;
const CV = { type: "pdf", chemin: "cv/pre.pdf", nom: "cv.pdf" };
const QUESTIONS = [{ libelle: "Disponible à la date d'entrée ?", eliminatoire: true }, { libelle: "Accepte un déplacement occasionnel ?", eliminatoire: false }];

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  const coll = (c: number, nom: string, profil: string) => db.query(`insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat,
    code_service, intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, profil_acces, id_manager)
    values ($1,$2,'Test',$3,'1980-01-01','2010-01-01','CDI','IT','Poste','Cadre','Cadre',4000,1,$4,null)`, [c, nom, `${nom.toLowerCase()}${c}@exemple.test`, profil]);
  await coll(N1, "N1PRE", "MANAGER");
  await coll(RH, "RHPRE", "RH_ADMIN");
  await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication)
    values ($1, 'Poste pré', 'IT', 'CDI', 'Cadre', 'Description', $2, 'publiee', current_date - 3)`, [OFFRE, N1]);
});
afterAll(async () => { await db.close(); });

describe("RG-REC-64 : définir les questions", () => {
  it("le manager ne peut pas définir les questions", async () => {
    expect(await fn("select rec_definir_questions($1, $2::jsonb, false, $3, 'M') as r", [OFFRE, JSON.stringify(QUESTIONS), N1])).toMatchObject({ code: "REC_RESERVE_RH" });
  });
  it("le RH définit deux questions, dans l'ordre, et l'éliminatoire est tracée", async () => {
    expect(await fn("select rec_definir_questions($1, $2::jsonb, true, $3, 'RH') as r", [OFFRE, JSON.stringify(QUESTIONS), RH])).toMatchObject({ ok: true, nombre: 2 });
    const l = await q("select ordre, eliminatoire from public.questions_preselection where offre_id = $1 order by ordre", [OFFRE]);
    expect(l).toEqual([{ ordre: 1, eliminatoire: true }, { ordre: 2, eliminatoire: false }]);
  });
  it("plus de 10 questions, ou un libellé vide, sont refusés SANS effacer les questions existantes", async () => {
    const trop = Array.from({ length: 11 }, (_, i) => ({ libelle: `Q${i}` }));
    expect(await fn("select rec_definir_questions($1, $2::jsonb, true, $3, 'RH') as r", [OFFRE, JSON.stringify(trop), RH])).toMatchObject({ code: "REC_QUESTIONS_INVALIDES" });
    expect(await fn("select rec_definir_questions($1, $2::jsonb, true, $3, 'RH') as r", [OFFRE, JSON.stringify([{ libelle: "ok" }, { libelle: " " }]), RH])).toMatchObject({ code: "REC_QUESTIONS_INVALIDES" });
    const encore = await q("select count(*)::int as n from public.questions_preselection where offre_id = $1", [OFFRE]);
    expect(encore[0].n).toBe(2);
  });
});

describe("RG-REC-65 : réponses à la candidature publique", () => {
  const qid = async (ordre: number) => (await q("select id from public.questions_preselection where offre_id = $1 and ordre = $2", [OFFRE, ordre]))[0].id as string;
  const appel = async (email: string, reponses: Record<string, boolean>) => fn(
    "select public.rec_candidater_publique($1,'Pré','Test',$2,null,'pdf',$3,'cv.pdf',null,false,$4::jsonb) as r",
    [OFFRE, email, CV.chemin, JSON.stringify(reponses)]);

  it("une candidature sans réponse à toutes les questions est refusée", async () => {
    expect(await appel("incomplet@exemple.test", { [await qid(1)]: true })).toMatchObject({ code: "REC_REPONSES_INCOMPLETES" });
  });
  it("une réponse éliminatoire « non » ne refuse PAS la candidature : elle reste en « Nouveau »", async () => {
    const r = await appel("eliminatoire@exemple.test", { [await qid(1)]: false, [await qid(2)]: true });
    expect(r).toMatchObject({ ok: true });
    const c = (await q("select colonne from public.candidatures where email = 'eliminatoire@exemple.test'"))[0];
    expect(c.colonne).toBe("Nouveau");
  });
  it("les réponses sont enregistrées, une par question, et ne se modifient pas", async () => {
    const c = (await q("select id from public.candidatures where email = 'eliminatoire@exemple.test'"))[0].id as string;
    const rep = await q("select question_id, reponse from public.reponses_preselection where candidature_id = $1 order by question_id", [c]);
    expect(rep.length).toBe(2);
    await expect(db.query("update public.reponses_preselection set reponse = true")).rejects.toThrow();
  });
  it("une fois des réponses reçues, les questions ne peuvent plus changer", async () => {
    expect(await fn("select rec_definir_questions($1, $2::jsonb, true, $3, 'RH') as r", [OFFRE, JSON.stringify(QUESTIONS), RH])).toMatchObject({ code: "REC_QUESTIONS_FIGEES" });
  });
});
