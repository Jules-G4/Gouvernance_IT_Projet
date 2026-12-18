// @vitest-environment node
/** E-07 (RG-ENT-67, Proposée) : préparation du collaborateur par compétence (« à l'aise » / « à développer »), jamais une note : droits, visibilité, SQL (PGlite). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { enregistrerEntretien, ficheEntretien } from "@/lib/entretiens/entretien";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" });
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
let e: { id: string; evalue: number; evaluateur: number };

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  await db.query("select ent_charger_demo($1::jsonb)", [JSON.stringify(await evaluateurs(db))]);
  // La démo ne contient d'annuel que signé : on requalifie une campagne « mi-année » en annuel (triggers de protection suspendus le temps de l'amorçage)
  await db.query("alter table campagnes_entretien disable trigger user");
  await db.query("update campagnes_entretien set type_campagne = 'annuel' where id = (select campagne_id from entretiens where statut = 'en_cours' and vu_le is null limit 1)");
  await db.query("alter table campagnes_entretien enable trigger user");
  const r = (await q(`select en.id, en.id_evalue, en.id_evaluateur from entretiens en join campagnes_entretien c on c.id = en.campagne_id
    where c.type_campagne = 'annuel' and en.statut in ('brouillon','en_cours') and en.vu_le is null
      and exists (select 1 from entretien_competences k where k.entretien_id = en.id) limit 1`))[0];
  e = { id: r.id as string, evalue: r.id_evalue as number, evaluateur: r.id_evaluateur as number };
}, 60000);
afterAll(async () => { await db.close(); });

const collab = () => ctx(e.evalue, "COLLABORATEUR", "collaborateur");
const manager = () => ctx(e.evaluateur, "MANAGER", "manager");
/** Change l'état de l'entretien sans passer par le workflow (triggers de protection suspendus le temps de la mise en place). */
const forcer = async (sql: string, p: unknown[] = []) => { await db.query("alter table entretiens disable trigger user"); try { await db.query(sql, p); } finally { await db.query("alter table entretiens enable trigger user"); } };

describe("Préparation par compétence (RG-ENT-67)", () => {
  it("l'évalué enregistre « à l'aise » / « à développer » ; aucune note n'est touchée", async () => {
    const f = await ficheEntretien(collab(), e.id);
    expect(f.statut).toBe("ok");
    if (f.statut !== "ok") return;
    expect(f.entretien.autoEval?.length).toBeGreaterThan(0);
    const [a, b] = f.entretien.autoEval!;
    const r = await enregistrerEntretien(collab(), e.id, { autoEval: [{ rang: a.rang, ressenti: "a_laise", commentaire: "Bien maîtrisé" }, { rang: b.rang, ressenti: "a_developper", commentaire: "" }] });
    expect(r.statut).toBe("ok");
    expect(Number((await q("select count(*)::int n from entretien_auto_eval where entretien_id = $1", [e.id]))[0].n)).toBe(2);
    expect(Number((await q("select count(*)::int n from entretien_competences where entretien_id = $1 and note is not null", [e.id]))[0].n)).toBe(0);
  });
  it("le manager (évaluateur) ne l'écrit pas ; la RH non plus ; un tiers est refusé", async () => {
    const x = { autoEval: [{ rang: 1, ressenti: "a_laise", commentaire: "" }] };
    expect((await enregistrerEntretien(manager(), e.id, x)).statut).toBe("refuse");
    expect((await enregistrerEntretien(ctx(1091, "RH_ADMIN", "rh"), e.id, x)).statut).toBe("refuse");
    expect((await enregistrerEntretien(ctx(1099, "COLLABORATEUR", "collaborateur"), e.id, x)).statut).toBe("refuse");
  });
  it("choix inconnu ou commentaire trop long refusés ; rang inconnu refusé par la base", async () => {
    expect(await enregistrerEntretien(collab(), e.id, { autoEval: [{ rang: 1, ressenti: "genial", commentaire: "" }] })).toMatchObject({ statut: "echec", code: "ENT_AUTOEVAL_CHOIX" });
    expect(await enregistrerEntretien(collab(), e.id, { autoEval: [{ rang: 1, ressenti: "a_laise", commentaire: "x".repeat(501) }] })).toMatchObject({ statut: "echec", code: "ENT_AUTOEVAL_LONG" });
    expect(await enregistrerEntretien(collab(), e.id, { autoEval: [{ rang: 19, ressenti: "a_laise", commentaire: "" }] })).toMatchObject({ statut: "echec", code: "ENT_AUTOEVAL_CHOIX" });
  });
  it("visibilité : l'évaluateur ne voit rien tant que l'entretien est un brouillon, puis le lit en lecture seule (« En cours »)", async () => {
    await forcer("update entretiens set statut = 'brouillon' where id = $1", [e.id]);
    const f1 = await ficheEntretien(manager(), e.id);
    expect(f1.statut === "ok" && f1.entretien.autoEval === undefined).toBe(true);
    await forcer("update entretiens set statut = 'en_cours' where id = $1", [e.id]);
    const f2 = await ficheEntretien(manager(), e.id);
    expect(f2.statut === "ok" && f2.entretien.autoEval?.some((k) => k.ressenti === "a_laise")).toBe(true);
    if (f2.statut === "ok") expect(f2.entretien.droits.editerEvalue).toBe(false);
  });
  it("après « Vu et pris connaissance », l'évalué ne peut plus modifier (base)", async () => {
    await forcer("update entretiens set soumis_le = now(), vu_le = now(), statut = 'soumis' where id = $1", [e.id]);
    const r = await db.query("select ent_auto_eval_enregistrer($1, $2, $3::jsonb) as r", [e.id, e.evalue, JSON.stringify([{ rang: 1, ressenti: "a_laise", commentaire: "" }])]);
    expect((r.rows[0] as { r: { ok: boolean; code: string } }).r).toMatchObject({ ok: false, code: "ENT_FIGE" });
  });
  it("droits SQL : authenticated ne peut ni écrire ni appeler la fonction", async () => {
    const r = await q("select has_function_privilege('authenticated', 'public.ent_auto_eval_enregistrer(uuid, integer, jsonb)', 'execute') as x, has_table_privilege('authenticated', 'public.entretien_auto_eval', 'insert') as y");
    expect(r[0]).toMatchObject({ x: false, y: false });
  });
});

describe("Écart de compétences vers le poste visé (RG-ENT-68)", () => {
  it("ne renvoie que des intitulés de compétence ; poste inconnu ou vide : pas d'écart", async () => {
    const { ecartVersPoste } = await import("@/lib/entretiens/ecart-competences");
    expect(await ecartVersPoste(e.evalue, "")).toBeUndefined();
    expect(await ecartVersPoste(e.evalue, "Poste qui n'existe pas")).toBeUndefined();
    const r = await q("select i.poste from collaborateurs i where i.id_collaborateur <> $1 and i.poste is not null limit 1", [e.evalue]).catch(() => []);
    const poste = (r[0]?.poste as string | undefined) ?? "";
    const ecart = poste ? await ecartVersPoste(e.evalue, poste) : undefined;
    if (ecart) for (const c of ecart) expect(typeof c).toBe("string");
  });
});
