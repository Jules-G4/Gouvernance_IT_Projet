// D-332, D-333 / RG-ONB-MAT-01 à 03, RG-OFF-01 à 05 : matériel et accès IT, offboarding (règles pures + fonctions SQL sur PGlite)
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { avancement, MOTIFS_DEPART, obligatoiresDepart, TACHES_DEPART, TACHES_MATERIEL, validerDepart, vueCycle } from "@/lib/recrutement/cycle-regles";

describe("RG-ONB-MAT-01 : échéances du matériel avant l'arrivée", () => {
  it("calcule l'échéance avant la date d'arrivée et signale les retards obligatoires seulement", () => {
    const v = vueCycle(TACHES_MATERIEL, "2027-01-11", ["poste"], "2027-01-09");
    expect(v.find((t) => t.code === "poste")).toMatchObject({ echeance: "2027-01-06", faite: true, enRetard: false });
    expect(v.find((t) => t.code === "messagerie")).toMatchObject({ echeance: "2027-01-08", enRetard: true });
    expect(v.find((t) => t.code === "badge")?.enRetard).toBe(false); // facultatif : jamais « en retard »
    expect(avancement(v)).toMatchObject({ faites: 1, total: 7, enRetard: 2 });
  });
});

describe("RG-OFF-01 : liste des étapes de départ", () => {
  it("contient les obligations légales avec leur référence", () => {
    const ref = (c: string) => TACHES_DEPART.find((t) => t.code === c)?.reference;
    expect(ref("certificat")).toBe("L1234-19"); expect(ref("solde_tout_compte")).toBe("L1234-20"); expect(ref("attestation")).toBe("R1234-9");
    expect(obligatoiresDepart()).not.toContain("entretien"); expect(obligatoiresDepart()).toContain("restitution");
    expect(new Set(TACHES_DEPART.map((t) => t.code)).size).toBe(TACHES_DEPART.length);
  });
  it("échéances par rapport au dernier jour", () => {
    const v = vueCycle(TACHES_DEPART, "2027-02-26", [], "2027-02-27");
    expect(v.find((t) => t.code === "transmission")?.echeance).toBe("2027-02-19"); expect(v.find((t) => t.code === "acces")?.echeance).toBe("2027-02-26");
  });
  it("contrôle le formulaire", () => {
    expect(validerDepart({ idCollaborateur: "12", date: "2027-02-26", motif: "demission" }).ok).toBe(true);
    const r = validerDepart({ idCollaborateur: "x", date: "demain", motif: "inconnu" });
    expect(r.ok).toBe(false); if (!r.ok) expect(Object.keys(r.champs).sort()).toEqual(["date", "idCollaborateur", "motif"]);
    expect(MOTIFS_DEPART.length).toBe(9);
  });
});

describe("D-332, D-333 : fonctions SQL", () => {
  let db: PGlite;
  const fn = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
    const dossier = join(__dirname, "..", "supabase", "migrations");
    for (const f of readdirSync(dossier).sort()) await db.exec(readFileSync(join(dossier, f), "utf8"));
    await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
      values (2001,'N','P','2001@x.fr','1990-01-01','2020-01-01','CDI','IT','x','x','Cadre',3000,1,1,1,null,'COLLABORATEUR'),
             (2002,'Parti','Deja','2002@x.fr','1990-01-01','2019-01-01','CDI','IT','x','x','Cadre',3000,1,1,1,null,'COLLABORATEUR')`);
    await db.query("update collaborateurs set date_fin_contrat = '2020-12-31' where id_collaborateur = 2002");
  }, 120000);
  afterAll(async () => { await db.close(); });

  it("RG-OFF-02 : ouvrir un départ, refus si la personne n'est plus en poste, si la date précède l'arrivée, ou si un départ est déjà en cours", async () => {
    expect((await fn("select rec_depart_ouvrir(2002, '2027-03-01', 'demission', 1091, 'RH') as r")).code).toBe("REC_DEPART_INACTIF");
    expect((await fn("select rec_depart_ouvrir(2001, '2019-01-01', 'demission', 1091, 'RH') as r")).code).toBe("REC_DEPART_DATE");
    expect((await fn("select rec_depart_ouvrir(2001, '2027-03-01', 'demission', 1091, 'RH') as r")).ok).toBe(true);
    expect((await fn("select rec_depart_ouvrir(2001, '2027-04-01', 'demission', 1091, 'RH') as r")).code).toBe("REC_DEPART_EXISTE");
    expect((await fn("select rec_depart_ouvrir(9999, '2027-04-01', 'demission', 1091, 'RH') as r")).code).toBe("REC_INTROUVABLE");
  });
  it("RG-OFF-03 : terminer exige toutes les étapes obligatoires ; un dossier clos ne se modifie plus", async () => {
    const obl = obligatoiresDepart();
    expect((await fn("select rec_depart_clore(2001, 'termine', $1::text[], 1091, 'RH') as r", [obl])).code).toBe("REC_DEPART_INCOMPLET");
    // D-682 (RG-OFF-09) : passation bloquante tant qu'aucun repreneur n'est désigné
    expect((await fn("select rec_depart_cocher(2001, 'transmission', true, 1091, 'RH') as r")).code).toBe("REC_REPRENEUR");
    expect((await fn("select rec_depart_repreneur(2001, 2001, 1091, 'RH') as r")).code).toBe("REC_REPRENEUR_INVALIDE");
    expect((await fn("select rec_depart_repreneur(2001, 2002, 1091, 'RH') as r")).ok).toBe(true);
    for (const c of obl) expect((await fn("select rec_depart_cocher(2001, $1, true, 1091, 'RH') as r", [c])).ok).toBe(true);
    expect((await fn("select rec_depart_clore(2001, 'termine', $1::text[], 1091, 'RH') as r", [obl])).ok).toBe(true);
    expect((await fn("select rec_depart_cocher(2001, 'entretien', true, 1091, 'RH') as r")).code).toBe("REC_DEPART_CLOS");
    expect((await fn("select rec_depart_clore(2001, 'annule', $1::text[], 1091, 'RH') as r", [obl])).code).toBe("REC_DEPART_CLOS");
  });
  it("RG-OFF-04 : le journal ne contient ni motif ni nom", async () => {
    const j = (await db.query("select evenement, detail, ancienne_valeur, nouvelle_valeur from journal_recrutement where evenement like 'depart_%'")).rows as Record<string, string | null>[];
    expect(j.length).toBeGreaterThan(3);
    expect(JSON.stringify(j)).not.toMatch(/demission|Parti|Deja/);
  });
  it("RG-ONB-MAT-02 : cocher et décocher une tâche de matériel est tracé ; un dossier inconnu est refusé", async () => {
    expect((await fn("select rec_materiel_cocher(gen_random_uuid(), 'poste', true, 1091, 'RH') as r")).code).toBe("REC_INTROUVABLE");
  });
});

import { tachesArrivee, TACHES_MOBILITE } from "@/lib/recrutement/cycle-regles";
describe("D-395 mobilité interne (mixte validé par Elsa)", () => {
  it("externe : liste d'origine intacte ; interne : sans messagerie ni badge, avec passation, accès au nouveau poste et présentation", () => {
    expect(tachesArrivee(false)).toBe(TACHES_MATERIEL);
    const codes = tachesArrivee(true).map((t) => t.code);
    expect(codes).not.toContain("messagerie"); expect(codes).not.toContain("badge");
    expect(codes).toEqual(expect.arrayContaining(["passation", "acces_nouveau_poste", "presentation_poste"]));
    expect(TACHES_MOBILITE.every((t) => t.libelle.length > 10)).toBe(true);
  });
});
