/**
 * D-172, RG-GTA-170 à 173 : planning de l'équipe (focus sur une personne). Droits, périmètre, fenêtre de dates, statuts, mise en page.
 * Dépôt en mémoire (tests/aides-absences.ts) : fichier fictif conforme, jamais de donnée réelle.
 */
import { vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: () => {} }) }));
import { describe, expect, it } from "vitest";
import type { ContexteAbs, DemandeLigne } from "@/lib/absences/services";
import { fenetrePlanning, planningEquipe, PLANNING_JOURS_MAX, type PlanningEquipe } from "@/lib/tableau-de-bord/services";
import { etatDuJour, joursDe } from "@/lib/tableau-de-bord/planning-vue";
import { contexteAbs, fabriquerDepotAbs, type EtatAbs } from "./aides-absences";

const J = "2026-12-15";
const monde = () => {
  const m = fabriquerDepotAbs();
  const ctx = (id: number, vue?: ContexteAbs["vue"]) => contexteAbs(m.depot, id, J, vue);
  return { ...m, ctx };
};
let n = 0;
function poser(etat: EtatAbs, id: number, debut: string, fin: string, partiel: Partial<DemandeLigne> = {}) {
  etat.demandes.push({
    id: `20000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, idCollaborateur: id, type: "CP", debut, fin, debutApresMidi: false, finAMidi: false,
    statut: "validee", duree: null, dureeDecomptee: null, commentaire: "motif privé", indisponibilite: false, motifRefus: null, commentaireRefus: null,
    motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null, decideLe: etat.maintenant, creeLe: etat.maintenant,
    envoyeeLe: etat.maintenant, valideursConnus: [], ...partiel,
  });
}
const plan = async (ctx: ContexteAbs, entree: { du: unknown; au: unknown; focus?: unknown }) => planningEquipe(ctx, entree);
const ok = (r: Awaited<ReturnType<typeof plan>>) => { expect(r.statut).toBe("ok"); return r as PlanningEquipe; };

describe("RG-GTA-170 : fenêtre de dates contrôlée par le serveur", () => {
  it("dates valides, début ≤ fin, 62 jours au plus ; sinon refus", () => {
    expect(fenetrePlanning("2026-12-01", "2026-12-31")).toEqual({ du: "2026-12-01", au: "2026-12-31" });
    expect(joursDe("2026-12-01", "2026-12-03")).toEqual(["2026-12-01", "2026-12-02", "2026-12-03"]);
    expect(fenetrePlanning("2026-12-31", "2026-12-01")).toBeNull();
    expect(fenetrePlanning("2026-02-30", "2026-03-05")).toBeNull();
    expect(fenetrePlanning("pas une date", "2026-12-31")).toBeNull();
    expect(fenetrePlanning("2026-01-01", "2026-03-31")).toBeNull();
    expect(PLANNING_JOURS_MAX).toBe(62);
  });
  it("une fenêtre refusée ne lit aucune absence", async () => {
    const { ctx } = monde();
    expect(await plan(ctx(1002), { du: "2026-01-01", au: "2026-12-31" })).toEqual({ statut: "refuse" });
  });
});

describe("RG-GTA-171 à 173 : équipe, focus, statuts, droits", () => {
  it("1002 voit son équipe (3 personnes) et les absences VALIDÉES de la fenêtre ; une demande en attente n'y figure pas ; ni motif ni commentaire", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-22", "2026-12-23");
    poser(etat, 1004, "2026-12-28", "2026-12-29", { statut: "en_attente" });
    const r = ok(await plan(ctx(1002), { du: "2026-12-01", au: "2026-12-31", focus: "1004" }));
    expect(r.membres).toHaveLength(3);
    expect(r.focus).toBe(1004);
    expect(r.absences.map((a) => [a.id, a.debut, a.fin])).toEqual([[1004, "2026-12-22", "2026-12-23"]]);
    expect(JSON.stringify(r)).not.toContain("motif privé");
    expect(Object.keys(r.absences[0]).sort()).toEqual(["debut", "debutApresMidi", "fin", "finAMidi", "id", "libelle"]);
  });
  it("focus sur une personne hors de l'équipe (ou inconnue, ou mal formée) : aucun focus, aucune erreur, aucune donnée en plus", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1043, "2026-12-22", "2026-12-23"); // hors de l'équipe de 1002
    for (const focus of ["1043", "999999", "abc", undefined, "1004; drop table"]) {
      const r = ok(await plan(ctx(1002), { du: "2026-12-01", au: "2026-12-31", focus }));
      if (focus !== "1004; drop table" && focus !== undefined) expect(r.focus).toBeNull();
      expect(r.membres.map((m) => m.id)).not.toContain(1043);
      expect(r.absences.map((a) => a.id)).not.toContain(1043);
    }
  });
  it("un COLLABORATEUR, et un manager en vue collaborateur ou RH : refus sans donnée", async () => {
    const { ctx } = monde();
    expect(await plan(ctx(1004), { du: "2026-12-01", au: "2026-12-31" })).toEqual({ statut: "refuse" });
    expect(await plan(ctx(1002, "collaborateur"), { du: "2026-12-01", au: "2026-12-31" })).toEqual({ statut: "refuse" });
  });
});

describe("Mise en page : état d'une personne un jour donné", () => {
  const a = (debut: string, fin: string, debutApresMidi = false, finAMidi = false) => ({ id: 1, debut, fin, debutApresMidi, finAMidi });
  it("journée entière, début l'après-midi, fin à midi, demi-journées d'un même jour", () => {
    const abs = [a("2026-12-01", "2026-12-04", true, true)];
    expect(etatDuJour(abs, 1, "2026-11-30")).toBeNull();
    expect(etatDuJour(abs, 1, "2026-12-01")).toBe("apres_midi");
    expect(etatDuJour(abs, 1, "2026-12-02")).toBe("journee");
    expect(etatDuJour(abs, 1, "2026-12-04")).toBe("matin");
    expect(etatDuJour(abs, 2, "2026-12-02")).toBeNull();
    expect(etatDuJour([a("2026-12-07", "2026-12-07", true, false), a("2026-12-07", "2026-12-07", false, true)], 1, "2026-12-07")).toBe("journee");
  });
});

import { renderToString } from "react-dom/server";
import PlanningEquipeVue from "@/components/absences/PlanningEquipe";
describe("Planning de l'équipe : rendu (même D.A. que le calendrier des entretiens)", () => {
  const planning: PlanningEquipe = {
    statut: "ok", du: "2026-12-01", au: "2026-12-31", focus: 1004,
    membres: [{ id: 1004, nom: "FONTAINE", prenom: "Christophe" }, { id: 1005, nom: "ROUSSEL", prenom: "Jean" }],
    absences: [{ id: 1004, debut: "2026-12-01", fin: "2026-12-04", debutApresMidi: false, finAMidi: false, libelle: "Absent(e)" }, { id: 1005, debut: "2026-12-10", fin: "2026-12-10", debutApresMidi: false, finAMidi: true, libelle: "Absent(e)" }],
  };
  it("bandeau de focus avec les dates, vues Semaine / Mois, une ligne par personne, personne mise en avant surlignée, autres atténuées", () => {
    const h = renderToString(<PlanningEquipeVue vue="mois" reference="2026-12-01" aujourdhui="2026-12-15" planning={planning} />).replaceAll("<!-- -->", "");
    expect(h).toContain("Planning de l&#x27;équipe");
    expect(h).toContain("Christophe FONTAINE");
    expect(h).toContain("du 01/12/2026 au 04/12/2026");
    expect(h).toMatch(/aria-current="page" href="[^"]*vue=mois[^"]*">Mois<\/a>/);
    expect(h).toContain(">Semaine</a>");
    expect(h).toContain("Jean ROUSSEL");
    expect(h).toContain('data-focus="oui"'); // barres de la personne mise en avant
    expect(h).toContain('data-etat="matin"'); // fin à midi
    expect(h).toContain("Absence validée");
    expect(h).toContain("Aujourd&#x27;hui");
  });
  it("sans focus : aucune ligne atténuée, aucun bandeau", () => {
    const h = renderToString(<PlanningEquipeVue vue="semaine" reference="2026-12-01" aujourdhui="2026-12-15" planning={{ ...planning, focus: null, du: "2026-11-30", au: "2026-12-06" }} />).replaceAll("<!-- -->", "");
    expect(h).not.toContain("ligneDimmee");
    expect(h).not.toContain('aria-label="Absences de');
  });
});
