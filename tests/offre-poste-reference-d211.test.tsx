// D-211 : le poste de référence est en tête du formulaire d'offre et pré-remplit l'offre ; mention des questions réduite à une phrase
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionEnregistrerOffre actionPreRemplirOffre actionPublierOffre".split(" ").map((n) => [n, vi.fn()])));
import { ctx, monde, brancher, type Monde } from "./aides-recrutement";
import FormulaireOffre from "@/components/recrutement/FormulaireOffre";

describe("D-211 : formulaire d'offre", () => {
  const h = renderToString(<FormulaireOffre offre={null} managers={[]} postes={["Gestionnaire paie"]} />).replaceAll("<!-- -->", "");
  it("« Poste de référence » est avant l'intitulé et annonce qu'il pré-remplit", () => {
    expect(h.indexOf("Poste de référence")).toBeGreaterThan(-1);
    expect(h.indexOf("Poste de référence")).toBeLessThan(h.indexOf("Intitulé du poste"));
    expect(h).toContain("pré-remplit l&#x27;offre");
  });
  it("aucune petite mention sous le titre ; le bloc des questions a un vrai titre", () => {
    expect(h).not.toContain("Pose jusqu");
    expect(h).not.toContain("seul l&#x27;intitulé est obligatoire");
    expect(h).toContain("<h2");
    expect(h).toContain("Questions aux candidats (facultatif)");
    expect(h).not.toContain("ne servent jamais à classer");
    expect(h).not.toContain("information de santé");
  });
});

describe("D-211 : pré-remplissage depuis le poste", () => {
  let m: Monde;
  let o: typeof import("@/lib/recrutement/offres");
  beforeEach(async () => {
    vi.resetModules();
    m = monde();
    m.tables.collaborateurs = [
      { id_collaborateur: 1004, intitule_poste: "Gestionnaire paie", code_service: "RH", niveau_classification: "Employé N3", competences_cles: "Paie|Excel", date_embauche: "2015-01-01", date_fin_contrat: null },
      { id_collaborateur: 1005, intitule_poste: "Gestionnaire paie", code_service: "RH", niveau_classification: "Employé N3", competences_cles: "SIRH|Paie", date_embauche: "2016-01-01", date_fin_contrat: null },
    ];
    brancher(m);
    o = await import("@/lib/recrutement/offres");
  });
  it("service, niveau et compétences des titulaires du poste (sans doublon) ; rien n'est enregistré", async () => {
    const r = await o.preRemplirDepuisPoste(ctx(1091, "RH_ADMIN", "rh"), "Gestionnaire paie");
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.modele).toMatchObject({ intitule: "Gestionnaire paie", codeService: "RH", niveau: "Employé N3" });
    expect(r.modele.competences.sort()).toEqual(["Excel", "Paie", "SIRH"]);
    expect(m.appels.filter((a) => /rec_(enregistrer|publier)/.test(a.nom))).toEqual([]);
  });
  it("reprend aussi la description, le profil, le contrat et le manager de l'offre la plus récente du même intitulé", async () => {
    Object.assign(m.tables.offres_emploi[0], { intitule: "Gestionnaire paie", description: "Gère la paie", profil_recherche: "Rigueur", competences: ["Paie"] });
    const r = await o.preRemplirDepuisPoste(ctx(1091, "RH_ADMIN", "rh"), "Gestionnaire paie");
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.modele).toMatchObject({ description: "Gère la paie", profil: "Rigueur", typeContrat: "CDI", idManager: 1002 });
  });
  it("réservé à la RH (vue RH) ; poste vide ou trop long refusé", async () => {
    expect(await o.preRemplirDepuisPoste(ctx(1002, "MANAGER", "manager"), "Gestionnaire paie")).toEqual({ statut: "refuse" });
    expect(await o.preRemplirDepuisPoste(ctx(1091, "RH_ADMIN", "rh"), " ")).toMatchObject({ statut: "echec" });
    expect(await o.preRemplirDepuisPoste(ctx(1091, "RH_ADMIN", "rh"), "x".repeat(121))).toMatchObject({ statut: "echec" });
  });
});

describe("Suppression d'un poste de référence ajouté", () => {
  it("supprime les postes ajoutés, masque ceux issus des collaborateurs ou des offres ; réservé à la RH", async () => {
    vi.resetModules();
    const m = monde();
    m.tables.collaborateurs = [{ id_collaborateur: 1004, intitule_poste: "Gestionnaire paie", code_service: "RH", niveau_classification: "Employé N3", competences_cles: "Paie", date_embauche: "2015-01-01", date_fin_contrat: null }];
    m.tables.postes_reference = [{ id: "p1", intitule: "Data analyst RH" }];
    brancher(m);
    const o = await import("@/lib/recrutement/offres");
    const rh = ctx(1091, "RH_ADMIN", "rh");
    const r = await o.supprimerPosteReference(rh, "data analyst rh");
    expect(r).toMatchObject({ statut: "ok", encoreProposee: false });
    expect((m.tables.postes_reference ?? []).length).toBe(0);
    // D-630 : un poste issu d'un collaborateur ou d'une offre se MASQUE de la liste (rien n'est supprimé chez le collaborateur)
    const r2 = await o.supprimerPosteReference(rh, "Gestionnaire paie");
    expect(r2).toMatchObject({ statut: "ok", encoreProposee: false });
    expect(m.tables.collaborateurs.length).toBe(1);
    expect(await o.postesDeReference(rh)).not.toContain("Gestionnaire paie");
    const r3 = await o.supprimerPosteReference(ctx(1004, "COLLABORATEUR", "collaborateur"), "Data analyst RH");
    expect(r3.statut).not.toBe("ok");
  });
});
