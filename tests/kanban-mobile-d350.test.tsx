// D-350 : Kanban mobile (une étape à la fois), carte allégée, raison de déplacement reliée au bouton
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const k = readFileSync("src/components/recrutement/KanbanClient.tsx", "utf8");
const css = readFileSync("src/components/recrutement/recrutement.module.css", "utf8");

describe("D-350 : Kanban", () => {
  it("un sélecteur d'étape est rendu et chaque colonne porte son état actif", () => {
    expect(k).toContain('id="etape-mobile"');
    expect(k).toContain('data-etape-active={col === etapeMobile ? "oui" : "non"}');
  });
  it("sous 900 px seule l'étape choisie reste affichée ; au-dessus, le sélecteur est caché", () => {
    expect(css).toMatch(/\.etapeMobile \{ display: none; \}/);
    expect(css).toMatch(/@media \(max-width: 899px\)[\s\S]*data-etape-active="non"\] \{ display: none; \}/);
  });
  it("la source Site carrière n'a plus de badge propre : elle est dans la ligne de date", () => {
    expect(k).not.toContain('<Badge statut="information" icone="info">Site carrière</Badge>');
    expect(k).toContain('c.source !== "Interne" && <> · {c.source}</>');
  });
  it("la raison d'un déplacement impossible est annoncée avec le bouton", () => {
    expect(k).toContain("aria-describedby={!m.autorise && m.raison");
  });
});
