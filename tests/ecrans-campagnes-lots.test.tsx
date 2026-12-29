// @vitest-environment node
/** Rendu des écrans RG-ENT-21 à 25 : ce que lit la personne (modification, états de campagne, suppression, annulation, lot, relance, tableau). */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/entretiens/actions", () => Object.fromEntries(
  "actionCampagnes actionCreerCampagne actionModifierCampagne actionSupprimerCampagne actionAnnulerCampagne actionPreparerLot actionConfirmerLot actionRelancerEvaluateurs actionLancerCampagne actionSuivi actionListe actionEntretien actionEnregistrer actionSoumettre actionVu actionFinaliser actionMajObjectif actionGrille actionPotentiel".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/entretiens" }));

import CampagnesClient from "@/components/entretiens/CampagnesClient";
import ModifierCampagne from "@/components/entretiens/ModifierCampagne";
import LotPotentiel from "@/components/entretiens/LotPotentiel";
import TalentsClient from "@/components/entretiens/TalentsClient";
import type { Grille } from "@/lib/entretiens/talents";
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

// Ligne de suivi complète (RG-ENT-29) : les champs calculés par le serveur ont une valeur neutre par défaut
type LS = import("@/lib/entretiens/campagnes").LigneSuivi;
const ligneSuivi = (o: Pick<LS, "id" | "evalue" | "evaluateur" | "evaluateurId" | "statut" | "statutLibelle" | "enRetard"> & Partial<LS>): LS => ({
  evalueId: 1042, service: "VENTES", inactif: false, estMoi: false, prochaineEtape: null, joursSansAction: null, derniereAction: null, frise: [], ...o,
});

const suivi = (o: Partial<SuiviVue> = {}, c: Partial<CampagneVue> = {}): SuiviVue => ({
  campagne: { ...base, ...c }, managersIncomplets: [], comptage: { total: 13, commences: 2, signes: 1 }, peutSupprimer: false, peutAnnuler: true, annulation: null,
  lignes: [
    ligneSuivi({ id: "a", evalue: "Alice A", evaluateur: "Marc M", evaluateurId: 1, statut: "annule", statutLibelle: "Annulé", enRetard: false }),
    ligneSuivi({ id: "b", evalue: "Cléo C", evaluateur: "Marc M", evaluateurId: 1, statut: "signe", statutLibelle: "Signé", enRetard: false }),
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
  it("campagne annulée : bandeau avec le motif (RH seul) et statut « Annulé » dans le tableau", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi({ peutAnnuler: false, annulation: { le: "2027-02-10T10:00:00Z", motif: "reorganisation", motifLibelle: "Réorganisation", complement: "Fusion de deux équipes" } }, { etat: "annulee", etatLibelle: "Annulée", signes: 1, total: 1 })} />);
    for (const t of ["Campagne annulée le 10/02/2027", "Motif : Réorganisation. Fusion de deux équipes", "Annulé"]) expect(h).toContain(t);
  });
  it("le formulaire d'annulation est fermé au départ ; le bouton « Annuler » est rouge (danger)", () => {
    const h = renderToString(<ActionsCampagne id="c1" nom="Annuel" comptage={{ total: 13, commences: 2, signes: 1 }} peutSupprimer={false} peutAnnuler />);
    expect(h).toContain("Actions sur la campagne");
    expect(h).not.toContain("Motif");
    expect(h).toMatch(/danger[^"]*"[^>]*>Annuler la campagne/);
  });
});

describe("RG-ENT-23 : potentiel en lot (page Talent, RH seul)", () => {
  const grille = (saisie: Grille["saisie"]): Grille => ({
    cases: [0, 1, 2].map(() => [0, 1, 2].map(() => [])), nonPositionnes: [], services: ["VENTES"], filtre: null, talents: [], peutSaisir: saisie !== null, saisie,
  });
  const ligne = (id: number, prenom: string) => ({ id, prenom, nom: "Durand", initiales: "XD", service: "VENTES", evaluation: null, potentiel: null });
  it("le RH voit le panneau « Saisie du potentiel en lot » et une case « Lot » par personne", () => {
    const h = renderToString(<TalentsClient sous="potentiel" grille={grille([ligne(1048, "Alice"), ligne(1052, "Bob")])} />);
    for (const t of ["Saisir le potentiel", "Ajouter Alice Durand au lot", "Lot"]) expect(h).toContain(t);
    expect(h.match(/type="checkbox"/g)).toHaveLength(2);
  });
  it("le manager ne voit ni panneau, ni case, ni saisie", () => {
    const h = renderToString(<TalentsClient grille={grille(null)} />);
    for (const t of ["Saisie du potentiel en lot", "Saisir le potentiel", "au lot"]) expect(h).not.toContain(t);
  });
  it("lot rempli : valeur par personne, « même valeur pour tous », récapitulatif sur demande ; confirmation absente avant le récapitulatif", () => {
    const h = renderToString(<LotPotentiel lot={{ 1048: "2", 1052: "" }} noms={{ 1048: "Alice Durand", 1052: "Bob Durand" }} onChange={() => {}} onFini={() => {}} />);
    for (const t of ["<strong>2</strong> personnes dans le lot, sur 50 au maximum", "Même valeur pour tout le lot", "Appliquer à tout le lot", "Vider le lot", "Potentiel de Alice Durand", "Voir le récapitulatif"]) expect(h).toContain(t);
    expect(h).not.toContain("Confirmer le lot");
  });
});

describe("RG-ENT-24 : relance en masse depuis le suivi de campagne", () => {
  const incomplets = [{ id: 1, nom: "Marc M", restants: 2, total: 3 }];
  it("campagne clôturée avec des retards : bouton « Relancer les évaluateurs » et mention « aucun courriel »", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi({ managersIncomplets: incomplets }, { etat: "cloturee", etatLibelle: "Clôturée", retardataires: 2 })} />);
    expect(h).toContain("Relancer les évaluateurs");
    expect(h).toContain("aucun courriel");
  });
  it("campagne ouverte (pas en retard) : aucun bouton de relance", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi({ managersIncomplets: incomplets })} />);
    expect(h).not.toContain("Relancer les évaluateurs");
  });
});

describe("RG-ENT-25 : tableau des non positionnés (écran)", () => {
  const personne = (id: number, prenom: string, o: Record<string, unknown> = {}) => ({ id, prenom, nom: "Durand", initiales: "XD", service: "VENTES", manque: "entretien manquant", evaluateur: "Marc M", contrat: "CDI", dernierSigne: null, evaluation: null, ...o });
  const g = (o: Partial<Grille>): Grille => ({ cases: [0, 1, 2].map(() => [0, 1, 2].map(() => [])), nonPositionnes: [], services: ["VENTES"], filtre: null, talents: [], saisie: null, peutSaisir: false, ...o });
  it("RH : colonnes Lot, Nom, Donnée manquante, Service, Évaluateur ; le choix des colonnes propose Potentiel, Type de contrat et la date du dernier entretien signé", () => {
    const h = renderToString(<TalentsClient sous="potentiel" panneauInitial="colonnes" grille={g({ saisie: [], peutSaisir: true, nonPositionnes: [personne(1047, "Pierre", { potentiel: 2 })] })} />);
    for (const t of ["Lot", "Nom", "Donnée manquante", "Service", "Évaluateur", "Évaluation globale", "Potentiel", "Type de contrat", "Dernier entretien annuel signé", "Ajouter Pierre Durand au lot"]) expect(h).toContain(t);
  });
  it("manager : jamais de colonne Potentiel ni de case de lot ; le choix des colonnes ne propose pas le potentiel", () => {
    const h = renderToString(<TalentsClient panneauInitial="colonnes" grille={g({ nonPositionnes: [personne(1047, "Pierre")] })} />);
    expect(h).toContain("Donnée manquante");
    expect(h).toContain("Type de contrat");
    expect(h).not.toMatch(/>Potentiel</);
    expect(h).not.toContain("au lot");
    expect(h).not.toContain("Lot<");
  });
  it("RH : sa propre ligne indique « Non communiqué » et sa case est désactivée", () => {
    const h = renderToString(<TalentsClient sous="potentiel" grille={g({ saisie: [], peutSaisir: true, maLigne: personne(1095, "Anne", { manque: "non communiqué", propreLigne: true }) })} />);
    expect(h).toContain("Non communiqué");
    expect(h).toContain("Ta propre ligne ne peut pas être ajoutée à un lot");
    expect(h).toMatch(/<input[^>]*disabled[^>]*>/);
  });
  it("personne à positionner : message « Tout le monde est positionné »", () => {
    expect(renderToString(<TalentsClient grille={g({})} />)).toContain("Tout le monde est positionné.");
  });
});

describe("Suivi de campagne simplifié (retour d'Elsa, D-099)", () => {
  it("RG-ENT-29 : un bloc de synthèse avec l'avancement, des cartes de compteurs cliquables (filtres), tableau, aucun « open »", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi()} />);
    expect(h).toContain("Synthèse de la campagne");
    for (const t of ["Filtrer par statut", "Brouillon", "En cours", "Soumis", "Signé", "En retard"]) expect(h).toContain(t);
    expect(h.match(/aria-pressed="false"/g)).toHaveLength(5);
    expect(h).not.toMatch(/<details[^>]*\bopen/);
    expect(h).not.toContain("blocChiffre");
  });
  it("les actions sont regroupées dans UN menu « Actions » ; sans droit d'action, pas de menu", () => {
    const avec = renderToString(<SuiviCampagne suivi={suivi()} />);
    expect(avec).toMatch(/<summary>Actions<\/summary>/);
    expect(avec.match(/<summary>Actions<\/summary>/g)).toHaveLength(1);
    const sans = renderToString(<SuiviCampagne suivi={suivi({ peutSupprimer: false, peutAnnuler: false })} />);
    expect(sans).not.toContain("<summary>Actions</summary>");
  });
  it("les évaluateurs en retard sont dans un bloc replié avec leur nombre", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi({ managersIncomplets: [{ id: 1, nom: "Marc M", restants: 2, total: 3 }] })} />);
    expect(h).toMatch(/<summary>[^]*?Évaluateurs en retard[^]*?<\/summary>/);
    expect(h).toContain("2 sur 3 à terminer");
  });
});
