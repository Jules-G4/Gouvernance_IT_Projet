// D-402 / RG-OFF-06 à 08 : ouverture automatique, préavis, documents de sortie (règles pures + PDF + fonction SQL sur PGlite)
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anciennetemois, calculerPreavis, retirerDuree } from "@/lib/recrutement/preavis-regles";
import { documentsDeSortie, genererDocumentSortie, lignesSolde } from "@/lib/recrutement/documents-sortie";

const base = { categorie: "Employé N2", embauche: "2024-01-15", depart: "2026-12-31" };

describe("RG-OFF-07 : préavis", () => {
  it("ancienneté en mois entiers", () => { expect(anciennetemois("2024-01-15", "2026-01-14")).toBe(23); expect(anciennetemois("2024-01-15", "2026-01-15")).toBe(24); });
  it("fin de CDD ou d'alternance et rupture conventionnelle : aucun préavis", () => {
    expect(calculerPreavis({ ...base, contrat: "CDD", motif: "fin_cdd" }).duree).toBeNull();
    expect(calculerPreavis({ ...base, contrat: "Alternance", motif: "fin_alternance" }).aConfirmer).toBe(false);
    expect(calculerPreavis({ ...base, contrat: "CDI", motif: "rupture_conventionnelle" }).duree).toBeNull();
  });
  it("licenciement (L1234-1) : 2 mois dès 2 ans, 1 mois de 6 mois à 2 ans, aucun minimum légal avant 6 mois", () => {
    expect(calculerPreavis({ ...base, contrat: "CDI", motif: "licenciement" }).duree).toEqual({ nombre: 2, unite: "mois" });
    expect(calculerPreavis({ ...base, contrat: "CDI", motif: "licenciement", embauche: "2026-03-01" }).duree).toEqual({ nombre: 1, unite: "mois" });
    const court = calculerPreavis({ ...base, contrat: "CDI", motif: "licenciement", embauche: "2026-10-01" });
    expect(court.duree).toBeNull(); expect(court.aConfirmer).toBe(true);
  });
  it("démission : défaut à confirmer, 3 mois pour un cadre, 1 mois sinon", () => {
    const e = calculerPreavis({ ...base, contrat: "CDI", motif: "demission" });
    expect(e.duree).toEqual({ nombre: 1, unite: "mois" }); expect(e.aConfirmer).toBe(true);
    expect(calculerPreavis({ ...base, categorie: "Cadre", contrat: "CDI", motif: "demission" }).duree).toEqual({ nombre: 3, unite: "mois" });
  });
  it("début au plus tard : mois civils, fin de mois ramenée", () => {
    expect(retirerDuree("2026-03-31", { nombre: 1, unite: "mois" })).toBe("2026-02-28");
    expect(calculerPreavis({ ...base, contrat: "CDI", motif: "demission" }).debutAuPlusTard).toBe("2026-11-30");
  });
});

describe("RG-OFF-08 : documents de sortie", () => {
  it("liste par contrat", () => {
    expect(documentsDeSortie("CDD").map((d) => d.type)).toEqual(["certificat_travail", "recapitulatif_france_travail", "solde_tout_compte"]);
    expect(documentsDeSortie("Stage")).toEqual([]);
  });
  it("lignes du reçu : indemnité de fin de CDD seulement pour une fin de CDD, licenciement avec préavis", () => {
    expect(lignesSolde({ contrat: "CDD", motif: "fin_cdd" }).some((l) => l.reference === "L1243-8")).toBe(true);
    expect(lignesSolde({ contrat: "CDI", motif: "demission" }).some((l) => l.reference === "L1243-8")).toBe(false);
    expect(lignesSolde({ contrat: "CDI", motif: "licenciement" }).map((l) => l.reference)).toContain("L1234-9");
  });
  it("PDF valide ; le certificat ne contient jamais le motif, le récapitulatif France Travail le contient", () => {
    const d = { nom: "DUPONT", prenom: "Léa", poste: "Chargée RH", service: "RH", contrat: "CDD", categorie: "Employé N2", embauche: "2025-01-06", depart: "2026-12-31", motif: "fin_cdd", soldeCp: 4.5, preavis: calculerPreavis({ ...base, contrat: "CDD", motif: "fin_cdd" }) };
    const texte = (t: Parameters<typeof genererDocumentSortie>[0]) => Buffer.from(genererDocumentSortie(t, d, new Date("2026-12-11T10:00:00Z"))).toString("latin1");
    for (const t of ["certificat_travail", "recapitulatif_france_travail", "solde_tout_compte"] as const) expect(texte(t).startsWith("%PDF-1.4")).toBe(true);
    expect(texte("certificat_travail")).toContain("L911-8"); expect(texte("certificat_travail")).not.toContain("Fin de CDD");
    expect(texte("recapitulatif_france_travail")).toContain("Fin de CDD ou de mission");
    expect(texte("solde_tout_compte")).toContain("L1243-8");
  });
});

describe("RG-OFF-06 : fonction SQL d'ouverture automatique", () => {
  let db: PGlite;
  const fn = async (sql: string) => ((await db.query(sql)).rows[0] as { r: Record<string, unknown> }).r;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
    const dossier = join(__dirname, "..", "supabase", "migrations");
    for (const f of readdirSync(dossier).sort()) await db.exec(readFileSync(join(dossier, f), "utf8"));
    await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces,date_fin_contrat)
      values (3001,'A','A','3001@x.fr','1990-01-01','2026-01-05','CDD','IT','x','x','Cadre',3000,1,1,1,null,'COLLABORATEUR','2027-01-10'),
             (3002,'B','B','3002@x.fr','1990-01-01','2026-01-05','CDD','IT','x','x','Cadre',3000,1,1,1,null,'COLLABORATEUR','2027-06-30'),
             (3003,'C','C','3003@x.fr','1990-01-01','2020-01-05','CDI','IT','x','x','Cadre',3000,1,1,1,null,'COLLABORATEUR',null),
             (3004,'D','D','3004@x.fr','1990-01-01','2026-01-05','Alternance','IT','x','x','Cadre',3000,1,1,1,null,'COLLABORATEUR','2027-01-05')`);
  }, 120000);
  afterAll(async () => { await db.close(); });
  it("ouvre une seule fois, motif selon le contrat, ouvert_par vide ; ignore hors fenêtre et CDI", async () => {
    expect((await fn("select rec_depart_ouvrir_auto(3001, '2026-12-11') as r")).ok).toBe(true);
    expect((await fn("select rec_depart_ouvrir_auto(3001, '2026-12-11') as r")).code).toBe("REC_DEPART_EXISTE");
    expect((await fn("select rec_depart_ouvrir_auto(3002, '2026-12-11') as r")).code).toBe("REC_DEPART_NON_CONCERNE");
    expect((await fn("select rec_depart_ouvrir_auto(3003, '2026-12-11') as r")).code).toBe("REC_DEPART_NON_CONCERNE");
    expect((await fn("select rec_depart_ouvrir_auto(3004, '2026-12-11') as r")).ok).toBe(true);
    const r = (await db.query("select id_collaborateur, motif, ouvert_par, date_depart::text as d from departs order by 1")).rows as { motif: string; ouvert_par: number | null; d: string }[];
    expect(r.map((x) => x.motif)).toEqual(["fin_cdd", "fin_alternance"]); expect(r.every((x) => x.ouvert_par === null)).toBe(true); expect(r[0].d).toBe("2027-01-10");
  });
  it("un dossier annulé n'est pas rouvert", async () => {
    await db.query("update departs set statut = 'annule' where id_collaborateur = 3001");
    expect((await fn("select rec_depart_ouvrir_auto(3001, '2026-12-12') as r")).code).toBe("REC_DEPART_EXISTE");
  });
});
