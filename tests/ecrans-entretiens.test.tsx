// @vitest-environment node
/** Rendu des écrans du module Entretiens : ce que la personne lit (onglets par rôle, grille, objectifs, menu), sans accès à la base. */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/entretiens/actions", () => Object.fromEntries(
  "actionCampagnes actionCreerCampagne actionLancerCampagne actionSuivi actionListe actionEntretien actionEnregistrer actionSoumettre actionVu actionFinaliser actionMajObjectif actionGrille actionPotentiel".split(" ").map((n) => [n, vi.fn()]),
));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/entretiens" }));

import CampagnesClient from "@/components/entretiens/CampagnesClient";
import ListeEntretiens from "@/components/entretiens/ListeEntretiens";
import ObjectifsBloc from "@/components/entretiens/ObjectifsBloc";
import OngletsEntretiens from "@/components/entretiens/OngletsEntretiens";
import PanneauEntretien from "@/components/entretiens/PanneauEntretien";
import TalentsClient from "@/components/entretiens/TalentsClient";
import { entreesBas, entreesLaterales } from "@/components/coquille/navigation";
import { ongletsDisponibles } from "@/lib/entretiens/onglets";
import type { CtxRec } from "@/lib/entretiens/contexte";
import type { Grille } from "@/lib/entretiens/talents";

const ctx = (profil: CtxRec["moi"]["profil"], vue: CtxRec["vue"]): CtxRec => ({ moi: { id: 1, profil, prenom: "P", nom: "N" }, vue, dateRef: "2027-01-04", libelle: "P N", estRh: profil === "RH_ADMIN" && vue === "rh" });

describe("Onglets par rôle et par vue (une seule entrée de menu)", () => {
  it("RG-ENT-28 : RH : Campagnes, À réaliser, Talents ; manager : sans Campagnes, avec Mon équipe ; « Mes entretiens » seulement en vue Collaborateur", () => {
    expect(ongletsDisponibles(ctx("RH_ADMIN", "rh"))).toEqual(["campagnes", "pilotage", "formulaires", "a_realiser", "talents", "succession"]);
    expect(ongletsDisponibles(ctx("MANAGER", "manager"))).toEqual(["equipe", "talents"]);
    expect(ongletsDisponibles(ctx("COLLABORATEUR", "collaborateur"))).toEqual(["mes"]);
    expect(ongletsDisponibles(ctx("RH_ADMIN", "collaborateur"))).toEqual(["mes"]);
    expect(ongletsDisponibles(ctx("MANAGER", "collaborateur"))).toEqual(["mes"]);
  });
  it("un seul onglet : aucune barre d'onglets ; plusieurs : libellés lisibles", () => {
    expect(renderToString(<OngletsEntretiens actif="mes" disponibles={["mes"]} />)).toBe("");
    const h = renderToString(<OngletsEntretiens actif="talents" disponibles={["campagnes", "talents", "mes"]} />);
    for (const l of ["Campagnes", "Talents", "Mes entretiens"]) expect(h).toContain(l);
  });
  it("D-458 : « Mes évaluations à conduire » masqué à zéro, visible avec compteur sinon, toujours visible quand on est dessus", () => {
    const dispo = ["campagnes", "pilotage", "formulaires", "a_realiser", "talents", "succession"] as const;
    expect(renderToString(<OngletsEntretiens actif="campagnes" disponibles={[...dispo]} aConduire={0} />)).not.toContain("Mes évaluations à conduire");
    const h = renderToString(<OngletsEntretiens actif="campagnes" disponibles={[...dispo]} aConduire={2} />);
    expect(h).toContain("Mes évaluations à conduire");
    expect(renderToString(<OngletsEntretiens actif="a_realiser" disponibles={[...dispo]} aConduire={0} />)).toContain("Mes évaluations à conduire");
  });
  it("menu : une seule entrée « Entretiens et performance » (D-235) pour les trois rôles, sur écran large et sur téléphone", () => {
    for (const role of ["RH_ADMIN", "MANAGER", "COLLABORATEUR"] as const) {
      expect(entreesLaterales(role, 0).filter((e) => e.libelle === "Entretiens et performance")).toHaveLength(1);
      expect(entreesBas(role, 0).filter((e) => e.href === "/entretiens")).toHaveLength(1);
    }
  });
});

describe("Listes et campagnes", () => {
  it("liste : statut, retard, notification de la personne évaluée", () => {
    const h = renderToString(<ListeEntretiens lignes={[{ id: "a", evalue: "Julie MORIN", evalueId: 1042, service: "VENTES", evaluateur: "Olivier BERTRAND", campagne: "Entretien annuel 2027", type: "Annuel d'évaluation", statut: "soumis", statutLibelle: "Soumis", enRetard: true, prochaineEtape: "Le manager doit finaliser", joursSansAction: 9, notification: "Ton entretien est prêt à lire" }]} vide="Rien" montrerEvaluateur />);
    // D-698 : une seule pastille par ligne, le retard prime sur le statut
    for (const t of ["Julie MORIN", "Olivier BERTRAND", "En retard", "Ton entretien est prêt à lire"]) expect(h).toContain(t);
    expect(h).not.toContain("Soumis");
    expect(renderToString(<ListeEntretiens lignes={[]} vide="Aucun entretien à réaliser pour l'instant." />)).toContain("Aucun entretien à réaliser");
  });
  it("campagnes : avancement en % et mention des retards", () => {
    const h = renderToString(<CampagnesClient campagnes={[{ id: "c", nom: "Entretien annuel 2027", type: "annuel", typeLibelle: "Annuel d'évaluation", dateDebut: "2027-01-04", dateCloture: "2027-03-31", population: "Service VENTES", lancee: true, etat: "ouverte", etatLibelle: "Ouverte", populationType: "service", populationValeur: "VENTES", annules: 0, total: 13, signes: 2, pourcent: 15, retardataires: 1, repartition: {} }]} />);
    for (const t of ["15 %", "2 signés sur 13", "1 en retard", "04/01/2027", "Nouvelle campagne"]) expect(h).toContain(t);
  });
  it("panneau de l'entretien : s'ouvre sans planter", () => {
    expect(() => renderToString(<PanneauEntretien id="x" onFermer={() => {}} />)).not.toThrow();
  });
});

describe("9-box et objectifs", () => {
  const p = (id: number, prenom: string, nom: string) => ({ id, prenom, nom, initiales: prenom[0] + nom[0], service: "VENTES" });
  const grille: Grille = {
    cases: [0, 1, 2].map(() => [0, 1, 2].map(() => [])), nonPositionnes: [{ ...p(1047, "Pierre", "CHEVALIER"), manque: "entretien manquant" }], services: ["RH", "VENTES"], filtre: null,
    talents: [], saisie: null, peutSaisir: false,
  };
  grille.cases[2][2] = [p(1052, "Manon", "ROUSSEAU")];
  it("la grille montre les 9 cases, la personne positionnée, les non positionnés avec la donnée manquante, et pas de saisie pour un manager", () => {
    const h = renderToString(<TalentsClient grille={grille} />);
    for (const t of ["Performance forte", "Potentiel fort", "Manon R.", "Pierre CHEVALIER", "Entretien manquant", "Service", "Non positionnés"]) expect(h).toContain(t);
    expect(h).not.toContain("Saisir le potentiel");
  });
  it("le RH voit la saisie du potentiel", () => {
    const h = renderToString(<TalentsClient sous="potentiel" grille={{ ...grille, peutSaisir: true, saisie: [{ ...p(1052, "Manon", "ROUSSEAU"), evaluation: "Dépasse les attentes", potentiel: 3 }] }} />);
    expect(h).toContain("Saisir le potentiel");
  });
  it("RG-ENT-17 : historique avec flèche d'évolution ; C3 : jamais de potentiel dans le bloc de la fiche", () => {
    const h = renderToString(<ObjectifsBloc bloc={{ objectifs: null, historique: [{ entretienId: "e1", campagne: "Entretien annuel 2026", signeLe: "2026-03-10T09:00:00Z", evaluation: "Dépasse les attentes", evolution: "hausse" }] }} />);
    expect(h).toContain("Aucun objectif fixé");
    expect(h).toContain("Dépasse les attentes");
    expect(h).toContain("↑");
    expect(h).not.toMatch(/otentiel|9-box/);
  });
  it("RG-ENT-15 : objectif en retard lisible ; statut modifiable seulement si le serveur l'autorise", () => {
    const o = { id: "o1", intitule: "Développer le portefeuille", indicateur: "CA", echeance: "2026-10-31", poids: 40, statut: "en_cours" as const, statutLibelle: "En cours", commentaire: null, majLe: null, enRetard: true, historique: [], mesure: { mode: "qualitatif" as const, modeLibelle: "Qualitatif", cible: null, unite: null, sens: "augmenter" as const, depart: null, realise: null, pct: 0, depasse: false, commentaire: null }, etapes: [], proposition: null, repereRh: false, historiqueAvancement: [] };
    const bloc = (peut: boolean) => ({ historique: [], objectifs: { entretienId: "e", campagne: "Entretien annuel 2026", signeLe: "2026-03-10", liste: [o], peutMettreAJour: peut, role: (peut ? "evalue" : "lecture") as "evalue" | "lecture" } });
    expect(renderToString(<ObjectifsBloc bloc={bloc(false)} />)).toContain("En retard");
    expect(renderToString(<ObjectifsBloc bloc={bloc(false)} />)).not.toContain("<select");
    expect(renderToString(<ObjectifsBloc bloc={bloc(true)} />)).toContain("<select");
  });
  it("CDC §8.4 (8e passe) : sur la fiche, l'évaluateur change le statut ; la personne évaluée et les autres lisent seulement", () => {
    const o = { id: "o1", intitule: "Développer le portefeuille", indicateur: "CA", echeance: "2026-10-31", poids: 40, statut: "en_cours" as const, statutLibelle: "En cours", commentaire: null, majLe: null, enRetard: false, historique: [], mesure: { mode: "qualitatif" as const, modeLibelle: "Qualitatif", cible: null, unite: null, sens: "augmenter" as const, depart: null, realise: null, pct: 0, depasse: false, commentaire: null }, etapes: [], proposition: null, repereRh: false, historiqueAvancement: [] };
    const bloc = (role: "evalue" | "evaluateur" | "lecture") => ({ historique: [], objectifs: { entretienId: "e", campagne: "Entretien annuel 2026", signeLe: "2026-03-10", liste: [o], peutMettreAJour: role !== "lecture", role } });
    expect(renderToString(<ObjectifsBloc bloc={bloc("evaluateur")} lectureSeule />)).toContain("<select");
    expect(renderToString(<ObjectifsBloc bloc={bloc("evalue")} lectureSeule />)).not.toContain("<select");
    expect(renderToString(<ObjectifsBloc bloc={bloc("lecture")} lectureSeule />)).not.toContain("<select");
  });
});

import SuiviCampagne from "@/components/entretiens/SuiviCampagne";
import type { SuiviVue } from "@/lib/entretiens/campagnes";

// Ligne de suivi complète (RG-ENT-29) : les champs calculés par le serveur ont une valeur neutre par défaut
type LS = import("@/lib/entretiens/campagnes").LigneSuivi;
const ligneSuivi = (o: Pick<LS, "id" | "evalue" | "evaluateur" | "evaluateurId" | "statut" | "statutLibelle" | "enRetard"> & Partial<LS>): LS => ({
  evalueId: 1042, service: "VENTES", inactif: false, estMoi: false, prochaineEtape: null, joursSansAction: null, derniereAction: null, frise: [], ...o,
});

describe("Suivi d'une campagne : page à part, lecture seule", () => {
  const suivi: SuiviVue = {
    campagne: { id: "c1", nom: "Annuel 2027", type: "annuel", typeLibelle: "Annuel", dateDebut: "2027-01-01", dateCloture: "2027-03-01", population: "Tous les collaborateurs", lancee: true, etat: "ouverte", etatLibelle: "Ouverte", populationType: "tous", populationValeur: null, annules: 0, total: 3, signes: 1, pourcent: 33, repartition: {}, retardataires: 0 },
    managersIncomplets: [],
    // lecture seule du RH : aucune action de campagne proposée (les actions ont leurs propres tests, ecrans-campagnes-lots)
    comptage: { total: 3, commences: 2, signes: 1 }, peutSupprimer: false, peutAnnuler: false, annulation: null,
    lignes: [
      ligneSuivi({ id: "a", evalue: "Alice A", evaluateur: "Marc M", evaluateurId: 1, statut: "brouillon", statutLibelle: "Brouillon", enRetard: false }),
      ligneSuivi({ id: "b", evalue: "Bob B", evaluateur: "Marc M", evaluateurId: 1, statut: "soumis", statutLibelle: "Soumis", enRetard: false }),
      ligneSuivi({ id: "c", evalue: "Cléo C", evaluateur: "Marc M", evaluateurId: 1, statut: "signe", statutLibelle: "Signé", enRetard: false }),
    ],
  };
  it("titre, avancement (barre « Signés »), sans phrase de lecture seule (D-698), cartes de compteurs par statut, retour vers les campagnes, aucun bouton de modification", () => {
    const h = renderToString(<SuiviCampagne suivi={suivi} />);
    for (const t of ["Annuel 2027", "33 %", "Signés", "Brouillon", "En cours", "Soumis", "Synthèse de la campagne", "Collaborateur", "Évaluateur", "Prochaine étape", "Alice A", "Signé", "Retour aux campagnes", "/entretiens?onglet=campagnes"]) expect(h).toContain(t);
    // Le tableau commun apporte ses boutons de lecture (colonnes, filtres, tri) : aucun bouton de modification des entretiens.
    expect(h.replace(/Enregistrer ces filtres par défaut/g, "")).not.toMatch(/Modifier|Supprimer|Enregistrer|Signer|Valider/);
    expect(h).not.toMatch(/potentiel|9-box/i);
    expect(h).not.toContain("tu ne les modifies pas");
  });
});

describe("Page Talents : introduction et avancement (retour d'Elsa, D-099)", () => {
  const p = (id: number, prenom: string, nom: string) => ({ id, prenom, nom, initiales: prenom[0] + nom[0], service: "VENTES" });
  const g: Grille = { cases: [0, 1, 2].map(() => [0, 1, 2].map(() => [])), nonPositionnes: [{ ...p(1047, "Pierre", "CHEVALIER"), manque: "entretien manquant" }, { ...p(1048, "Alice", "DURAND"), manque: "potentiel manquant" }], services: ["VENTES"], filtre: null, talents: [], saisie: null, peutSaisir: false };
  g.cases[2][2] = [p(1052, "Manon", "ROUSSEAU")];
  it("état « 1 collaborateur positionné sur 3 », aide « Comment ça marche ? » repliée", () => {
    const h = renderToString(<TalentsClient grille={g} />);
    for (const t of ["entretien annuel signé", "le service RH saisit le potentiel", "grille 9-box", "1 collaborateur positionné sur 3", "Comment ça marche ?"]) expect(h).toContain(t);
    expect(h).not.toMatch(/<details[^>]*\bopen/);
  });
  it("jamais le potentiel ni la 9-box du collaborateur : sa ligne reste « Non communiqué »", () => {
    const h = renderToString(<TalentsClient grille={{ ...g, maLigne: { ...p(1004, "Moi", "MEME"), manque: "entretien manquant", propreLigne: true } as never }} />);
    expect(h).toContain("Non communiqué");
    expect(h).toContain("Tu ne vois jamais ta propre case ni ton propre potentiel.");
  });
});

describe("Succession : réservée à la RH (RG-ENT-54)", () => {
  it("l'onglet n'existe ni pour le manager ni pour le collaborateur", () => {
    expect(ongletsDisponibles(ctx("MANAGER", "manager"))).not.toContain("succession");
    expect(ongletsDisponibles(ctx("COLLABORATEUR", "collaborateur"))).not.toContain("succession");
    expect(ongletsDisponibles(ctx("RH_ADMIN", "manager"))).not.toContain("succession");
  });
});
