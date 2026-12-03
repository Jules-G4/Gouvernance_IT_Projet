// D-222 : choix des filtres rangés par ordre alphabétique, avec recherche dès plus de 5 choix
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ListeChoixCherchable from "@/components/ui/ListeChoixCherchable";
import { trierAlphabetique } from "@/lib/tri-alphabetique";

const rendu = (n: string[]) => renderToString(<ListeChoixCherchable options={n.map((libelle) => ({ libelle }))} titre="Service">{(v) => <ul>{v.map((o) => <li key={o.libelle}>{o.libelle}</li>)}</ul>}</ListeChoixCherchable>);
describe("D-222", () => {
  it("ordre alphabétique français, accents et casse ignorés, nombres dans l'ordre naturel", () => {
    expect(trierAlphabetique(["Zèbre", "école", "Alpha", "b10", "b2"], (x) => x)).toEqual(["Alpha", "b2", "b10", "école", "Zèbre"]);
  });
  it("la liste est rangée et le champ de recherche n'apparaît qu'au-delà de 5 choix", () => {
    const peu = rendu(["VENTES", "IT", "RH"]);
    expect(peu).not.toContain("Rechercher");
    expect(peu.indexOf("IT")).toBeLessThan(peu.indexOf("RH"));
    const beaucoup = rendu(["VENTES", "IT", "RH", "MKT", "LOG", "JUR"]);
    expect(beaucoup).toContain("Rechercher dans « Service »");
    expect(beaucoup.indexOf("JUR")).toBeLessThan(beaucoup.indexOf("VENTES"));
  });
});
