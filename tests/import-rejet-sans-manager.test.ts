/**
 * Rejet d'un manager en incohérence : message « Ce rejet laisse N collaborateurs sans manager » (ANO-004).
 */
import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { subordonnesDuManager } from "@/lib/import/decisions";
import { MESSAGES_INC } from "@/lib/libelles";

/** Faux client : collaborateurs déjà en base (id, id_manager). */
function faux(base: { id_collaborateur: number; id_manager: number | null }[]) {
  return {
    from: () => ({
      select: () => ({
        eq: (_c: string, v: number) => ({
          order: async () => ({ data: base.filter((x) => x.id_manager === v).sort((a, b) => a.id_collaborateur - b.id_collaborateur), error: null }),
        }),
      }),
    }),
  } as unknown as SupabaseClient;
}

describe("RG-GTA-35 critère 3 : rejet d'un manager en incohérence", () => {
  const base = [1018, 1020, 1022, 1023, 1025, 1027].map((id) => ({ id_collaborateur: id, id_manager: 1024 }))
    .concat([{ id_collaborateur: 1001, id_manager: 1094 }]);

  // RG-GTA-35 critère 3 : les 6 subordonnés directs de 1024, calculés à partir de la base
  it("retrouve les 6 subordonnés directs de 1024 et eux seuls", async () => {
    expect(await subordonnesDuManager(faux(base), 1024)).toEqual([1018, 1020, 1022, 1023, 1025, 1027]);
  });

  // RG-GTA-35 critère 3 : texte au pluriel, identifiants seulement
  it("message au pluriel avec la liste des identifiants", () => {
    expect(MESSAGES_INC.rejetSansManager([1018, 1020, 1022, 1023, 1025, 1027])).toBe(
      "Ce rejet laisse 6 collaborateurs sans manager : 1018, 1020, 1022, 1023, 1025, 1027. Ils restent importés. Leurs absences et entretiens seront traités par le RH_ADMIN désigné pour leur service.",
    );
  });

  // RG-GTA-35 critère 3 : singulier soigné
  it("message au singulier pour un seul collaborateur", () => {
    expect(MESSAGES_INC.rejetSansManager([1018])).toBe(
      "Ce rejet laisse 1 collaborateur sans manager : 1018. Il reste importé. Ses absences et entretiens seront traités par le RH_ADMIN désigné pour son service.",
    );
  });

  // RG-GTA-35 : aucun subordonné, aucun encadré
  it("aucun subordonné : liste vide", async () => {
    expect(await subordonnesDuManager(faux(base), 1002)).toEqual([]);
  });
});
