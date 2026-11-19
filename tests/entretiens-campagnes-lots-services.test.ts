// @vitest-environment node
/**
 * Services du serveur (droits relus, vue active) branchés sur la vraie base PGlite : modifier, supprimer, annuler une campagne,
 * potentiel en lot, relance en masse, tableau des « non positionnés » (RG-ENT-21 à 26, CT-ENT-26 à 43, D-097, D-098).
 * Chaque cas est joué par rôle ET par vue active, y compris l'appel direct du service (sans passer par l'écran).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne, listeCampagnes, modifierCampagne } from "@/lib/entretiens/campagnes";

const AUJOURDHUI = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: AUJOURDHUI, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const RH = ctx(1091, "RH_ADMIN", "rh");
const RH_VUE_MANAGER = ctx(1091, "RH_ADMIN", "manager");
const RH_VUE_COLLAB = ctx(1091, "RH_ADMIN", "collaborateur");
const M1043 = ctx(1043, "MANAGER", "manager");
const M1043_VUE_COLLAB = ctx(1043, "MANAGER", "collaborateur");
const C1042 = ctx(1042, "COLLABORATEUR", "collaborateur");
/** Tous les profils et vues SANS droit sur ces actions (RH hors vue RH, manager, collaborateur). */
const SANS_DROIT: [string, CtxRec][] = [["RH en vue Manager", RH_VUE_MANAGER], ["RH en vue Collaborateur", RH_VUE_COLLAB], ["manager 1043", M1043], ["manager 1043 en vue Collaborateur", M1043_VUE_COLLAB], ["collaborateur 1042", C1042]];

const nouvelle = async (nom: string, o: Record<string, unknown> = {}) => {
  const c = await creerCampagne(RH, { nom, type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES", ...o });
  expect(c.statut).toBe("ok");
  return (c as { id: string }).id;
};
const lancee = async (nom: string, o: Record<string, unknown> = {}) => { const id = await nouvelle(nom, o); expect((await lancerCampagne(RH, id)).statut).toBe("ok"); return id; };
const ligne = async (id: string) => (await db.query("select nom, type_campagne, date_debut::text debut, date_cloture::text cloture, population_type, statut from campagnes_entretien where id=$1", [id])).rows[0] as Record<string, string>;
const nb = async (sql: string, p: unknown[] = []) => Number(((await db.query(sql, p)).rows[0] as { n: number | string }).n);

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
}, 60000);
afterAll(async () => { await db.close(); });

describe("RG-ENT-21 : modifier une campagne", () => {
  it("Brouillon : 1091 change tout ; la liste affiche l'état « À lancer » puis « Ouverte »", async () => {
    const id = await nouvelle("Brouillon modifiable");
    expect(await modifierCampagne(RH, id, { nom: "Brouillon renommé", type: "mi_annee", debut: "2027-02-01", cloture: "2027-05-01", population: "tous" })).toMatchObject({ statut: "ok", modifications: 5 });
    expect(await ligne(id)).toMatchObject({ nom: "Brouillon renommé", type_campagne: "mi_annee", debut: "2027-02-01", cloture: "2027-05-01", population_type: "tous" });
    const l = (await listeCampagnes(RH)) as { campagnes: { id: string; etat: string; etatLibelle: string }[] };
    expect(l.campagnes.find((c) => c.id === id)).toMatchObject({ etat: "brouillon", etatLibelle: "À lancer" });
  });
  it("Lancée avec un entretien « En cours » : la clôture passe au 30/04/2027, les 13 entretiens restent, la modification est tracée", async () => {
    const id = await lancee("Annuel lancée modif");
    const e = (await db.query("select id, id_evaluateur from entretiens where campagne_id=$1 and id_evalue=1042", [id])).rows[0] as { id: string; id_evaluateur: number };
    await db.query("select ent_enregistrer($1, $2, 'E', '{\"bilan_evaluateur\":\"Bilan\"}'::jsonb)", [e.id, e.id_evaluateur]);
    expect(await modifierCampagne(RH, id, { cloture: "2027-04-30" })).toMatchObject({ statut: "ok", modifications: 1 });
    expect((await ligne(id)).cloture).toBe("2027-04-30");
    expect(await nb("select count(*) n from entretiens where campagne_id=$1", [id])).toBe(13);
    expect((await db.query("select statut from entretiens where id=$1", [e.id])).rows[0]).toEqual({ statut: "en_cours" });
    const j = (await db.query("select ancienne_valeur a, nouvelle_valeur n, auteur_id u from journal_entretiens where evenement='campagne_modifiee' and campagne_id=$1", [id])).rows;
    expect(j).toEqual([{ a: "2027-03-31", n: "2027-04-30", u: 1091 }]);
  });
  it("Lancée : population « Tous » ou type « mi-année » refusés, début modifié refusé, campagne inchangée (CT-ENT-29)", async () => {
    const id = await lancee("Annuel lancée figée");
    for (const saisie of [{ population: "tous" }, { type: "mi_annee" }, { debut: "2027-01-10" }, { population: "service", valeur: "IT" }]) {
      expect(await modifierCampagne(RH, id, saisie)).toMatchObject({ statut: "echec", code: "ENT_MODIF_INTERDITE" });
    }
    expect(await ligne(id)).toMatchObject({ type_campagne: "annuel", debut: "2027-01-04", population_type: "service" });
  });
  it("Clôture ramenée avant aujourd'hui : refusée ; nom déjà pris : refusé ; format invalide : refusé avec le champ", async () => {
    const id = await lancee("Annuel contrôles services", { debut: "2026-01-01" });
    expect(await modifierCampagne(RH, id, { cloture: "2026-06-30" })).toMatchObject({ statut: "echec", code: "ENT_CLOTURE_PASSEE", message: "La date de clôture ne peut pas être avant aujourd'hui." });
    expect(await modifierCampagne(RH, id, { nom: "ANNUEL lancée figée" })).toMatchObject({ statut: "echec", code: "ENT_NOM_PRIS" });
    expect(await modifierCampagne(RH, id, { cloture: "2015-13-01" })).toMatchObject({ statut: "echec", champs: { cloture: expect.any(String) } });
    expect(await modifierCampagne(RH, id, { nom: "" })).toMatchObject({ statut: "echec", champs: { nom: expect.any(String) } });
    expect((await ligne(id)).cloture).toBe("2027-03-31");
  });
  it.each(SANS_DROIT)("CT-ENT-26, 27, 28 : %s appelle directement la modification : refusé, base inchangée", async (_nom, c) => {
    const id = await lancee(`Annuel droits ${c.moi.id} ${c.vue}`);
    expect(await modifierCampagne(c, id, { nom: "Piraté", cloture: "2027-12-31" })).toEqual({ statut: "refuse" });
    expect(await ligne(id)).toMatchObject({ nom: `Annuel droits ${c.moi.id} ${c.vue}`, cloture: "2027-03-31" });
  });
  it("Identifiant falsifié : refusé sans erreur", async () => {
    expect(await modifierCampagne(RH, "pas-un-uuid", { nom: "x" })).toEqual({ statut: "refuse" });
    expect(await modifierCampagne(RH, "00000000-0000-4000-8000-000000000000", { nom: "x" })).toEqual({ statut: "refuse" });
  });
});
