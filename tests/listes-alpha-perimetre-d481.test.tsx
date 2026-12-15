// D-481 : listes déroulantes en ordre alphabétique ; D-482 : résumé du périmètre. Offboarding (D-480) : voir tests de services de départ.
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Selecteur } from "@/components/ui/base";
import { resumerPerimetre } from "@/lib/collaborateurs/perimetre";
import { trierOptions } from "@/lib/tri-alphabetique";

const options = (libs: string[]) => libs.map((l) => ({ cle: l, libelle: l, valeur: l === "À choisir" ? "" : l }));
describe("D-481 listes déroulantes triées", () => {
  it("option vide en tête, « Autre » en dernier, le reste A→Z (accents et casse ignorés)", () => {
    expect(trierOptions(options(["Zèbre", "Autre", "À choisir", "école", "Alpha"])).map((o) => o.libelle)).toEqual(["À choisir", "Alpha", "école", "Zèbre", "Autre"]);
  });
  it("une liste dont un libellé commence par un chiffre garde son ordre (notes, durées)", () => {
    expect(trierOptions(options(["1 — faible", "3 — fort", "2 — moyen"])).map((o) => o.libelle)).toEqual(["1 — faible", "3 — fort", "2 — moyen"]);
  });
  it("Selecteur trie ses options, sauf ordreFixe", () => {
    const rendu = (fixe: boolean) => renderToString(<Selecteur id="x" libelle="Service" ordreFixe={fixe}><option value="">À choisir</option><option value="v">Ventes</option><option value="i">IT</option></Selecteur>);
    expect(rendu(false).indexOf("IT")).toBeLessThan(rendu(false).indexOf("Ventes"));
    expect(rendu(true).indexOf("Ventes")).toBeLessThan(rendu(true).indexOf("IT"));
  });
});
describe("D-482 périmètre", () => {
  it("compte les actifs par service, A→Z, et les inactifs à part", () => {
    const r = resumerPerimetre([{ service: "RH", actif: true }, { service: "IT", actif: true }, { service: "RH", actif: true }, { service: "IT", actif: false }]);
    expect(r).toEqual({ actifs: 3, inactifs: 1, services: [{ service: "IT", actifs: 1 }, { service: "RH", actifs: 2 }] });
  });
});
