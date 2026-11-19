// @vitest-environment node
/**
 * Rendu de l'accueil selon la vue (D-083 points 2, 3 et 6) et redirection de /absences (D-083 point 6) : comptes 1091 (RH), 1002 (manager), 1004 (collaborateur).
 * Le serveur est simulé : la vue active est celle que la page « relit » ; on vérifie ce que la personne lit.
 */
import { renderToString as rendre } from "react-dom/server";
import { prerender } from "react-dom/static";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
type Vue = "rh" | "manager" | "collaborateur";
const etat: { id: number; prenom: string; role: string; vue: Vue } = { id: 1091, prenom: "Isabelle", role: "RH_ADMIN", vue: "rh" };

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }), usePathname: () => "/",
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
vi.mock("@/lib/session", () => ({ lireSession: async () => ({ etat: "actif", moi: { id: etat.id, prenom: etat.prenom, role: etat.role } }) }));
vi.mock("@/lib/collaborateurs/adaptateurs", () => ({ contexteServeur: async () => ({ etat: "actif", ctx: { moi: { id: etat.id, profil: etat.role } } }) }));
vi.mock("@/lib/collaborateurs/services", () => ({ etatVue: async () => ({ vue: etat.vue }) }));
vi.mock("@/lib/absences/adaptateurs", () => ({
  contexteAbsences: async () => ({ etat: "actif", ctx: { vue: etat.vue, dateRef: "2026-12-15", moi: { id: etat.id, profil: etat.role } } }),
}));
vi.mock("@/lib/absences/services", () => ({
  resumeAccueil: async () => ({ statut: "ok", soldes: { cp: 25, rtt: 5 }, remplacements: [], aValider: null }),
  mesAbsences: async () => ({ statut: "ok" }),
}));
vi.mock("@/lib/absences/valideur", () => ({ estDesigne: () => false }));
vi.mock("@/lib/tableau-de-bord/services", () => ({ tableauDeBord: async () => ({ statut: "ok" }) }));
vi.mock("@/lib/donnees-import", () => ({ donneesBannieres: async () => ({ dernierImport: null, enAttente: 0, propres: 0 }) }));
vi.mock("@/components/tableau-de-bord/TableauDeBordManager", () => ({ default: () => <p>MARQUEUR-TABLEAU-MANAGER</p> }));
vi.mock("@/components/accueil/WidgetAgenda", () => ({ default: () => null }));
vi.mock("@/components/accueil/Slogan", () => ({ default: () => null }));
vi.mock("@/components/recrutement/RappelEntretiens", () => ({ default: () => null }));
vi.mock("@/components/entretiens/AccueilEntretiens", () => ({ default: () => null }));
vi.mock("@/components/accueil/AFaireMaintenant", () => ({ default: () => <p>MARQUEUR-A-FAIRE-MAINTENANT</p> }));
vi.mock("@/components/accueil/AccueilAJour", () => ({ default: () => <p>MARQUEUR-TOUT-A-JOUR</p> }));
vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionRechercher: vi.fn(), actionChangerVue: vi.fn(), actionReveler: vi.fn() }));
vi.mock("@/app/(app)/absences/garde", () => ({ ouvrirAbsences: async () => ({ ctx: { vue: etat.vue } }), pageErreur: () => null }));
vi.mock("@/app/(app)/absences/MesAbsencesClient", () => ({ default: () => <p>MARQUEUR-MES-ABSENCES</p> }));

import Accueil from "@/app/(app)/page";
import PageMesAbsences from "@/app/(app)/absences/page";

// prerender gère les composants serveur asynchrones (bannières d'import de la vue RH)
const accueil = async () => {
  const { prelude } = await prerender(await Accueil({ searchParams: Promise.resolve({}) }) as ReactElement);
  return (await new Response(prelude).text()).replaceAll("<!-- -->", "");
};
const qui = (id: number, prenom: string, role: string, vue: Vue) => Object.assign(etat, { id, prenom, role, vue });
beforeEach(() => qui(1091, "Isabelle", "RH_ADMIN", "rh"));

describe("Accueil par vue (D-083)", () => {
  it("1091 en vue RH : recherche de personnes et de pages, pas de soldes ni de bouton de pose de congé", async () => {
    const h = await accueil();
    expect(h).toContain("Salut Isabelle");
    expect(h).toContain("Une personne ou une page");
    expect(h).toContain('aria-keyshortcuts="/ Control+K Meta+K"'); // Palier 1, Q3
    expect(h).not.toContain("Inclure les inactifs");
    expect(h).not.toContain("MARQUEUR-TABLEAU-MANAGER");
    expect(h).toContain("MARQUEUR-TOUT-A-JOUR"); // Palier 1, Q5 : vue RH seulement
    expect(h).not.toContain('href="/absences/nouvelle"');
  });
  it("1091 en vue collaborateur : pas d'état « Tout est à jour » (réservé à la vue RH)", async () => {
    qui(1091, "Isabelle", "RH_ADMIN", "collaborateur");
    expect(await accueil()).not.toContain("MARQUEUR-TOUT-A-JOUR");
  });
  it("1002 en vue manager : le tableau de bord de l'équipe, pas l'accueil habituel", async () => {
    qui(1002, "Adrien", "MANAGER", "manager");
    const h = await accueil();
    expect(h).toContain("MARQUEUR-TABLEAU-MANAGER");
    expect(h).not.toContain("MARQUEUR-TOUT-A-JOUR");
  });
  it("1004 collaborateur : recherche de pages seulement, boutons pour poser un congé, pas de case des inactifs", async () => {
    qui(1004, "Camille", "COLLABORATEUR", "collaborateur");
    const h = await accueil();
    expect(h).not.toContain("MARQUEUR-TOUT-A-JOUR");
    expect(h).toContain("Une page : Absences, Offres…");
    expect(h).toContain('aria-keyshortcuts="/"'); // Palier 1, Q3 : pas de Ctrl+K pour le collaborateur
    expect(h).not.toContain("Une personne ou une page");
    expect(h).not.toContain("Inclure les inactifs");
    expect(h).toContain('href="/absences/nouvelle"');
    expect(h).not.toContain("MARQUEUR-TABLEAU-MANAGER");
    expect(h).toContain("MARQUEUR-A-FAIRE-MAINTENANT"); // D-091 : la carte remplace le fil « Jules te rappelle » et les bannières d'entretien
  });
  it("D-091 : un manager ou le RH en vue collaborateur a la carte du portail collaborateur", async () => {
    qui(1002, "Adrien", "MANAGER", "collaborateur");
    expect(await accueil()).toContain("MARQUEUR-A-FAIRE-MAINTENANT");
    qui(1091, "Isabelle", "RH_ADMIN", "collaborateur");
    expect(await accueil()).toContain("MARQUEUR-A-FAIRE-MAINTENANT");
  });
});

describe("Redirection de /absences (D-083 point 6)", () => {
  it("vue RH : redirigée vers « À traiter »", async () => {
    await expect(PageMesAbsences({ searchParams: Promise.resolve({}) })).rejects.toThrow("REDIRECT:/absences/a-valider");
  });
  it("vue manager : redirigée vers « À traiter »", async () => {
    qui(1002, "Adrien", "MANAGER", "manager");
    await expect(PageMesAbsences({ searchParams: Promise.resolve({}) })).rejects.toThrow("REDIRECT:/absences/a-valider");
  });
  it("vue collaborateur : « Mes absences » s'affiche, sans redirection", async () => {
    qui(1004, "Camille", "COLLABORATEUR", "collaborateur");
    const h = renderToString(await PageMesAbsences({ searchParams: Promise.resolve({}) }) as ReactElement);
    expect(h).toContain("MARQUEUR-MES-ABSENCES");
  });
});
