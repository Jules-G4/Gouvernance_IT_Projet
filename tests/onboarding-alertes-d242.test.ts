// D-242 (R31, R32) : alerte d'arrivée proche avec checklist incomplète ; barre de progression dans la liste.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { arriveesAVerifier } from "@/lib/recrutement/onboarding-alertes";
import type { LigneOnboarding } from "@/lib/recrutement/onboarding";

const l = (id: string, arrivee: string, pourcent: number, statut: LigneOnboarding["statut"] = "arrivee_a_venir") => ({ id, prenom: "A", nom: "B", poste: "P", arrivee, faites: 1, total: 4, pourcent, statut, statutLibelle: "" }) as LigneOnboarding;

describe("D-242 arrivées à vérifier", () => {
  it("retient les arrivées sous 7 jours (bornes incluses) à moins de 100 %, les plus proches d'abord", () => {
    const r = arriveesAVerifier([l("c", "2026-12-11", 50), l("a", "2026-12-04", 25), l("hors", "2026-12-12", 0), l("passee", "2026-12-03", 0), l("ok", "2026-12-06", 100)], "2026-12-04");
    expect(r.map((x) => x.id)).toEqual(["a", "c"]);
  });
  it("ignore les collaborateurs déjà créés", () => {
    expect(arriveesAVerifier([l("x", "2026-12-05", 10, "collaborateur_cree")], "2026-12-04")).toEqual([]);
  });
  it("affiche une barre de progression accessible", () => {
    expect(readFileSync("src/app/(app)/recrutement/onboarding/page.tsx", "utf8")).toContain("<progress value={l.faites} max={l.total}");
  });
});
