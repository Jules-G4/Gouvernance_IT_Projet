/** Signalement de charge, de repos ou de déconnexion : services (RG-GTA-214 à 217) et fonctions SQL sur base embarquée. */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { creerSignalement, mesSignalements, prendreEnCompte, signalementsRecus, type ContexteSignalement, type DepotSignalement, type SignalementLigne } from "@/lib/temps-travail/signalements";

function fabrique(profil: string, vue: ContexteSignalement["vue"], id: number, base?: SignalementLigne[]) {
  const lignes: SignalementLigne[] = base ?? [];
  const pers: Record<number, number | null> = { 1001: 1002, 1002: 1010, 1003: null };
  const depot: DepotSignalement = {
    async personne(i) { return i in pers ? { id: i, niveauClassification: "Employé N3", taux: 1, soldeRtt: 0, actif: true, idManager: pers[i], prenom: "P", nom: `N${i}` } : null; },
    async mes(i) { return lignes.filter((l) => l.idCollaborateur === i); },
    async creer(a) { if (lignes.filter((l) => l.idCollaborateur === a.id).length >= 5) return { ok: false, code: "limite" }; lignes.push({ id: `s${lignes.length}`, idCollaborateur: a.id, nature: a.nature, message: a.message, statut: "nouveau", creeLe: "2027-01-13T08:00:00Z" }); return { ok: true }; },
    async signalement(i) { return lignes.find((l) => l.id === i) ?? null; },
    async recus(m) { return lignes.filter((l) => pers[l.idCollaborateur] === m).map((l) => ({ ...l, prenom: "P", nom: "N" })); },
    async prendreEnCompte(a) { const l = lignes.find((x) => x.id === a.id)!; if (l.statut !== "nouveau") return { ok: false, code: "deja_traite" }; l.statut = "pris_en_compte"; return { ok: true }; },
  };
  const ctx = (p: string, v: ContexteSignalement["vue"], i: number): ContexteSignalement => ({ moi: { id: i, profil: p, prenom: "A", nom: "B" }, vue: v, dateRef: "2027-01-13", depot });
  return { c: ctx(profil, vue, id), ctx, lignes };
}

describe("RG-GTA-214 à 217 : signalements", () => {
  it("le collaborateur signale et retrouve son signalement", async () => {
    const { c } = fabrique("COLLABORATEUR", "collaborateur", 1001);
    expect(await creerSignalement(c, "charge", " Trop de dossiers ")).toEqual({ statut: "ok" });
    const m = await mesSignalements(c);
    expect(m.lignes).toHaveLength(1);
    expect(m.lignes[0].message).toBe("Trop de dossiers");
  });
  it("nature inconnue refusée ; message de plus de 500 caractères refusé ; limite de 5 par jour", async () => {
    const { c } = fabrique("COLLABORATEUR", "collaborateur", 1001);
    expect(await creerSignalement(c, "autre", "x")).toEqual({ statut: "refuse" });
    expect(await creerSignalement(c, "repos", "x".repeat(501))).toMatchObject({ statut: "echec" });
    for (let i = 0; i < 5; i++) await creerSignalement(c, "repos", null);
    expect(await creerSignalement(c, "repos", null)).toMatchObject({ statut: "echec" });
  });
  it("seuls le manager direct (vue manager) et le RH (sans manager, vue RH) lisent et prennent en compte", async () => {
    const f = fabrique("COLLABORATEUR", "collaborateur", 1001);
    await creerSignalement(f.c, "deconnexion", "Mails le soir");
    const id = f.lignes[0].id;
    expect(await signalementsRecus(f.ctx("COLLABORATEUR", "collaborateur", 1005))).toEqual({ statut: "refuse" });
    expect((await signalementsRecus(f.ctx("MANAGER", "manager", 1050)) as { lignes: unknown[] }).lignes).toHaveLength(0);
    expect(await prendreEnCompte(f.ctx("MANAGER", "manager", 1050), id)).toEqual({ statut: "refuse" });
    expect(await prendreEnCompte(f.ctx("RH_ADMIN", "rh", 1000), id)).toEqual({ statut: "refuse" });
    expect(await prendreEnCompte(f.ctx("COLLABORATEUR", "collaborateur", 1001), id)).toEqual({ statut: "refuse" });
    const m = f.ctx("MANAGER", "manager", 1002);
    expect((await signalementsRecus(m) as { lignes: unknown[] }).lignes).toHaveLength(1);
    expect(await prendreEnCompte(m, id)).toEqual({ statut: "ok" });
    expect(await prendreEnCompte(m, id)).toMatchObject({ statut: "echec" });
  });
  it("sans manager : RH en vue RH", async () => {
    const f = fabrique("COLLABORATEUR", "collaborateur", 1003);
    await creerSignalement(f.c, "charge", null);
    expect(await prendreEnCompte(f.ctx("RH_ADMIN", "rh", 1000), f.lignes[0].id)).toEqual({ statut: "ok" });
  });
  it("jamais ses propres signalements dans la liste reçue ; pas de formulaire dans les vues manager et RH (RG-GTA-221)", async () => {
    const f = fabrique("MANAGER", "collaborateur", 1002);
    await creerSignalement(f.c, "repos", null);
    const m = f.ctx("MANAGER", "manager", 1002);
    expect((await signalementsRecus(m) as { lignes: unknown[] }).lignes).toHaveLength(0);
    expect(await prendreEnCompte(m, f.lignes[0].id)).toEqual({ statut: "refuse" });
    expect(await creerSignalement(m, "repos", null)).toEqual({ statut: "refuse" });
    expect(await creerSignalement(f.ctx("RH_ADMIN", "rh", 1000), "repos", null)).toEqual({ statut: "refuse" });
  });
});

describe("fonctions SQL st_creer et st_prendre_en_compte", () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth; create table auth.users (id uuid primary key default gen_random_uuid());
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;`);
    const dossier = path.resolve(__dirname, "..", "supabase", "migrations");
    for (const fi of readdirSync(dossier).sort()) await db.exec(readFileSync(path.join(dossier, fi), "utf8"));
  }, 120_000);
  afterAll(async () => { await db.close(); });
  const r = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;
  it("création, nature refusée, prise en compte unique, limite de 5 par jour", async () => {
    expect(await r("select st_creer(1001,'zzz',null) as r")).toMatchObject({ ok: false, code: "nature" });
    const c = await r("select st_creer(1001,'charge','Trop') as r");
    expect(c.ok).toBe(true);
    expect(await r("select st_prendre_en_compte($1::uuid,1002) as r", [c.id])).toMatchObject({ ok: true });
    expect(await r("select st_prendre_en_compte($1::uuid,1002) as r", [c.id])).toMatchObject({ ok: false, code: "deja_traite" });
    for (let i = 0; i < 4; i++) await r("select st_creer(1001,'repos',null) as r");
    expect(await r("select st_creer(1001,'repos',null) as r")).toMatchObject({ ok: false, code: "limite" });
  });
});
