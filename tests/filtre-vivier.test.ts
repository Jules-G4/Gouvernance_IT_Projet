// @vitest-environment node
/**
 * Recherche dans le vivier (RG-FIL-12, 16, 17 ; CT-FIL-04, 06, 16, 17, 22) sur la vraie base PGlite : mots par débuts de mot, tris nom et date d'entrée,
 * refus identiques hors RH en vue RH, mots sensibles à l'entrée et à la réactivation, limite de 30 recherches par minute.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, carteRefusee, ctxRec, nb, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { ajouterAuVivier, listeVivier, reactiverVersOffre } from "@/lib/recrutement/vivier";

let db: PGlite;
let stock: ReturnType<typeof brancherClient>;
let offre: string;
const JOUR = "2026-12-18";
const RH = ctxRec(1091, "RH_ADMIN", "rh", JOUR);
const SANS_DROIT: [string, ReturnType<typeof ctxRec>][] = [
  ["RH en vue manager", ctxRec(1091, "RH_ADMIN", "manager", JOUR)],
  ["RH en vue collaborateur", ctxRec(1091, "RH_ADMIN", "collaborateur", JOUR)],
  ["manager 1002 (rattaché à l'offre d'origine)", ctxRec(1002, "MANAGER", "manager", JOUR)],
  ["collaborateur 1004", ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR)],
];
const SAISIE = { accord: true, mode: "email" };

beforeAll(async () => {
  db = await baseEntretiens();
  stock = brancherClient(db);
  offre = await offrePubliee(db);
  // Karim BENALI (SIRH, Recrutement, étiquette Comptabilité) et Léa MARCHAND (SIRH, Paie, Recrutement, Excel, étiquette RH), entrés à deux dates différentes
  const karim = await carteRefusee(db, stock, offre, { nom: "BENALI", prenom: "Karim", email: "karim@example.org" });
  const lea = await carteRefusee(db, stock, offre, { nom: "MARCHAND", prenom: "Léa", email: "lea@example.org" });
  await db.query("update candidatures set competences=array['SIRH','Paie','Recrutement','Excel'] where id=$1", [lea]);
  expect((await ajouterAuVivier(RH, karim, { ...SAISIE, etiquettes: ["COMPTA", "EMPLOYE"] })).statut).toBe("ok");
  expect((await ajouterAuVivier(RH, lea, { ...SAISIE, etiquettes: ["RH", "CADRE"] })).statut).toBe("ok");
  await db.query("update vivier_fiches set date_entree = date_entree - 5 where nom='MARCHAND'");
}, 90000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });

const noms = async (f: Record<string, unknown>) => { const r = await listeVivier(RH, f); return r.statut === "ok" ? r.vivier.lignes.map((l) => l.nom) : r; };

describe("RG-FIL-12 : mots, étiquette, offre d'origine, tris (CT-FIL-13)", () => {
  it("« sirh excel » : Léa seule ; l'étiquette COMPTA et le mot « sirh » : Karim seul ; « excel » puis effacement : les 2, BENALI puis MARCHAND", async () => {
    expect(await noms({ mots: ["sirh", "excel"] })).toEqual(["MARCHAND"]);
    expect(await noms({ etiquettes: ["COMPTA"], mots: ["sirh"] })).toEqual(["BENALI"]);
    expect(await noms({ mots: ["excel"] })).toEqual(["MARCHAND"]);
    expect(await noms({})).toEqual(["BENALI", "MARCHAND"]);
  });
  it("« paie » comme mot trouve Léa (compétence), indépendamment des étiquettes (les étiquettes ne sont pas cherchées par la barre)", async () => {
    expect(await noms({ mots: ["paie"] })).toEqual(["MARCHAND"]);
    expect(await noms({ mots: ["comptabilite"] })).toEqual([]);
    expect(await noms({ mots: ["compta"] })).toEqual([]);
  });
  it("ANO-VIV-01 : « Excel » trouve « Microsoft Excel » dans la fiche vivier", async () => {
    await db.query("update vivier_fiches set competences=array['Microsoft Excel','Paie'] where nom='BENALI'");
    try {
      expect(await noms({ mots: ["excel"] })).toEqual(["BENALI", "MARCHAND"]);
    } finally {
      await db.query("update vivier_fiches set competences=array['SIRH','Recrutement'] where nom='BENALI'");
    }
  });
  it("tris : nom (défaut) ou date d'entrée croissante / décroissante ; mêmes résultats ; aucun score", async () => {
    expect(await noms({ tri: "nom" })).toEqual(["BENALI", "MARCHAND"]);
    expect(await noms({ tri: "entree_asc" })).toEqual(["MARCHAND", "BENALI"]);
    expect(await noms({ tri: "entree_desc" })).toEqual(["BENALI", "MARCHAND"]);
    expect(await noms({ tri: "pertinence" })).toMatchObject({ statut: "echec", code: "FIL_CRITERE" });
    expect(JSON.stringify(await listeVivier(RH, { mots: ["sirh"] }))).not.toMatch(/score|pertinence|pourcent|rang|@|06 00/i);
  });
  it("offre d'origine : une offre existante filtre ; un identifiant invalide est refusé", async () => {
    expect(await noms({ offres: [offre] })).toEqual(["BENALI", "MARCHAND"]);
    expect(await noms({ offres: ["99999999-9999-4999-8999-999999999999"] })).toEqual([]);
    expect(await noms({ offres: ["pas-un-id"] })).toMatchObject({ statut: "echec", code: "FIL_CRITERE" });
  });
  it("les compteurs « N sur M » : le total des fiches actives reste celui du vivier entier", async () => {
    const r = await listeVivier(RH, { mots: ["sirh", "excel"] });
    expect(r.statut === "ok" && [r.vivier.lignes.length, r.vivier.total]).toEqual([1, 2]);
  });
});

describe("RG-FIL-12 point 4 : le vivier reste réservé au RH en vue RH (CT-FIL-04, 06)", () => {
  for (const [nom, c] of SANS_DROIT) {
    it(`${nom} : refus identique, aucune donnée, avec et sans mot`, async () => {
      expect(await listeVivier(c, {})).toEqual({ statut: "refuse" });
      const r = await listeVivier(c, { mots: ["sirh"] });
      expect(r).toEqual({ statut: "refuse" });
      expect(JSON.stringify(r)).not.toMatch(/BENALI|MARCHAND/);
    });
  }
});

describe("RG-FIL-16 : mots sensibles dans le vivier", () => {
  it("la recherche refuse « handicap », « enceinte », « syndicat », « paie handicap » (aucune donnée) ; le journal du vivier ne reçoit que le code", async () => {
    const avant = Number((await q(db, "select coalesce(max(id),0) n from journal_vivier"))[0].n);
    for (const m of [["handicap"], ["enceinte"], ["syndicat"], ["paie", "handicap"]]) {
      expect(await listeVivier(RH, { mots: m })).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE", message: "Ce libellé ne semble pas être une compétence professionnelle." });
    }
    const j = await q(db, "select evenement, detail from journal_vivier where id > $1", [avant]);
    expect(j.length).toBeGreaterThan(0);
    expect(j.every((x) => x.evenement === "acces_refuse" && x.detail === "mot_exclu:recherche")).toBe(true);
  });
  it("entrée au vivier : une compétence sensible déjà en base (copie de test) refuse l'ajout ; la carte reste inchangée", async () => {
    const carte = await carteRefusee(db, stock, offre, { nom: "ANCIEN", prenom: "Cas", email: "ancien@example.org" });
    await db.query("update candidatures set competences=array['SIRH','Maladie'] where id=$1", [carte]);
    const avant = await nb(db, "select count(*) n from vivier_fiches");
    expect(await ajouterAuVivier(RH, carte, { ...SAISIE, etiquettes: ["RH", "EMPLOYE"] })).toMatchObject({
      statut: "echec", code: "FIL_A_REFORMULER", message: "Une compétence de cette candidature doit être reformulée avant l'entrée au vivier.",
    });
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(avant);
    expect((await q(db, "select competences from candidatures where id=$1", [carte]))[0].competences).toEqual(["SIRH", "Maladie"]); // rien supprimé en silence
  });
  it("réactivation : une fiche dont un libellé sensible existait avant la règle ne peut pas être proposée à une offre", async () => {
    const fiche = (await q(db, "select id from vivier_fiches where nom='BENALI'"))[0].id as string;
    await db.query("update vivier_fiches set competences=array['SIRH','Syndicat CGT'] where id=$1", [fiche]);
    try {
      expect(await reactiverVersOffre(RH, fiche, { offreId: offre, interetConfirme: true })).toMatchObject({
        statut: "echec", code: "FIL_MOT_SENSIBLE", message: "Ce libellé ne semble pas être une compétence professionnelle. Vérifie la compétence n° 2.",
      });
    } finally {
      await db.query("update vivier_fiches set competences=array['SIRH','Recrutement'] where id=$1", [fiche]);
    }
  });
});

describe("RG-FIL-17 : la limite de 30 recherches par minute vaut aussi pour le vivier", () => {
  it("31e recherche refusée ; un collaborateur qui appelle directement est compté et refusé", async () => {
    for (let i = 0; i < 30; i++) expect((await listeVivier(RH, { mots: ["sirh"] })).statut).toBe("ok");
    expect(await listeVivier(RH, { mots: ["sirh"] })).toMatchObject({ statut: "echec", code: "FIL_DEBIT" });
    await db.query("delete from limites_debit");
    const c = ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR);
    for (let i = 0; i < 30; i++) expect(await listeVivier(c, {})).toEqual({ statut: "refuse" });
    expect(await listeVivier(c, {})).toMatchObject({ statut: "echec", code: "FIL_DEBIT" });
  });
});

describe("CT-FIL-22 : fiche expirée (en dernier : la lecture purge au passage)", () => {
  it("CT-FIL-22 : une fiche expirée n'est pas cherchable", async () => {
    const r = await listeVivier(ctxRec(1091, "RH_ADMIN", "rh", "2028-12-19"), { mots: ["sirh"] });
    expect(r.statut === "ok" && r.vivier.lignes.length).toBe(0);
  });
});
