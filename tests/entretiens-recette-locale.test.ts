// @vitest-environment node
/**
 * Module C, corrections de la recette locale (ANO-C1, C2, C3, C7) : droits de lecture directe d'un RH_ADMIN sur lui-même,
 * saisie non numérique, et tests qui manquaient (RG-ENT-14 point 4, RG-ENT-16, RG-ENT-20, CT-ENT-24, bannières d'accueil).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite, evaluateurs, uid } from "./aides-entretiens";

let db: PGlite;
let etatSession: "actif" | "anonyme" | "inactif" = "actif";
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
vi.mock("@/lib/recrutement/contexte", async (importOriginal) => {
  const o = await importOriginal<typeof import("@/lib/recrutement/contexte")>();
  return { ...o, contexteRec: async () => (etatSession === "actif" ? { etat: "actif", ctx: { moi: { id: 1091, profil: "RH_ADMIN", prenom: "P", nom: "N" }, vue: "rh", dateRef: "2027-01-05", libelle: "P N", estRh: true } } : { etat: etatSession }) };
});

import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import { enregistrerEntretien, finaliserEntretien, listeEntretiens, nettoyerSaisie, prendreConnaissance, soumettreEntretien } from "@/lib/entretiens/entretien";
import { grille9box } from "@/lib/entretiens/talents";
import { resumeAccueilEntretiens } from "@/lib/entretiens/tableaux";
import { actionCampagnes, actionEnregistrer, actionEntretien, actionGrille, actionPotentiel } from "@/app/(app)/entretiens/actions";

const AUJ = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: AUJ, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const RH = ctx(1091, "RH_ADMIN", "rh");
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const fn = async (sql: string, p: unknown[] = []) => (await q(sql, p))[0].r as Record<string, unknown>;
const en = async (id: number, sql: string) => {
  await db.exec(`set role authenticated; select set_config('test.uid', '${uid(id)}', false)`);
  try { return (await db.query(sql)).rows as Record<string, unknown>[]; } finally { await db.exec("reset role"); }
};
const OBJ = [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "I", echeance: "2027-12-31", poids: p }));
const idEnt = async (camp: string, evalue: number) => (await q("select id from entretiens where campagne_id=$1 and id_evalue=$2", [camp, evalue]))[0].id as string;
async function nouvelleCampagne(nom: string, o: Record<string, string> = {}) {
  const c = await creerCampagne(RH, { nom, type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES", ...o });
  expect(c.statut).toBe("ok");
  const id = (c as { id: string }).id;
  expect((await lancerCampagne(RH, id)).statut).toBe("ok");
  return id;
}
async function signer(camp: string, evalue: number, evaluateur: number, parcours = false) {
  const id = await idEnt(camp, evalue);
  const E = ctx(evaluateur, "MANAGER", "manager");
  const comps = (await q("select rang from entretien_competences where entretien_id=$1", [id])).map((c) => ({ rang: c.rang, note: 4 }));
  const saisie = parcours ? { bilan_evaluateur: "Parcours" } : { bilan_evaluateur: "Bilan", competences: comps, objectifs: OBJ, evaluation_globale: 5 };
  expect((await enregistrerEntretien(E, id, saisie)).statut).toBe("ok");
  expect((await soumettreEntretien(E, id)).statut).toBe("ok");
  expect((await prendreConnaissance(ctx(evalue, "COLLABORATEUR", "collaborateur"), id)).statut).toBe("ok");
  expect((await finaliserEntretien(E, id)).statut).toBe("ok");
  return id;
}

beforeAll(async () => {
  db = await baseEntretiens(true);
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
}, 60000);
afterAll(async () => { await db.close(); });

describe("ANO-C1 : lecture directe par un RH_ADMIN évalué (RG-ENT-06, C2)", () => {
  it("RG-ENT-06 : 1091 (évaluée, évaluateur 1014) ne lit ni l'entretien, ni les compétences, ni les objectifs qui la concernent ; elle lit ceux des autres", async () => {
    const ev = await evaluateurs(db);
    const c = await fn("select ent_creer_campagne($1::jsonb, 1091, 'RH') as r", [JSON.stringify({ nom: "C1 tous", type_campagne: "annuel", date_debut: "2027-01-04", date_cloture: "2027-03-31", population_type: "tous" })]);
    expect((await fn("select ent_lancer_campagne($1, $2::jsonb, 1091, 'RH') as r", [c.id, JSON.stringify(ev)])).ok).toBe(true);
    const e = await idEnt(c.id as string, 1091);
    expect((await fn("select ent_enregistrer($1, 1014, 'x', $2::jsonb) as r", [e, JSON.stringify({ bilan_evaluateur: "Confidentiel", evaluation_globale: 2, objectifs: OBJ })])).ok).toBe(true);
    expect(await en(1091, "select 1 from public.entretiens where id_evalue = 1091")).toHaveLength(0);
    expect(await en(1091, `select 1 from public.entretien_competences where entretien_id = '${e}'`)).toHaveLength(0);
    expect(await en(1091, `select 1 from public.entretien_objectifs where entretien_id = '${e}'`)).toHaveLength(0);
    expect((await en(1091, "select 1 from public.entretiens where id_evalue = 1042")).length).toBeGreaterThan(0);
    expect((await en(1095, "select 1 from public.entretiens where id_evalue = 1091")).length).toBe(1);     // un autre RH le lit toujours
  }, 60000);
});

describe("ANO-C2 : journal et potentiel d'un RH (C2)", () => {
  it("C2 : 1091 ne lit pas dans le journal le potentiel saisi pour elle par 1095, mais lit celui des autres", async () => {
    expect((await fn("select ent_saisir_potentiel(1091, 2, 1095, 'RH 1095') as r")).ok).toBe(true);
    expect((await fn("select ent_saisir_potentiel(1052, 3, 1095, 'RH 1095') as r")).ok).toBe(true);
    expect(await en(1091, "select 1 from public.journal_entretiens where evenement = 'potentiel_saisi' and detail = 'collaborateur 1091'")).toHaveLength(0);
    expect((await en(1091, "select 1 from public.journal_entretiens where evenement = 'potentiel_saisi' and detail = 'collaborateur 1052'")).length).toBe(1);
    expect((await en(1095, "select 1 from public.journal_entretiens where evenement = 'potentiel_saisi' and detail = 'collaborateur 1091'")).length).toBe(1);
  });
});

describe("ANO-C3 : saisie non numérique (RG-ENT-07)", () => {
  it("RG-ENT-07 : « abc » est refusé avec un message clair, la valeur déjà saisie est conservée", async () => {
    const { champs } = nettoyerSaisie({ evaluation_globale: "abc", competences: [{ rang: 1, note: "abc" }, { rang: 2, note: 3.5 }] });
    expect(Object.keys(champs).sort()).toEqual(["competence_1", "competence_2", "evaluation_globale"]);
    expect(champs.evaluation_globale).toMatch(/entier de 1 à 5/);
    const camp = await nouvelleCampagne("C3 VENTES");
    const id = await idEnt(camp, 1042);
    const E = ctx(1046, "MANAGER", "manager");
    expect(await enregistrerEntretien(E, id, { evaluation_globale: 4 })).toMatchObject({ statut: "ok" });
    expect(await enregistrerEntretien(E, id, { evaluation_globale: "abc" })).toMatchObject({ statut: "echec", code: "ENT_VALIDATION" });
    expect((await q("select evaluation_globale from entretiens where id=$1", [id]))[0].evaluation_globale).toBe(4);
    // vide = effacement voulu (inchangé)
    expect(nettoyerSaisie({ evaluation_globale: "" }).v.evaluation_globale).toBeNull();
  });
});

describe("ANO-C7 : cas qui manquaient", () => {
  it("RG-ENT-20 : un arrivant converti n'entre pas dans une campagne déjà lancée ; une nouvelle campagne l'inclut", async () => {
    const c = await nouvelleCampagne("C7 arrivant A", { valeur: "LOG" });
    const avant = Number((await q("select count(*) n from entretiens where campagne_id=$1", [c]))[0].n);
    await db.query(`insert into collaborateurs (id_collaborateur,nom,prenom,email,date_naissance,date_embauche,type_contrat,code_service,intitule_poste,niveau_classification,categorie,salaire_brut_mensuel,taux_temps_travail,solde_cp,solde_rtt,id_manager,profil_acces)
                    select 9001,'ARRIVANT','Test','arrivant@x.fr',date_naissance,'2026-01-05','CDI','LOG','Agent',niveau_classification,'Cadre',salaire_brut_mensuel,taux_temps_travail,0,0,id_manager,'COLLABORATEUR' from collaborateurs where code_service='LOG' limit 1`);
    expect(Number((await q("select count(*) n from entretiens where campagne_id=$1", [c]))[0].n)).toBe(avant);
    const c2 = await creerCampagne(RH, { nom: "C7 arrivant B", type: "annuel", debut: "2027-09-01", cloture: "2027-10-31", population: "service", valeur: "LOG" });
    expect(await lancerCampagne(RH, (c2 as { id: string }).id)).toMatchObject({ statut: "ok", entretiens: avant + 1 });
  });

  it("RG-ENT-14 point 4 : si en remontant la chaîne le recalcul retombe sur l'évalué lui-même, on passe au valideur suivant (RH désigné)", async () => {
    const c = await nouvelleCampagne("C7 recalcul");
    expect((await q("select id_evaluateur from entretiens where campagne_id=$1 and id_evalue=1047", [c]))[0].id_evaluateur).toBe(1046);
    // 1046 (manager de 1047) devient inactif et a pour manager 1047 : la remontée reviendrait sur 1047 lui-même
    await db.query("update collaborateurs set profil_acces = 'MANAGER' where id_collaborateur = 1047");
    await db.query("update collaborateurs set id_manager = 1047, date_fin_contrat = '2026-06-01' where id_collaborateur = 1046");
    await listeEntretiens(RH, "a_realiser");
    const e = (await q("select id_evaluateur from entretiens where campagne_id=$1 and id_evalue=1047", [c]))[0];
    expect(e.id_evaluateur).not.toBe(1047);
    expect(e.id_evaluateur).toBe(1095);
    await db.query("update collaborateurs set id_manager = 1094, date_fin_contrat = null where id_collaborateur = 1046");   // état d'origine rétabli
    await db.query("update collaborateurs set profil_acces = 'COLLABORATEUR' where id_collaborateur = 1047");
  });

  it("RG-ENT-16 : un entretien de parcours professionnel signé ne change ni la case 9-box ni les signés annuels", async () => {
    const annuel = await nouvelleCampagne("C7 annuel signé");
    await signer(annuel, 1042, 1046);
    expect((await fn("select ent_saisir_potentiel(1042, 2, 1095, 'RH 1095') as r")).ok).toBe(true);
    const cases = async () => {
      const g = await grille9box(RH, "VENTES");
      if (g.statut !== "ok") throw new Error("grille");
      return JSON.stringify(g.grille.cases.map((l) => l.map((c) => c.map((p) => p.id))));
    };
    const avant = await cases();
    expect(avant).toContain("1042");
    const parcours = await nouvelleCampagne("C7 parcours", { type: "parcours", debut: "2027-05-03", cloture: "2027-06-30" });
    await signer(parcours, 1042, 1046, true);
    expect(await cases()).toBe(avant);
  });

  it("RG-ENT-12 : bannières d'accueil par rôle (à traiter, à lire, objectifs en retard)", async () => {
    const camp = await nouvelleCampagne("C7 bannières");
    const id = await idEnt(camp, 1047);
    const E = ctx(1046, "MANAGER", "manager");
    const avant = await resumeAccueilEntretiens(E);
    expect(avant.aTraiter).toBeGreaterThan(0);
    expect(await resumeAccueilEntretiens(ctx(1047, "COLLABORATEUR", "collaborateur"))).toMatchObject({ aLire: 0, aTraiter: 0 });
    const comps = (await q("select rang from entretien_competences where entretien_id=$1", [id])).map((c) => ({ rang: c.rang, note: 3 }));
    await enregistrerEntretien(E, id, { bilan_evaluateur: "B", competences: comps, objectifs: OBJ, evaluation_globale: 3 });
    expect((await soumettreEntretien(E, id)).statut).toBe("ok");
    expect((await resumeAccueilEntretiens(ctx(1047, "COLLABORATEUR", "collaborateur"))).aLire).toBe(1);
    expect((await resumeAccueilEntretiens(ctx(1091, "RH_ADMIN", "rh"))).aLire).toBe(0);
  });

  it("CT-ENT-24 : session expirée ou compte inactif, aucune action du module ne s'exécute", async () => {
    for (const etat of ["anonyme", "inactif"] as const) {
      etatSession = etat;
      const reponses = [await actionCampagnes(), await actionEntretien("00000000-0000-4000-8000-000000000001"), await actionEnregistrer("00000000-0000-4000-8000-000000000001", { bilan_evalue: "x" }), await actionGrille(null), await actionPotentiel(1042, 3)];
      for (const r of reponses) expect(r).toEqual({ statut: "session" });
    }
    etatSession = "actif";
  });
});
