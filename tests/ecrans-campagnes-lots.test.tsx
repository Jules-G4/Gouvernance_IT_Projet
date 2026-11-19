// @vitest-environment node
/** Rendu des écrans RG-ENT-21 à 25 : ce que lit la personne (modification, états de campagne, suppression, annulation, lot, relance, tableau). */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/entretiens/actions", () => Object.fromEntries(
  "actionCampagnes actionCreerCampagne actionModifierCampagne actionLancerCampagne actionSuivi actionListe actionEntretien actionEnregistrer actionSoumettre actionVu actionFinaliser actionMajObjectif actionGrille actionPotentiel".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/entretiens" }));

import CampagnesClient from "@/components/entretiens/CampagnesClient";
import ModifierCampagne from "@/components/entretiens/ModifierCampagne";
import type { CampagneVue } from "@/lib/entretiens/campagnes";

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
