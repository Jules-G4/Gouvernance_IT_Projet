/** RG-REC-119 (D-281) : offre de contrat de travail en PDF (mentions, période d'essai, droits, trace, aucune donnée interdite). */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { enWinAnsi, essaiOffre, genererPdfOffreContrat, NOM_PDF_OFFRE_CONTRAT, offreContratPossible } from "@/lib/recrutement/pdf";
import { brancher, ctx, monde, CARTE, type Monde } from "./aides-recrutement";

const texte = (b: Uint8Array) => Buffer.from(b).toString("latin1");
const contient = (t: string, mot: string) => t.includes(texte(enWinAnsi(mot)).replace(/[()\\]/g, (c) => "\\" + c));

describe("RG-REC-119 : règles pures", () => {
  it("point 1 : possible en « Offre envoyée » ou « Intégré » seulement", () => {
    for (const c of ["Offre envoyée", "Intégré"]) expect(offreContratPossible(c, "CDI"), c).toBe(true);
    for (const c of ["Nouveau", "Présélectionné", "Entretien planifié", "Refusé"]) expect(offreContratPossible(c, "CDI"), c).toBe(false);
  });
  it("point 2 : ni stage ni freelance (pas de contrat de travail)", () => {
    expect(offreContratPossible("Offre envoyée", "Stage")).toBe(false);
    expect(offreContratPossible("Offre envoyée", "Freelance")).toBe(false);
    expect(offreContratPossible("Offre envoyée", "CDD")).toBe(true);
  });
  it("point 3 : période d'essai maximale du CDI selon la catégorie (L1221-19), « selon le contrat » en CDD et alternance", () => {
    expect(essaiOffre("CDI", "Employé")).toMatch(/^2 mois au plus/);
    expect(essaiOffre("CDI", "TAM")).toMatch(/^3 mois au plus/);
    expect(essaiOffre("CDI", "Cadre")).toMatch(/^4 mois au plus/);
    expect(essaiOffre("CDD", "Cadre")).toMatch(/^Selon le contrat/);
    expect(essaiOffre("Alternance", null)).toMatch(/^Selon le contrat/);
    expect(essaiOffre("CDI", null)).toBe("Sans objet");
  });
});

describe("RG-REC-119 : PDF", () => {
  const d = { nom: "ROUSSEAU", prenom: "Julie", intitule: "Chargé(e) de paie", service: "RH", contrat: "CDI", niveau: "Employé N3", essai: essaiOffre("CDI", "Employé"), delaiReponse: "2027-01-08" };
  it("mentions de l'offre (emploi, contrat, essai, zones rémunération et date d'entrée), bandeau fictif, signatures ; PDF valide", () => {
    const t = texte(genererPdfOffreContrat(d, new Date("2026-12-22T09:00:00Z")));
    expect(t.startsWith("%PDF-1.4")).toBe(true);
    for (const mot of ["Offre de contrat de travail", "Document fictif — projet pédagogique", "Julie ROUSSEAU", "Chargé(e) de paie", "CDI", "Employé N3", "2 mois au plus",
      "Rémunération annuelle brute :", "Date d'entrée en fonction :", "Lieu de travail :", "08/01/2027", "Bon pour accord", "Page 1 / 1"]) expect(contient(t, mot), mot).toBe(true);
    expect(t).not.toMatch(/@|example\.org|06 39|naissance/i);
    const xref = Number(/startxref\n(\d+)/.exec(t)![1]);
    expect(t.slice(xref, xref + 4)).toBe("xref");
  });
  it("sans délai saisi : pas de date inventée ; nom de fichier sans le nom de la personne (D-212)", () => {
    const t = texte(genererPdfOffreContrat({ ...d, delaiReponse: null }, new Date("2026-12-22T09:00:00Z")));
    expect(contient(t, "08/01/2027")).toBe(false);
    expect(NOM_PDF_OFFRE_CONTRAT).not.toMatch(/ROUSSEAU|Julie/);
  });
});

describe("RG-REC-119 : droits côté serveur et trace", () => {
  let m: Monde;
  let o: typeof import("@/lib/recrutement/offre-contrat");
  beforeEach(async () => {
    vi.resetModules();
    m = monde();
    m.tables.candidatures[0].colonne = "Offre envoyée";
    m.tables.candidatures[0].offre_delai_reponse = "2027-01-08";
    brancher(m);
    o = await import("@/lib/recrutement/offre-contrat");
  });
  const rh = ctx(1091, "RH_ADMIN", "rh");
  it("le RH gestionnaire de l'offre obtient les données ; l'export est tracé sans donnée du candidat", async () => {
    const r = await o.donneesOffreContrat(rh, CARTE);
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.donnees).toMatchObject({ nom: "MARCHAND", prenom: "Léa", intitule: "Chargé(e) de paie", contrat: "CDI", delaiReponse: "2027-01-08" });
    expect(r.donnees.essai).toMatch(/^2 mois au plus/);
    expect(JSON.stringify(r)).not.toMatch(/example\.org|06 39/);
    const t = m.appels.find((a) => a.nom === "rec_tracer" && (a.args as { p_evenement: string }).p_evenement === "export_pdf");
    expect(t?.args).toMatchObject({ p_auteur: 1091, p_detail: "offre_contrat" });
    expect(JSON.stringify(t)).not.toMatch(/MARCHAND|Léa/);
  });
  it("refus neutre : manager rattaché, collaborateur, RH en vue manager, autre RH (D-206), mauvaise colonne, stage", async () => {
    for (const c of [ctx(1002, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1015, "RH_ADMIN", "rh")]) {
      expect(await o.donneesOffreContrat(c, CARTE), `${c.moi.id}/${c.vue}`).toEqual({ statut: "refuse" });
    }
    m.tables.candidatures[0].colonne = "Entretien planifié";
    expect(await o.donneesOffreContrat(rh, CARTE)).toEqual({ statut: "refuse" });
    m.tables.candidatures[0].colonne = "Offre envoyée";
    m.tables.offres_emploi[0].type_contrat = "Stage";
    expect(await o.donneesOffreContrat(rh, CARTE)).toEqual({ statut: "refuse" });
    expect(await o.donneesOffreContrat(rh, "pas-un-id")).toEqual({ statut: "refuse" });
  });
});
