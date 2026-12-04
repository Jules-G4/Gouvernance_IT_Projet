// D-232 : « Voir plus tard » ne boucle plus ; écran de fin du tri ; « Je donnerai un motif plus tard » dans le refus de la fiche
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const src = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");

describe("D-232 : fin du tri", () => {
  it("« Voir plus tard » met la candidature de côté (plus remise en fin de file) et l'écran de fin propose de la revoir", () => {
    expect(src).toContain("reportes: t.reportes.includes(id) ? t.reportes : [...t.reportes, id]");
    expect(src).not.toContain("const ids = [...t.ids.filter((x) => x !== id), id];");
    expect(src).toContain("Tri terminé");
    expect(src).toMatch(/Revoir (la|les \$\{nb\})/);
    expect(src).toContain("onRevoir={() => setTri({ ...tri, ids: misDeCote, reportes: [], pos: 0 })}");
  });
  it("le dialogue de refus de la fiche a la case « Je donnerai un motif plus tard » : sans motif choisi, le motif à préciser est enregistré", () => {
    expect(src).toContain("if (plusTard) { onConfirmer(MOTIF_A_PRECISER, commentaire); return; }");
    expect(src).toContain("Je donnerai un motif plus tard");
  });
});
