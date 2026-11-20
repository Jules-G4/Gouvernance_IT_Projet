/** Palier 1, Q3 (D-090) : raccourci « / » et Ctrl+K (Cmd+K) vers la recherche. Aucun droit nouveau : la recherche garde ses contrôles serveur. */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ usePathname: () => "/absences", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/components/coquille/GardeInactivite", () => ({ default: () => null }));
vi.mock("@/components/coquille/RaccourciRecherche", () => ({ default: () => <i data-raccourci-global="1" /> }));
import Coquille from "@/components/coquille/Coquille";
import { cibleEstSaisie, consommerFocusRecherche, estRaccourciRecherche, marquerFocusRecherche, CLE_FOCUS_RECHERCHE, type ToucheClavier } from "@/lib/raccourci-recherche";

const t = (p: Partial<ToucheClavier>): ToucheClavier => ({ key: "", ctrlKey: false, metaKey: false, altKey: false, ...p });
const BODY = { tagName: "BODY" };

describe("Raccourci de recherche : quand il réagit", () => {
  it("« / » seul, Ctrl+K et Cmd+K mènent à la recherche", () => {
    expect(estRaccourciRecherche(t({ key: "/" }), BODY)).toBe(true);
    expect(estRaccourciRecherche(t({ key: "k", ctrlKey: true }), BODY)).toBe(true);
    expect(estRaccourciRecherche(t({ key: "K", ctrlKey: true }), BODY)).toBe(true);
    expect(estRaccourciRecherche(t({ key: "k", metaKey: true }), BODY)).toBe(true);
  });
  it("clavier AZERTY : « / » demande la touche Maj, le raccourci fonctionne (Maj n'est pas un blocage)", () => {
    expect(estRaccourciRecherche({ ...t({ key: "/" }), shiftKey: true } as ToucheClavier, BODY)).toBe(true);
  });
  it("ne casse aucun raccourci du navigateur : Ctrl+/, Alt+K, K seul, répétition, événement déjà traité, saisie composée", () => {
    expect(estRaccourciRecherche(t({ key: "/", ctrlKey: true }), BODY)).toBe(false);
    expect(estRaccourciRecherche(t({ key: "/", metaKey: true }), BODY)).toBe(false);
    expect(estRaccourciRecherche(t({ key: "k", ctrlKey: true, altKey: true }), BODY)).toBe(false);
    expect(estRaccourciRecherche(t({ key: "k" }), BODY)).toBe(false);
    expect(estRaccourciRecherche(t({ key: "/", repeat: true }), BODY)).toBe(false);
    expect(estRaccourciRecherche(t({ key: "/", defaultPrevented: true }), BODY)).toBe(false);
    expect(estRaccourciRecherche(t({ key: "/", isComposing: true }), BODY)).toBe(false);
  });
  it("inactif dans un champ, une zone de texte, une liste, un champ modifiable, un rôle de saisie ou une fenêtre de dialogue", () => {
    for (const c of [{ tagName: "INPUT" }, { tagName: "TEXTAREA" }, { tagName: "SELECT" }, { tagName: "DIV", isContentEditable: true }, { tagName: "DIV", role: "textbox" }, { tagName: "DIV", dansZoneProtegee: true }]) {
      expect(cibleEstSaisie(c)).toBe(true);
      expect(estRaccourciRecherche(t({ key: "/" }), c)).toBe(false);
      expect(estRaccourciRecherche(t({ key: "k", ctrlKey: true }), c)).toBe(false);
    }
    expect(cibleEstSaisie(BODY)).toBe(false);
  });
  it("recherche de pages seule (collaborateur) : « / » oui, Ctrl+K non", () => {
    expect(estRaccourciRecherche(t({ key: "/" }), BODY, false)).toBe(true);
    expect(estRaccourciRecherche(t({ key: "k", ctrlKey: true }), BODY, false)).toBe(false);
  });
});

describe("Raccourci de recherche : arrivée sur l'accueil", () => {
  const memoire = new Map<string, string>();
  vi.stubGlobal("sessionStorage", { getItem: (k: string) => memoire.get(k) ?? null, setItem: (k: string, v: string) => void memoire.set(k, v), removeItem: (k: string) => void memoire.delete(k) });
  it("la marque est lue une seule fois et expire au bout de 10 secondes", () => {
    marquerFocusRecherche(1000);
    expect(consommerFocusRecherche(2000)).toBe(true);
    expect(consommerFocusRecherche(2000)).toBe(false);
    marquerFocusRecherche(1000);
    expect(consommerFocusRecherche(20000)).toBe(false);
    expect(memoire.has(CLE_FOCUS_RECHERCHE)).toBe(false);
  });
});

describe("Raccourci de recherche : qui l'a", () => {
  const rendre = (role: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR", roleNav?: "RH_ADMIN" | "MANAGER" | "COLLABORATEUR") =>
    renderToStaticMarkup(<Coquille profil={{ prenom: "A", nom: "B", role }} roleNav={roleNav} incoherences={null} seDeconnecter={async () => {}}>x</Coquille>);
  it("RH et manager : écouteur global monté ; collaborateur, y compris un RH ou un manager en vue Collaborateur : aucun", () => {
    expect(rendre("RH_ADMIN")).toContain("data-raccourci-global");
    expect(rendre("MANAGER")).toContain("data-raccourci-global");
    expect(rendre("COLLABORATEUR")).not.toContain("data-raccourci-global");
    expect(rendre("RH_ADMIN", "COLLABORATEUR")).not.toContain("data-raccourci-global");
    expect(rendre("MANAGER", "COLLABORATEUR")).not.toContain("data-raccourci-global");
  });
});
