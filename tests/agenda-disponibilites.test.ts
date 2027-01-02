// RG-CAL-21 (D-720) : « Pas disponible » — calculs purs et lecture des sources (base simulée), jamais la source ni le motif
import { beforeEach, describe, expect, it, vi } from "vitest";

const base: Record<string, Record<string, unknown>[] | "panne"> = {};
vi.mock("@/lib/supabase/admin", () => ({
  adminServeur: () => ({
    from: (table: string) => {
      const filtres: ((x: Record<string, unknown>) => boolean)[] = [];
      const q: Record<string, unknown> = {
        select: () => q, limit: () => q, or: () => q,
        eq: (c: string, v: unknown) => (filtres.push((x) => x[c] === v), q),
        neq: (c: string, v: unknown) => (filtres.push((x) => x[c] !== v), q),
        is: (c: string, v: unknown) => (filtres.push((x) => (x[c] ?? null) === v), q),
        in: (c: string, v: unknown[]) => (filtres.push((x) => v.map(String).includes(String(x[c]))), q),
        lte: (c: string, v: string) => (filtres.push((x) => String(x[c]) <= v), q),
        gte: (c: string, v: string) => (filtres.push((x) => String(x[c]) >= v), q),
        then: (ok: (r: unknown) => unknown) => {
          const t = base[table] ?? [];
          return ok(t === "panne" ? { data: null, error: {} } : { data: t.filter((x) => filtres.every((f) => f(x))), error: null });
        },
      };
      return q;
    },
  }),
}));

import { occupes } from "@/lib/agenda/disponibilites";
import { lireDemande, personnesPrises } from "@/lib/agenda/disponibilites-regles";

const J = "2027-01-07";
const demande = (debut = "10:00", fin = "11:00") => ({ jour: J, debut, fin, invites: [1, 2, 3, 4, 5, 6] });
const R = "00000000-0000-4000-8000-000000000001";

beforeEach(() => { for (const k of Object.keys(base)) delete base[k]; });

describe("RG-CAL-21 : calculs", () => {
  it("deux créneaux qui se touchent ne se recouvrent pas", () => {
    const p = [{ personne: 1, debutMin: 540, finMin: 600 }, { personne: 2, debutMin: 630, finMin: 690 }];
    expect(personnesPrises([1, 2], p, "10:00", "10:30")).toEqual([]);
    expect(personnesPrises([1, 2], p, "09:45", "10:45")).toEqual([1, 2]);
  });
  it("rien n'est lu pour un jour passé, un horaire inversé, sans invité ou au-delà de 30", () => {
    const b = { jour: J, debut: "10:00", fin: "11:00", invites: ["2", "2", "x"] };
    expect(lireDemande(b, "2027-01-02")?.invites).toEqual([2]);
    expect(lireDemande(b, "2027-01-08")).toBeNull();
    expect(lireDemande({ ...b, fin: "10:00" }, "2027-01-02")).toBeNull();
    expect(lireDemande({ ...b, invites: [] }, "2027-01-02")).toBeNull();
    expect(lireDemande({ ...b, invites: Array.from({ length: 31 }, (_, i) => i + 1) }, "2027-01-02")).toBeNull();
  });
});

describe("RG-CAL-21 : sources", () => {
  beforeEach(() => {
    base.demandes_absence = [
      { id_collaborateur: 1, date_debut: J, date_fin: J, debut_apres_midi: false, fin_a_midi: false, statut: "validee" },
      { id_collaborateur: 6, date_debut: J, date_fin: J, debut_apres_midi: false, fin_a_midi: false, statut: "en_attente" },
    ];
    base.agenda_reunions = [{ id: R, organisateur_id: 2, jour: J, debut: "10:30:00", fin: "11:30:00", annulee_le: null }];
    base.agenda_invitations = [{ reunion_id: R, collaborateur_id: 3, reponse: "acceptee" }, { reunion_id: R, collaborateur_id: 6, reponse: "en_attente" }];
    base.entretien_creneaux = [{ entretien_id: "e1", jour: J, heure: "10:00", duree_min: 60, statut: "choisi" }];
    base.entretiens = [{ id: "e1", id_evaluateur: 4, id_evalue: 99, statut: "en_cours" }];
    base.evenements_calendrier = [{ auteur_id: 5, debut: `${J}T09:30:00Z`, duree_minutes: 30 }]; // 10:30 à Paris
  });

  it("absence validée, réunion organisée ou acceptée, entretien choisi, événement personnel ; pas l'attente", async () => {
    expect(await occupes(9, demande(), null)).toEqual([1, 2, 3, 4, 5]);
    expect(await occupes(9, demande("14:00", "15:00"), null)).toEqual([1]); // absence à la journée
  });
  it("la réunion modifiée ne compte pas pour son organisateur, mais compte si un autre envoie son identifiant", async () => {
    expect(await occupes(2, demande(), R)).toEqual([1, 4, 5]);
    expect(await occupes(9, demande(), R)).toEqual([1, 2, 3, 4, 5]);
  });
  it("une source en panne : échec, jamais « Disponible » à tort", async () => {
    base.entretien_creneaux = "panne";
    await expect(occupes(9, demande(), null)).rejects.toThrow();
  });
});
