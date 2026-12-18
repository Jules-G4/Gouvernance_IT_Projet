// @vitest-environment node
/** E-01b, RG-ENT-39 : souhaits d'évolution structurés (contrôle pur, droits, gel après « Vu »). Données fictives. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import { enregistrerEntretien, ficheEntretien, postesDe } from "@/lib/entretiens/entretien";
import { organisation } from "@/lib/entretiens/contexte";
import { validerSouhaits } from "@/lib/entretiens/regles";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" } as CtxRec);
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const POSTES = ["Comptable", "Développeur"];

describe("validerSouhaits (pur, RG-ENT-39)", () => {
  it("accepte les choix de listes, refuse le hors liste et les textes trop longs", () => {
    expect(validerSouhaits({ type: "evoluer_metier", horizon: "1_2_ans", poste: "Comptable", competences: "Excel", commentaire: "ok" }, POSTES)).toMatchObject({ ok: true });
    expect(validerSouhaits({}, POSTES)).toMatchObject({ ok: true, v: { type: null, horizon: null, poste: "" } });
    const r = validerSouhaits({ type: "pirate", horizon: "demain", poste: "Astronaute", competences: "x".repeat(301), commentaire: "y".repeat(1001) }, POSTES);
    expect(r).toMatchObject({ ok: false });
    expect(r.ok ? [] : Object.keys(r.champs).sort()).toEqual(["commentaire", "competences", "horizon", "poste", "type"]);
  });
});

describe("Souhaits dans l'entretien", () => {
  let e: { id: string; evalue: number; evaluateur: number };
  beforeAll(async () => {
    db = await baseEntretiens(); (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
    const RH = ctx(1091, "RH_ADMIN", "rh");
    const c = await creerCampagne(RH, { nom: "Annuel VENTES 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
    await lancerCampagne(RH, (c as { id: string }).id);
    const r = (await q("select id, id_evalue, id_evaluateur from entretiens limit 1"))[0];
    e = { id: r.id as string, evalue: r.id_evalue as number, evaluateur: r.id_evaluateur as number };
  }, 60000);
  afterAll(async () => { await db.close(); });

  it("l'évalué enregistre ses souhaits, l'évaluateur les lit ; l'évalué reçoit la liste des postes", async () => {
    const postes = postesDe(await organisation());
    expect(postes.length).toBeGreaterThan(3);
    const moi = ctx(e.evalue, "COLLABORATEUR", "collaborateur");
    expect(await enregistrerEntretien(moi, e.id, { souhaits: { type: "evoluer_metier", horizon: "1_2_ans", poste: postes[0], competences: "Négociation", commentaire: "Merci" } })).toMatchObject({ statut: "ok" });
    const fe = await ficheEntretien(moi, e.id);
    expect(fe.statut === "ok" && fe.entretien.postesProposes).toEqual(postes);
    expect(fe.statut === "ok" && fe.entretien.souhaits).toMatchObject({ type: "evoluer_metier", horizon: "1_2_ans", poste: postes[0] });
    const prof = (await q("select profil_acces p from collaborateurs where id_collaborateur = $1", [e.evaluateur]))[0].p as CtxRec["moi"]["profil"];
    const fl = await ficheEntretien(ctx(e.evaluateur, prof, prof === "RH_ADMIN" ? "rh" : "manager"), e.id);
    expect(fl.statut === "ok" && fl.entretien.souhaits).toMatchObject({ type: "evoluer_metier" });
    expect(fl.statut === "ok" && fl.entretien.postesProposes).toBeUndefined();
  });
  it("hors liste (appel direct) : refusé ; l'évaluateur ne peut pas écrire les souhaits de l'évalué", async () => {
    const moi = ctx(e.evalue, "COLLABORATEUR", "collaborateur");
    expect(await enregistrerEntretien(moi, e.id, { souhaits: { type: "pirate" } })).toMatchObject({ statut: "echec" });
    expect(await enregistrerEntretien(moi, e.id, { souhaits: { poste: "Astronaute" } })).toMatchObject({ statut: "echec" });
    const prof = (await q("select profil_acces p from collaborateurs where id_collaborateur = $1", [e.evaluateur]))[0].p as CtxRec["moi"]["profil"];
    expect(await enregistrerEntretien(ctx(e.evaluateur, prof, prof === "RH_ADMIN" ? "rh" : "manager"), e.id, { souhaits: { type: "me_former" } })).toEqual({ statut: "refuse" });
    expect((await q("select type_souhait from entretien_souhaits where entretien_id = $1", [e.id]))[0].type_souhait).toBe("evoluer_metier");
  });
  it("la base refuse un choix hors liste et ne laisse écrire que l'évalué", async () => {
    expect((await q("select ent_souhaits_enregistrer($1, $2, $3::jsonb) as r", [e.id, e.evaluateur, JSON.stringify({ type_souhait: "me_former" })]))[0].r).toMatchObject({ ok: false, code: "ENT_INTROUVABLE" });
    expect((await q("select ent_souhaits_enregistrer($1, $2, $3::jsonb) as r", [e.id, e.evalue, JSON.stringify({ type_souhait: "pirate" })]))[0].r).toMatchObject({ ok: false, code: "ENT_SOUHAIT_CHOIX" });
  });
});
