// D-672 : plateau « jeu de l'oie » : cases et case en cours calculées sans contenu d'entretien. Évalué 1001 (« BARON »), évaluateur 1094.
import { describe, expect, it } from "vitest";
import { plateauEntretien, type DonneesPlateau } from "@/lib/entretiens/plateau";

const base: DonneesPlateau = { role: "evalue", annuel: true, statut: "en_cours", dateEntretien: "2027-01-05 10:00", preparationFaite: false, vu: false, autre: "ROUSSEAU", aujourdhui: "2027-01-02" };
const ici = (c: ReturnType<typeof plateauEntretien>) => c.find((x) => x.etat === "ici")?.id;

describe("plateau de l'entretien (D-672)", () => {
  it("annuel : 6 cases ; date choisie mais préparation non faite → on est à « Préparation », « À toi » pour la personne évaluée", () => {
    const c = plateauEntretien(base);
    expect(c.map((x) => x.id)).toEqual(["programmation", "preparation", "entretien", "redaction", "relecture", "signature"]);
    expect(ici(c)).toBe("preparation");
    expect(c.find((x) => x.id === "preparation")?.qui).toBe("À toi");
    expect(c.find((x) => x.id === "programmation")).toMatchObject({ etat: "fait", sous: "Date choisie : 05/01" });
    expect(c.find((x) => x.id === "entretien")?.sous).toBe("05/01 à 10 h");
  });
  it("non annuel : pas de case « Préparation » (5 cases)", () => {
    expect(plateauEntretien({ ...base, annuel: false }).map((x) => x.id)).not.toContain("preparation");
  });
  it("préparation faite, entretien dans le futur → « Entretien », « Vous deux » ; la veille ou après la date → « Rédaction »", () => {
    const p = { ...base, preparationFaite: true };
    expect(ici(plateauEntretien(p))).toBe("entretien");
    expect(plateauEntretien(p).find((x) => x.id === "entretien")?.qui).toBe("Vous deux");
    expect(ici(plateauEntretien({ ...p, aujourdhui: "2027-01-06" }))).toBe("redaction");
    expect(plateauEntretien({ ...p, aujourdhui: "2027-01-06" }).find((x) => x.id === "redaction")?.qui).toBe("ROUSSEAU");
  });
  it("côté évaluateur : « À toi » sur Rédaction et Signature, le nom de la personne évaluée sur Préparation et Relecture", () => {
    const c = plateauEntretien({ ...base, role: "evaluateur", autre: "BARON", preparationFaite: true, aujourdhui: "2027-01-06" });
    expect(ici(c)).toBe("redaction");
    expect(c.find((x) => x.id === "redaction")).toMatchObject({ qui: "À toi", sous: "Formulaire à compléter" });
    expect(c.find((x) => x.id === "relecture")?.qui).toBe("BARON");
  });
  it("soumis sans « Vu » → « Relecture » ; avec « Vu » → « Signature » ; signé → tout fait", () => {
    const s = { ...base, statut: "soumis" as const };
    expect(ici(plateauEntretien(s))).toBe("relecture");
    expect(ici(plateauEntretien({ ...s, vu: true }))).toBe("signature");
    const f = plateauEntretien({ ...s, statut: "signe", vu: true });
    expect(f.every((x) => x.etat === "fait")).toBe(true);
    expect(f.find((x) => x.id === "signature")?.qui).toBe("Signé");
  });
  it("sans date : on est à « Programmation » ; le plateau ne contient que des libellés (aucun contenu d'entretien)", () => {
    const c = plateauEntretien({ ...base, dateEntretien: null, statut: "brouillon" });
    expect(ici(c)).toBe("programmation");
    expect(c.find((x) => x.id === "programmation")?.sous).toBe("À planifier");
    expect(JSON.stringify(c)).not.toMatch(/bilan|note|potentiel/i);
  });
  it("D-698 : une étape « Fait » sans date ne dit jamais « À planifier » ni « Date à fixer » (retour du 29/12/2026, remarque 37)", () => {
    const c = plateauEntretien({ ...base, dateEntretien: null, statut: "soumis" });
    expect(c.find((x) => x.id === "programmation")).toMatchObject({ etat: "fait", sous: "Entretien programmé" });
    expect(c.find((x) => x.id === "entretien")).toMatchObject({ etat: "fait", sous: "Entretien réalisé" });
    const avant = plateauEntretien({ ...base, dateEntretien: null, statut: "en_cours" });
    expect(avant.find((x) => x.id === "programmation")?.sous).toBe("À planifier");
  });
});
