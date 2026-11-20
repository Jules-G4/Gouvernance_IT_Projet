// @vitest-environment node
/**
 * Accueil copilote, progression (D-095, section 7) : seulement « N entretiens signés sur M » et « étape N sur 4 », calculés par les services
 * d'entretiens existants. Les services sont simulés ; on vérifie ce que la personne lit et ce qui n'est PAS lu selon la vue.
 */
import { prerender } from "react-dom/static";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const H = vi.hoisted(() => ({
  ctx: { vue: "collaborateur" as string, profil: "COLLABORATEUR", estRh: false } as { vue: string; profil: string; estRh: boolean },
  etat: "actif" as string,
  mes: [] as { statut: string; statutLibelle: string; campagne: string }[],
  equipe: [] as { statut: string; statutLibelle: string; campagne: string }[],
  campagnes: [] as { lancee: boolean; signes: number; total: number }[],
  panne: false,
  appels: [] as string[],
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));
vi.mock("@/lib/recrutement/contexte", () => ({ contexteRec: async () => (H.etat === "actif" ? { etat: "actif", ctx: { moi: { id: 1, profil: H.ctx.profil }, vue: H.ctx.vue, estRh: H.ctx.estRh, dateRef: "2026-12-15" } } : { etat: H.etat }) }));
vi.mock("@/lib/entretiens/entretien", () => ({
  listeEntretiens: async (_c: unknown, mode: string) => {
    H.appels.push(`liste:${mode}`);
    if (H.panne) throw new Error("base");
    return { statut: "ok", lignes: mode === "mes" ? H.mes : H.equipe };
  },
}));
vi.mock("@/lib/entretiens/campagnes", () => ({
  listeCampagnes: async () => { H.appels.push("campagnes"); if (H.panne) throw new Error("base"); return { statut: "ok", campagnes: H.campagnes }; },
}));

import Progression from "@/components/accueil/Progression";

const rendre = async () => {
  const { prelude } = await prerender((await Progression()) as ReactElement ?? null as unknown as ReactElement);
  return (await new Response(prelude).text()).replaceAll("<!-- -->", "");
};
const l = (statut: string, libelle: string, campagne = "Annuel 2026") => ({ statut, statutLibelle: libelle, campagne });
beforeEach(() => Object.assign(H, { ctx: { vue: "collaborateur", profil: "COLLABORATEUR", estRh: false }, etat: "actif", mes: [], equipe: [], campagnes: [], panne: false, appels: [] }));

describe("Progression de l'accueil", () => {
  it("collaborateur : « Ton entretien : étape 2 sur 4 (En cours) » ; seule la liste « mes » est lue", async () => {
    H.mes = [l("en_cours", "En cours")];
    const h = await rendre();
    expect(h).toContain("Ton entretien : étape 2 sur 4 (En cours)");
    expect(h).toContain('aria-labelledby="titre-progression"');
    expect(h).toContain('href="/entretiens"');
    expect(H.appels).toEqual(["liste:mes"]);
  });
  it("collaborateur : entretien signé = étape 4 sur 4 ; aucun entretien = rien d'affiché", async () => {
    H.mes = [l("signe", "Signé")];
    expect(await rendre()).toContain("étape 4 sur 4 (Signé)");
    H.mes = [];
    expect(await rendre()).toBe("");
  });
  it("manager : « 5 entretiens signés sur 9 » sur la campagne en cours (les années passées toutes signées ne gonflent pas le total)", async () => {
    H.ctx = { vue: "manager", profil: "MANAGER", estRh: false };
    H.equipe = [
      ...Array.from({ length: 5 }, () => l("signe", "Signé")), ...Array.from({ length: 4 }, () => l("en_cours", "En cours")),
      ...Array.from({ length: 12 }, () => l("signe", "Signé", "Annuel 2025")),
    ];
    const h = await rendre();
    expect(h).toContain("5 entretiens signés sur 9");
    expect(H.appels).toEqual(["liste:equipe"]);
  });
  it("RH en vue RH : la plus récente campagne lancée ; une campagne non lancée n'est pas comptée", async () => {
    H.ctx = { vue: "rh", profil: "RH_ADMIN", estRh: true };
    H.campagnes = [{ lancee: false, signes: 0, total: 40 }, { lancee: true, signes: 63, total: 100 }];
    expect(await rendre()).toContain("63 entretiens signés sur 100");
    expect(H.appels).toEqual(["campagnes"]);
  });
  it("RH ou manager en vue collaborateur : seulement SON entretien, jamais les chiffres de l'équipe ni des campagnes", async () => {
    H.ctx = { vue: "collaborateur", profil: "RH_ADMIN", estRh: false };
    H.mes = [l("brouillon", "Brouillon")];
    H.equipe = [l("signe", "Signé")];
    H.campagnes = [{ lancee: true, signes: 1, total: 1 }];
    const h = await rendre();
    expect(h).toContain("étape 1 sur 4 (Brouillon)");
    expect(h).not.toContain("signés sur");
    expect(H.appels).toEqual(["liste:mes"]);
  });
  it("source en panne, session inactive ou rien à compter : rien n'est affiché (jamais un faux chiffre)", async () => {
    H.panne = true;
    expect(await rendre()).toBe("");
    H.panne = false; H.etat = "inactif";
    expect(await rendre()).toBe("");
    H.etat = "actif"; H.ctx = { vue: "manager", profil: "MANAGER", estRh: false }; H.equipe = [];
    expect(await rendre()).toBe("");
  });
  it("aucune comparaison, série ni record : le texte ne contient que le chiffre", async () => {
    H.ctx = { vue: "manager", profil: "MANAGER", estRh: false };
    H.equipe = [l("signe", "Signé"), l("soumis", "Soumis")];
    const h = await rendre();
    expect(h).not.toMatch(/record|série|meilleur|classement|% |semaine/i);
  });
});
