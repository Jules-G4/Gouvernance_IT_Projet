// RG-REC-36 : carte « Délai moyen de recrutement » (D-099) : chiffre en grand, liste par poste, donnée incohérente signalée
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import CarteDelai from "@/components/recrutement/CarteDelai";
import { delaisMoyens } from "@/lib/recrutement/regles";

describe("Carte délai moyen", () => {
  const html = renderToStaticMarkup(<CarteDelai delais={delaisMoyens([
    { intitule: "Chargé(e) de paie", codeService: "RH", datePublication: "2026-12-14", dateIntegre: "2026-11-19" },
    { intitule: "Chargé(e) de recrutement", codeService: "RH", datePublication: "2026-11-02", dateIntegre: "2026-11-30" },
  ])} />);
  it("affiche 28,0 jours en grand et aucun nombre négatif", () => {
    expect(html).toContain("28,0");
    expect(html).not.toMatch(/-\s?25/);
  });
  it("signale la donnée incohérente en texte", () => {
    expect(html).toContain("Dates incohérentes (intégré avant la publication), non comptée");
    expect(html).toContain("Chargé(e) de paie");
  });
});
