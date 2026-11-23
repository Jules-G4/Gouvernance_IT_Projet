// @vitest-environment node
/**
 * Tiroir de Jules (D-100, étape 1) : bouton dans l'en-tête de toutes les pages, pour les 3 rôles et les 4 vues (RH, manager, collaborateur,
 * RH en vue Collaborateur) ; tiroir fermé par défaut ; états de la maquette (M-JUL-01 à 18) ; raccourci « ? » hors champs de saisie.
 * Le serveur est simulé : l'action de l'assistant n'est pas appelée par un rendu statique.
 */
import { renderToStaticMarkup as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/components/coquille/GardeInactivite", () => ({ default: () => null }));
vi.mock("@/app/(app)/assistant/actions", () => ({ poserQuestionAction: vi.fn() }));
import Coquille from "@/components/coquille/Coquille";
import { FournisseurJules, type Echange } from "@/components/jules/ContexteJules";
import TiroirJules from "@/components/jules/TiroirJules";
import { estRaccourciJules } from "@/lib/raccourci-jules";
import { JULES_TIROIR as T } from "@/lib/libelles-jules";
import { suggestionsPour } from "@/lib/assistant/fiches";

const html = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "").replaceAll("&#x27;", "'");

const QUI = [
  ["RH (1091, vue RH)", "RH_ADMIN", "rh"],
  ["manager (1002, vue Manager)", "MANAGER", "manager"],
  ["collaborateur (1004)", "COLLABORATEUR", "collaborateur"],
  ["RH en vue Collaborateur", "RH_ADMIN", "collaborateur"],
] as const;

describe("Bouton « Jules » de l'en-tête (M-JUL-01, 02) : toutes les pages, tous les rôles et toutes les vues", () => {
  for (const [nom, role, vue] of QUI) {
    it(`${nom} : bouton d'ordinateur et de téléphone, nom accessible, état replié, raccourci annoncé, tiroir fermé`, () => {
      const exemples = suggestionsPour(role, vue).slice(0, 3);
      const h = html(<Coquille profil={{ prenom: "A", nom: "B", role }} incoherences={null} seDeconnecter={async () => {}} vue={vue} vues={null} jules={{ exemples }}>x</Coquille>);
      expect((h.match(/data-bouton-jules/g) ?? []).length).toBe(2); // un par format d'écran, un seul est affiché par la feuille de style
      expect(h).toContain(`aria-label="${T.boutonAria}"`);
      expect(h).toContain('aria-expanded="false"');
      expect(h).toContain('aria-controls="tiroir-jules"');
      expect(h).toContain('aria-keyshortcuts="?"');
      expect(h).toContain(`>${T.bouton}<`);
      expect(h).not.toContain('id="tiroir-jules"'); // fermé par défaut : rien n'encombre la page
    });
  }
});

const ouvert = (fil: Echange[] = [], exemples = ["Q1 ?", "Q2 ?", "Q3 ?"], limite = false) =>
  html(<FournisseurJules config={{ exemples }} ouvertInitial filInitial={fil} limiteInitiale={limite}><TiroirJules /></FournisseurJules>);

describe("Tiroir ouvert : états de la maquette", () => {
  it("vide : titre, région nommée, invitation, 3 exemples, champ libellé et bouton « Demander »", () => {
    const h = ouvert();
    expect(h).toContain('id="tiroir-jules"');
    expect(h).toContain(`aria-label="${T.regionFil}"`);
    expect(h).toContain(T.vide);
    expect(h).toContain(T.exemples);
    for (const q of ["Q1 ?", "Q2 ?", "Q3 ?"]) expect(h).toContain(q);
    expect(h).toContain(`for="champ-jules"`);
    expect(h).toContain(T.libelleChamp);
    expect(h).toContain(`>${T.demander}<`);
    expect(h).toContain(`aria-label="${T.fermer}"`);
  });
  it("chargement : « Je cherche… » (ANO-RA-04, première personne comme les autres bulles), zone occupée, pas d'exemples, bouton désactivé", () => {
    expect(T.chargement).toBe("Je cherche…");
    const h = ouvert([{ id: 1, question: "Où créer une offre ?", etat: "attente" }]);
    expect(h).toContain(T.chargement);
    expect(h).toContain('aria-busy="true"');
    expect(h).not.toContain(T.exemples);
  });
  it("réponse : texte, lignes et lien affichés comme du texte ; un HTML dans la réponse n'est pas interprété", () => {
    const h = ouvert([{ id: 1, question: "Q", etat: "ok", reponse: { statut: "ok", texte: "Va dans Recrutement <img src=x onerror=alert(1)>", lignes: ["a", "b"], lien: { href: "/recrutement", libelle: "Ouvrir « Recrutement »" } } }]);
    expect(h).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(h).not.toContain("<img src=x");
    expect(h).toContain('href="/recrutement"');
    expect(h).toContain("<li>a</li>");
  });
  it("neutre (hors rôle ou non compris) : la même phrase, sans dire si la fonction existe, avec les exemples du rôle", () => {
    const h = ouvert([{ id: 1, question: "Quel est le salaire de Paul ?", etat: "neutre" }]);
    expect(h).toContain(T.neutre);
    expect(h).toContain("Q1 ?");
  });
  it("erreur : message, bouton « Réessayer », la question reste affichée", () => {
    const h = ouvert([{ id: 1, question: "Ma question", etat: "erreur" }]);
    expect(h).toContain(T.erreur);
    expect(h).toContain(T.reessayer);
    expect(h).toContain("Ma question");
  });
  it("limite atteinte : bannière, champ désactivé, le fil reste lisible", () => {
    const h = ouvert([{ id: 1, question: "Ma question", etat: "limite" }], undefined, true);
    expect(h).toContain(T.limite);
    expect(h).toMatch(/<input[^>]*disabled/);
    expect(h).toContain("Ma question");
  });
  it("session expirée : lien pour se reconnecter", () => {
    const h = ouvert([{ id: 1, question: "Q", etat: "session" }]);
    expect(h).toContain(T.session);
    expect(h).toContain('href="/connexion"');
  });
});

describe("Raccourci « ? » (D-101) : jamais dans un champ de saisie", () => {
  const touche = (key: string, plus: object = {}) => ({ key, ctrlKey: false, metaKey: false, altKey: false, ...plus });
  it("ouvre depuis la page", () => {
    expect(estRaccourciJules(touche("?"), { tagName: "BODY" })).toBe(true);
    expect(estRaccourciJules(touche("?"), null)).toBe(true);
  });
  it("ne réagit pas dans un champ, une zone de texte, une liste, un champ modifiable ou une fenêtre de dialogue", () => {
    for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) expect(estRaccourciJules(touche("?"), { tagName })).toBe(false);
    expect(estRaccourciJules(touche("?"), { tagName: "DIV", isContentEditable: true })).toBe(false);
    expect(estRaccourciJules(touche("?"), { tagName: "DIV", dansZoneProtegee: true })).toBe(false);
    expect(estRaccourciJules(touche("?"), { tagName: "DIV", role: "textbox" })).toBe(false);
  });
  it("ne réagit pas aux autres touches ni aux combinaisons (Ctrl, Meta, Alt), ni pendant une saisie composée ou une répétition", () => {
    expect(estRaccourciJules(touche("/"), null)).toBe(false);
    expect(estRaccourciJules(touche("j"), null)).toBe(false);
    for (const plus of [{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { isComposing: true }, { repeat: true }, { defaultPrevented: true }]) {
      expect(estRaccourciJules(touche("?", plus), null)).toBe(false);
    }
  });
});

describe("Relance « Tu veux que je te montre ? » (chantier D-099)", () => {
  const reponse = (relance?: string) => ({ statut: "ok" as const, texte: "Ouvre Recrutement.", lignes: [], lien: null, ...(relance ? { relance } : {}) });
  it("affichée avec le bouton « Y aller » quand un chemin est proposé, avec la phrase fixe du serveur", () => {
    const h = ouvert([{ id: 1, question: "Où voir les statistiques de recrutement ?", etat: "ok", reponse: reponse("Tu veux que je te montre ?"), memoire: null, chemin: "statistiques-recrutement" }]);
    expect(h).toContain("Tu veux que je te montre ?");
    expect(h).toContain(`>${T.yAller}<`);
  });
  it("jamais sans chemin : pas de bouton, pas de relance", () => {
    const h = ouvert([{ id: 1, question: "Quels jours fériés sont retirés ?", etat: "ok", reponse: reponse(), memoire: null }]);
    expect(h).not.toContain("Tu veux que je te montre ?");
    expect(h).not.toContain(`>${T.yAller}<`);
  });
});
