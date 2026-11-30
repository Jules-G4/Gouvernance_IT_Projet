// @vitest-environment node
/**
 * Jeu de démonstration du module C (pré-chargement) et scénario du CDC §8 joué APRÈS lui, sur les mêmes données :
 * le pré-chargement ne doit pas empêcher de lancer « Entretien annuel 2027 » en direct (RG-ENT-01 à 04, 17, 19).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne, listeCampagnes, suiviCampagne } from "@/lib/entretiens/campagnes";
import { listeEntretiens } from "@/lib/entretiens/entretien";
import { blocEntretiensFiche, syntheseObjectifs } from "@/lib/entretiens/objectifs";
import { grille9box } from "@/lib/entretiens/talents";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" });
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  const r = (await q("select ent_charger_demo($1::jsonb) as r", [JSON.stringify(await evaluateurs(db))]))[0].r as Record<string, unknown>;
  expect(r.ok).toBe(true);
}, 60000);
afterAll(async () => { await db.close(); });

describe("Pré-chargement des entretiens", () => {
  it("est idempotent : un second lancement ne crée rien", async () => {
    const avant = (await q("select count(*)::int n from entretiens"))[0].n;
    const r = (await q("select ent_charger_demo($1::jsonb) as r", [JSON.stringify(await evaluateurs(db))]))[0].r;
    expect(r).toMatchObject({ ok: true, deja: true });
    expect((await q("select count(*)::int n from entretiens"))[0].n).toBe(avant);
  });
  it("RG-ENT-17 : 1048, 1052 et 1055 ont deux entretiens annuels signés (2025, 2026) avec évolution ; 1052 : ↑", async () => {
    const b = await blocEntretiensFiche(ctx(1091, "RH_ADMIN", "rh"), 1052);
    expect(b?.historique.map((h) => [h.campagne, h.evaluation, h.evolution])).toEqual([["Entretien annuel 2026", "Dépasse les attentes", "hausse"], ["Entretien annuel 2025", "Atteint", null]]);
    const b2 = await blocEntretiensFiche(ctx(1043, "MANAGER", "manager"), 1048);
    expect(b2?.historique.map((h) => [h.evaluation, h.evolution])).toEqual([["Atteint", "baisse"], ["Dépasse les attentes", null]]);
  });
  it("RG-ENT-15 : objectifs de 2026 dont certains en retard ; synthèse de la ligne de 1043", async () => {
    const s = await syntheseObjectifs(ctx(1043, "MANAGER", "manager"));
    expect(s?.total).toBe(9);
    expect(s?.enRetard.length).toBeGreaterThanOrEqual(3);
    expect(s?.parStatut.atteint).toBe(3);
  });
  it("RG-ENT-19 : 9-box de VENTES : 1052 en performance forte / potentiel 3, 1048 au centre, 1055 en performance moyenne / potentiel 1", async () => {
    const g = (await grille9box(ctx(1091, "RH_ADMIN", "rh"), "VENTES")) as { grille: { cases: { id: number }[][][] } };
    expect(g.grille.cases[2][2].map((p) => p.id)).toEqual([1052]);
    expect(g.grille.cases[1][1].map((p) => p.id)).toEqual([1048]);
    expect(g.grille.cases[1][0].map((p) => p.id)).toEqual([1055]);
  });
  it("RG-ENT-12 : la campagne de mi-année en cours montre des entretiens à plusieurs statuts et des managers à campagne incomplète", async () => {
    const l = (await listeCampagnes(ctx(1091, "RH_ADMIN", "rh"))) as { campagnes: { id: string; nom: string; total: number }[] };
    expect(l.campagnes.map((c) => c.nom).sort()).toEqual(["Entretien annuel 2025", "Entretien annuel 2026", "Entretiens de mi-année 2026"]);
    const mi = l.campagnes.find((c) => c.nom.startsWith("Entretiens de mi"))!;
    const s = (await suiviCampagne(ctx(1091, "RH_ADMIN", "rh"), mi.id)) as { suivi: { lignes: { statutLibelle: string }[]; managersIncomplets: unknown[] } };
    expect(new Set(s.suivi.lignes.map((x) => x.statutLibelle)).size).toBeGreaterThanOrEqual(4);
    expect(s.suivi.managersIncomplets.length).toBeGreaterThan(0);
  });
  it("RG-ENT-16 : l'entretien de mi-année signé n'a aucun effet sur l'historique ni la 9-box ; il est visible dans « Mes entretiens »", async () => {
    const e = (await q("select e.id_evalue, e.id_evaluateur from entretiens e join campagnes_entretien c on c.id=e.campagne_id where c.type_campagne='mi_annee' and e.statut='soumis' limit 1"))[0] as { id_evalue: number };
    const l = (await listeEntretiens(ctx(e.id_evalue, "COLLABORATEUR", "collaborateur"), "mes")) as { lignes: { notification: string | null }[] };
    expect(l.lignes[0].notification).toBe("Ton entretien est prêt à lire");
    expect((await blocEntretiensFiche(ctx(e.id_evalue, "COLLABORATEUR", "collaborateur"), e.id_evalue))?.historique).toEqual([]);
  });
});

describe("Scénario du CDC §8 après le pré-chargement", () => {
  it("étape 1 : 1091 lance « Entretien annuel 2027 » pour VENTES : 15 entretiens (freelances compris, RG-ENT-27), 1048 compris malgré ses signés antérieurs", async () => {
    const c = (await creerCampagne(ctx(1091, "RH_ADMIN", "rh"), { nom: "Entretien annuel 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" })) as { id: string };
    expect(await lancerCampagne(ctx(1091, "RH_ADMIN", "rh"), c.id)).toMatchObject({ statut: "ok", entretiens: 15 });
    // Les objectifs suivis restent ceux du dernier annuel SIGNÉ tant que 2027 n'est pas signé (RG-ENT-15)
    expect((await blocEntretiensFiche(ctx(1048, "COLLABORATEUR", "collaborateur"), 1048))?.objectifs?.campagne).toBe("Entretien annuel 2026");
  });
});
