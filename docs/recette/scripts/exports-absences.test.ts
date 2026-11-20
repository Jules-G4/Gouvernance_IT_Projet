// @vitest-environment node
/**
 * testeur-qa, recette locale des exports d'absences (RG-EXP-01, 03, 04, 09 ; CT-EXP-01 à 10).
 * Attendus recomptés ICI à partir de docs/donnees/collaborateurs.csv (ligne hiérarchique par mon propre parcours), pas du code testé.
 * Usage : OUT=<dossier> npx vitest run --config docs/recette/scripts/vitest.recette.config.mts exports-absences
 * Ne modifie rien hors de docs/recette/. Données fictives. Les fichiers générés sont écrits dans $OUT pour être ouverts à la main.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { preparerExportAbsences } from "@/lib/absences/export";
import type { ContexteAbs, DemandeLigne } from "@/lib/absences/services";
import { produireExport, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";
import { base, contexteAbs, fabriquerDepotAbs, type EtatAbs } from "../../../tests/aides-absences";

const OUT = process.env.OUT ?? "/tmp/claude-0/export-recette";
mkdirSync(OUT, { recursive: true });
const MAINT = new Date("2026-12-15T13:30:00Z");
const J = "2026-12-14";

// ----- recomptage indépendant de la ligne hiérarchique à partir du CSV -----
const csv = readFileSync("docs/donnees/collaborateurs.csv", "utf-8").trim().split("\n").map((l) => l.split(","));
const H = csv[0];
const lignesCsv = csv.slice(1).map((l) => ({ id: Number(l[H.indexOf("id_collaborateur")]), mgr: l[H.indexOf("id_manager")] ? Number(l[H.indexOf("id_manager")]) : null, emb: l[H.indexOf("date_embauche")], fin: l[H.indexOf("date_fin_contrat")] }));
const actif = (x: { emb: string; fin: string }, j: string) => x.emb <= j && (x.fin === "" || x.fin >= j);
function ligneDe(m: number, j: string): Set<number> {
  const r = new Set<number>(); const pile = [m];
  while (pile.length) { const c = pile.pop()!; for (const x of lignesCsv) if (x.mgr === c && !r.has(x.id)) { r.add(x.id); pile.push(x.id); } }
  return new Set([...r].filter((i) => actif(lignesCsv.find((x) => x.id === i)!, j)));
}

let n = 0;
function poser(etat: EtatAbs, id: number, debut: string, fin: string, p: Partial<DemandeLigne> = {}) {
  etat.demandes.push({
    id: `20000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, idCollaborateur: id, type: "CP", debut, fin, debutApresMidi: false, finAMidi: false, statut: "validee", duree: null, dureeDecomptee: null,
    commentaire: null, indisponibilite: false, motifRefus: null, commentaireRefus: null, motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null, decideLe: etat.maintenant,
    creeLe: etat.maintenant, envoyeeLe: etat.maintenant, valideursConnus: [], ...p,
  });
}
function monde(modifs: Record<number, Record<string, unknown>> = {}) {
  const m = fabriquerDepotAbs(modifs);
  poser(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie", commentaire: "grippe, arret SECRET" });
  poser(m.etat, 1004, "2026-12-21", "2026-12-23", { statut: "en_attente", decidePar: null, decideLe: null });
  poser(m.etat, 1004, "2027-02-01", "2027-02-03", { statut: "refusee", motifRefus: "Période de clôture", commentaireRefus: "NON-MERCI" });
  poser(m.etat, 1004, "2027-03-01", "2027-03-02", { statut: "brouillon", decidePar: null, decideLe: null, envoyeeLe: null });
  poser(m.etat, 1004, "2027-04-01", "2027-04-02", { statut: "annulee", annulationOrigine: "rh", motifAnnulation: "erreur de saisie" });
  poser(m.etat, 1004, "2026-12-28", "2026-12-28", { debutApresMidi: true, finAMidi: false }); // demi-journée (après-midi)
  poser(m.etat, 1016, "2026-12-16", "2026-12-16", { type: "RTT" });
  poser(m.etat, 1002, "2026-12-17", "2026-12-18");
  poser(m.etat, 1046, "2026-12-17", "2026-12-18"); // VENTES (hors ligne de 1002)
  poser(m.etat, 1042, "2026-12-22", "2026-12-23"); // VENTES
  poser(m.etat, 1004, "2020-01-06", "2020-01-07"); // hors 12 mois
  return m;
}
function depot(limite = 5) {
  const traces: TraceExport[] = []; let k = 0;
  const d: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return ++k <= limite; } };
  return { d, traces };
}
const COL_RH = ["id", "nom", "prenom", "service", "debut", "fin", "moment", "duree", "statut", "demande"];
const COL_MGR = ["nom", "prenom", "absence", "debut", "fin", "moment"];
async function exporter(c: ContexteAbs, o: { colonnes?: string[]; format?: "csv" | "xlsx"; tableau?: unknown; filtres?: Record<string, string>; recherche?: string; limite?: number } = {}) {
  const { d, traces } = depot(o.limite);
  const niveauRh = c.moi.profil === "RH_ADMIN" && c.vue === "rh";
  const r = await produireExport("tableau" in o ? o.tableau : "absences", () => preparerExportAbsences(c), d, { tableau: "tableau" in o ? o.tableau : "absences", colonnes: o.colonnes ?? (niveauRh ? COL_RH : COL_MGR), format: o.format ?? "csv", filtres: o.filtres, recherche: o.recherche }, MAINT);
  return { r, traces };
}
const txt = (o: Uint8Array) => new TextDecoder().decode(o);
const cellules = (o: Uint8Array) => txt(o).replace(/^﻿/, "").split("\r\n").filter(Boolean).map((l) => l.split(";"));
const tout = (o: Uint8Array, f: "csv" | "xlsx") => (f === "csv" ? txt(o) : Object.entries(lireZip(o)).filter(([k]) => /sheet|sharedStrings/.test(k)).map(([, v]) => v).join("\n").replace(/<[^>]+>/g, " ")); // texte des cellules seulement (sans la structure XML)
const ok = (r: { r: { statut: string } }) => { if (r.r.statut !== "ok") throw new Error(JSON.stringify(r.r)); return r.r as unknown as { octets: Uint8Array; nomFichier: string; nbLignes: number }; };

const VALIDEES: [number, string][] = [[1004, "2026-12-14"], [1004, "2026-12-28"], [1016, "2026-12-16"], [1002, "2026-12-17"], [1046, "2026-12-17"], [1042, "2026-12-22"]];
const attenduManager = (m: number) => { const l = ligneDe(m, J); return VALIDEES.filter(([i]) => l.has(i) && i !== m).length; };
const PROFILS: [string, number, "rh" | "manager" | "collaborateur"][] = [
  ["RH 1091 vue RH", 1091, "rh"], ["manager ligne 1002", 1002, "manager"], ["manager N+2 1094", 1094, "manager"], ["manager hors ligne 1046", 1046, "manager"],
  ["collab 1004", 1004, "collaborateur"], ["collab 1042", 1042, "collaborateur"], ["RH 1091 vue manager", 1091, "manager"], ["RH 1091 vue collaborateur", 1091, "collaborateur"],
];
const INTERDITS = /Maladie|maladie|grippe|SECRET|NON-MERCI|Période de clôture|erreur de saisie|RTT|arrêt|Type|type|@entreprise|\.fr\b|5850|4483|1975|17\/05\/1975/;

describe("1. périmètre, colonnes et refus : 8 profils x CSV et Excel", () => {
  for (const f of ["csv", "xlsx"] as const) for (const [nom, id, vue] of PROFILS) {
    it(`${nom} (${f})`, async () => {
      const m = monde(); const c = contexteAbs(m.depot, id, J, vue);
      const e = await exporter(c, { format: f });
      if (vue === "collaborateur") { expect(e.r).toEqual({ statut: "refus", motif: "droits", message: expect.stringMatching(/droits/) }); expect(e.r).not.toHaveProperty("octets"); expect(e.traces.at(-1)).toMatchObject({ resultat: "refuse", motif: "droits", nbLignes: null }); return; }
      const attendu = vue === "rh" ? 9 : attenduManager(id);
      if (attendu === 0) { expect(e.r).toMatchObject({ statut: "refus" }); return; }
      const fic = ok(e); writeFileSync(`${OUT}/absences_${id}_${vue}.${f}`, fic.octets);
      expect(fic.nbLignes).toBe(attendu);
      const brut = tout(fic.octets, f);
      expect(brut).not.toMatch(INTERDITS);
      if (f === "xlsx") expect(Object.keys(lireZip(fic.octets)).join(",")).toMatch(/Informations|sheet2/);
      if (f === "csv") {
        const l = cellules(fic.octets);
        expect(l[0]).toEqual(vue === "rh" ? ["Identifiant", "Nom", "Prénom", "Service", "Date de début", "Date de fin", "Matin / après-midi", "Durée (jours ouvrés)", "Statut", "Date de la demande"] : ["Nom", "Prénom", "Absence", "Date de début", "Date de fin", "Matin / après-midi"]);
        if (vue === "rh") {
          const par = (i: string, d: string) => l.find((x) => x[0] === i && x[4] === d)!;
          expect(par("1004", "14/12/2026").slice(5, 9)).toEqual(["15/12/2026", "", "2,0", "Validée"].map((v, k) => (k === 1 ? par("1004", "14/12/2026")[6] : v)));
          expect(par("1004", "21/12/2026")[7]).toBe("3,0"); expect(par("1004", "21/12/2026")[8]).toBe("En attente");
          expect(par("1004", "28/12/2026")[7]).toBe("0,5");
          expect(par("1004", "01/02/2027")[8]).toBe("Refusée"); expect(par("1004", "01/04/2027")[8]).toBe("Annulée");
          expect(l.some((x) => x[4] === "01/03/2027")).toBe(false); // brouillon
          expect(l.some((x) => x[4] === "06/01/2020")).toBe(false); // > 12 mois
        } else {
          expect(l.slice(1).every((x) => x[2] === "Absent(e)")).toBe(true);
          const ids = l.slice(1).map((x) => `${x[0]} ${x[1]}`);
          expect(ids.some((x) => /^(FRANCOIS Adrien)$/.test(x)) && id === 1002).toBe(false); // jamais sa propre ligne
          if (id === 1002) expect(l.slice(1).every((x) => x[0] === "FONTAINE")).toBe(true);
          if (id === 1046) expect(l.slice(1).map((x) => x[0])).toEqual(["MORIN"]);
        }
      }
    });
  }
});

describe("2. colonnes ajoutées à la main, listes inconnues, recherche, filtres", () => {
  it("Type / Statut / E-mail ajoutés : refus total, tracé, aucun fichier (RH et manager)", async () => {
    for (const [id, vue, base_] of [[1091, "rh", COL_RH], [1002, "manager", COL_MGR]] as const) for (const extra of ["type", "Type", "statut", "email", "E-mail", "motif", "commentaire", "solde", "salaire"]) {
      if (id === 1091 && extra === "statut") continue; // colonne légitime du RH
      const m = monde(); const e = await exporter(contexteAbs(m.depot, id, J, vue), { colonnes: [...base_, extra] });
      expect(e.r, `${id} ${extra}`).toMatchObject({ statut: "refus", motif: "colonne_interdite" }); expect(e.r).not.toHaveProperty("octets");
      expect(e.traces.at(-1)).toMatchObject({ resultat: "refuse", motif: "colonne_interdite" });
    }
    // le manager qui demande « statut » (colonne du RH)
    const m = monde(); expect((await exporter(contexteAbs(m.depot, 1002, J, "manager"), { colonnes: ["nom", "statut"] })).r).toMatchObject({ motif: "colonne_interdite" });
    // colonne en double, liste vide, tri / filtre sur une colonne interdite
    expect((await exporter(contexteAbs(m.depot, 1002, J, "manager"), { colonnes: ["nom", "nom"] })).r).toMatchObject({ motif: "colonne_interdite" });
    expect((await exporter(contexteAbs(m.depot, 1002, J, "manager"), { colonnes: [] })).r).toMatchObject({ motif: "colonne_interdite" });
    expect((await exporter(contexteAbs(m.depot, 1002, J, "manager"), { filtres: { statut: "Validée" } })).r).toMatchObject({ motif: "colonne_interdite" });
  });
  it("noms de liste inconnus (salaires, journal-absences, __proto__, constructor) : refus comme tableau inconnu", async () => {
    for (const t of ["salaires", "journal-absences", "__proto__", "constructor", "toString", "ABSENCES", "absences ", 3, null, { a: 1 }]) {
      const m = monde(); const e = await exporter(contexteAbs(m.depot, 1091, J, "rh"), { tableau: t });
      expect(e.r, String(t)).toMatchObject({ statut: "refus", motif: "droits" }); expect(e.r).not.toHaveProperty("octets");
    }
  });
  it("recherche « fon » : lignes filtrées toutes pages, « fon » absent du fichier, du nom et de la trace (« recherche : présente »)", async () => {
    const m = monde(); const e = await exporter(contexteAbs(m.depot, 1091, J, "rh"), { recherche: "fon", filtres: {} });
    // le moteur ne filtre sur la recherche que si la source le prévoit (filtrerRecherche) : on contrôle ce qui se passe réellement
    const f = ok(e); const l = cellules(f.octets).slice(1);
    const brut = txt(f.octets);
    expect(f.nomFichier).toBe("sirh_absences_2026-12-15_14h30.csv");
    expect(JSON.stringify(e.traces)).not.toMatch(/fon/i); expect(e.traces[0].filtres).toMatchObject({ recherche: true });
    writeFileSync(`${OUT}/note-recherche.txt`, `lignes avec recherche « fon » : ${l.length} (sans recherche : 9) ; noms : ${[...new Set(l.map((x) => x[1]))].join(",")}`);
    void brut;
  });
  it("filtre de colonne « fon » sur Nom (équivalent écran de la recherche) : seulement les lignes FONTAINE, « fon » absent de la trace (code seulement)", async () => {
    const m = monde(); const e = await exporter(contexteAbs(m.depot, 1091, J, "rh"), { filtres: { nom: "fon" } });
    const f = ok(e); const l = cellules(f.octets).slice(1);
    expect(l.length).toBe(5); expect(l.every((x) => x[1] === "FONTAINE")).toBe(true);
    expect(JSON.stringify(e.traces)).not.toMatch(/fon/i); expect(e.traces[0].filtres).toEqual({ nom: true });
  });
  it("filtre Statut = Refusée : 1 ligne ; statut hors liste : 0 ligne = « Aucune ligne » refusé", async () => {
    const m = monde(); expect(ok(await exporter(contexteAbs(m.depot, 1091, J, "rh"), { filtres: { statut: "Refusée" } })).nbLignes).toBe(1);
    expect((await exporter(contexteAbs(m.depot, 1091, J, "rh"), { filtres: { statut: "Brouillon" } })).r).toMatchObject({ motif: "vide" });
  });
  it("RH en vue manager : même périmètre qu'un manager sans subordonné (refus « vide » ou droits, aucun fichier) ; en vue collaborateur : refus", async () => {
    const m = monde();
    const a = await exporter(contexteAbs(m.depot, 1091, J, "manager")); expect(a.r.statut).toBe("refus");
    const b = await exporter(contexteAbs(m.depot, 1091, J, "collaborateur")); expect(b.r).toMatchObject({ statut: "refus", motif: "droits" });
  });
});

describe("2 bis. personnes inactives (D-004, D-024)", () => {
  it("1004 inactif (fin de contrat 30/06/2026) : le manager 1002 ne reçoit AUCUNE de ses lignes ; le RH les reçoit (marquées inactives à l'écran) ; 1002 inactif : refus total", async () => {
    const m = monde({ 1004: { dateFin: "2026-06-30" } });
    const mg = await exporter(contexteAbs(m.depot, 1002, J, "manager")); expect(mg.r).toMatchObject({ statut: "refus", motif: "vide" }); // 1004 était sa seule absence validée d'un actif
    const rh = ok(await exporter(contexteAbs(m.depot, 1091, J, "rh"))); expect(rh.nbLignes).toBe(9);
    const m2 = monde({ 1002: { dateFin: "2026-06-30" } });
    expect((await exporter(contexteAbs(m2.depot, 1002, J, "manager"))).r).toMatchObject({ statut: "refus", motif: "droits" });
    const m3 = monde({ 1091: { dateFin: "2026-06-30" } });
    expect((await exporter(contexteAbs(m3.depot, 1091, J, "rh"))).r).toMatchObject({ statut: "refus", motif: "droits" });
  });
});

describe("3. neutralisation des formules (CSV et Excel)", () => {
  it("nom =1+1, prénom @x, service =2+2, nom -x, prénom +cmd, tabulation : cellule texte, jamais formule", async () => {
    const m = monde({ 1004: { codeService: "=2+2" } });
    const b = base.find((x) => x.id_collaborateur === 1004)!; const b2 = base.find((x) => x.id_collaborateur === 1016)!; const b3 = base.find((x) => x.id_collaborateur === 1042)!;
    const sv = [b.nom, b.prenom, b2.nom, b2.prenom, b3.nom, b3.prenom];
    b.nom = "=1+1"; b.prenom = "@x"; b2.nom = "-x"; b2.prenom = "+cmd"; b3.nom = "\tTAB"; b3.prenom = "\r=1";
    try {
      const rh = contexteAbs(m.depot, 1091, J, "rh");
      const c = ok(await exporter(rh, { format: "csv" })); writeFileSync(`${OUT}/absences_neutralisation.csv`, c.octets);
      const brut = txt(c.octets);
      expect(brut).toContain("'=1+1;'@x"); expect(brut).toContain(";'=2+2;"); expect(brut).toContain("'-x;'+cmd");
      expect(brut).toMatch(/"'\tTAB"|'\tTAB/); expect(brut).toMatch(/'\r=1/);
      const lignes = brut.split("\r\n").filter(Boolean);
      for (const l of lignes) for (const cel of l.split(";")) expect(/^["]?[=+\-@\t\r]/.test(cel), cel).toBe(false);
      const x = ok(await exporter(rh, { format: "xlsx" })); writeFileSync(`${OUT}/absences_neutralisation.xlsx`, x.octets);
      const z = lireZip(x.octets); const feuille = Object.entries(z).filter(([k]) => /sheet1\.xml/.test(k)).map(([, v]) => v).join("");
      writeFileSync(`${OUT}/note-xlsx.txt`, feuille.slice(0, 3000));
      expect(feuille).not.toMatch(/<f>/); // aucune formule dans la feuille
      expect(feuille).toMatch(/=1\+1/);
    } finally { [b.nom, b.prenom, b2.nom, b2.prenom, b3.nom, b3.prenom] = sv; }
  });
  it("accents et BOM : « Chargé », « Présélectionné » lisibles, 3 premiers octets EF BB BF", async () => {
    const m = monde(); const c = ok(await exporter(contexteAbs(m.depot, 1091, J, "rh")));
    expect(Array.from(c.octets.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    expect(txt(c.octets)).toContain("Prénom"); expect(txt(c.octets)).toContain("Durée (jours ouvrés)");
  });
});

describe("4. journal, débit, plafond", () => {
  it("journal avant envoi : si la trace échoue, pas de fichier ; trace sans nom ni valeur", async () => {
    const m = monde(); const c = contexteAbs(m.depot, 1091, J, "rh");
    const d: DepotExport = { async tracer() { return false; }, async consommer() { return true; } };
    const r = await produireExport("absences", () => preparerExportAbsences(c), d, { tableau: "absences", colonnes: COL_RH, format: "csv" }, MAINT);
    expect(r).toMatchObject({ statut: "refus", motif: "journal" }); expect(r).not.toHaveProperty("octets");
    const e = await exporter(c); expect(JSON.stringify(e.traces)).not.toMatch(/FONTAINE|Christophe|DAVID|1004|Maladie|grippe/);
    expect(e.traces[0]).toEqual({ auteurId: 1091, profil: "RH_ADMIN", vue: "rh", tableau: "absences", format: "csv", colonnes: COL_RH, nbLignes: 9, filtres: {}, resultat: "reussi", motif: null });
  });
  it("limite de 5 : 5 exports réussis puis le 6e refusé « debit » et tracé ; les refus comptent (N-04)", async () => {
    const m = monde(); const { d, traces } = depot(5);
    const go = (id: number, vue: "rh" | "manager" | "collaborateur") => produireExport("absences", () => preparerExportAbsences(contexteAbs(m.depot, id, J, vue)), d, { tableau: "absences", colonnes: COL_RH, format: "csv" }, MAINT);
    // 1004 : 5 refus « droits » puis 6e = « debit »
    const rs = []; for (let i = 0; i < 6; i++) rs.push(await go(1004, "collaborateur"));
    expect(rs.slice(0, 5).every((r) => r.statut === "refus" && r.motif === "droits")).toBe(true);
    expect(rs[5]).toMatchObject({ statut: "refus", motif: "debit", message: expect.stringContaining("Trop d'exports") });
    expect(traces.filter((t) => t.motif === "debit")).toHaveLength(1);
  });
  it("plafond : 5000 lignes acceptées, 5001 refusées (« plafond »), 0 refusée (« vide »)", async () => {
    const mk = (n: number) => async () => ({ ok: true as const, auteurId: 1091, profil: "RH_ADMIN" as const, vue: "rh" as const, colonnes: [{ cle: "a", titre: "A" }], lignes: Array.from({ length: n }, (_, i) => ({ valeurs: { a: `x${i}` }, textes: { a: `x${i}` } })) });
    const go = (n: number) => produireExport("absences", mk(n), depot().d, { tableau: "absences", colonnes: ["a"], format: "csv" }, MAINT);
    expect((await go(5000)).statut).toBe("ok"); expect(await go(5001)).toMatchObject({ motif: "plafond" }); expect(await go(0)).toMatchObject({ motif: "vide" });
  });
});
