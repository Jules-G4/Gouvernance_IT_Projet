// @vitest-environment node
/**
 * Module C, lot 0 du 14/12/2026 : prochaine étape, frise, « sans action », pastilles (RG-ENT-29), onglet indisponible (RG-ENT-28, C-08).
 * Calculs purs et rendu des écrans ; les droits sur la base sont testés dans entretiens-services.test.ts (CT-ENT-28 à 31).
 */
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/entretiens" }));
vi.mock("@/app/(app)/entretiens/actions", () => ({ actionPotentiel: vi.fn(), actionConfirmerLot: vi.fn(), actionPreparerLot: vi.fn() }));

import OngletIndisponible, { MESSAGE_ONGLET_INCONNU } from "@/components/entretiens/OngletIndisponible";
import PastilleStatut from "@/components/entretiens/PastilleStatut";
import SuiviLignes from "@/components/entretiens/SuiviLignes";
import TalentsClient from "@/components/entretiens/TalentsClient";
import type { Grille } from "@/lib/entretiens/talents";
import { MESSAGE_PROPRE_ENTRETIEN } from "@/lib/entretiens/entretien";
import type { LigneSuivi } from "@/lib/entretiens/campagnes";
import { ETAPES, frise, joursSansAction, PASTILLE_STATUT, prochaineEtape, SEUIL_SANS_ACTION } from "@/lib/entretiens/regles";

describe("RG-ENT-29 : prochaine étape", () => {
  it("brouillon, en cours, soumis (vu ou non), signé : le bon acteur", () => {
    expect(prochaineEtape("brouillon", false, true)).toBe("Le manager doit commencer");
    expect(prochaineEtape("en_cours", false, true)).toBe("Le manager remplit");
    expect(prochaineEtape("soumis", false, true)).toBe("Le collaborateur doit prendre connaissance");
    expect(prochaineEtape("soumis", true, true)).toBe("Le manager doit finaliser");
    expect(prochaineEtape("signe", true, true)).toBe("Terminé");
  });
  it("V3 : évaluateur non MANAGER (RH_ADMIN) : « L'évaluateur » à la place de « Le manager » ; la prise de connaissance reste celle du collaborateur", () => {
    expect(prochaineEtape("brouillon", false, false)).toBe("L'évaluateur doit commencer");
    expect(prochaineEtape("soumis", true, false)).toBe("L'évaluateur doit finaliser");
    expect(prochaineEtape("soumis", false, false)).toBe("Le collaborateur doit prendre connaissance");
  });
  it("annulé et non réalisé (départ) : aucune étape", () => {
    expect(prochaineEtape("annule", false, true)).toBeNull();
    expect(prochaineEtape("non_realise_depart", false, true)).toBeNull();
  });
});

describe("RG-ENT-29 : sans action depuis N jours (V2 : seuil 7 jours)", () => {
  it("entretien En cours inchangé depuis 9 jours au 21/12/2026 : 9", () => {
    expect(SEUIL_SANS_ACTION).toBe(7);
    expect(joursSansAction("en_cours", "2026-12-12T10:00:00Z", "2026-12-21")).toBe(9);
  });
  it("sous le seuil : null ; au seuil exact (7 jours) : 7", () => {
    expect(joursSansAction("en_cours", "2026-12-16T10:00:00Z", "2026-12-21")).toBeNull();
    expect(joursSansAction("brouillon", "2026-12-14T10:00:00Z", "2026-12-21")).toBe(7);
  });
  it("signé, annulé, non réalisé : jamais de « sans action »", () => {
    for (const st of ["signe", "annule", "non_realise_depart"] as const) expect(joursSansAction(st, "2026-01-01T10:00:00Z", "2026-12-21")).toBeNull();
  });
  it("date absente : null", () => expect(joursSansAction("en_cours", null, "2026-12-21")).toBeNull());
});

describe("RG-ENT-29 : frise des 5 étapes et pastilles", () => {
  it("5 étapes dans l'ordre, étapes non atteintes sans date", () => {
    const f = frise({ creeLe: "2026-12-01T08:00:00Z", premierEnregistrement: "2026-12-03T09:00:00Z", soumisLe: null, vuLe: null, finaliseLe: null });
    expect(f.map((e) => e.etape)).toEqual([...ETAPES]);
    expect(f.map((e) => e.date)).toEqual(["2026-12-01", "2026-12-03", null, null, null]);
  });
  it("Brouillon gris, En cours orange, Soumis bleu, Signé vert (annulé et non réalisé gris)", () => {
    expect(PASTILLE_STATUT).toMatchObject({ brouillon: "inactif", en_cours: "attention", soumis: "information", signe: "succes", annule: "inactif", non_realise_depart: "inactif" });
  });
  it("la pastille dit l'état en mots et en icône (jamais la couleur seule)", () => {
    const h = renderToString(<PastilleStatut statut="en_cours" />);
    expect(h).toContain("En cours");
    expect(h).toContain("<svg");
  });
});

const ligne = (o: Partial<LigneSuivi> & Pick<LigneSuivi, "id" | "evalue" | "statut" | "statutLibelle">): LigneSuivi => ({
  evalueId: 1042, service: "VENTES", inactif: false, estMoi: false, evaluateur: "Marc M", evaluateurId: 1, enRetard: false,
  prochaineEtape: null, joursSansAction: null, derniereAction: null, frise: frise({ creeLe: "2026-12-01T00:00:00Z", premierEnregistrement: null, soumisLe: null, vuLe: null, finaliseLe: null }), ...o,
});

describe("RG-ENT-29 et 30 : suivi des lignes (rendu)", () => {
  const lignes = [
    ligne({ id: "a", evalue: "Alice A", statut: "en_cours", statutLibelle: "En cours", prochaineEtape: "Le manager remplit", joursSansAction: 9, derniereAction: "2026-12-12" }),
    ligne({ id: "b", evalue: "Bob B", evalueId: 1091, estMoi: true, statut: "signe", statutLibelle: "Signé", prochaineEtape: "Terminé" }),
  ];
  const h = renderToString(<SuiviLignes campagneId="c1" nomCampagne="Annuel 2027" lignes={lignes} libelles={["En cours", "Signé"]} evaluateurs={["Marc M"]} services={["VENTES"]} />);
  it("cartes de compteurs (aria-pressed), recherche, colonnes Service, Prochaine étape et Dernière action", () => {
    for (const t of ["Filtrer par statut", "Chercher une personne", "Service", "Prochaine étape", "Dernière action", "Le manager remplit", "Terminé"]) expect(h).toContain(t);
    expect(h.match(/aria-pressed="false"/g)).toHaveLength(5);
  });
  it("« Sans action depuis 9 jours » seulement pour la ligne concernée ; sa propre ligne marquée « (toi) » ; frise des étapes", () => {
    expect(h).toContain("Sans action depuis 9 jours");
    expect(h.match(/Sans action depuis/g)).toHaveLength(1);
    expect(h).toContain("(toi)");
    expect(h).toContain("Étapes");
    expect(h).toContain("Brouillon : 01/12/2026");
  });
  it("aucun potentiel, aucune 9-box, aucun contenu d'entretien dans le suivi", () => {
    expect(h).not.toMatch(/potentiel|9-box|bilan/i);
  });
});

describe("RG-ENT-28 et C-08 : onglet indisponible", () => {
  it("« Mes entretiens » demandé en vue de gestion : message de changement de vue ; onglet inconnu : message clair ; retour aux entretiens", () => {
    const propre = renderToString(<OngletIndisponible propre />).replace(/&#x27;/g, "'");
    expect(propre).toContain(MESSAGE_PROPRE_ENTRETIEN);
    expect(propre).toContain("Retour aux entretiens");
    const inconnu = renderToString(<OngletIndisponible propre={false} />).replace(/&#x27;/g, "'");
    expect(inconnu).toContain(MESSAGE_ONGLET_INCONNU);
    expect(inconnu).not.toContain(MESSAGE_PROPRE_ENTRETIEN);
  });
});

describe("RG-ENT-31 : page Talents lisible dès l'ouverture", () => {
  const p = (id: number, prenom: string, nom: string) => ({ id, prenom, nom, initiales: prenom[0] + nom[0], service: "RH" });
  const g: Grille = {
    cases: [0, 1, 2].map(() => [0, 1, 2].map(() => [])), services: ["RH"], filtre: null, talents: [], saisie: null, peutSaisir: false,
    nonPositionnes: [{ ...p(1047, "Pierre", "CHEVALIER"), manque: "entretien manquant" }],
  };
  g.cases[2][2] = [p(1052, "Manon", "ROUSSEAU"), p(1060, "Léa", "MARTIN")];
  const h = renderToString(<TalentsClient grille={g} />).replace(/&#x27;/g, "'");
  it("chaque case a un bouton « Voir la case (N) » ; une case vide reste cliquable", () => {
    expect(h).toContain("Voir la case (2)");
    expect(h).toContain("Voir la case (0)");
    expect(h.match(/aria-pressed="false"/g)).toHaveLength(9);
  });
  it("les non positionnés sont repliés (aucun « open ») avec leur compteur, et le filtre par raison reste disponible", () => {
    expect(h).toMatch(/<summary[^>]*><span>Non positionnés<\/span><span[^>]*>1<\/span>/);
    expect(h).not.toMatch(/<details[^>]*\bopen/);
    expect(h).toContain("Donnée manquante");
  });
  it("le collaborateur n'a jamais accès à cette page : le composant ne montre ni potentiel ni lot au manager", () => {
    expect(h).not.toContain("Saisie du potentiel en lot");
  });
});
