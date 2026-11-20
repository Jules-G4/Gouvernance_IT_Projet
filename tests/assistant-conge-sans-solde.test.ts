// @vitest-environment node
/** ANO-CF-05 : « Comment poser un congé sans solde ? » retrouve la fiche 9 ; les vraies questions de solde restent des questions de solde. */
import { describe, expect, it } from "vitest";
import { choisir } from "@/lib/assistant/fiches";
import { NEUTRE, demander } from "./aides-assistant-fiches";

const fiche = (q: string) => { const c = choisir(q); return c?.type === "fiche" ? c.fiche.numero : c; };

describe("ANO-CF-05 : congé sans solde", () => {
  it("RG-GTA-54 : « sans solde » est un type de congé, la fiche 9 répond", () => {
    for (const q of ["Comment poser un congé sans solde ?", "comment poser un CONGE SANS SOLDE", "Comment demander un congé sans solde ?"]) expect(fiche(q), q).toBe(9);
  });
  it("le collaborateur reçoit les étapes avec le lien, le RH et le manager la version sans lien, jamais le neutre", async () => {
    const col = await demander("collab", "Comment poser un congé sans solde ?");
    expect(col.statut).toBe("ok");
    expect(col.lien?.href).toBe("/absences/nouvelle");
    for (const qui of ["rh", "manager"] as const) {
      const r = await demander(qui, "Comment poser un congé sans solde ?");
      expect(r.texte, qui).not.toBe(NEUTRE);
      expect(r.lien).toBeNull();
    }
  });
  it("une vraie question de solde reste une question de solde", () => {
    for (const q of ["Combien de jours de congés me reste-t-il ?", "mon solde de congés", "Combien de RTT puis-je poser ?"]) {
      expect(choisir(q), q).toMatchObject({ type: "intention", intention: { code: "CONGES_SOLDE" } });
    }
  });
});
