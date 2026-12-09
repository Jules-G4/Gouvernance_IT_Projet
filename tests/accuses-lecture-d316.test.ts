// D-316 (RG-ONB-DOC-01, 02) : accusé de lecture des documents d'accueil
import { describe, expect, it } from "vitest";
import { accuses, estDocumentAccueil, resumeAccuses } from "@/lib/recrutement/arrivee-regles";

describe("D-316 accusés de lecture", () => {
  it("trois documents, aucun lu au départ", () => {
    const a = accuses([]);
    expect(a.map((x) => x.id)).toEqual(["reglement_interieur", "charte_informatique", "livret_accueil"]);
    expect(resumeAccuses(a)).toBe("0 / 3");
  });
  it("un document lu garde sa date ; un document inconnu est ignoré", () => {
    const a = accuses([{ document: "charte_informatique", lu_le: "2026-12-06T10:00:00Z" }, { document: "autre", lu_le: "2026-12-06T10:00:00Z" }]);
    expect(a.find((x) => x.id === "charte_informatique")?.luLe).toBe("2026-12-06T10:00:00Z");
    expect(resumeAccuses(a)).toBe("1 / 3");
  });
  it("seuls les trois identifiants sont acceptés", () => {
    expect(estDocumentAccueil("livret_accueil")).toBe(true);
    expect(estDocumentAccueil("../x")).toBe(false);
    expect(estDocumentAccueil(undefined)).toBe(false);
  });
});
