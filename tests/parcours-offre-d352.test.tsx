// D-352 : parcours « Faire l'offre » en 4 étapes
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { etapesOffre } from "@/lib/recrutement/parcours-offre";
import ParcoursOffre from "@/components/recrutement/ParcoursOffre";

const etats = (o: Parameters<typeof etapesOffre>[0]) => etapesOffre(o).map((e) => e.etat);

describe("D-352 : étapes de l'offre", () => {
  it("avant l'envoi : l'approbation est à faire, le reste suit", () => {
    expect(etats({ colonne: "Présélectionné", signature: null, reponse: null })).toEqual(["en_cours", "a_venir", "a_venir", "a_venir"]);
  });
  it("offre envoyée sans signature : conditions et signature à faire", () => {
    expect(etats({ colonne: "Offre envoyée", signature: null, reponse: null })).toEqual(["fait", "fait", "en_cours", "a_venir"]);
  });
  it("lien de signature en attente : on attend la signature", () => {
    expect(etats({ colonne: "Offre envoyée", signature: "en_attente", reponse: null })).toEqual(["fait", "fait", "en_cours", "a_venir"]);
  });
  it("signée : noter la réponse puis intégrer ; réponse notée : tout est fait", () => {
    expect(etats({ colonne: "Offre envoyée", signature: "signee", reponse: null })).toEqual(["fait", "fait", "fait", "fait"]);
    expect(etats({ colonne: "Offre envoyée", signature: null, reponse: "acceptee" })).toEqual(["fait", "fait", "en_cours", "fait"]);
  });
  it("le composant liste 4 étapes numérotées et marque l'étape en cours", () => {
    const h = renderToStaticMarkup(<ParcoursOffre colonne="Présélectionné" signature={null} reponse={null} />);
    expect(h).toContain("Faire l&#x27;offre : 4 étapes");
    expect(h.match(/<li /g)).toHaveLength(4);
    expect(h).toContain('aria-current="step"');
  });
});
