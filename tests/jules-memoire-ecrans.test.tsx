// @vitest-environment node
/** Tiroir de Jules, mémoire locale (D-101) : mention, « Tout effacer », récentes, réponses relues ; purge sur tous les chemins de déconnexion (CT-AST-16, 17, 19, 25, 29). */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionTiroirAction: vi.fn(), rejouerCodeAction: vi.fn(), poserQuestionAction: vi.fn() }));
import { FournisseurJules, type Echange, type RecenteAffichee } from "@/components/jules/ContexteJules";
import TiroirJules from "@/components/jules/TiroirJules";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";

const html = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");
const ouvert = (fil: Echange[] = [], recentes: RecenteAffichee[] = []) =>
  html(<FournisseurJules config={{ exemples: ["Q1"] }} ouvertInitial filInitial={fil} recentesInitiales={recentes}><TiroirJules /></FournisseurJules>);

describe("CT-AST-29 : mention d'information et « Tout effacer » visibles (bureau et 390 px : même contenu, pas de version masquée)", () => {
  it("mention, durée de 30 jours et bouton d'effacement dans l'en-tête, sans condition de taille d'écran", () => {
    const h = ouvert();
    expect(h).toContain(T.mention);
    expect(h).toContain("30 jours");
    expect(h).toContain(`>${T.toutEffacer}<`);
    const css = readFileSync("src/components/jules/tiroir.module.css", "utf8");
    expect(css).not.toMatch(/\.(mention|effacer)\s*\{[^}]*display:\s*none/);
  });
});
describe("Questions récentes et réponses relues", () => {
  it("les récentes (question de la liste fermée) sont repliables et se reposent par un bouton", () => {
    const h = ouvert([], [{ code: "FICHE_09", question: "Comment poser un congé ?", date: "2026-12-15" }]);
    expect(h).toContain(`${T.recentes} (1)`);
    expect(h).toContain("<details");
    expect(h).toContain(T.reposer);
  });
  it("sans récentes : aucun bloc", () => { expect(ouvert()).not.toContain(T.recentes); });
  it("réponse de donnée relue : « Réponse non conservée », jamais de contenu ; réponse de fiche relue : texte en texte brut, sans lien, avec « Reposer la question »", () => {
    const donnee: Echange = { id: 1, question: "Combien de jours de congés me reste-t-il ?", etat: "restaure", memoire: { code: "CONGES_SOLDE", question: "Q", donnees: true } };
    const fiche: Echange = { id: 2, question: "Comment poser un congé ?", etat: "restaure", memoire: { code: "FICHE_09", question: "Q", donnees: false }, reponse: { statut: "ok", texte: "Étapes <b>x</b>", lignes: [], lien: null } };
    const h = ouvert([donnee, fiche]);
    expect(h).toContain(T.nonConservee);
    expect(h).toContain("Étapes &lt;b&gt;x&lt;/b&gt;");
    expect((h.match(new RegExp(T.reposer, "g")) ?? []).length).toBe(2);
    expect(h).not.toContain("<a ");
  });
  it("confirmation de l'effacement : texte et boutons du cadre (aucun nom, aucune donnée)", () => {
    expect(T.confirmation).toBe("Effacer le fil et les questions récentes de cet appareil ?");
    expect(`${T.effacer}${T.garder}${T.effaceToast}`).not.toMatch(/\d/);
  });
});

describe("Purge sur tous les chemins de déconnexion (CT-AST-16, 17) et changement de vue (CT-AST-19)", () => {
  const lire = (f: string) => readFileSync(f, "utf8");
  it("déconnexion par le bouton : le formulaire purge avant l'envoi", () => { expect(lire("src/components/coquille/Coquille.tsx")).toMatch(/action=\{seDeconnecter\} onSubmit=\{\(\) => purgerNavigateur\(\)\}/); });
  it("expiration d'inactivité : purge avant la redirection", () => {
    const t = lire("src/components/coquille/GardeInactivite.tsx");
    expect(t.indexOf("purgerNavigateur();")).toBeGreaterThan(0);
    expect(t.indexOf("purgerNavigateur();")).toBeLessThan(t.indexOf("/deconnexion?motif=expiree"));
  });
  it("compte inactif, session perdue, /deconnexion : tous finissent sur la page de connexion qui purge", () => {
    expect(lire("src/app/connexion/page.tsx")).toContain("<PurgeALaConnexion />");
    expect(lire("src/components/jules/PurgeALaConnexion.tsx")).toContain("purgerNavigateur()");
    expect(lire("src/app/(app)/layout.tsx")).toContain('redirect("/deconnexion?motif=inactif")');
  });
  it("changement de vue : purge avant le rechargement", () => {
    const t = lire("src/components/coquille/SelecteurVue.tsx");
    expect(t.indexOf("purgerNavigateur();")).toBeGreaterThan(0);
    expect(t.indexOf("purgerNavigateur();")).toBeLessThan(t.indexOf('window.location.assign("/")'));
  });
  it("jeton d'affichage : aléatoire à chaque connexion, supprimé à la déconnexion (action et route), jamais l'identité", () => {
    const c = lire("src/app/connexion/actions.ts");
    expect(c).toContain("magasin.set(COOKIE_JETON, crypto.randomUUID()");
    expect(c).toContain("magasin.delete(COOKIE_JETON)");
    expect(lire("src/app/deconnexion/route.ts")).toContain("r.cookies.delete(COOKIE_JETON)");
    expect(c.match(/COOKIE_JETON, [^)]*\)/)![0]).not.toMatch(/user|email|data\./i);
  });
  it("le cookie du jeton est celui lu par l'interface", () => { expect(lire("src/lib/session-constantes.ts")).toContain('COOKIE_JETON = "jules_jeton"'); expect(lire("src/lib/assistant/memoire.ts")).toContain("jules_jeton="); });
});
