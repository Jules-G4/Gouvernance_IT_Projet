import { describe, expect, it } from "vitest";
import { IMPORT } from "@/lib/libelles";
import { importer, copieModifiee, texteConforme } from "./aides";

// D-083 point 7 : le tableau d'aide dit explicitement les 5 points, et chaque affirmation est vraie dans le moteur
describe("Aide à l'import : affirmations explicites et exactes", () => {
  // Les règles générales sont désormais des lignes du tableau : on lit « Donnée : Format » pour chaque ligne.
  const aide = IMPORT.formatColonnes.map((c) => c.join(" : ")).join("\n");
  it("séparateur, encodage, valeurs inconnues, valeurs interdites, longueur maximale", () => {
    expect(aide).toMatch(/Séparateur : la virgule est recommandée.*point-virgule.*converti automatiquement/);
    expect(aide).toMatch(/Encodage : UTF-8.*Windows.*converti automatiquement/);
    expect(aide).toMatch(/Valeur inconnue.*incohérence.*RH_ADMIN/);
    expect(aide).toContain("=, +, - ou @");
    expect(aide).toContain("255 caractères");
  });
  it("le moteur fait bien ce que l'aide annonce (RG-GTA-05, 06, 14, 36, 37)", () => {
    // le fichier conforme (98 lignes importables) passe à l'identique avec des points-virgules
    const pv = importer(texteConforme().split("\n").map((l) => l.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g, ";")).join("\n"));
    expect(pv.statut).not.toBe("refuse");
    expect(pv.compteurs.importees).toBe(importer(texteConforme()).compteurs.importees);
    expect(importer(copieModifiee({ 1004: { type_contrat: "Interim" } })).incoherences).toHaveLength(importer(texteConforme()).incoherences.length + 1);
    const n0 = importer(texteConforme()).rejets.length; // le fichier conforme contient déjà 2 lignes à rejeter
    expect(importer(copieModifiee({ 1004: { nom: "=1+1" } })).rejets).toHaveLength(n0 + 1);
    expect(importer(copieModifiee({ 1004: { intitule_poste: "é".repeat(256) } })).rejets).toHaveLength(n0 + 1);
  });
});
