// @vitest-environment node
/**
 * Anomalie de recette en ligne : un RH_ADMIN (1091) en « Vue collaborateur » ouvre SON entretien (RG-ENT-05, RG-ENT-06, RG-GTA-98).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import { enregistrerEntretien, ficheEntretien, listeEntretiens, soumettreEntretien } from "@/lib/entretiens/entretien";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
}, 60000);
afterAll(async () => { await db.close(); });

describe("RH_ADMIN en vue collaborateur ouvre son propre entretien", () => {
  it("la fiche s'ouvre pour chaque statut", async () => {
    const c = await creerCampagne(ctx(1091, "RH_ADMIN", "rh"), { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "tous", valeur: null });
    expect(c.statut).toBe("ok");
    expect((await lancerCampagne(ctx(1091, "RH_ADMIN", "rh"), (c as { id: string }).id)).statut).toBe("ok");
    const moi = ctx(1091, "RH_ADMIN", "collaborateur");
    const l = (await listeEntretiens(moi, "mes")) as { lignes: { id: string }[] };
    expect(l.lignes.length).toBe(1);
    const id = l.lignes[0].id;
    const r0 = await ficheEntretien(moi, id);
    expect(r0).toMatchObject({ statut: "ok", entretien: { role: "evalue" } });
    const ev = ctx(r0 && (await db.query("select id_evaluateur from entretiens where id=$1", [id])).rows[0] ? ((await db.query("select id_evaluateur from entretiens where id=$1", [id])).rows[0] as { id_evaluateur: number }).id_evaluateur : 0, "RH_ADMIN", "rh");
    const comps = ((await ficheEntretien(ev, id)) as { entretien: { competences: { rang: number }[] } }).entretien.competences;
    const obj = [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p }));
    expect(await enregistrerEntretien(ev, id, { bilan_evaluateur: "Bilan", evaluation_globale: 4, competences: comps.map((k) => ({ rang: k.rang, note: 4, commentaire: "" })), objectifs: obj })).toMatchObject({ statut: "ok" });
    expect(await ficheEntretien(moi, id)).toMatchObject({ statut: "ok" });   // en cours : masqué
    expect(await soumettreEntretien(ev, id)).toMatchObject({ statut: "ok" });
    expect(await ficheEntretien(moi, id)).toMatchObject({ statut: "ok", entretien: { statutLibelle: "Soumis", masque: false } });
  });
});
