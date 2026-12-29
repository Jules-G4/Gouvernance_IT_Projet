/** RG-GTA-232, 236, 237 : ligne narrative, repos du forfait expliqués, manager inactif signalé. */
import { describe, expect, it } from "vitest";
import { periodeNarrative } from "@/lib/absences/ecrans";
import { detailReposForfait, reposTheoriquesForfait } from "@/lib/temps-travail/regles";
import { managerInactif } from "@/lib/absences/valideur";
import { personnes } from "./aides-absences";

describe("RG-GTA-232 : période narrative", () => {
  it("5 → 9 janvier ; 29 décembre → 2 janvier ; un jour ; après-midi", () => {
    const b = { debutApresMidi: false, finAMidi: false };
    expect(periodeNarrative({ debut: "2027-01-05", fin: "2027-01-09", ...b })).toBe("5 → 9 janvier");
    expect(periodeNarrative({ debut: "2026-12-29", fin: "2027-01-02", ...b })).toBe("29 décembre → 2 janvier");
    expect(periodeNarrative({ debut: "2027-01-05", fin: "2027-01-05", ...b })).toBe("5 janvier");
    expect(periodeNarrative({ debut: "2027-01-05", fin: "2027-01-05", debutApresMidi: true, finAMidi: false })).toBe("5 janvier (après-midi)");
  });
});

describe("RG-GTA-236 : repos du forfait, terme par terme", () => {
  it("2026, forfait 218 j : le détail retombe sur le total, et un forfait plus bas donne plus de repos", () => {
    const d = detailReposForfait(2026, 218);
    expect(d.jours - d.weekEnds - d.conges - d.feries - d.forfait).toBe(d.repos);
    expect(d.repos).toBe(reposTheoriquesForfait(2026, 218));
    expect(reposTheoriquesForfait(2026, 210)).toBe(d.repos + 8);
  });
});

describe("RG-GTA-237 : manager inactif", () => {
  it("1001 (manager 1006 inactif) : signalé ; 1004 (manager 1002 actif) : non ; sans manager : non", () => {
    const P = personnes();
    expect(managerInactif(P.get(1001)!, P, "2026-12-15")).toBe(true);
    expect(managerInactif(P.get(1004)!, P, "2026-12-15")).toBe(false);
    expect(managerInactif(P.get(1094)!, P, "2026-12-15")).toBe(false);
  });
});
