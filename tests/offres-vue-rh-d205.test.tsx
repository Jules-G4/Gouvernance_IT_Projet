import { readFileSync } from "node:fs";
// D-205 : vue RH des offres : « Mes offres » (modifiables) puis « Toutes les offres » (consultation) ; filtres au format commun
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionAnnulerOffre actionCandidaturesAClore actionDupliquerOffre actionPublierOffre actionRouvrirOffre".split(" ").map((n) => [n, vi.fn()])));
import OffresClient from "@/components/recrutement/OffresClient";
import type { OffreVue } from "@/lib/recrutement/offres";

const offre = (id: string, intitule: string, mienne: boolean, extra: Partial<OffreVue> = {}): OffreVue => ({
  id, intitule, codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: [], statut: "publiee",
  datePublication: "2026-12-01", dateCloture: "2027-02-01", clotureDepassee: false, managerNom: "Fabrice MORIN", posteReference: null, idManager: 1002, managerInactif: false,
  candidatures: 3, kanban: true, mienne, ...extra,
});
const html = (os: OffreVue[]) => renderToString(<OffresClient offres={os} rh moiId={1091} />).replaceAll("<!-- -->", "");

describe("D-205 : vue RH des offres", () => {
  const h = html([offre("10000000-0000-4000-8000-000000000001", "Gestionnaire paie", true), offre("10000000-0000-4000-8000-000000000002", "Juriste droit social", false)]);
  it("deux titres : « Mes offres » puis « Toutes les offres », chacune dans sa section", () => {
    expect(h.indexOf("Mes offres (1)")).toBeGreaterThan(-1);
    expect(h.indexOf("Toutes les offres (1)")).toBeGreaterThan(h.indexOf("Mes offres (1)"));
    const mes = h.slice(h.indexOf("Mes offres (1)"), h.indexOf("Toutes les offres (1)"));
    const toutes = h.slice(h.indexOf("Toutes les offres (1)"));
    expect(mes).toContain("Gestionnaire paie");
    expect(toutes).toContain("Juriste droit social");
    expect(mes).not.toContain("Juriste droit social");
  });
  it("Modifier et Annuler l'offre seulement sur mes offres ; Dupliquer et la consultation partout", () => {
    const mes = h.slice(h.indexOf("Mes offres (1)"), h.indexOf("Toutes les offres (1)"));
    const toutes = h.slice(h.indexOf("Toutes les offres (1)"));
    // D-253 : Modifier, Dupliquer, Rouvrir et Annuler sont dans le menu « ⋯ » de chaque offre (fermé au départ) : le contrôle « mes offres » se lit dans le code, le serveur le revérifie
    expect(mes).toContain("Plus d&#x27;actions pour");
    expect(toutes).toContain("Plus d&#x27;actions pour");
    const src = readFileSync("src/components/recrutement/OffresClient.tsx", "utf8");
    expect(src).toMatch(/\.\.\.\(o\.mienne && \(o\.statut === "brouillon" \|\| o\.statut === "publiee"\) \? \[\{ libelle: "Modifier"/);
    expect(src).toMatch(/\.\.\.\(o\.mienne && \(o\.statut === "brouillon" \|\| o\.statut === "publiee"\) \? \[\{ libelle: "Annuler l'offre", danger: true/);
    expect(src).toContain('{ libelle: "Dupliquer"');
    expect(toutes).toContain("Ouvrir le tableau");
  });
  it("barre de filtres (D-258) : bouton « Filtres (1) » replié, menus non affichés au départ, recherche libre ; Publiée choisie au départ", () => {
    for (const t of ["Filtres (1)", "Offre, n° (OFF-…), manager ou RH", "Retirer le filtre Publiée"]) expect(h, t).toContain(t);
    for (const t of ["Statut (1)", "Contrat"]) expect(h, t).not.toContain(t);
  });
  it("une offre en brouillon est masquée au départ (filtre Publiée) mais comptée dans le total", () => {
    const k = html([offre("10000000-0000-4000-8000-000000000003", "Brouillon secret", true, { statut: "brouillon" })]);
    expect(k).not.toContain("Brouillon secret");
    expect(k).toContain("0 offre sur 1");
    expect(k).toContain("Aucune offre à toi avec ces filtres.");
  });
});

describe("recherche sans accents ni majuscules (barres de recherche)", () => {
  it("la recherche libre ignore accents et casse : « ELEONORE » trouve « Éléonore »", async () => {
    const { normaliser } = await import("@/lib/recherche");
    expect(normaliser("Éléonore").includes(normaliser("ELEONORE"))).toBe(true);
    expect(normaliser("Chargé(e) de recrutement").includes(normaliser("charge"))).toBe(true);
    const src = (await import("node:fs")).readFileSync("src/components/recrutement/OffresClient.tsx", "utf8");
    expect(src).toContain("correspondRecherche(");  // D-600 : début de mot, sans accents ni casse
    expect(src).not.toContain(".toLowerCase().includes(mot)");
  });
});
