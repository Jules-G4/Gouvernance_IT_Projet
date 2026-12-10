// D-322 (RG-REC-COO-01 à 04) : cooptation
import { describe, expect, it } from "vitest";
import { lireSaisieCooptation, validerCooptation } from "@/lib/recrutement/cooptation-regles";

const ok = { prenom: "Léa", nom: "Durand", email: "lea.durand@example.org", message: "Très bon profil", accord: true };
describe("D-322 cooptation", () => {
  it("saisie valide : aucune erreur", () => expect(validerCooptation(ok)).toEqual({}));
  it("l'accord de la personne est obligatoire", () => expect(validerCooptation({ ...ok, accord: false }).accord).toBeTruthy());
  it("e-mail, longueur du message et formule refusés", () => {
    expect(validerCooptation({ ...ok, email: "pas-un-mail" }).email).toBeTruthy();
    expect(validerCooptation({ ...ok, message: "x".repeat(301) }).message).toBeTruthy();
    expect(validerCooptation({ ...ok, nom: "=SOMME(A1)" }).prenom).toBeTruthy();
  });
  it("lecture d'une saisie brute : types inattendus ignorés, e-mail en minuscules, accord strict", () => {
    const s = lireSaisieCooptation({ prenom: " Léa ", nom: 12, email: "LEA@Example.org", message: null, accord: "oui" });
    expect(s).toEqual({ prenom: "Léa", nom: "", email: "lea@example.org", message: "", accord: false });
    expect(lireSaisieCooptation(null).accord).toBe(false);
  });
});

// D-397 : une recommandation crée directement une candidature « Recommandation » (plus d'acceptation RH)
import { SOURCES, SOURCES_SAISIE } from "@/lib/recrutement/regles";
import { SOURCE_DE_CODE } from "@/lib/recrutement/filtre-codes";
describe("D-397 recommandation", () => {
  it("« Recommandation » est une source ; « Cooptation » reste lisible (historique) mais n'est plus saisie", () => {
    expect(SOURCES).toContain("Recommandation");
    expect(SOURCES).toContain("Cooptation");
    expect(SOURCES_SAISIE).toContain("Recommandation");
    expect(SOURCES_SAISIE).not.toContain("Cooptation");
    expect(SOURCE_DE_CODE("recommandation")).toBe("Recommandation");
  });
});
