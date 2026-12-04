// D-237 (M4, R39) : recherche transversale de candidats : page réservée au RH, mots hors de l'adresse (RG-FIL-12), onglet « Candidats ».
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync("src/app/(app)/recrutement/candidats/page.tsx", "utf8");
const client = readFileSync("src/components/recrutement/CandidatsClient.tsx", "utf8");
const onglets = readFileSync("src/components/recrutement/OngletsRecrutement.tsx", "utf8");

describe("D-237 recherche transversale de candidats", () => {
  it("refuse tout accès hors RH en vue RH", () => {
    expect(page).toContain("!aDroit(g.ctx)");
    expect(page).toContain("AccesRefuse");
  });
  it("n'envoie les mots que par une action serveur, jamais dans l'adresse", () => {
    expect(client).toContain("actionRechercheCandidatures");
    expect(client).not.toMatch(/router\.(push|replace)|searchParams/);
  });
  it("ne montre ni e-mail ni téléphone dans les résultats", () => {
    expect(client).not.toMatch(/email|telephone/);
  });
  it("ajoute l'onglet « Candidats »", () => {
    expect(onglets).toContain("/recrutement/candidats");
  });
});
