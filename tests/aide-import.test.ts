import { describe, expect, it } from "vitest";
import { IMPORT } from "@/lib/libelles";
import { importer, copieModifiee, texteConforme } from "./aides";

// D-083 point 7 : le tableau d'aide dit explicitement les 5 points, et chaque affirmation est vraie dans le moteur
describe("Aide à l'import : affirmations explicites et exactes", () => {
  // Les règles générales sont désormais des lignes du tableau : on lit « Donnée : Format » pour chaque ligne.
  const aide = IMPORT.formatColonnes.map((c) => c.join(" : ")).join("\n");
  it("séparateur, encodage, valeurs inconnues, valeurs interdites, longueur maximale", () => {
    expect(aide).toMatch(/Séparateur : la virgule uniquement.*point-virgule est refusé/);
    expect(aide).toMatch(/Encodage : UTF-8.*Windows.*converti automatiquement/);
    expect(aide).toMatch(/Valeur inconnue \(type de contrat ou profil d'accès\) : la ligne est rejetée/);
    expect(aide).toMatch(/Code service inconnu.*incohérence.*RH_ADMIN/);
    expect(aide).toMatch(/AAAA-MM-JJ uniquement/);
    expect(aide).toContain("=, +, - ou @");
    expect(aide).toContain("255 caractères");
  });
  it("le moteur fait bien ce que l'aide annonce (RG-GTA-05, 145, 146, 147, 15, 36, 37)", () => {
    // le fichier conforme passé au point-virgule est refusé (RG-GTA-145)
    const pv = importer(texteConforme().split("\n").map((l) => l.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g, ";")).join("\n"));
    expect(pv.statut).toBe("refuse");
    const n0 = importer(texteConforme()).rejets.length; // le fichier conforme contient déjà 2 lignes à rejeter
    expect(importer(copieModifiee({ 1004: { type_contrat: "Interim" } })).rejets).toHaveLength(n0 + 1); // RG-GTA-147
    expect(importer(copieModifiee({ 1004: { date_embauche: "01/10/2007" } })).rejets).toHaveLength(n0 + 1); // RG-GTA-146
    expect(importer(copieModifiee({ 1004: { code_service: "FIN" } })).incoherences).toHaveLength(importer(texteConforme()).incoherences.length + 1); // RG-GTA-15
    expect(importer(copieModifiee({ 1004: { nom: "=1+1" } })).rejets).toHaveLength(n0 + 1);
    expect(importer(copieModifiee({ 1004: { intitule_poste: "é".repeat(256) } })).rejets).toHaveLength(n0 + 1);
  });
});
