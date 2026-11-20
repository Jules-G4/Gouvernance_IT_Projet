/** Recherche par mots et mots sensibles : fonctions pures (RG-FIL-02, 03, 05, 16 ; CT-FIL-16, 17, 20). */
import { describe, expect, it } from "vitest";
import { depuisParametres, versParametres } from "@/lib/recrutement/filtre-codes";
import { correspond, jetons, libelleSensible, lireMots, motsSensibles, normaliserTexte, positionCompetenceSensible } from "@/lib/recrutement/mots";

describe("RG-FIL-02 : normalisation et lecture de la saisie", () => {
  it("minuscules, accents supprimés, ponctuation et tirets = espaces", () => {
    expect(normaliserTexte("  Jean-Pierre  ÉLÉONORE ")).toBe("jean pierre eleonore");
    expect(jetons("C++ / .NET")).toEqual(["c", "net"]);
  });
  it("« PAIE sirh » : deux mots ; espaces multiples : deux mots ; doublons comptés une fois", () => {
    expect(lireMots("PAIE sirh")).toEqual({ ok: true, mots: ["paie", "sirh"] });
    expect(lireMots("paie    excel")).toEqual({ ok: true, mots: ["paie", "excel"] });
    expect(lireMots("paie PAIE Paie")).toEqual({ ok: true, mots: ["paie"] });
  });
  it("barre vide, espaces seuls, ponctuation seule : aucun critère", () => {
    for (const v of ["", "   ", "%%%", undefined, null, []]) expect(lireMots(v)).toEqual({ ok: true, mots: [] });
  });
  it("2 lettres au moins par mot : « p », « é », « C++ » refusés (S-FIL-05)", () => {
    for (const v of ["p", "é", "C++", "paie x"]) expect(lireMots(v)).toEqual({ ok: false, code: "FIL_COURT" });
    expect(lireMots("ex")).toEqual({ ok: true, mots: ["ex"] });
  });
  it("5 mots au plus : le sixième est refusé, rien n'est ignoré en silence", () => {
    expect(lireMots("aa bb cc dd ee")).toMatchObject({ ok: true });
    expect(lireMots("aa bb cc dd ee ff")).toEqual({ ok: false, code: "FIL_TROP_MOTS" });
  });
  it("50 caractères au plus : 50 acceptés, 51 refusés", () => {
    expect(lireMots("a".repeat(50))).toMatchObject({ ok: true });
    expect(lireMots("a".repeat(51))).toEqual({ ok: false, code: "FIL_TROP_LONG" });
    expect(lireMots("x".repeat(500))).toEqual({ ok: false, code: "FIL_TROP_LONG" });
  });
  it("CT-FIL-20 : %, _, *, injection, script, « null » traités comme du texte ; un objet ou un nombre est refusé", () => {
    expect(lireMots("%")).toEqual({ ok: true, mots: [] });
    expect(lireMots("' OR 1=1 --")).toEqual({ ok: false, code: "FIL_COURT" });
    expect(lireMots("<script>")).toEqual({ ok: true, mots: ["script"] });
    expect(lireMots("null")).toEqual({ ok: true, mots: ["null"] });
    expect(lireMots(42)).toEqual({ ok: false, code: "FIL_CRITERE" });
    expect(lireMots({ a: 1 })).toEqual({ ok: false, code: "FIL_CRITERE" });
    expect(lireMots([1, 2])).toEqual({ ok: false, code: "FIL_CRITERE" });
  });
});

describe("RG-FIL-03 : mots entiers et débuts de mot, ET entre mots, sans ordre", () => {
  const lea = ["MARCHAND", "Léa", "SIRH", "Paie", "Recrutement", "Excel"];
  const julie = ["ROUSSEAU", "Julie", "Microsoft Excel", "Paie", "Négociation"];
  it("« excel » trouve « Excel » ET « Microsoft Excel » ; « cel » ne trouve rien (milieu de mot)", () => {
    expect(correspond(["excel"], lea)).toBe(true);
    expect(correspond(["excel"], julie)).toBe(true);
    expect(correspond(["cel"], lea)).toBe(false);
    expect(correspond(["cel"], julie)).toBe(false);
  });
  it("début de mot, accents ignorés : « negocia » et « neg » trouvent « Négociation »", () => {
    expect(correspond(["negocia"], julie)).toBe(true);
    expect(correspond(jetons("NEGOCIA"), julie)).toBe(true);
  });
  it("« sirh recruteme » : début de mot ; « recruter » ne trouve pas « Recrutement » (aucune racine)", () => {
    expect(correspond(["sirh", "recruteme"], lea)).toBe(true);
    expect(correspond(["recruter"], lea)).toBe(false);
  });
  it("ET : « paie sirh » trouve Léa, pas Julie ; l'ordre est sans effet ; « marchand lea » trouvé", () => {
    expect(correspond(["paie", "sirh"], lea)).toBe(true);
    expect(correspond(["paie", "sirh"], julie)).toBe(false);
    expect(correspond(["lea", "marchand"], lea)).toBe(true);
    expect(correspond(["marchand", "lea"], lea)).toBe(true);
  });
  it("aucun mot : tout correspond ; aucune zone : rien", () => {
    expect(correspond([], [])).toBe(true);
    expect(correspond(["paie"], [])).toBe(false);
  });
});

describe("RG-FIL-16 : mots sensibles (CT-FIL-16, 17)", () => {
  const refuses = [
    "Handicap", "Handicapé", "HANDICAPÉ", "handicape", "handicapée", "Non-handicapé", "RQTH", "rqth", "Maladie", "maladies", "Maladie longue durée", "MALADIE",
    "Malade", "malades", "Santé", "SANTE", "Enceinte", "enceintes", "Je suis enceinte", "Grossesse", "Syndicat", "syndicats", "Syndicat CGT", "Syndicale", "syndicaliste",
    "Religion", "religieux", "Ethnie", "ethnique", "Origine", "origines", "Origine maghrébine", "Handicap RQTH", "Santé-Pharma",
    "Relations syndicales, syndicat CGT".replace(",", ""), "x".repeat(40) + " maladie",
  ];
  for (const l of refuses) it(`« ${l} » est refusé`, () => expect(libelleSensible(l)).toBe(true));

  const acceptes = [
    "Paie", "Excel", "Microsoft Excel", "Mur d'enceinte", "Enceinte acoustique", "Gestion des arrêts maladie", "Arrêt maladie", "Référent handicap",
    "Relations syndicales", "Santé au travail", "Syndic de copropriété", "Maladresse", "Santander", "Originalité", "Original", "Religare", "Négociation",
  ];
  for (const l of acceptes) it(`« ${l} » est accepté`, () => expect(libelleSensible(l)).toBe(false));

  it("limites assumées (S-FIL-07) : « R.Q.T.H. » et « h a n d i c a p » ne sont pas détectés", () => {
    expect(libelleSensible("R.Q.T.H.")).toBe(false);
    expect(libelleSensible("h a n d i c a p")).toBe(false);
  });
  it("position (à partir de 1) de la première compétence sensible, null s'il n'y en a pas", () => {
    expect(positionCompetenceSensible(["Paie", "Handicapé"])).toBe(2);
    expect(positionCompetenceSensible(["Paie", "Excel", "Mur d'enceinte"])).toBeNull();
    expect(positionCompetenceSensible(["Enceinte"])).toBe(1);
  });
  it("recherche : un seul mot sensible refuse tout ; « paie handicap » refusée ; « marchand », « santander » non concernés ; « arret maladie » toléré", () => {
    expect(motsSensibles(["paie", "handicap"])).toBe(true);
    expect(motsSensibles(["handicap"])).toBe(true);
    expect(motsSensibles(["enceinte"])).toBe(true);
    expect(motsSensibles(["syndicat"])).toBe(true);
    expect(motsSensibles(["marchand"])).toBe(false);
    expect(motsSensibles(["santander"])).toBe(false);
    expect(motsSensibles(["arret", "maladie"])).toBe(false);
  });
});

describe("RG-FIL-11 : codes de filtres dans l'adresse, jamais un mot", () => {
  it("les paramètres d'adresse ne contiennent que des codes ; aucun champ « mots » n'existe dans l'adresse", () => {
    const p = versParametres({ mots: ["marchand", "excel"], etapes: ["Nouveau", "Refusé"], sources: ["Autre"], du: "2026-12-16", au: "2026-12-17", tri: "date_desc", offres: ["11111111-1111-4111-8111-111111111111"] });
    const texte = p.toString();
    expect(texte).not.toMatch(/marchand|excel|mots/i);
    expect(p.get("e")).toBe("nouveau,refuse");
    expect(p.get("s")).toBe("autre");
    expect(p.get("tri")).toBe("date_desc");
  });
  it("l'aller-retour adresse → demande est fidèle ; un code inconnu devient une valeur invalide (refusée par le serveur, jamais ignorée)", () => {
    const d = depuisParametres({ e: "nouveau,refuse", s: "linkedin", du: "2026-12-16", tri: "date_asc" });
    expect(d).toMatchObject({ etapes: ["Nouveau", "Refusé"], sources: ["LinkedIn"], du: "2026-12-16", tri: "date_asc" });
    expect(depuisParametres({ e: "zzz" }).etapes).toEqual(["?zzz"]);
  });
});
