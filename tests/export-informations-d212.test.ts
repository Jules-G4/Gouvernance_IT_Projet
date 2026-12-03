// D-212 : feuille « Informations » détaillée (auteur, périmètre, filtres exacts) et noms de fichier = rapport exporté
import { describe, expect, it } from "vitest";
import { TABLEAUX, nomFichier, produireExport, type DepotExport, type Preparation, type TableauId } from "@/lib/export/moteur";
import { lireZip } from "@/lib/export/xlsx";

const MAINTENANT = new Date("2026-12-03T13:32:00Z"); // 14 h 32 à Paris
const depot: DepotExport = { tracer: async () => true, consommer: async () => true };
const prep = (extra: Partial<Extract<Preparation, { ok: true }>> = {}): Preparation => ({
  ok: true, auteurId: 1091, profil: "RH_ADMIN", vue: "rh",
  colonnes: [{ cle: "nom", titre: "Nom" }, { cle: "service", titre: "Service", choix: true }],
  lignes: [{ valeurs: { nom: "A", service: "RH" }, textes: { nom: "A", service: "RH" } }, { valeurs: { nom: "B", service: "IT" }, textes: { nom: "B", service: "IT" } }],
  ...extra,
});
const feuilleInfo = (octets: Uint8Array) => lireZip(octets)["xl/worksheets/sheet2.xml"].replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");

describe("D-212 : noms de fichier", () => {
  it("un nom par rapport, avec date et heure de Paris : Statistique Global / Entonnoir de conversion Recrutement", () => {
    expect(nomFichier("stats-tout", MAINTENANT)).toBe("Statistique Global Recrutement - 2026-12-03 14h32.xlsx");
    expect(nomFichier("stats-conversion", MAINTENANT, "csv")).toBe("Statistique Entonnoir de conversion Recrutement - 2026-12-03 14h32.csv");
    expect(nomFichier("collaborateurs", MAINTENANT)).toBe("Liste des collaborateurs - 2026-12-03 14h32.xlsx");
  });
  it("tous les rapports existants ont un nom propre : sans caractère interdit, distinct, jamais un nom de personne ni d'offre", () => {
    const noms = (Object.keys(TABLEAUX) as TableauId[]).map((t) => nomFichier(t, MAINTENANT));
    expect(new Set(noms).size).toBe(noms.length);
    for (const n of noms) { expect(n, n).not.toMatch(/[\\/:*?"<>|]/); expect(n, n).not.toMatch(/^sirh_/); expect(n.length).toBeLessThan(120); }
  });
});

describe("D-212 : feuille « Informations »", () => {
  it("rapport, auteur et profil, périmètre, lignes propres au rapport, filtres exacts, recherche, tri, colonnes", async () => {
    const r = await produireExport("collaborateurs", async () => prep({ auteurNom: "Isabelle LEFEVRE", perimetre: "Toute l'entreprise", infos: [["Période", "du 01/01/2026 au 31/12/2026"]] }), depot,
      { tableau: "collaborateurs", colonnes: ["nom", "service"], filtres: { service: "RH" }, recherche: "a", tri: { cle: "nom", sens: "desc" } }, MAINTENANT);
    if (r.statut !== "ok") throw new Error(r.message);
    const info = feuilleInfo(r.octets);
    for (const t of ["Exporté par", "Isabelle LEFEVRE, RH", "Périmètre", "Toute l&apos;entreprise", "Période", "du 01/01/2026 au 31/12/2026", "Filtre : Service", "Recherche", "Tri", "Nom (décroissant)", "Colonnes exportées", "Nom, Service", "Nombre de lignes"]) {
      expect(info.replace(/&apos;|&#39;/g, "'"), t).toContain(t.replace(/&apos;/g, "'"));
    }
  });
  it("sans filtre : « Aucun filtre », « Aucune » recherche, ordre de l'écran ; périmètre par défaut selon la vue", async () => {
    const r = await produireExport("collaborateurs", async () => prep(), depot, { tableau: "collaborateurs", colonnes: ["nom"] }, MAINTENANT);
    if (r.statut !== "ok") throw new Error(r.message);
    const info = feuilleInfo(r.octets).replace(/&apos;|&#39;/g, "'");
    for (const t of ["Aucun filtre", "Aucune", "Ordre affiché à l'écran", "Toute l'entreprise (droits de la vue RH)"]) expect(info, t).toContain(t);
    const m = await produireExport("collaborateurs", async () => prep({ vue: "manager", profil: "MANAGER" }), depot, { tableau: "collaborateurs", colonnes: ["nom"] }, MAINTENANT);
    if (m.statut !== "ok") throw new Error(m.message);
    expect(feuilleInfo(m.octets).replace(/&apos;|&#39;/g, "'")).toContain("ligne hiérarchique");
  });
  it("le CSV reçoit le même bloc d'informations après le tableau (ligne vide, puis « Informations;Valeur »)", async () => {
    const r = await produireExport("collaborateurs", async () => prep({ auteurNom: "Isabelle LEFEVRE" }), depot, { tableau: "collaborateurs", colonnes: ["nom", "service"], filtres: { service: "RH" }, format: "csv" }, MAINTENANT);
    if (r.statut !== "ok") throw new Error(r.message);
    const t = new TextDecoder().decode(r.octets);
    const [tableau, infos] = t.split("\r\n\r\n");
    expect(tableau.replace(/^﻿/, "").trim().split("\r\n")).toEqual(["Nom;Service", "A;RH"]);
    for (const x of ["Informations;Valeur", "Exporté par;Isabelle LEFEVRE, RH", "Filtre : Service;RH", "Nombre de lignes;1"]) expect(infos, x).toContain(x);
  });
});
