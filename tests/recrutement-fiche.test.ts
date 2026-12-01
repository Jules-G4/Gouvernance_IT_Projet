/** Fiche candidat, notes et CV : droits côté serveur (CT-RB, RG-REC-17 à 21, rgpd §5.1, §7). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ctx, monde, brancher, CARTE, type Monde } from "./aides-recrutement";

let m: Monde;
let f: typeof import("@/lib/recrutement/fiche");
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  brancher(m);
  f = await import("@/lib/recrutement/fiche");
});
const refuses = [
  ["1094 (supérieur du manager de l'offre)", ctx(1094, "MANAGER", "manager")],
  ["1004 (collaborateur, même interlocuteur d'un entretien)", ctx(1004, "COLLABORATEUR", "collaborateur")],
  ["RH_ADMIN en vue manager", ctx(1091, "RH_ADMIN", "manager")],
] as const;

describe("Fiche et notes : qui lit (RG-REC-17, 20)", () => {
  for (const [nom, c] of refuses) {
    it(`${nom} : fiche, notes, ajout de note, CV refusés sans aucune donnée`, async () => {
      expect(await f.ficheCandidat(c, CARTE)).toEqual({ statut: "refuse" });
      expect(await f.notesCandidat(c, CARTE)).toEqual({ statut: "refuse" });
      expect(await f.ajouterNote(c, CARTE, "x", null)).toEqual({ statut: "refuse" });
      expect(await f.adresseTemporaireCv(c, CARTE)).toEqual({ statut: "refuse" });
      expect(await f.definirCvLien(c, CARTE, "https://exemple.org/cv")).toEqual({ statut: "refuse" });
      expect(m.appels.filter((a) => a.nom.startsWith("rec_") && a.nom !== "rec_tracer")).toEqual([]);
    });
  }
  it("le manager rattaché 1002 et le RH 1091 lisent la fiche ; les notes ne viennent pas avec la fiche", async () => {
    const r = await f.ficheCandidat(ctx(1002, "MANAGER", "manager"), CARTE);
    if (r.statut !== "ok") throw new Error();
    expect(r.fiche.email).toBe("lea.marchand@example.org");
    expect(JSON.stringify(r)).not.toContain("Bonne maîtrise");
    const n = await f.notesCandidat(ctx(1091, "RH_ADMIN", "rh"), CARTE);
    expect(n.statut === "ok" && n.notes[0].texte).toBe("Bonne maîtrise de la paie");
  });
  it("RG-REC-19, D-179 : sans poste de référence ni titulaire actif, le comparatif est impossible ; aucun score ni rang (le seul pourcentage est la correspondance des compétences, RG-REC-69)", async () => {
    const r = await f.ficheCandidat(ctx(1002, "MANAGER", "manager"), CARTE);
    if (r.statut !== "ok") throw new Error();
    expect(r.fiche.comparatif).toBeNull();
    expect(JSON.stringify(r)).not.toMatch(/score|rang|classement/i);
    expect(Object.keys(r.fiche.correspondance).sort()).toEqual(["couvertes", "demandees", "enPlus", "manquantes", "pourcentage"]);
  });
  it("RG-REC-21 : conservation en cours, puis 2 ans après le refus", async () => {
    const mgr = ctx(1002, "MANAGER", "manager");
    let r = await f.ficheCandidat(mgr, CARTE);
    expect(r.statut === "ok" && r.fiche.conservation).toEqual({ genre: "en_cours" });
    Object.assign(m.tables.candidatures[0], { colonne: "Refusé", refuse_le: "2026-12-17T10:00:00Z" });
    r = await f.ficheCandidat(mgr, CARTE);
    expect(r.statut === "ok" && r.fiche.conservation).toEqual({ genre: "refus", jusqua: "2028-12-17" });
  });
  it("RG-REC-20 : une note de plus de 2 000 caractères n'atteint pas la base ; le texte n'est jamais passé au journal", async () => {
    expect(await f.ajouterNote(ctx(1002, "MANAGER", "manager"), CARTE, "x".repeat(2001), null)).toMatchObject({ code: "REC_NOTE_LONGUE" });
    await f.ajouterNote(ctx(1002, "MANAGER", "manager"), CARTE, "texte secret", null);
    const a = m.appels.find((x) => x.nom === "rec_ajouter_note");
    expect(a?.args).toMatchObject({ p_auteur: 1002, p_texte: "texte secret" });
    expect(m.appels.filter((x) => x.nom === "rec_tracer").some((x) => JSON.stringify(x).includes("texte secret"))).toBe(false);
  });
});

describe("CV (RG-REC-18)", () => {
  const mgr = ctx(1002, "MANAGER", "manager");
  const pdf = new TextEncoder().encode("%PDF-1.4 fictif");
  it("PDF valide : enregistré sous un nom généré, jamais le nom d'origine ni celui du candidat", async () => {
    expect(await f.definirCvFichier(mgr, CARTE, "cv-lea-marchand.pdf", pdf)).toEqual({ statut: "ok" });
    const a = m.appels.find((x) => x.nom === "rec_definir_cv")!;
    expect(String(a.args.p_chemin)).toMatch(/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.pdf$/);
    expect(String(a.args.p_chemin)).not.toMatch(/marchand/i);
  });
  it("fichier .docx, image renommée en .pdf, fichier vide ou trop lourd : refusés avant le stockage", async () => {
    expect(await f.definirCvFichier(mgr, CARTE, "cv.docx", pdf)).toMatchObject({ code: "REC_CV_EXTENSION" });
    expect(await f.definirCvFichier(mgr, CARTE, "i.pdf", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]))).toMatchObject({ code: "REC_CV_CONTENU" });
    expect(await f.definirCvFichier(mgr, CARTE, "v.pdf", new Uint8Array(0))).toMatchObject({ code: "REC_CV_VIDE" });
    expect(await f.definirCvFichier(mgr, CARTE, "g.pdf", new Uint8Array(2 * 1024 * 1024 + 1))).toMatchObject({ code: "REC_CV_TAILLE" });
    expect(m.appels.some((x) => x.nom === "rec_definir_cv")).toBe(false);
  });
  it("lien : https obligatoire, sans identifiant", async () => {
    expect(await f.definirCvLien(mgr, CARTE, "http://exemple.org/cv")).toMatchObject({ code: "REC_CV_LIEN" });
    expect(await f.definirCvLien(mgr, CARTE, "https://u:p@exemple.org/cv")).toMatchObject({ code: "REC_CV_LIEN" });
    expect(await f.definirCvLien(mgr, CARTE, "https://exemple.org/cv")).toEqual({ statut: "ok" });
  });
  it("l'ouverture donne une adresse temporaire seulement après le contrôle de droit", async () => {
    const r = await f.adresseTemporaireCv(ctx(1091, "RH_ADMIN", "rh"), CARTE);
    expect(r.statut === "ok" && r.url).toContain("https://stockage.test/");
  });
});
