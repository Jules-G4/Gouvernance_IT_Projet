// @vitest-environment node
/**
 * Rendu côté serveur des écrans (sans navigateur) : ce que l'utilisateur lit réellement.
 * Maquette R-13, R-15 ; RG-GTA-44, 47, 48, 49.
 */
import { renderToString as rendre } from "react-dom/server";
import type { ReactElement } from "react";
// React sépare les textes par des commentaires invisibles : on les retire pour lire la page comme une personne
const renderToString = (e: ReactElement) => rendre(e).replaceAll("<!-- -->", "");
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/(app)/collaborateurs/actions", () => ({ actionReveler: vi.fn(), actionRechercher: vi.fn(), actionChangerVue: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/" }));

import FicheClient from "@/app/(app)/collaborateurs/[id]/FicheClient";
import ListeClient from "@/app/(app)/collaborateurs/ListeClient";
import { lireFiche, listerCollaborateurs } from "@/lib/collaborateurs/services";
import { baseDepuisCsv, contexteDe } from "./aides-collaborateurs";

const base = baseDepuisCsv();
const fiche = async (qui: number, cible: string, vue?: string) => {
  const r = await lireFiche(contexteDe(base, qui, { vue }).ctx, cible);
  if (r.statut !== "ok") throw new Error("refusé");
  return r.fiche;
};

describe("Écran fiche", () => {
  // RG-GTA-47 critère 1 et RG-GTA-48 : masqués par défaut
  it("RH_ADMIN : e-mail, ancienneté, âge, manager en lien ; salaire et naissance masqués, jamais dans la page", async () => {
    const f = await fiche(1091, "1004");
    const html = renderToString(<FicheClient fiche={f} soi={false} />);
    expect(html).toContain("c.fontaine@entreprise.fr");
    expect(html).toContain("19 ans et 2 mois");
    expect(html).toContain("39 ans");
    expect(html).toContain("FRANCOIS Adrien (1002)");
    expect(html).toContain("href=\"/collaborateurs/1002\"");
    expect(html).toContain("••••");
    expect(html).not.toMatch(/2452|2 452|22\/12\/1986|1986-12-22/);
    expect(html).toContain("Afficher");
  });
  it("MANAGER : aucun bouton « Afficher », aucun e-mail, aucune rémunération", async () => {
    const f = await fiche(1002, "1004");
    const html = renderToString(<FicheClient fiche={f} soi={false} />);
    expect(html).not.toContain("Afficher");
    expect(html).not.toMatch(/@entreprise|Rémunération|Salaire|naissance/i);
    expect(html).toContain("Chargé de recrutement");
  });
  // RG-GTA-49
  it("manager inactif : nom + « inactif » sans lien pour 1094", async () => {
    const html = renderToString(<FicheClient fiche={await fiche(1094, "1001")} soi={false} />);
    expect(html).toContain("MEYER Camille");
    expect(html).toContain("inactif");
    expect(html).not.toContain("/collaborateurs/1006");
  });
  it("collaborateur sans manager : mention du RH_ADMIN désigné pour son service", async () => {
    const html = renderToString(<FicheClient fiche={await fiche(1091, "1094")} soi={false} />);
    expect(html).toContain("Absences et entretiens traités par le RH_ADMIN désigné pour le service DIR");
  });
  it("fiche d'un inactif vue par le RH_ADMIN : badge avec la date d'échéance", async () => {
    const html = renderToString(<FicheClient fiche={await fiche(1091, "1006")} soi={false} />);
    expect(html).toMatch(/Inactif — contrat échu le \d\d\/\d\d\/\d{4}/);
  });
});

describe("Écran liste", () => {
  it("RH_ADMIN : liens vers les fiches, statut « Actif » filtré par défaut, aucun salaire ni naissance", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1091).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const html = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} />);
    expect(html).toContain("73 actifs");
    expect(html).toContain("/collaborateurs/1004");
    expect(html).not.toMatch(/salaire|naissance/i);
  });
  it("MANAGER : « Équipe », sa ligne avec « Toi », ni e-mail ni statut dans les colonnes", async () => {
    const r = await listerCollaborateurs(contexteDe(base, 1002).ctx);
    if (r.statut !== "ok") throw new Error("refusé");
    const html = renderToString(<ListeClient niveau={r.niveau} lignes={r.lignes} />);
    expect(html).toContain("Équipe · 3 collaborateurs actifs");
    expect(html).toContain("Toi");
    expect(html).not.toMatch(/@entreprise|1001|1094/);
  });
});
