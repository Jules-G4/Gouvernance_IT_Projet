/** RG-GTA-165 (D-150, D-151) : trois champs obligatoires pour une Maladie, lus de la personne et du RH seulement. */
import { describe, expect, it } from "vitest";
import { controlerEnvoi, arretRetenu, type EntreeDemande } from "@/lib/absences/regles";
import { agenda, absencesDeLaFiche, detailDemande, envoyerDemande, decider, type SaisieNavigateur } from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const ctrl = { typeContrat: "CDI", dateEmbauche: "2020-01-01", dateFinContrat: null, aujourdhui: "2026-12-09", existantes: [], soldes: { cp: 13.4, rtt: 2 } };
const maladie = (arret: EntreeDemande["arret"]): EntreeDemande => ({ type: "Maladie", debut: "2026-12-07", fin: "2026-12-08", debutApresMidi: false, finAMidi: false, commentaire: "", arret });
const saisie = (p: Partial<SaisieNavigateur> = {}): SaisieNavigateur => ({
  type: "Maladie", debut: "2026-12-14", fin: "2026-12-15", debutApresMidi: false, finAMidi: false, commentaire: "",
  arretProlongation: "non", arretDateEffet: "2026-12-14", arretSortieAutorisee: "oui", ...p,
});
const ok = <T extends { statut: string }>(r: T) => { expect(r.statut).toBe("ok"); return r as Extract<T, { statut: "ok" }>; };

describe("RG-GTA-165 contrôles", () => {
  it("une Maladie sans prolongation, sans date d'effet ou sans sortie est refusée, champ nommé", () => {
    expect(controlerEnvoi(maladie(undefined), ctrl)).toMatchObject({ ok: false, code: "arret_prolongation_manquante" });
    expect(controlerEnvoi(maladie({ prolongation: null, dateEffet: "2026-12-07", sortieAutorisee: true }), ctrl)).toMatchObject({ ok: false, code: "arret_prolongation_manquante" });
    expect(controlerEnvoi(maladie({ prolongation: false, dateEffet: "", sortieAutorisee: true }), ctrl)).toMatchObject({ ok: false, code: "arret_date_effet_manquante" });
    expect(controlerEnvoi(maladie({ prolongation: false, dateEffet: "2026-12-07", sortieAutorisee: null }), ctrl)).toMatchObject({ ok: false, code: "arret_sortie_manquante" });
  });
  it("la date d'effet ne peut pas être après le premier jour de l'arrêt ; avec les trois champs, l'envoi passe", () => {
    expect(controlerEnvoi(maladie({ prolongation: true, dateEffet: "2026-12-08", sortieAutorisee: true }), ctrl)).toMatchObject({ ok: false, code: "arret_date_effet_apres_debut" });
    expect(controlerEnvoi(maladie({ prolongation: true, dateEffet: "2026-12-07", sortieAutorisee: false }), ctrl)).toMatchObject({ ok: true, duree: 2 });
  });
  it("un CP n'exige aucun champ d'arrêt, et ces champs ne sont conservés que pour une Maladie", () => {
    expect(controlerEnvoi({ type: "CP", debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, commentaire: "" }, ctrl)).toMatchObject({ ok: true });
    expect(arretRetenu("CP", { prolongation: true, dateEffet: "2026-12-21", sortieAutorisee: true })).toBeNull();
    expect(arretRetenu("Maladie", { prolongation: true, dateEffet: "2026-12-21", sortieAutorisee: true })).not.toBeNull();
  });
});

describe("RG-GTA-165 confidentialité : la personne et le RH lisent, jamais le manager", () => {
  it("envoi sans champ refusé par le service ; avec les champs, enregistrés ; lus par 1004 et 1091, absents de toute vue de 1002", async () => {
    const m = fabriquerDepotAbs();
    const c = (id: number, vue?: "rh" | "collaborateur" | "manager") => contexteAbs(m.depot, id, "2026-12-09", vue);
    const sans = await envoyerDemande(c(1004), saisie({ arretProlongation: undefined }), "envoyer");
    expect(sans).toMatchObject({ statut: "echec", code: "arret_prolongation_manquante" });
    const e = ok(await envoyerDemande(c(1004), saisie({ arretProlongation: "oui", arretSortieAutorisee: "non" }), "envoyer"));
    expect(ok(await detailDemande(c(1004), e.id)).arret).toEqual({ prolongation: true, dateEffet: "2026-12-14", sortieAutorisee: false });
    expect(ok(await detailDemande(c(1091, "rh"), e.id)).arret).toEqual({ prolongation: true, dateEffet: "2026-12-14", sortieAutorisee: false });
    expect(await detailDemande(c(1002, "manager"), e.id)).toMatchObject({ statut: "refuse" });
    ok(await decider(c(1091, "rh"), { id: e.id, action: "prendre_en_compte" }));
    const ag = ok(await agenda(c(1002, "manager"), "2026-12-14"));
    const fiche = await absencesDeLaFiche(c(1002, "manager"), 1004, { cp: 13.4, rtt: 2 });
    for (const rep of [ag, fiche]) expect(JSON.stringify(rep)).not.toMatch(/prolongation|dateEffet|sortie|arret/i);
    expect(ag.creneaux[0].libelle).toBe("Maladie"); // le type reste visible (D-151)
  });
  it("un brouillon de Maladie conserve les trois champs ; un champ d'arrêt envoyé pour un CP est ignoré", async () => {
    const m = fabriquerDepotAbs();
    const c = contexteAbs(m.depot, 1004, "2026-12-09");
    const b = ok(await envoyerDemande(c, saisie({ arretDateEffet: "2026-12-10" }), "brouillon"));
    expect(await m.depot.arretDe(b.id)).toEqual({ prolongation: false, dateEffet: "2026-12-10", sortieAutorisee: true });
    const cp = ok(await envoyerDemande(c, saisie({ type: "CP", debut: "2026-12-21", fin: "2026-12-22" }), "envoyer"));
    expect(await m.depot.arretDe(cp.id)).toBeNull();
  });
});
