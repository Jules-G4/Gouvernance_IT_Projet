// D-334 / RG-REC-141 à 145 : signature électronique simple de l'offre de contrat (règles pures, PDF déterministe, fonctions SQL sur PGlite)
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { genererPdfOffreContrat, type DonneesOffreContrat } from "@/lib/recrutement/pdf";
import {
  empreinteDocument, empreinteLienSignature, empreinteVisiteur, expirationLien, nouveauSecretSignature, secretSignatureValide, validerConditions, validerDecision,
} from "@/lib/recrutement/signature-regles";

const d: DonneesOffreContrat = { nom: "DUPONT", prenom: "Léa", intitule: "Chargé de paie", service: "RH", contrat: "CDI", niveau: "TAM N1", essai: "2 mois", delaiReponse: null, conditions: { remuneration: "38 000 € brut par an", dateEntree: "2027-02-01", lieu: "Lyon" } };
const edite = new Date("2026-12-06T10:00:00Z");
const texte = (b: Uint8Array) => Buffer.from(b).toString("latin1");

describe("RG-REC-141 : document déterministe et empreinte", () => {
  it("le même document, à la même date d'édition, donne la même empreinte", () => {
    expect(empreinteDocument(genererPdfOffreContrat(d, edite))).toBe(empreinteDocument(genererPdfOffreContrat(d, edite)));
  });
  it("toute modification du document change l'empreinte (condition, poste, motif du CDD)", () => {
    const e0 = empreinteDocument(genererPdfOffreContrat(d, edite));
    expect(empreinteDocument(genererPdfOffreContrat({ ...d, conditions: { ...d.conditions!, remuneration: "40 000 € brut par an" } }, edite))).not.toBe(e0);
    expect(empreinteDocument(genererPdfOffreContrat({ ...d, intitule: "Autre poste" }, edite))).not.toBe(e0);
  });
  it("les conditions saisies remplacent les zones à compléter", () => {
    expect(texte(genererPdfOffreContrat(d, edite))).toContain("38 000");
    expect(texte(genererPdfOffreContrat({ ...d, conditions: null }, edite))).not.toContain("38 000");
  });
});

describe("RG-REC-142 : secret du lien", () => {
  it("secret aléatoire valide, empreinte sans le secret, expiration à 14 jours", () => {
    const a = nouveauSecretSignature();
    expect(secretSignatureValide(a)).toBe(true); expect(secretSignatureValide("court")).toBe(false);
    expect(empreinteLienSignature(a)).toMatch(/^[0-9a-f]{64}$/); expect(empreinteLienSignature(a)).not.toContain(a);
    expect(expirationLien(new Date("2026-12-06T10:00:00Z")).toISOString()).toBe("2026-12-20T10:00:00.000Z");
    expect(empreinteVisiteur("s", "1.2.3.4")).not.toContain("1.2.3.4");
  });
});

describe("RG-REC-143 : décision du candidat", () => {
  it("accepter exige un nom et la case cochée ; refuser n'exige rien", () => {
    expect(validerDecision({ decision: "signee", nom: "Léa Dupont", lu: true })).toMatchObject({ ok: true, nom: "Léa Dupont" });
    expect(validerDecision({ decision: "signee", nom: "", lu: true }).ok).toBe(false);
    expect(validerDecision({ decision: "signee", nom: "Léa Dupont", lu: false }).ok).toBe(false);
    expect(validerDecision({ decision: "refusee" })).toMatchObject({ ok: true, decision: "refusee", nom: "" });
    expect(validerDecision({ decision: "peut-être" }).ok).toBe(false);
  });
  it("les conditions saisies par le RH sont contrôlées", () => {
    expect(validerConditions({ remuneration: "38 000 € brut", dateEntree: "2027-02-01", lieu: "Lyon" }, "2026-12-06").ok).toBe(true);
    const r = validerConditions({ remuneration: "=1+1", dateEntree: "2026-01-01", lieu: "" }, "2026-12-06");
    expect(r.ok).toBe(false); if (!r.ok) expect(Object.keys(r.champs).sort()).toEqual(["dateEntree", "lieu", "remuneration"]);
  });
});

describe("RG-REC-144 : fonctions SQL", () => {
  let db: PGlite; let carte: string; const secret = nouveauSecretSignature();
  const fn = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
    const dossier = join(__dirname, "..", "supabase", "migrations");
    for (const f of readdirSync(dossier).sort()) await db.exec(readFileSync(join(dossier, f), "utf8"));
    const o = await db.query("insert into offres_emploi (intitule, code_service, type_contrat, niveau_classification, statut) values ('Chargé de paie','RH','CDI','TAM N1','publiee') returning id");
    const c = await db.query("insert into candidatures (offre_id, nom, prenom, email, source, date_candidature, colonne) values ($1,'DUPONT','Léa','l@x.fr','Autre','2026-12-01','Offre envoyée') returning id", [(o.rows[0] as { id: string }).id]);
    carte = (c.rows[0] as { id: string }).id;
  }, 120000);
  afterAll(async () => { await db.close(); });
  const demander = (s: string, doc = "a".repeat(64), expire = "2099-01-01T00:00:00Z") => fn("select rec_signature_demander($1, $2, $3, now(), $4::timestamptz, '{\"remuneration\":\"x\"}'::jsonb, 1091, 'RH') as r", [carte, empreinteLienSignature(s), doc, expire]);

  it("demander puis signer : une seule décision, empreinte du document vérifiée, preuve enregistrée", async () => {
    expect((await demander(secret)).ok).toBe(true);
    const lien = empreinteLienSignature(secret);
    expect((await fn("select rec_signature_decider($1, 'signee', 'Léa Dupont', $2, 'v') as r", [lien, "b".repeat(64)])).code).toBe("REC_SIGNATURE_EXPIREE"); // document modifié
    expect((await fn("select rec_signature_decider($1, 'signee', 'Lé', $2, 'v') as r", [lien, "a".repeat(64)])).code).toBe("REC_SIGNATURE_EXPIREE"); // nom trop court
    expect((await fn("select rec_signature_decider($1, 'signee', 'Léa Dupont', $2, 'visiteur-haché') as r", [lien, "a".repeat(64)])).ok).toBe(true);
    expect((await db.query("select statut, nom_saisi, empreinte_visiteur, decide_le is not null as date from signatures_offre where empreinte_lien=$1", [lien])).rows[0]).toMatchObject({ statut: "signee", nom_saisi: "Léa Dupont", empreinte_visiteur: "visiteur-haché", date: true });
    expect((await fn("select rec_signature_decider($1, 'refusee', '', $2, 'v') as r", [lien, "a".repeat(64)])).code).toBe("REC_SIGNATURE_DEJA");
  });
  it("un nouveau lien annule l'ancien en attente ; un lien expiré ou inconnu est refusé", async () => {
    const s1 = nouveauSecretSignature(), s2 = nouveauSecretSignature(), s3 = nouveauSecretSignature();
    await demander(s1); await demander(s2);
    expect((await fn("select rec_signature_decider($1, 'refusee', '', $2, 'v') as r", [empreinteLienSignature(s1), "a".repeat(64)])).code).toBe("REC_SIGNATURE_DEJA");
    await db.query("update signatures_offre set statut='annulee' where empreinte_lien=$1", [empreinteLienSignature(s2)]);
    await demander(s3, "a".repeat(64), "2000-01-01T00:00:00Z");
    expect((await fn("select rec_signature_decider($1, 'refusee', '', $2, 'v') as r", [empreinteLienSignature(s3), "a".repeat(64)])).code).toBe("REC_SIGNATURE_EXPIREE");
    expect((await fn("select rec_signature_decider($1, 'refusee', '', $2, 'v') as r", ["0".repeat(64), "a".repeat(64)])).code).toBe("REC_INTROUVABLE");
  });
  it("le journal trace la demande et la décision sans nom ni lien", async () => {
    const j = (await db.query("select evenement, detail, ancienne_valeur, nouvelle_valeur, auteur_libelle from journal_recrutement where evenement like 'signature_%'")).rows;
    expect(j.length).toBeGreaterThanOrEqual(2); expect(JSON.stringify(j)).not.toContain("Léa Dupont");
  });
});
