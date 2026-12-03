/** Export CSV (D-080) : mêmes colonnes et exclusions que l'Excel (RG-GTA-104 à 109), BOM, séparateur, formules neutralisées. */
import { describe, expect, it } from "vitest";
import { preparerListe } from "@/lib/collaborateurs/export";
import { construireCsv } from "@/lib/export/csv";
import { nomFichier, produireExport, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import { baseDepuisCsv, contexteDe } from "./aides-collaborateurs";

const base = baseDepuisCsv();
const MAINTENANT = new Date("2026-12-15T13:30:00Z");
const texte = (o: Uint8Array) => new TextDecoder("utf-8").decode(o);
const colonnes = ["id", "nom", "prenom", "poste", "service", "contrat", "statut", "email", "cp", "rtt", "taux", "embauche", "manager"];

async function exporter(qui: number, format: string, extra: Record<string, unknown> = {}, limite = 5) {
  const traces: TraceExport[] = [];
  let n = 0;
  const depot: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return ++n <= limite; } };
  const { ctx } = contexteDe(base, qui, {});
  const r = await produireExport("collaborateurs", () => preparerListe(ctx), depot, { tableau: "collaborateurs", colonnes, format, filtres: { statut: "Actif" }, ...extra }, MAINTENANT);
  return { r, traces };
}

describe("CSV : format du fichier", () => {
  it("BOM UTF-8, séparateur point-virgule, dates JJ/MM/AAAA, nombre négatif intact, formules neutralisées", () => {
    const o = construireCsv([{ titre: "A" }, { titre: "Solde", format: "decimal" }, { titre: "D" }], [["=1+1", -2, { date: "2022-02-01" }], ["@x", 1.5, null], ["a;b", 0, null], ["-5", 3, null], ["ok", 1, null]]);
    expect([...o.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const l = texte(o).replace(/^﻿/, "").split("\r\n");
    expect(l[0]).toBe("A;Solde;D");
    expect(l[1]).toBe("'=1+1;-2,0;01/02/2022");
    expect(l[2]).toBe("'@x;1,5;");
    expect(l[3]).toBe('"a;b";0,0;');
    expect(l[4]).toBe("'-5;3,0;");
  });
  it("nom de fichier en .csv", () => expect(nomFichier("collaborateurs", MAINTENANT, "csv")).toBe("Liste des collaborateurs - 2026-12-15 14h30.csv"));
});

describe("CSV : liste des collaborateurs (RG-GTA-105, 106)", () => {
  it("RH : 73 lignes actives, pas de salaire ni de date de naissance, pas de feuille Informations, trace au format csv", async () => {
    const { r, traces } = await exporter(1091, "csv");
    if (r.statut !== "ok") throw new Error(JSON.stringify(r));
    expect(r.nbLignes).toBe(73);
    expect(r.nomFichier.endsWith(".csv")).toBe(true);
    const t = texte(r.octets);
    expect([...r.octets.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    // D-212 : le tableau (1 en-tête + 73 lignes), puis une ligne vide et le bloc « Informations »
    const [tableauCsv, infos] = t.split("\r\n\r\n");
    expect(tableauCsv.trim().split("\r\n")).toHaveLength(74);
    expect(infos).toContain("Informations;Valeur");
    for (const e of ["Rapport;Liste des collaborateurs", "Exporté par;", "Périmètre;", "Colonnes exportées;", "Nombre de lignes;73", "Confidentialité;"]) expect(infos, e).toContain(e);
    expect(tableauCsv).not.toMatch(/salaire|naissance|Âge|Profil d'accès|5850|1981-11-24|24\/11\/1981|Confidentialité|Informations/i);
    expect(t.split("\r\n")[0].split(";").length).toBe(colonnes.length);
    expect(traces[0].format).toBe("csv");
    expect(traces[0].resultat).toBe("reussi");
  });
  it("colonne interdite (salaire) : tout l'export CSV est refusé", async () => {
    const { r } = await exporter(1091, "csv", { colonnes: [...colonnes, "salaire"] });
    expect(r.statut).toBe("refus");
  });
  it("format inconnu refusé ; 6e export refusé (5 par 10 minutes)", async () => {
    expect((await exporter(1091, "pdf")).r.statut).toBe("refus");
    const { r } = await exporter(1091, "csv", {}, 0);
    expect(r.statut === "refus" && r.motif).toBe("debit");
  });
  it("manager : pas de colonne e-mail dans le CSV", async () => {
    const { r } = await exporter(1002, "csv", { colonnes: ["id", "nom", "prenom"], filtres: {} });
    if (r.statut === "ok") expect(texte(r.octets)).not.toMatch(/@/);
    const refus = await exporter(1002, "csv", { filtres: {} });
    expect(refus.r.statut).toBe("refus");
  });
});
