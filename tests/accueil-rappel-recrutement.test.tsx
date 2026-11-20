// @vitest-environment node
/**
 * Carte séparée « Entretiens de recrutement » (CDC §7.4, RG-REC-26, D-091) : masquée quand aucun entretien n'est annoncé,
 * et sans ligne « candidatures » (déplacée dans la carte « À faire maintenant »). Le rappel nominatif reste imposé.
 */
import { prerender } from "react-dom/static";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
const etat = vi.hoisted(() => ({ liste: [] as unknown[] | null, ctx: "actif", nouveaux: 3 }));
vi.mock("@/lib/recrutement/contexte", () => ({ contexteRec: async () => ({ etat: etat.ctx, ctx: { estRh: true } }) }));
vi.mock("@/lib/recrutement/entretiens", () => ({
  rappelEntretiens: async () => etat.liste,
  nbNouvellesCandidatures: async () => etat.nouveaux,
}));
import RappelEntretiens from "@/components/recrutement/RappelEntretiens";

const rendu = async () => {
  const el = await RappelEntretiens();
  if (el === null) return "";
  const { prelude } = await prerender(el as ReactElement);
  return (await new Response(prelude).text()).replaceAll("<!-- -->", "");
};
beforeEach(() => Object.assign(etat, { liste: [], ctx: "actif", nouveaux: 3 }));

describe("Carte « Entretiens de recrutement » de l'accueil", () => {
  it("aucun entretien dans les 7 jours : la carte disparaît (plus de texte vide), même s'il y a des candidatures", async () => {
    expect(await rendu()).toBe("");
  });
  it("lecture impossible ou personne non concernée : rien", async () => {
    etat.liste = null;
    expect(await rendu()).toBe("");
  });
  it("RG-REC-26 : entretiens annoncés : la liste nominative reste, sans ligne « candidatures »", async () => {
    etat.liste = [{ id: "e1", offreId: "o1", date: "2026-12-16", heure: "10:00", type: "Visio", candidat: "Jeanne TEST", poste: "Chargé de paie" }];
    const h = await rendu();
    expect(h).toContain("1 entretien de recrutement dans les 7 prochains jours.");
    expect(h).toContain("Jeanne TEST");
    expect(h).toContain("Ouvrir le calendrier");
    expect(h).not.toMatch(/Nouveau|candidature/);
  });
});
