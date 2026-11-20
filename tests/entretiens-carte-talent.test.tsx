// @vitest-environment node
/**
 * Fiche Talent allégée (D-090 P2 étape 2) : calcul pur, périmètre côté serveur (1091, 1002, 1004, 1094, 1048) et contenu de la carte.
 * Aucun potentiel, aucune 9-box, aucune note, aucun texte libre. « Prochain entretien attendu » : volontairement absent (aucune règle écrite).
 */
import type { PGlite } from "@electric-sql/pglite";
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

let db: PGlite;
vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import CarteTalent from "@/components/entretiens/CarteTalent";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import { carteTalent, syntheseCarteTalent, type EntretienBrut } from "@/lib/entretiens/carte-talent";
import type { CtxRec } from "@/lib/entretiens/contexte";

const AUJOURDHUI = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"], dateRef = AUJOURDHUI): CtxRec => ({
  moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh",
});
const RH = ctx(1091, "RH_ADMIN", "rh");
const M1002 = ctx(1002, "MANAGER", "manager");
const M1094 = ctx(1094, "MANAGER", "manager");
const C1048 = ctx(1048, "COLLABORATEUR", "collaborateur");

const brut = (p: Partial<EntretienBrut>): EntretienBrut => ({ statut: "brouillon", finaliseLe: null, campagne: "Annuel 2027", type: "annuel", dateDebut: "2027-01-04", dateCloture: "2027-03-31", ...p });

describe("Calcul de la carte (fonction pure)", () => {
  it("aucun entretien : « Aucun entretien pour l'instant », ni campagne ni dernier", () => {
    expect(syntheseCarteTalent([], "2027-02-01")).toEqual({ statutGlobal: "aucun", statutGlobalLibelle: "Aucun entretien pour l'instant", campagneEnCours: null, dernier: null });
  });
  it("entretien non signé avant la clôture : en cours ; après la clôture : en retard (RG-ENT-12)", () => {
    expect(syntheseCarteTalent([brut({})], "2027-03-31")).toMatchObject({ statutGlobal: "en_cours", campagneEnCours: { nom: "Annuel 2027", enRetard: false } });
    expect(syntheseCarteTalent([brut({})], "2027-04-01")).toMatchObject({ statutGlobal: "en_retard", campagneEnCours: { enRetard: true } });
  });
  it("entretien signé : aucune campagne en cours, dernier = date de signature", () => {
    const c = syntheseCarteTalent([brut({ statut: "signe", finaliseLe: "2027-02-10T09:00:00Z" })], "2027-04-01");
    expect(c).toMatchObject({ statutGlobal: "rien_en_cours", campagneEnCours: null, dernier: { statutLibelle: "Signé", date: "2027-02-10", dateLibelle: "Signé le" } });
  });
  it("le dernier est le plus récent par campagne ; « non réalisé — départ » est ignoré", () => {
    const c = syntheseCarteTalent([
      brut({ statut: "signe", finaliseLe: "2026-02-10T09:00:00Z", campagne: "Annuel 2026", dateDebut: "2026-01-05", dateCloture: "2026-03-31" }),
      brut({ statut: "en_cours", campagne: "Mi-année 2027", type: "mi_annee", dateDebut: "2027-06-01", dateCloture: "2027-07-15" }),
      brut({ statut: "non_realise_depart", campagne: "Ancienne", dateDebut: "2028-01-01", dateCloture: "2028-02-01" }),
    ], "2027-06-20");
    // ANO-P2-04 : le dernier entretien est le dernier SIGNÉ, pas l'entretien en cours
    expect(c.dernier).toMatchObject({ campagne: "Annuel 2026", statutLibelle: "Signé", dateLibelle: "Signé le", date: "2026-02-10" });
    expect(c.campagneEnCours).toMatchObject({ nom: "Mi-année 2027", type: "Mi-année" });
  });
  it("la carte ne contient aucun champ de potentiel, de 9-box, de note ou de texte libre", () => {
    const c = syntheseCarteTalent([brut({ statut: "signe", finaliseLe: "2027-02-10T09:00:00Z" })], "2027-04-01");
    const cles = JSON.stringify(Object.keys(c)) + JSON.stringify(Object.keys(c.dernier!));
    for (const interdit of ["otentiel", "9", "note", "evaluation", "bilan", "commentaire", "prochain"]) expect(cles.toLowerCase()).not.toContain(interdit);
  });
});

describe("Affichage de la carte", () => {
  it("statut global, campagne en cours, dernier entretien ; pas de mention de potentiel ni de prochain entretien", () => {
    const h = renderToString(<CarteTalent carte={syntheseCarteTalent([brut({})], "2027-02-01")} />);
    for (const t of ["Talent", "Entretien en cours", "Campagne en cours", "Annuel 2027", "31/03/2027", "Dernier entretien", "Aucun entretien signé"]) expect(h).toContain(t);
    expect(h).not.toContain("Campagne ouverte le");
    for (const interdit of ["otentiel", "9-box", "Prochain"]) expect(h).not.toContain(interdit);
  });
  it("sans entretien : « Aucune » et « Aucun »", () => {
    const h = renderToString(<CarteTalent carte={syntheseCarteTalent([], "2027-02-01")} />);
    expect(h).toContain("Aucun entretien pour l&#x27;instant");
    expect(h).toContain("Aucune");
  });
});

describe("Périmètre côté serveur (1091, 1002, 1004, 1094, 1048)", () => {
  beforeAll(async () => {
    db = await baseEntretiens();
    (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
    const c = await creerCampagne(RH, { nom: "Entretien annuel RH 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "RH" });
    expect(c.statut).toBe("ok");
    expect(await lancerCampagne(RH, (c as { id: string }).id)).toMatchObject({ statut: "ok" });
  }, 60000);
  afterAll(async () => { await db.close(); });

  it("1091 (RH, vue RH) voit la carte de 1004 : campagne en cours, aucun dernier entretien signé", async () => {
    expect(await carteTalent(RH, 1004)).toMatchObject({ statutGlobal: "en_cours", campagneEnCours: { nom: "Entretien annuel RH 2027" }, dernier: null });
  });
  it("1002 voit la carte de 1004 (son subordonné) ; 1094 aussi (ligne indirecte, D-006)", async () => {
    expect(await carteTalent(M1002, 1004)).toMatchObject({ statutGlobal: "en_cours" });
    expect(await carteTalent(M1094, 1004)).toMatchObject({ statutGlobal: "en_cours" });
  });
  it("après la clôture non signé : « Entretien en retard » ; après signature : « Aucun entretien en cours »", async () => {
    expect(await carteTalent(ctx(1091, "RH_ADMIN", "rh", "2027-04-10"), 1004)).toMatchObject({ statutGlobal: "en_retard" });
    // raccourci de test : on force l'état « Signé » sans rejouer tout le formulaire (les transitions sont testées dans entretiens-services)
    await db.exec("set session_replication_role = replica");
    await db.query("update entretiens set statut='signe', soumis_le='2027-02-08T09:00:00Z', vu_le='2027-02-09T09:00:00Z', finalise_le='2027-02-10T09:00:00Z' where id_evalue=1004");
    await db.exec("set session_replication_role = origin");
    expect(await carteTalent(RH, 1004)).toMatchObject({ statutGlobal: "rien_en_cours", dernier: { statutLibelle: "Signé", date: "2027-02-10" } });
  });
  it("1048 (collaborateur, hors périmètre) n'obtient aucune carte, ni pour 1004 ni pour lui-même", async () => {
    expect(await carteTalent(C1048, 1004)).toBeNull();
    expect(await carteTalent(C1048, 1048)).toBeNull();
  });
  it("un manager hors ligne (1043) n'obtient rien pour 1004 ; le RH en vue collaborateur ou manager sans ligne non plus ; sa propre fiche : pas de carte", async () => {
    expect(await carteTalent(ctx(1043, "MANAGER", "manager"), 1004)).toBeNull();
    expect(await carteTalent(ctx(1091, "RH_ADMIN", "collaborateur"), 1004)).toBeNull();
    expect(await carteTalent(RH, 1091)).toBeNull();
    expect(await carteTalent(M1002, 1002)).toBeNull();
  });
  it("identifiant invalide : aucune carte", async () => {
    expect(await carteTalent(RH, Number.NaN)).toBeNull();
    expect(await carteTalent(RH, 1.5)).toBeNull();
  });
});
