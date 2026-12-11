/**
 * D-256 : « À faire » en tête de la liste des offres (RH) ; fiche candidat plus légère (contact en une ligne, correspondance en pastilles).
 */
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => "/recrutement" }));
import OffresClient from "@/components/recrutement/OffresClient";
import { ColonneIdentite, OngletCandidature } from "@/components/recrutement/PanneauCandidat";
import type { FicheVue } from "@/lib/recrutement/fiche";

const offre = { id: "o1", intitule: "Chargé SIRH", codeService: "IT", typeContrat: "CDI", niveau: null, description: null, profil: null, competences: [], statut: "publiee", datePublication: "2026-11-10", dateCloture: null, clotureDepassee: false, managerNom: "A. FRANCOIS", posteReference: null, idManager: 4, managerInactif: false, candidatures: 1, kanban: true, mienne: true };
const taches = ["a", "b", "c", "d", "e"].map((k) => ({ cle: k, texte: `Tâche ${k}`, genre: "Tri" as const, titre: `Tâche ${k}`, detail: "à traiter", nombre: 2, action: "Trier", href: `/recrutement/${k}` }));

describe("D-256 « À faire » du recrutement", () => {
  it("RH : une ligne par tâche (5 au plus) ; rien si aucune tâche ; jamais pour un manager", () => {
    const h = renderToString(<OffresClient offres={[offre as never]} rh taches={taches} />);
    expect(h).toContain('aria-labelledby="titre-a-faire"');
    expect(h).toContain("Tâche d");
    expect(h).toContain("Tâche e");
    expect(h).not.toContain("<u>");
    expect(renderToString(<OffresClient offres={[offre as never]} rh taches={[]} />)).not.toContain('aria-labelledby="titre-a-faire"');
    expect(renderToString(<OffresClient offres={[offre as never]} rh={false} taches={taches} />)).not.toContain('aria-labelledby="titre-a-faire"');
  });
});

describe("D-256 fiche candidat", () => {
  const fiche = { id: "c1", nom: "MARTIN", prenom: "Marie", email: "marie@exemple.test", telephone: "06 00 00 00 00", source: "Site carrière", dateCandidature: "2026-11-20", competences: [], colonne: "Présélectionné", lectureSeule: false, cv: null,
    comparatif: null, motifAPreciser: false, competencesCv: [], correspondance: { pourcentage: 50, couvertes: ["SQL"], manquantes: ["Paie"], enPlus: [], demandees: 2 }, conservation: { genre: "en_cours" }, historique: [], entretiens: [] } as unknown as FicheVue;
  it("contact en une ligne (mailto, tel) et correspondance en pastilles avec légende courte", () => {
    const h = renderToString(<OngletCandidature fiche={fiche} ouverte recharger={async () => {}} onRectifier={() => {}} onCvSupprime={async () => {}} rh />);
    // D-411 : le contact est dans la colonne d'identité (à gauche), plus dans le dossier
    const g = renderToString(<ColonneIdentite fiche={fiche} ouverte rh />);
    expect(g).toContain('href="mailto:marie@exemple.test"');
    expect(g).toContain('href="tel:0600000000"');
    expect(h).toContain("lignesMatch");
    expect(h).toContain("Aide à la lecture");
    expect(h).toContain("ne décide de rien");
  });
});
