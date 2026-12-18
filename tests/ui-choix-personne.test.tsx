// D-520 : recherche prédictive de personne (remplace la liste déroulante des managers)
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import ChoixPersonne, { proposerPersonnes } from "@/components/ui/ChoixPersonne";

const gens = [
  { id: 1, libelle: "Camille Durand (RH)" }, { id: 2, libelle: "Paul Caron (IT)" },
  { id: 3, libelle: "Élodie Martin (RH)" }, { id: 4, libelle: "Carla Bernard (Finance)" }, { id: 5, libelle: "Zoé Lecat (IT)" },
];
describe("D-520 recherche prédictive de personne", () => {
  it("« Ca » propose les noms ou prénoms qui commencent par Ca, pas ceux qui le contiennent au milieu", () => {
    const r = proposerPersonnes(gens, "Ca").map((o) => o.id);
    expect(r).toEqual([1, 4, 2]); // Camille, Carla (début de libellé, alphabétique) puis Paul Caron (nom)
    expect(r).not.toContain(5);
  });
  it("ignore accents et majuscules", () => { expect(proposerPersonnes(gens, "elo").map((o) => o.id)).toEqual([3]); });
  it("aucune correspondance : liste vide", () => { expect(proposerPersonnes(gens, "xyz")).toEqual([]); });
  it("rend un champ combobox accessible et affiche la personne déjà choisie", () => {
    const h = renderToString(<ChoixPersonne id="m" libelle="Manager" options={gens} value="2" onChange={() => {}} />);
    expect(h).toContain('role="combobox"');
    expect(h).toContain('aria-autocomplete="list"');
    expect(h).toContain("Paul Caron (IT)");
    expect(h).not.toContain("<select");
  });
});
