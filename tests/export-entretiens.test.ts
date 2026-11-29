// @vitest-environment node
/**
 * Export des entretiens d'UNE campagne (RG-EXP-01, 02, 07, 08, 09 ; CT-EXP-01 à 05, 10) sur la vraie base PGlite et le fichier fictif de collaborateurs.
 * Tests rôle × vue : RH, manager de la ligne, manager hors ligne, collaborateur, RH en vue manager, RH en vue collaborateur, et appel direct.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { produireExport, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import type { CtxRec } from "@/lib/entretiens/contexte";
import { preparerExportEntretiens } from "@/lib/entretiens/export";
import { saisirPotentiel } from "@/lib/entretiens/talents";

const AUJOURDHUI = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"], dateRef = AUJOURDHUI): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const COL = ["campagne", "type", "nom", "prenom", "service", "evaluateur", "statut", "cloture", "retard"];
/** Prépare un état de test que le parcours normal n'atteindrait qu'en plusieurs étapes (les garde-fous de transition sont testés dans entretiens-sql). */
const forcer = async (sql: string, params: unknown[] = []) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, params); } finally { await db.exec("set session_replication_role = origin"); } };
const MAINTENANT = new Date("2027-04-01T09:00:00Z");
let campagne: string;

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const RH = ctx(1091, "RH_ADMIN", "rh");
  const c = await creerCampagne(RH, { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
  campagne = (c as { id: string }).id;
  await lancerCampagne(RH, campagne);
  // contenu sensible qui ne doit JAMAIS sortir : évaluation, bilan, potentiel de 1056
  await forcer("update entretiens set statut='signe', soumis_le='2027-02-01', vu_le='2027-02-02', finalise_le='2027-02-03', evaluation_globale=4, bilan_evaluateur='Dépasse les attentes, bilan confidentiel' where campagne_id=$1 and id_evalue in (1042, 1056)", [campagne]);
  await saisirPotentiel(RH, 1056, 3);
}, 60000);
afterAll(async () => { await db.close(); });

function depotFictif() {
  const traces: TraceExport[] = [];
  const depot: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return true; } };
  return { depot, traces };
}
async function exporter(c: CtxRec, id: unknown = campagne, demande: Record<string, unknown> = {}, format: "csv" | "xlsx" = "csv", tableau: unknown = "entretiens") {
  const { depot, traces } = depotFictif();
  const r = await produireExport(tableau, () => preparerExportEntretiens(c, id), depot, { tableau, colonnes: COL, format, ...demande }, MAINTENANT);
  return { r, traces };
}
const texte = (o: Uint8Array) => new TextDecoder().decode(o);
const csv = (o: Uint8Array) => texte(o).replace(/^﻿/, "").split("\r\n").filter(Boolean).map((l) => l.split(";"));
const ok = <T extends { statut: string }>(r: T) => { if (r.statut !== "ok") throw new Error(JSON.stringify(r)); return r as T & { octets: Uint8Array; nomFichier: string; nbLignes: number }; };

describe("RG-EXP-07 : périmètre", () => {
  it("RG-EXP-07 : 1091 (RH) exporte la campagne VENTES : 15 lignes (freelances compris, RG-ENT-27) dont 2 « Signé », colonnes exactes, nom de fichier sans nom de campagne", async () => {
    const { r, traces } = await exporter(ctx(1091, "RH_ADMIN", "rh"));
    const f = ok(r);
    const l = csv(f.octets);
    expect(l[0]).toEqual(["Campagne", "Type de campagne", "Nom", "Prénom", "Service", "Évaluateur", "Statut", "Date de clôture de la campagne", "En retard"]);
    expect(l).toHaveLength(16);
    expect(l.slice(1).filter((x) => x[6] === "Signé")).toHaveLength(2);
    expect(f.nomFichier).toBe("sirh_entretiens_2027-04-01_11h00.csv");
    expect(traces[0]).toMatchObject({ tableau: "entretiens", vue: "rh", nbLignes: 15, resultat: "reussi", filtres: { campagne } });
  });
  it("RG-EXP-08 : au 01/04/2027, un entretien non Signé a « En retard : Oui » ; un Signé « Non » ; la ligne indique l'évaluateur (nom et prénom)", async () => {
    const l = csv(ok((await exporter(ctx(1091, "RH_ADMIN", "rh", "2027-04-01"))).r).octets).slice(1);
    const retard = l.filter((x) => x[8] === "Oui");
    expect(retard).toHaveLength(13);
    expect(l.filter((x) => x[6] === "Signé").every((x) => x[8] === "Non")).toBe(true);
    expect(l.find((x) => x[2] === "BLANC" || x[2] === "MORIN")?.[5]).toMatch(/\S+ \S+/);
  });
  it("RG-EXP-07, RG-ENT-30 : un manager (1046) reçoit les actifs de SON équipe, jamais la sienne ; 1094 (direction) ne contient ni sa propre ligne ni un collaborateur hors de son équipe", async () => {
    const m = ok((await exporter(ctx(1046, "MANAGER", "manager"))).r);
    const l = csv(m.octets).slice(1);
    expect(l.length).toBeGreaterThan(0);
    expect(l.length).toBeLessThan(13);
    expect(l.some((x) => x[2] === "BERTRAND" && x[3] === "Olivier")).toBe(false);
    const dir = await exporter(ctx(1094, "MANAGER", "manager"));
    if (dir.r.statut === "ok") expect(csv(dir.r.octets).slice(1).some((x) => x[2] === "PERRIN")).toBe(false);
    // l'équipe de 1046 = ce qu'il voit à l'écran (même source : equipeDuManager)
    const { equipeDuManager, organisation } = await import("@/lib/entretiens/contexte");
    const o = await organisation();
    const ligne = equipeDuManager(o, 1046, AUJOURDHUI);
    const attendu = (await db.query("select count(*)::int as n from entretiens where campagne_id=$1 and id_evalue = any($2) and statut <> 'non_realise_depart'", [campagne, [...ligne]])).rows[0] as { n: number };
    expect(l.length).toBe(attendu.n);
  });
  it("RG-EXP-07 : « Non réalisé — départ » : exporté pour le RH, pas pour le manager", async () => {
    await forcer("update entretiens set statut='non_realise_depart' where campagne_id=$1 and id_evalue=1044", [campagne]);
    const rh = csv(ok((await exporter(ctx(1091, "RH_ADMIN", "rh"))).r).octets).slice(1);
    expect(rh.find((x) => x[2] === "BLANC")?.[6]).toBe("Non réalisé — départ");
    const mg = csv(ok((await exporter(ctx(1094, "MANAGER", "manager"))).r).octets).slice(1);
    expect(mg.some((x) => x[2] === "BLANC")).toBe(false);
  });
  it("RG-EXP-01 : RH en vue manager = comme un manager (sa propre ligne, ici aucune équipe : refus neutre)", async () => {
    const { r } = await exporter(ctx(1091, "RH_ADMIN", "manager"));
    expect(r).toMatchObject({ statut: "refus", motif: "droits" });
  });
});

describe("RG-EXP-08 et 09 : jamais le contenu", () => {
  it("RG-EXP-08 : ni potentiel, ni 9-box, ni « Dépasse les attentes », ni note, ni bilan dans le fichier (CSV et Excel, RH)", async () => {
    for (const format of ["csv", "xlsx"] as const) {
      const f = ok((await exporter(ctx(1091, "RH_ADMIN", "rh"), campagne, {}, format)).r);
      const brut = format === "csv" ? texte(f.octets) : Object.values(lireZip(f.octets)).join("\n");
      expect(brut).not.toMatch(/potentiel|9-?box|Dépasse les attentes|bilan confidentiel|objectif|souhait|salaire|naissance/i);
      expect(brut).not.toMatch(/5850|24\/11\/1981|1981-11-24/);
    }
  });
  it("RG-EXP-08 : une colonne « potentiel », « evaluation », « notes », « objectifs » ajoutée par appel direct refuse tout l'export", async () => {
    for (const extra of ["potentiel", "neufbox", "evaluation", "notes", "objectifs", "salaire", "naissance"]) {
      const { r, traces } = await exporter(ctx(1091, "RH_ADMIN", "rh"), campagne, { colonnes: [...COL, extra] });
      expect(r, extra).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
      expect(traces.at(-1)).toMatchObject({ resultat: "refuse", motif: "colonne_interdite" });
    }
  });
  it("RG-EXP-02 / N-02 : un nom de campagne « =HYPERLINK(...) » est écrit comme texte neutralisé", async () => {
    await db.query("update campagnes_entretien set nom=$1 where id=$2", ['=HYPERLINK("http://x")', campagne]);
    const brut = texte(ok((await exporter(ctx(1091, "RH_ADMIN", "rh"))).r).octets);
    expect(brut).toContain(`"'=HYPERLINK(""http://x"")"`);
    await db.query("update campagnes_entretien set nom=$1 where id=$2", ["Entretien annuel 2027", campagne]);
  });
  it("RG-EXP-02 : le filtre « Statut » = Signé appliqué par le serveur (2 lignes)", async () => {
    const f = ok((await exporter(ctx(1091, "RH_ADMIN", "rh"), campagne, { filtres: { statut: "Signé" } })).r);
    expect(csv(f.octets)).toHaveLength(3);
  });
});

describe("RG-EXP-01 et CT-EXP-02, 03 : droits et appel direct", () => {
  it("1042 (collaborateur, évaluée), 1091 en vue collaborateur, 1002 hors ligne : refus, aucun fichier, trace « droits » avec l'identifiant de campagne et sans nom", async () => {
    for (const c of [ctx(1042, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "collaborateur"), ctx(1002, "MANAGER", "manager"), ctx(1046, "MANAGER", "collaborateur")]) {
      const { r, traces } = await exporter(c);
      expect(r).toMatchObject({ statut: "refus", motif: "droits" });
      expect(r).not.toHaveProperty("octets");
      expect(traces[0]).toMatchObject({ resultat: "refuse", motif: "droits", tableau: "entretiens", nbLignes: null });
      expect(JSON.stringify(traces)).not.toMatch(/MORIN|GARNIER|BLANC|Julie/);
    }
  });
  it("CT-EXP-03 : une campagne inconnue, mal écrite ou hors ligne reçoit EXACTEMENT le même refus", async () => {
    const a = await exporter(ctx(1002, "MANAGER", "manager"), campagne);
    const b = await exporter(ctx(1002, "MANAGER", "manager"), "33333333-3333-4333-8333-333333333333");
    const c = await exporter(ctx(1002, "MANAGER", "manager"), "1; drop table entretiens");
    expect(b.r).toEqual(a.r);
    expect(c.r).toEqual(a.r);
  });
  it("RG-EXP-01 : un autre nom de liste (« tous-les-entretiens ») est refusé comme un tableau inconnu", async () => {
    expect((await exporter(ctx(1091, "RH_ADMIN", "rh"), campagne, {}, "csv", "tous-les-entretiens")).r).toMatchObject({ statut: "refus", motif: "droits" });
  });
});
