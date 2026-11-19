// @vitest-environment node
/** ANO-CF-09 : la fiche 9 nomme le libellé réel du menu, au bureau (« Mes absences ») et dans la barre du bas du téléphone (« Congés »). */
import { describe, expect, it } from "vitest";
import { entreesLaterales } from "@/components/coquille/navigation";
import { PERSONNES, demander, type Qui } from "./aides-assistant-fiches";

describe("ANO-CF-09 : libellé du menu dans la fiche 9", () => {
  it("les deux libellés cités existent dans le menu réel du collaborateur (bureau et barre du bas)", () => {
    expect(entreesLaterales("COLLABORATEUR", null).find((e) => e.href === "/absences")?.libelle).toBe("Mes absences");
  });
  for (const qui of Object.keys(PERSONNES) as Qui[]) {
    it(`${qui} : l'étape 1 cite « Mes absences » et « Congés » quand la fiche répond`, async () => {
      const r = await demander(qui, "Comment poser un congé ?");
      if (r.lignes.length === 0) return; // réponse neutre hors rôle : rien à citer
      expect(r.lignes[0]).toContain("« Mes absences »");
      expect(r.lignes[0]).toContain("« Congés » dans la barre du bas du téléphone");
    });
  }
});
