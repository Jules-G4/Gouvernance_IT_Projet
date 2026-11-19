// @vitest-environment node
/** ANO-CF-04 : « Que sais-tu faire ? » répond pour tout rôle et toute vue, sans changer la réponse neutre des fiches. */
import { describe, expect, it } from "vitest";
import { NEUTRE, PERSONNES, demander, toutLeTexte, type Qui } from "./aides-assistant-fiches";

describe("ANO-CF-04 : l'aide répond pour toute vue", () => {
  for (const qui of Object.keys(PERSONNES) as Qui[]) {
    for (const q of ["Que sais-tu faire ?", "aide"]) {
      it(`${qui} : « ${q} » donne la liste d'aide, jamais le neutre`, async () => {
        const r = await demander(qui, q);
        expect(r.statut).toBe("ok");
        expect(r.texte).not.toBe(NEUTRE);
        expect(r.lignes).toContain("Que sais-tu faire ?");
      });
    }
  }
  it("RH en vue manager : la liste ne contient que ce que cette vue permet (aucune question réservée)", async () => {
    const r = await demander("rhManager", "Que sais-tu faire ?");
    expect(r.lignes).toEqual(["Que sais-tu faire ?"]);
    expect(toutLeTexte(r)).not.toContain("offre");
  });
  it("RH en vue manager : les fiches et les données restent neutres, comme avant", async () => {
    for (const q of ["Comment poser un congé ?", "Où créer une offre ?", "Quelles offres d'emploi sont en cours ?", "Combien de jours de congés me reste-t-il ?"]) {
      expect((await demander("rhManager", q)).texte, q).toBe(NEUTRE);
    }
  });
});
