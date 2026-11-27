/**
 * Recrutement, lot A (D2, D5 ; RG-REC-52 et 53) : interlocuteurs limités au RH, N+1 et N+2 ; passage automatique
 * à « Entretien planifié ». Base réelle PGlite, toutes les migrations dans l'ordre.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

const RH = 90001;        // RH_ADMIN
const N2 = 90002;        // manager, n'a pas de manager
const N1 = 90003;        // manager de l'offre (N+1), rattaché à N2
const SALARIE = 90004;   // collaborateur simple, rattaché à N1
const AUTRE = 90005;     // manager sans lien avec l'offre
const PARTI = 90006;     // RH_ADMIN mais contrat terminé : inactif
const CARTE = "00000000-0000-4000-8000-0000000c0001";
const OFFRE = "00000000-0000-4000-8000-0000000f0001";

const instant = () => new Date(Date.now() + 7 * 86400_000).toISOString();

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
    create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
  for (const f of readdirSync(DOSSIER).sort()) await db.exec(readFileSync(path.join(DOSSIER, f), "utf8"));
  const coll = (id: number, nom: string, profil: string, manager: number | null, fin: string | null = null) =>
    db.query(`insert into public.collaborateurs (id_collaborateur, nom, prenom, email, date_naissance, date_embauche, type_contrat,
      code_service, intitule_poste, niveau_classification, categorie, salaire_brut_mensuel, taux_temps_travail, profil_acces, id_manager, date_fin_contrat)
      values ($1,$2,'Test',$3,'1980-01-01','2010-01-01','CDI','RH','Poste','Cadre','Cadre',4000,1,$4,$5,$6)`,
      [id, nom, `${nom.toLowerCase()}${id}@exemple.test`, profil, manager, fin]);
  await coll(RH, "RHTEST", "RH_ADMIN", null);
  await coll(N2, "N2TEST", "MANAGER", null);
  await coll(N1, "N1TEST", "MANAGER", N2);
  await coll(SALARIE, "SALTEST", "COLLABORATEUR", N1);
  await coll(AUTRE, "AUTRETEST", "MANAGER", null);
  await coll(PARTI, "PARTITEST", "RH_ADMIN", null, "2020-01-01");
  await db.query(`insert into public.offres_emploi (id, intitule, code_service, type_contrat, niveau_classification, description, id_manager, statut, date_publication)
    values ($1, 'Chargé de test', 'IT', 'CDI', 'Cadre', 'Description de test', $2, 'publiee', current_date - 3)`, [OFFRE, N1]);
});
afterAll(async () => { await db.close(); });

async function nouvelleCarte(colonne: string, id: string) {
  await db.query(`insert into public.candidatures (id, offre_id, nom, prenom, email, source, date_candidature, colonne, cv_type, cv_lien)
    values ($1, $2, 'Candidat', 'Fictif', $3, 'Autre', current_date, $4, 'lien', 'https://exemple.test/cv')`,
    [id, OFFRE, `${id.slice(-4)}@exemple.test`, colonne]);
}
const planifier = (carte: string, interlocuteurs: number[], debut = instant()) =>
  q("select public.rec_planifier_entretien($1, 'Visio', $2, 45, $3::int[], $4, 'Test') as r", [carte, debut, interlocuteurs, RH])
    .then((r) => r[0].r as { ok: boolean; code?: string; colonne?: string });

describe("D5 : qui peut être interlocuteur (RG-REC-52)", () => {
  it("le RH, le N+1 et le N+2 de l'offre sont acceptés ensemble", async () => {
    await nouvelleCarte("Présélectionné", "00000000-0000-4000-8000-0000000c1001");
    const r = await planifier("00000000-0000-4000-8000-0000000c1001", [RH, N1, N2]);
    expect(r.ok).toBe(true);
  });

  it("un collaborateur simple (même dans l'équipe du N+1) est refusé", async () => {
    await nouvelleCarte("Nouveau", "00000000-0000-4000-8000-0000000c1002");
    expect(await planifier("00000000-0000-4000-8000-0000000c1002", [SALARIE]))
      .toEqual({ ok: false, code: "REC_INTERLOCUTEURS" });
  });

  it("un manager sans lien avec l'offre est refusé, même avec le reste de la liste correct", async () => {
    await nouvelleCarte("Nouveau", "00000000-0000-4000-8000-0000000c1003");
    expect(await planifier("00000000-0000-4000-8000-0000000c1003", [N1, AUTRE]))
      .toEqual({ ok: false, code: "REC_INTERLOCUTEURS" });
  });

  it("un RH dont le contrat est terminé est refusé (inactif)", async () => {
    await nouvelleCarte("Nouveau", "00000000-0000-4000-8000-0000000c1004");
    expect(await planifier("00000000-0000-4000-8000-0000000c1004", [PARTI]))
      .toEqual({ ok: false, code: "REC_INTERLOCUTEURS" });
  });

  it("aucune planification refusée n'écrit d'entretien ni ne bouge la carte", async () => {
    const e = await q("select count(*)::int as n from public.entretiens_recrutement where candidature_id = $1", ["00000000-0000-4000-8000-0000000c1002"]);
    expect(e[0].n).toBe(0);
    const c = await q("select colonne from public.candidatures where id = $1", ["00000000-0000-4000-8000-0000000c1002"]);
    expect(c[0].colonne).toBe("Nouveau");
  });
});

describe("D2 : passage automatique à « Entretien planifié » (RG-REC-53)", () => {
  it("une carte « Nouveau » passe seule à « Entretien planifié », avec une trace d'historique", async () => {
    await nouvelleCarte("Nouveau", "00000000-0000-4000-8000-0000000c2001");
    const r = await planifier("00000000-0000-4000-8000-0000000c2001", [RH]);
    expect(r).toMatchObject({ ok: true, colonne: "Entretien planifié" });
    const h = await q("select evenement, colonne_depart, colonne_arrivee from public.historique_candidature where candidature_id = $1", ["00000000-0000-4000-8000-0000000c2001"]);
    expect(h).toEqual([{ evenement: "avance", colonne_depart: "Nouveau", colonne_arrivee: "Entretien planifié" }]);
  });

  it("une carte « Présélectionné » passe aussi à « Entretien planifié »", async () => {
    await nouvelleCarte("Présélectionné", "00000000-0000-4000-8000-0000000c2002");
    expect(await planifier("00000000-0000-4000-8000-0000000c2002", [RH])).toMatchObject({ ok: true, colonne: "Entretien planifié" });
  });

  it("une carte déjà plus avancée (« Offre envoyée ») garde sa colonne", async () => {
    await nouvelleCarte("Offre envoyée", "00000000-0000-4000-8000-0000000c2003");
    expect(await planifier("00000000-0000-4000-8000-0000000c2003", [RH])).toMatchObject({ ok: true, colonne: "Offre envoyée" });
  });

  it("la date de début doit être dans le futur : aucune carte ne bouge sur une date passée", async () => {
    await nouvelleCarte("Nouveau", "00000000-0000-4000-8000-0000000c2004");
    const passe = new Date(Date.now() - 3600_000).toISOString();
    expect(await planifier("00000000-0000-4000-8000-0000000c2004", [RH], passe)).toEqual({ ok: false, code: "REC_INSTANT_PASSE" });
    const c = await q("select colonne from public.candidatures where id = $1", ["00000000-0000-4000-8000-0000000c2004"]);
    expect(c[0].colonne).toBe("Nouveau");
  });

  it("la trace du journal dit que le passage est automatique", async () => {
    const j = await q("select detail from public.journal_recrutement where candidature_id = $1 and evenement = 'mouvement'", ["00000000-0000-4000-8000-0000000c2001"]);
    expect(j.length).toBe(1);
    expect(j[0].detail).toBe("automatique");
  });
});

