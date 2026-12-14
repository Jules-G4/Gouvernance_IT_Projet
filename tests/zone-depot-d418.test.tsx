// D-418 : zone de dépôt de fichier du site public (remplace le « Choose file » natif).
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import ZoneDepot from "@/components/ui/ZoneDepot";

describe("D-418 : ZoneDepot", () => {
  it("vide : zone cliquable libellée, champ natif conservé pour le clavier, aide et obligation annoncées", () => {
    const h = renderToString(<ZoneDepot id="cv" libelle="Votre CV" obligatoire fichier={null} onChoisir={() => {}} aide="2 Mo au plus" />);
    expect(h).toContain("Choisir un fichier PDF");
    expect(h).toContain("ou glissez-le ici");
    expect(h).toMatch(/<input id="cv"[^>]*type="file"/);
    expect(h).toContain('for="cv"');
    expect(h).toContain("(obligatoire)");
    expect(h).toContain("2 Mo au plus");
  });
  it("fichier choisi : nom, taille et bouton Retirer nommé ; erreur reliée au champ", () => {
    const f = new File([new Uint8Array(2048)], "cv-noe.pdf", { type: "application/pdf" });
    const h = renderToString(<ZoneDepot id="cv" libelle="Votre CV" fichier={f} onChoisir={() => {}} erreur="Trop lourd" />);
    expect(h).toContain("cv-noe.pdf");
    expect(h).toContain("2 Ko");
    expect(h).toContain("Retirer le fichier cv-noe.pdf");
    expect(h).toContain('id="cv-erreur"');
    expect(h).toMatch(/aria-describedby="cv-erreur"/);
  });
});
