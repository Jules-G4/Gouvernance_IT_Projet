/**
 * Export des candidats d'UNE offre (RG-EXP-01, 02, 05, 06, 09 ; CT-EXP-02, 03, 07, 09). Faux client Supabase en mémoire (tests/aides-recrutement.ts) :
 * candidats fictifs uniquement. Tests rôle × vue et appel direct.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { produireExport, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import type { CtxRec } from "@/lib/recrutement/contexte";
import { ctx, monde, brancher, OFFRE, type Monde } from "./aides-recrutement";

const MAINTENANT = new Date("2026-12-16T08:05:00Z"); // 09 h 05 à Paris
const COL = ["offre", "nom", "prenom", "etape", "candidature", "source"];
let m: Monde;
let src: typeof import("@/lib/recrutement/export");
beforeEach(async () => {
  vi.resetModules();
  m = monde();
  // RG-EXP-05 : trois candidatures sur « Chargé(e) de paie » (15, 16, 17/12/2026), dont un refus avec motif et une source piégée
  const base = m.tables.candidatures[0];
  m.tables.candidatures.push(
    { ...base, id: "22222222-2222-4222-8222-222222222223", nom: "BENALI", prenom: "Karim", email: "karim.benali@example.org", telephone: "06 39 98 00 02", source: "=1+1", date_candidature: "2026-12-16", colonne: "Refusé", motif_refus: "Profil inadapté", refuse_le: "2026-12-17T10:00:00Z" },
    { ...base, id: "22222222-2222-4222-8222-222222222224", nom: "ROUSSEAU", prenom: "Julie", email: "julie.rousseau@example.org", telephone: "06 39 98 00 03", source: "Cooptation", date_candidature: "2026-12-17", colonne: "Présélectionné" },
  );
  m.tables.offres_emploi.push({ id: "11111111-1111-4111-8111-111111111112", intitule: "Offre sans candidature", id_manager: 1002, statut: "publiee", date_publication: "2026-12-14", date_cloture: "2027-01-29" });
  brancher(m);
  src = await import("@/lib/recrutement/export");
});
function depotFictif(limite = 5) {
  const traces: TraceExport[] = [];
  let k = 0;
  const depot: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return ++k <= limite; } };
  return { depot, traces };
}
async function exporter(c: CtxRec, offre: unknown = OFFRE, demande: Record<string, unknown> = {}, format: "csv" | "xlsx" = "csv", tableau: unknown = "candidats") {
  const { depot, traces } = depotFictif();
  const r = await produireExport(tableau, () => src.preparerExportCandidats(c, offre), depot, { tableau, colonnes: COL, format, ...demande }, MAINTENANT);
  return { r, traces };
}
const texte = (o: Uint8Array) => new TextDecoder().decode(o);
const csv = (o: Uint8Array) => texte(o).replace(/^﻿/, "").split("\r\n\r\n")[0].split("\r\n").filter(Boolean).map((l) => l.split(";"));

describe("RG-EXP-05 et 06 : périmètre et colonnes", () => {
  it("RG-EXP-05 : 1002 (manager rattaché) exporte « Chargé(e) de paie » : 1 en-tête + 3 lignes, colonnes exactement Offre, Nom, Prénom, Étape, Date de candidature, Source", async () => {
    const { r, traces } = await exporter(ctx(1002, "MANAGER", "manager"));
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    const l = csv(r.octets);
    expect(l).toHaveLength(4);
    expect(l[0]).toEqual(["Offre", "Nom", "Prénom", "Étape", "Date de candidature", "Source"]);
    expect(l.slice(1).map((x) => x[1])).toEqual(["BENALI", "MARCHAND", "ROUSSEAU"]);
    expect(l[2]).toEqual(["Chargé(e) de paie", "MARCHAND", "Léa", "Nouveau", "15/12/2026", "LinkedIn"]);
    expect(r.nomFichier).toBe("Candidats Recrutement - 2026-12-16 09h05.csv");
    expect(traces[0]).toMatchObject({ tableau: "candidats", vue: "manager", resultat: "reussi", nbLignes: 3, filtres: { offre: OFFRE } });
  });
  it("RG-EXP-05 : 1091 (RH) exporte la même offre ; filtre « Refusé » = 1 ligne", async () => {
    const tout = await exporter(ctx(1091, "RH_ADMIN", "rh"));
    if (tout.r.statut !== "ok") throw new Error("refus");
    expect(csv(tout.r.octets)).toHaveLength(4);
    const refuses = await exporter(ctx(1091, "RH_ADMIN", "rh"), OFFRE, { filtres: { etape: "Refusé" } });
    if (refuses.r.statut !== "ok") throw new Error("refus");
    expect(csv(refuses.r.octets)).toHaveLength(2);
  });
  it("RG-EXP-06 : ni e-mail, ni téléphone, ni CV, ni notes, ni motif de refus, ni compétences : aucune valeur dans le fichier (CSV et Excel)", async () => {
    for (const format of ["csv", "xlsx"] as const) {
      const { r } = await exporter(ctx(1091, "RH_ADMIN", "rh"), OFFRE, {}, format);
      if (r.statut !== "ok") throw new Error("refus");
      const brut = format === "csv" ? texte(r.octets) : Object.values((await import("@/lib/export/xlsx")).lireZip(r.octets)).join("\n");
      expect(brut).not.toMatch(/example\.org|06 39|cv\.pdf|Profil inadapté|Bonne maîtrise|SIRH|marchand@|E-mail|Téléphone/);
    }
  });
  it("RG-EXP-06 : une colonne « E-mail », « Téléphone », « Motif », « Notes », « CV » ajoutée par appel direct refuse tout l'export", async () => {
    for (const extra of ["email", "telephone", "motif", "notes", "cv", "competences"]) {
      const { r, traces } = await exporter(ctx(1002, "MANAGER", "manager"), OFFRE, { colonnes: [...COL, extra] });
      expect(r, extra).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
      expect(traces.at(-1)).toMatchObject({ resultat: "refuse", motif: "colonne_interdite" });
    }
  });
  it("RG-EXP-02 / CT-EXP-09 : une source « =1+1 » est écrite « '=1+1 », le fichier commence par le BOM et les colonnes sont séparées par « ; »", async () => {
    const { r } = await exporter(ctx(1002, "MANAGER", "manager"));
    if (r.statut !== "ok") throw new Error("refus");
    expect(Array.from(r.octets.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    expect(texte(r.octets)).toContain(";'=1+1\r\n");
    // un nom commençant par @ est neutralisé de la même façon (toute cellule texte)
    m.tables.candidatures[0].nom = "@x";
    const x = await exporter(ctx(1002, "MANAGER", "manager"));
    if (x.r.statut !== "ok") throw new Error("refus");
    expect(texte(x.r.octets)).toContain("'@x");
  });
  it("RG-EXP-05 : une offre sans candidature : « Aucune ligne à exporter », aucun fichier", async () => {
    const { r } = await exporter(ctx(1002, "MANAGER", "manager"), "11111111-1111-4111-8111-111111111112");
    expect(r).toMatchObject({ statut: "refus", motif: "vide" });
  });
});

describe("RG-EXP-01 et CT-EXP-02, 03 : droits et appel direct", () => {
  const refusAttendu = { statut: "refus", motif: "droits" };
  it("RG-EXP-05 : 1094 (supérieur de 1002, hors rattachement), 1004 (collaborateur), 1091 en vue manager et en vue collaborateur : refus, aucun fichier, aucune donnée", async () => {
    for (const c of [ctx(1094, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur"), ctx(1002, "MANAGER", "collaborateur")]) {
      const { r, traces } = await exporter(c);
      expect(r).toMatchObject(refusAttendu);
      expect(JSON.stringify(r)).not.toMatch(/MARCHAND|Léa|example/);
      expect(r).not.toHaveProperty("octets");
      expect(traces[0]).toMatchObject({ resultat: "refuse", motif: "droits", tableau: "candidats", nbLignes: null, colonnes: [] });
      expect(JSON.stringify(traces)).not.toMatch(/MARCHAND|Léa|example/);
    }
  });
  it("CT-EXP-03 : une offre inexistante, mal écrite ou non rattachée reçoit EXACTEMENT le même refus (message et trace)", async () => {
    const a = await exporter(ctx(1094, "MANAGER", "manager"), OFFRE);
    const b = await exporter(ctx(1094, "MANAGER", "manager"), "33333333-3333-4333-8333-333333333333");
    const c = await exporter(ctx(1094, "MANAGER", "manager"), "n'importe quoi");
    expect(b.r).toEqual(a.r);
    expect(c.r).toEqual(a.r);
  });
  it("RG-EXP-10 : le refus de 1094 est tracé « refusé — 1094 — candidats — droits » avec l'identifiant de l'offre, sans nom", async () => {
    const { traces } = await exporter(ctx(1094, "MANAGER", "manager"));
    expect(traces[0]).toMatchObject({ auteurId: 1094, profil: "MANAGER", tableau: "candidats", motif: "droits", resultat: "refuse", filtres: { offre: OFFRE } });
  });
  it("RG-EXP-01 : un manager dont l'offre est en brouillon n'exporte rien (RG-REC-07) ; une offre « Pourvue » reste exportable", async () => {
    m.tables.offres_emploi[0].statut = "brouillon";
    expect((await exporter(ctx(1002, "MANAGER", "manager"))).r).toMatchObject({ statut: "refus", motif: "droits" });
    m.tables.offres_emploi[0].statut = "pourvue";
    expect((await exporter(ctx(1002, "MANAGER", "manager"))).r.statut).toBe("ok");
  });
  it("RG-EXP-01 : un autre nom de liste est refusé comme un tableau inconnu", async () => {
    expect((await exporter(ctx(1091, "RH_ADMIN", "rh"), OFFRE, {}, "csv", "tous-les-candidats")).r).toMatchObject(refusAttendu);
  });
});
