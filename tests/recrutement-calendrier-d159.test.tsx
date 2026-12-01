/**
 * D-159, RG-REC-26 : calendrier des entretiens façon agenda (Jour, Semaine, Mois ; grille horaire) ; D-158 : bouton « Planifier un entretien ».
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import { minutesDe, plageHeures, positionVerticale, voies } from "@/lib/recrutement/calendrier-vue";
import CalendrierEntretiens from "@/components/recrutement/CalendrierEntretiens";
import type { CreneauVue } from "@/lib/recrutement/entretiens";

vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionAjouterNote actionAjouterVivier actionFiche actionFichierCv actionLienCv actionNotes actionAvertissementsEntretien actionInterlocuteurs actionPlanifierEntretien actionStatutEntretien actionLienVisio actionGrille actionEnregistrerGrille".split(" ").map((n) => [n, vi.fn()])));
vi.mock("@/app/(app)/recrutement/actions-carriere", () => ({ actionEffacerCarriere: vi.fn(), actionSupprimerCvCarriere: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }), usePathname: () => "/" }));

const c = (id: string, heure: string, dureeMinutes: number, x: Partial<CreneauVue> = {}): CreneauVue => ({
  id, date: "2026-12-01", heure, dureeMinutes, type: "Visio", statut: "planifie", aRenseigner: false, candidat: "Christophe FONTAINE", poste: "Gestionnaire paie", offreId: "o1", interlocuteurs: ["Isabelle CHEVALIER"], candidatureId: "cand-1", lienVisio: "https://meet.example.org/abc", ...x,
});

describe("Grille horaire (fonctions pures)", () => {
  it("plage 8 h – 19 h par défaut, élargie pour qu'aucun entretien ne soit caché", () => {
    expect(plageHeures([])).toEqual({ debut: 8, fin: 19 });
    expect(plageHeures([c("a", "06:30", 60), c("b", "19:30", 60)])).toEqual({ debut: 6, fin: 21 });
  });
  it("position et hauteur en % de la plage", () => {
    const p = positionVerticale(c("a", "14:20", 45), { debut: 8, fin: 19 });
    expect(p.haut).toBeCloseTo(((14 * 60 + 20 - 8 * 60) / (11 * 60)) * 100, 5);
    expect(p.hauteur).toBeCloseTo((45 / (11 * 60)) * 100, 5);
    expect(minutesDe("09:05")).toBe(545);
  });
  it("créneaux qui se chevauchent : côte à côte ; créneaux successifs : une seule voie", () => {
    const r = voies([c("a", "10:00", 60), c("b", "10:30", 60), c("c", "14:00", 30)]);
    expect(r.map((x) => [x.creneau.id, x.voie, x.nbVoies])).toEqual([["a", 0, 2], ["b", 1, 2], ["c", 0, 1]]);
  });
});

describe("Calendrier : trois vues", () => {
  const base = { reference: "2026-12-01", aujourdhui: "2026-12-01", creneaux: [c("a", "14:20", 45), c("b", "10:00", 60, { statut: "realise" })] };
  it("Semaine : sélecteur Jour / Semaine / Mois, heures à gauche, entretiens positionnés, aujourd'hui marqué", () => {
    const h = renderToString(<CalendrierEntretiens {...base} vue="semaine" du="2026-11-30" au="2026-12-06" />).replaceAll("<!-- -->", "");
    for (const v of ["Jour", "Semaine", "Mois"]) expect(h).toContain(`>${v}</a>`);
    expect(h).toMatch(/aria-current="page" href="[^"]*vue=semaine[^"]*">Semaine<\/a>/);
    expect(h).toContain("09:00");
    expect(h).toContain("14:00");
    expect(h).toContain("Christophe FONTAINE");
    expect(h).toContain("Aujourd&#x27;hui");
    // D-178 : le rendez-vous est un bouton (clic = fiche du candidat) avec une infobulle de détails ; plus de lien vers l'offre
    expect(h).toContain("Ouvrir la fiche du candidat.");
    expect(h).toContain('role="tooltip"');
    expect(h).toContain("Avec Isabelle CHEVALIER");
    expect(h).toContain("Visio : meet.example.org");
    expect(h).not.toContain("https://meet.example.org/abc"); // jamais le lien entier dans le calendrier
    expect(h).not.toContain('href="/recrutement/offres/o1"');
    expect(h).toContain('href="/recrutement/calendrier?vue=jour&amp;date=2026-12-01"'); // clic sur un jour : vue Jour
  });
  it("Jour : une seule colonne avec les heures", () => {
    const h = renderToString(<CalendrierEntretiens {...base} vue="jour" du="2026-12-01" au="2026-12-01" />).replaceAll("<!-- -->", "");
    expect(h).toMatch(/aria-current="page" href="[^"]*vue=jour[^"]*">Jour<\/a>/);
    expect(h).toContain('data-jours="1"');
    expect(h).toContain("mardi 1 décembre 2026");
  });
  it("Mois : grille de dates avec puces, « + n autres » au-delà de 3", () => {
    const beaucoup = [1, 2, 3, 4, 5].map((i) => c(`m${i}`, `0${i + 7}:00`, 30));
    const h = renderToString(<CalendrierEntretiens {...base} creneaux={beaucoup} vue="mois" du="2026-12-01" au="2026-12-31" />).replaceAll("<!-- -->", "");
    expect(h).toMatch(/aria-current="page" href="[^"]*vue=mois[^"]*">Mois<\/a>/);
    expect(h).toContain("+ 2 autres");
    expect(h).toContain("décembre 2026");
  });
});
