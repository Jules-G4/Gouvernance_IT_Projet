/**
 * Corrections de la recette locale des absences (docs/recette/pv-absences-local.md, D-070) :
 * ANO-A-01 (annulation automatique à la consultation), ANO-A-02 (« Mes décisions » du délégant), ANO-A-04 (vue manager d'un RH_ADMIN),
 * ANO-A-07 (périmètre revérifié par absencesDeLaFiche), ANO-A-09 (tests manquants : RG-GTA-62, RG-GTA-56).
 */
import { describe, expect, it } from "vitest";
import {
  absencesDeLaFiche, creerDelegation, decider, demandesAValider, detailDemande, envoyerDemande, mesDecisions,
  type ContexteAbs, type SaisieNavigateur,
} from "@/lib/absences/services";
import { contexteAbs, fabriquerDepotAbs } from "./aides-absences";

const J = "2026-12-15";
const saisie = (p: Partial<SaisieNavigateur> = {}): SaisieNavigateur => ({
  type: "CP", debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, commentaire: "", ...p,
});
const monde = (modifs = {}) => {
  const m = fabriquerDepotAbs(modifs);
  return { ...m, ctx: (id: number, date = J, vue?: ContexteAbs["vue"]) => contexteAbs(m.depot, id, date, vue) };
};
const ok = <T extends { statut: string }>(r: T) => {
  expect(r.statut).toBe("ok");
  return r as Extract<T, { statut: "ok" }>;
};
/** Rejoue le même état de demandes avec un contrat qui vient d'échoir (le temps passe, la base reste). */
const plusTard = (m: ReturnType<typeof monde>, modifs = {}) => {
  const p = fabriquerDepotAbs(modifs);
  p.etat.demandes = m.etat.demandes;
  return { ...p, ctx: (id: number, date: string, vue?: ContexteAbs["vue"]) => contexteAbs(p.depot, id, date, vue) };
};

describe("ANO-A-01 : RG-GTA-82 à la consultation, pas seulement à l'ouverture de « Demandes à valider »", () => {
  it("1091 ouvre le détail le 01/01/2027 sans que 1046 ait ouvert sa liste : « Annulée », « Contrat échu le 31/12/2026 »", async () => {
    const m = monde({ 1054: { dateFin: "2026-12-31" } });
    const envoi = ok(await envoyerDemande(m.ctx(1054), saisie({ type: "ANR", debut: "2026-12-28", fin: "2026-12-30" }), "envoyer"));
    const p = plusTard(m, { 1054: { dateFin: "2026-12-31" } });
    const detail = ok(await detailDemande(p.ctx(1091, "2027-01-01"), envoi.id));
    expect(detail.ligne.statut).toBe("annulee");
    expect(p.etat.demandes[0]).toMatchObject({ statut: "annulee", annulationOrigine: "systeme", motifAnnulation: "Contrat échu le 31/12/2026" });
    // la demande n'apparaît plus chez le valideur
    expect(ok(await demandesAValider(p.ctx(1046, "2027-01-01"))).cartes).toHaveLength(0);
  });
  it("la fiche de la personne devenue inactive, ouverte par le RH, annule aussi la demande", async () => {
    const m = monde({ 1054: { dateFin: "2026-12-31" } });
    ok(await envoyerDemande(m.ctx(1054), saisie({ type: "ANR", debut: "2026-12-28", fin: "2026-12-30" }), "envoyer"));
    const p = plusTard(m, { 1054: { dateFin: "2026-12-31" } });
    const bloc = await absencesDeLaFiche(p.ctx(1091, "2027-01-01"), 1054, { cp: null, rtt: null });
    expect(bloc?.genre).toBe("complet");
    expect(p.etat.demandes[0].statut).toBe("annulee");
  });
  it("une personne encore active : la demande reste « En attente » à la consultation", async () => {
    const m = monde();
    const envoi = ok(await envoyerDemande(m.ctx(1004), saisie(), "envoyer"));
    expect(ok(await detailDemande(m.ctx(1091), envoi.id)).ligne.statut).toBe("en_attente");
  });
});

describe("ANO-A-02 : RG-GTA-80 point 7 : « Mes décisions » du désigné montre ce que son délégataire a traité pour son compte", () => {
  it("1091 délègue à 1093 ; 1004 (sans manager, désigné 1091) déclare une Maladie ; 1093 la valide ; 1091 la retrouve dans « Mes décisions »", async () => {
    const m = monde({ 1004: { idManager: null } });
    ok(await creerDelegation(m.ctx(1091), { delegataire: 1093, debut: "2026-12-21", fin: "2027-01-03" }));
    const envoi = ok(await envoyerDemande(m.ctx(1004, "2026-12-22"), saisie({ type: "Maladie", debut: "2026-12-22", fin: "2026-12-23" }), "envoyer"));
    ok(await decider(m.ctx(1093, "2026-12-22"), { id: envoi.id, action: "valider" }));
    const chezDelegant = ok(await mesDecisions(m.ctx(1091, "2026-12-22")));
    expect(chezDelegant.lignes).toHaveLength(1);
    expect(chezDelegant.lignes[0]).toMatchObject({ demandeur: { id: 1004 }, maladie: true, traiteePar: expect.stringContaining("DURAND"), pourCompteDe: null });
    // chez le délégataire : « par délégation de … », comme avant
    const chezDelegataire = ok(await mesDecisions(m.ctx(1093, "2026-12-22")));
    expect(chezDelegataire.lignes[0]).toMatchObject({ pourCompteDe: expect.stringContaining("LEFEVRE"), traiteePar: null });
    // un autre RH_ADMIN n'y voit rien
    expect(ok(await mesDecisions(m.ctx(1095, "2026-12-22"))).lignes).toHaveLength(0);
  });
});

describe("ANO-A-04 revu par RG-GTA-143 (D-129) : la Maladie est vue du seul valideur, quelle que soit sa vue de gestion", () => {
  it("1091 sans lien avec 1004 ne voit ni ne traite sa Maladie, en vue manager comme en vue RH ; 1002 (valideur) la traite", async () => {
    const m = monde();
    const envoi = ok(await envoyerDemande(m.ctx(1004), saisie({ type: "Maladie", debut: "2026-12-15", fin: "2026-12-16" }), "envoyer"));
    for (const vue of ["manager", "rh"] as const) {
      expect(ok(await demandesAValider(m.ctx(1091, J, vue))).cartes.find((c) => c.type === "Maladie"), vue).toBeUndefined();
      expect(await decider(m.ctx(1091, J, vue), { id: envoi.id, action: "valider" }), vue).toMatchObject({ statut: "refuse" });
    }
    expect(m.etat.demandes.find((d) => d.id === envoi.id)?.statut).toBe("en_attente");
    ok(await decider(m.ctx(1002), { id: envoi.id, action: "valider" }));
  });
  it("un RH_ADMIN manager de 1004 (copie où 1004 a pour manager 1091) voit la Maladie en vue manager, la valide, et la retrouve dans « Mes décisions »", async () => {
    const m = monde({ 1004: { idManager: 1091 } });
    const envoi = ok(await envoyerDemande(m.ctx(1004), saisie({ type: "Maladie", debut: "2026-12-15", fin: "2026-12-16" }), "envoyer"));
    expect(ok(await demandesAValider(m.ctx(1091, J, "manager"))).cartes.map((c) => c.type)).toEqual(["Maladie"]);
    ok(await decider(m.ctx(1091, J, "manager"), { id: envoi.id, action: "valider" }));
    expect(ok(await mesDecisions(m.ctx(1091, J, "manager"))).lignes.map((l) => l.maladie)).toEqual([true]);
  });
});

describe("ANO-A-07 : absencesDeLaFiche revérifie la ligne hiérarchique (défense en profondeur)", () => {
  it("1002 pour 1004 (sa ligne) : bloc « partage » ; pour 1001 (hors ligne) : rien ; en vue collaborateur : rien", async () => {
    const m = monde();
    const soldes = { cp: 1, rtt: 1 };
    expect((await absencesDeLaFiche(m.ctx(1002), 1004, soldes))?.genre).toBe("partage");
    expect(await absencesDeLaFiche(m.ctx(1002), 1001, soldes)).toBeNull();
    expect(await absencesDeLaFiche(m.ctx(1002, J, "collaborateur"), 1004, soldes)).toBeNull();
  });
  it("un COLLABORATEUR ne lit que lui-même ; un RH_ADMIN en vue collaborateur aussi", async () => {
    const m = monde();
    const soldes = { cp: 1, rtt: 1 };
    expect(await absencesDeLaFiche(m.ctx(1004), 1005, soldes)).toBeNull();
    expect((await absencesDeLaFiche(m.ctx(1004), 1004, soldes))?.genre).toBe("complet");
    expect(await absencesDeLaFiche(m.ctx(1091, J, "collaborateur"), 1004, soldes)).toBeNull();
    expect(await absencesDeLaFiche(m.ctx(1091, J, "manager"), 1004, soldes)).toBeNull(); // 1091 n'a aucune équipe
  });
  it("un manager ne lit pas la fiche d'un inactif de sa ligne", async () => {
    const m = monde({ 1004: { dateFin: "2026-01-01" } });
    expect(await absencesDeLaFiche(m.ctx(1002), 1004, { cp: 1, rtt: 1 })).toBeNull();
  });
});

describe("ANO-A-09 : tests manquants", () => {
  // RG-GTA-62 : aucun fichier, message à l'envoi d'une Maladie
  it("RG-GTA-62 : la demande Maladie ne reçoit aucun fichier : la saisie n'a aucun champ de dépôt ; l'envoi aboutit sans pièce", async () => {
    const m = monde();
    const saisieMaladie = saisie({ type: "Maladie", debut: "2026-12-15", fin: "2026-12-16" });
    expect(Object.keys(saisieMaladie).sort()).toEqual(["commentaire", "debut", "debutApresMidi", "fin", "finAMidi", "type"]);
    const r = ok(await envoyerDemande(m.ctx(1004), saisieMaladie, "envoyer"));
    expect(r.id).toBeTruthy();
  });
  // RG-GTA-56 : « aucune demande créée » quand l'envoi est refusé
  it("RG-GTA-56 : un envoi refusé (dates inversées, CP de freelance) ne crée aucune demande ni aucune trace de solde", async () => {
    const m = monde();
    const avant = m.etat.demandes.length;
    expect((await envoyerDemande(m.ctx(1004), saisie({ debut: "2026-12-23", fin: "2026-12-21" }), "envoyer")).statut).not.toBe("ok");
    expect((await envoyerDemande(m.ctx(1062), saisie({ type: "CP" }), "envoyer")).statut).not.toBe("ok");
    expect(m.etat.demandes.length).toBe(avant);
    expect(m.etat.soldes.get(1004)).toEqual({ cp: 13.4, rtt: 2 });
  });
});

import { readFileSync } from "node:fs";
import path from "node:path";
describe("RG-GTA-62 : écran sans dépôt de fichier, avec le message de rappel", () => {
  it("le formulaire « Poser un congé » n'a aucun champ fichier et le rappel de l'arrêt de travail est écrit dans les libellés", () => {
    const racine = path.resolve(__dirname, "..", "src");
    const formulaire = readFileSync(path.join(racine, "app/(app)/absences/nouvelle/FormulairePose.tsx"), "utf8");
    expect(formulaire).not.toMatch(/type="file"|type=\{"file"\}|FormData|ZoneDepot/);
    const libelles = readFileSync(path.join(racine, "lib/absences/ecrans.ts"), "utf8") + readFileSync(path.join(racine, "lib/absences/messages.ts"), "utf8");
    expect(libelles).toContain("arrêt de travail");
    expect(libelles).toContain("48 heures");
  });
});
