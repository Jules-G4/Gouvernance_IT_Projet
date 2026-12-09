// D-212 : filtres par défaut (favoris) : bouton d'enregistrement, mémoire du navigateur seulement, jamais de texte libre
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionAnnulerOffre actionCandidaturesAClore actionDupliquerOffre actionPublierOffre actionRouvrirOffre".split(" ").map((n) => [n, vi.fn()])));
import BoutonsFiltresDefaut, { lireDefaut } from "@/components/ui/FiltresParDefaut";
import OffresClient from "@/components/recrutement/OffresClient";
import type { OffreVue } from "@/lib/recrutement/offres";

const offre: OffreVue = {
  id: "10000000-0000-4000-8000-000000000001", intitule: "Gestionnaire paie", codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: [], statut: "publiee",
  datePublication: "2026-12-01", dateCloture: "2027-02-01", clotureDepassee: false, managerNom: "Fabrice MORIN", posteReference: null, idManager: 1002, managerInactif: false, candidatures: 3, kanban: true, mienne: true, rhNom: "Isabelle LEFEVRE",
};

describe("D-212 : filtres par défaut", () => {
  it("le bouton « Enregistrer ces filtres par défaut » est proposé ; sans stockage disponible, rien ne casse", () => {
    const h = renderToString(<BoutonsFiltresDefaut cle="test" courant={{ a: 1 }} onAppliquer={() => {}} />);
    expect(h).toContain("Enregistrer ces filtres par défaut");
    expect(h).not.toContain("Retirer le filtre par défaut");
    expect(lireDefaut("n-existe-pas")).toBeNull();
  });
  it("la liste des offres RH propose le bouton, avec une clé propre à la personne", () => {
    const h = renderToString(<OffresClient offres={[offre]} rh moiId={1091} />);
    expect(h).toContain("Enregistrer ces filtres par défaut");
    const src = readFileSync("src/components/recrutement/OffresClient.tsx", "utf8");
    expect(src).toContain("offres-rh-${moiId}");
  });
  it("la barre de recherche libre n'est jamais enregistrée : seuls les choix (statuts, services, managers, gestionnaires, contrats)", () => {
    const src = readFileSync("src/components/recrutement/FiltresOffres.tsx", "utf8");
    expect(src).toContain("courant={{ statuts: etat.statuts, services: etat.services, managers: etat.managers, gestionnaires: etat.gestionnaires, contrats: etat.contrats }}");
    expect(src).toContain('recherche: ""');
    const rech = readFileSync("src/components/recrutement/FiltresRecherche.tsx", "utf8");
    expect(rech).toContain("courant={{ offres: etat.offres, etapes: etat.etapes, sources: etat.sources, etiquettes: etat.etiquettes, du: etat.du, au: etat.au, tri: etat.tri }}");
    expect(rech).not.toMatch(/courant=\{\{[^}]*mots/);
  });
  it("mémoire du navigateur seulement (localStorage), jamais un envoi au serveur", () => {
    const src = readFileSync("src/components/ui/FiltresParDefaut.tsx", "utf8");
    expect(src).toContain("localStorage");
    expect(src).not.toMatch(/fetch\(|action[A-Z]/);
  });
});
