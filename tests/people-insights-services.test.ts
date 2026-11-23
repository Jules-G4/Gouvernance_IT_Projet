/**
 * Services de People Insights avec le fichier fictif conforme au 15/12/2026 (66 actifs hors freelances), des absences et des sorties
 * injectées, et les droits rôle × vue (RG-PIN-01 à 15 ; CT-PIN-01 à 24, NC-PIN-01 à 04 ; D-108).
 * 1091 = RH_ADMIN ; 1094 = MANAGER (DIR) ; 1004 = COLLABORATEUR (RH) ; 1002 = MANAGER (RH).
 */
import { describe, expect, it } from "vitest";
import {
  APPELS_PIN_PAR_MINUTE, INDICATEURS, calculAbsenteismeInterne, calculRotationInterne, controleCoherenceRotation, lireIndicateur,
  type ContextePin, type DonneesAbsenteisme, type DonneesAnciennete, type DonneesRotation,
} from "@/lib/people-insights/services";
import { lireCarte, type DonneesAbsences } from "@/lib/tableau-de-bord-rh/services";
import { poserAbsence } from "./aides-tbrh";
import { mondePin } from "./aides-pin";

const J = "2026-12-15";
const REFUS = { statut: "refuse" };
const anc = async (c: ContextePin) => (await lireIndicateur(c, "anciennete")) as DonneesAnciennete;
const abs = async (c: ContextePin) => (await lireIndicateur(c, "absenteisme")) as DonneesAbsenteisme;
const rot = async (c: ContextePin) => (await lireIndicateur(c, "rotation")) as DonneesRotation;
const lignes = (r: DonneesAbsenteisme) => (r.statut === "ok" ? r.lignes : []);
const valeurs = (r: DonneesAbsenteisme) => lignes(r).map((l) => [l.libelle, l.valeur]);
const tranches = (r: DonneesAnciennete) => (r.tranches.statut === "ok" ? r.tranches.lignes.map((l) => [l.libelle, l.nombre, l.pourcent]) : []);

describe("RG-PIN-04, 05, 15 : ancienneté au 15/12/2026 (fichier conforme)", () => {
  it("66 personnes, ancienneté moyenne 10,5 ans, tranches 15 / 20 / 16 / 15 (22,7 / 30,3 / 24,2 / 22,7 %)", async () => {
    const r = await anc(mondePin().ctxPin(1091));
    expect(r.population).toBe(66);
    expect(r.moyenneAns).toBe(10.5);
    expect(tranches(r)).toEqual([["Moins de 5 ans", 15, 22.7], ["5 à moins de 10 ans", 20, 30.3], ["10 à moins de 15 ans", 16, 24.2], ["15 ans et plus", 15, 22.7]]);
  });
  it("la réponse ne contient que la population, la moyenne et les tranches : aucune ancienneté individuelle (RG-PIN-04 point 3)", async () => {
    const r = await anc(mondePin().ctxPin(1091));
    expect(Object.keys(r).sort()).toEqual(["moyenneAns", "population", "statut", "tranches"]);
    expect(JSON.stringify(r)).not.toMatch(/1033|1075|251|"id"|"nom"|salaire/i);
  });
  it("1092 embauchée le 15/12/2021 : 60 mois, tranche « 5 à moins de 10 » (15 / 20) ; le 16/12/2021 : 59 mois (16 / 19)", async () => {
    const a = tranches(await anc(mondePin({ 1092: { dateEmbauche: "2021-12-15" } }).ctxPin(1091)));
    const b = tranches(await anc(mondePin({ 1092: { dateEmbauche: "2021-12-16" } }).ctxPin(1091)));
    expect([a[0][1], a[1][1]]).toEqual([15, 20]);
    expect([b[0][1], b[1][1]]).toEqual([16, 19]);
  });
  it("3 personnes sorties de « 15 ans et plus » (il en reste 12) : tranche encore affichée ; 11 sorties (il en reste 4) : fusion, sans « 4 » (RG-PIN-05 point 3)", async () => {
    const monde = mondePin();
    const anciens = (await monde.depot_personnes()).filter((p) => p.typeContrat !== "Freelance" && p.dateEmbauche <= "2011-06-15" && (p.dateFin === null || p.dateFin >= J));
    expect(anciens).toHaveLength(15);
    const sortir = (n: number) => Object.fromEntries(anciens.slice(0, n).map((p) => [p.id, { dateFin: "2026-12-01" }]));
    const trois = await anc(mondePin(sortir(3)).ctxPin(1091));
    expect(tranches(trois).find((t) => t[0] === "15 ans et plus")?.[1]).toBe(12);
    const onze = await anc(mondePin(sortir(11)).ctxPin(1091));
    expect(onze.tranches.statut === "ok" && onze.tranches.lignes.some((l) => l.libelle === "15 ans et plus")).toBe(false);
    expect(onze.tranches.statut === "ok" && onze.tranches.lignes.find((l) => l.regroupe)?.nombre).toBeGreaterThanOrEqual(5);
    expect(JSON.stringify(onze.tranches)).not.toMatch(/"nombre":4\b/);
  });
  it("moins de 5 actifs hors freelances : « trop réduit », aucune moyenne (RG-PIN-04 point 4)", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => ![1001, 1002, 1003, 1004].includes(i));
    const r = await anc(mondePin({}, tous).ctxPin(1091));
    expect(r.moyenneAns).toBeNull();
    expect(r.tranches.statut).toBe("trop_reduit");
  });
  it("base vide avant import : « base_vide » (RG-PIN-14 cas limite)", async () => {
    const m = mondePin({}, Array.from({ length: 200 }, (_, i) => 1000 + i));
    for (const x of INDICATEURS) expect(await lireIndicateur(m.ctxPin(1091), x)).toEqual({ statut: "base_vide" });
  });
});

describe("RG-PIN-06, 07, 15 : absentéisme par service (seuil de 10, sans effectif)", () => {
  it("sans absence : 4 lignes IT, LOG, VENTES, Autres à 0,0 ; aucun autre champ numérique (RG-PIN-15, RG-PIN-14)", async () => {
    const r = await abs(mondePin().ctxPin(1091));
    expect(valeurs(r)).toEqual([["IT", 0], ["LOG", 0], ["VENTES", 0], ["Autres (effectifs réduits)", 0]]);
    expect(lignes(r).map((l) => Object.keys(l).sort())).toEqual(Array(4).fill(["libelle", "regroupe", "valeur"]));
  });
  it("services de moins de 10 jamais cités ; aucun des nombres 12, 11, 13, 30, 66 (RG-PIN-07, CT-PIN-10)", async () => {
    const t = JSON.stringify(await abs(mondePin().ctxPin(1091)));
    expect(t).not.toMatch(/DIR|MKT|\bRH\b|COMPTA|ACHAT|JUR/);
    expect(t).not.toMatch(/\b(12|11|13|30|66)\b/);
    expect(Object.keys(JSON.parse(t)).sort()).toEqual(["lignes", "statut"]);
  });
  it("absences injectées IT 3 j, LOG 2 j (Maladie), VENTES 4 j, 1004 (RH) 2 j : IT 2,3 ; LOG 1,7 ; VENTES 2,8 ; Autres 0,6 ; carte « Absences » 1,5 % (RG-PIN-15)", async () => {
    const m = mondePin();
    poserAbsence(m.etat, 1022, "2026-12-09", "2026-12-11"); // IT : 3 jours de CP
    poserAbsence(m.etat, 1071, "2026-12-14", "2026-12-15", { type: "Maladie" }); // LOG : 2 jours
    poserAbsence(m.etat, 1043, "2026-12-07", "2026-12-10"); // VENTES : 4 jours
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" }); // RH : regroupé dans « Autres »
    const r = await abs(m.ctxPin(1091));
    expect(valeurs(r)).toEqual([["IT", 2.3], ["LOG", 1.7], ["VENTES", 2.8], ["Autres (effectifs réduits)", 0.6]]);
    expect(JSON.stringify(r)).not.toMatch(/maladie|RH|1004|1071/i);
    const carte = (await lireCarte(m.ctx(1091), "absences")) as DonneesAbsences;
    expect(carte.taux).toEqual({ statut: "ok", pourcent: 1.5 });
  });
  it("RG-PIN-13 : mêmes jours que la carte « Absences » (Maladie 14 et 15/12 : 2 jours = 4 demi-journées ; carte 0,3 %) ; effectifs 12 + 11 + 13 + 30 = 66", async () => {
    const m = mondePin();
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const interne = await calculAbsenteismeInterne(m.ctxPin(1091));
    expect(interne?.demiJoursTotal).toBe(4);
    expect(interne?.groupes.map((g) => g.effectif)).toEqual([12, 11, 13, 30]);
    expect(interne?.groupes.reduce((s, g) => s + g.effectif, 0)).toBe(66);
    expect(((await lireCarte(m.ctx(1091), "absences")) as DonneesAbsences).taux).toEqual({ statut: "ok", pourcent: 0.3 });
    expect(valeurs(await abs(m.ctxPin(1091))).at(-1)).toEqual(["Autres (effectifs réduits)", 0.6]);
    expect(JSON.stringify(await abs(m.ctxPin(1091)))).not.toMatch(/maladie|jours|theor|effectif"/i);
  });
  it("23/12/2026 : CP de 1004 (3 j) + RTT de 1010 (1 j) : « Autres » 0,8 (4 ÷ (17 × 30)) ; IT, LOG, VENTES 0,0", async () => {
    const m = mondePin();
    poserAbsence(m.etat, 1004, "2026-12-21", "2026-12-23");
    poserAbsence(m.etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    expect(valeurs(await abs(m.ctxPin(1091, "2026-12-23")))).toEqual([["IT", 0], ["LOG", 0], ["VENTES", 0], ["Autres (effectifs réduits)", 0.8]]);
  });
  it("absence « En attente », refusée, annulée, brouillon : non comptée ; freelance 1030 : hors population (RG-PIN-06)", async () => {
    const m = mondePin();
    for (const statut of ["en_attente", "refusee", "annulee", "brouillon"] as const) poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { statut });
    poserAbsence(m.etat, 1030, "2026-12-14", "2026-12-15", { indisponibilite: true });
    expect((await calculAbsenteismeInterne(m.ctxPin(1091)))?.demiJoursTotal).toBe(0);
  });
  it("demi-journée : 0,5 jour ; absence à cheval sur deux mois : seuls les jours du mois en cours jusqu'à J comptent", async () => {
    const m = mondePin();
    poserAbsence(m.etat, 1022, "2026-12-15", "2026-12-15", { finAMidi: true }); // 0,5 j
    poserAbsence(m.etat, 1013, "2026-11-26", "2026-12-02"); // 1er et 2 décembre : 2 j
    expect((await calculAbsenteismeInterne(m.ctxPin(1091)))?.demiJoursTotal).toBe(5);
  });
  it("02/01/2027 (aucun jour ouvré écoulé en janvier) : « Non applicable »", async () => {
    expect(await abs(mondePin().ctxPin(1091, "2027-01-02"))).toEqual({ statut: "non_applicable" });
  });
  const actifsDe = (codes: string[]) => async () => {
    const m = mondePin();
    return (await m.depot_personnes()).filter((p) => codes.includes(p.codeService) && p.typeContrat !== "Freelance" && (p.dateFin === null || p.dateFin >= J)).map((p) => p.id);
  };
  it("copie réduite à IT (12), ACHAT (3), JUR (2) : ACHAT + JUR (5) est sous 10, fusion avec IT : une seule ligne « Autres », sans « IT », « ACHAT » ni « JUR »", async () => {
    const garder = await actifsDe(["IT", "ACHAT", "JUR"])();
    const supprimes = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => !garder.includes(i));
    const r = await abs(mondePin({}, supprimes).ctxPin(1091));
    expect(valeurs(r)).toEqual([["Autres (effectifs réduits)", 0]]);
    expect(JSON.stringify(r)).not.toMatch(/IT|ACHAT|JUR/);
  });
  it("copie de 8 actifs hors freelances : « Non applicable », aucun découpage", async () => {
    const garder = (await actifsDe(["IT"])()).slice(0, 8);
    const supprimes = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => !garder.includes(i));
    expect(await abs(mondePin({}, supprimes).ctxPin(1091))).toEqual({ statut: "non_applicable" });
  });
  it("VENTES (13) : 3 fins de contrat au 01/12 (10 restent) : encore seule ; une 4e (9 restent) : dans « Autres » (RG-PIN-07)", async () => {
    const dix = await abs(mondePin({ 1048: { dateFin: "2026-12-01" }, 1060: { dateFin: "2026-12-01" }, 1057: { dateFin: "2026-12-01" } }).ctxPin(1091));
    expect(lignes(dix).map((l) => l.libelle)).toEqual(["IT", "LOG", "VENTES", "Autres (effectifs réduits)"]);
    const neuf = await abs(mondePin({ 1048: { dateFin: "2026-12-01" }, 1060: { dateFin: "2026-12-01" }, 1057: { dateFin: "2026-12-01" }, 1055: { dateFin: "2026-12-01" } }).ctxPin(1091));
    expect(lignes(neuf).map((l) => l.libelle)).toEqual(["IT", "LOG", "Autres (effectifs réduits)"]);
    expect(JSON.stringify(neuf)).not.toContain("VENTES");
  });
});

describe("RG-PIN-08, 09, 15 : rotation sur 12 mois et masquage sous 5 (D-108, NC-PIN-01)", () => {
  it("fichier conforme : 0 entrée, « moins de 5 » sorties, aucun taux ni effectif moyen ; ni 1,5, ni 66,5, ni 67, ni 66", async () => {
    const r = await rot(mondePin().ctxPin(1091));
    expect(r).toEqual({ statut: "ok", du: "2025-12-16", au: J, entrees: { statut: "zero" }, sorties: { statut: "moins_de_5" }, detail: { statut: "masque" } });
    expect(JSON.stringify(r)).not.toMatch(/1[.,]5|66|67|"nombre"/);
  });
  it("calcul interne : E0 = 67, E1 = 66, 0 entrée, 1 sortie ; 66 = 67 + 0 - 1 réussit (RG-PIN-09 point 2)", async () => {
    const m = mondePin();
    expect(await calculRotationInterne(m.ctxPin(1091))).toMatchObject({ d0: "2025-12-15", e0: 67, e1: 66, entrees: 0, sorties: 1 });
    expect(await controleCoherenceRotation(m.ctxPin(1091))).toBe(true);
  });
  it("1004 avec fin de contrat au 10/12 : 2 sorties, même message ; le 10/12, 1004 est encore active : 1 sortie", async () => {
    const m = mondePin({ 1004: { dateFin: "2026-12-10" } });
    expect(await calculRotationInterne(m.ctxPin(1091, "2026-12-15"))).toMatchObject({ sorties: 2 });
    expect((await rot(m.ctxPin(1091, "2026-12-15"))).sorties).toEqual({ statut: "moins_de_5" });
    expect(await calculRotationInterne(m.ctxPin(1091, "2026-12-10"))).toMatchObject({ sorties: 1 });
  });
  it("1092 embauchée le 02/02/2026 : 1 entrée et 1 sortie : « Moins de 5 » des deux côtés, sans taux ni effectif moyen", async () => {
    const m = mondePin({ 1092: { dateEmbauche: "2026-02-02" } });
    const r = await rot(m.ctxPin(1091));
    expect(r.entrees).toEqual({ statut: "moins_de_5" });
    expect(r.sorties).toEqual({ statut: "moins_de_5" });
    expect(r.detail).toEqual({ statut: "masque" });
    expect(await controleCoherenceRotation(m.ctxPin(1091))).toBe(true);
  });
  it("copie à 5 sorties (1033, 1075, 1004, 1009 + 1081) : E0 67, E1 62, effectif moyen 64,5, rotation 7,8 % ; contrôle 62 = 67 + 0 - 5", async () => {
    const fin = { dateFin: "2026-06-30" };
    const m = mondePin({ 1033: fin, 1075: fin, 1004: fin, 1009: fin });
    expect(await calculRotationInterne(m.ctxPin(1091))).toMatchObject({ e0: 67, e1: 62, entrees: 0, sorties: 5 });
    expect(await rot(m.ctxPin(1091))).toEqual({
      statut: "ok", du: "2025-12-16", au: J, entrees: { statut: "zero" }, sorties: { statut: "nombre", nombre: 5 }, detail: { statut: "ok", effectifMoyen: 64.5, taux: 7.8 },
    });
    expect(await controleCoherenceRotation(m.ctxPin(1091))).toBe(true);
  });
  it("5 sorties et 1 entrée : l'effectif moyen révélerait l'entrée, donc ni moyenne ni taux (protection de NC-PIN-01)", async () => {
    const fin = { dateFin: "2026-06-30" };
    const r = await rot(mondePin({ 1033: fin, 1075: fin, 1004: fin, 1009: fin, 1092: { dateEmbauche: "2026-02-02" } }).ctxPin(1091));
    expect(r.entrees).toEqual({ statut: "moins_de_5" });
    expect(r.detail).toEqual({ statut: "masque" });
  });
  it("fin de contrat de 1081 effacée, personne d'autre sortie : 0 sortie et 0,0 %", async () => {
    const r = await rot(mondePin({ 1081: { dateFin: null } }).ctxPin(1091));
    expect(r.sorties).toEqual({ statut: "zero" });
    expect(r.detail).toMatchObject({ statut: "ok", taux: 0 });
  });
  it("13/01/2027 : fenêtre du 14/01/2026 au 13/01/2027, 1081 y est encore : même message « moins de 5 »", async () => {
    const r = await rot(mondePin().ctxPin(1091, "2027-01-13"));
    expect(r.du).toBe("2026-01-14");
    expect(r.sorties).toEqual({ statut: "moins_de_5" });
    expect(await calculRotationInterne(mondePin().ctxPin(1091, "2027-01-13"))).toMatchObject({ d0: "2026-01-13", e0: 67, sorties: 1 });
  });
  it("12 mois qui glissent : le 28/03/2027 1081 est encore une sortie, le 29/03/2027 elle n'y est plus", async () => {
    expect(await calculRotationInterne(mondePin().ctxPin(1091, "2027-03-28"))).toMatchObject({ sorties: 1 }); // fin le 28/03/2026 = D0
    expect(await calculRotationInterne(mondePin().ctxPin(1091, "2027-03-29"))).toMatchObject({ sorties: 0 });
  });
});

describe("RG-PIN-02, 12 : droits rôle × vue, appel direct (CT-PIN-02 à 08)", () => {
  const cas: [string, number, "rh" | "manager" | "collaborateur"][] = [
    ["MANAGER 1094 en vue manager", 1094, "manager"], ["MANAGER 1002", 1002, "manager"], ["COLLABORATEUR 1004", 1004, "collaborateur"],
    ["RH_ADMIN 1091 en vue manager", 1091, "manager"], ["RH_ADMIN 1091 en vue collaborateur", 1091, "collaborateur"],
    ["MANAGER 1094 avec une vue « rh » forgée", 1094, "rh"], ["COLLABORATEUR 1004 avec une vue « rh » forgée", 1004, "rh"],
  ];
  for (const [nom, id, vue] of cas) {
    it(`${nom} : refus identique pour les 3 indicateurs, aucune lecture, 3 refus tracés`, async () => {
      const m = mondePin();
      for (const x of INDICATEURS) expect(await lireIndicateur(m.ctxPin(id, J, vue), x)).toEqual(REFUS);
      expect(m.lectures).toEqual([]);
      expect(m.tracesPin).toEqual(INDICATEURS.map((bloc) => ({ auteur: id, bloc, code: "droit" })));
    });
  }
  it("vue absente (« collaborateur » par défaut) ou inventée « rh2 » pour 1091 : refus identique (RG-PIN-02 point 1)", async () => {
    const m = mondePin();
    expect(JSON.stringify(await lireIndicateur(m.ctxPin(1091, J, "rh2" as never), "anciennete"))).toBe(JSON.stringify(REFUS));
    expect(JSON.stringify(await lireIndicateur(m.ctxPin(1091, J, null as never), "anciennete"))).toBe(JSON.stringify(REFUS));
  });
  it("tous les refus ont la même forme : rôle, vue, indicateur inexistant, donnée exclue (NC-PIN-04, CT-PIN-05)", async () => {
    const m = mondePin();
    const refus = [
      await lireIndicateur(m.ctxPin(1094, J, "manager"), "absenteisme"), await lireIndicateur(m.ctxPin(1004, J, "collaborateur"), "absenteisme"),
      await lireIndicateur(m.ctxPin(1091, J, "manager"), "rotation"), await lireIndicateur(m.ctxPin(1091), "indicateur-9"),
      await lireIndicateur(m.ctxPin(1091), "rotation-par-service"), await lireIndicateur(m.ctxPin(1091), "export"), await lireIndicateur(m.ctxPin(1091), undefined),
      await lireIndicateur(m.ctxPin(1091), { $ne: null }),
    ];
    for (const r of refus) expect(JSON.stringify(r)).toBe(JSON.stringify(REFUS));
  });
  it("données exclues demandées en direct par 1091 : refusées, tracées « exclue » (ou « inconnue ») sur « inconnu », aucune lecture (RG-PIN-12)", async () => {
    const m = mondePin();
    for (const x of ["rotation-par-service", "absenteisme-par-personne", "export", "salaire", "9-box", "maladie"]) expect(await lireIndicateur(m.ctxPin(1091), x)).toEqual(REFUS);
    await lireIndicateur(m.ctxPin(1091), "n'importe quoi");
    expect(m.tracesPin.map((t) => t.code)).toEqual(["exclue", "exclue", "exclue", "exclue", "exclue", "exclue", "inconnue"]);
    expect(m.tracesPin.every((t) => t.bloc === "inconnu" && t.auteur === 1091)).toBe(true);
    expect(m.lectures).toEqual([]);
  });
  it("date, période, mois, service, type : IGNORÉS, mêmes chiffres, rien d'écrit au journal (RG-PIN-01 point 3, CT-PIN-12)", async () => {
    const m = mondePin();
    poserAbsence(m.etat, 1071, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const sans = await lireIndicateur(m.ctxPin(1091), "absenteisme");
    for (const extra of [{ date: "2026-12-01" }, { mois: 11 }, { service: "IT" }, { periode: "2025-11" }, { type: "Maladie" }, "2026-12-01", 0]) {
      expect(await lireIndicateur(m.ctxPin(1091), "absenteisme", extra, extra)).toEqual(sans);
    }
    expect(m.tracesPin).toEqual([]);
    expect(valeurs(sans as DonneesAbsenteisme)[1]).toEqual(["LOG", 1.7]);
  });
  it("la trace ne contient jamais de valeur ni de paramètre : personne, indicateur, code (CT-PIN-17)", async () => {
    const m = mondePin();
    await lireIndicateur(m.ctxPin(1004, J, "collaborateur"), "absenteisme", "<img src=x onerror=alert(1)>");
    expect(m.tracesPin).toEqual([{ auteur: 1004, bloc: "absenteisme", code: "droit" }]);
  });
  it("1015 (RH_ADMIN freelance) : même droit que 1091, non comptée dans les chiffres (RG-PIN-02 cas limite)", async () => {
    expect(await anc(mondePin().ctxPin(1015))).toMatchObject({ statut: "ok", population: 66 });
  });
  it("1091 en vue RH : lecture sans aucune trace, même après 3 ouvertures (CT-PIN-18)", async () => {
    const m = mondePin();
    for (let i = 0; i < 3; i++) for (const x of INDICATEURS) expect(await lireIndicateur(m.ctxPin(1091, J, "rh", `s${i}`), x)).toMatchObject({ statut: "ok" });
    expect(m.tracesPin).toEqual([]);
  });
  it("aucune donnée individuelle dans les 3 réponses : ni nom, identifiant, e-mail, salaire, solde, type, potentiel, 9-box, âge, motif (RG-PIN-12, CT-PIN-13)", async () => {
    const m = mondePin();
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie", commentaire: "grippe" });
    const toutes = JSON.stringify(await Promise.all(INDICATEURS.map((x) => lireIndicateur(m.ctxPin(1091), x))));
    expect(toutes).not.toMatch(/1004|1091|1081|FONTAINE|PAYAN|@|salaire|solde|maladie|grippe|potentiel|9-?box|"id"|"nom"|"prenom"|"age"|motif|risque|alerte|probable|surveiller/i);
  });
});

describe("RG-PIN-02 point 5, QR-PIN-02 : 10 appels par minute, compteur commun avec le tableau de bord RH", () => {
  it("4 ouvertures (12 appels) : les 10 premiers répondent, le 11e est refusé sans chiffre, UNE seule trace « debit »", async () => {
    const m = mondePin();
    const c = m.ctxPin(1091);
    const rep: unknown[] = [];
    for (let i = 0; i < 4; i++) for (const x of INDICATEURS) rep.push(await lireIndicateur(c, x));
    expect(rep.slice(0, APPELS_PIN_PAR_MINUTE).every((r) => (r as { statut: string }).statut === "ok")).toBe(true);
    expect(rep.slice(APPELS_PIN_PAR_MINUTE)).toEqual([{ statut: "limite" }, { statut: "limite" }]);
    expect(m.tracesPin).toEqual([{ auteur: 1091, bloc: "absenteisme", code: "debit" }]);
  });
  it("compteur commun : après 28 lectures de cartes du tableau de bord RH, le bloc n'obtient plus que 2 appels sur les 30", async () => {
    const m = mondePin();
    for (let i = 0; i < 28; i++) await lireCarte(m.ctx(1091), "effectifs");
    const c = m.ctxPin(1091);
    expect(await lireIndicateur(c, "anciennete")).toMatchObject({ statut: "ok" });
    expect(await lireIndicateur(c, "absenteisme")).toMatchObject({ statut: "ok" });
    expect(await lireIndicateur(c, "rotation")).toEqual({ statut: "limite" });
  });
  it("les appels du bloc comptent dans les 30 du tableau de bord : 10 appels du bloc, puis la carte « Effectifs » n'a plus que 20 lectures", async () => {
    const m = mondePin();
    for (let i = 0; i < 10; i++) await lireIndicateur(m.ctxPin(1091), "anciennete");
    for (let i = 0; i < 20; i++) expect(await lireCarte(m.ctx(1091), "effectifs")).toMatchObject({ statut: "ok" });
    expect(await lireCarte(m.ctx(1091), "effectifs")).toEqual({ statut: "limite" });
  });
  it("un MANAGER qui martèle ne reçoit jamais « limite » : toujours le même refus", async () => {
    const m = mondePin();
    for (let i = 0; i < 40; i++) expect(await lireIndicateur(m.ctxPin(1094, J, "manager"), "rotation")).toEqual(REFUS);
  });
  it("la limite est propre à la session : une autre session n'est pas gênée", async () => {
    const m = mondePin();
    for (let i = 0; i < 12; i++) await lireIndicateur(m.ctxPin(1091, J, "rh", "A"), "anciennete");
    expect(await lireIndicateur(m.ctxPin(1091, J, "rh", "B"), "anciennete")).toMatchObject({ statut: "ok" });
  });
});

describe("RG-PIN-10 : indisponibilité isolée", () => {
  it("une panne de lecture lève une erreur sur l'appel concerné seulement (l'action la traduit en « indisponible »)", async () => {
    const m = mondePin();
    m.panne.add("absences");
    await expect(lireIndicateur(m.ctxPin(1091), "absenteisme")).rejects.toThrow();
    expect(await lireIndicateur(m.ctxPin(1091), "anciennete")).toMatchObject({ statut: "ok" });
    expect(await lireIndicateur(m.ctxPin(1091), "rotation")).toMatchObject({ statut: "ok" });
  });
});
