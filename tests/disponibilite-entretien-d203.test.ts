// D-203 : disponibilité du créneau choisi face à l'agenda du jour (avertissement, jamais un blocage).
import { describe, expect, it } from "vitest";
import { decouperLibelle, evaluerDisponibilite, heureFin } from "@/lib/recrutement/evenements-calendrier-regles";

const agenda = [{ heure: "14:50", dureeMinutes: 45, libelle: "Présentiel : Noe TEST-Data", genre: "entretien" }];

describe("disponibilité du créneau", () => {
  it("heure absente : incomplet", () => expect(evaluerDisponibilite("", 45, agenda)).toEqual({ etat: "incomplet" }));
  it("agenda vide ou créneau libre : dispo", () => {
    expect(evaluerDisponibilite("10:00", 45, [])).toEqual({ etat: "dispo" });
    expect(evaluerDisponibilite("15:35", 30, agenda)).toEqual({ etat: "dispo" }); // bord : fin = début suivant
  });
  it("chevauchement : pas dispo avec le conflit", () => {
    const r = evaluerDisponibilite("14:00", 60, agenda);
    expect(r).toEqual({ etat: "pas_dispo", conflits: [{ heure: "14:50", fin: "15:35", libelle: "Présentiel : Noe TEST-Data", genre: "entretien" }] });
  });
  it("heureFin et libellé", () => {
    expect(heureFin("14:50", 45)).toBe("15:35");
    expect(heureFin("23:30", 60)).toBe("23:59");
    expect(decouperLibelle("Présentiel : Noe TEST-Data", "entretien")).toEqual({ nature: "Présentiel", objet: "Noe TEST-Data" });
    expect(decouperLibelle("Salon : emploi", "evenement")).toEqual({ nature: null, objet: "Salon : emploi" });
  });
});
