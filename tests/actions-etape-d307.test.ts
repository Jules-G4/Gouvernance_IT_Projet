// D-307 puis D-630 : plus aucun bouton d'envoi de mail dans la fiche ; les mails partent seuls, l'historique se lit en lecture seule
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("D-307 / D-630 : mails automatiques", () => {
  const p = readFileSync("src/components/recrutement/PanneauCandidat.tsx", "utf8");
  it("plus de bouton « Envoyer la confirmation » ni « Voir le mail » dans l'en-tête de la fiche", () => {
    expect(p).not.toContain("Envoyer la confirmation");
    expect(p).not.toContain("Voir le mail");
    expect(p).not.toContain("actionEnvoyerMailAuto");
  });
  it("l'historique des mails est en lecture seule : liste objet, date, texte, sans bouton d'envoi", () => {
    expect(p).toContain("<HistoriqueMails");
    const h = readFileSync("src/components/recrutement/HistoriqueMails.tsx", "utf8");
    expect(h).toContain("Historique des mails");
    expect(h).not.toContain("<Bouton");
    expect(h).not.toContain("actionEnvoyer");
  });
});
