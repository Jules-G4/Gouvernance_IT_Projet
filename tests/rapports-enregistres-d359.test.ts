// D-359 : rapport enregistré = nom + trois codes connus, rien d'autre
import { describe, expect, it } from "vitest";
import { validerRapportEnregistre } from "@/lib/tableau-de-bord-rh/rapports-regles";
import { DIMENSIONS_EFFECTIFS, MESURES_EFFECTIFS } from "@/lib/tableau-de-bord-rh/rapports-regles";

describe("rapports enregistrés (D-359)", () => {
  it("accepte des codes connus et nettoie le nom", () => {
    const r = validerRapportEnregistre({ nom: "  Effectifs   par service ", jeu: "effectifs", dimension: DIMENSIONS_EFFECTIFS[0].code, mesure: MESURES_EFFECTIFS[0].code });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.v.nom).toBe("Effectifs par service");
  });
  it("refuse un nom trop court, un jeu ou un code inconnu", () => {
    expect(validerRapportEnregistre({ nom: "ab", jeu: "effectifs", dimension: DIMENSIONS_EFFECTIFS[0].code, mesure: MESURES_EFFECTIFS[0].code })).toMatchObject({ ok: false, champs: { nom: expect.any(String) } });
    expect(validerRapportEnregistre({ nom: "Mon rapport", jeu: "autre", dimension: "x", mesure: "y" }).ok).toBe(false);
    expect(validerRapportEnregistre({ nom: "Mon rapport", jeu: "effectifs", dimension: "inconnue", mesure: MESURES_EFFECTIFS[0].code })).toMatchObject({ ok: false, champs: { dimension: expect.any(String) } });
  });
});
