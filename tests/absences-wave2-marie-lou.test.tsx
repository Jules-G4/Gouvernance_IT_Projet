// RG-GTA-187 (champ « Autre motif »), RG-GTA-189 (un seul jour), RG-GTA-190 (congé N+1 : colonne et SQL dans absences-sql.test.ts)
import { describe, expect, it } from "vitest";
import { finEffective } from "@/lib/absences/calendrier";
import { entreesMotifs } from "@/components/absences/ChampMotif";
import { typesAutorises } from "@/lib/absences/regles";

describe("RG-GTA-189 un seul jour sélectionné", () => {
  it("sans dernier jour choisi, la fin est le premier jour ; sinon le dernier jour choisi", () => {
    expect(finEffective("2026-12-16", "")).toBe("2026-12-16");
    expect(finEffective("2026-12-16", "2026-12-18")).toBe("2026-12-18");
    expect(finEffective("", "")).toBe("");
  });
});

describe("RG-GTA-187 champ « Autre motif »", () => {
  const types = typesAutorises("CDI");
  it("champ vide : tous les motifs particuliers autorisés, groupés par famille", () => {
    const e = entreesMotifs("", types);
    expect(e[0].type).toBe("groupe");
    expect(e.filter((x) => x.type === "motif").length).toBeGreaterThan(5);
  });
  it("saisie : filtre sur les seuls types autorisés, accents et casse ignorés ; rien d'autre n'est proposé", () => {
    const e = entreesMotifs("DECES", types);
    expect(e.every((x) => x.type === "motif")).toBe(true);
    expect(entreesMotifs("zzzz", types)).toEqual([]);
    expect(entreesMotifs("journée école", typesAutorises("CDI")).length).toBe(0); // réservé aux alternants (RG-GTA-163)
    expect(entreesMotifs("journée école", typesAutorises("Alternance")).length).toBe(1);
  });
});

