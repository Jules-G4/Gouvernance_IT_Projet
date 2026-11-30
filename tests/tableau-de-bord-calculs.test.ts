/**
 * Calculs purs du tableau de bord manager : semaines et bornes, jours compris dans un mois, moyenne des soldes, libellés.
 * Chaque test cite la règle de docs/regles/tableau-de-bord-manager.md.
 */
import { describe, expect, it } from "vitest";
import {
  bornesSemaines, choisirSemaine, dernierDuMois, dimancheDe, estValeurPerimetreAcceptee, estSalarieAvecSoldes, ilYaDouzeMois, intituleSemaine,
  joursDansFenetre, lundiDe, momentExport, moyenneDixiemes, premierDuMois, texteDates, PERIMETRE_PAR_DEFAUT,
} from "@/lib/tableau-de-bord/calculs";

const p = (debut: string, fin: string, debutApresMidi = false, finAMidi = false) => ({ debut, fin, debutApresMidi, finAMidi });

describe("RG-GTA-142 : périmètre unique (l'équipe)", () => {
  it("le périmètre est toujours l'équipe ; « ligne » (ancien lien) est acceptée mais ignorée ; toute autre valeur est refusée (CT-TB-05, CT-ALIGN-03)", () => {
    expect(PERIMETRE_PAR_DEFAUT).toBe("equipes");
    for (const v of ["equipes", "ligne"]) expect(estValeurPerimetreAcceptee(v)).toBe(true);
    for (const v of ["entreprise", "tous", "service=RH", "manager=1094", "equipes,ligne", "", null, undefined, 1002]) expect(estValeurPerimetreAcceptee(v)).toBe(false);
  });
});

describe("RG-GTA-120 : semaines (lundi au dimanche)", () => {
  it("le lundi et le dimanche d'une semaine", () => {
    expect(lundiDe("2026-12-15")).toBe("2026-12-14");
    expect(lundiDe("2026-12-14")).toBe("2026-12-14");
    expect(lundiDe("2026-12-20")).toBe("2026-12-14");
    expect(dimancheDe("2026-12-14")).toBe("2026-12-20");
  });
  it("intitulé « Du 14 au 20 décembre 2026 » et semaine à cheval sur deux mois", () => {
    expect(intituleSemaine("2026-12-14")).toBe("Du 14 au 20 décembre 2026");
    expect(intituleSemaine("2026-12-28")).toBe("Du 28 décembre 2026 au 3 janvier 2027");
  });
  it("le 15/12/2026, la limite de 12 mois est antérieure au 01/01/2026 : la borne du calendrier s'applique (cas limite 2)", () => {
    const b = bornesSemaines("2026-12-15");
    expect(b.limitePassee).toBe("2026-01-01");
    expect(b.premierLundi).toBe("2026-01-05");
  });
  it("le 13/01/2027, la plus ancienne semaine consultable est celle du lundi 12/01/2026 (cas limite 1)", () => {
    const b = bornesSemaines("2027-01-13");
    expect(b.premierLundi).toBe("2026-01-12");
    expect(b.limitePassee).toBe("2026-01-13");
  });
  it("12 mois en arrière : même jour un an plus tôt", () => {
    expect(ilYaDouzeMois("2027-03-01")).toBe("2026-03-01");
  });
  it("semaine absente = semaine en cours ; une valeur valide est un lundi entre les bornes", () => {
    expect(choisirSemaine(undefined, "2026-12-15")).toEqual({ ok: true, lundi: "2026-12-14" });
    expect(choisirSemaine("2026-12-21", "2026-12-15")).toEqual({ ok: true, lundi: "2026-12-21" });
  });
  it("critère : le 13/01/2027, la semaine du 05/01/2026 est refusée, celle du 12/01/2026 acceptée", () => {
    expect(choisirSemaine("2026-01-05", "2027-01-13")).toEqual({ ok: false });
    expect(choisirSemaine("2026-01-12", "2027-01-13")).toEqual({ ok: true, lundi: "2026-01-12" });
  });
  it("CT-TB-19 : hors bornes, pas un lundi, date illisible : refusé", () => {
    expect(choisirSemaine("2025-12-29", "2026-12-15")).toEqual({ ok: false });
    expect(choisirSemaine("2028-01-03", "2026-12-15")).toEqual({ ok: false });
    expect(choisirSemaine("2026-12-16", "2026-12-15")).toEqual({ ok: false });
    expect(choisirSemaine("2026-13-01", "2026-12-15")).toEqual({ ok: false });
    expect(choisirSemaine(42, "2026-12-15")).toEqual({ ok: false });
  });
  it("le dernier lundi consultable est celui de la semaine du 31/12/2027", () => {
    expect(bornesSemaines("2026-12-15").dernierLundi).toBe("2027-12-27");
  });
});

describe("RG-GTA-121 : jours d'absence compris dans le mois", () => {
  const dec = [premierDuMois("2026-12-29"), dernierDuMois("2026-12-29")] as const;
  const jan = [premierDuMois("2027-01-05"), dernierDuMois("2027-01-05")] as const;
  it("bornes du mois", () => {
    expect(dec).toEqual(["2026-12-01", "2026-12-31"]);
    expect(jan).toEqual(["2027-01-01", "2027-01-31"]);
  });
  it("cas limite : du lundi 28/12/2026 au mardi 05/01/2027 = 4 j en décembre et 2 j en janvier (01/01 férié)", () => {
    const a = p("2026-12-28", "2027-01-05");
    expect(joursDansFenetre(a, ...dec)).toBe(4);
    expect(joursDansFenetre(a, ...jan)).toBe(2);
  });
  it("cas limite : le 25/12 férié ne compte pas (CP du 21 au 23 = 3 j ; du 24 au 28 = 2 j)", () => {
    expect(joursDansFenetre(p("2026-12-21", "2026-12-23"), ...dec)).toBe(3);
    expect(joursDansFenetre(p("2026-12-24", "2026-12-28"), ...dec)).toBe(2);
  });
  it("cas limite : CP du jeudi 24/12 après-midi au lundi 28/12 = 1,5 j en décembre (24/12 = 0,5 ; 28/12 = 1 ; 25 férié, week-end)", () => {
    expect(joursDansFenetre(p("2026-12-24", "2026-12-28", true, false), ...dec)).toBe(1.5);
    expect(joursDansFenetre(p("2026-12-24", "2026-12-28", true, true), ...dec)).toBe(1);
  });
  it("une demi-journée de début compte 0,5 ; une absence hors du mois compte 0", () => {
    expect(joursDansFenetre(p("2026-12-24", "2026-12-24", true, false), ...dec)).toBe(0.5);
    expect(joursDansFenetre(p("2026-11-02", "2026-11-04"), ...dec)).toBe(0);
  });
  it("une absence qui ne couvre que le week-end n'a aucun jour ouvré dans la semaine (RG-GTA-120 point 1)", () => {
    expect(joursDansFenetre(p("2026-12-19", "2026-12-20"), "2026-12-14", "2026-12-20")).toBe(0);
  });
  it("CT-TB-14 : la somme des semaines d'un mois recoupées au mois égale le total du mois (même fonction pour la liste et le total)", () => {
    const a = p("2026-12-14", "2026-12-15");
    const b = p("2026-12-21", "2026-12-23");
    const semaines = ["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"];
    const parSemaine = semaines.reduce((s, l) => s + [a, b].reduce((t, x) => t + joursDansFenetre(x, l < dec[0] ? dec[0] : l, dimancheDe(l) > dec[1] ? dec[1] : dimancheDe(l)), 0), 0);
    expect(parSemaine).toBe(5);
    expect([a, b].reduce((t, x) => t + joursDansFenetre(x, ...dec), 0)).toBe(5);
  });
  it("une absence de 15 jours ouvrés s'affiche 15 (aucun plafond, RG-GTA-122 point 8)", () => {
    expect(joursDansFenetre(p("2026-12-01", "2026-12-21"), ...dec)).toBe(15);
  });
});

describe("RG-GTA-122 : moyenne simple en dixièmes, arrondie à l'écart de zéro", () => {
  it("1002 : CP (13,4 + 1,7 + 6,9) / 3 = 7,3 ; RTT (2,0 + 6,1 + 2,0) / 3 = 3,4", () => {
    expect(moyenneDixiemes([13.4, 1.7, 6.9])).toBe(7.3);
    expect(moyenneDixiemes([2, 6.1, 2])).toBe(3.4);
  });
  it("après validation du CP de 1004 : (10,4 + 1,7 + 6,9) / 3 = 6,3", () => {
    expect(moyenneDixiemes([10.4, 1.7, 6.9])).toBe(6.3);
  });
  it("1044 : 7,05 → 7,1 et 3,95 → 4,0 (la moitié s'arrondit à l'écart de zéro, sans erreur de virgule)", () => {
    expect(moyenneDixiemes([8.3, 5.8])).toBe(7.1);
    expect(moyenneDixiemes([7.9, 0])).toBe(4);
  });
  it("−0,05 → −0,1 et un solde négatif compte avec son signe (D-017) : (13,4 + 1,7 − 2,0) / 3 = 4,4", () => {
    expect(moyenneDixiemes([-0.1, 0])).toBe(-0.1);
    expect(moyenneDixiemes([13.4, 1.7, -2])).toBe(4.4);
  });
  it("personne : null (« Non applicable », jamais 0,0) ; un seul salarié : son solde", () => {
    expect(moyenneDixiemes([])).toBeNull();
    expect(moyenneDixiemes([9])).toBe(9);
  });
  it("RG-GTA-117 : salariés = CDI, CDD, alternance ; freelances et stagiaires exclus", () => {
    for (const t of ["CDI", "CDD", "Alternance"]) expect(estSalarieAvecSoldes(t)).toBe(true);
    for (const t of ["Freelance", "Stage", ""]) expect(estSalarieAvecSoldes(t)).toBe(false);
  });
});

describe("RG-GTA-120 point 2 : libellés de dates, sans type", () => {
  it("« 18/12 », « 14/12 au 15/12 », « 24/12 après-midi au 28/12 », « 21/12 matin »", () => {
    expect(texteDates(p("2026-12-18", "2026-12-18"))).toBe("18/12");
    expect(texteDates(p("2026-12-14", "2026-12-15"))).toBe("14/12 au 15/12");
    expect(texteDates(p("2026-12-24", "2026-12-28", true, false))).toBe("24/12 après-midi au 28/12");
    expect(texteDates(p("2026-12-21", "2026-12-21", false, true))).toBe("21/12 matin");
    expect(texteDates(p("2026-12-28", "2027-01-05"))).toBe("28/12 au 05/01");
  });
  it("colonne « Matin / après-midi » de l'export (RG-GTA-125)", () => {
    expect(momentExport(p("2026-12-18", "2026-12-18"))).toBe("");
    expect(momentExport(p("2026-12-21", "2026-12-21", true, false))).toBe("Après-midi");
    expect(momentExport(p("2026-12-24", "2026-12-28", true, false))).toBe("Début l'après-midi");
  });
});
