// @vitest-environment node
/**
 * Historique fictif des annuels 2025 et 2026 pour chaque collaborateur (RG-ENT-69, D-476 ; CDC §8.4 et §8.5) : modèles de formulaire par famille,
 * objectifs mesurés avec suivi varié, 9-box remplie, campagnes « tous », idempotence, cohérence des dates. Données fictives (CLAUDE.md §11.5).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens, evaluateurs } from "./aides-entretiens";

let db: PGlite;
let ev: string;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

beforeAll(async () => {
  db = await baseEntretiens();
  ev = JSON.stringify(await evaluateurs(db));
  expect(((await q("select ent_charger_demo($1::jsonb) as r", [ev]))[0].r as { ok: boolean }).ok).toBe(true);
  expect(((await q("select ent_charger_demo_historique($1::jsonb) as r", [ev]))[0].r as { ok: boolean }).ok).toBe(true);
}, 90000);
afterAll(async () => { await db.close(); });

describe("Historique fictif des entretiens (RG-ENT-69)", () => {
  it("RG-ENT-69 : toutes les personnes éligibles ont un annuel 2026 signé, hors freelance et stage, sans entretien avant l'embauche", async () => {
    const n = (await q("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.nom = 'Entretien annuel 2026' and e.statut = 'signe'"))[0].n as number;
    expect(n).toBeGreaterThan(50);
    expect((await q(`select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id join collaborateurs k on k.id_collaborateur = e.id_evalue
                      where c.nom = 'Entretien annuel 2026' and (k.date_embauche >= '2026-01-01' or k.type_contrat in ('Freelance','Stage'))`))[0].n).toBe(0);
    expect((await q(`select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id join collaborateurs k on k.id_collaborateur = e.id_evalue
                      where c.nom = 'Entretien annuel 2025' and k.date_embauche >= '2025-01-01'`))[0].n).toBe(0);
  });
  it("RG-ENT-69 : le 2025 ne concerne qu'une partie des personnes (historique de 1 ou 2 ans)", async () => {
    const a = (await q("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.nom = 'Entretien annuel 2025'"))[0].n as number;
    const b = (await q("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.nom = 'Entretien annuel 2026'"))[0].n as number;
    expect(a).toBeGreaterThan(10);
    expect(a).toBeLessThan(b);
  });
  it("RG-ENT-35 : chaque entretien copie les objectifs types du modèle de sa famille et reprend ses compétences", async () => {
    expect((await q(`select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id
                      where c.nom = 'Entretien annuel 2026' and e.id_evalue not in (1048, 1052, 1055) and (select count(*) from entretien_objectifs_types t where t.entretien_id = e.id) <> 3`))[0].n).toBe(0);
    expect((await q(`select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id join collaborateurs k on k.id_collaborateur = e.id_evalue
                      where c.nom = 'Entretien annuel 2026' and k.code_service = 'IT'
                        and not exists (select 1 from entretien_objectifs o where o.entretien_id = e.id and o.intitule = 'Tickets résolus dans les délais')`))[0].n).toBe(0);
    expect((await q(`select count(*)::int n from campagne_modeles m join campagnes_entretien c on c.id = m.campagne_id where c.nom = 'Entretien annuel 2026'`))[0].n).toBeGreaterThanOrEqual(5);
  });
  it("RG-ENT-10 : 3 objectifs aux poids 40/30/30 (somme 100 %), un par mode de mesure", async () => {
    expect((await q(`select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id
                      where c.nom = 'Entretien annuel 2026' and (select coalesce(sum(poids), 0) from entretien_objectifs o where o.entretien_id = e.id) <> 100`))[0].n).toBe(0);
    const m = await q("select mode_mesure, count(*)::int n from entretien_objectifs group by 1 order by 1");
    expect(m.map((x) => x.mode_mesure)).toEqual(["chiffre", "etapes", "qualitatif"]);
  });
  it("§8.4 : le suivi des objectifs 2026 est varié (atteint, en cours, non démarré, non atteint) avec % validé et historique des mises à jour", async () => {
    const s = (await q(`select distinct o.statut_suivi from entretien_objectifs o join entretiens e on e.id = o.entretien_id join campagnes_entretien c on c.id = e.campagne_id
                         where c.nom = 'Entretien annuel 2026' order by 1`)).map((x) => x.statut_suivi);
    expect(s).toEqual(["atteint", "en_cours", "non_atteint", "non_demarre"]);
    expect((await q("select count(*)::int n from entretien_objectifs where statut_suivi = 'atteint' and pct_valide <> 100"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from historique_objectifs"))[0].n).toBeGreaterThan(50);
    expect((await q("select count(*)::int n from historique_avancement"))[0].n).toBeGreaterThan(50);
  });
  it("RG-ENT-31 : les 9 cases de la 9-box contiennent au moins une personne ; les autres restent non positionnées", async () => {
    const cases = await q(`select (case when e.evaluation_globale <= 2 then 0 when e.evaluation_globale = 3 then 1 else 2 end) perf, p.valeur pot, count(*)::int n
                             from potentiels p join entretiens e on e.id_evalue = p.id_collaborateur join campagnes_entretien c on c.id = e.campagne_id
                            where c.nom = 'Entretien annuel 2026' group by 1, 2`);
    expect(cases.length).toBe(9);
    const sans = (await q(`select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id
                            where c.nom = 'Entretien annuel 2026' and not exists (select 1 from potentiels p where p.id_collaborateur = e.id_evalue)`))[0].n as number;
    expect(sans).toBeGreaterThan(0);
  });
  it("RG-ENT-69 : une seule campagne par année, population « tous les collaborateurs »", async () => {
    const c = await q("select nom, population_type from campagnes_entretien where nom in ('Entretien annuel 2025','Entretien annuel 2026') order by nom");
    expect(c).toEqual([{ nom: "Entretien annuel 2025", population_type: "tous" }, { nom: "Entretien annuel 2026", population_type: "tous" }]);
  });
  it("RG-ENT-69 : idempotent (un second appel ne crée rien)", async () => {
    const r = (await q("select ent_charger_demo_historique($1::jsonb) as r", [ev]))[0].r as { ok: boolean; entretiens: number; potentiels: number };
    expect(r.ok).toBe(true);
    expect(r.entretiens).toBe(0);
    expect(r.potentiels).toBe(0);
  });
});

describe("Mesure des objectifs par nature d'indicateur (RG-ENT-70, Q-ENT-16a et 16b, D-498)", () => {
  it("RG-ENT-70 : « Disponibilité des applications » est mesuré en chiffre (cible 99 %) et « Projets livrés à la date prévue » en étapes (4 jalons)", async () => {
    const d = await q("select distinct mode_mesure, cible::float8 c, unite, sens from entretien_objectifs where intitule = 'Disponibilité des applications'");
    expect(d).toEqual([{ mode_mesure: "chiffre", c: 99, unite: "%", sens: "augmenter" }]);
    expect((await q("select distinct mode_mesure from entretien_objectifs where intitule = 'Projets livrés à la date prévue'")).map((x) => x.mode_mesure)).toEqual(["etapes"]);
    const j = await q(`select o.id, array_agg(s.intitule order by s.rang) jalons from entretien_objectifs o join objectif_etapes s on s.objectif_id = o.id
                        where o.intitule = 'Projets livrés à la date prévue' group by o.id limit 1`);
    expect(j[0].jalons).toEqual(["Cadrage", "Développement", "Recette", "Mise en production"]);
  });
  it("RG-ENT-45 / RG-ENT-70 : un objectif à réduire garde son point de départ ; atteint = 100 %, en cours = 70 %, non atteint = 60 %", async () => {
    const r = await q(`select distinct sens, depart::float8 d, cible::float8 c, statut_suivi, pct_valide from entretien_objectifs where intitule = 'Délai de clôture mensuelle'
                        and statut_suivi <> 'non_demarre' order by statut_suivi`);
    expect(r.length).toBeGreaterThanOrEqual(2);
    for (const x of r) {
      expect(x).toMatchObject({ sens: "reduire", d: 8, c: 5 });
      expect(x.pct_valide).toBe({ atteint: 100, en_cours: 70, non_atteint: 60 }[x.statut_suivi as string]);
    }
  });
  it("RG-ENT-70 : aucun objectif des annuels 2025 et 2026 n'est mesuré dans un mode différent de celui de sa nature", async () => {
    expect((await q(`select count(*)::int n from entretien_objectifs o join entretiens e on e.id = o.entretien_id join campagnes_entretien c on c.id = e.campagne_id,
                      ent_demo_mesure_type(o.intitule) t where c.nom in ('Entretien annuel 2025', 'Entretien annuel 2026') and o.mode_mesure <> t.mode_mesure`))[0].n).toBe(0);
  });
  it("Q-ENT-16b (A) : 1048, 1052 et 1055 reprennent les objectifs du modèle Ventes ; notes, poids et statuts de suivi inchangés, idempotent", async () => {
    const avant = await q(`select e.id_evalue, c.nom, e.evaluation_globale from entretiens e join campagnes_entretien c on c.id = e.campagne_id
                            where e.id_evalue in (1048, 1052, 1055) order by 1, 2`);
    const suivi = `select e.id_evalue, c.nom, o.rang, o.poids, o.statut_suivi from entretien_objectifs o join entretiens e on e.id = o.entretien_id
                    join campagnes_entretien c on c.id = e.campagne_id where e.id_evalue in (1048, 1052, 1055) and c.nom in ('Entretien annuel 2025', 'Entretien annuel 2026') order by 1, 2, 3`;
    const suiviAvant = await q(suivi);
    expect(((await q("select ent_demo_aligner_mesures() as r"))[0].r as { ok: boolean }).ok).toBe(true);
    const r2 = (await q("select ent_demo_aligner_mesures() as r"))[0].r as { ok: boolean };
    expect(r2.ok).toBe(true);
    const apres = await q(`select e.id_evalue, c.nom, e.evaluation_globale from entretiens e join campagnes_entretien c on c.id = e.campagne_id
                            where e.id_evalue in (1048, 1052, 1055) order by 1, 2`);
    expect(apres).toEqual(avant);
    expect(await q(suivi)).toEqual(suiviAvant);
    const o = await q(`select o.rang, o.intitule, o.mode_mesure, o.poids from entretien_objectifs o join entretiens e on e.id = o.entretien_id join campagnes_entretien c on c.id = e.campagne_id
                        where e.id_evalue = 1048 and c.nom = 'Entretien annuel 2026' order by o.rang`);
    expect(o.map((x) => x.intitule)).toEqual(["Chiffre d'affaires réalisé", "Nouveaux clients", "Taux de transformation"]);
    expect(o.map((x) => x.poids)).toEqual([40, 30, 30]);
    expect(o.every((x) => x.mode_mesure === "chiffre")).toBe(true);
    expect((await q("select count(*)::int n from entretiens e join campagnes_entretien c on c.id = e.campagne_id where c.nom = 'Entretien annuel 2026' and e.statut = 'signe'"))[0].n).toBeGreaterThan(50);
  });
});
