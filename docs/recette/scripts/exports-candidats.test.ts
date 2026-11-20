// @vitest-environment node
/**
 * testeur-qa, recette locale de l'export des candidats d'une offre (RG-EXP-01, 02, 05, 06, 09 ; CT-EXP-02, 03, 07, 09, 10).
 * Faux client Supabase en mémoire (tests/aides-recrutement.ts) ; candidats fictifs. Fichiers écrits dans $OUT pour ouverture à la main.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { produireExport, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";
import { ctx, monde, brancher, OFFRE, type Monde } from "../../../tests/aides-recrutement";
import type { CtxRec } from "@/lib/recrutement/contexte";

const OUT = process.env.OUT ?? "/tmp/claude-0/export-recette"; mkdirSync(OUT, { recursive: true });
const MAINT = new Date("2026-12-16T08:05:00Z");
const COL = ["offre", "nom", "prenom", "etape", "candidature", "source"];
const INCONNUE = "99999999-9999-4999-8999-999999999999";
let m: Monde; let src: typeof import("@/lib/recrutement/export");
beforeEach(async () => {
  vi.resetModules(); m = monde();
  const b = m.tables.candidatures[0];
  m.tables.candidatures.push(
    { ...b, id: "22222222-2222-4222-8222-222222222223", nom: "BENALI", prenom: "Karim", email: "karim.benali@example.org", telephone: "06 39 98 00 02", source: "=1+1", date_candidature: "2026-12-16", colonne: "Refusé", motif_refus: "MOTIF-SECRET-Profil", refuse_le: "2026-12-17T10:00:00Z" },
    { ...b, id: "22222222-2222-4222-8222-222222222224", nom: "-ROUSSEAU", prenom: "@Julie", email: "julie.rousseau@example.org", telephone: "06 39 98 00 03", source: "+33 cooptation", date_candidature: "2026-12-17", colonne: "Présélectionné" },
    { ...b, id: "22222222-2222-4222-8222-222222222225", nom: "TABULE", prenom: "\tTab", email: "t@example.org", telephone: "06 00 00 00 00", source: "DUPONT; Marie \"x\"", date_candidature: "2026-12-18", colonne: "Nouveau" },
  );
  m.tables.offres_emploi.push(
    { id: "11111111-1111-4111-8111-111111111112", intitule: "Offre vide", id_manager: 1002, statut: "publiee", date_publication: "2026-12-14", date_cloture: "2027-01-29" },
    { id: "11111111-1111-4111-8111-111111111113", intitule: "Offre brouillon", id_manager: 1002, statut: "brouillon", date_publication: null, date_cloture: "2027-01-29" },
  );
  brancher(m); src = await import("@/lib/recrutement/export");
});
const depot = (lim = 5) => { const traces: TraceExport[] = []; let k = 0; const d: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return ++k <= lim; } }; return { d, traces }; };
async function exp(c: CtxRec, offre: unknown = OFFRE, o: { colonnes?: string[]; format?: "csv" | "xlsx"; filtres?: Record<string, string>; lim?: number } = {}) {
  const { d, traces } = depot(o.lim);
  const r = await produireExport("candidats", () => src.preparerExportCandidats(c, offre), d, { tableau: "candidats", colonnes: o.colonnes ?? COL, format: o.format ?? "csv", filtres: o.filtres }, MAINT);
  return { r, traces };
}
const txt = (o: Uint8Array) => new TextDecoder().decode(o);
const ok = (e: { r: { statut: string } }) => { if (e.r.statut !== "ok") throw new Error(JSON.stringify(e.r)); return e.r as unknown as { octets: Uint8Array; nomFichier: string; nbLignes: number }; };
const texteXlsx = (o: Uint8Array) => Object.entries(lireZip(o)).filter(([k]) => /sheet|sharedStrings/.test(k)).map(([, v]) => v).join("\n").replace(/<[^>]+>/g, " ");
const INTERDIT = /example\.org|06 39|06 00|cv\.pdf|MOTIF-SECRET|Bonne maîtrise|SIRH|E-mail|Téléphone|Motif|Compétences|marchand@/;

const PROFILS: [string, number, CtxRec["moi"]["profil"], CtxRec["vue"], boolean][] = [
  ["RH 1091 vue RH", 1091, "RH_ADMIN", "rh", true], ["manager rattaché 1002", 1002, "MANAGER", "manager", true], ["manager N+2 1094 (hors rattachement)", 1094, "MANAGER", "manager", false],
  ["manager hors ligne 1046", 1046, "MANAGER", "manager", false], ["collab 1004", 1004, "COLLABORATEUR", "collaborateur", false], ["collab 1042", 1042, "COLLABORATEUR", "collaborateur", false],
  ["RH 1091 vue manager", 1091, "RH_ADMIN", "manager", false], ["RH 1091 vue collaborateur", 1091, "RH_ADMIN", "collaborateur", false],
];

describe("périmètre, colonnes, refus identiques", () => {
  for (const f of ["csv", "xlsx"] as const) for (const [nom, id, p, v, permis] of PROFILS) it(`${nom} (${f})`, async () => {
    const e = await exp(ctx(id, p, v), OFFRE, { format: f });
    if (!permis) { expect(e.r).toEqual({ statut: "refus", motif: "droits", message: expect.any(String) }); expect(e.r).not.toHaveProperty("octets"); return; }
    const fic = ok(e); writeFileSync(`${OUT}/candidats_${id}_${v}.${f}`, fic.octets);
    expect(fic.nbLignes).toBe(4);
    const brut = f === "csv" ? txt(fic.octets) : texteXlsx(fic.octets);
    expect(brut).not.toMatch(INTERDIT);
    if (f === "csv") { expect(txt(fic.octets).split("\r\n")[0]).toBe("Offre;Nom;Prénom;Étape;Date de candidature;Source"); expect(Array.from(fic.octets.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]); }
    expect(fic.nomFichier).toBe(`sirh_candidats_2026-12-16_09h05.${f}`);
    expect(fic.nomFichier).not.toMatch(/paie|Charg/i);
  });
  it("RH en vue manager : même refus que l'écran (accesCandidats), plus strict que « offres rattachées à lui » de la matrice : le RH n'est rattaché à aucune offre de la démo", async () => {
    expect((await exp(ctx(1091, "RH_ADMIN", "manager"))).r).toMatchObject({ statut: "refus", motif: "droits" });
  });
});

describe("refus neutre : offre inexistante = offre non rattachée = identifiant mal écrit", () => {
  it("réponses identiques octet pour octet pour 1094 et 1002 (offre brouillon exclue du manager ?)", async () => {
    for (const c of [ctx(1094, "MANAGER", "manager"), ctx(1046, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur")]) {
      const a = await exp(c, OFFRE); const b = await exp(c, INCONNUE); const x = await exp(c, "1; drop table offres_emploi"); const y = await exp(c, undefined); const z = await exp(c, { $ne: "" });
      expect(JSON.stringify(b.r)).toBe(JSON.stringify(a.r)); for (const w of [x, y, z]) expect(JSON.stringify(w.r)).toBe(JSON.stringify(a.r));
      expect(a.traces[0]).toMatchObject({ resultat: "refuse", motif: "droits", nbLignes: null, colonnes: [] });
    }
  });
  it("manager 1002 sur une offre en brouillon rattachée : refus (RG-REC)", async () => {
    expect((await exp(ctx(1002, "MANAGER", "manager"), "11111111-1111-4111-8111-111111111113")).r).toMatchObject({ statut: "refus", motif: "droits" });
  });
  it("offre sans candidature : « vide » (aucune ligne), pas de fichier", async () => {
    expect((await exp(ctx(1002, "MANAGER", "manager"), "11111111-1111-4111-8111-111111111112")).r).toMatchObject({ statut: "refus", motif: "vide" });
  });
  it("la trace d'un refus ne porte que l'identifiant d'offre (UUID) : jamais un intitulé, un nom ni l'e-mail", async () => {
    const e = await exp(ctx(1094, "MANAGER", "manager"), OFFRE);
    expect(JSON.stringify(e.traces)).not.toMatch(/paie|MARCHAND|Léa|example/); expect(e.traces[0].filtres).toEqual({ offre: OFFRE });
  });
});

describe("colonnes ajoutées à la main, filtre étape", () => {
  it("E-mail, téléphone, motif, notes, cv, compétences, id, statut, source en double : refus total", async () => {
    for (const x of ["email", "E-mail", "telephone", "motif", "notes", "cv", "competences", "statut", "id", "collaborateur", "salaire"]) {
      const e = await exp(ctx(1002, "MANAGER", "manager"), OFFRE, { colonnes: [...COL, x] });
      expect(e.r, x).toMatchObject({ statut: "refus", motif: "colonne_interdite" }); expect(e.r).not.toHaveProperty("octets");
    }
    expect((await exp(ctx(1091, "RH_ADMIN", "rh"), OFFRE, { colonnes: ["nom", "email"] })).r).toMatchObject({ motif: "colonne_interdite" });
  });
  it("filtre Étape = Refusé : 1 ligne ; filtre sur colonne e-mail : refus", async () => {
    expect(ok(await exp(ctx(1091, "RH_ADMIN", "rh"), OFFRE, { filtres: { etape: "Refusé" } })).nbLignes).toBe(1);
    expect((await exp(ctx(1091, "RH_ADMIN", "rh"), OFFRE, { filtres: { email: "x" } })).r).toMatchObject({ motif: "colonne_interdite" });
  });
});

describe("neutralisation", () => {
  it("source =1+1, nom -ROUSSEAU, prénom @Julie, +33, tabulation, point-virgule et guillemets", async () => {
    const f = ok(await exp(ctx(1091, "RH_ADMIN", "rh"))); writeFileSync(`${OUT}/candidats_neutralisation.csv`, f.octets);
    const t = txt(f.octets);
    expect(t).toContain(";'=1+1\r\n"); expect(t).toContain("'-ROUSSEAU;'@Julie"); expect(t).toContain(";'+33 cooptation"); expect(t).toContain("'\tTab");
    expect(t).toContain(`"DUPONT; Marie ""x"""`);
    for (const l of t.replace(/^/, "").split("\r\n").filter(Boolean)) for (const c of l.split(";")) expect(/^["]?[=+\-@\t\r]/.test(c) && !/^"DUPONT/.test(c), c).toBe(false);
    const x = ok(await exp(ctx(1091, "RH_ADMIN", "rh"), OFFRE, { format: "xlsx" })); writeFileSync(`${OUT}/candidats_neutralisation.xlsx`, x.octets);
    expect(Object.values(lireZip(x.octets)).join("")).not.toMatch(/<f>/);
    // feuille Informations : mention de conservation 2 ans pour les candidats
    expect(texteXlsx(x.octets)).toContain("Ne pas conserver plus de 2 ans après le dernier contact");
  });
});

describe("débit et journal", () => {
  it("N-04 : 5 refus de 1094 puis un 6e : « Trop d'exports » ; et le débit est partagé avec un export réussi", async () => {
    const { d, traces } = depot(5); const go = () => produireExport("candidats", () => src.preparerExportCandidats(ctx(1094, "MANAGER", "manager"), OFFRE), d, { tableau: "candidats", colonnes: COL, format: "csv" }, MAINT);
    const r: Awaited<ReturnType<typeof go>>[] = []; for (let i = 0; i < 6; i++) r.push(await go());
    expect(r.slice(0, 5).every((x) => x.statut === "refus" && x.motif === "droits")).toBe(true);
    expect(r[5]).toMatchObject({ motif: "debit", message: expect.stringContaining("Trop d'exports") });
    expect(traces.filter((t) => t.motif === "debit")).toHaveLength(1);
  });
  it("trace réussie : 1002, Vue manager, candidats, CSV, 4 lignes, colonnes, offre par identifiant ; aucun nom", async () => {
    const e = await exp(ctx(1002, "MANAGER", "manager")); ok(e);
    expect(e.traces[0]).toEqual({ auteurId: 1002, profil: "MANAGER", vue: "manager", tableau: "candidats", format: "csv", colonnes: COL, nbLignes: 4, filtres: { offre: OFFRE }, resultat: "reussi", motif: null });
  });
});
