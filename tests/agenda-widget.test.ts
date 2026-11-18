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

import { detailCourt, grouperParJour } from "@/lib/absences/agenda-mobile";

// D-083 point 4 : présentation seulement (groupement par jour, libellés courts) ; toujours « Absent(e) », jamais de type
describe("Agenda de l'accueil : groupement par jour et précisions courtes", () => {
  const base = { prenom: "A", debutApresMidi: false, finAMidi: false, libelle: "Absent(e)" as const };
  const cs = [
    { ...base, idCollaborateur: 2, nom: "MARTIN", debut: "2026-12-16", fin: "2026-12-16" },
    { ...base, idCollaborateur: 1, nom: "DURAND", debut: "2026-12-10", fin: "2026-12-16" }, // commencée avant la semaine affichée
    { ...base, idCollaborateur: 3, nom: "BERNARD", debut: "2026-12-16", fin: "2026-12-17" },
  ];
  it("range chaque absence sous son premier jour visible, jours triés puis noms triés", () => {
    const g = grouperParJour(cs, "2026-12-14");
    expect(g.map((x) => x.jour)).toEqual(["2026-12-14", "2026-12-16"]);
    expect(g[1].creneaux.map((c) => c.nom)).toEqual(["BERNARD", "MARTIN"]);
  });
  it("journée entière : rien ; demi-journée : matin / après-midi ; plusieurs jours : « jusqu'au … »", () => {
    const jc = (d: string) => `J${d.slice(8)}`;
    expect(detailCourt(cs[0], jc)).toBe("");
    expect(detailCourt({ ...cs[0], finAMidi: true }, jc)).toBe("matin");
    expect(detailCourt({ ...cs[0], debutApresMidi: true }, jc)).toBe("après-midi");
    expect(detailCourt(cs[2], jc)).toBe("jusqu'au J17");
  });
});
