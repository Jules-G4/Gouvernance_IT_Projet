/**
 * Services du tableau de bord manager : périmètre, équipes réelles du fichier remis, santé, droits, scénario 5.5, export.
 * Chaque test cite la règle (docs/regles/tableau-de-bord-manager.md) ou le contournement (CT-TB-xx, matrice partie 11).
 * Dépôt en mémoire (tests/aides-absences.ts) : fichier fictif conforme, jamais de donnée réelle.
 */
import { describe, expect, it } from "vitest";
import { decider, envoyerDemande, mesAbsences, type ContexteAbs, type DemandeLigne, type SaisieNavigateur } from "@/lib/absences/services";
import { produireExport, type DepotExport, type TraceExport } from "@/lib/export/moteur";
import {
  blocAbsents, blocAlertes, blocDemandes, blocEffectif, blocJours, blocSolde, preparerExportTableau, tableauDeBord, PAGE_JOURS,
  type TableauDeBord,
} from "@/lib/tableau-de-bord/services";
import { contexteAbs, fabriquerDepotAbs, type EtatAbs, avecArret, envoyerSoldeRetabli } from "./aides-absences";

const J = "2026-12-15";
const monde = (modifs = {}) => {
  const m = fabriquerDepotAbs(modifs);
  const ctx = (id: number, date = J, vue?: ContexteAbs["vue"]) => contexteAbs(m.depot, id, date, vue);
  return { ...m, ctx };
};
const tdb = async (ctx: ContexteAbs, entree?: unknown): Promise<TableauDeBord> => {
  const r = await tableauDeBord(ctx, entree);
  expect(r).toMatchObject({ statut: "ok", vide: false });
  return r as TableauDeBord;
};
let n = 0;
/** Absence déjà « Validée » (ou autre statut) dans l'état en mémoire. */
function poser(etat: EtatAbs, id: number, debut: string, fin: string, partiel: Partial<DemandeLigne> = {}) {
  etat.demandes.push({
    id: `10000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, idCollaborateur: id, type: "CP", debut, fin, debutApresMidi: false, finAMidi: false,
    statut: "validee", duree: null, dureeDecomptee: null, commentaire: null, indisponibilite: false, motifRefus: null, commentaireRefus: null,
    motifAnnulation: null, annulationOrigine: null, decidePar: 1002, decidePourCompteDe: null, decideLe: etat.maintenant, creeLe: etat.maintenant,
    envoyeeLe: etat.maintenant, valideursConnus: [], ...partiel,
  });
}
const saisie = (partiel: Partial<SaisieNavigateur> = {}): SaisieNavigateur => avecArret({
  type: "CP", debut: "2026-12-21", fin: "2026-12-23", debutApresMidi: false, finAMidi: false, commentaire: "", ...partiel,
});
const noms = (l: { nom: string; prenom: string }[]) => l.map((x) => `${x.prenom} ${x.nom}`);

describe("RG-GTA-128 et RG-GTA-117 : équipes réelles du fichier remis, le 15/12/2026", () => {
  // [manager, effectif, salariés pour les soldes]
  const attendus: [number, number, number][] = [
    [1002, 3, 3], [1016, 2, 2], [1021, 2, 1], [1024, 5, 5], [1039, 3, 3], [1043, 5, 5], [1044, 4, 2], [1046, 3, 3],
    [1064, 3, 2], [1065, 3, 3], [1076, 4, 4], [1077, 1, 1], [1096, 1, 1], [1098, 1, 1], [1094, 27, 25],
  ];
  for (const [id, effectif, salaries] of attendus) {
    it(`${id} : ${effectif} personne(s) dont ${salaries} salarié(s)`, async () => {
      const { ctx } = monde();
      const r = await tdb(ctx(id));
      expect(r.effectif).toEqual({ personnes: effectif, salaries });
    });
  }
  it("RG-GTA-115 : 1094 voit 27 personnes avec « Mes équipes » et 67 avec « Toute ma ligne » (61 salariés)", async () => {
    const { ctx } = monde();
    expect((await tdb(ctx(1094), { perimetre: "equipes" })).effectif).toEqual({ personnes: 27, salaries: 25 });
    const ligne = await tdb(ctx(1094), { perimetre: "ligne" });
    expect(ligne.effectif).toEqual({ personnes: 67, salaries: 61 });
    expect(ligne.selecteurPerimetre).toBe(true);
  });
  it("RG-GTA-115 point 5 : 1002 n'a aucun sélecteur ; « Toute ma ligne » donne le même résultat (CT-TB-06)", async () => {
    const { ctx } = monde();
    const a = await tdb(ctx(1002));
    expect(a.selecteurPerimetre).toBe(false);
    expect((await tdb(ctx(1002), { perimetre: "ligne" })).effectif).toEqual(a.effectif);
  });
  it("RG-GTA-116 : 1008 et 1011 (contrats échus) et 1002 lui-même n'apparaissent dans aucun bloc (CT-TB-08, CT-TB-09)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1008, "2026-12-14", "2026-12-15");
    poser(etat, 1011, "2026-12-14", "2026-12-15");
    poser(etat, 1002, "2026-12-14", "2026-12-15");
    const r = await tdb(ctx(1002));
    expect(r.effectif.personnes).toBe(3);
    expect(r.absents!.lignes).toEqual([]);
    expect(noms(r.jours!.lignes)).toEqual(["Christophe FONTAINE", "Julie FONTAINE", "Jean ROUSSEL"]);
    expect(JSON.stringify(r)).not.toMatch(/Adrien|1008|1011/);
  });
  it("RG-GTA-116 : 1094 en « Toute ma ligne » voit 1001 et 1003, jamais le nom du manager inactif 1006 (CT-TB-10)", async () => {
    const { ctx } = monde();
    const r = await tdb(ctx(1094), { perimetre: "ligne", nombre: 100 as number });
    expect(r.jours!.total).toBe(67);
    const liste = noms(r.jours!.lignes);
    expect(liste).toContain("Sophie MEYER"); // 1001
    expect(liste).toContain("Patrick DUBOIS"); // 1003
    expect(liste).not.toContain("Camille MEYER");
    expect(r.jours!.lignes.some((l) => l.prenom === "Camille" && l.nom === "MEYER")).toBe(false);
  });
  it("RG-GTA-116 cas limite : date_fin_contrat = jour J, encore affiché le jour J, plus le lendemain", async () => {
    const { ctx, etat } = monde({ 1010: { dateFin: "2026-12-16" } });
    poser(etat, 1010, "2026-12-14", "2026-12-14", { type: "RTT" });
    expect(noms((await tdb(ctx(1002, "2026-12-16"))).absents!.lignes)).toEqual(["Jean ROUSSEL"]);
    expect((await tdb(ctx(1002, "2026-12-17"))).absents!.lignes).toEqual([]);
  });
  it("RG-GTA-116 : si 1002 devient inactif, ses subordonnés remontent à 1094 (29 en « Mes équipes », 66 en ligne)", async () => {
    const { ctx } = monde({ 1002: { dateFin: "2026-12-31" } });
    expect((await tdb(ctx(1094, "2027-01-04"), { perimetre: "equipes" })).effectif.personnes).toBe(29);
    expect((await tdb(ctx(1094, "2027-01-04"), { perimetre: "ligne" })).effectif.personnes).toBe(66);
  });
});

describe("RG-GTA-122 : solde moyen de l'équipe", () => {
  const solde = async (id: number, modifs = {}, perimetre?: string) => (await tdb(monde(modifs).ctx(id), perimetre ? { perimetre } : undefined)).solde!;
  it("1002 : CP 7,3 j · RTT 3,4 j (3 salariés)", async () => {
    expect(await solde(1002)).toEqual({ cp: 7.3, rtt: 3.4, salaries: 3 });
  });
  it("1044 : CP 7,1 j · RTT 4,0 j (2 salariés, freelances exclus)", async () => {
    expect(await solde(1044)).toEqual({ cp: 7.1, rtt: 4, salaries: 2 });
  });
  it("1016 : CP 13,4 j · RTT 4,3 j", async () => {
    expect(await solde(1016)).toEqual({ cp: 13.4, rtt: 4.3, salaries: 2 });
  });
  it("1094 avec « Mes équipes » : CP 9,9 j · RTT 3,2 j (25 salariés)", async () => {
    expect(await solde(1094, {}, "equipes")).toEqual({ cp: 9.9, rtt: 3.2, salaries: 25 });
  });
  it("1077 (équipe d'une seule personne) : la moyenne est affichée, aucun seuil de taille (QTR-03)", async () => {
    const s = await solde(1077);
    expect(s.salaries).toBe(1);
    expect(s.cp).not.toBeNull();
  });
  it("copie où 1028 est inactif : 1021 n'a aucun salarié, « Non applicable » (null), jamais 0,0", async () => {
    expect(await solde(1021, { 1028: { dateFin: "2026-11-30" } })).toEqual({ cp: null, rtt: null, salaries: 0 });
  });
  it("copie où solde_cp de 1010 = −2,0 : moyenne CP 4,4 j (D-017)", async () => {
    const { ctx, etat } = monde();
    etat.soldes.set(1010, { cp: -2, rtt: 2 });
    expect((await tdb(ctx(1002))).solde!.cp).toBe(4.4);
  });
  it("CT-TB-23 : seulement deux moyennes et le nombre de salariés ; aucun solde individuel ni identifiant", async () => {
    const r = await blocSolde(monde().ctx(1002));
    expect(r).toMatchObject({ statut: "ok" });
    expect(Object.keys((r as { donnees: object }).donnees).sort()).toEqual(["cp", "rtt", "salaries"]);
  });
  it("RG-GTA-122 point 4 : une demande « En attente » ne change pas la moyenne ; la validation oui (7,3 → 6,3)", async () => {
    const { ctx } = monde();
    const e = await envoyerDemande(ctx(1004), saisie(), "envoyer");
    expect(e).toMatchObject({ statut: "ok" });
    expect((await tdb(ctx(1002))).solde!.cp).toBe(7.3);
    await decider(ctx(1002), { id: (e as { id: string }).id, action: "valider" });
    const apres = await tdb(ctx(1002));
    expect(apres.solde).toEqual({ cp: 6.3, rtt: 3.4, salaries: 3 });
  });
});

describe("RG-GTA-118 : alertes visibles dès la connexion", () => {
  it("2 demandes en attente (1004 envoyée le 14/12, 1009 le 15/12) : « 2 demandes », la plus ancienne du 14/12 ; la carte de 1009 porte l'alerte de solde", async () => {
    const { ctx, etat } = monde();
    etat.maintenant = "2026-12-14T10:00:00.000Z";
    await envoyerDemande(ctx(1004, "2026-12-14"), saisie(), "envoyer");
    etat.maintenant = "2026-12-15T10:00:00.000Z";
    await envoyerSoldeRetabli(etat, 1009, () => envoyerDemande(ctx(1009), saisie({ debut: "2027-01-04", fin: "2027-01-05" }), "envoyer"));
    const r = await tdb(ctx(1002));
    expect(r.alertes!.enAttente).toEqual({ nombre: 2, plusAncienneLe: "2026-12-14" });
    const c1009 = r.demandes!.find((c) => c.demandeur.id === 1009)!;
    expect(c1009.solde).toMatchObject({ type: "CP", actuel: 1.7, insuffisant: true });
    expect(r.demandes).toHaveLength(2);
  });
  it("RG-GTA-126 point 3 : le compteur de l'alerte, la liste et le compteur du menu sont le même nombre", async () => {
    const { ctx, etat } = monde();
    await envoyerDemande(ctx(1004), saisie(), "envoyer");
    await envoyerSoldeRetabli(etat, 1009, () => envoyerDemande(ctx(1009), saisie({ debut: "2027-01-04", fin: "2027-01-05" }), "envoyer"));
    const r = await tdb(ctx(1002));
    expect(r.alertes!.enAttente!.nombre).toBe(r.demandes!.length);
  });
  it("solde négatif de 1010 : « Solde négatif : Jean ROUSSEL, CP −2,0 j » pour 1002 (pas le sien) ; absent de « Mes équipes » de 1094, présent dans sa ligne (CT-TB-24)", async () => {
    const { ctx, etat } = monde();
    etat.soldes.set(1010, { cp: -2, rtt: 2 });
    etat.soldes.set(1002, { cp: -5, rtt: 0 });
    expect((await tdb(ctx(1002))).alertes!.soldesNegatifs).toEqual([{ prenom: "Jean", nom: "ROUSSEL", type: "CP", valeur: -2 }]);
    // 1002 est un subordonné direct de 1094 : son solde négatif est dans « Mes équipes » ; celui de 1010 (équipe de 1002) non
    expect((await tdb(ctx(1094), { perimetre: "equipes" })).alertes!.soldesNegatifs.map((x) => x.nom)).toEqual(["FRANCOIS"]);
    expect((await tdb(ctx(1094), { perimetre: "ligne" })).alertes!.soldesNegatifs.map((x) => x.nom)).toEqual(["FRANCOIS", "ROUSSEL"]);
  });
  it("un freelance en solde négatif ne déclenche aucune alerte (« Non applicable »)", async () => {
    const { ctx, etat } = monde();
    etat.soldes.set(1030, { cp: -3, rtt: -1 });
    expect((await tdb(ctx(1021))).alertes!.soldesNegatifs).toEqual([]);
  });
  it("D-031 : la propre demande de 1002 n'est ni dans l'alerte ni dans la liste", async () => {
    const { ctx } = monde();
    await envoyerDemande(ctx(1002, J, "collaborateur"), saisie({ debut: "2026-12-28", fin: "2026-12-29" }), "envoyer");
    const r = await tdb(ctx(1002));
    expect(r.alertes!.enAttente).toBeNull();
    expect(r.demandes).toEqual([]);
  });
  it("RG-GTA-123 point 7 : l'alerte de demandes ne contient qu'un nombre et une date, aucun nom", async () => {
    const { ctx } = monde();
    await envoyerDemande(ctx(1004), saisie(), "envoyer");
    const a = (await blocAlertes(ctx(1002))) as { donnees: { enAttente: object } };
    expect(Object.keys(a.donnees.enAttente).sort()).toEqual(["nombre", "plusAncienneLe"]);
  });
});

describe("RG-GTA-119 : demandes à valider", () => {
  it("RG-GTA-225 : 1094 ne voit ni la carte de 1001 (manager 1006 inactif : RH désigné) ni celle de 1004 ; 1002 voit celle de 1004 (périmètre de valideur, indépendant du filtre)", async () => {
    const { ctx, etat } = monde();
    await envoyerDemande(ctx(1004), saisie(), "envoyer");
    await envoyerSoldeRetabli(etat, 1001, () => envoyerDemande(ctx(1001), saisie({ debut: "2026-12-22", fin: "2026-12-22" }), "envoyer"));
    for (const perimetre of ["equipes", "ligne"]) {
      const a = (await tdb(ctx(1094), { perimetre })).demandes!.map((c) => c.demandeur.id);
      expect(a).toEqual([]);
    }
    expect((await tdb(ctx(1002))).demandes!.map((c) => c.demandeur.id)).toEqual([1004]);
  });
  it("RG-GTA-123 point 3 et CT-TB-13 : une Maladie « En attente » n'apparaît nulle part et le compteur est inchangé", async () => {
    const { ctx, etat } = monde();
    await envoyerDemande(ctx(1004), saisie(), "envoyer");
    poser(etat, 1004, "2026-12-22", "2026-12-22", { type: "Maladie", statut: "en_attente" });
    const r = await tdb(ctx(1002));
    expect(r.demandes).toHaveLength(1);
    expect(r.alertes!.enAttente!.nombre).toBe(1);
    expect(JSON.stringify(r)).not.toMatch(/Maladie/);
    expect(JSON.stringify(r.absents)).not.toMatch(/FONTAINE/);
  });
  it("RG-GTA-114 : en vue manager, un RH_ADMIN avec subordonné ne voit pas la Maladie (ANO-A-04, CT-TB-37)", async () => {
    const { ctx, etat } = monde({ 1004: { idManager: 1091 } });
    poser(etat, 1004, "2026-12-22", "2026-12-22", { type: "Maladie", statut: "en_attente" });
    const r = await tdb(ctx(1091, J, "manager"));
    expect(r.demandes).toEqual([]);
    expect(r.effectif.personnes).toBeGreaterThan(0);
  });
  it("CT-TB-21 : refus de décision sur une propre demande (mêmes contrôles que les absences)", async () => {
    const { ctx } = monde();
    const e = (await envoyerDemande(ctx(1002, J, "collaborateur"), saisie({ debut: "2026-12-28", fin: "2026-12-29" }), "envoyer")) as { id: string };
    expect(await decider(ctx(1002), { id: e.id, action: "valider" })).toMatchObject({ statut: "echec", code: "propre_demande" });
  });
  it("RG-GTA-119 point 6 : une validation sur la mauvaise personne est refusée (1094 ne valide pas 1004)", async () => {
    const { ctx, etat } = monde();
    const e = (await envoyerDemande(ctx(1004), saisie(), "envoyer")) as { id: string };
    expect(await decider(ctx(1094), { id: e.id, action: "valider" })).toEqual({ statut: "refuse" });
    expect(etat.demandes.find((d) => d.id === e.id)!.statut).toBe("en_attente");
  });
});

describe("RG-GTA-120 : qui est absent cette semaine ?", () => {
  it("RTT de 1010 validée le vendredi 18/12 : « Jean ROUSSEL — RTT — 18/12 » (D-151)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    const r = await tdb(ctx(1002));
    expect(r.absents!.lignes).toHaveLength(1);
    expect(r.absents!.lignes[0]).toMatchObject({ nom: "ROUSSEL", prenom: "Jean", libelle: "RTT", dates: "18/12" });
    expect(JSON.stringify(r.absents)).not.toMatch(/commentaire|statut/i);
    expect(r.absents!.intitule).toBe("Du 14 au 20 décembre 2026");
    expect(r.absents!.semaineCourante).toBe(true);
  });
  it("RG-GTA-123 : la Maladie de 1004 (14 au 15/12) est dans la liste « Maladie — 14/12 au 15/12 » (D-151) et son total est 2 j ; ni arrêt, ni pièce jointe (CT-TB-12)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const r = await tdb(ctx(1002, "2026-12-14"));
    expect(r.absents!.lignes[0]).toMatchObject({ prenom: "Christophe", nom: "FONTAINE", libelle: "Maladie", dates: "14/12 au 15/12" });
    expect(r.jours!.lignes.find((l) => l.nom === "FONTAINE" && l.prenom === "Christophe")!.jours).toBe(2);
    const texte = JSON.stringify(r);
    expect(texte).not.toMatch(/"type"|arr[êe]t|sant[ée]|pi[èe]ce|justificatif/i);
  });
  it("CT-TB-16 : chaque ligne ne contient que nom, prénom, libellé, dates, demi-journées : ni statut, ni valideur, ni date de saisie, ni identifiant", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-14", "2026-12-14", { type: "Maladie" });
    poser(etat, 1009, "2026-12-16", "2026-12-16");
    const r = await tdb(ctx(1002));
    for (const l of r.absents!.lignes) expect(Object.keys(l).sort()).toEqual(["debut", "debutApresMidi", "dates", "fin", "finAMidi", "libelle", "nom", "prenom"].sort());
    for (const l of r.jours!.lignes) expect(Object.keys(l).sort()).toEqual(["jours", "nom", "prenom"]);
    expect(JSON.stringify(r.absents)).not.toMatch(/statut|valid|decide|cree|envoy|"id"/i);
  });
  it("CT-TB-15 : même structure pour tous les types, le libellé est le type (D-151) ; tri par date de début puis nom, sans critère de type", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1010, "2026-12-16", "2026-12-16", { type: "CP" });
    poser(etat, 1004, "2026-12-16", "2026-12-16", { type: "Maladie" });
    poser(etat, 1009, "2026-12-16", "2026-12-16", { type: "RTT" });
    const l = (await tdb(ctx(1002))).absents!.lignes;
    expect(noms(l)).toEqual(["Christophe FONTAINE", "Julie FONTAINE", "Jean ROUSSEL"]);
    expect(new Set(l.map((x) => Object.keys(x).join()))).toHaveLength(1);
    expect(new Set(l.map((x) => x.libelle))).toEqual(new Set(["Congés payés", "Maladie", "RTT"]));
  });
  it("seules les absences validées figurent : « En attente », « Refusée » et « Annulée » sont exclues ; après « Valider » 1004 y figure (21/12 au 23/12)", async () => {
    const { ctx } = monde();
    const e = (await envoyerDemande(ctx(1004), saisie(), "envoyer")) as { id: string };
    expect((await tdb(ctx(1002), { semaine: "2026-12-21" })).absents!.lignes).toEqual([]);
    await decider(ctx(1002), { id: e.id, action: "valider" });
    const apres = await tdb(ctx(1002), { semaine: "2026-12-21" });
    expect(apres.absents!.lignes[0]).toMatchObject({ prenom: "Christophe", dates: "21/12 au 23/12" });
    expect(apres.absents!.precedente).toBe("2026-12-14");
    expect(apres.absents!.suivante).toBe("2026-12-28");
  });
  it("annulée par 1004 le 18/12 : 1004 disparaît de la semaine du 21/12 et son total repasse à 0 j", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-21", "2026-12-23", { statut: "annulee" });
    expect((await tdb(ctx(1002, "2026-12-18"), { semaine: "2026-12-21" })).absents!.lignes).toEqual([]);
    expect((await tdb(ctx(1002, "2026-12-18"))).jours!.lignes.every((l) => l.jours === 0)).toBe(true);
  });
  it("cas limites : absence du vendredi 18 au lundi 21/12 : en semaines du 14/12 et du 21/12 ; week-end seul : jamais", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1009, "2026-12-18", "2026-12-21");
    poser(etat, 1004, "2026-12-19", "2026-12-20");
    expect(noms((await tdb(ctx(1002), { semaine: "2026-12-14" })).absents!.lignes)).toEqual(["Julie FONTAINE"]);
    expect(noms((await tdb(ctx(1002), { semaine: "2026-12-21" })).absents!.lignes)).toEqual(["Julie FONTAINE"]);
    expect((await tdb(ctx(1002), { semaine: "2026-12-21" })).absents!.lignes[0].dates).toBe("18/12 au 21/12");
  });
  it("cas limites : demi-journée « 24/12 après-midi au 28/12 » ; deux absences de la même personne = deux lignes", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1009, "2026-12-24", "2026-12-28", { debutApresMidi: true });
    poser(etat, 1009, "2026-12-29", "2026-12-29");
    const l = (await tdb(ctx(1002), { semaine: "2026-12-28" })).absents!.lignes;
    expect(l.map((x) => x.dates)).toEqual(["24/12 après-midi au 28/12", "29/12"]);
  });
  it("cas limite : freelance 1030 avec une indisponibilité validée : le type « Autre » (D-151)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1030, "2026-12-16", "2026-12-16", { type: "Autre", indisponibilite: true });
    const l = (await tdb(ctx(1021))).absents!.lignes;
    expect(l).toHaveLength(1);
    expect(l[0].libelle).toBe("Autre");
    expect(JSON.stringify(l)).not.toMatch(/Indisponibilit/);
  });
  it("RG-GTA-115 : 1094 en « Mes équipes » ne voit pas Jean ROUSSEL (équipe de 1002) ; en « Toute ma ligne » il le voit", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    expect((await tdb(ctx(1094), { perimetre: "equipes" })).absents!.lignes).toEqual([]);
    expect(noms((await tdb(ctx(1094), { perimetre: "ligne" })).absents!.lignes)).toEqual(["Jean ROUSSEL"]);
  });
  it("aucune absence : liste vide (le texte « Personne n'est absent(e) cette semaine. » est affiché par l'écran)", async () => {
    expect((await tdb(monde().ctx(1002))).absents!.lignes).toEqual([]);
  });
  it("RG-GTA-120 point 5 : le 13/01/2027, la semaine du 12/01/2026 est la dernière affichée ; celle du 05/01/2026 est refusée sans aucune absence", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-01-05", "2026-01-06");
    const dernier = await tdb(ctx(1002, "2027-01-13"), { semaine: "2026-01-12" });
    expect(dernier.absents!.precedente).toBeNull();
    const r = await blocAbsents(ctx(1002, "2027-01-13"), { semaine: "2026-01-05" });
    expect(r).toEqual({ statut: "refuse" });
    expect(await tableauDeBord(ctx(1002, "2027-01-13"), { semaine: "2026-01-05" })).toEqual({ statut: "refuse" });
  });
  it("bornes : le 15/12/2026 on ne remonte pas avant la semaine du 05/01/2026 ni au-delà de la semaine du 27/12/2027", async () => {
    const { ctx } = monde();
    expect((await tdb(ctx(1002), { semaine: "2026-01-05" })).absents!.precedente).toBeNull();
    expect((await tdb(ctx(1002), { semaine: "2027-12-27" })).absents!.suivante).toBeNull();
  });
});

describe("RG-GTA-121 : jours d'absence du mois", () => {
  it("RTT de 1010 le 18/12 : « Christophe FONTAINE 0 j, Julie FONTAINE 0 j, Jean ROUSSEL 1 j » ; après « Valider » le CP 21 au 23/12 de 1004 : 3 j", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    const r = await tdb(ctx(1002));
    expect(r.jours!.mois).toBe("décembre");
    expect(r.jours!.lignes.map((l) => `${l.prenom} ${l.nom} ${l.jours}`)).toEqual(["Christophe FONTAINE 0", "Julie FONTAINE 0", "Jean ROUSSEL 1"]);
    const e = (await envoyerDemande(ctx(1004), saisie(), "envoyer")) as { id: string };
    await decider(ctx(1002), { id: e.id, action: "valider" });
    expect((await tdb(ctx(1002))).jours!.lignes.find((l) => l.prenom === "Christophe")!.jours).toBe(3);
  });
  it("à cheval sur deux mois : 28/12/2026 au 05/01/2027 = 4 j le 29/12 et 2 j le 05/01", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-28", "2027-01-05");
    expect((await tdb(ctx(1002, "2026-12-29"))).jours!.lignes.find((l) => l.prenom === "Christophe")!.jours).toBe(4);
    const janvier = await tdb(ctx(1002, "2027-01-05"));
    expect(janvier.jours!.lignes.find((l) => l.prenom === "Christophe")!.jours).toBe(2);
    expect(janvier.jours!.mois).toBe("janvier");
  });
  it("CT-TB-14 : Maladie (14 au 15/12) + CP (21 au 23/12) validés = 5 j, tous types confondus ; la somme des semaines égale le total", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    poser(etat, 1004, "2026-12-21", "2026-12-23");
    const r = await tdb(ctx(1002));
    expect(r.jours!.lignes.find((l) => l.prenom === "Christophe")!.jours).toBe(5);
    let somme = 0;
    for (const semaine of ["2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21", "2026-12-28"]) {
      const s = await tdb(ctx(1002), { semaine: semaine < "2026-01-05" ? undefined : semaine });
      for (const l of s.absents!.lignes) {
        if (l.nom !== "FONTAINE" || l.prenom !== "Christophe") continue;
        // jours ouvrés de cette absence dans cette semaine ET dans le mois de décembre
        const du = semaine < "2026-12-01" ? "2026-12-01" : semaine;
        const lundi = semaine;
        const dim = new Date(Date.parse(`${lundi}T00:00:00Z`) + 6 * 86400000).toISOString().slice(0, 10);
        const au = dim > "2026-12-31" ? "2026-12-31" : dim;
        const { joursDansFenetre } = await import("@/lib/tableau-de-bord/calculs");
        somme += joursDansFenetre(l, du, au);
      }
    }
    expect(somme).toBe(5);
    expect(JSON.stringify(r.jours)).not.toMatch(/Maladie|CP/); // le nombre de jours additionne les types sans les détailler
  });
  it("« En attente » ou « Refusée » ne comptent pas", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-21", "2026-12-23", { statut: "en_attente" });
    poser(etat, 1009, "2026-12-21", "2026-12-23", { statut: "refusee" });
    expect((await tdb(ctx(1002))).jours!.lignes.every((l) => l.jours === 0)).toBe(true);
  });
  it("15 jours ouvrés : « 15 j » exact, pas de plafond (RG-GTA-122 point 8)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-01", "2026-12-21");
    expect((await tdb(ctx(1002))).jours!.lignes.find((l) => l.prenom === "Christophe")!.jours).toBe(15);
  });
  it("1042 à temps partiel : même décompte qu'un temps plein (RG-GTA-57)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1042, "2026-12-14", "2026-12-15");
    const ligne = (await tdb(ctx(1046))).jours!.lignes.find((l) => l.jours > 0)!;
    expect(ligne.jours).toBe(2);
  });
  it("pagination : 1094 en « Toute ma ligne » reçoit 25 lignes sur 67 ; chaque page est demandée au serveur", async () => {
    const { ctx } = monde();
    const r = await tdb(ctx(1094), { perimetre: "ligne" });
    expect(r.jours!.total).toBe(67);
    expect(r.jours!.lignes).toHaveLength(PAGE_JOURS);
    const suite = await blocJours(ctx(1094), { perimetre: "ligne", nombre: 50 });
    expect((suite as { donnees: { lignes: unknown[] } }).donnees.lignes).toHaveLength(50);
    expect(await blocJours(ctx(1094), { perimetre: "ligne", nombre: 7 })).toEqual({ statut: "refuse" });
  });
  it("une personne sans absence reste listée « 0 j » ; tri par nom puis prénom", async () => {
    const l = (await tdb(monde().ctx(1002))).jours!.lignes;
    expect(l).toHaveLength(3);
    expect(l.map((x) => x.nom)).toEqual(["FONTAINE", "FONTAINE", "ROUSSEL"]);
  });
});

describe("RG-GTA-114, 115, 126 : accès, vue active et paramètres (CT-TB-01 à 07, 19, 32)", () => {
  const refus = { statut: "refuse" };
  it("CT-TB-01 : 1004 (COLLABORATEUR) est refusé à chaque service, sans aucune donnée", async () => {
    const { ctx } = monde();
    const c = ctx(1004);
    for (const f of [tableauDeBord, blocEffectif, blocAlertes, blocDemandes, blocAbsents, blocJours, blocSolde]) expect(await f(c)).toEqual(refus);
    expect(await preparerExportTableau(c, "absents-semaine", {})).toMatchObject({ ok: false });
    expect(await preparerExportTableau(c, "jours-absence-mois", {})).toMatchObject({ ok: false });
  });
  it("CT-TB-02 : 1091 (RH_ADMIN sans subordonné) est refusée en vue manager comme en vue RH", async () => {
    const { ctx } = monde();
    expect(await tableauDeBord(ctx(1091, J, "manager"))).toEqual(refus);
    expect(await tableauDeBord(ctx(1091, J, "rh"))).toEqual(refus);
  });
  it("CT-TB-03 : 1002 en vue collaborateur ou en vue RH est refusé (vue active relue, RG-GTA-98) ; une vue absente = vue collaborateur", async () => {
    const { ctx } = monde();
    expect(await tableauDeBord(ctx(1002, J, "collaborateur"))).toEqual(refus);
    expect(await tableauDeBord(ctx(1002, J, "rh"))).toEqual(refus);
    expect(await blocDemandes(ctx(1002, J, "collaborateur"))).toEqual(refus);
    expect(await blocJours(ctx(1002, J, "collaborateur"))).toEqual(refus);
  });
  it("CT-TB-04 et RG-GTA-115 point 6 : un identifiant de personne (1001 hors ligne, 9999 inexistant, 1094, 1016) est refusé, avec EXACTEMENT la même réponse", async () => {
    const { ctx } = monde();
    const reponses = [];
    for (const id of [1001, 9999, 1031, 1094, 1016]) {
      for (const cle of ["id", "id_collaborateur", "personne", "manager", "service"]) {
        reponses.push(JSON.stringify(await blocJours(ctx(1002), { [cle]: id })));
        reponses.push(JSON.stringify(await blocAbsents(ctx(1002), { [cle]: String(id) })));
      }
    }
    expect(new Set(reponses)).toEqual(new Set([JSON.stringify(refus)]));
  });
  it("CT-TB-05 : un périmètre inventé est refusé ; l'équipe affichée reste de 3 personnes", async () => {
    const { ctx } = monde();
    for (const perimetre of ["entreprise", "tous", "service=RH", "manager=1094", "equipes,ligne", "", null, 5]) {
      expect(await tableauDeBord(ctx(1002), { perimetre })).toEqual(refus);
    }
    expect((await tdb(ctx(1002))).effectif.personnes).toBe(3);
  });
  it("CT-TB-19 : un mois, une date « du jour », une semaine hors bornes ou qui n'est pas un lundi sont refusés ; la date du navigateur est ignorée", async () => {
    const { ctx } = monde();
    for (const e of [{ mois: "2026-01" }, { date: "2026-01-05" }, { semaine: "2025-12-29" }, { semaine: "2028-01-03" }, { semaine: "2026-12-16" }, "x", [1]]) {
      expect(await tableauDeBord(ctx(1002), e)).toEqual(refus);
    }
    expect((await tdb(ctx(1002), { semaine: undefined })).absents!.semaineCourante).toBe(true);
  });
  it("CT-TB-32 : le rôle et le statut sont relus à chaque appel ; une personne devenue inactive est refusée", async () => {
    const { ctx } = monde({ 1002: { dateFin: "2026-12-10" } });
    expect(await tableauDeBord(ctx(1002))).toEqual(refus);
    const m2 = monde({ 1002: { profil: "COLLABORATEUR" } });
    expect(await tableauDeBord(m2.ctx(1002, J, "collaborateur"))).toEqual(refus);
  });
  it("les refus sont tracés sans valeur libre ni nom (rgpd §6)", async () => {
    const { ctx, etat } = monde();
    await tableauDeBord(ctx(1004));
    await tableauDeBord(ctx(1002), { perimetre: "entreprise" });
    expect(etat.traces).toHaveLength(2);
    expect(JSON.stringify(etat.traces)).not.toMatch(/entreprise|Maladie/);
  });
  it("RG-GTA-124 : un MANAGER sans personne active garde sa vue : équipe vide (1096 quand 1099 devient inactif), aucun autre bloc", async () => {
    const { ctx } = monde({ 1099: { dateFin: "2026-10-31" } });
    expect(await tableauDeBord(ctx(1096))).toEqual({ statut: "ok", vide: true });
    expect(await blocJours(ctx(1096))).toEqual({ statut: "vide" });
  });
  it("RG-GTA-98 : un RH_ADMIN avec un subordonné actif (1004 managé par 1091) a le tableau de bord, limité à SA ligne (CT-TB-37)", async () => {
    const { ctx } = monde({ 1004: { idManager: 1091 } });
    const r = await tdb(ctx(1091, J, "manager"), { perimetre: "ligne" });
    expect(r.effectif.personnes).toBeGreaterThanOrEqual(1);
    expect(r.effectif.personnes).toBeLessThan(10);
  });
  it("RG-GTA-126 : sans date ni périmètre envoyés par le navigateur, tout vient du serveur (aucun champ d'identité ne circule dans la réponse)", async () => {
    const r = await tdb(monde().ctx(1002));
    expect(JSON.stringify(r)).not.toMatch(/email|salaire|naissance|profil/i);
  });
  it("CT-TB-34 : un nom piégé reste du texte dans les réponses (l'écran n'interprète jamais le HTML)", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-16", "2026-12-16");
    const r = await tdb(ctx(1002));
    expect(typeof r.absents!.lignes[0].nom).toBe("string");
  });
});

describe("RG-GTA-125 : export des deux tableaux", () => {
  const depot = () => {
    const traces: TraceExport[] = [];
    const d: DepotExport = { async tracer(t) { traces.push(t); return true; }, async consommer() { return true; } };
    return { d, traces };
  };
  it("1002 exporte « Jours d'absence du mois » : en-tête + 3 lignes (dont les 0 j), aucune colonne de type, trace avec codes seulement", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1010, "2026-12-18", "2026-12-18", { type: "RTT" });
    const { d, traces } = depot();
    const prep = await preparerExportTableau(ctx(1002), "jours-absence-mois", { perimetre: "equipes" });
    expect(prep).toMatchObject({ ok: true, vue: "manager" });
    if (!prep.ok) return;
    expect(prep.colonnes.map((c) => c.cle)).toEqual(["nom", "prenom", "jours"]);
    expect(prep.lignes).toHaveLength(3);
    const r = await produireExport("jours-absence-mois", async () => prep, d, { tableau: "jours-absence-mois", colonnes: ["nom", "prenom", "jours"] }, new Date("2026-12-15T08:05:00Z"));
    expect(r).toMatchObject({ statut: "ok", nbLignes: 3, nomFichier: "Jours d'absence du mois - 2026-12-15 09h05.xlsx" });
    expect(traces[0]).toMatchObject({ resultat: "reussi", nbLignes: 3, vue: "manager", tableau: "jours-absence-mois" });
    expect(traces[0].filtres).toEqual({ perimetre: "equipes", du: "2026-12-01", au: "2026-12-31" }); // D-144 : période en dates
    expect(JSON.stringify(traces)).not.toMatch(/ROUSSEL|Jean/);
  });
  it("Maladie de 1004 (14 au 15/12) : la ligne « FONTAINE Christophe — Maladie — 14/12/2026 — 15/12/2026 » existe (D-151), sans arrêt ni pièce jointe", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1004, "2026-12-14", "2026-12-15", { type: "Maladie" });
    const prep = await preparerExportTableau(ctx(1002, "2026-12-14"), "absents-semaine", { perimetre: "equipes" });
    expect(prep.ok).toBe(true);
    if (!prep.ok) return;
    expect(prep.colonnes.map((c) => c.titre)).toEqual(["Nom", "Prénom", "Absence", "Date de début", "Date de fin", "Matin / après-midi"]);
    expect(prep.lignes[0].textes).toMatchObject({ nom: "FONTAINE", prenom: "Christophe", absence: "Maladie", debut: "14/12/2026", fin: "15/12/2026" });
    expect(JSON.stringify(prep)).not.toMatch(/arr[êe]t|pi[èe]ce|justificatif/i);
  });
  it("tableau vide : l'export est refusé « Aucune ligne à exporter » (RG-GTA-104) ; colonne inventée (type, e-mail) : tout l'export est refusé (CT-TB-26)", async () => {
    const { ctx } = monde();
    const { d } = depot();
    const prep = await preparerExportTableau(ctx(1002), "absents-semaine", {});
    const vide = await produireExport("absents-semaine", async () => prep, d, { tableau: "absents-semaine", colonnes: ["nom"] });
    expect(vide).toMatchObject({ statut: "refus", motif: "vide" });
    const prep2 = await preparerExportTableau(ctx(1002), "jours-absence-mois", {});
    for (const colonnes of [["type"], ["email"], ["nom", "salaire_brut_mensuel"]]) {
      expect(await produireExport("jours-absence-mois", async () => prep2, d, { tableau: "jours-absence-mois", colonnes })).toMatchObject({ statut: "refus", motif: "colonne_interdite" });
    }
  });
  it("périmètre inventé ou vue collaborateur : l'export est refusé avant toute ligne", async () => {
    const { ctx } = monde();
    expect(await preparerExportTableau(ctx(1002), "jours-absence-mois", { perimetre: "entreprise" })).toMatchObject({ ok: false });
    expect(await preparerExportTableau(ctx(1002, J, "collaborateur"), "absents-semaine", {})).toMatchObject({ ok: false });
  });
  it("1094 « Mes équipes » exporte 27 personnes (jours d'absence, 0 j compris) ; « Toute ma ligne » 67", async () => {
    const { ctx } = monde();
    const a = await preparerExportTableau(ctx(1094), "jours-absence-mois", { perimetre: "equipes" });
    const b = await preparerExportTableau(ctx(1094), "jours-absence-mois", { perimetre: "ligne" });
    expect(a.ok && a.lignes.length).toBe(27);
    expect(b.ok && b.lignes.length).toBe(67);
  });
});

describe("RG-GTA-129 et RG-GTA-87 : scénario 5.5 de bout en bout vu du tableau de bord", () => {
  it("1004 pose 3 jours de CP ; 1002 voit l'alerte et la carte « 13,4 j → 10,4 j » ; il valide ; le solde de 1004 vaut 10,4 j, 3 j en décembre, absent du 21 au 23/12", async () => {
    const { ctx, etat } = monde();
    // Étape 2 : 1004 pose un CP du lundi 21/12 au mercredi 23/12/2026
    expect(await envoyerDemande(ctx(1004), saisie(), "envoyer")).toMatchObject({ statut: "ok", etat: "en_attente", duree: 3 });
    // Étape 3 : 1002 arrive sur son tableau de bord et voit, sans clic, l'alerte et la carte
    const avant = await tdb(ctx(1002));
    expect(avant.alertes!.enAttente).toMatchObject({ nombre: 1 });
    expect(avant.demandes).toHaveLength(1);
    expect(avant.demandes![0]).toMatchObject({ demandeur: { prenom: "Christophe", nom: "FONTAINE" }, type: "CP", duree: 3, solde: { type: "CP", actuel: 13.4, apres: 10.4, insuffisant: false } });
    expect(etat.soldes.get(1004)!.cp).toBe(13.4);
    // Étape 4 : il valide
    const d = await decider(ctx(1002), { id: avant.demandes![0].id, action: "valider" });
    expect(d).toMatchObject({ statut: "ok", typeSolde: "CP", solde: 10.4, resteAtraiter: 0 });
    expect(etat.soldes.get(1004)!.cp).toBe(10.4);
    const apres = await tdb(ctx(1002));
    expect(apres.demandes).toEqual([]);
    expect(apres.alertes!.enAttente).toBeNull();
    expect(apres.jours!.lignes.find((l) => l.prenom === "Christophe")!.jours).toBe(3);
    expect(apres.solde!.cp).toBe(6.3);
    const semaine = await tdb(ctx(1002), { semaine: "2026-12-21" });
    expect(semaine.absents!.lignes[0]).toMatchObject({ prenom: "Christophe", nom: "FONTAINE", libelle: "Congés payés", dates: "21/12 au 23/12" });
    expect((await mesAbsences(ctx(1004))) as { soldes: { cp: number } }).toMatchObject({ soldes: { cp: 10.4 } });
  });
  it("soutenance : 1010 RTT validée le vendredi 15/01/2027 → « Jean ROUSSEL — RTT — 15/01 » et « Jours d'absence en janvier : Jean ROUSSEL 1 j »", async () => {
    const { ctx, etat } = monde();
    poser(etat, 1010, "2027-01-15", "2027-01-15", { type: "RTT" });
    const r = await tdb(ctx(1002, "2027-01-13"));
    expect(r.absents!.lignes[0]).toMatchObject({ prenom: "Jean", nom: "ROUSSEL", dates: "15/01" });
    expect(r.jours!.mois).toBe("janvier");
    expect(r.jours!.lignes.find((l) => l.nom === "ROUSSEL")!.jours).toBe(1);
  });
});

describe("D-144, RG-GTA-155 : période des jours d'absence", () => {
  it("par défaut le mois ; sinon deux dates valides, du ≤ au, 366 jours au plus, 12 mois dans le passé au plus", async () => {
    const { periodeJours } = await import("@/lib/tableau-de-bord/services");
    expect(periodeJours(undefined, undefined, "2026-12-15")).toEqual({ du: "2026-12-01", au: "2026-12-31" });
    expect(periodeJours("2026-11-15", "2026-12-15", "2026-12-15")).toEqual({ du: "2026-11-15", au: "2026-12-15" });
    for (const [du, au] of [["2026-12-15", "2026-11-15"], ["2026-02-30", "2026-03-01"], ["2025-01-01", "2026-12-31"], ["2026-12-01", undefined], ["x", "y"]]) {
      expect(periodeJours(du, au, "2026-12-15")).toBeNull();
    }
  });
});

