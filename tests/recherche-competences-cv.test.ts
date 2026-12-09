// @vitest-environment node
/**
 * RG-FIL-19 (D-360) : la recherche du Kanban et du vivier porte aussi sur les compétences repérées dans le CV (D-188), sur la vraie base PGlite.
 * Jeu fictif : Samir TEST (offre de 1002, aucune compétence déclarée, compétences repérées « SIRH, GPEC ») ; Nadia TEST (offre de 1094,
 * compétences repérées « Paie »). Le texte du CV n'est jamais conservé ni cherché.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, offrePubliee, q } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { rechercherDansKanban } from "@/lib/recrutement/filtre-candidatures";
import { listeVivier } from "@/lib/recrutement/vivier";

let db: PGlite;
let offre1002: string;
let offre1094: string;
const ids: Record<string, string> = {};
const JOUR = "2027-01-06";
const RH = ctxRec(1091, "RH_ADMIN", "rh", JOUR);
const M1002 = ctxRec(1002, "MANAGER", "manager", JOUR);

async function carte(offre: string, prenom: string, competencesCv: string[]) {
  const r = (await q(db, "select rec_creer_candidature($1,'TEST',$2,$3,null,'LinkedIn', public.date_du_jour_paris(), '{}',1091,'RH') as r", [offre, prenom, `${prenom.toLowerCase()}.test@example.org`]))[0].r as { ok: boolean; id: string };
  expect(r.ok).toBe(true);
  await db.query("select rec_enregistrer_competences_cv($1, $2::text[], 1091, 'RH')", [r.id, `{${competencesCv.join(",")}}`]);
  return r.id;
}

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  offre1002 = await offrePubliee(db, { intitule: "Gestionnaire paie", competences: ["SIRH", "GPEC"] });
  offre1094 = await offrePubliee(db, { intitule: "Responsable paie", id_manager: "1094", competences: ["Paie"] });
  ids.samir = await carte(offre1002, "Samir", ["SIRH", "GPEC"]);
  ids.nadia = await carte(offre1094, "Nadia", ["Paie"]);
}, 90000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });

describe("RG-FIL-19 : Kanban", () => {
  it("critère 1 : « gpec », repéré dans le CV de Samir (aucune compétence déclarée), retient sa carte", async () => {
    expect((await q(db, "select competences from candidatures where id=$1", [ids.samir]))[0].competences).toEqual([]);
    const r = await rechercherDansKanban(M1002, offre1002, { mots: ["gpec"] });
    expect(r.statut === "ok" && r.retenus).toEqual([ids.samir]);
  });
  it("critère 2 : un manager ne trouve jamais une candidature d'une autre offre (périmètre RG-FIL-01)", async () => {
    const r = await rechercherDansKanban(M1002, offre1002, { mots: ["paie"] });
    expect(r.statut === "ok" && r.retenus).toEqual([]);
    expect(await rechercherDansKanban(M1002, offre1094, { mots: ["paie"] })).toEqual({ statut: "refuse" });
  });
  it("RG-FIL-16 : un mot sensible reste refusé", async () => {
    expect(await rechercherDansKanban(M1002, offre1002, { mots: ["handicap"] })).toMatchObject({ statut: "echec", code: "FIL_MOT_SENSIBLE" });
  });
});

describe("RG-FIL-19 point 2 : vivier (compétences repérées de la candidature d'origine)", () => {
  it("une fiche entrée au vivier depuis la candidature de Samir est trouvée par « gpec »", async () => {
    await db.query("select rec_deplacer($1,'Nouveau','Refusé',1091,'RH',true,'Autre',null,null)", [ids.samir]);
    await db.query("select viv_ajouter($1,'email','{RH}'::text[], public.date_du_jour_paris(), 1091, 'RH', null, null, null, null)", [ids.samir]);
    const r = await listeVivier(RH, { mots: ["gpec"] });
    expect(r.statut).toBe("ok");
    if (r.statut === "ok") expect(r.vivier.lignes.map((x) => x.prenom)).toEqual(["Samir"]);
  });
});
