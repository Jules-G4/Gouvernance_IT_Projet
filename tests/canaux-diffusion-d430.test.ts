// D-482 (RG-REC-160) : canaux de diffusion d'une offre
import { describe, expect, it } from "vitest";
import { CANAUX_PAR_DEFAUT, normaliserCanaux } from "@/lib/recrutement/canaux-regles";

describe("canaux de diffusion", () => {
  it("RG-REC-160 : le site carrière est toujours présent et en premier", () => {
    expect(normaliserCanaux([])).toEqual(["site_carriere"]);
    expect(normaliserCanaux(["linkedin"])).toEqual(["site_carriere", "linkedin"]);
    expect(CANAUX_PAR_DEFAUT).toEqual(["site_carriere"]);
  });
  it("RG-REC-160 : codes inconnus et doublons ignorés, ordre du référentiel", () => {
    expect(normaliserCanaux(["apec", "x", "linkedin", "apec", 3])).toEqual(["site_carriere", "linkedin", "apec"]);
    expect(normaliserCanaux("linkedin")).toEqual(["site_carriere"]);
  });
});
