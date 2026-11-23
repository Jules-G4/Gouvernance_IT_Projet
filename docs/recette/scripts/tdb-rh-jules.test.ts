import { expect, it } from "vitest";
import { phraseJulesTableauRh } from "@/lib/tableau-de-bord-rh/jules";
const rep = (regroupe: boolean) => ({ statut: "ok", services: { statut: "ok", lignes: [{ libelle: "A", nombre: 9, pourcent: 100, regroupe }] }, contrats: { statut: "trop_reduit" }, nbServices: 1 });
it("bulle de Jules : ordre fixe, déterministe, jamais de nom ni de type", () => {
  const eff = { statut: "ok", actifs: 73, entrees: 0, sorties: 0, mois: "décembre 2026" };
  const base = { effectifs: eff, repartition: rep(false), recrutement: { statut: "ok", offresOuvertes: 0 }, entretiens: { statut: "aucune" }, onboarding: { statut: "aucun" } } as never;
  const v = (o: object) => phraseJulesTableauRh({ ...(base as object), ...o } as never);
  const p = [v({ entretiens: { statut: "ok", enRetard: 2, campagnes: 1, pourcentSignes: 10 } }), v({ repartition: rep(true) }), v({ onboarding: { statut: "ok", enCours: 1, avancementMoyen: 0 } }), v({ recrutement: { statut: "ok", offresOuvertes: 2 } }), v({})];
  console.log(JSON.stringify(p));
  expect(new Set(p).size).toBe(5); expect(v({})).toBe(v({})); expect(phraseJulesTableauRh({ effectifs: null, repartition: null, recrutement: null, entretiens: null, onboarding: null })).toBeNull();
  for (const x of p) expect(x).not.toMatch(/maladie|rtt|\d{4}/i);
});
