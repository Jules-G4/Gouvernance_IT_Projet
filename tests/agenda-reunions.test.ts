// @vitest-environment node
/** D-693 (RG-CAL-06 à 13, matrice AGE-06 à 11) : réunions de l'agenda commun sur les vraies migrations (PGlite) et règles pures. */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseEntretiens } from "./aides-entretiens";
import { lignesDesReunions } from "@/lib/agenda/rappels";
import { periode, navigation, lireVue, heurePlus } from "@/lib/agenda/regles";
import { estCleInvitation } from "@/lib/agenda/invitations";
import { compterNotifications, etatReunion, invitationsEnAttente, lireSaisie, vueReunion, type Invitation, type ReunionBrute } from "@/lib/agenda/reunions-regles";

let db: PGlite;
let org: number, a: number, b: number, tiers: number, parti: number;
const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows as Record<string, unknown>[];
const enregistrer = async (o: Partial<{ id: string | null; par: number; titre: string; jour: string; debut: string; fin: string; salle: string | null; autre: string | null; invites: number[] }> = {}) => {
  const v = { id: null, par: org, titre: "Point paie", jour: "2027-12-07", debut: "10:00", fin: "11:00", salle: "Salle Atlas" as string | null, autre: null, invites: [a, b], ...o };
  return (await q("select agenda_enregistrer($1,$2,$3,$4,$5,$6,$7,$8,'secret',$9) as r", [v.id, v.par, v.titre, v.jour, v.debut, v.fin, v.salle, v.autre, v.invites]))[0].r as { ok: boolean; code?: string; id: string };
};
const repondre = async (id: string, qui: number, r: string) => (await q("select agenda_repondre($1,$2,$3) as r", [id, qui, r]))[0].r as { ok: boolean; code?: string };
const annuler = async (id: string, qui: number) => (await q("select agenda_annuler($1,$2) as r", [id, qui]))[0].r as { ok: boolean; code?: string };
const reponses = async (id: string) => Object.fromEntries((await q("select collaborateur_id, reponse from agenda_invitations where reunion_id=$1", [id])).map((x) => [x.collaborateur_id, x.reponse]));

beforeAll(async () => {
  db = await baseEntretiens(true);
  const actifs = (await q("select id_collaborateur i from collaborateurs where public.est_actif(date_embauche, date_fin_contrat) order by 1")).map((x) => x.i as number);
  [org, a, b, tiers] = actifs;
  parti = (await q("select id_collaborateur i from collaborateurs where not public.est_actif(date_embauche, date_fin_contrat) limit 1"))[0].i as number;
}, 120000);
afterAll(async () => { await db.close(); });

describe("RG-CAL-06 à 12 : réunions en base", () => {
  let id: string;
  it("RG-CAL-06, 07 : créer avec invités « En attente », journal sans contenu", async () => {
    const r = await enregistrer();
    expect(r.ok).toBe(true);
    id = r.id;
    expect(await reponses(id)).toEqual({ [a]: "en_attente", [b]: "en_attente" });
    const journal = JSON.stringify(await q("select * from agenda_journal"));
    expect(journal).toContain("creee");
    expect(journal).not.toMatch(/secret|Point paie|Atlas/);
  });
  it("RG-CAL-06 : titre, date, horaires et lieu contrôlés ; RG-CAL-07 : invité inactif refusé", async () => {
    expect((await enregistrer({ titre: "  " })).code).toBe("AGENDA_TITRE");
    expect((await enregistrer({ jour: "2026-01-05" })).code).toBe("AGENDA_DATE");
    expect((await enregistrer({ jour: "2028-01-05" })).code).toBe("AGENDA_DATE");
    expect((await enregistrer({ fin: "09:45" })).code).toBe("AGENDA_HORAIRE");
    expect((await enregistrer({ debut: "10:05" })).code).toBe("AGENDA_HORAIRE");
    expect((await enregistrer({ salle: "Salle Inconnue" })).code).toBe("AGENDA_VALEUR");
    expect((await enregistrer({ salle: null, invites: [parti] })).code).toBe("AGENDA_INVITE");
    expect((await enregistrer({ salle: null, par: parti })).code).toBe("AGENDA_INTROUVABLE");
  });
  it("RG-CAL-12 : même salle refusée si les créneaux se recouvrent, sans rien dire de l'autre réunion", async () => {
    const r = await enregistrer({ par: tiers, debut: "10:30", fin: "11:30", invites: [] });
    expect(r).toEqual({ ok: false, code: "AGENDA_SALLE_OCCUPEE" });
    expect((await enregistrer({ par: tiers, debut: "11:00", fin: "12:00", invites: [] })).ok).toBe(true);
    expect((await enregistrer({ par: tiers, salle: "Salle Dune", invites: [] })).ok).toBe(true);
  });
  it("RG-CAL-08 : seul un invité répond, et peut changer sa réponse", async () => {
    expect((await repondre(id, tiers, "acceptee")).code).toBe("AGENDA_INTROUVABLE");
    expect((await repondre(id, org, "acceptee")).code).toBe("AGENDA_INTROUVABLE");
    expect((await repondre(id, a, "en_attente")).ok).toBe(false);
    expect((await repondre(id, a, "acceptee")).ok).toBe(true);
    expect((await repondre(id, a, "refusee")).ok).toBe(true);
    expect((await repondre(id, a, "acceptee")).ok).toBe(true);
  });
  it("RG-CAL-09 : l'organisateur seul modifie ; un nouvel horaire remet les réponses à zéro", async () => {
    expect((await enregistrer({ id, par: a })).code).toBe("AGENDA_INTROUVABLE");
    expect((await enregistrer({ id, titre: "Point paie (bis)" })).ok).toBe(true);
    expect((await reponses(id))[a]).toBe("acceptee");
    expect((await enregistrer({ id, debut: "09:00", fin: "10:00", invites: [a] })).ok).toBe(true);
    expect(await reponses(id)).toEqual({ [a]: "en_attente" });
  });
  it("RG-CAL-10 : annuler libère la salle ; plus rien n'est modifiable", async () => {
    expect((await annuler(id, a)).code).toBe("AGENDA_INTROUVABLE");
    expect((await annuler(id, org)).ok).toBe(true);
    expect((await repondre(id, a, "acceptee")).code).toBe("AGENDA_ANNULEE");
    expect((await enregistrer({ id })).code).toBe("AGENDA_ANNULEE");
    expect((await enregistrer({ par: tiers, debut: "09:00", fin: "10:00", invites: [] })).ok).toBe(true);
  });
  it("RG-CAL-08, 09 : après le début, plus de réponse, de modification ni d'annulation", async () => {
    const r = await enregistrer({ salle: null, jour: "2027-12-08" });
    await db.query("update agenda_reunions set jour = '2026-03-02' where id=$1", [r.id]);
    expect((await repondre(r.id, a, "acceptee")).code).toBe("AGENDA_COMMENCEE");
    expect((await annuler(r.id, org)).code).toBe("AGENDA_COMMENCEE");
    expect((await enregistrer({ id: r.id, salle: null })).code).toBe("AGENDA_COMMENCEE");
  });
});

const brute: ReunionBrute = { id: "r1", organisateur: 1, titre: "Point", jour: "2027-01-07", debut: "10:00", fin: "11:00", salle: "Salle Atlas", autreLieu: null, description: null, annulee: false };
const inv: Invitation[] = [{ reunion: "r1", personne: 2, reponse: "acceptee" }, { reunion: "r1", personne: 3, reponse: "en_attente" }];
const noms = new Map([[1, "Manon A"], [2, "Hugo B"], [3, "Sarah C"]]);
const vue = (moi: number, r = brute) => vueReunion(r, inv, moi, noms, "2027-01-04 09:00");

describe("RG-CAL-08, 11, 13 : ce que chacun voit", () => {
  it("un tiers ne voit rien ; l'organisateur voit toutes les réponses, un invité la sienne", () => {
    expect(vue(9)).toBeNull();
    expect(vue(1)!.invites.map((i) => i.reponse)).toEqual(["acceptee", "en_attente"]);
    expect(vue(3)!.invites.map((i) => i.reponse)).toEqual([null, "en_attente"]);
    expect(etatReunion(vue(1)!)).toBe("Acceptée par 1 sur 2");
    expect(etatReunion(vue(3)!)).toBe("À répondre");
  });
  it("RG-CAL-13 (D-708) : une ligne nommée par invitation ; les annulations restent un nombre", () => {
    const l = lignesDesReunions([vue(3)!, vue(3, { ...brute, id: "r1", annulee: true })!]);
    expect(l.map((x) => x.texte)).toEqual(["Point · invitation de Manon A : jeudi 7 janvier, 10:00–11:00", "1 réunion annulée"]);
    expect(l[0].lien.href).toBe("/calendrier?vue=semaine&date=2027-01-07&invitation=reu-r1");
    expect(lignesDesReunions([vue(1)!])).toEqual([]);
    expect(compterNotifications([vue(1)!])).toEqual({ aRepondre: null, annulees: null });
  });
  it("RG-CAL-14 : vue Jour", () => {
    expect(lireVue("jour")).toBe("jour");
    expect(periode("jour", "2027-01-07").jours).toEqual(["2027-01-07"]);
    expect(navigation("jour", "2027-12-31").suivant).toBeNull();
  });
  it("la saisie du navigateur est nettoyée", () => {
    const s = lireSaisie({ id: "x", titre: " T ", jour: "2027-02-30", debut: "10:00", fin: "11:00", lieu: "autre", autre: "Visio", description: "", invites: ["2", "abc"] });
    expect(s).toEqual({ code: "AGENDA_DATE" });
    expect(lireSaisie({ id: "x", titre: " T ", jour: "2027-02-03", debut: "10:00", fin: "11:00", lieu: "autre", autre: "Visio", description: "", invites: ["2", "abc"] }).valeurs)
      .toEqual({ id: null, titre: "T", jour: "2027-02-03", debut: "10:00", fin: "11:00", salle: null, autre: "Visio", description: null, invites: [2] });
  });
});

describe("RG-CAL-19, 20 (D-708) : grille et invitations", () => {
  it("heure de fin d'un créneau, bornée à la journée", () => {
    expect(heurePlus("14:00", 90)).toBe("15:30");
    expect(heurePlus("23:30", 60)).toBe("23:59");
  });
  it("clé d'invitation : réunion ou entretien avec un identifiant valide, rien d'autre", () => {
    const id = "00000000-0000-4000-8000-000000000000";
    expect(estCleInvitation(`reu-${id}`)).toBe(true);
    expect(estCleInvitation(`ent-${id}`)).toBe(true);
    for (const v of [id, `abs-${id}`, "reu-1", "ent-", undefined, [`reu-${id}`]]) expect(estCleInvitation(v)).toBe(false);
  });
  it("une réunion acceptée, refusée, annulée ou commencée n'est plus une invitation", () => {
    expect(invitationsEnAttente([vue(3)!]).length).toBe(1);
    expect(invitationsEnAttente([vue(2)!, vue(1)!, vue(3, { ...brute, annulee: true })!])).toEqual([]);
    expect(invitationsEnAttente([vueReunion(brute, inv, 3, noms, "2027-01-07 10:00")!])).toEqual([]);
  });
});
