/** Recrutement, lot B (RG-REC-54 et 55) : statut de la proposition ; refus des autres à l'intégration avec le bon motif. Base réelle PGlite. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const OFFRE = "00000000-0000-4000-8000-0000000f2001";
const RH = 90101;
const N1 = 90102;
const carte = (n: number) => `00000000-0000-4000-8000-0000000c2${String(n).padStart(3, "0")}`;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  const coll = (id: number, nom: string, profil: string) => db.query(`insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat,
      code_service, intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, profil_acces, id_manager)
      values ($1,$2,'Test',$3,'1980-01-01','2010-01-01','CDI','RH','Poste','Cadre','Cadre',4000,1,$4,null)`, [id, nom, `${nom.toLowerCase()}${id}@exemple.test`, profil]);
  await coll(RH, "RHLOT", "RH_ADMIN");
  await coll(N1, "N1LOT", "MANAGER");
  await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication)
    values ($1, 'Poste lot B', 'IT', 'CDI', 'Cadre', 'Description', $2, 'publiee', current_date - 3)`, [OFFRE, N1]);
  // Quatre candidatures en « Offre envoyée » : une sera intégrée, les autres doivent être refusées pour « Autre candidat retenu »
  for (const n of [1, 2, 3, 4]) {
    await db.query(`insert into public.candidatures (id, offre_id, nom, prenom, email, source, date_candidature, colonne)
      values ($1, $2, 'Candidat', 'Lot B', $3, 'Autre', current_date, 'Offre envoyée')`, [carte(n), OFFRE, `lotb${n}@exemple.test`]);
  }
});
afterAll(async () => { await db.close(); });

const fn = async (sql: string, p: unknown[]): Promise<Record<string, unknown>> => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;

describe("RG-REC-54 : statut de la proposition", () => {
  it("le RH fait évoluer la proposition : envoyée, puis négociation, puis acceptée", async () => {
    expect(await fn("select rec_changer_proposition($1,'envoyee',$2,'RH',true) as r", [carte(1), RH])).toMatchObject({ ok: true });
    expect(await fn("select rec_changer_proposition($1,'negociation',$2,'RH',true) as r", [carte(1), RH])).toMatchObject({ ok: true });
    expect(await fn("select rec_changer_proposition($1,'acceptee',$2,'RH',true) as r", [carte(1), RH])).toMatchObject({ ok: true });
    const c = await q("select proposition_statut from public.candidatures where id = $1", [carte(1)]);
    expect(c[0].proposition_statut).toBe("acceptee");
  });
  it("une proposition acceptée est figée", async () => {
    expect(await fn("select rec_changer_proposition($1,'declinee',$2,'RH',true) as r", [carte(1), RH])).toMatchObject({ code: "REC_PROPOSITION_FIGEE" });
  });
  it("un manager (pas RH) ne peut pas changer la proposition", async () => {
    expect(await fn("select rec_changer_proposition($1,'envoyee',$2,'M',false) as r", [carte(2), N1])).toMatchObject({ code: "REC_RESERVE_RH" });
  });
  it("une valeur inconnue est refusée et une carte hors « Offre envoyée » ne reçoit pas de statut", async () => {
    expect(await fn("select rec_changer_proposition($1,'signee',$2,'RH',true) as r", [carte(2), RH])).toMatchObject({ code: "REC_PROPOSITION_INCONNUE" });
    await db.query("update public.candidatures set colonne = 'Présélectionné' where id = $1", [carte(4)]);
    expect(await fn("select rec_changer_proposition($1,'envoyee',$2,'RH',true) as r", [carte(4), RH])).toMatchObject({ code: "REC_PROPOSITION_HORS_COLONNE" });
    await db.query("update public.candidatures set colonne = 'Offre envoyée' where id = $1", [carte(4)]);
  });
});

describe("RG-REC-55 : refus des autres à l'intégration", () => {
  it("l'intégration de la carte 1 refuse les autres pour « Autre candidat retenu », et seulement elles", async () => {
    const r = await fn("select rec_deplacer($1,'Offre envoyée','Intégré',$2,'RH',true,null,null,$3) as r", [carte(1), RH, new Date(Date.now() + 14 * 86400_000).toISOString().slice(0, 10)]);
    expect(r).toMatchObject({ ok: true, cartes_closes: 3 });
    const autres = await q("select colonne, motif_refus from public.candidatures where id in ($1,$2,$3) order by id", [carte(2), carte(3), carte(4)]);
    expect(autres.every((x) => x.colonne === "Refusé" && x.motif_refus === "Autre candidat retenu")).toBe(true);
    const integree = await q("select colonne from public.candidatures where id = $1", [carte(1)]);
    expect(integree[0].colonne).toBe("Intégré");
  });
  it("la trace du journal garde le même motif, et le motif de fermeture d'une offre pourvue reste inchangé", async () => {
    const j = await q("select detail from public.journal_recrutement where evenement = 'cloture_auto' and candidature_id = $1", [carte(2)]);
    expect(j[0].detail).toBe("Autre candidat retenu");
    const n = await q("select rec_cloturer_cartes($1, $2, 'Test', null) as n", [OFFRE, RH]);
    expect(n[0].n).toBe(0);
  });
});
