/** Contrôles de droit côté serveur du module Recrutement : refus AVANT toute lecture ou écriture (CT-RB, RG-REC-05, 08, 12). */
import { describe, expect, it } from "vitest";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { annulerOffre, enregistrerOffre, publierOffre } from "@/lib/recrutement/offres";

const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: "N" }, vue, dateRef: "2026-12-14", libelle: "P N", estRh: profil === "RH_ADMIN" && vue === "rh",
});
const UUID = "11111111-1111-4111-8111-111111111111";

describe("RG-REC-05 : seul le RH_ADMIN actif en vue RH écrit sur les offres (aucune base n'est jointe : le refus vient avant)", () => {
  const cas: [string, CtxRec][] = [
    ["MANAGER 1002 en vue manager", ctx(1002, "MANAGER", "manager")],
    ["COLLABORATEUR 1004", ctx(1004, "COLLABORATEUR", "collaborateur")],
    ["RH_ADMIN 1091 en vue manager (la vue plafonne les droits)", ctx(1091, "RH_ADMIN", "manager")],
    ["RH_ADMIN 1091 en vue collaborateur", ctx(1091, "RH_ADMIN", "collaborateur")],
  ];
  for (const [nom, c] of cas) {
    it(`${nom} : création, publication et annulation refusées`, async () => {
      expect(await enregistrerOffre(c, null, { intitule: "Chargé(e) de paie" })).toEqual({ statut: "refuse" });
      expect(await publierOffre(c, UUID)).toEqual({ statut: "refuse" });
      expect(await annulerOffre(c, UUID)).toEqual({ statut: "refuse" });
    });
  }
});
