/**
 * D-163 : fiche en trois volets (identité et coordonnées, poste et contrat, compétences et talent), lecture seule ; page « Moi » = sa propre fiche.
 */
import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";
import FicheClient from "@/app/(app)/collaborateurs/[id]/FicheClient";
import type { Fiche } from "@/lib/collaborateurs/fiche";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionReveler: vi.fn() }));

const fiche = (x: Partial<Fiche> = {}): Fiche => ({
  niveau: "soi", id: 1002, nom: "FRANCOIS", prenom: "Adrien", poste: "Responsable formation", service: "RH", actif: true,
  manager: { id: 1094, nom: "X", prenom: "Y", actif: true, lien: false },
  contrat: { type: "CDI", dateEmbauche: "2011-04-01", anciennete: { ans: 15, mois: 8 }, dateFin: null, taux: 1 },
  soldes: { cp: 8.4, rtt: 0.7 }, email: "a.francois@entreprise.fr", age: 35, categorie: "TAM", revelables: [],
  niveauFormation: "Bac+3", competencesCles: "GPEC|Formation|SIRH", ...x,
});

describe("D-163 : volets de la fiche", () => {
  it("trois volets, contenu de chacun, compétences en cases, déconnexion en pied, aucun bouton de modification", () => {
    const h = renderToString(<FicheClient fiche={fiche()} soi pied={<button>Se déconnecter</button>} />).replaceAll("<!-- -->", "");
    for (const v of ["Identité et coordonnées", "Poste et contrat", "Compétences et talent"]) expect(h).toContain(`>${v}</button>`);
    expect(h).toContain('role="tablist"');
    expect(h).toContain("a.francois@entreprise.fr"); // volet identité
    expect(h).toContain("Responsable formation"); // volet poste
    expect(h).toContain("Bac+3");
    expect(h).toMatch(/<li>GPEC<\/li><li>Formation<\/li><li>SIRH<\/li>/); // compétences en petites cases
    expect(h).toContain("Se déconnecter");
    expect(h).not.toMatch(/Modifier|Enregistrer/);
  });
  it("sans salaire ni naissance à révéler (vue manager) : aucune ligne « Date de naissance » ni « Rémunération »", () => {
    const h = renderToString(<FicheClient fiche={fiche({ revelables: [] })} soi />).replaceAll("<!-- -->", "");
    expect(h).not.toContain("Date de naissance");
    expect(h).not.toContain("Salaire brut mensuel");
  });
  it("fiche d'un autre vue par un manager (niveau « manager ») : pas de volet « Compétences et talent » sans contenu, pas d'e-mail", () => {
    const h = renderToString(<FicheClient fiche={fiche({ niveau: "manager", email: undefined, age: undefined, categorie: undefined, niveauFormation: undefined, competencesCles: undefined })} soi={false} />).replaceAll("<!-- -->", "");
    expect(h).not.toContain("Compétences et talent</button>");
    expect(h).not.toContain("a.francois@entreprise.fr");
  });
});
