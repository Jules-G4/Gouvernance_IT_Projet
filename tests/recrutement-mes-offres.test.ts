// @vitest-environment node
/**
 * « Mes offres » du manager (D-117, RG-REC-07, RG-REC-08, CDC §7.1) : en vue manager, il ne voit que les offres qui lui sont RATTACHÉES ;
 * les offres des autres managers et le brouillon n'apparaissent pas ; un manager non rattaché reçoit le refus habituel sur le Kanban.
 * Rôle × vue : RH (tout), manager rattaché, manager d'une autre offre, manager en vue collaborateur, collaborateur.
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens } from "./aides-entretiens";
import { brancherClient, ctxRec, offrePubliee } from "./aides-vivier";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));

import { kanbanDe } from "@/lib/recrutement/candidats";
import { listeOffres } from "@/lib/recrutement/offres";
import { entreesBas, entreesLaterales } from "@/components/coquille/navigation";

let db: PGlite;
let offre1002: string;
let offre1094: string;
const JOUR = dateDuJourParis();
const M1002 = ctxRec(1002, "MANAGER", "manager", JOUR);
const M1094 = ctxRec(1094, "MANAGER", "manager", JOUR);

beforeAll(async () => {
  db = await baseEntretiens();
  brancherClient(db);
  offre1002 = await offrePubliee(db, { intitule: "Offre de 1002" });
  offre1094 = await offrePubliee(db, { intitule: "Offre de 1094", id_manager: "1094" });
}, 60000);
afterAll(async () => { await db.close(); });

const intitules = async (c: ReturnType<typeof ctxRec>) => {
  const r = await listeOffres(c);
  return r.statut === "ok" ? r.offres.map((o) => o.intitule).sort() : r;
};

describe("D-117 : « Mes offres » ne liste que les offres rattachées au manager", () => {
  it("1002 en vue manager : seulement SON offre ; 1094 : seulement la sienne ; jamais l'offre de l'autre", async () => {
    expect(await intitules(M1002)).toEqual(["Offre de 1002"]);
    expect(await intitules(M1094)).toEqual(["Offre de 1094"]);
  });
  it("RH en vue RH : toutes les offres", async () => {
    expect(await intitules(ctxRec(1091, "RH_ADMIN", "rh", JOUR))).toEqual(["Offre de 1002", "Offre de 1094"]);
  });
  it("manager en vue collaborateur et collaborateur : « Offres ouvertes » (offres publiées, sans candidats ni Kanban)", async () => {
    for (const c of [ctxRec(1002, "MANAGER", "collaborateur", JOUR), ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR)]) {
      const r = await listeOffres(c);
      expect(r.statut === "ok" && r.offres.map((o) => o.intitule).sort()).toEqual(["Offre de 1002", "Offre de 1094"]);
      expect(r.statut === "ok" && r.offres.every((o) => o.kanban === false)).toBe(true);
    }
  });
  it("le Kanban d'une offre rattachée est ouvert au manager rattaché ; un manager non rattaché reçoit le refus habituel", async () => {
    expect((await kanbanDe(M1002, offre1002)).statut).toBe("ok");
    expect(await kanbanDe(M1094, offre1002)).toEqual({ statut: "refuse" });
    expect(await kanbanDe(M1002, offre1094)).toEqual({ statut: "refuse" });
    expect(await kanbanDe(ctxRec(1002, "MANAGER", "collaborateur", JOUR), offre1002)).toEqual({ statut: "refuse" });
    expect(await kanbanDe(ctxRec(1004, "COLLABORATEUR", "collaborateur", JOUR), offre1002)).toEqual({ statut: "refuse" });
  });
});

describe("D-117 : l'entrée du manager s'appelle « Mes offres » (menu et barre du bas)", () => {
  it("manager : « Mes offres » vers /recrutement ; RH : « Recrutement » ; collaborateur : « Offres ouvertes »", () => {
    const libelle = (liste: { href: string; libelle: string }[]) => liste.find((e) => e.href === "/recrutement")?.libelle;
    for (const f of [entreesLaterales, entreesBas]) {
      expect(libelle(f("MANAGER", null))).toBe("Mes offres");
      expect(libelle(f("RH_ADMIN", 0))).toBe("Recrutement");
      expect(libelle(f("COLLABORATEUR", null))).toBe("Offres ouvertes");
    }
  });
});
