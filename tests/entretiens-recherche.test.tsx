// @vitest-environment node
/** Recherche dans les listes d'entretiens (D-090 P2 étape 1) : filtre navigateur sur nom, prénom, service des lignes déjà autorisées. */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { filtrerEntretiens, phraseResultats } from "@/lib/entretiens/filtre";
import type { LigneListe } from "@/lib/entretiens/entretien";
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");

vi.mock("@/app/(app)/entretiens/actions", () => Object.fromEntries("actionEntretien actionListe".split(" ").map((n) => [n, vi.fn()])));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/entretiens" }));
import ListeEntretiens from "@/components/entretiens/ListeEntretiens";

const ligne = (id: string, evalue: string, service: string): LigneListe => ({ id, evalue, evalueId: 1, service, evaluateur: "Olivier BERTRAND", campagne: "Annuel 2027", type: "Annuel d'évaluation", statut: "brouillon", statutLibelle: "Brouillon", enRetard: false, notification: null, prochaineEtape: null, joursSansAction: null });
const L = [ligne("a", "Julie MORIN", "VENTES"), ligne("b", "Éléonore DUPONT", "RH"), ligne("c", "Marc Antoine MONDUPUIS", "VENTES")];

describe("Filtre des listes d'entretiens", () => {
  it("début de mot sur le nom, le prénom et le service, sans casse ni accents", () => {
    expect(filtrerEntretiens(L, "mor").map((l) => l.id)).toEqual(["a"]);
    expect(filtrerEntretiens(L, "eleo").map((l) => l.id)).toEqual(["b"]);
    expect(filtrerEntretiens(L, "vent").map((l) => l.id)).toEqual(["a", "c"]);
    expect(filtrerEntretiens(L, "dup").map((l) => l.id)).toEqual(["b"]); // pas « Mondupuis »
    expect(filtrerEntretiens(L, "julie ventes").map((l) => l.id)).toEqual(["a"]);
  });
  it("recherche vide : toutes les lignes ; aucun résultat : liste vide", () => {
    expect(filtrerEntretiens(L, "  ")).toHaveLength(3);
    expect(filtrerEntretiens(L, "zzz")).toEqual([]);
  });
  it("ne cherche ni dans la campagne, ni dans le statut (RG-ENT-30)", () => {
    expect(filtrerEntretiens(L, "annuel")).toEqual([]);
    expect(filtrerEntretiens(L, "brouillon")).toEqual([]);
  });
  it("RG-ENT-30 : cherche aussi le début du nom de l'évaluateur et le matricule", () => {
    expect(filtrerEntretiens(L, "bertrand").length).toBeGreaterThan(0);
    expect(filtrerEntretiens(L, "bertrand").every((l) => l.evaluateur.toLowerCase().includes("bertrand"))).toBe(true);
    expect(filtrerEntretiens(L, "1").map((l) => l.evalueId)).toEqual(L.filter((l) => String(l.evalueId).startsWith("1")).map((l) => l.evalueId));
  });
  it("ne retourne jamais une ligne qui n'a pas été fournie (aucun élargissement de périmètre)", () => {
    expect(filtrerEntretiens(L.slice(0, 1), "dupont")).toEqual([]);
  });
  it("phrase annoncée : vide sans recherche ou sans résultat, pluriel correct", () => {
    expect(phraseResultats(3, 3, "")).toBe("");
    expect(phraseResultats(0, 3, "zzz")).toBe("");
    expect(phraseResultats(1, 3, "mor")).toBe("1 résultat sur 3");
    expect(phraseResultats(2, 3, "vent")).toBe("2 résultats sur 3");
  });
});

describe("Liste d'entretiens : champ de recherche", () => {
  it("affiche un champ étiqueté avec au moins 2 lignes, et le service de chaque personne", () => {
    const h = renderToString(<ListeEntretiens lignes={L} vide="Rien" />);
    expect(h).toContain("Chercher une personne");
    expect(h).toContain('type="search"');
    expect(h).toContain("(VENTES)");
  });
  it("pas de champ pour une seule ligne, ni pour « Mes entretiens » (ma propre ligne), ni quand la liste est vide", () => {
    expect(renderToString(<ListeEntretiens lignes={L.slice(0, 1)} vide="Rien" />)).not.toContain("Chercher une personne");
    expect(renderToString(<ListeEntretiens lignes={L} vide="Rien" montrerEvalue={false} />)).not.toContain("Chercher une personne");
    const vide = renderToString(<ListeEntretiens lignes={[]} vide="Aucun entretien." />);
    expect(vide).toContain("Aucun entretien.");
    expect(vide).not.toContain("Chercher une personne");
  });
});
