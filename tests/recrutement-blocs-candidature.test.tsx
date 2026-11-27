// @vitest-environment node
/** Fiche candidat (lot G) : proposition réservée au RH, doublons RH seul, grille sans note (RG-REC-54, 62, 63). Rendu serveur. */
import { createElement } from "react";
import { renderToStaticMarkup as rendre } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("@/app/(app)/recrutement/actions", () => ({ actionChangerProposition: vi.fn(), actionEvaluerCritere: vi.fn() }));
import BlocsCandidature from "@/components/recrutement/BlocsCandidature";
import type { FicheVue } from "@/lib/recrutement/fiche";

const base = (extra: Partial<FicheVue>): FicheVue => ({
  id: "c1", nom: "N", prenom: "P", email: "p@exemple.test", telephone: null, source: "Autre", dateCandidature: "2026-11-01", competences: [],
  colonne: "Offre envoyée", lectureSeule: false, cv: null, comparatif: null, conservation: { genre: "en_cours" }, historique: [], entretiens: [],
  proposition: null, rh: false, grille: [], preselection: [], messages: [], ...extra,
});
const rendu = (f: FicheVue) => rendre(createElement(BlocsCandidature, { fiche: f, modifiable: true, recharger: async () => {} }));

describe("proposition (RG-REC-54)", () => {
  it("le RH voit les boutons de statut", () => {
    const h = rendu(base({ rh: true }));
    expect(h).toContain("Proposition");
    expect(h).toContain("En négociation");
  });
  it("un manager voit le statut, sans bouton pour le changer", () => {
    const h = rendu(base({ rh: false, proposition: "envoyee" }));
    expect(h).toContain("Envoyée");
    expect(h).not.toContain("En négociation");
  });
  it("hors « Offre envoyée », pas de bloc proposition", () => {
    expect(rendu(base({ rh: true, colonne: "Nouveau" }))).not.toContain("Proposition");
  });
});

describe("doublons (RG-REC-62)", () => {
  it("le RH voit la information quand il y a d'autres candidatures", () => {
    expect(rendu(base({ rh: true, doublons: 2 }))).toContain("2 autres offres");
  });
  it("sans RH, ou sans doublon, rien n'est affiché", () => {
    expect(rendu(base({ rh: false, doublons: undefined }))).not.toContain("Autres candidatures");
    expect(rendu(base({ rh: true, doublons: 0 }))).not.toContain("Autres candidatures");
  });
});

describe("grille (RG-REC-63)", () => {
  it("les observations s'affichent par critère, sans aucune note", () => {
    const f = base({
      rh: true,
      entretiens: [{ id: "e1", type: "Visio", debut: "2026-11-20T10:00:00Z", dureeMinutes: 45, statut: "realise", interlocuteurs: [], aRenseigner: false }],
      grille: [{ entretienId: "e1", critere: "competences", observation: "Cas pratique réussi", quand: "2026-11-20T11:00:00Z" }],
    });
    const h = rendu(f);
    expect(h).toContain("Cas pratique réussi");
    expect(h).toContain("Compétences");
    expect(h).not.toMatch(/\b\d+\s*\/\s*(5|10|20|100)\b|note\s*:\s*\d|score\s*:/i); // aucune notation chiffrée (une date JJ/MM/AAAA n'est pas une note)
  });
});

describe("questions de présélection (RG-REC-65)", () => {
  it("une réponse éliminatoire « non » est signalée, sans être présentée comme une décision", () => {
    const h = rendu(base({ rh: true, preselection: [{ libelle: "Disponible en janvier ?", reponse: false, eliminatoire: true }] }));
    expect(h).toContain("Disponible en janvier ?");
    expect(h).toContain("À revoir");
    expect(h).toContain("n&#x27;est pas une décision");
  });
  it("une réponse non éliminatoire n'est jamais signalée", () => {
    const h = rendu(base({ rh: true, preselection: [{ libelle: "Mobilité ?", reponse: false, eliminatoire: false }] }));
    expect(h).toContain("Mobilité ?");
    expect(h).not.toContain("À revoir");
  });
});

describe("messages au candidat (RG-REC-66)", () => {
  it("l'état d'envoi de chaque message est affiché", () => {
    const h = rendu(base({ messages: [{ type: "accuse", statut: "envoye", quand: "2026-11-20T10:00:00Z" }, { type: "refus", statut: "en_attente", quand: "2026-11-21T10:00:00Z" }] }));
    expect(h).toContain("Accusé de réception");
    expect(h).toContain("Envoyé");
    expect(h).toContain("En attente");
  });
});
