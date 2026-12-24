// D-265 : règles pures du dossier d'arrivée (RG-REC-110 à 114)
import { describe, expect, it } from "vitest";
import { alerteDpae, controlerFichier, controlerInfos, etatDossier, finValiditeLien, piecesObligatoires, typeDuFichier } from "@/lib/recrutement/arrivee-regles";

const pdf = Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d, 1, 2]);
describe("fichiers (RG-REC-112)", () => {
  it("le type vient du contenu : PDF, JPG, PNG acceptés, tout le reste refusé", () => {
    expect(typeDuFichier(pdf)).toBe("pdf");
    expect(typeDuFichier(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]))).toBe("jpg");
    expect(typeDuFichier(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("png");
    expect(controlerFichier(Uint8Array.from([0x4d, 0x5a, 0, 0]))).toEqual({ ok: false, code: "ONB_FICHIER_TYPE" }); // exécutable renommé en .pdf
  });
  it("vide et plus de 5 Mo refusés", () => {
    expect(controlerFichier(new Uint8Array(0))).toEqual({ ok: false, code: "ONB_FICHIER_VIDE" });
    const gros = new Uint8Array(5 * 1024 * 1024 + 1); gros.set(pdf);
    expect(controlerFichier(gros)).toEqual({ ok: false, code: "ONB_FICHIER_TROP_GROS" });
    expect(controlerFichier(pdf)).toEqual({ ok: true, genre: "pdf" });
  });
  it("pièces obligatoires : titre de séjour seulement si la case est cochée", () => {
    expect(piecesObligatoires(false)).toEqual(["contrat", "identite", "secu", "rib"]);
    expect(piecesObligatoires(true)).toContain("sejour");
  });
});
describe("informations modifiables (RG-REC-111)", () => {
  it("valeurs valides", () => {
    expect(controlerInfos({ nom: " ROUSSEAU ", prenom: "Julie-Anne", naissance: "1995-05-05" }, "2027-01-04").valeurs).toEqual({ nom: "ROUSSEAU", prenom: "Julie-Anne", naissance: "1995-05-05" });
  });
  it("caractère de formule, vide, moins de 16 ans, date impossible refusés", () => {
    expect(controlerInfos({ nom: "R", prenom: "=CMD", naissance: "1995-05-05" }, "2027-01-04").erreurs.prenom).toBeTruthy();
    expect(controlerInfos({ nom: "", prenom: "J", naissance: "1995-05-05" }, "2027-01-04").erreurs.nom).toBeTruthy();
    expect(controlerInfos({ nom: "R", prenom: "J", naissance: "2012-01-05" }, "2027-01-04").erreurs.naissance).toContain("16 ans");
    expect(controlerInfos({ nom: "R", prenom: "J", naissance: "1995-02-31" }, "2027-01-04").erreurs.naissance).toBeTruthy();
  });
});
describe("alertes DPAE (RG-REC-114)", () => {
  it("J-7 attention, J-3 urgent, J-1 et au-delà bloquant, rien avant ni après la DPAE", () => {
    expect(alerteDpae("2027-01-04", "2026-12-20", "non_transmis")).toBeNull();
    expect(alerteDpae("2027-01-04", "2026-12-28", "non_transmis")).toMatchObject({ niveau: "attention", jours: 7 });
    expect(alerteDpae("2027-01-04", "2027-01-01", "transmis")).toMatchObject({ niveau: "urgent", jours: 3 });
    expect(alerteDpae("2027-01-04", "2027-01-03", "transmis")).toMatchObject({ niveau: "bloquant" });
    expect(alerteDpae("2027-01-04", "2027-01-10", "transmis")).toMatchObject({ niveau: "bloquant", jours: -6 });
    expect(alerteDpae("2027-01-04", "2027-01-03", "dpae_faite")).toBeNull();
  });
});
describe("lien d'accès (RG-REC-110)", () => {
  it("valable 7 jours, jamais après la date d'arrivée", () => {
    expect(finValiditeLien("2026-12-20", "2027-01-04")).toBe("2026-12-27");
    expect(finValiditeLien("2026-12-30", "2027-01-04")).toBe("2027-01-04");
  });
  it("état du dossier en texte", () => {
    expect(etatDossier({ accesEnvoye: false, statut: "non_transmis" })).toBe("acces_non_donne");
    expect(etatDossier({ accesEnvoye: true, statut: "non_transmis" })).toBe("en_cours");
    expect(etatDossier({ accesEnvoye: true, statut: "transmis" })).toBe("transmis");
  });
});
