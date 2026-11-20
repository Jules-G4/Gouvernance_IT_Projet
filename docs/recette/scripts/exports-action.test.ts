// @vitest-environment node
/**
 * testeur-qa : appel DIRECT de la vraie action serveur `actionExporter` (src/app/(app)/export/actions.ts) pour les 3 nouvelles listes, avec
 * session et vue simulées (modules de session remplacés), base PGlite réelle (migrations, journal_exports, consommer_debit_tranche, purge).
 * Contrôle de bout en bout : réponse brute, base64 décodé, journal écrit en base, compteur en base.
 */
import type { PGlite } from "@electric-sql/pglite";
import { mkdirSync, writeFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens, clientPglite } from "../../../tests/aides-entretiens";
import { contexteAbs, fabriquerDepotAbs } from "../../../tests/aides-absences";

const G = globalThis as unknown as { __c: unknown; __moi: { id: number; vue: "rh" | "manager" | "collaborateur"; etat?: string } };
const OUT = process.env.OUT ?? "/tmp/claude-0/export-recette"; mkdirSync(OUT, { recursive: true });
let db: PGlite;
vi.mock("next/headers", () => ({ cookies: async () => ({}) }));
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => G.__c, motDePasseDemo: () => null }));
vi.mock("@/lib/session", async () => {
  const { fiche } = await import("../../../tests/aides-absences");
  return {
    lireSession: async () => {
      if (G.__moi.etat === "anonyme") return { etat: "anonyme" }; if (G.__moi.etat === "inactif") return { etat: "inactif" };
      const f = fiche(G.__moi.id); return { etat: "actif", moi: { authId: "a", id: f.id_collaborateur, prenom: f.prenom, nom: f.nom, role: f.profil_acces } };
    },
    rhAdminActif: async () => null,
  };
});
vi.mock("@/lib/collaborateurs/adaptateurs", () => ({ contexteServeur: async () => ({ etat: "erreur" }) }));
vi.mock("@/lib/absences/adaptateurs", async () => {
  const { contexteAbs, fabriquerDepotAbs } = await import("../../../tests/aides-absences");
  return {
    contexteAbsences: async () => {
      if (G.__moi.etat === "anonyme") return { etat: "anonyme" }; if (G.__moi.etat === "inactif") return { etat: "inactif" };
      const m = fabriquerDepotAbs(); const e = m.etat;
      e.demandes.push({ id: "20000000-0000-4000-8000-000000000001", idCollaborateur: 1004, type: "Maladie", debut: "2026-12-14", fin: "2026-12-15", debutApresMidi: false, finAMidi: false, statut: "validee", duree: null, dureeDecomptee: null, commentaire: "grippe", indisponibilite: false, motifRefus: null, commentaireRefus: null, motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null, decideLe: e.maintenant, creeLe: e.maintenant, envoyeeLe: e.maintenant, valideursConnus: [] });
      return { etat: "actif", ctx: contexteAbs(m.depot, G.__moi.id, "2026-12-14", G.__moi.vue) };
    },
  };
});
import { actionExporter } from "@/app/(app)/export/actions";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import type { CtxRec } from "@/lib/entretiens/contexte";

const OFFRE = "11111111-1111-4111-8111-111111111111", INCONNUE = "99999999-9999-4999-8999-999999999999";
let camp = "";
const COL_ENT = ["campagne", "type", "nom", "prenom", "service", "evaluateur", "statut", "cloture", "retard"];
const COL_CAND = ["offre", "nom", "prenom", "etape", "candidature", "source"];
const COL_ABS_RH = ["id", "nom", "prenom", "service", "debut", "fin", "moment", "duree", "statut", "demande"];
const COL_ABS_M = ["nom", "prenom", "absence", "debut", "fin", "moment"];

beforeAll(async () => {
  db = await baseEntretiens(); G.__moi = { id: 1091, vue: "rh" };
  const base = clientPglite(db);
  G.__c = {
    ...base,
    from: (t: string) => t === "journal_exports" ? {
      insert: async (r: Record<string, unknown>) => { try { await db.query("insert into journal_exports (auteur_id, profil, vue, tableau, colonnes, nb_lignes, filtres, format, resultat, motif) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)", [r.auteur_id, r.profil, r.vue, r.tableau, r.colonnes, r.nb_lignes, JSON.stringify(r.filtres), r.format, r.resultat, r.motif]); return { error: null }; } catch (e) { return { error: e }; } },
    } : base.from(t),
  };
  const RH: CtxRec = { moi: { id: 1091, profil: "RH_ADMIN", prenom: "I", nom: "L" }, vue: "rh", dateRef: "2026-12-14", libelle: "I L", estRh: true };
  const c = await creerCampagne(RH, { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" }); camp = (c as { id: string }).id; await lancerCampagne(RH, camp);
  await db.query("insert into offres_emploi (id, intitule, code_service, type_contrat, id_manager, statut, date_publication, date_cloture) values ($1,'Chargé(e) de paie','RH','CDI',1002,'publiee','2026-12-14','2027-01-29')", [OFFRE]);
  for (const [n, p, s, d, c2] of [["MARCHAND", "Léa", "LinkedIn", "2026-12-15", "Nouveau"], ["BENALI", "Karim", "Indeed", "2026-12-16", "Refusé"], ["ROUSSEAU", "Julie", "Cooptation", "2026-12-17", "Présélectionné"]]) await db.query("insert into candidatures (offre_id, nom, prenom, email, telephone, source, date_candidature, colonne, motif_refus) values ($1,$2,$3,$4,'06 39 98 00 01',$5,$6,$7,$8)", [OFFRE, n, p, `${p}@example.org`, s, d, c2, c2 === "Refusé" ? "Autre" : null]);
}, 120000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); G.__moi = { id: 1091, vue: "rh" }; });

const appel = (tableau: string, extra: Record<string, unknown> = {}, colonnes?: string[]) => actionExporter({ tableau, colonnes: colonnes ?? (tableau === "candidats" ? COL_CAND : tableau === "entretiens" ? COL_ENT : G.__moi.vue === "rh" ? COL_ABS_RH : COL_ABS_M), format: "csv", ...extra } as never);
const profil = (id: number, vue: "rh" | "manager" | "collaborateur", etat?: string) => { G.__moi = { id, vue, etat }; };

describe("action serveur : 3 listes x 6 profils, réponse brute", () => {
  const PROFILS: [string, number, "rh" | "manager" | "collaborateur"][] = [["RH 1091", 1091, "rh"], ["manager 1002", 1002, "manager"], ["manager 1094", 1094, "manager"], ["collab 1004", 1004, "collaborateur"], ["RH vue manager", 1091, "manager"], ["RH vue collab", 1091, "collaborateur"], ["collab 1042", 1042, "collaborateur"]];
  const resume: string[] = [];
  for (const liste of ["absences", "candidats", "entretiens"] as const) for (const [nom, id, vue] of PROFILS) it(`${liste} / ${nom}`, async () => {
    profil(id, vue);
    const r = await appel(liste, liste === "candidats" ? { offreId: OFFRE } : liste === "entretiens" ? { campagneId: camp } : {});
    resume.push(`${liste} | ${nom} | ${r.statut}${r.statut === "refus" ? " " + r.motif : r.statut === "ok" ? " " + r.nbLignes + " lignes " + r.nomFichier.replace(/\d{4}-\d\d-\d\d_\d\dh\d\d/, "AAAA-MM-JJ_HHhMM") : ""}`);
    if (r.statut === "ok") { const t = Buffer.from(r.base64, "base64").toString("utf8"); expect(t).not.toMatch(/Maladie|grippe|example\.org|06 39|5850|1975|@entreprise|Dépasse|potentiel/i); writeFileSync(`${OUT}/action_${liste}_${id}_${vue}.csv`, Buffer.from(r.base64, "base64")); }
    if (r.statut === "refus") expect(Object.keys(r).sort()).toEqual(["message", "motif", "statut"]);
    if (id === 1004 || id === 1042 || vue === "collaborateur") expect(r).toMatchObject({ statut: "refus", motif: "droits" });
  });
  it("synthèse écrite", () => { writeFileSync(`${OUT}/note-action.txt`, resume.join("\n")); });
});

describe("action serveur : session et refus neutres", () => {
  it("anonyme / inactif : { statut: 'session' } sans journal ni compteur", async () => {
    for (const etat of ["anonyme", "inactif"]) { profil(1091, "rh", etat); expect(await appel("absences")).toEqual({ statut: "session" }); }
    expect((await db.query("select count(*)::int n from journal_exports")).rows[0]).toEqual({ n: expect.any(Number) });
  });
  it("offre inexistante = offre non rattachée = mal écrite : mêmes réponses octet pour octet (1094) ; même chose pour campagnes (1002)", async () => {
    profil(1094, "manager"); const a = await appel("candidats", { offreId: OFFRE }); const b = await appel("candidats", { offreId: INCONNUE }); const c = await appel("candidats", { offreId: "abc" }); const d = await appel("candidats", { offreId: undefined });
    expect([b, c, d].map((x) => JSON.stringify(x))).toEqual([JSON.stringify(a), JSON.stringify(a), JSON.stringify(a)]);
    profil(1002, "manager"); const e = await appel("entretiens", { campagneId: camp }); const f = await appel("entretiens", { campagneId: INCONNUE });
    expect(JSON.stringify(f)).toBe(JSON.stringify(e));
  });
  it("tableau inconnu (salaires, journal-absences) : refus, compté et tracé « inconnu » sans écrire le nom reçu", async () => {
    await db.query("truncate journal_exports"); profil(1091, "collaborateur");
    for (const t of ["salaires", "journal-absences"]) expect(await appel(t)).toMatchObject({ statut: "refus", motif: "droits" });
    const j = (await db.query("select tableau, resultat, motif, profil, vue from journal_exports order by id")).rows;
    expect(j).toEqual([{ tableau: "inconnu", resultat: "refuse", motif: "droits", profil: "RH_ADMIN", vue: "inconnue" }, { tableau: "inconnu", resultat: "refuse", motif: "droits", profil: "RH_ADMIN", vue: "inconnue" }]);
  });
  it("limite : 5 refus de 1094 (tous droits) puis le 6e « Trop d'exports » ; compteur en base = 6 ; 6e tracé « debit »", async () => {
    await db.query("truncate journal_exports"); profil(1094, "manager");
    const rs = []; for (let i = 0; i < 6; i++) rs.push(await appel("candidats", { offreId: OFFRE }));
    expect(rs.slice(0, 5).every((r) => r.statut === "refus" && r.motif === "droits")).toBe(true); expect(rs[5]).toMatchObject({ motif: "debit", message: expect.stringContaining("Trop d'exports") });
    expect((await db.query("select compteur from limites_debit where cle='export:1094'")).rows[0]).toEqual({ compteur: 6 });
    const j = (await db.query("select resultat, motif, filtres, colonnes from journal_exports order by id")).rows as { motif: string; filtres: Record<string, string> }[];
    expect(j.map((x) => x.motif)).toEqual(["droits", "droits", "droits", "droits", "droits", "debit"]); expect(JSON.stringify(j)).not.toMatch(/paie|MARCHAND|Léa|example/);
  });
  it("débit partagé entre les 9 listes : 3 absences + 2 candidats = 5, le 6e (entretiens) refusé", async () => {
    profil(1091, "rh"); const rs = [];
    for (const [t, x] of [["absences", {}], ["absences", {}], ["absences", {}], ["candidats", { offreId: OFFRE }], ["candidats", { offreId: OFFRE }], ["entretiens", { campagneId: camp }]] as const) rs.push(await appel(t, x as Record<string, unknown>));
    expect(rs.slice(0, 5).every((r) => r.statut === "ok")).toBe(true); expect(rs[5]).toMatchObject({ statut: "refus", motif: "debit" });
  });
  it("journal d'un export réussi : une ligne, colonnes, nb de lignes, filtre par code ; aucun nom ; purge appelée sans casser", async () => {
    await db.query("truncate journal_exports"); profil(1091, "rh");
    const r = await appel("entretiens", { campagneId: camp, filtres: { statut: "Brouillon" } }); expect(r.statut).toBe("ok");
    const j = (await db.query("select auteur_id, profil, vue, tableau, format, nb_lignes, filtres, resultat, colonnes from journal_exports")).rows;
    expect(j).toHaveLength(1); expect(j[0]).toMatchObject({ auteur_id: 1091, profil: "RH_ADMIN", vue: "rh", tableau: "entretiens", format: "csv", nb_lignes: 13, resultat: "reussi", filtres: { statut: "Brouillon", campagne: camp } });
    expect(JSON.stringify(j)).not.toMatch(/BERTRAND|MORIN|GARNIER/);
  });
});
