// D-268 : en vue collaborateur, la liste « Offres ouvertes » a une recherche libre et des filtres Service, Manager, Contrat (pas de filtre de statut)
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));
vi.mock("@/app/(app)/recrutement/actions", () => Object.fromEntries("actionAnnulerOffre actionCandidaturesAClore actionDupliquerOffre actionPublierOffre actionRouvrirOffre actionReprendreOffres".split(" ").map((n) => [n, vi.fn()])));
import OffresClient from "@/components/recrutement/OffresClient";
import type { OffreVue } from "@/lib/recrutement/offres";

const offre = (id: string, intitule: string): OffreVue => ({
  id, intitule, codeService: "RH", typeContrat: "CDI", niveau: "Employé N3", description: "d", profil: "p", competences: [], statut: "publiee",
  datePublication: "2026-12-01", dateCloture: "2027-02-01", clotureDepassee: false, managerNom: "Fabrice MORIN", posteReference: null, idManager: 1002, managerInactif: false,
  candidatures: null, kanban: false, mienne: false,
});
const os = [offre("10000000-0000-4000-8000-000000000001", "Gestionnaire paie"), offre("10000000-0000-4000-8000-000000000002", "Juriste contrats")];
const html = (p: Partial<React.ComponentProps<typeof OffresClient>>) => renderToString(<OffresClient offres={os} rh={false} moiId={1004} {...p} />).replaceAll("<!-- -->", "");

describe("D-268 : recherche et filtres des offres ouvertes", () => {
  it("vue collaborateur : barre de filtres avec recherche, compte « 2 offres sur 2 », toutes les offres affichées", () => {
    const h = html({ vueCollaborateur: true });
    expect(h).toContain('aria-label="Filtres des offres"');
    expect(h).toContain("2 offres sur 2");
    expect(h).toContain("Gestionnaire paie");
    expect(h).toContain("Juriste contrats");
    expect(h).not.toContain("Retirer le filtre Publiée"); // pas de filtre de statut préchoisi côté collaborateur
  });
  it("hors vue collaborateur (manager) : pas de barre de filtres ajoutée", () => {
    expect(html({ vueCollaborateur: false })).not.toContain('aria-label="Filtres des offres"');
  });
});
