/**
 * Exports des 3 listes : avertissement de confidentialité avant téléchargement (N-01), neutralisation de toute cellule texte (N-02, CT-EXP-10),
 * journal avant envoi sans nom ni valeur (CT-EXP-11), refus comptés dans la limite de débit (N-04, CT-EXP-13, 14), jamais d'agrégat (CT-EXP-17).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import type { ReactElement } from "react";
import { renderToString as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { preparerExportAbsences } from "@/lib/absences/export";
import { produireExport, MENTION, MENTION_CANDIDATS, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";
import { contexteAbs, fabriquerDepotAbs, type EtatAbs } from "./aides-absences";

vi.mock("@/app/(app)/export/actions", () => ({ actionExporter: vi.fn() }));
import { AvertissementConfidentialite } from "@/components/ui/BoutonExport";

const html = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");
const MAINTENANT = new Date("2026-12-15T13:30:00Z");
const COL_RH = ["id", "nom", "prenom", "service", "debut", "fin", "moment", "duree", "statut", "demande"];
const COL_MGR = ["nom", "prenom", "absence", "debut", "fin", "moment"];

function depot(limite = 5, echecTrace = false) {
  const traces: TraceExport[] = [];
  const ordre: string[] = [];
  let k = 0;
  const d: DepotExport = { async tracer(t) { ordre.push("trace"); if (echecTrace) return false; traces.push(t); return true; }, async consommer() { ordre.push("debit"); return ++k <= limite; } };
  return { d, traces, ordre };
}
let n = 0;
function monde() {
  const m = fabriquerDepotAbs();
  const poser = (etat: EtatAbs, id: number, debut: string, fin: string, statut: "validee" | "en_attente" = "validee") =>
    etat.demandes.push({
      id: `30000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, idCollaborateur: id, type: "CP", debut, fin, debutApresMidi: false, finAMidi: false, statut, duree: null, dureeDecomptee: null,
      commentaire: null, indisponibilite: false, motifRefus: null, commentaireRefus: null, motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null,
      decideLe: etat.maintenant, creeLe: etat.maintenant, envoyeeLe: etat.maintenant, valideursConnus: [],
    });
  poser(m.etat, 1004, "2026-12-14", "2026-12-15");
  poser(m.etat, 1004, "2026-12-21", "2026-12-23", "en_attente");
  return m;
}

describe("N-01 : avertissement de confidentialité à l'écran avant le téléchargement", () => {
  it("N-01 : le message s'affiche pour toutes les listes, sans condition de format (CSV comme Excel)", () => {
    for (const t of ["absences", "entretiens", "collaborateurs"]) {
      const h = html(<AvertissementConfidentialite tableau={t} avertissements={["Autre phrase."]} />);
      expect(h).toContain("Attention");
      expect(h).toContain("Document confidentiel, données personnelles. Ne pas diffuser, ne pas conserver au-delà du besoin, supprimer le fichier après usage.");
      expect(h).not.toContain("2 ans");
    }
    const source = readFileSync(path.resolve(__dirname, "..", "src", "components", "ui", "BoutonExport.tsx"), "utf8");
    expect(source).toMatch(/<AvertissementConfidentialite tableau=\{e\.tableau\}/);
    expect(source).not.toMatch(/format === "csv" && <AvertissementConfidentialite/);
  });
  it("N-01 : pour les candidats, le message ajoute « Ne pas conserver plus de 2 ans après le dernier contact. »", () => {
    expect(html(<AvertissementConfidentialite tableau="candidats" avertissements={[]} />)).toContain("Ne pas conserver plus de 2 ans après le dernier contact.");
  });
  it("N-01 : sur un fichier Excel d'absences et de candidats, la mention figure ; seule la feuille des candidats porte la durée de conservation", async () => {
    const m = monde();
    const { d } = depot();
    const r = await produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, 1091, "2026-12-14")), d, { tableau: "x", colonnes: COL_RH, format: "xlsx" }, MAINTENANT);
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    const info = lireZip(r.octets)["xl/worksheets/sheet2.xml"];
    expect(info).toContain(MENTION);
    expect(info).not.toContain(MENTION_CANDIDATS);
    // candidats : lignes factices injectées par une préparation minimale
    const c = await produireExport("candidats", async () => ({ ok: true, auteurId: 1091, profil: "RH_ADMIN", vue: "rh", colonnes: [{ cle: "nom", titre: "Nom" }], lignes: [{ valeurs: { nom: "MARCHAND" }, textes: { nom: "MARCHAND" } }] }), d, { tableau: "x", colonnes: ["nom"], format: "xlsx" }, MAINTENANT);
    if (c.statut !== "ok") throw new Error(JSON.stringify(c));
    const infoC = lireZip(c.octets)["xl/worksheets/sheet2.xml"];
    expect(infoC).toContain(MENTION);
    expect(infoC).toContain(MENTION_CANDIDATS);
  });
});

describe("CT-EXP-11 : journal écrit avant l'envoi, sans nom ni valeur", () => {
  it("CT-EXP-11 : la trace est écrite AVANT le fichier ; si elle échoue, aucun fichier n'est envoyé", async () => {
    const m = monde();
    const { d, ordre } = depot();
    const ok = await produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, 1091, "2026-12-14")), d, { tableau: "x", colonnes: COL_RH, format: "csv" }, MAINTENANT);
    expect(ok.statut).toBe("ok");
    expect(ordre).toEqual(["debit", "trace"]);
    const ko = depot(5, true);
    const r = await produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, 1091, "2026-12-14")), ko.d, { tableau: "x", colonnes: COL_RH, format: "csv" }, MAINTENANT);
    expect(r).toMatchObject({ statut: "refus", motif: "journal" });
    expect(r).not.toHaveProperty("octets");
  });
  it("CT-EXP-11 : ni nom, ni valeur, ni texte de recherche dans la trace (« recherche : présente » seulement) ; un filtre texte devient un simple « présent »", async () => {
    const m = monde();
    const { d, traces } = depot();
    const r = await produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, 1091, "2026-12-14")), d, { tableau: "x", colonnes: COL_RH, format: "csv", recherche: "font", filtres: { nom: "FONTAINE", statut: "Validée" } }, MAINTENANT);
    expect(r.statut).toBe("ok");
    const t = JSON.stringify(traces);
    expect(t).not.toMatch(/FONTAINE|Christophe|font/i);
    expect(traces[0].filtres).toEqual({ nom: true, statut: "Validée", recherche: true });
    expect(traces[0].colonnes).toEqual(COL_RH);
  });
});

describe("N-04 et CT-EXP-13, 14 : les refus comptent dans la limite de 5 exports par 10 minutes", () => {
  it("N-04 : 5 refus de droits de 1004 puis un 6e : « Trop d'exports », le 6e refus est tracé « debit »", async () => {
    const m = monde();
    const { d, traces } = depot();
    const essai = () => produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, 1004, "2026-12-14")), d, { tableau: "x", colonnes: COL_MGR, format: "csv" }, MAINTENANT);
    for (let i = 0; i < 5; i++) expect(await essai()).toMatchObject({ statut: "refus", motif: "droits" });
    const sixieme = await essai();
    expect(sixieme).toMatchObject({ statut: "refus", motif: "debit", message: "Trop d'exports pour le moment. Réessaie dans quelques minutes. Tu peux faire 5 exports toutes les 10 minutes." });
    expect(traces).toHaveLength(6);
    expect(traces[5]).toMatchObject({ motif: "debit", resultat: "refuse" });
  });
  it("N-04 : le compteur est partagé entre refus, exports réussis et listes : 3 exports + 2 refus, puis le 6e est refusé", async () => {
    const m = monde();
    const { d } = depot();
    const exp = (id: number) => produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, id, "2026-12-14")), d, { tableau: "x", colonnes: id === 1091 ? COL_RH : COL_MGR, format: "csv" }, MAINTENANT);
    expect((await exp(1091)).statut).toBe("ok");
    expect((await exp(1091)).statut).toBe("ok");
    expect((await exp(1091)).statut).toBe("ok");
    expect((await exp(1004)).statut).toBe("refus");
    expect((await exp(1004)).statut).toBe("refus");
    expect(await exp(1091)).toMatchObject({ statut: "refus", motif: "debit" });
  });
  it("N-04 : un nom de liste inconnu compte aussi (sans écrire le nom reçu dans la trace)", async () => {
    const { d, traces } = depot();
    const identite = { auteurId: 1094, profil: "MANAGER" as const, vue: "manager" };
    for (let i = 0; i < 5; i++) expect(await produireExport("salaires", async () => ({ ok: false, motif: "droits" }), d, { tableau: "x", colonnes: [] }, MAINTENANT, identite)).toMatchObject({ motif: "droits" });
    expect(await produireExport("journal-absences", async () => ({ ok: false, motif: "droits" }), d, { tableau: "x", colonnes: [] }, MAINTENANT, identite)).toMatchObject({ statut: "refus", motif: "debit" });
    expect(JSON.stringify(traces)).not.toMatch(/salaires|journal-absences/);
    expect(traces[0]).toMatchObject({ tableau: "inconnu", resultat: "refuse", auteurId: 1094 });
  });
  it("CT-EXP-13 : si le compteur de débit est indisponible, l'export est refusé (dans le doute on refuse)", async () => {
    const m = monde();
    const traces: TraceExport[] = [];
    const casse: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { throw new Error("base indisponible"); } };
    // l'erreur remonte à l'action serveur, qui répond « erreur » sans fichier (dans le doute on refuse)
    await expect(produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, 1091, "2026-12-14")), casse, { tableau: "x", colonnes: COL_RH, format: "csv" }, MAINTENANT)).rejects.toThrow();
    expect(traces).toHaveLength(0);
  });
});

describe("CT-EXP-17 : jamais d'agrégat, ni d'effectif par catégorie", () => {
  it("CT-EXP-17 : aucun en-tête des 3 listes n'est un effectif, un total, une moyenne ou un taux ; la feuille « Informations » ne contient que le nombre de lignes du fichier", async () => {
    const { COLONNES_ABSENCES_RH, COLONNES_ABSENCES_MANAGER } = await import("@/lib/absences/export");
    const { COLONNES_CANDIDATS } = await import("@/lib/recrutement/export-colonnes");
    const { COLONNES_ENTRETIENS } = await import("@/lib/entretiens/export-colonnes");
    const titres = [...COLONNES_ABSENCES_RH, ...COLONNES_ABSENCES_MANAGER, ...COLONNES_CANDIDATS, ...COLONNES_ENTRETIENS].map((c) => c.titre);
    expect(titres.join("|")).not.toMatch(/effectif|total|moyenne|taux|pourcentage|répartition|nombre de/i);
    const m = monde();
    const { d } = depot();
    const r = await produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, 1091, "2026-12-14")), d, { tableau: "x", colonnes: COL_RH, format: "xlsx" }, MAINTENANT);
    if (r.statut !== "ok") throw new Error("refus");
    const info = lireZip(r.octets)["xl/worksheets/sheet2.xml"].replace(/<[^>]+>/g, " ");
    expect(info).toMatch(/Nombre de lignes/);
    expect(info).not.toMatch(/effectif|moyenne|taux|répartition/i);
  });
});
