// D-241 (R18, R21, M6) : export .ics des entretiens, défilement vers « maintenant », bouton « Nouvel événement perso ».
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { construireIcs } from "@/lib/recrutement/ics";
import type { CreneauVue } from "@/lib/recrutement/entretiens";

const x = { id: "abc", date: "2026-12-10", heure: "14:30", dureeMinutes: 45, type: "RH", statut: "planifie", aRenseigner: false, candidat: "Léa Martin, Jr", poste: "Gestionnaire paie", offreId: "o", interlocuteurs: ["Secret Nom"], candidatureId: "c", lienVisio: "https://visio.example.org/secret" } as CreneauVue;

describe("D-241 export .ics", () => {
  const ics = construireIcs([x], "20261204T100000Z");
  it("produit un VEVENT avec début et fin calculés (RFC 5545, CRLF)", () => {
    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("DTSTART:20261210T143000");
    expect(ics).toContain("DTEND:20261210T151500");
    expect(ics).toContain("UID:abc@jules-sirh");
  });
  it("échappe les virgules du titre", () => {
    expect(ics).toContain("SUMMARY:Entretien Léa Martin\\, Jr");
  });
  it("n'écrit ni lien de visio ni interlocuteur", () => {
    expect(ics).not.toContain("visio.example.org");
    expect(ics).not.toContain("Secret Nom");
  });
  it("plie les lignes de plus de 75 octets", () => {
    const long = construireIcs([{ ...x, candidat: "N".repeat(200) }], "20261204T100000Z");
    expect(long.split("\r\n").every((l) => Buffer.byteLength(l) <= 75)).toBe(true);
  });
});
describe("D-241 calendrier", () => {
  it("défile vers maintenant et nomme le bouton « Nouvel événement perso »", () => {
    expect(readFileSync("src/components/recrutement/CalendrierEntretiens.tsx", "utf8")).toContain("data-maintenant");
    expect(readFileSync("src/components/recrutement/EvenementCalendrier.tsx", "utf8")).toContain("Nouvel événement perso");
  });
  it("la route .ics s'appuie sur le périmètre du calendrier", () => {
    expect(readFileSync("src/app/(app)/recrutement/calendrier/ics/route.ts", "utf8")).toContain("calendrierEntretiens(c.ctx");
  });
});
