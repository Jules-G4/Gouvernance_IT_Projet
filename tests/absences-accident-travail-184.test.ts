/** D-153 : accident du travail = circuit de la Maladie (prise en compte par le RH) ; arrêt de plus de 184 jours = anomalie signalée au RH. */
import { describe, expect, it } from "vitest";
import { arretEnAnomalie, circuitRh, commentaireRetenu, controlerEnvoi, joursArretContinu, PLAFOND_ARRET_JOURS, typesRegularisables } from "@/lib/absences/regles";
import { agenda, decider, demandesAValider, detailDemande, envoyerDemande, nombreArretsEnAnomalie, resumeAccueil, type SaisieNavigateur } from "@/lib/absences/services";
import { sourceDemandesRh } from "@/lib/accueil-faire-maintenant";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };
const at = (p: Partial<SaisieNavigateur> = {}): SaisieNavigateur => ({ type: "ACCIDENT_TRAVAIL", debut: "2026-12-07", fin: "2026-12-08", debutApresMidi: false, finAMidi: false, commentaire: "chute dans l'escalier", ...p });
const maladie = (debut: string, fin: string): SaisieNavigateur => ({ type: "Maladie", debut, fin, debutApresMidi: false, finAMidi: false, commentaire: "", arretProlongation: "non", arretDateEffet: debut, arretSortieAutorisee: "oui" });

describe("D-153 accident du travail : circuit de la Maladie", () => {
  it("circuitRh : Maladie et accident du travail seulement ; pas de commentaire libre ; déclarable après coup ; non régularisable", () => {
    expect(circuitRh("Maladie")).toBe(true);
    expect(circuitRh("ACCIDENT_TRAVAIL")).toBe(true);
    for (const t of ["CP", "RTT", "ANR", "PATERNITE", "DEUIL_ENFANT", "Autre"] as const) expect(circuitRh(t)).toBe(false);
    expect(commentaireRetenu("ACCIDENT_TRAVAIL", "chute")).toBeNull();
    expect(typesRegularisables("CDI")).not.toContain("ACCIDENT_TRAVAIL");
    const ctrl = { typeContrat: "CDI", dateEmbauche: "2020-01-01", dateFinContrat: null, aujourdhui: "2026-12-09", existantes: [], soldes: { cp: 13.4, rtt: 2 } };
    expect(controlerEnvoi({ type: "ACCIDENT_TRAVAIL", debut: "2026-12-07", fin: "2026-12-08", debutApresMidi: false, finAMidi: false, commentaire: "" }, ctrl)).toMatchObject({ ok: true, duree: 2 });
  });
  it("1004 déclare un accident : il va au RH désigné 1091, jamais au manager 1002 ; le RH le prend en compte, il ne peut pas le refuser", async () => {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, "2026-12-09", vue);
    const e = ok(await envoyerDemande(c(1004), at(), "envoyer"));
    expect(m.etat.demandes.find((d) => d.id === e.id)?.commentaire).toBeNull(); // pas de commentaire libre
    expect(ok(await demandesAValider(c(1002, "manager"))).cartes).toHaveLength(0);
    expect(ok(await demandesAValider(c(1091, "rh"))).cartes.map((x) => x.demandeur.id)).toEqual([1004]);
    expect(await decider(c(1091, "rh"), { id: e.id, action: "refuser", motif: "Nécessités de service" })).toMatchObject({ statut: "echec", code: "maladie_non_refusable" });
    expect(await decider(c(1002, "manager"), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
    ok(await decider(c(1091, "rh"), { id: e.id, action: "valider" })); // « valider » devient « prendre en compte » côté serveur
    expect(m.etat.demandes.find((d) => d.id === e.id)).toMatchObject({ statut: "validee", decidePar: 1091 });
    expect(m.etat.soldes.get(1004)).toEqual({ cp: 13.4, rtt: 2 }); // aucun solde touché
    // D-151 : le manager voit le type dans l'agenda, pas une pièce jointe ni de champ d'arrêt
    const ag = ok(await agenda(c(1002, "manager"), "2026-12-07"));
    expect(ag.creneaux[0].libelle).toBe("Accident du travail ou de trajet");
  });
  it("aucun champ d'arrêt ni pièce jointe pour un accident du travail : pas de dépôt possible", async () => {
    const m = fabriquerDepotAbs();
    const c = contexteAbs(m.depot, 1004, "2026-12-09");
    const e = ok(await envoyerDemande(c, at(), "envoyer"));
    expect(await m.depot.arretDe(e.id)).toBeNull();
    const { deposerArretMaladie } = await import("@/lib/absences/services");
    expect(await deposerArretMaladie(c, e.id, "arret.pdf", new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 1]))).toEqual({ statut: "refuse" });
  });
});

describe("D-153 arrêt de plus de 184 jours : anomalie", () => {
  it("jours continus : des demandes qui se suivent forment un seul arrêt ; un trou d'un jour coupe la chaîne", () => {
    expect(PLAFOND_ARRET_JOURS).toBe(184);
    const p = [{ debut: "2026-01-05", fin: "2026-03-31" }, { debut: "2026-04-01", fin: "2026-06-30" }, { debut: "2026-07-02", fin: "2026-07-10" }];
    expect(joursArretContinu(p, p[0])).toBe(177); // 05/01 au 30/06 = 177 jours, la 3e demande est séparée par le 01/07
    expect(joursArretContinu(p, p[2])).toBe(9);
    expect(joursArretContinu(p, { debut: "2026-08-01", fin: "2026-08-02" })).toBe(0);
    expect(arretEnAnomalie(184)).toBe(false);
    expect(arretEnAnomalie(185)).toBe(true);
  });
  it("1004 : trois arrêts qui se suivent (200 jours) → 1091 voit l'anomalie sur la demande et dans ses tâches ; 1002 et 1004 non ; un arrêt de 184 jours n'est pas une anomalie", async () => {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "manager" | "collaborateur") => contexteAbs(m.depot, id, "2026-12-09", vue);
    const a = ok(await envoyerDemande(c(1004), maladie("2026-06-01", "2026-08-31"), "envoyer"));
    expect(await nombreArretsEnAnomalie(c(1091, "rh"))).toBe(0);
    ok(await envoyerDemande(c(1004), maladie("2026-09-01", "2026-11-30"), "envoyer")); // 183 jours cumulés jusqu'ici (92 + 91)
    expect(await nombreArretsEnAnomalie(c(1091, "rh"))).toBe(0);
    ok(await envoyerDemande(c(1004), maladie("2026-12-01", "2026-12-20"), "envoyer")); // 203 jours continus, en cours
    expect(await nombreArretsEnAnomalie(c(1091, "rh"))).toBe(1);
    expect(await nombreArretsEnAnomalie(c(1093, "rh"))).toBe(0); // RH non désigné pour ce service
    expect(await nombreArretsEnAnomalie(c(1002, "manager"))).toBeNull();
    expect(await nombreArretsEnAnomalie(c(1004))).toBeNull();
    expect(ok(await detailDemande(c(1091, "rh"), a.id)).anomalieArret).toMatchObject({ jours: 203 });
    expect(ok(await detailDemande(c(1004), a.id)).anomalieArret).toBeNull();
    const r = ok(await resumeAccueil(c(1091, "rh")));
    const src = sourceDemandesRh(r);
    expect(src.statut === "ok" && src.lignes.map((l) => l.id)).toContain("arrets-anomalie");
    expect(JSON.stringify(src)).not.toMatch(/Maladie|FONTAINE|Christophe/);
  });
});
