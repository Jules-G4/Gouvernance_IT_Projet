/** RG-REC-57 à 59 : contrôles de la candidature publique (fonctions pures). */
import { describe, expect, it } from "vitest";
import { lienCvValide, pdfValide, validerCandidaturePublique, TAILLE_CV_MAX } from "@/lib/recrutement/candidature-publique";

const bonne = { nom: "Dupont", prenom: "Léa", email: "Lea.Dupont@exemple.test", telephone: "", accordVivier: false, infoLue: true, cvLien: "" };

describe("validation de la candidature publique", () => {
  it("une saisie correcte est acceptée, e-mail mis en minuscules, téléphone vide devient null", () => {
    const r = validerCandidaturePublique(bonne);
    expect(r).toEqual({ ok: true, valeurs: { nom: "Dupont", prenom: "Léa", email: "lea.dupont@exemple.test", telephone: null, accordVivier: false, cvLien: null } });
  });
  it("l'information RGPD doit être lue : sans elle, pas d'envoi", () => {
    const r = validerCandidaturePublique({ ...bonne, infoLue: false });
    expect(r).toMatchObject({ ok: false, champs: { info: expect.any(String) } });
  });
  it("la case vivier n'est acceptée que cochée (jamais pré-cochée par défaut)", () => {
    expect(validerCandidaturePublique({ ...bonne, accordVivier: undefined })).toMatchObject({ ok: true, valeurs: { accordVivier: false } });
    expect(validerCandidaturePublique({ ...bonne, accordVivier: "oui" })).toMatchObject({ ok: true, valeurs: { accordVivier: true } });
  });
  it("nom, prénom, e-mail et téléphone sont contrôlés champ par champ", () => {
    const r = validerCandidaturePublique({ ...bonne, nom: "   ", prenom: "x".repeat(101), email: "pas un mail", telephone: "1".repeat(21) });
    expect(r).toMatchObject({ ok: false, champs: { nom: expect.any(String), prenom: expect.any(String), email: expect.any(String), telephone: expect.any(String) } });
  });
});

describe("CV", () => {
  it("un vrai PDF de moins de 2 Mo est accepté", () => {
    const pdf = new TextEncoder().encode("%PDF-1.4\n...");
    expect(pdfValide(pdf)).toBe(true);
  });
  it("une image renommée en .pdf, un fichier vide, ou trop lourd, sont refusés", () => {
    expect(pdfValide(new TextEncoder().encode("\x89PNG\r\n"))).toBe(false);
    expect(pdfValide(new Uint8Array(0))).toBe(false);
    const gros = new Uint8Array(TAILLE_CV_MAX + 1);
    gros.set(new TextEncoder().encode("%PDF-"), 0);
    expect(pdfValide(gros)).toBe(false);
  });
  it("un lien de CV doit être en HTTPS et de 255 caractères au plus", () => {
    expect(lienCvValide("https://exemple.test/cv")).toBe(true);
    expect(lienCvValide("http://exemple.test/cv")).toBe(false);
    expect(lienCvValide("https://" + "a".repeat(260))).toBe(false);
    expect(lienCvValide(null)).toBe(true);
  });
});
