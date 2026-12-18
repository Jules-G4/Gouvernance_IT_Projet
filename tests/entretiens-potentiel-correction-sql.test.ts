// @vitest-environment node
/** RG-ENT-83 (D-671, matrice 11.13 TAL-03/04) : correction motivée du potentiel (PGlite, vraies migrations). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";

let db: PGlite;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const corriger = async (collab: number, v: number, motif: string, com: string, auteur = 1091) =>
  (await q("select ent_corriger_potentiel($1,$2,$3,$4,$5,'RH') as r", [collab, v, motif, com, auteur]))[0].r as Record<string, unknown>;

beforeAll(async () => {
  db = await baseEntretiens(true);
  await db.query("insert into potentiels (id_collaborateur, valeur, saisi_par, saisi_par_libelle) values (1042, 2, 1091, 'RH')");
}, 60000);
afterAll(async () => { await db.close(); });

describe("RG-ENT-83 : corriger le potentiel", () => {
  it("réservé à la RH ; jamais le sien ; bornes, motif et commentaire contrôlés ; potentiel existant requis", async () => {
    expect(await corriger(1042, 3, "changement_poste", "Nouveau périmètre", 1004)).toMatchObject({ ok: false, code: "ENT_RESERVE_RH" });
    expect(await corriger(1091, 3, "changement_poste", "x")).toMatchObject({ ok: false, code: "ENT_PROPRE_POTENTIEL" });
    expect(await corriger(1042, 4, "changement_poste", "x")).toMatchObject({ ok: false, code: "ENT_POTENTIEL_BORNES" });
    expect(await corriger(1042, 3, "inventé", "x")).toMatchObject({ ok: false, code: "ENT_MOTIF_INVALIDE" });
    expect(await corriger(1042, 3, "changement_poste", "   ")).toMatchObject({ ok: false, code: "ENT_COMMENTAIRE_BORNES" });
    expect(await corriger(1042, 3, "changement_poste", "a".repeat(201))).toMatchObject({ ok: false, code: "ENT_COMMENTAIRE_BORNES" });
    expect(await corriger(1043, 3, "changement_poste", "Pas de potentiel posé")).toMatchObject({ ok: false, code: "ENT_POTENTIEL_ABSENT" });
  });
  it("une correction valide change la valeur, garde l'ancienne dans la table réservée, et le journal général ne contient ni valeur ni commentaire", async () => {
    expect(await corriger(1042, 3, "changement_poste", "Nouveau périmètre d'équipe")).toMatchObject({ ok: true });
    expect((await q("select valeur from potentiels where id_collaborateur=1042"))[0].valeur).toBe(3);
    const c = (await q("select ancienne_valeur, nouvelle_valeur, motif, commentaire from potentiel_corrections where id_collaborateur=1042"))[0];
    expect(c).toMatchObject({ ancienne_valeur: 2, nouvelle_valeur: 3, motif: "changement_poste" });
    const j = (await q("select * from journal_entretiens where evenement='potentiel_corrige'"))[0];
    expect(j.ancienne_valeur ?? null).toBeNull();
    expect(j.nouvelle_valeur ?? null).toBeNull();
    expect(JSON.stringify(j)).not.toContain("Nouveau périmètre");
  });
});
