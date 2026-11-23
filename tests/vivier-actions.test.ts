// @vitest-environment node
/**
 * Appel DIRECT des actions serveur et de la route du CV (comme le ferait un navigateur ou un outil en ligne de commande), session simulée par rôle ET par vue.
 * Seul le RH_ADMIN en vue RH reçoit des données ; 1091 en vue manager ou collaborateur, 1002, 1094 et 1004 reçoivent le même refus, sans donnée (CT-VIV-01 à 05, 19).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, carteRefusee, nb, offrePubliee } from "./aides-vivier";

const global_ = globalThis as unknown as { __client: unknown; __session: { id: number; profil: string; vue: string } | null };
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
vi.mock("@/lib/absences/adaptateurs", () => ({
  contexteAbsences: async () => {
    const s = global_.__session;
    if (!s) return { etat: "anonyme" };
    return { etat: "actif", ctx: { moi: { id: s.id, profil: s.profil, prenom: "P", nom: `N${s.id}` }, vue: s.vue, dateRef: dateDuJourParis() } };
  },
}));

import { GET as ouvrirCv } from "@/app/(app)/recrutement/vivier/cv/[id]/route";
import {
  actionAjouterVivier, actionEtiquettesVivier, actionFiche, actionFicheVivier, actionListeVivier, actionOffresVivier, actionReactiverVivier, actionRenouvelerVivier, actionRetirerVivier,
} from "@/app/(app)/recrutement/actions";

let db: PGlite;
let fiche: string;
let carte: string;
let offre: string;
const SAISIE = { accord: true, mode: "email", etiquettes: ["RH"] };
const session = (id: number, profil: string, vue: string) => { global_.__session = { id, profil, vue }; };

beforeAll(async () => {
  db = await baseEntretiens();
  const s = brancherClient(db);
  offre = await offrePubliee(db);
  carte = await carteRefusee(db, s, offre, { cv: true, email: "actions@example.org" });
  session(1091, "RH_ADMIN", "rh");
  fiche = ((await actionAjouterVivier(carte, SAISIE)) as { id: string }).id;
}, 60000);
afterAll(async () => { await db.close(); });
beforeEach(async () => { await db.query("delete from limites_debit"); });

describe("RH_ADMIN en vue RH : toutes les actions fonctionnent", () => {
  it("liste, fiche, CV (adresse de 60 secondes), offres publiées", async () => {
    session(1091, "RH_ADMIN", "rh");
    expect(await actionListeVivier({})).toMatchObject({ statut: "ok", vivier: { total: 1 } });
    expect(await actionFicheVivier(fiche)).toMatchObject({ statut: "ok" });
    expect(await actionOffresVivier()).toMatchObject({ statut: "ok" });
    const r = await ouvrirCv(new Request("https://exemple.test/x"), { params: Promise.resolve({ id: fiche }) });
    expect(r.status).toBe(302);
    expect(r.headers.get("location")).toContain("duree=60");
    expect(r.headers.get("cache-control")).toContain("no-store");
  });
});

describe.each([
  ["1091 RH_ADMIN en vue manager", 1091, "RH_ADMIN", "manager"],
  ["1091 RH_ADMIN en vue collaborateur", 1091, "RH_ADMIN", "collaborateur"],
  ["1002 MANAGER (rattaché à l'offre d'origine)", 1002, "MANAGER", "manager"],
  ["1094 MANAGER (supérieur de 1002)", 1094, "MANAGER", "manager"],
  ["1004 COLLABORATEUR", 1004, "COLLABORATEUR", "collaborateur"],
])("%s : appel direct refusé, aucune donnée, rien de modifié", (_nom, id, profil, vue) => {
  it("liste, fiche, ajout, étiquettes, renouvellement, retrait, réactivation, offres, CV : « refuse » identique", async () => {
    session(id, profil, vue);
    const avant = await nb(db, "select count(*) n from vivier_fiches");
    const cartes = await nb(db, "select count(*) n from candidatures");
    const r = [
      await actionListeVivier({}), await actionFicheVivier(fiche), await actionAjouterVivier(carte, SAISIE), await actionEtiquettesVivier(fiche, ["IT"]),
      await actionRenouvelerVivier(fiche, { accord: true, mode: "email" }), await actionRetirerVivier(fiche), await actionOffresVivier(),
      await actionReactiverVivier(fiche, { offreId: offre, interetConfirme: true }),
    ];
    for (const x of r) expect(x).toEqual({ statut: "refuse" });
    const cv = await ouvrirCv(new Request("https://exemple.test/x"), { params: Promise.resolve({ id: fiche }) });
    expect(cv.status).toBe(404);
    expect(cv.headers.get("location")).toBeNull();
    expect(await cv.text()).toBe("Oups, cette page n'est pas pour toi.");
    expect(await nb(db, "select count(*) n from vivier_fiches")).toBe(avant);
    expect(await nb(db, "select count(*) n from candidatures")).toBe(cartes);
  });
  it("la fiche candidat ne laisse apparaître aucune trace du vivier", async () => {
    session(id, profil, vue);
    expect(JSON.stringify(await actionFiche(carte))).not.toMatch(/vivier/i);
  });
});

describe("personne non connectée", () => {
  it("les actions répondent « session » et la route du CV un 401, sans donnée", async () => {
    global_.__session = null;
    expect(await actionListeVivier({})).toEqual({ statut: "session" });
    expect(await actionRetirerVivier(fiche)).toEqual({ statut: "session" });
    expect((await ouvrirCv(new Request("https://exemple.test/x"), { params: Promise.resolve({ id: fiche }) })).status).toBe(401);
  });
});
