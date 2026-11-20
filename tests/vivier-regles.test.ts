/** Règles pures du vivier : étiquettes, expiration, rappel, recherche (RG-VIV-06, 07, 09, 10). */
import { describe, expect, it } from "vitest";
import {
  aCompetence, comparerAlphabetique, contientNom, controlerEtiquettes, ETIQUETTES, expirationVivier, expireBientot, estExpiree, TEXTE_INFORMATION,
} from "@/lib/recrutement/vivier-regles";

describe("RG-VIV-09 : date d'expiration = consentement + 2 ans", () => {
  it("cas de la règle : 18/12/2026, 29/02/2028 (devient le 28/02), 28/02/2027, 31/12/2026", () => {
    expect(expirationVivier("2026-12-18")).toBe("2028-12-18");
    expect(expirationVivier("2028-02-29")).toBe("2030-02-28");
    expect(expirationVivier("2027-02-28")).toBe("2029-02-28");
    expect(expirationVivier("2026-12-31")).toBe("2028-12-31");
  });
  it("active jusqu'à l'expiration incluse, expirée le lendemain", () => {
    expect(estExpiree("2028-12-18", "2028-12-18")).toBe(false);
    expect(estExpiree("2028-12-18", "2028-12-19")).toBe(true);
  });
});

describe("RG-VIV-10 : « Expire bientôt » dès 30 jours avant l'expiration", () => {
  it("expiration 18/12/2028 : pas de badge le 17/11/2028, badge le 18/11/2028, plus de badge une fois expirée", () => {
    expect(expireBientot("2028-12-18", "2028-11-17")).toBe(false);
    expect(expireBientot("2028-12-18", "2028-11-18")).toBe(true);
    expect(expireBientot("2028-12-18", "2028-12-18")).toBe(true);
    expect(expireBientot("2028-12-18", "2028-12-19")).toBe(false);
  });
});

describe("RG-VIV-06 : 12 étiquettes fermées, 1 à 3, au moins un domaine, au plus un niveau", () => {
  it("12 valeurs (9 domaines + 3 niveaux)", () => expect(ETIQUETTES).toHaveLength(12));
  it("valides : un domaine ; domaine + niveau ; trois étiquettes", () => {
    expect(controlerEtiquettes(["RH"])).toBeNull();
    expect(controlerEtiquettes(["RH", "EMPLOYE"])).toBeNull();
    expect(controlerEtiquettes(["RH", "IT", "CADRE"])).toBeNull();
  });
  it("refusées : vide, hors liste (« Sympathique »), 4 étiquettes, deux niveaux, aucun domaine, doublon", () => {
    expect(controlerEtiquettes([])).toBe("VIV_DOMAINE");
    expect(controlerEtiquettes(["Sympathique"])).toBe("VIV_ETIQUETTE_INCONNUE");
    expect(controlerEtiquettes(["RH", "IT", "LOG", "MKT"])).toBe("VIV_ETIQUETTES_TROP");
    expect(controlerEtiquettes(["RH", "TAM", "CADRE"])).toBe("VIV_ETIQUETTES_TROP");
    expect(controlerEtiquettes(["CADRE"])).toBe("VIV_DOMAINE");
    expect(controlerEtiquettes(["RH", "RH"])).toBe("VIV_ETIQUETTE_INCONNUE");
    expect(controlerEtiquettes("RH")).toBe("VIV_DOMAINE");
  });
});

describe("RG-VIV-07 : recherche par égalité exacte, ordre alphabétique", () => {
  it("compétence : « sirh » trouve « SIRH » ; « Excel » ne trouve pas « Microsoft Excel »", () => {
    expect(aCompetence(["SIRH", "Recrutement"], " sirh ")).toBe(true);
    expect(aCompetence(["Microsoft Excel"], "Excel")).toBe(false);
    expect(aCompetence(["Gestion de la paie"], "gestion de la paié")).toBe(true);
  });
  it("nom ou prénom : « contient », sans casse ni accent", () => {
    expect(contientNom("BENALI", "Karim", "ben")).toBe(true);
    expect(contientNom("MARCHAND", "Léa", "lea")).toBe(true);
    expect(contientNom("MARCHAND", "Léa", "xyz")).toBe(false);
  });
  it("BENALI avant MARCHAND, sans score", () => {
    const l = [{ nom: "MARCHAND", prenom: "Léa" }, { nom: "BENALI", prenom: "Karim" }].sort(comparerAlphabetique);
    expect(l.map((x) => x.nom)).toEqual(["BENALI", "MARCHAND"]);
  });
});

describe("RG-VIV-04 : texte d'information fixe (avis RGPD §3, V-02 destinataires, V-04 liberté)", () => {
  const t = TEXTE_INFORMATION.paragraphes.join(" ");
  it("cite la durée, le retrait, les destinataires, l'absence de décision automatique et la liberté du choix", () => {
    for (const mot of ["2 ans", "retirer votre accord", "responsable de cette offre", "Aucune décision automatique", "refuser n'a aucune conséquence"]) expect(t).toContain(mot);
  });
});
