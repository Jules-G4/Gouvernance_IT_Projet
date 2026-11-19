// @vitest-environment node
/**
 * testeur-qa, recette locale du module C (D-084) : cas de contournement ET cas de bord SUPPLÉMENTAIRES à ceux de tests/entretiens-*.test.ts.
 * Les attendus viennent de docs/regles/module-c-entretiens.md et docs/rgpd/module-c-et-assistant.md, pas du comportement du code.
 * Ne modifie rien dans src/ ni tests/. Données fictives (docs/donnees/collaborateurs.csv).
 *
 * Usage (depuis la racine) :
 *   npx vitest run --config docs/recette/scripts/vitest.recette.config.mts
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite, evaluateurs, uid } from "../../../tests/aides-entretiens";

let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import { enregistrerEntretien, ficheEntretien, nettoyerSaisie } from "@/lib/entretiens/entretien";
import { grille9box } from "@/lib/entretiens/talents";

const AUJ = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: AUJ, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const en = async (id: number | null, sql: string) => {
  await db.exec(id === null ? "set role anon" : `set role authenticated; select set_config('test.uid', '${uid(id)}', false)`);
  try { return (await db.query(sql)).rows as Record<string, unknown>[]; } catch (e) { return (e as Error).message; } finally { await db.exec("reset role"); }
};

beforeAll(async () => {
  db = await baseEntretiens(true);
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
}, 60000);
afterAll(async () => { await db.close(); });

describe("QA-C-01 : fonctions ent_* et droits d'exécution (public, anon, authenticated)", () => {
  it("aucune fonction ent_* n'est exécutable par public, anon ni authenticated ; les fonctions d'action le sont par service_role", async () => {
    const fns = await q(`select p.oid::regprocedure::text as sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                          where n.nspname = 'public' and p.proname like 'ent\\_%'`);
    expect(fns.length).toBeGreaterThanOrEqual(15);
    const exposees: string[] = [];
    for (const f of fns) {
      for (const role of ["anon", "authenticated"]) {
        const r = await q(`select has_function_privilege('${role}', '${f.sig}'::regprocedure, 'execute') as ok`);
        if (r[0].ok) exposees.push(`${role}:${f.sig}`);
      }
      const pub = await q(`select exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                                        where p.oid = '${f.sig}'::regprocedure and a.grantee = 0 and a.privilege_type = 'EXECUTE') as ok`);
      if (pub[0].ok) exposees.push(`public:${f.sig}`);
    }
    expect(exposees).toEqual([]);
    for (const nom of ["ent_creer_campagne", "ent_lancer_campagne", "ent_enregistrer", "ent_soumettre", "ent_prendre_connaissance", "ent_finaliser", "ent_maj_objectif", "ent_saisir_potentiel", "ent_synchroniser"]) {
      const r = await q(`select has_function_privilege('service_role', p.oid, 'execute') as ok from pg_proc p where p.proname = '${nom}'`);
      expect(r[0].ok).toBe(true);
    }
  });
  it("RLS activée sur les 8 tables du module", async () => {
    const r = await q(`select relname, relrowsecurity from pg_class where relname in ('campagnes_entretien','entretiens','entretien_competences','entretien_objectifs','historique_objectifs','potentiels','changements_evaluateur','journal_entretiens')`);
    expect(r.length).toBe(8);
    expect(r.every((x) => x.relrowsecurity === true)).toBe(true);
  });
});

describe("QA-C-02 : lecture directe en base par un RH_ADMIN sur SA PROPRE case ou SON PROPRE entretien (RG-ENT-06, C2)", () => {
  let camp: string;
  beforeAll(async () => {
    const ev = await evaluateurs(db);
    const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "QA tous", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "tous" })]);
    camp = c.id as string;
    expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [camp, JSON.stringify(ev)])).ok).toBe(true);
  }, 60000);
  it("RG-ENT-06 : avant « Soumis », 1091 (évaluée, RH_ADMIN) ne doit pas lire l'évaluation de son évaluateur, même en appel direct", async () => {
    const e = (await q("select id, id_evaluateur from entretiens where campagne_id=$1 and id_evalue=1091", [camp]))[0];
    expect(e.id_evaluateur).toBe(1014);
    const r = await fn("select ent_enregistrer($1, 1014, 'x', $2::jsonb) as r", [e.id, JSON.stringify({ bilan_evaluateur: "Évaluation confidentielle QA", evaluation_globale: 2 })]);
    expect(r.ok).toBe(true);
    const lu = (await en(1091, `select bilan_evaluateur, evaluation_globale from public.entretiens where id_evalue = 1091`)) as Record<string, unknown>[] | string;
    // Attendu (RG-ENT-06) : aucune ligne, ou champs masqués. Le test échoue si le RH lit l'évaluation avant Soumis.
    expect(typeof lu === "string" || lu.length === 0 || lu.every((l) => l.evaluation_globale === null)).toBe(true);
  });
  it("C2 : 1091 ne doit pas lire son propre potentiel dans le journal quand un autre RH le saisit", async () => {
    expect((await fn("select ent_saisir_potentiel(1091, 2, 1095, 'RH 1095') as r")).ok).toBe(true);
    const lu = (await en(1091, `select detail, nouvelle_valeur from public.journal_entretiens where evenement = 'potentiel_saisi' and detail like '%1091%'`)) as Record<string, unknown>[] | string;
    expect(typeof lu === "string" || lu.length === 0).toBe(true);
  });
});

describe("QA-C-03 : saisies mal formées (RG-ENT-07)", () => {
  it("une note ou une évaluation non numérique ne doit pas effacer silencieusement la valeur enregistrée", () => {
    const { v } = nettoyerSaisie({ evaluation_globale: "abc", competences: [{ rang: 1, note: "abc" }] });
    // JSON.stringify(NaN) donne null : « abc » deviendrait « effacer ». Attendu : refus, pas d'effacement.
    expect(Number.isNaN(v.evaluation_globale as number)).toBe(false);
    expect(Number.isNaN((v.competences as { note: number }[])[0].note)).toBe(false);
  });
});

describe("QA-C-04 : arrivant converti et campagne déjà lancée (RG-ENT-20, CT-ENT-23)", () => {
  it("un collaborateur créé après le lancement n'est pas ajouté ; une nouvelle campagne l'inclut", async () => {
    const RH = ctx(1091, "RH_ADMIN", "rh");
    const c = await creerCampagne(RH, { nom: "QA arrivant A", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "LOG" });
    expect(c.statut).toBe("ok");
    const avant = await lancerCampagne(RH, (c as { id: string }).id);
    expect(avant.statut).toBe("ok");
    const n = Number((avant as { entretiens: number }).entretiens);
    await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
                    select 9001,'ARRIVANT','Test','arrivant@x.fr',date_naissance,'2026-01-05','CDI','LOG','Agent',niveau_classification,'Cadre',salaire_brut_mensuel,taux_temps_travail,0,0,id_manager,'COLLABORATEUR' from collaborateurs where code_service='LOG' limit 1`);
    expect(Number((await q("select count(*) n from entretiens where campagne_id=$1", [(c as { id: string }).id]))[0].n)).toBe(n);
    const c2 = await creerCampagne(RH, { nom: "QA arrivant B", type: "annuel", debut: "2027-09-01", cloture: "2027-10-31", population: "service", valeur: "LOG" });
    const l2 = await lancerCampagne(RH, (c2 as { id: string }).id);
    expect(l2).toMatchObject({ statut: "ok", entretiens: n + 1 });
  });
});

describe("QA-C-05 : champs forgés dans la saisie", () => {
  it("statut, évaluateur, évalué, dates et potentiel envoyés par le navigateur sont ignorés ou refusés", async () => {
    const RH = ctx(1091, "RH_ADMIN", "rh");
    const c = await creerCampagne(RH, { nom: "QA forge", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
    await lancerCampagne(RH, (c as { id: string }).id);
    const id = (await q("select id from entretiens where campagne_id=$1 and id_evalue=1042", [(c as { id: string }).id]))[0].id as string;
    const C1042 = ctx(1042, "COLLABORATEUR", "collaborateur");
    // la personne évaluée tente de se faire passer pour l'évaluateur et de forcer le statut
    const r = await enregistrerEntretien(C1042, id, { bilan_evalue: "Mon bilan", statut: "signe", id_evaluateur: 1042, id_evalue: 1047, vu_le: "2027-01-01", potentiel: 3, role: "evaluateur" });
    expect(r.statut).toBe("ok");
    const e = (await q("select statut, id_evaluateur, id_evalue, vu_le, finalise_le from entretiens where id=$1", [id]))[0];
    expect(e).toMatchObject({ statut: "en_cours", id_evaluateur: 1046, id_evalue: 1042, vu_le: null, finalise_le: null });
    // et tente d'écrire dans une section de l'évaluateur
    const r2 = await enregistrerEntretien(C1042, id, { evaluation_globale: 5 });
    expect(r2.statut).toBe("echec");
    // l'identifiant de l'entretien d'un tiers : refus neutre, pas d'écriture
    const autre = (await q("select id from entretiens where campagne_id=$1 and id_evalue=1047", [(c as { id: string }).id]))[0].id as string;
    expect((await enregistrerEntretien(C1042, autre, { bilan_evalue: "pirate" })).statut).toBe("refuse");
    expect((await ficheEntretien(C1042, autre)).statut).toBe("refuse");
    expect((await q("select bilan_evalue from entretiens where id=$1", [autre]))[0].bilan_evalue).toBeNull();
  });
});

describe("QA-C-06 : 9-box côté serveur pour tous les profils", () => {
  it("collaborateur, RH en vue Collaborateur, RH en vue Manager (hors ligne) : pas d'accès à la grille entière", async () => {
    for (const c of [ctx(1042, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "collaborateur")]) expect((await grille9box(c, null)).statut).toBe("refuse");
    const g = await grille9box(ctx(1091, "RH_ADMIN", "manager"), null);
    // en vue manager, un RH_ADMIN ne voit que sa ligne et jamais sa propre case
    if (g.statut === "ok") {
      const tous = [...g.grille.cases.flat(2), ...g.grille.nonPositionnes];
      expect(tous.map((p) => p.id)).not.toContain(1091);
      expect(g.grille.saisie).toBeNull();
    }
  });
});
