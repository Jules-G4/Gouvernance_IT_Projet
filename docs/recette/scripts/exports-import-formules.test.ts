// @vitest-environment node
/** testeur-qa : un CSV d'import avec des valeurs « formule » (service =2+2, nom =1+1, prénom @x, poste -x, +cmd) : que fait le moteur d'import ? (sert à juger N-02) */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { analyserImport } from "@/lib/import/moteur";
import type { ContexteImport } from "@/lib/import/types";

const txt = readFileSync("docs/donnees/collaborateurs.csv", "utf-8").trim().split("\n").map((l) => l.split(","));
const H = txt[0]; const col = (n: string) => H.indexOf(n);
const ctx: ContexteImport = { dateReference: "2026-12-15", auteurId: 1091, existants: new Map(), enAttente: new Set() };
describe("import et valeurs formule", () => {
  it("service =2+2 : rejeté (code inconnu) ; nom =1+1 / prénom @x / poste +cmd : acceptés tels quels (texte libre) → c'est l'export qui neutralise", () => {
    const mod = (id: string, c: Record<string, string>) => txt.slice(1).filter((l) => l[0] === id).map((l) => { const x = [...l]; for (const [k, v] of Object.entries(c)) x[col(k)] = v; return x; });
    const lignes = [...mod("1004", { code_service: "=2+2" }), ...mod("1016", { nom: "=1+1", prenom: "@x", intitule_poste: "+cmd" })];
    const ids = new Set(["1004", "1016"]); const csv = [H, ...txt.slice(1).filter((l) => !ids.has(l[0])), ...lignes].map((l) => l.join(",")).join("\n") + "\n";
    const r = analyserImport(new TextEncoder().encode(csv), ctx) as unknown as Record<string, any>;
    require("node:fs").writeFileSync(process.env.OUT + "/note-import-formules.json", JSON.stringify({ statut: r.statut, refus: r.refus, rejets: (r.rejets ?? []).slice(0, 5), nb: r.compteurs, creations: (r.creations ?? []).filter((x: any) => [1004,1016].includes(x.id_collaborateur ?? x.id)).map((x: any) => ({ id: x.id_collaborateur ?? x.id, nom: x.nom, prenom: x.prenom, poste: x.intitule_poste, svc: x.code_service })) }, null, 1).slice(0, 4000));
    expect(r).toBeTruthy();
  });
});
