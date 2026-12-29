// @vitest-environment node
/** RG-ENT-27, RG-ENT-28, D-500 : la ligne de la personne connectée est expliquée (pastille « Toi »), sans lien ; les autres lignes restent cliquables. */
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ParcoursDus, { AIDE_MON_PARCOURS } from "@/components/entretiens/ParcoursDus";

const l = (id: number, nom: string) => ({ id, nom, service: "RH", motif: "jamais_fait" as const, dernierParcours: null, echeance: "2022-01-02", enRetard: true });

const rendu = (lignes: ReturnType<typeof l>[]) => renderToString(<ParcoursDus lignes={lignes} moiId={1091} />).replaceAll("<!-- -->", "");

describe("ligne « Toi » du bloc parcours (D-500, option A)", () => {
  it("pastille, aide vers la vue Collaborateur, aucun lien sur sa ligne ; lien conservé pour les autres", () => {
    const h = rendu([l(1091, "Ma Ligne"), l(1004, "Autre Personne")]);
    expect(h).toContain(">Toi<");
    expect(h).toContain(AIDE_MON_PARCOURS);
    expect(AIDE_MON_PARCOURS).toContain("vue collaborateur");
    expect(h).not.toContain("/collaborateurs/1091");
    expect(h).toContain("/collaborateurs/1004");
    expect(h).not.toContain("se remplira en vue");   // phrase générale supprimée
  });
  it("sans ligne de la personne connectée : aucune pastille", () => {
    expect(rendu([l(1004, "Autre Personne")])).not.toContain(">Toi<");
  });
});
