// D-303 : délai par source (RG-REC-129) et coût par recrutement (RG-REC-130)
import { describe, expect, it } from "vitest";
import { coutParRecrutement, delaiParSource } from "@/lib/recrutement/delai-cout-regles";

const r = (source: string, c: string, i: string) => ({ source, dateCandidature: c, dateIntegre: i });

describe("RG-REC-129 délai par source", () => {
  it("moyenne arrondie en jours calendaires, à partir de 5 recrues (D-383 : seuil unique de 5)", () => {
    const v = delaiParSource([r("Site carrière", "2026-01-01", "2026-01-11"), r("Site carrière", "2026-01-01", "2026-01-21"), r("Site carrière", "2026-01-01", "2026-01-31"), r("Site carrière", "2026-01-01", "2026-01-21"), r("Site carrière", "2026-01-01", "2026-01-21")]);
    expect(v.lignes).toEqual([{ source: "Site carrière", recrues: 5, moyenne: 20 }]);
    expect(v.insuffisantes).toBe(0);
  });
  it("une source sous le seuil n'est pas affichée mais comptée", () => {
    const v = delaiParSource([r("Cooptation", "2026-01-01", "2026-01-05")]);
    expect(v.lignes).toEqual([]);
    expect(v.insuffisantes).toBe(1);
  });
  it("ignore une date invalide ou une intégration avant la candidature", () => {
    const v = delaiParSource([r("A", "x", "2026-01-05"), r("A", "2026-02-01", "2026-01-05")], 1);
    expect(v.lignes).toEqual([]);
  });
  it("trie du plus rapide au plus lent", () => {
    const v = delaiParSource([r("Lent", "2026-01-01", "2026-03-01"), r("Rapide", "2026-01-01", "2026-01-10")], 1);
    expect(v.lignes.map((x) => x.source)).toEqual(["Rapide", "Lent"]);
  });
});

describe("RG-REC-130 coût par recrutement", () => {
  it("somme des coûts ÷ recrues des offres avec coût ; les offres sans coût sont comptées à part", () => {
    expect(coutParRecrutement([{ cout: 1000, recrues: 1 }, { cout: 500, recrues: 1 }, { cout: null, recrues: 2 }, { cout: 900, recrues: 0 }]))
      .toEqual({ moyen: 750, offresComptees: 2, offresSansCout: 1 });
  });
  it("aucun coût saisi : pas de moyenne", () => {
    expect(coutParRecrutement([{ cout: null, recrues: 1 }]).moyen).toBeNull();
  });
});

import { readFileSync } from "node:fs";
import { lireCout } from "@/lib/recrutement/cout-offre";

describe("RG-REC-130 saisie du coût", () => {
  it("accepte virgule, espaces et symbole euro ; vide = effacer", () => {
    expect(lireCout("1 200,50 €")).toBe(1200.5);
    expect(lireCout("")).toBeNull();
  });
  it("refuse négatif, texte, plus de 2 décimales et plus d'un million", () => {
    for (const x of ["-5", "abc", "12,345", "2000000", 12]) expect(lireCout(x)).toBe("invalide");
  });
  it("droit RH relu côté serveur, écriture par fonction SQL tracée, migration non destructive", () => {
    const svc = readFileSync("src/lib/recrutement/cout-offre.ts", "utf8");
    expect(svc).toContain("if (!ctx.estRh) { await tracerRefus(");
    expect(svc).toContain('rpc("rec_enregistrer_cout_offre"');
    const sql = readFileSync("supabase/migrations/20261205000029_cout_offre.sql", "utf8");
    expect(sql).toContain("rec_journaliser('cout_offre_saisi'");
    expect(sql).not.toMatch(/drop table|drop column|delete from/i);
  });
});
