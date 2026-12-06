// D-329 / RG-REC-140 : agenda abonnable (secret, empreinte, flux sans nom de candidat)
import { describe, expect, it } from "vitest";
import { empreinteAgenda, lienAbonnement, lienAgenda, nouveauSecretAgenda, secretAgendaValide } from "@/lib/recrutement/agenda-regles";
import { construireIcs } from "@/lib/recrutement/ics";

const c = { id: "e1", date: "2027-01-12", heure: "10:00", dureeMinutes: 45, type: "Visio", statut: "planifie" as const, aRenseigner: false, candidat: "Léa DUPONT", poste: "Chargé de paie", offreId: "o", interlocuteurs: ["Alice Martin"], candidatureId: "c", lienVisio: "https://visio.test/x" };

describe("RG-REC-140 : secret et empreinte", () => {
  it("génère des secrets uniques et valides ; l'empreinte ne contient pas le secret", () => {
    const a = nouveauSecretAgenda(), b = nouveauSecretAgenda();
    expect(a).not.toBe(b); expect(secretAgendaValide(a)).toBe(true);
    const e = empreinteAgenda(a);
    expect(e).toMatch(/^[0-9a-f]{64}$/); expect(e).not.toContain(a); expect(empreinteAgenda(a)).toBe(e); expect(empreinteAgenda(b)).not.toBe(e);
  });
  it("refuse toute forme de secret inattendue", () => { for (const v of ["", "abc", "../../etc", "a".repeat(44), null, 42]) expect(secretAgendaValide(v)).toBe(false); });
  it("construit le lien et le lien d'abonnement", () => { expect(lienAgenda("https://s.test/", "X")).toBe("https://s.test/api/agenda/X"); expect(lienAbonnement("https://s.test/a")).toBe("webcal://s.test/a"); });
});

describe("RG-REC-140 : le flux ne contient ni candidat ni interlocuteur ni lien de visio", () => {
  const ics = construireIcs([c], "20261206T100000Z", { anonyme: true, nom: "Entretiens Jules" });
  it("titre anonyme", () => { expect(ics).toContain("SUMMARY:Entretien · Chargé de paie"); expect(ics).toContain("X-WR-CALNAME:Entretiens Jules"); });
  it("aucune donnée de personne", () => { for (const m of ["DUPONT", "Léa", "Alice", "visio.test"]) expect(ics).not.toContain(m); });
  it("le mode normal (téléchargement dans l'application) garde le nom", () => expect(construireIcs([c], "20261206T100000Z")).toContain("Léa DUPONT"));
});
