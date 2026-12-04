/**
 * D-245 (M8, M7) : journal des échanges et suivi de l'offre envoyée, joués sur PGlite avec toutes les migrations.
 * RG-REC-ECH-01 (immuable, 500 caractères), RG-REC-ECH-02 (carte fermée refusée), RG-REC-OFF-01 (suivi seulement en « Offre envoyée »).
 */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { nb, offrePubliee, q } from "./aides-vivier";

let db: PGlite;
let carte: string;
const fn = async (sql: string, p: unknown[] = []) => ((await db.query(sql, p)).rows[0] as { r: Record<string, unknown> }).r;

beforeAll(async () => {
  db = await baseEntretiens();
  const offre = await offrePubliee(db, { date_cloture: "2027-01-29" });
  carte = String((await q(db, "insert into candidatures (offre_id, nom, prenom, email, source, date_candidature) values ($1,'A','B','ech@example.org','LinkedIn','2026-12-10') returning id", [offre]))[0].id);
}, 60000);
afterAll(async () => { await db.close(); });

describe("D-245 échanges avec le candidat", () => {
  it("RG-REC-ECH-01 : un échange est enregistré, séparé des notes, et ne peut plus être modifié", async () => {
    expect((await fn("select rec_ajouter_echange($1, 'telephone', 'sortant', 'Appel pour proposer un entretien', 1091, 'RH') as r", [carte])).ok).toBe(true);
    expect(await nb(db, "select count(*) n from notes_candidature where candidature_id=$1 and nature='echange'", [carte])).toBe(1);
    await expect(db.query("update notes_candidature set texte='x' where candidature_id=$1", [carte])).rejects.toThrow();
  });
  it("RG-REC-ECH-01 : canal, sens et longueur sont contrôlés", async () => {
    expect((await fn("select rec_ajouter_echange($1, 'pigeon', 'sortant', 'x', 1091, 'RH') as r", [carte])).code).toBe("REC_ECHANGE_VALEUR");
    expect((await fn("select rec_ajouter_echange($1, 'email', 'entrant', repeat('a', 501), 1091, 'RH') as r", [carte])).code).toBe("REC_ECHANGE_LONG");
    expect((await fn("select rec_ajouter_echange($1, 'email', 'entrant', '  ', 1091, 'RH') as r", [carte])).code).toBe("REC_NOTE_VIDE");
  });
  it("RG-REC-ECH-02 : refusé sur une carte fermée", async () => {
    const offre = String((await q(db, "select offre_id from candidatures where id=$1", [carte]))[0].offre_id);
    const fermee = String((await q(db, "insert into candidatures (offre_id, nom, prenom, email, source, date_candidature) values ($1,'C','D','ferme@example.org','LinkedIn','2026-12-10') returning id", [offre]))[0].id);
    await db.query("update candidatures set colonne='Refusé', motif_refus='Autre', refuse_le=now() where id=$1", [fermee]);
    expect((await fn("select rec_ajouter_echange($1, 'email', 'entrant', 'Merci', 1091, 'RH') as r", [fermee])).code).toBe("REC_CARTE_FERMEE");
  });
});

describe("D-245 suivi de l'offre envoyée", () => {
  it("RG-REC-OFF-01 : refusé tant que la carte n'est pas en « Offre envoyée »", async () => {
    expect((await fn("select rec_suivre_offre($1, '2026-12-30', null, 1091, 'RH') as r", [carte])).code).toBe("REC_OFFRE_NON_ENVOYEE");
  });
  it("RG-REC-OFF-01 : délai et réponse enregistrés, sans déplacer la carte", async () => {
    await db.query("update candidatures set colonne='Offre envoyée' where id=$1", [carte]);
    expect((await fn("select rec_suivre_offre($1, '2026-12-30', 'acceptee', 1091, 'RH') as r", [carte])).ok).toBe(true);
    const l = (await q(db, "select colonne, offre_delai_reponse::text d, offre_reponse r from candidatures where id=$1", [carte]))[0];
    expect(l).toMatchObject({ colonne: "Offre envoyée", d: "2026-12-30", r: "acceptee" });
  });
  it("RG-REC-OFF-01 : réponse inconnue ou délai antérieur à la candidature refusés", async () => {
    expect((await fn("select rec_suivre_offre($1, null, 'peut-etre', 1091, 'RH') as r", [carte])).code).toBe("REC_OFFRE_VALEUR");
    expect((await fn("select rec_suivre_offre($1, '2026-01-01', null, 1091, 'RH') as r", [carte])).code).toBe("REC_OFFRE_VALEUR");
  });
});
