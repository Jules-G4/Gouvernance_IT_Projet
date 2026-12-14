// RG-GTA-183 : relance du valideur au bout d'une semaine
import { describe, expect, it } from "vitest";
import { DELAI_RELANCE_VALIDEUR_JOURS, relanceValideurDue } from "@/lib/absences/regles";
import { decider, envoyerDemande, resumeAccueil } from "@/lib/absences/services";
import { sourceDemandesRh } from "@/lib/accueil-faire-maintenant";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };

describe("RG-GTA-183 relance du valideur", () => {
  it("due à 7 jours calendaires, pas avant ; sans date : jamais", () => {
    expect(DELAI_RELANCE_VALIDEUR_JOURS).toBe(7);
    expect(relanceValideurDue("2026-12-07T10:00:00.000Z", "2026-12-14" as never)).toBe(true);
    expect(relanceValideurDue("2026-12-08T10:00:00.000Z", "2026-12-14" as never)).toBe(false);
    expect(relanceValideurDue(null, "2026-12-14" as never)).toBe(false);
  });
  it("le manager voit une tâche chiffrée, sans nom ; elle disparaît à la décision", async () => {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, "2026-12-14", vue);
    const e = ok(await envoyerDemande(c(1004), { type: "CP", debut: "2026-12-21", fin: "2026-12-22", debutApresMidi: false, finAMidi: false, commentaire: "" }, "envoyer"));
    expect(ok(await resumeAccueil(c(1002, "manager"))).enRetard).toBe(0);
    m.etat.demandes.find((d) => d.id === e.id)!.envoyeeLe = "2026-12-05T10:00:00.000Z";
    const r = ok(await resumeAccueil(c(1002, "manager")));
    expect(r.enRetard).toBe(1);
    const src = sourceDemandesRh(r);
    expect(src.statut === "ok" && src.lignes.map((l) => l.id)).toContain("demandes-en-retard");
    expect(JSON.stringify(src)).not.toMatch(/1004|Christophe/);
    // un collaborateur ne valide rien : pas de relance
    expect(ok(await resumeAccueil(c(1004, "collaborateur"))).enRetard).toBeNull();
    ok(await decider(c(1002, "manager"), { id: e.id, action: "valider" }));
    expect(ok(await resumeAccueil(c(1002, "manager"))).enRetard).toBe(0);
  });
});
