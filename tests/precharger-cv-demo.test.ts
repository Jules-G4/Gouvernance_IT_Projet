/** CV fictifs du pré-chargement du recrutement : partie pure (RG-REC-18 : PDF, 2 Mo au plus, « %PDF- »). */
import { describe, expect, it } from "vitest";
import { CANDIDATS_DEMO_CV, choisirCandidats, genererPdfFictif, pdfAcceptable, type CarteCv } from "../scripts/cv-demo";
import { controlerFichierCv } from "@/lib/recrutement/regles";

const carte = (prenom: string, nom: string, colonne: string, cv_type: string | null = null): CarteCv => ({ id: `${nom}-id`, offre_id: "o1", nom, prenom, colonne, cv_type });
const texte = (o: Uint8Array) => Buffer.from(o).toString("latin1");

describe("PDF fictif (RG-REC-18)", () => {
  it("commence par %PDF-, pèse moins de 100 Ko et passe le contrôle de téléversement", () => {
    for (const c of CANDIDATS_DEMO_CV) {
      const o = genererPdfFictif(c.prenom, c.nom);
      expect(texte(o).startsWith("%PDF-")).toBe(true);
      expect(o.length).toBeLessThan(100 * 1024);
      expect(controlerFichierCv("cv.pdf", o)).toBe("ok");
      expect(pdfAcceptable(o)).toBe(true);
    }
  });
  it("contient la mention fictive et le nom du candidat, rien d'autre de personnel", () => {
    const t = texte(genererPdfFictif("Léa", "MARCHAND"));
    expect(t).toContain("Document fictif \x97 projet p\xe9dagogique");
    expect(t).toContain("L\xe9a MARCHAND");
    expect(t).not.toMatch(/@|\d{2} \d{2} \d{2}/);
  });
  it("a une table xref exacte (offsets réels des objets)", () => {
    const t = texte(genererPdfFictif("Hugo", "LEROY"));
    const debut = Number(/startxref\n(\d+)/.exec(t)![1]);
    expect(t.slice(debut, debut + 4)).toBe("xref");
    const offsets = [...t.slice(debut).matchAll(/(\d{10}) 00000 n/g)].map((m) => Number(m[1]));
    expect(offsets).toHaveLength(5);
    offsets.forEach((p, i) => expect(t.slice(p, p + `${i + 1} 0 obj`.length)).toBe(`${i + 1} 0 obj`));
  });
  it("échappe les parenthèses d'un nom", () => {
    expect(texte(genererPdfFictif("A(b)", "C\\D"))).toContain("A\\(b\\) C\\\\D");
  });
});

describe("Choix des candidats à traiter", () => {
  const base = [carte("Léa", "MARCHAND", "Entretien planifié"), carte("Karim", "BENALI", "Refusé"), carte("Julie", "ROUSSEAU", "Offre envoyée"), carte("Hugo", "LEROY", "Intégré")];
  it("traite les cartes ouvertes sans CV et met de côté les cartes fermées (Refusé, Intégré)", () => {
    const r = choisirCandidats(base);
    expect(r.aTraiter.map((c) => c.nom)).toEqual(["MARCHAND", "ROUSSEAU"]);
    expect(r.fermees.map((c) => c.nom)).toEqual(["BENALI", "LEROY"]);
    expect(r.dejaCv).toEqual([]);
    expect(r.introuvables).toEqual([]);
  });
  it("idempotence : un candidat qui a déjà un CV (pdf ou lien) n'est pas retraité", () => {
    const r = choisirCandidats(base.map((c) => (c.nom === "MARCHAND" ? { ...c, cv_type: "pdf" } : c.nom === "ROUSSEAU" ? { ...c, cv_type: "lien" } : c)));
    expect(r.aTraiter).toEqual([]);
    expect(r.dejaCv.map((c) => c.nom)).toEqual(["MARCHAND", "ROUSSEAU"]);
  });
  it("signale un candidat absent sans échouer", () => {
    const r = choisirCandidats([carte("Léa", "MARCHAND", "Nouveau")]);
    expect(r.aTraiter).toHaveLength(1);
    expect(r.introuvables).toEqual(["Karim BENALI", "Julie ROUSSEAU", "Hugo LEROY"]);
  });
  it("ignore un homonyme hors liste", () => {
    expect(choisirCandidats([carte("Paul", "DURAND", "Nouveau")]).aTraiter).toEqual([]);
  });
});
