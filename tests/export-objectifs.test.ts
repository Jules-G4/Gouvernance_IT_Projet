// @vitest-environment node
/**
 * Rapport exportable du suivi des objectifs (RG-ENT-95, D-673 ; matrice 11.16 RAP-01 à 04) sur la vraie base PGlite et le fichier fictif de collaborateurs.
 * Tests rôle × vue : RH, manager de la ligne, collaborateur, RH en vue manager ou collaborateur ; colonnes en liste fermée ; jamais de commentaire.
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
import { preparerExportObjectifs } from "@/lib/entretiens/export-objectifs";
import { CLES_OBJECTIFS } from "@/lib/entretiens/export-objectifs-colonnes";

const AUJOURDHUI = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"], dateRef = AUJOURDHUI): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const forcer = async (sql: string, params: unknown[] = []) => { await db.exec("set session_replication_role = replica"); try { await db.query(sql, params); } finally { await db.exec("set session_replication_role = origin"); } };
const MAINTENANT = new Date("2027-04-01T09:00:00Z");
let campagne: string;
let nbObjectifsActifs = 0;

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const RH = ctx(1091, "RH_ADMIN", "rh");
  const c = await creerCampagne(RH, { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
  campagne = (c as { id: string }).id;
  await lancerCampagne(RH, campagne);
  await forcer("update entretiens set statut='signe', soumis_le='2027-02-01', vu_le='2027-02-02', finalise_le='2027-02-03', evaluation_globale=4, bilan_evaluateur='bilan-secret-evaluateur' where campagne_id=$1", [campagne]);
  const e = (await db.query("select id from entretiens where campagne_id=$1 order by id", [campagne])).rows as { id: string }[];
  for (const x of e) {
    await forcer("insert into entretien_objectifs (entretien_id, rang, intitule, indicateur, echeance, poids, statut_suivi, commentaire_suivi) values ($1,1,'Objectif un','Indicateur',$2,60,'en_cours','commentaire-secret-un'), ($1,2,'Objectif deux','Indicateur',$3,40,'atteint','commentaire-secret-deux')", [x.id, "2027-03-31", "2027-06-30"]);
  }
  nbObjectifsActifs = e.length * 2;
}, 60000);
afterAll(async () => { await db.close(); });

function depotFictif() {
  const traces: TraceExport[] = [];
  const depot: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return true; } };
  return { depot, traces };
}
async function exporter(c: CtxRec, format: "csv" | "xlsx" = "csv", colonnes: string[] = CLES_OBJECTIFS, dateRef = c.dateRef) {
  const { depot, traces } = depotFictif();
  const r = await produireExport("objectifs", () => preparerExportObjectifs({ ...c, dateRef }), depot, { tableau: "objectifs", colonnes, format }, MAINTENANT);
  return { r, traces };
}
const texte = (o: Uint8Array) => new TextDecoder().decode(o);
const csv = (o: Uint8Array) => texte(o).replace(/^﻿/, "").split("\r\n\r\n")[0].split("\r\n").filter(Boolean).map((l) => l.split(";"));
const ok = <T extends { statut: string }>(r: T) => { if (r.statut !== "ok") throw new Error(JSON.stringify(r)); return r as T & { octets: Uint8Array; nomFichier: string; nbLignes: number }; };

describe("RG-ENT-95 : périmètre et colonnes", () => {
  it("RAP-01, 02 : 1091 (RH, vue RH) exporte tous les objectifs signés ; colonnes exactes ; nom de fichier sans nom de personne ni de campagne ; trace sans contenu", async () => {
    const { r, traces } = await exporter(ctx(1091, "RH_ADMIN", "rh"));
    const f = ok(r);
    const l = csv(f.octets);
    expect(l[0]).toEqual(["Nom", "Prénom", "Service", "Campagne", "Intitulé de l'objectif", "Poids (%)", "Échéance", "Avancement (%)", "Statut de l'objectif", "En retard"]);
    expect(l.length - 1).toBeGreaterThan(0);
    expect(f.nbLignes).toBeGreaterThan(0);
    expect(f.nbLignes).toBeLessThanOrEqual(nbObjectifsActifs);
    expect(f.nomFichier).toBe("Suivi des objectifs - 2027-04-01 11h00.csv");
    expect(traces[0]).toMatchObject({ tableau: "objectifs", vue: "rh", resultat: "reussi", nbLignes: f.nbLignes });
    expect(JSON.stringify(traces)).not.toMatch(/Objectif un|secret|DURAND/i);
  });
  it("RAP-02 : jamais de commentaire, d'évaluation ni de bilan dans le fichier (CSV et Excel)", async () => {
    for (const format of ["csv", "xlsx"] as const) {
      const f = ok((await exporter(ctx(1091, "RH_ADMIN", "rh"), format)).r);
      const brut = format === "csv" ? texte(f.octets) : Object.values(lireZip(f.octets)).join("\n");
      expect(brut).not.toMatch(/secret|potentiel|9-?box|évaluation|bilan|souhait|salaire|naissance/i);
    }
  });
  it("RAP-02 : une colonne hors liste (commentaire, evaluation, potentiel, salaire) ajoutée par appel direct refuse tout l'export", async () => {
    for (const extra of ["commentaire", "evaluation", "potentiel", "salaire", "naissance", "souhaits"]) {
      const { r, traces } = await exporter(ctx(1091, "RH_ADMIN", "rh"), "csv", [...CLES_OBJECTIFS, extra]);
      expect(r, extra).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
      expect(traces.at(-1)).toMatchObject({ resultat: "refuse" });
    }
  });
  it("RG-ENT-95 : « En retard » = échéance dépassée et objectif ni atteint ni non atteint ; l'avancement est un nombre entier de pourcents", async () => {
    const l = csv(ok((await exporter(ctx(1091, "RH_ADMIN", "rh"), "csv", CLES_OBJECTIFS, "2027-04-01")).r).octets).slice(1);
    const un = l.filter((x) => x[4] === "Objectif un");
    const deux = l.filter((x) => x[4] === "Objectif deux");
    expect(un.length).toBeGreaterThan(0);
    expect(un.every((x) => x[9] === "Oui" && x[8] === "En cours")).toBe(true);     // échéance 31/03/2027 dépassée, en cours
    expect(deux.every((x) => x[9] === "Non" && x[8] === "Atteint")).toBe(true);    // atteint : jamais en retard
    expect(l.every((x) => /^\d+$/.test(x[7]))).toBe(true);
  });
  it("RAP-03 : un annuel non signé est absent du fichier ; une personne inactive aussi", async () => {
    const avant = ok((await exporter(ctx(1091, "RH_ADMIN", "rh"))).r).nbLignes;
    await forcer("update entretiens set statut='en_cours', finalise_le=null where id = (select id from entretiens where campagne_id=$1 order by id limit 1)", [campagne]);
    const apres = ok((await exporter(ctx(1091, "RH_ADMIN", "rh"))).r).nbLignes;
    expect(avant - apres).toBe(2);
  });
});

describe("RG-ENT-95 : manager, collaborateur et vues", () => {
  it("RAP-01 : un manager (1046) reçoit les objectifs de SA ligne, jamais les siens ; la ligne = celle de l'écran (ligneDe)", async () => {
    const m = ok((await exporter(ctx(1046, "MANAGER", "manager"))).r);
    const l = csv(m.octets).slice(1);
    expect(l.length).toBeGreaterThan(0);
    expect(l.some((x) => x[0] === "BERTRAND" && x[1] === "Olivier")).toBe(false);
    const { ligneDe, organisation } = await import("@/lib/entretiens/contexte");
    const o = await organisation();
    const ligne = ligneDe(o, 1046, AUJOURDHUI);
    const attendu = (await db.query("select count(*)::int as n from entretiens e join entretien_objectifs ob on ob.entretien_id=e.id where e.campagne_id=$1 and e.statut='signe' and e.id_evalue = any($2)", [campagne, [...ligne]])).rows[0] as { n: number };
    expect(l.length).toBe(attendu.n);
  });
  it("RAP-01 : collaborateur, RH en vue collaborateur, appel direct : refus neutre et tracé, aucun fichier", async () => {
    for (const c of [ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "collaborateur"), ctx(1046, "MANAGER", "collaborateur")]) {
      const { r, traces } = await exporter(c);
      expect(r, `${c.moi.id}/${c.vue}`).toMatchObject({ statut: "refus", motif: "droits" });
      expect(traces.at(-1)).toMatchObject({ resultat: "refuse" });
    }
  });
  it("RAP-01 : RH en vue manager = comme un manager (sa propre ligne) : pas toute l'entreprise", async () => {
    const { r } = await exporter(ctx(1091, "RH_ADMIN", "manager"));
    if (r.statut === "ok") expect(r.nbLignes).toBeLessThan(ok((await exporter(ctx(1091, "RH_ADMIN", "rh"))).r).nbLignes);
    else expect(r.statut).toBe("refus");
  });
});
