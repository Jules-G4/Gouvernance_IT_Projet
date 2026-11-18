import { describe, expect, it } from "vitest";
import { fichierIcs, lienIcs } from "@/lib/absences/ics";

// D-078, D-048, RG-GTA-85 : « Absent(e) » seulement, jamais le type ni le valideur.
describe("Fichier .ics d'une absence (widget Agenda)", () => {
  const e = { idCollaborateur: 1004, prenom: "Jean", nom: "ROUSSEL", debut: "2026-12-14", fin: "2026-12-15" };
  it("événement sur journée entière, fin exclusive, titre « Absent(e) »", () => {
    const ics = fichierIcs(e);
    expect(ics).toContain("DTSTART;VALUE=DATE:20261214");
    expect(ics).toContain("DTEND;VALUE=DATE:20261216");
    expect(ics).toContain("SUMMARY:Absent(e)");
    expect(ics).not.toMatch(/Maladie|CP|RTT|Congés|valid/i);
  });
  it("le lien est un fichier à télécharger sans appel au serveur", () => {
    expect(lienIcs(e).startsWith("data:text/calendar")).toBe(true);
  });
});
