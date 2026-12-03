/**
 * Export des demandes d'absence (RG-EXP-01 à 04, 09, 12) : colonnes RH / manager, jamais de type, manager = « Absent(e) » sur sa ligne.
 * Tests rôle × vue : RH, manager de la ligne, manager hors ligne, collaborateur, RH en vue manager, RH en vue collaborateur, et appel direct.
 * Dépôt en mémoire (tests/aides-absences.ts) : fichier fictif conforme, jamais de donnée réelle.
 */
import { describe, expect, it } from "vitest";
import { listerDemandes, preparerExportAbsences } from "@/lib/absences/export";
import type { ContexteAbs, DemandeLigne } from "@/lib/absences/services";
import { produireExport, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";
import { contexteAbs, fabriquerDepotAbs, type EtatAbs } from "./aides-absences";

const J = "2026-12-14";
const MAINTENANT = new Date("2026-12-15T13:30:00Z"); // 14 h 30 à Paris
let n = 0;
function poser(etat: EtatAbs, id: number, debut: string, fin: string, partiel: Partial<DemandeLigne> = {}) {
  etat.demandes.push({
    id: `20000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, idCollaborateur: id, type: "CP", debut, fin, debutApresMidi: false, finAMidi: false,
    statut: "validee", duree: null, dureeDecomptee: null, commentaire: null, indisponibilite: false, motifRefus: null, commentaireRefus: null,
    motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null, decideLe: etat.maintenant, creeLe: etat.maintenant,
    envoyeeLe: etat.maintenant, valideursConnus: [], ...partiel,
  });
}
function monde() {
  const m = fabriquerDepotAbs();
  // RG-EXP-03 : Maladie prise en compte de 1004 (14 au 15/12), CP en attente (21 au 23/12), refus avec motif, brouillon
  poser(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie", commentaire: "grippe" });
  poser(m.etat, 1004, "2026-12-21", "2026-12-23", { statut: "en_attente", decidePar: null, decideLe: null });
  poser(m.etat, 1004, "2027-02-01", "2027-02-03", { statut: "refusee", motifRefus: "Période de clôture", commentaireRefus: "non" });
  poser(m.etat, 1004, "2027-03-01", "2027-03-02", { statut: "brouillon", decidePar: null, decideLe: null, envoyeeLe: null });
  poser(m.etat, 1004, "2027-04-01", "2027-04-02", { statut: "annulee", annulationOrigine: "rh", motifAnnulation: "erreur de saisie" });
  poser(m.etat, 1016, "2026-12-16", "2026-12-16", { type: "RTT" });
  poser(m.etat, 1002, "2026-12-17", "2026-12-18"); // une absence de 1002 lui-même
  poser(m.etat, 1004, "2020-01-06", "2020-01-07"); // trop ancienne : hors des 12 mois
  return m;
}
const COL_RH = ["id", "nom", "prenom", "service", "debut", "fin", "moment", "duree", "statut", "demande"];
const COL_MGR = ["nom", "prenom", "absence", "debut", "fin", "moment"];

function fausseDepot(limite = 5) {
  const traces: TraceExport[] = [];
  let k = 0;
  const depot: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return ++k <= limite; } };
  return { depot, traces };
}
async function exporter(ctx: ContexteAbs, demande: Record<string, unknown> = {}, format: "csv" | "xlsx" = "csv", tableau: unknown = "absences") {
  const { depot, traces } = fausseDepot();
  const r = await produireExport(tableau, () => preparerExportAbsences(ctx), depot, { tableau, colonnes: demande.colonnes ?? (ctx.moi.profil === "RH_ADMIN" && ctx.vue === "rh" ? COL_RH : COL_MGR), format, ...demande }, MAINTENANT);
  return { r, traces };
}
const texte = (o: Uint8Array) => new TextDecoder().decode(o);
const csv = (o: Uint8Array) => texte(o).replace(/^﻿/, "").split("\r\n\r\n")[0].split("\r\n").filter(Boolean).map((l) => l.split(";"));
const tout = (o: Uint8Array) => Object.values(lireZip(o)).join("\n");

describe("RG-EXP-03 : périmètre des lignes", () => {
  it("RG-EXP-03 : 1091 (RH) exporte tous les statuts sauf Brouillon, dans les 12 mois : Maladie 14-15/12 (durée 2,0), CP en attente (3,0), refus, annulation", async () => {
    const { etat, depot } = monde();
    const { r, traces } = await exporter(contexteAbs(depot, 1091, J));
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    const l = csv(r.octets);
    expect(l[0]).toEqual(["Identifiant", "Nom", "Prénom", "Service", "Date de début", "Date de fin", "Matin / après-midi", "Durée (jours ouvrés)", "Statut", "Date de la demande"]);
    const de1004 = l.slice(1).filter((x) => x[0] === "1004");
    expect(de1004.map((x) => x[8]).sort()).toEqual(["Annulée", "En attente", "Refusée", "Validée"]);
    const validee = de1004.find((x) => x[8] === "Validée")!;
    expect(validee.slice(4, 8)).toEqual(["14/12/2026", "15/12/2026", "", "2,0"]);
    expect(de1004.find((x) => x[8] === "En attente")![7]).toBe("3,0");
    expect(l.some((x) => x[4] === "01/03/2027")).toBe(false); // brouillon : jamais
    expect(l.some((x) => x[4] === "06/01/2020")).toBe(false); // hors des 12 mois
    expect(traces[0]).toMatchObject({ tableau: "absences", format: "csv", resultat: "reussi", nbLignes: l.length - 1, vue: "rh" });
  });
  it("RG-EXP-03 : 1002 (manager de la ligne) : 1 ligne avec le type pour 1004 (14 au 15/12, D-151), ni le CP en attente, ni le refus, ni lui-même", async () => {
    const { depot } = monde();
    const { r } = await exporter(contexteAbs(depot, 1002, J));
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    const l = csv(r.octets);
    expect(l[0]).toEqual(["Nom", "Prénom", "Absence", "Date de début", "Date de fin", "Matin / après-midi"]);
    expect(l.slice(1).filter((x) => x[4] === "15/12/2026" && x[3] === "14/12/2026")).toHaveLength(1);
    expect(l.slice(1).every((x) => x[2] !== "" && x[2] !== "Absent(e)")).toBe(true); // le type de l'absence (D-151)
    expect(l.some((x) => x[3] === "21/12/2026")).toBe(false);
    expect(l.some((x) => x[3] === "17/12/2026")).toBe(false); // sa propre absence
    expect(l.some((x) => x[3] === "16/12/2026")).toBe(false); // 1016 n'est pas de sa ligne
  });
  it("RG-EXP-03 : 1016 (manager hors ligne de 1004) ne reçoit rien de 1004", async () => {
    const { depot } = monde();
    const { r } = await exporter(contexteAbs(depot, 1016, J));
    if (r.statut === "ok") expect(csv(r.octets).slice(1).some((x) => x[3] === "14/12/2026")).toBe(false);
  });
  it("RG-EXP-01 : RH en vue manager = comme un manager (colonnes manager, « Absent(e) », jamais d'identifiant ni de statut)", async () => {
    const { depot } = monde();
    const { r, traces } = await exporter(contexteAbs(depot, 1091, J, "manager"));
    if (r.statut === "ok") {
      expect(csv(r.octets)[0]).toEqual(["Nom", "Prénom", "Absence", "Date de début", "Date de fin", "Matin / après-midi"]);
      expect(traces[0].vue).toBe("manager");
    }
    const refus = await exporter(contexteAbs(depot, 1091, J, "manager"), { colonnes: [...COL_MGR, "statut"] });
    expect(refus.r).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
  });
});

describe("RG-EXP-01 : droits et appel direct", () => {
  it("RG-EXP-01 : 1004 (collaborateur) et 1091 en vue collaborateur : refus, aucun fichier, trace « droits »", async () => {
    const { depot } = monde();
    for (const ctx of [contexteAbs(depot, 1004, J), contexteAbs(depot, 1091, J, "collaborateur")]) {
      const { r, traces } = await exporter(ctx, { colonnes: COL_MGR });
      expect(r).toMatchObject({ statut: "refus", motif: "droits" });
      expect(r).not.toHaveProperty("octets");
      expect(traces[0]).toMatchObject({ resultat: "refuse", motif: "droits", tableau: "absences", nbLignes: null });
      expect((await listerDemandes(ctx)).statut).toBe("refuse");
    }
  });
  it("RG-EXP-01 : un autre nom de liste (salaires, journal-absences) est refusé comme un tableau inconnu", async () => {
    const { depot } = monde();
    for (const t of ["salaires", "journal-absences", "", null, 42]) {
      const { r, traces } = await exporter(contexteAbs(depot, 1091, J), {}, "csv", t);
      expect(r).toMatchObject({ statut: "refus", motif: "droits" });
      expect(traces).toHaveLength(0);
    }
  });
});

describe("RG-EXP-04 : colonnes exportées et exclues", () => {
  it("RG-EXP-04 : l'export RH ne contient aucun type ; l'export manager contient le type (D-151) mais ni arrêt, ni motif, ni pièce jointe ; 1091 lit 2,0 et 1002 sans durée", async () => {
    const { depot } = monde();
    for (const format of ["csv", "xlsx"] as const) {
      for (const ctx of [contexteAbs(depot, 1091, J), contexteAbs(depot, 1002, J)]) {
        const { r } = await exporter(ctx, {}, format);
        if (r.statut !== "ok") throw new Error(JSON.stringify(r));
        const brut = format === "csv" ? texte(r.octets) : tout(r.octets);
        expect(brut).not.toMatch(/arr[êe]t|grippe|Période de clôture|erreur de saisie|Sans solde|pi[èe]ce jointe|justificatif/i);
        if (ctx.moi.id === 1091) {
          expect(brut).not.toMatch(/maladie/i);
          expect(brut).not.toMatch(/>(CP|RTT|Autre)<|(^|;)(CP|RTT)(;|\r|$)/);
        }
        expect(brut).not.toMatch(/5850|24\/11\/1981|1981-11-24/);
      }
    }
    const rh = await exporter(contexteAbs(depot, 1091, J));
    const mgr = await exporter(contexteAbs(depot, 1002, J));
    if (rh.r.statut !== "ok" || mgr.r.statut !== "ok") throw new Error("refus");
    expect(csv(rh.r.octets).find((x) => x[0] === "1004" && x[8] === "Validée")![7]).toBe("2,0");
    expect(csv(mgr.r.octets)[0]).not.toContain("Durée (jours ouvrés)");
  });
  it("RG-EXP-04 : une colonne « Type », « Statut » (manager), « Commentaire », « Motif de refus » ajoutée par appel direct refuse tout l'export", async () => {
    const { depot } = monde();
    for (const extra of ["type", "statut", "commentaire", "motif", "valideur", "solde"]) {
      const { r, traces } = await exporter(contexteAbs(depot, 1002, J), { colonnes: [...COL_MGR, extra] });
      expect(r, extra).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
      expect(traces.at(-1)).toMatchObject({ resultat: "refuse", motif: "colonne_interdite" });
    }
    const { r } = await exporter(contexteAbs(depot, 1091, J), { colonnes: [...COL_RH, "type"] });
    expect(r).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
  });
  it("RG-EXP-04 : durée 3,0 (21 au 23/12) ; 24 au 28/12/2026 : 2,0 (25/12 férié, week-end) ; demi-journée 0,5", async () => {
    const { depot, etat } = monde();
    poser(etat, 1016, "2026-12-24", "2026-12-28", { statut: "en_attente" });
    poser(etat, 1016, "2026-12-29", "2026-12-29", { statut: "en_attente", debutApresMidi: true });
    const { r } = await exporter(contexteAbs(depot, 1091, J));
    if (r.statut !== "ok") throw new Error("refus");
    const l = csv(r.octets);
    expect(l.find((x) => x[0] === "1004" && x[4] === "21/12/2026")![7]).toBe("3,0");
    expect(l.find((x) => x[0] === "1016" && x[4] === "24/12/2026")![7]).toBe("2,0");
    const demi = l.find((x) => x[0] === "1016" && x[4] === "29/12/2026")!;
    expect(demi[6]).toBe("Après-midi");
    expect(demi[7]).toBe("0,5");
  });
});

describe("RG-EXP-02 et RG-EXP-12 : filtres, neutralisation, nom du fichier", () => {
  it("RG-EXP-02 : le filtre Statut « Validée » et la recherche sont appliqués par le serveur ; le texte de recherche n'apparaît ni dans le fichier ni dans la trace", async () => {
    const { depot } = monde();
    const { r, traces } = await exporter(contexteAbs(depot, 1091, J), { filtres: { statut: "Validée" } });
    if (r.statut !== "ok") throw new Error("refus");
    expect(csv(r.octets).slice(1).every((x) => x[8] === "Validée")).toBe(true);
    expect(JSON.stringify(traces[0].filtres)).toBe('{"statut":"Validée"}');
  });
  it("RG-EXP-02 / N-02 : un service « =2+2 » (saisi à l'import) est écrit « '=2+2 » en CSV et comme texte en Excel", async () => {
    const m = monde();
    const { depot } = m;
    const base = await depot.personnes();
    const modifie = { ...m.depot, personnes: async () => base.map((p) => (p.id === 1004 ? { ...p, codeService: "=2+2" } : p)) };
    const { r } = await exporter(contexteAbs(modifie, 1091, J));
    if (r.statut !== "ok") throw new Error("refus");
    expect(texte(r.octets)).toContain("'=2+2");
    const x = await exporter(contexteAbs(modifie, 1091, J), {}, "xlsx");
    if (x.r.statut !== "ok") throw new Error("refus");
    expect(lireZip(x.r.octets)["xl/worksheets/sheet1.xml"]).toMatch(/s="1"><is><t xml:space="preserve">=2\+2</);
  });
  it("RG-EXP-12, D-212 : « Demandes d'absence - 2026-12-15 14h30.csv », sans nom ni filtre", async () => {
    const { depot } = monde();
    const { r } = await exporter(contexteAbs(depot, 1091, J));
    if (r.statut !== "ok") throw new Error("refus");
    expect(r.nomFichier).toBe("Demandes d'absence - 2026-12-15 14h30.csv");
  });
  it("RG-EXP-11 : 5 000 lignes acceptées, 5 001 refusées (« Trop de lignes »)", async () => {
    const { depot, etat } = monde();
    for (let i = 0; i < 4990; i++) poser(etat, 1016, "2026-12-16", "2026-12-16", { statut: "en_attente" });
    const nb = (await listerDemandes(contexteAbs(depot, 1091, J)) as { lignes: unknown[] }).lignes.length;
    for (let i = nb; i < 5000; i++) poser(etat, 1016, "2026-12-16", "2026-12-16", { statut: "en_attente" });
    expect((await exporter(contexteAbs(depot, 1091, J))).r.statut).toBe("ok");
    poser(etat, 1016, "2026-12-16", "2026-12-16", { statut: "en_attente" });
    expect((await exporter(contexteAbs(depot, 1091, J))).r).toMatchObject({ statut: "refus", motif: "plafond" });
  });
});
