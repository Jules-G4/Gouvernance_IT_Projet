// D-425 : affichage immédiat du masquage dans la cloche (RG-GTA-150)
import { describe, expect, it } from "vitest";
import { retirerLignes } from "@/components/coquille/cloche-regles";

describe("D-425 retirerLignes", () => {
  const l = [{ id: "a" }, { id: "b" }, { id: "c" }];
  it("retire une ligne sans toucher aux autres", () => expect(retirerLignes(l, ["b"])).toEqual([{ id: "a" }, { id: "c" }]));
  it("retire tout", () => expect(retirerLignes(l, "toutes")).toEqual([]));
  it("id inconnu : rien ne change", () => expect(retirerLignes(l, ["z"])).toEqual(l));
});
