// RG-GTA-186 : régularisations saisies par le RH (version légère : enregistrement tracé, aucun solde touché)
import { describe, expect, it } from "vitest";
import { controlerRegularisationRh, TYPES_REGULARISATION } from "@/lib/absences/regularisations-rh";
import { donneesRegularisationsRh, enregistrerRegularisationRh } from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const saisie = (p = {}) => ({ idCollaborateur: 1004, code: "HS_P_25", dateEffet: "2026-12-10", valeur: "2,5", motif: "Heures validées par le manager", ...p });

describe("RG-GTA-186 contrôles de saisie", () => {
  it("35 types en 4 familles", () => {
    expect(TYPES_REGULARISATION).toHaveLength(35);
    expect(new Set(TYPES_REGULARISATION.map((t) => t.code)).size).toBe(35);
  });
  it("motif obligatoire, valeur obligatoire sauf unité « aucune », virgule décimale acceptée", () => {
    expect(controlerRegularisationRh(saisie({ motif: "  " }))).toMatchObject({ ok: false });
    expect(controlerRegularisationRh(saisie({ valeur: "" }))).toMatchObject({ ok: false });
    expect(controlerRegularisationRh(saisie())).toMatchObject({ ok: true, valeur: 2.5, unite: "heures" });
    expect(controlerRegularisationRh(saisie({ code: "IND_DEFENSEUR_FIN", valeur: "" }))).toMatchObject({ ok: true, valeur: null });
    expect(controlerRegularisationRh(saisie({ code: "NOPE" }))).toMatchObject({ ok: false });
  });
});

describe("RG-GTA-186 droits et trace", () => {
  it("le RH en vue RH enregistre ; la trace porte son nom ; aucun solde ne bouge", async () => {
    const m = fabriquerDepotAbs();
    const avant = structuredClone([...m.etat.soldes]);
    const r = await enregistrerRegularisationRh(contexteAbs(m.depot, 1091, "2026-12-14", "rh"), saisie());
    expect(r.statut).toBe("ok");
    expect(m.etat.regularisationsRh).toHaveLength(1);
    expect(m.etat.regularisationsRh[0].auteurLibelle).toContain("(1091)");
    expect([...m.etat.soldes]).toEqual(avant);
    const d = await donneesRegularisationsRh(contexteAbs(m.depot, 1091, "2026-12-14", "rh"));
    expect(d.statut === "ok" && d.lignes).toHaveLength(1);
  });
  it("refus neutre pour un manager, un collaborateur, un RH en vue manager, et pour soi-même", async () => {
    const m = fabriquerDepotAbs();
    for (const [id, vue] of [[1002, "manager"], [1004, "collaborateur"], [1091, "manager"], [1091, "collaborateur"]] as const) {
      expect(await enregistrerRegularisationRh(contexteAbs(m.depot, id, "2026-12-14", vue), saisie())).toEqual({ statut: "refuse" });
      expect(await donneesRegularisationsRh(contexteAbs(m.depot, id, "2026-12-14", vue))).toEqual({ statut: "refuse" });
    }
    expect(await enregistrerRegularisationRh(contexteAbs(m.depot, 1091, "2026-12-14", "rh"), saisie({ idCollaborateur: 1091 }))).toEqual({ statut: "refuse" });
    expect(m.etat.regularisationsRh).toHaveLength(0);
  });
});
