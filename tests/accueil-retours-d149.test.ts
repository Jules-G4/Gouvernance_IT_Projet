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

import { tuileUtile } from "@/lib/tableau-de-bord-rh/effectifs";
describe("D-155 : tuiles du tableau « Effectifs »", () => {
  const l = (libelle: string, nombre: number, regroupe = false) => ({ libelle, nombre, pourcent: 0, regroupe });
  it("masque une tuile sans information : une seule ligne, « Autres » seul, vide ou trop réduite", () => {
    expect(tuileUtile({ statut: "ok", lignes: [l("CDI", 21)] })).toBe(false);
    expect(tuileUtile({ statut: "ok", lignes: [l("Autres (effectifs réduits)", 21, true)] })).toBe(false);
    expect(tuileUtile({ statut: "vide" })).toBe(false);
    expect(tuileUtile({ statut: "trop_reduit" })).toBe(false);
  });
  it("garde une tuile avec au moins 2 lignes dont une valeur nommée", () => {
    expect(tuileUtile({ statut: "ok", lignes: [l("35 à 44 ans", 8), l("45 à 54 ans", 6), l("Autres (effectifs réduits)", 7, true)] })).toBe(true);
    expect(tuileUtile({ statut: "ok", lignes: [l("Cadre", 16), l("Autres (effectifs réduits)", 5, true)] })).toBe(true);
  });
});

import { resumeTuile } from "@/lib/tableau-de-bord-rh/effectifs";
describe("D-156 : répartitions sans graphique dites en une ligne", () => {
  const l = (libelle: string, nombre: number, regroupe = false) => ({ libelle, nombre, pourcent: 0, regroupe });
  it("valeur unique → « tous : … » ; « Autres » seul → non détaillé ; graphique, vide ou trop réduit → rien", () => {
    expect(resumeTuile({ statut: "ok", lignes: [l("35 à 44 ans", 7)] })).toBe("tous : 35 à 44 ans (7)");
    expect(resumeTuile({ statut: "ok", lignes: [l("Autres (effectifs réduits)", 7, true)] })).toBe("non détaillé (groupes de moins de 5 personnes)");
    expect(resumeTuile({ statut: "ok", lignes: [l("CDI", 6), l("Autres (effectifs réduits)", 6, true)] })).toBeNull();
    expect(resumeTuile({ statut: "vide" })).toBeNull();
    expect(resumeTuile({ statut: "trop_reduit" })).toBeNull();
  });
});

