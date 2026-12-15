/** RG-GTA-176 et 177 (D-186) : télétravail, ancienneté de 3 mois, 25 jours par trimestre, double accord manager puis RH ; couleur propre. */
import { describe, expect, it } from "vitest";
import { ajouterMois, controlerEnvoi, dateEligibiliteTeletravail, depassementTeletravail, joursOuvresDansFenetre, PLAFOND_TELETRAVAIL_TRIMESTRE, trimestreDe, type AbsenceExistante, type EntreeDemande } from "@/lib/absences/regles";
import { decider, demandesAValider, detailDemande, envoyerDemande, mesAbsences, type SaisieNavigateur } from "@/lib/absences/services";
import { teletravailLeJour } from "@/lib/absences/vues";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const exist = (debut: string, fin: string, statut: AbsenceExistante["statut"] = "validee"): AbsenceExistante => ({ debut, fin, debutApresMidi: false, finAMidi: false, type: "TELETRAVAIL", statut, duree: 0 });
const ctrl = (existantes: AbsenceExistante[], dateEmbauche = "2020-01-01", aujourdhui = "2026-12-01") => ({ typeContrat: "CDI", dateEmbauche, dateFinContrat: null, aujourdhui, existantes, soldes: { cp: 13.4, rtt: 2 } });
const tt = (debut: string, fin: string): EntreeDemande => ({ type: "TELETRAVAIL", debut, fin, debutApresMidi: false, finAMidi: false, commentaire: "" });
const saisie = (debut: string, fin: string): SaisieNavigateur => ({ type: "TELETRAVAIL", debut, fin, debutApresMidi: false, finAMidi: false, commentaire: "" });

describe("RG-GTA-176 règles pures", () => {
  it("3 mois d'ancienneté : la date anniversaire est comprise ; le 31 devient le dernier jour du mois", () => {
    expect(dateEligibiliteTeletravail("2025-11-13")).toBe("2026-02-13"); // 1081
    expect(ajouterMois("2025-11-30", 3)).toBe("2026-02-28");
    expect(ajouterMois("2026-08-31", 3)).toBe("2026-11-30");
    const embauche = "2025-11-13";
    expect(controlerEnvoi(tt("2026-02-12", "2026-02-12"), ctrl([], embauche, "2026-02-01"))).toMatchObject({ ok: false, code: "teletravail_anciennete", message: expect.stringContaining("13/02/2026") });
    expect(controlerEnvoi(tt("2026-02-13", "2026-02-13"), ctrl([], embauche, "2026-02-01"))).toMatchObject({ ok: true, duree: 1, alerte: null });
  });
  it("trimestre civil : octobre à décembre ; 25 jours ouvrés au plus (validés et en attente), 24 + 1 passe, 24 + 2 refusé", () => {
    expect(trimestreDe("2026-12-14")).toEqual({ annee: 2026, numero: 4, debut: "2026-10-01", fin: "2026-12-31" });
    expect(PLAFOND_TELETRAVAIL_TRIMESTRE).toBe(25);
    const deja = [exist("2026-10-05", "2026-10-30"), exist("2026-11-02", "2026-11-05", "en_attente")]; // 20 + 4 jours ouvrés
    expect(deja.reduce((n, x) => n + joursOuvresDansFenetre(x, "2026-10-01", "2026-12-31"), 0)).toBe(24);
    expect(controlerEnvoi(tt("2026-12-14", "2026-12-14"), ctrl(deja))).toMatchObject({ ok: true, duree: 1 });
    expect(controlerEnvoi(tt("2026-12-14", "2026-12-15"), ctrl(deja))).toMatchObject({ ok: false, code: "teletravail_quota", message: expect.stringContaining("24 jours") });
  });
  it("demande à cheval sur deux trimestres : chaque jour compte dans son trimestre ; un autre type de demande ne compte pas", () => {
    const pleinT1 = [exist("2026-02-02", "2026-03-06")]; // 25 jours ouvrés au T1 (5 semaines)
    expect(depassementTeletravail(tt("2026-03-30", "2026-04-02"), pleinT1)).toMatchObject({ trimestre: 1 }); // 30 et 31/03 dépassent le T1
    expect(depassementTeletravail(tt("2026-04-01", "2026-04-02"), pleinT1)).toBeNull(); // 100 % au T2
    expect(depassementTeletravail(tt("2026-12-14", "2026-12-15"), [{ ...exist("2026-10-05", "2026-11-13"), type: "CP" }])).toBeNull();
  });
  it("jamais de télétravail dans le passé (RG-GTA-67) et pas de solde touché", () => {
    expect(controlerEnvoi(tt("2026-11-16", "2026-11-17"), ctrl([]))).toMatchObject({ ok: false, code: "passe" });
  });
});

describe("RG-GTA-177 double accord : manager puis RH", () => {
  const monde = (modifs = {}) => {
    const m = fabriquerDepotAbs(modifs);
    return { m, c: (id: number, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, "2026-12-01", vue) };
  };
  it("1004 demande ; 1002 donne son accord : la demande reste En attente, passe chez 1091 ; 1091 valide : Validée, aucun solde ne bouge", async () => {
    const { m, c } = monde();
    const e = ok(await envoyerDemande(c(1004), saisie("2026-12-14", "2026-12-15"), "envoyer"));
    expect(ok(await demandesAValider(c(1002, "manager"))).cartes).toEqual([expect.objectContaining({ id: e.id, etapeTeletravail: 1 })]);
    expect(ok(await demandesAValider(c(1091, "rh"))).cartes.map((x) => x.id)).not.toContain(e.id); // pas avant le 1er accord
    const a = ok(await decider(c(1002, "manager"), { id: e.id, action: "valider" }));
    expect(a.action).toBe("accorder");
    expect(m.etat.demandes.find((d) => d.id === e.id)).toMatchObject({ statut: "en_attente" });
    expect(ok(await demandesAValider(c(1002, "manager"))).cartes.map((x) => x.id)).not.toContain(e.id);
    expect(ok(await demandesAValider(c(1091, "rh"))).cartes).toEqual([expect.objectContaining({ id: e.id, etapeTeletravail: 2 })]);
    const v = ok(await decider(c(1091, "rh"), { id: e.id, action: "valider" }));
    expect(v.action).toBe("valider");
    expect(m.etat.demandes.find((d) => d.id === e.id)).toMatchObject({ statut: "validee", decidePar: 1091 });
    expect(m.etat.soldes.get(1004)).toEqual({ cp: 13.4, rtt: 2 });
  });
  it("refus motivé à la 2e étape : Refusée avec le motif lu par la personne", async () => {
    const { m, c } = monde();
    const e = ok(await envoyerDemande(c(1004), saisie("2026-12-14", "2026-12-15"), "envoyer"));
    ok(await decider(c(1002, "manager"), { id: e.id, action: "valider" }));
    ok(await decider(c(1091, "rh"), { id: e.id, action: "refuser", motif: "Nécessités de service" }));
    expect(m.etat.demandes.find((d) => d.id === e.id)).toMatchObject({ statut: "refusee", motifRefus: "Nécessités de service" });
    expect(ok(await detailDemande(c(1004), e.id)).ligne.motifRefus).toBe("Nécessités de service");
  });
  it("contournements : la personne n'accorde pas pour elle-même, le RH ne valide pas avant le manager, un autre manager est refusé, un double accord est refusé", async () => {
    const { c } = monde();
    const e = ok(await envoyerDemande(c(1004), saisie("2026-12-14", "2026-12-15"), "envoyer"));
    expect(await decider(c(1004), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
    expect(await decider(c(1091, "rh"), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" }); // pas encore son tour
    expect(await decider(c(1094, "manager"), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" }); // pas le valideur direct
    ok(await decider(c(1002, "manager"), { id: e.id, action: "valider" }));
    expect(await decider(c(1002, "manager"), { id: e.id, action: "valider" })).toMatchObject({ statut: "echec", code: "plus_valideur" }); // plus son tour : le valideur est maintenant le RH
  });
  it("sans manager valideur : le RH désigné donne l'accord unique", async () => {
    const { m, c } = monde({ 1004: { idManager: null } });
    const e = ok(await envoyerDemande(c(1004), saisie("2026-12-14", "2026-12-15"), "envoyer"));
    const cartes = ok(await demandesAValider(c(1091, "rh"))).cartes;
    expect(cartes.find((x) => x.id === e.id)?.etapeTeletravail).toBeNull();
    ok(await decider(c(1091, "rh"), { id: e.id, action: "valider" }));
    expect(m.etat.demandes.find((d) => d.id === e.id)).toMatchObject({ statut: "validee" });
  });
  it("stagiaire 1081 (embauchée le 13/11/2025) : refusée avant le 13/02/2026, acceptée à partir de cette date ; freelance : pas de télétravail", async () => {
    const { m } = monde({ 1081: { typeContrat: "Stage", dateFin: "2026-03-28" } });
    const avant = await envoyerDemande(contexteAbs(m.depot, 1081, "2026-01-05"), saisie("2026-01-12", "2026-01-12"), "envoyer");
    expect(avant).toMatchObject({ statut: "echec", code: "teletravail_anciennete", message: expect.stringContaining("13/02/2026") });
    ok(await envoyerDemande(contexteAbs(m.depot, 1081, "2026-02-02"), saisie("2026-02-16", "2026-02-16"), "envoyer"));
    const freelance = await envoyerDemande(contexteAbs(m.depot, 1062, "2026-12-01"), saisie("2026-12-14", "2026-12-14"), "envoyer");
    expect(freelance).toMatchObject({ statut: "echec", code: "type_interdit" });
  });
});

describe("couleur propre du télétravail dans le calendrier", () => {
  it("le jour de télétravail est marqué, pas celui d'une absence ; le mot « télétravail » est écrit (la légende est supprimée, RG-GTA-197)", async () => {
    const marques = [{ debut: "2026-12-14" as const, fin: "2026-12-15" as const, statut: "validee" as const, teletravail: true }, { debut: "2026-12-16" as const, fin: "2026-12-16" as const, statut: "validee" as const }];
    expect(teletravailLeJour("2026-12-14", marques)).toBe(true);
    expect(teletravailLeJour("2026-12-16", marques)).toBe(false);
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { default: Calendrier } = await import("@/components/absences/CalendrierMesAbsences");
    const html = renderToStaticMarkup(<Calendrier marques={marques} aujourdhui="2026-12-01" peutPoser />);
    expect(html).toMatch(/jourTeletravail/);
    expect(html).toContain(">télétravail<");
    expect(html).not.toContain("Télétravail (case bleue");
    expect(await mesAbsences(contexteAbs(fabriquerDepotAbs().depot, 1004, "2026-12-01"))).toMatchObject({ statut: "ok" });
  });
});

// RG-GTA-193 (D-436) : cas limites du télétravail demandés par Marie-Lou (3e vague, 14/12/2026)
describe("RG-GTA-193 cas limites du télétravail", () => {
  const avecContrat = (typeContrat: string, existantes: AbsenceExistante[], dateEmbauche = "2020-01-01") => ({ ...ctrl(existantes, dateEmbauche), typeContrat });
  it("ancienneté : la veille de la date anniversaire est refusée, le jour même accepté ; un 29/02 devient le 28/02 puis le 29/02 selon l'année", () => {
    expect(dateEligibiliteTeletravail("2026-05-31")).toBe("2026-08-31");
    expect(dateEligibiliteTeletravail("2025-11-29")).toBe("2026-02-28");
    expect(dateEligibiliteTeletravail("2027-11-29")).toBe("2028-02-29"); // 2028 est bissextile
    const c = ctrl([], "2026-09-14", "2026-12-01");
    expect(controlerEnvoi(tt("2026-12-11", "2026-12-11"), c)).toMatchObject({ ok: false, code: "teletravail_anciennete" });
    expect(controlerEnvoi(tt("2026-12-14", "2026-12-14"), c)).toMatchObject({ ok: true });
  });
  it("ancienneté : une période qui commence avant la date d'éligibilité est refusée en entier (le 1er jour compte), même si la fin la dépasse", () => {
    const c = ctrl([], "2026-09-16", "2026-12-01"); // éligible le 16/12
    expect(controlerEnvoi(tt("2026-12-15", "2026-12-17"), c)).toMatchObject({ ok: false, code: "teletravail_anciennete" });
    expect(controlerEnvoi(tt("2026-12-16", "2026-12-17"), c)).toMatchObject({ ok: true, duree: 2 });
  });
  it("changement de contrat : le droit ne dépend que de la date d'embauche (continuité de l'ancienneté, hypothèse S-GTA-TT) ; seul le freelance est exclu", () => {
    const deja = [exist("2026-10-05", "2026-10-30"), exist("2026-11-02", "2026-11-06")]; // 25 jours : plafond atteint
    for (const contrat of ["CDD", "CDI", "Alternance", "Stage"]) {
      expect(controlerEnvoi(tt("2026-12-14", "2026-12-14"), avecContrat(contrat, deja))).toMatchObject({ ok: false, code: "teletravail_quota" });
      expect(controlerEnvoi(tt("2026-12-14", "2026-12-14"), avecContrat(contrat, []))).toMatchObject({ ok: true });
    }
    // un CDD devenu CDI : les jours posés sous le CDD comptent dans le trimestre, quel que soit le contrat actuel
    expect(depassementTeletravail(tt("2026-12-14", "2026-12-14"), deja)).toMatchObject({ trimestre: 4, deja: 25 });
  });
  it("trimestre à cheval : 25 jours exactement au T4 puis le 1er janvier repart de zéro ; un trimestre ne déborde jamais sur l'autre", () => {
    const t4plein = [exist("2026-10-05", "2026-11-06")]; // 25 jours ouvrés
    expect(depassementTeletravail(tt("2026-12-31", "2027-01-04"), t4plein)).toMatchObject({ annee: 2026, trimestre: 4 }); // le 31/12 dépasse le T4
    expect(depassementTeletravail(tt("2027-01-01", "2027-01-04"), t4plein)).toBeNull(); // 04/01 seul jour ouvré : T1 2027 vide
    expect(trimestreDe("2027-01-01")).toMatchObject({ annee: 2027, numero: 1 });
  });
});
