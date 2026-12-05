// D-303 : parrain d'intégration (RG-ONB-PAR-01 à 03)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { echeanceParrain, parrainageEnCours, parrainPossible, tachesParrainAFaire } from "@/lib/recrutement/parrain-regles";

describe("RG-ONB-PAR-01 parrain possible", () => {
  const offre = { service: "RH", manager: 10 };
  it("actif, même service, ni manager ni recrue", () => {
    expect(parrainPossible({ id: 5, service: "RH", embauche: "2020-01-01", fin: null }, offre, 99, "2026-12-05")).toBe(true);
    expect(parrainPossible({ id: 10, service: "RH", embauche: "2020-01-01", fin: null }, offre, 99, "2026-12-05")).toBe(false);
    expect(parrainPossible({ id: 99, service: "RH", embauche: "2020-01-01", fin: null }, offre, 99, "2026-12-05")).toBe(false);
    expect(parrainPossible({ id: 5, service: "IT", embauche: "2020-01-01", fin: null }, offre, 99, "2026-12-05")).toBe(false);
    expect(parrainPossible({ id: 5, service: "RH", embauche: "2020-01-01", fin: "2026-01-01" }, offre, 99, "2026-12-05")).toBe(false);
  });
});

describe("RG-ONB-PAR-02 tâches", () => {
  it("échéances : J1, J+4, J+30", () => {
    expect([1, 2, 3].map((n) => echeanceParrain(n, "2027-02-01"))).toEqual(["2027-02-01", "2027-02-05", "2027-03-03"]);
  });
  it("en cours de J-7 à J+40 ; à faire = non faites, échéance dans 7 jours", () => {
    expect(parrainageEnCours("2027-02-01", "2027-01-25")).toBe(true);
    expect(parrainageEnCours("2027-02-01", "2027-03-14")).toBe(false);
    expect(tachesParrainAFaire("2027-02-01", [], "2027-01-29")).toBe(2);
    expect(tachesParrainAFaire("2027-02-01", [1], "2027-01-29")).toBe(1);
  });
});

describe("RG-ONB-PAR-03 droits", () => {
  const svc = readFileSync("src/lib/recrutement/parrain.ts", "utf8");
  const sql = readFileSync("supabase/migrations/20261205000030_parrain.sql", "utf8");
  it("choix réservé au RH ; cocher réservé au parrain, vérifié en SQL", () => {
    expect(svc).toContain("if (!ctx.estRh) { await tracerRefus(ctx, \"onboarding_ecriture\"");
    expect(sql).toContain("ob.parrain_id is distinct from p_collaborateur");
  });
  it("le parrain ne lit que nom, poste, arrivée et ses tâches", () => {
    expect(svc).toContain('select("id, prenom, nom, offre_id")');
    expect(svc).not.toMatch(/email|telephone|salaire/);
  });
  it("migration non destructive, RLS sur la nouvelle table", () => {
    expect(sql).toContain("alter table public.onboarding_parrain_taches enable row level security");
    expect(sql).not.toMatch(/drop table|drop column/i);
  });
});
