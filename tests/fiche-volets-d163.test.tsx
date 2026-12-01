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

import { readFileSync } from "node:fs";
import path from "node:path";
describe("D-167 : un seul bouton, un volet à la fois, pas de liste d'absences sur sa fiche", () => {
  it("un seul bouton « Modifier la fiche » (jamais un par volet), seulement si le serveur a indiqué des champs modifiables", () => {
    const avec = renderToString(<FicheClient fiche={fiche({ modifiables: ["email", "niveau_formation", "competences_cles"] })} soi />).replaceAll("<!-- -->", "");
    expect((avec.match(/Modifier la fiche/g) ?? []).length).toBe(1);
    const sans = renderToString(<FicheClient fiche={fiche()} soi />).replaceAll("<!-- -->", "");
    expect(sans).not.toContain("Modifier la fiche");
  });
  it("seul le volet choisi est visible : les autres panneaux portent « hidden » et la feuille de style les masque vraiment", () => {
    const h = renderToString(<FicheClient fiche={fiche()} soi />).replaceAll("<!-- -->", "");
    expect(h).toMatch(/id="panneau-identite"[^>]*(?<!hidden="")>/);
    expect(h).toMatch(/id="panneau-poste"[^>]*hidden=""/);
    expect(h).toMatch(/id="panneau-talent"[^>]*hidden=""/);
    const css = readFileSync(path.resolve(__dirname, "..", "src", "app", "(app)", "collaborateurs", "collaborateurs.module.css"), "utf8");
    expect(css).toMatch(/\.grilleFiche\[hidden\]\s*\{\s*display:\s*none/); // « display: grid » écrasait l'attribut hidden
  });
  it("sur SA fiche : « Mes droits » (deux chiffres CP et RTT) sans liste d'absences ; sur la fiche d'un autre : la liste reste", () => {
    const absences = { genre: "complet", moi: true, lignes: [{ id: "a", type: "CP", statut: "validee", debut: "2026-12-01", fin: "2026-12-02", debutApresMidi: false, finAMidi: false, duree: 2, motifRefus: null, commentaire: null }], cp: 1, rtt: 1 } as never;
    const soi = renderToString(<FicheClient fiche={fiche()} soi absences={absences} />).replaceAll("<!-- -->", "");
    expect(soi).toContain("Mes droits");
    expect(soi).toMatch(/CP · jours ouvrés/);
    expect(soi).toMatch(/RTT · jours ouvrés/);
    expect(soi).not.toContain('id="bloc-absences"');
    expect(soi).not.toContain("Congés payés ·");
    const autre = renderToString(<FicheClient fiche={fiche({ id: 1004 })} soi={false} absences={{ ...(absences as object), moi: false } as never} />).replaceAll("<!-- -->", "");
    expect(autre).toContain('id="bloc-absences"');
  });
});
