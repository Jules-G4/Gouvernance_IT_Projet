// @vitest-environment node
/**
 * Bandeau « Événements » de l'accueil (D-429, RG-GTA-187) : stories des entretiens de recrutement des 7 prochains jours.
 * Droits : la lecture passe par rappelEntretiens (RH : ses offres ; manager : ses offres rattachées) ; collaborateur ou panne : rien.
 */
import { prerender } from "react-dom/static";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const H = vi.hoisted(() => ({ ctx: "actif" as string, creneaux: [] as unknown, erreur: false }));
vi.mock("@/lib/recrutement/contexte", () => ({ contexteRec: async () => ({ etat: H.ctx, ctx: { dateRef: "2026-12-14" } }) }));
vi.mock("@/lib/recrutement/entretiens", () => ({ rappelEntretiens: async () => { if (H.erreur) throw new Error("x"); return H.creneaux; } }));

const rendu = async (el: ReactElement) => {
  const { prelude } = await prerender(el);
  const r = prelude.getReader(); let t = "";
  for (;;) { const { done, value } = await r.read(); if (done) break; t += new TextDecoder().decode(value); }
  return t;
};
const cr = (id: string, date: string, heure: string, candidat: string, poste: string) => ({ id, date, heure, candidat, poste, dureeMinutes: 45, type: "x", statut: "planifie", aRenseigner: false, offreId: "o", interlocuteurs: [], candidatureId: "c", lienVisio: null });

describe("Entretien prévu de l'accueil (RG-GTA-187)", () => {
  beforeEach(() => { H.ctx = "actif"; H.creneaux = []; H.erreur = false; });
  it("libellé du jour : « Aujourd'hui » puis jour abrégé et date", async () => {
    const { libelleJourEvenement } = await import("@/components/accueil/EvenementsAccueil");
    expect(libelleJourEvenement("2026-12-14", "2026-12-14")).toBe("Aujourd'hui");
    expect(libelleJourEvenement("2026-12-15", "2026-12-14")).toBe("mar. 15/12");
  });
  it("entretiens triés par date puis heure, heure, candidat et poste affichés, bouton qui ouvre la fiche et la grille (D-440)", async () => {
    H.creneaux = [cr("2", "2026-12-16", "10:00", "Zoé Martin", "Chargé de paie"), cr("1", "2026-12-14", "09:30", "Léa Durand", "Développeur")];
    const { default: Ev } = await import("@/components/accueil/EvenementsAccueil");
    const h = await rendu((await Ev())!);
    expect(h).toContain("Entretien prévu");
    expect(h.indexOf("Léa Durand")).toBeLessThan(h.indexOf("Zoé Martin"));
    expect(h).toContain("09:30");
    expect(h).toContain("Développeur");
    expect(h).toContain("Aujourd&#x27;hui");
    expect(h).not.toContain("Événements");
    expect(h).toContain("Ouvrir la fiche et la grille d&#x27;évaluation");
  });
  it("rien à afficher : aucun encart ; non concerné (null), compte inactif ou panne : rien, jamais d'erreur", async () => {
    const { default: Ev } = await import("@/components/accueil/EvenementsAccueil");
    expect(await Ev()).toBeNull();
    H.creneaux = null;
    expect(await Ev()).toBeNull();
    H.creneaux = [cr("1", "2026-12-14", "09:30", "A B", "P")];
    H.ctx = "inactif";
    expect(await Ev()).toBeNull();
    H.ctx = "actif"; H.erreur = true;
    expect(await Ev()).toBeNull();
  });
});
