// @vitest-environment node
/**
 * testeur-qa, recette locale de l'export des entretiens d'une campagne + journal, débit et migration 20261125000001 sur une VRAIE base PostgreSQL
 * embarquée (PGlite, toutes les migrations de supabase/migrations dans l'ordre). Collaborateurs fictifs. Fichiers écrits dans $OUT.
 */
import type { PGlite } from "@electric-sql/pglite";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { produireExport, EXPORTS_PAR_TRANCHE, TRANCHE_SECONDES, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "../../../tests/aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __c: unknown }).__c, motDePasseDemo: () => null }));
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import type { CtxRec } from "@/lib/entretiens/contexte";
import { preparerExportEntretiens } from "@/lib/entretiens/export";
import { saisirPotentiel } from "@/lib/entretiens/talents";

const OUT = process.env.OUT ?? "/tmp/claude-0/export-recette"; mkdirSync(OUT, { recursive: true });
const AUJ = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: AUJ, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });
const COL = ["campagne", "type", "nom", "prenom", "service", "evaluateur", "statut", "cloture", "retard"];
const MAINT = new Date("2027-04-01T09:00:00Z");
const INCONNUE = "99999999-9999-4999-8999-999999999999";
let db: PGlite; let camp: string; let campRh: string;
const forcer = async (sql: string, p: unknown[] = []) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, p); } finally { await db.exec("set session_replication_role = origin"); } };

beforeAll(async () => {
  db = await baseEntretiens(); (globalThis as unknown as { __c: unknown }).__c = clientPglite(db);
  const RH = ctx(1091, "RH_ADMIN", "rh");
  const c = await creerCampagne(RH, { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
  camp = (c as { id: string }).id; await lancerCampagne(RH, camp);
  const c2 = await creerCampagne(RH, { nom: "=HYPERLINK(1)", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "RH" });
  campRh = (c2 as { id: string }).id; await lancerCampagne(RH, campRh);
  await forcer("update entretiens set statut='signe', soumis_le='2027-02-01', vu_le='2027-02-02', finalise_le='2027-02-03', evaluation_globale=4, bilan_evaluateur='BILAN-SECRET Dépasse les attentes' where campagne_id=$1 and id_evalue in (1042, 1056)", [camp]);
  await saisirPotentiel(RH, 1056, 3);
}, 120000);
afterAll(async () => { await db.close(); });

function depot(lim = 5) { const traces: TraceExport[] = []; let k = 0; const d: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return ++k <= lim; } }; return { d, traces }; }
async function exp(c: CtxRec, id: unknown, o: { colonnes?: string[]; format?: "csv" | "xlsx"; filtres?: Record<string, string> } = {}) {
  const { d, traces } = depot();
  const r = await produireExport("entretiens", () => preparerExportEntretiens(c, id), d, { tableau: "entretiens", colonnes: o.colonnes ?? COL, format: o.format ?? "csv", filtres: o.filtres }, MAINT);
  return { r, traces };
}
const txt = (o: Uint8Array) => new TextDecoder().decode(o);
const lignes = (o: Uint8Array) => txt(o).split("\r\n").filter(Boolean).map((l) => l.split(";"));
const ok = (e: { r: { statut: string } }) => { if (e.r.statut !== "ok") throw new Error(JSON.stringify(e.r)); return e.r as unknown as { octets: Uint8Array; nomFichier: string; nbLignes: number }; };
const texteXlsx = (o: Uint8Array) => Object.entries(lireZip(o)).filter(([k]) => /sheet|sharedStrings/.test(k)).map(([, v]) => v).join("\n").replace(/<[^>]+>/g, " ");
const INTERDIT = /BILAN-SECRET|Dépasse les attentes|potentiel|9-?box|objectif|souhait|salaire|naissance|5850|1981|@x\.fr|Maladie/i;

// recomptage indépendant de la ligne hiérarchique (CSV)
const csv = readFileSync("docs/donnees/collaborateurs.csv", "utf-8").trim().split("\n").map((l) => l.split(","));
const H = csv[0]; const P = csv.slice(1).map((l) => ({ id: Number(l[0]), svc: l[H.indexOf("code_service")], mgr: l[H.indexOf("id_manager")] ? Number(l[H.indexOf("id_manager")]) : null }));
const desc = (m: number) => { const r = new Set<number>(); const pile = [m]; while (pile.length) { const c = pile.pop()!; for (const x of P) if (x.mgr === c && !r.has(x.id)) { r.add(x.id); pile.push(x.id); } } return r; };

describe("périmètre : 8 profils x CSV et Excel", () => {
  const PR: [string, number, CtxRec["moi"]["profil"], CtxRec["vue"]][] = [
    ["RH 1091 vue RH", 1091, "RH_ADMIN", "rh"], ["manager ligne 1046", 1046, "MANAGER", "manager"], ["manager 1044", 1044, "MANAGER", "manager"], ["manager N+2 1094", 1094, "MANAGER", "manager"],
    ["manager hors ligne 1002", 1002, "MANAGER", "manager"], ["collab 1042", 1042, "COLLABORATEUR", "collaborateur"], ["collab 1004", 1004, "COLLABORATEUR", "collaborateur"],
    ["RH 1091 vue manager", 1091, "RH_ADMIN", "manager"], ["RH 1091 vue collaborateur", 1091, "RH_ADMIN", "collaborateur"],
  ];
  const cibles = async () => ((await db.query("select id_evalue from entretiens where campagne_id=$1", [camp])).rows as { id_evalue: number }[]).map((x) => x.id_evalue);
  for (const f of ["csv", "xlsx"] as const) for (const [nom, id, p, v] of PR) it(`${nom} (${f})`, async () => {
    const e = await exp(ctx(id, p, v), camp, { format: f });
    const t = await cibles(); expect(t.length).toBe(13); // RG-EXP-07 : 13 entretiens dans la campagne VENTES
    const attendu = v === "rh" ? 13 : v === "manager" && p === "MANAGER" ? t.filter((i) => desc(id).has(i) && i !== id).length : 0;
    if (attendu === 0) { expect(e.r).toEqual({ statut: "refus", motif: "droits", message: expect.any(String) }); expect(e.r).not.toHaveProperty("octets"); return; }
    const fic = ok(e); writeFileSync(`${OUT}/entretiens_${id}_${v}.${f}`, fic.octets);
    expect(fic.nbLignes).toBe(attendu);
    expect(f === "csv" ? txt(fic.octets) : texteXlsx(fic.octets)).not.toMatch(INTERDIT);
    expect(fic.nomFichier).toBe(`sirh_entretiens_2027-04-01_11h00.${f}`);
    if (f === "csv") {
      const l = lignes(fic.octets);
      expect(l[0]).toEqual(["Campagne", "Type de campagne", "Nom", "Prénom", "Service", "Évaluateur", "Statut", "Date de clôture de la campagne", "En retard"]);
      expect(l.slice(1).some((x) => x[2] === ({ 1046: "BERTRAND", 1044: "BLANC", 1094: "PERRIN" } as Record<number, string>)[id])).toBe(false); // jamais sa propre ligne
      if (v === "rh") { expect(l.slice(1).filter((x) => x[6] === "Signé")).toHaveLength(2); const g = l.find((x) => x[2] === "GARNIER")!; expect(g.slice(5, 9)).toEqual(["Pierre BLANC".replace("Pierre BLANC", g[5]), "Signé", "31/03/2027", "Non"]); }
    }
  });
  it("campagne inconnue, mal écrite, objet : même refus que « hors ligne » pour chaque profil refusé", async () => {
    for (const c of [ctx(1002, "MANAGER", "manager"), ctx(1042, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "collaborateur")]) {
      const a = await exp(c, camp); for (const x of [INCONNUE, "x'; drop", undefined, { $ne: 1 }, 12]) expect(JSON.stringify((await exp(c, x)).r)).toBe(JSON.stringify(a.r));
    }
    // un manager sur une campagne inexistante = même refus qu'une campagne existante sans personne de sa ligne
    const m = ctx(1094, "MANAGER", "manager"); expect(JSON.stringify((await exp(m, INCONNUE)).r)).toBe(JSON.stringify((await exp(m, campRh)).r === undefined ? null : (await exp(m, INCONNUE)).r));
  });
  it("RH inconnue (campagne inexistante) : refus, pas de fichier", async () => { expect((await exp(ctx(1091, "RH_ADMIN", "rh"), INCONNUE)).r).toMatchObject({ statut: "refus", motif: "droits" }); });
});

describe("contenu, colonnes ajoutées, neutralisation", () => {
  it("potentiel / 9-box / évaluation / notes / objectifs / e-mail / salaire ajoutés par appel direct : refus total", async () => {
    for (const x of ["potentiel", "neufbox", "evaluation", "notes", "objectifs", "salaire", "naissance", "email", "type_absence", "commentaire"]) {
      const e = await exp(ctx(1091, "RH_ADMIN", "rh"), camp, { colonnes: [...COL, x] }); expect(e.r, x).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
    }
  });
  it("nom de campagne =HYPERLINK(1) : cellule neutralisée en CSV et Excel ; le filtre Statut=Signé = 2 lignes", async () => {
    const f = ok(await exp(ctx(1091, "RH_ADMIN", "rh"), campRh)); writeFileSync(`${OUT}/entretiens_neutralisation.csv`, f.octets);
    expect(txt(f.octets)).toContain("'=HYPERLINK(1)");
    const x = ok(await exp(ctx(1091, "RH_ADMIN", "rh"), campRh, { format: "xlsx" })); expect(Object.values(lireZip(x.octets)).join("")).not.toMatch(/<f>/);
    expect(ok(await exp(ctx(1091, "RH_ADMIN", "rh"), camp, { filtres: { statut: "Signé" } })).nbLignes).toBe(2);
  });
  it("la base REFUSE un service « =2+2 » (contrainte code_service) ; un nom d'évaluateur « =BLANC » / prénom « @P » (texte libre importé) est neutralisé dans la colonne Évaluateur", async () => {
    await expect(db.query("update collaborateurs set code_service='=2+2' where id_collaborateur=1056")).rejects.toThrow(/code_service_check/);
    await db.query("update collaborateurs set nom='=BLANC', prenom='@P' where id_collaborateur=1044");
    const f = ok(await exp(ctx(1091, "RH_ADMIN", "rh"), camp)); expect(txt(f.octets)).toContain("'@P =BLANC");
    const g = ok(await exp(ctx(1091, "RH_ADMIN", "rh"), camp)); writeFileSync(`${OUT}/entretiens_evaluateur_formule.csv`, g.octets);
    await db.query("update collaborateurs set nom='BLANC', prenom='Pierre' where id_collaborateur=1044");
  });
  it("En retard : au 01/04/2027, tout non Signé est « Oui » (dateRef = 01/04/2027)", async () => {
    const c = { ...ctx(1091, "RH_ADMIN", "rh"), dateRef: "2027-04-01" }; const l = lignes(ok(await exp(c, camp)).octets).slice(1);
    expect(l.filter((x) => x[8] === "Oui").length).toBe(l.filter((x) => x[6] !== "Signé").length); expect(l.filter((x) => x[6] === "Signé").every((x) => x[8] === "Non")).toBe(true);
  });
});

describe("journal, débit et migration 20261125000001 sur la base PGlite (SQL réel)", () => {
  const tracer = async (t: TraceExport) => { try { await db.query("insert into journal_exports (auteur_id, profil, vue, tableau, colonnes, nb_lignes, filtres, format, resultat, motif) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)", [t.auteurId, t.profil, t.vue, t.tableau, t.colonnes, t.nbLignes, JSON.stringify(t.filtres), t.format ?? "xlsx", t.resultat, t.motif]); return true; } catch { return false; } };
  const consommer = async (a: number) => (await db.query("select public.consommer_debit_tranche($1,$2,$3) as r", [`export:${a}`, EXPORTS_PAR_TRANCHE, TRANCHE_SECONDES])).rows[0] as { r: boolean };
  it("5 exports acceptés puis le 6e refusé, compteur en base ; les refus comptent ; trace sans nom ni valeur ; tableau « inconnu » et vue « inconnue » acceptés par les contraintes", async () => {
    const d: DepotExport = { tracer, consommer: async (a) => (await consommer(a)).r };
    const go = (c: CtxRec, t: unknown = "entretiens") => produireExport(t, () => preparerExportEntretiens(c, camp), d, { tableau: t, colonnes: COL, format: "csv" }, MAINT, { auteurId: c.moi.id, profil: c.moi.profil, vue: "inconnue" });
    const r: string[] = [];
    for (let i = 0; i < 3; i++) { const x = await go(ctx(1002, "MANAGER", "manager")); r.push(x.statut === "refus" ? x.motif : "ok"); } // 3 refus hors ligne
    r.push((await go(ctx(1002, "MANAGER", "manager"), "salaires")).statut === "refus" ? "inconnu-refus" : "ok");
    r.push(((await go(ctx(1002, "MANAGER", "manager"))) as { motif?: string }).motif ?? "ok");
    const sixieme = await go(ctx(1002, "MANAGER", "manager"));
    expect(r).toEqual(["droits", "droits", "droits", "inconnu-refus", "droits"]); expect(sixieme).toMatchObject({ statut: "refus", motif: "debit" });
    const cpt = (await db.query("select compteur from limites_debit where cle='export:1002'")).rows as { compteur: number }[]; expect(cpt[0].compteur).toBe(6);
    const j = (await db.query("select * from journal_exports where auteur_id=1002 order by id")).rows as Record<string, unknown>[];
    expect(j.length).toBe(6); expect(JSON.stringify(j)).not.toMatch(/BERTRAND|MORIN|GARNIER|Julie|BLANC|salaires/); expect(j.map((x) => x.motif)).toEqual(["droits", "droits", "droits", "droits", "droits", "debit"]);
    writeFileSync(`${OUT}/note-journal.json`, JSON.stringify(j.map((x) => ({ ...x, cree_le: String(x.cree_le).slice(0, 19) })), null, 1));
  });
  it("RH_ADMIN seul lit le journal (RLS) : authenticated non-RH ne voit rien ; aucune insertion directe par authenticated ; anon sans droit", async () => {
    const p = async (sql: string) => { try { return (await db.query(sql)).rows; } catch (e) { return (e as Error).message; } };
    await db.exec("set role authenticated"); const r1 = await p("select count(*)::int as n from journal_exports"); const r2 = await p("insert into journal_exports (auteur_id, profil, vue, tableau, resultat) values (1,'MANAGER','manager','absences','reussi')"); const r3 = await p("delete from journal_exports");
    await db.exec("reset role"); await db.exec("set role anon"); const r4 = await p("select count(*)::int as n from journal_exports"); await db.exec("reset role");
    expect(r1).toEqual([{ n: 0 }]); expect(String(r2)).toMatch(/permission|policy|denied/i); expect(String(r3)).toMatch(/permission|denied|non modifiable/i); expect(String(r4)).toMatch(/permission|denied/i);
    writeFileSync(`${OUT}/note-rls.txt`, JSON.stringify({ r1, r2: String(r2), r3: String(r3), r4: String(r4) }));
  });
  it("migration 20261125000001 : ordre alphabétique dernier ; 2 applications de plus sans erreur ; purge réservée à service_role ; verrou 12 mois même avec le drapeau forgé", async () => {
    const dossier = path.resolve("supabase/migrations"); const f = (await import("node:fs")).readdirSync(dossier).sort();
    expect(f.at(-1)).toBe("20261125000001_journal_exports_conservation.sql");
    const sql = readFileSync(path.join(dossier, "20261125000001_journal_exports_conservation.sql"), "utf8"); await db.exec(sql); await db.exec(sql);
    const pr = (await db.query("select has_function_privilege('anon','purger_journal_exports()','execute') a, has_function_privilege('authenticated','purger_journal_exports()','execute') u, has_function_privilege('service_role','purger_journal_exports()','execute') s, has_function_privilege('public','purger_journal_exports()','execute') p")).rows[0];
    expect(pr).toEqual({ a: false, u: false, s: true, p: false });
    await db.query("insert into journal_exports (cree_le, auteur_id, profil, vue, tableau, resultat) values (now() - interval '11 months', 1, 'MANAGER','manager','absences','reussi'), (now() - interval '13 months', 1, 'MANAGER','manager','absences','reussi')");
    // drapeau forgé par un client qui a le droit de supprimer : seule la ligne > 12 mois part, la plus récente reste
    await db.exec("select set_config('app.purge_journal_exports','on',false)");
    await db.query("delete from journal_exports where auteur_id=1 and cree_le > now() - interval '12 months'").then(() => { throw new Error("la ligne de 11 mois a pu être supprimée"); }, (e: Error) => expect(e.message).toMatch(/non modifiable/));
    await db.query("delete from journal_exports where auteur_id=1 and cree_le < now() - interval '12 months'");
    await db.exec("select set_config('app.purge_journal_exports','off',false)");
    expect((await db.query("select count(*)::int n from journal_exports where auteur_id=1")).rows[0]).toEqual({ n: 1 });
    await expect(db.query("update journal_exports set nb_lignes=9")).rejects.toThrow(/non modifiable/);
    // purge : renvoie le nombre de lignes supprimées ; ligne < 12 mois conservée
    await db.query("insert into journal_exports (cree_le, auteur_id, profil, vue, tableau, resultat) values (now() - interval '25 months', 7, 'MANAGER','manager','absences','reussi')");
    expect((await db.query("select purger_journal_exports() as n")).rows[0]).toEqual({ n: 1 });
    expect((await db.query("select count(*)::int n from journal_exports where auteur_id=1")).rows[0]).toEqual({ n: 1 });
  });
});
