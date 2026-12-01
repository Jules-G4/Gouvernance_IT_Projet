/**
 * D-153 (retours d'Elsa PAYAN du 01/12/2026) : compteur de lectures propre au tableau « Effectifs » de l'accueil RH,
 * stories du manager sur l'année glissante, phrase des demandes sans date d'envoi.
 */
import { describe, expect, it } from "vitest";
import { LECTURES_EFFECTIFS_PAR_MINUTE, lireTableauEffectifs, type ContexteEffectifs } from "@/lib/tableau-de-bord-rh/effectifs-service";
import { JOURS_STORIES } from "@/lib/tableau-de-bord/services";
import { TDB } from "@/lib/libelles";

function ctx(cles: string[]): ContexteEffectifs {
  const n = new Map<string, number>();
  return {
    moi: { id: 1091, profil: "RH_ADMIN" }, vue: "rh", dateRef: "2026-12-01", session: "s1",
    depot: {
      personnesEffectif: async () => [],
      debit: async (cle, max) => { cles.push(cle); n.set(cle, (n.get(cle) ?? 0) + 1); return (n.get(cle) ?? 0) <= max; },
      tracer: async () => undefined,
    },
  };
}

describe("D-153 : filtres du tableau « Effectifs » (RG-TBRH-18)", () => {
  it("utilise son propre compteur, jamais celui des cartes d'activité (tbrh:)", async () => {
    const cles: string[] = [];
    await lireTableauEffectifs(ctx(cles), {});
    expect(cles).toEqual(["tbrheff:s1"]);
  });
  it("30 clics de filtre dans la minute passent (ancienne limite partagée : 6 affichages)", async () => {
    const c = ctx([]);
    for (let i = 0; i < 30; i++) expect((await lireTableauEffectifs(c, { contrats: "CDI" })).statut).toBe("ok");
    expect(LECTURES_EFFECTIFS_PAR_MINUTE).toBe(60);
  });
});

describe("D-153 : accueil manager", () => {
  it("RG-GTA-154 amendée : les stories couvrent l'année glissante (absence dans 6 mois comprise)", () => {
    expect(JOURS_STORIES).toBeGreaterThanOrEqual(183);
  });
  it("RG-GTA-118 amendée : la phrase des demandes ne donne plus la date d'envoi", () => {
    expect(TDB.alerteDemandes(1)).toBe("1 demande d'absence attend ta décision.");
    expect(TDB.alerteDemandes(3)).toBe("3 demandes d'absence attendent ta décision.");
  });
});
