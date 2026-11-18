/**
 * Calcul de la durée, jours fériés, demi-journées, chevauchements (fonctions pures).
 * Chaque test cite la règle vérifiée (docs/regles/gta.md).
 */
import { describe, expect, it } from "vitest";
import {
  ajouterJours, calculerDuree, dimanchePaques, ecartJours, estDateIso, estFerie, estJourOuvre, feriesMobiles, jourSemaineIso,
  joursNonComptes, JOURS_FERIES, libelleDuree, seChevauchent, type Periode,
} from "@/lib/absences/calendrier";

const p = (debut: string, fin: string, debutApresMidi = false, finAMidi = false): Periode => ({ debut, fin, debutApresMidi, finAMidi });
const duree = (debut: string, fin: string, dpm = false, fmidi = false) => calculerDuree(p(debut, fin, dpm, fmidi));

describe("Jours fériés 2026-2027 (RG-GTA-52, RG-GTA-53)", () => {
  it("RG-GTA-52 : 11 fériés par an, 22 au total", () => {
    expect(Object.keys(JOURS_FERIES)).toHaveLength(22);
    expect(Object.keys(JOURS_FERIES).filter((d) => d.startsWith("2026"))).toHaveLength(11);
    expect(Object.keys(JOURS_FERIES).filter((d) => d.startsWith("2027"))).toHaveLength(11);
  });
  it("RG-GTA-52 : Pâques 2026 = 05/04/2026 et Pâques 2027 = 28/03/2027", () => {
    expect(dimanchePaques(2026)).toBe("2026-04-05");
    expect(dimanchePaques(2027)).toBe("2027-03-28");
  });
  it("RG-GTA-52, 53 : la liste fixe recoupe le calcul de Pâques, de l'Ascension (+39 j) et de la Pentecôte (+50 j)", () => {
    for (const annee of [2026, 2027]) {
      const m = feriesMobiles(annee);
      expect(JOURS_FERIES[m.lundiPaques]).toBe("Lundi de Pâques");
      expect(JOURS_FERIES[m.ascension]).toBe("Ascension");
      expect(JOURS_FERIES[m.lundiPentecote]).toBe("Lundi de Pentecôte");
    }
    expect(feriesMobiles(2026)).toEqual({ lundiPaques: "2026-04-06", ascension: "2026-05-14", lundiPentecote: "2026-05-25" });
    expect(feriesMobiles(2027)).toEqual({ lundiPaques: "2027-03-29", ascension: "2027-05-06", lundiPentecote: "2027-05-17" });
  });
  it("RG-GTA-53 (QA-01) : le lundi de Pentecôte est chômé, donc pas un jour ouvré", () => {
    expect(estFerie("2027-05-17")).toBe(true);
    expect(estJourOuvre("2027-05-17")).toBe(false);
    expect(estJourOuvre("2026-05-25")).toBe(false);
  });
  it("RG-GTA-52 : un férié tombant un week-end ne retire rien de plus (01/05/2027 samedi)", () => {
    expect(jourSemaineIso("2027-05-01")).toBe(6);
    expect(duree("2027-04-26", "2027-05-02")).toBe(5);
  });
});

describe("Durée en jours ouvrés (RG-GTA-51, 55, 56)", () => {
  it("RG-GTA-51 : du lundi 07/12/2026 au dimanche 13/12/2026 = 5 jours ouvrés", () => {
    expect(duree("2026-12-07", "2026-12-13")).toBe(5);
  });
  it("RG-GTA-55, scénario 5.5 : du lundi 21/12/2026 au mercredi 23/12/2026 = 3 jours", () => {
    expect(duree("2026-12-21", "2026-12-23")).toBe(3);
  });
  it("scénario 5.5 en soutenance : du lundi 01/02/2027 au mercredi 03/02/2027 = 3 jours", () => {
    expect(duree("2027-02-01", "2027-02-03")).toBe(3);
  });
  it("RG-GTA-52 : du 21/12/2026 au 04/01/2027 = 9 jours (Noël et jour de l'an exclus)", () => {
    expect(duree("2026-12-21", "2027-01-04")).toBe(9);
  });
  it("RG-GTA-52 : du 03/05/2027 au 07/05/2027 = 4 jours (Ascension exclue ; le pont du vendredi est décompté)", () => {
    expect(duree("2027-05-03", "2027-05-07")).toBe(4);
  });
  it("RG-GTA-52 : du 29/03/2027 au 02/04/2027 = 4 jours (lundi de Pâques exclu)", () => {
    expect(duree("2027-03-29", "2027-04-02")).toBe(4);
  });
  it("RG-GTA-52 : du 01/11/2027 au 12/11/2027 = 8 jours (Toussaint et Armistice exclus)", () => {
    expect(duree("2027-11-01", "2027-11-12")).toBe(8);
  });
  it("RG-GTA-52 : du 12/07/2027 au 16/07/2027 = 4 jours (14 juillet exclu)", () => {
    expect(duree("2027-07-12", "2027-07-16")).toBe(4);
  });
  it("RG-GTA-53 : du 17/05/2027 au 21/05/2027 = 4 jours (lundi de Pentecôte chômé)", () => {
    expect(duree("2027-05-17", "2027-05-21")).toBe(4);
  });
  it("RG-GTA-55 : à cheval sur deux années, du 28/12/2026 au 05/01/2027 = 6 jours", () => {
    expect(duree("2026-12-28", "2027-01-05")).toBe(6);
  });
  it("RG-GTA-56 : un férié seul (25/12/2026) ou un week-end seul = 0 jour (envoi bloqué)", () => {
    expect(duree("2026-12-25", "2026-12-25")).toBe(0);
    expect(duree("2026-12-26", "2026-12-27")).toBe(0);
    expect(duree("2027-05-17", "2027-05-17")).toBe(0);
  });
  it("RG-GTA-55 : fin avant début ou dates invalides = 0", () => {
    expect(duree("2026-12-23", "2026-12-21")).toBe(0);
    expect(duree("2026-13-01", "2026-12-21")).toBe(0);
  });
  it("RG-GTA-55 : un seul jour ouvré = 1", () => {
    expect(duree("2026-12-22", "2026-12-22")).toBe(1);
  });
});

describe("Demi-journées début et fin (RG-GTA-54, QA-02)", () => {
  it("RG-GTA-54 : matin seulement le 22/12/2026 = 0,5 jour", () => {
    expect(duree("2026-12-22", "2026-12-22", false, true)).toBe(0.5);
  });
  it("RG-GTA-54 : après-midi seulement = 0,5 jour", () => {
    expect(duree("2026-12-22", "2026-12-22", true, false)).toBe(0.5);
  });
  it("RG-GTA-54 : matin ET après-midi sur un seul jour est impossible = 0", () => {
    expect(duree("2026-12-22", "2026-12-22", true, true)).toBe(0);
  });
  it("RG-GTA-54 : du 24/12/2026 après-midi au 28/12/2026 le soir = 1,5 jour (25 férié, 26-27 week-end)", () => {
    expect(duree("2026-12-24", "2026-12-28", true, false)).toBe(1.5);
  });
  it("RG-GTA-54 : début l'après-midi et fin à midi sur plusieurs jours (21 → 23/12) = 2 jours", () => {
    expect(duree("2026-12-21", "2026-12-23", true, true)).toBe(2);
  });
  it("RG-GTA-54 : début l'après-midi un samedi : le samedi compte 0, sans erreur", () => {
    expect(duree("2026-12-19", "2026-12-21", true, false)).toBe(1);
  });
  it("RG-GTA-54 : la demi-journée sur un jour non ouvré ne compte pas (fin à midi un samedi)", () => {
    expect(duree("2026-12-21", "2026-12-26", false, true)).toBe(4); // 21-24 ; 25 férié ; 26 samedi à midi : 0
  });
});

describe("Temps partiel décompté comme un temps plein (RG-GTA-57, QA-03)", () => {
  it("RG-GTA-57 : 1042 (taux 0,8) du 08/02/2027 au 12/02/2027 = 5 jours, comme un temps plein", () => {
    // le taux n'est même pas un paramètre du calcul : une proratisation (5 × 0,8) est impossible
    expect(duree("2027-02-08", "2027-02-12")).toBe(5);
    expect(calculerDuree.length).toBe(1);
  });
  it("RG-GTA-57 : 1003 (taux 0,5) du 01/02/2027 au 03/02/2027 = 3 jours, comme 1004 (taux 1,0)", () => {
    expect(duree("2027-02-01", "2027-02-03")).toBe(3);
  });
});

describe("Affichage de la durée (RG-GTA-55)", () => {
  it("« 3 jours ouvrés », « 0,5 jour ouvré », « 1,5 jour ouvré », « 1 jour ouvré »", () => {
    expect(libelleDuree(3)).toBe("3 jours ouvrés");
    expect(libelleDuree(0.5)).toBe("0,5 jour ouvré");
    expect(libelleDuree(1.5)).toBe("1,5 jour ouvré");
    expect(libelleDuree(1)).toBe("1 jour ouvré");
  });
  it("RG-GTA-52 : la bulle de calcul explique les jours non comptés (24 → 28/12/2026)", () => {
    const r = joursNonComptes(p("2026-12-24", "2026-12-28", true));
    expect(r.map((x) => `${x.jour}:${x.raison}`)).toEqual(["2026-12-25:ferie", "2026-12-26:week-end", "2026-12-27:week-end"]);
    expect(r[0].libelle).toBe("Noël");
  });
});

describe("Chevauchement (RG-GTA-68)", () => {
  const attente = p("2026-12-21", "2026-12-23");
  it("RG-GTA-68 : une RTT le mercredi 23/12 chevauche un CP du 21 au 23/12", () => {
    expect(seChevauchent(p("2026-12-23", "2026-12-23"), attente)).toBe(true);
  });
  it("RG-GTA-68 : une RTT le jeudi 24/12 ne chevauche pas", () => {
    expect(seChevauchent(p("2026-12-24", "2026-12-24"), attente)).toBe(false);
  });
  it("RG-GTA-68 : matin et après-midi du même jour dans deux demandes ne se chevauchent pas", () => {
    expect(seChevauchent(p("2026-12-22", "2026-12-22", false, true), p("2026-12-22", "2026-12-22", true, false))).toBe(false);
  });
  it("RG-GTA-68 : fin à midi puis début l'après-midi le même jour ne se chevauchent pas", () => {
    expect(seChevauchent(p("2026-12-21", "2026-12-23", false, true), p("2026-12-23", "2026-12-24", true, false))).toBe(false);
    expect(seChevauchent(p("2026-12-21", "2026-12-23", false, false), p("2026-12-23", "2026-12-24", true, false))).toBe(true);
  });
  it("RG-GTA-68 : un chevauchement sur un seul samedi n'est pas un chevauchement réel", () => {
    expect(seChevauchent(p("2026-12-24", "2026-12-26"), p("2026-12-26", "2026-12-29"))).toBe(false);
    expect(seChevauchent(p("2026-12-24", "2026-12-28"), p("2026-12-26", "2026-12-29"))).toBe(true);
  });
  it("RG-GTA-68 : un chevauchement sur un seul férié n'est pas un chevauchement réel", () => {
    expect(seChevauchent(p("2026-12-24", "2026-12-25"), p("2026-12-25", "2026-12-26"))).toBe(false);
  });
});

describe("Dates (outils)", () => {
  it("valide les dates et refuse le 31/02", () => {
    expect(estDateIso("2026-12-21")).toBe(true);
    expect(estDateIso("2026-02-31")).toBe(false);
    expect(estDateIso("21/12/2026")).toBe(false);
    expect(estDateIso(undefined)).toBe(false);
  });
  it("ajoute des jours sans dérive d'heure d'été", () => {
    expect(ajouterJours("2026-10-24", 2)).toBe("2026-10-26");
    expect(ajouterJours("2027-03-27", 2)).toBe("2027-03-29");
    expect(ecartJours("2026-12-21", "2027-01-04")).toBe(14);
  });
});
