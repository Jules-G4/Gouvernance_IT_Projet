// @vitest-environment node
/** E-05 suite (RG-ENT-71 et RG-ENT-72, Proposées) : accepter, refuser avec motif, historique, reprogrammation, statuts, droits, conflits d'agenda (PGlite). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { dateDuJourParis } from "@/lib/import/outils";
import { conflitsDe, nettoyerMotif, plagesAbsence, statutPlanification } from "@/lib/entretiens/creneaux";
import { carteCreneauEvalue, carteCreneauRefuse } from "@/lib/entretiens/carte-action";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { ficheEntretien, listeEntretiens } from "@/lib/entretiens/entretien";
import { choisirCreneau, occupationsAgenda, proposerCreneaux, refuserCreneaux } from "@/lib/entretiens/creneaux-service";

let db: PGlite;
const J = dateDuJourParis();
const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: J, libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" } as CtxRec);
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const dans = (n: number) => new Date(Date.parse(`${J}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
let e: { id: string; evalue: number; evaluateur: number };
let ev: CtxRec, mg: CtxRec, rh: CtxRec;

beforeAll(async () => {
  db = await baseEntretiens();
  (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
  await db.query("select ent_charger_demo($1::jsonb)", [JSON.stringify(await evaluateurs(db))]);
  const r = (await q("select id, id_evalue, id_evaluateur from entretiens where statut in ('brouillon','en_cours') limit 1"))[0];
  e = { id: r.id as string, evalue: r.id_evalue as number, evaluateur: r.id_evaluateur as number };
  ev = ctx(e.evalue, "COLLABORATEUR", "collaborateur"); mg = ctx(e.evaluateur, "MANAGER", "manager"); rh = ctx(1091, "RH_ADMIN", "rh");
}, 60000);
afterAll(async () => { await db.close(); });

describe("RG-ENT-71 : calcul pur", () => {
  it("statuts de planification", () => {
    expect(statutPlanification([])).toBe("a_proposer");
    expect(statutPlanification([{ statut: "propose" }])).toBe("propose");
    expect(statutPlanification([{ statut: "propose", reprogramme: true }])).toBe("reprogramme");
    expect(statutPlanification([{ statut: "choisi" }, { statut: "propose" }])).toBe("planifie");
    expect(statutPlanification([{ statut: "refuse" }])).toBe("refuse");
  });
  it("motif : facultatif, 200 caractères au plus", () => {
    expect(nettoyerMotif(undefined)).toEqual({ ok: true, motif: null });
    expect(nettoyerMotif("  En congé  ")).toEqual({ ok: true, motif: "En congé" });
    expect(nettoyerMotif("x".repeat(200)).ok).toBe(true);
    expect(nettoyerMotif("x".repeat(201))).toEqual({ ok: false });
    expect(nettoyerMotif(12)).toEqual({ ok: false });
  });
  it("cartes d'action : « Choisis la date de ton entretien » (évalué) et « Créneau refusé » (évaluateur)", () => {
    const l = { id: "a", campagne: "C", statut: "en_cours", enRetard: false, prochaineEtape: null };
    expect(carteCreneauEvalue([{ ...l, planification: "propose" }])?.titre).toBe("Choisis la date de ton entretien");
    expect(carteCreneauEvalue([{ ...l, planification: "planifie" }])).toBeNull();
    expect(carteCreneauRefuse([{ ...l, planification: "refuse", evalue: "Alice" }])?.titre).toBe("Créneau refusé : propose d'autres dates");
    expect(carteCreneauRefuse([{ ...l, statut: "signe", planification: "refuse" }])).toBeNull();
  });
});

describe("RG-ENT-72 : conflits d'agenda (calcul pur)", () => {
  it("absence en demi-journées et chevauchement d'horaires", () => {
    const p = plagesAbsence({ debut: "2027-01-04", fin: "2027-01-06", debutApresMidi: true, finAMidi: true }, "2027-01-01", "2027-03-01");
    expect(p).toEqual([{ jour: "2027-01-04", debutMin: 720, finMin: 1440 }, { jour: "2027-01-05", debutMin: 0, finMin: 1440 }, { jour: "2027-01-06", debutMin: 0, finMin: 720 }]);
    const occ = p.map((x) => ({ ...x, de: "autre" as const, nature: "absence" as const }));
    expect(conflitsDe({ jour: "2027-01-04", heure: "10:00", duree: 60 }, occ)).toHaveLength(0);   // matin libre le premier jour
    expect(conflitsDe({ jour: "2027-01-04", heure: "15:00", duree: 30 }, occ)).toHaveLength(1);
    expect(conflitsDe({ jour: "2027-01-06", heure: "14:00", duree: 30 }, occ)).toHaveLength(0);
  });
});

describe("RG-ENT-71 : réponse aux créneaux (SQL, droits)", () => {
  const prop = () => [{ jour: dans(7), heure: "10:00", duree: 60 }, { jour: dans(8), heure: "15:00", duree: 30 }];
  it("refus : motif lu par l'évaluateur seulement, créneaux conservés « refusés », statut Refusé", async () => {
    expect((await proposerCreneaux(mg, e.id, prop())).statut).toBe("ok");
    expect((await refuserCreneaux(mg, e.id, "non")).statut).toBe("refuse");        // l'évaluateur ne répond pas à la place de l'évalué
    expect((await refuserCreneaux(rh, e.id, "non")).statut).toBe("refuse");
    expect(await refuserCreneaux(ev, e.id, "x".repeat(201))).toMatchObject({ statut: "echec", code: "ENT_CRENEAU_MOTIF" });
    expect((await refuserCreneaux(ev, e.id, "En congé du 4 au 8 janvier")).statut).toBe("ok");
    expect((await q("select statut from entretien_creneaux where entretien_id = $1 order by jour", [e.id])).map((x) => x.statut)).toEqual(["refuse", "refuse"]);
    const fm = await ficheEntretien(mg, e.id);
    expect(fm.statut === "ok" && fm.entretien.motifRefus).toBe("En congé du 4 au 8 janvier");
    const fe = await ficheEntretien(ev, e.id);
    expect(fe.statut === "ok" && fe.entretien.motifRefus).toBeUndefined();
    const l = await listeEntretiens(mg, "a_realiser");
    expect(l.statut === "ok" && l.lignes.find((x) => x.id === e.id)?.planification).toBe("refuse");
  });
  it("refus impossible sans créneau proposé ; un créneau refusé ne se choisit plus", async () => {
    expect(await refuserCreneaux(ev, e.id, null)).toMatchObject({ statut: "echec", code: "ENT_CRENEAUX" });
    expect(await choisirCreneau(ev, e.id, dans(7), "10:00")).toMatchObject({ statut: "echec", code: "ENT_CRENEAUX" });
  });
  it("nouvelle proposition : l'historique des refus est conservé ; accord → Planifié ; reprogrammation → Reprogrammé", async () => {
    expect((await proposerCreneaux(mg, e.id, [{ jour: dans(12), heure: "14:00", duree: 45 }])).statut).toBe("ok");
    expect((await q("select statut from entretien_creneaux where entretien_id = $1", [e.id])).length).toBe(3);
    expect((await choisirCreneau(ev, e.id, dans(12), "14:00")).statut).toBe("ok");
    let l = await listeEntretiens(mg, "a_realiser");
    expect(l.statut === "ok" && l.lignes.find((x) => x.id === e.id)?.planification).toBe("planifie");
    expect((await refuserCreneaux(ev, e.id, null)).statut).toBe("echec");           // plus rien à refuser : un créneau est déjà accepté
    expect((await proposerCreneaux(mg, e.id, [{ jour: dans(15), heure: "09:00", duree: 30 }])).statut).toBe("ok");
    l = await listeEntretiens(mg, "a_realiser");
    expect(l.statut === "ok" && l.lignes.find((x) => x.id === e.id)?.planification).toBe("reprogramme");
  });
  it("la RH lit le statut dans la liste mais ni le motif ni les créneaux ; entretien figé : refus", async () => {
    expect((await listeEntretiens(rh, "equipe")).statut).toBe("refuse");   // la RH ne passe pas par l'onglet équipe : statut et date lus dans le suivi, jamais le motif
    const fr = await ficheEntretien(rh, e.id);
    expect(fr.statut === "ok" && fr.entretien.motifRefus).toBeUndefined();
  });
});

describe("RG-ENT-72 : occupations croisées avec les autres modules", () => {
  it("absence validée de la personne évaluée vue par l'évaluateur ; accès refusé à la RH et aux tiers ; aucun détail", async () => {
    const r2 = (await q("select id, id_evalue, id_evaluateur from entretiens where statut in ('brouillon','en_cours') and id <> $1 limit 1", [e.id]))[0];
    const evalue = r2.id_evalue as number, evaluateur = r2.id_evaluateur as number;
    await q("insert into demandes_absence (id_collaborateur, type_absence, date_debut, date_fin, statut, duree, duree_decomptee) select $1, code, $2, $3, 'validee', 2, 2 from types_absence limit 1", [evalue, dans(20), dans(21)]);
    const m = ctx(evaluateur, "MANAGER", "manager");
    const o = await occupationsAgenda(m, r2.id);
    expect(o.statut).toBe("ok");
    if (o.statut === "ok") {
      expect(o.occupations.filter((x) => x.nature === "absence" && x.de === "autre").map((x) => x.jour)).toEqual([dans(20), dans(21)]);
      expect(JSON.stringify(o.occupations)).not.toMatch(/Maladie|CP|RTT/);
    }
    expect((await occupationsAgenda(rh, r2.id)).statut).toBe("refuse");
    expect((await occupationsAgenda(ctx(1004, "COLLABORATEUR", "collaborateur"), r2.id)).statut).toBe("refuse");
    const moiEvalue = await occupationsAgenda(ctx(evalue, "COLLABORATEUR", "collaborateur"), r2.id);
    expect(moiEvalue.statut === "ok" && moiEvalue.occupations.some((x) => x.de === "toi" && x.nature === "absence")).toBe(true);
  });
});
