// D-307 (lot B, point 19) : action d'en-tête selon l'étape : ouvre le message prêt, n'envoie rien directement
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("D-307", () => {
  const p = readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8");
  it("confirmation à « Entretien planifié », offre à « Offre envoyée » ; RH avec adresse seulement", () => {
    expect(p).toContain('"Entretien planifié": { id: "confirmation", libelle: "Envoyer la confirmation" }');
    expect(p).toContain('"Offre envoyée": { id: "offre", libelle: "Envoyer l\'offre" }');
    expect(p).toContain("fiche && estRh && fiche.email && poste ? ENVOI_ETAPE[fiche.colonne]");
  });
  it("le bouton ouvre le message (relu avant envoi), sans appel serveur", () => {
    expect(p).toMatch(/function ouvrirMessage\(id: string\) \{[^}]*setOnglet\("candidature"\)/);
    expect(readFileSync("src/components/recrutement/ModelesMessages.tsx", "utf8")).toContain("id={`message-candidat-${m.id}`}");
  });
});
