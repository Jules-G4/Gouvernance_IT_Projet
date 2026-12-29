/**
 * Feuille de temps hebdomadaire : règles pures (RG-GTA-208, 209, 210), services avec dépôt simulé (RG-GTA-211, 212, 213) et fonctions SQL sur base embarquée.
 */
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { controlerJours, joursDeSemaine, lundiDe, natureDuJour, semaineDeclarable, totauxSemaine, type JourContexte } from "@/lib/temps-travail/feuille";
import { regimeParDefaut } from "@/lib/temps-travail/regles";
import { deciderFeuille, enregistrerMaFeuille, feuillesAValider, lireMaFeuille, type ContexteFeuille, type DepotFeuille, type FeuilleLigne } from "@/lib/temps-travail/feuille-services";

const SEMAINE = "2027-01-11"; // lundi, aucun férié dans la semaine
const AUJ = "2027-01-13";
const horaire = () => { const d = regimeParDefaut("Employé N3", 1); return { regime: d.regime, heuresHebdo: d.heuresHebdo, plages: d.plages, joursForfait: null, accordCollectif: false, conventionIndividuelle: false, parDefaut: true }; };
const forfait = () => ({ ...horaire(), regime: "forfait_jours" as const, heuresHebdo: null, plages: null });
const ctxJours = (r = horaire(), conges: string[] = []): JourContexte[] => joursDeSemaine(SEMAINE).map((j) => ({ jour: j, nature: natureDuJour(j, new Set(conges)), regime: r }));
const toutConforme = Object.fromEntries(joursDeSemaine(SEMAINE).map((j) => [j, { conforme: true }]));

describe("RG-GTA-208 à 210 : règles pures", () => {
  it("lundi de la semaine, cinq jours ouvrés", () => {
    expect(lundiDe("2027-01-14")).toBe(SEMAINE);
    expect(joursDeSemaine(SEMAINE)).toHaveLength(5);
  });
  it("tout conforme au planning : réalisé = prévu = 35 h", () => {
    const r = controlerJours(toutConforme, ctxJours());
    expect(r.ok).toBe(true);
    if (r.ok) expect(totauxSemaine(r.jours)).toMatchObject({ prevuHeures: 35, realiseHeures: 35 });
  });
  it("une journée corrigée : l'écart n'est pas une heure supplémentaire, le prévu reste figé", () => {
    const r = controlerJours({ ...toutConforme, "2027-01-12": { conforme: false, declare: [["09:00", "12:30"], ["14:00", "19:00"]] } }, ctxJours());
    expect(r.ok).toBe(true);
    if (r.ok) expect(totauxSemaine(r.jours)).toMatchObject({ prevuHeures: 35, realiseHeures: 36.5 });
  });
  it("un congé validé s'affiche Congé et ne compte pas comme temps travaillé", () => {
    const r = controlerJours({ ...toutConforme }, ctxJours(horaire(), ["2027-01-13"]));
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.jours["2027-01-13"]).toEqual({ nature: "conge" }); expect(totauxSemaine(r.jours).realiseHeures).toBe(28); }
  });
  it("forfait jours : journées et demi-journées, jamais d'heures", () => {
    const r = controlerJours({ ...toutConforme, "2027-01-15": { conforme: false, declare: "demi" } }, ctxJours(forfait()));
    expect(r.ok).toBe(true);
    if (r.ok) expect(totauxSemaine(r.jours)).toMatchObject({ prevuJours: 5, realiseJours: 4.5, prevuHeures: 0 });
    expect(controlerJours({ ...toutConforme, "2027-01-15": { conforme: false, declare: [["09:00", "10:00"]] } }, ctxJours(forfait())).ok).toBe(false);
  });
  it("plage invalide et jour manquant refusés", () => {
    expect(controlerJours({ ...toutConforme, "2027-01-12": { conforme: false, declare: [["12:00", "09:00"]] } }, ctxJours()).ok).toBe(false);
    expect(controlerJours({}, ctxJours()).ok).toBe(false);
  });
  it("semaine déclarable : lundi, pas dans le futur, 8 semaines au plus", () => {
    expect(semaineDeclarable(SEMAINE, AUJ)).toBe(true);
    expect(semaineDeclarable("2027-01-18", AUJ)).toBe(false);
    expect(semaineDeclarable("2027-01-12", AUJ)).toBe(false);
    expect(semaineDeclarable("2026-11-09", AUJ)).toBe(false);
  });
});

function fabrique(profil: string, vue: ContexteFeuille["vue"], id: number, conges: string[] = []) {
  const feuilles = new Map<string, FeuilleLigne>();
  const personnes: Record<number, { idManager: number | null }> = { 1001: { idManager: 1002 }, 1002: { idManager: 1010 }, 1003: { idManager: null } };
  const depot: DepotFeuille = {
    async personne(i) { const p = personnes[i]; return p ? { id: i, niveauClassification: "Employé N3", taux: 1, soldeRtt: 0, actif: true, idManager: p.idManager, prenom: "P", nom: `N${i}` } : null; },
    async historique() { return []; },
    async joursDeConge() { return conges as never; },
    async feuille(i, s) { return feuilles.get(`${i}|${s}`) ?? null; },
    async feuillePar(fid) { return [...feuilles.values()].find((f) => f.id === fid) ?? null; },
    async enregistrer(a) {
      const k = `${a.id}|${a.semaine}`; const e = feuilles.get(k);
      if (e && (e.statut === "envoyee" || e.statut === "validee")) return { ok: false, code: "verrouillee" };
      feuilles.set(k, { id: e?.id ?? `f-${k}`, idCollaborateur: a.id, semaine: a.semaine, statut: a.envoyer ? "envoyee" : "brouillon", jours: a.jours, envoyeeLe: a.envoyer ? "2027-01-13T08:00:00Z" : null, motif: null });
      return { ok: true, statut: a.envoyer ? "envoyee" : "brouillon" };
    },
    async aValider(m) { return [...feuilles.values()].filter((f) => f.statut === "envoyee" && personnes[f.idCollaborateur]?.idManager === m).map((f) => ({ ...f, prenom: "P", nom: "N" })); },
    async decider(a) { const f = [...feuilles.values()].find((x) => x.id === a.id)!; if (f.statut !== "envoyee") return { ok: false, code: "deja_traitee" }; f.statut = a.action === "valider" ? "validee" : "a_corriger"; f.motif = a.motif; return { ok: true }; },
  };
  const c: ContexteFeuille = { moi: { id, profil, prenom: "A", nom: "B" }, vue, dateRef: AUJ, depot };
  return { c, feuilles, avec: (p: string, v: ContexteFeuille["vue"], i: number): ContexteFeuille => ({ ...c, moi: { ...c.moi, id: i, profil: p }, vue: v }) };
}

describe("RG-GTA-211 à 213 : services", () => {
  it("collaborateur : lit sa semaine, envoie, puis la feuille n'est plus modifiable", async () => {
    const { c } = fabrique("COLLABORATEUR", "collaborateur", 1001);
    const v = await lireMaFeuille(c, SEMAINE);
    expect(v).toMatchObject({ statut: "vierge", modifiable: true });
    expect(await enregistrerMaFeuille(c, SEMAINE, toutConforme, true)).toEqual({ statut: "ok", etat: "envoyee" });
    expect(await lireMaFeuille(c, SEMAINE)).toMatchObject({ statut: "envoyee", modifiable: false });
    expect(await enregistrerMaFeuille(c, SEMAINE, toutConforme, true)).toMatchObject({ statut: "echec" });
  });
  it("double clic sur Envoyer : une seule feuille, la seconde est refusée", async () => {
    const { c, feuilles } = fabrique("COLLABORATEUR", "collaborateur", 1001);
    await enregistrerMaFeuille(c, SEMAINE, toutConforme, true);
    expect((await enregistrerMaFeuille(c, SEMAINE, toutConforme, true)).statut).toBe("echec");
    expect(feuilles.size).toBe(1);
  });
  it("semaine future ou non lundi : refus neutre", async () => {
    const { c } = fabrique("COLLABORATEUR", "collaborateur", 1001);
    // RG-GTA-220 : la semaine suivante se consulte (prévu seulement, non modifiable) ; au-delà de 4 semaines : refus ; jamais d'écriture dans le futur
    expect(await lireMaFeuille(c, "2027-01-18")).toMatchObject({ aVenir: true, modifiable: false });
    expect(await lireMaFeuille(c, "2027-03-01")).toEqual({ statut: "refuse" });
    expect(await enregistrerMaFeuille(c, "2027-01-18", toutConforme, false)).toEqual({ statut: "refuse" });
    expect(await enregistrerMaFeuille(c, "2027-01-12", toutConforme, false)).toEqual({ statut: "refuse" });
  });
  it("le manager direct voit la feuille envoyée, la valide ; un autre manager ou un collaborateur est refusé", async () => {
    const f = fabrique("COLLABORATEUR", "collaborateur", 1001);
    await enregistrerMaFeuille(f.c, SEMAINE, toutConforme, true);
    const id = [...f.feuilles.values()][0].id;
    expect(await feuillesAValider(f.avec("COLLABORATEUR", "collaborateur", 1001))).toEqual({ statut: "refuse" });
    expect(await deciderFeuille(f.avec("COLLABORATEUR", "collaborateur", 1005), id, "valider", null)).toEqual({ statut: "refuse" });
    expect(await deciderFeuille(f.avec("MANAGER", "manager", 1050), id, "valider", null)).toEqual({ statut: "refuse" });
    const m = f.avec("MANAGER", "manager", 1002);
    const l = await feuillesAValider(m);
    expect(l.statut === "ok" && l.feuilles).toHaveLength(1);
    expect(await deciderFeuille(m, id, "valider", null)).toEqual({ statut: "ok", action: "valider" });
    expect(await deciderFeuille(m, id, "valider", null)).toMatchObject({ statut: "echec" });
  });
  it("renvoi à corriger : motif obligatoire ; la personne peut ensuite corriger et renvoyer", async () => {
    const f = fabrique("COLLABORATEUR", "collaborateur", 1001);
    await enregistrerMaFeuille(f.c, SEMAINE, toutConforme, true);
    const id = [...f.feuilles.values()][0].id;
    const m = f.avec("MANAGER", "manager", 1002);
    expect(await deciderFeuille(m, id, "refuser", "  ")).toMatchObject({ statut: "echec" });
    expect(await deciderFeuille(m, id, "refuser", "Jeudi à revoir")).toEqual({ statut: "ok", action: "refuser" });
    f.feuilles.get(`1001|${SEMAINE}`)!.statut = "a_corriger";
    expect(await lireMaFeuille(f.c, SEMAINE)).toMatchObject({ statut: "a_corriger", modifiable: true, motif: "Jeudi à revoir" });
  });
  it("jamais pour sa propre feuille, même en vue manager ; ni formulaire ni feuille dans les vues manager et RH (RG-GTA-221)", async () => {
    const f = fabrique("MANAGER", "collaborateur", 1002);
    await enregistrerMaFeuille(f.c, SEMAINE, toutConforme, true);
    const id = [...f.feuilles.values()][0].id;
    expect(await deciderFeuille(f.avec("MANAGER", "manager", 1002), id, "valider", null)).toEqual({ statut: "refuse" });
    expect(await lireMaFeuille(f.avec("MANAGER", "manager", 1002), SEMAINE)).toEqual({ statut: "refuse" });
    expect(await enregistrerMaFeuille(f.avec("RH_ADMIN", "rh", 1000), SEMAINE, toutConforme, false)).toEqual({ statut: "refuse" });
  });
  it("RH en vue RH : seulement les personnes sans manager", async () => {
    const f = fabrique("COLLABORATEUR", "collaborateur", 1003);
    await enregistrerMaFeuille(f.c, SEMAINE, toutConforme, true);
    const id = [...f.feuilles.values()][0].id;
    expect(await deciderFeuille(f.avec("RH_ADMIN", "rh", 1000), id, "valider", null)).toEqual({ statut: "ok", action: "valider" });
    const g = fabrique("COLLABORATEUR", "collaborateur", 1001);
    await enregistrerMaFeuille(g.c, SEMAINE, toutConforme, true);
    expect(await deciderFeuille(g.avec("RH_ADMIN", "rh", 1000), [...g.feuilles.values()][0].id, "valider", null)).toEqual({ statut: "refuse" });
  });
});

describe("fonctions SQL ft_enregistrer et ft_decider", () => {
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
  const r = async (sql: string, p: unknown[]) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;

  it("brouillon, envoi, verrouillage, décision unique, motif obligatoire au renvoi", async () => {
    expect(await r("select ft_enregistrer(1001,$1,'{}'::jsonb,false) as r", [SEMAINE])).toMatchObject({ ok: true, statut: "brouillon" });
    const e = await r("select ft_enregistrer(1001,$1,'{}'::jsonb,true) as r", [SEMAINE]);
    expect(e).toMatchObject({ ok: true, statut: "envoyee" });
    expect(await r("select ft_enregistrer(1001,$1,'{}'::jsonb,true) as r", [SEMAINE])).toMatchObject({ ok: false, code: "verrouillee" });
    expect(await r("select ft_decider($1::uuid,1002,'refuser',null) as r", [e.id])).toMatchObject({ ok: false, code: "motif" });
    expect(await r("select ft_decider($1::uuid,1002,'refuser','À revoir') as r", [e.id])).toMatchObject({ ok: true, statut: "a_corriger" });
    expect(await r("select ft_decider($1::uuid,1002,'valider',null) as r", [e.id])).toMatchObject({ ok: false, code: "deja_traitee" });
    expect(await r("select ft_enregistrer(1001,$1,'{}'::jsonb,true) as r", [SEMAINE])).toMatchObject({ ok: true, statut: "envoyee" });
    expect(await r("select ft_decider($1::uuid,1002,'valider',null) as r", [e.id])).toMatchObject({ ok: true, statut: "validee" });
  });
  it("une date qui n'est pas un lundi est refusée", async () => {
    expect(await r("select ft_enregistrer(1001,'2027-01-12','{}'::jsonb,false) as r", [])).toMatchObject({ ok: false, code: "semaine" });
  });
});
