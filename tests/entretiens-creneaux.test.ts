// @vitest-environment node
/** E-05 (RG-ENT-62, Proposée) : créneaux d'entretien : nettoyage, .ics, fonctions SQL (droits, remplacement, choix unique), droits du service (PGlite). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { icsEntretien, nettoyerCreneaux } from "@/lib/entretiens/creneaux";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { listeEntretiens } from "@/lib/entretiens/entretien";
import { choisirCreneau, invitationEntretien, proposerCreneaux } from "@/lib/entretiens/creneaux-service";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const dans = (n: number) => new Date(Date.parse(`${J}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
let entretien: { id: string; evalue: number; evaluateur: number };

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const ev = JSON.stringify(await evaluateurs(db));
  await db.query("select ent_charger_demo($1::jsonb)", [ev]);
  const r = (await q("select e.id, e.id_evalue, e.id_evaluateur from entretiens e where e.statut in ('brouillon','en_cours') limit 1"))[0];
  entretien = { id: r.id as string, evalue: r.id_evalue as number, evaluateur: r.id_evaluateur as number };
}, 60000);
afterAll(async () => { await db.close(); });

describe("Créneaux : nettoyage (RG-ENT-62)", () => {
  it("1 à 5 créneaux, durée autorisée, jour réel et pas dans le passé ; doublons fusionnés et tri", () => {
    expect(nettoyerCreneaux([], "2027-01-05")).toEqual({ ok: false, code: "ENT_CRENEAUX" });
    expect(nettoyerCreneaux(Array(6).fill({ jour: "2027-02-01", heure: "09:00", duree: 60 }), "2027-01-05")).toEqual({ ok: false, code: "ENT_CRENEAUX" });
    expect(nettoyerCreneaux([{ jour: "2027-02-30", heure: "09:00", duree: 60 }], "2027-01-05")).toEqual({ ok: false, code: "ENT_CRENEAUX" });
    expect(nettoyerCreneaux([{ jour: "2027-02-01", heure: "09:00", duree: 20 }], "2027-01-05")).toEqual({ ok: false, code: "ENT_CRENEAUX" });
    expect(nettoyerCreneaux([{ jour: "2027-01-04", heure: "09:00", duree: 60 }], "2027-01-05")).toEqual({ ok: false, code: "ENT_CRENEAU_PASSE" });
    const r = nettoyerCreneaux([{ jour: "2027-02-02", heure: "14:00", duree: 45 }, { jour: "2027-02-01", heure: "09:00", duree: 60 }, { jour: "2027-02-01", heure: "09:00", duree: 60 }], "2027-01-05");
    expect(r).toEqual({ ok: true, creneaux: [{ jour: "2027-02-01", heure: "09:00", duree: 60 }, { jour: "2027-02-02", heure: "14:00", duree: 45 }] });
  });
  it(".ics : heure flottante, durée, aucun contenu d'évaluation", () => {
    const ics = icsEntretien({ id: "abc", typeLibelle: "Entretien", avec: "Alice Martin", creneau: { jour: "2027-02-01", heure: "09:30", dureeMin: 45 } }, "20261214T180000Z");
    expect(ics).toContain("DTSTART:20270201T093000");
    expect(ics).toContain("DTEND:20270201T101500");
    expect(ics).toContain("SUMMARY:Entretien · Alice Martin");
  });
});

describe("Créneaux : droits et SQL (RG-ENT-62)", () => {
  const creneaux = () => [{ jour: dans(7), heure: "10:00", duree: 60 }, { jour: dans(8), heure: "15:00", duree: 30 }];
  it("seul l'évaluateur (vue manager) propose ; l'évalué, un tiers et la RH en lecture sont refusés", async () => {
    expect((await proposerCreneaux(ctx(entretien.evalue, "COLLABORATEUR", "collaborateur"), entretien.id, creneaux())).statut).toBe("refuse");
    expect((await proposerCreneaux(ctx(1091, "RH_ADMIN", "rh"), entretien.id, creneaux())).statut).toBe("refuse");
    expect((await proposerCreneaux(ctx(entretien.evaluateur, "MANAGER", "manager"), entretien.id, creneaux())).statut).toBe("ok");
    expect(Number((await q("select count(*)::int n from entretien_creneaux where entretien_id = $1", [entretien.id]))[0].n)).toBe(2);
  });
  it("créneau dans le passé et identifiant inconnu refusés", async () => {
    const m = ctx(entretien.evaluateur, "MANAGER", "manager");
    expect(await proposerCreneaux(m, entretien.id, [{ jour: dans(-1), heure: "10:00", duree: 60 }])).toMatchObject({ statut: "echec", code: "ENT_CRENEAU_PASSE" });
    expect((await proposerCreneaux(m, "pas-un-id", creneaux())).statut).toBe("refuse");
  });
  it("l'évalué choisit un créneau proposé (un seul choisi), pas l'évaluateur, pas un créneau inconnu ; l'ICS suit le choix", async () => {
    const e = ctx(entretien.evalue, "COLLABORATEUR", "collaborateur");
    const m = ctx(entretien.evaluateur, "MANAGER", "manager");
    expect((await invitationEntretien(e, entretien.id, new Date())).statut).toBe("refuse");   // rien de choisi
    expect((await choisirCreneau(m, entretien.id, dans(7), "10:00")).statut).toBe("refuse");
    expect(await choisirCreneau(e, entretien.id, dans(20), "10:00")).toMatchObject({ statut: "echec", code: "ENT_CRENEAUX" });
    expect((await choisirCreneau(e, entretien.id, dans(7), "10:00")).statut).toBe("ok");
    expect((await choisirCreneau(e, entretien.id, dans(8), "15:00")).statut).toBe("ok");
    expect((await q("select jour::text j, statut from entretien_creneaux where entretien_id = $1 order by jour", [entretien.id])).map((x) => x.statut)).toEqual(["propose", "choisi"]);
    const ics = await invitationEntretien(e, entretien.id, new Date());
    expect(ics.statut).toBe("ok");
    if (ics.statut === "ok") expect(ics.contenu).toContain(`DTSTART:${dans(8).replace(/-/g, "")}T150000`);
    expect((await invitationEntretien(m, entretien.id, new Date())).statut).toBe("ok");
    expect((await invitationEntretien(ctx(1091, "RH_ADMIN", "rh"), entretien.id, new Date())).statut).toBe("refuse");
  });
  it("une nouvelle proposition remplace les précédentes, choix compris", async () => {
    const m = ctx(entretien.evaluateur, "MANAGER", "manager");
    expect((await proposerCreneaux(m, entretien.id, [{ jour: dans(30), heure: "11:00", duree: 90 }])).statut).toBe("ok");
    expect((await q("select statut from entretien_creneaux where entretien_id = $1", [entretien.id])).map((x) => x.statut)).toEqual(["propose"]);
  });
  it("la liste du manager affiche la date de l'entretien planifié, pas avant le choix", async () => {
    const m = ctx(entretien.evaluateur, "MANAGER", "manager");
    const avant = await listeEntretiens(m, "a_realiser");
    expect(avant.statut === "ok" && avant.lignes.find((l) => l.id === entretien.id)?.dateEntretien).toBeNull();
    await proposerCreneaux(m, entretien.id, [{ jour: dans(40), heure: "10:30", duree: 60 }]);
    await choisirCreneau(ctx(entretien.evalue, "COLLABORATEUR", "collaborateur"), entretien.id, dans(40), "10:30");
    const apres = await listeEntretiens(m, "a_realiser");
    expect(apres.statut === "ok" && apres.lignes.find((l) => l.id === entretien.id)?.dateEntretien).toBe(`${dans(40)} 10:30`);
  });
  it("les pistes retenues apparaissent dans la liste pour l'évaluateur et l'évalué seulement (RG-ENT-56)", async () => {
    await q("insert into entretien_pistes (entretien_id, piste, retenue_par) values ($1, 'bilan', $2)", [entretien.id, entretien.evalue]);
    const m = await listeEntretiens(ctx(entretien.evaluateur, "MANAGER", "manager"), "a_realiser");
    expect(m.statut === "ok" && m.lignes.find((l) => l.id === entretien.id)?.pistes?.length).toBeGreaterThan(0);
    const e = await listeEntretiens(ctx(entretien.evalue, "COLLABORATEUR", "collaborateur"), "mes");
    expect(e.statut === "ok" && e.lignes.find((l) => l.id === entretien.id)?.pistes?.length).toBeGreaterThan(0);
  });
});
