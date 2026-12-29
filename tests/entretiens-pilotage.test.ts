// @vitest-environment node
/** Cockpit RH « Pilotage des entretiens » (RG-ENT-73) : calculs purs, droits des 3 rôles (appel direct), aucune donnée d'entretien (PGlite). */
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { calculerPilotage, joursEntre, type EntretienPil } from "@/lib/entretiens/pilotage";
import { baseEntretiens, clientPglite, evaluateurs } from "./aides-entretiens";

vi.mock("@/lib/supabase/admin", () => ({ adminServeur: () => (globalThis as unknown as { __client: unknown }).__client, motDePasseDemo: () => null }));
import type { CtxRec } from "@/lib/entretiens/contexte";
import { vuePilotage } from "@/lib/entretiens/pilotage-service";

const c1 = { id: "c1", nom: "Annuel 2026", typeLibelle: "Entretien annuel", dateCloture: "2026-12-31", etat: "ouverte" as const };
const e = (o: Partial<EntretienPil>): EntretienPil => ({ campagneId: "c1", evalueId: 1, evaluateurId: 10, statut: "brouillon", service: "RH", aCreneau: false, ...o });

describe("RG-ENT-73 : calculs", () => {
  it("jours entre deux dates", () => { expect(joursEntre("2026-12-15", "2026-12-31")).toBe(16); expect(joursEntre("2026-12-31", "2026-12-15")).toBe(-16); });
  it("avancement, alertes, services et évaluateurs à relancer", () => {
    const v = calculerPilotage([c1, { ...c1, id: "c2", nom: "Fermée", etat: "cloturee" }],
      [e({ statut: "signe" }), e({ evalueId: 2, statut: "en_cours" }), e({ evalueId: 3, evaluateurId: 11, service: "IT", statut: "signe" }), e({ evalueId: 4, aCreneau: true }), e({ campagneId: "c2", statut: "signe" })],
      "2026-12-20", (id) => `M${id}`);
    expect(v.kpi.campagnesOuvertes).toBe(1);                 // la clôturée sans retardataire n'est pas suivie
    expect(v.kpi.pourcent).toBe(50);                         // 2 signés sur 4 (la campagne c2 n'est pas suivie)
    expect(v.kpi.nonPlanifies).toBe(1);                      // en cours sans créneau ; l'entretien avec créneau est exclu
    expect(v.campagnes[0]).toMatchObject({ pourcent: 50, joursRestants: 11, urgence: "proche" });
    expect(v.services.every((x) => x.masque)).toBe(true);    // D-499 : services de moins de 5 personnes masqués
    expect(v.managers[0]).toMatchObject({ id: 10, restants: 2, enRetard: 0 });  // clôture non dépassée : pas encore relançable (D-496)
  });
  it("D-499 (PT-07) : sous 5 personnes évaluées, le service est masqué et ses nombres sont à 0 ; dès 5, il s'affiche", () => {
    const cinq = [1, 2, 3, 4, 5].map((n) => e({ evalueId: n, statut: n <= 2 ? "signe" : "en_cours" }));
    const v = calculerPilotage([c1], [...cinq, e({ evalueId: 9, evaluateurId: 11, service: "IT", statut: "signe" })], "2026-12-15", () => "M");
    expect(v.services[0]).toMatchObject({ service: "RH", masque: false, total: 5, signes: 2, pourcent: 40 });
    expect(v.services[1]).toEqual({ service: "IT", masque: true, total: 0, signes: 0, pourcent: 0 });   // aucune valeur exploitable dans la réponse
  });
  it("campagne clôturée avec retardataires : suivie et « en retard » ; entretiens annulés ignorés", () => {
    const v = calculerPilotage([{ ...c1, dateCloture: "2026-12-10" }], [e({ statut: "en_cours" }), e({ evalueId: 2, statut: "annule" })], "2026-12-15", () => "M");
    expect(v.campagnes[0]).toMatchObject({ total: 1, retardataires: 1, joursRestants: -5, urgence: "retard" });
    expect(v.managers[0]).toMatchObject({ id: 10, restants: 1, enRetard: 1 });                        // relançable (D-496)
  });
});

describe("RG-ENT-73 : droits", () => {
  let db: PGlite;
  const ctx = (id: number, profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id, profil, prenom: "P", nom: `N${id}` }, vue, dateRef: "2026-12-15", libelle: `P N${id}`, estRh: profil === "RH_ADMIN" && vue === "rh" } as CtxRec);
  beforeAll(async () => {
    db = await baseEntretiens();
    (globalThis as unknown as { __client: unknown }).__client = clientPglite(db);
    await db.query("select ent_charger_demo($1::jsonb)", [JSON.stringify(await evaluateurs(db))]);
  }, 60000);
  afterAll(async () => { await db.close(); });
  it("la RH en vue RH lit les chiffres ; manager, collaborateur et RH en vue collaborateur sont refusés", async () => {
    const r = await vuePilotage(ctx(1091, "RH_ADMIN", "rh"));
    expect(r.statut).toBe("ok");
    expect(JSON.stringify(r)).not.toMatch(/bilan|commentaire|potentiel|note/i);
    for (const x of [ctx(1002, "MANAGER", "manager"), ctx(1004, "COLLABORATEUR", "collaborateur"), ctx(1091, "RH_ADMIN", "collaborateur"), ctx(1091, "RH_ADMIN", "manager")]) {
      expect((await vuePilotage(x)).statut).toBe("refuse");
    }
  });
});
