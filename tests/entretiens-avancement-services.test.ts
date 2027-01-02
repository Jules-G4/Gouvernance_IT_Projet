// @vitest-environment node
/** E-02a, RG-ENT-40 à 43 : services d'avancement, droits côté serveur (3 rôles, appel direct), repère RH. Données fictives. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { baseEntretiens, clientPglite } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { creerCampagne, lancerCampagne } from "@/lib/entretiens/campagnes";
import { enregistrerEntretien, ficheEntretien } from "@/lib/entretiens/entretien";
import { blocEntretiensFiche, deciderAvancement, majAvancement, misesAJourAValider, syntheseObjectifs } from "@/lib/entretiens/objectifs";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" } as CtxRec);
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];

describe("Avancement des objectifs : droits et repère RH", () => {
  let id: string; let evalue: number; let evaluateur: number; let obj: string;
  let moi: CtxRec; let mgr: CtxRec; let rh: CtxRec;
  beforeAll(async () => {
    db = await baseEntretiens(); (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
    const RH = ctx(1091, "RH_ADMIN", "rh");
    const c = await creerCampagne(RH, { nom: "Annuel VENTES 2027", type: "annuel", debut: "2027-01-04", cloture: "2027-03-31", population: "service", valeur: "VENTES" });
    await lancerCampagne(RH, (c as { id: string }).id);
    const r = (await q("select id, id_evalue, id_evaluateur from entretiens where id_evaluateur <> 1091 limit 1"))[0];
    id = r.id as string; evalue = r.id_evalue as number; evaluateur = r.id_evaluateur as number;
    const prof = (await q("select profil_acces p from collaborateurs where id_collaborateur = $1", [evaluateur]))[0].p as CtxRec["moi"]["profil"];
    moi = ctx(evalue, "COLLABORATEUR", "collaborateur");
    mgr = ctx(evaluateur, prof, prof === "RH_ADMIN" ? "rh" : "manager");
    rh = ctx(1091, "RH_ADMIN", "rh");
    const comps = (await q("select rang from entretien_competences where entretien_id=$1 order by rang", [id])).map((x) => ({ rang: x.rang, note: 4, commentaire: "ok" }));
    const objs = [40, 30, 30].map((p, i) => ({ intitule: `Objectif ${i + 1}`, indicateur: "Indicateur", echeance: "2027-12-31", poids: p, mode: i === 0 ? "chiffre" : "qualitatif", cible: i === 0 ? "100000" : "", unite: "€" }));
    expect(await enregistrerEntretien(mgr, id, { bilan_evaluateur: "Bilan", competences: comps, evaluation_globale: 3, objectifs: [{ ...objs[0], cible: "0" }, objs[1], objs[2]] })).toMatchObject({ statut: "echec", code: "ENT_MESURE_CIBLE" });
    expect(await enregistrerEntretien(mgr, id, { bilan_evaluateur: "Bilan", competences: comps, evaluation_globale: 3, objectifs: objs })).toMatchObject({ statut: "ok" });
    for (const [f, a] of [["ent_soumettre", evaluateur], ["ent_prendre_connaissance", evalue], ["ent_finaliser", evaluateur]] as const) {
      expect(((await q(`select ${f}($1, $2, 'x') as r`, [id, a]))[0].r as { ok: boolean }).ok).toBe(true);
    }
    obj = (await q("select id from entretien_objectifs where entretien_id=$1 and rang=1", [id]))[0].id as string;
  }, 60000);
  afterAll(async () => { await db.close(); });

  it("la mesure saisie est relue dans la fiche de l'entretien (mode chiffré, cible 100 000 €)", async () => {
    const f = await ficheEntretien(mgr, id);
    expect(f.statut === "ok" && f.entretien.objectifs[0].mesure).toMatchObject({ mode: "chiffre", cible: 100000, unite: "€" });
  });
  it("RG-ENT-36 : la fiche distingue les compétences du poste (modèle Ventes) de celles de la personne (CSV), sans doublon", async () => {
    const f = await ficheEntretien(mgr, id);
    const l = f.statut === "ok" ? f.entretien.competences : [];
    const modele = (await q("select lower(btrim(libelle)) l from modele_competences mc join modeles_formulaire m on m.id = mc.modele_id where m.nom = 'Modèle Ventes' and m.type_campagne = 'annuel'")).map((x) => x.l);
    expect(l.filter((k) => k.origine === "poste").map((k) => k.competence.toLowerCase()).sort()).toEqual([...modele].sort());
    expect(l.some((k) => k.origine === "personne")).toBe(true);
    expect(new Set(l.map((k) => k.competence.toLowerCase())).size).toBe(l.length);
  });
  it("l'évalué propose 120 000 € : en attente ; il ne voit pas le repère RH ; l'évaluateur et le RH le voient après validation", async () => {
    expect(await majAvancement(moi, obj, { realise: 120000, commentaire: "Gros trimestre" })).toMatchObject({ statut: "ok", enAttente: true });
    const b1 = await blocEntretiensFiche(moi, evalue);
    expect(b1?.objectifs?.role).toBe("evalue");
    expect(b1?.objectifs?.liste[0]).toMatchObject({ proposition: { pct: 120 }, mesure: { pct: 0 }, repereRh: false });
    // RG-ENT-104 : l'évaluateur (vue manager) voit la mise à jour à valider, avec la valeur proposée ; aucun contenu n'est dans la ligne de notification ; le collaborateur n'en reçoit aucune
    const mgrVue = ctx(evaluateur, "MANAGER", "manager");
    const att = await misesAJourAValider(mgrVue);
    expect(att).toEqual([{ personneId: evalue, personne: expect.any(String), nombre: 1 }]);
    expect(JSON.stringify(att)).not.toContain("Gros trimestre");
    expect((await syntheseObjectifs(mgrVue))?.enAttente[0]).toMatchObject({ evaluateurMoi: true, propose: 120, commentaire: "Gros trimestre" });
    expect(await misesAJourAValider(moi)).toEqual([]);
    expect(await deciderAvancement(moi, obj, "valide", "")).toEqual({ statut: "refuse" });
    expect(await deciderAvancement(mgr, obj, "valide", "")).toMatchObject({ statut: "ok" });
    const b2 = await blocEntretiensFiche(moi, evalue);
    expect(b2?.objectifs?.liste[0]).toMatchObject({ mesure: { pct: 120, depasse: true }, proposition: null, repereRh: false });
    expect((await blocEntretiensFiche(mgr, evalue))?.objectifs?.liste[0].repereRh).toBe(true);
    expect((await blocEntretiensFiche(rh, evalue))?.objectifs?.liste[0].repereRh).toBe(true);
  });
  it("droits : le RH (lecture) et un collaborateur étranger ne mettent pas à jour ni ne valident ", async () => {
    expect(await majAvancement(rh, obj, { realise: 5 })).toEqual({ statut: "refuse" });
    expect(await deciderAvancement(rh, obj, "valide", "")).toEqual({ statut: "refuse" });
    const etranger = ctx(1004 === evalue ? 1005 : 1004, "COLLABORATEUR", "collaborateur");
    expect(await majAvancement(etranger, obj, { realise: 5 })).toEqual({ statut: "refuse" });
    expect(await majAvancement(moi, "pas-un-id", { realise: 5 })).toEqual({ statut: "refuse" });
  });
  it("contrôles : réalisé négatif refusé avec le bon message ; décision inconnue refusée", async () => {
    expect(await majAvancement(moi, obj, { realise: -1 })).toMatchObject({ statut: "echec", code: "ENT_AVANCEMENT_REALISE" });
    expect(await deciderAvancement(mgr, obj, "peut-etre", "")).toMatchObject({ statut: "echec", code: "ENT_AVANCEMENT_DECISION" });
  });
});
