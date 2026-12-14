// @vitest-environment node
/** D-397 : rec_recommander crée DIRECTEMENT une candidature « Recommandation » (colonne Nouveau), sans acceptation du RH ; doublon et offre non publiée refusés. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { nb, offrePubliee, q } from "./aides-vivier";

let db: PGlite;
let offre: string;
beforeAll(async () => { db = await baseEntretiens(); offre = await offrePubliee(db, {}); }, 60000);
afterAll(async () => { await db.close(); });
const reco = async (email: string, o = offre) =>
  (await q(db, "select rec_recommander($1,'Léa','Durand',$2,'Très bon profil',7,'Test') r", [o, email]))[0].r as { ok: boolean; code?: string; id?: string };

describe("D-397 : recommandation = candidature directe", () => {
  it("crée une candidature « Recommandation » en colonne Nouveau, avec historique et sans ligne d'attente", async () => {
    const r = await reco("reco1@example.org");
    expect(r.ok).toBe(true);
    expect(await nb(db, "select count(*) n from candidatures where email='reco1@example.org' and source='Recommandation' and colonne='Nouveau' and cree_par=7")).toBe(1);
    expect(await nb(db, "select count(*) n from historique_candidature where candidature_id=(select id from candidatures where email='reco1@example.org') and evenement='creation' and commentaire='Très bon profil'")).toBe(1);
  });
  it("refuse le doublon et une offre non publiée ; limite à 5 par personne et par jour", async () => {
    expect((await reco("reco1@example.org")).code).toBe("REC_COOPTATION_DOUBLON");
    expect((await reco("reco2@example.org", "00000000-0000-4000-8000-0000000000aa")).code).toBe("REC_COOPTATION_OFFRE");
    for (let i = 2; i <= 5; i++) expect((await reco(`reco-l${i}@example.org`)).ok).toBe(true);
    expect((await reco("reco-l6@example.org")).code).toBe("REC_COOPTATION_LIMITE");
  });
});

describe("D-419 : le CV de la personne recommandée est enregistré avec la candidature", () => {
  it("chemin et nom du CV portés par la candidature créée, dans la même opération", async () => {
    const r = (await q(db, "select rec_recommander($1,'Noé','Martin','reco-cv@example.org','Bon profil',8,'Test','offre/abc.pdf','cv-noe.pdf') r", [offre]))[0].r as { ok: boolean; id: string };
    expect(r.ok).toBe(true);
    expect(await nb(db, "select count(*) n from candidatures where email='reco-cv@example.org' and cv_type='pdf' and cv_chemin='offre/abc.pdf' and cv_nom='cv-noe.pdf'")).toBe(1);
  });
});
