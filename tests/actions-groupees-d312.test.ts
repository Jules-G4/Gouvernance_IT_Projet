// D-312 (idée 7) : actions groupées sur la sélection du Kanban : présélectionner, accusé de réception
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("D-312", () => {
  const k = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
  it("seulement les cartes « Nouveau » de la sélection ; accusé réservé au RH ; boutons absents si l'offre est close", () => {
    expect(k).toContain('selection.has(x.id) && x.colonne === "Nouveau"');
    expect(k).toContain("{ouverte && estRh && nouveauxSel.length > 0 && <Bouton variante=\"secondaire\"");
    expect(k).toContain("{ouverte && nouveauxSel.length > 0 && <Bouton compact");
  });
  it("chaque carte repasse par le serveur (déplacement et message), aucun envoi en un seul appel côté navigateur", () => {
    expect(k).toContain('envoyer(c, "Présélectionné")');
    expect(k).toContain('actionEnvoyerMessageCandidat(c.id, "accuse", m.texte)');
  });
});
