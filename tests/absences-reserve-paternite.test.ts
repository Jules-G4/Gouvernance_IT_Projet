/** RG-GTA-174 (plafond de la réserve) et RG-GTA-175 (paternité non accolée à la naissance), demandes de l'équipe du 02/12/2026. */
import { describe, expect, it } from "vitest";
import { alerteReserveCumul, controlerEnvoi, jourOuvreSuivant, joursOuvresDansAnnee, paterniteNonAccolee, PLAFOND_RESERVE_JOURS, type AbsenceExistante, type EntreeDemande } from "@/lib/absences/regles";
import { demandesAValider, detailDemande, envoyerDemande, nombrePaternitesNonAccolees, resumeAccueil, type SaisieNavigateur } from "@/lib/absences/services";
import { sourceDemandesRh } from "@/lib/accueil-faire-maintenant";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const exist = (debut: string, fin: string, type: AbsenceExistante["type"] = "RESERVE", statut: AbsenceExistante["statut"] = "validee"): AbsenceExistante => ({ debut, fin, debutApresMidi: false, finAMidi: false, type, statut, duree: 0 });
const ctrl = (existantes: AbsenceExistante[]) => ({ typeContrat: "CDI", dateEmbauche: "2020-01-01", dateFinContrat: null, aujourdhui: "2026-12-01", existantes, soldes: { cp: 13.4, rtt: 2 } });
const reserve = (debut: string, fin: string): EntreeDemande => ({ type: "RESERVE", debut, fin, debutApresMidi: false, finAMidi: false, commentaire: "" });

describe("RG-GTA-174 plafond de la réserve", () => {
  it("10 jours ouvrés par année civile ; au-delà, alerte non bloquante ; la demande reste envoyable", () => {
    expect(PLAFOND_RESERVE_JOURS).toBe(10);
    // 8 jours validés du lundi 05/10 au mercredi 14/10/2026 (8 jours ouvrés)
    const deja = [exist("2026-10-05", "2026-10-14")];
    expect(controlerEnvoi(reserve("2026-12-14", "2026-12-16"), ctrl(deja))).toMatchObject({ ok: true, duree: 3, alerteReserve: { annee: 2026, total: 11 } });
    expect(controlerEnvoi(reserve("2026-12-14", "2026-12-15"), ctrl(deja))).toMatchObject({ ok: true, alerteReserve: null }); // 10 : pas d'alerte
  });
  it("seules les demandes En attente et Validée de Réserve comptent ; un autre type ne déclenche rien", () => {
    expect(alerteReserveCumul(reserve("2026-12-14", "2026-12-16"), [exist("2026-10-05", "2026-10-14", "CP")])).toBeNull();
    expect(alerteReserveCumul(reserve("2026-12-14", "2026-12-16"), [exist("2026-10-05", "2026-10-14", "RESERVE", "en_attente")])).toMatchObject({ total: 11 });
    expect(controlerEnvoi({ ...reserve("2026-12-14", "2026-12-16"), type: "CP" }, ctrl([exist("2026-10-05", "2026-10-14")]))).toMatchObject({ ok: true, alerteReserve: null });
  });
  it("à cheval sur deux années : chaque jour compte dans son année ; l'alerte porte sur l'année qui dépasse", () => {
    expect(joursOuvresDansAnnee(exist("2026-12-28", "2027-01-05"), 2026)).toBe(4); // 28, 29, 30, 31/12
    expect(joursOuvresDansAnnee(exist("2026-12-28", "2027-01-05"), 2027)).toBe(2); // 04 et 05/01 ; le 01/01 est férié, les 02 et 03 un week-end
    const sept = exist("2027-01-04", "2027-01-12"); // 7 jours ouvrés en 2027
    expect(alerteReserveCumul(reserve("2026-12-28", "2027-01-07"), [sept])).toMatchObject({ annee: 2027, total: 11 }); // 4 jours en 2027 + 7
    expect(alerteReserveCumul(reserve("2026-12-28", "2027-01-06"), [sept])).toBeNull(); // 3 + 7 = 10 : pas d'alerte
  });
  it("service : la carte du valideur porte l'alerte ; 1004 a 8 jours validés, il demande 3 jours de plus", async () => {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, "2026-12-01", vue);
    const s = (debut: string, fin: string): SaisieNavigateur => ({ type: "RESERVE", debut, fin, debutApresMidi: false, finAMidi: false, commentaire: "" });
    const a = ok(await envoyerDemande(c(1004), s("2026-12-07", "2026-12-16"), "envoyer")); // 8 jours ouvrés
    expect(await demandesAValider(c(1002, "manager"))).toMatchObject({ cartes: [expect.objectContaining({ id: a.id, alerteReserve: null })] });
    ok(await (await import("@/lib/absences/services")).decider(c(1002, "manager"), { id: a.id, action: "valider" }));
    const b = ok(await envoyerDemande(c(1004), s("2026-12-17", "2026-12-21"), "envoyer")); // +3 jours ouvrés : 17, 18, 21
    const cartes = ok(await demandesAValider(c(1002, "manager"))).cartes;
    expect(cartes.find((x) => x.id === b.id)?.alerteReserve).toMatchObject({ annee: 2026, total: 11 });
  });
});

describe("RG-GTA-175 paternité accolée à la naissance", () => {
  const p = (id: string, type: "PATERNITE" | "NAISSANCE_ADOPTION", debut: string, fin: string) => ({ id, type, debut, fin });
  it("jour ouvré suivant : week-ends et fériés ignorés", () => {
    expect(jourOuvreSuivant("2026-12-09")).toBe("2026-12-10");
    expect(jourOuvreSuivant("2026-12-11")).toBe("2026-12-14"); // vendredi → lundi
    expect(jourOuvreSuivant("2026-12-24")).toBe("2026-12-28"); // 25/12 férié, week-end
  });
  it("naissance du 07 au 09/12/2026 puis paternité le 10/12 : accolée ; paternité le 04/01/2027 : non accolée ; naissance absente : non accolée", () => {
    const naiss = p("n", "NAISSANCE_ADOPTION", "2026-12-07", "2026-12-09");
    expect(paterniteNonAccolee([naiss, p("p", "PATERNITE", "2026-12-10", "2026-12-14")])).toBeNull();
    expect(paterniteNonAccolee([naiss, p("p", "PATERNITE", "2027-01-04", "2027-01-07")])).toBe("p");
    expect(paterniteNonAccolee([p("p", "PATERNITE", "2026-12-10", "2026-12-14")])).toBe("p");
    expect(paterniteNonAccolee([naiss])).toBeNull(); // pas de paternité : rien à signaler
  });
  it("seule la première paternité est contrôlée (les jours facultatifs viennent plus tard) ; weekend entre les deux accepté", () => {
    const naiss = p("n", "NAISSANCE_ADOPTION", "2026-12-08", "2026-12-10"); // jeudi
    const prem = p("p1", "PATERNITE", "2026-12-11", "2026-12-16");
    expect(paterniteNonAccolee([naiss, prem, p("p2", "PATERNITE", "2027-02-01", "2027-02-12")])).toBeNull();
    expect(paterniteNonAccolee([naiss, p("p1", "PATERNITE", "2026-12-14", "2026-12-18")])).toBe("p1"); // le vendredi 11 est un jour ouvré manquant
    const vendredi = p("n2", "NAISSANCE_ADOPTION", "2026-12-09", "2026-12-11"); // se termine un vendredi
    expect(paterniteNonAccolee([vendredi, p("p1", "PATERNITE", "2026-12-14", "2026-12-18")])).toBeNull(); // le week-end entre les deux ne compte pas
  });
  it("service : le RH désigné voit l'anomalie, jamais le manager ni la personne ; elle disparaît quand la naissance accolée existe", async () => {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "manager" | "collaborateur") => ({ ...contexteAbs(m.depot, id, "2026-12-01", vue) });
    const s = (type: "PATERNITE" | "NAISSANCE_ADOPTION", debut: string, fin: string): SaisieNavigateur => ({ type, debut, fin, debutApresMidi: false, finAMidi: false, commentaire: "" });
    const naiss = ok(await envoyerDemande(c(1004), s("NAISSANCE_ADOPTION", "2026-12-07", "2026-12-09"), "envoyer"));
    const pat = ok(await envoyerDemande(c(1004), s("PATERNITE", "2027-01-04", "2027-01-07"), "envoyer"));
    expect(await nombrePaternitesNonAccolees(c(1091, "rh"))).toBe(1);
    expect(await nombrePaternitesNonAccolees(c(1002, "manager"))).toBeNull();
    expect(await nombrePaternitesNonAccolees(c(1004))).toBeNull();
    expect(ok(await detailDemande(c(1091, "rh"), pat.id)).anomaliePaternite).toBe(true);
    expect(ok(await detailDemande(c(1004), pat.id)).anomaliePaternite).toBe(false);
    const src = sourceDemandesRh(ok(await resumeAccueil(c(1091, "rh"))));
    expect(src.statut === "ok" && src.lignes.map((l) => l.id)).toContain("paternite-non-accolee");
    expect(JSON.stringify(src)).not.toMatch(/FONTAINE|Christophe|PATERNITE/);
    expect(naiss.id).toBeTruthy();
  });
});
