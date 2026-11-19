// @vitest-environment node
/** Rendu des écrans RG-ENT-21 à 25 : ce que lit la personne (modification, états de campagne, suppression, annulation, lot, relance, tableau). */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/entretiens/actions", () => Object.fromEntries(
  "actionCampagnes actionCreerCampagne actionModifierCampagne actionSupprimerCampagne actionAnnulerCampagne actionLancerCampagne actionSuivi actionListe actionEntretien actionEnregistrer actionSoumettre actionVu actionFinaliser actionMajObjectif actionGrille actionPotentiel".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/entretiens" }));

import CampagnesClient from "@/components/entretiens/CampagnesClient";
import ModifierCampagne from "@/components/entretiens/ModifierCampagne";
import ActionsCampagne from "@/components/entretiens/ActionsCampagne";
import SuiviCampagne from "@/components/entretiens/SuiviCampagne";
import type { CampagneVue, SuiviVue } from "@/lib/entretiens/campagnes";

const base: CampagneVue = {
  id: "c1", nom: "Entretien annuel 2027", type: "annuel", typeLibelle: "Annuel d'évaluation", dateDebut: "2027-01-04", dateCloture: "2027-03-31", population: "Service VENTES",
  lancee: true, etat: "ouverte", etatLibelle: "Ouverte", populationType: "service", populationValeur: "VENTES", total: 13, signes: 1, annules: 0, pourcent: 8, retardataires: 0, repartition: {},
};

describe("RG-ENT-21 : modifier une campagne", () => {
  it("campagne lancée : seuls le nom et la clôture sont proposés, avec l'explication", () => {
    const h = renderToString(<ModifierCampagne campagne={base} onFini={() => {}} />);
    expect(h).toContain("Nom");
    expect(h).toContain("Date de clôture");
    expect(h).toContain("tu peux changer son nom et sa date de clôture");
    for (const absent of ["Date de début", "Population", "Type"]) expect(h).not.toContain(`>${absent}`);
  });
  it("brouillon : tout se modifie", () => {
    const h = renderToString(<ModifierCampagne campagne={{ ...base, lancee: false, etat: "brouillon", etatLibelle: "À lancer", total: 0, signes: 0 }} onFini={() => {}} />);
    for (const t of ["Nom", "Type", "Date de début", "Date de clôture", "Population", "Service"]) expect(h).toContain(t);
    expect(h).not.toContain("tu peux changer son nom et sa date de clôture");
  });
  it("la carte propose « Modifier » sauf pour une campagne annulée, qui affiche son état et ses entretiens conservés", () => {
    const h = renderToString(<CampagnesClient campagnes={[
      base, { ...base, id: "c2", nom: "Ancienne campagne", lancee: true, etat: "annulee", etatLibelle: "Annulée", signes: 2, annules: 11, total: 2 },
      { ...base, id: "c3", nom: "À venir", lancee: false, etat: "brouillon", etatLibelle: "À lancer" },
    ]} />);
    expect(h.match(/>Modifier</g)).toHaveLength(2);
    expect(h).toContain("Ouverte");
    expect(h).toContain("Annulée");
    expect(h).toContain("Campagne annulée : 2 entretiens signés conservés, 11 annulés.");
    expect(h).toContain("Ouvrir la campagne");
    expect(h).toContain("/entretiens/campagnes/c3");
  });
});

const suivi = (o: Partial<SuiviVue> = {}, c: Partial<CampagneVue> = {}): SuiviVue => ({
  campagne: { ...base, ...c }, managersIncomplets: [], comptage: { total: 13, commences: 2, signes: 1 }, peutSupprimer: false, peutAnnuler: true, annulation: null,
  lignes: [
    { id: "a", evalue: "Alice A", evaluateur: "Marc M", evaluateurId: 1, statut: "annule", statutLibelle: "Annulé", enRetard: false },
    { id: "b", evalue: "Cléo C", evaluateur: "Marc M", evaluateurId: 1, statut: "signe", statutLibelle: "Signé", enRetard: false },
  ], ...o,
});

describe("RG-ENT-22 : boutons sur la page de suivi", () => {
  it("campagne dont un entretien est commencé : « Annuler la campagne » seulement, avec l'explication", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi()} />);
    expect(h).toContain("Annuler la campagne");
    expect(h).not.toContain("Supprimer la campagne");
    expect(h).toContain("ne peut plus être supprimée, seulement annulée");
  });
  it("aucun entretien commencé : les deux boutons ; campagne annulée : aucun bouton", () => {
    const deux = renderToString(<SuiviCampagne suivi={suivi({ peutSupprimer: true, comptage: { total: 13, commences: 0, signes: 0 } })} />);
    expect(deux).toContain("Supprimer la campagne");
    expect(deux).toContain("Annuler la campagne");
    const aucun = renderToString(<SuiviCampagne suivi={suivi({ peutSupprimer: false, peutAnnuler: false })} />);
    expect(aucun).not.toContain("Supprimer la campagne");
    expect(aucun).not.toContain("Annuler la campagne");
  });
  it("campagne annulée : bandeau avec le motif (RH seul), bloc « Annulés » et statut « Annulé » dans le tableau", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi({ peutAnnuler: false, annulation: { le: "2027-02-10T10:00:00Z", motif: "reorganisation", motifLibelle: "Réorganisation", complement: "Fusion de deux équipes" } }, { etat: "annulee", etatLibelle: "Annulée", signes: 1, total: 1 })} />);
    for (const t of ["Campagne annulée le 10/02/2027", "Motif : Réorganisation. Fusion de deux équipes", "Annulés", "Annulé"]) expect(h).toContain(t);
  });
  it("le formulaire d'annulation est fermé au départ ; le bouton « Annuler » est rouge (danger)", () => {
    const h = renderToString(<ActionsCampagne id="c1" nom="Annuel" comptage={{ total: 13, commences: 2, signes: 1 }} peutSupprimer={false} peutAnnuler />);
    expect(h).toContain("Actions sur la campagne");
    expect(h).not.toContain("Motif");
    expect(h).toMatch(/danger[^"]*"[^>]*>Annuler la campagne/);
  });
});
