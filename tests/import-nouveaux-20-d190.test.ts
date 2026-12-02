// D-190 : fichier des 20 collaborateurs fictifs ajoutés (pour atteindre 120 avec le fichier de référence), importable sans anomalie
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { analyserImport } from "@/lib/import/moteur";
import { contexte, texteConforme } from "./aides";

const nouveaux = readFileSync(path.resolve(__dirname, "..", "docs", "donnees", "collaborateurs_nouveaux_20.csv"), "utf-8");
const lignesNouveaux = nouveaux.trim().split("\n").slice(1);

describe("D-190 : 20 collaborateurs fictifs de plus (120 au total)", () => {
  it("fichier de référence + 20 : 120 lues, 118 importées (93 actives), aucune anomalie sur les 20 lignes ajoutées", () => {
    const r = analyserImport(new TextEncoder().encode(`${texteConforme().trimEnd()}\n${lignesNouveaux.join("\n")}\n`), contexte());
    expect(r.compteurs.lues).toBe(120);
    expect(r.compteurs.importees).toBe(118);
    expect(r.compteurs.actives).toBe(93);
    expect(r.compteurs.rejetees).toBe(2); // les 2 lignes volontairement fausses du fichier de référence
    expect(r.anomalies.filter((a) => (a.ligne ?? 0) > 101)).toEqual([]);
  });
  it("adresses : initiale du prénom + nom @entreprise.fr, uniques, identifiants 1101 à 1120, données fictives", () => {
    expect(lignesNouveaux).toHaveLength(20);
    const mails = lignesNouveaux.map((l) => l.split(",")[3]);
    expect(new Set(mails).size).toBe(20);
    for (const m of mails) expect(m).toMatch(/^[a-z0-9]+@entreprise\.fr$/);
    expect(lignesNouveaux.map((l) => Number(l.split(",")[0]))).toEqual(Array.from({ length: 20 }, (_, i) => 1101 + i));
  });
});
