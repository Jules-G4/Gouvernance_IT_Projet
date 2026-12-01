/** RG-GTA-167 (D-150) : régularisation d'une absence PASSÉE d'une autre personne par le RH, depuis la fiche. */
import { describe, expect, it } from "vitest";
import { ANNEES_RETROACTIVITE_RH, controlerRegularisation, ilYAnnees, typesRegularisables, type EntreeRegularisation } from "@/lib/absences/regles";
import { regulariserAbsence, type SaisieRegularisation } from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const ctrl = { typeContrat: "CDI", dateEmbauche: "2020-01-01", dateFinContrat: null, aujourdhui: "2026-12-15", existantes: [], soldes: { cp: 13.4, rtt: 2 } };
const e = (p: Partial<EntreeRegularisation> = {}): EntreeRegularisation => ({ type: "CP", debut: "2026-10-05", fin: "2026-10-06", debutApresMidi: false, finAMidi: false, motif: "Oubli de saisie en octobre", ...p });
const saisie = (p: Partial<SaisieRegularisation> = {}): SaisieRegularisation => ({ idCollaborateur: 1004, type: "CP", debut: "2026-10-05", fin: "2026-10-06", debutApresMidi: false, finAMidi: false, motif: "Oubli de saisie en octobre", ...p });
const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };

describe("RG-GTA-167 contrôles (fonction pure)", () => {
  it("une régularisation valide : CP du 05 au 06/10/2026, 2 jours", () => {
    expect(controlerRegularisation(e(), ctrl)).toMatchObject({ ok: true, duree: 2 });
  });
  it("motif obligatoire (5 caractères), jamais une Maladie, jamais une absence en cours ou à venir", () => {
    expect(controlerRegularisation(e({ motif: "  ok " }), ctrl)).toMatchObject({ ok: false, code: "regul_motif_manquant" });
    expect(controlerRegularisation(e({ type: "Maladie" }), ctrl)).toMatchObject({ ok: false, code: "regul_type_interdit" });
    expect(controlerRegularisation(e({ debut: "2026-12-15", fin: "2026-12-15" }), ctrl)).toMatchObject({ ok: false, code: "regul_pas_passe" });
    expect(controlerRegularisation(e({ debut: "2026-12-10", fin: "2026-12-16" }), ctrl)).toMatchObject({ ok: false, code: "regul_pas_passe" });
    expect(controlerRegularisation(e({ debut: "2026-12-14", fin: "2026-12-14" }), ctrl)).toMatchObject({ ok: true, duree: 1 });
  });
  it("ancienneté : N années (hypothèse 2) ; 29 février géré ; avant l'embauche et hors contrat refusés", () => {
    expect(ANNEES_RETROACTIVITE_RH).toBe(2);
    expect(ilYAnnees("2028-02-29", 1)).toBe("2027-02-28");
    expect(ilYAnnees("2026-12-15", 2)).toBe("2024-12-15");
    const tard = { ...ctrl, aujourdhui: "2028-06-01" }; // le calendrier gère 2026 et 2027 : l'ancienneté se teste avec une date du jour plus tardive
    expect(controlerRegularisation(e({ debut: "2026-01-05", fin: "2026-01-06" }), tard)).toMatchObject({ ok: false, code: "regul_trop_ancienne" });
    expect(controlerRegularisation(e({ debut: "2026-03-02", fin: "2026-03-03" }), { ...ctrl, dateEmbauche: "2026-06-01" })).toMatchObject({ ok: false, code: "hors_contrat" });
  });
  it("solde insuffisant refusé comme à la validation ; types : ceux du contrat sans la Maladie", () => {
    expect(controlerRegularisation(e({ type: "RTT", debut: "2026-10-05", fin: "2026-10-09" }), ctrl)).toMatchObject({ ok: false, code: "solde_insuffisant" });
    expect(typesRegularisables("CDI")).not.toContain("Maladie");
    expect(typesRegularisables("CDI")).toContain("CP");
    expect(typesRegularisables("Freelance")).toEqual(["Autre"]);
  });
});

describe("RG-GTA-167 service : droits, effets et contournements", () => {
  const monde = () => {
    const m = fabriquerDepotAbs();
    return { m, c: (id: number, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, "2026-12-15", vue) };
  };
  it("1091 (RH, vue RH) régularise un CP de 2 jours pour 1004 : Validée, solde 13,4 → 11,4, trace avec motif et auteur", async () => {
    const { m, c } = monde();
    const r = ok(await regulariserAbsence(c(1091, "rh"), saisie()));
    expect(r).toMatchObject({ typeSolde: "cp", solde: 11.4, prenom: "Christophe" });
    expect(m.etat.soldes.get(1004)!.cp).toBe(11.4);
    expect(m.etat.demandes.find((d) => d.id === r.id)).toMatchObject({ statut: "validee", type: "CP", duree: 2, decidePar: 1091 });
    expect(m.etat.journal.find((l) => l.evenement === "regularisation")).toMatchObject({ auteurLibelle: expect.stringContaining("1091"), motif: "Oubli de saisie en octobre", soldeAvant: 13.4, soldeApres: 11.4 });
  });
  it("refus neutre : manager, collaborateur, RH en vue manager ou collaborateur, soi-même, personne inconnue", async () => {
    const { m, c } = monde();
    for (const qui of [c(1002, "manager"), c(1094, "manager"), c(1004), c(1091, "manager"), c(1091, "collaborateur")]) {
      expect(await regulariserAbsence(qui, saisie())).toEqual({ statut: "refuse" });
    }
    expect(await regulariserAbsence(c(1091, "rh"), saisie({ idCollaborateur: 1091 }))).toEqual({ statut: "refuse" }); // jamais pour soi (D-031)
    expect(await regulariserAbsence(c(1091, "rh"), saisie({ idCollaborateur: 999999 }))).toEqual({ statut: "refuse" });
    expect(await regulariserAbsence(c(1091, "rh"), saisie({ idCollaborateur: "abc" }))).toEqual({ statut: "refuse" });
    expect(m.etat.demandes).toHaveLength(0);
    expect(m.etat.soldes.get(1004)!.cp).toBe(13.4);
  });
  it("la durée et le solde viennent du serveur : une durée envoyée est ignorée ; les refus ne créent rien", async () => {
    const { m, c } = monde();
    const r = ok(await regulariserAbsence(c(1091, "rh"), { ...saisie(), duree: 99, solde: 999, statut: "refusee" } as SaisieRegularisation));
    expect(m.etat.demandes.find((d) => d.id === r.id)).toMatchObject({ duree: 2, statut: "validee" });
    const avant = m.etat.demandes.length;
    expect(await regulariserAbsence(c(1091, "rh"), saisie({ motif: "" }))).toMatchObject({ statut: "echec", code: "regul_motif_manquant" });
    expect(await regulariserAbsence(c(1091, "rh"), saisie({ type: "Maladie" }))).toMatchObject({ statut: "echec", code: "regul_type_interdit" });
    expect(await regulariserAbsence(c(1091, "rh"), saisie({ debut: "2026-12-20", fin: "2026-12-21" }))).toMatchObject({ statut: "echec", code: "regul_pas_passe" });
    expect(await regulariserAbsence(c(1091, "rh"), saisie())).toMatchObject({ statut: "echec", code: "chevauchement" }); // déjà régularisée
    expect(m.etat.demandes).toHaveLength(avant);
  });
});
