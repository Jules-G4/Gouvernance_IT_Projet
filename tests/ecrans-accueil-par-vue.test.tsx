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
const pannes = vi.hoisted(() => ({ tableau: false }));
vi.mock("@/lib/tableau-de-bord/services", async (orig) => ({
  ...(await orig<object>()),
  tableauDeBord: async () => { if (pannes.tableau) throw new Error("base indisponible"); return { statut: "ok", vide: true }; },
}));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionAction: vi.fn() }));
vi.mock("@/lib/donnees-import", () => ({ donneesBannieres: async () => ({ dernierImport: null, enAttente: 0, propres: 0 }) }));
vi.mock("@/components/tableau-de-bord/TableauDeBordManager", () => ({ default: () => <p>MARQUEUR-TABLEAU-MANAGER</p> }));
vi.mock("@/components/accueil/WidgetAgenda", () => ({ default: () => null }));
vi.mock("@/components/accueil/Slogan", () => ({ default: () => null }));
vi.mock("@/components/recrutement/RappelEntretiens", () => ({ default: () => null }));
vi.mock("@/components/entretiens/AccueilEntretiens", () => ({ default: () => null }));
// D-094 : la page charge la carte une fois (chargerCarte) puis l'affiche ; le marqueur est le texte de l'unique ligne de la carte
vi.mock("@/components/accueil/AFaireMaintenant", () => ({
  default: () => <p>MARQUEUR-A-FAIRE-MAINTENANT</p>,
  chargerCarte: async (d?: { statut: string }) => d?.statut === "panne" ? { etat: "panne" } : ({ etat: "lignes", lignes: [{ id: "m", ordre: 1, texte: "MARQUEUR-A-FAIRE-MAINTENANT", lien: { href: "/x", libelle: "Voir" } }] }),
}));
vi.mock("@/components/accueil/AccueilAJour", () => ({ default: () => <p>MARQUEUR-TOUT-A-JOUR</p> }));
vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionRechercher: vi.fn(), actionChangerVue: vi.fn(), actionReveler: vi.fn() }));
vi.mock("@/app/(app)/absences/garde", () => ({ ouvrirAbsences: async () => ({ ctx: { vue: etat.vue } }), pageErreur: () => null }));
vi.mock("@/app/(app)/absences/MesAbsencesClient", () => ({ default: () => <p>MARQUEUR-MES-ABSENCES</p> }));

import Accueil from "@/app/(app)/page";
import PageMesAbsences from "@/app/(app)/absences/page";

// prerender gère les composants serveur asynchrones (bannières d'import de la vue RH)
const accueil = async (params: Record<string, string> = {}) => {
  const { prelude } = await prerender(await Accueil({ searchParams: Promise.resolve(params) }) as ReactElement);
  return (await new Response(prelude).text()).replaceAll("<!-- -->", "");
};
const qui = (id: number, prenom: string, role: string, vue: Vue) => Object.assign(etat, { id, prenom, role, vue });
beforeEach(() => { qui(1091, "Isabelle", "RH_ADMIN", "rh"); pannes.tableau = false; });

describe("Accueil par vue (D-083)", () => {
  it("1091 en vue RH : recherche de personnes et de pages, pas de soldes ni de bouton de pose de congé", async () => {
    const h = await accueil();
    expect(h).toContain("Bonjour Isabelle"); // D-095 : « Bonjour » sur l'accueil, « Salut » reste sur la connexion
    expect(h).toContain("Recherche une personne, une fonction…"); // D-153
    expect(h).toContain('aria-keyshortcuts="/ Control+K Meta+K"'); // Palier 1, Q3
    expect(h).not.toContain("Inclure les inactifs");
    expect(h).not.toContain("MARQUEUR-TABLEAU-MANAGER");
    expect(h).toContain("MARQUEUR-A-FAIRE-MAINTENANT"); // D-091 : la carte (qui porte « Tout est à jour. ») remplace les bannières de la vue RH
    expect(h).not.toContain('href="/absences/nouvelle"');
  });
  it("1091 en vue collaborateur : la carte est celle du portail collaborateur (le composant serveur relit la vue)", async () => {
    qui(1091, "Isabelle", "RH_ADMIN", "collaborateur");
    expect(await accueil()).toContain("MARQUEUR-A-FAIRE-MAINTENANT");
  });
  it("1002 en vue manager : le tableau de bord de l'équipe, pas l'accueil habituel", async () => {
    qui(1002, "Adrien", "MANAGER", "manager");
    const h = await accueil();
    expect(h).toContain("MARQUEUR-TABLEAU-MANAGER");
  });
  it("1004 collaborateur : recherche de pages seulement, boutons pour poser un congé, pas de case des inactifs", async () => {
    qui(1004, "Camille", "COLLABORATEUR", "collaborateur");
    const h = await accueil();
    expect(h).toContain("Une page : Absences, Offres…");
    expect(h).toContain('aria-keyshortcuts="/"'); // Palier 1, Q3 : pas de Ctrl+K pour le collaborateur
    expect(h).not.toContain("Une personne ou une page");
    expect(h).not.toContain("Inclure les inactifs");
    expect((h.match(/href="\/absences\/nouvelle"/g) ?? []).length).toBe(1); // D-146 : un seul bouton « Demander une absence », sous les soldes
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

describe("Accueil copilote : collaborateur (D-094, D-095, spécification section 1)", () => {
  const pos = (h: string, t: string) => { const i = h.indexOf(t); expect(i, `« ${t} » absent`).toBeGreaterThanOrEqual(0); return i; };
  it("1004 : « Bonjour Camille » (plus « Salut »), un seul titre de niveau 1, ordre barre > bandeau > aide > À faire maintenant > pied", async () => {
    qui(1004, "Camille", "COLLABORATEUR", "collaborateur");
    const h = await accueil();
    expect(h).toContain("<h1>Bonjour Camille</h1>");
    expect(h).not.toContain("Salut");
    expect((h.match(/<h1/g) ?? []).length).toBe(1);
    const ordre = ['aria-keyshortcuts="/"', "Bonjour Camille", "Comment puis-je t&#x27;aider ?", "titre-faire-maintenant"].map((t) => pos(h, t));
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
  });
  it("1004 : état du jour = nombre de lignes de la carte (région status), région nommée « Comment puis-je t'aider ? », question inline, aucun bouton d'action directe", async () => {
    qui(1004, "Camille", "COLLABORATEUR", "collaborateur");
    const h = await accueil();
    expect(h).toContain("1 tâche t&#x27;attend");
    expect(h).toContain('role="status"');
    expect(h).toContain('aria-labelledby="titre-aide"');
    expect(h).toContain('id="question-jules"');
    // retour de recette du 19/11/2026 : les boutons d'action directe de l'accueil sont retirés (la barre latérale suffit)
    expect((h.match(/href="\/absences\/nouvelle"/g) ?? []).length).toBe(1); // D-146 : sous les soldes seulement
    expect(h).not.toContain('href="/agenda"');
  });
  it("1004 : aucune recherche de personnes, aucune action de gestion ni d'import (R-11 inchangée)", async () => {
    qui(1004, "Camille", "COLLABORATEUR", "collaborateur");
    const h = await accueil();
    expect(h).not.toContain("Chercher une personne");
    expect(h).not.toContain("Une personne ou une page");
    expect(h).not.toContain("/imports");
    expect(h).not.toContain("/absences/a-valider");
    expect(h).not.toContain("/recrutement/offres/nouvelle");
  });
  it("RH et manager en vue collaborateur : mêmes blocs et mêmes actions que le collaborateur, sans mention de la vue (D-153), aucune recherche de personnes", async () => {
    for (const [id, prenom, role] of [[1091, "Isabelle", "RH_ADMIN"], [1002, "Adrien", "MANAGER"]] as const) {
      qui(id, prenom, role, "collaborateur");
      const h = await accueil();
      expect(h).toContain(`<h1>Bonjour ${prenom}</h1>`);
      expect(h).not.toContain("Tu es en Vue collaborateur"); // D-153 : phrase retirée
      expect((h.match(/href="\/absences\/nouvelle"/g) ?? []).length).toBe(1); // D-146
      expect(h).not.toContain("Chercher une personne");
      expect(h).not.toContain("/imports");
      expect(h).not.toContain("/absences/a-valider");
    }
  });
});

describe("Accueil copilote : RH (D-094, D-095)", () => {
  const pos = (h: string, t: string) => { const i = h.indexOf(t); expect(i, `« ${t} » absent`).toBeGreaterThanOrEqual(0); return i; };
  it("1091 en vue RH : « Bonjour Isabelle », ordre barre > bandeau > aide > À faire maintenant > pied, un seul titre de niveau 1", async () => {
    const h = await accueil();
    expect(h).toContain("<h1>Bonjour Isabelle</h1>");
    expect((h.match(/<h1/g) ?? []).length).toBe(1);
    const ordre = ['aria-keyshortcuts="/ Control+K Meta+K"', "Bonjour Isabelle", "Comment puis-je t&#x27;aider ?", "titre-faire-maintenant"].map((t) => pos(h, t));
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
  });
  it("1091 : plus de boutons d'action directe RH (Importer, Nouvelle offre, Lancer une campagne, incohérences) ; ni action collaborateur ni action manager", async () => {
    const h = await accueil();
    for (const m of ["Importer", "Nouvelle offre", "Lancer une campagne", "Voir les incohérences"]) expect(h).not.toContain(m);
    expect(h).not.toContain("Chercher une personne ou une page");
    expect(h).not.toContain('href="/absences/nouvelle"');
    expect(h).not.toContain('href="/agenda"');
  });
  it("1091 : état du jour = nombre de lignes de la carte", async () => {
    expect(await accueil()).toContain("1 tâche t&#x27;attend");
  });
});

describe("Accueil copilote : manager (D-094, D-095 ; le tableau de bord descend et se replie)", () => {
  const pos = (h: string, t: string) => { const i = h.indexOf(t); expect(i, `« ${t} » absent`).toBeGreaterThanOrEqual(0); return i; };
  const detailsOuvert = (h: string) => /<details[^>]*id="tableau-equipe"[^>]*open|<details[^>]*open[^>]*id="tableau-equipe"/.test(h);
  it("1002 : « Bonjour Adrien », ordre barre > bandeau > aide > À faire maintenant > tableau ; D-142 : le tableau est toujours visible (plus replié)", async () => {
    qui(1002, "Adrien", "MANAGER", "manager");
    const h = await accueil();
    expect(h).toContain("<h1>Bonjour Adrien</h1>");
    expect(h).not.toContain("Salut");
    const ordre = ['aria-keyshortcuts="/ Control+K Meta+K"', "Bonjour Adrien", "Comment puis-je t&#x27;aider ?", "titre-faire-maintenant", "Voir le tableau de bord de l&#x27;équipe", "MARQUEUR-TABLEAU-MANAGER"].map((t) => pos(h, t));
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
    expect(h).toContain('id="tableau-equipe"');
    expect(h).not.toMatch(/<details[^>]*id="tableau-equipe"/);
  });
  it("les liens de semaine et de périmètre de l'adresse affichent le tableau (régression TB-07 : ils marchent comme avant)", async () => {
    qui(1002, "Adrien", "MANAGER", "manager");
    expect(await accueil({ perimetre: "ligne" })).toContain("MARQUEUR-TABLEAU-MANAGER");
    expect(await accueil({ semaine: "2026-12-14" })).toContain("MARQUEUR-TABLEAU-MANAGER");
  });
  it("1002 : pas de « Chercher une personne ou une page », aucun bouton d'action directe, aucune action RH ni collaborateur", async () => {
    qui(1002, "Adrien", "MANAGER", "manager");
    const h = await accueil();
    expect(h).not.toContain("Chercher une personne ou une page");
    for (const a of ['href="/absences/a-valider"', 'href="/entretiens?onglet=a_realiser"', 'href="/recrutement"', 'href="/collaborateurs"']) expect(h).not.toContain(a);
    expect(h).not.toContain("/imports");
    expect(h).not.toContain('href="/absences/nouvelle"');
    expect(h).not.toContain("/recrutement/offres/nouvelle");
  });
  it("1002 : l'état du jour reprend les lignes de la carte ; tableau en panne = source en panne (jamais « Tout est à jour »), les autres blocs restent", async () => {
    qui(1002, "Adrien", "MANAGER", "manager");
    expect(await accueil()).toContain("1 tâche t&#x27;attend");
    pannes.tableau = true;
    const h = await accueil();
    expect(h).toContain("Je n&#x27;arrive pas à tout lire pour l&#x27;instant.");
    expect(h).not.toContain("Tout est à jour");
    expect(h).toContain("Comment puis-je t&#x27;aider ?");
    expect(h).not.toContain("MARQUEUR-TABLEAU-MANAGER");
  });
  it("RH en vue manager : même accueil que le manager (vue relue sur le serveur), aucune action d'import", async () => {
    qui(1091, "Isabelle", "RH_ADMIN", "manager");
    const h = await accueil();
    expect(h).toContain("MARQUEUR-TABLEAU-MANAGER");
    expect(h).not.toContain("/imports");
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
