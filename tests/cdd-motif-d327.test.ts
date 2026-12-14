// D-327 / RG-REC-139 : motif légal, dates et précision d'un CDD (règles pures, demande, PDF, confidentialité)
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { CODES_MOTIF_CDD, MOTIFS_CDD, moisEntre, motifCdd, validerCdd } from "@/lib/recrutement/cdd-regles";
import { validerDemande } from "@/lib/recrutement/demandes";
import { genererPdfOffreContrat } from "@/lib/recrutement/pdf";

const base = { intitule: "Chargé de paie", justification: "Remplacement pendant un congé", codeService: "RH", nbPostes: "1" };
const ok = { motif: "ACCROISSEMENT", dateDebut: "2027-02-01", dateFin: "2027-06-30", precision: "Pic d'activité de clôture" };

describe("RG-REC-139 : liste des motifs (L1242-2 et L1242-3)", () => {
  it("couvre les cas de recours légaux, sans doublon", () => {
    expect(new Set(CODES_MOTIF_CDD).size).toBe(MOTIFS_CDD.length);
    for (const c of ["REMPL_ABSENCE", "REMPL_SUSPENSION", "ATTENTE_CDI", "ACCROISSEMENT", "SAISONNIER", "OBJET_DEFINI", "INSERTION", "FORMATION"]) expect(motifCdd(c)).not.toBeNull();
    expect(motifCdd("N_IMPORTE_QUOI")).toBeNull();
  });
});

describe("RG-REC-139 : contrôles du motif et des dates", () => {
  it("accepte une saisie complète", () => expect(validerCdd(ok).valeurs).toEqual({ motif: "ACCROISSEMENT", date_debut: "2027-02-01", date_fin: "2027-06-30", precision: "Pic d'activité de clôture", salarie_remplace: null }));
  it("refuse un motif inconnu ou absent", () => { expect(validerCdd({ ...ok, motif: "" }).erreurs.cddMotif).toBeDefined(); expect(validerCdd({ ...ok, motif: "X" }).valeurs).toBeNull(); });
  it("refuse une fin avant le début, une date invalide, une date de début absente", () => {
    expect(validerCdd({ ...ok, dateFin: "2027-01-31" }).erreurs.cddDateFin).toBeDefined();
    expect(validerCdd({ ...ok, dateDebut: "" }).erreurs.cddDateDebut).toBeDefined();
    expect(validerCdd({ ...ok, dateFin: "2027-13-45" }).erreurs.cddDateFin).toBeDefined();
  });
  it("L1242-7 : la date de fin est obligatoire sauf motifs à terme imprécis", () => {
    expect(validerCdd({ ...ok, dateFin: "" }).erreurs.cddDateFin).toBeDefined();
    expect(validerCdd({ motif: "REMPL_ABSENCE", dateDebut: "2027-02-01", dateFin: "", precision: "M. Durand, comptable", salarie: "1002" }).valeurs).not.toBeNull();
  });
  it("L1242-12 : la précision est obligatoire pour un remplacement", () => expect(validerCdd({ motif: "REMPL_ABSENCE", dateDebut: "2027-02-01", dateFin: "", precision: "" }).erreurs.cddPrecision).toBeDefined());
  it("refuse une précision qui commence par une formule de tableur", () => expect(validerCdd({ ...ok, precision: "=1+1" }).erreurs.cddPrecision).toBeDefined());
  it("L1242-8 : signale (sans bloquer) une durée au-delà du maximum légal", () => {
    const r = validerCdd({ ...ok, dateFin: "2028-12-31" });
    expect(r.valeurs).not.toBeNull(); expect(r.avertissements.length).toBe(1);
    expect(validerCdd({ ...ok, dateFin: "2027-12-31" }).avertissements).toEqual([]);
  });
  it("calcule les mois entiers (fin incluse)", () => { expect(moisEntre("2027-01-01", "2027-12-31")).toBe(12); expect(moisEntre("2027-02-01", "2027-02-28")).toBe(1); expect(moisEntre("2027-01-15", "2027-02-14")).toBe(1); });
});

describe("RG-REC-139 : la demande du manager", () => {
  it("un CDD sans motif est refusé, avec les champs en erreur", () => {
    const r = validerDemande({ ...base, typeContrat: "CDD" });
    expect(r.ok).toBe(false); if (!r.ok) expect(Object.keys(r.champs)).toEqual(expect.arrayContaining(["cddMotif", "cddDateDebut"]));
  });
  it("un CDD complet passe et transmet les valeurs", () => {
    const r = validerDemande({ ...base, typeContrat: "CDD", cddMotif: ok.motif, cddDateDebut: ok.dateDebut, cddDateFin: ok.dateFin, cddPrecision: ok.precision });
    expect(r.ok && r.cdd?.motif).toBe("ACCROISSEMENT");
  });
  it("un CDI ignore les champs CDD", () => {
    const r = validerDemande({ ...base, typeContrat: "CDI", cddMotif: "X" });
    expect(r.ok && r.cdd).toBeNull();
  });
});

describe("D-327 : offre de contrat PDF", () => {
  const d = { nom: "DUPONT", prenom: "Léa", intitule: "Chargé de paie", service: "RH", contrat: "CDD", niveau: "TAM N1", essai: "Selon le contrat", delaiReponse: null };
  const texte = (b: Uint8Array) => Buffer.from(b).toString("latin1");
  it("mentionne le motif du CDD quand il est connu", () => {
    const t = texte(genererPdfOffreContrat({ ...d, cdd: { motif: "Accroissement temporaire d'activité (art. L1242-2, 2°)", dates: "du 01/02/2027 au 30/06/2027", precision: null } }, new Date("2026-12-06T10:00:00Z")));
    expect(t).toContain("Motif du CDD"); expect(t).toContain("Accroissement");
  });
  it("laisse « à compléter » quand le motif manque, et rien pour un CDI", () => {
    expect(texte(genererPdfOffreContrat(d, new Date()))).toContain("compl");
    expect(texte(genererPdfOffreContrat({ ...d, contrat: "CDI" }, new Date()))).not.toContain("Motif du CDD");
  });
});

describe("D-327 : le motif n'est jamais lisible par un candidat", () => {
  const fichiers = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? fichiers(p) : [p]; });
  it("seuls les modules RH et manager lisent cdd_informations (aucune page publique ni candidat)", () => {
    const lecteurs = fichiers("src").filter((f) => readFileSync(f, "utf8").includes("cdd_informations")).map((f) => f.replaceAll("\\", "/")).sort();
    expect(lecteurs).toEqual(["src/lib/recrutement/cdd-offre.ts", "src/lib/recrutement/demandes.ts", "src/lib/recrutement/offre-contrat.ts"]);
  });
});

describe("D-327 : fonctions SQL (PGlite, toutes les migrations)", () => {
  let db: PGlite;
  const fn = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
    const dossier = join(__dirname, "..", "supabase", "migrations");
    for (const f of readdirSync(dossier).sort()) await db.exec(readFileSync(join(dossier, f), "utf8"));
    await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
      values (1002,'N','P','1002@x.fr','1990-01-01','2020-01-01','CDI','IT','x','x','Cadre',3000,1,1,1,null,'MANAGER')`);
  }, 120000);
  afterAll(async () => { await db.close(); });
  const V = { intitule: "Développeur web", code_service: "IT", nb_postes: 1, type_contrat: "CDD", justification: "Remplacement d'un congé long." };
  const CDD = { motif: "REMPL_ABSENCE", date_debut: "2027-02-01", date_fin: "", precision: "M. Durand, développeur", salarie_remplace: 1002 };
  const creer = async () => (await fn("select rec_demande_creer_cdd(1002, 'Manager', $1::jsonb, $2::jsonb) as r", [JSON.stringify(V), JSON.stringify(CDD)])).id as string;

  it("RG-REC-139 : la demande CDD enregistre le motif ; l'acceptation le copie sur l'offre (trigger)", async () => {
    const id = await creer();
    expect((await db.query("select motif, date_fin, precision from cdd_informations where demande_id=$1", [id])).rows[0]).toMatchObject({ motif: "REMPL_ABSENCE", date_fin: null, precision: "M. Durand, développeur" });
    const r = await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id]);
    expect((await db.query("select motif, precision from cdd_informations where offre_id=$1", [r.offre_id])).rows[0]).toMatchObject({ motif: "REMPL_ABSENCE", precision: "M. Durand, développeur" });
  });
  it("RG-REC-139 : le RH met à jour le motif de l'offre ; refus si l'offre n'est pas un CDD", async () => {
    const id = await creer();
    const r = await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id]);
    const maj = { motif: "ACCROISSEMENT", date_debut: "2027-03-01", date_fin: "2027-08-31", precision: "Pic d'activité" };
    expect((await fn("select rec_cdd_offre_ecrire($1, 1091, 'RH', $2::jsonb) as r", [r.offre_id, JSON.stringify(maj)])).ok).toBe(true);
    expect((await db.query("select motif, date_fin from cdd_informations where offre_id=$1", [r.offre_id])).rows[0]).toMatchObject({ motif: "ACCROISSEMENT" });
    await db.query("update offres_emploi set type_contrat='CDI' where id=$1", [r.offre_id]);
    expect((await fn("select rec_cdd_offre_ecrire($1, 1091, 'RH', $2::jsonb) as r", [r.offre_id, JSON.stringify(maj)])).code).toBe("REC_CDD_CONTRAT");
  });
  it("la base refuse un motif hors liste et une fin avant le début", async () => {
    await expect(db.query("insert into cdd_informations (offre_id, motif, date_debut) select id, 'BIDON', '2027-01-01' from offres_emploi limit 1")).rejects.toThrow();
    await expect(db.query("insert into cdd_informations (offre_id, motif, date_debut, date_fin) select id, 'ACCROISSEMENT', '2027-02-01', '2027-01-01' from offres_emploi limit 1")).rejects.toThrow();
  });

  it("RG-REC-139 bis (D-428) : motif de remplacement sans salarié refusé par la base ; le salarié suit la demande vers l'offre", async () => {
    const sans = { ...CDD, salarie_remplace: null };
    expect((await fn("select rec_demande_creer_cdd(1002, 'Manager', $1::jsonb, $2::jsonb) as r", [JSON.stringify(V), JSON.stringify(sans)])).code).toBe("REC_CDD_SALARIE");
    const id = await creer();
    const r = await fn("select rec_demande_decider($1, 'acceptee', null, 1091, 'RH') as r", [id]);
    expect((await db.query("select salarie_remplace from cdd_informations where offre_id=$1", [r.offre_id])).rows[0]).toMatchObject({ salarie_remplace: 1002 });
    const maj = { motif: "REMPL_SUSPENSION", date_debut: "2027-03-01", date_fin: "", precision: "Poste de développeur", salarie_remplace: null };
    expect((await fn("select rec_cdd_offre_ecrire($1, 1091, 'RH', $2::jsonb) as r", [r.offre_id, JSON.stringify(maj)])).code).toBe("REC_CDD_SALARIE");
  });
});

describe("RG-REC-139 bis (D-428) : salarié remplacé, règle pure", () => {
  const base = { dateDebut: "2027-02-01", dateFin: "", precision: "Comptable" };
  it("obligatoire pour les trois motifs de remplacement d'un salarié", () => {
    for (const motif of ["REMPL_ABSENCE", "REMPL_TEMPS_PARTIEL", "REMPL_SUSPENSION"]) {
      expect(validerCdd({ ...base, dateFin: "2027-06-30", motif }).erreurs.cddSalarie).toBeDefined();
      expect(validerCdd({ ...base, dateFin: "2027-06-30", motif, salarie: "1002" }).valeurs?.salarie_remplace).toBe(1002);
    }
  });
  it("refuse un identifiant qui n'est pas un nombre", () => {
    expect(validerCdd({ ...base, motif: "REMPL_ABSENCE", salarie: "abc" }).erreurs.cddSalarie).toBeDefined();
  });
  it("ignoré (null) pour un autre motif", () => {
    expect(validerCdd({ ...base, dateFin: "2027-06-30", motif: "ACCROISSEMENT", salarie: "1002" }).valeurs?.salarie_remplace).toBeNull();
  });
});
