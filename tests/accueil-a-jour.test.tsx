// @vitest-environment node
/** Palier 1, Q5 (D-090) : état positif « Tout est à jour » de l'accueil RH, seulement quand rien n'attend la personne. */
import { prerender } from "react-dom/static";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
const etat = { enAttente: 0, rejets: 0, aLire: 0, aTraiter: 0, objectifs: 0, nouveaux: 0, ctx: "actif", erreur: false, aVenir: 0 as number | null };
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/donnees-import", () => ({
  donneesBannieres: async () => { if (etat.erreur) throw new Error("x"); return { dernierImport: etat.rejets ? { id: "i1", statut: "termine", compteurs: { rejetees: etat.rejets } } : null, enAttente: etat.enAttente, propres: 0 }; },
}));
vi.mock("@/lib/recrutement/contexte", () => ({ contexteRec: async () => ({ etat: etat.ctx, ctx: {} }) }));
vi.mock("@/lib/entretiens/tableaux", () => ({ resumeAccueilEntretiens: async () => ({ aLire: etat.aLire, aTraiter: etat.aTraiter, enRetard: 0, objectifsEnRetard: etat.objectifs }) }));
vi.mock("@/lib/recrutement/entretiens", () => ({ nbNouvellesCandidatures: async () => etat.nouveaux, rappelEntretiens: async () => (etat.aVenir === null ? null : Array.from({ length: etat.aVenir }, (_, i) => ({ id: String(i) }))) }));
import AccueilAJour from "@/components/accueil/AccueilAJour";
import { absencesAValiderPourAJour, toutEstAJour } from "@/lib/accueil-a-jour";

const rendu = async (aValider: number | null = 0) => {
  const { prelude } = await prerender((await AccueilAJour({ moiId: 1091, aValider })) as ReactElement);
  return (await new Response(prelude).text()).replaceAll("<!-- -->", "");
};
beforeEach(() => Object.assign(etat, { enAttente: 0, rejets: 0, aLire: 0, aTraiter: 0, objectifs: 0, nouveaux: 0, ctx: "actif", erreur: false, aVenir: 0 }));

describe("Accueil RH : « Tout est à jour »", () => {
  it("rien à traiter : la carte de Jules s'affiche, avec le tutoiement", async () => {
    const h = await rendu();
    expect(h).toContain("Tout est à jour");
    expect(h).toContain("t&#x27;attend");
    expect(h).toContain("<h2");
  });
  it("une ligne d'import en attente, un rapport de rejets, une demande, un entretien, un objectif ou une candidature nouvelle : pas de carte", async () => {
    for (const [cle, v] of [["enAttente", 2], ["rejets", 3], ["aLire", 1], ["aTraiter", 1], ["objectifs", 1], ["nouveaux", 1]] as const) {
      Object.assign(etat, { [cle]: v });
      expect(await rendu(), cle).not.toContain("Tout est à jour");
      Object.assign(etat, { [cle]: 0 });
    }
    expect(await rendu(2)).not.toContain("Tout est à jour");
  });
  it("lecture impossible (erreur, contexte inactif, absences inconnues) : jamais « Tout est à jour »", async () => {
    etat.erreur = true;
    expect(await rendu()).not.toContain("Tout est à jour");
    etat.erreur = false; etat.ctx = "erreur";
    expect(await rendu()).not.toContain("Tout est à jour");
    etat.ctx = "actif";
    expect(await rendu(null)).not.toContain("Tout est à jour");
  });
  it("règle pure : tout doit être connu et à zéro", () => {
    const ok = { importsEnAttente: 0, rejetsAffiches: false, absencesAValider: 0, entretiensAttendus: 0, nouvellesCandidatures: 0 };
    expect(toutEstAJour(ok)).toBe(true);
    for (const k of Object.keys(ok) as (keyof typeof ok)[]) expect(toutEstAJour({ ...ok, [k]: null })).toBe(false);
  });
  it("ANO-P2-01 : une valeur inconnue des demandes à valider n'est jamais transformée en 0", async () => {
    expect(absencesAValiderPourAJour(null)).toBeNull();
    expect(absencesAValiderPourAJour({ aValider: null })).toBeNull();
    expect(absencesAValiderPourAJour({ aValider: 0 })).toBe(0);
    expect(await rendu(absencesAValiderPourAJour({ aValider: null }))).not.toContain("Tout est à jour");
  });
  it("ANO-P2-02 : un entretien de recrutement annoncé dans les 7 jours (ou une lecture impossible) masque « Tout est à jour »", async () => {
    etat.aVenir = 2;
    expect(await rendu()).not.toContain("Tout est à jour");
    etat.aVenir = null;
    expect(await rendu()).not.toContain("Tout est à jour");
    etat.aVenir = 0;
    expect(await rendu()).toContain("Tout est à jour");
  });
});
