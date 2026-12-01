// D-140, RG-VIV-17, RG-STA-03 : suggestions de la barre de recherche (début de mot, sans casse ni accents, sans classement)
import { describe, expect, it } from "vitest";
import { suggerer, type Suggestion } from "@/lib/recrutement/suggestions";

const o = (libelle: string, groupe = "Offre"): Suggestion => ({ groupe, valeur: libelle, libelle });
const OPTIONS = [o("Gestion de paie"), o("Paie"), o("Chargé(e) de paie"), o("Comptable"), o("Ressources humaines", "Direction"), o("Partenariats")];

describe("RG-VIV-17 : suggestions", () => {
  it("« Pa » propose « Paie », « Partenariats » d'abord (premier mot), puis « Chargé(e) de paie », « Gestion de paie »", () => {
    expect(suggerer("Pa", OPTIONS).map((x) => x.libelle)).toEqual(["Paie", "Partenariats", "Chargé(e) de paie", "Gestion de paie"]);
  });
  it("sans casse ni accents ; milieu de mot exclu", () => {
    expect(suggerer("RESS", OPTIONS).map((x) => x.libelle)).toEqual(["Ressources humaines"]);
    expect(suggerer("aie", OPTIONS)).toEqual([]);
  });
  it("texte vide : aucune suggestion ; un choix déjà actif n'est plus proposé ; 8 au plus", () => {
    expect(suggerer("  ", OPTIONS)).toEqual([]);
    expect(suggerer("Pa", OPTIONS, ["Offre:Paie"]).map((x) => x.libelle)).not.toContain("Paie");
    expect(suggerer("o", Array.from({ length: 20 }, (_, i) => o(`Offre ${i}`)))).toHaveLength(8);
  });
});
