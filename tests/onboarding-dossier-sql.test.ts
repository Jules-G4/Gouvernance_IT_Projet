/**
 * D-265 : dossier d'arrivée, fonctions SQL jouées sur PGlite avec toutes les migrations.
 * RG-REC-111 (infos), RG-REC-112 (pièces), RG-REC-113 (transmission), RG-REC-114 (DPAE), RG-REC-115 (journal sans contenu).
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DOSSIER = path.resolve(__dirname, "..", "supabase", "migrations");
let db: PGlite;
let onb = "";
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
  const OFFRE = { intitule: "Chargé(e) de paie", code_service: "RH", type_contrat: "CDI", niveau_classification: "Employé N3", description: "d", profil_recherche: "p", competences: ["SIRH"], poste_reference: "Gestionnaire paie", id_manager: "1002", date_cloture: "2099-12-31" };
  const offre = (await fn("select rec_enregistrer_offre(null, $1::jsonb, 1091, 'RH') as r", [JSON.stringify(OFFRE)])).id as string;
  await fn("select rec_publier_offre($1, 1091, 'RH') as r", [offre]);
  const carte = (await fn("select rec_creer_candidature($1,'ROUSSEAU','Julie','julie@example.org',null,'LinkedIn',public.date_du_jour_paris(),array['SIRH'],1002,'Manager') as r", [offre])).id as string;
  const cand = { id: carte };
  await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
    values (1101,'ROUSSEAU','Julie','j.rousseau@x.fr','1995-05-05','2099-01-04','CDI','IT','x','x','Cadre',3000,1,0,0,null,'COLLABORATEUR')`);
  const o = (await db.query(`insert into onboardings (candidature_id, date_arrivee, id_collaborateur) values ($1,'2099-01-04',1101) returning id`, [cand.id])).rows[0] as { id: string };
  onb = o.id;
}, 120000);
afterAll(async () => { await db.close(); });

const deposer = (t: string) => fn("select rec_arrivee_deposer($1,$2,'chemin/'||$2,1000,1101,'Julie ROUSSEAU') as r", [onb, t]);

describe("D-265 dossier d'arrivée", () => {
  it("RG-REC-111 : la personne modifie nom, prénom, naissance ; la trace ne contient que les noms de champs", async () => {
    const r = await fn("select rec_arrivee_modifier_infos($1,'ROUSSEAU','Julie-Anne','1995-05-05',1101,'Julie ROUSSEAU') as r", [onb]);
    expect(r).toMatchObject({ ok: true, champs: ["prénom"] });
    expect(((await db.query("select prenom from collaborateurs where id_collaborateur=1101")).rows[0] as { prenom: string }).prenom).toBe("Julie-Anne");
    const j = (await db.query("select detail, ancienne_valeur, nouvelle_valeur from journal_recrutement where evenement='infos_arrivee_modifiees'")).rows[0] as Record<string, unknown>;
    expect(j).toMatchObject({ detail: "prénom", ancienne_valeur: null, nouvelle_valeur: null });
  });
  it("RG-REC-113 : transmission refusée sans confirmation, puis sans pièces obligatoires", async () => {
    expect((await fn("select rec_arrivee_transmettre($1,1101,'J') as r", [onb])).code).toBe("ONB_INFOS_NON_CONFIRMEES");
    expect((await fn("select rec_arrivee_confirmer($1,false) as r", [onb])).ok).toBe(true);
    const r = await fn("select rec_arrivee_transmettre($1,1101,'J') as r", [onb]);
    expect(r.code).toBe("ONB_PIECES_MANQUANTES");
    expect(r.manquants).toEqual(["contrat", "identite", "secu", "rib"]);
  });
  it("RG-REC-112 : un justificatif par type ; le remplacement rend l'ancien chemin", async () => {
    await deposer("identite"); await deposer("secu");
    const r = await deposer("identite");
    expect(r.ancien).toBe("chemin/identite");
    expect(Number(((await db.query("select count(*) n from onboarding_justificatifs where onboarding_id=$1", [onb])).rows[0] as { n: string }).n)).toBe(2);
  });
  it("RG-REC-113 : transmission réussie, puis plus aucune modification possible", async () => {
    await deposer("rib"); await deposer("contrat");
    expect((await fn("select rec_arrivee_transmettre($1,1101,'J') as r", [onb])).ok).toBe(true);
    expect((await deposer("rib")).code).toBe("ONB_TRANSMIS");
    expect((await fn("select rec_arrivee_modifier_infos($1,'X','Y','1995-05-05',1101,'J') as r", [onb])).code).toBe("ONB_TRANSMIS");
  });
  it("RG-REC-113 : réouverture avec motif obligatoire (200 caractères)", async () => {
    expect((await fn("select rec_arrivee_rouvrir($1,'  ',1091,'RH') as r", [onb])).code).toBe("ONB_MOTIF");
    expect((await fn("select rec_arrivee_rouvrir($1,'RIB illisible',1091,'RH') as r", [onb])).ok).toBe(true);
    expect(((await db.query("select dossier_statut, infos_confirmees_le from onboardings where id=$1", [onb])).rows[0] as Record<string, unknown>)).toMatchObject({ dossier_statut: "non_transmis", infos_confirmees_le: null });
  });
  it("D-680 (RG-ONB-PIE-02, 03) : refus avec motif obligatoire, rouvre le dossier, pièce validée non modifiable", async () => {
    await fn("select rec_arrivee_confirmer($1,false) as r", [onb]);
    await deposer("contrat"); await deposer("identite"); await deposer("secu"); await deposer("rib");
    expect((await fn("select rec_arrivee_transmettre($1,1101,'J') as r", [onb])).ok).toBe(true);
    expect((await fn("select rec_piece_refuser($1,'rib','  ',1091,'RH') as r", [onb])).code).toBe("ONB_MOTIF");
    expect((await fn("select rec_piece_refuser($1,'rib','RIB illisible',1091,'RH') as r", [onb])).ok).toBe(true);
    const o = (await db.query("select dossier_statut, rouvert_motif from onboardings where id=$1", [onb])).rows[0] as Record<string, unknown>;
    expect(o).toMatchObject({ dossier_statut: "non_transmis", rouvert_motif: "RIB illisible" });
    expect((await fn("select rec_piece_valider($1,'identite',1091,'RH') as r", [onb])).ok).toBe(true);
    expect((await deposer("identite")).code).toBe("ONB_PIECE_VALIDEE");
    expect((await deposer("rib")).ok).toBe(true); // redépôt : repasse « déposée », motif effacé
    expect(((await db.query("select statut, motif_refus from onboarding_justificatifs where onboarding_id=$1 and type='rib'", [onb])).rows[0] as Record<string, unknown>)).toMatchObject({ statut: "deposee", motif_refus: null });
    expect((await fn("select rec_piece_refuser($1,'rib','x',1091,'RH') as r", [onb])).ok).toBe(true);
    expect((await fn("select rec_arrivee_confirmer($1,false) as r", [onb])).ok).toBe(true);
    expect((await fn("select rec_arrivee_transmettre($1,1101,'J') as r", [onb])).code).toBe("ONB_PIECES_MANQUANTES"); // une pièce refusée compte comme manquante
    await deposer("rib");
    expect((await fn("select rec_arrivee_transmettre($1,1101,'J') as r", [onb])).ok).toBe(true);
  });
  it("RG-REC-114 : « DPAE effectuée » exige le dossier transmis, supprime les lignes et rend les chemins ; une seule fois", async () => {
    await fn("select rec_arrivee_rouvrir($1,'reprise',1091,'RH') as r", [onb]);
    expect((await fn("select rec_arrivee_dpae($1,1091,'RH') as r", [onb])).code).toBe("ONB_NON_TRANSMIS");
    await fn("select rec_arrivee_confirmer($1,false) as r", [onb]);
    expect((await fn("select rec_arrivee_transmettre($1,1101,'J') as r", [onb])).ok).toBe(true);
    // D-680 : DPAE refusée tant que toutes les pièces ne sont pas validées par le RH
    expect((await fn("select rec_arrivee_dpae($1,1091,'RH') as r", [onb])).code).toBe("ONB_PIECES_NON_VALIDEES");
    for (const t of ["contrat", "identite", "secu", "rib"]) expect((await fn("select rec_piece_valider($1,$2,1091,'RH') as r", [onb, t])).ok).toBe(true);
    const r = await fn("select rec_arrivee_dpae($1,1091,'RH') as r", [onb]);
    expect(r.ok).toBe(true);
    expect((r.chemins as string[]).length).toBe(4);
    expect(Number(((await db.query("select count(*) n from onboarding_justificatifs where onboarding_id=$1", [onb])).rows[0] as { n: string }).n)).toBe(0);
    expect((await fn("select rec_arrivee_dpae($1,1091,'RH') as r", [onb])).code).toBe("ONB_NON_TRANSMIS");
    const j = (await db.query("select detail from journal_recrutement where evenement='dpae_effectuee'")).rows as { detail: string | null }[];
    expect(j).toHaveLength(1);
    expect(j[0].detail).toBeNull();
  });
  it("RG-REC-115 : les nouvelles tables sont fermées à l'accès direct (RLS, aucun droit)", async () => {
    for (const t of ["onboarding_justificatifs", "onboarding_acces", "courriels_demo"]) {
      const r = (await db.query("select relrowsecurity from pg_class where relname=$1", [t])).rows[0] as { relrowsecurity: boolean };
      expect(r.relrowsecurity).toBe(true);
      const g = (await db.query("select count(*) n from information_schema.role_table_grants where table_name=$1 and grantee in ('anon','authenticated')", [t])).rows[0] as { n: string };
      expect(Number(g.n)).toBe(0);
    }
  });
});
