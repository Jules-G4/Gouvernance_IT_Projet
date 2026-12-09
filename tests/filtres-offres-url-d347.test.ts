// D-347 : filtres de la liste des offres dans l'adresse
import { describe, expect, it } from "vitest";
import { depuisParametresOffres, versParametresOffres, type FiltresOffresUrl } from "@/lib/recrutement/filtres-offres-url";

const vide: FiltresOffresUrl = { statuts: [], services: [], managers: [], gestionnaires: [], contrats: [], recherche: "" };
const defautRh: FiltresOffresUrl = { ...vide, statuts: ["publiee"] };

describe("D-347 : filtres des offres et adresse", () => {
  it("l'état par défaut n'écrit rien dans l'adresse", () => {
    expect(versParametresOffres(defautRh, defautRh).toString()).toBe("");
    expect(depuisParametresOffres(new URLSearchParams(""), defautRh)).toEqual(defautRh);
  });
  it("aller-retour : filtres choisis et recherche", () => {
    const e = { ...vide, statuts: ["brouillon", "publiee"], services: ["RH"], recherche: "paie" };
    const p = versParametresOffres(e, defautRh);
    expect(depuisParametresOffres(new URLSearchParams(p.toString()), defautRh)).toEqual(e);
  });
  it("retirer le préfiltre par défaut est conservé au rechargement", () => {
    const p = versParametresOffres(vide, defautRh);
    expect(p.get("statut")).toBe("-");
    expect(depuisParametresOffres(p, defautRh).statuts).toEqual([]);
  });
  it("une adresse trafiquée est bornée et ne casse rien", () => {
    const r = depuisParametresOffres(new URLSearchParams({ q: "x".repeat(500), service: "a|".repeat(100) }), defautRh);
    expect(r.recherche).toHaveLength(100);
    expect(r.services.length).toBeLessThanOrEqual(30);
  });
});
