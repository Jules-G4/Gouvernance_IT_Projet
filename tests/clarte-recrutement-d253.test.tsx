/**
 * D-253 (Q-REC-UX-01) : clarté du module Recrutement : menu « ⋯ », ordre des onglets, compteurs, filtre des demandes, onglets en classeur.
 */
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/recrutement" }));
import MenuActions from "@/components/ui/MenuActions";
import DemandesClient from "@/components/recrutement/DemandesClient";
import OngletsRecrutement from "@/components/recrutement/OngletsRecrutement";
import type { DemandeVue } from "@/lib/recrutement/demandes";

const demande = (id: string, statut: DemandeVue["statut"]): DemandeVue => ({ id, intitule: `Poste ${id}`, codeService: "IT", nbPostes: 1, typeContrat: "CDI", justification: "Charge accrue sur le projet.", statut, motifDecision: null, creeLe: "2026-12-04T10:00:00Z", offreId: null, offreStatut: null, managerNom: "A F", proposition: null });

describe("D-253 menu « ⋯ Plus d'actions »", () => {
  it("fermé au départ : un seul bouton avec nom accessible ; rien si aucune entrée", () => {
    const h = renderToString(<MenuActions entrees={[{ libelle: "Dupliquer", onSelect: () => {} }]} />);
    expect(h).toContain('aria-label="Plus d&#x27;actions"');
    expect(h).toContain('aria-haspopup="menu"');
    expect(h).not.toContain("Dupliquer");
    expect(renderToString(<MenuActions entrees={[]} />)).toBe("");
  });
  it("se ferme au clic ailleurs et à Échap", () => {
    const src = readFileSync("src/components/ui/MenuActions.tsx", "utf8");
    expect(src).toContain('addEventListener("pointerdown"');
    expect(src).toContain('e.key === "Escape"');
  });
});

describe("D-253 onglets du recrutement", () => {
  it("RH : Demandes, Offres, Vivier, Calendrier (D-267 : plus d'onglet Statistiques) ; manager : Demandes, Offres, Calendrier", () => {
    const ordre = (h: string, ts: string[]) => ts.map((t) => h.indexOf(`>${t}<`));
    const rh = renderToString(<OngletsRecrutement actif="offres" rh />);
    const o = ordre(rh, ["Demandes", "Offres", "Vivier", "Calendrier"]);
    expect(rh).not.toContain(">Statistiques<");
    expect(o.every((i) => i >= 0) && [...o].sort((a, b) => a - b).join() === o.join()).toBe(true);
    const mgr = renderToString(<OngletsRecrutement actif="offres" rh={false} candidats />);
    expect(mgr).not.toMatch(/Vivier|Statistiques|Onboarding/);
    expect(mgr.indexOf(">Demandes<")).toBeLessThan(mgr.indexOf(">Offres<"));
    expect(mgr.indexOf(">Offres<")).toBeLessThan(mgr.indexOf(">Calendrier<"));
  });
  it("compteur sur « Demandes » seulement s'il y a des demandes à traiter", () => {
    expect(renderToString(<OngletsRecrutement actif="offres" rh demandes={2} />)).toMatch(/Demandes[\s\S]{0,80}>2</);
    expect(renderToString(<OngletsRecrutement actif="offres" rh demandes={0} />)).not.toMatch(/Demandes[\s\S]{0,80}>0</);
  });
  it("style « classeur » : onglet actif blanc relié au contenu avec barre indigo en haut", () => {
    const css = readFileSync("src/components/ui/ui.module.css", "utf8");
    expect(css).toMatch(/\.onglet \{[^}]*border-radius: var\(--jules-radius-champ\) var\(--jules-radius-champ\) 0 0/s);
    expect(css).toMatch(/\.onglet\[aria-current="page"\][^{]*\{[^}]*background: var\(--jules-blanc\)/s);
  });
});

describe("D-253 demandes : filtre par statut", () => {
  it("RH : arrive sur « À faire » (seules les demandes en attente), avec les compteurs de chaque statut", () => {
    const h = renderToString(<DemandesClient rh demandes={[demande("a", "en_attente"), demande("b", "acceptee"), demande("c", "refusee")]} />);
    expect(h).toContain("À faire (1)");
    expect(h).toContain("Acceptées (1)");
    expect(h).toContain("Refusées (1)");
    expect(h).toContain("Toutes (3)");
    expect(h).toContain("Poste a");
    expect(h).not.toContain("Poste b");
    expect(h).not.toContain("Poste c");
  });
  it("manager : arrive sur « À faire » au départ (D-530)", () => {
    const h = renderToString(<DemandesClient rh={false} demandes={[demande("a", "en_attente"), demande("b", "acceptee")]} />);
    expect(h).toContain("Poste a");
    expect(h).not.toContain("Poste b");
  });
});
