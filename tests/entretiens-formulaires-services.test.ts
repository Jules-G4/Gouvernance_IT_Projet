// @vitest-environment node
/**
 * E-01a, RG-ENT-33 à 38 : services des modèles de formulaire. Droits (RH en vue RH seulement, appel direct), refus identique à « inexistant »,
 * modèle utilisé non modifiable, lancement avec attribution, objectifs types visibles de l'évaluateur seulement. Données fictives.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne, listeCampagnes } from "@/lib/entretiens/campagnes";
import { ficheEntretien } from "@/lib/entretiens/entretien";
import { basculerModele, dupliquerModele, enregistrerModele, listeModeles, ouvrirModele } from "@/lib/entretiens/formulaires";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" } as CtxRec);
const RH = ctx(1091, "RH_ADMIN", "rh");
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

beforeAll(async () => { db = await baseEntretiens(); (globalThis as unknown as { __client: unknown }).__client = clientPglite(db); }, 60000);
afterAll(async () => { await db.close(); });

const REFUS = { statut: "refuse" };
const saisie = (nom: string) => ({ nom, famille: "COMPTA", type: "annuel", competences: ["Lettrage"], objectifs: [{ intitule: "Clôture en J+5", indicateur: "Jours" }] });

describe("Droits (RG-ENT-38, CT-ENT-36 à 40)", () => {
  it("manager, collaborateur, RH en vue Manager ou Collaborateur : refus identique pour chaque action, rien n'est créé", async () => {
    const id = (await q("select id from modeles_formulaire limit 1"))[0].id as string;
    for (const c of [ctx(1002, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "manager"), ctx(1091, "RH_ADMIN", "collaborateur")]) {
      expect(await listeModeles(c)).toEqual(REFUS);
      expect(await ouvrirModele(c, id)).toEqual(REFUS);
      expect(await enregistrerModele(c, null, saisie("Intrus"))).toEqual(REFUS);
      expect(await dupliquerModele(c, id)).toEqual(REFUS);
      expect(await basculerModele(c, id, false)).toEqual(REFUS);
    }
    expect(await q("select 1 from modeles_formulaire where nom = 'Intrus'")).toEqual([]);
  });
  it("modèle inexistant ou identifiant mal formé : même refus que pour un manager", async () => {
    expect(await ouvrirModele(RH, "00000000-0000-4000-8000-0000000000ff")).toEqual(REFUS);
    expect(await ouvrirModele(RH, "pas-un-id")).toEqual(REFUS);
    expect(await dupliquerModele(RH, "pas-un-id")).toEqual(REFUS);
  });
  it("les refus sont tracés (journal des accès refusés)", async () => {
    expect(Number((await q("select count(*)::int n from journal_entretiens where evenement = 'acces_refuse'"))[0].n)).toBeGreaterThan(0);
  });
});

describe("Usage par le RH (RG-ENT-33, 34)", () => {
  it("liste des 10 modèles de départ, ouverture, création, validation de format", async () => {
    const l = await listeModeles(RH);
    expect(l.statut === "ok" && l.modeles.length).toBeGreaterThanOrEqual(10);
    const c = await enregistrerModele(RH, null, saisie("Comptabilité fournisseurs"));
    expect(c.statut).toBe("ok");
    const o = await ouvrirModele(RH, (c as { id: string }).id);
    expect(o.statut === "ok" && o.modele).toMatchObject({ nom: "Comptabilité fournisseurs", famille: "COMPTA", utilise: false, competences: ["Lettrage"] });
    expect(await enregistrerModele(RH, null, { ...saisie("x"), famille: "PIRATE" })).toMatchObject({ statut: "echec", champs: { famille: expect.any(String) } });
    expect(await enregistrerModele(RH, null, { ...saisie(""), competences: Array(9).fill("c") })).toMatchObject({ statut: "echec", champs: { nom: expect.any(String), competences: expect.any(String) } });
  });
});

describe("Lancement et entretien (RG-ENT-35 à 37)", () => {
  it("résumé avant lancement, copie dans l'entretien, objectifs types visibles de l'évaluateur seulement, modèle ensuite non modifiable", async () => {
    const c = await creerCampagne(RH, { nom: "Annuel COMPTA 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "COMPTA" });
    expect(c.statut).toBe("ok");
    const id = (c as { id: string }).id;
    const avant = await listeCampagnes(RH);
    const k = avant.statut === "ok" ? avant.campagnes.find((x) => x.id === id) : undefined;
    expect(k?.attribution).toMatch(/^\d+ entretiens? : \d+ avec le modèle « .+ »\.$/);
    expect(await lancerCampagne(RH, id)).toMatchObject({ statut: "ok" });
    const e = (await q("select e.id, e.id_evaluateur, e.id_evalue from entretiens e where campagne_id = $1 limit 1", [id]))[0];
    const evaluateur = e.id_evaluateur as number;
    const prof = (await q("select profil_acces p from collaborateurs where id_collaborateur = $1", [evaluateur]))[0].p as CtxRec["moi"]["profil"];
    const f = await ficheEntretien(ctx(evaluateur, prof, prof === "RH_ADMIN" ? "rh" : "manager"), e.id);
    expect(f.statut === "ok" && f.entretien.objectifsTypes?.length).toBeGreaterThanOrEqual(1);
    const evalue = e.id_evalue as number;
    const fe = await ficheEntretien(ctx(evalue, "COLLABORATEUR", "collaborateur"), e.id);
    expect(fe.statut === "ok" && fe.entretien.objectifsTypes).toBeUndefined();
    const modele = (await q("select modele_id from campagne_modeles where campagne_id = $1 limit 1", [id]))[0].modele_id as string;
    expect(await enregistrerModele(RH, modele, saisie("Renommé"))).toMatchObject({ statut: "echec" });
    expect((await dupliquerModele(RH, modele)).statut).toBe("ok");
  });
});
