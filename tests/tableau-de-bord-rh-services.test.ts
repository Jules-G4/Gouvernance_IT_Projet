/**
 * Services du tableau de bord RH : les 6 cartes avec le fichier fictif conforme (73 actifs au 15/12/2026), le seuil de 5, la santé,
 * les droits rôle × vue et les contournements (CT-TBRH-01 à 30). Chaque test cite la règle (docs/regles/tableau-de-bord-rh.md)
 * ou le contournement (docs/rgpd/tableau-de-bord-manager.md, section « Tableau de bord RH »).
 */
import { describe, expect, it } from "vitest";
import { CARTES, LECTURES_PAR_MINUTE, cartesAffichees, lireCarte, type CarteTbrh, type ContexteTbrh, type DonneesAbsences, type DonneesEffectifs, type DonneesRepartition } from "@/lib/tableau-de-bord-rh/services";
import { mondeTbrh, poserAbsence } from "./aides-tbrh";

const J = "2026-12-15";
const REFUS = { statut: "refuse" };
const lire = (c: ContexteTbrh, carte: CarteTbrh) => lireCarte(c, carte);
const abs = async (c: ContexteTbrh) => (await lire(c, "absences")) as DonneesAbsences;
/** Réponse de lecture (et non un refus, une limite ou une erreur). */
const lisible = (r: { statut: string }) => ["ok", "aucune", "aucun", "base_vide"].includes(r.statut);
const lignes = (r: DonneesRepartition["services"]) => (r.statut === "ok" ? r.lignes : []);

describe("RG-TBRH-04, 05, 16 : jeu de référence du 15/12/2026", () => {
  it("carte Effectifs : 73 actifs, entrées 0, sorties 0, mois « décembre 2026 » (RG-TBRH-04, 16)", async () => {
    const r = (await lire(mondeTbrh().ctx(1091), "effectifs")) as DonneesEffectifs;
    expect(r).toEqual({ statut: "ok", actifs: 73, entrees: 0, sorties: 0, mois: "décembre 2026" });
  });
  it("carte Répartition : RH 7 (9,6 %) affiché seul, Freelance 7 (9,6 %), somme des services = 73, Stage absent (RG-TBRH-05)", async () => {
    const r = (await lire(mondeTbrh().ctx(1091), "repartition")) as DonneesRepartition;
    const rh = lignes(r.services).find((l) => l.libelle === "RH");
    expect(rh).toEqual({ libelle: "RH", nombre: 7, pourcent: 9.6, regroupe: false });
    expect(lignes(r.services).reduce((s, l) => s + l.nombre, 0)).toBe(73);
    expect(lignes(r.contrats).find((l) => l.libelle === "Freelance")).toEqual({ libelle: "Freelance", nombre: 7, pourcent: 9.6, regroupe: false });
    expect(lignes(r.contrats).map((l) => l.libelle)).toEqual(["CDI", "Alternance", "Freelance"]);
    expect(lignes(r.contrats).reduce((s, l) => s + l.nombre, 0)).toBe(73);
  });
  it("dans le fichier remis, JUR (2) et ACHAT (4) sont regroupés : jamais affichés seuls (RG-TBRH-06)", async () => {
    const r = (await lire(mondeTbrh().ctx(1091), "repartition")) as DonneesRepartition;
    const l = lignes(r.services);
    expect(l.some((x) => x.libelle === "JUR" || x.libelle === "ACHAT")).toBe(false);
    expect(l.find((x) => x.regroupe)).toMatchObject({ libelle: "Autres (effectifs réduits)", nombre: 6 });
    expect(JSON.stringify(r)).not.toMatch(/JUR|ACHAT/);
    expect(r.nbServices).toBe(7); // RH, IT, COMPTA, VENTES, LOG, MKT, DIR : la ligne regroupée ne compte pas
  });
  it("carte Absences : taux 0,0 %, absents aujourd'hui 0 (RG-TBRH-16)", async () => {
    expect(await abs(mondeTbrh().ctx(1091))).toEqual({ statut: "ok", mois: "décembre 2026", taux: { statut: "ok", pourcent: 0 }, absents: { statut: "ok", nombre: 0 } });
  });
});

describe("RG-TBRH-04 : cas de fin de contrat et d'arrivée", () => {
  it("1004 : fin de contrat au 10/12 → actifs 72, sorties 1 le 15/12 ; le 10/12 : actifs 73, sorties 0 (encore actif le jour même)", async () => {
    const m = mondeTbrh({ 1004: { dateFin: "2026-12-10" } });
    expect(await lire(m.ctx(1091, "2026-12-15"), "effectifs")).toMatchObject({ actifs: 72, sorties: 1 });
    expect(await lire(m.ctx(1091, "2026-12-10"), "effectifs")).toMatchObject({ actifs: 73, sorties: 0 });
  });
  it("une arrivée au 04/01/2027 : non comptée le 23/12/2026 ; entrées 1 et actifs 74 le 04/01/2027", async () => {
    const m = mondeTbrh({ 1005: { dateEmbauche: "2027-01-04" } });
    expect(await lire(m.ctx(1091, "2026-12-23"), "effectifs")).toMatchObject({ actifs: 72, entrees: 0 });
    expect(await lire(m.ctx(1091, "2027-01-04"), "effectifs")).toMatchObject({ actifs: 73, entrees: 1, mois: "janvier 2027" });
  });
});

describe("RG-TBRH-06 : seuil d'anonymat côté serveur", () => {
  it("RH à 4 actifs : pas de « RH » seul, aucun « RH » ni « 4 » pour ce service dans la réponse (CT-TBRH-10)", async () => {
    const m = mondeTbrh({ 1004: { dateFin: "2026-12-01" }, 1009: { dateFin: "2026-12-01" }, 1010: { dateFin: "2026-12-01" } });
    const r = (await lire(m.ctx(1091), "repartition")) as DonneesRepartition;
    const l = lignes(r.services);
    expect(l.some((x) => x.libelle === "RH")).toBe(false);
    expect(l.find((x) => x.regroupe)?.nombre).toBeGreaterThanOrEqual(5);
    expect(JSON.stringify(r)).not.toContain('"RH"');
    expect(Object.keys(r).sort()).toEqual(["contrats", "nbServices", "services", "statut"]); // ni « masquées », ni détail
  });
  it("4 actifs au total : « effectif trop réduit », aucun découpage dans la réponse (CT-TBRH-11)", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => ![1001, 1002, 1003, 1004].includes(i));
    const reduit = mondeTbrh({}, tous);
    const r = (await lire(reduit.ctx(1091), "repartition")) as DonneesRepartition;
    expect(r.services).toEqual({ statut: "trop_reduit" });
    expect(r.contrats).toEqual({ statut: "trop_reduit" });
    expect(JSON.stringify(r)).not.toMatch(/CDI|RH/);
  });
  it("population hors freelances de moins de 5 : taux ET absents « Non applicable » (NC-TBRH-01, CT-TBRH-13)", async () => {
    const tous = Array.from({ length: 200 }, (_, i) => 1000 + i).filter((i) => ![1001, 1002, 1003, 1004].includes(i));
    const m = mondeTbrh({}, tous);
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const r = await abs(m.ctx(1091));
    expect(r.taux).toEqual({ statut: "non_applicable" });
    expect(r.absents).toEqual({ statut: "non_applicable" });
    expect(m.lectures).not.toContain("absences"); // rien n'est même lu sous le seuil
  });
});

describe("RG-TBRH-07 et 08 : taux d'absence et absents aujourd'hui", () => {
  it("1004 CP du 21 au 23/12 (3 j) + 1010 RTT le 18/12 (1 j), le 23/12 (17 jours ouvrés) : 4 ÷ (17 × 66) = 0,4 % (RG-TBRH-07)", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1004, "2026-12-21", "2026-12-23");
    poserAbsence(m.etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    expect((await abs(m.ctx(1091, "2026-12-23"))).taux).toEqual({ statut: "ok", pourcent: 0.4 });
    expect((await abs(m.ctx(1091, "2026-12-15"))).taux).toEqual({ statut: "ok", pourcent: 0 }); // 0,0 %, pas « non applicable »
  });
  it("Maladie prise en compte les 14 et 15/12 : comptée (2 ÷ 726 = 0,3 %), absents 1, aucun mot de santé ni de type dans la réponse (CT-TBRH-14)", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    poserAbsence(m.etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    const r = await abs(m.ctx(1091));
    expect(r.taux).toEqual({ statut: "ok", pourcent: 0.3 });
    expect(r.absents).toEqual({ statut: "ok", nombre: 1 });
    expect(JSON.stringify(r)).not.toMatch(/maladie|arr[eê]t|sant|RTT|type|jours|1004|1010/i);
    expect(Object.keys(r).sort()).toEqual(["absents", "mois", "statut", "taux"]); // ni numérateur, ni dénominateur, ni population
    expect((await abs(m.ctx(1091, "2026-12-18"))).absents).toEqual({ statut: "ok", nombre: 1 }); // 1010
  });
  it("demandes « En attente », refusées, annulées, brouillons : non comptées (RG-TBRH-07 point 3, CT-TBRH-17, 19)", async () => {
    const m = mondeTbrh();
    for (const statut of ["en_attente", "refusee", "annulee", "brouillon"] as const) poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { statut });
    const r = await abs(m.ctx(1091));
    expect(r.taux).toEqual({ statut: "ok", pourcent: 0 });
    expect(r.absents).toEqual({ statut: "ok", nombre: 0 });
  });
  it("demi-journée : 0,5 jour ; une absence qui dépasse J ne compte que jusqu'à J ; une personne n'est comptée qu'une fois (RG-TBRH-07, 08)", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1004, "2026-12-15", "2026-12-15", { finAMidi: true }); // matin du 15 : 0,5 j
    poserAbsence(m.etat, 1005, "2026-12-14", "2026-12-24"); // 14 et 15 comptent : 2 j
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-14", { type: "RTT" }); // 1 j de plus pour 1004
    const r = await abs(m.ctx(1091));
    expect(r.taux).toEqual({ statut: "ok", pourcent: 0.5 }); // 3,5 ÷ 726 = 0,48 % → 0,5 %
    expect(r.absents).toEqual({ statut: "ok", nombre: 2 });
  });
  it("freelance 1030 : indisponibilité non comptée, absent non compté (RG-TBRH-08, CT-TBRH-18)", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1030, "2026-12-14", "2026-12-15", { indisponibilite: true });
    const r = await abs(m.ctx(1091));
    expect(r.taux).toEqual({ statut: "ok", pourcent: 0 });
    expect(r.absents).toEqual({ statut: "ok", nombre: 0 });
  });
  it("25/12/2026 (férié) : « Jour non ouvré » ; 02/01/2027 : taux « Non applicable » (RG-TBRH-07 point 6, RG-TBRH-08 point 3)", async () => {
    const m = mondeTbrh();
    expect((await abs(m.ctx(1091, "2026-12-25"))).absents).toEqual({ statut: "jour_non_ouvre" });
    expect((await abs(m.ctx(1091, "2027-01-02"))).taux).toEqual({ statut: "non_applicable" });
  });
  it("une absence sur un jour férié vaut 0 (RG-TBRH-07)", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1004, "2026-12-25", "2026-12-25");
    expect((await abs(m.ctx(1091, "2026-12-28"))).taux).toEqual({ statut: "ok", pourcent: 0 });
  });
  it("le taux ne se découpe jamais par service : aucune clé de service dans la réponse (RG-TBRH-13 point 9, CT-TBRH-20)", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15");
    expect(JSON.stringify(await abs(m.ctx(1091)))).not.toMatch(/RH|service/i);
  });
});

describe("RG-TBRH-09 : Recrutement", () => {
  it("2 offres publiées (Léa en Entretien planifié, Karim en Nouveau) : offres 2, Nouveau 1, Entretien planifié 1, total 2", async () => {
    const m = mondeTbrh();
    m.offres = [{ id: "o1", statut: "publiee", datePublication: "2026-12-14" }, { id: "o2", statut: "publiee", datePublication: "2026-12-14" }, { id: "o3", statut: "brouillon", datePublication: null }];
    m.cartes = [
      { offreId: "o1", colonne: "Entretien planifié", integreLe: null }, { offreId: "o1", colonne: "Nouveau", integreLe: null },
      { offreId: "o1", colonne: "Refusé", integreLe: null }, { offreId: "o3", colonne: "Nouveau", integreLe: null },
    ];
    const r = await lire(m.ctx(1091, "2026-12-20"), "recrutement");
    expect(r).toMatchObject({ offresOuvertes: 2, candidatsEnCours: 2, delai: { statut: "aucun" } });
    expect((r as { etapes: { libelle: string; nombre: number }[] }).etapes).toEqual([
      { libelle: "Nouveau", nombre: 1 }, { libelle: "Présélectionné", nombre: 0 }, { libelle: "Entretien planifié", nombre: 1 }, { libelle: "Offre envoyée", nombre: 0 },
    ]);
  });
  it("offre pourvue le 22/12 (publiée le 14/12) : délai 8,0 jours (1 offre) ; l'offre n'est plus ouverte ni dans les étapes", async () => {
    const m = mondeTbrh();
    m.offres = [{ id: "o1", statut: "pourvue", datePublication: "2026-12-14" }];
    m.cartes = [{ offreId: "o1", colonne: "Intégré", integreLe: "2026-12-22" }];
    expect(await lire(m.ctx(1091, "2027-01-05"), "recrutement")).toEqual({
      statut: "ok", offresOuvertes: 0, etapes: [], candidatsEnCours: 0, delai: { statut: "ok", jours: 8, offres: 1 },
    });
  });
  it("aucune donnée de candidat dans la réponse (CT-TBRH-16)", async () => {
    const m = mondeTbrh();
    m.offres = [{ id: "o1", statut: "publiee", datePublication: "2026-12-14" }];
    m.cartes = [{ offreId: "o1", colonne: "Nouveau", integreLe: null }];
    expect(Object.keys((await lire(m.ctx(1091), "recrutement")) as object).sort()).toEqual(["candidatsEnCours", "delai", "etapes", "offresOuvertes", "statut"]);
  });
});

describe("RG-TBRH-10 et 11 : Entretiens et Onboarding", () => {
  it("campagne VENTES (13 entretiens dont 2 signés) : 15 %, 1 campagne ; le 01/04/2027 : 11 en retard", async () => {
    const m = mondeTbrh();
    m.entretiens = [...Array(2).fill("signe"), ...Array(11).fill("en_cours")].map((statut) => ({ statut, dateCloture: "2027-03-31", campagneId: "c1", campagneAnnulee: false }));
    expect(await lire(m.ctx(1091, "2027-03-15"), "entretiens")).toEqual({ statut: "ok", pourcentSignes: 15, campagnes: 1, enRetard: 0 });
    expect(await lire(m.ctx(1091, "2027-04-01"), "entretiens")).toMatchObject({ enRetard: 11 });
  });
  it("aucune campagne suivie : « aucune » ; la réponse ne contient ni nom, ni évaluateur, ni statut individuel", async () => {
    const m = mondeTbrh();
    expect(await lire(m.ctx(1091), "entretiens")).toEqual({ statut: "aucune" });
    m.entretiens = [{ statut: "en_cours", dateCloture: "2027-03-31", campagneId: "c1", campagneAnnulee: false }];
    expect(Object.keys((await lire(m.ctx(1091), "entretiens")) as object).sort()).toEqual(["campagnes", "enRetard", "pourcentSignes", "statut"]);
  });
  it("onboarding : 1 fiche sans tâche cochée → 1 en cours, 0 % ; toutes cochées → « aucun »", async () => {
    const m = mondeTbrh();
    m.onboardings = [{ faites: 0, total: 6 }];
    expect(await lire(m.ctx(1091), "onboarding")).toEqual({ statut: "ok", enCours: 1, avancementMoyen: 0 });
    m.onboardings = [{ faites: 6, total: 6 }];
    expect(await lire(m.ctx(1091), "onboarding")).toEqual({ statut: "aucun" });
  });
});

describe("RG-TBRH-01 : droits rôle × vue (appel direct de chaque carte)", () => {
  const cas: [string, number, "rh" | "manager" | "collaborateur"][] = [
    ["MANAGER 1002 en vue manager", 1002, "manager"], ["MANAGER 1094", 1094, "manager"], ["COLLABORATEUR 1004", 1004, "collaborateur"],
    ["RH_ADMIN 1091 en vue manager", 1091, "manager"], ["RH_ADMIN 1091 en vue collaborateur", 1091, "collaborateur"],
    ["MANAGER 1002 en vue « rh » forgée", 1002, "rh"], ["COLLABORATEUR 1004 en vue « rh » forgée", 1004, "rh"],
  ];
  for (const [nom, id, vue] of cas) {
    it(`${nom} : refus identique pour les 6 cartes, aucune lecture, 6 refus tracés (CT-TBRH-02 à 04, 08)`, async () => {
      const m = mondeTbrh();
      for (const carte of CARTES) expect(await lire(m.ctx(id, J, vue), carte)).toEqual(REFUS);
      expect(m.lectures).toEqual([]); // le contrôle précède toute lecture
      expect(m.traces).toHaveLength(6);
      expect(m.traces.every((t) => t.auteur === id && t.code === "droit")).toBe(true);
    });
  }
  it("1091 en vue RH : les 6 cartes sont lisibles, rien n'est tracé (CT-TBRH-01, 26)", async () => {
    const m = mondeTbrh();
    for (let i = 0; i < 10; i++) for (const carte of CARTES) expect(lisible((await lire(m.ctx(1091, J, "rh", `s${i}`), carte)) as { statut: string })).toBe(true);
    expect(m.traces).toEqual([]);
  });
  it("1015 (RH_ADMIN freelance) : même droit que 1091 (RG-TBRH-01 cas limite)", async () => {
    expect(await lire(mondeTbrh().ctx(1015), "effectifs")).toMatchObject({ statut: "ok" });
  });
  it("tous les refus ont exactement la même forme : rôle, vue, carte inexistante, donnée exclue, paramètre (NC-TBRH-03, CT-TBRH-06)", async () => {
    const m = mondeTbrh();
    const refus = [
      await lireCarte(m.ctx(1002, J, "manager"), "effectifs"),
      await lireCarte(m.ctx(1091, J, "manager"), "effectifs"),
      await lireCarte(m.ctx(1091), "carte-9"),
      await lireCarte(m.ctx(1091), "taux-par-service"),
      await lireCarte(m.ctx(1091), "effectifs", { periode: "2025-12" }),
      await lireCarte(m.ctx(1091), undefined),
      await lireCarte(m.ctx(1091), { $ne: null }),
    ];
    for (const r of refus) expect(JSON.stringify(r)).toBe(JSON.stringify(REFUS));
  });
  it("données exclues demandées en direct : refusées et tracées « exclue », sans donnée (RG-TBRH-13, CT-TBRH-20, 24)", async () => {
    const m = mondeTbrh();
    for (const x of ["taux-par-service", "absents-par-service", "repartition-croisee", "soldes", "salaires", "potentiel", "9-box", "type", "export", "n-1"]) {
      expect(await lireCarte(m.ctx(1091), x)).toEqual(REFUS);
    }
    expect(m.traces).toHaveLength(10);
    expect(m.traces.every((t) => t.code === "exclue" && t.carte === "aucune")).toBe(true);
    expect(m.lectures).toEqual([]);
  });
  it("période, mois, date, année précédente, type, identifiant, vue : refusés ; la date du jour est celle du serveur (CT-TBRH-08, 21)", async () => {
    const m = mondeTbrh();
    for (const entree of [{ periode: "2025-11" }, { mois: 11 }, { date: "2026-01-01" }, "annee-precedente", { type: "Maladie" }, { id: 1004 }, { vue: "rh" }, 0, ""]) {
      expect(await lireCarte(m.ctx(1091), "absences", entree)).toEqual(REFUS);
    }
    expect(m.traces.every((t) => t.code === "parametre" && t.carte === "absences")).toBe(true);
    expect(m.lectures).toEqual([]);
  });
  it("la trace ne contient jamais de valeur : personne, carte et code seulement (CT-TBRH-25)", async () => {
    const m = mondeTbrh();
    await lireCarte(m.ctx(1004, J, "collaborateur"), "absences");
    expect(m.traces).toEqual([{ auteur: 1004, carte: "absences", code: "droit" }]);
  });
});

describe("QTBRH-05 : limite de 30 lectures par minute et par session (CT-TBRH-27)", () => {
  it("la 31e lecture est refusée sans donnée, avec UNE seule trace « debit »", async () => {
    const m = mondeTbrh();
    const c = m.ctx(1091);
    for (let i = 0; i < LECTURES_PAR_MINUTE; i++) expect(await lire(c, "effectifs")).toMatchObject({ statut: "ok" });
    for (let i = 0; i < 5; i++) expect(await lire(c, "effectifs")).toEqual({ statut: "limite" });
    expect(m.traces).toEqual([{ auteur: 1091, carte: "effectifs", code: "debit" }]);
  });
  it("la limite est propre à la session : une autre session n'est pas gênée", async () => {
    const m = mondeTbrh();
    for (let i = 0; i < LECTURES_PAR_MINUTE + 1; i++) await lire(m.ctx(1091, J, "rh", "A"), "effectifs");
    expect(await lire(m.ctx(1091, J, "rh", "B"), "effectifs")).toMatchObject({ statut: "ok" });
  });
  it("un MANAGER qui martèle ne reçoit jamais « limite » : toujours le même refus (aucune information)", async () => {
    const m = mondeTbrh();
    for (let i = 0; i < 40; i++) expect(await lire(m.ctx(1002, J, "manager"), "effectifs")).toEqual(REFUS);
  });
});

describe("RG-TBRH-12 et 02 : indisponibilité isolée, module retiré, base vide", () => {
  it("une panne de la carte Entretiens seule n'empêche pas les 5 autres (CT-TBRH-30)", async () => {
    const m = mondeTbrh();
    m.panne.add("entretiens");
    await expect(lire(m.ctx(1091), "entretiens")).rejects.toThrow();
    for (const carte of CARTES.filter((x) => x !== "entretiens")) expect(lisible((await lire(m.ctx(1091), carte)) as { statut: string })).toBe(true);
  });
  it("module Entretiens retiré : 5 cartes affichées, la carte n'existe plus (appel direct refusé) (RG-TBRH-02)", async () => {
    const m = mondeTbrh();
    const c = { ...m.ctx(1091), modules: { recrutement: true, entretiens: false } };
    expect(cartesAffichees(c)).toEqual(["effectifs", "repartition", "absences", "recrutement", "onboarding"]);
    expect(await lire(c, "entretiens")).toEqual(REFUS);
  });
  it("module Recrutement retiré : Recrutement et Onboarding disparaissent", () => {
    expect(cartesAffichees({ modules: { recrutement: false, entretiens: true } })).toEqual(["effectifs", "repartition", "absences", "entretiens"]);
  });
  it("base vide avant import : cartes 1 à 3 « base_vide » (RG-TBRH-15), les autres répondent", async () => {
    const m = mondeTbrh({}, Array.from({ length: 200 }, (_, i) => 1000 + i));
    for (const carte of ["effectifs", "repartition", "absences"] as const) expect(await lire(m.ctx(1091), carte)).toEqual({ statut: "base_vide" });
    expect(await lire(m.ctx(1091), "recrutement")).toMatchObject({ statut: "ok", offresOuvertes: 0 });
  });
});

describe("RG-TBRH-13 et CT-TBRH-16 : aucune donnée individuelle dans les 6 réponses", () => {
  it("ni nom, ni identifiant, ni e-mail, ni salaire, ni solde, ni type d'absence, ni potentiel, ni 9-box", async () => {
    const m = mondeTbrh();
    poserAbsence(m.etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie", commentaire: "grippe" });
    m.offres = [{ id: "o1", statut: "publiee", datePublication: "2026-12-14" }];
    m.cartes = [{ offreId: "o1", colonne: "Nouveau", integreLe: null }];
    m.entretiens = [{ statut: "en_cours", dateCloture: "2027-03-31", campagneId: "c1", campagneAnnulee: false }];
    m.onboardings = [{ faites: 1, total: 6 }];
    const toutes = JSON.stringify(await Promise.all(CARTES.map((x) => lire(m.ctx(1091), x))));
    expect(toutes).not.toMatch(/1004|1091|PAYAN|MARTIN|@|salaire|solde|maladie|grippe|potentiel|9-?box|"id"|"nom"|"prenom"/i);
  });
});
